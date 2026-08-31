import React, { useState } from 'react';
import { useSchool } from '../context/SchoolContext';
import {
  AlertCircle,
  Bell,
  BellRing,
  Bot,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Clock,
  Code,
  Edit3,
  ExternalLink,
  Filter,
  Flame,
  Globe,
  Info,
  MessageSquare,
  MessageSquareText,
  Play,
  Radio,
  RefreshCw,
  Search,
  Send,
  Settings,
  Share2,
  Smartphone,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Zap,
} from 'lucide-react';
import {
  compileMessageTemplate,
  formatTanggalIndo,
  formatWaktuIndo,
  generateWhatsAppLink,
} from '../utils/formatters';
import { AutoReminderRule, NotificationChannel, NotificationLog } from '../types';

export const AutoNotificationCenter: React.FC = () => {
  const {
    autoReminderRules,
    updateReminderRule,
    notificationLogs,
    invoices,
    students,
    schoolProfile,
    blastRemindersByCondition,
    sendNotification,
    openPhoneSimulator,
  } = useSchool();

  // Search & Filter for Logs
  const [logSearchQuery, setLogSearchQuery] = useState('');
  const [logChannelFilter, setLogChannelFilter] = useState('ALL');
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [editedTemplate, setEditedTemplate] = useState<string>('');

  // Blast State
  const [blastTarget, setBlastTarget] = useState<'OVERDUE' | 'DUE_SOON' | 'ALL_UNPAID'>('OVERDUE');
  const [isBlasting, setIsBlasting] = useState(false);
  const [blastResultToast, setBlastResultToast] = useState<string | null>(null);

  // Template Variables Chips helper
  const availableTokens = [
    { token: '{nama_ortu}', desc: 'Nama Orang Tua' },
    { token: '{nama_siswa}', desc: 'Nama Siswa' },
    { token: '{kelas}', desc: 'Kelas Siswa' },
    { token: '{nama_tagihan}', desc: 'Judul Tagihan' },
    { token: '{periode}', desc: 'Periode Bulan' },
    { token: '{nominal}', desc: 'Total Nominal Rp' },
    { token: '{jatuh_tempo}', desc: 'Tgl Jatuh Tempo' },
    { token: '{no_va}', desc: 'No. Virtual Account' },
    { token: '{nama_sekolah}', desc: 'Nama Sekolah' },
    { token: '{link_pembayaran}', desc: 'Link Bayar Online' },
  ];

  // Insert token into editor
  const handleInsertToken = (token: string) => {
    setEditedTemplate(prev => prev + ' ' + token);
  };

  // Save edited rule template
  const handleSaveRule = (ruleId: string) => {
    updateReminderRule(ruleId, { messageTemplate: editedTemplate });
    setEditingRuleId(null);
  };

  // Run Manual Blast Trigger
  const handleRunBlast = () => {
    setIsBlasting(true);
    setTimeout(() => {
      const result = blastRemindersByCondition(blastTarget);
      setIsBlasting(false);
      setBlastResultToast(
        `Sukses! Sebanyak ${result.dispatchedCount} pesan pengingat otomatis telah berhasil dikirimkan ke WhatsApp orang tua siswa.`
      );
      setTimeout(() => setBlastResultToast(null), 6000);
    }, 600);
  };

  // Filter logs
  const filteredLogs = notificationLogs.filter(log => {
    const q = logSearchQuery.toLowerCase();
    const matchQuery =
      log.recipientName.toLowerCase().includes(q) ||
      log.studentName.toLowerCase().includes(q) ||
      log.recipientPhone.includes(q) ||
      log.title.toLowerCase().includes(q);

    if (!matchQuery) return false;
    if (logChannelFilter !== 'ALL' && log.channel !== logChannelFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Toast message if blast finished */}
      {blastResultToast && (
        <div className="bg-emerald-950/60 border border-emerald-500/50 text-emerald-200 px-5 py-4 rounded-2xl flex items-center justify-between shadow-2xl animate-in fade-in">
          <div className="flex items-center gap-3 text-sm font-bold">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{blastResultToast}</span>
          </div>
          <button onClick={() => setBlastResultToast(null)} className="text-emerald-400 hover:text-white text-xs font-black uppercase tracking-wider cursor-pointer">
            Tutup
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-[#141414] text-white p-6 sm:p-8 rounded-3xl border border-zinc-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-black tracking-wider uppercase border border-emerald-500/30 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              Sistem Notifikasi Cerdas
            </span>
            <span className="text-xs text-zinc-400 font-mono">WhatsApp Gateway Active</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">Pusat Notifikasi Tagihan Otomatis</h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl leading-relaxed font-medium">
            Kelola jadwal pengingat tagihan otomatis untuk wali murid, edit template pesan, dan kirimkan blast pengingat massal secara terpusat.
          </p>
        </div>

        {/* Live Status Pill */}
        <div className="bg-zinc-900/90 p-5 rounded-2xl border border-zinc-800 text-xs space-y-2 shrink-0 min-w-[240px]">
          <div className="flex items-center justify-between gap-4 text-zinc-400">
            <span className="font-bold uppercase tracking-wider text-[10px]">Gateway Status:</span>
            <span className="text-emerald-400 font-black flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Online (99.9%)
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 text-zinc-400">
            <span className="font-bold uppercase tracking-wider text-[10px]">Pesan Hari Ini:</span>
            <span className="font-mono text-white font-black text-sm">{notificationLogs.length} Pesan</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-zinc-400">
            <span className="font-bold uppercase tracking-wider text-[10px]">Read Rate:</span>
            <span className="text-emerald-400 font-black font-mono">98.4%</span>
          </div>
        </div>
      </div>

      {/* 2-Column: Left: Auto Rules, Right: Instant Blast Action */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Auto Reminder Rules Management (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-5">
            <div className="border-b border-zinc-800 pb-3">
              <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                <Bot className="w-4 h-4 text-emerald-400" />
                <span>Jadwal & Aturan Pengingat Otomatis (Auto-Scheduler)</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5 font-medium">
                Pesan dikirimkan otomatis oleh robot sistem berdasarkan tanggal jatuh tempo masing-masing invoice.
              </p>
            </div>

            {/* Rules List */}
            <div className="space-y-4">
              {autoReminderRules.map(rule => {
                const isEditing = editingRuleId === rule.id;

                return (
                  <div
                    key={rule.id}
                    className={`p-5 rounded-2xl border transition-all ${
                      rule.isEnabled
                        ? 'bg-zinc-900/80 border-zinc-800 hover:border-zinc-700'
                        : 'bg-zinc-900/30 border-zinc-850 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                        <span className="text-xs font-black text-white">{rule.timingLabel}</span>
                        <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {rule.channel}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            if (isEditing) {
                              setEditingRuleId(null);
                            } else {
                              setEditingRuleId(rule.id);
                              setEditedTemplate(rule.messageTemplate);
                            }
                          }}
                          className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-bold px-3 py-1.5 rounded-xl hover:bg-zinc-800 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{isEditing ? 'Tutup' : 'Edit Template'}</span>
                        </button>

                        <button
                          onClick={() => updateReminderRule(rule.id, { isEnabled: !rule.isEnabled })}
                          className={`text-xs font-black uppercase tracking-wider px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                            rule.isEnabled
                              ? 'bg-emerald-500 hover:bg-emerald-400 text-black'
                              : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                          }`}
                        >
                          {rule.isEnabled ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs font-bold text-zinc-300 mb-2.5">{rule.title}</p>

                    {/* Template Viewer or Editor */}
                    {isEditing ? (
                      <div className="mt-4 space-y-3.5 bg-black p-4 rounded-2xl border border-indigo-500/40">
                        <label className="block text-xs font-black uppercase tracking-wider text-zinc-300">
                          Edit Isi Template Pesan WhatsApp:
                        </label>
                        <textarea
                          rows={6}
                          value={editedTemplate}
                          onChange={e => setEditedTemplate(e.target.value)}
                          className="w-full p-3 text-xs bg-zinc-900 border border-zinc-800 rounded-xl font-mono text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-hidden"
                        />

                        {/* Token Chips */}
                        <div>
                          <span className="text-[11px] text-zinc-400 font-bold block mb-1.5 uppercase tracking-wider">
                            Klik parameter untuk menambahkan ke pesan:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {availableTokens.map(item => (
                              <button
                                key={item.token}
                                type="button"
                                onClick={() => handleInsertToken(item.token)}
                                className="px-2.5 py-1 bg-zinc-900 hover:bg-indigo-600 hover:text-white text-zinc-300 text-[10px] font-mono rounded-lg border border-zinc-800 transition-colors cursor-pointer"
                              >
                                {item.token}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-800">
                          <button
                            type="button"
                            onClick={() => setEditingRuleId(null)}
                            className="px-3.5 py-2 text-xs text-zinc-400 hover:text-white font-bold cursor-pointer"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveRule(rule.id)}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-lg cursor-pointer"
                          >
                            Simpan Perubahan
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-black/60 p-3.5 rounded-xl border border-zinc-800 text-[11px] text-zinc-400 font-mono line-clamp-3 whitespace-pre-line leading-relaxed">
                        {rule.messageTemplate}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Instant Blast Broadcast Panel (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#141414] p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-5">
            <div className="border-b border-zinc-800 pb-3">
              <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Blast Pengingat Massal (1-Klik)</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5 font-medium">
                Kirim pesan tagihan serentak ke WhatsApp wali murid secara otomatis.
              </p>
            </div>

            {/* Target Selector */}
            <div className="space-y-2.5">
              <label className="block text-xs font-black uppercase tracking-wider text-zinc-400">Pilih Sasaran Pengiriman:</label>

              <label
                className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer text-xs transition-all ${
                  blastTarget === 'OVERDUE'
                    ? 'bg-rose-950/40 border-rose-500/60 text-white font-bold'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-850'
                }`}
              >
                <input
                  type="radio"
                  name="blastTarget"
                  checked={blastTarget === 'OVERDUE'}
                  onChange={() => setBlastTarget('OVERDUE')}
                  className="mt-0.5 text-rose-500"
                />
                <div>
                  <div className="font-black text-white">Siswa Menunggak Saja (Overdue)</div>
                  <div className="text-[10px] text-rose-400 font-medium mt-0.5">
                    {invoices.filter(i => i.status === 'OVERDUE').length} Tagihan Lewat Jatuh Tempo
                  </div>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer text-xs transition-all ${
                  blastTarget === 'DUE_SOON'
                    ? 'bg-amber-950/40 border-amber-500/60 text-white font-bold'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-850'
                }`}
              >
                <input
                  type="radio"
                  name="blastTarget"
                  checked={blastTarget === 'DUE_SOON'}
                  onChange={() => setBlastTarget('DUE_SOON')}
                  className="mt-0.5 text-amber-500"
                />
                <div>
                  <div className="font-black text-white">Mendekati Jatuh Tempo (H-3)</div>
                  <div className="text-[10px] text-amber-400 font-medium mt-0.5">
                    Mengingatkan agar terbayar tepat waktu
                  </div>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer text-xs transition-all ${
                  blastTarget === 'ALL_UNPAID'
                    ? 'bg-indigo-950/40 border-indigo-500/60 text-white font-bold'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-850'
                }`}
              >
                <input
                  type="radio"
                  name="blastTarget"
                  checked={blastTarget === 'ALL_UNPAID'}
                  onChange={() => setBlastTarget('ALL_UNPAID')}
                  className="mt-0.5 text-indigo-500"
                />
                <div>
                  <div className="font-black text-white">Seluruh Tagihan Belum Lunas</div>
                  <div className="text-[10px] text-indigo-400 font-medium mt-0.5">
                    {invoices.filter(i => i.status === 'UNPAID' || i.status === 'OVERDUE').length} Total Tagihan Aktif
                  </div>
                </div>
              </label>
            </div>

            {/* Blast Button */}
            <button
              onClick={handleRunBlast}
              disabled={isBlasting}
              className={`w-full py-4 px-4 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl transition-all ${
                isBlasting
                  ? 'bg-zinc-800 text-zinc-500 cursor-wait'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-black cursor-pointer shadow-emerald-500/20'
              }`}
            >
              {isBlasting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Mengirimkan Pesan WhatsApp...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Kirim Blast Notifikasi Sekarang</span>
                </>
              )}
            </button>
          </div>

          {/* Quick WA Link Tester Widget */}
          <div className="bg-[#141414] p-5 rounded-3xl border border-zinc-800 text-xs space-y-2">
            <h4 className="font-black uppercase tracking-wider text-white flex items-center gap-2">
              <Share2 className="w-4 h-4 text-emerald-400" />
              <span>Integrasi WhatsApp Asli (wa.me)</span>
            </h4>
            <p className="text-zinc-400 text-xs leading-relaxed font-medium">
              Pesan tagihan diformat dengan Markdown WhatsApp resmi (huruf tebal, baris baru, link pembayaran dan nomor VA tersorot jelas).
            </p>
          </div>
        </div>

      </div>

      {/* Notification Logs History Table */}
      <div className="bg-[#141414] rounded-3xl border border-zinc-800 shadow-xl overflow-hidden space-y-4 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
              <MessageSquareText className="w-4 h-4 text-emerald-400" />
              <span>Log Riwayat Pengiriman Notifikasi ({filteredLogs.length})</span>
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5 font-medium">
              Daftar seluruh pesan pengingat tagihan dan kuitansi yang telah terkirim ke wali murid
            </p>
          </div>

          {/* Log Filters */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari penerima / no WA..."
                value={logSearchQuery}
                onChange={e => setLogSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-2 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-white placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-hidden font-medium"
              />
            </div>

            <select
              value={logChannelFilter}
              onChange={e => setLogChannelFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 font-bold focus:outline-hidden"
            >
              <option value="ALL">Semua Channel</option>
              <option value="WHATSAPP">WhatsApp</option>
              <option value="EMAIL">Email</option>
            </select>
          </div>
        </div>

        {/* Logs Table */}
        <div className="overflow-x-auto border border-zinc-800 rounded-2xl">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-900/90 text-zinc-400 font-black border-b border-zinc-800 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3.5">Waktu Kirim</th>
                <th className="p-3.5">Penerima & Siswa</th>
                <th className="p-3.5">Tipe Trigger</th>
                <th className="p-3.5">Isi Pesan (Ringkasan)</th>
                <th className="p-3.5 text-center">Status</th>
                <th className="p-3.5 text-center">Aksi / Preview</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500 font-medium">
                    Belum ada log pengiriman yang sesuai.
                  </td>
                </tr>
              ) : (
                filteredLogs.map(log => {
                  const directWaUrl = generateWhatsAppLink(log.recipientPhone, log.messageContent);

                  return (
                    <tr key={log.id} className="hover:bg-zinc-900/60 transition-colors">
                      <td className="p-3.5 font-mono text-[11px] text-zinc-400 whitespace-nowrap">
                        {formatWaktuIndo(log.sentAt)}
                      </td>

                      <td className="p-3.5">
                        <div className="font-black text-white">{log.recipientName}</div>
                        <div className="text-[11px] text-zinc-400">
                          Siswa: {log.studentName} ({log.className})
                        </div>
                        <div className="text-[10px] text-emerald-400 font-mono font-bold mt-0.5">{log.recipientPhone}</div>
                      </td>

                      <td className="p-3.5">
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                          {log.triggerType.replace('AUTO_', '').replace('_', ' ')}
                        </span>
                      </td>

                      <td className="p-3.5 max-w-xs">
                        <div className="line-clamp-2 text-zinc-300 text-[11px] font-mono leading-relaxed">
                          "{log.messageContent.replace(/[*_#]/g, '')}"
                        </div>
                      </td>

                      <td className="p-3.5 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          <CheckCircle2 className="w-3 h-3" /> Terkirim
                        </span>
                      </td>

                      <td className="p-3.5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openPhoneSimulator(log)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                            title="Buka simulasi tampilan smartphone"
                          >
                            <Smartphone className="w-3.5 h-3.5" />
                            <span>Simulasi HP</span>
                          </button>

                          <a
                            href={directWaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 text-emerald-400 hover:bg-emerald-500/20 rounded-xl border border-emerald-500/30 transition-colors"
                            title="Buka pesan di WhatsApp Web / App asli"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
