import React, { useEffect, useState } from 'react';
import { Crown, Lock, Mic, ShieldCheck } from 'lucide-react';
import { Language } from '../types/game';
import { vipService } from '../services/vipService';
import { rtcCallManager } from '../services/rtcCallManager';
import { sounds } from '../utils/soundEffects';

interface MicPermissionsModalProps {
  isOpen: boolean;
  lang: Language;
  modeLabel: string;
  onCancel: () => void;
  onContinue: () => void;
}

export const MicPermissionsModal: React.FC<MicPermissionsModalProps> = ({
  isOpen,
  lang,
  modeLabel,
  onCancel,
  onContinue,
}) => {
  const [isVIP, setIsVIP] = useState(() => vipService.isVIP());
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isRequesting, setIsRequesting] = useState(false);

  useEffect(() => {
    return vipService.subscribe((snap) => setIsVIP(snap.isVIP));
  }, []);

  if (!isOpen) return null;
  const isAr = lang === 'ar';

  const handleEnableMicAndContinue = async () => {
    setErrorMsg(null);
    if (!isVIP) {
      sounds.playSelectAnswer();
      vipService.openVipModal('mic', () => {
        void (async () => {
          await rtcCallManager.toggleMic();
          onContinue();
        })();
      });
      return;
    }

    setIsRequesting(true);
    try {
      const ok = await rtcCallManager.toggleMic();
      if (!ok && rtcCallManager.getSnapshot().error) {
        setErrorMsg(rtcCallManager.getSnapshot().error);
      } else {
        onContinue();
      }
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border-2 border-emerald-500/60 rounded-3xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl text-slate-100">
        {/* Mic Icon with VIP Lock badge when not VIP */}
        <div className="relative inline-flex items-center justify-center">
          <div
            className={`w-16 h-16 rounded-2xl border-2 flex items-center justify-center ${
              isVIP
                ? 'bg-emerald-500/15 border-emerald-400/60 text-emerald-400'
                : 'bg-amber-500/10 border-amber-500/60 text-amber-400'
            }`}
          >
            <Mic className="w-8 h-8" />
          </div>
          {!isVIP ? (
            <span className="absolute -top-2 -end-2 px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black flex items-center gap-0.5 shadow">
              <Lock className="w-3 h-3" />
              <span>VIP</span>
            </span>
          ) : (
            <span className="absolute -top-2 -end-2 px-2 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-[10px] font-black flex items-center gap-0.5 shadow">
              <Crown className="w-3 h-3" />
              <span>VIP</span>
            </span>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="inline-block px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[11px] font-black">
            🎙️ {modeLabel}
          </div>
          <h4 className="text-lg font-black text-slate-100">
            {isAr ? 'الصوت المباشر والميكروفون' : 'Live Voice & Microphone'}
          </h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            {isVIP
              ? isAr
                ? 'عضوية VIP مفعّلة 👑 — يمكنك تشغيل الميكروفون مباشرة بلا حدود وبدون أي إعلانات أو عداد وقت!'
                : 'VIP Active 👑 — Enable your microphone directly with no limits, no ads, and no timer!'
              : isAr
              ? 'الميكروفون والكاميرا ميزة حصرية لمشتركي باقة VIP 👑. يمكنك الاشتراك الآن أو الدخول للعب بدون ميكروفون.'
              : 'Microphone & Camera are exclusive to VIP subscribers 👑. Unlock VIP now or enter the match without mic.'}
          </p>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 text-start space-y-1.5 text-[11px] text-slate-300">
          <div className="flex items-center gap-2">
            <span>🎙️</span>
            <span>
              {isVIP
                ? isAr
                  ? 'ميكروفون مفتوح بلا حدود زمنية وبدون إعلانات'
                  : 'Unlimited open microphone with zero ads'
                : isAr
                ? '🔒 الميكروفون مقفل — يتطلب تفعيل باقة VIP'
                : '🔒 Microphone locked — requires VIP subscription'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span>🔇</span>
            <span>
              {isAr
                ? 'إيقاف موسيقى الخلفية تلقائياً داخل الغرفة لصفاء الصوت'
                : 'Background music pauses automatically for clear voice'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>
              {isAr
                ? 'يمكنك كتم المايك أو حظر/الإبلاغ عن أي لاعب في أي وقت'
                : 'Mute mic or block/report players anytime'}
            </span>
          </div>
        </div>

        {errorMsg && (
          <div className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-500/50 text-xs text-rose-200 text-start">
            {errorMsg}
          </div>
        )}

        <div className="space-y-2 pt-1">
          {isVIP ? (
            <button
              type="button"
              disabled={isRequesting}
              onClick={handleEnableMicAndContinue}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm shadow-lg flex items-center justify-center gap-2 transition"
            >
              <Mic className="w-4 h-4" />
              <span>
                {isRequesting
                  ? isAr ? 'جاري تشغيل الميكروفون...' : 'Starting Microphone...'
                  : isAr ? '🎙️ متابعة وتفعيل الميكروفون (VIP مفتوح)' : '🎙️ Continue & Enable Mic (VIP)'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleEnableMicAndContinue}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-sm shadow-lg flex items-center justify-center gap-2 transition"
            >
              <Lock className="w-4 h-4" />
              <span>
                {isAr ? '🔒 فتح الميكروفون والكاميرا (VIP 👑)' : '🔒 Unlock Mic & Camera (VIP 👑)'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              sounds.playSelectAnswer();
              onContinue();
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs border border-amber-500/30 transition"
          >
            {isAr ? 'الدخول للعب بدون ميكروفون' : 'Enter Match Without Microphone'}
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="w-full py-2 text-xs text-slate-400 hover:text-slate-200 font-bold transition"
          >
            {isAr ? 'رجوع للقائمة الرئيسية' : 'Back to Main Menu'}
          </button>
        </div>
      </div>
    </div>
  );
};
