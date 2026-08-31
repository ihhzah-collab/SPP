import React, { useState } from 'react';
import { useSchool } from '../context/SchoolContext';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { formatTanggalIndo, formatWaktuIndo } from '../utils/formatters';

interface AdminPasswordChangeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminPasswordChangeModal: React.FC<AdminPasswordChangeModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { adminAccount, changeAdminPassword } = useSchool();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  // Password strength calculation
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { level: 0, text: 'Kosong', color: 'bg-zinc-700' };
    if (pass.length < 6) return { level: 1, text: 'Terlalu Pendek (Min 6 Karakter)', color: 'bg-rose-500' };
    
    let score = 1;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score <= 2) return { level: 2, text: 'Cukup', color: 'bg-amber-500' };
    if (score <= 4) return { level: 3, text: 'Kuat', color: 'bg-indigo-500' };
    return { level: 4, text: 'Sangat Kuat & Aman', color: 'bg-emerald-500' };
  };

  const strength = getPasswordStrength(newPassword);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!currentPassword) {
      setErrorMessage('Silakan masukkan password admin saat ini.');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMessage('Password baru minimal harus terdiri dari 6 karakter.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('Konfirmasi password baru tidak cocok. Periksa kembali.');
      return;
    }

    if (newPassword === currentPassword) {
      setErrorMessage('Password baru tidak boleh sama persis dengan password lama.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const res = changeAdminPassword(currentPassword, newPassword);
      setIsLoading(false);

      if (res.success) {
        setSuccessMessage(res.message);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        setErrorMessage(res.message);
      }
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-[#141414] border border-zinc-800 rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-5 text-xs animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-white">
                Ubah Password Admin
              </h3>
              <p className="text-[11px] text-zinc-400">
                Akun: <strong className="text-zinc-200">{adminAccount.fullName}</strong> ({adminAccount.username})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Success Alert */}
        {successMessage && (
          <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 p-3.5 rounded-2xl flex items-center gap-2.5 shadow-lg">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="font-bold">{successMessage}</span>
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div className="bg-rose-500/15 border border-rose-500/30 text-rose-200 p-3.5 rounded-2xl flex items-start gap-2.5 shadow-lg">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span className="font-medium">{errorMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Current Password */}
          <div className="space-y-1.5">
            <label className="text-zinc-300 uppercase tracking-wider text-[10px] font-black flex items-center gap-1.5">
              <Lock className="w-3 h-3 text-indigo-400" />
              <span>Password Lama Saat Ini</span>
            </label>
            <div className="relative">
              <input
                type={showCurrent ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                placeholder="Masukkan password saat ini..."
                className="w-full px-3.5 py-2.5 pr-10 bg-zinc-900 border border-zinc-700 rounded-xl text-white text-xs font-mono placeholder:text-zinc-600 focus:outline-hidden focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div className="space-y-1.5">
            <label className="text-zinc-300 uppercase tracking-wider text-[10px] font-black flex items-center gap-1.5">
              <KeyRound className="w-3 h-3 text-emerald-400" />
              <span>Password Baru</span>
            </label>
            <div className="relative">
              <input
                type={showNew ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter..."
                className="w-full px-3.5 py-2.5 pr-10 bg-zinc-900 border border-zinc-700 rounded-xl text-white text-xs font-mono placeholder:text-zinc-600 focus:outline-hidden focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Strength Meter Bar */}
            {newPassword && (
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-[10px] text-zinc-400 font-medium">
                  <span>Kekuatan Password:</span>
                  <span className="font-bold text-white">{strength.text}</span>
                </div>
                <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden flex gap-1">
                  <div className={`h-full flex-1 transition-all ${strength.level >= 1 ? strength.color : 'bg-zinc-800'}`} />
                  <div className={`h-full flex-1 transition-all ${strength.level >= 2 ? strength.color : 'bg-zinc-800'}`} />
                  <div className={`h-full flex-1 transition-all ${strength.level >= 3 ? strength.color : 'bg-zinc-800'}`} />
                  <div className={`h-full flex-1 transition-all ${strength.level >= 4 ? strength.color : 'bg-zinc-800'}`} />
                </div>
              </div>
            )}
          </div>

          {/* Confirm New Password */}
          <div className="space-y-1.5">
            <label className="text-zinc-300 uppercase tracking-wider text-[10px] font-black flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              <span>Konfirmasi Password Baru</span>
            </label>
            <div className="relative">
              <input
                type={showConfirm ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password baru..."
                className="w-full px-3.5 py-2.5 pr-10 bg-zinc-900 border border-zinc-700 rounded-xl text-white text-xs font-mono placeholder:text-zinc-600 focus:outline-hidden focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {confirmPassword && newPassword !== confirmPassword && (
              <p className="text-[10px] text-rose-400 font-semibold">
                ⚠️ Password konfirmasi belum sama dengan password baru.
              </p>
            )}
          </div>

          {/* Audit Timestamp */}
          {adminAccount.lastPasswordChangedAt && (
            <div className="bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-800 text-[10px] text-zinc-500 flex items-center justify-between font-mono">
              <span>Terakhir diganti:</span>
              <span className="text-zinc-400 font-bold">
                {formatTanggalIndo(adminAccount.lastPasswordChangedAt.split('T')[0])} ({formatWaktuIndo(adminAccount.lastPasswordChangedAt)})
              </span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 bg-zinc-850 hover:bg-zinc-800 text-zinc-400 hover:text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isLoading || (newPassword.length > 0 && confirmPassword.length > 0 && newPassword !== confirmPassword)}
              className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-1.5"
            >
              {isLoading ? (
                <span>Menyimpan...</span>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Simpan Password</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
