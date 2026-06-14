/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Settings, Lock, Unlock, Shield, Calendar, CreditCard, Save, RefreshCw, Download, Upload, Trash2, ShieldAlert 
} from 'lucide-react';
import { Tetapan, PerananPengguna } from '../types';

interface TetapanTabProps {
  tetapanList: Tetapan[];
  onSaveTetapan: (key: string, value: string) => void;
  onBackupDatabase: () => void;
  onRestoreDatabase: (jsonData: string) => boolean;
  onResetDatabaseToDefault: () => void;
  perananAkses: PerananPengguna;
  bulanDikunciList: string[];
  onToggleLockBulan: (bulan: string) => void;
}

export const SENARAI_BULAN_FULL = [
  'Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun',
  'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'
];

export default function TetapanTab({
  tetapanList,
  onSaveTetapan,
  onBackupDatabase,
  onRestoreDatabase,
  onResetDatabaseToDefault,
  perananAkses,
  bulanDikunciList,
  onToggleLockBulan
}: TetapanTabProps) {

  const yuranWajibKadar = tetapanList.find(t => t.Nama_Tetapan === 'Yuran_Wajib_Bulanan')?.Nilai_Tetapan || '25.00';
  const orgName = tetapanList.find(t => t.Nama_Tetapan === 'Nama_Organisasi')?.Nilai_Tetapan || 'Jemaah Nazir Negeri Terengganu';
  const bendahariDefault = tetapanList.find(t => t.Nama_Tetapan === 'Bendahari_Default')?.Nilai_Tetapan || 'Fatimah Binti Abdullah';

  // Locals for form
  const [inpYuran, setInpYuran] = useState(yuranWajibKadar);
  const [inpOrg, setInpOrg] = useState(orgName);
  const [inpBendahari, setInpBendahari] = useState(bendahariDefault);

  const [restoreJson, setRestoreJson] = useState('');

  const handleUpdateSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (perananAkses !== 'Admin') {
      alert('Hanya ADMIN dibenarkan mengemaskini parameter sistem kewangan.');
      return;
    }
    onSaveTetapan('Yuran_Wajib_Bulanan', inpYuran);
    onSaveTetapan('Nama_Organisasi', inpOrg);
    onSaveTetapan('Bendahari_Default', inpBendahari);
    alert('Tetapan parameter am berjaya disimpan.');
  };

  const handleImport = () => {
    if (perananAkses !== 'Admin') {
      alert('Kebenaran terhad kepada Super Admin.');
      return;
    }
    if (!restoreJson.trim()) {
      alert('Sila tampal teks backup JSON terlebih dahulu.');
      return;
    }
    const success = onRestoreDatabase(restoreJson);
    if (success) {
      alert('Pangkalan data dipulihkan sepenuhnya.');
      setRestoreJson('');
    } else {
      alert('Format backup JSON tidak sah. Sila semak semula.');
    }
  };

  const handleReset = () => {
    if (perananAkses !== 'Admin') return;
    if (confirm('Amaran: Ini akan memadamkan keseluruhan rekod baharu dan menetapkan semula pangkalan data kepada keadaan asal sistem dengan data semulasi JNN Terengganu. Teruskan?')) {
      onResetDatabaseToDefault();
    }
  };

  const isUserAdmin = perananAkses === 'Admin';

  return (
    <div className="space-y-6">
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Basic parameter settings (Left column) */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="border-b pb-2">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Settings className="h-4.5 w-4.5 text-emerald-700" />
              Tetapan Parameter Yuran Am
            </h3>
            <p className="text-[11px] text-slate-400 font-medium">Urus nilai pemalar wajib kewangan, resit, dan kepala surat</p>
          </div>

          {!isUserAdmin ? (
            <div className="bg-amber-50 rounded-xl p-4 border border-amber-200 text-xs font-semibold text-amber-700">
              <p className="flex items-center gap-1.5 font-bold">
                <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" />
                Sekatan Akses Pentadbiran
              </p>
              <p className="text-[10.5px] text-amber-600 mt-1">Anda log masuk sebagai peranan "{perananAkses}". Modifikasi parameter organisasi disekat sepenuhnya. Ubah peranan peranti di bar menu atas kepada "Admin" untuk menguji kelayakan bendahari.</p>
            </div>
          ) : (
            <form onSubmit={handleUpdateSettings} className="space-y-4 text-xs font-medium text-slate-600">
              
              <div>
                <label className="block text-[#495057] mb-1 font-bold">Kadar Yuran Wajib Bulanan (RM)</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2 font-bold text-slate-400">RM</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={inpYuran}
                    onChange={(e) => setInpYuran(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-2 py-1.5 font-bold text-slate-800"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">Kadar wajib yang disematkan untuk semua pegawai aktif (Default: RM25.00)</p>
              </div>

              <div>
                <label className="block text-[#495057] mb-1 font-bold">Nama Organisasi (Dalam Resit)</label>
                <input
                  type="text"
                  required
                  value={inpOrg}
                  onChange={(e) => setInpOrg(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[#495057] mb-1 font-bold">Penerima Yuran Pratetap (Bendahari Urus Setia)</label>
                <input
                  type="text"
                  required
                  value={inpBendahari}
                  onChange={(e) => setInpBendahari(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-slate-800"
                />
              </div>

              <div className="pt-2 border-t flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold shadow-md transition-all active:scale-95 cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  Simpan Tetapan Am
                </button>
              </div>

            </form>
          )}
        </div>

        {/* Lock months (Right column) */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="border-b pb-2 mb-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="h-4.5 w-4.5 text-rose-700" />
                Penutupan Bulan Operasi (Locks)
              </h3>
              <p className="text-[11px] text-slate-400 font-medium">Kunci bulan caruman lunas untuk menyekat manipulasi rekod yuran pasca audit</p>
            </div>

            {!isUserAdmin && (
              <p className="text-[10px] text-amber-600 bg-amber-50 p-2 border border-amber-200 rounded-md mb-4 font-semibold">
                Kunci bulan hanya boleh dilaraskan oleh admin. Bendahari dan Pegawai disekat daripada mengubah kunci.
              </p>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {SENARAI_BULAN_FULL.map(bln => {
                const isLocked = bulanDikunciList.includes(bln);
                return (
                  <button
                    key={bln}
                    type="button"
                    disabled={!isUserAdmin}
                    onClick={() => onToggleLockBulan(bln)}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-between gap-1 transition-all group ${
                      isLocked 
                        ? 'bg-rose-50/70 border-rose-250 text-rose-800 font-bold' 
                        : 'bg-slate-55 border-slate-200 hover:border-slate-350 text-slate-600 font-medium'
                    } ${isUserAdmin ? 'cursor-pointer active:scale-95' : 'opacity-85'}`}
                  >
                    <span className="text-xs">{bln}</span>
                    {isLocked ? (
                      <Lock className="h-3.5 w-3.5 text-rose-600" />
                    ) : (
                      <Unlock className="h-3.5 w-3.5 text-slate-400 group-hover:text-emerald-600 transition-colors" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 text-[10px] bg-slate-100 p-2.5 rounded-lg text-slate-500 font-medium border leading-normal">
            Bulan bertanda 🔒 tidak membenarkan perekodan yuran baharu atau pemadaman transaksi caruman oleh peranan standard Bendahari pejabat.
          </div>
        </div>

      </div>

      {/* Backup and Restore Utilities */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="border-b pb-2">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Shield className="h-4.5 w-4.5 text-[#0d6efd]" />
            Utiliti Backup, Sandaran & Pemulihan (JSON)
          </h3>
          <p className="text-[11px] text-slate-400 font-medium">Memandangkan sistem beroperasi secara offline-first, sila muat turun sandaran rekod anda untuk disimpan di pemacu komputer anda</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-medium">
          
          <div className="space-y-4 bg-slate-50 p-4 border rounded-xl flex flex-col justify-between">
            <div>
              <h4 className="font-bold text-slate-700 text-xs mb-1">Sandaran (Export Database)</h4>
              <p className="text-[11px] text-slate-500 leading-normal mb-3">Tekan butang di bawah untuk memuat turun semua fail rekod Pegawai, Parking dan Bayaran JNN Terengganu yang tersimpan dalam pelayar web tempatan anda.</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={onBackupDatabase}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold shadow-md cursor-pointer active:scale-95 transition-all"
              >
                <Download className="h-4 w-4 text-amber-400" />
                Muat Turun Sandaran (.JSON)
              </button>
              {isUserAdmin && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center gap-1.2 px-4 py-2.5 border border-rose-300 hover:bg-rose-50 text-rose-700 rounded-lg text-xs font-bold cursor-pointer transition-all ml-auto"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Reset Kilang
                </button>
              )}
            </div>
          </div>

          <div className="space-y-3 bg-slate-50 p-4 border rounded-xl">
            <h4 className="font-bold text-slate-700 text-xs mb-1">Pemulihan (Import Database)</h4>
            <p className="text-[11px] text-slate-500 leading-normal">Tampalkan kod sandaran JSON yang telah anda simpan sebelum ini untuk memulihkan keseluruhan pangkalan data sistem.</p>
            
            <textarea
              placeholder='Tampalkan teks sandaran JSON di sini...'
              value={restoreJson}
              onChange={(e) => setRestoreJson(e.target.value)}
              className="w-full h-20 bg-white border border-slate-200 text-slate-700 rounded-lg p-2 font-mono text-[10px] focus:outline-emerald-600 focus:ring-1 focus:ring-emerald-600"
              disabled={!isUserAdmin}
            />

            <div className="flex justify-end">
              <button
                onClick={handleImport}
                disabled={!isUserAdmin || !restoreJson.trim()}
                className="flex items-center gap-1 px-4 py-2 bg-[#023e8a] hover:bg-[#0077b6] text-white rounded-lg text-xs font-bold shadow-md active:scale-95 transition-all disabled:opacity-40 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                Pulihkan Pangkalan Data
              </button>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
