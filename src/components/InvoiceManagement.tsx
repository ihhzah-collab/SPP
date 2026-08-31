import React, { useState, useMemo } from 'react';
import { useSchool } from '../context/SchoolContext';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  Download,
  Eye,
  FileCheck2,
  FilePlus,
  Filter,
  Layers,
  MessageSquare,
  MessageSquareText,
  Plus,
  Search,
  Send,
  Share2,
  Trash2,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  formatRupiah,
  formatTanggalIndo,
  generateWhatsAppLink,
} from '../utils/formatters';
import { InvoiceStatus, NotificationTrigger } from '../types';

export const InvoiceManagement: React.FC = () => {
  const {
    invoices,
    students,
    classes,
    feeCategories,
    bulkGenerateInvoices,
    createSingleInvoice,
    deleteInvoice,
    sendNotification,
    openReceiptModal,
    openPhoneSimulator,
    setActiveAdminTab,
  } = useSchool();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  // Selected Invoices for Bulk Action
  const [selectedInvoiceIds, setSelectedInvoiceIds] = useState<string[]>([]);

  // Modals
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [isSingleModalOpen, setIsSingleModalOpen] = useState(false);
  const [bulkSuccessInfo, setBulkSuccessInfo] = useState<string | null>(null);

  // Bulk Generator Form State
  const [bulkCategory, setBulkCategory] = useState(feeCategories[0]?.id || '');
  const [bulkTargetClasses, setBulkTargetClasses] = useState<string[]>(['ALL']);
  const [bulkPeriod, setBulkPeriod] = useState('September 2026');
  const [bulkDueDate, setBulkDueDate] = useState('2026-09-10');
  const [bulkCustomAmount, setBulkCustomAmount] = useState<number>(feeCategories[0]?.defaultAmount || 650000);

  // Single Generator Form State
  const [singleStudentId, setSingleStudentId] = useState(students[0]?.id || '');
  const [singleCategoryId, setSingleCategoryId] = useState(feeCategories[0]?.id || '');
  const [singleTitle, setSingleTitle] = useState('');
  const [singlePeriod, setSinglePeriod] = useState('September 2026');
  const [singleAmount, setSingleAmount] = useState<number>(650000);
  const [singleDueDate, setSingleDueDate] = useState('2026-09-10');

  // Unique Classes list
  const availableClasses = useMemo(() => {
    const fromClasses = classes.map(c => c.name);
    const fromStudents = students.map(s => s.className);
    return Array.from(new Set([...fromClasses, ...fromStudents])).sort();
  }, [classes, students]);

  // Filtered Invoices
  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => {
      const student = students.find(s => s.id === inv.studentId);
      if (!student) return false;

      // Search Query
      const query = searchQuery.toLowerCase();
      const matchSearch =
        student.name.toLowerCase().includes(query) ||
        student.nisn.includes(query) ||
        student.nis.includes(query) ||
        inv.invoiceNumber.toLowerCase().includes(query) ||
        inv.title.toLowerCase().includes(query) ||
        student.parentName.toLowerCase().includes(query);

      if (!matchSearch) return false;

      // Class Filter
      if (selectedClass !== 'ALL' && student.className !== selectedClass) return false;

      // Category Filter
      if (selectedCategory !== 'ALL' && inv.feeCategoryId !== selectedCategory) return false;

      // Status Filter
      if (selectedStatus !== 'ALL' && inv.status !== selectedStatus) return false;

      return true;
    });
  }, [invoices, students, searchQuery, selectedClass, selectedCategory, selectedStatus]);

  // Handle Bulk Generation
  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = bulkGenerateInvoices({
      targetClasses: bulkTargetClasses,
      feeCategoryId: bulkCategory,
      period: bulkPeriod,
      dueDate: bulkDueDate,
      customAmount: Number(bulkCustomAmount),
    });

    setIsBulkModalOpen(false);
    setBulkSuccessInfo(
      `Berhasil men-generate ${result.createdCount} tagihan massal (${formatRupiah(result.totalNominal)}) dan mengirimkan notifikasi otomatis ke WhatsApp seluruh orang tua murid!`
    );
    setTimeout(() => setBulkSuccessInfo(null), 6000);
  };

  // Handle Single Invoice Submit
  const handleSingleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createSingleInvoice({
      studentId: singleStudentId,
      feeCategoryId: singleCategoryId,
      title: singleTitle,
      period: singlePeriod,
      amount: Number(singleAmount),
      dueDate: singleDueDate,
    });
    setIsSingleModalOpen(false);
    setBulkSuccessInfo('Tagihan berhasil dibuat dan notifikasi pengingat otomatis dikirim ke wali murid.');
    setTimeout(() => setBulkSuccessInfo(null), 5000);
  };

  // Select All Checkbox
  const handleSelectAll = () => {
    if (selectedInvoiceIds.length === filteredInvoices.length) {
      setSelectedInvoiceIds([]);
    } else {
      setSelectedInvoiceIds(filteredInvoices.map(inv => inv.id));
    }
  };

  // Send Bulk WA to Selected
  const handleSendSelectedWA = () => {
    if (selectedInvoiceIds.length === 0) return;
    let sentCount = 0;
    selectedInvoiceIds.forEach((invId, idx) => {
      setTimeout(() => {
        sendNotification({
          invoiceId: invId,
          triggerType: 'MANUAL_BLAST',
          channel: 'WHATSAPP',
        });
      }, idx * 100);
      sentCount++;
    });
    setBulkSuccessInfo(`Berhasil mengirimkan ${sentCount} pesan pengingat ke WhatsApp orang tua yang dipilih.`);
    setSelectedInvoiceIds([]);
    setTimeout(() => setBulkSuccessInfo(null), 5000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner Alert */}
      {bulkSuccessInfo && (
        <div className="bg-emerald-950/90 border border-emerald-500/50 text-emerald-200 px-5 py-4 rounded-2xl flex items-center justify-between shadow-xl animate-in fade-in">
          <div className="flex items-center gap-3 text-sm font-bold">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{bulkSuccessInfo}</span>
          </div>
          <button
            onClick={() => setBulkSuccessInfo(null)}
            className="text-emerald-400 hover:text-white text-xs font-black uppercase tracking-wider px-2.5 py-1 bg-emerald-900/60 rounded-lg cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Header & Main Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 text-[10px] font-black tracking-wider uppercase border border-indigo-500/30">
              Billing Ledger
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight">Manajemen Tagihan & Invoice Sekolah</h2>
          <p className="text-xs text-zinc-400 font-medium">
            Terbitkan tagihan SPP, biaya pengembangan, dan kelola status pembayaran seluruh siswa secara tersentralisasi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={() => setIsSingleModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-black uppercase tracking-wider rounded-xl border border-zinc-700 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-zinc-300" />
            <span>Buat Tagihan Siswa</span>
          </button>

          <button
            onClick={() => setIsBulkModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-lg shadow-indigo-600/20 transition-all cursor-pointer"
          >
            <Layers className="w-4 h-4" />
            <span>Generate Tagihan Massal</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-[#141414] p-5 rounded-3xl border border-zinc-800 shadow-xl space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari Siswa, NISN, Ortu, No Inv..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-white placeholder:text-zinc-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-hidden font-medium"
            />
          </div>

          {/* Class Filter */}
          <div>
            <select
              value={selectedClass}
              onChange={e => setSelectedClass(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-hidden font-bold"
            >
              <option value="ALL">Semua Kelas ({availableClasses.length} Kelas)</option>
              {availableClasses.map(cls => (
                <option key={cls} value={cls}>
                  Kelas {cls}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-hidden font-bold"
            >
              <option value="ALL">Semua Jenis Tagihan</option>
              {feeCategories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-hidden font-bold"
            >
              <option value="ALL">Semua Status Tagihan</option>
              <option value="UNPAID">Belum Dibayar</option>
              <option value="OVERDUE">Menunggak (Lewat Jatuh Tempo)</option>
              <option value="PAID">Lunas</option>
            </select>
          </div>
        </div>

        {/* Selected Items Batch Actions */}
        {selectedInvoiceIds.length > 0 && (
          <div className="flex items-center justify-between bg-indigo-950/60 border border-indigo-500/40 p-3 rounded-2xl text-xs animate-in fade-in">
            <span className="font-black text-indigo-200 uppercase tracking-wider">
              {selectedInvoiceIds.length} Tagihan Terpilih
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleSendSelectedWA}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase tracking-wider rounded-xl shadow-lg transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Blast Pengingat WA Terpilih</span>
              </button>
              <button
                onClick={() => setSelectedInvoiceIds([])}
                className="px-3 py-2 text-zinc-400 hover:text-white font-bold cursor-pointer"
              >
                Batal
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Invoices Data Table */}
      <div className="bg-[#141414] rounded-3xl border border-zinc-800 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-900/90 text-zinc-400 font-black border-b border-zinc-800 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4 w-12 text-center">
                  <input
                    type="checkbox"
                    checked={filteredInvoices.length > 0 && selectedInvoiceIds.length === filteredInvoices.length}
                    onChange={handleSelectAll}
                    className="rounded-sm bg-zinc-800 border-zinc-700 text-indigo-500 focus:ring-indigo-500"
                  />
                </th>
                <th className="p-4">No. Invoice & Tagihan</th>
                <th className="p-4">Siswa & Wali Murid</th>
                <th className="p-4">Periode & Jatuh Tempo</th>
                <th className="p-4 text-right">Nominal Tagihan</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-center">Aksi / Notifikasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-850">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-zinc-500">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 text-zinc-600" />
                    Tidak ada data tagihan yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map(inv => {
                  const student = students.find(s => s.id === inv.studentId);
                  const isPaid = inv.status === 'PAID';
                  const isOverdue = inv.status === 'OVERDUE';
                  const isSelected = selectedInvoiceIds.includes(inv.id);

                  return (
                    <tr
                      key={inv.id}
                      className={`hover:bg-zinc-900/60 transition-colors ${
                        isSelected ? 'bg-indigo-950/30' : ''
                      }`}
                    >
                      <td className="p-4 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {
                            setSelectedInvoiceIds(prev =>
                              prev.includes(inv.id) ? prev.filter(id => id !== inv.id) : [...prev, inv.id]
                            );
                          }}
                          className="rounded-sm bg-zinc-800 border-zinc-700 text-indigo-500 focus:ring-indigo-500"
                        />
                      </td>

                      {/* Invoice & Title */}
                      <td className="p-4">
                        <div className="font-mono text-[11px] text-zinc-400">{inv.invoiceNumber}</div>
                        <div className="font-bold text-white text-xs mt-0.5">{inv.title}</div>
                        {inv.virtualAccount && (
                          <div className="text-[10px] text-zinc-500 font-mono mt-0.5">
                            VA: {inv.virtualAccount}
                          </div>
                        )}
                      </td>

                      {/* Student & Parent Info */}
                      <td className="p-4">
                        <div className="font-bold text-white">{student?.name}</div>
                        <div className="text-[11px] text-zinc-400">
                          {student?.className} • Ortu: {student?.parentName}
                        </div>
                        <div className="text-[10px] text-emerald-400 font-mono">
                          WA: {student?.parentWhatsapp}
                        </div>
                      </td>

                      {/* Period & Due Date */}
                      <td className="p-4">
                        <div className="font-bold text-zinc-200">{inv.period}</div>
                        <div className="text-[11px] text-zinc-400 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3 text-zinc-500" />
                          <span>Jt: {formatTanggalIndo(inv.dueDate)}</span>
                        </div>
                      </td>

                      {/* Amount */}
                      <td className="p-4 text-right">
                        <div className="font-black font-mono text-white text-xs">
                          {formatRupiah(inv.finalAmount)}
                        </div>
                        {inv.discountAmount > 0 && (
                          <div className="text-[10px] text-emerald-400 font-medium">
                            Diskon: -{formatRupiah(inv.discountAmount)}
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="p-4 text-center">
                        {isPaid ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" /> LUNAS
                          </span>
                        ) : inv.status === 'PARTIAL' || (inv.paidAmount && inv.paidAmount > 0) ? (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                              <Clock className="w-3 h-3 text-indigo-400" /> ANGSURAN
                            </span>
                            <div className="text-[10px] font-mono text-zinc-400">
                              Sisa: {formatRupiah(inv.finalAmount - (inv.paidAmount || 0))}
                            </div>
                          </div>
                        ) : isOverdue ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/30">
                            <AlertCircle className="w-3 h-3 text-rose-400" /> MENUNGGAK
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            <Clock className="w-3 h-3 text-amber-400" /> BELUM BAYAR
                          </span>
                        )}
                      </td>

                      {/* Action Buttons */}
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {isPaid ? (
                            <button
                              onClick={() => openReceiptModal(inv.id)}
                              className="flex items-center gap-1 px-3 py-1.5 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 font-black uppercase text-[10px] tracking-wider rounded-xl transition-all cursor-pointer"
                              title="Lihat Kuitansi Resmi"
                            >
                              <FileCheck2 className="w-3.5 h-3.5" />
                              <span>Kuitansi</span>
                            </button>
                          ) : inv.status === 'PARTIAL' || (inv.paidAmount && inv.paidAmount > 0) ? (
                            <>
                              <button
                                onClick={() => openReceiptModal(inv.id)}
                                className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 font-black uppercase text-[10px] tracking-wider rounded-xl transition-all cursor-pointer"
                                title="Lihat Kuitansi Angsuran"
                              >
                                <FileCheck2 className="w-3.5 h-3.5" />
                                <span>Kuitansi</span>
                              </button>
                              <button
                                onClick={() => setActiveAdminTab('POS')}
                                className="flex items-center gap-1 px-2.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase text-[10px] tracking-wider rounded-xl transition-all cursor-pointer"
                                title="Lanjutkan Angsuran di Kasir"
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                                <span>Angsur</span>
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => setActiveAdminTab('POS')}
                                className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase text-[10px] tracking-wider rounded-xl transition-all cursor-pointer"
                                title="Bayar di Kasir"
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                                <span>Bayar</span>
                              </button>

                              {/* WhatsApp Reminder Button with Phone Simulator */}
                              <button
                                onClick={() => {
                                  const log = sendNotification({
                                    invoiceId: inv.id,
                                    triggerType: isOverdue ? 'AUTO_OVERDUE' : 'AUTO_H3',
                                    channel: 'WHATSAPP',
                                  });
                                  openPhoneSimulator(log);
                                }}
                                className="p-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 rounded-xl border border-emerald-500/30 transition-all cursor-pointer"
                                title="Kirim / Preview Pesan Pengingat WhatsApp"
                              >
                                <MessageSquareText className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}

                          <button
                            onClick={() => {
                              if (confirm(`Yakin ingin menghapus tagihan ${inv.invoiceNumber}?`)) {
                                deleteInvoice(inv.id);
                              }
                            }}
                            className="p-2 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/20 rounded-xl transition-all cursor-pointer"
                            title="Hapus Tagihan"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Summary */}
        <div className="bg-zinc-900/90 px-6 py-4 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
          <span>Menampilkan <strong className="text-white font-mono">{filteredInvoices.length}</strong> dari total <strong className="text-white font-mono">{invoices.length}</strong> tagihan</span>
          <div className="flex items-center gap-6">
            <span className="font-bold text-emerald-400">
              Lunas: {filteredInvoices.filter(i => i.status === 'PAID').length}
            </span>
            <span className="font-bold text-rose-400">
              Menunggak: {filteredInvoices.filter(i => i.status === 'OVERDUE').length}
            </span>
          </div>
        </div>
      </div>

      {/* Modal: Bulk Generate Invoices */}
      {isBulkModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161616] rounded-3xl shadow-2xl border border-zinc-800 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-gradient-to-r from-zinc-900 to-black text-white px-6 py-5 flex items-center justify-between border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                  <Layers className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-black uppercase tracking-tight">Generate Tagihan Massal & Kirim Notifikasi</h3>
              </div>
              <button
                onClick={() => setIsBulkModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBulkSubmit} className="p-6 space-y-4 text-xs">
              {/* Fee Category */}
              <div>
                <label className="block text-zinc-300 font-bold uppercase tracking-wider mb-1.5">Jenis Tagihan / Biaya</label>
                <select
                  value={bulkCategory}
                  onChange={e => {
                    setBulkCategory(e.target.value);
                    const cat = feeCategories.find(c => c.id === e.target.value);
                    if (cat) setBulkCustomAmount(cat.defaultAmount);
                  }}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-750 rounded-xl text-white font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                >
                  {feeCategories.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} (Standar: {formatRupiah(c.defaultAmount)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Target Class Selection */}
              <div>
                <label className="block text-zinc-300 font-bold uppercase tracking-wider mb-1.5">Target Kelas Siswa</label>
                <div className="grid grid-cols-2 gap-2 bg-zinc-900 p-3.5 rounded-2xl border border-zinc-800">
                  <label className="flex items-center gap-2 font-bold text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bulkTargetClasses.includes('ALL')}
                      onChange={e => {
                        if (e.target.checked) setBulkTargetClasses(['ALL']);
                        else setBulkTargetClasses([]);
                      }}
                      className="rounded-sm bg-zinc-800 border-zinc-700 text-indigo-500"
                    />
                    <span>Semua Siswa Aktif</span>
                  </label>
                  {availableClasses.map(cls => (
                    <label key={cls} className="flex items-center gap-2 text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={bulkTargetClasses.includes(cls)}
                        disabled={bulkTargetClasses.includes('ALL')}
                        onChange={e => {
                          if (e.target.checked) {
                            setBulkTargetClasses(prev => [...prev.filter(c => c !== 'ALL'), cls]);
                          } else {
                            setBulkTargetClasses(prev => prev.filter(c => c !== cls));
                          }
                        }}
                        className="rounded-sm bg-zinc-800 border-zinc-700 text-indigo-500"
                      />
                      <span>Kelas {cls}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Period & Amount */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-300 font-bold uppercase tracking-wider mb-1.5">Periode Tagihan</label>
                  <input
                    type="text"
                    value={bulkPeriod}
                    onChange={e => setBulkPeriod(e.target.value)}
                    placeholder="misal: September 2026"
                    required
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-750 rounded-xl text-white font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 font-bold uppercase tracking-wider mb-1.5">Nominal per Siswa (Rp)</label>
                  <input
                    type="number"
                    value={bulkCustomAmount}
                    onChange={e => setBulkCustomAmount(Number(e.target.value))}
                    required
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-750 rounded-xl text-white font-mono font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-zinc-300 font-bold uppercase tracking-wider mb-1.5">Tanggal Jatuh Tempo Pembayaran</label>
                <input
                  type="date"
                  value={bulkDueDate}
                  onChange={e => setBulkDueDate(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-750 rounded-xl text-white font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                />
              </div>

              {/* Notification Notice */}
              <div className="bg-emerald-950/50 border border-emerald-500/40 rounded-2xl p-4 flex items-start gap-3 text-emerald-200">
                <Send className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed text-xs">
                  Sistem akan otomatis menghitung potongan beasiswa masing-masing siswa dan menjadwalkan notifikasi pesan WhatsApp tagihan baru (H-7) ke nomor orang tua.
                </p>
              </div>

              <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsBulkModalOpen(false)}
                  className="px-4 py-2.5 text-zinc-400 hover:text-white font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-wider rounded-xl shadow-lg transition-all cursor-pointer"
                >
                  Generate & Kirim Notifikasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Single Invoice Generator */}
      {isSingleModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161616] rounded-3xl shadow-2xl border border-zinc-800 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-gradient-to-r from-zinc-900 to-black text-white px-6 py-5 flex items-center justify-between border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                  <Plus className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-black uppercase tracking-tight">Buat Tagihan Perorangan</h3>
              </div>
              <button
                onClick={() => setIsSingleModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSingleSubmit} className="p-6 space-y-4 text-xs">
              {/* Select Student */}
              <div>
                <label className="block text-zinc-300 font-bold uppercase tracking-wider mb-1.5">Pilih Siswa</label>
                <select
                  value={singleStudentId}
                  onChange={e => setSingleStudentId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-750 rounded-xl text-white font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.className}) - Ortu: {s.parentName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Fee Category */}
              <div>
                <label className="block text-zinc-300 font-bold uppercase tracking-wider mb-1.5">Kategori Tagihan</label>
                <select
                  value={singleCategoryId}
                  onChange={e => {
                    setSingleCategoryId(e.target.value);
                    const cat = feeCategories.find(c => c.id === e.target.value);
                    if (cat) setSingleAmount(cat.defaultAmount);
                  }}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-750 rounded-xl text-white font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                >
                  {feeCategories.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Title & Period */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-300 font-bold uppercase tracking-wider mb-1.5">Judul Khusus (Opsional)</label>
                  <input
                    type="text"
                    value={singleTitle}
                    onChange={e => setSingleTitle(e.target.value)}
                    placeholder="misal: SPP Tambahan"
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-750 rounded-xl text-white font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-bold uppercase tracking-wider mb-1.5">Periode</label>
                  <input
                    type="text"
                    value={singlePeriod}
                    onChange={e => setSinglePeriod(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-750 rounded-xl text-white font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Amount & Due Date */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-300 font-bold uppercase tracking-wider mb-1.5">Nominal (Rp)</label>
                  <input
                    type="number"
                    value={singleAmount}
                    onChange={e => setSingleAmount(Number(e.target.value))}
                    required
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-750 rounded-xl text-white font-mono font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-bold uppercase tracking-wider mb-1.5">Jatuh Tempo</label>
                  <input
                    type="date"
                    value={singleDueDate}
                    onChange={e => setSingleDueDate(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-750 rounded-xl text-white font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsSingleModalOpen(false)}
                  className="px-4 py-2.5 text-zinc-400 hover:text-white font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-wider rounded-xl shadow-lg transition-all cursor-pointer"
                >
                  Simpan & Terbitkan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
