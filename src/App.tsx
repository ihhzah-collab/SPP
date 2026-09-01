import React from 'react';
import { SchoolProvider, useSchool } from './context/SchoolContext';
import { Navbar } from './components/Navbar';
import { AdminLoginView } from './components/AdminLoginView';
import { AdminDashboard } from './components/AdminDashboard';
import { InvoiceManagement } from './components/InvoiceManagement';
import { PointOfSalePOS } from './components/PointOfSalePOS';
import { AutoNotificationCenter } from './components/AutoNotificationCenter';
import { StudentManagement } from './components/StudentManagement';
import { FinancialReports } from './components/FinancialReports';
import { SettingsSchool } from './components/SettingsSchool';
import { ParentPortalView } from './components/ParentPortalView';
import { ReceiptModal } from './components/ReceiptModal';
import { PhonePreviewModal } from './components/PhonePreviewModal';

const AppContent: React.FC = () => {
  const { currentRole, activeAdminTab, isAdminAuthenticated, theme } = useSchool();

  return (
    <div
      id="app-root-container"
      className={`min-h-screen flex flex-col font-sans antialiased transition-colors duration-200 ${
        theme === 'light'
          ? 'bg-slate-50 text-slate-800 selection:bg-indigo-600 selection:text-white'
          : 'bg-[#0A0A0A] text-zinc-100 selection:bg-indigo-500 selection:text-white'
      }`}
    >
      {/* Universal Top Navigation Header */}
      <Navbar />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentRole === 'PARENT' ? (
          /* Parent Portal View */
          <ParentPortalView />
        ) : !isAdminAuthenticated ? (
          /* Admin Login Gate */
          <AdminLoginView />
        ) : (
          /* Authenticated Admin / Bendahara Views */
          <div>
            {activeAdminTab === 'DASHBOARD' && <AdminDashboard />}
            {activeAdminTab === 'INVOICES' && <InvoiceManagement />}
            {activeAdminTab === 'POS' && <PointOfSalePOS />}
            {activeAdminTab === 'NOTIFICATIONS' && <AutoNotificationCenter />}
            {activeAdminTab === 'STUDENTS' && <StudentManagement />}
            {activeAdminTab === 'REPORTS' && <FinancialReports />}
            {activeAdminTab === 'SETTINGS' && <SettingsSchool />}
          </div>
        )}
      </main>

      {/* Global Modals */}
      <ReceiptModal />
      <PhonePreviewModal />

      {/* Footer */}
      <footer
        className={`border-t py-6 px-6 text-center text-xs transition-colors duration-200 ${
          theme === 'light'
            ? 'border-slate-200 bg-white text-slate-500 shadow-sm'
            : 'border-zinc-800/80 bg-[#0E0E0E] text-zinc-400'
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className={`font-black tracking-tight uppercase ${theme === 'light' ? 'text-slate-800' : 'text-zinc-200'}`}>
              EduPay Sekolah
            </span>
            <span className={theme === 'light' ? 'text-slate-300' : 'text-zinc-600'}>•</span>
            <span className={`font-medium ${theme === 'light' ? 'text-slate-600' : 'text-zinc-400'}`}>
              Sistem Pembayaran SPP & Auto-Notification WhatsApp
            </span>
          </div>
          <div className={`text-[11px] font-mono tracking-wider ${theme === 'light' ? 'text-slate-400' : 'text-zinc-500'}`}>
            T.A. 2025/2026 • ENGINE V2.4 • SECURE FINANCIAL PLATFORM
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <SchoolProvider>
      <AppContent />
    </SchoolProvider>
  );
}
