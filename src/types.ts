/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type StatusPegawai = 'Aktif' | 'Berpindah' | 'Bersara' | 'Tidak Aktif';
export type KategoriBayaran = 'Yuran Wajib Sahaja' | 'Yuran Wajib + Parking' | 'Yuran Wajib + Bayaran Lain';
export type KaedahBayaran = 'Tunai' | 'Online Transfer' | 'QR Pay' | 'Lain-lain';
export type StatusBayaran = 'Telah Bayar' | 'Belum Bayar' | 'Bayar Sebahagian' | 'Lebihan Bayaran';
export type StatusParking = 'Aktif' | 'Tidak Aktif';
export type PerananPengguna = 'Admin' | 'Bendahari' | 'Pegawai';

export interface Pegawai {
  ID_Pegawai: string;
  Nama_Pegawai: string;
  Jawatan: string;
  Gred: string;
  Unit: string;
  No_Telefon: string;
  Emel: string;
  Status_Pegawai: StatusPegawai;
  Kategori_Bayaran: KategoriBayaran;
  Catatan: string;
  Tarikh_Daftar: string;
  Dikemaskini_Oleh: string;
}

export interface Bayaran {
  ID_Bayaran: string;
  Tarikh_Bayaran: string; // YYYY-MM-DD
  Bulan: string; // e.g. "Januari", "Februari", etc.
  Tahun: number;
  ID_Pegawai: string;
  Nama_Pegawai: string;
  Yuran_Wajib: number;
  Bayaran_Parking: number;
  Bayaran_Lain: number;
  Jumlah_Bayaran: number;
  Kaedah_Bayaran: KaedahBayaran;
  No_Rujukan: string;
  Status_Bayaran: StatusBayaran;
  Catatan: string;
  Direkod_Oleh: string;
  Masa_Rekod: string; // Timestamp
  Is_Tambahan?: boolean; // If true, allows multiple records in the same month
  Bukti_Bayaran_Url?: string; // Simulated link to receipt image / transaction slip
}

export interface Parking {
  ID_Parking: string;
  ID_Pegawai: string;
  Nama_Pegawai: string;
  No_Parking: string;
  Kadar_Parking_Bulanan: number;
  Status_Parking: StatusParking;
  Tarikh_Mula: string;
  Tarikh_Tamat: string;
  Catatan: string;
}

export interface Tetapan {
  Nama_Tetapan: string;
  Nilai_Tetapan: string;
  Catatan: string;
}

export interface StatusBulanan {
  Bulan: string;
  Tahun: number;
  ID_Pegawai: string;
  Nama_Pegawai: string;
  Jumlah_Sepatutnya: number;
  Jumlah_Dibayar: number;
  Baki: number;
  Status: StatusBayaran;
  Tarikh_Akhir_Bayaran: string;
  Catatan: string;
}

export interface LogAktiviti {
  ID_Log: string;
  Tarikh_Masa: string;
  Pengguna: string;
  Tindakan: string; // e.g., 'Tambah Pegawai', 'Daftar Bayaran', etc.
  Modul: string; // e.g., 'Pegawai', 'Bayaran', 'Parking', 'Tetapan'
  Butiran: string;
}

export const SENARAI_BULAN = [
  'Januari',
  'Februari',
  'Mac',
  'April',
  'Mei',
  'Jun',
  'Julai',
  'Ogos',
  'September',
  'Oktober',
  'November',
  'Disember'
];

export const SENARAI_TAHUN = [2025, 2026, 2027];
