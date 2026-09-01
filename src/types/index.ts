export type ClassGrade = 'X' | 'XI' | 'XII' | string;

export type StudentStatus = 'Aktif' | 'Lulus' | 'Pindah';

export type ScholarshipType = string;

export interface SchoolClass {
  id: string;
  name: string; // e.g. "X MIPA 1", "XI IPS 2", "XII MIPA 3"
  grade: string; // "X", "XI", "XII", "7", "8", "9", dll
  major?: string; // e.g. "MIPA", "IPS", "Bahasa", "RPL", "TKJ", "Umum"
  homeroomTeacher?: string; // e.g. "Drs. H. Mulyadi, M.Pd."
  roomNumber?: string; // e.g. "R.101"
  capacity?: number; // e.g. 36
  academicYear?: string; // e.g. "2025/2026"
}

export interface ScholarshipScheme {
  id: string;
  name: string; // e.g. "Beasiswa Prestasi Akademik", "KIP / Bantuan Yatim", "Beasiswa Tahfidz Quran"
  code: string; // e.g. "PRESTASI", "KIP", "TAHFIDZ"
  discountPercentage: number; // 0 - 100%
  description: string;
  fundingSource?: string; // e.g. "Yayasan Garuda Cendekia", "Dana BOS", "Baznas", "CSR Mitra"
  quota?: number; // kuota siswa penerima
  color?: string; // "emerald" | "blue" | "purple" | "amber" | "rose" | "cyan" | "zinc"
  isActive: boolean;
}

export interface Student {
  id: string;
  nisn: string;
  nis: string;
  name: string;
  gender: 'L' | 'P';
  classGrade: ClassGrade;
  className: string; // e.g. "X MIPA 1", "XI IPS 2", "XII MIPA 3"
  academicYear: string; // e.g. "2025/2026"
  parentName: string;
  parentRelation: 'Ayah' | 'Ibu' | 'Wali';
  parentWhatsapp: string;
  parentEmail: string;
  address: string;
  scholarshipType: ScholarshipType;
  discountPercentage: number; // e.g. 0, 50, 100
  status: StudentStatus;
  avatarUrl?: string;
  username?: string;
  password?: string;
}

export type FeeCategoryCode = 
  | 'SPP' 
  | 'GEDUNG' 
  | 'BUKU' 
  | 'SERAGAM' 
  | 'UJIAN' 
  | 'EKSKUL' 
  | 'CATERING' 
  | 'STUDY_TOUR';

export interface FeeCategory {
  id: string;
  code: FeeCategoryCode;
  name: string;
  description: string;
  defaultAmount: number;
  isRecurring: boolean; // recurring monthly
  dueDayOfMonth: number; // e.g. tanggal 10 tiap bulan
  color: string;
}

export type InvoiceStatus = 'UNPAID' | 'PARTIAL' | 'PAID' | 'OVERDUE' | 'CANCELLED';

export type PaymentMethod = 
  | 'TUNAI_KASIR'
  | 'QRIS'
  | 'VA_BCA'
  | 'VA_BRI'
  | 'VA_MANDIRI'
  | 'VA_BNI'
  | 'TRANSFER_BANK';

export interface InstallmentRecord {
  installmentNo: number; // 1, 2, or 3
  totalInstallments?: number; // 1, 2, or 3
  amount: number;
  paidAt: string; // ISO timestamp
  receiptNumber: string;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string; // e.g. "INV-202608-001"
  studentId: string;
  feeCategoryId: string;
  categoryCode?: string; // Optional legacy alias for feeCategoryId
  title: string; // e.g. "SPP Bulan Agustus 2026"
  period: string; // e.g. "Agustus 2026"
  academicYear: string;
  amount: number;
  nominal?: number; // Optional legacy alias for amount
  discountAmount: number;
  finalAmount: number; // amount - discountAmount
  paidAmount: number;
  status: InvoiceStatus;
  dueDate: string; // ISO date YYYY-MM-DD
  createdAt: string;
  paidAt?: string;
  paymentMethod?: PaymentMethod;
  virtualAccount?: string;
  notes?: string;
  isNonRoutine?: boolean; // True for non-recurring fees (Gedung, Seragam, Ujian, Buku, dll)
  installmentPlan?: 1 | 2 | 3; // Allowed/chosen installment plan (1x, 2x, or 3x)
  currentInstallment?: number; // Current installment sequence number (1, 2, 3)
  installmentHistory?: InstallmentRecord[];
}

export interface PaymentRecord {
  id: string;
  receiptNumber: string; // e.g. "KWT-202608-0192"
  invoiceId: string;
  studentId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentChannelDetails?: string;
  cashierName: string;
  paidAt: string; // ISO timestamp
  proofImageUrl?: string;
  notes?: string;
  isNonRoutine?: boolean;
  installmentNo?: number; // 1, 2, or 3
  totalInstallments?: number; // 1, 2, or 3
  remainingAmountAfterPayment?: number;
}

export type NotificationChannel = 'WHATSAPP' | 'EMAIL' | 'SMS';

export type NotificationTrigger = 
  | 'AUTO_H7' 
  | 'AUTO_H3' 
  | 'AUTO_H0' 
  | 'AUTO_OVERDUE' 
  | 'MANUAL_BLAST' 
  | 'PAYMENT_RECEIPT' 
  | 'CUSTOM_REMINDER';

export type NotificationStatus = 'DELIVERED' | 'SENT' | 'FAILED' | 'READ';

export interface NotificationLog {
  id: string;
  invoiceId?: string;
  studentId: string;
  studentName: string;
  className: string;
  recipientName: string;
  recipientPhone: string;
  recipientEmail?: string;
  channel: NotificationChannel;
  triggerType: NotificationTrigger;
  title: string;
  messageContent: string;
  status: NotificationStatus;
  sentAt: string; // ISO timestamp
  simulatedDeviceView?: boolean;
}

export interface AutoReminderRule {
  id: string;
  title: string;
  timingDays: number; // e.g. -7 (H-7), -3 (H-3), 0 (H-0), 3 (H+3 overdue), 7 (H+7 overdue)
  timingLabel: string; // "H-7 Sebelum Jatuh Tempo"
  channel: NotificationChannel;
  isEnabled: boolean;
  messageTemplate: string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  branch?: string;
  isActive: boolean;
}

export interface SchoolProfile {
  name: string;
  npsn: string;
  level: string; // "SMA / SMK"
  address: string;
  district: string;
  city: string;
  phone: string;
  email: string;
  website: string;
  principalName: string;
  principalNip: string;
  treasurerName: string;
  treasurerNip: string;
  academicYearActive: string;
  bankAccounts: BankAccount[];
  logoUrl?: string;
}

export interface AdminAccount {
  id: string;
  username: string;
  passwordHash: string; // Plain/stored password string for local school client auth
  fullName: string;
  email: string;
  roleTitle: string; // "Kepala Tata Usaha / Bendahara Utama"
  nip?: string;
  lastPasswordChangedAt?: string;
}

export interface EduPayBackupMetadata {
  appName: string;
  version: string;
  exportDate: string;
  exportedAt?: string; // Standardized legacy/convenience alias for exportDate
  exportedBy: string;
  schoolName: string;
  schoolNpsn: string;
  totalStudents: number;
  totalClasses: number;
  totalScholarships: number;
  totalFeeCategories: number;
  totalInvoices: number;
  totalPaymentRecords: number;
  totalBilledAmount: number;
  totalCollectedAmount: number;
}

export interface EduPayBackupData {
  metadata: EduPayBackupMetadata;
  schoolProfile: SchoolProfile;
  students: Student[];
  classes: SchoolClass[];
  scholarships: ScholarshipScheme[];
  feeCategories: FeeCategory[];
  invoices: Invoice[];
  paymentRecords: PaymentRecord[];
  notificationLogs: NotificationLog[];
  autoReminderRules: AutoReminderRule[];
  adminAccount?: Partial<AdminAccount>;
}

export interface FinancialResetScope {
  resetInvoices?: boolean;
  resetPaymentsOnly?: boolean;
  resetPOSOnly?: boolean;
  resetNotifications?: boolean;
  filterPeriod?: string;
  filterCategoryId?: string;
}

