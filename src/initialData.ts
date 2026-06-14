/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Pegawai, Bayaran, Parking, Tetapan, LogAktiviti, StatusBulanan, SENARAI_BULAN } from './types';

export const INITIAL_PEGAWAI: Pegawai[] = [
  {
    ID_Pegawai: 'PEG-001',
    Nama_Pegawai: 'Syed Ahmad Fadzil Bin Syed Omar',
    Jawatan: 'Ketua Penolong Pengarah Nazir (KPS)',
    Gred: 'DG54',
    Unit: 'Sektor Naziran Menengah',
    No_Telefon: '019-9812345',
    Emel: 'syed.ahmad@moe.gov.my',
    Status_Pegawai: 'Aktif',
    Kategori_Bayaran: 'Yuran Wajib + Parking',
    Catatan: 'Ahli Kanan JNN Terengganu',
    Tarikh_Daftar: '2025-01-05',
    Dikemaskini_Oleh: 'Sistem'
  },
  {
    ID_Pegawai: 'PEG-002',
    Nama_Pegawai: 'Zulkifli Bin Mohamad',
    Jawatan: 'Nazir Khas Matematik',
    Gred: 'DG52',
    Unit: 'Sektor Naziran Menengah',
    No_Telefon: '013-9229876',
    Emel: 'zulkifli.mohamad@moe.gov.my',
    Status_Pegawai: 'Aktif',
    Kategori_Bayaran: 'Yuran Wajib + Parking',
    Catatan: 'Lot pakir utama bernombor',
    Tarikh_Daftar: '2025-01-10',
    Dikemaskini_Oleh: 'Sistem'
  },
  {
    ID_Pegawai: 'PEG-003',
    Nama_Pegawai: 'Wan Noraini Binti Wan Ahmad',
    Jawatan: 'Nazir Sekolah Sektor Rendah',
    Gred: 'DG48',
    Unit: 'Sektor Naziran Rendah',
    No_Telefon: '019-9112233',
    Emel: 'wan.noraini@moe.gov.my',
    Status_Pegawai: 'Aktif',
    Kategori_Bayaran: 'Yuran Wajib Sahaja',
    Catatan: 'Tiada membeli petak parking bulanan',
    Tarikh_Daftar: '2025-01-12',
    Dikemaskini_Oleh: 'Sistem'
  },
  {
    ID_Pegawai: 'PEG-004',
    Nama_Pegawai: 'Mohd Nazri Bin Jusoh',
    Jawatan: 'Nazir Sekolah Sektor Rendah',
    Gred: 'DG44',
    Unit: 'Sektor Naziran Rendah',
    No_Telefon: '011-12345678',
    Emel: 'nazri.jusoh@moe.gov.my',
    Status_Pegawai: 'Aktif',
    Kategori_Bayaran: 'Yuran Wajib + Bayaran Lain',
    Catatan: 'Membuat bayaran tambahan kebajikan',
    Tarikh_Daftar: '2025-02-15',
    Dikemaskini_Oleh: 'Sistem'
  },
  {
    ID_Pegawai: 'PEG-005',
    Nama_Pegawai: 'Fatimah Binti Abdullah',
    Jawatan: 'Pembantu Tadbir Perkeranian',
    Gred: 'N29',
    Unit: 'Sektor Pengurusan & Pentadbiran',
    No_Telefon: '019-9556677',
    Emel: 'fatimah.abd@moe.gov.my',
    Status_Pegawai: 'Aktif',
    Kategori_Bayaran: 'Yuran Wajib Sahaja',
    Catatan: 'Urus setia perekodan bendahari',
    Tarikh_Daftar: '2025-01-02',
    Dikemaskini_Oleh: 'Sistem'
  },
  {
    ID_Pegawai: 'PEG-006',
    Nama_Pegawai: 'Abdul Rahman Bin Ismail',
    Jawatan: 'Nazir Sekolah Sektor Menengah',
    Gred: 'DG48',
    Unit: 'Sektor Naziran Menengah',
    No_Telefon: '013-9118800',
    Emel: 'abdul.rahman@moe.gov.my',
    Status_Pegawai: 'Berpindah',
    Kategori_Bayaran: 'Yuran Wajib Sahaja',
    Catatan: 'Berpindah ke JNN Kelantan mulai Mei 2026',
    Tarikh_Daftar: '2025-01-15',
    Dikemaskini_Oleh: 'Sistem'
  },
  {
    ID_Pegawai: 'PEG-007',
    Nama_Pegawai: 'Wan Mustafa Bin Wan Sulaiman',
    Jawatan: 'Mantan KPS / Nazir Cemerlang',
    Gred: 'DG54',
    Unit: 'Sektor Naziran Menengah',
    No_Telefon: '012-9831122',
    Emel: 'wan.mustafa@moe.gov.my',
    Status_Pegawai: 'Bersara',
    Kategori_Bayaran: 'Yuran Wajib Sahaja',
    Catatan: 'Telah bersara wajib pada Mac 2026',
    Tarikh_Daftar: '2025-01-01',
    Dikemaskini_Oleh: 'Sistem'
  }
];

export const INITIAL_PARKING: Parking[] = [
  {
    ID_Parking: 'PKG-001',
    ID_Pegawai: 'PEG-001',
    Nama_Pegawai: 'Syed Ahmad Fadzil Bin Syed Omar',
    No_Parking: 'LOT M-01 (Berbumbung)',
    Kadar_Parking_Bulanan: 30,
    Status_Parking: 'Aktif',
    Tarikh_Mula: '2025-01-01',
    Tarikh_Tamat: '2026-12-31',
    Catatan: 'Parking Utama'
  },
  {
    ID_Parking: 'PKG-002',
    ID_Pegawai: 'PEG-002',
    Nama_Pegawai: 'Zulkifli Bin Mohamad',
    No_Parking: 'LOT M-02 (Berbumbung)',
    Kadar_Parking_Bulanan: 30,
    Status_Parking: 'Aktif',
    Tarikh_Mula: '2025-01-01',
    Tarikh_Tamat: '2026-12-31',
    Catatan: 'Parking Bersebelahan Lif'
  }
];

export const INITIAL_TETAPAN: Tetapan[] = [
  {
    Nama_Tetapan: 'Yuran_Wajib_Bulanan',
    Nilai_Tetapan: '25.00',
    Catatan: 'Kadar yuran wajib bulanan bagi setiap pegawai aktif'
  },
  {
    Nama_Tetapan: 'Nama_Organisasi',
    Nilai_Tetapan: 'Jemaah Nazir Negeri Terengganu',
    Catatan: 'Nama agensi/jabatan untuk kepala surat resit'
  },
  {
    Nama_Tetapan: 'Bendahari_Default',
    Nilai_Tetapan: 'Fatimah Binti Abdullah',
    Catatan: 'Nama penerima bayaran/perekod terbina'
  },
  {
    Nama_Tetapan: 'Tahun_Semasa',
    Nilai_Tetapan: '2026',
    Catatan: 'Tahun operasi semasa sistem'
  },
  {
    Nama_Tetapan: 'Bulan_Dikunci',
    Nilai_Tetapan: 'Januari,Februari,Mac',
    Catatan: 'Bulan-bulan yang telah ditutup dan tidak boleh diubah datanya'
  }
];

export const INITIAL_BAYARAN: Bayaran[] = [
  // Syed Ahmad Fadzil pays April May June 2026
  {
    ID_Bayaran: 'BAY-001',
    Tarikh_Bayaran: '2026-04-05',
    Bulan: 'April',
    Tahun: 2026,
    ID_Pegawai: 'PEG-001',
    Nama_Pegawai: 'Syed Ahmad Fadzil Bin Syed Omar',
    Yuran_Wajib: 25,
    Bayaran_Parking: 30,
    Bayaran_Lain: 0,
    Jumlah_Bayaran: 55,
    Kaedah_Bayaran: 'Online Transfer',
    No_Rujukan: 'OB8821901',
    Status_Bayaran: 'Telah Bayar',
    Catatan: 'Bayaran April yuran + parking',
    Direkod_Oleh: 'Fatimah Binti Abdullah',
    Masa_Rekod: '2026-04-05T09:30:00Z'
  },
  {
    ID_Bayaran: 'BAY-002',
    Tarikh_Bayaran: '2026-05-02',
    Bulan: 'Mei',
    Tahun: 2026,
    ID_Pegawai: 'PEG-001',
    Nama_Pegawai: 'Syed Ahmad Fadzil Bin Syed Omar',
    Yuran_Wajib: 25,
    Bayaran_Parking: 30,
    Bayaran_Lain: 0,
    Jumlah_Bayaran: 55,
    Kaedah_Bayaran: 'Online Transfer',
    No_Rujukan: 'OB9025192',
    Status_Bayaran: 'Telah Bayar',
    Catatan: 'Bayaran Mei yuran + parking',
    Direkod_Oleh: 'Fatimah Binti Abdullah',
    Masa_Rekod: '2026-05-02T10:15:00Z'
  },
  {
    ID_Bayaran: 'BAY-003',
    Tarikh_Bayaran: '2026-06-01',
    Bulan: 'Jun',
    Tahun: 2026,
    ID_Pegawai: 'PEG-001',
    Nama_Pegawai: 'Syed Ahmad Fadzil Bin Syed Omar',
    Yuran_Wajib: 25,
    Bayaran_Parking: 30,
    Bayaran_Lain: 0,
    Jumlah_Bayaran: 55,
    Kaedah_Bayaran: 'QR Pay',
    No_Rujukan: 'QR291048',
    Status_Bayaran: 'Telah Bayar',
    Catatan: 'Bayaran Jun awal',
    Direkod_Oleh: 'Fatimah Binti Abdullah',
    Masa_Rekod: '2026-06-01T08:05:00Z'
  },
  // Zulkifli pay April, May, partial June
  {
    ID_Bayaran: 'BAY-004',
    Tarikh_Bayaran: '2026-04-08',
    Bulan: 'April',
    Tahun: 2026,
    ID_Pegawai: 'PEG-002',
    Nama_Pegawai: 'Zulkifli Bin Mohamad',
    Yuran_Wajib: 25,
    Bayaran_Parking: 30,
    Bayaran_Lain: 0,
    Jumlah_Bayaran: 55,
    Kaedah_Bayaran: 'Online Transfer',
    No_Rujukan: 'TRX910421',
    Status_Bayaran: 'Telah Bayar',
    Catatan: 'Yuran dan Parking April',
    Direkod_Oleh: 'Fatimah Binti Abdullah',
    Masa_Rekod: '2026-04-08T11:20:00Z'
  },
  {
    ID_Bayaran: 'BAY-005',
    Tarikh_Bayaran: '2026-05-15',
    Bulan: 'Mei',
    Tahun: 2026,
    ID_Pegawai: 'PEG-002',
    Nama_Pegawai: 'Zulkifli Bin Mohamad',
    Yuran_Wajib: 25,
    Bayaran_Parking: 30,
    Bayaran_Lain: 0,
    Jumlah_Bayaran: 55,
    Kaedah_Bayaran: 'Tunai',
    No_Rujukan: 'CASH-904',
    Status_Bayaran: 'Telah Bayar',
    Catatan: 'Membayar secara tunai di pejabat',
    Direkod_Oleh: 'Fatimah Binti Abdullah',
    Masa_Rekod: '2026-05-15T14:00:00Z'
  },
  {
    ID_Bayaran: 'BAY-006',
    Tarikh_Bayaran: '2026-06-10',
    Bulan: 'Jun',
    Tahun: 2026,
    ID_Pegawai: 'PEG-002',
    Nama_Pegawai: 'Zulkifli Bin Mohamad',
    Yuran_Wajib: 25,
    Bayaran_Parking: 0, // Should have paid parking 30, so paid 25 out of 55
    Bayaran_Lain: 0,
    Jumlah_Bayaran: 25,
    Kaedah_Bayaran: 'QR Pay',
    No_Rujukan: 'QR882142',
    Status_Bayaran: 'Bayar Sebahagian',
    Catatan: 'Parking 30 tertunggak dahulu',
    Direkod_Oleh: 'Fatimah Binti Abdullah',
    Masa_Rekod: '2026-06-10T16:45:00Z'
  },
  // Wan Noraini paid April (complete), May (complete), June (not yet)
  {
    ID_Bayaran: 'BAY-007',
    Tarikh_Bayaran: '2026-04-10',
    Bulan: 'April',
    Tahun: 2026,
    ID_Pegawai: 'PEG-003',
    Nama_Pegawai: 'Wan Noraini Binti Wan Ahmad',
    Yuran_Wajib: 25,
    Bayaran_Parking: 0,
    Bayaran_Lain: 0,
    Jumlah_Bayaran: 25,
    Kaedah_Bayaran: 'Online Transfer',
    No_Rujukan: 'OB81249',
    Status_Bayaran: 'Telah Bayar',
    Catatan: 'Lunas April',
    Direkod_Oleh: 'Fatimah Binti Abdullah',
    Masa_Rekod: '2026-04-10T09:12:00Z'
  },
  {
    ID_Bayaran: 'BAY-008',
    Tarikh_Bayaran: '2026-05-12',
    Bulan: 'Mei',
    Tahun: 2026,
    ID_Pegawai: 'PEG-003',
    Nama_Pegawai: 'Wan Noraini Binti Wan Ahmad',
    Yuran_Wajib: 25,
    Bayaran_Parking: 0,
    Bayaran_Lain: 0,
    Jumlah_Bayaran: 25,
    Kaedah_Bayaran: 'QR Pay',
    No_Rujukan: 'QR819202',
    Status_Bayaran: 'Telah Bayar',
    Catatan: 'Lunas Mei',
    Direkod_Oleh: 'Fatimah Binti Abdullah',
    Masa_Rekod: '2026-05-12T11:40:00Z'
  },
  // Mohd Nazri paid April (completed), May (Lebihan Bayaran, paid 50 instead of 25)
  {
    ID_Bayaran: 'BAY-009',
    Tarikh_Bayaran: '2026-04-12',
    Bulan: 'April',
    Tahun: 2026,
    ID_Pegawai: 'PEG-004',
    Nama_Pegawai: 'Mohd Nazri Bin Jusoh',
    Yuran_Wajib: 25,
    Bayaran_Parking: 0,
    Bayaran_Lain: 10,
    Jumlah_Bayaran: 35,
    Kaedah_Bayaran: 'Online Transfer',
    No_Rujukan: 'TRX9921',
    Status_Bayaran: 'Telah Bayar',
    Catatan: 'Yuran dan RM10 saku kebajikan',
    Direkod_Oleh: 'Fatimah Binti Abdullah',
    Masa_Rekod: '2026-04-12T08:35:00Z'
  },
  {
    ID_Bayaran: 'BAY-010',
    Tarikh_Bayaran: '2026-05-10',
    Bulan: 'Mei',
    Tahun: 2026,
    ID_Pegawai: 'PEG-004',
    Nama_Pegawai: 'Mohd Nazri Bin Jusoh',
    Yuran_Wajib: 25,
    Bayaran_Parking: 0,
    Bayaran_Lain: 25,
    Jumlah_Bayaran: 50,
    Kaedah_Bayaran: 'Online Transfer',
    No_Rujukan: 'TRX9922',
    Status_Bayaran: 'Lebihan Bayaran',
    Catatan: 'Lebihan RM25 sumbangan tabung',
    Direkod_Oleh: 'Fatimah Binti Abdullah',
    Masa_Rekod: '2026-05-10T09:00:00Z'
  },
  // Fatimah Binti Abdullah (Admin / Urus setia) - April paid, May paid, June paid
  {
    ID_Bayaran: 'BAY-011',
    Tarikh_Bayaran: '2026-04-02',
    Bulan: 'April',
    Tahun: 2026,
    ID_Pegawai: 'PEG-005',
    Nama_Pegawai: 'Fatimah Binti Abdullah',
    Yuran_Wajib: 25,
    Bayaran_Parking: 0,
    Bayaran_Lain: 0,
    Jumlah_Bayaran: 25,
    Kaedah_Bayaran: 'Tunai',
    No_Rujukan: 'PT01',
    Status_Bayaran: 'Telah Bayar',
    Catatan: 'Yuran sendiri April',
    Direkod_Oleh: 'Syed Ahmad Fadzil Bin Syed Omar',
    Masa_Rekod: '2026-04-02T10:00:00Z'
  },
  {
    ID_Bayaran: 'BAY-012',
    Tarikh_Bayaran: '2026-05-02',
    Bulan: 'Mei',
    Tahun: 2026,
    ID_Pegawai: 'PEG-005',
    Nama_Pegawai: 'Fatimah Binti Abdullah',
    Yuran_Wajib: 25,
    Bayaran_Parking: 0,
    Bayaran_Lain: 0,
    Jumlah_Bayaran: 25,
    Kaedah_Bayaran: 'Tunai',
    No_Rujukan: 'PT02',
    Status_Bayaran: 'Telah Bayar',
    Catatan: 'Yuran sendiri Mei',
    Direkod_Oleh: 'Syed Ahmad Fadzil Bin Syed Omar',
    Masa_Rekod: '2026-05-02T10:30:00Z'
  },
  {
    ID_Bayaran: 'BAY-013',
    Tarikh_Bayaran: '2026-06-02',
    Bulan: 'Jun',
    Tahun: 2026,
    ID_Pegawai: 'PEG-005',
    Nama_Pegawai: 'Fatimah Binti Abdullah',
    Yuran_Wajib: 25,
    Bayaran_Parking: 0,
    Bayaran_Lain: 0,
    Jumlah_Bayaran: 25,
    Kaedah_Bayaran: 'Tunai',
    No_Rujukan: 'PT03',
    Status_Bayaran: 'Telah Bayar',
    Catatan: 'Yuran sendiri Jun',
    Direkod_Oleh: 'Syed Ahmad Fadzil Bin Syed Omar',
    Masa_Rekod: '2026-06-02T10:30:00Z'
  },
  // Let us add pre-populated records for January, February, Mac (which are marked closed in Tetapan "Bulan_Dikunci")
  // For PEG-001 (Syed Ahmad Fadzil)
  {
    ID_Bayaran: 'BAY-101',
    Tarikh_Bayaran: '2026-01-05',
    Bulan: 'Januari',
    Tahun: 2026,
    ID_Pegawai: 'PEG-001',
    Nama_Pegawai: 'Syed Ahmad Fadzil Bin Syed Omar',
    Yuran_Wajib: 25,
    Bayaran_Parking: 30,
    Bayaran_Lain: 0,
    Jumlah_Bayaran: 55,
    Kaedah_Bayaran: 'Online Transfer',
    No_Rujukan: 'TRX001',
    Status_Bayaran: 'Telah Bayar',
    Catatan: 'Januari lunas',
    Direkod_Oleh: 'Fatimah Binti Abdullah',
    Masa_Rekod: '2026-01-05T09:00:00Z'
  },
  {
    ID_Bayaran: 'BAY-102',
    Tarikh_Bayaran: '2026-02-05',
    Bulan: 'Februari',
    Tahun: 2026,
    ID_Pegawai: 'PEG-001',
    Nama_Pegawai: 'Syed Ahmad Fadzil Bin Syed Omar',
    Yuran_Wajib: 25,
    Bayaran_Parking: 30,
    Bayaran_Lain: 0,
    Jumlah_Bayaran: 55,
    Kaedah_Bayaran: 'Online Transfer',
    No_Rujukan: 'TRX002',
    Status_Bayaran: 'Telah Bayar',
    Catatan: 'Februari lunas',
    Direkod_Oleh: 'Fatimah Binti Abdullah',
    Masa_Rekod: '2026-02-05T09:00:00Z'
  },
  {
    ID_Bayaran: 'BAY-103',
    Tarikh_Bayaran: '2026-03-05',
    Bulan: 'Mac',
    Tahun: 2026,
    ID_Pegawai: 'PEG-001',
    Nama_Pegawai: 'Syed Ahmad Fadzil Bin Syed Omar',
    Yuran_Wajib: 25,
    Bayaran_Parking: 30,
    Bayaran_Lain: 0,
    Jumlah_Bayaran: 55,
    Kaedah_Bayaran: 'Online Transfer',
    No_Rujukan: 'TRX003',
    Status_Bayaran: 'Telah Bayar',
    Catatan: 'Mac lunas',
    Direkod_Oleh: 'Fatimah Binti Abdullah',
    Masa_Rekod: '2026-03-05T09:00:00Z'
  },
  // For PEG-002 (Zulkifli)
  {
    ID_Bayaran: 'BAY-104',
    Tarikh_Bayaran: '2026-01-08',
    Bulan: 'Januari',
    Tahun: 2026,
    ID_Pegawai: 'PEG-002',
    Nama_Pegawai: 'Zulkifli Bin Mohamad',
    Yuran_Wajib: 25,
    Bayaran_Parking: 30,
    Bayaran_Lain: 0,
    Jumlah_Bayaran: 55,
    Kaedah_Bayaran: 'Online Transfer',
    No_Rujukan: 'TRX004',
    Status_Bayaran: 'Telah Bayar',
    Catatan: 'Januari lunas',
    Direkod_Oleh: 'Fatimah Binti Abdullah',
    Masa_Rekod: '2026-01-08T09:00:00Z'
  },
  {
    ID_Bayaran: 'BAY-105',
    Tarikh_Bayaran: '2026-02-08',
    Bulan: 'Februari',
    Tahun: 2026,
    ID_Pegawai: 'PEG-002',
    Nama_Pegawai: 'Zulkifli Bin Mohamad',
    Yuran_Wajib: 25,
    Bayaran_Parking: 30,
    Bayaran_Lain: 0,
    Jumlah_Bayaran: 55,
    Kaedah_Bayaran: 'Online Transfer',
    No_Rujukan: 'TRX005',
    Status_Bayaran: 'Telah Bayar',
    Catatan: 'Februari lunas',
    Direkod_Oleh: 'Fatimah Binti Abdullah',
    Masa_Rekod: '2026-02-08T09:00:00Z'
  },
  {
    ID_Bayaran: 'BAY-106',
    Tarikh_Bayaran: '2026-03-08',
    Bulan: 'Mac',
    Tahun: 2026,
    ID_Pegawai: 'PEG-002',
    Nama_Pegawai: 'Zulkifli Bin Mohamad',
    Yuran_Wajib: 25,
    Bayaran_Parking: 30,
    Bayaran_Lain: 0,
    Jumlah_Bayaran: 55,
    Kaedah_Bayaran: 'Online Transfer',
    No_Rujukan: 'TRX006',
    Status_Bayaran: 'Telah Bayar',
    Catatan: 'Mac lunas',
    Direkod_Oleh: 'Fatimah Binti Abdullah',
    Masa_Rekod: '2026-03-08T09:00:00Z'
  }
];

export const INITIAL_LOG: LogAktiviti[] = [
  {
    ID_Log: 'LOG-001',
    Tarikh_Masa: '2026-01-01T08:00:00Z',
    Pengguna: 'Sistem',
    Tindakan: 'Inisialisasi Sistem',
    Modul: 'Tetapan',
    Butiran: 'Sistem Pembayaran Yuran JNN Terengganu dimulakan.'
  },
  {
    ID_Log: 'LOG-002',
    Tarikh_Masa: '2026-04-05T09:30:00Z',
    Pengguna: 'Fatimah Binti Abdullah',
    Tindakan: 'Merekod Bayaran',
    Modul: 'Bayaran',
    Butiran: 'Merekod bayaran yuran + parking April Syed Ahmad Fadzil (RM55.00)'
  }
];

// Helper to determine the expected monthly amount based on Kategori Bayaran and active parking rate
export function dapatkanJumlahSepatutnya(pegawai: Pegawai, parkingList: Parking[], yuranWajibKadar: number): number {
  if (pegawai.Status_Pegawai !== 'Aktif') {
    return 0; // Inactive or retired/transferred has no wajib fees
  }

  let totalNum = yuranWajibKadar;
  if (pegawai.Kategori_Bayaran.includes('Parking')) {
    const activePkg = parkingList.find(p => p.ID_Pegawai === pegawai.ID_Pegawai && p.Status_Parking === 'Aktif');
    if (activePkg) {
      totalNum += activePkg.Kadar_Parking_Bulanan;
    } else {
      totalNum += 30; // Default active parking rate
    }
  }
  return totalNum;
}

// Compute the dynamic Status Bulanan list of records for a given month and year
export function janaSemuaStatusBulanan(
  pegawaiList: Pegawai[],
  bayaranList: Bayaran[],
  parkingList: Parking[],
  yuranWajibKadar: number,
  tahun: number,
  bulan: string
): StatusBulanan[] {
  return pegawaiList.map(peg => {
    // 1. Calculate how much is expected
    const expected = dapatkanJumlahSepatutnya(peg, parkingList, yuranWajibKadar);

    // 2. Calculate how much has actually been paid for this month & year
    const monthlyPayments = bayaranList.filter(
      b => b.ID_Pegawai === peg.ID_Pegawai && b.Bulan === bulan && b.Tahun === tahun
    );

    const paid = monthlyPayments.reduce((acc, curr) => acc + (curr.Jumlah_Bayaran || 0), 0);

    // 3. Determine status
    let status: 'Telah Bayar' | 'Belum Bayar' | 'Bayar Sebahagian' | 'Lebihan Bayaran' = 'Belum Bayar';
    let baki = expected - paid;

    if (expected === 0) {
      // For inactive / retired / transferred officers, if they paid something they get Telah Bayar / Lebihan Bayaran
      if (paid > 0) {
        status = 'Lebihan Bayaran';
        baki = -paid;
      } else {
        status = 'Telah Bayar'; // No expected payment and 0 paid = Completed / Exempted
        baki = 0;
      }
    } else {
      if (paid === 0) {
        status = 'Belum Bayar';
      } else if (paid === expected) {
        status = 'Telah Bayar';
        baki = 0;
      } else if (paid > expected) {
        status = 'Lebihan Bayaran';
        baki = expected - paid; // Negative
      } else {
        status = 'Bayar Sebahagian';
      }
    }

    // 4. Last payment date
    let lastPaymentDate = '-';
    if (monthlyPayments.length > 0) {
      // Find latest date
      const sorted = [...monthlyPayments].sort((a, b) => b.Tarikh_Bayaran.localeCompare(a.Tarikh_Bayaran));
      lastPaymentDate = sorted[0].Tarikh_Bayaran;
    }

    // 5. Build notes summary
    const notesStr = monthlyPayments.map(p => `${p.Kaedah_Bayaran} (${p.No_Rujukan || 'CASH'})`).join(', ') || 'Tiada rekod bayaran';

    return {
      Bulan: bulan,
      Tahun: tahun,
      ID_Pegawai: peg.ID_Pegawai,
      Nama_Pegawai: peg.Nama_Pegawai,
      Jumlah_Sepatutnya: expected,
      Jumlah_Dibayar: paid,
      Baki: baki,
      Status: status,
      Tarikh_Akhir_Bayaran: lastPaymentDate,
      Catatan: notesStr
    };
  });
}

// Compute total arrears ("tunggakan") for a given officer from January 2026 until June 2026
export function kiraJumlahTunggakanPegawai(
  peg: Pegawai,
  bayaranList: Bayaran[],
  parkingList: Parking[],
  yuranWajibKadar: number,
  tahunSemasa: number,
  bulanHingga: string // default: "Jun" (current month)
): { jumlahTunggakan: number; bulanTunggakanList: string[] } {
  if (peg.Status_Pegawai !== 'Aktif') {
    return { jumlahTunggakan: 0, bulanTunggakanList: [] };
  }

  const bulanHinggaIndex = SENARAI_BULAN.indexOf(bulanHingga);
  const targetBulanList = SENARAI_BULAN.slice(0, bulanHinggaIndex + 1);

  let totalTunggakan = 0;
  const listBulanTerkandas: string[] = [];

  targetBulanList.forEach(bln => {
    const expected = dapatkanJumlahSepatutnya(peg, parkingList, yuranWajibKadar);
    const paidForBln = bayaranList
      .filter(b => b.ID_Pegawai === peg.ID_Pegawai && b.Bulan === bln && b.Tahun === tahunSemasa)
      .reduce((s, p) => s + p.Jumlah_Bayaran, 0);

    if (paidForBln < expected) {
      totalTunggakan += (expected - paidForBln);
      listBulanTerkandas.push(bln);
    }
  });

  return {
    jumlahTunggakan: totalTunggakan,
    bulanTunggakanList: listBulanTerkandas
  };
}
