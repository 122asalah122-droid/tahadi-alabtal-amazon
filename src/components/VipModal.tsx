import React, { useState, useEffect } from 'react';
import { Crown, Lock, Mic, Video, CheckCircle2, Sparkles, KeyRound, X, ShieldCheck } from 'lucide-react';
import { Language } from '../types/game';
import { vipService, VipStateSnapshot } from '../services/vipService';
import { sounds } from '../utils/soundEffects';

interface VipModalProps {
  lang: Language;
}

export const VipModal: React.FC<VipModalProps> = ({ lang }) => {
  const [vipSnap, setVipSnap] = useState<VipStateSnapshot>(() => vipService.getSnapshot());
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [showCodeSection, setShowCodeSection] = useState(false);

  useEffect(() => {
    return vipService.subscribe((snap) => {
      setVipSnap(snap);
      if (!snap.modal.isOpen) {
        setCodeError(null);
      }
    });
  }, []);

  if (!vipSnap.modal.isOpen) return null;

  const isAr = lang === 'ar';

  const handleSubscribeNow = () => {
    sounds.playMilestoneWin();
    vipService.activateSubscription();
  };

  const handleRedeemCode = (e: React.FormEvent) => {
    e.preventDefault();
    const res = vipService.activateWithCode(codeInput);
    if (res.ok) {
      sounds.playMilestoneWin();
      setCodeInput('');
      setCodeError(null);
    } else {
      sounds.playWrong();
      setCodeError(isAr ? (res.errorAr || 'كود غير صالح') : (res.errorEn || 'Invalid code'));
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-md bg-slate-900 border-2 border-amber-400/70 rounded-3xl shadow-2xl shadow-amber-500/20 overflow-hidden text-slate-100">
        {/* Top Golden Glow Accent */}
        <div
          className="absolute inset-x-0 top-0 h-28 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 80% 70% at 50% 0%, rgba(245,158,11,0.28) 0%, rgba(245,158,11,0) 75%)',
          }}
        />

        {/* Header Row */}
        <div className="relative flex items-center justify-between px-5 pt-4 pb-2 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[10px] font-black tracking-wide">
              AMAZON APPSTORE • VIP
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              sounds.playSelectAnswer();
              vipService.closeVipModal();
            }}
            className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition"
            aria-label={isAr ? 'إغلاق' : 'Close'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative p-5 space-y-4 text-center">
          {/* Crown Emblem */}
          <div className="relative inline-flex items-center justify-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-600 via-amber-400 to-amber-200 p-0.5 shadow-xl shadow-amber-500/30">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-amber-400">
                <Crown className="w-8 h-8" />
              </div>
            </div>
            {!vipSnap.isVIP && (
              <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-slate-900 border-2 border-amber-400 flex items-center justify-center text-amber-300 shadow">
                <Lock className="w-3.5 h-3.5" />
              </span>
            )}
          </div>

          {vipSnap.isVIP ? (
            /* ================= ACTIVE VIP STATUS VIEW ================= */
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-xl font-black text-amber-300">
                  {isAr ? 'عضوية VIP مفعّلة بنجاح 👑' : 'VIP Membership Active 👑'}
                </h3>
                <p className="text-xs text-emerald-300 font-bold">
                  {isAr
                    ? 'الميكروفون والكاميرا مفتوحان لك الآن بلا حدود، بدون إعلانات وبدون أي عداد تنازلي!'
                    : 'Microphone and camera are unlocked with no limits, no ads, and no countdown timer!'}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 space-y-2 text-start text-xs">
                <div className="flex items-center gap-2 text-emerald-200 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{isAr ? 'ميكروفون مباشر مفتوح بلا حدود في جميع التحديات' : 'Unlimited live microphone in all matches'}</span>
                </div>
                <div className="flex items-center gap-2 text-emerald-200 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{isAr ? 'مكالمات صوت وفيديو مفتوحة في الغرفة الخاصة' : 'Unlimited voice & video calls in private rooms'}</span>
                </div>
                <div className="flex items-center gap-2 text-emerald-200 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{isAr ? 'تجربة خالية تماماً من الإعلانات والعدادات الزمنية' : '100% ad-free with zero time limits'}</span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => vipService.closeVipModal()}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-sm shadow-lg"
                >
                  {isAr ? 'العودة للعب والاستمتاع 👑' : 'Return to Game 👑'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    vipService.resetVipForTesting();
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-rose-300 text-[11px] font-bold transition"
                >
                  {isAr ? 'إلغاء الاشتراك مؤقتاً (لمعاينة وضع المستخدم العادي)' : 'Deactivate VIP (Preview Free Mode)'}
                </button>
              </div>
            </div>
          ) : (
            /* ================= NON-VIP LOCKED FEATURE VIEW ================= */
            <div className="space-y-4">
              <div className="space-y-1.5">
                <h3 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200">
                  {isAr ? 'ميزة حصرية للمشتركين 👑' : 'Exclusive VIP Feature 👑'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {isAr
                    ? 'الصوت (الميكروفون) والفيديو (الكاميرا) متاحان بلا حدود لمشتركي باقة VIP — بدون إعلانات وبدون عداد تنازلي للوقت!'
                    : 'Voice (Microphone) and Video (Camera) are available without limits for VIP subscribers — completely ad-free and with no countdown timer!'}
                </p>
              </div>

              {/* Perks Card */}
              <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-amber-500/30 space-y-2.5 text-start text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
                    <Mic className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-100">
                      {isAr ? 'ميكروفون مباشر مفتوح بلا حدود' : 'Unlimited Live Microphone'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {isAr ? 'تحدث مع خصومك وأصدقائك فوراً في تحدي 1 ضد 1 و 4 لاعبين' : 'Talk freely in 1v1 duels and 4-player matches'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-blue-500/40 text-blue-400 flex items-center justify-center shrink-0">
                    <Video className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-100">
                      {isAr ? 'مكالمات فيديو وصوت غير محدودة' : 'Unlimited Video & Voice Calls'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {isAr ? 'تشغيل الكاميرا والمكالمات في الغرفة الخاصة بدون أي قيود زمنية' : 'Open camera and private calls without time limits'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-100">
                      {isAr ? 'بدون إعلانات نهائياً (نسخة Amazon Appstore)' : '100% Ad-Free (Amazon Appstore Edition)'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {isAr ? 'تفعيل فوري ويُحفظ تلقائياً على جهازك' : 'Instant activation saved persistently on your device'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Primary Subscribe CTA */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleSubscribeNow}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 active:scale-[0.99] text-slate-950 font-black text-sm shadow-xl shadow-amber-500/25 flex items-center justify-center gap-2 transition-all"
                >
                  <Crown className="w-5 h-5" />
                  <span>
                    {isAr ? 'اشترك الآن في باقة VIP وافتح الميزات' : 'Subscribe to VIP & Unlock Now'}
                  </span>
                </button>

                {/* Toggle Activation Code Input */}
                {!showCodeSection ? (
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playSelectAnswer();
                      setShowCodeSection(true);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-800/90 hover:bg-slate-800 border border-amber-500/30 text-amber-300 font-bold text-xs flex items-center justify-center gap-2 transition"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>{isAr ? 'لديك كود تفعيل VIP؟ أدخله هنا' : 'Have a VIP Activation Code? Enter here'}</span>
                  </button>
                ) : (
                  <form onSubmit={handleRedeemCode} className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-start">
                    <label className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>{isAr ? 'أدخل كود تفعيل باقة VIP:' : 'Enter VIP Activation Code:'}</span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        dir="ltr"
                        value={codeInput}
                        onChange={(e) => {
                          setCodeInput(e.target.value.toUpperCase());
                          if (codeError) setCodeError(null);
                        }}
                        placeholder="VIP2025"
                        className="flex-1 bg-slate-900 border border-slate-700 focus:border-amber-400 rounded-xl px-3 py-2 text-xs font-mono tracking-wider text-slate-100 focus:outline-none uppercase"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shrink-0 shadow transition"
                      >
                        {isAr ? 'تفعيل' : 'Activate'}
                      </button>
                    </div>
                    {codeError && (
                      <p className="text-[11px] text-rose-400 font-bold">{codeError}</p>
                    )}
                    <p className="text-[10px] text-slate-500">
                      {isAr
                        ? 'مثال للأكواد المعتمدة: VIP2025 أو AMAZONVIP'
                        : 'Example valid codes: VIP2025 or AMAZONVIP'}
                    </p>
                  </form>
                )}

                <button
                  type="button"
                  onClick={() => vipService.closeVipModal()}
                  className="w-full py-2 text-xs text-slate-400 hover:text-slate-200 font-bold transition"
                >
                  {isAr ? 'ليس الآن، متابعة اللعب بدون ميكروفون وكاميرا' : 'Not now, continue without mic & camera'}
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-500 pt-1 border-t border-slate-800/80">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>
                  {isAr
                    ? 'إصدار Amazon Appstore الرسمي • آمن تماماً وبدون إعلانات'
                    : 'Official Amazon Appstore Edition • Safe & Ad-Free'}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
