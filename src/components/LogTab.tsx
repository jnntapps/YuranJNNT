/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  History, Search, Trash2, Calendar, ShieldCheck, Filter 
} from 'lucide-react';
import { LogAktiviti, PerananPengguna } from '../types';

interface LogTabProps {
  logList: LogAktiviti[];
  onClearLogs: () => void;
  perananAkses: PerananPengguna;
}

export default function LogTab({ logList, onClearLogs, perananAkses }: LogTabProps) {
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterModul, setFilterModul] = useState<string>('SEMUA');

  const listModulUnik = useMemo(() => {
    const list = new Set(logList.map(l => l.Modul));
    return ['SEMUA', ...Array.from(list)];
  }, [logList]);

  const filteredLogs = useMemo(() => {
    return logList.filter(log => {
      const matchSearch = log.Tindakan.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          log.Butiran.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          log.Pengguna.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchModul = filterModul === 'SEMUA' || log.Modul === filterModul;

      return matchSearch && matchModul;
    }).sort((a, b) => b.Tarikh_Masa.localeCompare(a.Tarikh_Masa));
  }, [logList, searchTerm, filterModul]);

  const isUserAdmin = perananAkses === 'Admin';

  return (
    <div className="space-y-6">
      
      {/* Search and filters bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            <div className="relative">
              <Search className="absolute left-2.5 top-2.2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Cari tindakan, nama pengguna, butiran..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs font-semibold focus:outline-hidden"
              />
            </div>

            <select
              value={filterModul}
              onChange={(e) => setFilterModul(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-hidden cursor-pointer"
            >
              {listModulUnik.map(m => (
                <option key={m} value={m}>{m === 'SEMUA' ? 'Semua Modul' : `Modul: ${m}`}</option>
              ))}
            </select>

          </div>

          {isUserAdmin && logList.length > 0 && (
            <button
              onClick={() => {
                if (confirm('Padam semua catatan audit log aktiviti? Tindakan ini tidak boleh diundurkan.')) {
                  onClearLogs();
                }
              }}
              className="flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-105 border border-rose-200 text-rose-700 font-bold hover:bg-rose-50 rounded-lg text-xs transition-colors cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              Kosongkan Log Audit
            </button>
          )}
        </div>
      </div>

      {/* Main logs display list */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#f8f9fa] text-slate-500 font-bold border-b border-slate-150 uppercase tracking-wider">
              <tr>
                <th className="py-2.5 px-4">Cap Masa (Tarikh/Masa)</th>
                <th className="py-2.5 px-4 font-mono">Modul</th>
                <th className="py-2.5 px-4">Tindakan Audit</th>
                <th className="py-2.5 px-4 text-center">Pengguna (Aktor)</th>
                <th className="py-2.5 px-4">Perincian Penuh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    Tiada rekod log aktiviti yang memenuhi tapisan.
                  </td>
                </tr>
              ) : (
                filteredLogs.map(log => {
                  return (
                    <tr key={log.ID_Log} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-4 font-mono text-[10.5px] text-slate-500 whitespace-nowrap">
                        {new Date(log.Tarikh_Masa).toLocaleString('ms-MY')}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 rounded-sm text-[10px] bg-slate-100 border text-slate-600 font-bold font-mono">
                          {log.Modul}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-800 font-bold">
                        {log.Tindakan}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2.2 py-0.5 rounded-full bg-slate-50 text-slate-700 border text-[10.5px]">
                          <ShieldCheck className="h-3 w-3 text-emerald-600 shrink-0" />
                          {log.Pengguna}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500 leading-relaxed max-w-sm">
                        {log.Butiran}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="bg-[#f8f9fa] py-2 px-4 border-t border-slate-100 text-[10px] text-slate-400">
          Jumlah rekod dikesan: {filteredLogs.length} audit trail. Pematuhan sistem terhadap tatatertib audit integriti kewangan JNN Terengganu.
        </div>
      </div>

    </div>
  );
}
