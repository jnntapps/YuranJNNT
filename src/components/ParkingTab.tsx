/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Plus, Search, Edit2, CheckCircle, AlertOctagon, Calendar, Trash, BadgeInfo, X, ShieldAlert 
} from 'lucide-react';
import { Pegawai, Parking, StatusParking, PerananPengguna } from '../types';

interface ParkingTabProps {
  parkingList: Parking[];
  pegawaiList: Pegawai[];
  onAddParking: (newParking: Omit<Parking, 'ID_Parking'>) => void;
  onEditParking: (updatedParking: Parking) => void;
  onDeleteParking: (id: string) => void;
  perananAkses: PerananPengguna;
}

export default function ParkingTab({
  parkingList,
  pegawaiList,
  onAddParking,
  onEditParking,
  onDeleteParking,
  perananAkses
}: ParkingTabProps) {

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingParking, setEditingParking] = useState<Parking | null>(null);

  // Search filter
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'SEMUA' | StatusParking>('SEMUA');

  // Input fields
  const [selectedPegawaiId, setSelectedPegawaiId] = useState('');
  const [noParking, setNoParking] = useState('');
  const [kadarParking, setKadarParking] = useState<number>(30); // default RM30
  const [statusParking, setStatusParking] = useState<StatusParking>('Aktif');
  const [tarikhMula, setTarikhMula] = useState(new Date().toISOString().split('T')[0]);
  const [tarikhTamat, setTarikhTamat] = useState('2026-12-31');
  const [catatan, setCatatan] = useState('');

  // Find active officers that benefit from Parking CATEGORY but do not have an active parking row yet
  const eligibleOfficers = useMemo(() => {
    return pegawaiList.filter(peg => {
      // Must be Active officer
      if (peg.Status_Pegawai !== 'Aktif') return false;
      // Must have category containing Parking
      if (!peg.Kategori_Bayaran.includes('Parking')) return false;
      // Should not already have an active parking slot, unless we are editing that specific slot
      const existingActiveSlot = parkingList.find(p => p.ID_Pegawai === peg.ID_Pegawai && p.Status_Parking === 'Aktif');
      if (existingActiveSlot && (!editingParking || editingParking.ID_Pegawai !== peg.ID_Pegawai)) {
        return false;
      }
      return true;
    });
  }, [pegawaiList, parkingList, editingParking]);

  const canSubmit = useMemo(() => {
    return selectedPegawaiId !== '' && noParking.trim() !== '';
  }, [selectedPegawaiId, noParking]);

  const handleStartEdit = (pkg: Parking) => {
    if (perananAkses === 'Pegawai') return;
    setEditingParking(pkg);
    setSelectedPegawaiId(pkg.ID_Pegawai);
    setNoParking(pkg.No_Parking);
    setKadarParking(pkg.Kadar_Parking_Bulanan);
    setStatusParking(pkg.Status_Parking);
    setTarikhMula(pkg.Tarikh_Mula);
    setTarikhTamat(pkg.Tarikh_Tamat);
    setCatatan(pkg.Catatan);
    setShowAddForm(false);
  };

  const clearForm = () => {
    setSelectedPegawaiId('');
    setNoParking('');
    setKadarParking(30);
    setStatusParking('Aktif');
    setTarikhMula(new Date().toISOString().split('T')[0]);
    setTarikhTamat('2026-12-31');
    setCatatan('');
  };

  const handleCloseForm = () => {
    setShowAddForm(false);
    setEditingParking(null);
    clearForm();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    const peg = pegawaiList.find(p => p.ID_Pegawai === selectedPegawaiId)!;

    if (editingParking) {
      onEditParking({
        ...editingParking,
        ID_Pegawai: selectedPegawaiId,
        Nama_Pegawai: peg.Nama_Pegawai,
        No_Parking: noParking,
        Kadar_Parking_Bulanan: kadarParking,
        Status_Parking: statusParking,
        Tarikh_Mula: tarikhMula,
        Tarikh_Tamat: tarikhTamat,
        Catatan: catatan
      });
    } else {
      onAddParking({
        ID_Pegawai: selectedPegawaiId,
        Nama_Pegawai: peg.Nama_Pegawai,
        No_Parking: noParking,
        Kadar_Parking_Bulanan: kadarParking,
        Status_Parking: statusParking,
        Tarikh_Mula: tarikhMula,
        Tarikh_Tamat: tarikhTamat,
        Catatan: catatan
      });
    }

    handleCloseForm();
  };

  // Filter list
  const filteredParkingList = useMemo(() => {
    return parkingList.filter(p => {
      const matchSearch = p.Nama_Pegawai.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.No_Parking.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.ID_Pegawai.toLowerCase().includes(searchTerm.toLowerCase());

      const matchStatus = statusFilter === 'SEMUA' || p.Status_Parking === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [parkingList, searchTerm, statusFilter]);

  const holdsWriteAkses = perananAkses === 'Admin' || perananAkses === 'Bendahari';

  return (
    <div className="space-y-6">
      
      {/* Search Filter Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            <div className="relative">
              <Search className="absolute left-2.5 top-2.2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Cari nama pegawai, kod petak parking..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs font-semibold focus:outline-hidden"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-hidden cursor-pointer"
            >
              <option value="SEMUA">Semua Status Petak</option>
              <option value="Aktif">Aktif</option>
              <option value="Tidak Aktif">Tidak Aktif</option>
            </select>

          </div>

          {holdsWriteAkses ? (
            <button
              onClick={() => {
                clearForm();
                setEditingParking(null);
                setShowAddForm(true);
              }}
              className="flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold shadow transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Daftar Petak Parking
            </button>
          ) : (
            <span className="text-[11px] font-medium text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200 flex items-center gap-1">
              <ShieldAlert className="h-3.5 w-3.5" />
              Peranan pegawai menyekat pengubahsuaian petak.
            </span>
          )}
        </div>
      </div>

      {/* Form Slider section */}
      {(showAddForm || editingParking) && (
        <div className="bg-white rounded-xl border-2 border-emerald-500/25 p-5 shadow-lg relative animate-in slide-in-from-top-4 duration-150">
          <button
            type="button"
            onClick={handleCloseForm}
            className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all"
          >
            <X className="h-4 w-4" />
          </button>

          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-3 flex items-center gap-2">
            <BadgeInfo className="h-4 w-4 text-emerald-600" />
            {editingParking ? `Edit Petak Parking: ${editingParking.ID_Parking}` : 'Daftar Pembelian Petak Parking JNN'}
          </h3>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-medium">
            <div className="md:col-span-2">
              <label className="block text-[#495057] mb-1 font-semibold">Pegawai Berkelayakan Parking <span className="text-rose-600">*</span></label>
              {editingParking ? (
                <div className="w-full bg-slate-100 border rounded-lg p-2 font-bold text-slate-800">
                  {editingParking.Nama_Pegawai} ({editingParking.ID_Pegawai})
                </div>
              ) : (
                <select
                  required
                  value={selectedPegawaiId}
                  onChange={(e) => setSelectedPegawaiId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-slate-800 cursor-pointer focus:bg-white"
                >
                  <option value="">-- Pilih Pegawai Wajib + Parking --</option>
                  {eligibleOfficers.map(p => (
                    <option key={p.ID_Pegawai} value={p.ID_Pegawai}>
                      {p.Nama_Pegawai} ({p.ID_Pegawai})
                    </option>
                  ))}
                  {eligibleOfficers.length === 0 && (
                    <option disabled>Tiada pegawai lain dengan kategori 'Yuran Wajib + Parking' dikesan</option>
                  )}
                </select>
              )}
            </div>

            <div>
              <label className="block text-[#495057] mb-1 font-semibold">Kod / No. Parking <span className="text-rose-600">*</span></label>
              <input
                type="text"
                required
                placeholder="cth: LOT M-03 (Berbumbung)"
                value={noParking}
                onChange={(e) => setNoParking(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold text-slate-850"
              />
            </div>

            <div>
              <label className="block text-[#495057] mb-1 font-semibold">Kadar Bulanan (RM) <span className="text-rose-600">*</span></label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={kadarParking}
                onChange={(e) => setKadarParking(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono font-bold text-slate-700"
              />
            </div>

            <div>
              <label className="block text-[#495057] mb-1 font-semibold">Status Petak</label>
              <select
                value={statusParking}
                onChange={(e) => setStatusParking(e.target.value as StatusParking)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold cursor-pointer"
              >
                <option value="Aktif">Aktif</option>
                <option value="Tidak Aktif">Tidak Aktif</option>
              </select>
            </div>

            <div>
              <label className="block text-[#495057] mb-1 font-semibold">Tarikh Mula Sewa</label>
              <input
                type="date"
                required
                value={tarikhMula}
                onChange={(e) => setTarikhMula(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold"
              />
            </div>

            <div>
              <label className="block text-[#495057] mb-1 font-semibold">Tarikh Tamat Sewa</label>
              <input
                type="date"
                required
                value={tarikhTamat}
                onChange={(e) => setTarikhTamat(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[#495057] mb-1 font-semibold">Catatan</label>
              <input
                type="text"
                placeholder="cth: Parking tingkat bawah utama"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-semibold"
              />
            </div>

            <div className="md:col-span-4 flex justify-end gap-2 pt-2 border-t mt-1">
              <button
                type="button"
                onClick={handleCloseForm}
                className="px-4 py-2 border rounded-lg hover:bg-slate-100 transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold shadow disabled:opacity-50"
              >
                Sematkan Petak Parking
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Main List Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#f8f9fa] text-slate-500 font-bold border-b border-slate-100 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">ID Parking</th>
                <th className="py-3 px-4">Nama & ID Pegawai</th>
                <th className="py-3 px-4">No. Petak Parking</th>
                <th className="py-3 px-4 text-center">Kadar Bulanan</th>
                <th className="py-3 px-4 text-center">Tarikh Sewa</th>
                <th className="py-3 px-4 text-center">Status</th>
                {holdsWriteAkses && <th className="py-3 px-4 text-right">Tindakan</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-[#495057]">
              {filteredParkingList.length === 0 ? (
                <tr>
                  <td colSpan={holdsWriteAkses ? 7 : 6} className="py-12 text-center text-slate-400">
                    Sila cari semula, tiada rekod sewaan petak parking dijumpai.
                  </td>
                </tr>
              ) : (
                filteredParkingList.map(item => {
                  return (
                    <tr key={item.ID_Parking} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-700">{item.ID_Parking}</td>
                      <td className="py-3 px-4">
                        <span className="block font-bold text-slate-800">{item.Nama_Pegawai}</span>
                        <span className="font-mono text-[10px] text-slate-400">{item.ID_Pegawai}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-800 font-semibold bg-slate-50 rounded-md py-1 border text-center font-mono inline-block mt-2 ml-4">
                        {item.No_Parking}
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-[#495057] font-bold">
                        RM {item.Kadar_Parking_Bulanan.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-center text-slate-500">
                        <div className="text-[10px] font-mono leading-tight">
                          <p>Mula: <span>{item.Tarikh_Mula}</span></p>
                          <p>Tamat: <span>{item.Tarikh_Tamat}</span></p>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold text-center tracking-wide ${
                          item.Status_Parking === 'Aktif' ? 'bg-emerald-100 text-emerald-800 border border-emerald-250' : 'bg-rose-100 text-rose-800 border border-rose-250'
                        }`}>
                          {item.Status_Parking}
                        </span>
                        {item.Catatan && (
                          <p className="text-[10px] text-slate-400 mt-0.5 italic">{item.Catatan}</p>
                        )}
                      </td>
                      {holdsWriteAkses && (
                        <td className="py-3 px-4 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => handleStartEdit(item)}
                              className="p-1 px-2.2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded font-bold text-[10px] inline-flex items-center gap-1 transition-all"
                            >
                              <Edit2 className="h-2.5 w-2.5" />
                              Edit
                            </button>
                            {perananAkses === 'Admin' && (
                              <button
                                onClick={() => {
                                  if (confirm(`Pasti mahu memadam petak ${item.ID_Parking}?`)) {
                                    onDeleteParking(item.ID_Parking);
                                  }
                                }}
                                className="p-1 text-rose-600 hover:text-white hover:bg-rose-600 border border-rose-200 rounded transition-all"
                                title="Padam petak"
                              >
                                <Trash className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="bg-[#f8f9fa] py-2 px-4 border-t border-slate-100 text-[10px] text-slate-400">
          Jumlah petak berdaftar: <strong>{parkingList.length}</strong> lot aktif/tidak aktif. Bayaran parking disambungkan terus kepada rekod bayaran bulanan pegawai.
        </div>
      </div>

    </div>
  );
}
