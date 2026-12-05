import React from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight } from 'lucide-react';
import { Language } from '../types/game';

interface RevivalModalProps {
  isOpen: boolean;
  lang: Language;
  currentPoints: number;
  revivalCost: number;
  currentLevel: number;
  onRevive: () => void;
  onReturnToMainMenu: () => void;
}

export const RevivalModal: React.FC<RevivalModalProps> = ({
  isOpen,
  lang,
  currentPoints,
  revivalCost,
  currentLevel,
  onRevive,
  onReturnToMainMenu,
}) => {
  if (!isOpen) return null;
  const isAr = lang === 'ar';
  const canAfford = currentPoints >= revivalCost;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border-2 border-amber-500/70 rounded-3xl max-w-sm w-full p-5 text-center space-y-4 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
          <button
            type="button"
            onClick={onReturnToMainMenu}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-lg border border-slate-700 bg-slate-950 text-amber-400 hover:text-amber-300"
          >
            {isAr ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
            <span>{isAr ? 'الرئيسية' : 'Menu'}</span>
          </button>
          <span className="text-xs text-rose-400 font-bold">
            {isAr ? `المرحلة ${currentLevel}` : `Stage ${currentLevel}`}
          </span>
        </div>

        <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center border border-rose-500/50">
          <AlertTriangle className="w-7 h-7" />
        </div>

        <div className="space-y-1">
          <h3 className="text-base font-black text-amber-300">
            {isAr ? 'إجابة خاطئة! هل تريد المواصلة؟' : 'Wrong Answer! Continue Playing?'}
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            {isAr
              ? `يمكنك تجاوز السؤال ومواصلة التحدي باستخدام ${revivalCost} نقطة من رصيدك بدون أي إعلانات.`
              : `Solve and pass this stage using ${revivalCost} points from your balance with zero ads.`}
          </p>
        </div>

        <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between text-xs">
          <span className="text-slate-400 font-bold">{isAr ? 'رصيد نقاطك:' : 'Your Points:'}</span>
          <span className="font-mono font-black text-amber-400 text-sm">
            {currentPoints} {isAr ? 'نقطة' : 'pts'}
          </span>
        </div>

        <div className="space-y-2 pt-1">
          <button
            type="button"
            disabled={!canAfford}
            onClick={onRevive}
            className={`w-full py-3 px-4 rounded-xl font-black text-xs flex items-center justify-between shadow-lg transition ${
              canAfford
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <span>
              {isAr
                ? `🎁 إجابة السؤال والمواصلة (${revivalCost} نقطة)`
                : `🎁 Solve & Continue (${revivalCost} pts)`}
            </span>
            <span className="px-2 py-0.5 rounded bg-black/20 font-mono text-[11px]">
              -{revivalCost}
            </span>
          </button>

          <button
            type="button"
            onClick={onReturnToMainMenu}
            className="w-full py-2.5 px-4 bg-slate-950 hover:bg-slate-800 text-slate-300 font-bold text-xs rounded-xl border border-slate-700 transition"
          >
            {isAr ? 'الرجوع للقائمة الرئيسية' : 'Return to Main Menu'}
          </button>
        </div>
      </div>
    </div>
  );
};
