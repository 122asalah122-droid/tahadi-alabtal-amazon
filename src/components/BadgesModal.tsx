import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Language } from '../types/game';
import { BADGE_DEFS, BadgeDefinition, rewardsService } from '../services/rewardsService';

interface BadgesModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onClaimGiftPoints: (pts: number, badge: BadgeDefinition) => void;
}

export const BadgesModal: React.FC<BadgesModalProps> = ({
  isOpen,
  onClose,
  lang,
  onClaimGiftPoints,
}) => {
  const [unlockedIds, setUnlockedIds] = useState<string[]>(() => rewardsService.getUnlockedIds());
  const [canClaim, setCanClaim] = useState<boolean>(() => rewardsService.canClaimDailyGift());

  useEffect(() => {
    if (!isOpen) return;
    setUnlockedIds(rewardsService.getUnlockedIds());
    setCanClaim(rewardsService.canClaimDailyGift());
    return rewardsService.subscribe(() => {
      setUnlockedIds(rewardsService.getUnlockedIds());
      setCanClaim(rewardsService.canClaimDailyGift());
    });
  }, [isOpen]);

  if (!isOpen) return null;
  const isAr = lang === 'ar';

  const handleClaim = () => {
    const res = rewardsService.claimDailyGift();
    if (res) {
      onClaimGiftPoints(res.pts, res.badge);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border-2 border-purple-500/60 rounded-3xl max-w-md w-full p-5 max-h-[88vh] overflow-y-auto custom-scrollbar space-y-4 text-slate-100 shadow-2xl text-start">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏆</span>
            <div>
              <h3 className="text-sm font-black text-amber-300">
                {isAr ? 'الأوسمة وهدايا التشجيع' : 'Badges & Encouragement Gifts'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {isAr ? 'مفتوح:' : 'Unlocked:'}{' '}
                <span className="text-amber-300 font-bold">
                  {unlockedIds.length} / {BADGE_DEFS.length}
                </span>
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/20 to-purple-500/20 border border-amber-400/50 flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-black text-amber-200">
              {isAr ? '🎁 صندوق الهدية اليومية' : '🎁 Daily Gift Box'}
            </div>
            <div className="text-[11px] text-slate-300">
              {isAr ? 'احصل على +30 نقطة مجانية كل 24 ساعة!' : 'Claim +30 free points every 24 hours!'}
            </div>
          </div>
          <button
            type="button"
            disabled={!canClaim}
            onClick={handleClaim}
            className={`px-3.5 py-2 rounded-xl font-black text-xs shrink-0 shadow transition ${
              canClaim
                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                : 'bg-slate-800 text-slate-400 cursor-not-allowed'
            }`}
          >
            {canClaim ? (isAr ? 'استلام +30' : 'Claim +30') : (isAr ? '✓ تم اليوم' : '✓ Claimed')}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {BADGE_DEFS.map((b) => {
            const unlocked = unlockedIds.includes(b.id);
            return (
              <div
                key={b.id}
                className={`p-3 rounded-2xl border flex items-center gap-3 ${
                  unlocked
                    ? 'bg-amber-500/10 border-amber-400/60'
                    : 'bg-slate-950/70 border-slate-800 opacity-65'
                }`}
              >
                <div className="text-2xl shrink-0">{b.icon}</div>
                <div className="flex-1 min-w-0">
                  <div className={`text-xs font-black ${unlocked ? 'text-amber-300' : 'text-slate-300'}`}>
                    {isAr ? b.titleAr : b.titleEn}{' '}
                    <span className="text-[10px] text-slate-400">
                      ({isAr ? b.sectionAr : b.sectionEn})
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">{isAr ? b.descAr : b.descEn}</div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-black shrink-0 ${
                    unlocked ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-900 text-amber-400'
                  }`}
                >
                  {unlocked ? (isAr ? '✓ مُحقق' : '✓ Done') : `+${b.pts}`}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
