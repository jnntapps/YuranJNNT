/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Plus, Search, Calendar, CreditCard, DollarSign, FileText, CheckCircle2, AlertTriangle, Printer, Trash2, Edit 
} from 'lucide-react';
import { Pegawai, Bayaran, KaedahBayaran, StatusBayaran, PerananPengguna } from '../types';
import { SENARAI_BULAN, SENARAI_TAHUN } from '../types';

interface RekodBayaranTabProps {
  pegawaiList: Pegawai[];
  bayaranList: Bayaran[];
  parkingList: any[];
  yuranWajibKadar: number;
  onAddBayaran: (newBayaran: Omit<Bayaran, 'ID_Bayaran' | 'Masa_Rekod'>) => void;
  onDeleteBayaran: (id: string) => void;
  onSelectBayaranUntukResit: (bayaran: Bayaran) => void;
  perananAkses: PerananPengguna;
  bulanDikunciList: string[];
  tahunSemasa: number;
}

export default function RekodBayaranTab({
  pegawaiList,
  bayaranList,
  parkingList,
  yuranWajibKadar,
  onAddBayaran,
  onDeleteBayaran,
  onSelectBayaranUntukResit,
  perananAkses,
  bulanDikunciList,
  tahunSemasa
}: RekodBayaranTabProps) {
  
  // Form states
  const [tarikh, setTarikh] = useState(new Date().toISOString().split('T')[0]);
  const [selectedBulan, setSelectedBulan] = useState(SENARAI_BULAN[new Date().getMonth()] || 'Jun');
  const [selectedTahun, setSelectedTahun] = useState<number>(tahunSemasa);
  
  const [selectedPegawaiId, setSelectedPegawaiId] = useState('');
  const [yuranWajib, setYuranWajib] = useState<number>(yuranWajibKadar);
  const [parkingYuran, setParkingYuran] = useState<number>(0);
  const [lainYuran, setLainYuran] = useState<number>(0);
  
  const [kaedah, setKaedah] = useState<KaedahBayaran>('Online Transfer');
  const [noRujukan, setNoRujukan] = useState('');
  const [penerima, setPenerima] = useState('Fatimah Binti Abdullah');
  const [catatan, setCatatan] = useState('');
  const [isTambahan, setIsTambahan] = useState(false);
  const [buktiBayaranSimulation, setBuktiBayaranSimulation] = useState('');

  // History / list filter
  const [filterSearch, setFilterSearch] = useState('');

  // Active officers list for dropdown
  const senaraiPegawaiAktif = useMemo(() => {
    return pegawaiList.filter(p => p.Status_Pegawai === 'Aktif');
  }, [pegawaiList]);

  // Handle officer change -> auto-retrieve defaults
  useEffect(() => {
    if (selectedPegawaiId) {
      const peg = pegawaiList.find(p => p.ID_Pegawai === selectedPegawaiId);
      if (peg) {
        // Default is RM25
        setYuranWajib(yuranWajibKadar);
        
        // Check if officer has active parking
        if (peg.Kategori_Bayaran.includes('Parking')) {
          const activePkg = parkingList.find(p => p.ID_Pegawai === peg.ID_Pegawai && p.Status_Parking === 'Aktif');
          setParkingYuran(activePkg ? activePkg.Kadar_Parking_Bulanan : 30);
        } else {
          setParkingYuran(0);
        }

        // Set notes suggestion
        setCatatan(`Yuran bulanan ${selectedBulan}`);
      }
    }
  }, [selectedPegawaiId, selectedBulan, pegawaiList, parkingList, yuranWajibKadar]);

  // Dynamic automatic sum computation
  const jumlahKeseluruhan = useMemo(() => {
    return yuranWajib + parkingYuran + lainYuran;
  }, [yuranWajib, parkingYuran, lainYuran]);

  // Determine the default category status based on what is expected
  const statusBayaranKomputasi = useMemo<StatusBayaran>(() => {
    if (!selectedPegawaiId) return 'Belum Bayar';
    const peg = pegawaiList.find(p => p.ID_Pegawai === selectedPegawaiId);
    if (!peg) return 'Belum Bayar';

    // Calculate expected amount
    let expected = yuranWajibKadar;
    if (peg.Kategori_Bayaran.includes('Parking')) {
      const activePkg = parkingList.find(p => p.ID_Pegawai === peg.ID_Pegawai && p.Status_Parking === 'Aktif');
      expected += activePkg ? activePkg.Kadar_Parking_Bulanan : 30;
    }

    if (jumlahKeseluruhan >= expected) {
      return jumlahKeseluruhan > expected ? 'Lebihan Bayaran' : 'Telah Bayar';
    } else if (jumlahKeseluruhan > 0) {
      return 'Bayar Sebahagian';
    }
    return 'Belum Bayar';
  }, [selectedPegawaiId, jumlahKeseluruhan, pegawaiList, parkingList, yuranWajibKadar]);

  // Check for duplicate payment constraints
  const checkDuplicate = useMemo(() => {
    if (!selectedPegawaiId || isTambahan) return null;
    
    // Find any existing payment for same peg, month, year
    const matched = bayaranList.find(
      b => b.ID_Pegawai === selectedPegawaiId && b.Bulan === selectedBulan && b.Tahun === selectedTahun && !b.Is_Tambahan
    );
    return matched;
  }, [selectedPegawaiId, selectedBulan, selectedTahun, bayaranList, isTambahan]);

  // Check if selected month is locked (penutupan bulan)
  const isMonthLocked = useMemo(() => {
    return bulanDikunciList.includes(selectedBulan);
  }, [selectedBulan, bulanDikunciList]);

  // Form submit handler
  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPegawaiId) return;
    if (isMonthLocked && perananAkses !== 'Admin') {
      alert(`Bulan ${selectedBulan} telah dikunci oleh Admin Pentadbiran. Anda tidak boleh merekod transaksi baru.`);
      return;
    }
    if (checkDuplicate) {
      alert(`Rekod bayaran bagi pegawai ini pada ${selectedBulan} ${selectedTahun} sudah wujud. Sila tanda sebagai 'Bayaran Tambahan' jika ini caruman berasingan.`);
      return;
    }

    const peg = pegawaiList.find(p => p.ID_Pegawai === selectedPegawaiId)!;

    onAddBayaran({
      Tarikh_Bayaran: tarikh,
      Bulan: selectedBulan,
      Tahun: selectedTahun,
      ID_Pegawai: selectedPegawaiId,
      Nama_Pegawai: peg.Nama_Pegawai,
      Yuran_Wajib: yuranWajib,
      Bayaran_Parking: parkingYuran,
      Bayaran_Lain: lainYuran,
      Jumlah_Bayaran: jumlahKeseluruhan,
      Kaedah_Bayaran: kaedah,
      No_Rujukan: noRujukan,
      Status_Bayaran: statusBayaranKomputasi,
      Catatan: catatan,
      Direkod_Oleh: penerima,
      Is_Tambahan: isTambahan,
      Bukti_Bayaran_Url: buktiBayaranSimulation || undefined
    });

    // Reset some fields
    setLainYuran(0);
    setNoRujukan('');
    setIsTambahan(false);
    setBuktiBayaranSimulation('');
  };

  // Filter local payments list for histories
  const filteredPayments = useMemo(() => {
    return bayaranList.filter(b => {
      const query = filterSearch.toLowerCase();
      return b.Nama_Pegawai.toLowerCase().includes(query) ||
             b.ID_Pegawai.toLowerCase().includes(query) ||
             b.No_Rujukan.toLowerCase().includes(query) ||
             b.Bulan.toLowerCase().includes(query);
    }).sort((a, b) => b.Tarikh_Bayaran.localeCompare(a.Tarikh_Bayaran));
  }, [bayaranList, filterSearch]);

  const holdsWriteAkses = perananAkses === 'Admin' || perananAkses === 'Bendahari';

  return (
    <div className="space-y-6">
      
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Recording Form (Left 3 columns) */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
          <div className="border-b pb-3 mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <CreditCard className="h-4 w-4 text-emerald-700" />
                Borang Kemasukan Bayaran Pegawai
              </h3>
              <p className="text-[11px] text-slate-500">Merekod bayaran wajib, petak parking dan sumbangan kebajikan</p>
            </div>
            {isMonthLocked && (
              <span className="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-100 rounded text-[10px] font-bold">
                🔒 BULAN DITUTUP
              </span>
            )}
          </div>

          {!holdsWriteAkses ? (
            <div className="bg-amber-50 rounded-xl p-4 border border-amber-200 text-xs font-semibold text-amber-700 space-y-2">
              <p className="flex items-center gap-1.5 font-bold">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Mod Lihat Sahaja (Akses Disekat)
              </p>
              <p className="text-[11px] text-amber-600">Peranan masa ini sebagai "Pegawai" menyekat kebenaran merekod yuran secara berpusat. Sila ubah mod peranan akses komputer di bar menu atas untuk melakukan ujicarian bendahari.</p>
            </div>
          ) : (
            <form onSubmit={handleRecordPayment} className="space-y-4 text-xs font-medium text-slate-600">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Officer Selection */}
                <div className="md:col-span-2">
                  <label className="block text-[#495057] mb-1 font-semibold">Pilih Pegawai Aktif <span className="text-rose-600">*</span></label>
                  <select
                    required
                    value={selectedPegawaiId}
                    onChange={(e) => setSelectedPegawaiId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg p-2.5 font-bold focus:bg-white focus:outline-emerald-600 cursor-pointer"
                  >
                    <option value="">-- Sila Pilih Pegawai --</option>
                    {senaraiPegawaiAktif.map(p => (
                      <option key={p.ID_Pegawai} value={p.ID_Pegawai}>
                        {p.Nama_Pegawai} ({p.ID_Pegawai} - {p.Kategori_Bayaran})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Day / Month / Year */}
                <div>
                  <label className="block text-[#495057] mb-1 font-semibold">Tarikh Transaksi <span className="text-rose-600">*</span></label>
                  <input
                    type="date"
                    required
                    value={tarikh}
                    onChange={(e) => setTarikh(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold focus:bg-white focus:outline-emerald-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[#495057] mb-1 font-semibold">Bulan Buku <span className="text-rose-600">*</span></label>
                    <select
                      value={selectedBulan}
                      onChange={(e) => setSelectedBulan(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold focus:bg-white focus:outline-emerald-600 cursor-pointer text-slate-700"
                    >
                      {SENARAI_BULAN.map(b => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[#495057] mb-1 font-semibold">Tahun <span className="text-rose-600">*</span></label>
                    <select
                      value={selectedTahun}
                      onChange={(e) => setSelectedTahun(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold focus:bg-white focus:outline-emerald-600 cursor-pointer text-slate-700"
                    >
                      {SENARAI_TAHUN.map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>

              </div>

              {/* Value Fields */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Rincian Kutipan Kas (Ringgit)</span>
                
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[#495057] mb-1 font-bold">1. Yuran Wajib JNN</label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-2 text-slate-400 font-bold">RM</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        value={yuranWajib}
                        onChange={(e) => setYuranWajib(Number(e.target.value))}
                        className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-2 py-1.5 font-bold text-slate-700 text-xs focus:ring-1 focus:ring-emerald-600 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#495057] mb-1 font-bold">2. Parking Bulanan</label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-2 text-slate-400 font-bold">RM</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        value={parkingYuran}
                        onChange={(e) => setParkingYuran(Number(e.target.value))}
                        className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-2 py-1.5 font-bold text-slate-700 text-xs focus:ring-1 focus:ring-emerald-600 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#495057] mb-1 font-bold">3. Sumbangan Lain</label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-2 text-slate-400 font-bold">RM</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        value={lainYuran}
                        onChange={(e) => setLainYuran(Number(e.target.value))}
                        className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-2 py-1.5 font-bold text-slate-700 text-xs focus:ring-1 focus:ring-emerald-600 focus:outline-hidden"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center bg-slate-900 text-white rounded-lg p-3 mt-4 text-xs font-bold leading-tight">
                  <span className="uppercase text-[10px] tracking-wider text-slate-400">Jumlah Automatik Diterima:</span>
                  <span className="font-mono text-sm text-[#ffe066]">RM {jumlahKeseluruhan.toFixed(2)}</span>
                </div>
              </div>

              {/* Transaction Spec Block */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#495057] mb-1 font-semibold">Kaedah Pembayaran</label>
                  <select
                    value={kaedah}
                    onChange={(e) => setKaedah(e.target.value as KaedahBayaran)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold focus:bg-white focus:outline-emerald-600 cursor-pointer"
                  >
                    <option value="Online Transfer">Online Transfer</option>
                    <option value="Tunai">Tunai</option>
                    <option value="QR Pay">QR Pay</option>
                    <option value="Lain-lain">Lain-lain</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#495057] mb-1 font-semibold">No. Rujukan / ID Transaksi</label>
                  <input
                    type="text"
                    placeholder="cth: OB129038 atau Tunai"
                    value={noRujukan}
                    onChange={(e) => setNoRujukan(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono font-bold text-slate-700 uppercase"
                  />
                </div>

                <div>
                  <label className="block text-[#495057] mb-1 font-semibold">Urus Setia Bendahari Perekod</label>
                  <input
                    type="text"
                    required
                    value={penerima}
                    onChange={(e) => setPenerima(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[#495057] mb-1 font-semibold">Bukti Slip / Fail Transaksi (Simulasi Gambar/Resit)</label>
                  <input
                    type="text"
                    placeholder="cth: slip_transaksi_ahmad.pdf (Pautan Drive)"
                    value={buktiBayaranSimulation}
                    onChange={(e) => setBuktiBayaranSimulation(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[#495057] mb-1 font-semibold">Catatan Yuran</label>
                  <input
                    type="text"
                    placeholder="cth: Bayaran caruman bulan semasa lunas"
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold focus:bg-white focus:outline-emerald-600"
                  />
                </div>

              </div>

              {/* Duplicate detection warnings / allowances */}
              {checkDuplicate ? (
                <div className="bg-amber-100/70 border border-amber-300 rounded-lg p-3 text-amber-800 space-y-1 text-[11px] leading-relaxed">
                  <p className="font-bold flex items-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Amaran Duplikasi Pajak
                  </p>
                  <p>
                    Pegawai <strong>{checkDuplicate.Nama_Pegawai}</strong> dikesan sudah mempunyai rekod yuran aktif berjumlah <strong>RM{checkDuplicate.Jumlah_Bayaran.toFixed(2)}</strong> pada bulan <strong>{selectedBulan} {selectedTahun}</strong>.
                  </p>
                  <div className="pt-2 flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="allow-tambahan"
                      checked={isTambahan}
                      onChange={(e) => setIsTambahan(e.target.checked)}
                      className="cursor-pointer scale-105"
                    />
                    <label htmlFor="allow-tambahan" className="font-bold cursor-pointer underline text-indigo-900">
                      Tanda ini sebagai "Bayaran Tambahan" berasingan
                    </label>
                  </div>
                </div>
              ) : null}

              {/* Locked month warning */}
              {isMonthLocked && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3 text-[11px] flex gap-1.5">
                  <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
                  <div>
                    <p className="font-bold">Bulan Buku Ditutup</p>
                    <p className="text-rose-600">Bulan <strong>{selectedBulan}</strong> ditandakan bertetapan KUNCI. Hanya peranan MASTER ADMIN dibenarkan mencelah yuran bagi bulan dilarang edit.</p>
                  </div>
                </div>
              )}

              <div className="pt-3 border-t flex justify-between items-center">
                <span className="text-[10px] text-slate-500 font-semibold uppercase">
                  Status Ditetapkan: <strong className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-150 inline-block ml-1">{statusBayaranKomputasi}</strong>
                </span>

                <button
                  type="submit"
                  disabled={(isMonthLocked && perananAkses !== 'Admin') || (checkDuplicate !== null && !isTambahan) || !selectedPegawaiId}
                  className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold shadow-md transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  Rekod Pembayaran & Luluskan
                </button>
              </div>

            </form>
          )}
        </div>

        {/* History Area Summary (Right 2 columns) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-4 md:p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="border-b pb-2 mb-3.5">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest">
                Sejarah Catatan Kutipan Baru
              </h3>
              <p className="text-[10px] text-slate-400 font-medium">Turutan bayaran terkini direkodkan</p>
            </div>

            <div className="relative mb-3">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Cari dalam senjarah..."
                value={filterSearch}
                onChange={(e) => setFilterSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg pl-7 pr-3 py-1.2 text-[11px] focus:outline-hidden"
              />
            </div>

            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {filteredPayments.length === 0 ? (
                <div className="text-center text-slate-400 py-12 text-[11px]">
                  Tiada rekod bayaran direkodkan dijumpai.
                </div>
              ) : (
                filteredPayments.map(pay => {
                  return (
                    <div 
                      key={pay.ID_Bayaran}
                      className="p-3 bg-slate-50 border border-slate-100 rounded-xl hover:border-slate-300 transition-all text-xs"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="font-bold text-slate-800 block text-[11px] leading-tight">{pay.Nama_Pegawai}</span>
                          <span className="text-[9px] font-mono text-slate-400 uppercase bg-slate-200/50 px-1 py-0.2 rounded mt-0.5 inline-block">{pay.ID_Pegawai}</span>
                        </div>
                        <span className="font-mono font-extrabold text-emerald-800">
                          RM {pay.Jumlah_Bayaran.toFixed(2)}
                        </span>
                      </div>

                      <div className="mt-2 grid grid-cols-2 gap-1 text-[10px] text-slate-500 py-1 border-t border-b border-slate-200/40">
                        <p>Buku: <strong>{pay.Bulan} {pay.Tahun}</strong></p>
                        <p className="text-right">Ruj: <span className="font-mono bg-white px-1 border rounded">{pay.No_Rujukan || 'TUNAI'}</span></p>
                        <p>Tarikh: <span>{pay.Tarikh_Bayaran}</span></p>
                        <p className="text-right">Kaedah: <span>{pay.Kaedah_Bayaran}</span></p>
                      </div>

                      {pay.Bukti_Bayaran_Url && (
                        <div className="mt-1.5 text-[9px] text-slate-400 bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded border border-blue-100 flex items-center gap-1">
                          <FileText className="h-3 w-3 text-blue-500 shrink-0" />
                          <span className="truncate">Resit: <strong className="underline cursor-pointer">{pay.Bukti_Bayaran_Url}</strong></span>
                        </div>
                      )}

                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-[8px] font-mono px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-800 font-bold tracking-wide uppercase">
                          {pay.Status_Bayaran}
                        </span>

                        <div className="flex gap-1">
                          <button
                            onClick={() => onSelectBayaranUntukResit(pay)}
                            className="p-1 text-slate-600 hover:text-slate-900 bg-white border rounded hover:bg-slate-50 transition-colors flex items-center gap-0.5 font-bold text-[9px]"
                            title="Print receipt / Resit"
                          >
                            <Printer className="h-3 w-3 text-slate-500" />
                            Resit
                          </button>
                          {holdsWriteAkses && (
                            <button
                              onClick={() => {
                                if (confirm(`Adakah anda pasti mahu memadam rekod yuran ${pay.ID_Bayaran}? Perubahan ini akan direkod dalam log aktiviti.`)) {
                                  onDeleteBayaran(pay.ID_Bayaran);
                                }
                              }}
                              className="p-1 text-rose-600 hover:text-rose-800 bg-white border rounded hover:bg-rose-50 transition-colors"
                              title="Padam rekod"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t text-[10px] text-slate-400 leading-relaxed bg-slate-50 p-2 rounded-lg border">
            Jumlah rekod transaksional disimpan: <strong>{bayaranList.length}</strong> transaksi. Semua cetakan resit mematuhi format rasmi Jemaah Nazir Negeri Terengganu.
          </div>
        </div>

      </div>

    </div>
  );
}
