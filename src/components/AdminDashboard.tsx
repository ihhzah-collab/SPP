import React, { useState } from 'react';
import { useSchool } from '../context/SchoolContext';
import {
  AlertCircle,
  ArrowUpRight,
  BellRing,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  FileSpreadsheet,
  FileText,
  Filter,
  GraduationCap,
  MessageSquare,
  MessageSquareText,
  PlusCircle,
  Receipt,
  Send,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import {
  formatNumber,
  formatRupiah,
  formatTanggalIndo,
  formatWaktuIndo,
} from '../utils/formatters';

export const AdminDashboard: React.FC = () => {
  const {
    students,
    invoices,
    paymentRecords,
    notificationLogs,
    autoReminderRules,
    schoolProfile,
    setActiveAdminTab,
    openReceiptModal,
    openPhoneSimulator,
    blastRemindersByCondition,
    sendNotification,
  } = useSchool();

  const [blastSuccessMessage, setBlastSuccessMessage] = useState<string | null>(null);

  // Financial Calculations
  const totalReceived = invoices
    .filter(inv => inv.status === 'PAID' || inv.status === 'PARTIAL')
    .reduce((sum, inv) => sum + (inv.paidAmount || 0), 0);

  const totalOutstanding = invoices
    .filter(inv => inv.status === 'UNPAID' || inv.status === 'OVERDUE' || inv.status === 'PARTIAL')
    .reduce((sum, inv) => sum + (inv.finalAmount - (inv.paidAmount || 0)), 0);

  const totalBilled = totalReceived + totalOutstanding;
  const collectionRate = totalBilled > 0 ? Math.round((totalReceived / totalBilled) * 100) : 0;

  const overdueInvoices = invoices.filter(inv => inv.status === 'OVERDUE');
  const paidCount = invoices.filter(inv => inv.status === 'PAID').length;
  const unpaidCount = invoices.filter(inv => inv.status === 'UNPAID' || inv.status === 'OVERDUE').length;

  const handleQuickBlastOverdue = () => {
    const res = blastRemindersByCondition('OVERDUE');
    setBlastSuccessMessage(`Berhasil mengirimkan ${res.dispatchedCount} pengingat otomatis ke WhatsApp wali murid siswa yang menunggak.`);
    setTimeout(() => setBlastSuccessMessage(null), 5000);
  };

  const handleQuickBlastAllDue = () => {
    const res = blastRemindersByCondition('ALL_UNPAID');
    setBlastSuccessMessage(`Berhasil mengirimkan ${res.dispatchedCount} pengingat otomatis tagihan ke seluruh orang tua.`);
    setTimeout(() => setBlastSuccessMessage(null), 5000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Alert Banner if any bulk blast was run */}
      {blastSuccessMessage && (
        <div className="bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 px-5 py-3.5 rounded-2xl flex items-center justify-between shadow-xl animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-3 text-sm font-bold">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{blastSuccessMessage}</span>
          </div>
          <button
            onClick={() => setBlastSuccessMessage(null)}
            className="text-emerald-400 hover:text-white text-xs font-black uppercase tracking-wider px-2 py-1 bg-emerald-900/50 rounded-lg"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Hero Welcome & Quick Stats */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-gradient-to-br from-zinc-900 via-[#141414] to-black p-8 rounded-3xl text-white border border-zinc-800 shadow-2xl relative overflow-hidden">
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-3">
            {schoolProfile.logoUrl ? (
              <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-700/80 p-1 flex items-center justify-center shrink-0 shadow-lg">
                <img
                  src={schoolProfile.logoUrl}
                  alt={schoolProfile.name}
                  className="w-full h-full object-contain"
                />
              </div>
            ) : null}
            <div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-black tracking-wider uppercase border border-indigo-500/40 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Panel Tata Usaha & Keuangan
                </span>
                <span className="text-xs text-zinc-400 font-mono">T.A. {schoolProfile.academicYearActive}</span>
              </div>
              <span className="text-xs text-zinc-400 font-bold block mt-0.5">{schoolProfile.name}</span>
            </div>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tighter uppercase italic pt-1">
            Dashboard <span className="text-indigo-400 not-italic">Keuangan</span> Sekolah
          </h2>
          <p className="text-sm text-zinc-400 max-w-2xl font-medium leading-relaxed">
            Pantau arus kas SPP, penerbitan tagihan pendidikan, dan otomatisasi pengiriman pesan pengingat tagihan ke WhatsApp orang tua siswa secara real-time.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 relative z-10 shrink-0">
          <button
            id="dash-btn-pos"
            onClick={() => setActiveAdminTab('POS')}
            className="flex items-center gap-2 px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black uppercase tracking-wider rounded-xl shadow-lg transition-all cursor-pointer"
          >
            <CreditCard className="w-4 h-4" />
            <span>Kasir / Terima Pembayaran</span>
          </button>

          <button
            id="dash-btn-invoices"
            onClick={() => setActiveAdminTab('INVOICES')}
            className="flex items-center gap-2 px-5 py-3 bg-white hover:bg-zinc-200 text-black text-xs font-black uppercase tracking-wider rounded-xl shadow-lg transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Buat Tagihan Massal</span>
          </button>
        </div>
      </div>

      {/* Top 4 Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Penerimaan Kas */}
        <div className="bg-[#141414] p-6 rounded-2xl border border-zinc-800/90 shadow-xl hover:border-zinc-700 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-black uppercase tracking-wider text-zinc-400">Penerimaan Kas Lunas</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white font-mono tracking-tight">
            {formatRupiah(totalReceived)}
          </div>
          <div className="flex items-center gap-1.5 mt-3 text-xs text-emerald-400 font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{paidCount} Tagihan telah lunas</span>
          </div>
        </div>

        {/* Card 2: Total Tunggakan Belum Bayar */}
        <div className="bg-[#141414] p-6 rounded-2xl border border-zinc-800/90 shadow-xl hover:border-zinc-700 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-black uppercase tracking-wider text-zinc-400">Tunggakan Belum Lunas</span>
            <div className="w-9 h-9 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/30 flex items-center justify-center">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-rose-400 font-mono tracking-tight">
            {formatRupiah(totalOutstanding)}
          </div>
          <div className="flex items-center gap-1.5 mt-3 text-xs text-rose-400 font-bold">
            <Clock className="w-3.5 h-3.5" />
            <span>{unpaidCount} Tagihan menunggu pelunasan</span>
          </div>
        </div>

        {/* Card 3: Tingkat Pelunasan Tagihan */}
        <div className="bg-[#141414] p-6 rounded-2xl border border-zinc-800/90 shadow-xl hover:border-zinc-700 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-black uppercase tracking-wider text-zinc-400">Persentase Pelunasan</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white font-mono">{collectionRate}%</span>
            <span className="text-xs text-zinc-400 font-mono">/ {formatRupiah(totalBilled)}</span>
          </div>
          <div className="w-full bg-zinc-800 rounded-full h-2 mt-3 overflow-hidden">
            <div
              className="bg-indigo-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, collectionRate)}%` }}
            ></div>
          </div>
        </div>

        {/* Card 4: Siswa Terdaftar & Status */}
        <div className="bg-[#141414] p-6 rounded-2xl border border-zinc-800/90 shadow-xl hover:border-zinc-700 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-black uppercase tracking-wider text-zinc-400">Total Siswa Aktif</span>
            <div className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-400 border border-blue-500/30 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white font-mono tracking-tight">
            {formatNumber(students.length)} <span className="text-sm font-bold text-zinc-400">Siswa</span>
          </div>
          <div className="flex items-center justify-between mt-3 text-xs text-zinc-400 font-semibold">
            <span>{students.filter(s => s.discountPercentage > 0).length} Beasiswa</span>
            <span className="text-emerald-400 font-bold">100% Kontak WA</span>
          </div>
        </div>
      </div>

      {/* Highlight Section: Automatic WhatsApp Notification Center */}
      <div className="bg-[#141414] rounded-3xl border border-zinc-800 shadow-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0 shadow-lg">
              <BellRing className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="text-lg font-black text-white uppercase tracking-tight">
                  Sistem Notifikasi Tagihan Otomatis WhatsApp
                </h3>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] font-black tracking-wider uppercase border border-emerald-500/30">
                  Aktif 24/7
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-medium">
                Pesan tagihan dikirimkan otomatis terjadwal pada H-7, H-3, hari jatuh tempo, dan tunggakan ke WhatsApp wali murid.
              </p>
            </div>
          </div>

          {/* Bulk Notification Triggers */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              id="blast-btn-overdue"
              onClick={handleQuickBlastOverdue}
              className="flex items-center gap-2 px-4 py-2.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
            >
              <Zap className="w-4 h-4 text-rose-400" />
              <span>Blast WA Tunggakan ({overdueInvoices.length})</span>
            </button>

            <button
              id="blast-btn-all"
              onClick={handleQuickBlastAllDue}
              className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-emerald-500/10"
            >
              <Send className="w-4 h-4" />
              <span>Kirim Pengingat Seluruh Tagihan</span>
            </button>
          </div>
        </div>

        {/* Auto Reminder Rules Indicator Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
          {autoReminderRules.map(rule => (
            <div
              key={rule.id}
              className={`p-4 rounded-2xl border transition-all ${
                rule.isEnabled
                  ? 'bg-zinc-900/80 border-zinc-750'
                  : 'bg-zinc-900/30 border-zinc-850 opacity-50'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-black uppercase tracking-wider text-zinc-200">{rule.timingLabel}</span>
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    rule.isEnabled ? 'bg-emerald-400 shadow-sm shadow-emerald-400' : 'bg-zinc-600'
                  }`}
                ></span>
              </div>
              <p className="text-xs text-zinc-400 line-clamp-2 font-medium leading-relaxed">
                {rule.title}
              </p>
            </div>
          ))}
        </div>

        {/* Live Notification Feed Preview */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-black uppercase tracking-wider text-zinc-400 flex items-center gap-2">
              <MessageSquareText className="w-4 h-4 text-emerald-400" />
              Log Notifikasi WhatsApp Terkirim Terakhir
            </span>
            <button
              onClick={() => setActiveAdminTab('NOTIFICATIONS')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 uppercase tracking-wide cursor-pointer"
            >
              <span>Kelola & Lihat Semua ({notificationLogs.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {notificationLogs.slice(0, 4).map(log => (
              <div
                key={log.id}
                className="bg-zinc-900/80 hover:bg-zinc-850 border border-zinc-800 rounded-2xl p-4 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-emerald-500 text-black flex items-center justify-center text-[10px] font-black">
                        WA
                      </span>
                      <span className="text-xs font-black text-white">{log.recipientName}</span>
                      <span className="text-[10px] text-zinc-400 font-bold">({log.className})</span>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-400">
                      {formatWaktuIndo(log.sentAt)}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-300 line-clamp-2 italic font-sans leading-relaxed">
                    "{log.messageContent.replace(/[*_#]/g, '')}"
                  </p>
                </div>

                <div className="mt-3 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {log.status === 'DELIVERED' ? '✓✓ Terkirim ke HP Ortu' : '✓ Terkirim'}
                  </span>
                  <button
                    onClick={() => openPhoneSimulator(log)}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <span>Simulasi Layar HP</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Two Column Section: Recent Transactions & Urgent Invoices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Recent Payments (Penerimaan Kas Terbaru) */}
        <div className="bg-[#141414] rounded-3xl border border-zinc-800 shadow-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div>
              <h3 className="text-sm font-black text-white uppercase tracking-tight">Transaksi Penerimaan Terbaru</h3>
              <p className="text-xs text-zinc-400">Kuitansi resmi yang berhasil diterbitkan</p>
            </div>
            <button
              onClick={() => setActiveAdminTab('REPORTS')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-bold uppercase tracking-wider cursor-pointer"
            >
              Lihat Rekap
            </button>
          </div>

          <div className="space-y-2.5">
            {paymentRecords.slice(0, 5).map(pay => {
              const student = students.find(s => s.id === pay.studentId);
              return (
                <div
                  key={pay.id}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 hover:bg-zinc-850 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-black text-xs">
                      Rp
                    </div>
                    <div>
                      <div className="text-xs font-black text-white">{student?.name || 'Siswa'}</div>
                      <div className="text-[11px] text-zinc-400">
                        {pay.receiptNumber} • {pay.paymentMethod} • {student?.className}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs font-black font-mono text-emerald-400">
                      +{formatRupiah(pay.amount)}
                    </div>
                    <button
                      onClick={() => openReceiptModal(pay.invoiceId, pay.id)}
                      className="text-[11px] text-indigo-400 hover:underline font-bold cursor-pointer"
                    >
                      Kuitansi Resmi
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Invoices Approaching Due Date or Overdue */}
        <div className="bg-[#141414] rounded-3xl border border-zinc-800 shadow-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div>
              <h3 className="text-sm font-black text-white uppercase tracking-tight">Tagihan Menunggak & Jatuh Tempo</h3>
              <p className="text-xs text-zinc-400">Memerlukan tindak lanjut pengingat ke wali murid</p>
            </div>
            <button
              onClick={() => setActiveAdminTab('INVOICES')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-bold uppercase tracking-wider cursor-pointer"
            >
              Semua Tagihan
            </button>
          </div>

          <div className="space-y-2.5">
            {invoices
              .filter(inv => inv.status === 'OVERDUE' || inv.status === 'UNPAID')
              .slice(0, 5)
              .map(inv => {
                const student = students.find(s => s.id === inv.studentId);
                const isOverdue = inv.status === 'OVERDUE';
                return (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 hover:bg-zinc-850 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs ${
                          isOverdue
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        !
                      </div>
                      <div>
                        <div className="text-xs font-black text-white">{student?.name}</div>
                        <div className="text-[11px] text-zinc-400 font-medium">
                          {inv.title} • Jt: {formatTanggalIndo(inv.dueDate)}
                        </div>
                      </div>
                    </div>

                    <div className="text-right flex items-center gap-2.5">
                      <div>
                        <div className="text-xs font-black font-mono text-white">
                          {formatRupiah(inv.finalAmount)}
                        </div>
                        <span
                          className={`text-[9px] font-black px-1.5 py-0.2 rounded-xs uppercase tracking-wider ${
                            isOverdue
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          }`}
                        >
                          {isOverdue ? 'MENUNGGAK' : 'BELUM BAYAR'}
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          const log = sendNotification({
                            invoiceId: inv.id,
                            triggerType: isOverdue ? 'AUTO_OVERDUE' : 'AUTO_H3',
                            channel: 'WHATSAPP',
                          });
                          openPhoneSimulator(log);
                        }}
                        title="Kirim pengingat WhatsApp ke orang tua"
                        className="p-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 rounded-xl border border-emerald-500/40 transition-colors cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

      </div>
    </div>
  );
};
