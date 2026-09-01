import React, { useState, useEffect } from 'react';
import { useSchool } from '../context/SchoolContext';
import {
  Bell,
  CheckCircle2,
  Clock,
  Cloud,
  CreditCard,
  Download,
  FileText,
  GraduationCap,
  HardDrive,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  Moon,
  PieChart,
  Save,
  School,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  UserCheck,
  Users,
} from 'lucide-react';
import { AdminPasswordChangeModal } from './AdminPasswordChangeModal';

export const Navbar: React.FC = () => {
  const {
    currentRole,
    setCurrentRole,
    activeAdminTab,
    setActiveAdminTab,
    students,
    selectedParentStudentId,
    setSelectedParentStudentId,
    schoolProfile,
    invoices,
    notificationLogs,
    openPhoneSimulator,
    isAdminAuthenticated,
    adminAccount,
    adminLogout,
    lastSavedAt,
    forceSaveAll,
    downloadBackupFile,
    theme,
    toggleTheme,
  } = useSchool();

  const [currentTime, setCurrentTime] = useState<string>('');
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const handleManualSave = () => {
    forceSaveAll();
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2500);
  };

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        new Intl.DateTimeFormat('id-ID', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }).format(now)
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 10000);
    return () => clearInterval(timer);
  }, []);

  const overdueCount = invoices.filter(inv => inv.status === 'OVERDUE').length;
  const latestLog = notificationLogs[0];

  return (
    <header
      id="main-header"
      className={`sticky top-0 z-40 backdrop-blur-md transition-colors duration-200 ${
        theme === 'light'
          ? 'bg-white/95 border-b border-slate-200 shadow-sm text-slate-800'
          : 'bg-[#121212]/95 border-b border-zinc-800 shadow-2xl text-zinc-100'
      }`}
    >
      {/* Top Banner Bar */}
      <div
        className={`text-xs px-4 sm:px-6 py-2 flex flex-wrap justify-between items-center gap-2 border-b transition-colors ${
          theme === 'light'
            ? 'bg-slate-100/90 text-slate-600 border-slate-200'
            : 'bg-[#0A0A0A] text-zinc-300 border-zinc-850'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-bold tracking-tight">
            <School className={`w-3.5 h-3.5 ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`} />
            <span className={`font-extrabold uppercase tracking-wide ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
              {schoolProfile.name}
            </span>
            <span className={`font-mono hidden sm:inline ${theme === 'light' ? 'text-slate-500' : 'text-zinc-400'}`}>
              • NPSN: {schoolProfile.npsn}
            </span>
          </div>
          <span
            className={`hidden md:inline-block px-2.5 py-0.5 rounded-md text-[10px] font-black tracking-wider border uppercase ${
              theme === 'light'
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                : 'bg-zinc-900 text-indigo-400 border-zinc-750'
            }`}
          >
            T.A. {schoolProfile.academicYearActive}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Theme Toggle Button */}
          <button
            id="btn-toggle-theme"
            onClick={toggleTheme}
            title={theme === 'light' ? 'Beralih ke Tema Gelap (Dark Mode)' : 'Beralih ke Tema Cerah (Light Mode)'}
            className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
              theme === 'light'
                ? 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100 shadow-xs'
                : 'bg-zinc-900 text-amber-300 border-zinc-750 hover:bg-zinc-800'
            }`}
          >
            {theme === 'light' ? (
              <>
                <Sun className="w-3 h-3 text-amber-600 fill-amber-500" />
                <span>Tema Cerah</span>
              </>
            ) : (
              <>
                <Moon className="w-3 h-3 text-amber-300 fill-amber-400/20" />
                <span>Tema Gelap</span>
              </>
            )}
          </button>

          {/* Live Auto-Save Indicator */}
          <button
            onClick={handleManualSave}
            title={`Semua perubahan otomatis tersimpan di penyimpanan lokal browser. Terakhir disimpan: ${new Date(lastSavedAt).toLocaleTimeString('id-ID')}. Klik untuk simpan manual.`}
            className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
              justSaved
                ? 'bg-emerald-500 text-white border-emerald-600 scale-105 shadow-sm'
                : theme === 'light'
                ? 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700 shadow-xs'
                : 'bg-zinc-900/90 hover:bg-zinc-850 border-zinc-750 text-zinc-300 hover:text-white'
            }`}
          >
            <CheckCircle2 className={`w-3 h-3 ${justSaved ? 'text-white' : theme === 'light' ? 'text-emerald-600' : 'text-emerald-400'}`} />
            <span>{justSaved ? 'Tersimpan!' : 'Tersimpan Otomatis'}</span>
          </button>

          {currentRole === 'ADMIN' && isAdminAuthenticated && (
            <button
              onClick={() => downloadBackupFile('ALL')}
              title="Unduh berkas cadangan database (JSON) untuk disimpan di komputer / pindah hosting"
              className={`hidden md:flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border transition-colors ${
                theme === 'light'
                  ? 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700'
                  : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-750 text-zinc-300 hover:text-white'
              }`}
            >
              <Download className={`w-2.5 h-2.5 ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`} />
              <span>Cadangkan Data</span>
            </button>
          )}

          {currentRole === 'ADMIN' && isAdminAuthenticated && (
            <div
              className={`hidden sm:flex items-center gap-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                theme === 'light'
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-800'
                  : 'bg-indigo-950/40 border-indigo-800/60 text-indigo-300'
              }`}
            >
              <UserCheck className={`w-3 h-3 ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`} />
              <span>Petugas: {adminAccount.fullName}</span>
            </div>
          )}

          <div
            className={`flex items-center gap-2 px-2.5 py-0.5 rounded-full border ${
              theme === 'light'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
            }`}
          >
            <span className={`w-2 h-2 rounded-full animate-pulse ${theme === 'light' ? 'bg-emerald-500' : 'bg-emerald-400'}`}></span>
            <span className="text-[11px] font-bold uppercase tracking-wider">WA Engine: Aktif</span>
          </div>

          <div className={`hidden lg:flex items-center gap-1.5 text-[11px] font-mono ${theme === 'light' ? 'text-slate-500' : 'text-zinc-400'}`}>
            <Clock className="w-3 h-3" />
            <span>{currentTime}</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Branding */}
          <div className="flex items-center gap-3">
            {schoolProfile.logoUrl ? (
              <div
                className={`w-10 h-10 rounded-xl border p-1 flex items-center justify-center shrink-0 ${
                  theme === 'light'
                    ? 'bg-white border-slate-200 shadow-sm'
                    : 'bg-zinc-900 border-zinc-700/80 shadow-lg shadow-black/40'
                }`}
              >
                <img
                  src={schoolProfile.logoUrl}
                  alt={schoolProfile.name}
                  className="w-full h-full object-contain"
                />
              </div>
            ) : (
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center font-black shrink-0 ${
                  theme === 'light'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                    : 'bg-white text-black shadow-lg shadow-white/10'
                }`}
              >
                <GraduationCap className="w-6 h-6 stroke-[2.5]" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-xl font-black tracking-tighter uppercase italic ${
                    theme === 'light' ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  Edu<span className="text-indigo-600 dark:text-indigo-400 not-italic">Pay</span>
                </span>
                <span
                  className={`px-1.5 py-0.5 text-[9px] font-black border rounded-sm tracking-wider uppercase ${
                    theme === 'light'
                      ? 'bg-indigo-100 text-indigo-700 border-indigo-300'
                      : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                  }`}
                >
                  Sekolah
                </span>
              </div>
              <p
                className={`text-[10px] font-semibold tracking-wide uppercase hidden sm:block truncate max-w-[200px] ${
                  theme === 'light' ? 'text-slate-500' : 'text-zinc-400'
                }`}
              >
                {schoolProfile.name}
              </p>
            </div>
          </div>

          {/* Role Switcher Pill */}
          <div
            className={`flex items-center p-1 rounded-xl border ${
              theme === 'light' ? 'bg-slate-100 border-slate-300 shadow-inner' : 'bg-zinc-900 border-zinc-800'
            }`}
          >
            <button
              id="role-btn-admin"
              onClick={() => setCurrentRole('ADMIN')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs transition-all ${
                currentRole === 'ADMIN'
                  ? theme === 'light'
                    ? 'bg-indigo-600 text-white font-black shadow-sm'
                    : 'bg-white text-black font-black shadow-md'
                  : theme === 'light'
                  ? 'text-slate-600 hover:text-slate-900 font-bold'
                  : 'text-zinc-400 hover:text-white font-bold'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Admin / Tata Usaha</span>
            </button>
            <button
              id="role-btn-parent"
              onClick={() => setCurrentRole('PARENT')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs transition-all ${
                currentRole === 'PARENT'
                  ? 'bg-emerald-600 text-white font-black shadow-sm'
                  : theme === 'light'
                  ? 'text-slate-600 hover:text-slate-900 font-bold'
                  : 'text-zinc-400 hover:text-white font-bold'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Portal Wali Murid</span>
            </button>
          </div>

          {/* Right Action / Info */}
          <div className="flex items-center gap-2">
            {currentRole === 'PARENT' ? (
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold uppercase tracking-wider hidden md:inline ${theme === 'light' ? 'text-slate-500' : 'text-zinc-400'}`}>
                  Siswa:
                </span>
                <select
                  id="parent-student-select"
                  value={selectedParentStudentId}
                  onChange={e => setSelectedParentStudentId(e.target.value)}
                  aria-label="Pilih Siswa / Wali Murid"
                  className={`text-xs font-bold border rounded-xl px-3 py-1.5 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden ${
                    theme === 'light'
                      ? 'bg-white border-slate-300 text-slate-800'
                      : 'bg-zinc-900 border-zinc-700 text-zinc-100'
                  }`}
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id} className={theme === 'light' ? 'bg-white text-slate-800' : 'bg-zinc-900 text-white'}>
                      {s.name} ({s.className}) - Ortu: {s.parentName}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {latestLog && (
                  <button
                    id="btn-latest-notif-preview"
                    onClick={() => openPhoneSimulator(latestLog)}
                    title="Simulasi Pesan WhatsApp Terakhir"
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black tracking-tight border transition-all cursor-pointer shadow-xs ${
                      theme === 'light'
                        ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-300'
                        : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/40'
                    }`}
                  >
                    <MessageSquareText className={`w-3.5 h-3.5 ${theme === 'light' ? 'text-emerald-600' : 'text-emerald-400'}`} />
                    <span className="hidden md:inline uppercase text-[10px]">Preview WA</span>
                  </button>
                )}

                {overdueCount > 0 && (
                  <div
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black border uppercase tracking-tight ${
                      theme === 'light'
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full animate-ping ${theme === 'light' ? 'bg-rose-500' : 'bg-rose-400'}`}></span>
                    <span>{overdueCount} Menunggak</span>
                  </div>
                )}

                {/* Authenticated Admin Account Menu & Actions */}
                {isAdminAuthenticated && (
                  <div className={`flex items-center gap-1.5 pl-1 border-l ${theme === 'light' ? 'border-slate-300' : 'border-zinc-800'}`}>
                    <button
                      type="button"
                      onClick={() => setIsPasswordModalOpen(true)}
                      title="Ubah Password Admin"
                      className={`p-2 rounded-xl border transition-all cursor-pointer ${
                        theme === 'light'
                          ? 'text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 border-transparent hover:border-indigo-200'
                          : 'text-zinc-400 hover:text-indigo-300 hover:bg-indigo-500/15 border-transparent hover:border-indigo-500/30'
                      }`}
                    >
                      <KeyRound className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm('Keluar dari sesi administrator?')) {
                          adminLogout();
                        }
                      }}
                      title="Keluar dari Panel Admin"
                      className={`flex items-center gap-1 px-2.5 py-1.5 border rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        theme === 'light'
                          ? 'bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-700 border-slate-300 hover:border-rose-300 shadow-xs'
                          : 'bg-zinc-900 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-300 border-zinc-800 hover:border-rose-500/30'
                      }`}
                    >
                      <LogOut className={`w-3.5 h-3.5 ${theme === 'light' ? 'text-rose-600' : 'text-rose-400'}`} />
                      <span className="hidden sm:inline">Keluar</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Sub Navigation for Admin Mode */}
        {currentRole === 'ADMIN' && isAdminAuthenticated && (
          <nav className={`flex items-center gap-1.5 overflow-x-auto py-2.5 border-t no-scrollbar ${theme === 'light' ? 'border-slate-200' : 'border-zinc-800/80'}`}>
            <button
              id="nav-tab-dashboard"
              onClick={() => setActiveAdminTab('DASHBOARD')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                activeAdminTab === 'DASHBOARD'
                  ? theme === 'light'
                    ? 'bg-indigo-50 text-indigo-700 font-black border border-indigo-200 shadow-xs'
                    : 'bg-zinc-800 text-white font-black border border-zinc-700 shadow-xs'
                  : theme === 'light'
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-bold'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 font-bold'
              }`}
            >
              <LayoutDashboard className={`w-4 h-4 ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`} />
              <span>Dashboard Keuangan</span>
            </button>

            <button
              id="nav-tab-invoices"
              onClick={() => setActiveAdminTab('INVOICES')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                activeAdminTab === 'INVOICES'
                  ? theme === 'light'
                    ? 'bg-indigo-50 text-indigo-700 font-black border border-indigo-200 shadow-xs'
                    : 'bg-zinc-800 text-white font-black border border-zinc-700 shadow-xs'
                  : theme === 'light'
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-bold'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 font-bold'
              }`}
            >
              <FileText className={`w-4 h-4 ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`} />
              <span>Tagihan & Invoice</span>
            </button>

            <button
              id="nav-tab-pos"
              onClick={() => setActiveAdminTab('POS')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                activeAdminTab === 'POS'
                  ? theme === 'light'
                    ? 'bg-indigo-50 text-indigo-700 font-black border border-indigo-200 shadow-xs'
                    : 'bg-zinc-800 text-white font-black border border-zinc-700 shadow-xs'
                  : theme === 'light'
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-bold'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 font-bold'
              }`}
            >
              <CreditCard className={`w-4 h-4 ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`} />
              <span>Kasir & Pembayaran</span>
            </button>

            <button
              id="nav-tab-notifications"
              onClick={() => setActiveAdminTab('NOTIFICATIONS')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all relative ${
                activeAdminTab === 'NOTIFICATIONS'
                  ? theme === 'light'
                    ? 'bg-indigo-50 text-indigo-700 font-black border border-indigo-200 shadow-xs'
                    : 'bg-zinc-800 text-white font-black border border-zinc-700 shadow-xs'
                  : theme === 'light'
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-bold'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 font-bold'
              }`}
            >
              <MessageSquareText className={`w-4 h-4 ${theme === 'light' ? 'text-emerald-600' : 'text-emerald-400'}`} />
              <span>Notifikasi Otomatis WA</span>
              <span className={`px-1.5 py-0.2 text-[9px] font-black rounded-sm uppercase tracking-wider ${theme === 'light' ? 'bg-emerald-600 text-white' : 'bg-emerald-500 text-black'}`}>
                Auto
              </span>
            </button>

            <button
              id="nav-tab-students"
              onClick={() => setActiveAdminTab('STUDENTS')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                activeAdminTab === 'STUDENTS'
                  ? theme === 'light'
                    ? 'bg-indigo-50 text-indigo-700 font-black border border-indigo-200 shadow-xs'
                    : 'bg-zinc-800 text-white font-black border border-zinc-700 shadow-xs'
                  : theme === 'light'
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-bold'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 font-bold'
              }`}
            >
              <Users className={`w-4 h-4 ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`} />
              <span>Siswa & Orang Tua</span>
            </button>

            <button
              id="nav-tab-reports"
              onClick={() => setActiveAdminTab('REPORTS')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                activeAdminTab === 'REPORTS'
                  ? theme === 'light'
                    ? 'bg-indigo-50 text-indigo-700 font-black border border-indigo-200 shadow-xs'
                    : 'bg-zinc-800 text-white font-black border border-zinc-700 shadow-xs'
                  : theme === 'light'
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-bold'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 font-bold'
              }`}
            >
              <PieChart className={`w-4 h-4 ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`} />
              <span>Laporan & Rekap Kas</span>
            </button>

            <button
              id="nav-tab-settings"
              onClick={() => setActiveAdminTab('SETTINGS')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                activeAdminTab === 'SETTINGS'
                  ? theme === 'light'
                    ? 'bg-indigo-50 text-indigo-700 font-black border border-indigo-200 shadow-xs'
                    : 'bg-zinc-800 text-white font-black border border-zinc-700 shadow-xs'
                  : theme === 'light'
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-bold'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 font-bold'
              }`}
            >
              <Settings className={`w-4 h-4 ${theme === 'light' ? 'text-indigo-600' : 'text-indigo-400'}`} />
              <span>Tarif, Profil & Keamanan</span>
            </button>
          </nav>
        )}
      </div>

      {/* Password Change Quick Modal */}
      <AdminPasswordChangeModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />
    </header>
  );
};
