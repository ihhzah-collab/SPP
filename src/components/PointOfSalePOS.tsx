import React, { useState, useMemo } from 'react';
import { useSchool } from '../context/SchoolContext';
import {
  ArrowRight,
  Banknote,
  Building,
  CheckCircle2,
  Clock,
  CreditCard,
  GraduationCap,
  MessageSquare,
  Printer,
  QrCode,
  Receipt,
  Search,
  Send,
  Sparkles,
  User,
  Wallet,
} from 'lucide-react';
import {
  formatNumber,
  formatRupiah,
  formatTanggalIndo,
  generateRandomVA,
} from '../utils/formatters';
import { PaymentMethod } from '../types';

export const PointOfSalePOS: React.FC = () => {
  const {
    students,
    invoices,
    processPayment,
    openReceiptModal,
    schoolProfile,
  } = useSchool();

  // Search & Selected Student
  const [searchStudentQuery, setSearchStudentQuery] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id || '');

  // Selected Invoices to Pay (can select multiple)
  const [selectedInvoiceIds, setSelectedInvoiceIds] = useState<string[]>([]);

  // Payment Configuration
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('TUNAI_KASIR');
  const [cashTendered, setCashTendered] = useState<number>(0);
  const [cashierName, setCashierName] = useState('Siti Rahmawati, S.E. (Bendahara)');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [sendAutoWhatsappReceipt, setSendAutoWhatsappReceipt] = useState(true);

  // QRIS Simulation State
  const [isQrisVerifying, setIsQrisVerifying] = useState(false);

  // Selected Student Object
  const selectedStudent = useMemo(() => {
    return students.find(s => s.id === selectedStudentId);
  }, [students, selectedStudentId]);

  // Installment Option for POS
  const [posInstallmentPlan, setPosInstallmentPlan] = useState<1 | 2 | 3 | 'custom'>(1);
  const [posCustomAmount, setPosCustomAmount] = useState<number>(0);
  const [isPosInstallmentMode, setIsPosInstallmentMode] = useState(false);

  // Unpaid Invoices for this Student
  const studentUnpaidInvoices = useMemo(() => {
    return invoices.filter(
      inv => inv.studentId === selectedStudentId && (inv.status === 'UNPAID' || inv.status === 'OVERDUE' || inv.status === 'PARTIAL')
    );
  }, [invoices, selectedStudentId]);

  // Filtered Students list for search dropdown
  const filteredStudents = useMemo(() => {
    if (!searchStudentQuery) return students.slice(0, 8);
    const q = searchStudentQuery.toLowerCase();
    return students.filter(
      s =>
        s.name.toLowerCase().includes(q) ||
        s.nisn.includes(q) ||
        s.className.toLowerCase().includes(q) ||
        s.parentName.toLowerCase().includes(q)
    );
  }, [students, searchStudentQuery]);

  // Total Amount to Pay
  const totalAmountToPay = useMemo(() => {
    if (selectedInvoiceIds.length === 1 && isPosInstallmentMode) {
      const singleInv = invoices.find(i => i.id === selectedInvoiceIds[0]);
      if (singleInv) {
        const remaining = Math.max(0, singleInv.finalAmount - (singleInv.paidAmount || 0));
        return Math.min(remaining, Math.max(10000, posCustomAmount || remaining));
      }
    }

    return invoices
      .filter(inv => selectedInvoiceIds.includes(inv.id))
      .reduce((sum, inv) => sum + Math.max(0, inv.finalAmount - (inv.paidAmount || 0)), 0);
  }, [invoices, selectedInvoiceIds, isPosInstallmentMode, posCustomAmount]);

  // Change Calculation for Cash
  const cashChange = Math.max(0, cashTendered - totalAmountToPay);

  // Fast select all unpaid bills
  const handleSelectAllStudentBills = () => {
    if (selectedInvoiceIds.length === studentUnpaidInvoices.length) {
      setSelectedInvoiceIds([]);
      setIsPosInstallmentMode(false);
    } else {
      setSelectedInvoiceIds(studentUnpaidInvoices.map(inv => inv.id));
      setIsPosInstallmentMode(false);
    }
  };

  // Process Transaction
  const handleProcessTransaction = () => {
    if (selectedInvoiceIds.length === 0) {
      alert('Pilih minimal satu tagihan untuk dibayar.');
      return;
    }

    if (paymentMethod === 'TUNAI_KASIR' && cashTendered < totalAmountToPay) {
      alert('Nominal uang tunai yang diterima kurang dari total tagihan.');
      return;
    }

    // Process each selected invoice
    let lastPaymentId = '';
    const lastInvoiceId = selectedInvoiceIds[0];

    selectedInvoiceIds.forEach(invId => {
      const inv = invoices.find(i => i.id === invId);
      if (inv) {
        const remaining = Math.max(0, inv.finalAmount - (inv.paidAmount || 0));
        const payAmount = selectedInvoiceIds.length === 1 && isPosInstallmentMode
          ? Math.min(remaining, Math.max(10000, posCustomAmount || remaining))
          : remaining;

        const isNonRoutine = inv.isNonRoutine || !inv.title.toLowerCase().includes('spp');
        const priorHistoryCount = inv.installmentHistory?.length || (inv.status === 'PARTIAL' ? 1 : 0);
        const instNo = priorHistoryCount + 1;
        let totalPlan = 1;
        if (posInstallmentPlan === 2) totalPlan = 2;
        else if (posInstallmentPlan === 3) totalPlan = 3;
        else if (inv.installmentPlan) totalPlan = inv.installmentPlan;
        else if (isNonRoutine) totalPlan = 3;

        const record = processPayment({
          invoiceId: inv.id,
          amount: payAmount,
          paymentMethod,
          cashierName,
          notes: paymentNotes || (isPosInstallmentMode ? `Angsuran Ke-${instNo}/${totalPlan} Loket Kasir (${paymentMethod})` : `Pembayaran loket kasir (${paymentMethod})`),
          sendAutoReceiptNotification: sendAutoWhatsappReceipt,
          installmentNo: instNo,
          totalInstallments: totalPlan,
          isNonRoutine,
        });
        lastPaymentId = record.id;
      }
    });

    // Reset selection and open receipt modal
    setSelectedInvoiceIds([]);
    setCashTendered(0);
    setPaymentNotes('');
    setIsPosInstallmentMode(false);

    if (lastInvoiceId) {
      openReceiptModal(lastInvoiceId, lastPaymentId);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] font-black tracking-wider uppercase border border-emerald-500/30">
              Cashier Point of Sale
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight flex items-center gap-2.5">
            <CreditCard className="w-6 h-6 text-emerald-400" />
            <span>Kasir Pembayaran Sekolah (Point of Sale)</span>
          </h2>
          <p className="text-xs text-zinc-400 font-medium">
            Pencatatan pembayaran tunai di loket TU atau verifikasi instan QRIS & Virtual Account secara langsung.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-zinc-400 font-bold uppercase tracking-wider">Petugas:</span>
          <span className="font-bold text-zinc-200 bg-zinc-900 px-3.5 py-2 rounded-xl border border-zinc-800">
            {cashierName}
          </span>
        </div>
      </div>

      {/* Main 2-Column POS Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Student Selector & Bills Selection (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Student Search & Picker Card */}
          <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-4">
            <label className="block text-xs font-black uppercase tracking-wider text-zinc-400">
              1. Pilih / Cari Siswa
            </label>

            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Ketik Nama Siswa, NISN, atau Kelas..."
                value={searchStudentQuery}
                onChange={e => setSearchStudentQuery(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-white placeholder:text-zinc-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-hidden font-medium"
              />
            </div>

            {/* Quick Suggestions Chips */}
            <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pt-1">
              {filteredStudents.map(s => {
                const isSelected = s.id === selectedStudentId;
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      setSelectedStudentId(s.id);
                      setSelectedInvoiceIds([]);
                    }}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                        : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 border border-zinc-800'
                    }`}
                  >
                    <span>{s.name}</span>
                    <span className={`text-[10px] font-mono ${isSelected ? 'text-indigo-200' : 'text-zinc-500'}`}>
                      ({s.className})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Student Info Profile Card */}
            {selectedStudent && (
              <div className="mt-4 p-4 bg-zinc-900/90 border border-zinc-800 rounded-2xl flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-lg shadow-lg">
                    {selectedStudent.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white">{selectedStudent.name}</h4>
                    <div className="text-xs text-zinc-400 flex flex-wrap gap-x-2 font-mono">
                      <span>NISN: {selectedStudent.nisn}</span>
                      <span>•</span>
                      <span>Kelas: {selectedStudent.className}</span>
                    </div>
                    <div className="text-[11px] text-indigo-400 font-bold mt-0.5">
                      Ortu: {selectedStudent.parentName} ({selectedStudent.parentRelation}) • WA: {selectedStudent.parentWhatsapp}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="inline-block px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {selectedStudent.scholarshipType}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Bills to Pay Card */}
          <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-zinc-400">
                  2. Pilih Tagihan yang Akan Dibayar
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Centang satu atau beberapa tagihan untuk pelunasan sekaligus
                </p>
              </div>

              {studentUnpaidInvoices.length > 0 && (
                <button
                  onClick={handleSelectAllStudentBills}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-bold uppercase tracking-wider cursor-pointer"
                >
                  {selectedInvoiceIds.length === studentUnpaidInvoices.length ? 'Batal Pilih Semua' : 'Pilih Semua'}
                </button>
              )}
            </div>

            {studentUnpaidInvoices.length === 0 ? (
              <div className="p-8 text-center bg-emerald-950/40 rounded-2xl border border-emerald-500/30 text-emerald-200">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                <p className="text-xs font-black uppercase tracking-wider">Semua Tagihan Siswa Ini Telah Lunas!</p>
                <p className="text-xs text-emerald-400 mt-1">
                  Tidak ada tunggakan atau tagihan yang belum dibayar.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {studentUnpaidInvoices.map(inv => {
                  const isChecked = selectedInvoiceIds.includes(inv.id);
                  const isOverdue = inv.status === 'OVERDUE';
                  const isPartial = inv.status === 'PARTIAL';
                  const isNonRoutine = inv.isNonRoutine || !inv.title.toLowerCase().includes('spp');
                  const remaining = Math.max(0, inv.finalAmount - (inv.paidAmount || 0));

                  return (
                    <label
                      key={inv.id}
                      className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                        isChecked
                          ? 'bg-indigo-950/40 border-indigo-500/60 shadow-lg'
                          : 'bg-zinc-900/80 hover:bg-zinc-850 border-zinc-800'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            setSelectedInvoiceIds(prev => {
                              const next = prev.includes(inv.id) ? prev.filter(id => id !== inv.id) : [...prev, inv.id];
                              if (next.length === 1 && isNonRoutine) {
                                setIsPosInstallmentMode(true);
                                setPosInstallmentPlan(3);
                                setPosCustomAmount(Math.round((inv.finalAmount / 3) / 10000) * 10000);
                              } else if (next.length !== 1) {
                                setIsPosInstallmentMode(false);
                              }
                              return next;
                            });
                          }}
                          className="rounded-sm bg-zinc-800 border-zinc-700 text-indigo-500 focus:ring-indigo-500 w-4 h-4"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-white">{inv.title}</span>
                            {isPartial && (
                              <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                                Angsuran ({inv.installmentHistory?.length || 1}/{inv.installmentPlan || 3})
                              </span>
                            )}
                            {isNonRoutine && !isPartial && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                Non-Rutin (1-3x)
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-zinc-400 flex items-center gap-2 mt-0.5">
                            <span>{inv.period}</span>
                            <span>•</span>
                            <span className={isOverdue ? 'text-rose-400 font-bold' : 'text-zinc-400 font-medium'}>
                              Jt: {formatTanggalIndo(inv.dueDate)}
                            </span>
                          </div>
                          {isPartial && (
                            <div className="text-[10px] text-indigo-300 mt-0.5">
                              Sudah dibayar: {formatRupiah(inv.paidAmount || 0)} • Sisa: {formatRupiah(remaining)}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-xs font-black font-mono text-white">
                          {formatRupiah(remaining)}
                        </div>
                        {inv.discountAmount > 0 && (
                          <div className="text-[10px] text-emerald-400 font-medium">
                            Diskon: -{formatRupiah(inv.discountAmount)}
                          </div>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Payment Method, Cash Calculator & Checkout (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-5">
            <h3 className="text-xs font-black uppercase tracking-wider text-zinc-400">
              3. Metode Pembayaran & Konfirmasi
            </h3>

            {/* Payment Method Selector Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPaymentMethod('TUNAI_KASIR')}
                className={`flex items-center gap-2.5 p-3.5 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                  paymentMethod === 'TUNAI_KASIR'
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-lg'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-850'
                }`}
              >
                <Banknote className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Tunai Kasir</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('QRIS')}
                className={`flex items-center gap-2.5 p-3.5 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                  paymentMethod === 'QRIS'
                    ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300 shadow-lg'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-850'
                }`}
              >
                <QrCode className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>QRIS Dinamis</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('VA_BCA')}
                className={`flex items-center gap-2.5 p-3.5 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                  paymentMethod === 'VA_BCA'
                    ? 'bg-blue-500/20 border-blue-500 text-blue-300 shadow-lg'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-850'
                }`}
              >
                <Building className="w-4 h-4 text-blue-400 shrink-0" />
                <span>VA BCA</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('VA_MANDIRI')}
                className={`flex items-center gap-2.5 p-3.5 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                  paymentMethod === 'VA_MANDIRI'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-lg'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-850'
                }`}
              >
                <Building className="w-4 h-4 text-amber-400 shrink-0" />
                <span>VA Mandiri</span>
              </button>
            </div>

            {/* Total Amount Banner */}
            <div className="bg-gradient-to-br from-zinc-900 to-black text-white p-5 rounded-2xl border border-zinc-800 space-y-1">
              <div className="flex items-center justify-between text-xs text-zinc-400 font-bold uppercase tracking-wider">
                <span>Total Tagihan Diproses:</span>
                <span className="font-mono">{selectedInvoiceIds.length} Tagihan</span>
              </div>
              <div className="text-3xl font-black font-mono text-emerald-400 tracking-tight">
                {formatRupiah(totalAmountToPay)}
              </div>
              {selectedInvoiceIds.length === 1 && isPosInstallmentMode && (
                <div className="text-[11px] text-zinc-400 pt-1 border-t border-zinc-800/80 flex items-center justify-between">
                  <span>Skema Pembayaran:</span>
                  <span className="text-emerald-400 font-bold">
                    {posInstallmentPlan === 'custom'
                      ? 'Nominal Kustom'
                      : `${posInstallmentPlan}x Pembayaran / Angsuran`}
                  </span>
                </div>
              )}
            </div>

            {/* Installment Scheme for Single Selected Invoice */}
            {selectedInvoiceIds.length === 1 && (() => {
              const currentInv = invoices.find(i => i.id === selectedInvoiceIds[0]);
              if (!currentInv) return null;
              const remaining = Math.max(0, currentInv.finalAmount - (currentInv.paidAmount || 0));
              const isNonRoutine = currentInv.isNonRoutine || !currentInv.title.toLowerCase().includes('spp');

              return (
                <div className="p-4 bg-zinc-900/90 rounded-2xl border border-zinc-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400">
                      Pilihan Angsuran (1 s/d 3 Kali Bayar):
                    </label>
                    {isNonRoutine && (
                      <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                        Non-Rutin: 1-3x
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {/* 1x Bayar Lunas */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsPosInstallmentMode(false);
                        setPosInstallmentPlan(1);
                        setPosCustomAmount(remaining);
                      }}
                      className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                        !isPosInstallmentMode || posInstallmentPlan === 1
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 ring-1 ring-emerald-500/30'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <div className="text-[11px] font-black">1x Bayar</div>
                      <div className="text-[9px] text-zinc-400">Lunas</div>
                    </button>

                    {/* 2x Angsuran */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsPosInstallmentMode(true);
                        setPosInstallmentPlan(2);
                        const per2 = Math.round((currentInv.finalAmount / 2) / 10000) * 10000;
                        setPosCustomAmount(Math.min(remaining, Math.max(10000, per2)));
                      }}
                      className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                        isPosInstallmentMode && posInstallmentPlan === 2
                          ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300 ring-1 ring-indigo-500/30'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <div className="text-[11px] font-black">2x Bayar</div>
                      <div className="text-[9px] text-zinc-400">50%</div>
                    </button>

                    {/* 3x Angsuran */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsPosInstallmentMode(true);
                        setPosInstallmentPlan(3);
                        const per3 = Math.round((currentInv.finalAmount / 3) / 10000) * 10000;
                        setPosCustomAmount(Math.min(remaining, Math.max(10000, per3)));
                      }}
                      className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                        isPosInstallmentMode && posInstallmentPlan === 3
                          ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300 ring-1 ring-indigo-500/30'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <div className="text-[11px] font-black">3x Bayar</div>
                      <div className="text-[9px] text-zinc-400">33.3%</div>
                    </button>

                    {/* Kustom */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsPosInstallmentMode(true);
                        setPosInstallmentPlan('custom');
                      }}
                      className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                        isPosInstallmentMode && posInstallmentPlan === 'custom'
                          ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 ring-1 ring-amber-500/30'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <div className="text-[11px] font-black">Kustom</div>
                      <div className="text-[9px] text-zinc-400">Bebas</div>
                    </button>
                  </div>

                  {isPosInstallmentMode && posInstallmentPlan === 'custom' && (
                    <div className="pt-2">
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-xs text-zinc-400">Rp</span>
                        <input
                          type="number"
                          min={10000}
                          max={remaining}
                          step={50000}
                          value={posCustomAmount || ''}
                          onChange={e => setPosCustomAmount(Number(e.target.value))}
                          placeholder="Ketik nominal..."
                          className="w-full pl-9 pr-3 py-2 bg-zinc-950 border border-zinc-700 rounded-xl text-white font-mono font-bold text-xs focus:border-indigo-500 focus:outline-hidden"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Dynamic UI based on Payment Method */}
            {paymentMethod === 'TUNAI_KASIR' ? (
              <div className="space-y-3.5 p-4 bg-zinc-900 rounded-2xl border border-zinc-800">
                <label className="block text-xs font-black uppercase tracking-wider text-zinc-300">
                  Uang Tunai Diterima (Rp)
                </label>
                <input
                  type="number"
                  placeholder="0"
                  value={cashTendered || ''}
                  onChange={e => setCashTendered(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-[#141414] border border-zinc-750 rounded-xl text-white font-mono text-base font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />

                {/* Quick Cash Buttons */}
                <div className="flex flex-wrap gap-1.5">
                  {Array.from(
                    new Set([
                      ...(totalAmountToPay > 0 ? [totalAmountToPay] : []),
                      500000,
                      700000,
                      1000000,
                      2000000,
                    ])
                  )
                    .filter(amt => amt >= totalAmountToPay || amt >= 100000)
                    .map((amt, idx) => (
                      <button
                        key={`cash-preset-${amt}-${idx}`}
                        type="button"
                        onClick={() => setCashTendered(amt)}
                        className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded-lg transition-colors cursor-pointer ${
                          amt === totalAmountToPay
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                            : 'bg-[#161616] hover:bg-zinc-800 border border-zinc-750 text-zinc-300'
                        }`}
                      >
                        {amt === totalAmountToPay ? `Uang Pas (${formatRupiah(amt)})` : formatRupiah(amt)}
                      </button>
                    ))}
                </div>

                {/* Change Info */}
                <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
                  <span className="text-zinc-400 font-bold uppercase tracking-wider">Uang Kembalian:</span>
                  <span className="font-black font-mono text-base text-emerald-400">
                    {formatRupiah(cashChange)}
                  </span>
                </div>
              </div>
            ) : paymentMethod === 'QRIS' ? (
              <div className="p-5 bg-zinc-900 rounded-2xl border border-zinc-800 text-center space-y-3">
                <div className="w-36 h-36 bg-white rounded-2xl mx-auto p-2.5 flex flex-col items-center justify-center shadow-lg">
                  <QrCode className="w-28 h-28 text-black" />
                  <span className="text-[9px] font-black text-black tracking-widest">QRIS STANDAR BI</span>
                </div>
                <p className="text-xs text-zinc-400 font-medium">
                  Scan QRIS menggunakan BCA Mobile, GoPay, OVO, DANA, ShopeePay, atau Livin Mandiri
                </p>
              </div>
            ) : (
              <div className="p-4 bg-zinc-900 rounded-2xl border border-zinc-800 space-y-2 text-xs text-zinc-300">
                <div className="font-bold uppercase tracking-wider text-zinc-400">Nomor Virtual Account Siswa:</div>
                <div className="font-mono text-base font-black bg-black px-3.5 py-2.5 rounded-xl border border-zinc-800 text-center tracking-widest text-indigo-400">
                  {selectedStudent ? generateRandomVA('BCA', selectedStudent.nis) : '8800123241001'}
                </div>
                <p className="text-[11px] text-zinc-400">
                  Pembayaran melalui Virtual Account akan terverifikasi secara otomatis oleh sistem dalam 1-3 detik.
                </p>
              </div>
            )}

            {/* Auto WhatsApp Receipt Checkbox */}
            <label className="flex items-start gap-3 p-4 bg-emerald-950/40 border border-emerald-500/40 rounded-2xl cursor-pointer text-xs text-emerald-200">
              <input
                type="checkbox"
                checked={sendAutoWhatsappReceipt}
                onChange={e => setSendAutoWhatsappReceipt(e.target.checked)}
                className="rounded-sm bg-zinc-800 border-zinc-700 text-emerald-500 focus:ring-emerald-500 mt-0.5"
              />
              <div className="leading-tight">
                <span className="font-black uppercase tracking-wide">Kirim Kuitansi Otomatis ke WhatsApp Orang Tua</span>
                <p className="text-xs text-emerald-400 mt-1 leading-relaxed">
                  Wali murid ({selectedStudent?.parentName}) akan langsung menerima pesan konfirmasi lunas & link kuitansi resmi.
                </p>
              </div>
            </label>

            {/* Process Submit Button */}
            <button
              onClick={handleProcessTransaction}
              disabled={selectedInvoiceIds.length === 0}
              className={`w-full py-4 px-5 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-xl transition-all ${
                selectedInvoiceIds.length > 0
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-black cursor-pointer shadow-emerald-500/20'
                  : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
              }`}
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Proses & Terbitkan Kuitansi Resmi</span>
            </button>

          </div>

        </div>

      </div>
    </div>
  );
};
