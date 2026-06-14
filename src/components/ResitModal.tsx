/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import { X, Printer, CheckCircle, Download, FileText } from 'lucide-react';
import { Bayaran } from '../types';

interface ResitModalProps {
  bayaran: Bayaran | null;
  onClose: () => void;
  namaOrganisasi?: string;
}

export default function ResitModal({ bayaran, onClose, namaOrganisasi = 'Jemaah Nazir Negeri Terengganu' }: ResitModalProps) {
  if (!bayaran) return null;

  const handlePrint = () => {
    const printContent = document.getElementById('print-receipt-area');
    if (!printContent) return;

    const originalContent = document.body.innerHTML;
    // Simple custom print template strategy
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Resit Pembayaran - ${bayaran.ID_Bayaran}</title>
            <script src="https://cdn.tailwindcss.com"></script>
            <style>
              body { font-family: 'Inter', sans-serif; padding: 40px; background: white; color: black; }
              @media print {
                body { padding: 0; }
                .no-print { display: none !important; }
              }
            </style>
          </head>
          <body>
            <div class="max-w-2xl mx-auto border-2 border-slate-300 p-8 rounded-lg bg-white">
              <div class="text-center border-b pb-6 mb-6">
                <div class="flex justify-center mb-2">
                  <span class="text-xs font-mono px-3 py-1 bg-slate-100 rounded border">KERAJAAN MALAYSIA</span>
                </div>
                <h1 class="text-xl font-bold uppercase tracking-wide text-slate-800">${namaOrganisasi}</h1>
                <p class="text-sm text-slate-500 mt-1">Jabatan Pendidikan Negeri Terengganu</p>
                <p class="text-xs text-slate-400">Perekodan Yuran Kebajikan & Kesejahteraan Pegawai Nazir</p>
              </div>

              <div class="text-center mb-6">
                <span class="text-md font-bold text-emerald-700 bg-emerald-50 px-4 py-1 rounded-full border border-emerald-200">
                  RESIT RASMI PEMBAYARAN
                </span>
              </div>

              <div class="grid grid-cols-2 gap-4 text-xs mb-6 border-b pb-4">
                <div>
                  <p class="text-slate-400">NO. RESIT / ID</p>
                  <p class="font-mono font-bold text-sm text-slate-800">${bayaran.ID_Bayaran}</p>
                </div>
                <div class="text-right">
                  <p class="text-slate-400">TARIKH TRANSISI</p>
                  <p class="font-bold text-slate-800">${bayaran.Tarikh_Bayaran}</p>
                </div>
                <div>
                  <p class="text-slate-400">NAMA PEGAWAI</p>
                  <p class="font-bold text-slate-800">${bayaran.Nama_Pegawai} (${bayaran.ID_Pegawai})</p>
                </div>
                <div class="text-right">
                  <p class="text-slate-400">BULAN & TAHUN YURAN</p>
                  <p class="font-bold text-slate-800">${bayaran.Bulan} ${bayaran.Tahun}</p>
                </div>
              </div>

              <div class="space-y-3 text-sm mb-8">
                <h3 class="font-semibold text-slate-700 text-xs uppercase tracking-wider mb-2">Butiran Kutipan</h3>
                
                <div class="flex justify-between items-center bg-slate-50 p-2 rounded">
                  <span class="text-slate-600">1. Yuran Wajib JNN (RM25.00)</span>
                  <span class="font-mono font-semibold">RM ${bayaran.Yuran_Wajib.toFixed(2)}</span>
                </div>

                <div class="flex justify-between items-center bg-slate-50 p-2 rounded">
                  <span class="text-slate-600">2. Bayaran Petak Parking Bulanan WAN</span>
                  <span class="font-mono font-semibold">RM ${bayaran.Bayaran_Parking.toFixed(2)}</span>
                </div>

                <div class="flex justify-between items-center bg-slate-50 p-2 rounded">
                  <span class="text-slate-600">3. Bayaran Lain / Sumbangan Tambahan</span>
                  <span class="font-mono font-semibold">RM ${bayaran.Bayaran_Lain.toFixed(2)}</span>
                </div>

                <div class="flex justify-between items-center bg-emerald-50 border-t border-emerald-200 p-3 rounded font-bold text-emerald-800 text-md">
                  <span>JUMLAH KESELURUHAN DITERIMA</span>
                  <span class="font-mono">RM ${bayaran.Jumlah_Bayaran.toFixed(2)}</span>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4 text-xs mb-8">
                <div class="bg-slate-50 p-3 rounded">
                  <p class="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">INFO TRANSAKSI</p>
                  <p class="mt-1"><span class="text-slate-500">Kaedah:</span> <span class="font-bold">${bayaran.Kaedah_Bayaran}</span></p>
                  <p><span class="text-slate-500">No. Rujukan:</span> <span class="font-mono font-bold">${bayaran.No_Rujukan || 'TIADA (TUNAI)'}</span></p>
                  <p><span class="text-slate-500">Masa Rekod:</span> <span>${new Date(bayaran.Masa_Rekod).toLocaleString()}</span></p>
                </div>
                <div class="bg-slate-50 p-3 rounded text-right flex flex-col justify-between">
                  <div>
                    <p class="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">DIREKODKAN OLEH</p>
                    <p class="font-bold mt-1 text-slate-700">${bayaran.Direkod_Oleh}</p>
                  </div>
                  <div>
                    <span class="text-[10px] px-2 py-0.5 rounded ${
                      bayaran.Status_Bayaran === 'Telah Bayar' || bayaran.Status_Bayaran === 'Lebihan Bayaran' 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : 'bg-amber-100 text-amber-800'
                    }">${bayaran.Status_Bayaran}</span>
                  </div>
                </div>
              </div>

              <div class="border-t pt-8 mt-12 grid grid-cols-2 gap-12 text-xs">
                <div class="text-center">
                  <div class="h-12 border-b border-dashed border-slate-300 w-32 mx-auto"></div>
                  <p class="mt-2 text-slate-500">Tandatangan Pembayar</p>
                </div>
                <div class="text-center">
                  <div class="h-12 border-b border-dashed border-slate-300 w-32 mx-auto flex items-end justify-center">
                    <span class="text-[9px] font-mono text-emerald-600 tracking-wider">LULUS SECARA DIGITAL</span>
                  </div>
                  <p class="mt-2 text-slate-500">Tandatangan Bendahari / Urus Setia</p>
                </div>
              </div>

              <div class="text-center mt-6 text-[9px] text-slate-400 border-t pt-4">
                Sistem Pembayaran Yuran JNN Terengganu &bull; Dijana secara elektronik &bull; Tiada tandatangan fizikal diperlukan.
              </div>
            </div>
            <script>
              window.onload = function() { window.print(); }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-amber-400" />
            <span className="font-semibold tracking-wide">Papar Resit Rasmi</span>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Receipt display */}
        <div className="p-6 md:p-8 max-h-[75vh] overflow-y-auto" id="print-receipt-area">
          <div className="border border-slate-200 p-6 rounded-xl bg-slate-50/50">
            {/* Logo/Org Header */}
            <div className="text-center border-b border-slate-200 pb-5 mb-5">
              <span className="text-[10px] font-semibold tracking-widest text-[#d4af37] bg-slate-950 px-2.5 py-0.5 rounded-md uppercase">
                Malaysia
              </span>
              <h2 className="text-lg font-bold text-slate-900 mt-2 uppercase tracking-tight">
                {namaOrganisasi}
              </h2>
              <p className="text-xs text-slate-500">Jabatan Pendidikan Negeri Terengganu</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Sistem Kawalan Kebajikan & Pengurusan Yuran Pegawai</p>
            </div>

            {/* Receipt Ribbon */}
            <div className="flex justify-center mb-6">
              <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider">
                <CheckCircle className="h-4 w-4 text-emerald-600" />
                Resit Rasmi Pembayaran
              </div>
            </div>

            {/* Base info details */}
            <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs border-b border-slate-200 pb-4 mb-5">
              <div>
                <span className="text-slate-400 block uppercase font-medium text-[9px] tracking-wider">No. Resit / ID</span>
                <span className="font-mono font-bold text-slate-800 text-sm">{bayaran.ID_Bayaran}</span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block uppercase font-medium text-[9px] tracking-wider">Tarikh Bayaran</span>
                <span className="font-semibold text-slate-800">{bayaran.Tarikh_Bayaran}</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase font-medium text-[9px] tracking-wider">Nama Pegawai</span>
                <span className="font-semibold text-slate-800">{bayaran.Nama_Pegawai} ({bayaran.ID_Pegawai})</span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block uppercase font-medium text-[9px] tracking-wider">Bulan & Tahun Caruman</span>
                <span className="font-semibold text-slate-800">{bayaran.Bulan} {bayaran.Tahun}</span>
              </div>
            </div>

            {/* Breakdown table list */}
            <div className="space-y-2 mb-6">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Rincian Pembayaran</h4>
              
              <div className="flex justify-between items-center py-2 px-3 bg-white border border-slate-100 rounded-lg text-xs shadow-xs">
                <span className="text-slate-600 font-medium">1. Yuran Wajib Bulanan JNN (Wajib)</span>
                <span className="font-mono font-bold text-slate-800">RM {bayaran.Yuran_Wajib.toFixed(2)}</span>
              </div>

              <div className="flex justify-between items-center py-2 px-3 bg-white border border-slate-100 rounded-lg text-xs shadow-xs">
                <span className="text-slate-600 font-medium">2. Kadar Guna Petak Parking Swasta</span>
                <span className="font-mono font-bold text-slate-800">RM {bayaran.Bayaran_Parking.toFixed(2)}</span>
              </div>

              <div className="flex justify-between items-center py-2 px-3 bg-white border border-slate-100 rounded-lg text-xs shadow-xs">
                <span className="text-slate-600 font-medium">3. Sumbangan Tambahan / Kebajikan / Lain</span>
                <span className="font-mono font-bold text-slate-800">RM {bayaran.Bayaran_Lain.toFixed(2)}</span>
              </div>

              <div className="flex justify-between items-center py-3 px-4 bg-[#0a3622]/5 border border-emerald-200 rounded-xl text-emerald-950 font-bold text-sm mt-3 shadow-xs">
                <span className="uppercase text-xs tracking-wider text-emerald-900">Jumlah Keseluruhan</span>
                <span className="font-mono text-base text-emerald-800">RM {bayaran.Jumlah_Bayaran.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Method / Audit log */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs mb-6">
              <div className="bg-white border border-slate-200 p-3 rounded-lg">
                <span className="text-[9px] text-slate-400 uppercase font-semibold tracking-wider block">Spesifikasi Transaksi</span>
                <p className="mt-1"><span className="text-slate-500">Kaedah:</span> <span className="font-bold text-slate-700">{bayaran.Kaedah_Bayaran}</span></p>
                <p><span className="text-slate-500">No. Rujukan:</span> <span className="font-mono font-bold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded text-[11px]">{bayaran.No_Rujukan || 'TUNAI/TIADA'}</span></p>
                <p><span className="text-slate-500">Masa Log:</span> <span className="text-slate-600">{new Date(bayaran.Masa_Rekod).toLocaleTimeString()}</span></p>
              </div>
              <div className="bg-white border border-slate-200 p-3 rounded-lg text-left md:text-right flex flex-col justify-between">
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-semibold tracking-wider block">Urus Setia Perekod</span>
                  <p className="font-bold text-slate-700 mt-1">{bayaran.Direkod_Oleh}</p>
                </div>
                <div className="mt-2 md:mt-0">
                  <span className={`inline-block text-[10px] uppercase tracking-wider font-semibold px-2.5 py-0.5 rounded-full ${
                    bayaran.Status_Bayaran === 'Telah Bayar' || bayaran.Status_Bayaran === 'Lebihan Bayaran' 
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                  }`}>{bayaran.Status_Bayaran}</span>
                </div>
              </div>
            </div>

            {/* Signature Area */}
            <div className="border-t border-slate-200 pt-6 mt-8 grid grid-cols-2 gap-8 text-[11px]">
              <div className="text-center">
                <div className="h-10 border-b border-dashed border-slate-200 w-32 mx-auto"></div>
                <p className="mt-2 text-slate-500">Tandatangan Pegawai</p>
              </div>
              <div className="text-center">
                <div className="h-10 border-b border-dashed border-slate-200 w-32 mx-auto flex items-end justify-center">
                  <span className="text-[9px] font-mono text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-150">DIGITAL APPROVED</span>
                </div>
                <p className="mt-2 text-slate-500">Tandatangan Bendahari JNN</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer print action */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-200 no-print">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-100 text-slate-700 font-medium text-xs transition-colors"
          >
            Tutup
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-semibold text-xs transition-transform tracking-wide shadow-md active:scale-95"
          >
            <Printer className="h-4 w-4" />
            Cetak Resit / PDF
          </button>
        </div>

      </div>
    </div>
  );
}
