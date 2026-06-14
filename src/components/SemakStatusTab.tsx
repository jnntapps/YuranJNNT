/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, Clipboard, Calendar, FileText, Printer, CheckCircle2, AlertTriangle, AlertCircle, MessageCircle, X, ExternalLink, HelpCircle 
} from 'lucide-react';
import { Pegawai, Bayaran, StatusBulanan, StatusBayaran, SENARAI_BULAN, SENARAI_TAHUN } from '../types';
import { janaSemuaStatusBulanan, kiraJumlahTunggakanPegawai } from '../initialData';

interface SemakStatusTabProps {
  pegawaiList: Pegawai[];
  bayaranList: Bayaran[];
  parkingList: any[];
  yuranWajibKadar: number;
  onSelectBayaranUntukResit: (bayaran: Bayaran) => void;
  tahunSemasa: number;
}

export default function SemakStatusTab({
  pegawaiList,
  bayaranList,
  parkingList,
  yuranWajibKadar,
  onSelectBayaranUntukResit,
  tahunSemasa
}: SemakStatusTabProps) {

  // Filtration selectors
  const [selectedMonth, setSelectedMonth] = useState<string>(
    SENARAI_BULAN[new Date().getMonth()] || 'Jun'
  );
  const [selectedYear, setSelectedYear] = useState<number>(tahunSemasa);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'SEMUA' | StatusBayaran>('SEMUA');

  // Individual statement view state
  const [selectedPegawaiForStatement, setSelectedPegawaiForStatement] = useState<Pegawai | null>(null);

  // Generate statuses dynamically for current Selection
  const allMonthlyStatuses = useMemo(() => {
    return janaSemuaStatusBulanan(
      pegawaiList,
      bayaranList,
      parkingList,
      yuranWajibKadar,
      selectedYear,
      selectedMonth
    );
  }, [pegawaiList, bayaranList, parkingList, yuranWajibKadar, selectedMonth, selectedYear]);

  // Main list filtration
  const filteredStatuses = useMemo(() => {
    return allMonthlyStatuses.filter(item => {
      const p = pegawaiList.find(peg => peg.ID_Pegawai === item.ID_Pegawai);
      
      const matchSearch = item.Nama_Pegawai.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.ID_Pegawai.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchStatus = statusFilter === 'SEMUA' || item.Status === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [allMonthlyStatuses, searchQuery, statusFilter, pegawaiList]);

  // Generate WhatsApp text reminder
  const handleGenerateWhatsApp = (item: StatusBulanan) => {
    const p = pegawaiList.find(peg => peg.ID_Pegawai === item.ID_Pegawai);
    if (!p) return;

    const WA_TEXT = `Assalamualaikum & Salam Sejahtera Tuan/Puan *${item.Nama_Pegawai}*,

Peringatan mesra dari *Bendahari Jemaah Nazir Negeri Terengganu*.

Dimaklumkan bahawa rekod caruman yuran kebajikan anda bagi bulan *${item.Bulan} ${item.Tahun}* masih tertunggak:
• *Yuran Wajib:* RM25.00
${p.Kategori_Bayaran.includes('Parking') ? '• *Yuran Parking:* RM30.00\n' : ''}• *Jumlah Sepatutnya:* RM${item.Jumlah_Sepatutnya.toFixed(2)}
• *Telah Dibayar:* RM${item.Jumlah_Dibayar.toFixed(2)}
• *Baki Tunggakan:* *RM${item.Baki.toFixed(2)}*

Mohon pihak tuan/puan membuat bayaran secara Tunai, Online Transfer atau QR Pay di kaunter Bendahari pejabat. Abaikan mesej ini jika pembayaran telah diselesaikan atau dilaraskan.

Terima kasih atas kerjasama anda.`;

    const encodedText = encodeURIComponent(WA_TEXT);
    const telFiltered = p.No_Telefon ? p.No_Telefon.replace(/[^0-9]/g, '') : '';
    // Format Malaysian number prefixes if needed
    const telFinal = telFiltered.startsWith('0') ? `6${telFiltered}` : telFiltered;
    
    // Copy to clipboard
    navigator.clipboard.writeText(WA_TEXT);
    alert('Teks peringatan WhatsApp rasmi disalin ke clipboard! Anda boleh menampalnya terus.');

    if (telFinal) {
      window.open(`https://wa.me/${telFinal}?text=${encodedText}`, '_blank');
    } else {
      window.open(`https://wa.me/?text=${encodedText}`, '_blank');
    }
  };

  // Compute stats for individual statement and check entire history (Jan - Dec 2026) for selected officer
  const statementData = useMemo(() => {
    if (!selectedPegawaiForStatement) return null;
    const peg = selectedPegawaiForStatement;

    // Get all payments made by this officer ever
    const allOfficerPayments = bayaranList.filter(
      b => b.ID_Pegawai === peg.ID_Pegawai
    ).sort((a, b) => b.Tarikh_Bayaran.localeCompare(a.Tarikh_Bayaran));

    // Calculate arrears details year-to-date (Jan 2026 -> Dec 2026)
    const { jumlahTunggakan, bulanTunggakanList } = kiraJumlahTunggakanPegawai(
      peg,
      bayaranList,
      parkingList,
      yuranWajibKadar,
      selectedYear,
      selectedMonth
    );

    // Sum paid historically
    const totalTelahDibayar = allOfficerPayments.reduce((acc, curr) => acc + curr.Jumlah_Bayaran, 0);

    return {
      allOfficerPayments,
      jumlahTunggakan,
      bulanTunggakanList,
      totalTelahDibayar
    };
  }, [selectedPegawaiForStatement, bayaranList, parkingList, yuranWajibKadar, selectedYear, selectedMonth]);

  const handlePrintStatement = () => {
    if (!selectedPegawaiForStatement || !statementData) return;
    const peg = selectedPegawaiForStatement;
    const info = statementData;

    const printWin = window.open('', '_blank');
    if (printWin) {
      printWin.document.write(`
        <html>
          <head>
            <title>Penyata Kewangan Individu - ${peg.Nama_Pegawai}</title>
            <script src="https://cdn.tailwindcss.com"></script>
            <style>
              body { font-family: sans-serif; padding: 40px; background: white; color: black; }
              @media print {
                body { padding: 0; }
                .no-print { display: none !important; }
              }
            </style>
          </head>
          <body>
            <div class="max-w-3xl mx-auto border p-8 rounded-lg">
              <div class="text-center border-b pb-4 mb-6">
                <h1 class="text-xl font-bold uppercase tracking-wide">JEMAAH NAZIR NEGERI TERENGGANU</h1>
                <p class="text-sm text-slate-500">Penyata Kewangan Dan Pembayaran Yuran Kebajikan Pegawai</p>
              </div>

              <div class="grid grid-cols-2 gap-4 text-xs mb-6 bg-slate-50 p-4 rounded-lg">
                <div>
                  <p class="text-slate-400">NAMA PEGAWAI</p>
                  <p class="font-bold text-sm text-slate-800">${peg.Nama_Pegawai}</p>
                  <p class="text-slate-500 mt-1">ID Pegawai: ${peg.ID_Pegawai}</p>
                </div>
                <div class="text-right">
                  <p class="text-slate-400">JAWATAN & GRED</p>
                  <p class="font-bold text-slate-800">${peg.Jawatan}</p>
                  <p class="text-slate-500 mt-1">Gred: ${peg.Gred} &bull; Unit: ${peg.Unit}</p>
                </div>
              </div>

              <div class="mb-6 grid grid-cols-3 gap-3">
                <div class="bg-emerald-50 border border-emerald-150 p-3 rounded text-center">
                  <p class="text-[10px] text-emerald-800 font-bold uppercase tracking-wider">Kutipan Diselesai</p>
                  <p class="text-lg font-mono font-bold text-emerald-950 mt-1">RM ${info.totalTelahDibayar.toFixed(2)}</p>
                </div>
                <div class="bg-rose-50 border border-rose-150 p-3 rounded text-center">
                  <p class="text-[10px] text-rose-800 font-bold uppercase tracking-wider">Tunggakan Terkumpul</p>
                  <p class="text-lg font-mono font-bold text-rose-950 mt-1">RM ${info.jumlahTunggakan.toFixed(2)}</p>
                </div>
                <div class="bg-slate-100 border border-slate-200 p-3 rounded text-center">
                  <p class="text-[10px] text-slate-600 font-bold uppercase tracking-wider">Bulan Tertunda</p>
                  <p class="text-sm font-semibold text-slate-800 mt-2">${info.bulanTunggakanList.join(', ') || 'TIADA'}</p>
                </div>
              </div>

              <h3 class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Sejarah Transaksi Lunas</h3>
              <table class="w-full text-xs text-left border-collapse border">
                <thead>
                  <tr class="bg-slate-50">
                    <th class="py-2 px-3 border">ID Resit</th>
                    <th class="py-2 px-3 border">Bulan Buku</th>
                    <th class="py-2 px-3 border">Tarikh Bayaran</th>
                    <th class="py-2 px-3 border">Sektor</th>
                    <th class="py-2 px-3 border text-right">Yuran (RM)</th>
                    <th class="py-2 px-3 border text-right">Parking (RM)</th>
                    <th class="py-2 px-3 border text-right">Jumlah Bersih</th>
                  </tr>
                </thead>
                <tbody>
                  ${info.allOfficerPayments.map(p => `
                    <tr>
                      <td class="py-2 px-3 border font-mono">${p.ID_Bayaran}</td>
                      <td class="py-2 px-3 border font-bold">${p.Bulan} ${p.Tahun}</td>
                      <td class="py-2 px-3 border font-mono">${p.Tarikh_Bayaran}</td>
                      <td class="py-2 px-3 border text-slate-500">${p.Kaedah_Bayaran}</td>
                      <td class="py-2 px-3 border text-right font-mono">${p.Yuran_Wajib.toFixed(2)}</td>
                      <td class="py-2 px-3 border text-right font-mono">${p.Bayaran_Parking.toFixed(2)}</td>
                      <td class="py-2 px-3 border text-right font-mono font-bold text-emerald-800">RM ${p.Jumlah_Bayaran.toFixed(2)}</td>
                    </tr>
                  `).join('')}
                  ${info.allOfficerPayments.length === 0 ? `
                    <tr>
                      <td colspan="7" class="py-6 text-center text-slate-400">Tiada rekod bayaran dikesan dalam pangkalan data.</td>
                    </tr>
                  ` : ''}
                </tbody>
              </table>

              <div class="mt-8 text-center text-[10px] text-slate-400 border-t pt-4">
                Laporan ini dikeluarkan secara auto oleh Urus Setia Kewangan Jemaah Nazir Negeri Terengganu.
              </div>
            </div>
            <script>window.onload = function() { window.print(); }</script>
          </body>
        </html>
      `);
      printWin.document.close();
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Search Header Controls */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 md:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Semakan Status Pembayaran Pegawai</h2>
            <p className="text-xs text-slate-500">Jumlah tunggakan terkumpul dikira secara dinamik mengikut profil gred denda bulanan</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Bulan Buku</label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
              >
                {SENARAI_BULAN.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Tahun</label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
              >
                {SENARAI_TAHUN.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Cari Pegawai</label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari nama / ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg pl-7 pr-2.5 py-1.5 text-xs font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Penapis Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <option value="SEMUA">Semua Status</option>
                <option value="Telah Bayar">Telah Bayar</option>
                <option value="Belum Bayar">Belum Bayar</option>
                <option value="Bayar Sebahagian">Bayar Sebahagian</option>
                <option value="Lebihan Bayaran">Lebihan Bayaran</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Statuses Table of Officers for Month */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#f8f9fa] text-slate-500 font-bold border-b border-slate-100 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Pegawai (ID)</th>
                <th className="py-3 px-4 text-center">Bulan Tempoh</th>
                <th className="py-3 px-4 text-center">Jumlah Sepatutnya</th>
                <th className="py-3 px-4 text-center">Telah Dibayar</th>
                <th className="py-3 px-4 text-center text-rose-600">Baki Tertunggak</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Tindakan Khusus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredStatuses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Tiada rekod status pembayaran mengikut tapisan.
                  </td>
                </tr>
              ) : (
                filteredStatuses.map(item => {
                  const p = pegawaiList.find(peg => peg.ID_Pegawai === item.ID_Pegawai)!;
                  const isDelinquent = item.Baki > 0 && item.Status !== 'Telah Bayar';

                  return (
                    <tr key={item.ID_Pegawai} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <span className="block font-bold text-slate-800">{item.Nama_Pegawai}</span>
                        <span className="font-mono text-[10px] text-slate-400">{item.ID_Pegawai} &bull; {p?.Status_Pegawai || 'Aktif'}</span>
                      </td>

                      <td className="py-3 px-4 text-center font-bold text-slate-600">{item.Bulan} {item.Tahun}</td>
                      
                      <td className="py-3 px-4 text-center font-mono">RM {item.Jumlah_Sepatutnya.toFixed(2)}</td>
                      
                      <td className="py-3 px-4 text-center font-mono text-emerald-800">RM {item.Jumlah_Dibayar.toFixed(2)}</td>
                      
                      <td className={`py-3 px-4 text-center font-mono font-bold ${item.Baki > 0 ? 'text-rose-600 bg-rose-50/70' : 'text-slate-500 bg-slate-50/50'}`}>
                        RM {item.Baki.toFixed(2)}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                          item.Status === 'Telah Bayar' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                          item.Status === 'Lebihan Bayaran' ? 'bg-teal-100 text-teal-800 border border-teal-200' :
                          item.Status === 'Bayar Sebahagian' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                          'bg-rose-100 text-rose-800 border border-rose-250'
                        }`}>
                          {item.Status}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          
                          {/* Penyata Kewangan Button */}
                          <button
                            onClick={() => setSelectedPegawaiForStatement(p)}
                            className="p-1 px-2.2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded font-bold text-[10px] inline-flex items-center gap-1"
                            title="Sejarah Penyata"
                          >
                            <FileText className="h-3 w-3 text-slate-500" />
                            Penyata
                          </button>

                          {/* WhatsApp Reminder if baki > 0 */}
                          {item.Baki > 0 && p?.Status_Pegawai === 'Aktif' && (
                            <button
                              onClick={() => handleGenerateWhatsApp(item)}
                              className="p-1 px-2 bg-emerald-50 hover:bg-emerald-150 text-emerald-800 border border-emerald-200 rounded font-bold text-[10px] inline-flex items-center gap-1"
                              title="Picu peringatan WhatsApp"
                            >
                              <MessageCircle className="h-3 w-3 text-emerald-600" />
                              WhatsApp
                            </button>
                          )}

                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Individual Statement Modal Overlay */}
      {selectedPegawaiForStatement && statementData ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-100">
            
            <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
              <span className="font-semibold tracking-wide text-xs uppercase text-amber-300">Penyata Akaun Yuran Individu</span>
              <button 
                onClick={() => setSelectedPegawaiForStatement(null)}
                className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[80vh]">
              {/* Header profile */}
              <div className="bg-slate-50 border p-4 rounded-xl grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold mb-6">
                <div>
                  <p className="text-slate-400 uppercase text-[9px] tracking-wider mb-0.5">Pegawai</p>
                  <h3 className="text-sm font-bold text-slate-800">{selectedPegawaiForStatement.Nama_Pegawai}</h3>
                  <p className="text-slate-500 mt-1 font-mono">ID: {selectedPegawaiForStatement.ID_Pegawai} &bull; Emel: {selectedPegawaiForStatement.Emel || 'Tiada'}</p>
                </div>
                <div className="md:text-right">
                  <p className="text-slate-400 uppercase text-[9px] tracking-wider mb-0.5">Jawatan & Sektor</p>
                  <p className="text-slate-800 font-bold">{selectedPegawaiForStatement.Jawatan}</p>
                  <p className="text-slate-500 mt-0.5">Kategori: <strong className="text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded inline-block text-[10px] border border-emerald-100">{selectedPegawaiForStatement.Kategori_Bayaran}</strong></p>
                </div>
              </div>

              {/* Stats bento indicators */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-center text-xs">
                  <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Kutipan Diselesai</span>
                  <p className="text-base font-extrabold text-emerald-800 mt-1 font-mono">RM {statementData.totalTelahDibayar.toFixed(2)}</p>
                </div>
                <div className="bg-rose-50 border border-rose-200 p-3 rounded-xl text-center text-xs">
                  <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Tunggakan Buku Semasa</span>
                  <p className="text-base font-extrabold text-rose-800 mt-1 font-mono">RM {statementData.jumlahTunggakan.toFixed(2)}</p>
                </div>
                <div className="bg-slate-100 border p-3 rounded-xl text-center text-xs flex flex-col justify-center">
                  <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Bulan Terkandas dikesan</span>
                  <p className="text-[10px] font-bold text-slate-600 mt-1 truncate">{statementData.bulanTunggakanList.join(', ') || 'Semua Lunas!'}</p>
                </div>
              </div>

              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Semua Rekod Bayaran Tersimpan ({selectedPegawaiForStatement.Nama_Pegawai})</h4>
              <div className="overflow-x-auto border rounded-xl shadow-2xs">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#f8f9fa] border-b font-bold text-slate-500 uppercase tracking-wider">
                    <tr>
                      <th className="py-2.5 px-3">ID Resit</th>
                      <th className="py-2.5 px-3">Bulan Caruman</th>
                      <th className="py-2.5 px-3">Tarikh Bayaran</th>
                      <th className="py-2.5 px-3">Perekod</th>
                      <th className="py-2.5 px-3 text-right">Yuran (RM)</th>
                      <th className="py-2.5 px-3 text-right">Parking (RM)</th>
                      <th className="py-2.5 px-3 text-right">Lunas Bersih</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y font-medium text-slate-600">
                    {statementData.allOfficerPayments.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-400">
                          Tiada sejarah perpustakaan caruman bagi pegawai ini.
                        </td>
                      </tr>
                    ) : (
                      statementData.allOfficerPayments.map(p => (
                        <tr key={p.ID_Bayaran} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 font-mono text-[11px] font-bold">{p.ID_Bayaran}</td>
                          <td className="py-2.5 px-3 font-bold text-slate-800">{p.Bulan} {p.Tahun}</td>
                          <td className="py-2.5 px-3 font-mono text-[10px] text-slate-500">{p.Tarikh_Bayaran}</td>
                          <td className="py-2.5 px-3 text-slate-500">{p.Direkod_Oleh}</td>
                          <td className="py-2.5 px-3 text-right font-mono">{p.Yuran_Wajib.toFixed(2)}</td>
                          <td className="py-2.5 px-3 text-right font-mono">{p.Bayaran_Parking.toFixed(2)}</td>
                          <td className="py-2.5 px-3 text-right text-emerald-800 font-mono font-bold">RM {p.Jumlah_Bayaran.toFixed(2)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

            </div>

            {/* Footer actions for statement */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-slate-50 border-t">
              <button
                onClick={() => setSelectedPegawaiForStatement(null)}
                className="px-4 py-2 border rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-semibold"
              >
                Tutup
              </button>
              <button
                onClick={handlePrintStatement}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-slate-800 text-white rounded-lg text-xs font-bold shadow hover:bg-slate-900 transition-all cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                Cetak Penyata Pegawai
              </button>
            </div>

          </div>
        </div>
      ) : null}

    </div>
  );
}
