import React from 'react';
import { Trophy, X } from 'lucide-react';
import { LADDER, formatCurrency } from '../data/ladder';
import { Language } from '../types/game';

interface LadderPanelProps {
  currentLevel: number;
  lang: Language;
  isMobileModal?: boolean;
  onClose?: () => void;
}

export const LadderPanel: React.FC<LadderPanelProps> = ({
  currentLevel,
  lang,
  isMobileModal = false,
  onClose,
}) => {
  const isAr = lang === 'ar';
  // Show a smart scrolling window around current level, or all 100 steps reversed
  const reversed = [...LADDER].reverse();

  return (
    <div
      className={`${
        isMobileModal ? 'w-full max-w-sm max-h-[80vh]' : 'w-64 max-h-[75vh]'
      } bg-slate-900/95 border-2 border-amber-500/40 rounded-3xl shadow-2xl flex flex-col overflow-hidden`}
    >
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-950/70">
        <div className="flex items-center gap-2 text-amber-300 font-black text-xs">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span>{isAr ? 'سلّم الجوائز (100 مرحلة)' : 'Prize Ladder (100 Stages)'}</span>
        </div>
        {isMobileModal && onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-2.5 space-y-1">
        {reversed.map((item) => {
          const isCurrent = item.step === currentLevel;
          const isPassed = item.step < currentLevel;
          return (
            <div
              key={item.step}
              className={`px-3 py-1.5 rounded-xl flex items-center justify-between text-xs font-mono transition ${
                isCurrent
                  ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 font-black shadow-md'
                  : isPassed
                  ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                  : item.isMilestone
                  ? 'bg-amber-500/10 text-amber-300 font-bold border border-amber-500/25'
                  : 'text-slate-400 hover:bg-slate-800/40'
              }`}
            >
              <span className="w-7 text-start">{item.step}</span>
              <span className="font-bold">{formatCurrency(item.amount, lang)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
