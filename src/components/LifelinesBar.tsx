import React from 'react';
import { Users, PhoneCall, RefreshCw, LogOut } from 'lucide-react';
import { Language, LifelinesState } from '../types/game';
import { sounds } from '../utils/soundEffects';

interface LifelinesBarProps {
  lifelines: LifelinesState;
  onUseLifeline: (type: keyof LifelinesState) => void;
  onWalkAway: () => void;
  disabled: boolean;
  lang: Language;
  canWalkAway: boolean;
}

export const LifelinesBar: React.FC<LifelinesBarProps> = ({
  lifelines,
  onUseLifeline,
  onWalkAway,
  disabled,
  lang,
  canWalkAway,
}) => {
  const isAr = lang === 'ar';

  const trigger = (key: keyof LifelinesState) => {
    if (disabled || !lifelines[key]) return;
    sounds.playLifeline();
    onUseLifeline(key);
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        disabled={disabled || !lifelines.fiftyFifty}
        onClick={() => trigger('fiftyFifty')}
        className={`px-3 py-2 rounded-xl border text-xs font-black flex items-center gap-1.5 transition ${
          lifelines.fiftyFifty && !disabled
            ? 'bg-slate-900 hover:bg-amber-500/15 border-amber-500/50 text-amber-300 active:scale-95'
            : 'bg-slate-950/60 border-slate-800 text-slate-600 line-through cursor-not-allowed'
        }`}
      >
        <span className="font-mono">50:50</span>
      </button>

      <button
        type="button"
        disabled={disabled || !lifelines.askAudience}
        onClick={() => trigger('askAudience')}
        className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
          lifelines.askAudience && !disabled
            ? 'bg-slate-900 hover:bg-blue-500/15 border-blue-500/50 text-blue-300 active:scale-95'
            : 'bg-slate-950/60 border-slate-800 text-slate-600 line-through cursor-not-allowed'
        }`}
      >
        <Users className="w-3.5 h-3.5" />
        <span>{isAr ? 'الجمهور' : 'Audience'}</span>
      </button>

      <button
        type="button"
        disabled={disabled || !lifelines.phoneFriend}
        onClick={() => trigger('phoneFriend')}
        className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
          lifelines.phoneFriend && !disabled
            ? 'bg-slate-900 hover:bg-emerald-500/15 border-emerald-500/50 text-emerald-300 active:scale-95'
            : 'bg-slate-950/60 border-slate-800 text-slate-600 line-through cursor-not-allowed'
        }`}
      >
        <PhoneCall className="w-3.5 h-3.5" />
        <span>{isAr ? 'صديق' : 'Friend'}</span>
      </button>

      <button
        type="button"
        disabled={disabled || !lifelines.switchQuestion}
        onClick={() => trigger('switchQuestion')}
        className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
          lifelines.switchQuestion && !disabled
            ? 'bg-slate-900 hover:bg-purple-500/15 border-purple-500/50 text-purple-300 active:scale-95'
            : 'bg-slate-950/60 border-slate-800 text-slate-600 line-through cursor-not-allowed'
        }`}
      >
        <RefreshCw className="w-3.5 h-3.5" />
        <span>{isAr ? 'تبديل' : 'Switch'}</span>
      </button>

      {canWalkAway && (
        <button
          type="button"
          onClick={onWalkAway}
          className="px-3 py-2 rounded-xl border border-rose-500/40 bg-rose-950/40 hover:bg-rose-900/50 text-rose-300 text-xs font-bold flex items-center gap-1.5 transition active:scale-95"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{isAr ? 'انسحاب بالرصيد' : 'Walk Away'}</span>
        </button>
      )}
    </div>
  );
};
