import React, { useState, useMemo, useRef } from 'react';
import { useSchool } from '../context/SchoolContext';
import * as XLSX from 'xlsx';
import confetti from 'canvas-confetti';
import {
  AlertCircle,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Edit2,
  Eye,
  EyeOff,
  FileCheck2,
  FileSpreadsheet,
  GraduationCap,
  KeyRound,
  Mail,
  MessageSquare,
  MessageSquareText,
  Phone,
  Plus,
  Receipt,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  formatRupiah,
  formatTanggalIndo,
  generateWhatsAppLink,
} from '../utils/formatters';
import { ClassGrade, ScholarshipType, Student, StudentStatus } from '../types';

export const StudentManagement: React.FC = () => {
  const {
    students,
    classes,
    scholarships,
    addStudent,
    importStudentsBulk,
    updateStudent,
    deleteStudent,
    invoices,
    openReceiptModal,
    openPhoneSimulator,
    sendNotification,
    setActiveAdminTab,
  } = useSchool();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterClass, setFilterClass] = useState('ALL');
  const [filterScholarship, setFilterScholarship] = useState('ALL');

  // Modals & Selected Student Drawer
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [selectedStudentHistory, setSelectedStudentHistory] = useState<Student | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [copiedCredentialId, setCopiedCredentialId] = useState<string | null>(null);

  // Excel Import States
  const [importParsedStudents, setImportParsedStudents] = useState<Omit<Student, 'id'>[]>([]);
  const [importFileName, setImportFileName] = useState<string>('');
  const [importError, setImportError] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [formData, setFormData] = useState<Omit<Student, 'id'>>({
    nisn: '',
    nis: '',
    name: '',
    gender: 'L',
    classGrade: 'X',
    className: classes[0]?.name || 'X MIPA 1',
    academicYear: '2025/2026',
    parentName: '',
    parentRelation: 'Ayah',
    parentWhatsapp: '',
    parentEmail: '',
    address: '',
    scholarshipType: 'Reguler',
    discountPercentage: 0,
    status: 'Aktif',
    username: '',
    password: '',
  });

  const availableClasses = useMemo(() => {
    const fromClasses = classes.map(c => c.name);
    const fromStudents = students.map(s => s.className);
    return Array.from(new Set([...fromClasses, ...fromStudents])).sort();
  }, [classes, students]);

  const availableScholarships = useMemo(() => {
    return scholarships;
  }, [scholarships]);

  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        s.name.toLowerCase().includes(q) ||
        s.nisn.includes(q) ||
        s.nis.includes(q) ||
        s.parentName.toLowerCase().includes(q) ||
        s.parentWhatsapp.includes(q) ||
        (s.username && s.username.toLowerCase().includes(q));

      if (!matchSearch) return false;
      if (filterClass !== 'ALL' && s.className !== filterClass) return false;
      if (filterScholarship !== 'ALL' && s.scholarshipType !== filterScholarship) return false;
      return true;
    });
  }, [students, searchQuery, filterClass, filterScholarship]);

  const handleOpenAdd = () => {
    setEditingStudent(null);
    const defaultNisn = `0089${Math.floor(100000 + Math.random() * 900000)}`;
    const defaultNis = `2324${Math.floor(1000 + Math.random() * 9000)}`;
    setShowPassword(false);
    setFormData({
      nisn: defaultNisn,
      nis: defaultNis,
      name: '',
      gender: 'L',
      classGrade: 'X',
      className: classes[0]?.name || 'X MIPA 1',
      academicYear: '2025/2026',
      parentName: '',
      parentRelation: 'Ayah',
      parentWhatsapp: '0812',
      parentEmail: '',
      address: '',
      scholarshipType: 'Reguler',
      discountPercentage: 0,
      status: 'Aktif',
      username: defaultNisn,
      password: defaultNisn,
    });
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (student: Student) => {
    setEditingStudent(student);
    setShowPassword(false);
    setFormData({
      nisn: student.nisn,
      nis: student.nis,
      name: student.name,
      gender: student.gender,
      classGrade: student.classGrade,
      className: student.className,
      academicYear: student.academicYear,
      parentName: student.parentName,
      parentRelation: student.parentRelation,
      parentWhatsapp: student.parentWhatsapp,
      parentEmail: student.parentEmail,
      address: student.address,
      scholarshipType: student.scholarshipType,
      discountPercentage: student.discountPercentage,
      status: student.status,
      username: student.username || student.nisn,
      password: student.password || student.nisn,
    });
    setIsFormModalOpen(true);
  };

  const handleCopyCredentials = (username?: string, password?: string, id?: string) => {
    const text = `Username: ${username}\nPassword: ${password}`;
    navigator.clipboard.writeText(text);
    if (id) {
      setCopiedCredentialId(id);
      setTimeout(() => setCopiedCredentialId(null), 2000);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingStudent) {
      updateStudent(editingStudent.id, formData);
    } else {
      addStudent(formData);
    }
    setIsFormModalOpen(false);
  };

  // Download Excel Import Template
  const handleDownloadTemplate = () => {
    const templateData = [
      {
        'NISN': '0089234110',
        'NIS': '2425010',
        'Username (Default: NISN)': '0089234110',
        'Password (Default: NISN)': '0089234110',
        'Nama Lengkap': 'Muhammad Rizky Pratama',
        'Jenis Kelamin (L/P)': 'L',
        'Tingkat (X/XI/XII)': 'X',
        'Kelas': 'X MIPA 2',
        'Tahun Ajaran': '2025/2026',
        'Nama Wali Murid': 'Hadi Pratama',
        'Hubungan Wali (Ayah/Ibu/Wali)': 'Ayah',
        'No WhatsApp Wali': '081288991234',
        'Email Wali': 'hadi.pratama@gmail.com',
        'Alamat Lengkap': 'Jl. Kemang Raya No. 45, Jakarta Selatan',
        'Tipe Beasiswa': 'Reguler',
        'Diskon Beasiswa (%)': 0,
        'Status (Aktif/Lulus/Pindah)': 'Aktif',
      },
      {
        'NISN': '0089234111',
        'NIS': '2425011',
        'Username (Default: NISN)': '0089234111',
        'Password (Default: NISN)': '0089234111',
        'Nama Lengkap': 'Aisyah Putri Maharani',
        'Jenis Kelamin (L/P)': 'P',
        'Tingkat (X/XI/XII)': 'XI',
        'Kelas': 'XI IPS 1',
        'Tahun Ajaran': '2025/2026',
        'Nama Wali Murid': 'Dra. Nurhayati',
        'Hubungan Wali (Ayah/Ibu/Wali)': 'Ibu',
        'No WhatsApp Wali': '081399882233',
        'Email Wali': 'nurhayati@gmail.com',
        'Alamat Lengkap': 'Jl. Fatmawati No. 12, Jakarta Selatan',
        'Tipe Beasiswa': 'Beasiswa Prestasi',
        'Diskon Beasiswa (%)': 50,
        'Status (Aktif/Lulus/Pindah)': 'Aktif',
      },
      {
        'NISN': '0089234112',
        'NIS': '2425012',
        'Username (Default: NISN)': '0089234112',
        'Password (Default: NISN)': '0089234112',
        'Nama Lengkap': 'Dimas Aditya Putra',
        'Jenis Kelamin (L/P)': 'L',
        'Tingkat (X/XI/XII)': 'XII',
        'Kelas': 'XII MIPA 1',
        'Tahun Ajaran': '2025/2026',
        'Nama Wali Murid': 'Bambang Sutrisno',
        'Hubungan Wali (Ayah/Ibu/Wali)': 'Ayah',
        'No WhatsApp Wali': '085711223344',
        'Email Wali': 'bambang.sutrisno@gmail.com',
        'Alamat Lengkap': 'Jl. Pejaten Barat No. 88, Jakarta Selatan',
        'Tipe Beasiswa': 'KIP / Bantuan Yatim',
        'Diskon Beasiswa (%)': 100,
        'Status (Aktif/Lulus/Pindah)': 'Aktif',
      },
    ];

    const ws = XLSX.utils.json_to_sheet(templateData);
    ws['!cols'] = [
      { wch: 14 },
      { wch: 12 },
      { wch: 22 },
      { wch: 22 },
      { wch: 28 },
      { wch: 20 },
      { wch: 18 },
      { wch: 16 },
      { wch: 14 },
      { wch: 24 },
      { wch: 28 },
      { wch: 18 },
      { wch: 28 },
      { wch: 40 },
      { wch: 24 },
      { wch: 20 },
      { wch: 24 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template Impor Siswa');
    XLSX.writeFile(wb, 'Template_Impor_Siswa_EduPay.xlsx');
  };

  // Export Current Students to Excel
  const handleExportStudentsExcel = () => {
    const exportData = filteredStudents.map((s, idx) => ({
      'No': idx + 1,
      'NISN': s.nisn,
      'NIS': s.nis,
      'Username Portal': s.username || s.nisn,
      'Password Portal': s.password || s.nisn,
      'Nama Lengkap': s.name,
      'Jenis Kelamin': s.gender === 'L' ? 'Laki-laki (L)' : 'Perempuan (P)',
      'Tingkat': s.classGrade,
      'Kelas': s.className,
      'Tahun Ajaran': s.academicYear,
      'Nama Wali Murid': s.parentName,
      'Hubungan Wali': s.parentRelation,
      'No WhatsApp Wali': s.parentWhatsapp,
      'Email Wali': s.parentEmail || '-',
      'Alamat': s.address || '-',
      'Tipe Beasiswa': s.scholarshipType,
      'Diskon Beasiswa (%)': s.discountPercentage,
      'Status': s.status,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    ws['!cols'] = [
      { wch: 6 },
      { wch: 14 },
      { wch: 12 },
      { wch: 18 },
      { wch: 18 },
      { wch: 28 },
      { wch: 18 },
      { wch: 10 },
      { wch: 14 },
      { wch: 14 },
      { wch: 24 },
      { wch: 16 },
      { wch: 18 },
      { wch: 28 },
      { wch: 36 },
      { wch: 22 },
      { wch: 20 },
      { wch: 12 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Daftar Siswa');
    XLSX.writeFile(wb, `Data_Siswa_EduPay_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  // Parse Uploaded Excel File
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportFileName(file.name);
    setImportError(null);

    const reader = new FileReader();
    reader.onload = (evt: ProgressEvent<FileReader>) => {
      try {
        const data = new Uint8Array(evt.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rawJson: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

        if (!rawJson || rawJson.length === 0) {
          setImportError('File Excel kosong atau tidak memiliki data yang valid.');
          setImportParsedStudents([]);
          return;
        }

        const parsed: Omit<Student, 'id'>[] = rawJson.map((row, index) => {
          // Normalize column names
          const nisn = String(row['NISN'] || row['nisn'] || row['Nisn'] || `0089${Math.floor(100000 + Math.random() * 900000)}`).trim();
          const nis = String(row['NIS'] || row['nis'] || row['Nis'] || `2425${Math.floor(1000 + Math.random() * 9000)}`).trim();
          const username = String(row['Username (Default: NISN)'] || row['Username'] || row['username'] || row['User'] || nisn).trim();
          const password = String(row['Password (Default: NISN)'] || row['Password'] || row['password'] || row['Pass'] || nisn).trim();
          const name = String(row['Nama Lengkap'] || row['Nama Siswa'] || row['Nama'] || row['name'] || `Siswa Baru ${index + 1}`).trim();
          
          const rawGender = String(row['Jenis Kelamin (L/P)'] || row['Jenis Kelamin'] || row['gender'] || 'L').toUpperCase();
          const gender: 'L' | 'P' = rawGender.startsWith('P') || rawGender === 'PEREMPUAN' ? 'P' : 'L';

          const className = String(row['Kelas'] || row['className'] || 'X MIPA 1').trim();
          let classGrade: ClassGrade = 'X';
          if (className.includes('XII') || row['Tingkat (X/XI/XII)'] === 'XII') classGrade = 'XII';
          else if (className.includes('XI') || row['Tingkat (X/XI/XII)'] === 'XI') classGrade = 'XI';

          const academicYear = String(row['Tahun Ajaran'] || '2025/2026').trim();
          const parentName = String(row['Nama Wali Murid'] || row['Nama Wali'] || row['Nama Ortu'] || `Wali dari ${name}`).trim();
          const parentRelation = (row['Hubungan Wali (Ayah/Ibu/Wali)'] || row['Hubungan'] || 'Ayah') as 'Ayah' | 'Ibu' | 'Wali';
          
          let parentWhatsapp = String(row['No WhatsApp Wali'] || row['WhatsApp'] || row['No WA'] || row['No HP'] || '081288990000').trim();
          if (!parentWhatsapp.startsWith('0') && !parentWhatsapp.startsWith('62')) {
            parentWhatsapp = `08${parentWhatsapp}`;
          }

          const parentEmail = String(row['Email Wali'] || row['Email'] || '').trim();
          const address = String(row['Alamat Lengkap'] || row['Alamat'] || '').trim();
          
          const scholarshipType = (row['Tipe Beasiswa'] || row['Beasiswa'] || 'Reguler') as ScholarshipType;
          const discountPercentage = Number(row['Diskon Beasiswa (%)'] || row['Diskon'] || 0) || 0;
          const status = (row['Status (Aktif/Lulus/Pindah)'] || row['Status'] || 'Aktif') as StudentStatus;

          return {
            nisn,
            nis,
            username: username || nisn,
            password: password || nisn,
            name,
            gender,
            classGrade,
            className,
            academicYear,
            parentName,
            parentRelation,
            parentWhatsapp,
            parentEmail,
            address,
            scholarshipType,
            discountPercentage,
            status,
          };
        });

        setImportParsedStudents(parsed);
      } catch (err: any) {
        setImportError(`Gagal membaca file Excel: ${err?.message || 'Format file tidak didukung'}`);
        setImportParsedStudents([]);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  // Execute Import to Global State
  const handleExecuteImport = () => {
    if (importParsedStudents.length === 0) return;
    setIsImporting(true);

    setTimeout(() => {
      const importedCount = importStudentsBulk(importParsedStudents);
      setIsImporting(false);
      setIsImportModalOpen(false);
      setImportParsedStudents([]);
      setImportFileName('');

      // Confetti feedback
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    }, 600);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 text-[10px] font-black tracking-wider uppercase border border-indigo-500/30">
              Student Master Database
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight flex items-center gap-2.5">
            <Users className="w-6 h-6 text-indigo-400" />
            <span>Data Siswa & Kontak Wali Murid</span>
          </h2>
          <p className="text-xs text-zinc-400 font-medium">
            Kelola data induk peserta didik, nomor WhatsApp orang tua untuk notifikasi otomatis, dan status beasiswa.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              setImportParsedStudents([]);
              setImportFileName('');
              setImportError(null);
              setIsImportModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-xs"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Impor Format Excel</span>
          </button>

          <button
            onClick={handleExportStudentsExcel}
            className="flex items-center gap-2 px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-xs"
            title="Unduh data siswa saat ini ke Excel"
          >
            <Download className="w-4 h-4 text-indigo-400" />
            <span>Ekspor Excel</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-xl hover:shadow-indigo-600/30 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Siswa Baru</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#141414] p-5 rounded-3xl border border-zinc-800 shadow-xl space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari Siswa, NISN, Ortu, No WA..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-white placeholder:text-zinc-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-hidden font-medium"
            />
          </div>

          <div>
            <select
              value={filterClass}
              onChange={e => setFilterClass(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 font-bold focus:outline-hidden"
            >
              <option value="ALL">Semua Kelas</option>
              {availableClasses.map(cls => (
                <option key={cls} value={cls}>
                  Kelas {cls}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={filterScholarship}
              onChange={e => setFilterScholarship(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 font-bold focus:outline-hidden"
            >
              <option value="ALL">Semua Tipe Biaya / Beasiswa</option>
              {availableScholarships.map(sch => (
                <option key={sch.id} value={sch.name}>
                  {sch.name} ({sch.discountPercentage}% Potongan)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Students Data Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredStudents.map(student => {
          const studentInvoices = invoices.filter(i => i.studentId === student.id);
          const unpaidCount = studentInvoices.filter(i => i.status === 'UNPAID' || i.status === 'OVERDUE').length;
          const directWaUrl = generateWhatsAppLink(
            student.parentWhatsapp,
            `Halo Bapak/Ibu ${student.parentName}, salam dari Tata Usaha SMA Garuda Cendekia.`
          );

          return (
            <div
              key={student.id}
              className="bg-[#141414] rounded-3xl border border-zinc-800 shadow-xl hover:border-zinc-700 transition-all p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                {/* Header Profile Row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-lg shadow-lg shrink-0">
                      {student.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-white leading-snug">{student.name}</h3>
                      <div className="text-xs text-zinc-400 flex items-center gap-2 mt-0.5 font-mono">
                        <span className="font-bold text-indigo-400">{student.className}</span>
                        <span>•</span>
                        <span className="text-[11px]">NISN: {student.nisn}</span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg border ${
                      student.discountPercentage > 0
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : 'bg-zinc-800 text-zinc-300 border-zinc-700'
                    }`}
                  >
                    {student.scholarshipType}
                  </span>
                </div>

                {/* Parent & Contact Details */}
                <div className="bg-zinc-900/90 p-4 rounded-2xl border border-zinc-800 text-xs space-y-2">
                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="text-zinc-500 font-bold uppercase tracking-wider text-[10px]">Wali Murid:</span>
                    <span className="font-bold">
                      {student.parentName} ({student.parentRelation})
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="text-zinc-500 font-bold uppercase tracking-wider text-[10px]">WhatsApp:</span>
                    <div className="flex items-center gap-1.5 font-mono text-emerald-400 font-bold">
                      <Phone className="w-3 h-3" />
                      <span>{student.parentWhatsapp}</span>
                    </div>
                  </div>

                  {student.parentEmail && (
                    <div className="flex items-center justify-between text-zinc-300 truncate">
                      <span className="text-zinc-500 font-bold uppercase tracking-wider text-[10px]">Email:</span>
                      <span className="text-[11px] text-zinc-400 truncate max-w-[170px] font-mono">
                        {student.parentEmail}
                      </span>
                    </div>
                  )}

                  {/* Portal Login Credentials Bar */}
                  <div className="pt-2 border-t border-zinc-800 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-zinc-400">
                      <KeyRound className="w-3 h-3 text-amber-400" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Login Portal:</span>
                      <span className="font-mono text-[11px] font-bold text-amber-300">
                        {student.username || student.nisn}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyCredentials(student.username || student.nisn, student.password || student.nisn, student.id)}
                      className="flex items-center gap-1 text-[10px] font-bold text-indigo-400 hover:text-indigo-300 px-2 py-0.5 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-md transition-all cursor-pointer"
                      title="Salin Username & Password"
                    >
                      {copiedCredentialId === student.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400">Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Salin Akun</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Billing Summary Badge */}
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-zinc-400 font-bold uppercase tracking-wider text-[10px]">Status Tagihan:</span>
                  {unpaidCount > 0 ? (
                    <span className="font-black text-rose-300 bg-rose-500/20 px-2.5 py-0.5 rounded-lg border border-rose-500/30 text-[11px]">
                      {unpaidCount} Tagihan Belum Lunas
                    </span>
                  ) : (
                    <span className="font-black text-emerald-300 bg-emerald-500/20 px-2.5 py-0.5 rounded-lg border border-emerald-500/30 text-[11px]">
                      ✓ Semua Lunas
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-zinc-800 flex items-center justify-between gap-2">
                <button
                  onClick={() => setSelectedStudentHistory(student)}
                  className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-bold px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 rounded-xl transition-all cursor-pointer"
                >
                  <Receipt className="w-3.5 h-3.5" />
                  <span>Kartu SPP</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <a
                    href={directWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-xl border border-emerald-500/30 transition-colors"
                    title="Kirim Chat WhatsApp"
                  >
                    <MessageSquareText className="w-3.5 h-3.5" />
                  </a>

                  <button
                    onClick={() => handleOpenEdit(student)}
                    className="p-2 text-zinc-300 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl transition-colors cursor-pointer"
                    title="Edit Data Siswa"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      if (confirm(`Yakin ingin menghapus siswa ${student.name}?`)) {
                        deleteStudent(student.id);
                      }
                    }}
                    className="p-2 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/30 rounded-xl transition-colors cursor-pointer"
                    title="Hapus Siswa"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Add/Edit Student */}
      {isFormModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] rounded-3xl shadow-2xl border border-zinc-800 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-zinc-900 text-white px-6 py-5 flex items-center justify-between border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <Users className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-black uppercase tracking-wider">
                  {editingStudent ? 'Edit Data Siswa & Wali Murid' : 'Tambah Siswa Baru'}
                </h3>
              </div>
              <button
                onClick={() => setIsFormModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 text-xs">
              {/* Name & Gender */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-zinc-300 font-bold uppercase tracking-wider text-[10px] mb-1">Nama Lengkap Siswa</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="misal: Bagas Pratama"
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:border-indigo-500 focus:outline-hidden font-medium"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-bold uppercase tracking-wider text-[10px] mb-1">Jenis Kelamin</label>
                  <select
                    value={formData.gender}
                    onChange={e => setFormData({ ...formData, gender: e.target.value as 'L' | 'P' })}
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white font-bold focus:outline-hidden"
                  >
                    <option value="L">Laki-laki</option>
                    <option value="P">Perempuan</option>
                  </select>
                </div>
              </div>

              {/* NISN & NIS & Class */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-zinc-300 font-bold uppercase tracking-wider text-[10px] mb-1">NISN</label>
                  <input
                    type="text"
                    required
                    value={formData.nisn}
                    onChange={e => {
                      const newNisn = e.target.value;
                      const oldNisn = formData.nisn;
                      setFormData(prev => {
                        const shouldUpdateUsername = !prev.username || prev.username === oldNisn;
                        const shouldUpdatePassword = !prev.password || prev.password === oldNisn;
                        return {
                          ...prev,
                          nisn: newNisn,
                          username: shouldUpdateUsername ? newNisn : prev.username,
                          password: shouldUpdatePassword ? newNisn : prev.password,
                        };
                      });
                    }}
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white font-mono focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-bold uppercase tracking-wider text-[10px] mb-1">NIS</label>
                  <input
                    type="text"
                    required
                    value={formData.nis}
                    onChange={e => setFormData({ ...formData, nis: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white font-mono focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-bold uppercase tracking-wider text-[10px] mb-1">
                    Kelas & Rombel
                  </label>
                  <select
                    value={formData.className}
                    onChange={e => {
                      const selectedClassName = e.target.value;
                      const matchedClass = classes.find(c => c.name === selectedClassName);
                      let grade = formData.classGrade;
                      if (matchedClass) {
                        grade = matchedClass.grade;
                      } else if (selectedClassName.includes('XII')) {
                        grade = 'XII';
                      } else if (selectedClassName.includes('XI')) {
                        grade = 'XI';
                      } else if (selectedClassName.includes('X')) {
                        grade = 'X';
                      }
                      setFormData({ ...formData, className: selectedClassName, classGrade: grade });
                    }}
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white font-bold focus:outline-hidden"
                  >
                    {availableClasses.map(cls => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Portal Credentials Section (Username & Password) */}
              <div className="border-t border-zinc-800 pt-4 space-y-3 bg-zinc-900/60 p-4 rounded-2xl border border-zinc-800/80">
                <div className="flex items-center justify-between">
                  <h4 className="font-black text-white text-xs flex items-center gap-2 uppercase tracking-wider">
                    <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                    <span>Akun Portal Siswa & Wali Murid</span>
                  </h4>
                  <span className="text-[10px] bg-amber-500/10 text-amber-300 font-bold px-2 py-0.5 rounded-md border border-amber-500/20">
                    Default: NISN
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-zinc-300 font-bold uppercase tracking-wider text-[10px]">
                        Username Login
                      </label>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, username: prev.nisn }))}
                        className="text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer underline"
                      >
                        Gunakan NISN
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      value={formData.username || ''}
                      onChange={e => setFormData({ ...formData, username: e.target.value })}
                      placeholder={formData.nisn || 'Username (NISN)'}
                      className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white font-mono font-bold focus:border-amber-500 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-zinc-300 font-bold uppercase tracking-wider text-[10px]">
                        Password Login
                      </label>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, password: prev.nisn }))}
                        className="text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer underline"
                      >
                        Reset ke NISN
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={formData.password || ''}
                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                        placeholder={formData.nisn || 'Password (NISN)'}
                        className="w-full pl-3.5 pr-10 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white font-mono font-bold focus:border-amber-500 focus:outline-hidden"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                        title={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  💡 Akun ini digunakan siswa dan wali murid untuk masuk ke <strong>Portal Wali Murid EduPay</strong> untuk cek tagihan SPP/Non-Rutin, bayar berangsur, dan unduh kuitansi digital.
                </p>
              </div>

              {/* Parent Info & WhatsApp */}
              <div className="border-t border-zinc-800 pt-4 space-y-3">
                <h4 className="font-black text-white text-xs flex items-center gap-2 uppercase tracking-wider">
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Kontak Orang Tua / Wali Murid (Penerima Notifikasi)</span>
                </h4>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block text-zinc-400 font-bold uppercase tracking-wider text-[10px] mb-1">Nama Orang Tua</label>
                    <input
                      type="text"
                      required
                      value={formData.parentName}
                      onChange={e => setFormData({ ...formData, parentName: e.target.value })}
                      placeholder="misal: Bapak Hendra Gunawan"
                      className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 font-bold uppercase tracking-wider text-[10px] mb-1">Hubungan</label>
                    <select
                      value={formData.parentRelation}
                      onChange={e =>
                        setFormData({
                          ...formData,
                          parentRelation: e.target.value as 'Ayah' | 'Ibu' | 'Wali',
                        })
                      }
                      className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white font-bold focus:outline-hidden"
                    >
                      <option value="Ayah">Ayah</option>
                      <option value="Ibu">Ibu</option>
                      <option value="Wali">Wali</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zinc-400 font-bold uppercase tracking-wider text-[10px] mb-1">Nomor WhatsApp Aktif</label>
                    <input
                      type="text"
                      required
                      value={formData.parentWhatsapp}
                      onChange={e => setFormData({ ...formData, parentWhatsapp: e.target.value })}
                      placeholder="0812xxxxxxxx"
                      className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-emerald-400 font-mono font-bold focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 font-bold uppercase tracking-wider text-[10px] mb-1">Email Orang Tua</label>
                    <input
                      type="email"
                      value={formData.parentEmail}
                      onChange={e => setFormData({ ...formData, parentEmail: e.target.value })}
                      placeholder="ortu@gmail.com"
                      className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Scholarship & Discount */}
              <div className="border-t border-zinc-800 pt-4 grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 font-bold uppercase tracking-wider text-[10px] mb-1">Kategori Beasiswa</label>
                  <select
                    value={formData.scholarshipType}
                    onChange={e => {
                      const selectedType = e.target.value;
                      const matchedScheme = scholarships.find(s => s.name === selectedType);
                      const disc = matchedScheme ? matchedScheme.discountPercentage : 0;
                      setFormData({ ...formData, scholarshipType: selectedType, discountPercentage: disc });
                    }}
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white font-bold focus:outline-hidden"
                  >
                    {scholarships.map(sch => (
                      <option key={sch.id} value={sch.name}>
                        {sch.name} ({sch.discountPercentage}% Potongan)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-400 font-bold uppercase tracking-wider text-[10px] mb-1">Potongan Biaya (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.discountPercentage}
                    onChange={e => setFormData({ ...formData, discountPercentage: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white font-mono font-bold focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
                  className="px-4 py-2.5 text-zinc-400 hover:text-white font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-wider rounded-xl shadow-lg cursor-pointer"
                >
                  {editingStudent ? 'Simpan Perubahan' : 'Tambah Siswa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Student Financial History (Kartu SPP Digital) */}
      {selectedStudentHistory && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] rounded-3xl shadow-2xl border border-zinc-800 max-w-2xl w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-zinc-900 text-white px-6 py-5 flex items-center justify-between border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <Receipt className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-black uppercase tracking-wider">
                  Kartu SPP & Keuangan: {selectedStudentHistory.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedStudentHistory(null)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs">
              <div className="bg-zinc-900/90 p-4 rounded-2xl border border-zinc-800 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <span className="text-zinc-500 block uppercase tracking-wider text-[10px] font-bold">NISN / NIS</span>
                  <span className="font-mono font-black text-white">
                    {selectedStudentHistory.nisn} / {selectedStudentHistory.nis}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 block uppercase tracking-wider text-[10px] font-bold">Kelas</span>
                  <span className="font-bold text-white">{selectedStudentHistory.className}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block uppercase tracking-wider text-[10px] font-bold">Wali Murid</span>
                  <span className="font-bold text-white">{selectedStudentHistory.parentName}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block uppercase tracking-wider text-[10px] font-bold">WhatsApp</span>
                  <span className="font-mono text-emerald-400 font-bold">
                    {selectedStudentHistory.parentWhatsapp}
                  </span>
                </div>
              </div>

              {/* Portal Login Credentials Box */}
              <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-amber-400 font-black uppercase tracking-wider text-xs">
                    <KeyRound className="w-4 h-4" />
                    <span>Akun Portal Siswa & Wali Murid</span>
                  </div>
                  <span className="text-[10px] bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded-md">
                    Portal EduPay
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-zinc-900/90 p-3 rounded-xl border border-zinc-800">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400 font-bold">Username:</span>
                    <span className="font-mono font-black text-white bg-zinc-800 px-2 py-1 rounded">
                      {selectedStudentHistory.username || selectedStudentHistory.nisn}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400 font-bold">Password:</span>
                    <span className="font-mono font-black text-amber-300 bg-zinc-800 px-2 py-1 rounded">
                      {selectedStudentHistory.password || selectedStudentHistory.nisn}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyCredentials(
                        selectedStudentHistory.username || selectedStudentHistory.nisn,
                        selectedStudentHistory.password || selectedStudentHistory.nisn,
                        `modal-${selectedStudentHistory.id}`
                      )
                    }
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    {copiedCredentialId === `modal-${selectedStudentHistory.id}` ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Salin Akun</span>
                      </>
                    )}
                  </button>

                  <a
                    href={generateWhatsAppLink(
                      selectedStudentHistory.parentWhatsapp,
                      `Halo Bapak/Ibu ${selectedStudentHistory.parentName},\n\nBerikut informasi akun untuk login ke Portal Wali Murid EduPay:\n👤 *Username*: ${
                        selectedStudentHistory.username || selectedStudentHistory.nisn
                      }\n🔑 *Password*: ${
                        selectedStudentHistory.password || selectedStudentHistory.nisn
                      }\n\nSilakan gunakan akun ini untuk cek tagihan, membayar biaya sekolah/angsuran, dan melihat kuitansi digital.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 font-bold rounded-xl text-xs transition-colors"
                  >
                    <MessageSquareText className="w-3.5 h-3.5" />
                    <span>Kirim Akun via WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Invoices for this Student */}
              <div className="border border-zinc-800 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs text-zinc-300">
                  <thead className="bg-zinc-900/90 text-zinc-400 font-black border-b border-zinc-800 uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="p-3.5">Uraian Tagihan</th>
                      <th className="p-3.5">Periode</th>
                      <th className="p-3.5 text-right">Nominal</th>
                      <th className="p-3.5 text-center">Status</th>
                      <th className="p-3.5 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/80">
                    {invoices.filter(i => i.studentId === selectedStudentHistory.id).length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-6 text-center text-zinc-500 font-medium">
                          Belum ada tagihan untuk siswa ini.
                        </td>
                      </tr>
                    ) : (
                      invoices
                        .filter(i => i.studentId === selectedStudentHistory.id)
                        .map(inv => {
                          const isPaid = inv.status === 'PAID';
                          const isPartial = inv.status === 'PARTIAL';
                          const paidAmount = inv.paidAmount || 0;
                          const remainingAmount = Math.max(0, inv.finalAmount - paidAmount);

                          return (
                            <tr key={inv.id} className="hover:bg-zinc-900/50">
                              <td className="p-3.5">
                                <div className="font-bold text-white">{inv.title}</div>
                                {isPartial && (
                                  <div className="text-[10px] text-amber-400 font-mono mt-0.5">
                                    Sudah bayar: {formatRupiah(paidAmount)} • Sisa: {formatRupiah(remainingAmount)}
                                  </div>
                                )}
                              </td>
                              <td className="p-3.5 text-zinc-400">{inv.period}</td>
                              <td className="p-3.5 text-right font-mono font-black text-white">
                                {formatRupiah(inv.finalAmount)}
                              </td>
                              <td className="p-3.5 text-center">
                                <span
                                  className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border ${
                                    isPaid
                                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                      : isPartial
                                      ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                                      : inv.status === 'OVERDUE'
                                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                                      : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                                  }`}
                                >
                                  {isPartial ? 'ANGSURAN' : inv.status}
                                </span>
                              </td>
                              <td className="p-3.5 text-center">
                                {isPaid ? (
                                  <button
                                    onClick={() => openReceiptModal(inv.id)}
                                    className="text-xs text-indigo-400 hover:text-indigo-300 font-bold uppercase tracking-wider cursor-pointer"
                                  >
                                    Lihat Kuitansi
                                  </button>
                                ) : isPartial ? (
                                  <div className="flex items-center justify-center gap-2">
                                    <button
                                      onClick={() => openReceiptModal(inv.id)}
                                      className="text-xs text-indigo-400 hover:text-indigo-300 font-bold uppercase tracking-wider cursor-pointer"
                                    >
                                      Kuitansi
                                    </button>
                                    <button
                                      onClick={() => {
                                        const log = sendNotification({
                                          invoiceId: inv.id,
                                          triggerType: 'AUTO_H3',
                                          channel: 'WHATSAPP',
                                        });
                                        openPhoneSimulator(log);
                                      }}
                                      className="text-xs text-emerald-400 hover:text-emerald-300 font-bold uppercase tracking-wider cursor-pointer"
                                    >
                                      Ingatkan Sisa
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => {
                                      const log = sendNotification({
                                        invoiceId: inv.id,
                                        triggerType: 'AUTO_H3',
                                        channel: 'WHATSAPP',
                                      });
                                      openPhoneSimulator(log);
                                    }}
                                    className="text-xs text-emerald-400 hover:text-emerald-300 font-bold uppercase tracking-wider cursor-pointer"
                                  >
                                    Kirim Pengingat WA
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })
                    )}
                  </tbody>
                </table>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setSelectedStudentHistory(null)}
                  className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Import Siswa Format Excel */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] rounded-3xl shadow-2xl border border-zinc-800 max-w-3xl w-full overflow-hidden animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="bg-zinc-900 text-white px-6 py-5 flex items-center justify-between border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider">
                    Impor Data Siswa & Wali Murid dari Excel (.xlsx / .xls)
                  </h3>
                  <p className="text-[11px] text-zinc-400 font-medium">
                    Upload file spreadsheet excel untuk menambahkan data siswa secara massal
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsImportModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 text-xs">
              {/* Step 1: Download Template */}
              <div className="bg-zinc-900/90 p-4 rounded-2xl border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-black flex items-center justify-center text-[10px]">
                      1
                    </span>
                    <h4 className="font-bold text-white text-xs uppercase tracking-wider">
                      Unduh Format Template Excel Resmi
                    </h4>
                  </div>
                  <p className="text-zinc-400 text-[11px] font-medium">
                    Gunakan template kolom standar (NISN, NIS, Nama, Kelas, WhatsApp Ortu, dll.) agar data terbaca otomatis.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer shrink-0 shadow-xs"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Template .XLSX</span>
                </button>
              </div>

              {/* Step 2: Upload File Area */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-black flex items-center justify-center text-[10px]">
                    2
                  </span>
                  <h4 className="font-bold text-white text-xs uppercase tracking-wider">
                    Unggah File Excel yang Sudah Diisi
                  </h4>
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".xlsx, .xls, .csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-zinc-700 hover:border-emerald-500/70 bg-zinc-900/50 hover:bg-zinc-900/80 rounded-2xl p-6 text-center cursor-pointer transition-all space-y-3 group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 mx-auto flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">
                      {importFileName ? (
                        <span className="text-emerald-400 font-mono">{importFileName}</span>
                      ) : (
                        'Klik untuk memilih file atau drag & drop file Excel di sini'
                      )}
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      Mendukung format Microsoft Excel (.xlsx, .xls) dan CSV
                    </p>
                  </div>
                </div>
              </div>

              {/* Error Alert */}
              {importError && (
                <div className="bg-rose-500/15 border border-rose-500/30 text-rose-200 px-4 py-3 rounded-2xl text-xs flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{importError}</span>
                </div>
              )}

              {/* Step 3: Preview Parsed Data */}
              {importParsedStudents.length > 0 && (
                <div className="space-y-3 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-black flex items-center justify-center text-[10px]">
                        3
                      </span>
                      <h4 className="font-bold text-white text-xs uppercase tracking-wider">
                        Pratinjau Data ({importParsedStudents.length} Siswa Siap Diimpor)
                      </h4>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 rounded-md">
                      Valid & Terverifikasi
                    </span>
                  </div>

                  <div className="border border-zinc-800 rounded-2xl overflow-hidden max-h-56 overflow-y-auto">
                    <table className="w-full text-left text-[11px] text-zinc-300">
                      <thead className="bg-zinc-900 text-zinc-400 font-bold uppercase tracking-wider text-[9px] sticky top-0 border-b border-zinc-800">
                        <tr>
                          <th className="p-2.5">NISN / NIS</th>
                          <th className="p-2.5">Nama Lengkap</th>
                          <th className="p-2.5">Kelas</th>
                          <th className="p-2.5">Wali Murid</th>
                          <th className="p-2.5">No. WhatsApp</th>
                          <th className="p-2.5">Beasiswa</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/60 font-medium">
                        {importParsedStudents.map((s, idx) => (
                          <tr key={idx} className="hover:bg-zinc-900/50">
                            <td className="p-2.5 font-mono text-zinc-400">{s.nisn}</td>
                            <td className="p-2.5 font-bold text-white">{s.name}</td>
                            <td className="p-2.5 text-indigo-300 font-mono">{s.className}</td>
                            <td className="p-2.5">{s.parentName} ({s.parentRelation})</td>
                            <td className="p-2.5 font-mono text-emerald-400">{s.parentWhatsapp}</td>
                            <td className="p-2.5">
                              {s.discountPercentage > 0 ? (
                                <span className="text-emerald-300 font-bold">{s.scholarshipType} ({s.discountPercentage}%)</span>
                              ) : (
                                <span className="text-zinc-500">Reguler</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(false)}
                  className="px-4 py-2.5 text-zinc-400 hover:text-white font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={importParsedStudents.length === 0 || isImporting}
                  onClick={handleExecuteImport}
                  className={`px-6 py-2.5 font-black uppercase tracking-wider text-xs rounded-xl shadow-xl transition-all flex items-center gap-2 ${
                    importParsedStudents.length > 0 && !isImporting
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                      : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                  }`}
                >
                  <FileCheck2 className="w-4 h-4" />
                  <span>
                    {isImporting
                      ? 'Menyimpan ke Database...'
                      : `Proses Impor (${importParsedStudents.length} Siswa)`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
