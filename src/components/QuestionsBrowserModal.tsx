import React, { useMemo, useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';
import { QUESTIONS_BANK } from '../data/questions';
import { Language } from '../types/game';

interface QuestionsBrowserModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

export const QuestionsBrowserModal: React.FC<QuestionsBrowserModalProps> = ({
  isOpen,
  onClose,
  lang,
}) => {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return QUESTIONS_BANK.filter((item) => {
      if (catFilter === 'general' && item.category !== 'general') return false;
      if (catFilter === 'islamic' && item.category !== 'islamic') return false;
      if (catFilter === 'entertainment' && item.category !== 'cinema' && item.category !== 'sports') return false;
      if (!q) return true;
      return (
        item.questionAr.toLowerCase().includes(q) ||
        item.questionEn.toLowerCase().includes(q)
      );
    }).slice(0, 60);
  }, [search, catFilter]);

  if (!isOpen) return null;
  const isAr = lang === 'ar';

  return (
    <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border-2 border-amber-500/50 rounded-3xl max-w-2xl w-full max-h-[86vh] flex flex-col overflow-hidden shadow-2xl text-slate-100">
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/70">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <div>
              <h4 className="text-sm font-black text-amber-300">
                {isAr ? `بنك الأسئلة المخزنة (${QUESTIONS_BANK.length} سؤال)` : `Stored Question Bank (${QUESTIONS_BANK.length} Qs)`}
              </h4>
              <p className="text-[11px] text-slate-400">
                {isAr ? 'مخزنة بالكامل داخل التطبيق للعب بدون إنترنت' : 'Stored locally offline inside the app'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-slate-800 space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isAr ? 'ابحث في الأسئلة...' : 'Search questions...'}
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl ps-9 pe-3 py-2 text-xs text-slate-100 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {[
              { id: 'all', ar: 'الكل', en: 'All' },
              { id: 'general', ar: '🌟 ثقافة عامة', en: '🌟 General' },
              { id: 'islamic', ar: '🕌 ديني وإسلامي', en: '🕌 Islamic' },
              { id: 'entertainment', ar: '🎬 أفلام ومسلسلات', en: '🎬 Movies & Series' },
            ].map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCatFilter(c.id)}
                className={`px-3 py-1 rounded-xl border font-bold transition ${
                  catFilter === c.id
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                {isAr ? c.ar : c.en}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2.5">
          {filtered.map((q) => (
            <div key={q.id} className="p-3 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-1.5 text-start">
              <div className="text-xs font-bold text-slate-100">
                {isAr ? q.questionAr : q.questionEn}
              </div>
              <div className="text-[11px] text-emerald-400 font-bold">
                ✓ {isAr ? q.optionsAr[q.correctIndex] : q.optionsEn[q.correctIndex]}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
