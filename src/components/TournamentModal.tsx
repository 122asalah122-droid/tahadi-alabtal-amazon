import React, { useEffect, useState } from 'react';
import { Bell, Lock, Trophy, X, ArrowRight, ArrowLeft } from 'lucide-react';
import { Language } from '../types/game';

interface TournamentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReturnToMainMenu: () => void;
  lang: Language;
  onStartTournament: () => void;
  userPoints: number;
}

const CYCLE_MS = 72 * 60 * 60 * 1000;
const ACTIVE_WINDOW_MS = 2 * 60 * 60 * 1000;

export const TournamentModal: React.FC<TournamentModalProps> = ({
  isOpen,
  onClose,
  onReturnToMainMenu,
  lang,
  onStartTournament,
}) => {
  const [now, setNow] = useState(Date.now());
  const [reminderEnabled, setReminderEnabled] = useState(() => {
    try {
      return localStorage.getItem('millionaire_tourn_reminder') === '1';
    } catch {
      return false;
    }
  });
  const [lockedToast, setLockedToast] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [isOpen]);

  if (!isOpen) return null;
  const isAr = lang === 'ar';

  const posInCycle = now % CYCLE_MS;
  const isTournamentOpen = posInCycle < ACTIVE_WINDOW_MS;
  const remainingMs = isTournamentOpen ? ACTIVE_WINDOW_MS - posInCycle : CYCLE_MS - posInCycle;

  const days = Math.floor(remainingMs / (24 * 3600 * 1000));
  const hours = Math.floor((remainingMs % (24 * 3600 * 1000)) / (3600 * 1000));
  const mins = Math.floor((remainingMs % (3600 * 1000)) / (60 * 1000));
  const secs = Math.floor((remainingMs % (60 * 1000)) / 1000);

  const toggleReminder = () => {
    const next = !reminderEnabled;
    setReminderEnabled(next);
    try {
      localStorage.setItem('millionaire_tourn_reminder', next ? '1' : '0');
    } catch {}
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border-2 border-amber-500/60 rounded-3xl max-w-sm w-full p-5 text-center space-y-4 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
          <button
            type="button"
            onClick={onReturnToMainMenu}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-lg border border-slate-700 bg-slate-950 text-amber-400"
          >
            {isAr ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
            <span>{isAr ? 'الرئيسية' : 'Menu'}</span>
          </button>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/40">
          <Trophy className="w-7 h-7" />
        </div>

        <div>
          <h3 className="text-base font-black text-amber-400">
            {isAr ? 'بطولة الـ 72 ساعة الدورية' : '72-Hour Periodic Championship'}
          </h3>
          <p className="text-xs text-slate-300 mt-1">
            {isAr
              ? 'تتجدد تلقائياً كل 3 أيام مع نقاط x2 مضاعفة'
              : 'Renews automatically every 3 days with 2x bonus points'}
          </p>
        </div>

        <div className="p-3 bg-slate-950 rounded-2xl border border-amber-500/30 text-xs font-mono font-bold text-amber-400 flex justify-around">
          <div>
            <div className="text-base">{days}</div>
            <div className="text-[10px] text-slate-400">{isAr ? 'يوم' : 'D'}</div>
          </div>
          <div>
            <div className="text-base">{String(hours).padStart(2, '0')}</div>
            <div className="text-[10px] text-slate-400">{isAr ? 'ساعة' : 'H'}</div>
          </div>
          <div>
            <div className="text-base">{String(mins).padStart(2, '0')}</div>
            <div className="text-[10px] text-slate-400">{isAr ? 'دقيقة' : 'M'}</div>
          </div>
          <div>
            <div className="text-base">{String(secs).padStart(2, '0')}</div>
            <div className="text-[10px] text-slate-400">{isAr ? 'ثانية' : 'S'}</div>
          </div>
        </div>

        <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
          <span className="text-slate-300 flex items-center gap-1.5">
            <Bell className="w-3.5 h-3.5 text-amber-400" />
            <span>{isAr ? 'تذكير قبل البدء بـ 15 دقيقة:' : '15-min reminder:'}</span>
          </span>
          <button
            type="button"
            onClick={toggleReminder}
            className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition ${
              reminderEnabled
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-amber-500 text-slate-950'
            }`}
          >
            {reminderEnabled ? (isAr ? 'مفعّل ✓' : 'Active ✓') : (isAr ? 'تفعيل 🔔' : 'Enable 🔔')}
          </button>
        </div>

        {lockedToast && (
          <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500 text-[11px] text-rose-300">
            {isAr
              ? 'عذراً، لم تبدأ البطولة بعد! يرجى الانتظار حتى انتهاء العداد التنازلي.'
              : 'Tournament has not started yet! Please wait for the countdown.'}
          </div>
        )}

        {isTournamentOpen ? (
          <button
            type="button"
            onClick={onStartTournament}
            className="w-full py-3 px-4 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs rounded-xl shadow-lg"
          >
            {isAr ? '🏆 دخول جولة البطولة الآن!' : '🏆 Enter Championship Now!'}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setLockedToast(true)}
            className="w-full py-3 px-4 bg-slate-800 border border-slate-700 text-slate-400 font-black text-xs rounded-xl flex items-center justify-center gap-1.5"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>
              {isAr ? 'البطولة مغلقة حتى انتهاء العداد' : 'Locked until countdown finishes'}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
