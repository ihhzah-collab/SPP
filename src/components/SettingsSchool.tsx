import React, { useState, useEffect, useMemo } from 'react';
import { useSchool } from '../context/SchoolContext';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  BookOpen,
  Building,
  CheckCircle2,
  ChevronRight,
  Clock,
  Coins,
  CreditCard,
  DoorClosed,
  Edit2,
  Eye,
  EyeOff,
  Filter,
  GraduationCap,
  Info,
  KeyRound,
  Landmark,
  Layers,
  Lock,
  Percent,
  Plus,
  RefreshCw,
  Save,
  School,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  User,
  UserCheck,
  Users,
  X,
  Database,
  RotateCcw,
  Sun,
  Moon,
} from 'lucide-react';
import { formatRupiah, formatTanggalIndo, formatWaktuIndo } from '../utils/formatters';
import { BankAccount, FeeCategory, FeeCategoryCode, ScholarshipScheme, SchoolClass } from '../types';
import { SchoolLogoEditor } from './SchoolLogoEditor';
import { FinancialResetManager } from './FinancialResetManager';
import { DataBackupRestoreManager } from './DataBackupRestoreManager';

type SettingsTab = 'CLASSES' | 'SCHOLARSHIPS' | 'FEES' | 'PROFILE' | 'FINANCIAL_RESET' | 'BACKUP_RESTORE' | 'SECURITY';

export const SettingsSchool: React.FC = () => {
  const {
    schoolProfile,
    updateSchoolProfile,
    classes,
    addClass,
    updateClass,
    deleteClass,
    scholarships,
    addScholarship,
    updateScholarship,
    deleteScholarship,
    students,
    feeCategories,
    addFeeCategory,
    updateFeeCategory,
    addBankAccount,
    updateBankAccount,
    deleteBankAccount,
    adminAccount,
    changeAdminPassword,
    updateAdminProfile,
    resetAllData,
    theme,
    setTheme,
    toggleTheme,
  } = useSchool();

  // Active Tab
  const [activeTab, setActiveTab] = useState<SettingsTab>('CLASSES');

  // Common Toasts
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToastMessage({ type, message });
    setTimeout(() => {
      setToastMessage(prev => (prev?.message === message ? null : prev));
    }, 4500);
  };

  // Profile Form State
  const [profileForm, setProfileForm] = useState(schoolProfile);

  // Admin Profile & Password State
  const [adminProfileForm, setAdminProfileForm] = useState({
    fullName: adminAccount.fullName,
    username: adminAccount.username,
    email: adminAccount.email,
    nip: adminAccount.nip || '',
    roleTitle: adminAccount.roleTitle,
  });
  const [isEditingAdminInfo, setIsEditingAdminInfo] = useState(false);

  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [passError, setPassError] = useState<string | null>(null);
  const [passSuccess, setPassSuccess] = useState<string | null>(null);
  const [isPassLoading, setIsPassLoading] = useState(false);

  // ==================== CLASS MANAGEMENT STATES ====================
  const [classSearch, setClassSearch] = useState('');
  const [classGradeFilter, setClassGradeFilter] = useState('ALL');
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<SchoolClass | null>(null);
  const [classFormData, setClassFormData] = useState<Omit<SchoolClass, 'id'>>({
    name: '',
    grade: 'X',
    major: 'MIPA (Matematika & IPA)',
    homeroomTeacher: '',
    roomNumber: 'R.101',
    capacity: 36,
    academicYear: '2025/2026',
  });

  // ==================== SCHOLARSHIP MANAGEMENT STATES ====================
  const [scholarshipSearch, setScholarshipSearch] = useState('');
  const [isScholarshipModalOpen, setIsScholarshipModalOpen] = useState(false);
  const [editingScholarship, setEditingScholarship] = useState<ScholarshipScheme | null>(null);
  const [scholarshipFormData, setScholarshipFormData] = useState<Omit<ScholarshipScheme, 'id'>>({
    name: '',
    code: '',
    discountPercentage: 50,
    description: '',
    fundingSource: 'Yayasan Garuda Cendekia',
    quota: 30,
    color: 'amber',
    isActive: true,
  });

  // ==================== FEE CATEGORY STATES ====================
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<FeeCategory | null>(null);
  const [categoryFormData, setCategoryFormData] = useState<Omit<FeeCategory, 'id'>>({
    code: 'SPP',
    name: '',
    description: '',
    defaultAmount: 500000,
    isRecurring: true,
    dueDayOfMonth: 10,
    color: 'emerald',
  });

  // ==================== BANK ACCOUNT STATES ====================
  const [isBankModalOpen, setIsBankModalOpen] = useState(false);
  const [editingBank, setEditingBank] = useState<BankAccount | null>(null);
  const [bankFormData, setBankFormData] = useState<Omit<BankAccount, 'id'>>({
    bankName: 'BCA (Bank Central Asia)',
    accountNumber: '',
    accountHolder: schoolProfile.name || 'SMK EduPay Nusantara',
    branch: 'Kantor Cabang Utama',
    isActive: true,
  });

  // Sync profileForm if schoolProfile changes
  useEffect(() => {
    setProfileForm(schoolProfile);
  }, [schoolProfile]);

  useEffect(() => {
    setAdminProfileForm({
      fullName: adminAccount.fullName,
      username: adminAccount.username,
      email: adminAccount.email,
      nip: adminAccount.nip || '',
      roleTitle: adminAccount.roleTitle,
    });
  }, [adminAccount]);

  // ==================== CLASS HANDLERS ====================
  const handleOpenAddClass = () => {
    setEditingClass(null);
    setClassFormData({
      name: '',
      grade: 'X',
      major: 'MIPA (Matematika & IPA)',
      homeroomTeacher: '',
      roomNumber: `R.${Math.floor(100 + Math.random() * 200)}`,
      capacity: 36,
      academicYear: schoolProfile.academicYearActive.split(' ')[0] || '2025/2026',
    });
    setIsClassModalOpen(true);
  };

  const handleOpenEditClass = (cls: SchoolClass) => {
    setEditingClass(cls);
    setClassFormData({
      name: cls.name,
      grade: cls.grade,
      major: cls.major || 'Umum',
      homeroomTeacher: cls.homeroomTeacher || '',
      roomNumber: cls.roomNumber || '',
      capacity: cls.capacity || 36,
      academicYear: cls.academicYear || schoolProfile.academicYearActive.split(' ')[0] || '2025/2026',
    });
    setIsClassModalOpen(true);
  };

  const handleClassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = classFormData.name.trim();
    if (!trimmedName) {
      showToast('error', 'Nama kelas tidak boleh kosong.');
      return;
    }

    // Check duplicate name
    const isDuplicate = classes.some(
      c => c.name.toLowerCase() === trimmedName.toLowerCase() && c.id !== editingClass?.id
    );
    if (isDuplicate) {
      showToast('error', `Nama kelas "${trimmedName}" sudah terdaftar. Gunakan nama kelas lain.`);
      return;
    }

    if (editingClass) {
      updateClass(editingClass.id, {
        ...classFormData,
        name: trimmedName,
      });
      showToast('success', `Data kelas "${trimmedName}" berhasil diperbarui.`);
    } else {
      addClass({
        ...classFormData,
        name: trimmedName,
      });
      showToast('success', `Kelas baru "${trimmedName}" berhasil ditambahkan ke sistem.`);
    }

    setIsClassModalOpen(false);
  };

  const handleDeleteClass = (cls: SchoolClass) => {
    const enrolled = students.filter(s => s.className === cls.name);
    if (enrolled.length > 0) {
      alert(
        `Tidak dapat menghapus kelas "${cls.name}" karena masih ada ${enrolled.length} siswa yang terdaftar di kelas ini.\n\nSilakan pindahkan kelas siswa tersebut terlebih dahulu di menu Data Siswa.`
      );
      return;
    }

    if (confirm(`Apakah Anda yakin ingin menghapus kelas "${cls.name}"?`)) {
      const res = deleteClass(cls.id);
      if (res.success) {
        showToast('success', res.message);
      } else {
        showToast('error', res.message);
      }
    }
  };

  // Filtered Classes
  const filteredClasses = useMemo(() => {
    return classes.filter(cls => {
      const q = classSearch.toLowerCase();
      const matchSearch =
        cls.name.toLowerCase().includes(q) ||
        (cls.major && cls.major.toLowerCase().includes(q)) ||
        (cls.homeroomTeacher && cls.homeroomTeacher.toLowerCase().includes(q)) ||
        (cls.roomNumber && cls.roomNumber.toLowerCase().includes(q));

      if (!matchSearch) return false;
      if (classGradeFilter !== 'ALL' && cls.grade !== classGradeFilter) return false;
      return true;
    });
  }, [classes, classSearch, classGradeFilter]);

  // Unique Grades for filtering
  const uniqueGrades = useMemo(() => {
    return Array.from(new Set(classes.map(c => c.grade))).filter(Boolean);
  }, [classes]);

  // ==================== SCHOLARSHIP HANDLERS ====================
  const handleOpenAddScholarship = () => {
    setEditingScholarship(null);
    setScholarshipFormData({
      name: '',
      code: '',
      discountPercentage: 50,
      description: '',
      fundingSource: 'Yayasan Garuda Cendekia',
      quota: 30,
      color: 'amber',
      isActive: true,
    });
    setIsScholarshipModalOpen(true);
  };

  const handleOpenEditScholarship = (scheme: ScholarshipScheme) => {
    setEditingScholarship(scheme);
    setScholarshipFormData({
      name: scheme.name,
      code: scheme.code,
      discountPercentage: scheme.discountPercentage,
      description: scheme.description,
      fundingSource: scheme.fundingSource || 'Yayasan Pendidikan',
      quota: scheme.quota || 50,
      color: scheme.color || 'blue',
      isActive: scheme.isActive ?? true,
    });
    setIsScholarshipModalOpen(true);
  };

  const handleScholarshipSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = scholarshipFormData.name.trim();
    if (!trimmedName) {
      showToast('error', 'Nama beasiswa tidak boleh kosong.');
      return;
    }

    const trimmedCode = scholarshipFormData.code.trim().toUpperCase() || trimmedName.replace(/[^A-Z0-9]/gi, '_').toUpperCase().slice(0, 10);

    // Check duplicate name
    const isDuplicate = scholarships.some(
      s => s.name.toLowerCase() === trimmedName.toLowerCase() && s.id !== editingScholarship?.id
    );
    if (isDuplicate) {
      showToast('error', `Jenis beasiswa "${trimmedName}" sudah ada. Gunakan nama lain.`);
      return;
    }

    if (editingScholarship) {
      updateScholarship(editingScholarship.id, {
        ...scholarshipFormData,
        name: trimmedName,
        code: trimmedCode,
      });
      showToast('success', `Skema beasiswa "${trimmedName}" berhasil diperbarui.`);
    } else {
      addScholarship({
        ...scholarshipFormData,
        name: trimmedName,
        code: trimmedCode,
      });
      showToast('success', `Jenis beasiswa baru "${trimmedName}" berhasil ditambahkan.`);
    }

    setIsScholarshipModalOpen(false);
  };

  const handleDeleteScholarship = (scheme: ScholarshipScheme) => {
    if (scheme.code === 'REGULER') {
      alert('Kategori Reguler (Tanpa Beasiswa) adalah skema dasar sistem dan tidak boleh dihapus.');
      return;
    }

    const activeRecipients = students.filter(s => s.scholarshipType === scheme.name);
    if (activeRecipients.length > 0) {
      alert(
        `Tidak dapat menghapus jenis beasiswa "${scheme.name}" karena saat ini terdapat ${activeRecipients.length} siswa yang terdaftar sebagai penerima beasiswa ini.\n\nSilakan sesuaikan jenis beasiswa siswa tersebut di menu Data Siswa.`
      );
      return;
    }

    if (confirm(`Apakah Anda yakin ingin menghapus jenis beasiswa "${scheme.name}"?`)) {
      const res = deleteScholarship(scheme.id);
      if (res.success) {
        showToast('success', res.message);
      } else {
        showToast('error', res.message);
      }
    }
  };

  const handleToggleScholarshipActive = (scheme: ScholarshipScheme) => {
    updateScholarship(scheme.id, { isActive: !scheme.isActive });
    showToast('success', `Status beasiswa "${scheme.name}" diubah menjadi ${!scheme.isActive ? 'Aktif' : 'Non-Aktif'}.`);
  };

  // Filtered Scholarships
  const filteredScholarships = useMemo(() => {
    return scholarships.filter(s => {
      const q = scholarshipSearch.toLowerCase();
      return (
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        (s.description && s.description.toLowerCase().includes(q)) ||
        (s.fundingSource && s.fundingSource.toLowerCase().includes(q))
      );
    });
  }, [scholarships, scholarshipSearch]);

  // ==================== PROFILE, FEES, & BANK HANDLERS ====================
  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSchoolProfile(profileForm);
    showToast('success', 'Profil dan kop resmi sekolah berhasil disimpan!');
  };

  const handleOpenAddCategory = () => {
    setEditingCategory(null);
    setCategoryFormData({
      code: 'SPP',
      name: '',
      description: '',
      defaultAmount: 500000,
      isRecurring: true,
      dueDayOfMonth: 10,
      color: 'emerald',
    });
    setIsCategoryModalOpen(true);
  };

  const handleOpenEditCategory = (cat: FeeCategory) => {
    setEditingCategory(cat);
    setCategoryFormData({
      code: cat.code,
      name: cat.name,
      description: cat.description,
      defaultAmount: cat.defaultAmount,
      isRecurring: cat.isRecurring,
      dueDayOfMonth: cat.dueDayOfMonth,
      color: cat.color,
    });
    setIsCategoryModalOpen(true);
  };

  const handleCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCategory) {
      updateFeeCategory(editingCategory.id, categoryFormData);
      showToast('success', `Katalog biaya "${categoryFormData.name}" berhasil diperbarui.`);
    } else {
      addFeeCategory(categoryFormData);
      showToast('success', `Katalog biaya "${categoryFormData.name}" berhasil ditambahkan.`);
    }
    setIsCategoryModalOpen(false);
  };

  const handleOpenAddBank = () => {
    setEditingBank(null);
    setBankFormData({
      bankName: 'BCA (Bank Central Asia)',
      accountNumber: '',
      accountHolder: schoolProfile.name,
      branch: 'Kantor Cabang Utama',
      isActive: true,
    });
    setIsBankModalOpen(true);
  };

  const handleOpenEditBank = (acc: BankAccount) => {
    setEditingBank(acc);
    setBankFormData({
      bankName: acc.bankName,
      accountNumber: acc.accountNumber,
      accountHolder: acc.accountHolder,
      branch: acc.branch || '',
      isActive: acc.isActive ?? true,
    });
    setIsBankModalOpen(true);
  };

  const handleBankSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBank) {
      updateBankAccount(editingBank.id, bankFormData);
      showToast('success', `Rekening bank ${bankFormData.bankName} berhasil diperbarui.`);
    } else {
      addBankAccount(bankFormData);
      showToast('success', `Rekening bank ${bankFormData.bankName} berhasil ditambahkan.`);
    }
    setIsBankModalOpen(false);
  };

  const handleDeleteBank = (id: string, bankName: string) => {
    if (confirm(`Hapus rekening ${bankName} dari daftar rekening resmi sekolah?`)) {
      deleteBankAccount(id);
      showToast('success', `Rekening ${bankName} berhasil dihapus.`);
    }
  };

  // Password Change Handler
  const handlePasswordChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPassError(null);
    setPassSuccess(null);

    if (!currentPass) {
      setPassError('Silakan masukkan password admin saat ini.');
      return;
    }

    if (newPass.length < 6) {
      setPassError('Password baru minimal harus terdiri dari 6 karakter.');
      return;
    }

    if (newPass !== confirmPass) {
      setPassError('Konfirmasi password baru tidak cocok. Periksa kembali.');
      return;
    }

    if (newPass === currentPass) {
      setPassError('Password baru tidak boleh sama persis dengan password lama.');
      return;
    }

    setIsPassLoading(true);

    setTimeout(() => {
      const res = changeAdminPassword(currentPass, newPass);
      setIsPassLoading(false);

      if (res.success) {
        setPassSuccess(res.message);
        setCurrentPass('');
        setNewPass('');
        setConfirmPass('');
        showToast('success', 'Password admin berhasil diubah!');
      } else {
        setPassError(res.message);
      }
    }, 350);
  };

  const handleAdminInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateAdminProfile(adminProfileForm);
    setIsEditingAdminInfo(false);
    showToast('success', 'Informasi akun petugas admin berhasil diperbarui!');
  };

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

  const strength = getPasswordStrength(newPass);

  // Quick statistics
  const totalCapacity = useMemo(() => classes.reduce((sum, c) => sum + (c.capacity || 0), 0), [classes]);
  const totalRecipients = useMemo(() => students.filter(s => s.scholarshipType && s.scholarshipType !== 'Reguler').length, [students]);

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Alert */}
      {toastMessage && (
        <div
          className={`border px-4 py-3 rounded-2xl flex items-center justify-between shadow-xl animate-in fade-in transition-all ${
            toastMessage.type === 'success'
              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-500/20 border-rose-500/40 text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider">
            {toastMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{toastMessage.message}</span>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-zinc-400 hover:text-white font-bold text-xs p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Bar */}
      <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 text-[10px] font-black tracking-wider uppercase border border-indigo-500/30">
              Admin Master Control
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white flex items-center gap-2.5">
            <Settings className="w-6 h-6 text-indigo-400" />
            <span>Pengaturan & Master Data Sekolah</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1 font-medium">
            Kelola data rombel kelas, katalog beasiswa & diskon SPP, tarif tagihan pendidikan, profil sekolah, dan keamanan akun.
          </p>
        </div>
      </div>

      {/* Master Settings Nav Tabs */}
      <div className="bg-[#141414] p-2 rounded-2xl border border-zinc-800 shadow-xl flex flex-wrap gap-2">
        <button
          onClick={() => setActiveTab('CLASSES')}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'CLASSES'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-zinc-900/80 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-800/80'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Data Kelas & Rombel</span>
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
              activeTab === 'CLASSES' ? 'bg-indigo-800 text-indigo-200' : 'bg-zinc-800 text-zinc-300'
            }`}
          >
            {classes.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('SCHOLARSHIPS')}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'SCHOLARSHIPS'
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
              : 'bg-zinc-900/80 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-800/80'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Jenis Beasiswa & Subsidi</span>
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
              activeTab === 'SCHOLARSHIPS' ? 'bg-amber-800 text-amber-200' : 'bg-zinc-800 text-zinc-300'
            }`}
          >
            {scholarships.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('FEES')}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'FEES'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
              : 'bg-zinc-900/80 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-800/80'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Katalog Tarif Tagihan</span>
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
              activeTab === 'FEES' ? 'bg-emerald-800 text-emerald-200' : 'bg-zinc-800 text-zinc-300'
            }`}
          >
            {feeCategories.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('PROFILE')}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'PROFILE'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
              : 'bg-zinc-900/80 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-800/80'
          }`}
        >
          <School className="w-4 h-4" />
          <span>Profil Sekolah & Rekening</span>
        </button>

        <button
          onClick={() => setActiveTab('FINANCIAL_RESET')}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'FINANCIAL_RESET'
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
              : 'bg-zinc-900/80 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-800/80'
          }`}
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset Data Keuangan</span>
        </button>

        <button
          onClick={() => setActiveTab('BACKUP_RESTORE')}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'BACKUP_RESTORE'
              ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30'
              : 'bg-zinc-900/80 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-800/80'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Backup & Restore Data</span>
        </button>

        <button
          onClick={() => setActiveTab('SECURITY')}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'SECURITY'
              ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
              : 'bg-zinc-900/80 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-800/80'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Keamanan & Akun Admin</span>
        </button>
      </div>

      {/* ==================== TAB 1: KELOLA KELAS & ROMBEL ==================== */}
      {activeTab === 'CLASSES' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-[#141414] p-4 rounded-2xl border border-zinc-800 shadow-md">
              <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 block">
                Total Rombel Kelas
              </span>
              <div className="text-2xl font-black text-white mt-1">{classes.length} Rombel</div>
              <span className="text-[11px] text-indigo-400 font-medium">Jenjang {uniqueGrades.join(', ')}</span>
            </div>

            <div className="bg-[#141414] p-4 rounded-2xl border border-zinc-800 shadow-md">
              <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 block">
                Total Siswa Terdaftar
              </span>
              <div className="text-2xl font-black text-white mt-1">{students.length} Siswa</div>
              <span className="text-[11px] text-emerald-400 font-medium">Dalam Database Aktif</span>
            </div>

            <div className="bg-[#141414] p-4 rounded-2xl border border-zinc-800 shadow-md">
              <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 block">
                Kapasitas Bangku
              </span>
              <div className="text-2xl font-black text-indigo-400 font-mono mt-1">{totalCapacity} Kursi</div>
              <span className="text-[11px] text-zinc-400">Daya Tampung Sekolah</span>
            </div>

            <div className="bg-[#141414] p-4 rounded-2xl border border-zinc-800 shadow-md">
              <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 block">
                Rata-rata per Kelas
              </span>
              <div className="text-2xl font-black text-amber-400 font-mono mt-1">
                {classes.length ? Math.round(students.length / classes.length) : 0} Siswa
              </div>
              <span className="text-[11px] text-zinc-400">Rasio Rombongan Belajar</span>
            </div>
          </div>

          {/* Controls & Search */}
          <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-black uppercase tracking-wider text-white flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-indigo-400" />
                  <span>Daftar Kelas & Rombongan Belajar (Rombel)</span>
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Tambah, edit nama rombel, tetapkan guru wali kelas, ruangan, dan batas kapasitas siswa.
                </p>
              </div>

              <button
                onClick={handleOpenAddClass}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-wider rounded-xl text-xs transition-colors cursor-pointer shadow-lg shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Kelas Baru</span>
              </button>
            </div>

            {/* Filter & Search Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="sm:col-span-2 relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari nama kelas, wali kelas, jurusan, ruangan..."
                  value={classSearch}
                  onChange={e => setClassSearch(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-white placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-hidden font-medium"
                />
              </div>

              <div>
                <select
                  value={classGradeFilter}
                  onChange={e => setClassGradeFilter(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 font-bold focus:outline-hidden"
                >
                  <option value="ALL">Semua Tingkat / Jenjang</option>
                  {uniqueGrades.map(g => (
                    <option key={g} value={g}>
                      Tingkat {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Classes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredClasses.length === 0 ? (
              <div className="col-span-full p-12 bg-[#141414] rounded-3xl border border-zinc-800 text-center space-y-3">
                <GraduationCap className="w-12 h-12 text-zinc-600 mx-auto" />
                <div className="text-zinc-300 font-bold text-sm">Tidak ada kelas yang sesuai filter</div>
                <p className="text-xs text-zinc-500">Coba ubah kata kunci pencarian atau klik Tambah Kelas Baru.</p>
              </div>
            ) : (
              filteredClasses.map(cls => {
                const enrolledCount = students.filter(s => s.className === cls.name).length;
                const capacity = cls.capacity || 36;
                const percentage = Math.min(100, Math.round((enrolledCount / capacity) * 100));

                return (
                  <div
                    key={cls.id}
                    className="bg-[#141414] p-5 rounded-3xl border border-zinc-800 hover:border-zinc-700 transition-all space-y-4 shadow-xl flex flex-col justify-between"
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 font-black text-xs border border-indigo-500/30">
                            Kelas {cls.grade}
                          </span>
                          {cls.major && (
                            <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 font-bold text-[10px] border border-zinc-700">
                              {cls.major}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleOpenEditClass(cls)}
                            className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                            title="Edit Data Kelas"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteClass(cls)}
                            className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                            title="Hapus Kelas"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Class Title */}
                      <h4 className="text-lg font-black text-white">{cls.name}</h4>

                      {/* Info Details */}
                      <div className="space-y-1.5 mt-3 text-xs">
                        <div className="flex items-center gap-2 text-zinc-300">
                          <User className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                          <span className="text-zinc-500">Wali Kelas:</span>
                          <span className="font-bold text-white truncate">{cls.homeroomTeacher || 'Belum Ditentukan'}</span>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-zinc-400">
                          <div className="flex items-center gap-1.5">
                            <DoorClosed className="w-3.5 h-3.5 text-blue-400" />
                            <span>Ruang: <strong className="text-zinc-200">{cls.roomNumber || '-'}</strong></span>
                          </div>
                          <div>
                            T.A. <strong className="text-zinc-200">{cls.academicYear || '2025/2026'}</strong>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Capacity & Enrollment Bar */}
                    <div className="pt-3 border-t border-zinc-800/80 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-zinc-400 font-medium">Kapasitas Terisi</span>
                        <span className="font-mono font-bold text-white">
                          <strong className={enrolledCount >= capacity ? 'text-rose-400' : 'text-emerald-400'}>
                            {enrolledCount}
                          </strong>{' '}
                          / {capacity} Siswa ({percentage}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                        <div
                          className={`h-full rounded-full transition-all ${
                            percentage >= 100
                              ? 'bg-rose-500'
                              : percentage >= 80
                              ? 'bg-amber-500'
                              : 'bg-indigo-500'
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 2: JENIS BEASISWA & SUBSIDI ==================== */}
      {activeTab === 'SCHOLARSHIPS' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-[#141414] p-4 rounded-2xl border border-zinc-800 shadow-md">
              <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 block">
                Total Skema Beasiswa
              </span>
              <div className="text-2xl font-black text-white mt-1">{scholarships.length} Skema</div>
              <span className="text-[11px] text-amber-400 font-medium">Tersedia untuk Siswa</span>
            </div>

            <div className="bg-[#141414] p-4 rounded-2xl border border-zinc-800 shadow-md">
              <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 block">
                Siswa Penerima Beasiswa
              </span>
              <div className="text-2xl font-black text-emerald-400 font-mono mt-1">{totalRecipients} Siswa</div>
              <span className="text-[11px] text-zinc-400">Menerima Potongan SPP</span>
            </div>

            <div className="bg-[#141414] p-4 rounded-2xl border border-zinc-800 shadow-md">
              <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 block">
                Bebas Biaya 100%
              </span>
              <div className="text-2xl font-black text-indigo-400 font-mono mt-1">
                {students.filter(s => s.discountPercentage === 100).length} Siswa
              </div>
              <span className="text-[11px] text-zinc-400">KIP / Yatim Piatu Dhuafa</span>
            </div>

            <div className="bg-[#141414] p-4 rounded-2xl border border-zinc-800 shadow-md">
              <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 block">
                Status Skema Aktif
              </span>
              <div className="text-2xl font-black text-white mt-1">
                {scholarships.filter(s => s.isActive).length} / {scholarships.length}
              </div>
              <span className="text-[11px] text-emerald-400 font-medium">Siap Digunakan Form Siswa</span>
            </div>
          </div>

          {/* Header & Controls */}
          <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-black uppercase tracking-wider text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-400" />
                  <span>Katalog Kategori Beasiswa, Subsidi & Potongan SPP</span>
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Atur persentase diskon tagihan SPP, sumber pendanaan (Yayasan, BOS, CSR), kuota penerima, dan kriteria siswa.
                </p>
              </div>

              <button
                onClick={handleOpenAddScholarship}
                className="flex items-center gap-2 px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-black uppercase tracking-wider rounded-xl text-xs transition-colors cursor-pointer shadow-lg shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Jenis Beasiswa</span>
              </button>
            </div>

            {/* Search */}
            <div className="relative pt-2">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari jenis beasiswa, kode, sumber dana yayasan..."
                value={scholarshipSearch}
                onChange={e => setScholarshipSearch(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-white placeholder:text-zinc-500 focus:border-amber-500 focus:outline-hidden font-medium"
              />
            </div>
          </div>

          {/* Scholarships Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredScholarships.length === 0 ? (
              <div className="col-span-full p-12 bg-[#141414] rounded-3xl border border-zinc-800 text-center space-y-3">
                <Award className="w-12 h-12 text-zinc-600 mx-auto" />
                <div className="text-zinc-300 font-bold text-sm">Tidak ada beasiswa yang cocok</div>
                <p className="text-xs text-zinc-500">Coba ubah kata kunci atau tambahkan jenis beasiswa baru.</p>
              </div>
            ) : (
              filteredScholarships.map(scheme => {
                const recipientCount = students.filter(s => s.scholarshipType === scheme.name).length;
                const isReguler = scheme.discountPercentage === 0;

                return (
                  <div
                    key={scheme.id}
                    className={`bg-[#141414] p-5 rounded-3xl border transition-all space-y-4 shadow-xl flex flex-col justify-between ${
                      scheme.isActive ? 'border-zinc-800 hover:border-zinc-700' : 'border-zinc-800/40 opacity-70'
                    }`}
                  >
                    <div>
                      {/* Top Bar */}
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`px-2.5 py-1 rounded-lg font-black text-xs uppercase tracking-wider border ${
                              isReguler
                                ? 'bg-zinc-800 text-zinc-300 border-zinc-700'
                                : scheme.discountPercentage === 100
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                : scheme.discountPercentage >= 70
                                ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                                : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                            }`}
                          >
                            {isReguler ? '0% Reguler' : `${scheme.discountPercentage}% Potongan Biaya`}
                          </span>

                          <span className="px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 font-mono text-[10px]">
                            #{scheme.code}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleOpenEditScholarship(scheme)}
                            className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                            title="Edit Skema Beasiswa"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {scheme.code !== 'REGULER' && (
                            <button
                              onClick={() => handleDeleteScholarship(scheme)}
                              className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                              title="Hapus Skema Beasiswa"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Name & Description */}
                      <h4 className="text-base font-black text-white">{scheme.name}</h4>
                      <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{scheme.description}</p>

                      {/* Detail Info */}
                      <div className="space-y-1.5 mt-4 text-xs">
                        <div className="flex items-center justify-between text-zinc-400">
                          <span>Sumber Pendanaan:</span>
                          <span className="font-bold text-zinc-200">{scheme.fundingSource || 'Yayasan Sekolah'}</span>
                        </div>

                        <div className="flex items-center justify-between text-zinc-400">
                          <span>Penerima Saat Ini:</span>
                          <span className="font-bold text-white font-mono">
                            <strong className="text-emerald-400">{recipientCount}</strong> Siswa (Kuota {scheme.quota || 50})
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Status Switch */}
                    <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs">
                      <span className="text-zinc-500 text-[11px]">Status Ketersediaan</span>
                      <button
                        onClick={() => handleToggleScholarshipActive(scheme)}
                        className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer border ${
                          scheme.isActive
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                            : 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:bg-zinc-700'
                        }`}
                      >
                        {scheme.isActive ? 'Aktif (Tersedia)' : 'Non-Aktif'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: KATALOG TARIF & TAGIHAN ==================== */}
      {activeTab === 'FEES' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-black uppercase tracking-wider text-white flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-emerald-400" />
                  <span>Katalog Jenis Tagihan & Standar Tarif Biaya</span>
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Standar nominal biaya SPP bulanan, gedung, buku, seragam, ujian, dan kegiatan yang ditagihkan kepada siswa.
                </p>
              </div>

              <button
                onClick={handleOpenAddCategory}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-wider rounded-xl text-xs transition-colors cursor-pointer shadow-lg shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Jenis Biaya</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {feeCategories.map(cat => (
                <div
                  key={cat.id}
                  className="p-5 rounded-2xl bg-zinc-900/90 border border-zinc-800 flex items-start justify-between gap-3 hover:border-zinc-700 transition-colors shadow-sm"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-black text-sm text-white">{cat.name}</span>
                      <span
                        className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                          cat.isRecurring
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                            : 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                        }`}
                      >
                        {cat.isRecurring ? 'Rutin Bulanan' : 'Sekali / Non-Rutin'}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-400 leading-snug">{cat.description}</p>

                    <div className="pt-2 flex items-center justify-between text-xs border-t border-zinc-800">
                      <div>
                        <span className="text-zinc-500 text-[10px] block uppercase font-bold">Tarif Standar</span>
                        <span className="font-mono font-black text-emerald-400 text-sm">
                          {formatRupiah(cat.defaultAmount)}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-zinc-500 text-[10px] block uppercase font-bold">Jatuh Tempo</span>
                        <span className="text-zinc-300 font-bold">Tanggal {cat.dueDayOfMonth} tiap bulan</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleOpenEditCategory(cat)}
                    className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors shrink-0 cursor-pointer"
                    title="Edit Tarif"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 4: PROFIL SEKOLAH & REKENING ==================== */}
      {activeTab === 'PROFILE' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: School Logo & Identity */}
            <div className="lg:col-span-6 space-y-6">
              <SchoolLogoEditor
                currentLogoUrl={profileForm.logoUrl}
                onLogoChange={newLogoUrl => {
                  const updated = { ...profileForm, logoUrl: newLogoUrl };
                  setProfileForm(updated);
                  updateSchoolProfile(updated);
                  showToast('success', 'Logo resmi sekolah berhasil diperbarui.');
                }}
                schoolName={profileForm.name}
                schoolNpsn={profileForm.npsn}
                schoolAddress={profileForm.address}
                schoolCity={profileForm.city}
              />

              {/* School Bank Accounts Card */}
              <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2.5">
                      <Landmark className="w-4 h-4 text-blue-400" />
                      <span>Rekening Resmi Sekolah & Virtual Account</span>
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Tujuan transfer pembayaran orang tua siswa di portal & instruksi tagihan
                    </p>
                  </div>

                  <button
                    onClick={handleOpenAddBank}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-wider rounded-xl text-xs transition-colors cursor-pointer shadow-lg shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Rekening</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {schoolProfile.bankAccounts.length === 0 ? (
                    <div className="p-6 text-center text-zinc-500 bg-zinc-900/50 rounded-2xl border border-zinc-800 text-xs">
                      Belum ada rekening bank yang dikonfigurasi. Klik tombol di atas untuk menambahkan.
                    </div>
                  ) : (
                    schoolProfile.bankAccounts.map(acc => (
                      <div
                        key={acc.id}
                        className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-between text-xs hover:border-zinc-700 transition-colors"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-xs">{acc.bankName}</span>
                            {acc.branch && <span className="text-[10px] text-zinc-400">({acc.branch})</span>}
                            <span
                              className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider border ${
                                acc.isActive ?? true
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                  : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                              }`}
                            >
                              {acc.isActive ?? true ? 'Aktif' : 'Non-Aktif'}
                            </span>
                          </div>
                          <div className="font-mono text-base font-black text-indigo-400">{acc.accountNumber}</div>
                          <div className="text-[11px] text-zinc-400">
                            Atas Nama: <span className="text-zinc-200 font-medium">{acc.accountHolder}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => handleOpenEditBank(acc)}
                            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors cursor-pointer"
                            title="Edit Rekening"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteBank(acc.id, acc.bankName)}
                            className="p-2 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
                            title="Hapus Rekening"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Right: School Identity Form */}
            <div className="lg:col-span-6 space-y-6">
              <form onSubmit={handleProfileSubmit} className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-wider text-white">Identitas Lembaga & Kop Surat</h3>
                    <p className="text-xs text-zinc-400 mt-0.5">Informasi resmi yang tercantum pada cetak kuitansi dan e-slip</p>
                  </div>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-wider rounded-xl text-xs transition-colors cursor-pointer shadow-lg"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Profil</span>
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1">
                      Nama Resmi Sekolah / Yayasan
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.name}
                      onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-bold focus:outline-hidden focus:border-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1">
                        NPSN / Nomor Pokok Sekolah
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.npsn}
                        onChange={e => setProfileForm({ ...profileForm, npsn: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-mono font-bold focus:outline-hidden focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1">
                        Jenjang Satuan Pendidikan
                      </label>
                      <input
                        type="text"
                        value={profileForm.level}
                        onChange={e => setProfileForm({ ...profileForm, level: e.target.value })}
                        placeholder="misal: SMA / SMK / MA"
                        className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-bold focus:outline-hidden focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1">
                      Alamat Lengkap Gedung Sekolah
                    </label>
                    <textarea
                      rows={2}
                      value={profileForm.address}
                      onChange={e => setProfileForm({ ...profileForm, address: e.target.value })}
                      className="w-full px-3.5 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-white focus:outline-hidden focus:border-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1">
                        Kecamatan / Wilayah
                      </label>
                      <input
                        type="text"
                        value={profileForm.district}
                        onChange={e => setProfileForm({ ...profileForm, district: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white focus:outline-hidden focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1">
                        Kota / Kabupaten & Kode Pos
                      </label>
                      <input
                        type="text"
                        value={profileForm.city}
                        onChange={e => setProfileForm({ ...profileForm, city: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white focus:outline-hidden focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1">
                        Nomor Telepon Kantor
                      </label>
                      <input
                        type="text"
                        value={profileForm.phone}
                        onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-mono focus:outline-hidden focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1">
                        Email Resmi Tata Usaha
                      </label>
                      <input
                        type="email"
                        value={profileForm.email}
                        onChange={e => setProfileForm({ ...profileForm, email: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white focus:outline-hidden focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="border-t border-zinc-800 pt-3 space-y-3">
                    <h4 className="text-[11px] font-black uppercase text-indigo-400 tracking-wider">
                      Pejabat Penandatangan Dokumen Keuangan
                    </h4>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1">
                          Nama Kepala Sekolah
                        </label>
                        <input
                          type="text"
                          value={profileForm.principalName}
                          onChange={e => setProfileForm({ ...profileForm, principalName: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-bold focus:outline-hidden focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1">
                          NIP Kepala Sekolah
                        </label>
                        <input
                          type="text"
                          value={profileForm.principalNip}
                          onChange={e => setProfileForm({ ...profileForm, principalNip: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-mono focus:outline-hidden focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1">
                          Nama Bendahara Sekolah
                        </label>
                        <input
                          type="text"
                          value={profileForm.treasurerName}
                          onChange={e => setProfileForm({ ...profileForm, treasurerName: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-bold focus:outline-hidden focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1">
                          NIP Bendahara
                        </label>
                        <input
                          type="text"
                          value={profileForm.treasurerNip}
                          onChange={e => setProfileForm({ ...profileForm, treasurerNip: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-mono focus:outline-hidden focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </form>

              {/* Theme / Appearance Preference Card */}
              <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                      {theme === 'light' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-400" />}
                      <span>Tema Tampilan Aplikasi</span>
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">Pilih mode tampilan tema cerah atau tema gelap</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={`p-4 rounded-2xl border flex items-center gap-3.5 transition-all text-left cursor-pointer ${
                      theme === 'light'
                        ? 'bg-amber-500/10 border-amber-500 text-amber-900 ring-2 ring-amber-400'
                        : 'bg-zinc-900/60 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl ${theme === 'light' ? 'bg-amber-500 text-white' : 'bg-zinc-800 text-zinc-400'}`}>
                      <Sun className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-tight">Tema Cerah (Light)</h4>
                      <p className="text-[11px] text-zinc-500 font-medium">Latar putih bersih, ideal untuk siang hari & kuitansi</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={`p-4 rounded-2xl border flex items-center gap-3.5 transition-all text-left cursor-pointer ${
                      theme === 'dark'
                        ? 'bg-indigo-500/15 border-indigo-500 text-white ring-2 ring-indigo-500'
                        : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:bg-zinc-800'
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl ${theme === 'dark' ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-400'}`}>
                      <Moon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-tight">Tema Gelap (Dark)</h4>
                      <p className="text-[11px] text-zinc-500 font-medium">Latar hitam elegan, nyaman di mata & hemat daya</p>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 5: KEAMANAN & PASSWORD ADMIN ==================== */}
      {activeTab === 'SECURITY' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Password Change Card */}
            <div className="lg:col-span-6 space-y-5">
              <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-wider text-white">Ubah Kata Sandi Admin</h3>
                    <p className="text-xs text-zinc-400 mt-0.5">Perbarui password login untuk melindungi data keuangan sekolah</p>
                  </div>
                </div>

                {passError && (
                  <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3.5 rounded-2xl flex items-center gap-2.5 text-xs font-bold animate-in fade-in">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                    <span>{passError}</span>
                  </div>
                )}

                {passSuccess && (
                  <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-3.5 rounded-2xl flex items-center gap-2.5 text-xs font-bold animate-in fade-in">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                    <span>{passSuccess}</span>
                  </div>
                )}

                <form onSubmit={handlePasswordChangeSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-zinc-300 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                      Password Saat Ini (Lama)
                    </label>
                    <div className="relative">
                      <input
                        type={showCurrentPass ? 'text' : 'password'}
                        required
                        value={currentPass}
                        onChange={e => setCurrentPass(e.target.value)}
                        placeholder="Masukkan password saat ini..."
                        className="w-full pl-3.5 pr-10 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-mono focus:outline-hidden focus:border-rose-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPass(!showCurrentPass)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                      >
                        {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-zinc-300 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                      Password Baru (Minimal 6 Karakter)
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPass ? 'text' : 'password'}
                        required
                        value={newPass}
                        onChange={e => setNewPass(e.target.value)}
                        placeholder="Ketik password baru yang kuat..."
                        className="w-full pl-3.5 pr-10 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-mono focus:outline-hidden focus:border-rose-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPass(!showNewPass)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                      >
                        {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    {newPass && (
                      <div className="mt-2 space-y-1.5">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-zinc-400">Kekuatan Sandi:</span>
                          <span className="font-bold text-white">{strength.text}</span>
                        </div>
                        <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden flex gap-1">
                          {[1, 2, 3, 4].map(idx => (
                            <div
                              key={idx}
                              className={`h-full flex-1 rounded-full ${
                                idx <= strength.level ? strength.color : 'bg-zinc-800'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-zinc-300 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                      Konfirmasi Password Baru
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPass ? 'text' : 'password'}
                        required
                        value={confirmPass}
                        onChange={e => setConfirmPass(e.target.value)}
                        placeholder="Ulangi password baru..."
                        className="w-full pl-3.5 pr-10 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-mono focus:outline-hidden focus:border-rose-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPass(!showConfirmPass)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                      >
                        {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isPassLoading}
                      className="w-full py-3 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-black uppercase tracking-wider rounded-xl shadow-lg transition-colors cursor-pointer flex items-center justify-center gap-2"
                    >
                      {isPassLoading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Menyimpan Password...</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4" />
                          <span>Simpan Perubahan Password</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Right: Admin Account Profile & Reset Data */}
            <div className="lg:col-span-6 space-y-5">
              <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black uppercase tracking-wider text-white">Identitas Petugas Admin</h3>
                      <p className="text-xs text-zinc-400 mt-0.5">Data penanggung jawab sistem dan bendahara sekolah</p>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsEditingAdminInfo(!isEditingAdminInfo)}
                    className="px-3 py-1.5 text-xs font-bold text-indigo-400 hover:text-white bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 rounded-xl transition-colors cursor-pointer"
                  >
                    {isEditingAdminInfo ? 'Batal Edit' : 'Edit Profil'}
                  </button>
                </div>

                {isEditingAdminInfo ? (
                  <form onSubmit={handleAdminInfoSubmit} className="space-y-3.5 text-xs">
                    <div>
                      <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1">
                        Nama Lengkap & Gelar
                      </label>
                      <input
                        type="text"
                        required
                        value={adminProfileForm.fullName}
                        onChange={e => setAdminProfileForm({ ...adminProfileForm, fullName: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-bold focus:outline-hidden focus:border-indigo-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1">
                          Username Login
                        </label>
                        <input
                          type="text"
                          required
                          value={adminProfileForm.username}
                          onChange={e => setAdminProfileForm({ ...adminProfileForm, username: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-mono focus:outline-hidden focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1">
                          NIP / Nomor Pegawai
                        </label>
                        <input
                          type="text"
                          value={adminProfileForm.nip}
                          onChange={e => setAdminProfileForm({ ...adminProfileForm, nip: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-mono focus:outline-hidden focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1">
                        Email Resmi Petugas
                      </label>
                      <input
                        type="email"
                        required
                        value={adminProfileForm.email}
                        onChange={e => setAdminProfileForm({ ...adminProfileForm, email: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white focus:outline-hidden focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1">
                        Jabatan / Posisi
                      </label>
                      <input
                        type="text"
                        required
                        value={adminProfileForm.roleTitle}
                        onChange={e => setAdminProfileForm({ ...adminProfileForm, roleTitle: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-bold focus:outline-hidden focus:border-indigo-500"
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-wider rounded-xl shadow-lg transition-colors cursor-pointer"
                      >
                        Simpan Identitas Admin
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 space-y-3 text-xs">
                    <div className="flex justify-between items-center pb-2 border-b border-zinc-800">
                      <span className="text-zinc-400">Nama Petugas:</span>
                      <span className="font-bold text-white text-sm">{adminAccount.fullName}</span>
                    </div>
                    <div className="flex justify-between items-center pb-2 border-b border-zinc-800">
                      <span className="text-zinc-400">Username Login:</span>
                      <span className="font-mono font-bold text-indigo-400">{adminAccount.username}</span>
                    </div>
                    <div className="flex justify-between items-center pb-2 border-b border-zinc-800">
                      <span className="text-zinc-400">NIP:</span>
                      <span className="font-mono text-zinc-300">{adminAccount.nip || '-'}</span>
                    </div>
                    <div className="flex justify-between items-center pb-2 border-b border-zinc-800">
                      <span className="text-zinc-400">Email:</span>
                      <span className="text-zinc-300">{adminAccount.email}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-400">Terakhir Ganti Password:</span>
                      <span className="font-mono text-[11px] text-zinc-400">
                        {adminAccount.lastPasswordChangedAt
                          ? `${formatTanggalIndo(adminAccount.lastPasswordChangedAt)} (${formatWaktuIndo(
                              adminAccount.lastPasswordChangedAt
                            )})`
                          : 'Bawaan Awal'}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Reset Factory Database Card */}
              <div className="bg-rose-500/5 p-6 rounded-3xl border border-rose-500/20 shadow-xl space-y-3">
                <div className="flex items-center gap-2.5 text-rose-400">
                  <AlertTriangle className="w-5 h-5" />
                  <h4 className="font-black text-xs uppercase tracking-wider">Reset Data Master ke Awal</h4>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Tindakan ini akan mengembalikan seluruh data tagihan, pembayaran, rombel kelas, dan skema beasiswa ke setelan contoh bawaan.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      if (confirm('PERINGATAN: Seluruh data transaksi lokal akan direset ke setelan awal. Lanjutkan?')) {
                        resetAllData();
                        showToast('success', 'Seluruh data berhasil direset ke setelan bawaan awal.');
                      }
                    }}
                    className="px-4 py-2 bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                  >
                    Reset Seluruh Data
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 5: RESET DATA KEUANGAN ==================== */}
      {activeTab === 'FINANCIAL_RESET' && (
        <FinancialResetManager onShowToast={showToast} />
      )}

      {/* ==================== TAB 6: BACKUP & RESTORE DATA ==================== */}
      {activeTab === 'BACKUP_RESTORE' && (
        <DataBackupRestoreManager onShowToast={showToast} />
      )}

      {/* ==================== MODAL: ADD / EDIT CLASS ==================== */}
      {isClassModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] rounded-3xl shadow-2xl border border-zinc-800 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-zinc-900 text-white px-6 py-5 flex items-center justify-between border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <GraduationCap className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-black uppercase tracking-wider">
                  {editingClass ? `Edit Data Kelas: ${editingClass.name}` : 'Tambah Kelas / Rombel Baru'}
                </h3>
              </div>
              <button
                onClick={() => setIsClassModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleClassSubmit} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-zinc-300 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                    Nama Kelas / Rombel *
                  </label>
                  <input
                    type="text"
                    required
                    value={classFormData.name}
                    onChange={e => setClassFormData({ ...classFormData, name: e.target.value })}
                    placeholder="misal: X MIPA 1, XI RPL 2"
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-bold text-sm focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                    Tingkat / Jenjang *
                  </label>
                  <select
                    value={classFormData.grade}
                    onChange={e => setClassFormData({ ...classFormData, grade: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-bold focus:outline-hidden focus:border-indigo-500"
                  >
                    <option value="X">Kelas X</option>
                    <option value="XI">Kelas XI</option>
                    <option value="XII">Kelas XII</option>
                    <option value="7">Kelas 7</option>
                    <option value="8">Kelas 8</option>
                    <option value="9">Kelas 9</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-zinc-300 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                  Jurusan / Program Peminatan
                </label>
                <input
                  type="text"
                  value={classFormData.major || ''}
                  onChange={e => setClassFormData({ ...classFormData, major: e.target.value })}
                  placeholder="misal: MIPA, IPS, Bahasa, Rekayasa Perangkat Lunak"
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-zinc-300 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                  Guru Wali Kelas
                </label>
                <input
                  type="text"
                  value={classFormData.homeroomTeacher || ''}
                  onChange={e => setClassFormData({ ...classFormData, homeroomTeacher: e.target.value })}
                  placeholder="misal: Drs. H. Ahmad Fauzi, M.Pd."
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-medium focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-zinc-300 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                    Ruangan Kelas
                  </label>
                  <input
                    type="text"
                    value={classFormData.roomNumber || ''}
                    onChange={e => setClassFormData({ ...classFormData, roomNumber: e.target.value })}
                    placeholder="R.101"
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-mono focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                    Kapasitas Siswa
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={classFormData.capacity}
                    onChange={e => setClassFormData({ ...classFormData, capacity: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-mono font-bold focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                    Tahun Ajaran
                  </label>
                  <input
                    type="text"
                    value={classFormData.academicYear || '2025/2026'}
                    onChange={e => setClassFormData({ ...classFormData, academicYear: e.target.value })}
                    placeholder="2025/2026"
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-mono focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsClassModalOpen(false)}
                  className="px-4 py-2.5 text-zinc-400 hover:text-white font-bold uppercase tracking-wider text-xs cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-wider text-xs rounded-xl shadow-lg cursor-pointer"
                >
                  {editingClass ? 'Simpan Perubahan Kelas' : 'Tambah Kelas'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: ADD / EDIT SCHOLARSHIP ==================== */}
      {isScholarshipModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] rounded-3xl shadow-2xl border border-zinc-800 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-zinc-900 text-white px-6 py-5 flex items-center justify-between border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <Award className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-black uppercase tracking-wider">
                  {editingScholarship ? `Edit Jenis Beasiswa: ${editingScholarship.name}` : 'Tambah Jenis Beasiswa Baru'}
                </h3>
              </div>
              <button
                onClick={() => setIsScholarshipModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleScholarshipSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-zinc-300 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                  Nama Skema Beasiswa / Bantuan *
                </label>
                <input
                  type="text"
                  required
                  value={scholarshipFormData.name}
                  onChange={e => setScholarshipFormData({ ...scholarshipFormData, name: e.target.value })}
                  placeholder="misal: Beasiswa Tahfidz Quran, KIP / Bantuan Yatim"
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-bold text-sm focus:outline-hidden focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-zinc-300 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                    Kode Singkat
                  </label>
                  <input
                    type="text"
                    value={scholarshipFormData.code}
                    onChange={e => setScholarshipFormData({ ...scholarshipFormData, code: e.target.value.toUpperCase() })}
                    placeholder="TAHFIDZ"
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-amber-400 font-mono font-bold focus:outline-hidden focus:border-amber-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-zinc-300 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                    Persentase Potongan / Diskon SPP (%) *
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      required
                      min="0"
                      max="100"
                      value={scholarshipFormData.discountPercentage}
                      onChange={e =>
                        setScholarshipFormData({
                          ...scholarshipFormData,
                          discountPercentage: Math.min(100, Math.max(0, Number(e.target.value))),
                        })
                      }
                      className="w-24 px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-emerald-400 font-mono font-black text-sm focus:outline-hidden focus:border-amber-500"
                    />
                    <div className="flex items-center gap-1 flex-wrap">
                      {[0, 25, 50, 75, 100].map(val => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setScholarshipFormData({ ...scholarshipFormData, discountPercentage: val })}
                          className={`px-2 py-1 rounded-md text-[10px] font-bold border transition-colors cursor-pointer ${
                            scholarshipFormData.discountPercentage === val
                              ? 'bg-amber-600 text-white border-amber-500'
                              : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
                          }`}
                        >
                          {val === 0 ? '0% Reguler' : val === 100 ? '100% Bebas' : `${val}%`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-zinc-300 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                  Keterangan & Kriteria Penerima
                </label>
                <textarea
                  rows={2}
                  value={scholarshipFormData.description}
                  onChange={e => setScholarshipFormData({ ...scholarshipFormData, description: e.target.value })}
                  placeholder="Kriteria persyaratan penerima beasiswa (misal: syarat hafalan min 5 juz, peringkat 1-3 paralel, KIP aktif)..."
                  className="w-full px-3.5 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-white focus:outline-hidden focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-300 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                    Sumber Dana / Donatur
                  </label>
                  <input
                    type="text"
                    value={scholarshipFormData.fundingSource || ''}
                    onChange={e => setScholarshipFormData({ ...scholarshipFormData, fundingSource: e.target.value })}
                    placeholder="Yayasan / BOS / Baznas / CSR"
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white focus:outline-hidden focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                    Kuota Penerima Siswa
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    value={scholarshipFormData.quota || 30}
                    onChange={e => setScholarshipFormData({ ...scholarshipFormData, quota: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-mono font-bold focus:outline-hidden focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={scholarshipFormData.isActive}
                    onChange={e => setScholarshipFormData({ ...scholarshipFormData, isActive: e.target.checked })}
                    className="w-4 h-4 rounded-sm bg-zinc-900 border-zinc-700 text-amber-600 focus:ring-amber-500"
                  />
                  <span className="font-bold text-white text-xs">
                    Aktifkan jenis beasiswa ini (dapat dipilih saat tambah/edit siswa)
                  </span>
                </label>
              </div>

              <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsScholarshipModalOpen(false)}
                  className="px-4 py-2.5 text-zinc-400 hover:text-white font-bold uppercase tracking-wider text-xs cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-black uppercase tracking-wider text-xs rounded-xl shadow-lg cursor-pointer"
                >
                  {editingScholarship ? 'Simpan Perubahan Beasiswa' : 'Tambah Beasiswa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: ADD / EDIT FEE CATEGORY ==================== */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] rounded-3xl shadow-2xl border border-zinc-800 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-zinc-900 text-white px-6 py-5 flex items-center justify-between border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <CreditCard className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-black uppercase tracking-wider">
                  {editingCategory ? 'Edit Tarif Biaya Pendidikan' : 'Tambah Jenis Biaya Pendidikan'}
                </h3>
              </div>
              <button
                onClick={() => setIsCategoryModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCategorySubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                  Nama Jenis Biaya / Tagihan
                </label>
                <input
                  type="text"
                  required
                  value={categoryFormData.name}
                  onChange={e => setCategoryFormData({ ...categoryFormData, name: e.target.value })}
                  placeholder="misal: SPP Bulanan, Uang Gedung"
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-bold focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                  Deskripsi / Rincian Biaya
                </label>
                <textarea
                  rows={2}
                  value={categoryFormData.description}
                  onChange={e => setCategoryFormData({ ...categoryFormData, description: e.target.value })}
                  placeholder="Keterangan peruntukan biaya..."
                  className="w-full px-3.5 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-white focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                    Nominal Standar (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="10000"
                    value={categoryFormData.defaultAmount}
                    onChange={e => setCategoryFormData({ ...categoryFormData, defaultAmount: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-emerald-400 font-mono font-bold text-sm focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                    Jatuh Tempo (Tgl Tiap Bulan)
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="31"
                    value={categoryFormData.dueDayOfMonth}
                    onChange={e => setCategoryFormData({ ...categoryFormData, dueDayOfMonth: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-mono font-bold focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={categoryFormData.isRecurring}
                    onChange={e => setCategoryFormData({ ...categoryFormData, isRecurring: e.target.checked })}
                    className="w-4 h-4 rounded-sm bg-zinc-900 border-zinc-700 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="font-bold text-white text-xs">
                    Tagihan Rutin Tiap Bulan (SPP, Catering, Ekskul, dsb)
                  </span>
                </label>
              </div>

              <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2.5 text-zinc-400 hover:text-white font-bold uppercase tracking-wider text-xs cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-wider text-xs rounded-xl shadow-lg cursor-pointer"
                >
                  Simpan Tarif
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: ADD / EDIT BANK ACCOUNT ==================== */}
      {isBankModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] rounded-3xl shadow-2xl border border-zinc-800 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-zinc-900 text-white px-6 py-5 flex items-center justify-between border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <Landmark className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-black uppercase tracking-wider">
                  {editingBank ? 'Edit Rekening Bank' : 'Tambah Rekening Bank Resmi'}
                </h3>
              </div>
              <button
                onClick={() => setIsBankModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBankSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                  Nama Bank / Provider
                </label>
                <select
                  value={bankFormData.bankName}
                  onChange={e => setBankFormData({ ...bankFormData, bankName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-bold focus:outline-hidden focus:border-indigo-500"
                >
                  <option value="BCA (Bank Central Asia)">BCA (Bank Central Asia)</option>
                  <option value="Bank Mandiri">Bank Mandiri</option>
                  <option value="BRI (Bank Rakyat Indonesia)">BRI (Bank Rakyat Indonesia)</option>
                  <option value="BNI (Bank Negara Indonesia)">BNI (Bank Negara Indonesia)</option>
                  <option value="BSI (Bank Syariah Indonesia)">BSI (Bank Syariah Indonesia)</option>
                  <option value="Bank Jatim">Bank Jatim</option>
                  <option value="Bank Jateng">Bank Jateng</option>
                  <option value="Bank DKI">Bank DKI</option>
                  <option value="Bank BJB">Bank BJB</option>
                  <option value="CIMB Niaga">CIMB Niaga</option>
                  <option value="Bank Muamalat">Bank Muamalat</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                  Nomor Rekening / Virtual Account
                </label>
                <input
                  type="text"
                  required
                  value={bankFormData.accountNumber}
                  onChange={e => setBankFormData({ ...bankFormData, accountNumber: e.target.value })}
                  placeholder="misal: 8870192838472"
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-indigo-400 font-mono font-bold text-sm focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                  Atas Nama (Nama Pemilik Rekening Resmi)
                </label>
                <input
                  type="text"
                  required
                  value={bankFormData.accountHolder}
                  onChange={e => setBankFormData({ ...bankFormData, accountHolder: e.target.value })}
                  placeholder="misal: Yayasan / SMK EduPay Nusantara"
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-bold focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-zinc-400 uppercase tracking-wider text-[10px] font-bold mb-1.5">
                  Kantor Cabang / KCP (Opsional)
                </label>
                <input
                  type="text"
                  value={bankFormData.branch}
                  onChange={e => setBankFormData({ ...bankFormData, branch: e.target.value })}
                  placeholder="misal: KCP Kemang Raya"
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={bankFormData.isActive}
                    onChange={e => setBankFormData({ ...bankFormData, isActive: e.target.checked })}
                    className="w-4 h-4 rounded-sm bg-zinc-900 border-zinc-700 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="font-bold text-white text-xs">
                    Aktifkan rekening ini sebagai tujuan pembayaran resmi
                  </span>
                </label>
              </div>

              <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsBankModalOpen(false)}
                  className="px-4 py-2.5 text-zinc-400 hover:text-white font-bold uppercase tracking-wider text-xs cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-wider text-xs rounded-xl shadow-lg cursor-pointer"
                >
                  {editingBank ? 'Simpan Perubahan' : 'Tambah Rekening'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
