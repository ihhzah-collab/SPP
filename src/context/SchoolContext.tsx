import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  AdminAccount,
  AutoReminderRule,
  BankAccount,
  EduPayBackupData,
  EduPayBackupMetadata,
  FeeCategory,
  FinancialResetScope,
  Invoice,
  InvoiceStatus,
  NotificationChannel,
  NotificationLog,
  NotificationTrigger,
  PaymentMethod,
  PaymentRecord,
  ScholarshipScheme,
  SchoolClass,
  SchoolProfile,
  Student,
} from '../types';
import {
  initialAdminAccount,
  initialAutoReminderRules,
  initialClasses,
  initialFeeCategories,
  initialInvoices,
  initialNotificationLogs,
  initialPaymentRecords,
  initialScholarships,
  initialSchoolProfile,
  initialStudents,
} from '../data/initialData';
import {
  compileMessageTemplate,
  formatRupiah,
  formatTanggalIndo,
  formatWaktuIndo,
  generateRandomVA,
} from '../utils/formatters';

interface SchoolContextType {
  // States
  students: Student[];
  classes: SchoolClass[];
  scholarships: ScholarshipScheme[];
  feeCategories: FeeCategory[];
  invoices: Invoice[];
  paymentRecords: PaymentRecord[];
  notificationLogs: NotificationLog[];
  autoReminderRules: AutoReminderRule[];
  schoolProfile: SchoolProfile;
  adminAccount: AdminAccount;
  isAdminAuthenticated: boolean;
  currentRole: 'ADMIN' | 'PARENT';
  activeAdminTab: 'DASHBOARD' | 'INVOICES' | 'POS' | 'STUDENTS' | 'NOTIFICATIONS' | 'REPORTS' | 'SETTINGS';
  selectedParentStudentId: string;
  selectedReceiptData: { invoice: Invoice; student: Student; payment?: PaymentRecord } | null;
  phoneSimulatorData: NotificationLog | null;
  activeAutomatedBatch: boolean;

  // Setters & Auth
  setCurrentRole: (role: 'ADMIN' | 'PARENT') => void;
  setActiveAdminTab: (tab: 'DASHBOARD' | 'INVOICES' | 'POS' | 'STUDENTS' | 'NOTIFICATIONS' | 'REPORTS' | 'SETTINGS') => void;
  setSelectedParentStudentId: (id: string) => void;
  adminLogin: (username: string, password: string) => { success: boolean; message: string };
  adminLogout: () => void;
  changeAdminPassword: (currentPassword: string, newPassword: string) => { success: boolean; message: string };
  updateAdminProfile: (updates: Partial<AdminAccount>) => void;

  // Student actions
  addStudent: (studentData: Omit<Student, 'id'>) => Student;
  importStudentsBulk: (studentsData: Omit<Student, 'id'>[]) => number;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  deleteStudent: (id: string) => void;

  // School Class actions
  addClass: (classData: Omit<SchoolClass, 'id'>) => SchoolClass;
  updateClass: (id: string, updates: Partial<SchoolClass>) => void;
  deleteClass: (id: string) => { success: boolean; message: string };

  // Scholarship Scheme actions
  addScholarship: (data: Omit<ScholarshipScheme, 'id'>) => ScholarshipScheme;
  updateScholarship: (id: string, updates: Partial<ScholarshipScheme>) => void;
  deleteScholarship: (id: string) => { success: boolean; message: string };

  // Fee Category actions
  addFeeCategory: (categoryData: Omit<FeeCategory, 'id'>) => void;
  updateFeeCategory: (id: string, updates: Partial<FeeCategory>) => void;

  // Bank Account actions
  addBankAccount: (accountData: Omit<BankAccount, 'id'>) => void;
  updateBankAccount: (id: string, updates: Partial<BankAccount>) => void;
  deleteBankAccount: (id: string) => void;

  // Invoice actions
  createSingleInvoice: (data: {
    studentId: string;
    feeCategoryId: string;
    title: string;
    period: string;
    amount: number;
    discountAmount?: number;
    dueDate: string;
    notes?: string;
  }) => Invoice;
  bulkGenerateInvoices: (params: {
    targetClasses: string[];
    feeCategoryId: string;
    period: string;
    dueDate: string;
    customAmount?: number;
  }) => { createdCount: number; totalNominal: number };
  deleteInvoice: (id: string) => void;

  // Payment actions
  processPayment: (params: {
    invoiceId: string;
    amount: number;
    paymentMethod: PaymentMethod;
    cashierName?: string;
    notes?: string;
    proofImageUrl?: string;
    sendAutoReceiptNotification?: boolean;
    installmentNo?: number;
    totalInstallments?: number;
    isNonRoutine?: boolean;
  }) => PaymentRecord;

  // Notification actions
  sendNotification: (params: {
    invoiceId: string;
    triggerType: NotificationTrigger;
    customTemplate?: string;
    channel?: NotificationChannel;
  }) => NotificationLog;
  blastRemindersByCondition: (condition: 'OVERDUE' | 'DUE_SOON' | 'ALL_UNPAID' | 'RULE', ruleId?: string) => {
    dispatchedCount: number;
    recipients: string[];
  };
  updateReminderRule: (id: string, updates: Partial<AutoReminderRule>) => void;
  updateSchoolProfile: (updates: Partial<SchoolProfile>) => void;
  
  // UI Dialog & Helpers
  openReceiptModal: (invoiceId: string, paymentId?: string) => void;
  closeReceiptModal: () => void;
  openPhoneSimulator: (log: NotificationLog) => void;
  closePhoneSimulator: () => void;

  // Financial Reset & Factory Reset
  resetFinancialData: (scope: FinancialResetScope) => { success: boolean; message: string; affectedInvoices: number; affectedPayments: number };
  resetAllFinancials: () => { success: boolean; message: string };
  resetAllPaymentsOnly: () => { success: boolean; message: string; affectedInvoices: number; affectedPayments: number };
  resetPOSPaymentsOnly: () => { success: boolean; message: string; affectedPayments: number };
  resetNotificationLogsOnly: () => { success: boolean; message: string };
  resetAllData: () => void;

  // Persistence & Sync
  lastSavedAt: string;
  forceSaveAll: () => void;

  // Theming (Tema Cerah / Tema Gelap)
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;

  // Backup & Restore
  exportBackupJSON: (scope?: 'ALL' | 'FINANCIAL_ONLY' | 'MASTER_ONLY') => EduPayBackupData;
  downloadBackupFile: (scope?: 'ALL' | 'FINANCIAL_ONLY' | 'MASTER_ONLY', customFileName?: string) => void;
  restoreBackupJSON: (backupData: EduPayBackupData, options?: { restoreMaster?: boolean; restoreFinancial?: boolean; restoreProfile?: boolean }) => { success: boolean; message: string; details?: any };
}

const SchoolContext = createContext<SchoolContextType | undefined>(undefined);

const STORAGE_KEYS = {
  STUDENTS: 'edupay_students_v1',
  CLASSES: 'edupay_classes_v1',
  SCHOLARSHIPS: 'edupay_scholarships_v1',
  FEES: 'edupay_fees_v1',
  INVOICES: 'edupay_invoices_v1',
  PAYMENTS: 'edupay_payments_v1',
  NOTIFICATIONS: 'edupay_notifs_v1',
  RULES: 'edupay_rules_v1',
  PROFILE: 'edupay_profile_v1',
  ADMIN: 'edupay_admin_account_v1',
  ADMIN_AUTH: 'edupay_admin_session_auth_v1',
  CURRENT_ROLE: 'edupay_current_role_v1',
  ACTIVE_TAB: 'edupay_active_admin_tab_v1',
  PARENT_STUDENT: 'edupay_parent_student_id_v1',
  LAST_SAVED: 'edupay_last_saved_at_v1',
  THEME: 'edupay_theme_v1',
};

// Resilient parsing helper to prevent blank screen crashes from corrupt/outdated localStorage
function safeGetJSON<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const saved = localStorage.getItem(key);
    if (!saved || saved === 'undefined' || saved === 'null') return fallback;
    const parsed = JSON.parse(saved);
    return parsed ?? fallback;
  } catch (err) {
    console.warn(`[EduPay] Failed to parse localStorage key "${key}", using defaults:`, err);
    return fallback;
  }
}

export const SchoolProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load from localStorage or seed with safe fallback
  const [students, setStudents] = useState<Student[]>(() => safeGetJSON(STORAGE_KEYS.STUDENTS, initialStudents));
  const [classes, setClasses] = useState<SchoolClass[]>(() => safeGetJSON(STORAGE_KEYS.CLASSES, initialClasses));
  const [scholarships, setScholarships] = useState<ScholarshipScheme[]>(() => safeGetJSON(STORAGE_KEYS.SCHOLARSHIPS, initialScholarships));
  const [feeCategories, setFeeCategories] = useState<FeeCategory[]>(() => safeGetJSON(STORAGE_KEYS.FEES, initialFeeCategories));
  const [invoices, setInvoices] = useState<Invoice[]>(() => safeGetJSON(STORAGE_KEYS.INVOICES, initialInvoices));
  const [paymentRecords, setPaymentRecords] = useState<PaymentRecord[]>(() => safeGetJSON(STORAGE_KEYS.PAYMENTS, initialPaymentRecords));
  const [notificationLogs, setNotificationLogs] = useState<NotificationLog[]>(() => safeGetJSON(STORAGE_KEYS.NOTIFICATIONS, initialNotificationLogs));
  const [autoReminderRules, setAutoReminderRules] = useState<AutoReminderRule[]>(() => safeGetJSON(STORAGE_KEYS.RULES, initialAutoReminderRules));
  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile>(() => safeGetJSON(STORAGE_KEYS.PROFILE, initialSchoolProfile));
  const [adminAccount, setAdminAccount] = useState<AdminAccount>(() => safeGetJSON(STORAGE_KEYS.ADMIN, initialAdminAccount));

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      if (typeof window === 'undefined') return false;
      const session = sessionStorage.getItem(STORAGE_KEYS.ADMIN_AUTH);
      if (session === 'true') return true;
      const local = localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH);
      return local === 'true';
    } catch {
      return false;
    }
  });

  // UI state with persistence across page reloads / redeployments
  const [currentRole, setCurrentRole] = useState<'ADMIN' | 'PARENT'>(() => {
    const saved = safeGetJSON<'ADMIN' | 'PARENT'>(STORAGE_KEYS.CURRENT_ROLE, 'ADMIN');
    return saved === 'PARENT' ? 'PARENT' : 'ADMIN';
  });
  const [activeAdminTab, setActiveAdminTab] = useState<'DASHBOARD' | 'INVOICES' | 'POS' | 'STUDENTS' | 'NOTIFICATIONS' | 'REPORTS' | 'SETTINGS'>(() => {
    return safeGetJSON(STORAGE_KEYS.ACTIVE_TAB, 'DASHBOARD');
  });
  const [selectedParentStudentId, setSelectedParentStudentId] = useState<string>(() => {
    return safeGetJSON(STORAGE_KEYS.PARENT_STUDENT, initialStudents[0]?.id || '');
  });
  const [selectedReceiptData, setSelectedReceiptData] = useState<{ invoice: Invoice; student: Student; payment?: PaymentRecord } | null>(null);
  const [phoneSimulatorData, setPhoneSimulatorData] = useState<NotificationLog | null>(null);
  const [activeAutomatedBatch, setActiveAutomatedBatch] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string>(() => {
    return safeGetJSON(STORAGE_KEYS.LAST_SAVED, new Date().toISOString());
  });
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
    const saved = safeGetJSON<'light' | 'dark'>(STORAGE_KEYS.THEME, 'light');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const setTheme = (newTheme: 'light' | 'dark') => {
    setThemeState(newTheme);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, JSON.stringify(newTheme));
    } catch {
      // ignore
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  useEffect(() => {
    try {
      const root = document.documentElement;
      if (theme === 'light') {
        root.classList.add('theme-light');
        root.classList.remove('theme-dark');
        root.setAttribute('data-theme', 'light');
        document.body.classList.add('theme-light');
        document.body.classList.remove('theme-dark');
      } else {
        root.classList.add('theme-dark');
        root.classList.remove('theme-light');
        root.setAttribute('data-theme', 'dark');
        document.body.classList.add('theme-dark');
        document.body.classList.remove('theme-light');
      }
      localStorage.setItem(STORAGE_KEYS.THEME, JSON.stringify(theme));
    } catch (err) {
      console.warn('[EduPay] Failed to apply theme:', err);
    }
  }, [theme]);

  // Synchronous Refs to prevent stale closure issues in async callbacks / timeouts
  const studentsRef = useRef(students);
  studentsRef.current = students;
  const classesRef = useRef(classes);
  classesRef.current = classes;
  const scholarshipsRef = useRef(scholarships);
  scholarshipsRef.current = scholarships;
  const feeCategoriesRef = useRef(feeCategories);
  feeCategoriesRef.current = feeCategories;
  const invoicesRef = useRef(invoices);
  invoicesRef.current = invoices;
  const paymentRecordsRef = useRef(paymentRecords);
  paymentRecordsRef.current = paymentRecords;
  const autoReminderRulesRef = useRef(autoReminderRules);
  autoReminderRulesRef.current = autoReminderRules;
  const schoolProfileRef = useRef(schoolProfile);
  schoolProfileRef.current = schoolProfile;
  const adminAccountRef = useRef(adminAccount);
  adminAccountRef.current = adminAccount;

  // Helper to record save timestamp
  const markSaved = () => {
    const nowIso = new Date().toISOString();
    setLastSavedAt(nowIso);
    try {
      localStorage.setItem(STORAGE_KEYS.LAST_SAVED, JSON.stringify(nowIso));
    } catch {
      // ignore
    }
  };

  // Immediate Force Save function
  const forceSaveAll = () => {
    try {
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(studentsRef.current));
      localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(classesRef.current));
      localStorage.setItem(STORAGE_KEYS.SCHOLARSHIPS, JSON.stringify(scholarshipsRef.current));
      localStorage.setItem(STORAGE_KEYS.FEES, JSON.stringify(feeCategoriesRef.current));
      localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(invoicesRef.current));
      localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(paymentRecordsRef.current));
      localStorage.setItem(STORAGE_KEYS.RULES, JSON.stringify(autoReminderRulesRef.current));
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(schoolProfileRef.current));
      localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(adminAccountRef.current));
      markSaved();
    } catch (e) {
      console.warn('[EduPay] Force save encountered an issue:', e);
    }
  };

  // Sync state to localStorage immediately upon changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    markSaved();
  }, [students]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(classes));
    markSaved();
  }, [classes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SCHOLARSHIPS, JSON.stringify(scholarships));
    markSaved();
  }, [scholarships]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FEES, JSON.stringify(feeCategories));
    markSaved();
  }, [feeCategories]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(invoices));
    markSaved();
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(paymentRecords));
    markSaved();
  }, [paymentRecords]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notificationLogs));
  }, [notificationLogs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RULES, JSON.stringify(autoReminderRules));
    markSaved();
  }, [autoReminderRules]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(schoolProfile));
    markSaved();
  }, [schoolProfile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(adminAccount));
    markSaved();
  }, [adminAccount]);

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, isAdminAuthenticated ? 'true' : 'false');
    localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, isAdminAuthenticated ? 'true' : 'false');
  }, [isAdminAuthenticated]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CURRENT_ROLE, JSON.stringify(currentRole));
  }, [currentRole]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_TAB, JSON.stringify(activeAdminTab));
  }, [activeAdminTab]);

  useEffect(() => {
    if (selectedParentStudentId) {
      localStorage.setItem(STORAGE_KEYS.PARENT_STUDENT, JSON.stringify(selectedParentStudentId));
    }
  }, [selectedParentStudentId]);

  // Window beforeunload safeguard
  useEffect(() => {
    const handleUnload = () => {
      forceSaveAll();
    };
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, []);

  // Automated Status Evaluator (mark overdue if dueDate < today and not paid)
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setInvoices(prev =>
      prev.map(inv => {
        if (inv.status === 'UNPAID' && inv.dueDate < today) {
          return { ...inv, status: 'OVERDUE' };
        }
        return inv;
      })
    );
  }, []);

  // Student Actions
  const addStudent = (studentData: Omit<Student, 'id'>): Student => {
    const newId = `STD-${String(students.length + 1).padStart(3, '0')}`;
    const newStudent: Student = {
      ...studentData,
      username: studentData.username?.trim() || studentData.nisn,
      password: studentData.password?.trim() || studentData.nisn,
      id: newId,
    };
    setStudents(prev => [newStudent, ...prev]);
    return newStudent;
  };

  const importStudentsBulk = (studentsData: Omit<Student, 'id'>[]): number => {
    if (!studentsData.length) return 0;
    const newStudents: Student[] = studentsData.map((data, index) => {
      const newId = `STD-${String(students.length + index + 1).padStart(3, '0')}`;
      return {
        ...data,
        username: data.username?.trim() || data.nisn,
        password: data.password?.trim() || data.nisn,
        id: newId,
      };
    });
    setStudents(prev => [...newStudents, ...prev]);
    return newStudents.length;
  };

  const updateStudent = (id: string, updates: Partial<Student>) => {
    setStudents(prev => prev.map(s => (s.id === id ? { ...s, ...updates } : s)));
  };

  const deleteStudent = (id: string) => {
    setStudents(prev => prev.filter(s => s.id !== id));
  };

  // School Class Actions
  const addClass = (classData: Omit<SchoolClass, 'id'>): SchoolClass => {
    const newId = `CLS-${Date.now().toString().slice(-6)}`;
    const newClass: SchoolClass = {
      ...classData,
      id: newId,
    };
    setClasses(prev => [...prev, newClass]);
    return newClass;
  };

  const updateClass = (id: string, updates: Partial<SchoolClass>) => {
    const currentClass = classes.find(c => c.id === id);
    if (!currentClass) return;

    const oldName = currentClass.name;
    const newName = updates.name;

    setClasses(prev => prev.map(c => (c.id === id ? { ...c, ...updates } : c)));

    // If class name changed, also synchronize all existing students in this class
    if (newName && newName !== oldName) {
      setStudents(prev =>
        prev.map(s =>
          s.className === oldName
            ? { ...s, className: newName, classGrade: updates.grade || s.classGrade }
            : s
        )
      );
    }
  };

  const deleteClass = (id: string): { success: boolean; message: string } => {
    const target = classes.find(c => c.id === id);
    if (!target) return { success: false, message: 'Kelas tidak ditemukan.' };

    const enrolledStudents = students.filter(s => s.className === target.name);
    if (enrolledStudents.length > 0) {
      return {
        success: false,
        message: `Tidak dapat menghapus kelas "${target.name}" karena masih memiliki ${enrolledStudents.length} siswa terdaftar. Silakan pindahkan kelas siswa terlebih dahulu.`,
      };
    }

    setClasses(prev => prev.filter(c => c.id !== id));
    return { success: true, message: `Kelas "${target.name}" berhasil dihapus.` };
  };

  // Scholarship Scheme Actions
  const addScholarship = (data: Omit<ScholarshipScheme, 'id'>): ScholarshipScheme => {
    const newId = `SCH-${Date.now().toString().slice(-6)}`;
    const newScholarship: ScholarshipScheme = {
      ...data,
      id: newId,
    };
    setScholarships(prev => [...prev, newScholarship]);
    return newScholarship;
  };

  const updateScholarship = (id: string, updates: Partial<ScholarshipScheme>) => {
    const currentScholarship = scholarships.find(s => s.id === id);
    if (!currentScholarship) return;

    const oldName = currentScholarship.name;
    const newName = updates.name;
    const newDiscount = updates.discountPercentage;

    setScholarships(prev => prev.map(s => (s.id === id ? { ...s, ...updates } : s)));

    // Synchronize students who have this scholarship type
    if (newName && newName !== oldName) {
      setStudents(prev =>
        prev.map(s =>
          s.scholarshipType === oldName
            ? {
                ...s,
                scholarshipType: newName,
                discountPercentage: newDiscount !== undefined ? newDiscount : s.discountPercentage,
              }
            : s
        )
      );
    }
  };

  const deleteScholarship = (id: string): { success: boolean; message: string } => {
    const target = scholarships.find(s => s.id === id);
    if (!target) return { success: false, message: 'Jenis beasiswa tidak ditemukan.' };

    const activeRecipients = students.filter(s => s.scholarshipType === target.name);
    if (activeRecipients.length > 0) {
      return {
        success: false,
        message: `Tidak dapat menghapus skema beasiswa "${target.name}" karena terdapat ${activeRecipients.length} siswa penerima aktif. Ubah status beasiswa siswa terlebih dahulu.`,
      };
    }

    setScholarships(prev => prev.filter(s => s.id !== id));
    return { success: true, message: `Jenis beasiswa "${target.name}" berhasil dihapus.` };
  };

  // Fee Category Actions
  const addFeeCategory = (categoryData: Omit<FeeCategory, 'id'>) => {
    const newId = `CAT-${categoryData.code}-${Date.now().toString().slice(-4)}`;
    setFeeCategories(prev => [...prev, { ...categoryData, id: newId }]);
  };

  const updateFeeCategory = (id: string, updates: Partial<FeeCategory>) => {
    setFeeCategories(prev => prev.map(c => (c.id === id ? { ...c, ...updates } : c)));
  };

  // Bank Account Actions
  const addBankAccount = (accountData: Omit<BankAccount, 'id'>) => {
    const newId = `BANK-${Date.now().toString().slice(-4)}`;
    setSchoolProfile(prev => ({
      ...prev,
      bankAccounts: [...prev.bankAccounts, { ...accountData, id: newId }],
    }));
  };

  const updateBankAccount = (id: string, updates: Partial<BankAccount>) => {
    setSchoolProfile(prev => ({
      ...prev,
      bankAccounts: prev.bankAccounts.map(acc => (acc.id === id ? { ...acc, ...updates } : acc)),
    }));
  };

  const deleteBankAccount = (id: string) => {
    setSchoolProfile(prev => ({
      ...prev,
      bankAccounts: prev.bankAccounts.filter(acc => acc.id !== id),
    }));
  };

  // Invoice Actions
  const createSingleInvoice = (data: {
    studentId: string;
    feeCategoryId: string;
    title: string;
    period: string;
    amount: number;
    discountAmount?: number;
    dueDate: string;
    notes?: string;
  }): Invoice => {
    const student = students.find(s => s.id === data.studentId);
    const category = feeCategories.find(c => c.id === data.feeCategoryId);

    let discount = data.discountAmount || 0;
    if (student && student.discountPercentage > 0 && !data.discountAmount) {
      discount = (data.amount * student.discountPercentage) / 100;
    }

    const final = Math.max(0, data.amount - discount);
    const invCount = invoices.length + 1;
    const invNumber = `INV/${new Date().getFullYear()}/${String(new Date().getMonth() + 1).padStart(2, '0')}/${String(invCount).padStart(3, '0')}`;

    const isNonRoutine = category ? !category.isRecurring : !data.title?.toLowerCase().includes('spp');

    const newInvoice: Invoice = {
      id: `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      invoiceNumber: invNumber,
      studentId: data.studentId,
      feeCategoryId: data.feeCategoryId,
      title: data.title || `${category?.name || 'Tagihan'} - ${data.period}`,
      period: data.period,
      academicYear: student?.academicYear || schoolProfile.academicYearActive,
      amount: data.amount,
      discountAmount: discount,
      finalAmount: final,
      paidAmount: 0,
      status: final === 0 ? 'PAID' : 'UNPAID',
      dueDate: data.dueDate,
      createdAt: new Date().toISOString(),
      virtualAccount: generateRandomVA('BCA', student?.nis || String(Date.now())),
      notes: data.notes || '',
      isNonRoutine,
      installmentPlan: isNonRoutine ? 3 : 1,
      currentInstallment: 0,
      installmentHistory: [],
    };

    invoicesRef.current = [newInvoice, ...invoicesRef.current];
    setInvoices(prev => [newInvoice, ...prev]);

    // Send auto notification for new invoice
    if (newInvoice.status === 'UNPAID') {
      setTimeout(() => {
        sendNotification({
          invoiceId: newInvoice.id,
          triggerType: 'AUTO_H7',
          channel: 'WHATSAPP',
        });
      }, 300);
    }

    return newInvoice;
  };

  const bulkGenerateInvoices = (params: {
    targetClasses: string[];
    feeCategoryId: string;
    period: string;
    dueDate: string;
    customAmount?: number;
  }): { createdCount: number; totalNominal: number } => {
    const category = feeCategoriesRef.current.find(c => c.id === params.feeCategoryId) || feeCategories.find(c => c.id === params.feeCategoryId);
    if (!category) return { createdCount: 0, totalNominal: 0 };

    const targetStudents = (studentsRef.current.length > 0 ? studentsRef.current : students).filter(
      s => s.status === 'Aktif' && (params.targetClasses.includes('ALL') || params.targetClasses.includes(s.className))
    );

    let createdCount = 0;
    let totalNominal = 0;
    const newInvoicesList: Invoice[] = [];

    targetStudents.forEach((student, idx) => {
      const baseAmount = params.customAmount || category.defaultAmount;
      const discount = (baseAmount * (student.discountPercentage || 0)) / 100;
      const finalAmount = Math.max(0, baseAmount - discount);

      const invIndex = (invoicesRef.current.length || invoices.length) + idx + 1;
      const invNumber = `INV/${new Date().getFullYear()}/${String(new Date().getMonth() + 1).padStart(2, '0')}/${String(invIndex).padStart(3, '0')}`;

      const isNonRoutine = !category.isRecurring;
      const newInv: Invoice = {
        id: `INV-${Date.now()}-${idx}-${Math.floor(Math.random() * 100)}`,
        invoiceNumber: invNumber,
        studentId: student.id,
        feeCategoryId: category.id,
        title: `${category.name} - ${params.period}`,
        period: params.period,
        academicYear: student.academicYear,
        amount: baseAmount,
        discountAmount: discount,
        finalAmount: finalAmount,
        paidAmount: 0,
        status: finalAmount === 0 ? 'PAID' : 'UNPAID',
        dueDate: params.dueDate,
        createdAt: new Date().toISOString(),
        virtualAccount: generateRandomVA('BCA', student.nis),
        notes: `Generate massal kelas ${student.className}`,
        isNonRoutine,
        installmentPlan: isNonRoutine ? 3 : 1,
        currentInstallment: 0,
        installmentHistory: [],
      };

      newInvoicesList.push(newInv);
      createdCount++;
      totalNominal += finalAmount;
    });

    invoicesRef.current = [...newInvoicesList, ...invoicesRef.current];
    setInvoices(prev => [...newInvoicesList, ...prev]);

    // Dispatch automatic bulk notifications to parents
    setActiveAutomatedBatch(true);
    setTimeout(() => {
      newInvoicesList.forEach((inv, i) => {
        if (inv.status === 'UNPAID') {
          setTimeout(() => {
            sendNotification({
              invoiceId: inv.id,
              triggerType: 'AUTO_H7',
              channel: 'WHATSAPP',
            });
          }, i * 150);
        }
      });
      setActiveAutomatedBatch(false);
    }, 500);

    return { createdCount, totalNominal };
  };

  const deleteInvoice = (id: string) => {
    invoicesRef.current = invoicesRef.current.filter(inv => inv.id !== id);
    setInvoices(prev => prev.filter(inv => inv.id !== id));
  };

  // Payment Processing
  const processPayment = (params: {
    invoiceId: string;
    amount: number;
    paymentMethod: PaymentMethod;
    cashierName?: string;
    notes?: string;
    proofImageUrl?: string;
    sendAutoReceiptNotification?: boolean;
    installmentNo?: number;
    totalInstallments?: number;
    isNonRoutine?: boolean;
  }): PaymentRecord => {
    const invoice = invoicesRef.current.find(inv => inv.id === params.invoiceId) || invoices.find(inv => inv.id === params.invoiceId);
    const receiptNum = `KWT/${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}/${String(paymentRecordsRef.current.length + 1).padStart(3, '0')}`;
    const paidTimestamp = new Date().toISOString();

    if (!invoice) {
      console.warn(`[processPayment] Invoice with ID ${params.invoiceId} not found, generating fallback record.`);
      const fallbackRecord: PaymentRecord = {
        id: `PAY-${Date.now()}`,
        receiptNumber: receiptNum,
        invoiceId: params.invoiceId,
        studentId: '',
        amount: params.amount,
        paymentMethod: params.paymentMethod,
        paymentChannelDetails: `${params.paymentMethod} - Ref #${receiptNum}`,
        cashierName: params.cashierName || 'Sistem Gateway Terintegrasi',
        paidAt: paidTimestamp,
        proofImageUrl: params.proofImageUrl,
        notes: params.notes || 'Pembayaran berhasil diproses',
        isNonRoutine: params.isNonRoutine,
        installmentNo: params.installmentNo || 1,
        totalInstallments: params.totalInstallments || 1,
      };
      setPaymentRecords(prev => [fallbackRecord, ...prev]);
      return fallbackRecord;
    }

    const student = studentsRef.current.find(s => s.id === invoice.studentId) || students.find(s => s.id === invoice.studentId);
    const isNonRoutine = params.isNonRoutine ?? (invoice.isNonRoutine ?? !invoice.title?.toLowerCase().includes('spp'));
    const totalPaidBefore = invoice.paidAmount || 0;
    const totalPaidAfter = totalPaidBefore + params.amount;
    const isFullyPaid = totalPaidAfter >= invoice.finalAmount;
    const remainingAfter = Math.max(0, invoice.finalAmount - totalPaidAfter);

    const historyCount = (invoice.installmentHistory?.length || 0) + 1;
    const installmentNumber = params.installmentNo || historyCount;
    const totalInstallmentsPlan = params.totalInstallments || invoice.installmentPlan || (isNonRoutine ? 3 : 1);

    const paymentRecord: PaymentRecord = {
      id: `PAY-${Date.now()}`,
      receiptNumber: receiptNum,
      invoiceId: invoice.id,
      studentId: invoice.studentId,
      amount: params.amount,
      paymentMethod: params.paymentMethod,
      paymentChannelDetails: `${params.paymentMethod} - Ref #${receiptNum}`,
      cashierName: params.cashierName || 'Sistem Gateway Terintegrasi',
      paidAt: paidTimestamp,
      proofImageUrl: params.proofImageUrl,
      notes: params.notes || (isNonRoutine ? `Pembayaran Non-Rutin - Angsuran Ke-${installmentNumber} dari ${totalInstallmentsPlan}` : 'Pembayaran berhasil diverifikasi'),
      isNonRoutine,
      installmentNo: installmentNumber,
      totalInstallments: totalInstallmentsPlan,
      remainingAmountAfterPayment: remainingAfter,
    };

    // Update invoice status and installment history
    setInvoices(prev =>
      prev.map(inv => {
        if (inv.id === params.invoiceId) {
          const newHistory = [
            ...(inv.installmentHistory || []),
            {
              installmentNo: installmentNumber,
              totalInstallments: totalInstallmentsPlan,
              amount: params.amount,
              paidAt: paidTimestamp,
              receiptNumber: receiptNum,
              paymentMethod: params.paymentMethod,
              notes: params.notes,
            },
          ];

          return {
            ...inv,
            paidAmount: totalPaidAfter,
            status: isFullyPaid ? 'PAID' : 'PARTIAL',
            paidAt: paidTimestamp,
            paymentMethod: params.paymentMethod,
            isNonRoutine,
            currentInstallment: installmentNumber,
            installmentPlan: (totalInstallmentsPlan as 1 | 2 | 3),
            installmentHistory: newHistory,
            notes: isFullyPaid 
              ? (inv.notes ? `${inv.notes} | Lunas` : 'Lunas')
              : `Angsuran Ke-${installmentNumber} diterima Rp ${params.amount.toLocaleString('id-ID')} (Sisa Rp ${remainingAfter.toLocaleString('id-ID')})`,
          };
        }
        return inv;
      })
    );

    // Save payment record
    paymentRecordsRef.current = [paymentRecord, ...paymentRecordsRef.current];
    setPaymentRecords(prev => [paymentRecord, ...prev]);

    // Trigger celebration confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10B981', '#3B82F6', '#6366F1', '#F59E0B'],
      });
    } catch {
      // ignore
    }

    // Auto send receipt notification to parent's WhatsApp
    if (params.sendAutoReceiptNotification !== false && student) {
      setTimeout(() => {
        let statusText = `Status Tagihan: *LUNAS (Lunas Penuh)*`;
        if (!isFullyPaid) {
          statusText = `Status Tagihan: *ANGSURAN KE-${installmentNumber} DITERIMA (Skema 1-3x)*\n📊 *Total Biaya*: ${formatRupiah(invoice.finalAmount)}\n💵 *Total Terbayar*: ${formatRupiah(totalPaidAfter)}\n⏳ *Sisa Tagihan*: ${formatRupiah(remainingAfter)}`;
        }

        const receiptMsg = `✅ *PEMBAYARAN DITERIMA - KUITANSI DIGITAL*\n\nBapak/Ibu *${student.parentName}*,\nAlhamdulillah, pembayaran untuk:\n\n👤 *Siswa*: ${student.name}\n🏫 *Kelas*: ${student.className}\n📄 *Rincian*: ${invoice.title}${isNonRoutine ? `\n📌 *Jenis*: Tagihan Non-Rutin (Angsuran Ke-${installmentNumber} dari ${totalInstallmentsPlan})` : ''}\n💰 *Jumlah Dibayar*: ${formatRupiah(params.amount)}\n💳 *Metode*: ${params.paymentMethod}\n🧾 *No. Kuitansi*: ${receiptNum}\n⏰ *Waktu*: ${formatWaktuIndo(paidTimestamp)}\n\n${statusText}\n\nTerima kasih atas pembayaran Anda. Bukti kuitansi resmi ini sah dan diterbitkan oleh Tata Usaha *${schoolProfileRef.current.name || schoolProfile.name}*.`;

        const newLog: NotificationLog = {
          id: `LOG-${Date.now()}`,
          invoiceId: invoice.id,
          studentId: student.id,
          studentName: student.name,
          className: student.className,
          recipientName: student.parentName,
          recipientPhone: student.parentWhatsapp,
          recipientEmail: student.parentEmail,
          channel: 'WHATSAPP',
          triggerType: 'PAYMENT_RECEIPT',
          title: isFullyPaid ? `Kuitansi Resmi Lunas - ${invoice.title}` : `Kuitansi Angsuran Ke-${installmentNumber} - ${invoice.title}`,
          messageContent: receiptMsg,
          status: 'DELIVERED',
          sentAt: paidTimestamp,
          simulatedDeviceView: true,
        };

        setNotificationLogs(prev => [newLog, ...prev]);
      }, 400);
    }

    return paymentRecord;
  };

  // Notification Engine
  const sendNotification = (params: {
    invoiceId: string;
    triggerType: NotificationTrigger;
    customTemplate?: string;
    channel?: NotificationChannel;
  }): NotificationLog => {
    const invoice = invoicesRef.current.find(inv => inv.id === params.invoiceId) || invoices.find(inv => inv.id === params.invoiceId);
    
    if (!invoice) {
      console.warn(`[sendNotification] Invoice with ID ${params.invoiceId} not found in state or cache.`);
      const fallbackLog: NotificationLog = {
        id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        invoiceId: params.invoiceId,
        studentId: '',
        studentName: 'Siswa',
        className: '-',
        recipientName: 'Wali Murid',
        recipientPhone: '-',
        channel: params.channel || 'WHATSAPP',
        triggerType: params.triggerType,
        title: 'Notifikasi Tagihan Sekolah',
        messageContent: 'Pemberitahuan tagihan biaya pendidikan.',
        status: 'DELIVERED',
        sentAt: new Date().toISOString(),
        simulatedDeviceView: true,
      };
      setNotificationLogs(prev => [fallbackLog, ...prev]);
      return fallbackLog;
    }

    const student = studentsRef.current.find(s => s.id === invoice.studentId) || students.find(s => s.id === invoice.studentId);
    if (!student) {
      console.warn(`[sendNotification] Student with ID ${invoice.studentId} not found for invoice ${invoice.id}.`);
      const fallbackLog: NotificationLog = {
        id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        invoiceId: invoice.id,
        studentId: invoice.studentId,
        studentName: 'Siswa',
        className: '-',
        recipientName: 'Wali Murid',
        recipientPhone: '-',
        channel: params.channel || 'WHATSAPP',
        triggerType: params.triggerType,
        title: `Notifikasi Tagihan: ${invoice.title}`,
        messageContent: `Pemberitahuan tagihan ${invoice.title} sejumlah ${formatRupiah(invoice.finalAmount)}`,
        status: 'DELIVERED',
        sentAt: new Date().toISOString(),
        simulatedDeviceView: true,
      };
      setNotificationLogs(prev => [fallbackLog, ...prev]);
      return fallbackLog;
    }

    // Find rule template or default
    const rule = (autoReminderRulesRef.current || autoReminderRules).find(r => {
      if (params.triggerType === 'AUTO_H7' && r.timingDays === -7) return true;
      if (params.triggerType === 'AUTO_H3' && r.timingDays === -3) return true;
      if (params.triggerType === 'AUTO_H0' && r.timingDays === 0) return true;
      if (params.triggerType === 'AUTO_OVERDUE' && r.timingDays === 3) return true;
      return false;
    });

    const currentSchool = schoolProfileRef.current || schoolProfile;
    const templateToUse = params.customTemplate || rule?.messageTemplate || `Yth. Bapak/Ibu {nama_ortu}, tagihan {nama_tagihan} ananda {nama_siswa} ({kelas}) sebesar {nominal} jatuh tempo {jatuh_tempo}. No VA: {no_va}`;

    const compiledText = compileMessageTemplate(templateToUse, {
      nama_ortu: student.parentName,
      nama_siswa: student.name,
      kelas: student.className,
      nama_tagihan: invoice.title,
      periode: invoice.period,
      nominal: formatRupiah(invoice.finalAmount),
      jatuh_tempo: formatTanggalIndo(invoice.dueDate),
      no_va: invoice.virtualAccount || generateRandomVA('BCA', student.nis),
      nama_sekolah: currentSchool.name,
      link_pembayaran: `https://edupay.garudacendekia.sch.id/bayar/${invoice.id}`,
    });

    const newLog: NotificationLog = {
      id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      invoiceId: invoice.id,
      studentId: student.id,
      studentName: student.name,
      className: student.className,
      recipientName: student.parentName,
      recipientPhone: student.parentWhatsapp,
      recipientEmail: student.parentEmail,
      channel: params.channel || 'WHATSAPP',
      triggerType: params.triggerType,
      title: `Notifikasi ${params.triggerType.replace('AUTO_', 'Pengingat ')}: ${invoice.title}`,
      messageContent: compiledText,
      status: 'DELIVERED',
      sentAt: new Date().toISOString(),
      simulatedDeviceView: true,
    };

    setNotificationLogs(prev => [newLog, ...prev]);
    return newLog;
  };

  const blastRemindersByCondition = (
    condition: 'OVERDUE' | 'DUE_SOON' | 'ALL_UNPAID' | 'RULE',
    ruleId?: string
  ): { dispatchedCount: number; recipients: string[] } => {
    const today = new Date().toISOString().split('T')[0];
    const sourceInvoices = invoicesRef.current.length > 0 ? invoicesRef.current : invoices;

    const eligibleInvoices = sourceInvoices.filter(inv => {
      if (inv.status === 'PAID' || inv.status === 'CANCELLED') return false;
      if (condition === 'OVERDUE') return inv.status === 'OVERDUE' || inv.dueDate < today;
      if (condition === 'DUE_SOON') {
        const due = new Date(inv.dueDate);
        const now = new Date();
        const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 3600 * 24));
        return diffDays >= 0 && diffDays <= 4;
      }
      return true;
    });

    const rule = ruleId ? (autoReminderRulesRef.current || autoReminderRules).find(r => r.id === ruleId) : null;
    const recipientNames: string[] = [];

    eligibleInvoices.forEach((inv, index) => {
      const student = studentsRef.current.find(s => s.id === inv.studentId) || students.find(s => s.id === inv.studentId);
      if (student) {
        recipientNames.push(student.parentName);
        setTimeout(() => {
          sendNotification({
            invoiceId: inv.id,
            triggerType: condition === 'OVERDUE' ? 'AUTO_OVERDUE' : 'MANUAL_BLAST',
            customTemplate: rule?.messageTemplate,
            channel: rule?.channel || 'WHATSAPP',
          });
        }, index * 120);
      }
    });

    return {
      dispatchedCount: eligibleInvoices.length,
      recipients: recipientNames,
    };
  };

  const updateReminderRule = (id: string, updates: Partial<AutoReminderRule>) => {
    setAutoReminderRules(prev => prev.map(r => (r.id === id ? { ...r, ...updates } : r)));
  };

  const updateSchoolProfile = (updates: Partial<SchoolProfile>) => {
    setSchoolProfile(prev => ({ ...prev, ...updates }));
  };

  // Receipt Modal Helpers
  const openReceiptModal = (invoiceId: string, paymentId?: string) => {
    const invoice = invoicesRef.current.find(inv => inv.id === invoiceId) || invoices.find(inv => inv.id === invoiceId);
    if (!invoice) return;
    const student = studentsRef.current.find(s => s.id === invoice.studentId) || students.find(s => s.id === invoice.studentId);
    if (!student) return;
    const payment = paymentId
      ? paymentRecordsRef.current.find(p => p.id === paymentId) || paymentRecords.find(p => p.id === paymentId)
      : paymentRecordsRef.current.find(p => p.invoiceId === invoiceId) || paymentRecords.find(p => p.invoiceId === invoiceId);

    setSelectedReceiptData({ invoice, student, payment });
  };

  const closeReceiptModal = () => {
    setSelectedReceiptData(null);
  };

  // Smartphone Preview Simulator
  const openPhoneSimulator = (log: NotificationLog) => {
    setPhoneSimulatorData(log);
  };

  const closePhoneSimulator = () => {
    setPhoneSimulatorData(null);
  };

  // Admin Authentication & Account Actions
  const adminLogin = (username: string, password: string): { success: boolean; message: string } => {
    const cleanUser = username.trim().toLowerCase();
    const isUserMatch =
      cleanUser === adminAccount.username.toLowerCase() ||
      cleanUser === adminAccount.email.toLowerCase() ||
      (adminAccount.nip && cleanUser === adminAccount.nip.toLowerCase());

    if (!isUserMatch) {
      return { success: false, message: 'Username / NIP / Email admin tidak terdaftar.' };
    }

    if (password !== adminAccount.passwordHash) {
      return { success: false, message: 'Kata sandi / Password yang dimasukkan salah. Silakan coba lagi.' };
    }

    setIsAdminAuthenticated(true);
    sessionStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'true');
    return { success: true, message: 'Login berhasil! Selamat datang di Panel Tata Usaha & Keuangan.' };
  };

  const adminLogout = () => {
    setIsAdminAuthenticated(false);
    sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
  };

  const changeAdminPassword = (currentPassword: string, newPassword: string): { success: boolean; message: string } => {
    if (currentPassword !== adminAccount.passwordHash) {
      return { success: false, message: 'Password saat ini (lama) tidak sesuai.' };
    }

    if (newPassword.length < 6) {
      return { success: false, message: 'Password baru minimal harus terdiri dari 6 karakter.' };
    }

    if (newPassword === currentPassword) {
      return { success: false, message: 'Password baru tidak boleh sama dengan password lama.' };
    }

    const updatedAccount: AdminAccount = {
      ...adminAccount,
      passwordHash: newPassword,
      lastPasswordChangedAt: new Date().toISOString(),
    };

    setAdminAccount(updatedAccount);
    localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(updatedAccount));
    return { success: true, message: 'Password admin berhasil diubah dan disimpan dengan aman!' };
  };

  const updateAdminProfile = (updates: Partial<AdminAccount>) => {
    setAdminAccount(prev => {
      const updated = { ...prev, ...updates };
      localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(updated));
      return updated;
    });
  };

  // ==================== FINANCIAL RESET ACTIONS ====================
  const resetFinancialData = (scope: FinancialResetScope): { success: boolean; message: string; affectedInvoices: number; affectedPayments: number } => {
    const targetInvoices = [...invoices];
    const targetPayments = [...paymentRecords];

    let affectedInvoices = 0;
    let affectedPayments = 0;

    const matchesFilter = (inv: Invoice) => {
      if (scope.filterPeriod && scope.filterPeriod !== 'ALL' && inv.period !== scope.filterPeriod) return false;
      if (scope.filterCategoryId && scope.filterCategoryId !== 'ALL' && inv.feeCategoryId !== scope.filterCategoryId) return false;
      return true;
    };

    if (scope.resetInvoices) {
      // Clear matching invoices and their payments
      const keptInvoices = targetInvoices.filter(inv => !matchesFilter(inv));
      const deletedInvoiceIds = new Set(targetInvoices.filter(matchesFilter).map(inv => inv.id));
      const keptPayments = targetPayments.filter(p => !deletedInvoiceIds.has(p.invoiceId));

      affectedInvoices = targetInvoices.length - keptInvoices.length;
      affectedPayments = targetPayments.length - keptPayments.length;

      setInvoices(keptInvoices);
      setPaymentRecords(keptPayments);
      localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(keptInvoices));
      localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(keptPayments));
    } else if (scope.resetPaymentsOnly) {
      // Revert payment statuses of invoices to UNPAID without deleting invoice records
      const matchingInvoiceIds = new Set<string>();
      const updatedInvoices = targetInvoices.map(inv => {
        if (matchesFilter(inv)) {
          matchingInvoiceIds.add(inv.id);
          if (inv.paidAmount > 0 || inv.status === 'PAID' || inv.status === 'PARTIAL') {
            affectedInvoices++;
            return {
              ...inv,
              paidAmount: 0,
              status: 'UNPAID' as InvoiceStatus,
              paidAt: undefined,
              paymentMethod: undefined,
            };
          }
        }
        return inv;
      });

      const keptPayments = targetPayments.filter(p => !matchingInvoiceIds.has(p.invoiceId));
      affectedPayments = targetPayments.length - keptPayments.length;

      setInvoices(updatedInvoices);
      setPaymentRecords(keptPayments);
      localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(updatedInvoices));
      localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(keptPayments));
    } else if (scope.resetPOSOnly) {
      // Delete only POS / Cashier payments
      const posPayments = targetPayments.filter(p => p.paymentMethod === 'TUNAI_KASIR');
      affectedPayments = posPayments.length;
      const keptPayments = targetPayments.filter(p => p.paymentMethod !== 'TUNAI_KASIR');

      // Recalculate invoice paidAmount for affected invoices
      const updatedInvoices = targetInvoices.map(inv => {
        const invPayments = keptPayments.filter(p => p.invoiceId === inv.id);
        const totalPaid = invPayments.reduce((s, p) => s + p.amount, 0);
        let newStatus = inv.status;
        if (totalPaid >= inv.finalAmount) newStatus = 'PAID';
        else if (totalPaid > 0) newStatus = 'PARTIAL';
        else newStatus = 'UNPAID';

        return {
          ...inv,
          paidAmount: totalPaid,
          status: newStatus as InvoiceStatus,
          paidAt: totalPaid >= inv.finalAmount ? inv.paidAt : undefined,
          paymentMethod: invPayments[invPayments.length - 1]?.paymentMethod,
        };
      });

      setInvoices(updatedInvoices);
      setPaymentRecords(keptPayments);
      localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(updatedInvoices));
      localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(keptPayments));
    }

    if (scope.resetNotifications) {
      setNotificationLogs([]);
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify([]));
    }

    return {
      success: true,
      message: `Reset data keuangan berhasil dijalankan (${affectedInvoices} tagihan & ${affectedPayments} data transaksi diperbarui).`,
      affectedInvoices,
      affectedPayments,
    };
  };

  const resetAllFinancials = (): { success: boolean; message: string } => {
    setInvoices([]);
    setPaymentRecords([]);
    setNotificationLogs([]);
    localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify([]));
    return {
      success: true,
      message: 'Seluruh data keuangan (semua invoice tagihan, bukti pembayaran, dan log notifikasi) telah berhasil dikosongkan.',
    };
  };

  const resetAllPaymentsOnly = (): { success: boolean; message: string; affectedInvoices: number; affectedPayments: number } => {
    const totalPayments = paymentRecords.length;
    let revertedInvoicesCount = 0;

    const revertedInvoices = invoices.map(inv => {
      if (inv.paidAmount > 0 || inv.status === 'PAID' || inv.status === 'PARTIAL') {
        revertedInvoicesCount++;
        return {
          ...inv,
          paidAmount: 0,
          status: 'UNPAID' as InvoiceStatus,
          paidAt: undefined,
          paymentMethod: undefined,
        };
      }
      return inv;
    });

    setInvoices(revertedInvoices);
    setPaymentRecords([]);
    localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(revertedInvoices));
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify([]));

    return {
      success: true,
      message: `Semua riwayat transaksi pembayaran (${totalPayments} transaksi) telah direset. ${revertedInvoicesCount} tagihan dikembalikan ke status BELUM BAYAR.`,
      affectedInvoices: revertedInvoicesCount,
      affectedPayments: totalPayments,
    };
  };

  const resetPOSPaymentsOnly = (): { success: boolean; message: string; affectedPayments: number } => {
    const posPayments = paymentRecords.filter(p => p.paymentMethod === 'TUNAI_KASIR');
    const affectedPayments = posPayments.length;
    const keptPayments = paymentRecords.filter(p => p.paymentMethod !== 'TUNAI_KASIR');

    const updatedInvoices = invoices.map(inv => {
      const invPayments = keptPayments.filter(p => p.invoiceId === inv.id);
      const totalPaid = invPayments.reduce((s, p) => s + p.amount, 0);
      let newStatus = inv.status;
      if (totalPaid >= inv.finalAmount) newStatus = 'PAID';
      else if (totalPaid > 0) newStatus = 'PARTIAL';
      else newStatus = 'UNPAID';

      return {
        ...inv,
        paidAmount: totalPaid,
        status: newStatus as InvoiceStatus,
        paidAt: totalPaid >= inv.finalAmount ? inv.paidAt : undefined,
        paymentMethod: invPayments[invPayments.length - 1]?.paymentMethod,
      };
    });

    setInvoices(updatedInvoices);
    setPaymentRecords(keptPayments);
    localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(updatedInvoices));
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(keptPayments));

    return {
      success: true,
      message: `Sebanyak ${affectedPayments} transaksi kasir loket tunai telah berhasil dibatalkan dan direset.`,
      affectedPayments,
    };
  };

  const resetNotificationLogsOnly = (): { success: boolean; message: string } => {
    const count = notificationLogs.length;
    setNotificationLogs([]);
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify([]));
    return {
      success: true,
      message: `Sebanyak ${count} log riwayat pengiriman pesan notifikasi telah berhasil dibersihkan.`,
    };
  };

  // ==================== BACKUP & RESTORE ACTIONS ====================
  const exportBackupJSON = (scope: 'ALL' | 'FINANCIAL_ONLY' | 'MASTER_ONLY' = 'ALL'): EduPayBackupData => {
    const totalBilledAmount = invoices.reduce((s, i) => s + i.finalAmount, 0);
    const totalCollectedAmount = invoices.reduce((s, i) => s + (i.paidAmount || 0), 0);

    const metadata: EduPayBackupMetadata = {
      appName: 'EduPay School Financial Management System',
      version: '2.0.0',
      exportDate: new Date().toISOString(),
      exportedAt: new Date().toISOString(),
      exportedBy: adminAccount.fullName || 'Administrator Tata Usaha',
      schoolName: schoolProfile.name,
      schoolNpsn: schoolProfile.npsn,
      totalStudents: students.length,
      totalClasses: classes.length,
      totalScholarships: scholarships.length,
      totalFeeCategories: feeCategories.length,
      totalInvoices: invoices.length,
      totalPaymentRecords: paymentRecords.length,
      totalBilledAmount,
      totalCollectedAmount,
    };

    return {
      metadata,
      schoolProfile: schoolProfile,
      students: scope === 'FINANCIAL_ONLY' ? [] : students,
      classes: scope === 'FINANCIAL_ONLY' ? [] : classes,
      scholarships: scope === 'FINANCIAL_ONLY' ? [] : scholarships,
      feeCategories: scope === 'FINANCIAL_ONLY' ? [] : feeCategories,
      invoices: scope === 'MASTER_ONLY' ? [] : invoices,
      paymentRecords: scope === 'MASTER_ONLY' ? [] : paymentRecords,
      notificationLogs: scope === 'MASTER_ONLY' ? [] : notificationLogs,
      autoReminderRules: autoReminderRules,
      adminAccount: {
        username: adminAccount.username,
        fullName: adminAccount.fullName,
        email: adminAccount.email,
        roleTitle: adminAccount.roleTitle,
        nip: adminAccount.nip,
      },
    };
  };

  const downloadBackupFile = (scope: 'ALL' | 'FINANCIAL_ONLY' | 'MASTER_ONLY' = 'ALL', customFileName?: string) => {
    const backupData = exportBackupJSON(scope);
    const dateStr = new Date().toISOString().split('T')[0];
    const prefix = scope === 'FINANCIAL_ONLY' ? 'keuangan' : scope === 'MASTER_ONLY' ? 'master' : 'lengkap';
    const fileName = customFileName || `edupay-backup-${prefix}-${dateStr}.json`;

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', fileName);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    confetti({
      particleCount: 60,
      spread: 60,
      origin: { y: 0.8 },
    });
  };

  const restoreBackupJSON = (
    backupData: EduPayBackupData,
    options: { restoreMaster?: boolean; restoreFinancial?: boolean; restoreProfile?: boolean } = {
      restoreMaster: true,
      restoreFinancial: true,
      restoreProfile: true,
    }
  ): { success: boolean; message: string; details?: any } => {
    if (!backupData || typeof backupData !== 'object') {
      return { success: false, message: 'Format berkas JSON cadangan tidak valid atau rusak.' };
    }

    try {
      const restoredItems: string[] = [];

      // Restore Master Data (Students, Classes, Scholarships, Fees)
      if (options.restoreMaster !== false) {
        if (Array.isArray(backupData.students) && backupData.students.length > 0) {
          setStudents(backupData.students);
          localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(backupData.students));
          restoredItems.push(`${backupData.students.length} Siswa`);
        }
        if (Array.isArray(backupData.classes) && backupData.classes.length > 0) {
          setClasses(backupData.classes);
          localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(backupData.classes));
          restoredItems.push(`${backupData.classes.length} Kelas`);
        }
        if (Array.isArray(backupData.scholarships) && backupData.scholarships.length > 0) {
          setScholarships(backupData.scholarships);
          localStorage.setItem(STORAGE_KEYS.SCHOLARSHIPS, JSON.stringify(backupData.scholarships));
          restoredItems.push(`${backupData.scholarships.length} Skema Beasiswa`);
        }
        if (Array.isArray(backupData.feeCategories) && backupData.feeCategories.length > 0) {
          setFeeCategories(backupData.feeCategories);
          localStorage.setItem(STORAGE_KEYS.FEES, JSON.stringify(backupData.feeCategories));
          restoredItems.push(`${backupData.feeCategories.length} Pos Biaya`);
        }
      }

      // Restore Financial Data (Invoices, Payments, Notification Logs, Rules)
      if (options.restoreFinancial !== false) {
        if (Array.isArray(backupData.invoices)) {
          setInvoices(backupData.invoices);
          localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(backupData.invoices));
          restoredItems.push(`${backupData.invoices.length} Tagihan/Invoice`);
        }
        if (Array.isArray(backupData.paymentRecords)) {
          setPaymentRecords(backupData.paymentRecords);
          localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(backupData.paymentRecords));
          restoredItems.push(`${backupData.paymentRecords.length} Riwayat Pembayaran`);
        }
        if (Array.isArray(backupData.notificationLogs)) {
          setNotificationLogs(backupData.notificationLogs);
          localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(backupData.notificationLogs));
          restoredItems.push(`${backupData.notificationLogs.length} Log Notifikasi`);
        }
        if (Array.isArray(backupData.autoReminderRules) && backupData.autoReminderRules.length > 0) {
          setAutoReminderRules(backupData.autoReminderRules);
          localStorage.setItem(STORAGE_KEYS.RULES, JSON.stringify(backupData.autoReminderRules));
        }
      }

      // Restore School Profile
      if (options.restoreProfile !== false && backupData.schoolProfile) {
        setSchoolProfile(backupData.schoolProfile);
        localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(backupData.schoolProfile));
        restoredItems.push('Profil Lembaga Sekolah');
      }

      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 },
      });

      return {
        success: true,
        message: `Pemulihan data cadangan berhasil! Data yang diperbarui: ${restoredItems.join(', ')}.`,
        details: { restoredItems, metadata: backupData.metadata },
      };
    } catch (err: any) {
      return { success: false, message: `Gagal memulihkan berkas data: ${err.message || 'Format tidak sesuai'}` };
    }
  };

  const resetAllData = () => {
    localStorage.removeItem(STORAGE_KEYS.STUDENTS);
    localStorage.removeItem(STORAGE_KEYS.CLASSES);
    localStorage.removeItem(STORAGE_KEYS.SCHOLARSHIPS);
    localStorage.removeItem(STORAGE_KEYS.FEES);
    localStorage.removeItem(STORAGE_KEYS.INVOICES);
    localStorage.removeItem(STORAGE_KEYS.PAYMENTS);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEYS.RULES);
    localStorage.removeItem(STORAGE_KEYS.PROFILE);
    localStorage.removeItem(STORAGE_KEYS.ADMIN);
    sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);

    setStudents(initialStudents);
    setClasses(initialClasses);
    setScholarships(initialScholarships);
    setFeeCategories(initialFeeCategories);
    setInvoices(initialInvoices);
    setPaymentRecords(initialPaymentRecords);
    setNotificationLogs(initialNotificationLogs);
    setAutoReminderRules(initialAutoReminderRules);
    setSchoolProfile(initialSchoolProfile);
    setAdminAccount(initialAdminAccount);
    setIsAdminAuthenticated(false);
  };

  return (
    <SchoolContext.Provider
      value={{
        students,
        classes,
        scholarships,
        feeCategories,
        invoices,
        paymentRecords,
        notificationLogs,
        autoReminderRules,
        schoolProfile,
        adminAccount,
        isAdminAuthenticated,
        currentRole,
        activeAdminTab,
        selectedParentStudentId,
        selectedReceiptData,
        phoneSimulatorData,
        activeAutomatedBatch,
        setCurrentRole,
        setActiveAdminTab,
        setSelectedParentStudentId,
        adminLogin,
        adminLogout,
        changeAdminPassword,
        updateAdminProfile,
        addStudent,
        importStudentsBulk,
        updateStudent,
        deleteStudent,
        addClass,
        updateClass,
        deleteClass,
        addScholarship,
        updateScholarship,
        deleteScholarship,
        addFeeCategory,
        updateFeeCategory,
        addBankAccount,
        updateBankAccount,
        deleteBankAccount,
        createSingleInvoice,
        bulkGenerateInvoices,
        deleteInvoice,
        processPayment,
        sendNotification,
        blastRemindersByCondition,
        updateReminderRule,
        updateSchoolProfile,
        openReceiptModal,
        closeReceiptModal,
        openPhoneSimulator,
        closePhoneSimulator,
        resetFinancialData,
        resetAllFinancials,
        resetAllPaymentsOnly,
        resetPOSPaymentsOnly,
        resetNotificationLogsOnly,
        exportBackupJSON,
        downloadBackupFile,
        restoreBackupJSON,
        resetAllData,
        lastSavedAt,
        forceSaveAll,
        theme,
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
};

export const useSchool = () => {
  const context = useContext(SchoolContext);
  if (!context) {
    throw new Error('useSchool must be used within a SchoolProvider');
  }
  return context;
};
