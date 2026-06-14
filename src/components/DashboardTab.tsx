/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Users, CheckCircle2, AlertTriangle, HelpCircle, 
  TrendingUp, Wallet, Award, Inbox, Clock, Search, Filter 
} from 'lucide-react';
import { Pegawai, Bayaran, Parking, SENARAI_BULAN, SENARAI_TAHUN } from '../types';
import { janaSemuaStatusBulanan, kiraJumlahTunggakanPegawai } from '../initialData';

interface DashboardTabProps {
  pegawaiList: Pegawai[];
  bayaranList: Bayaran[];
  parkingList: Parking[];
  yuranWajibKadar: number;
  onNavigateToTab: (index: number) => void;
  tahunSemasa: number;
}

export default function DashboardTab({ 
  pegawaiList, 
  bayaranList, 
  parkingList, 
  yuranWajibKadar,
  onNavigateToTab,
  tahunSemasa
}: DashboardTabProps) {
  
  // Local filters
  const [selectedMonth, setSelectedMonth] = useState<string>(
    SENARAI_BULAN[new Date().getMonth()] || 'Jun'
  );
  const [selectedYear, setSelectedYear] = useState<number>(tahunSemasa);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterJawatan, setFilterJawatan] = useState<string>('SEMUA');

  // Gather unique jawatans for filters
  const senaraiJawatan = useMemo(() => {
    const list = new Set(pegawaiList.map(p => p.Jawatan));
    return ['SEMUA', ...Array.from(list)];
  }, [pegawaiList]);

  // Compute stats for the SELECTED month and year
  const stats = useMemo(() => {
    // 1. Registered active/inactive total officers
    const totalPegawai = pegawaiList.length;
    const aktifPegawai = pegawaiList.filter(p => p.Status_Pegawai === 'Aktif').length;

    // 2. Generate monthly status for every officer
    const statusPegawaiBulanan = janaSemuaStatusBulanan(
      pegawaiList,
      bayaranList,
      parkingList,
      yuranWajibKadar,
      selectedYear,
      selectedMonth
    );

    // 3. Count statuses
    const paidCount = statusPegawaiBulanan.filter(s => s.Status === 'Telah Bayar' || s.Status === 'Lebihan Bayaran').length;
    const partialCount = statusPegawaiBulanan.filter(s => s.Status === 'Bayar Sebahagian').length;
    
    // Inactive is officers with non-active status is Exempted / Terkecuali
    const nonAktifCount = pegawaiList.filter(p => p.Status_Pegawai !== 'Aktif').length;
    const unpaidCount = statusPegawaiBulanan.filter(s => s.Status === 'Belum Bayar' && s.Jumlah_Sepatutnya > 0).length;

    // 4. Monthly collections breakdown
    const monthlyPayments = bayaranList.filter(
      b => b.Bulan === selectedMonth && b.Tahun === selectedYear
    );

    const kutipanYuranWajib = monthlyPayments.reduce((acc, curr) => acc + (curr.Yuran_Wajib || 0), 0);
    const kutipanParking = monthlyPayments.reduce((acc, curr) => acc + (curr.Bayaran_Parking || 0), 0);
    const kutipanLain = monthlyPayments.reduce((acc, curr) => acc + (curr.Bayaran_Lain || 0), 0);
    const kutipanKeseluruhan = monthlyPayments.reduce((acc, curr) => acc + (curr.Jumlah_Bayaran || 0), 0);

    // 5. Total arrears ("tunggakan terkini" - calculated for all active officers up to selected month)
    let totalTunggakan = 0;
    pegawaiList.forEach(p => {
      const { jumlahTunggakan } = kiraJumlahTunggakanPegawai(
        p,
        bayaranList,
        parkingList,
        yuranWajibKadar,
        selectedYear,
        selectedMonth
      );
      totalTunggakan += jumlahTunggakan;
    });

    return {
      totalPegawai,
      aktifPegawai,
      paidCount,
      partialCount,
      unpaidCount,
      nonAktifCount,
      kutipanYuranWajib,
      kutipanParking,
      kutipanLain,
      kutipanKeseluruhan,
      totalTunggakan,
      statusPegawaiBulanan
    };
  }, [pegawaiList, bayaranList, parkingList, yuranWajibKadar, selectedMonth, selectedYear]);

  // Filtered lists of status for quick preview
  const filteredStatusBulananList = useMemo(() => {
    return stats.statusPegawaiBulanan.filter(item => {
      // Name or ID match
      const nameCheck = item.Nama_Pegawai.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        item.ID_Pegawai.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Filter by unit / jawatan
      if (filterJawatan !== 'SEMUA') {
        const p = pegawaiList.find(peg => peg.ID_Pegawai === item.ID_Pegawai);
        return nameCheck && p?.Jawatan === filterJawatan;
      }
      return nameCheck;
    });
  }, [stats.statusPegawaiBulanan, searchQuery, filterJawatan, pegawaiList]);

  return (
    <div className="space-y-6">
      
      {/* Search & Filter Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 md:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Carian & Tapisan Bulanan</h2>
            <p className="text-xs text-slate-500">Pilih tempoh dan penapis statistik yuran pegawai JNN Terengganu</p>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Bulan</label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-hidden focus:ring-1 focus:ring-emerald-600 focus:bg-white transition-all cursor-pointer"
              >
                {SENARAI_BULAN.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tahun</label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-hidden focus:ring-1 focus:ring-emerald-600 focus:bg-white transition-all cursor-pointer"
              >
                {SENARAI_TAHUN.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <div className="col-span-2">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Carian Pegawai</label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Nama / ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full leading-tight bg-slate-50 border border-slate-200 text-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs font-semibold focus:outline-hidden focus:ring-1 focus:ring-emerald-600 focus:bg-white transition-all"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bento Grid Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Registered Officers */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 md:p-5 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pegawai Berdaftar</span>
            <span className="p-1.5 bg-sky-50 text-sky-700 rounded-lg border border-sky-100">
              <Users className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl md:text-3xl font-extrabold text-slate-900 leading-tight">
              {stats.totalPegawai} <span className="text-xs font-normal text-slate-400">orang</span>
            </h3>
            <p className="text-[10px] text-slate-500 mt-1">
              <span className="font-semibold text-emerald-600">{stats.aktifPegawai} Aktif</span> &bull; {stats.totalPegawai - stats.aktifPegawai} Tidak Aktif (Bersara/Pindah)
            </p>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-sky-100/10 rounded-full -mr-16 -mt-16 pointer-events-none" />
        </div>

        {/* Card 2: Collection Total This Month */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 md:p-5 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Keseluruhan Kutipan</span>
            <span className="p-1.5 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100">
              <TrendingUp className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl md:text-3xl font-extrabold text-[#0f5132] leading-tight">
              RM {stats.kutipanKeseluruhan.toFixed(2)}
            </h3>
            <p className="text-[10px] text-slate-500 mt-1">
              Bulan: <span className="font-semibold text-slate-700">{selectedMonth} {selectedYear}</span>
            </p>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-100/10 rounded-full -mr-16 -mt-16 pointer-events-none" />
        </div>

        {/* Card 3: Arrears Current */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 md:p-5 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Tunggakan Terkini</span>
            <span className={`p-1.5 rounded-lg border ${stats.totalTunggakan > 0 ? 'bg-rose-50 text-rose-700 border-rose-100' : 'bg-slate-50 text-slate-500'}`}>
              <AlertTriangle className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-4">
            <h3 className={`text-2xl md:text-3xl font-extrabold leading-tight ${stats.totalTunggakan > 0 ? 'text-rose-600' : 'text-slate-600'}`}>
              RM {stats.totalTunggakan.toFixed(2)}
            </h3>
            <p className="text-[10px] text-slate-500 mt-1">
              Kiraan terkumpul sehingga <span className="font-semibold text-slate-700">{selectedMonth}</span>
            </p>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-rose-100/10 rounded-full -mr-16 -mt-16 pointer-events-none" />
        </div>

        {/* Card 4: Parking Collections Specifically */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 md:p-5 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Kutipan Petak Parking</span>
            <span className="p-1.5 bg-amber-50 text-amber-700 rounded-lg border border-amber-100">
              <Wallet className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl md:text-3xl font-extrabold text-amber-700 leading-tight">
              RM {stats.kutipanParking.toFixed(2)}
            </h3>
            <p className="text-[10px] text-slate-500 mt-1">
              Wajib: <span className="font-semibold text-[#0a58ca]">RM{stats.kutipanYuranWajib}</span> &bull; Lain: RM{stats.kutipanLain}
            </p>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-100/10 rounded-full -mr-16 -mt-16 pointer-events-none" />
        </div>

      </div>

      {/* Details breakdown and simple bar distribution chart row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Payment statuses distribution */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b pb-2 mb-4">
              Status Pembayaran Pegawai
            </h3>
            
            <div className="space-y-4">
              {/* Telah Bayar */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-600">Telah Bayar & Lebih</span>
                  <span className="text-emerald-700 font-bold">{stats.paidCount} orang</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                    style={{ width: `${stats.totalPegawai > 0 ? (stats.paidCount / stats.totalPegawai) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* Bayar Sebahagian */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-600">Bayar Sebahagian</span>
                  <span className="text-amber-700 font-bold">{stats.partialCount} orang</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-amber-500 rounded-full transition-all duration-500" 
                    style={{ width: `${stats.totalPegawai > 0 ? (stats.partialCount / stats.totalPegawai) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* Belum Bayar */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-600">Belum Membayar</span>
                  <span className="text-rose-700 font-bold">{stats.unpaidCount} orang</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-rose-500 rounded-full transition-all duration-500" 
                    style={{ width: `${stats.totalPegawai > 0 ? (stats.unpaidCount / stats.totalPegawai) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* Tidak Aktif / Terkecuali */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-600">Bersara / Berpindah (Terkecuali)</span>
                  <span className="text-slate-600 font-bold">{stats.nonAktifCount} orang</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-slate-400 rounded-full transition-all duration-500" 
                    style={{ width: `${stats.totalPegawai > 0 ? (stats.nonAktifCount / stats.totalPegawai) * 100 : 0}%` }}
                  />
                </div>
              </div>

            </div>
          </div>

          <div className="mt-6 border-t pt-4">
            <button 
              onClick={() => onNavigateToTab(3)} // Index 3 is Semak Status Pembayaran
              className="w-full text-center text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 p-2.5 rounded-xl transition-all"
            >
              Semak Status Setiap Pegawai &rarr;
            </button>
          </div>
        </div>

        {/* Quick Actions Panel */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b pb-2 mb-4">
              Pintas Tindakan Pantas
            </h3>
            
            <div className="grid grid-cols-1 gap-3">
              <button 
                onClick={() => onNavigateToTab(2)} // 2 is Rekod Bayaran
                className="flex items-center gap-3 p-3 text-left hover:bg-emerald-50 rounded-xl border border-slate-100 hover:border-emerald-200 transition-all group"
              >
                <span className="p-2 bg-emerald-100 text-emerald-800 rounded-lg group-hover:bg-emerald-200 transition-colors">
                  <TrendingUp className="h-4 w-4" />
                </span>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Rekod Pembayaran Yuran</h4>
                  <p className="text-[10px] text-slate-500">Mula borang bayaran RM25/parking pegawai</p>
                </div>
              </button>

              <button 
                onClick={() => onNavigateToTab(1)} // 1 is Daftar Pegawai
                className="flex items-center gap-3 p-3 text-left hover:bg-sky-50 rounded-xl border border-slate-100 hover:border-sky-200 transition-all group"
              >
                <span className="p-2 bg-sky-100 text-sky-800 rounded-lg group-hover:bg-sky-200 transition-colors">
                  <Users className="h-4 w-4" />
                </span>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Daftar Pegawai Baru</h4>
                  <p className="text-[10px] text-slate-500">Tambah gred, jawatan, e-mel dan telefon pegawai</p>
                </div>
              </button>

              <button 
                onClick={() => onNavigateToTab(5)} // 5 is Laporan
                className="flex items-center gap-3 p-3 text-left hover:bg-amber-50 rounded-xl border border-slate-100 hover:border-amber-200 transition-all group"
              >
                <span className="p-2 bg-amber-100 text-amber-800 rounded-lg group-hover:bg-amber-200 transition-colors">
                  <Inbox className="h-4 w-4" />
                </span>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Jana Laporan & Eksport</h4>
                  <p className="text-[10px] text-slate-500 font-mono">Eksport CSV, cetak laporan mesyuarat, tunggakan bulanan</p>
                </div>
              </button>
            </div>
          </div>

          <div className="mt-4 text-[10px] text-slate-400 text-center border-t pt-4">
            Akses Dikawal: Log Aktiviti merekod setiap tindak balas penambahan maklumat.
          </div>
        </div>

        {/* Collection details breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b pb-2 mb-4">
              Butiran Kutipan {selectedMonth} {selectedYear}
            </h3>

            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between pb-2 border-b border-dashed border-slate-150">
                <span className="text-slate-500">Yuran Wajib (Wajib)</span>
                <span className="font-mono font-bold text-slate-800">RM {stats.kutipanYuranWajib.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-dashed border-slate-150">
                <span className="text-slate-500">Bayaran Petak Parking</span>
                <span className="font-mono font-bold text-slate-800">RM {stats.kutipanParking.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-dashed border-slate-150">
                <span className="text-slate-500">Kutipan Lain-lain Sumbangan</span>
                <span className="font-mono font-bold text-slate-800">RM {stats.kutipanLain.toFixed(2)}</span>
              </div>
              <div className="flex justify-between p-2.5 bg-slate-50 border rounded-lg">
                <span className="text-slate-700 font-bold">Kutipan Diperolehi</span>
                <span className="font-mono font-extrabold text-emerald-800">RM {stats.kutipanKeseluruhan.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 bg-slate-100/50 p-2.5 rounded-lg border text-[10px] text-slate-500 flex items-center gap-2">
            <Clock className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Kadar Yuran Wajib semasa adalah <strong>RM{yuranWajibKadar.toFixed(2)}</strong> mengikut tetapan sistem.</span>
          </div>
        </div>

      </div>

      {/* Secondary Table Row: Real-time quick preview of filtered payments */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              Status Pembayaran Pegawai ({selectedMonth} {selectedYear})
            </h3>
            <p className="text-[11px] text-slate-500">Senarai ringkas mengikut tapisan semasa. Bilangan dipaparkan: {filteredStatusBulananList.length} orang</p>
          </div>
          <div className="flex gap-2">
            <select
              value={filterJawatan}
              onChange={(e) => setFilterJawatan(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer"
            >
              {senaraiJawatan.map(jw => (
                <option key={jw} value={jw}>{jw}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100 uppercase tracking-wider">
              <tr>
                <th className="py-2.5 px-3">ID / Nama Pegawai</th>
                <th className="py-2.5 px-3">Jumlah Sepatutnya</th>
                <th className="py-2.5 px-3">Telah Dibayar</th>
                <th className="py-2.5 px-3 text-center">Baki</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-right">Tarikh Akhir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredStatusBulananList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Tiada rekod pegawai memenuhi tapisan
                  </td>
                </tr>
              ) : (
                filteredStatusBulananList.map(item => {
                  return (
                    <tr key={item.ID_Pegawai} className="hover:bg-slate-50 transition-colors">
                      <td className="py-2.5 px-3">
                        <span className="block font-bold text-slate-800">{item.Nama_Pegawai}</span>
                        <span className="font-mono text-[10px] text-slate-400">{item.ID_Pegawai}</span>
                      </td>
                      <td className="py-2.5 px-3 font-mono">RM {item.Jumlah_Sepatutnya.toFixed(2)}</td>
                      <td className="py-2.5 px-3 font-mono text-emerald-800">RM {item.Jumlah_Dibayar.toFixed(2)}</td>
                      <td className={`py-2.5 px-3 font-mono text-center ${item.Baki > 0 ? 'text-rose-600 font-bold bg-rose-50/50 rounded-md' : 'text-slate-500'}`}>
                        {item.Baki > 0 ? `+RM ${item.Baki.toFixed(2)}` : `RM ${item.Baki.toFixed(2)}`}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                          item.Status === 'Telah Bayar' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                          item.Status === 'Lebihan Bayaran' ? 'bg-teal-100 text-teal-800 border border-teal-200' :
                          item.Status === 'Bayar Sebahagian' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                          'bg-rose-100 text-rose-800 border border-rose-200'
                        }`}>
                          {item.Status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-500 font-mono">{item.Tarikh_Akhir_Bayaran}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
