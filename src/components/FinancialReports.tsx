import React, { useState, useMemo } from 'react';
import { useSchool } from '../context/SchoolContext';
import * as XLSX from 'xlsx';
import confetti from 'canvas-confetti';
import {
  AlertCircle,
  Building,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  PieChart,
  Printer,
  QrCode,
  Search,
  Wallet,
  Database,
} from 'lucide-react';
import {
  formatNumber,
  formatRupiah,
  formatTanggalIndo,
  formatWaktuIndo,
} from '../utils/formatters';

export const FinancialReports: React.FC = () => {
  const {
    students,
    invoices,
    paymentRecords,
    feeCategories,
    schoolProfile,
    openReceiptModal,
    downloadBackupFile,
  } = useSchool();

  const [filterMonth, setFilterMonth] = useState('ALL');
  const [filterCategory, setFilterCategory] = useState('ALL');

  // Breakdown by Payment Method
  const methodBreakdown = useMemo(() => {
    const stats: Record<string, { count: number; total: number }> = {
      TUNAI_KASIR: { count: 0, total: 0 },
      QRIS: { count: 0, total: 0 },
      VA_BCA: { count: 0, total: 0 },
      VA_MANDIRI: { count: 0, total: 0 },
      VA_BRI: { count: 0, total: 0 },
      VA_BNI: { count: 0, total: 0 },
      VA_BSI: { count: 0, total: 0 },
    };

    paymentRecords.forEach(p => {
      const method = p.paymentMethod || 'TUNAI_KASIR';
      if (!stats[method]) stats[method] = { count: 0, total: 0 };
      stats[method].count += 1;
      stats[method].total += p.amount;
    });

    return stats;
  }, [paymentRecords]);

  // Breakdown by Fee Category
  const categoryBreakdown = useMemo(() => {
    return feeCategories.map(cat => {
      const catInvoices = invoices.filter(i => i.feeCategoryId === cat.id);
      const totalBilled = catInvoices.reduce((s, i) => s + i.finalAmount, 0);
      const totalCollected = catInvoices.reduce((s, i) => s + (i.paidAmount || 0), 0);
      const totalUnpaid = totalBilled - totalCollected;

      return {
        ...cat,
        totalInvoices: catInvoices.length,
        totalBilled,
        totalCollected,
        totalUnpaid,
        percent: totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0,
      };
    });
  }, [feeCategories, invoices]);

  // Outstanding Debtors List
  const overdueDebtors = useMemo(() => {
    return invoices
      .filter(i => i.status === 'OVERDUE' || i.status === 'UNPAID')
      .map(inv => {
        const student = students.find(s => s.id === inv.studentId);
        return {
          invoice: inv,
          student,
        };
      });
  }, [invoices, students]);

  const totalAllCollected = paymentRecords.reduce((sum, p) => sum + p.amount, 0);
  const totalAllBilled = invoices.reduce((sum, i) => sum + i.finalAmount, 0);
  const totalAllUnpaid = totalAllBilled - totalAllCollected;
  const overallPercentage = totalAllBilled > 0 ? Math.round((totalAllCollected / totalAllBilled) * 100) : 0;

  // Export Comprehensive Excel (.xlsx) Report with Multiple Sheets
  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();

    // --- SHEET 1: RINGKASAN EKSEKUTIF KAS & KEUANGAN ---
    const summaryHeaderRows = [
      ['LAPORAN REKAPITULASI KEUANGAN & KAS SEKOLAH'],
      [schoolProfile.name],
      [`NPSN: ${schoolProfile.npsn} • Tahun Ajaran: ${schoolProfile.academicYearActive}`],
      [`Tanggal Laporan Dicetak: ${new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}`],
      [],
      ['RINGKASAN UTAMA KEUANGAN', 'NOMINAL (RP)', 'KETERANGAN'],
      ['Total Kas Diterima (Lunas)', totalAllCollected, 'Dana masuk via Kasir, QRIS & Virtual Account'],
      ['Total Tagihan Diterbitkan', totalAllBilled, 'Akumulasi seluruh kewajiban biaya pendidikan'],
      ['Sisa Piutang / Tunggakan', totalAllUnpaid, 'Tagihan belum bayar & lewat jatuh tempo'],
      ['Persentase Pelunasan Global', `${overallPercentage}%`, 'Rasio penerimaan kas'],
      [],
      ['REKAPITULASI PENERIMAAN PER SALURAN PEMBAYARAN'],
      ['Metode Pembayaran', 'Jumlah Transaksi', 'Total Nominal Diterima (Rp)'],
      ['Kasir Tunai / Pos Sekolah', methodBreakdown.TUNAI_KASIR?.count || 0, methodBreakdown.TUNAI_KASIR?.total || 0],
      ['QRIS Interaktif (Semua E-Wallet/Bank)', methodBreakdown.QRIS?.count || 0, methodBreakdown.QRIS?.total || 0],
      ['Virtual Account BCA', methodBreakdown.VA_BCA?.count || 0, methodBreakdown.VA_BCA?.total || 0],
      ['Virtual Account Mandiri', methodBreakdown.VA_MANDIRI?.count || 0, methodBreakdown.VA_MANDIRI?.total || 0],
      ['Virtual Account BRI', methodBreakdown.VA_BRI?.count || 0, methodBreakdown.VA_BRI?.total || 0],
      ['Virtual Account BNI', methodBreakdown.VA_BNI?.count || 0, methodBreakdown.VA_BNI?.total || 0],
      [],
      ['REKAPITULASI PENERIMAAN PER KATEGORI POS BIAYA'],
      ['Kode Pos', 'Nama Kategori Biaya', 'Total Tagihan (Rp)', 'Kas Masuk (Rp)', 'Sisa Piutang (Rp)', 'Persen (%)'],
      ...categoryBreakdown.map(c => [
        c.code,
        c.name,
        c.totalBilled,
        c.totalCollected,
        c.totalUnpaid,
        `${c.percent}%`,
      ]),
    ];

    const wsSummary = XLSX.utils.aoa_to_sheet(summaryHeaderRows);
    wsSummary['!cols'] = [
      { wch: 38 },
      { wch: 26 },
      { wch: 42 },
      { wch: 22 },
      { wch: 22 },
      { wch: 14 },
    ];
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan Kas');

    // --- SHEET 2: RINCIAN KUITANSI & BUKU KAS MASUK ---
    const receiptsData = paymentRecords.map((p, idx) => {
      const invoice = invoices.find(i => i.id === p.invoiceId);
      const student = students.find(s => s.id === p.studentId);
      return {
        'No': idx + 1,
        'No Kuitansi': p.receiptNumber,
        'Tanggal & Jam Bayar': p.paidAt,
        'NISN': student?.nisn || '-',
        'NIS': student?.nis || '-',
        'Nama Siswa': student?.name || '-',
        'Kelas': student?.className || '-',
        'Nama Wali Murid': student?.parentName || '-',
        'No WhatsApp Ortu': student?.parentWhatsapp || '-',
        'Uraian Tagihan': invoice?.title || '-',
        'Periode': invoice?.period || '-',
        'Nominal Diterima (Rp)': p.amount,
        'Metode Pembayaran': p.paymentMethod,
        'Kasir / Petugas': p.cashierName,
        'Catatan': p.notes || '-',
      };
    });

    const wsReceipts = XLSX.utils.json_to_sheet(receiptsData);
    wsReceipts['!cols'] = [
      { wch: 6 },
      { wch: 18 },
      { wch: 20 },
      { wch: 14 },
      { wch: 12 },
      { wch: 26 },
      { wch: 12 },
      { wch: 24 },
      { wch: 18 },
      { wch: 28 },
      { wch: 16 },
      { wch: 22 },
      { wch: 18 },
      { wch: 24 },
      { wch: 30 },
    ];
    XLSX.utils.book_append_sheet(wb, wsReceipts, 'Rincian Kuitansi Masuk');

    // --- SHEET 3: DAFTAR TAGIHAN & PIUTANG SISWA ---
    const invoicesData = invoices.map((inv, idx) => {
      const student = students.find(s => s.id === inv.studentId);
      const sisaTunggakan = inv.finalAmount - (inv.paidAmount || 0);
      return {
        'No': idx + 1,
        'No Invoice': inv.id,
        'NISN': student?.nisn || '-',
        'NIS': student?.nis || '-',
        'Nama Siswa': student?.name || '-',
        'Kelas': student?.className || '-',
        'Wali Murid': student?.parentName || '-',
        'No WhatsApp': student?.parentWhatsapp || '-',
        'Uraian Tagihan': inv.title,
        'Periode': inv.period,
        'Batas Jatuh Tempo': inv.dueDate,
        'Nominal Tagihan (Rp)': inv.amount,
        'Diskon Beasiswa (Rp)': inv.discountAmount || 0,
        'Total Akhir (Rp)': inv.finalAmount,
        'Sudah Dibayar (Rp)': inv.paidAmount || 0,
        'Sisa Tunggakan (Rp)': sisaTunggakan > 0 ? sisaTunggakan : 0,
        'Status': inv.status === 'PAID' ? 'LUNAS' : inv.status === 'OVERDUE' ? 'TERTUNGGAK' : 'BELUM BAYAR',
      };
    });

    const wsInvoices = XLSX.utils.json_to_sheet(invoicesData);
    wsInvoices['!cols'] = [
      { wch: 6 },
      { wch: 16 },
      { wch: 14 },
      { wch: 12 },
      { wch: 26 },
      { wch: 12 },
      { wch: 24 },
      { wch: 18 },
      { wch: 28 },
      { wch: 16 },
      { wch: 16 },
      { wch: 20 },
      { wch: 20 },
      { wch: 20 },
      { wch: 20 },
      { wch: 20 },
      { wch: 16 },
    ];
    XLSX.utils.book_append_sheet(wb, wsInvoices, 'Daftar Tagihan & Piutang');

    // Generate and Download Excel File
    const fileName = `Laporan_Keuangan_${schoolProfile.name.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.xlsx`;
    XLSX.writeFile(wb, fileName);

    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.6 },
    });
  };

  // Export CSV Helper (Alternative)
  const handleExportCSV = () => {
    const headers = 'No,No_Kuitansi,Tanggal,Nama_Siswa,Kelas,Nama_Wali,No_WA,Kategori,Nominal,Metode_Bayar,Petugas\n';
    const rows = paymentRecords.map((p, idx) => {
      const invoice = invoices.find(i => i.id === p.invoiceId);
      const student = students.find(s => s.id === p.studentId);
      return `${idx + 1},"${p.receiptNumber}","${p.paidAt}","${student?.name || ''}","${student?.className || ''}","${student?.parentName || ''}","${student?.parentWhatsapp || ''}","${invoice?.title || ''}",${p.amount},"${p.paymentMethod}","${p.cashierName}"`;
    }).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Rekap_Penerimaan_SPP_${schoolProfile.name.replace(/\s+/g, '_')}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 text-[10px] font-black tracking-wider uppercase border border-indigo-500/30">
              Financial Audit & Ledger
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight flex items-center gap-2.5">
            <PieChart className="w-6 h-6 text-indigo-400" />
            <span>Laporan Keuangan & Rekapitulasi Kas</span>
          </h2>
          <p className="text-xs text-zinc-400 font-medium">
            Ringkasan kas masuk berdasarkan kanal pembayaran, kategori tagihan, dan daftar piutang siswa.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => {
              downloadBackupFile('FINANCIAL_ONLY', `EduPay_Backup_Financial_${schoolProfile.name.replace(/\s+/g, '_')}_${Date.now()}.json`);
              confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-xl hover:shadow-blue-600/30 transition-all cursor-pointer"
            title="Unduh berkas cadangan data sistem EduPay (.json)"
          >
            <Database className="w-4 h-4" />
            <span>Backup Data (.JSON)</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-xl hover:shadow-emerald-600/30 transition-all cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Ekspor Excel (.xlsx)</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
            title="Ekspor format CSV sederhana"
          >
            <Download className="w-4 h-4 text-zinc-400" />
            <span>CSV</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
            title="Cetak format kertas"
          >
            <Printer className="w-4 h-4 text-zinc-400" />
            <span className="hidden sm:inline">Cetak</span>
          </button>
        </div>
      </div>

      {/* Payment Channel Breakdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* QRIS */}
        <div className="bg-[#141414] p-5 rounded-3xl border border-zinc-800 shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black text-zinc-400 uppercase tracking-wider">QRIS Dinamis</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <QrCode className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black font-mono text-white tracking-tight">
            {formatRupiah(methodBreakdown.QRIS?.total || 0)}
          </div>
          <p className="text-[11px] text-zinc-400 mt-1.5 font-medium">
            {methodBreakdown.QRIS?.count || 0} Transaksi Berhasil
          </p>
        </div>

        {/* VA BCA & Mandiri */}
        <div className="bg-[#141414] p-5 rounded-3xl border border-zinc-800 shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black text-zinc-400 uppercase tracking-wider">Virtual Account</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Building className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black font-mono text-white tracking-tight">
            {formatRupiah((methodBreakdown.VA_BCA?.total || 0) + (methodBreakdown.VA_MANDIRI?.total || 0))}
          </div>
          <p className="text-[11px] text-zinc-400 mt-1.5 font-medium">
            {(methodBreakdown.VA_BCA?.count || 0) + (methodBreakdown.VA_MANDIRI?.count || 0)} Transaksi Otomatis
          </p>
        </div>

        {/* Tunai Kasir */}
        <div className="bg-[#141414] p-5 rounded-3xl border border-zinc-800 shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black text-zinc-400 uppercase tracking-wider">Tunai Loket TU</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black font-mono text-white tracking-tight">
            {formatRupiah(methodBreakdown.TUNAI_KASIR?.total || 0)}
          </div>
          <p className="text-[11px] text-zinc-400 mt-1.5 font-medium">
            {methodBreakdown.TUNAI_KASIR?.count || 0} Pembayaran Kasir
          </p>
        </div>

        {/* Total Keseluruhan */}
        <div className="bg-gradient-to-br from-indigo-950/80 to-zinc-950 p-5 rounded-3xl border border-indigo-900/50 shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black text-indigo-300 uppercase tracking-wider">Total Kas Masuk</span>
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black font-mono text-emerald-400 tracking-tight">
            {formatRupiah(totalAllCollected)}
          </div>
          <p className="text-[11px] text-zinc-400 mt-1.5 font-medium">
            {paymentRecords.length} Total Kuitansi Terbit
          </p>
        </div>
      </div>

      {/* Category Inflow Summary Table */}
      <div className="bg-[#141414] rounded-3xl border border-zinc-800 shadow-xl p-6 space-y-4">
        <h3 className="text-sm font-black text-white uppercase tracking-wider">
          Rekapitulasi Penerimaan per Kategori Tagihan
        </h3>

        <div className="overflow-x-auto border border-zinc-800 rounded-2xl">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-900/90 text-zinc-400 font-black border-b border-zinc-800 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-3.5">Jenis Tagihan</th>
                <th className="p-3.5 text-right">Total Ditagihkan</th>
                <th className="p-3.5 text-right">Kas Diterima</th>
                <th className="p-3.5 text-right">Sisa Piutang</th>
                <th className="p-3.5 text-center">Persentase</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {categoryBreakdown.map(cat => (
                <tr key={cat.id} className="hover:bg-zinc-900/50">
                  <td className="p-3.5 font-bold text-white">{cat.name}</td>
                  <td className="p-3.5 text-right font-mono text-zinc-400">
                    {formatRupiah(cat.totalBilled)}
                  </td>
                  <td className="p-3.5 text-right font-mono font-black text-emerald-400">
                    {formatRupiah(cat.totalCollected)}
                  </td>
                  <td className="p-3.5 text-right font-mono text-rose-400">
                    {formatRupiah(cat.totalUnpaid)}
                  </td>
                  <td className="p-3.5 text-center">
                    <div className="flex items-center justify-center gap-2.5">
                      <div className="w-20 bg-zinc-800 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-indigo-500 h-2 rounded-full"
                          style={{ width: `${cat.percent}%` }}
                        ></div>
                      </div>
                      <span className="font-mono font-black text-[11px] text-white">
                        {cat.percent}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Outstanding Debtor Table */}
      <div className="bg-[#141414] rounded-3xl border border-zinc-800 shadow-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-wider">
              Daftar Tagihan Belum Lunas & Menunggak
            </h3>
            <p className="text-xs text-zinc-400 font-medium">Daftar peserta didik yang memiliki kewajiban aktif</p>
          </div>
          <span className="text-xs font-black text-rose-300 bg-rose-500/20 px-3 py-1 rounded-xl border border-rose-500/30 uppercase tracking-wider">
            {overdueDebtors.length} Tagihan Tertunggak
          </span>
        </div>

        <div className="overflow-x-auto border border-zinc-800 rounded-2xl">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-900/90 text-zinc-400 font-black border-b border-zinc-800 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-3.5">Nama Siswa</th>
                <th className="p-3.5">Kelas</th>
                <th className="p-3.5">Wali Murid</th>
                <th className="p-3.5">WhatsApp Ortu</th>
                <th className="p-3.5">Uraian Tagihan</th>
                <th className="p-3.5">Jatuh Tempo</th>
                <th className="p-3.5 text-right">Nominal Tunggakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {overdueDebtors.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-zinc-500 font-medium">
                    Tidak ada tunggakan pembayaran.
                  </td>
                </tr>
              ) : (
                overdueDebtors.map(({ invoice, student }) => (
                  <tr key={invoice.id} className="hover:bg-zinc-900/50">
                    <td className="p-3.5 font-bold text-white">{student?.name}</td>
                    <td className="p-3.5 text-zinc-400">{student?.className}</td>
                    <td className="p-3.5 text-zinc-300">{student?.parentName}</td>
                    <td className="p-3.5 font-mono text-emerald-400">{student?.parentWhatsapp}</td>
                    <td className="p-3.5 font-medium text-zinc-200">{invoice.title}</td>
                    <td className="p-3.5 text-rose-400 font-bold">
                      {formatTanggalIndo(invoice.dueDate)}
                    </td>
                    <td className="p-3.5 text-right font-mono font-black text-white">
                      {formatRupiah(invoice.finalAmount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
