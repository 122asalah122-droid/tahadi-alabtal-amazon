import React from 'react';
import { AudienceVoteResult, Language } from '../types/game';

interface AudiencePollModalProps {
  isOpen: boolean;
  onClose: () => void;
  voteResult: AudienceVoteResult | null;
  lang: Language;
  options: string[];
}

export const AudiencePollModal: React.FC<AudiencePollModalProps> = ({
  isOpen,
  onClose,
  voteResult,
  lang,
  options,
}) => {
  if (!isOpen || !voteResult) return null;
  const isAr = lang === 'ar';
  const letters = isAr ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border-2 border-blue-500/50 rounded-3xl max-w-sm w-full p-5 space-y-4 text-center shadow-2xl">
        <div className="text-3xl">📊</div>
        <h4 className="text-base font-black text-amber-400">
          {isAr ? 'تصويت جمهور البرنامج' : 'Studio Audience Poll'}
        </h4>
        <div className="space-y-2.5 text-xs">
          {voteResult.percentages.map((pct, idx) => (
            <div key={idx} className="space-y-1 text-start">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-200 truncate">
                  {letters[idx]}: {options[idx]}
                </span>
                <span className="font-mono font-black text-amber-300 shrink-0">{pct}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl transition"
        >
          {isAr ? 'إغلاق والمتابعة' : 'Close & Continue'}
        </button>
      </div>
    </div>
  );
};
