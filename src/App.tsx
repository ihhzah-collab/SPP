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
  const { currentRole, activeAdminTab, isAdminAuthenticated } = useSchool();

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-zinc-100 flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white">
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
      <footer className="border-t border-zinc-800/80 bg-[#0E0E0E] py-6 px-6 text-center text-xs text-zinc-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-black tracking-tight text-zinc-200 uppercase">EduPay Sekolah</span>
            <span className="text-zinc-600">•</span>
            <span className="font-medium text-zinc-400">Sistem Pembayaran SPP & Auto-Notification WhatsApp</span>
          </div>
          <div className="text-[11px] font-mono text-zinc-400 tracking-wider">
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
