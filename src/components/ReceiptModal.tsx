import React, { useState, useMemo } from 'react';
import { useSchool } from '../context/SchoolContext';
import {
  CheckCircle,
  Clock,
  Download,
  FileCheck2,
  GraduationCap,
  Layers,
  MessageSquareText,
  Printer,
  QrCode,
  Share2,
  X,
} from 'lucide-react';
import {
  formatRupiah,
  formatTanggalIndo,
  formatWaktuIndo,
  generateWhatsAppLink,
  terbilang,
} from '../utils/formatters';
import { PaymentRecord } from '../types';

export const ReceiptModal: React.FC = () => {
  const {
    selectedReceiptData,
    closeReceiptModal,
    schoolProfile,
    sendNotification,
    openPhoneSimulator,
    feeCategories,
    paymentRecords,
  } = useSchool();

  const [activePaymentIndex, setActivePaymentIndex] = useState<number | null>(null);

  const invoice = selectedReceiptData?.invoice;
  const student = selectedReceiptData?.student;
  const initialPayment = selectedReceiptData?.payment;

  // Find fee category to check if recurring or non-routine
  const feeCat = feeCategories.find(
    c => c.id === invoice?.feeCategoryId || c.code === invoice?.feeCategoryId
  );
  const isNonRoutine =
    initialPayment?.isNonRoutine ??
    (invoice?.isNonRoutine ??
      (feeCat ? !feeCat.isRecurring : !invoice?.title.toLowerCase().includes('spp')));

  // Find all payment records associated with this invoice
  const relatedPayments = useMemo(() => {
    if (!invoice?.id) return [];
    return paymentRecords
      .filter(p => p.invoiceId === invoice.id)
      .sort((a, b) => new Date(a.paidAt).getTime() - new Date(b.paidAt).getTime());
  }, [paymentRecords, invoice?.id]);

  // Determine active payment
  const activePayment: PaymentRecord | undefined = useMemo(() => {
    if (activePaymentIndex !== null && relatedPayments[activePaymentIndex]) {
      return relatedPayments[activePaymentIndex];
    }
    if (initialPayment) {
      return initialPayment;
    }
    if (relatedPayments.length > 0) {
      return relatedPayments[relatedPayments.length - 1];
    }
    return undefined;
  }, [activePaymentIndex, relatedPayments, initialPayment]);

  // Determine which installment index this active payment is
  const currentPaymentIdx = activePayment
    ? relatedPayments.findIndex(p => p.id === activePayment.id || p.receiptNumber === activePayment.receiptNumber)
    : -1;

  // Calculate cumulative paid amount up to this payment
  const cumulativePaid = useMemo(() => {
    if (relatedPayments.length > 0 && currentPaymentIdx >= 0) {
      return relatedPayments.slice(0, currentPaymentIdx + 1).reduce((s, p) => s + p.amount, 0);
    }
    return invoice?.paidAmount || activePayment?.amount || 0;
  }, [relatedPayments, currentPaymentIdx, invoice?.paidAmount, activePayment?.amount]);

  if (!selectedReceiptData || !invoice || !student) return null;

  // Determine total installments in plan (1, 2, or 3)
  const totalInstallments =
    activePayment?.totalInstallments ||
    invoice.installmentPlan ||
    (isNonRoutine ? 3 : 1);

  // Determine installment number (1, 2, or 3)
  let installmentNumber: number = activePayment?.installmentNo || 0;
  if (!installmentNumber) {
    if (currentPaymentIdx >= 0) {
      installmentNumber = currentPaymentIdx + 1;
    } else if (invoice.currentInstallment && invoice.currentInstallment > 0) {
      installmentNumber = invoice.currentInstallment;
    } else if (invoice.installmentHistory && invoice.installmentHistory.length > 0) {
      installmentNumber = invoice.installmentHistory.length;
    } else if (
      invoice.status === 'PARTIAL' ||
      (activePayment && activePayment.amount < invoice.finalAmount)
    ) {
      installmentNumber = 1;
    } else if (isNonRoutine && totalInstallments > 1) {
      installmentNumber = 1;
    }
  }

  // Check if this payment is an installment for a non-routine fee
  const isNonRoutineInstallment =
    isNonRoutine &&
    (installmentNumber > 0 ||
      totalInstallments > 1 ||
      invoice.status === 'PARTIAL' ||
      relatedPayments.length > 1 ||
      (invoice.installmentHistory && invoice.installmentHistory.length > 0) ||
      (activePayment && activePayment.amount < invoice.finalAmount));

  const effectiveInstallmentNo = installmentNumber || 1;

  const receiptNo = activePayment?.receiptNumber || `KWT/${new Date().getFullYear()}08/001`;
  const paidDate = activePayment?.paidAt || invoice.paidAt || new Date().toISOString();
  const paidAmount = activePayment?.amount || invoice.paidAmount || invoice.finalAmount;

  const totalInvoiceAmount = invoice.finalAmount;
  const remainingAfterPayment =
    activePayment?.remainingAmountAfterPayment !== undefined
      ? activePayment.remainingAmountAfterPayment
      : Math.max(0, totalInvoiceAmount - cumulativePaid);

  const isFinalInstallmentPaid = isNonRoutineInstallment && remainingAfterPayment === 0;

  const handlePrint = () => {
    window.print();
  };

  const handleSendWA = () => {
    const log = sendNotification({
      invoiceId: invoice.id,
      triggerType: 'PAYMENT_RECEIPT',
      channel: 'WHATSAPP',
    });
    openPhoneSimulator(log);
  };

  // Uraian Deskripsi text
  const itemDescriptionText = isNonRoutineInstallment
    ? `${invoice.title} - Angsuran ke ${effectiveInstallmentNo}`
    : invoice.title;

  const whatsappMessage = `*KUITANSI PEMBAYARAN RESMI ${schoolProfile.name}*\n\nTerima kasih Bapak/Ibu *${student.parentName}*,\nPembayaran tagihan ananda *${student.name}* (${student.className}) telah berhasil kami terima:\n\n- No. Kuitansi: ${receiptNo}\n- Uraian / Deskripsi: ${itemDescriptionText}${isNonRoutineInstallment ? ` (dari ${totalInstallments} Angsuran)` : ''}\n- Nominal Dibayar: ${formatRupiah(paidAmount)}\n- Waktu: ${formatWaktuIndo(paidDate)}\n- Status: ${remainingAfterPayment === 0 ? 'LUNAS' : `ANGSURAN KE ${effectiveInstallmentNo} DITERIMA (Sisa: ${formatRupiah(remainingAfterPayment)})`}\n\nKuitansi ini adalah bukti sah dari Tata Usaha ${schoolProfile.name}.`;
  const directWaUrl = generateWhatsAppLink(student.parentWhatsapp, whatsappMessage);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 print:p-0 print:bg-white print:static">
      <div className="bg-[#141414] rounded-3xl shadow-2xl border border-zinc-800 w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 print:shadow-none print:border-none print:w-full print:max-w-none">
        {/* Modal Action Bar (Hidden when printing) */}
        <div className="bg-zinc-900 text-white px-6 py-4 flex items-center justify-between border-b border-zinc-800 print:hidden">
          <div className="flex items-center gap-2.5">
            <FileCheck2 className="w-5 h-5 text-emerald-400" />
            <span className="text-sm font-black uppercase tracking-wider">Kuitansi Resmi</span>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-lg font-mono font-bold border border-emerald-500/30">
              {receiptNo}
            </span>
            {isNonRoutineInstallment && (
              <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-lg font-black uppercase tracking-wider border border-indigo-500/30 hidden sm:inline-block">
                Angsuran ke {effectiveInstallmentNo}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSendWA}
              id="receipt-btn-preview-wa"
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer"
              title="Kirim notifikasi bukti bayar ke WhatsApp"
            >
              <MessageSquareText className="w-4 h-4" />
              <span className="hidden sm:inline">Kirim ke WA</span>
            </button>

            <a
              href={directWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded-xl transition-colors border border-zinc-700 cursor-pointer"
              title="Buka Aplikasi WhatsApp Asli"
            >
              <Share2 className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">WA.me</span>
            </a>

            <button
              onClick={handlePrint}
              id="receipt-btn-print"
              className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak</span>
            </button>

            <button
              onClick={closeReceiptModal}
              id="receipt-btn-close"
              className="p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors cursor-pointer ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Installment Switcher Bar (If this invoice has multiple payments recorded) */}
        {relatedPayments.length > 1 && (
          <div className="bg-zinc-950 px-6 py-2.5 border-b border-zinc-800 flex items-center justify-between gap-2 overflow-x-auto print:hidden">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400 shrink-0">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <span className="font-bold text-[10px] uppercase tracking-wider">Pilih Kuitansi Angsuran:</span>
            </div>
            <div className="flex items-center gap-1.5">
              {relatedPayments.map((p, idx) => {
                const instNum = p.installmentNo || idx + 1;
                const isSelected = activePayment?.id === p.id || (activePaymentIndex === idx);
                return (
                  <button
                    key={p.id}
                    onClick={() => setActivePaymentIndex(idx)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-850 border border-zinc-800'
                    }`}
                  >
                    <span>Angsuran ke {instNum}</span>
                    <span className="font-mono text-[10px] opacity-80">({formatRupiah(p.amount)})</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Official Printable Receipt Content */}
        <div className="p-6 sm:p-8 bg-white text-zinc-950 font-sans print:p-8" id="printable-receipt-area">
          {/* Header Kop Surat */}
          <div className="border-b-2 border-zinc-900 pb-4 mb-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {schoolProfile.logoUrl ? (
                  <div className="w-16 h-16 rounded-2xl bg-white border border-zinc-300 p-1 flex items-center justify-center shadow-xs shrink-0">
                    <img
                      src={schoolProfile.logoUrl}
                      alt={schoolProfile.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-zinc-950 text-white flex items-center justify-center font-black text-2xl shadow-sm shrink-0 border border-zinc-800">
                    <GraduationCap className="w-10 h-10 text-amber-400" />
                  </div>
                )}
                <div>
                  <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-zinc-950">
                    {schoolProfile.name}
                  </h1>
                  <p className="text-xs text-zinc-600 font-medium leading-relaxed">
                    {schoolProfile.address}, {schoolProfile.district}, {schoolProfile.city}
                  </p>
                  <p className="text-xs text-zinc-500 font-mono">
                    Telp: {schoolProfile.phone} • Email: {schoolProfile.email} • NPSN: {schoolProfile.npsn}
                  </p>
                </div>
              </div>

              {/* LUNAS or ANGSURAN Stamp Watermark */}
              <div
                className={`hidden sm:flex flex-col items-center justify-center border-2 rounded-xl px-4 py-1.5 rotate-[-5deg] ${
                  remainingAfterPayment === 0
                    ? 'border-emerald-600 text-emerald-700 bg-emerald-50/60'
                    : 'border-indigo-600 text-indigo-700 bg-indigo-50/60'
                }`}
              >
                <span className="text-base sm:text-lg font-black tracking-widest uppercase">
                  {remainingAfterPayment === 0
                    ? 'LUNAS'
                    : `ANGSURAN KE ${effectiveInstallmentNo}`}
                </span>
                <span className="text-[9px] font-mono font-bold">
                  {remainingAfterPayment === 0 && isNonRoutineInstallment
                    ? `Angsuran ke ${effectiveInstallmentNo} (Lunas Penuh)`
                    : formatTanggalIndo(paidDate)}
                </span>
              </div>
            </div>
          </div>

          {/* Title & Metadata */}
          <div className="text-center mb-6">
            <h2 className="text-base font-black uppercase tracking-wider text-zinc-900 underline underline-offset-4">
              KUITANSI BUKTI PEMBAYARAN
            </h2>
            <p className="text-xs font-mono text-zinc-600 mt-1">
              Nomor: <span className="font-bold text-zinc-950">{receiptNo}</span>
              {isNonRoutineInstallment && (
                <span className="ml-2 font-sans font-bold text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded-sm border border-indigo-200">
                  [ ANGSURAN KE {effectiveInstallmentNo} ]
                </span>
              )}
            </p>
          </div>

          {/* Student & Payment Info Grid */}
          <div className="bg-zinc-50 rounded-2xl p-4 border border-zinc-200 mb-5 text-xs sm:text-sm grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-6">
            <div className="flex items-start">
              <span className="w-32 text-zinc-500 font-medium shrink-0">Telah Terima Dari</span>
              <span className="text-zinc-900 font-bold">: {student.parentName} ({student.parentRelation})</span>
            </div>
            <div className="flex items-start">
              <span className="w-32 text-zinc-500 font-medium shrink-0">Wali Murid Siswa</span>
              <span className="text-zinc-900 font-bold">: {student.name}</span>
            </div>
            <div className="flex items-start">
              <span className="w-32 text-zinc-500 font-medium shrink-0">NISN / NIS</span>
              <span className="text-zinc-900 font-mono">: {student.nisn} / {student.nis}</span>
            </div>
            <div className="flex items-start">
              <span className="w-32 text-zinc-500 font-medium shrink-0">Kelas / Jurusan</span>
              <span className="text-zinc-900 font-bold">: {student.className}</span>
            </div>
            <div className="flex items-start">
              <span className="w-32 text-zinc-500 font-medium shrink-0">Metode Pembayaran</span>
              <span className="text-zinc-900 font-bold">
                : {activePayment?.paymentMethod || invoice.paymentMethod || 'QRIS / Digital Gateway'}
              </span>
            </div>
            <div className="flex items-start">
              <span className="w-32 text-zinc-500 font-medium shrink-0">Waktu Transaksi</span>
              <span className="text-zinc-900 font-mono">: {formatWaktuIndo(paidDate)}</span>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="border border-zinc-200 rounded-2xl overflow-hidden mb-5">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-zinc-100 text-zinc-900 font-black uppercase text-[11px] tracking-wider border-b border-zinc-200">
                <tr>
                  <th className="p-3.5 w-12 text-center">No</th>
                  <th className="p-3.5">Uraian / Deskripsi Pembayaran</th>
                  <th className="p-3.5">Periode</th>
                  <th className="p-3.5 text-right">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-zinc-800">
                <tr>
                  <td className="p-3.5 text-center font-mono font-bold align-top">1</td>
                  <td className="p-3.5 font-bold text-zinc-900 align-top">
                    {/* Main Title with Angsuran ke 1, ke 2, or ke 3 */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-zinc-950 font-bold text-sm sm:text-base">
                        {invoice.title}
                        {isNonRoutineInstallment && (
                          <span className="text-indigo-900 font-extrabold ml-1.5">
                            - Angsuran ke {effectiveInstallmentNo}
                          </span>
                        )}
                      </span>
                      {isNonRoutineInstallment && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-indigo-100 text-indigo-900 border border-indigo-300">
                          Angsuran ke {effectiveInstallmentNo}
                        </span>
                      )}
                    </div>

                    {/* Detailed Installment Summary Box for Non-Routine Payments */}
                    {isNonRoutineInstallment && (
                      <div className="mt-2 p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-200/80 text-xs text-indigo-950 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-1 font-bold text-[11px]">
                          <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                            <span>
                              Kategori: <strong>Pembayaran Non-Rutin</strong> (Angsuran ke {effectiveInstallmentNo} {totalInstallments ? `dari ${totalInstallments}` : ''})
                            </span>
                          </span>
                          <span
                            className={
                              remainingAfterPayment === 0
                                ? 'text-emerald-700 font-black'
                                : 'text-amber-700 font-black'
                            }
                          >
                            {remainingAfterPayment === 0
                              ? 'Status: LUNAS (Pelunasan Akhir)'
                              : `Sisa Tagihan: ${formatRupiah(remainingAfterPayment)}`}
                          </span>
                        </div>
                        <div className="text-[11px] text-zinc-600 font-mono flex flex-wrap gap-x-3 pt-0.5">
                          <span>Total Tagihan: {formatRupiah(totalInvoiceAmount)}</span>
                          <span>•</span>
                          <span>Nominal Angsuran Ini: {formatRupiah(paidAmount)}</span>
                          <span>•</span>
                          <span>Total Terbayar: {formatRupiah(cumulativePaid)}</span>
                        </div>
                      </div>
                    )}

                    {invoice.discountAmount > 0 && (
                      <div className="text-[11px] text-emerald-600 font-normal mt-1.5">
                        Potongan Beasiswa / Keringanan ({student.scholarshipType}): -{formatRupiah(invoice.discountAmount)}
                      </div>
                    )}
                  </td>
                  <td className="p-3.5 text-zinc-600 align-top">{invoice.period}</td>
                  <td className="p-3.5 text-right font-mono font-bold align-top">
                    {formatRupiah(paidAmount)}
                  </td>
                </tr>
              </tbody>
              <tfoot className="bg-zinc-50 font-black text-zinc-900 border-t border-zinc-200">
                <tr>
                  <td colSpan={3} className="p-3.5 text-right uppercase tracking-wider text-xs">
                    {isNonRoutineInstallment ? `Total Pembayaran (Angsuran ke ${effectiveInstallmentNo})` : 'Total Pembayaran'}
                  </td>
                  <td className="p-3.5 text-right font-mono text-base text-zinc-950 font-black">
                    {formatRupiah(paidAmount)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Terbilang Box */}
          <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 mb-5">
            <p className="text-xs text-amber-950 font-medium">
              <span className="font-bold uppercase tracking-wider text-[10px]">Terbilang: </span>
              <span className="italic font-serif text-zinc-900">" {terbilang(paidAmount)} "</span>
            </p>
          </div>

          {/* Multi-Installment History Summary (Printed if multiple installments exist) */}
          {isNonRoutineInstallment && (invoice.installmentHistory?.length || relatedPayments.length) > 1 && (
            <div className="mb-5 p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 text-xs">
              <div className="font-black text-zinc-900 uppercase tracking-wider text-[10px] mb-2 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-600" />
                <span>Rekapitulasi Riwayat Angsuran Non-Rutin:</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {relatedPayments.map((p, idx) => {
                  const num = p.installmentNo || idx + 1;
                  const isThisReceipt = p.id === activePayment?.id || p.receiptNumber === receiptNo;
                  return (
                    <div
                      key={p.id}
                      className={`p-2.5 rounded-xl border text-[11px] ${
                        isThisReceipt
                          ? 'bg-indigo-50 border-indigo-300 font-bold text-indigo-950'
                          : 'bg-white border-zinc-200 text-zinc-700'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold">Angsuran ke {num}</span>
                        <span className="font-mono font-bold">{formatRupiah(p.amount)}</span>
                      </div>
                      <div className="text-[10px] text-zinc-500 font-mono mt-0.5 flex justify-between">
                        <span>{formatTanggalIndo(p.paidAt)}</span>
                        <span>{p.receiptNumber}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Signatures & QR Verification */}
          <div className="grid grid-cols-3 items-end text-xs text-zinc-700 pt-3 border-t border-zinc-200">
            {/* QR Security */}
            <div className="flex flex-col items-start gap-1">
              <div className="w-20 h-20 bg-zinc-50 border border-zinc-300 rounded-xl p-1 flex items-center justify-center">
                <QrCode className="w-16 h-16 text-zinc-900" />
              </div>
              <span className="text-[10px] text-zinc-500 font-mono">Validasi Digital EduPay</span>
            </div>

            {/* Empty center spacing */}
            <div className="text-center text-[11px] text-zinc-500 italic">
              Dokumen ini diterbitkan secara sah oleh Sistem Keuangan Sekolah
            </div>

            {/* Signature Area */}
            <div className="text-right flex flex-col items-end">
              <p className="text-zinc-600 mb-1">{schoolProfile.city.split(' ')[0]}, {formatTanggalIndo(paidDate)}</p>
              <p className="font-bold text-zinc-900">Bendahara Sekolah,</p>
              
              {/* Stamp Graphic */}
              <div className="my-2 py-1 px-3 text-[10px] font-black uppercase tracking-wider text-indigo-900 bg-indigo-50 border border-indigo-200 rounded-lg">
                TERVERIFIKASI SISTEM
              </div>

              <p className="font-bold text-zinc-950 underline underline-offset-2">{schoolProfile.treasurerName}</p>
              <p className="text-[10px] font-mono text-zinc-500">NIP. {schoolProfile.treasurerNip}</p>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="bg-zinc-900 px-6 py-4 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-400 print:hidden">
          <div className="flex items-center gap-2 text-emerald-400 font-medium">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>Notifikasi kuitansi otomatis tersimpan di log WhatsApp</span>
          </div>
          <button
            onClick={closeReceiptModal}
            className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-300 hover:text-white bg-zinc-800 hover:bg-zinc-700 rounded-xl transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

