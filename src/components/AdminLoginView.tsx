import React, { useState } from 'react';
import { useSchool } from '../context/SchoolContext';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  HelpCircle,
  KeyRound,
  Lock,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserCheck,
} from 'lucide-react';

export const AdminLoginView: React.FC = () => {
  const {
    adminLogin,
    schoolProfile,
    adminAccount,
    setCurrentRole,
  } = useSchool();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showHintModal, setShowHintModal] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!username.trim()) {
      setErrorMessage('Silakan masukkan username, email, atau NIP admin.');
      return;
    }

    if (!password) {
      setErrorMessage('Silakan masukkan kata sandi / password admin.');
      return;
    }

    setIsLoading(true);

    // Simulate snappy secure verification
    setTimeout(() => {
      const res = adminLogin(username.trim(), password);
      setIsLoading(false);
      if (!res.success) {
        setErrorMessage(res.message);
      }
    }, 350);
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md space-y-6">
        {/* Main Login Card */}
        <div className="bg-[#141414] rounded-3xl border border-zinc-800 shadow-2xl p-6 sm:p-9 space-y-7 animate-in fade-in zoom-in-95 duration-200">
          {/* Header Brand */}
          <div className="text-center space-y-3.5">
            {schoolProfile.logoUrl ? (
              <div className="w-18 h-18 rounded-3xl bg-zinc-900 border border-zinc-700/80 mx-auto p-2 flex items-center justify-center shadow-xl shadow-black/60">
                <img
                  src={schoolProfile.logoUrl}
                  alt={schoolProfile.name}
                  className="w-full h-full object-contain"
                />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-3xl bg-white text-black mx-auto flex items-center justify-center font-black shadow-xl shadow-white/10">
                <GraduationCap className="w-9 h-9 text-black stroke-[2.5]" />
              </div>
            )}

            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-black uppercase tracking-wider border border-indigo-500/30 mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Panel Tata Usaha & Keuangan</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white">
                Masuk Akun Admin
              </h2>
              <p className="text-xs text-zinc-400 mt-1 font-medium leading-relaxed">
                {schoolProfile.name}
              </p>
            </div>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="bg-rose-500/15 border border-rose-500/30 text-rose-200 px-4 py-3 rounded-2xl text-xs flex items-start gap-2.5 shadow-lg">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="font-medium leading-relaxed">
                {errorMessage}
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-zinc-300 uppercase tracking-wider text-[10px] font-black flex items-center gap-1.5">
                <UserCheck className="w-3 h-3 text-indigo-400" />
                <span>Username / NIP / Email Admin</span>
              </label>
              <input
                type="text"
                required
                id="admin-login-username"
                value={username}
                onChange={e => {
                  setUsername(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Contoh: admin atau tatausaha@sekolah.sch.id"
                autoComplete="username"
                className="w-full px-4 py-3 bg-zinc-900 border border-zinc-750 rounded-2xl text-white text-xs font-semibold placeholder:text-zinc-600 focus:outline-hidden focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-zinc-300 uppercase tracking-wider text-[10px] font-black flex items-center gap-1.5">
                  <KeyRound className="w-3 h-3 text-indigo-400" />
                  <span>Kata Sandi (Password)</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowHintModal(true)}
                  className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold transition-colors cursor-pointer flex items-center gap-1"
                >
                  <HelpCircle className="w-3 h-3" />
                  <span>Bantuan Akun</span>
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  id="admin-login-password"
                  value={password}
                  onChange={e => {
                    setPassword(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Masukkan kata sandi admin..."
                  autoComplete="current-password"
                  className="w-full px-4 py-3 pr-11 bg-zinc-900 border border-zinc-750 rounded-2xl text-white text-xs font-mono placeholder:text-zinc-600 focus:outline-hidden focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors cursor-pointer p-1"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              id="admin-login-btn-submit"
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-xl shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {isLoading ? (
                <span>Memverifikasi Otoritas...</span>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Masuk ke Panel Admin</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Switch to Parent Portal Option */}
          <div className="pt-2 border-t border-zinc-800/80 text-center">
            <p className="text-xs text-zinc-500">
              Bukan pengelola tata usaha?{' '}
              <button
                type="button"
                onClick={() => setCurrentRole('PARENT')}
                className="text-emerald-400 hover:text-emerald-300 font-bold underline transition-colors cursor-pointer inline-flex items-center gap-1"
              >
                <Smartphone className="w-3 h-3" />
                <span>Buka Portal Wali Murid</span>
              </button>
            </p>
          </div>
        </div>

        {/* Security Note Footer */}
        <div className="bg-zinc-900/60 p-4 rounded-2xl border border-zinc-800/80 text-[11px] text-zinc-400 flex items-center justify-between font-medium">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Sistem Finansial Terenkripsi & Terotorisasi</span>
          </div>
          <span className="font-mono text-[10px] text-zinc-500">v2.4 SECURE</span>
        </div>
      </div>

      {/* Help / Hint Modal */}
      {showHintModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-[#181818] border border-zinc-700 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center justify-center">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-black uppercase text-white">Informasi Kredensial</h4>
                <p className="text-[11px] text-zinc-400">Akses Pengelola Sekolah</p>
              </div>
            </div>

            <div className="bg-zinc-900 p-3.5 rounded-2xl border border-zinc-800 text-xs space-y-2 font-mono">
              <div className="flex justify-between text-zinc-400">
                <span>Username Bawaan:</span>
                <span className="font-bold text-white">admin</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Password Bawaan:</span>
                <span className="font-bold text-indigo-300">admin123</span>
              </div>
              <div className="flex justify-between text-zinc-400 border-t border-zinc-800 pt-2 text-[11px]">
                <span>Petugas:</span>
                <span className="text-zinc-300">{adminAccount.fullName}</span>
              </div>
            </div>

            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Anda dapat mengubah password ini kapan saja melalui menu <strong>Pengaturan Sekolah → Keamanan Akun & Password</strong> setelah berhasil login.
            </p>

            <button
              type="button"
              onClick={() => {
                setUsername('admin');
                setPassword('admin123');
                setShowHintModal(false);
              }}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Isi Otomatis Kredensial Bawaan</span>
            </button>

            <button
              type="button"
              onClick={() => setShowHintModal(false)}
              className="w-full py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
