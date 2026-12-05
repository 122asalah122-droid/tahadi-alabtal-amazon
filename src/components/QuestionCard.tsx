import React from 'react';
import { Volume2, CheckCircle2, XCircle, Info } from 'lucide-react';
import { GameStatus, Language, Question } from '../types/game';
import { speechService } from '../utils/speechService';

interface QuestionCardProps {
  question: Question;
  currentLevel: number;
  selectedIndex: number | null;
  onSelectOption: (index: number) => void;
  gameStatus: GameStatus;
  eliminatedOptions: number[];
  lang: Language;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  currentLevel,
  selectedIndex,
  onSelectOption,
  gameStatus,
  eliminatedOptions,
  lang,
}) => {
  const isAr = lang === 'ar';
  const qText = isAr ? question.questionAr : question.questionEn;
  const options = isAr ? question.optionsAr : question.optionsEn;
  const explanation = isAr ? question.explanationAr : question.explanationEn;
  const letters = isAr ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];

  const categoryLabel =
    question.category === 'islamic'
      ? isAr ? '🕌 ديني وإسلامي' : '🕌 Islamic'
      : question.category === 'cinema' || question.category === 'sports'
      ? isAr ? '🎬 أفلام ومسلسلات' : '🎬 Movies & Series'
      : isAr ? '🌟 ثقافة عامة' : '🌟 General Knowledge';

  return (
    <div className="space-y-4">
      {/* Main Question Box */}
      <div className="relative p-5 sm:p-6 bg-slate-900/95 border-2 border-amber-500/50 rounded-3xl shadow-2xl space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 font-bold">
            {categoryLabel}
          </span>
          <button
            type="button"
            onClick={() => speechService.speakQuestionAndOptions(question, lang, currentLevel)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/40 text-blue-300 font-bold transition"
            title={isAr ? 'قراءة السؤال بصوت المذيع' : 'Read question aloud'}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{isAr ? 'قراءة السؤال' : 'Read Aloud'}</span>
          </button>
        </div>

        <h2 className="text-base sm:text-xl md:text-2xl font-black text-white leading-relaxed text-center py-2">
          {qText}
        </h2>
      </div>

      {/* 4 Answer Options Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {options.map((opt, idx) => {
          const isEliminated = eliminatedOptions.includes(idx);
          const isSelected = selectedIndex === idx;
          const isCorrect = idx === question.correctIndex;
          const isRevealed = gameStatus === 'revealed';

          let btnStyle =
            'bg-slate-900/95 border-slate-700/90 hover:border-amber-400 hover:bg-slate-800/90 text-slate-100';

          if (isEliminated) {
            btnStyle = 'bg-slate-950/40 border-slate-800/50 text-slate-600 opacity-35 cursor-not-allowed';
          } else if (isRevealed) {
            if (isCorrect) {
              btnStyle =
                'bg-emerald-600/30 border-emerald-400 text-emerald-100 ring-2 ring-emerald-400/50 shadow-lg shadow-emerald-500/20';
            } else if (isSelected && !isCorrect) {
              btnStyle =
                'bg-rose-600/30 border-rose-400 text-rose-100 ring-2 ring-rose-400/50 shadow-lg shadow-rose-500/20';
            } else {
              btnStyle = 'bg-slate-900/60 border-slate-800 text-slate-400';
            }
          } else if (isSelected) {
            btnStyle =
              'bg-amber-500/25 border-amber-400 text-amber-100 ring-2 ring-amber-400/60 shadow-lg shadow-amber-500/25';
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={isEliminated || gameStatus !== 'playing'}
              onClick={() => onSelectOption(idx)}
              className={`w-full p-3.5 sm:p-4 rounded-2xl border-2 text-start flex items-center gap-3 transition-all active:scale-[0.99] ${btnStyle}`}
            >
              <span
                className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-sm shrink-0 border ${
                  isRevealed && isCorrect
                    ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                    : isRevealed && isSelected && !isCorrect
                    ? 'bg-rose-500 text-white border-rose-300'
                    : isSelected
                    ? 'bg-amber-400 text-slate-950 border-amber-200'
                    : 'bg-slate-950 text-amber-400 border-amber-500/30'
                }`}
              >
                {letters[idx]}
              </span>
              <span className="flex-1 font-bold text-xs sm:text-sm md:text-base leading-snug">
                {isEliminated ? '—' : opt}
              </span>
              {isRevealed && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
              {isRevealed && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-400 shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Explanation Banner on Reveal */}
      {gameStatus === 'revealed' && explanation && (
        <div className="p-3.5 rounded-2xl bg-slate-900/95 border border-amber-500/30 text-xs text-slate-300 flex items-start gap-2.5 animate-fadeIn">
          <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{explanation}</p>
        </div>
      )}
    </div>
  );
};
