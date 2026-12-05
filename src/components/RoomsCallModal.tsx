import React, { useEffect, useState } from 'react';
import {
  X,
  Lock,
  Video,
  PhoneCall,
  Copy,
  Check,
  Plus,
  Send,
  Crown,
  ShieldAlert,
} from 'lucide-react';
import { Language, UserProfile } from '../types/game';
import {
  generatePrivateRoomCode,
  normalizePrivateRoomCode,
  rtcCallManager,
} from '../services/rtcCallManager';
import { vipService } from '../services/vipService';
import { sounds } from '../utils/soundEffects';

interface RoomsCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  userProfile: UserProfile;
  initialTab: 'public' | 'private';
  privateRoomId: string;
  onChangePrivateRoomId: (id: string) => void;
}

interface ChatMessage {
  id: string;
  sender: string;
  avatar: string;
  text: string;
  time: string;
}

export const RoomsCallModal: React.FC<RoomsCallModalProps> = ({
  isOpen,
  onClose,
  lang,
  userProfile,
  privateRoomId,
  onChangePrivateRoomId,
}) => {
  const [isVIP, setIsVIP] = useState(() => vipService.isVIP());
  const [joinInput, setJoinInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);
  const [showBlocked, setShowBlocked] = useState(false);

  useEffect(() => {
    return vipService.subscribe((snap) => setIsVIP(snap.isVIP));
  }, []);

  if (!isOpen) return null;
  const isAr = lang === 'ar';

  const handleCreateNewRoom = () => {
    const code = generatePrivateRoomCode();
    onChangePrivateRoomId(code);
    sounds.playSelectAnswer();
  };

  const handleJoinRoom = () => {
    const clean = normalizePrivateRoomCode(joinInput);
    if (clean.length === 4) {
      onChangePrivateRoomId(clean);
      setJoinInput('');
      sounds.playSelectAnswer();
    }
  };

  const handleCopyCode = async () => {
    try {
      const shareUrl = `${window.location.origin}${window.location.pathname}?privateRoom=${privateRoomId}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const txt = chatInput.trim();
    if (!txt) return;
    setMessages((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        sender: userProfile.name,
        avatar: userProfile.avatar,
        text: txt,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setChatInput('');
  };

  const handleStartVideo = () => {
    sounds.playSelectAnswer();
    if (!isVIP) {
      vipService.openVipModal('camera', () => {
        void rtcCallManager.startCall(privateRoomId, 'video');
        onClose();
      });
      return;
    }
    void rtcCallManager.startCall(privateRoomId, 'video');
    onClose();
  };

  const handleStartAudio = () => {
    sounds.playSelectAnswer();
    if (!isVIP) {
      vipService.openVipModal('call', () => {
        void rtcCallManager.startCall(privateRoomId, 'audio');
        onClose();
      });
      return;
    }
    void rtcCallManager.startCall(privateRoomId, 'audio');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border-2 border-purple-500/50 rounded-3xl max-w-lg w-full max-h-[88vh] overflow-y-auto custom-scrollbar p-4 sm:p-5 space-y-3.5 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-black text-purple-300">
                🔐 {isAr ? `الغرفة الخاصة (${privateRoomId})` : `Private Room (${privateRoomId})`}
              </h3>
              {isVIP ? (
                <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black flex items-center gap-1">
                  <Crown className="w-3 h-3" />
                  <span>VIP {isAr ? 'مفتوح' : 'Active'}</span>
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[10px] font-black flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  <span>VIP</span>
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400">
              {isAr
                ? 'اتصال صوتي وفيديو مباشر عبر كود من 4 أرقام — بدون إعلانات'
                : 'Direct 4-digit PIN voice & video call room — ad-free'}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowBlocked((v) => !v)}
              className="px-2.5 py-1.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-[11px] font-bold flex items-center gap-1"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{blockedUsers.length}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {showBlocked && (
          <div className="bg-rose-950/20 border border-rose-500/40 rounded-2xl p-3 text-xs space-y-1.5 text-start">
            <div className="font-bold text-rose-300 flex items-center justify-between">
              <span>{isAr ? '🚫 قائمة المحظورين' : '🚫 Blocked Callers'}</span>
              {blockedUsers.length > 0 && (
                <button
                  type="button"
                  onClick={() => setBlockedUsers([])}
                  className="text-[10px] text-slate-400 hover:text-white"
                >
                  {isAr ? 'مسح الكل' : 'Clear all'}
                </button>
              )}
            </div>
            <p className="text-[11px] text-slate-400">
              {blockedUsers.length === 0
                ? isAr ? 'لا يوجد متصلون محظورون حالياً.' : 'No blocked callers.'
                : blockedUsers.join(', ')}
            </p>
          </div>
        )}

        {/* Room Code Controls */}
        <div className="bg-purple-950/25 border border-purple-500/40 rounded-2xl p-3 space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-slate-300 font-bold">{isAr ? 'كود غرفتك:' : 'Room PIN:'}</span>
              <span
                dir="ltr"
                className="font-mono text-sm tracking-widest font-black text-purple-300 bg-slate-950 px-2.5 py-0.5 rounded-lg border border-purple-500/40"
              >
                {privateRoomId}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCreateNewRoom}
                className="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-[11px] flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isAr ? 'غرفة جديدة' : 'New Room'}</span>
              </button>
              <button
                type="button"
                onClick={handleCopyCode}
                className="px-2.5 py-1 rounded-lg bg-slate-800 border border-amber-500/40 text-amber-300 font-bold text-[11px] flex items-center gap-1"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ الرابط' : 'Copy Link')}</span>
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={joinInput}
              onChange={(e) => setJoinInput(normalizePrivateRoomCode(e.target.value))}
              placeholder={isAr ? 'أدخل كود من 4 أرقام للانضمام...' : 'Enter 4-digit PIN to join...'}
              className="flex-1 bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3 py-1.5 text-xs font-mono tracking-widest text-slate-100 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleJoinRoom}
              className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs"
            >
              {isAr ? 'دخول' : 'Join'}
            </button>
          </div>
        </div>

        {/* Call Buttons — Locked with VIP badge for regular users, open immediately for VIP */}
        <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-bold">
              {isAr ? 'بدء اتصال مباشر في الغرفة:' : 'Start Live Call in Room:'}
            </span>
            <span className={`text-[11px] font-bold ${isVIP ? 'text-emerald-400' : 'text-amber-300'}`}>
              {isVIP
                ? isAr ? '👑 مفتوح بلا حدود' : '👑 Unlimited VIP'
                : isAr ? '🔒 حصري لمشتركي VIP' : '🔒 VIP Exclusive'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleStartVideo}
              className={`py-2.5 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition active:scale-95 ${
                isVIP
                  ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg'
                  : 'bg-slate-900 hover:bg-amber-500/15 border-2 border-amber-500/50 text-amber-300'
              }`}
            >
              <Video className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'مكالمة فيديو' : 'Video Call'}</span>
              {!isVIP && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[9px] font-black">
                  <Lock className="w-2.5 h-2.5" />
                  VIP
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={handleStartAudio}
              className={`py-2.5 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition active:scale-95 ${
                isVIP
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg'
                  : 'bg-slate-900 hover:bg-amber-500/15 border-2 border-amber-500/50 text-amber-300'
              }`}
            >
              <PhoneCall className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'اتصال صوتي' : 'Voice Call'}</span>
              {!isVIP && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[9px] font-black">
                  <Lock className="w-2.5 h-2.5" />
                  VIP
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Private Room Chat */}
        <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-3 flex flex-col gap-2">
          <div className="h-44 overflow-y-auto custom-scrollbar space-y-2 p-2 bg-slate-900/60 rounded-xl text-xs">
            {messages.length === 0 ? (
              <div className="text-slate-400 text-[11px] text-center py-8">
                {isAr
                  ? 'غرفة خاصة بالكود فقط — شارك الكود مع من تثق به للدردشة والاتصال.'
                  : 'Private PIN room — share the 4-digit code with people you trust.'}
              </div>
            ) : (
              messages.map((m) => (
                <div key={m.id} className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-start">
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mb-0.5">
                    <span className="font-bold text-amber-300">
                      {m.avatar} {m.sender}
                    </span>
                    <span>{m.time}</span>
                  </div>
                  <div className="text-slate-200">{m.text}</div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSendChat} className="flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={isAr ? 'اكتب رسالتك في الغرفة الخاصة...' : 'Type your message...'}
              className="flex-1 bg-slate-900 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-xl flex items-center gap-1"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isAr ? 'إرسال' : 'Send'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
