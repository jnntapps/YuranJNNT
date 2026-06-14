/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Building2, Users, CreditCard, ClipboardCheck, Wallet, 
  BarChart3, Settings, ShieldAlert, FileClock, Menu, X, 
  UserCheck, ShieldCheck, Download, Upload 
} from 'lucide-react';

// Types and default dataset
import { Pegawai, Bayaran, Parking, Tetapan, LogAktiviti, PerananPengguna } from './types';
import { 
  INITIAL_PEGAWAI, INITIAL_BAYARAN, INITIAL_PARKING, INITIAL_TETAPAN, INITIAL_LOG 
} from './initialData';

// Component tabs
import DashboardTab from './components/DashboardTab';
import PegawaiTab from './components/PegawaiTab';
import RekodBayaranTab from './components/RekodBayaranTab';
import SemakStatusTab from './components/SemakStatusTab';
import ParkingTab from './components/ParkingTab';
import LaporanTab from './components/LaporanTab';
import TetapanTab from './components/TetapanTab';
import LogTab from './components/LogTab';
import ResitModal from './components/ResitModal';

export default function App() {
  
  // 1. Core State with LocalStorage fallbacks
  const [pegawai, setPegawai] = useState<Pegawai[]>(() => {
    const raw = localStorage.getItem('jnn_pegawai');
    return raw ? JSON.parse(raw) : INITIAL_PEGAWAI;
  });

  const [bayaran, setBayaran] = useState<Bayaran[]>(() => {
    const raw = localStorage.getItem('jnn_bayaran');
    return raw ? JSON.parse(raw) : INITIAL_BAYARAN;
  });

  const [parking, setParking] = useState<Parking[]>(() => {
    const raw = localStorage.getItem('jnn_parking');
    return raw ? JSON.parse(raw) : INITIAL_PARKING;
  });

  const [tetapan, setTetapan] = useState<Tetapan[]>(() => {
    const raw = localStorage.getItem('jnn_tetapan');
    return raw ? JSON.parse(raw) : INITIAL_TETAPAN;
  });

  const [logs, setLogs] = useState<LogAktiviti[]>(() => {
    const raw = localStorage.getItem('jnn_logs');
    return raw ? JSON.parse(raw) : INITIAL_LOG;
  });

  // 2. Active Tab & Active Viewport controls
  const [activeTab, setActiveTab] = useState<number>(0); 
  const [perananAkses, setPerananAkses] = useState<PerananPengguna>('Admin');
  
  // Mobile drawer sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Active receipt view state
  const [selectedBayaranForReceipt, setSelectedBayaranForReceipt] = useState<Bayaran | null>(null);

  // Save states to LocalStorage on modifications
  useEffect(() => {
    localStorage.setItem('jnn_pegawai', JSON.stringify(pegawai));
  }, [pegawai]);

  useEffect(() => {
    localStorage.setItem('jnn_bayaran', JSON.stringify(bayaran));
  }, [bayaran]);

  useEffect(() => {
    localStorage.setItem('jnn_parking', JSON.stringify(parking));
  }, [parking]);

  useEffect(() => {
    localStorage.setItem('jnn_tetapan', JSON.stringify(tetapan));
  }, [tetapan]);

  useEffect(() => {
    localStorage.setItem('jnn_logs', JSON.stringify(logs));
  }, [logs]);

  // Retrieve global settings parameters
  const yuranWajibKadar = useMemo(() => {
    const settingObj = tetapan.find(t => t.Nama_Tetapan === 'Yuran_Wajib_Bulanan');
    return settingObj ? parseFloat(settingObj.Nilai_Tetapan) : 25.0;
  }, [tetapan]);

  const orgNameName = useMemo(() => {
    const settingObj = tetapan.find(t => t.Nama_Tetapan === 'Nama_Organisasi');
    return settingObj ? settingObj.Nilai_Tetapan : 'Jemaah Nazir Negeri Terengganu';
  }, [tetapan]);

  const rawLockStr = useMemo(() => {
    const settingObj = tetapan.find(t => t.Nama_Tetapan === 'Bulan_Dikunci');
    return settingObj ? settingObj.Nilai_Tetapan : 'Januari,Februari,Mac';
  }, [tetapan]);

  // Split list
  const bulanDikunciList = useMemo(() => {
    return rawLockStr ? rawLockStr.split(',').filter(x => x.trim() !== '') : [];
  }, [rawLockStr]);

  const modelTahunSemasa = useMemo(() => {
    const settingObj = tetapan.find(t => t.Nama_Tetapan === 'Tahun_Semasa');
    return settingObj ? parseInt(settingObj.Nilai_Tetapan) : 2026;
  }, [tetapan]);

  // Log audit helper
  const triggerLogRecord = (tindakan: string, modul: string, butiran: string) => {
    const userDisplay = perananAkses === 'Admin' ? 'Admin' : perananAkses === 'Bendahari' ? 'Bendahari' : 'Pegawai Am';
    const nextLogID = `LOG-${(logs.length + 1).toString().padStart(3, '0')}`;
    
    const newLogItem: LogAktiviti = {
      ID_Log: nextLogID,
      Tarikh_Masa: new Date().toISOString(),
      Pengguna: userDisplay,
      Tindakan: tindakan,
      Modul: modul,
      Butiran: butiran
    };
    setLogs(prev => [newLogItem, ...prev]);
  };

  // State Mutators

  // Officer Mutators
  const handleAddNewOfficer = (newPeg: Omit<Pegawai, 'ID_Pegawai' | 'Tarikh_Daftar' | 'Dikemaskini_Oleh'>) => {
    // Generate PEG ID
    let max = 0;
    pegawai.forEach(p => {
      const match = p.ID_Pegawai.match(/PEG-(\d+)/);
      if (match) {
        const num = parseInt(match[1]);
        if (num > max) max = num;
      }
    });
    const nextID = `PEG-${(max + 1).toString().padStart(3, '0')}`;

    const newlyCreated: Pegawai = {
      ...newPeg,
      ID_Pegawai: nextID,
      Tarikh_Daftar: new Date().toISOString().split('T')[0],
      Dikemaskini_Oleh: perananAkses
    };

    setPegawai(prev => [...prev, newlyCreated]);
    triggerLogRecord(
      'Daftar Pegawai Baru',
      'Pegawai',
      `Mendaftar pegawai baharu ${newlyCreated.Nama_Pegawai} gred ${newlyCreated.Gred} dalam sistem.`
    );
  };

  const handleEditOfficer = (updatedPeg: Pegawai) => {
    setPegawai(prev => prev.map(p => p.ID_Pegawai === updatedPeg.ID_Pegawai ? { ...updatedPeg, Dikemaskini_Oleh: perananAkses } : p));
    triggerLogRecord(
      'Kemaskini Pegawai',
      'Pegawai',
      `Mengemaskini maklumat pegawai ${updatedPeg.Nama_Pegawai} (${updatedPeg.ID_Pegawai}).`
    );
  };

  // Payment Mutators
  const handleRecordPayment = (newPay: Omit<Bayaran, 'ID_Bayaran' | 'Masa_Rekod'>) => {
    let max = 0;
    bayaran.forEach(b => {
      const match = b.ID_Bayaran.match(/BAY-(\d+)/);
      if (match) {
        const num = parseInt(match[1]);
        if (num > max) max = num;
      }
    });
    const nextID = `BAY-${(max + 1).toString().padStart(3, '0')}`;

    const newlyCreatedPay: Bayaran = {
      ...newPay,
      ID_Bayaran: nextID,
      Masa_Rekod: new Date().toISOString()
    };

    setBayaran(prev => [newlyCreatedPay, ...prev]);
    triggerLogRecord(
      'Merekod Bayaran',
      'Bayaran',
      `Merekod bayaran yuran bulanan ${newlyCreatedPay.Bulan} ${newlyCreatedPay.Tahun} untuk ${newlyCreatedPay.Nama_Pegawai} berjumlah RM${newlyCreatedPay.Jumlah_Bayaran.toFixed(2)}.`
    );
  };

  const handleDeletePayment = (id: string) => {
    const payObj = bayaran.find(b => b.ID_Bayaran === id);
    setBayaran(prev => prev.filter(b => b.ID_Bayaran !== id));
    triggerLogRecord(
      'Padam Bayaran',
      'Bayaran',
      `Memadam transaksi bayaran ${id} bagi pegawai ${payObj ? payObj.Nama_Pegawai : 'tidak diketahui'}.`
    );
  };

  // Parking Mutators
  const handleRecordParking = (newPark: Omit<Parking, 'ID_Parking'>) => {
    let max = 0;
    parking.forEach(p => {
      const match = p.ID_Parking.match(/PKG-(\d+)/);
      if (match) {
        const num = parseInt(match[1]);
        if (num > max) max = num;
      }
    });
    const nextID = `PKG-${(max + 1).toString().padStart(3, '0')}`;

    const newlyCreatedPark: Parking = {
      ...newPark,
      ID_Parking: nextID
    };

    setParking(prev => [...prev, newlyCreatedPark]);
    triggerLogRecord(
      'Daftar Petak Parking',
      'Parking',
      `Mendaftarkan petak parking baharu ${newlyCreatedPark.No_Parking} untuk pegawai ${newlyCreatedPark.Nama_Pegawai}.`
    );
  };

  const handleEditParking = (updatedPark: Parking) => {
    setParking(prev => prev.map(p => p.ID_Parking === updatedPark.ID_Parking ? updatedPark : p));
    triggerLogRecord(
      'Kemaskini Petak Parking',
      'Parking',
      `Mengemaskini petak sewaan ${updatedPark.No_Parking} (${updatedPark.ID_Parking}).`
    );
  };

  const handleDeleteParking = (id: string) => {
    setParking(prev => prev.filter(p => p.ID_Parking !== id));
    triggerLogRecord(
      'Padam Petak Parking',
      'Parking',
      `Memadam sewaan parking lot berkod ${id}.`
    );
  };

  // System Parameter Save
  const handleSaveTetapan = (key: string, value: string) => {
    setTetapan(prev => prev.map(t => t.Nama_Tetapan === key ? { ...t, Nilai_Tetapan: value } : t));
    triggerLogRecord(
      'Ubah Tetapan',
      'Tetapan',
      `Mengubah parameter ${key} kepada nilai ${value}.`
    );
  };

  // Lock / Unlock dynamic month closure
  const handleToggleLockBulan = (bulan: string) => {
    let list = [...bulanDikunciList];
    if (list.includes(bulan)) {
      list = list.filter(m => m !== bulan);
    } else {
      list.push(bulan);
    }
    const updatedStr = list.join(',');
    handleSaveTetapan('Bulan_Dikunci', updatedStr);
  };

  // Clear system logs
  const handleClearLogs = () => {
    setLogs([]);
  };

  // Backup state as virtual download file
  const handleBackupDatabase = () => {
    const fullBackupState = {
      pegawai,
      bayaran,
      parking,
      tetapan,
      logs
    };
    const stringified = JSON.stringify(fullBackupState, null, 2);
    
    const blob = new Blob([stringified], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `jnn_yuran_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    triggerLogRecord(
      'Sandaran Sistem (Backup)',
      'Tetapan',
      'Melakukan sandaran luaran (export) pangkalan data sistem caruman.'
    );
  };

  // Restore state from pasted text JSON
  const handleRestoreDatabase = (jsonData: string): boolean => {
    try {
      const parsed = JSON.parse(jsonData);
      if (parsed.pegawai && parsed.bayaran && parsed.parking && parsed.tetapan) {
        setPegawai(parsed.pegawai);
        setBayaran(parsed.bayaran);
        setParking(parsed.parking);
        setTetapan(parsed.tetapan);
        if (parsed.logs) {
          setLogs(parsed.logs);
        }
        
        // Log it
        const nextId = `LOG-${(logs.length + 1).toString().padStart(3, '0')}`;
        const recoveryLog: LogAktiviti = {
          ID_Log: nextId,
          Tarikh_Masa: new Date().toISOString(),
          Pengguna: 'Admin',
          Tindakan: 'Pulih Sistem (Restore)',
          Modul: 'Tetapan',
          Butiran: 'Pangkalan data dipulihkan sepenuhnya menggunakan fail sandaran luar.'
        };
        setLogs(prev => [recoveryLog, ...prev]);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  // Reset to initial dummy setup
  const handleResetToDefault = () => {
    localStorage.clear();
    setPegawai(INITIAL_PEGAWAI);
    setBayaran(INITIAL_BAYARAN);
    setParking(INITIAL_PARKING);
    setTetapan(INITIAL_TETAPAN);
    setLogs(INITIAL_LOG);
    setActiveTab(0);
  };

  // Define tab navigation buttons
  const MENU_ITEMS = [
    { label: 'Dashboard Utama', icon: BarChart3 },
    { label: 'Daftar Pegawai', icon: Users },
    { label: 'Rekod Bayaran', icon: CreditCard },
    { label: 'Semak Status Bayaran', icon: ClipboardCheck },
    { label: 'Kebajikan Parking', icon: Wallet },
    { label: 'Laporan Sistem', icon: BarChart3 },
    { label: 'Tetapan Sistem', icon: Settings },
    { label: 'Log Aktiviti Audit', icon: FileClock }
  ];

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-800 overflow-hidden" id="app-root">
      
      {/* Sidebar Navigation - Desktop */}
      <aside className="hidden md:flex w-64 bg-slate-900 flex-col h-full shrink-0 border-r border-slate-800">
        {/* Brand Container */}
        <div className="p-5 flex items-center gap-3 border-b border-slate-800 shrink-0">
          <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center font-bold text-white shadow-lg shadow-emerald-500/20">
            <Building2 className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="text-white font-bold text-xs leading-none tracking-tight uppercase block">SISTEM YURAN</span>
            <span className="text-slate-400 text-[10px] uppercase font-bold tracking-widest mt-0.5 block">JNN TERENGGANU</span>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {MENU_ITEMS.map((item, index) => {
            const Icon = item.icon;
            const isActive = activeTab === index;
            return (
              <button
                key={index}
                onClick={() => setActiveTab(index)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-xs font-semibold tracking-wide transition-all duration-150 ${
                  isActive 
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/25' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 shrink-0 ${isActive ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* User profile & simulator space */}
        <div className="p-4 border-t border-slate-800 shrink-0 bg-slate-950/20">
          <div className="bg-slate-800/40 rounded-xl p-3 flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-700 font-bold text-xs text-emerald-400 flex items-center justify-center border border-slate-600 uppercase">
                {perananAkses[0]}
              </div>
              <div className="text-xs text-slate-300">
                <p className="font-semibold leading-tight text-white">Simulasi Peranti</p>
                <p className="opacity-60 text-[10px] text-slate-400 font-mono">{perananAkses === 'Admin' ? 'Administrator' : perananAkses === 'Bendahari' ? 'Bendahari' : 'Pegawai Am'}</p>
              </div>
            </div>

            {/* Quick switcher buttons */}
            <div className="grid grid-cols-3 gap-1 mt-1 pt-2 border-t border-slate-800/60">
              {(['Admin', 'Bendahari', 'Pegawai'] as PerananPengguna[]).map(role => {
                const isSelected = perananAkses === role;
                return (
                  <button
                    key={role}
                    onClick={() => {
                      setPerananAkses(role);
                      const nextId = `LOG-${(logs.length + 1).toString().padStart(3, '0')}`;
                      setLogs(prev => [{
                        ID_Log: nextId,
                        Tarikh_Masa: new Date().toISOString(),
                        Pengguna: role,
                        Tindakan: 'Ubah Peranan Akses',
                        Modul: 'Akses',
                        Butiran: `Pengguna menukar simulasi peranan peranti kepada ${role}.`
                      }, ...prev]);
                    }}
                    className={`py-1 text-[8px] font-bold uppercase rounded-md tracking-wider transition-all duration-150 ${
                      isSelected 
                        ? role === 'Admin' ? 'bg-indigo-600 text-white' :
                          role === 'Bendahari' ? 'bg-emerald-600 text-white' :
                          'bg-amber-600 text-white'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    {role === 'Pegawai' ? 'Peg Am' : role}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 sm:px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <h1 className="text-sm sm:text-base font-bold text-slate-900 font-display flex items-center gap-2">
              Sistem Kutipan Yuran JNN Terengganu
              <span className="text-slate-400 font-normal text-xs font-mono hidden md:inline">
                &mdash; {MENU_ITEMS[activeTab].label}
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-xs font-semibold px-3 py-1.5 bg-slate-100 rounded-full text-slate-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[10px] tracking-wider uppercase font-mono text-slate-500">Penyimpanan Tempatan (Pelayar Internet)</span>
            </div>
          </div>
        </header>

        {/* Primary Viewport Area (Tabs Switcher) with custom scroll */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-6">
          
          {/* Tab 0 - Dashboard */}
          {activeTab === 0 && (
            <DashboardTab 
              pegawaiList={pegawai}
              bayaranList={bayaran}
              parkingList={parking}
              yuranWajibKadar={yuranWajibKadar}
              onNavigateToTab={setActiveTab}
              tahunSemasa={modelTahunSemasa}
            />
          )}

          {/* Tab 1 - Daftar Pegawai */}
          {activeTab === 1 && (
            <PegawaiTab 
              pegawaiList={pegawai}
              onAddPegawai={handleAddNewOfficer}
              onEditPegawai={handleEditOfficer}
              perananAkses={perananAkses}
            />
          )}

          {/* Tab 2 - Rekod Bayaran */}
          {activeTab === 2 && (
            <RekodBayaranTab 
              pegawaiList={pegawai}
              bayaranList={bayaran}
              parkingList={parking}
              yuranWajibKadar={yuranWajibKadar}
              onAddBayaran={handleRecordPayment}
              onDeleteBayaran={handleDeletePayment}
              onSelectBayaranUntukResit={setSelectedBayaranForReceipt}
              perananAkses={perananAkses}
              bulanDikunciList={bulanDikunciList}
              tahunSemasa={modelTahunSemasa}
            />
          )}

          {/* Tab 3 - Semak Status Bayaran */}
          {activeTab === 3 && (
            <SemakStatusTab 
              pegawaiList={pegawai}
              bayaranList={bayaran}
              parkingList={parking}
              yuranWajibKadar={yuranWajibKadar}
              onSelectBayaranUntukResit={setSelectedBayaranForReceipt}
              tahunSemasa={modelTahunSemasa}
            />
          )}

          {/* Tab 4 - Parking */}
          {activeTab === 4 && (
            <ParkingTab 
              parkingList={parking}
              pegawaiList={pegawai}
              onAddParking={handleRecordParking}
              onEditParking={handleEditParking}
              onDeleteParking={handleDeleteParking}
              perananAkses={perananAkses}
            />
          )}

          {/* Tab 5 - Laporan */}
          {activeTab === 5 && (
            <LaporanTab 
              pegawaiList={pegawai}
              bayaranList={bayaran}
              parkingList={parking}
              yuranWajibKadar={yuranWajibKadar}
              tahunSemasa={modelTahunSemasa}
            />
          )}

          {/* Tab 6 - Tetapan Sistem */}
          {activeTab === 6 && (
            <TetapanTab 
              tetapanList={tetapan}
              onSaveTetapan={handleSaveTetapan}
              onBackupDatabase={handleBackupDatabase}
              onRestoreDatabase={handleRestoreDatabase}
              onResetDatabaseToDefault={handleResetToDefault}
              perananAkses={perananAkses}
              bulanDikunciList={bulanDikunciList}
              onToggleLockBulan={handleToggleLockBulan}
            />
          )}

          {/* Tab 7 - Log Aktiviti Audit */}
          {activeTab === 7 && (
            <LogTab 
              logList={logs}
              onClearLogs={handleClearLogs}
              perananAkses={perananAkses}
            />
          )}

        </div>

        {/* Footer Info */}
        <footer className="px-6 py-3 bg-white border-t border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] text-slate-400 font-medium uppercase tracking-widest hidden sm:inline">Ketersediaan Sistem: Aktif</span>
          </div>
          <p className="text-[10px] text-slate-400">Hakcipta &copy; 2026 JNN Terengganu &bull; Versi 2.1.0-STABLE</p>
        </footer>
      </main>

      {/* Mobile Sidebar Hamburger bar toggler */}
      <div className="md:hidden fixed bottom-6 right-6 z-40">
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-3.5 bg-slate-950 text-white rounded-full shadow-2xl flex items-center justify-center cursor-pointer transition-transform duration-100 active:scale-90"
        >
          {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Fullscreen Drawer Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 flex md:hidden bg-slate-950/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-72 bg-slate-900 h-full p-6 shadow-2xl animate-in slide-in-from-left duration-200 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 border-b border-slate-800 pb-5 mb-6">
                <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center font-bold text-white"><Building2 className="h-4.5 w-4.5" /></div>
                <div>
                  <span className="text-white font-bold text-xs uppercase block">Sistem Yuran</span>
                  <span className="text-slate-400 text-[10px] font-bold block">JNN Terengganu</span>
                </div>
              </div>
              
              <nav className="space-y-1.5">
                {MENU_ITEMS.map((item, index) => {
                  const Icon = item.icon;
                  const isActive = activeTab === index;
                  return (
                    <button
                      key={index}
                      onClick={() => {
                        setActiveTab(index);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-xs font-semibold tracking-wide transition-all ${
                        isActive 
                          ? 'bg-emerald-600 text-white shadow-md' 
                          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5 shrink-0" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Simulated User Profile in mobile sidebar */}
            <div className="bg-slate-800/40 rounded-xl p-3 space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-700 font-bold text-xs text-emerald-400 flex items-center justify-center border border-slate-600 uppercase">
                  {perananAkses[0]}
                </div>
                <div className="text-xs text-slate-300">
                  <p className="font-semibold leading-tight text-white">{perananAkses === 'Admin' ? 'Administrator' : perananAkses === 'Bendahari' ? 'Bendahari' : 'Pegawai Am'}</p>
                  <p className="opacity-60 text-[10px] font-mono">{perananAkses}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-1 pt-2 border-t border-slate-800/60">
                {(['Admin', 'Bendahari', 'Pegawai'] as PerananPengguna[]).map(role => (
                  <button
                    key={role}
                    onClick={() => {
                      setPerananAkses(role);
                      setSidebarOpen(false);
                    }}
                    className={`py-1 text-[8px] font-bold uppercase rounded-md text-center ${
                      perananAkses === role
                        ? role === 'Admin' ? 'bg-indigo-600 text-white' :
                          role === 'Bendahari' ? 'bg-emerald-600 text-white' :
                          'bg-amber-600 text-white'
                        : 'text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    {role === 'Pegawai' ? 'Peg Am' : role}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Resit Modal Overlay */}
      <ResitModal 
        bayaran={selectedBayaranForReceipt}
        onClose={() => setSelectedBayaranForReceipt(null)}
        namaOrganisasi={orgNameName}
      />

    </div>
  );
}
