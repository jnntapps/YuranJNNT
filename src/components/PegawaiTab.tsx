/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Plus, Edit2, Search, Filter, Phone, Mail, FileText, Check, AlertCircle, X, ShieldAlert, BadgeInfo 
} from 'lucide-react';
import { Pegawai, StatusPegawai, KategoriBayaran, PerananPengguna } from '../types';

interface PegawaiTabProps {
  pegawaiList: Pegawai[];
  onAddPegawai: (newPegawai: Omit<Pegawai, 'ID_Pegawai' | 'Tarikh_Daftar' | 'Dikemaskini_Oleh'>) => void;
  onEditPegawai: (updatedPegawai: Pegawai) => void;
  perananAkses: PerananPengguna;
}

export default function PegawaiTab({ pegawaiList, onAddPegawai, onEditPegawai, perananAkses }: PegawaiTabProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingPegawai, setEditingPegawai] = useState<Pegawai | null>(null);
  
  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'SEMUA' | StatusPegawai>('SEMUA');
  const [kategoriFilter, setKategoriFilter] = useState<'SEMUA' | KategoriBayaran>('SEMUA');

  // Input states for Add / Edit
  const [nama, setNama] = useState('');
  const [jawatan, setJawatan] = useState('');
  const [gred, setGred] = useState('');
  const [unit, setUnit] = useState('');
  const [tel, setTel] = useState('');
  const [emel, setEmel] = useState('');
  const [statusPeg, setStatusPeg] = useState<StatusPegawai>('Aktif');
  const [kategoriBay, setKategoriBay] = useState<KategoriBayaran>('Yuran Wajib Sahaja');
  const [catatan, setCatatan] = useState('');

  // Validate inputs
  const canSubmit = useMemo(() => {
    return nama.trim() !== '' && jawatan.trim() !== '' && gred.trim() !== '' && unit.trim() !== '';
  }, [nama, jawatan, gred, unit]);

  // Open edit modal / load fields
  const handleStartEdit = (peg: Pegawai) => {
    if (perananAkses === 'Pegawai') return; // Read-only
    setEditingPegawai(peg);
    setNama(peg.Nama_Pegawai);
    setJawatan(peg.Jawatan);
    setGred(peg.Gred);
    setUnit(peg.Unit);
    setTel(peg.No_Telefon);
    setEmel(peg.Emel);
    setStatusPeg(peg.Status_Pegawai);
    setKategoriBay(peg.Kategori_Bayaran);
    setCatatan(peg.Catatan);
    setShowAddForm(false);
  };

  const handleCloseForm = () => {
    setShowAddForm(false);
    setEditingPegawai(null);
    clearFields();
  };

  const clearFields = () => {
    setNama('');
    setJawatan('');
    setGred('');
    setUnit('');
    setTel('');
    setEmel('');
    setStatusPeg('Aktif');
    setKategoriBay('Yuran Wajib Sahaja');
    setCatatan('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    if (editingPegawai) {
      onEditPegawai({
        ...editingPegawai,
        Nama_Pegawai: nama,
        Jawatan: jawatan,
        Gred: gred,
        Unit: unit,
        No_Telefon: tel,
        Emel: emel,
        Status_Pegawai: statusPeg,
        Kategori_Bayaran: kategoriBay,
        Catatan: catatan
      });
    } else {
      onAddPegawai({
        Nama_Pegawai: nama,
        Jawatan: jawatan,
        Gred: gred,
        Unit: unit,
        No_Telefon: tel,
        Emel: emel,
        Status_Pegawai: statusPeg,
        Kategori_Bayaran: kategoriBay,
        Catatan: catatan
      });
    }
    handleCloseForm();
  };

  // Filter list
  const filteredList = useMemo(() => {
    return pegawaiList.filter(peg => {
      const matchSearch = peg.Nama_Pegawai.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          peg.ID_Pegawai.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          peg.Unit.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchStatus = statusFilter === 'SEMUA' || peg.Status_Pegawai === statusFilter;
      const matchKategori = kategoriFilter === 'SEMUA' || peg.Kategori_Bayaran === kategoriFilter;

      return matchSearch && matchStatus && matchKategori;
    });
  }, [pegawaiList, searchTerm, statusFilter, kategoriFilter]);

  const holdsWriteAkses = perananAkses === 'Admin' || perananAkses === 'Bendahari';

  return (
    <div className="space-y-6">
      
      {/* Search & Actions Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
            
            {/* Fast search input */}
            <div className="relative">
              <Search className="absolute left-2.5 top-2.2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Cari nama, ID, jabatan..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs font-semibold focus:outline-hidden focus:ring-1 focus:ring-emerald-600 focus:bg-white transition-all"
              />
            </div>

            {/* Status filtering */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-hidden cursor-pointer"
            >
              <option value="SEMUA">Semua Status Pegawai</option>
              <option value="Aktif">Aktif</option>
              <option value="Berpindah">Berpindah</option>
              <option value="Bersara">Bersara</option>
              <option value="Tidak Aktif">Tidak Aktif</option>
            </select>

            {/* Category filtering */}
            <select
              value={kategoriFilter}
              onChange={(e) => setKategoriFilter(e.target.value as any)}
              className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-hidden cursor-pointer"
            >
              <option value="SEMUA">Semua Kategori Bayaran</option>
              <option value="Yuran Wajib Sahaja">Yuran Wajib Sahaja</option>
              <option value="Yuran Wajib + Parking">Yuran Wajib + Parking</option>
              <option value="Yuran Wajib + Bayaran Lain">Yuran Wajib + Bayaran Lain</option>
            </select>

          </div>

          {holdsWriteAkses ? (
            <button
              onClick={() => {
                clearFields();
                setEditingPegawai(null);
                setShowAddForm(true);
              }}
              className="flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-md hover:bg-emerald-800 transition-all cursor-pointer active:scale-95"
            >
              <Plus className="h-4 w-4" />
              Tambah Pegawai
            </button>
          ) : (
            <span className="text-[11px] font-medium text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200 flex items-center gap-1">
              <ShieldAlert className="h-3.5 w-3.5" />
              Peranan "Pegawai" menyekat kemasukan data.
            </span>
          )}
        </div>
      </div>

      {/* Add / Edit Form Modal Slider */}
      {showAddForm || editingPegawai ? (
        <div className="bg-white rounded-xl border-2 border-emerald-500/30 p-5 shadow-lg animate-in slide-in-from-top-4 duration-150 relative">
          <button 
            type="button"
            onClick={handleCloseForm}
            className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all"
          >
            <X className="h-4 w-4" />
          </button>

          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-3 flex items-center gap-2">
            <BadgeInfo className="h-4 w-4 text-emerald-600" />
            {editingPegawai ? `Kemaskini Pegawai: ${editingPegawai.ID_Pegawai}` : 'Daftar Pegawai JNN Baru'}
          </h3>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-medium">
            <div>
              <label className="block text-[#495057] mb-1 font-semibold">Nama Pegawai <span className="text-rose-600">*</span></label>
              <input
                type="text"
                required
                placeholder="cth: Syed Ahmad Fadzil"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold focus:bg-white focus:outline-emerald-600"
              />
            </div>

            <div>
              <label className="block text-[#495057] mb-1 font-semibold">Jawatan <span className="text-rose-600">*</span></label>
              <input
                type="text"
                required
                placeholder="cth: Nazir Khas Matematik"
                value={jawatan}
                onChange={(e) => setJawatan(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold focus:bg-white focus:outline-emerald-600"
              />
            </div>

            <div>
              <label className="block text-[#495057] mb-1 font-semibold">Gred <span className="text-rose-600">*</span></label>
              <input
                type="text"
                required
                placeholder="cth: DG54 / DG48"
                value={gred}
                onChange={(e) => setGred(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold focus:bg-white focus:outline-emerald-600"
              />
            </div>

            <div>
              <label className="block text-[#495057] mb-1 font-semibold">Unit / Sektor <span className="text-rose-600">*</span></label>
              <input
                type="text"
                required
                placeholder="cth: Sektor Naziran Menengah"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold focus:bg-white focus:outline-emerald-600"
              />
            </div>

            <div>
              <label className="block text-[#495057] mb-1 font-semibold">No. Telefon</label>
              <input
                type="tel"
                placeholder="cth: 019-9XXXXXX"
                value={tel}
                onChange={(e) => setTel(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold focus:bg-white focus:outline-emerald-600"
              />
            </div>

            <div>
              <label className="block text-[#495057] mb-1 font-semibold">Emel Rasmi</label>
              <input
                type="email"
                placeholder="cth: username@moe.gov.my"
                value={emel}
                onChange={(e) => setEmel(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold focus:bg-white focus:outline-emerald-600"
              />
            </div>

            <div>
              <label className="block text-[#495057] mb-1 font-semibold">Status Pegawai</label>
              <select
                value={statusPeg}
                onChange={(e) => setStatusPeg(e.target.value as StatusPegawai)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold focus:bg-white focus:outline-emerald-600 cursor-pointer"
              >
                <option value="Aktif">Aktif</option>
                <option value="Berpindah">Berpindah</option>
                <option value="Bersara">Bersara</option>
                <option value="Tidak Aktif">Tidak Aktif</option>
              </select>
            </div>

            <div>
              <label className="block text-[#495057] mb-1 font-semibold">Kategori Bayaran</label>
              <select
                value={kategoriBay}
                onChange={(e) => setKategoriBay(e.target.value as KategoriBayaran)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold focus:bg-white focus:outline-emerald-600 cursor-pointer"
              >
                <option value="Yuran Wajib Sahaja">Yuran Wajib Sahaja</option>
                <option value="Yuran Wajib + Parking">Yuran Wajib + Parking</option>
                <option value="Yuran Wajib + Bayaran Lain">Yuran Wajib + Bayaran Lain</option>
              </select>
            </div>

            <div>
              <label className="block text-[#495057] mb-1 font-semibold">Catatan</label>
              <input
                type="text"
                placeholder="cth: Catatan rujukan"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold focus:bg-white focus:outline-emerald-600"
              />
            </div>

            <div className="md:col-span-3 flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={handleCloseForm}
                className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                Simpan Rekod Pegawai
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Main Table view of Officers */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#f8f9fa] text-slate-500 font-bold border-b border-slate-100 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Nama & ID Pegawai</th>
                <th className="py-3 px-4">Jawatan & Gred</th>
                <th className="py-3 px-4">Unit / Sektor</th>
                <th className="py-3 px-4">Hubungi</th>
                <th className="py-3 px-4">Kategori Bayaran</th>
                <th className="py-3 px-3 text-center">Status</th>
                {holdsWriteAkses && <th className="py-3 px-3 text-right">Tindakan</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-[#495057]">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={holdsWriteAkses ? 7 : 6} className="py-12 text-center text-slate-400">
                    Sila cari semula, tiada rekod pegawai ditemui.
                  </td>
                </tr>
              ) : (
                filteredList.map(peg => {
                  return (
                    <tr key={peg.ID_Pegawai} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-4">
                        <span className="block font-bold text-slate-800">{peg.Nama_Pegawai}</span>
                        <span className="font-mono text-[10px] text-slate-400">{peg.ID_Pegawai}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="block text-slate-700">{peg.Jawatan}</span>
                        <span className="font-mono text-[10px] text-slate-500 font-semibold bg-slate-100 px-1.5 py-0.5 rounded uppercase mt-0.5 inline-block">Gred: {peg.Gred}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{peg.Unit}</td>
                      <td className="py-3 px-4">
                        <div className="space-y-0.5 text-[11px] text-slate-500 font-mono">
                          {peg.No_Telefon && (
                            <p className="flex items-center gap-1">
                              <Phone className="h-3 w-3 text-slate-400" />
                              {peg.No_Telefon}
                            </p>
                          )}
                          {peg.Emel && (
                            <p className="flex items-center gap-1">
                              <Mail className="h-3 w-3 text-slate-400" />
                              {peg.Emel}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-sm ${
                          peg.Kategori_Bayaran.includes('Swasta') || peg.Kategori_Bayaran.includes('Parking')
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : peg.Kategori_Bayaran.includes('Lain')
                            ? 'bg-purple-50 text-purple-800 border border-purple-200'
                            : 'bg-blue-50 text-blue-800 border border-blue-200'
                        }`}>
                          {peg.Kategori_Bayaran}
                        </span>
                        {peg.Catatan && (
                          <p className="text-[10px] text-slate-400 mt-0.5 italic">{peg.Catatan}</p>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold text-center tracking-wide ${
                          peg.Status_Pegawai === 'Aktif' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                          peg.Status_Pegawai === 'Berpindah' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                          peg.Status_Pegawai === 'Bersara' ? 'bg-indigo-100 text-indigo-800 border border-indigo-200' :
                          'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}>
                          {peg.Status_Pegawai}
                        </span>
                      </td>
                      {holdsWriteAkses && (
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => handleStartEdit(peg)}
                            className="p-1 px-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-md font-bold text-[10px] inline-flex items-center gap-1 transition-all"
                          >
                            <Edit2 className="h-2.5 w-2.5" />
                            Kemaskini
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="bg-[#f8f9fa] py-2 px-4 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400">
          <span>Menunjukkan {filteredList.length} daripada {pegawaiList.length} jumlah pegawai berdaftar.</span>
          <span>Status "Berpindah" & "Bersara" mengekalkan sejarah transaksi bulanan.</span>
        </div>
      </div>

    </div>
  );
}
