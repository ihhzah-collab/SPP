import React, { useState, useRef } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  FileImage,
  GraduationCap,
  Image as ImageIcon,
  Info,
  Link as LinkIcon,
  RefreshCcw,
  RotateCcw,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { PRESET_SCHOOL_LOGOS, PresetLogo } from '../data/presetLogos';

interface SchoolLogoEditorProps {
  currentLogoUrl?: string;
  onLogoChange: (newLogoUrl: string) => void;
  schoolName: string;
  schoolNpsn: string;
  schoolAddress: string;
  schoolCity: string;
}

export const SchoolLogoEditor: React.FC<SchoolLogoEditorProps> = ({
  currentLogoUrl,
  onLogoChange,
  schoolName,
  schoolNpsn,
  schoolAddress,
  schoolCity,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'preset' | 'url'>('preset');
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [previewContext, setPreviewContext] = useState<'dark' | 'receipt'>('receipt');
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 3500);
  };

  // Handle File Upload & Convert to Base64 Data URL
  const processUploadedFile = (file: File) => {
    setUploadError(null);

    // Validate type
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      setUploadError('Format file tidak didukung. Silakan gunakan format PNG, JPG, JPEG, SVG, atau WebP.');
      return;
    }

    // Validate size (max 2.5 MB for localStorage safety)
    const maxSize = 2.5 * 1024 * 1024;
    if (file.size > maxSize) {
      setUploadError('Ukuran file terlalu besar (maksimal 2.5 MB). Silakan kompres atau pilih file yang lebih kecil.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        onLogoChange(result);
        showToast('Logo berhasil diunggah dan diterapkan!');
      }
    };
    reader.onerror = () => {
      setUploadError('Gagal membaca file gambar. Silakan coba lagi.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processUploadedFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processUploadedFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUrlInput.trim()) {
      setUploadError('Silakan masukkan tautan URL gambar logo yang valid.');
      return;
    }
    setUploadError(null);
    onLogoChange(customUrlInput.trim());
    showToast('Tautan logo URL berhasil diterapkan!');
    setCustomUrlInput('');
  };

  const handleSelectPreset = (preset: PresetLogo) => {
    onLogoChange(preset.svgDataUrl);
    showToast(`Logo "${preset.name}" berhasil dipilih!`);
  };

  const handleResetDefault = () => {
    onLogoChange(PRESET_SCHOOL_LOGOS[0].svgDataUrl);
    showToast('Logo dikembalikan ke konfigurasi lambang bawaan.');
  };

  const handleRemoveLogo = () => {
    onLogoChange('');
    showToast('Logo sekolah telah dihapus.');
  };

  return (
    <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 text-[10px] font-black tracking-wider uppercase border border-indigo-500/30 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Identitas Visual Lembaga
            </span>
          </div>
          <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-indigo-400" />
            <span>Logo & Lambang Resmi Sekolah</span>
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5 font-medium">
            Atur lambang resmi sekolah untuk ditampilkan pada Kop Kuitansi, Navbar Sistem, & Portal Wali Murid.
          </p>
        </div>

        {/* Quick Reset / Remove Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleResetDefault}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-[11px] font-bold border border-zinc-700 transition-colors cursor-pointer"
            title="Kembalikan ke lambang default"
          >
            <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
            <span>Reset Bawaan</span>
          </button>
          {currentLogoUrl && (
            <button
              type="button"
              onClick={handleRemoveLogo}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-[11px] font-bold border border-rose-500/30 transition-colors cursor-pointer"
              title="Hapus logo saat ini"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              <span>Hapus</span>
            </button>
          )}
        </div>
      </div>

      {/* Success Notification */}
      {successToast && (
        <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 px-4 py-2.5 rounded-2xl text-xs flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-1">
          <div className="flex items-center gap-2 font-bold">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successToast}</span>
          </div>
          <button onClick={() => setSuccessToast(null)} className="text-emerald-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Error Notification */}
      {uploadError && (
        <div className="bg-rose-500/15 border border-rose-500/30 text-rose-200 px-4 py-2.5 rounded-2xl text-xs flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2 font-bold">
            <Info className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{uploadError}</span>
          </div>
          <button onClick={() => setUploadError(null)} className="text-rose-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Dual Grid: Left Live Preview, Right Upload/Preset Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Live Multi-Context Preview (5 cols) */}
        <div className="lg:col-span-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <label className="text-zinc-300 uppercase tracking-wider text-[10px] font-black flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-indigo-400" />
              <span>Pratinjau Langsung Logo</span>
            </label>

            {/* Preview Toggle */}
            <div className="flex items-center bg-zinc-900 p-0.5 rounded-lg border border-zinc-800 text-[10px] font-bold">
              <button
                type="button"
                onClick={() => setPreviewContext('receipt')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  previewContext === 'receipt'
                    ? 'bg-white text-black font-black shadow-xs'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Kop Kuitansi
              </button>
              <button
                type="button"
                onClick={() => setPreviewContext('dark')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  previewContext === 'dark'
                    ? 'bg-indigo-600 text-white font-black shadow-xs'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Navbar Gelap
              </button>
            </div>
          </div>

          {/* Context 1: Receipt Letterhead Preview (White Paper Kop) */}
          {previewContext === 'receipt' ? (
            <div className="bg-white rounded-2xl p-4 border border-zinc-300 shadow-md text-zinc-900 space-y-3">
              <div className="text-[10px] font-black uppercase tracking-wider text-zinc-400 border-b border-zinc-200 pb-1.5 flex justify-between items-center">
                <span>Simulasi Kop Surat Kuitansi Resmi</span>
                <span className="text-[9px] text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded-xs font-bold">Format Cetak</span>
              </div>

              <div className="flex items-center gap-3 pt-1">
                {currentLogoUrl ? (
                  <div className="w-14 h-14 rounded-xl border border-zinc-200 bg-zinc-50 p-1 flex items-center justify-center shrink-0 shadow-xs">
                    <img
                      src={currentLogoUrl}
                      alt="Logo Sekolah"
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="w-14 h-14 rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-100 flex flex-col items-center justify-center text-zinc-400 shrink-0">
                    <GraduationCap className="w-7 h-7 text-zinc-400" />
                    <span className="text-[8px] font-bold">No Logo</span>
                  </div>
                )}

                <div className="min-w-0">
                  <h4 className="text-xs font-black uppercase text-zinc-950 truncate leading-tight">
                    {schoolName}
                  </h4>
                  <p className="text-[10px] text-zinc-600 truncate mt-0.5">
                    {schoolAddress}, {schoolCity}
                  </p>
                  <p className="text-[9px] text-zinc-500 font-mono">
                    NPSN: {schoolNpsn} • Bukti Pembayaran Resmi
                  </p>
                </div>
              </div>

              <div className="bg-zinc-50 rounded-xl p-2.5 border border-zinc-200/80 text-[10px] text-zinc-700 space-y-1">
                <div className="flex justify-between font-mono">
                  <span>No. Kuitansi:</span>
                  <span className="font-bold text-zinc-900">KWT-2025-0892</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Status:</span>
                  <span>LUNAS ✓</span>
                </div>
              </div>
            </div>
          ) : (
            /* Context 2: Dark Navbar Preview */
            <div className="bg-[#0e0e0e] rounded-2xl p-4 border border-zinc-700 shadow-md text-white space-y-3">
              <div className="text-[10px] font-black uppercase tracking-wider text-zinc-400 border-b border-zinc-800 pb-1.5 flex justify-between items-center">
                <span>Simulasi Tampilan Header Navbar</span>
                <span className="text-[9px] text-indigo-400 bg-indigo-500/20 px-1.5 py-0.2 rounded-xs font-bold">Dark UI</span>
              </div>

              <div className="flex items-center gap-3 pt-1">
                {currentLogoUrl ? (
                  <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-700 p-1 flex items-center justify-center shrink-0 shadow-lg">
                    <img
                      src={currentLogoUrl}
                      alt="Logo Sekolah"
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-white text-black flex items-center justify-center shrink-0 font-black shadow-lg">
                    <GraduationCap className="w-7 h-7 text-black stroke-[2.5]" />
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-black uppercase tracking-tighter text-white truncate">
                      {schoolName}
                    </span>
                  </div>
                  <p className="text-[10px] text-indigo-300 font-medium">
                    EduPay Billing Portal • NPSN {schoolNpsn}
                  </p>
                </div>
              </div>

              <div className="bg-zinc-900/80 rounded-xl p-2.5 border border-zinc-800 text-[10px] text-zinc-400 flex items-center justify-between">
                <span>Status Sinkronisasi Logo:</span>
                <span className="text-emerald-400 font-bold font-mono">Aktif & Tersimpan</span>
              </div>
            </div>
          )}

          {/* Current Logo Specs Info */}
          <div className="bg-zinc-900/60 rounded-xl p-3 border border-zinc-800/80 text-[11px] text-zinc-400 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <FileImage className="w-3.5 h-3.5 text-zinc-400" />
              <span>Tipe Logo:</span>
            </span>
            <span className="font-mono text-zinc-200 font-bold">
              {!currentLogoUrl
                ? 'Belum Ada (Default Icon)'
                : currentLogoUrl.startsWith('data:image/svg')
                ? 'Vector SVG Data'
                : currentLogoUrl.startsWith('data:image')
                ? 'Base64 Image'
                : 'Direct Web URL'}
            </span>
          </div>
        </div>

        {/* Right Column: Upload / Preset / URL Method Selector (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Method Tabs */}
          <div className="flex items-center bg-zinc-900 p-1 rounded-2xl border border-zinc-800 gap-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('preset')}
              className={`flex-1 py-2 rounded-xl font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'preset'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Koleksi Lambang</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('upload')}
              className={`flex-1 py-2 rounded-xl font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'upload'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Unggah File</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('url')}
              className={`flex-1 py-2 rounded-xl font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'url'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <LinkIcon className="w-3.5 h-3.5" />
              <span>Tautan URL</span>
            </button>
          </div>

          {/* TAB 1: PRESET LOGOS GALLERY */}
          {activeTab === 'preset' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-zinc-400 font-bold uppercase tracking-wider">
                  Pilih Lambang Pendidikan Standar Siap Pakai:
                </span>
                <span className="text-[10px] text-zinc-500 font-mono">{PRESET_SCHOOL_LOGOS.length} Desain Vektor</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
                {PRESET_SCHOOL_LOGOS.map((preset) => {
                  const isSelected = currentLogoUrl === preset.svgDataUrl;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className={`p-3 rounded-2xl border text-left flex flex-col items-center text-center transition-all relative cursor-pointer group ${
                        isSelected
                          ? 'bg-indigo-950/60 border-indigo-500 ring-2 ring-indigo-500/50'
                          : 'bg-zinc-900/80 hover:bg-zinc-850 border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      {/* Active Checkmark */}
                      {isSelected && (
                        <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-indigo-500 text-white flex items-center justify-center shadow-md">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}

                      {/* Logo Thumbnail Container */}
                      <div className="w-14 h-14 rounded-xl bg-black/40 border border-zinc-750 p-1.5 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                        <img
                          src={preset.svgDataUrl}
                          alt={preset.name}
                          className="w-full h-full object-contain"
                        />
                      </div>

                      <span className="text-[11px] font-bold text-white leading-tight line-clamp-1">
                        {preset.name}
                      </span>
                      <span className="text-[9px] text-zinc-400 mt-0.5">
                        {preset.category}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: FILE UPLOAD (DRAG & DROP) */}
          {activeTab === 'upload' && (
            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/svg+xml,image/webp,image/gif"
                onChange={handleFileChange}
                className="hidden"
                id="school-logo-file-input"
              />

              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-3xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3 ${
                  isDragOver
                    ? 'border-indigo-400 bg-indigo-500/10'
                    : 'border-zinc-700 hover:border-zinc-500 bg-zinc-900/60 hover:bg-zinc-900'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center shadow-lg">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider text-white">
                    Tarik & Lepas File Logo ke Sini
                  </h4>
                  <p className="text-[11px] text-zinc-400 mt-1 font-medium">
                    Atau <span className="text-indigo-400 font-bold underline">klik untuk memilih file</span> dari komputer Anda
                  </p>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono">
                  <span>PNG, JPG, SVG, WebP</span>
                  <span>•</span>
                  <span>Maksimal 2.5 MB</span>
                </div>
              </div>

              <div className="bg-zinc-900/70 p-3 rounded-2xl border border-zinc-800 text-[11px] text-zinc-400 flex items-start gap-2">
                <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <p>
                  <strong>Tips:</strong> Disarankan menggunakan logo dengan latar belakang transparan (PNG atau SVG) agar terlihat jernih pada kuitansi putih dan dashboard gelap.
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: IMAGE WEB URL */}
          {activeTab === 'url' && (
            <form onSubmit={handleApplyUrl} className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-zinc-300 uppercase tracking-wider text-[10px] font-black flex items-center gap-1.5">
                  <LinkIcon className="w-3 h-3 text-indigo-400" />
                  <span>Tautan URL Gambar Logo</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://domain-sekolah.sch.id/assets/logo.png"
                    value={customUrlInput}
                    onChange={(e) => setCustomUrlInput(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white text-xs font-mono placeholder:text-zinc-600 focus:outline-hidden focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer shrink-0"
                  >
                    Terapkan
                  </button>
                </div>
              </div>

              <div className="bg-zinc-900/70 p-3 rounded-2xl border border-zinc-800 text-[11px] text-zinc-400 flex items-start gap-2">
                <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <p>
                  Pastikan tautan dapat diakses secara publik dengan protokol <code>https://</code> untuk memastikan logo dapat dimuat ketika kuitansi dicetak atau dibagikan.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
