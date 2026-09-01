import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Trash2 } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[EduPay ErrorBoundary] Uncaught runtime error:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetData = () => {
    if (window.confirm('Reset data lokal dan muat ulang aplikasi? Data akan dikembalikan ke data awal/contoh.')) {
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch (e) {
        console.error(e);
      }
      window.location.href = window.location.pathname;
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0A0A0A] text-zinc-100 flex items-center justify-center p-4 sm:p-6 font-sans">
          <div className="max-w-lg w-full bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto shadow-inner">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Terjadi Kendala Memuat Aplikasi
              </h1>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Sistem mendeteksi adanya kendala saat merender komponen. Anda dapat memuat ulang halaman atau mereset data sesi lokal.
              </p>
            </div>

            {this.state.error && (
              <div className="text-left bg-zinc-950 p-3.5 rounded-2xl border border-zinc-800 text-xs font-mono text-rose-300/90 overflow-x-auto max-h-32">
                {this.state.error.toString()}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={this.handleReload}
                className="w-full sm:w-auto px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Muat Ulang Halaman</span>
              </button>

              <button
                onClick={this.handleResetData}
                className="w-full sm:w-auto px-4 py-3 bg-zinc-800 hover:bg-zinc-750 text-zinc-300 hover:text-white font-bold text-xs rounded-2xl border border-zinc-700 transition-all flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
              >
                <Trash2 className="w-4 h-4 text-rose-400" />
                <span>Reset Cache Data</span>
              </button>
            </div>

            <div className="text-[11px] text-zinc-600 font-medium">
              EduPay Sekolah Platform • Error Recovery Safeguard
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
