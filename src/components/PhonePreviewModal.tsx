import React from 'react';
import { useSchool } from '../context/SchoolContext';
import {
  ArrowLeft,
  CheckCheck,
  ExternalLink,
  MessageSquare,
  MoreVertical,
  Phone,
  Send,
  Share2,
  Smile,
  Video,
  X,
} from 'lucide-react';
import { formatWaktuIndo, generateWhatsAppLink } from '../utils/formatters';

export const PhonePreviewModal: React.FC = () => {
  const { phoneSimulatorData, closePhoneSimulator, schoolProfile } = useSchool();

  if (!phoneSimulatorData) return null;

  const directWaUrl = generateWhatsAppLink(
    phoneSimulatorData.recipientPhone,
    phoneSimulatorData.messageContent
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#141414] rounded-3xl p-4 sm:p-5 shadow-2xl border border-zinc-800 max-w-sm w-full animate-in fade-in zoom-in-95 duration-200">
        {/* Top Control Bar */}
        <div className="flex items-center justify-between pb-3 px-2 border-b border-zinc-800 text-zinc-300">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-black uppercase tracking-wider text-white">Simulasi WhatsApp</span>
          </div>
          <button
            onClick={closePhoneSimulator}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Smartphone Shell */}
        <div className="mt-3 bg-zinc-950 rounded-2xl overflow-hidden border-4 border-zinc-800 shadow-inner flex flex-col h-[560px]">
          {/* Phone Status Bar */}
          <div className="bg-[#075E54] text-white px-4 py-1.5 flex justify-between items-center text-[11px] font-mono font-bold">
            <span>09:41</span>
            <div className="flex items-center gap-1.5">
              <span>📶</span>
              <span>4G</span>
              <span>🔋 92%</span>
            </div>
          </div>

          {/* WhatsApp Header */}
          <div className="bg-[#075E54] text-white px-3 py-2.5 flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4 text-emerald-100 cursor-pointer" onClick={closePhoneSimulator} />
              {schoolProfile.logoUrl ? (
                <div className="w-8 h-8 rounded-full bg-emerald-950/40 p-0.5 border border-emerald-400 overflow-hidden flex items-center justify-center shrink-0">
                  <img
                    src={schoolProfile.logoUrl}
                    alt="Logo Sekolah"
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-xs border border-emerald-400 shrink-0">
                  🏫
                </div>
              )}
              <div className="leading-tight">
                <h4 className="text-xs font-bold truncate max-w-[140px]">{schoolProfile.name}</h4>
                <p className="text-[10px] text-emerald-200 font-mono">EduPay Official Service</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-emerald-100">
              <Video className="w-4 h-4" />
              <Phone className="w-4 h-4" />
              <MoreVertical className="w-4 h-4" />
            </div>
          </div>

          {/* WhatsApp Chat Body Background */}
          <div className="flex-1 bg-[#EFEAE2] p-3 overflow-y-auto flex flex-col justify-end space-y-3 relative">
            {/* Background pattern tint */}
            <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px]"></div>

            {/* Date Separator Pill */}
            <div className="self-center z-10">
              <span className="bg-white/80 backdrop-blur-xs text-zinc-700 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-xs border border-zinc-300">
                HARI INI
              </span>
            </div>

            {/* Security Encryption Pill */}
            <div className="self-center text-center max-w-[260px] z-10">
              <span className="bg-[#FFEECD] text-amber-950 text-[9px] px-2.5 py-1.5 rounded-xl block shadow-xs leading-tight font-medium">
                🔒 Pesan ini dikirim secara otomatis oleh Sistem Pembayaran Sekolah EduPay ke nomor Bapak/Ibu {phoneSimulatorData.recipientName}.
              </span>
            </div>

            {/* Incoming Message Bubble */}
            <div className="self-start max-w-[90%] bg-white rounded-tr-2xl rounded-b-2xl p-3.5 shadow-sm border border-zinc-200/80 relative z-10">
              {/* Trigger Badge */}
              <div className="flex items-center justify-between mb-1.5 pb-1.5 border-b border-zinc-100">
                <span className="text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-800">
                  {phoneSimulatorData.triggerType.replace('AUTO_', 'Pengingat ').replace('_', ' ')}
                </span>
                <span className="text-[9px] text-zinc-400 font-mono">
                  {formatWaktuIndo(phoneSimulatorData.sentAt)}
                </span>
              </div>

              {/* Message text with whitespace formatting */}
              <div className="text-[12px] text-zinc-900 leading-relaxed whitespace-pre-line font-sans break-words">
                {phoneSimulatorData.messageContent}
              </div>

              {/* Message Footer & Double Blue Tick */}
              <div className="flex items-center justify-end gap-1 mt-2 text-[10px] text-zinc-400 font-mono">
                <span>09:41</span>
                <CheckCheck className="w-3.5 h-3.5 text-sky-500" />
              </div>
            </div>
          </div>

          {/* WhatsApp Bottom Input Bar */}
          <div className="bg-[#F0F2F5] px-2.5 py-2 flex items-center gap-2 border-t border-zinc-200">
            <Smile className="w-5 h-5 text-zinc-500" />
            <div className="flex-1 bg-white rounded-full px-3.5 py-1.5 text-[11px] text-zinc-400 border border-zinc-300">
              Ketik pesan ke Tata Usaha...
            </div>
            <div className="w-8 h-8 rounded-full bg-[#00A884] text-white flex items-center justify-center shadow-xs">
              <Send className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Bottom Real-Action CTA */}
        <div className="mt-3 flex items-center gap-2">
          <a
            href={directWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Kirim via WA Asli</span>
          </a>
          <button
            onClick={closePhoneSimulator}
            className="px-3.5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
