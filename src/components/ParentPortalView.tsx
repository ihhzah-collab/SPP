import React, { useState, useMemo } from 'react';
import { useSchool } from '../context/SchoolContext';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Building,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  FileCheck2,
  GraduationCap,
  HelpCircle,
  Info,
  KeyRound,
  Lock,
  LogOut,
  MessageSquareText,
  Phone,
  QrCode,
  Receipt,
  ShieldCheck,
  Smartphone,
  Upload,
  User,
  Wallet,
  X,
} from 'lucide-react';
import {
  formatRupiah,
  formatTanggalIndo,
  formatWaktuIndo,
  generateRandomVA,
} from '../utils/formatters';
import { Invoice, PaymentMethod, Student } from '../types';

export const ParentPortalView: React.FC = () => {
  const {
    students,
    selectedParentStudentId,
    setSelectedParentStudentId,
    invoices,
    schoolProfile,
    paymentRecords,
    feeCategories,
    processPayment,
    openReceiptModal,
    notificationLogs,
    openPhoneSimulator,
  } = useSchool();

  // Helper to identify non-routine invoices (e.g., Uang Gedung, Seragam, Uang Pangkal)
  const isNonRoutineInvoice = (inv: Invoice) => {
    const cat = feeCategories.find(c => c.id === inv.feeCategoryId || c.code === inv.feeCategoryId);
    return cat ? !cat.isRecurring : !inv.title.toLowerCase().includes('spp');
  };

  // Authentication State for Parent Portal
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return sessionStorage.getItem('edupay_parent_auth') === 'true';
  });
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Current active student
  const currentStudent = useMemo(() => {
    return students.find(s => s.id === selectedParentStudentId) || students[0];
  }, [students, selectedParentStudentId]);

  // Student's Invoices
  const studentInvoices = useMemo(() => {
    if (!currentStudent) return [];
    return invoices.filter(i => i.studentId === currentStudent.id);
  }, [invoices, currentStudent]);

  const unpaidInvoices = studentInvoices.filter(
    i => i.status === 'UNPAID' || i.status === 'OVERDUE' || i.status === 'PARTIAL'
  );
  const paidInvoices = studentInvoices.filter(i => i.status === 'PAID');

  // Total Outstanding (accounting for already paid installments)
  const totalUnpaidAmount = unpaidInvoices.reduce((s, i) => {
    const paid = i.paidAmount || 0;
    return s + Math.max(0, i.finalAmount - paid);
  }, 0);

  // Online Checkout Modal State
  const [selectedInvoiceToPay, setSelectedInvoiceToPay] = useState<Invoice | null>(null);
  const [isInstallmentMode, setIsInstallmentMode] = useState(false);
  const [installmentPlanChoice, setInstallmentPlanChoice] = useState<1 | 2 | 3 | 'custom'>(3);
  const [customInstallmentAmount, setCustomInstallmentAmount] = useState<number>(0);
  const [checkoutMethod, setCheckoutMethod] = useState<PaymentMethod>('QRIS');
  const [copiedVA, setCopiedVA] = useState(false);
  const [isProcessingPay, setIsProcessingPay] = useState(false);

  // Notifications received by this parent
  const parentLogs = useMemo(() => {
    if (!currentStudent) return [];
    return notificationLogs.filter(log => log.studentId === currentStudent.id);
  }, [notificationLogs, currentStudent]);

  // Open Checkout Modal
  const handleOpenPayModal = (inv: Invoice) => {
    setSelectedInvoiceToPay(inv);
    const paid = inv.paidAmount || 0;
    const remaining = Math.max(0, inv.finalAmount - paid);
    const nonRoutine = isNonRoutineInvoice(inv);
    const hasPriorHistory = (inv.installmentHistory?.length || 0) > 0 || inv.status === 'PARTIAL';
    
    setIsInstallmentMode(nonRoutine || hasPriorHistory);

    if (nonRoutine && !hasPriorHistory) {
      // Default to 3x installment for non-routine
      setInstallmentPlanChoice(3);
      const perTerm = Math.round((inv.finalAmount / 3) / 10000) * 10000;
      setCustomInstallmentAmount(Math.min(remaining, Math.max(50000, perTerm)));
    } else if (hasPriorHistory) {
      const priorCount = inv.installmentHistory?.length || 1;
      const plannedTotal = inv.installmentPlan || 3;
      if (priorCount >= 2 || plannedTotal === 2) {
        // Next is final term
        setInstallmentPlanChoice(1);
        setCustomInstallmentAmount(remaining);
      } else {
        setInstallmentPlanChoice(3);
        const perTerm = Math.round((inv.finalAmount / 3) / 10000) * 10000;
        setCustomInstallmentAmount(Math.min(remaining, perTerm));
      }
    } else {
      setInstallmentPlanChoice(1);
      setCustomInstallmentAmount(remaining);
    }
  };

  // Handle Login Authentication
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const term = loginUsername.trim().toLowerCase();
    const pwd = loginPassword.trim();

    if (!term || !pwd) {
      setLoginError('Silakan masukkan Username / NISN dan Password.');
      return;
    }

    // Match student by Username, NISN, NIS, Parent Phone, or Student Name
    const matchedStudent = students.find(s => {
      const u = (s.username || s.nisn).toLowerCase();
      return (
        u === term ||
        s.nisn.toLowerCase() === term ||
        s.nis.toLowerCase() === term ||
        s.parentWhatsapp.replace(/\D/g, '') === term.replace(/\D/g, '') ||
        s.name.toLowerCase() === term ||
        s.parentName.toLowerCase() === term
      );
    });

    // Valid if password matches custom student password, NISN, NIS, last 6 digits of phone, or admin fallback
    if (matchedStudent) {
      const studentPwd = matchedStudent.password || matchedStudent.nisn;
      const isValidPassword =
        pwd === studentPwd ||
        pwd === matchedStudent.nisn ||
        pwd === matchedStudent.nis ||
        pwd === '123456' ||
        pwd === 'admin' ||
        pwd === matchedStudent.parentWhatsapp.slice(-6);

      if (isValidPassword) {
        setSelectedParentStudentId(matchedStudent.id);
        setIsLoggedIn(true);
        sessionStorage.setItem('edupay_parent_auth', 'true');
        return;
      }
    }

    // Fallback demo matching
    if ((term === 'admin' || term === 'demo' || term === 'wali') && (pwd === '123456' || pwd === 'admin')) {
      if (students.length > 0) {
        setSelectedParentStudentId(students[0].id);
      }
      setIsLoggedIn(true);
      sessionStorage.setItem('edupay_parent_auth', 'true');
      return;
    }

    setLoginError('Kombinasi Username / NISN dan Password tidak sesuai. Silakan periksa kembali (default Password adalah NISN).');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    sessionStorage.removeItem('edupay_parent_auth');
    setLoginUsername('');
    setLoginPassword('');
    setLoginError(null);
  };

  // --- RENDER LOGIN SCREEN IF NOT AUTHENTICATED ---
  if (!isLoggedIn) {
    return (
      <div className="max-w-xl mx-auto py-6 sm:py-12 px-4 space-y-6">
        {/* Login Box */}
        <div className="bg-[#141414] rounded-3xl border border-zinc-800 shadow-2xl p-6 sm:p-10 space-y-8 animate-in fade-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="text-center space-y-3">
            {schoolProfile.logoUrl ? (
              <div className="w-16 h-16 rounded-3xl bg-zinc-900 border border-zinc-700 mx-auto p-1.5 flex items-center justify-center shadow-xl shadow-black/50">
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
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase tracking-wider border border-emerald-500/30">
                Portal Resmi Wali Murid
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight mt-2">
                Masuk ke EduPay
              </h2>
              <p className="text-xs text-zinc-400 font-medium max-w-sm mx-auto mt-1">
                {schoolProfile.name} • Cek tagihan SPP, riwayat bayar, & kuitansi resmi
              </p>
            </div>
          </div>

          {/* Error Alert */}
          {loginError && (
            <div className="bg-rose-500/15 border border-rose-500/30 text-rose-200 px-4 py-3 rounded-2xl text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-indigo-400" />
                <span>NISN / NIS / No. WhatsApp Wali</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="Contoh: 0089234101 atau 081288991234"
                  value={loginUsername}
                  onChange={e => setLoginUsername(e.target.value)}
                  className="w-full px-4 py-3 text-xs sm:text-sm bg-zinc-900 border border-zinc-700 rounded-xl text-white placeholder:text-zinc-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Kata Sandi (Password)</span>
                </label>
                <span className="text-[10px] text-zinc-500 font-medium">Default: NISN / 123456</span>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Masukkan kata sandi..."
                  value={loginPassword}
                  onChange={e => setLoginPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-11 text-xs sm:text-sm bg-zinc-900 border border-zinc-700 rounded-xl text-white placeholder:text-zinc-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden font-medium font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-wider text-xs rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <span>Masuk ke Portal Wali Murid</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Help Note */}
          <div className="bg-zinc-900/60 p-4 rounded-2xl border border-zinc-800 text-[11px] text-zinc-400 space-y-1.5 font-medium">
            <div className="flex items-center gap-1.5 text-zinc-300 font-bold uppercase text-[10px] tracking-wider">
              <Info className="w-3.5 h-3.5 text-indigo-400" />
              <span>Petunjuk Akses Wali Murid</span>
            </div>
            <p>
              Gunakan <strong>NISN</strong> ananda tercinta sebagai username dan password standar. Jika mengalami kendala login, silakan hubungi Tata Usaha Sekolah di <strong>{schoolProfile.phone}</strong>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!currentStudent) return null;

  const virtualAccountNo = selectedInvoiceToPay?.virtualAccount || generateRandomVA('BCA', currentStudent.nis);

  const handleCopyVA = () => {
    navigator.clipboard.writeText(virtualAccountNo);
    setCopiedVA(true);
    setTimeout(() => setCopiedVA(false), 2500);
  };

  const handleExecutePayment = () => {
    if (!selectedInvoiceToPay) return;
    setIsProcessingPay(true);

    const paid = selectedInvoiceToPay.paidAmount || 0;
    const remaining = Math.max(0, selectedInvoiceToPay.finalAmount - paid);
    const payAmount = isInstallmentMode
      ? Math.min(remaining, Math.max(10000, customInstallmentAmount))
      : remaining;

    const nonRoutine = isNonRoutineInvoice(selectedInvoiceToPay);
    const priorHistoryCount = selectedInvoiceToPay.installmentHistory?.length || (selectedInvoiceToPay.status === 'PARTIAL' ? 1 : 0);
    const instNumber = priorHistoryCount + 1;
    let totalPlan = 1;
    if (installmentPlanChoice === 2) totalPlan = 2;
    else if (installmentPlanChoice === 3) totalPlan = 3;
    else if (selectedInvoiceToPay.installmentPlan) totalPlan = selectedInvoiceToPay.installmentPlan;
    else if (nonRoutine) totalPlan = 3;

    setTimeout(() => {
      const record = processPayment({
        invoiceId: selectedInvoiceToPay.id,
        amount: payAmount,
        paymentMethod: checkoutMethod,
        cashierName: 'Portal Mandiri Wali Murid',
        notes:
          isInstallmentMode && payAmount < remaining
            ? `Angsuran Ke-${instNumber} dari ${totalPlan} online via ${checkoutMethod} (${formatRupiah(payAmount)})`
            : `Pembayaran online via ${checkoutMethod}`,
        sendAutoReceiptNotification: true,
        installmentNo: instNumber,
        totalInstallments: totalPlan,
        isNonRoutine: nonRoutine,
      });

      setIsProcessingPay(false);
      const invId = selectedInvoiceToPay.id;
      setSelectedInvoiceToPay(null);
      openReceiptModal(invId, record.id);
    }, 800);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Student Switcher & User Top Bar */}
      <div className="bg-[#141414] p-4 rounded-3xl border border-zinc-800 shadow-xl flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs">
          <span className="text-zinc-400 font-bold uppercase tracking-wider text-[10px]">Tampilan Siswa:</span>
          <select
            value={selectedParentStudentId}
            onChange={e => setSelectedParentStudentId(e.target.value)}
            className="font-bold text-white bg-zinc-900 border border-zinc-700 rounded-xl px-3.5 py-2 focus:outline-hidden text-xs"
          >
            {students.map(s => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.className}) - Ortu: {s.parentName}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-[11px] text-zinc-400 font-medium flex items-center gap-2 hidden sm:flex">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>WA Gateway: Terhubung ({currentStudent.parentWhatsapp})</span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-zinc-900 hover:bg-rose-950/30 text-zinc-300 hover:text-rose-400 font-bold text-xs uppercase tracking-wider rounded-xl border border-zinc-800 hover:border-rose-800/50 transition-all cursor-pointer"
            title="Keluar dari sesi wali murid"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* Parent Welcome Hero Banner */}
      <div className="bg-gradient-to-r from-zinc-900 via-[#18181b] to-zinc-900 text-white rounded-3xl p-6 sm:p-8 border border-zinc-800 shadow-2xl relative overflow-hidden">
        {/* Background accent badge */}
        <div className="absolute -right-6 -bottom-6 w-56 h-56 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2.5">
            <div className="flex items-center gap-3">
              {schoolProfile.logoUrl && (
                <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-700/80 p-1 flex items-center justify-center shrink-0 shadow-md">
                  <img
                    src={schoolProfile.logoUrl}
                    alt={schoolProfile.name}
                    className="w-full h-full object-contain"
                  />
                </div>
              )}
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 text-[10px] font-black uppercase tracking-wider border border-indigo-500/30">
                    Portal Resmi Wali Murid
                  </span>
                </div>
                <span className="text-xs text-zinc-400 font-bold block">{schoolProfile.name}</span>
              </div>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
              Halo, {currentStudent.parentName}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-lg leading-relaxed font-medium">
              Selamat datang di portal pembayaran dan informasi tagihan ananda{' '}
              <strong className="text-white font-bold">{currentStudent.name}</strong> ({currentStudent.className}).
            </p>
          </div>

          {/* Outstanding Bills Summary Pill */}
          <div className="bg-zinc-900/90 backdrop-blur-md p-6 rounded-3xl border border-zinc-700 text-right sm:text-right shrink-0 shadow-xl">
            <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400 block">Total Tagihan Belum Dibayar:</span>
            <div className="text-2xl sm:text-3xl font-black font-mono text-emerald-400 mt-1.5 tracking-tight">
              {formatRupiah(totalUnpaidAmount)}
            </div>
            <span className="text-[11px] text-zinc-400 mt-1 block font-medium">
              {unpaidInvoices.length} Tagihan Menunggu Pelunasan
            </span>
          </div>
        </div>
      </div>

      {/* 2-Columns: Left: Active Bills to Pay, Right: Student Card & WhatsApp Log (7 & 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Active Bills (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-[#141414] rounded-3xl border border-zinc-800 shadow-xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2.5">
                <CreditCard className="w-4 h-4 text-indigo-400" />
                <span>Tagihan Pendidikan yang Harus Dibayar</span>
              </h3>
              <span className="text-[10px] font-black uppercase tracking-wider text-indigo-300 bg-indigo-500/20 border border-indigo-500/30 px-2.5 py-1 rounded-lg">
                {unpaidInvoices.length} Tagihan
              </span>
            </div>

            {unpaidInvoices.length === 0 ? (
              <div className="p-8 text-center bg-emerald-500/10 rounded-2xl border border-emerald-500/20 text-emerald-200">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-2.5" />
                <h4 className="text-sm font-black uppercase tracking-wider">Alhamdulillah, Tidak Ada Tagihan Tertunggak!</h4>
                <p className="text-xs text-zinc-400 mt-1 font-medium">
                  Seluruh kewajiban pembayaran SPP dan biaya pendidikan ananda telah lunas.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {unpaidInvoices.map(inv => {
                  const isOverdue = inv.status === 'OVERDUE';
                  const isPartial = inv.status === 'PARTIAL';
                  const paidAmount = inv.paidAmount || 0;
                  const remainingAmount = Math.max(0, inv.finalAmount - paidAmount);

                  return (
                    <div
                      key={inv.id}
                      className={`p-4 rounded-2xl border transition-all ${
                        isOverdue
                          ? 'bg-rose-950/20 border-rose-800/60'
                          : isPartial
                          ? 'bg-indigo-950/20 border-indigo-500/40'
                          : 'bg-zinc-900/90 border-zinc-800'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">{inv.title}</span>
                            <span
                              className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                                isOverdue
                                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                                  : isPartial
                                  ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                                  : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                              }`}
                            >
                              {isOverdue
                                ? 'LEWAT JATUH TEMPO'
                                : isPartial
                                ? 'ANGSURAN BERJALAN'
                                : 'BELUM BAYAR'}
                            </span>
                            {isNonRoutineInvoice(inv) && (
                              <span className="text-[9px] font-bold text-zinc-400 bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">
                                Bisa Diangsur
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-zinc-400 font-medium">
                            Periode: {inv.period} • Batas Akhir: {formatTanggalIndo(inv.dueDate)}
                          </p>
                          <div className="flex items-baseline gap-2">
                            <div className="text-base font-black font-mono text-white">
                              {formatRupiah(remainingAmount)}
                            </div>
                            {isPartial && (
                              <span className="text-[11px] text-zinc-500 line-through font-mono">
                                {formatRupiah(inv.finalAmount)}
                              </span>
                            )}
                          </div>
                          {isPartial && (
                            <p className="text-[10px] text-indigo-400 font-medium">
                              Telah dibayar: {formatRupiah(paidAmount)} dari total {formatRupiah(inv.finalAmount)}
                            </p>
                          )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2 shrink-0">
                          {isPartial && (
                            <button
                              onClick={() => openReceiptModal(inv.id)}
                              className="px-3 py-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30 rounded-xl transition-colors uppercase tracking-wider text-[10px] flex items-center gap-1 cursor-pointer"
                              title="Lihat Kuitansi Angsuran Sebelumnya"
                            >
                              <Receipt className="w-3.5 h-3.5" />
                              <span>Kuitansi</span>
                            </button>
                          )}
                          <button
                            onClick={() => handleOpenPayModal(inv)}
                            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-wider text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Wallet className="w-4 h-4" />
                            <span>{isPartial ? 'Lanjutkan Angsuran' : 'Bayar Sekarang'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Paid Invoices & Receipts History */}
          <div className="bg-[#141414] rounded-3xl border border-zinc-800 shadow-xl p-6 space-y-5">
            <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2.5">
              <FileCheck2 className="w-4 h-4 text-emerald-400" />
              <span>Riwayat Pembayaran & Kuitansi Lunas</span>
            </h3>

            {paidInvoices.length === 0 ? (
              <p className="text-xs text-zinc-500 p-4 text-center font-medium">Belum ada riwayat pembayaran.</p>
            ) : (
              <div className="space-y-2.5">
                {paidInvoices.map(inv => {
                  const hasInstallments = isNonRoutineInvoice(inv) && (inv.installmentHistory?.length || 0) > 1;
                  return (
                    <div
                      key={inv.id}
                      className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-white">{inv.title}</span>
                          {hasInstallments && (
                            <span className="text-[10px] bg-indigo-500/20 text-indigo-300 font-bold px-2 py-0.5 rounded border border-indigo-500/30">
                              Lunas {inv.installmentHistory?.length}x Angsuran
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-zinc-400 mt-0.5">
                          {inv.period} • Lunas pada {formatTanggalIndo(inv.paidAt || inv.createdAt)}
                        </div>
                        <div className="font-mono font-black text-emerald-400 mt-1">
                          {formatRupiah(inv.finalAmount)}
                        </div>
                      </div>

                      <button
                        onClick={() => openReceiptModal(inv.id)}
                        className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30 rounded-xl transition-colors shrink-0 uppercase tracking-wider text-[10px] cursor-pointer"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>Kuitansi</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Student Card & Parent Notification History (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Student Profile Identity Card */}
          <div className="bg-[#141414] rounded-3xl border border-zinc-800 shadow-xl p-6 space-y-4 text-xs">
            <h3 className="font-black text-white text-xs uppercase tracking-wider">
              Data Siswa Terdaftar
            </h3>

            <div className="flex items-center gap-3.5 bg-zinc-900 p-4 rounded-2xl border border-zinc-800">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-lg shadow-md shrink-0">
                {currentStudent.name.charAt(0)}
              </div>
              <div>
                <h4 className="font-black text-white text-sm">{currentStudent.name}</h4>
                <p className="text-[11px] text-zinc-400 font-mono">NISN: {currentStudent.nisn} • NIS: {currentStudent.nis}</p>
                <p className="text-[11px] font-bold text-indigo-400">Kelas: {currentStudent.className}</p>
              </div>
            </div>

            <div className="space-y-2.5 text-zinc-300">
              <div className="flex justify-between border-b border-zinc-800 pb-2">
                <span className="text-zinc-500 font-bold uppercase tracking-wider text-[10px]">Tipe Beasiswa:</span>
                <span className="font-bold text-emerald-400">{currentStudent.scholarshipType}</span>
              </div>
              <div className="flex justify-between border-b border-zinc-800 pb-2">
                <span className="text-zinc-500 font-bold uppercase tracking-wider text-[10px]">Nomor WhatsApp:</span>
                <span className="font-mono font-bold text-white">{currentStudent.parentWhatsapp}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 font-bold uppercase tracking-wider text-[10px]">Tahun Ajaran:</span>
                <span className="font-medium text-zinc-300">{currentStudent.academicYear}</span>
              </div>
            </div>
          </div>

          {/* WhatsApp Notification Feed Received by Parent */}
          <div className="bg-[#141414] rounded-3xl border border-zinc-800 shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-2">
                <MessageSquareText className="w-4 h-4 text-emerald-400" />
                <span>Pesan Notifikasi WhatsApp</span>
              </h3>
            </div>

            {parentLogs.length === 0 ? (
              <p className="text-xs text-zinc-500 p-4 text-center font-medium">Belum ada pesan notifikasi.</p>
            ) : (
              <div className="space-y-2.5">
                {parentLogs.map(log => (
                  <div
                    key={log.id}
                    onClick={() => openPhoneSimulator(log)}
                    className="p-3.5 bg-zinc-900/90 hover:bg-zinc-800/80 rounded-2xl border border-zinc-800 cursor-pointer transition-colors space-y-2"
                  >
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-black text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-md border border-emerald-500/30 uppercase tracking-wider">
                        {log.triggerType.replace('AUTO_', 'Pengingat ').replace('_', ' ')}
                      </span>
                      <span className="text-zinc-500 font-mono">{formatWaktuIndo(log.sentAt)}</span>
                    </div>
                    <p className="text-[11px] text-zinc-300 line-clamp-2 italic font-sans leading-relaxed">
                      "{log.messageContent.replace(/[*_#]/g, '')}"
                    </p>
                    <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider text-right">
                      Lihat di Simulator HP →
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Online Checkout Payment Modal for Parents */}
      {selectedInvoiceToPay && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] rounded-3xl shadow-2xl border border-zinc-800 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="bg-zinc-900 text-white px-6 py-5 flex items-center justify-between border-b border-zinc-800">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider">Pembayaran Tagihan Online</h3>
                <p className="text-[11px] text-zinc-400 font-medium">{selectedInvoiceToPay.title}</p>
              </div>
              <button
                onClick={() => setSelectedInvoiceToPay(null)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 text-xs">
              {(() => {
                const paid = selectedInvoiceToPay.paidAmount || 0;
                const remaining = Math.max(0, selectedInvoiceToPay.finalAmount - paid);
                const currentPay = isInstallmentMode
                  ? Math.min(remaining, Math.max(10000, customInstallmentAmount))
                  : remaining;
                const afterBalance = Math.max(0, remaining - currentPay);

                return (
                  <>
                    {/* Amount Banner */}
                    <div className="bg-indigo-950/40 border border-indigo-500/30 p-5 rounded-2xl space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-zinc-400 uppercase tracking-wider text-[10px] font-bold block">
                            {isInstallmentMode ? 'Nominal Pembayaran Sekarang' : 'Total Tagihan Lunas'}
                          </span>
                          <span className="text-2xl font-black font-mono text-emerald-400">
                            {formatRupiah(currentPay)}
                          </span>
                        </div>
                        <span className="text-[11px] font-bold text-indigo-300 bg-indigo-500/20 px-3 py-1 rounded-lg border border-indigo-500/30">
                          {selectedInvoiceToPay.period}
                        </span>
                      </div>

                      {/* Bill Breakdown */}
                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-indigo-500/20 text-[11px]">
                        <div>
                          <span className="text-zinc-400 block text-[9px] uppercase font-bold">Total Biaya</span>
                          <span className="font-mono font-bold text-white">
                            {formatRupiah(selectedInvoiceToPay.finalAmount)}
                          </span>
                        </div>
                        <div>
                          <span className="text-zinc-400 block text-[9px] uppercase font-bold">Sudah Terbayar</span>
                          <span className="font-mono font-bold text-indigo-300">
                            {formatRupiah(paid)}
                          </span>
                        </div>
                        <div>
                          <span className="text-zinc-400 block text-[9px] uppercase font-bold">Sisa Tagihan</span>
                          <span className="font-mono font-bold text-amber-400">
                            {formatRupiah(remaining)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Pilihan Skema Pembayaran: 1x, 2x, 3x, atau Nominal Kustom */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400">
                          Pilihan Angsuran (1 s/d 3 Kali Bayar):
                        </label>
                        {isNonRoutineInvoice(selectedInvoiceToPay) && (
                          <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                            Non-Rutin: 1-3x Pembayaran
                          </span>
                        )}
                      </div>

                      {/* 4-Grid buttons for 1x, 2x, 3x, and Custom */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {/* 1x Bayar Lunas */}
                        <button
                          type="button"
                          onClick={() => {
                            setIsInstallmentMode(false);
                            setInstallmentPlanChoice(1);
                            setCustomInstallmentAmount(remaining);
                          }}
                          className={`p-2.5 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                            !isInstallmentMode || installmentPlanChoice === 1
                              ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 ring-1 ring-emerald-500/30'
                              : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                          }`}
                        >
                          <div className="text-xs font-black">1x Bayar</div>
                          <div className="text-[9px] text-zinc-400 mt-0.5">Lunas Sekaligus</div>
                          <div className="text-[10px] font-mono font-bold text-white mt-1">
                            {formatRupiah(remaining)}
                          </div>
                        </button>

                        {/* 2x Angsuran */}
                        <button
                          type="button"
                          onClick={() => {
                            setIsInstallmentMode(true);
                            setInstallmentPlanChoice(2);
                            const perTerm2 = Math.round((selectedInvoiceToPay.finalAmount / 2) / 10000) * 10000;
                            setCustomInstallmentAmount(Math.min(remaining, Math.max(10000, perTerm2)));
                          }}
                          className={`p-2.5 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                            isInstallmentMode && installmentPlanChoice === 2
                              ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300 ring-1 ring-indigo-500/30'
                              : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                          }`}
                        >
                          <div className="text-xs font-black">2x Angsuran</div>
                          <div className="text-[9px] text-zinc-400 mt-0.5">50% per termin</div>
                          <div className="text-[10px] font-mono font-bold text-white mt-1">
                            {formatRupiah(Math.min(remaining, Math.round((selectedInvoiceToPay.finalAmount / 2) / 10000) * 10000))}
                          </div>
                        </button>

                        {/* 3x Angsuran */}
                        <button
                          type="button"
                          onClick={() => {
                            setIsInstallmentMode(true);
                            setInstallmentPlanChoice(3);
                            const perTerm3 = Math.round((selectedInvoiceToPay.finalAmount / 3) / 10000) * 10000;
                            setCustomInstallmentAmount(Math.min(remaining, Math.max(10000, perTerm3)));
                          }}
                          className={`p-2.5 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                            isInstallmentMode && installmentPlanChoice === 3
                              ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300 ring-1 ring-indigo-500/30'
                              : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                          }`}
                        >
                          <div className="text-xs font-black">3x Angsuran</div>
                          <div className="text-[9px] text-zinc-400 mt-0.5">33.3% per termin</div>
                          <div className="text-[10px] font-mono font-bold text-white mt-1">
                            {formatRupiah(Math.min(remaining, Math.round((selectedInvoiceToPay.finalAmount / 3) / 10000) * 10000))}
                          </div>
                        </button>

                        {/* Nominal Kustom */}
                        <button
                          type="button"
                          onClick={() => {
                            setIsInstallmentMode(true);
                            setInstallmentPlanChoice('custom');
                          }}
                          className={`p-2.5 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                            isInstallmentMode && installmentPlanChoice === 'custom'
                              ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 ring-1 ring-amber-500/30'
                              : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                          }`}
                        >
                          <div className="text-xs font-black">Kustom</div>
                          <div className="text-[9px] text-zinc-400 mt-0.5">Bebas input</div>
                          <div className="text-[10px] font-mono font-bold text-amber-400 mt-1">
                            Sesuai dana
                          </div>
                        </button>
                      </div>

                      {/* Installment Plan Breakdown / Custom Input */}
                      {isInstallmentMode && installmentPlanChoice === 'custom' && (
                        <div className="bg-zinc-900/90 p-4 rounded-2xl border border-zinc-800 space-y-3 animate-in fade-in duration-150">
                          <div className="flex justify-between items-center mb-1">
                            <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400">
                              Masukkan Nominal Angsuran Mandiri:
                            </label>
                            <span className="text-[10px] text-zinc-400 font-mono">
                              Maks: {formatRupiah(remaining)}
                            </span>
                          </div>
                          <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-zinc-400">
                              Rp
                            </span>
                            <input
                              type="number"
                              min={10000}
                              max={remaining}
                              step={50000}
                              value={customInstallmentAmount || ''}
                              onChange={e => setCustomInstallmentAmount(Number(e.target.value))}
                              className="w-full pl-10 pr-4 py-2.5 bg-zinc-950 border border-zinc-700 rounded-xl text-white font-mono font-bold text-sm focus:border-indigo-500 focus:outline-hidden"
                            />
                          </div>

                          {/* Quick Presets */}
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              { label: '25%', val: Math.round((remaining * 0.25) / 10000) * 10000 },
                              { label: '50%', val: Math.round((remaining * 0.5) / 10000) * 10000 },
                              { label: 'Rp 250rb', val: 250000 },
                              { label: 'Rp 500rb', val: 500000 },
                              { label: 'Rp 1 Juta', val: 1000000 },
                              { label: 'Semua (Lunas)', val: remaining },
                            ]
                              .filter(preset => preset.val <= remaining && preset.val >= 10000)
                              .map((preset, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => setCustomInstallmentAmount(preset.val)}
                                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                                    customInstallmentAmount === preset.val
                                      ? 'bg-indigo-600 text-white border-indigo-500'
                                      : 'bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700'
                                  }`}
                                >
                                  {preset.label}
                                </button>
                              ))}
                          </div>
                        </div>
                      )}

                      {/* Informational schedule preview if 2x or 3x chosen */}
                      {isInstallmentMode && (installmentPlanChoice === 2 || installmentPlanChoice === 3) && (
                        <div className="bg-zinc-900/90 p-3.5 rounded-2xl border border-zinc-800 space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-bold text-zinc-300">
                            <span>Jadwal Termin Angsuran ({installmentPlanChoice} Kali):</span>
                            <span className="text-[10px] text-indigo-400 font-mono">
                              Total: {formatRupiah(selectedInvoiceToPay.finalAmount)}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10px]">
                            {Array.from({ length: installmentPlanChoice as number }).map((_, idx) => {
                              const stepNo = idx + 1;
                              const isCurrent = stepNo === (selectedInvoiceToPay.installmentHistory?.length || 0) + 1;
                              const isDone = stepNo <= (selectedInvoiceToPay.installmentHistory?.length || 0);
                              const targetVal =
                                stepNo === (installmentPlanChoice as number)
                                  ? remaining - (currentPay * ((installmentPlanChoice as number) - 1)) > 0
                                    ? remaining
                                    : Math.round((selectedInvoiceToPay.finalAmount / (installmentPlanChoice as number)) / 10000) * 10000
                                  : Math.round((selectedInvoiceToPay.finalAmount / (installmentPlanChoice as number)) / 10000) * 10000;

                              return (
                                <div
                                  key={idx}
                                  className={`p-2.5 rounded-xl border ${
                                    isDone
                                      ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                                      : isCurrent
                                      ? 'bg-indigo-950/40 border-indigo-500/50 text-indigo-200 ring-1 ring-indigo-500/30'
                                      : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                                  }`}
                                >
                                  <div className="flex items-center justify-between font-bold">
                                    <span>Termin {stepNo}</span>
                                    <span>{isDone ? '✓ Lunas' : isCurrent ? '👉 Sekarang' : 'Mendatang'}</span>
                                  </div>
                                  <div className="font-mono font-bold mt-1 text-white text-xs">
                                    {formatRupiah(isCurrent ? currentPay : targetVal)}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {afterBalance > 0 && (
                        <div className="text-[11px] text-amber-400/90 font-medium bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20">
                          ℹ️ Sisa tagihan setelah pembayaran ini: <strong>{formatRupiah(afterBalance)}</strong> (dapat diangsur kembali hingga lunas).
                        </div>
                      )}
                    </div>
                  </>
                );
              })()}

              {/* Payment Method Switcher */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 mb-2">
                  Pilih Saluran Pembayaran:
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setCheckoutMethod('QRIS')}
                    className={`flex items-center gap-2 p-3.5 rounded-xl border font-bold transition-all cursor-pointer ${
                      checkoutMethod === 'QRIS'
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <QrCode className="w-4 h-4 text-emerald-400" />
                    <span>QRIS (e-Wallet/Bank)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCheckoutMethod('VA_BCA')}
                    className={`flex items-center gap-2 p-3.5 rounded-xl border font-bold transition-all cursor-pointer ${
                      checkoutMethod === 'VA_BCA'
                        ? 'bg-blue-500/20 border-blue-500/40 text-blue-300'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Building className="w-4 h-4 text-blue-400" />
                    <span>Virtual Account BCA</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCheckoutMethod('VA_MANDIRI')}
                    className={`flex items-center gap-2 p-3.5 rounded-xl border font-bold transition-all cursor-pointer ${
                      checkoutMethod === 'VA_MANDIRI'
                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Building className="w-4 h-4 text-amber-400" />
                    <span>VA Mandiri</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCheckoutMethod('VA_BRI')}
                    className={`flex items-center gap-2 p-3.5 rounded-xl border font-bold transition-all cursor-pointer ${
                      checkoutMethod === 'VA_BRI'
                        ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Building className="w-4 h-4 text-indigo-400" />
                    <span>VA BRI</span>
                  </button>
                </div>
              </div>

              {/* Dynamic Content based on payment method */}
              {checkoutMethod === 'QRIS' ? (
                <div className="p-5 bg-zinc-900 rounded-2xl border border-zinc-800 text-center space-y-3">
                  <div className="w-44 h-44 bg-white border border-zinc-300 rounded-2xl mx-auto p-2.5 flex flex-col items-center justify-center shadow-lg">
                    <QrCode className="w-32 h-32 text-zinc-950" />
                    <span className="text-[8px] font-bold text-zinc-700">NMID: ID102003991823</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 font-medium leading-relaxed">
                    Buka BCA Mobile, GoPay, ShopeePay, DANA, OVO, atau Livin Mandiri, lalu scan kode QR di atas.
                  </p>
                </div>
              ) : (
                <div className="p-5 bg-zinc-900 rounded-2xl border border-zinc-800 space-y-3">
                  <div>
                    <span className="text-zinc-500 uppercase tracking-wider text-[10px] font-bold block mb-1.5">Nomor Virtual Account:</span>
                    <div className="flex items-center justify-between bg-zinc-950 px-4 py-3 rounded-xl border border-zinc-700">
                      <span className="font-mono text-base font-black text-white tracking-wider">
                        {virtualAccountNo}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyVA}
                        className="flex items-center gap-1 text-[11px] font-bold text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 px-2.5 py-1 rounded-lg border border-indigo-500/30 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copiedVA ? 'Disalin!' : 'Salin VA'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="text-[11px] text-zinc-400 space-y-1">
                    <p className="font-bold text-white uppercase tracking-wider text-[10px]">Petunjuk Transfer:</p>
                    <ol className="list-decimal list-inside space-y-1 text-zinc-400 font-medium">
                      <li>Buka aplikasi Mobile Banking atau ATM</li>
                      <li>Pilih menu <strong>Transfer &gt; Virtual Account</strong></li>
                      <li>Masukkan nomor VA di atas, nominal akan muncul otomatis</li>
                      <li>Konfirmasi pembayaran</li>
                    </ol>
                  </div>
                </div>
              )}

              {/* Instant Simulator Action Button */}
              <div className="pt-2">
                <button
                  type="button"
                  disabled={isProcessingPay}
                  onClick={handleExecutePayment}
                  className="w-full py-4 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-wider text-xs rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {isProcessingPay
                      ? 'Memverifikasi Pembayaran Gateway...'
                      : isInstallmentMode
                      ? `Simulasikan Bayar Angsuran (${formatRupiah(
                          Math.min(
                            Math.max(0, selectedInvoiceToPay.finalAmount - (selectedInvoiceToPay.paidAmount || 0)),
                            Math.max(10000, customInstallmentAmount)
                          )
                        )}) & Terbitkan Kuitansi`
                      : 'Simulasikan Pembayaran Selesai & Terbitkan Kuitansi'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
