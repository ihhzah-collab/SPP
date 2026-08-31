import React, { useState, useEffect } from 'react';
import { useSchool } from '../context/SchoolContext';
import {
  Bell,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  PieChart,
  School,
  Settings,
  ShieldCheck,
  Smartphone,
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
  } = useSchool();

  const [currentTime, setCurrentTime] = useState<string>('');
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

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
    <header id="main-header" className="sticky top-0 z-40 bg-[#121212]/95 border-b border-zinc-800 shadow-2xl backdrop-blur-md">
      {/* Top Banner Bar */}
      <div className="bg-[#0A0A0A] text-zinc-300 text-xs px-4 sm:px-6 py-2 flex flex-wrap justify-between items-center gap-2 border-b border-zinc-850">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-bold tracking-tight text-zinc-200">
            <School className="w-3.5 h-3.5 text-indigo-400" />
            <span className="font-extrabold uppercase tracking-wide text-white">{schoolProfile.name}</span>
            <span className="text-zinc-400 font-mono hidden sm:inline">• NPSN: {schoolProfile.npsn}</span>
          </div>
          <span className="hidden md:inline-block px-2.5 py-0.5 rounded-md bg-zinc-900 text-indigo-400 text-[10px] font-black tracking-wider border border-zinc-750 uppercase">
            T.A. {schoolProfile.academicYearActive}
          </span>
        </div>

        <div className="flex items-center gap-3 text-zinc-300">
          {currentRole === 'ADMIN' && isAdminAuthenticated && (
            <div className="hidden sm:flex items-center gap-2 bg-indigo-950/40 border border-indigo-800/60 px-2.5 py-0.5 rounded-full text-[11px] text-indigo-300 font-bold">
              <UserCheck className="w-3 h-3 text-indigo-400" />
              <span>Petugas: {adminAccount.fullName}</span>
            </div>
          )}

          <div className="flex items-center gap-2 bg-emerald-950/40 border border-emerald-800/60 px-2.5 py-0.5 rounded-full">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-[11px] text-emerald-300 font-bold uppercase tracking-wider">WA Engine: Aktif</span>
          </div>
          <div className="hidden lg:flex items-center gap-1.5 text-zinc-400 text-[11px] font-mono">
            <Clock className="w-3 h-3 text-zinc-400" />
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
              <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-700/80 p-1 flex items-center justify-center shadow-lg shadow-black/40 shrink-0">
                <img
                  src={schoolProfile.logoUrl}
                  alt={schoolProfile.name}
                  className="w-full h-full object-contain"
                />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-xl bg-white text-black flex items-center justify-center font-black shadow-lg shadow-white/10 shrink-0">
                <GraduationCap className="w-6 h-6 text-black stroke-[2.5]" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black text-white tracking-tighter uppercase italic">
                  Edu<span className="text-indigo-400 not-italic">Pay</span>
                </span>
                <span className="px-1.5 py-0.5 text-[9px] font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 rounded-sm tracking-wider uppercase">
                  Sekolah
                </span>
              </div>
              <p className="text-[10px] text-zinc-400 font-semibold tracking-wide uppercase hidden sm:block truncate max-w-[200px]">
                {schoolProfile.name}
              </p>
            </div>
          </div>

          {/* Role Switcher Pill */}
          <div className="flex items-center bg-zinc-900 p-1 rounded-xl border border-zinc-800">
            <button
              id="role-btn-admin"
              onClick={() => setCurrentRole('ADMIN')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs transition-all ${
                currentRole === 'ADMIN'
                  ? 'bg-white text-black font-black shadow-md'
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
                  ? 'bg-emerald-500 text-black font-black shadow-md'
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
                <span className="text-xs text-zinc-400 font-bold uppercase tracking-wider hidden md:inline">Siswa:</span>
                <select
                  id="parent-student-select"
                  value={selectedParentStudentId}
                  onChange={e => setSelectedParentStudentId(e.target.value)}
                  aria-label="Pilih Siswa / Wali Murid"
                  className="text-xs font-bold bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-1.5 text-zinc-100 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id} className="bg-zinc-900 text-white">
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
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 rounded-xl text-xs font-black tracking-tight border border-emerald-500/40 transition-all cursor-pointer shadow-xs"
                  >
                    <MessageSquareText className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="hidden md:inline uppercase text-[10px]">Preview WA</span>
                  </button>
                )}

                {overdueCount > 0 && (
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-rose-500/20 text-rose-300 rounded-xl text-xs font-black border border-rose-500/40 uppercase tracking-tight">
                    <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping"></span>
                    <span>{overdueCount} Menunggak</span>
                  </div>
                )}

                {/* Authenticated Admin Account Menu & Actions */}
                {isAdminAuthenticated && (
                  <div className="flex items-center gap-1.5 pl-1 border-l border-zinc-800">
                    <button
                      type="button"
                      onClick={() => setIsPasswordModalOpen(true)}
                      title="Ubah Password Admin"
                      className="p-2 text-zinc-400 hover:text-indigo-300 hover:bg-indigo-500/15 rounded-xl border border-transparent hover:border-indigo-500/30 transition-all cursor-pointer"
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
                      className="flex items-center gap-1 px-2.5 py-1.5 bg-zinc-900 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-300 border border-zinc-800 hover:border-rose-500/30 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5 text-rose-400" />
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
          <nav className="flex items-center gap-1.5 overflow-x-auto py-2.5 border-t border-zinc-800/80 no-scrollbar">
            <button
              id="nav-tab-dashboard"
              onClick={() => setActiveAdminTab('DASHBOARD')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                activeAdminTab === 'DASHBOARD'
                  ? 'bg-zinc-800 text-white font-black border border-zinc-700 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 font-bold'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 text-indigo-400" />
              <span>Dashboard Keuangan</span>
            </button>

            <button
              id="nav-tab-invoices"
              onClick={() => setActiveAdminTab('INVOICES')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                activeAdminTab === 'INVOICES'
                  ? 'bg-zinc-800 text-white font-black border border-zinc-700 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 font-bold'
              }`}
            >
              <FileText className="w-4 h-4 text-indigo-400" />
              <span>Tagihan & Invoice</span>
            </button>

            <button
              id="nav-tab-pos"
              onClick={() => setActiveAdminTab('POS')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                activeAdminTab === 'POS'
                  ? 'bg-zinc-800 text-white font-black border border-zinc-700 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 font-bold'
              }`}
            >
              <CreditCard className="w-4 h-4 text-indigo-400" />
              <span>Kasir & Pembayaran</span>
            </button>

            <button
              id="nav-tab-notifications"
              onClick={() => setActiveAdminTab('NOTIFICATIONS')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all relative ${
                activeAdminTab === 'NOTIFICATIONS'
                  ? 'bg-zinc-800 text-white font-black border border-zinc-700 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 font-bold'
              }`}
            >
              <MessageSquareText className="w-4 h-4 text-emerald-400" />
              <span>Notifikasi Otomatis WA</span>
              <span className="px-1.5 py-0.2 text-[9px] bg-emerald-500 text-black font-black rounded-sm uppercase tracking-wider">
                Auto
              </span>
            </button>

            <button
              id="nav-tab-students"
              onClick={() => setActiveAdminTab('STUDENTS')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                activeAdminTab === 'STUDENTS'
                  ? 'bg-zinc-800 text-white font-black border border-zinc-700 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 font-bold'
              }`}
            >
              <Users className="w-4 h-4 text-indigo-400" />
              <span>Siswa & Orang Tua</span>
            </button>

            <button
              id="nav-tab-reports"
              onClick={() => setActiveAdminTab('REPORTS')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                activeAdminTab === 'REPORTS'
                  ? 'bg-zinc-800 text-white font-black border border-zinc-700 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 font-bold'
              }`}
            >
              <PieChart className="w-4 h-4 text-indigo-400" />
              <span>Laporan & Rekap Kas</span>
            </button>

            <button
              id="nav-tab-settings"
              onClick={() => setActiveAdminTab('SETTINGS')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                activeAdminTab === 'SETTINGS'
                  ? 'bg-zinc-800 text-white font-black border border-zinc-700 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 font-bold'
              }`}
            >
              <Settings className="w-4 h-4 text-indigo-400" />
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
