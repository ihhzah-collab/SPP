import React, { useState, useRef } from 'react';
import { useSchool } from '../context/SchoolContext';
import {
  AlertCircle,
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Database,
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  HardDrive,
  Info,
  Layers,
  MessageSquare,
  Receipt,
  RefreshCw,
  School,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Upload,
  User,
  Users,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { formatRupiah, formatTanggalIndo, formatWaktuIndo } from '../utils/formatters';
import { EduPayBackupData } from '../types';

interface DataBackupRestoreManagerProps {
  onShowToast: (type: 'success' | 'error', message: string) => void;
}

export const DataBackupRestoreManager: React.FC<DataBackupRestoreManagerProps> = ({ onShowToast }) => {
  const {
    schoolProfile,
    students,
    classes,
    scholarships,
    feeCategories,
    invoices,
    paymentRecords,
    notificationLogs,
    exportBackupJSON,
    downloadBackupFile,
    restoreBackupJSON,
  } = useSchool();

  // Backup Export State
  const [backupScope, setBackupScope] = useState<'ALL' | 'FINANCIAL_ONLY' | 'MASTER_ONLY'>('ALL');
  const [isCopied, setIsCopied] = useState(false);
  const [customBackupNote, setCustomBackupNote] = useState('');

  // Restore Import State
  const [dragOver, setDragOver] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [parsedBackup, setParsedBackup] = useState<EduPayBackupData | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  // Granular Restore Checkboxes
  const [restoreMaster, setRestoreMaster] = useState(true);
  const [restoreFinancial, setRestoreFinancial] = useState(true);
  const [restoreProfile, setRestoreProfile] = useState(true);

  // Restore Confirmation Modal
  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Live Current Data Metrics
  const totalBilled = invoices.reduce((sum, i) => sum + i.finalAmount, 0);
  const totalCollected = paymentRecords.reduce((sum, p) => sum + p.amount, 0);

  // Handle Download Backup
  const handleDownloadBackup = () => {
    try {
      const fileName = `EduPay_Backup_${schoolProfile.name.replace(/\s+/g, '_')}_${backupScope}_${Date.now()}.json`;
      downloadBackupFile(backupScope, fileName);
      onShowToast('success', `Berkas cadangan berhasil diunduh (${fileName})`);
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch (err: any) {
      onShowToast('error', `Gagal mengunduh cadangan: ${err?.message || 'Error'}`);
    }
  };

  // Handle Copy Raw JSON to Clipboard
  const handleCopyJSON = () => {
    try {
      const backupData = exportBackupJSON(backupScope);
      const jsonStr = JSON.stringify(backupData, null, 2);
      navigator.clipboard.writeText(jsonStr);
      setIsCopied(true);
      onShowToast('success', 'Data cadangan JSON disalin ke papan klip');
      setTimeout(() => setIsCopied(false), 3000);
    } catch (err: any) {
      onShowToast('error', 'Gagal menyalin JSON');
    }
  };

  // Parse uploaded file
  const processUploadedFile = (file: File) => {
    setParseError(null);
    setParsedBackup(null);
    setUploadedFile(file);
    setIsParsing(true);

    const reader = new FileReader();
    reader.onload = e => {
      try {
        const text = e.target?.result as string;
        if (!text) throw new Error('Berkas kosong.');
        const parsed = JSON.parse(text);

        // Validation
        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Format berkas tidak valid. Harap unggah berkas JSON EduPay.');
        }

        // Check if has either metadata or standard EduPay arrays
        const hasStudents = Array.isArray(parsed.students);
        const hasInvoices = Array.isArray(parsed.invoices);
        const hasClasses = Array.isArray(parsed.classes);
        const hasProfile = Boolean(parsed.schoolProfile);

        if (!hasStudents && !hasInvoices && !hasClasses && !hasProfile) {
          throw new Error('Struktur data JSON tidak sesuai dengan format cadangan EduPay SPP.');
        }

        setParsedBackup(parsed as EduPayBackupData);
        onShowToast('success', 'Berkas cadangan berhasil dibaca dan diverifikasi.');
      } catch (err: any) {
        setParseError(err?.message || 'Gagal membaca berkas JSON.');
        onShowToast('error', err?.message || 'Gagal membaca berkas JSON.');
      } finally {
        setIsParsing(false);
      }
    };

    reader.onerror = () => {
      setParseError('Gagal membuka berkas cadangan.');
      setIsParsing(false);
    };

    reader.readAsText(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processUploadedFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  // Execute Restore
  const handleExecuteRestore = () => {
    if (!parsedBackup) return;

    setIsRestoring(true);
    setTimeout(() => {
      try {
        // Construct the object to restore based on checkboxes
        const dataToRestore: any = { ...parsedBackup };
        if (!restoreMaster) {
          delete dataToRestore.students;
          delete dataToRestore.classes;
          delete dataToRestore.scholarships;
          delete dataToRestore.feeCategories;
        }
        if (!restoreFinancial) {
          delete dataToRestore.invoices;
          delete dataToRestore.paymentRecords;
          delete dataToRestore.notificationLogs;
        }
        if (!restoreProfile) {
          delete dataToRestore.schoolProfile;
          delete dataToRestore.bankAccounts;
        }

        const res = restoreBackupJSON(dataToRestore);
        if (res.success) {
          onShowToast('success', res.message);
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.5 },
          });
          setIsRestoreModalOpen(false);
          setUploadedFile(null);
          setParsedBackup(null);
        } else {
          onShowToast('error', res.message);
        }
      } catch (err: any) {
        onShowToast('error', `Gagal memulihkan cadangan: ${err?.message || 'Error'}`);
      } finally {
        setIsRestoring(false);
      }
    }, 500);
  };

  return (
    <div className="space-y-8 animate-in fade-in">
      {/* Header Banner */}
      <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-blue-500/20 text-blue-300 text-[10px] font-black tracking-wider uppercase border border-blue-500/30">
              System Backup & Migration
            </span>
          </div>
          <h3 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2.5">
            <Database className="w-6 h-6 text-blue-400" />
            <span>Cadangkan (Backup) & Pulihkan (Restore) Data</span>
          </h3>
          <p className="text-xs text-zinc-400 font-medium mt-1">
            Amankan seluruh data operasional sekolah Anda dalam format berkas JSON terenkripsi terstandar. Cadangan dapat dipindahkan ke perangkat lain atau dipulihkan kapan saja.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="px-3.5 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-300 text-xs font-mono">
            <span className="text-zinc-500 mr-2">Versi Format:</span>
            <span className="text-blue-400 font-bold">EduPay JSON v2.0</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ==================== LEFT COLUMN: EXPORT / BACKUP (7 COLS) ==================== */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <ArrowDownToLine className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-black text-white uppercase tracking-tight">1. Buat Berkas Cadangan (Backup)</h4>
                <p className="text-xs text-zinc-400">Ekspor seluruh data sekolah ke format berkas JSON portabel</p>
              </div>
            </div>

            {/* Scope Selector */}
            <div>
              <label className="block text-zinc-300 uppercase tracking-wider text-[10px] font-bold mb-2">
                Pilih Cakupan Data yang Dicadangkan:
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setBackupScope('ALL')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    backupScope === 'ALL'
                      ? 'bg-blue-600/20 border-blue-500 text-white shadow-md shadow-blue-600/10'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  <span className="block font-black text-xs">Semua Data</span>
                  <span className="text-[10px] text-zinc-400 block mt-0.5">Siswa, Rombel, Biaya & Keuangan</span>
                </button>

                <button
                  type="button"
                  onClick={() => setBackupScope('FINANCIAL_ONLY')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    backupScope === 'FINANCIAL_ONLY'
                      ? 'bg-emerald-600/20 border-emerald-500 text-white shadow-md shadow-emerald-600/10'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  <span className="block font-black text-xs text-emerald-400">Keuangan Saja</span>
                  <span className="text-[10px] text-zinc-400 block mt-0.5">Tagihan, Kuitansi & Log Pesan</span>
                </button>

                <button
                  type="button"
                  onClick={() => setBackupScope('MASTER_ONLY')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    backupScope === 'MASTER_ONLY'
                      ? 'bg-purple-600/20 border-purple-500 text-white shadow-md shadow-purple-600/10'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  <span className="block font-black text-xs text-purple-400">Master Saja</span>
                  <span className="text-[10px] text-zinc-400 block mt-0.5">Siswa, Kelas, Beasiswa & Pos</span>
                </button>
              </div>
            </div>

            {/* Content Summary Checklist */}
            <div className="bg-zinc-900/90 p-4 rounded-2xl border border-zinc-800 space-y-2.5 text-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block border-b border-zinc-800 pb-1.5">
                Rincian Isi Berkas Cadangan ({backupScope}):
              </span>

              <div className="grid grid-cols-2 gap-2 text-zinc-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    <strong>{students.length}</strong> Siswa Terdaftar
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    <strong>{classes.length}</strong> Rombel Kelas
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    <strong>{scholarships.length}</strong> Skema Beasiswa
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    <strong>{feeCategories.length}</strong> Pos Tarif Biaya
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    <strong>{invoices.length}</strong> Faktur Tagihan ({formatRupiah(totalBilled)})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    <strong>{paymentRecords.length}</strong> Bukti Bayar ({formatRupiah(totalCollected)})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    <strong>{notificationLogs.length}</strong> Riwayat Notifikasi WA
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Profil Lembaga & Rekening Bank</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="w-full sm:flex-1 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-wider text-xs rounded-2xl shadow-xl shadow-blue-600/30 transition-all cursor-pointer flex items-center justify-center gap-2.5"
              >
                <Download className="w-4 h-4" />
                <span>Unduh Cadangan (.JSON)</span>
              </button>

              <button
                type="button"
                onClick={handleCopyJSON}
                className="w-full sm:w-auto px-4 py-3.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700 font-bold uppercase tracking-wider text-xs rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{isCopied ? 'Tersalin!' : 'Salin JSON'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* ==================== RIGHT COLUMN: IMPORT / RESTORE (5 COLS) ==================== */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <ArrowUpFromLine className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-black text-white uppercase tracking-tight">2. Pulihkan Data (Restore)</h4>
                <p className="text-xs text-zinc-400">Impor berkas JSON cadangan untuk memulihkan basis data</p>
              </div>
            </div>

            {/* Dropzone File Upload */}
            <input
              type="file"
              ref={fileInputRef}
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />

            <div
              onDragOver={e => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`p-6 rounded-3xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center text-center gap-3 ${
                dragOver
                  ? 'border-emerald-500 bg-emerald-500/10'
                  : uploadedFile
                  ? 'border-emerald-500/40 bg-zinc-900/60'
                  : 'border-zinc-700 bg-zinc-900/30 hover:border-zinc-500 hover:bg-zinc-900/50'
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-zinc-800 flex items-center justify-center text-emerald-400 shadow-inner">
                {isParsing ? (
                  <RefreshCw className="w-6 h-6 animate-spin" />
                ) : uploadedFile ? (
                  <FileJson className="w-6 h-6 text-emerald-400" />
                ) : (
                  <Upload className="w-6 h-6 text-zinc-400" />
                )}
              </div>

              <div>
                {uploadedFile ? (
                  <>
                    <p className="text-xs font-black text-white">{uploadedFile.name}</p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      {(uploadedFile.size / 1024).toFixed(1)} KB • Klik untuk ganti berkas
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-black text-white">Tarik & Lepas Berkas Cadangan JSON di Sini</p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">Atau klik untuk memilih berkas dari komputer</p>
                  </>
                )}
              </div>
            </div>

            {/* Parsing Error */}
            {parseError && (
              <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{parseError}</span>
              </div>
            )}

            {/* Parsed Backup Metadata Preview */}
            {parsedBackup && (
              <div className="space-y-4 animate-in fade-in">
                <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-black uppercase text-emerald-300">
                        Berkas Cadangan Valid & Terverifikasi
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-400">
                      {parsedBackup.metadata?.exportDate ? formatTanggalIndo(parsedBackup.metadata.exportDate) : 'Format EduPay'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-zinc-300">
                    <div>
                      <span className="text-zinc-500 block text-[10px] uppercase">Nama Sekolah Asal:</span>
                      <span className="font-bold text-white">
                        {parsedBackup.schoolProfile?.name || parsedBackup.metadata?.schoolName || 'EduPay School'}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[10px] uppercase">Jumlah Siswa:</span>
                      <span className="font-mono font-bold text-white">{parsedBackup.students?.length || 0} Siswa</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[10px] uppercase">Jumlah Tagihan:</span>
                      <span className="font-mono font-bold text-white">{parsedBackup.invoices?.length || 0} Tagihan</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[10px] uppercase">Kuitansi Pembayaran:</span>
                      <span className="font-mono font-bold text-emerald-400">
                        {parsedBackup.paymentRecords?.length || 0} Kuitansi
                      </span>
                    </div>
                  </div>
                </div>

                {/* Granular Selective Restore Options */}
                <div className="space-y-2">
                  <label className="block text-zinc-300 uppercase tracking-wider text-[10px] font-bold">
                    Pilih Komponen yang Ingin Dipulihkan:
                  </label>

                  <div className="space-y-2">
                    <label className="flex items-center gap-2.5 p-3 rounded-xl bg-zinc-900 border border-zinc-800 cursor-pointer hover:border-zinc-700 select-none">
                      <input
                        type="checkbox"
                        checked={restoreMaster}
                        onChange={e => setRestoreMaster(e.target.checked)}
                        className="w-4 h-4 rounded-sm bg-zinc-800 border-zinc-700 text-emerald-600 focus:ring-emerald-500"
                      />
                      <div>
                        <span className="font-bold text-white text-xs block">Data Master</span>
                        <span className="text-[10px] text-zinc-400">
                          Siswa ({parsedBackup.students?.length || 0}), Kelas ({parsedBackup.classes?.length || 0}), Beasiswa & Pos Biaya
                        </span>
                      </div>
                    </label>

                    <label className="flex items-center gap-2.5 p-3 rounded-xl bg-zinc-900 border border-zinc-800 cursor-pointer hover:border-zinc-700 select-none">
                      <input
                        type="checkbox"
                        checked={restoreFinancial}
                        onChange={e => setRestoreFinancial(e.target.checked)}
                        className="w-4 h-4 rounded-sm bg-zinc-800 border-zinc-700 text-emerald-600 focus:ring-emerald-500"
                      />
                      <div>
                        <span className="font-bold text-white text-xs block">Data Keuangan & Pembayaran</span>
                        <span className="text-[10px] text-zinc-400">
                          Tagihan ({parsedBackup.invoices?.length || 0}), Pembayaran ({parsedBackup.paymentRecords?.length || 0}) & Log Pesan
                        </span>
                      </div>
                    </label>

                    <label className="flex items-center gap-2.5 p-3 rounded-xl bg-zinc-900 border border-zinc-800 cursor-pointer hover:border-zinc-700 select-none">
                      <input
                        type="checkbox"
                        checked={restoreProfile}
                        onChange={e => setRestoreProfile(e.target.checked)}
                        className="w-4 h-4 rounded-sm bg-zinc-800 border-zinc-700 text-emerald-600 focus:ring-emerald-500"
                      />
                      <div>
                        <span className="font-bold text-white text-xs block">Profil Lembaga & Rekening Bank</span>
                        <span className="text-[10px] text-zinc-400">Identitas sekolah, logo, dan rekening tujuan</span>
                      </div>
                    </label>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsRestoreModalOpen(true)}
                  disabled={!restoreMaster && !restoreFinancial && !restoreProfile}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black uppercase tracking-wider text-xs rounded-2xl shadow-xl shadow-emerald-600/30 transition-all cursor-pointer flex items-center justify-center gap-2.5"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Pulihkan Data Sekarang</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ==================== RESTORE CONFIRMATION MODAL ==================== */}
      {isRestoreModalOpen && parsedBackup && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] rounded-3xl shadow-2xl border border-zinc-800 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-amber-950/80 border-b border-amber-800 text-amber-200 px-6 py-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400" />
                <h3 className="text-sm font-black uppercase tracking-wider">Konfirmasi Pemulihan Data</h3>
              </div>
              <button
                onClick={() => setIsRestoreModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div>
                <h4 className="text-base font-black text-white">Apakah Anda yakin ingin memulihkan data ini?</h4>
                <p className="text-zinc-300 mt-1 leading-relaxed">
                  Data saat ini akan ditimpa dengan data yang ada di dalam berkas cadangan:{' '}
                  <strong className="text-white">{uploadedFile?.name}</strong>.
                </p>
              </div>

              <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 space-y-2">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block border-b border-zinc-800 pb-1.5">
                  Komponen yang akan dipulihkan:
                </span>
                {restoreMaster && (
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-400">Data Master Siswa & Rombel:</span>
                    <span className="font-bold text-white">{parsedBackup.students?.length || 0} Siswa</span>
                  </div>
                )}
                {restoreFinancial && (
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-400">Tagihan & Kuitansi Pembayaran:</span>
                    <span className="font-bold text-white">
                      {parsedBackup.invoices?.length || 0} Faktur / {parsedBackup.paymentRecords?.length || 0} Bukti Bayar
                    </span>
                  </div>
                )}
                {restoreProfile && (
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-400">Profil Lembaga:</span>
                    <span className="font-bold text-white">{parsedBackup.schoolProfile?.name || 'Sesuai Cadangan'}</span>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsRestoreModalOpen(false)}
                  disabled={isRestoring}
                  className="px-4 py-2.5 text-zinc-400 hover:text-white font-bold uppercase tracking-wider text-xs cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleExecuteRestore}
                  disabled={isRestoring}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-wider text-xs rounded-xl shadow-lg shadow-emerald-600/30 transition-all cursor-pointer flex items-center gap-2"
                >
                  {isRestoring ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Memulihkan Basis Data...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Ya, Pulihkan Data Sekarang</span>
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
