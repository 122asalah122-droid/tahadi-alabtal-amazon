import React from 'react';
import { Language, PhoneFriendResult } from '../types/game';

interface PhoneFriendModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: PhoneFriendResult | null;
  lang: Language;
  options: string[];
}

export const PhoneFriendModal: React.FC<PhoneFriendModalProps> = ({
  isOpen,
  onClose,
  result,
  lang,
}) => {
  if (!isOpen || !result) return null;
  const isAr = lang === 'ar';

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border-2 border-emerald-500/50 rounded-3xl max-w-sm w-full p-5 space-y-4 text-center shadow-2xl">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/15 border border-emerald-400/50 flex items-center justify-center text-3xl">
          {result.avatar}
        </div>
        <div>
          <h4 className="text-base font-black text-amber-400">
            {isAr ? `مكالمة مع ${result.friendName}` : `Call with ${result.friendName}`}
          </h4>
          <span className="text-[11px] text-emerald-300 font-bold">
            {isAr ? `نسبة الثقة: ${result.confidence}%` : `Confidence: ${result.confidence}%`}
          </span>
        </div>
        <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 text-xs text-slate-200 leading-relaxed text-start">
          {isAr ? result.messageAr : result.messageEn}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl transition"
        >
          {isAr ? 'شكراً لك (إغلاق)' : 'Thank You (Close)'}
        </button>
      </div>
    </div>
  );
};
