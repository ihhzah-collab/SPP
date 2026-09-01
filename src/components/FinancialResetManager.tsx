import React, { useState, useMemo } from 'react';
import { useSchool } from '../context/SchoolContext';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Coins,
  CreditCard,
  DollarSign,
  FileSpreadsheet,
  FileText,
  Filter,
  History,
  Info,
  Layers,
  MessageSquare,
  Receipt,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { formatRupiah, formatTanggalIndo } from '../utils/formatters';
import { FinancialResetScope } from '../types';

interface FinancialResetManagerProps {
  onShowToast: (type: 'success' | 'error', message: string) => void;
}

export const FinancialResetManager: React.FC<FinancialResetManagerProps> = ({ onShowToast }) => {
  const {
    invoices,
    paymentRecords,
    notificationLogs,
    feeCategories,
    resetFinancialData,
    resetAllPaymentsOnly,
    resetPOSPaymentsOnly,
    resetNotificationLogsOnly,
    resetAllFinancials,
  } = useSchool();

  // Selected filters for scoped resets
  const [selectedPeriod, setSelectedPeriod] = useState<string>('');
  const [selectedCategoryCode, setSelectedCategoryCode] = useState<string>('');
  const [periodActionType, setPeriodActionType] = useState<'PAYMENTS_ONLY' | 'INVOICES_AND_PAYMENTS'>('PAYMENTS_ONLY');
  const [categoryActionType, setCategoryActionType] = useState<'PAYMENTS_ONLY' | 'INVOICES_AND_PAYMENTS'>('PAYMENTS_ONLY');

  // Confirmation Modal State
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState<{
    title: string;
    description: string;
    dangerLevel: 'warning' | 'danger' | 'critical';
    requiredKeyword: string;
    impactSummary: { label: string; value: string | number }[];
    onExecute: () => { success: boolean; message: string };
  } | null>(null);

  const [inputKeyword, setInputKeyword] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);

  // Available unique periods
  const availablePeriods = useMemo(() => {
    const periods = Array.from(new Set(invoices.map(i => i.period))).filter(Boolean);
    return periods.sort();
  }, [invoices]);

  // Set default selected period and category if available
  React.useEffect(() => {
    if (availablePeriods.length > 0 && !selectedPeriod) {
      setSelectedPeriod(availablePeriods[0]);
    }
  }, [availablePeriods, selectedPeriod]);

  React.useEffect(() => {
    if (feeCategories.length > 0 && !selectedCategoryCode) {
      setSelectedCategoryCode(feeCategories[0].code);
    }
  }, [feeCategories, selectedCategoryCode]);

  // Summary Metrics
  const totalBilled = useMemo(() => invoices.reduce((sum, i) => sum + i.finalAmount, 0), [invoices]);
  const totalCollected = useMemo(() => paymentRecords.reduce((sum, p) => sum + p.amount, 0), [paymentRecords]);
  const totalOutstanding = totalBilled - totalCollected;

  const posPayments = useMemo(() => paymentRecords.filter(p => p.paymentMethod === 'TUNAI_KASIR'), [paymentRecords]);
  const posTotalAmount = useMemo(() => posPayments.reduce((sum, p) => sum + p.amount, 0), [posPayments]);

  const nonPosPayments = useMemo(() => paymentRecords.filter(p => p.paymentMethod !== 'TUNAI_KASIR'), [paymentRecords]);
  const nonPosTotalAmount = useMemo(() => nonPosPayments.reduce((sum, p) => sum + p.amount, 0), [nonPosPayments]);

  const paidInvoicesCount = useMemo(() => invoices.filter(i => i.status === 'PAID').length, [invoices]);
  const partialInvoicesCount = useMemo(() => invoices.filter(i => i.status === 'PARTIAL').length, [invoices]);
  const unpaidInvoicesCount = useMemo(() => invoices.filter(i => i.status === 'UNPAID' || i.status === 'OVERDUE').length, [invoices]);

  // Open confirmation modal helper
  const triggerResetPrompt = (config: {
    title: string;
    description: string;
    dangerLevel: 'warning' | 'danger' | 'critical';
    requiredKeyword: string;
    impactSummary: { label: string; value: string | number }[];
    onExecute: () => { success: boolean; message: string };
  }) => {
    setModalConfig(config);
    setInputKeyword('');
    setIsConfirmModalOpen(true);
  };

  const handleExecuteConfirmedReset = () => {
    if (!modalConfig) return;

    if (inputKeyword.trim().toUpperCase() !== modalConfig.requiredKeyword.toUpperCase()) {
      onShowToast('error', `Konfirmasi tidak cocok. Harap ketik "${modalConfig.requiredKeyword}" persis sama.`);
      return;
    }

    setIsExecuting(true);
    setTimeout(() => {
      try {
        const result = modalConfig.onExecute();
        if (result.success) {
          onShowToast('success', result.message);
        } else {
          onShowToast('error', result.message);
        }
      } catch (err: any) {
        onShowToast('error', `Gagal mereset data: ${err?.message || 'Terjadi kesalahan sistem'}`);
      } finally {
        setIsExecuting(false);
        setIsConfirmModalOpen(false);
        setModalConfig(null);
        setInputKeyword('');
      }
    }, 400);
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Header Banner */}
      <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[10px] font-black tracking-wider uppercase border border-amber-500/30">
              Granular Financial Reset
            </span>
          </div>
          <h3 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2.5">
            <RotateCcw className="w-6 h-6 text-amber-400" />
            <span>Reset & Pengaturan Ulang Data Keuangan</span>
          </h3>
          <p className="text-xs text-zinc-400 font-medium mt-1">
            Fitur pengaturan ulang buku kas sekolah secara terarah. Anda dapat mereset pembayaran saja, transaksi kasir POS, periode tertentu, pos biaya, atau membersihkan seluruh data tagihan.
          </p>
        </div>

        <div className="shrink-0">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-400 text-xs font-medium">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            <span>Dilengkapi Proteksi Konfirmasi Ketik Kata Kunci</span>
          </div>
        </div>
      </div>

      {/* Live Financial Metrics Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#141414] p-5 rounded-2xl border border-zinc-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500">Total Tagihan</span>
            <FileText className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white mt-1.5">{invoices.length}</div>
          <p className="text-[11px] font-mono text-indigo-400 mt-1 font-bold">{formatRupiah(totalBilled)}</p>
          <span className="text-[10px] text-zinc-500 block mt-0.5">
            {paidInvoicesCount} Lunas • {partialInvoicesCount} Cicil • {unpaidInvoicesCount} Belum
          </span>
        </div>

        <div className="bg-[#141414] p-5 rounded-2xl border border-zinc-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500">Total Kuitansi Bayar</span>
            <Receipt className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 mt-1.5">{paymentRecords.length}</div>
          <p className="text-[11px] font-mono text-emerald-400 mt-1 font-bold">{formatRupiah(totalCollected)}</p>
          <span className="text-[10px] text-zinc-500 block mt-0.5">Semua kanal kas masuk</span>
        </div>

        <div className="bg-[#141414] p-5 rounded-2xl border border-zinc-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500">Kasir Tunai POS</span>
            <Coins className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 mt-1.5">{posPayments.length}</div>
          <p className="text-[11px] font-mono text-amber-400 mt-1 font-bold">{formatRupiah(posTotalAmount)}</p>
          <span className="text-[10px] text-zinc-500 block mt-0.5">Pembayaran loket tunai fisik</span>
        </div>

        <div className="bg-[#141414] p-5 rounded-2xl border border-zinc-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500">Log Notifikasi WA</span>
            <MessageSquare className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black text-blue-400 mt-1.5">{notificationLogs.length}</div>
          <p className="text-[11px] text-zinc-400 mt-1 font-medium">Riwayat pesan terkirim</p>
          <span className="text-[10px] text-zinc-500 block mt-0.5">Kuitansi, pengingat & blast</span>
        </div>
      </div>

      {/* Reset Action Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* CARD 1: Reset Semua Transaksi Pembayaran */}
        <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl flex flex-col justify-between space-y-4 hover:border-amber-500/40 transition-colors">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Receipt className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-0.5 rounded-md bg-amber-500/10 text-amber-400 text-[10px] font-mono font-bold uppercase border border-amber-500/20">
                Aman untuk Tagihan
              </span>
            </div>

            <div>
              <h4 className="text-base font-black text-white uppercase tracking-tight">
                1. Reset Semua Transaksi Pembayaran (Kembalikan ke Belum Bayar)
              </h4>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                Menghapus <strong>seluruh kuitansi bukti pembayaran ({paymentRecords.length} transaksi)</strong> dan mengembalikan semua tagihan siswa kembali ke status <strong>BELUM BAYAR</strong> (Paid Amount = Rp 0).
              </p>
            </div>

            <div className="bg-zinc-900/90 p-3.5 rounded-2xl border border-zinc-800 space-y-1.5 text-xs">
              <div className="flex justify-between items-center text-zinc-400">
                <span>Tagihan Tersimpan:</span>
                <span className="font-bold text-white">{invoices.length} Faktur (Tetap Utuh)</span>
              </div>
              <div className="flex justify-between items-center text-zinc-400">
                <span>Kuitansi yang Akan Dihapus:</span>
                <span className="font-bold text-rose-400">{paymentRecords.length} Bukti Bayar</span>
              </div>
              <div className="flex justify-between items-center text-zinc-400">
                <span>Nilai Penerimaan yang Direset:</span>
                <span className="font-mono font-bold text-amber-400">{formatRupiah(totalCollected)}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() =>
              triggerResetPrompt({
                title: 'Reset Semua Transaksi Pembayaran',
                description:
                  'Tindakan ini akan menghapus semua riwayat kuitansi pembayaran dan mengembalikan semua status tagihan ke BELUM BAYAR (Unpaid). Master siswa dan faktur tagihan tetap utuh.',
                dangerLevel: 'warning',
                requiredKeyword: 'RESET-PEMBAYARAN',
                impactSummary: [
                  { label: 'Kuitansi Pembayaran Terhapus', value: `${paymentRecords.length} transaksi` },
                  { label: 'Total Nominal Kas Direset', value: formatRupiah(totalCollected) },
                  { label: 'Tagihan Dikembalikan ke Belum Bayar', value: `${paidInvoicesCount + partialInvoicesCount} tagihan` },
                ],
                onExecute: () => resetAllPaymentsOnly(),
              })
            }
            disabled={paymentRecords.length === 0}
            className="w-full py-3 bg-amber-600/20 hover:bg-amber-600/30 disabled:opacity-40 disabled:cursor-not-allowed text-amber-300 border border-amber-500/40 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Semua Pembayaran ({paymentRecords.length})</span>
          </button>
        </div>

        {/* CARD 2: Reset Transaksi Kasir POS Loket Tunai Saja */}
        <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl flex flex-col justify-between space-y-4 hover:border-blue-500/40 transition-colors">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <Coins className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-0.5 rounded-md bg-blue-500/10 text-blue-400 text-[10px] font-mono font-bold uppercase border border-blue-500/20">
                Spesifik POS Loket
              </span>
            </div>

            <div>
              <h4 className="text-base font-black text-white uppercase tracking-tight">
                2. Reset Transaksi Kasir Loket Tunai (POS) Saja
              </h4>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                Menghapus hanya pembayaran yang dilakukan secara tunai di loket fisik (POS), <strong>tanpa mempengaruhi transaksi Virtual Account BCA/Mandiri/BRI/BNI atau QRIS</strong>.
              </p>
            </div>

            <div className="bg-zinc-900/90 p-3.5 rounded-2xl border border-zinc-800 space-y-1.5 text-xs">
              <div className="flex justify-between items-center text-zinc-400">
                <span>Transaksi Tunai POS:</span>
                <span className="font-bold text-amber-400">{posPayments.length} Kuitansi</span>
              </div>
              <div className="flex justify-between items-center text-zinc-400">
                <span>Nominal Tunai POS:</span>
                <span className="font-mono font-bold text-amber-400">{formatRupiah(posTotalAmount)}</span>
              </div>
              <div className="flex justify-between items-center text-zinc-400">
                <span>Transaksi Digital / VA Tetap:</span>
                <span className="font-bold text-emerald-400">{nonPosPayments.length} Kuitansi ({formatRupiah(nonPosTotalAmount)})</span>
              </div>
            </div>
          </div>

          <button
            onClick={() =>
              triggerResetPrompt({
                title: 'Reset Transaksi Kasir Tunai (POS)',
                description:
                  'Tindakan ini hanya akan menghapus kuitansi pembayaran tunai di loket fisik. Transaksi online / Virtual Account / QRIS tidak akan disentuh.',
                dangerLevel: 'warning',
                requiredKeyword: 'RESET-POS',
                impactSummary: [
                  { label: 'Transaksi Tunai Terhapus', value: `${posPayments.length} transaksi` },
                  { label: 'Nominal Kasir POS Direset', value: formatRupiah(posTotalAmount) },
                  { label: 'Transaksi VA / Digital Dipertahankan', value: `${nonPosPayments.length} transaksi` },
                ],
                onExecute: () => resetPOSPaymentsOnly(),
              })
            }
            disabled={posPayments.length === 0}
            className="w-full py-3 bg-blue-600/20 hover:bg-blue-600/30 disabled:opacity-40 disabled:cursor-not-allowed text-blue-300 border border-blue-500/40 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Coins className="w-4 h-4" />
            <span>Reset Transaksi POS Tunai ({posPayments.length})</span>
          </button>
        </div>

        {/* CARD 3: Reset Berdasarkan Periode Bulan */}
        <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl flex flex-col justify-between space-y-4 hover:border-purple-500/40 transition-colors">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Calendar className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-0.5 rounded-md bg-purple-500/10 text-purple-400 text-[10px] font-mono font-bold uppercase border border-purple-500/20">
                Filter Periode
              </span>
            </div>

            <div>
              <h4 className="text-base font-black text-white uppercase tracking-tight">
                3. Reset Berdasarkan Periode Bulan Tertentu
              </h4>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                Targetkan pembersihan data tagihan dan pembayaran khusus untuk satu periode bulan tertentu (misal: pengujian tagihan Agustus 2026).
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                  Pilih Periode Bulan Tagihan
                </label>
                <select
                  value={selectedPeriod}
                  onChange={e => setSelectedPeriod(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-bold text-xs focus:outline-hidden focus:border-purple-500"
                >
                  {availablePeriods.map(period => {
                    const count = invoices.filter(i => i.period === period).length;
                    return (
                      <option key={period} value={period}>
                        {period} ({count} tagihan)
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                  Cakupan Tindakan
                </label>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setPeriodActionType('PAYMENTS_ONLY')}
                    className={`p-2.5 rounded-xl border text-left font-bold transition-all cursor-pointer ${
                      periodActionType === 'PAYMENTS_ONLY'
                        ? 'bg-purple-600/30 border-purple-500 text-purple-200'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span className="block font-black">Reset Pembayaran Saja</span>
                    <span className="text-[10px] font-normal text-zinc-400">Tagihan tetap, status jadi unpaid</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPeriodActionType('INVOICES_AND_PAYMENTS')}
                    className={`p-2.5 rounded-xl border text-left font-bold transition-all cursor-pointer ${
                      periodActionType === 'INVOICES_AND_PAYMENTS'
                        ? 'bg-rose-600/30 border-rose-500 text-rose-200'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span className="block font-black text-rose-300">Hapus Semua Tagihan</span>
                    <span className="text-[10px] font-normal text-zinc-400">Hapus faktur & bukti bayar periode ini</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              if (!selectedPeriod) return;
              const periodInvs = invoices.filter(i => i.period === selectedPeriod);
              triggerResetPrompt({
                title: `Reset Periode: ${selectedPeriod}`,
                description:
                  periodActionType === 'PAYMENTS_ONLY'
                    ? `Akan mereset seluruh kuitansi pembayaran untuk periode "${selectedPeriod}". Tagihan akan dikembalikan ke status BELUM BAYAR.`
                    : `Akan menghapus SELURUH tagihan dan pembayaran pada periode "${selectedPeriod}".`,
                dangerLevel: periodActionType === 'PAYMENTS_ONLY' ? 'warning' : 'danger',
                requiredKeyword: 'RESET-PERIODE',
                impactSummary: [
                  { label: 'Periode Terpilih', value: selectedPeriod },
                  { label: 'Jumlah Tagihan Terdampak', value: `${periodInvs.length} faktur` },
                  {
                    label: 'Tindakan',
                    value: periodActionType === 'PAYMENTS_ONLY' ? 'Reset Bukti Pembayaran' : 'Hapus Tagihan & Pembayaran',
                  },
                ],
                onExecute: () =>
                  resetFinancialData({
                    resetInvoices: periodActionType !== 'PAYMENTS_ONLY',
                    resetPaymentsOnly: periodActionType === 'PAYMENTS_ONLY',
                    filterPeriod: selectedPeriod,
                  }),
              });
            }}
            disabled={!selectedPeriod || invoices.filter(i => i.period === selectedPeriod).length === 0}
            className="w-full py-3 bg-purple-600/20 hover:bg-purple-600/30 disabled:opacity-40 disabled:cursor-not-allowed text-purple-300 border border-purple-500/40 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Calendar className="w-4 h-4" />
            <span>Eksekusi Reset Periode ({selectedPeriod || '-'})</span>
          </button>
        </div>

        {/* CARD 4: Reset Berdasarkan Kategori Pos Biaya */}
        <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl flex flex-col justify-between space-y-4 hover:border-emerald-500/40 transition-colors">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <CreditCard className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 text-[10px] font-mono font-bold uppercase border border-emerald-500/20">
                Filter Pos Biaya
              </span>
            </div>

            <div>
              <h4 className="text-base font-black text-white uppercase tracking-tight">
                4. Reset Berdasarkan Kategori Pos Biaya
              </h4>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                Pilih kategori tagihan spesifik (misal: Uang Gedung, Study Tour, atau SPP Bulanan) untuk direset secara terisolasi.
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                  Pilih Pos Biaya Tagihan
                </label>
                <select
                  value={selectedCategoryCode}
                  onChange={e => setSelectedCategoryCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-bold text-xs focus:outline-hidden focus:border-emerald-500"
                >
                  {feeCategories.map(cat => {
                    const count = invoices.filter(i => i.feeCategoryId === cat.id || i.feeCategoryId === cat.code).length;
                    return (
                      <option key={cat.code} value={cat.code}>
                        [{cat.code}] {cat.name} ({count} tagihan)
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                  Cakupan Tindakan
                </label>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setCategoryActionType('PAYMENTS_ONLY')}
                    className={`p-2.5 rounded-xl border text-left font-bold transition-all cursor-pointer ${
                      categoryActionType === 'PAYMENTS_ONLY'
                        ? 'bg-emerald-600/30 border-emerald-500 text-emerald-200'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span className="block font-black">Reset Pembayaran Saja</span>
                    <span className="text-[10px] font-normal text-zinc-400">Tagihan tetap, status jadi unpaid</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCategoryActionType('INVOICES_AND_PAYMENTS')}
                    className={`p-2.5 rounded-xl border text-left font-bold transition-all cursor-pointer ${
                      categoryActionType === 'INVOICES_AND_PAYMENTS'
                        ? 'bg-rose-600/30 border-rose-500 text-rose-200'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span className="block font-black text-rose-300">Hapus Semua Tagihan</span>
                    <span className="text-[10px] font-normal text-zinc-400">Hapus faktur pos biaya ini</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              if (!selectedCategoryCode) return;
              const catInvs = invoices.filter(i => i.feeCategoryId === selectedCategoryCode || i.feeCategoryId === feeCategories.find(c => c.code === selectedCategoryCode)?.id);
              const catName = feeCategories.find(c => c.code === selectedCategoryCode)?.name || selectedCategoryCode;
              triggerResetPrompt({
                title: `Reset Kategori: ${catName}`,
                description:
                  categoryActionType === 'PAYMENTS_ONLY'
                    ? `Akan mereset kuitansi pembayaran untuk pos biaya "${catName}". Tagihan akan dikembalikan ke status BELUM BAYAR.`
                    : `Akan menghapus SELURUH tagihan dan pembayaran pos biaya "${catName}".`,
                dangerLevel: categoryActionType === 'PAYMENTS_ONLY' ? 'warning' : 'danger',
                requiredKeyword: 'RESET-KATEGORI',
                impactSummary: [
                  { label: 'Pos Biaya Terpilih', value: catName },
                  { label: 'Jumlah Tagihan Terdampak', value: `${catInvs.length} faktur` },
                  {
                    label: 'Tindakan',
                    value: categoryActionType === 'PAYMENTS_ONLY' ? 'Reset Pembayaran Saja' : 'Hapus Tagihan & Pembayaran',
                  },
                ],
                onExecute: () =>
                  resetFinancialData({
                    resetInvoices: categoryActionType !== 'PAYMENTS_ONLY',
                    resetPaymentsOnly: categoryActionType === 'PAYMENTS_ONLY',
                    filterCategoryId: selectedCategoryCode,
                  }),
              });
            }}
            disabled={!selectedCategoryCode || invoices.filter(i => i.feeCategoryId === selectedCategoryCode || i.feeCategoryId === feeCategories.find(c => c.code === selectedCategoryCode)?.id).length === 0}
            className="w-full py-3 bg-emerald-600/20 hover:bg-emerald-600/30 disabled:opacity-40 disabled:cursor-not-allowed text-emerald-300 border border-emerald-500/40 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <CreditCard className="w-4 h-4" />
            <span>Eksekusi Reset Pos Biaya</span>
          </button>
        </div>

        {/* CARD 5: Bersihkan Log Riwayat Notifikasi WA */}
        <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl flex flex-col justify-between space-y-4 hover:border-blue-500/40 transition-colors">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <MessageSquare className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-0.5 rounded-md bg-blue-500/10 text-blue-400 text-[10px] font-mono font-bold uppercase border border-blue-500/20">
                Audit Trail
              </span>
            </div>

            <div>
              <h4 className="text-base font-black text-white uppercase tracking-tight">
                5. Bersihkan Log Riwayat Notifikasi WhatsApp / SMS
              </h4>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                Menghapus catatan log pesan notifikasi penagihan, blast WhatsApp, dan pengingat jatuh tempo tanpa mengubah tagihan atau pembayaran apapun.
              </p>
            </div>

            <div className="bg-zinc-900/90 p-3.5 rounded-2xl border border-zinc-800 space-y-1.5 text-xs">
              <div className="flex justify-between items-center text-zinc-400">
                <span>Total Log Riwayat Pesan:</span>
                <span className="font-bold text-white">{notificationLogs.length} Pesan</span>
              </div>
              <div className="flex justify-between items-center text-zinc-400">
                <span>Status Tagihan & Pembayaran:</span>
                <span className="font-bold text-emerald-400">100% Aman (Tidak Disentuh)</span>
              </div>
            </div>
          </div>

          <button
            onClick={() =>
              triggerResetPrompt({
                title: 'Bersihkan Log Notifikasi',
                description:
                  'Akan menghapus seluruh riwayat log pengiriman pesan WhatsApp dan SMS dari simulator/sistem. Data tagihan dan siswa tidak berubah.',
                dangerLevel: 'warning',
                requiredKeyword: 'RESET-LOG',
                impactSummary: [
                  { label: 'Log Pesan Terhapus', value: `${notificationLogs.length} pesan` },
                  { label: 'Dampak Finansial', value: 'Nol (Hanya riwayat log)' },
                ],
                onExecute: () => resetNotificationLogsOnly(),
              })
            }
            disabled={notificationLogs.length === 0}
            className="w-full py-3 bg-blue-600/20 hover:bg-blue-600/30 disabled:opacity-40 disabled:cursor-not-allowed text-blue-300 border border-blue-500/40 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <History className="w-4 h-4" />
            <span>Bersihkan Log Notifikasi ({notificationLogs.length})</span>
          </button>
        </div>

        {/* CARD 6: Master Clean Slate (Wipe Seluruh Keuangan) */}
        <div className="bg-rose-950/20 p-6 rounded-3xl border border-rose-500/30 shadow-xl flex flex-col justify-between space-y-4 hover:border-rose-500/60 transition-colors">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
                <Trash2 className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-0.5 rounded-md bg-rose-500/20 text-rose-300 text-[10px] font-mono font-bold uppercase border border-rose-500/30">
                Zona Bahaya
              </span>
            </div>

            <div>
              <h4 className="text-base font-black text-rose-200 uppercase tracking-tight">
                6. Reset Total Seluruh Keuangan (Clean Slate Ledger)
              </h4>
              <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
                Menghapus <strong>seluruh faktur tagihan ({invoices.length})</strong>, <strong>semua kuitansi pembayaran ({paymentRecords.length})</strong>, dan <strong>log pesan</strong>. Master data siswa dan kelas tetap utuh.
              </p>
            </div>

            <div className="bg-zinc-950/80 p-3.5 rounded-2xl border border-rose-900/50 space-y-1.5 text-xs">
              <div className="flex justify-between items-center text-zinc-400">
                <span>Faktur Tagihan Dihapus:</span>
                <span className="font-bold text-rose-400">{invoices.length} Faktur</span>
              </div>
              <div className="flex justify-between items-center text-zinc-400">
                <span>Kuitansi Pembayaran Dihapus:</span>
                <span className="font-bold text-rose-400">{paymentRecords.length} Bukti Bayar</span>
              </div>
              <div className="flex justify-between items-center text-zinc-400">
                <span>Data Siswa, Kelas & Beasiswa:</span>
                <span className="font-bold text-emerald-400">Tetap Utuh</span>
              </div>
            </div>
          </div>

          <button
            onClick={() =>
              triggerResetPrompt({
                title: 'Reset Total Seluruh Keuangan',
                description:
                  'PERINGATAN KRUSIAL: Tindakan ini akan menghapus SELURUH faktur tagihan, semua bukti pembayaran, dan log notifikasi. Gunakan opsi ini jika ingin memulai pembukuan tahun ajaran baru dari nol.',
                dangerLevel: 'critical',
                requiredKeyword: 'RESET-TOTAL-KEUANGAN',
                impactSummary: [
                  { label: 'Semua Faktur Tagihan', value: `${invoices.length} faktur dihapus` },
                  { label: 'Semua Bukti Pembayaran', value: `${paymentRecords.length} kuitansi dihapus` },
                  { label: 'Semua Log Pesan', value: `${notificationLogs.length} log dihapus` },
                  { label: 'Master Data Siswa & Kelas', value: 'Tetap Tersimpan' },
                ],
                onExecute: () => resetAllFinancials(),
              })
            }
            disabled={invoices.length === 0 && paymentRecords.length === 0}
            className="w-full py-3 bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-lg shadow-rose-600/30 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Wipe Total Seluruh Keuangan</span>
          </button>
        </div>
      </div>

      {/* ==================== CONFIRMATION SAFETY MODAL ==================== */}
      {isConfirmModalOpen && modalConfig && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] rounded-3xl shadow-2xl border border-zinc-800 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div
              className={`px-6 py-5 flex items-center justify-between border-b ${
                modalConfig.dangerLevel === 'critical'
                  ? 'bg-rose-950/80 border-rose-800 text-rose-200'
                  : modalConfig.dangerLevel === 'danger'
                  ? 'bg-rose-900/60 border-rose-800 text-rose-200'
                  : 'bg-amber-950/80 border-amber-800 text-amber-200'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h3 className="text-sm font-black uppercase tracking-wider">Konfirmasi Reset Data Keuangan</h3>
              </div>
              <button
                onClick={() => setIsConfirmModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4 text-xs">
              <div>
                <h4 className="text-base font-black text-white">{modalConfig.title}</h4>
                <p className="text-zinc-300 mt-1 leading-relaxed">{modalConfig.description}</p>
              </div>

              {/* Impact Breakdown Table */}
              <div className="bg-zinc-900/90 rounded-2xl border border-zinc-800 p-4 space-y-2">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block border-b border-zinc-800 pb-1.5">
                  Rincian Dampak Reset:
                </span>
                {modalConfig.impactSummary.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400">{item.label}:</span>
                    <span className="font-bold text-white">{item.value}</span>
                  </div>
                ))}
              </div>

              {/* Keyword Typing Verification */}
              <div className="pt-2">
                <label className="block text-zinc-300 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                  Untuk melanjutkan, ketik kata kunci:{' '}
                  <span className="font-mono text-amber-400 font-black select-all bg-zinc-900 px-2 py-0.5 rounded-md border border-zinc-800">
                    {modalConfig.requiredKeyword}
                  </span>
                </label>
                <input
                  type="text"
                  value={inputKeyword}
                  onChange={e => setInputKeyword(e.target.value)}
                  placeholder={`Ketik ${modalConfig.requiredKeyword}`}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-mono font-bold text-sm uppercase focus:outline-hidden focus:border-amber-500"
                />
              </div>

              {/* Buttons */}
              <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsConfirmModalOpen(false)}
                  disabled={isExecuting}
                  className="px-4 py-2.5 text-zinc-400 hover:text-white font-bold uppercase tracking-wider text-xs cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleExecuteConfirmedReset}
                  disabled={inputKeyword.trim().toUpperCase() !== modalConfig.requiredKeyword.toUpperCase() || isExecuting}
                  className={`px-5 py-2.5 text-white font-black uppercase tracking-wider text-xs rounded-xl shadow-lg transition-all cursor-pointer flex items-center gap-2 ${
                    modalConfig.dangerLevel === 'critical'
                      ? 'bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed'
                      : 'bg-amber-600 hover:bg-amber-500 disabled:opacity-40 disabled:cursor-not-allowed'
                  }`}
                >
                  {isExecuting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Sedang Mereset...</span>
                    </>
                  ) : (
                    <>
                      <RotateCcw className="w-4 h-4" />
                      <span>Ya, Eksekusi Reset Sekarang</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
