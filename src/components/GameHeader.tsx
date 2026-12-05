import React from 'react';
import {
  ArrowRight,
  ArrowLeft,
  Trophy,
  Volume2,
  VolumeX,
  Settings,
  BookOpen,
  Globe,
  Crown,
  Lock,
} from 'lucide-react';
import { GameMode, Language, UserProfile } from '../types/game';

interface GameHeaderProps {
  canGoBack: boolean;
  onBack: () => void;
  currentMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  lang: Language;
  onToggleLang: () => void;
  onOpenAudioSettings: () => void;
  onOpenQuestionBrowser: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  userPoints: number;
  onOpenTournament: () => void;
  userProfile: UserProfile;
  onOpenProfile: () => void;
  onOpenBadges: () => void;
  badgesCount: number;
  hasDailyGift: boolean;
  isVIP: boolean;
  onOpenVipModal: () => void;
}

export const GameHeader: React.FC<GameHeaderProps> = ({
  canGoBack,
  onBack,
  lang,
  onToggleLang,
  onOpenAudioSettings,
  onOpenQuestionBrowser,
  isMuted,
  onToggleMute,
  userPoints,
  userProfile,
  onOpenProfile,
  onOpenBadges,
  badgesCount,
  hasDailyGift,
  isVIP,
  onOpenVipModal,
}) => {
  const isAr = lang === 'ar';

  return (
    <header className="sticky top-0 z-40 w-full max-w-full overflow-x-hidden bg-slate-950/95 border-b border-slate-800/80 backdrop-blur-md px-2.5 sm:px-5 py-2.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        {/* Right/Start: Back + Brand */}
        <div className="flex items-center gap-2 min-w-0">
          {canGoBack && (
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-400 text-xs font-bold shrink-0 transition active:scale-95"
              title={isAr ? 'رجوع للقائمة الرئيسية' : 'Back to Main Menu'}
            >
              {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
              <span className="hidden sm:inline">{isAr ? 'رجوع' : 'Back'}</span>
            </button>
          )}
          <div
            onClick={canGoBack ? onBack : undefined}
            className={`flex items-center gap-2 min-w-0 ${canGoBack ? 'cursor-pointer' : ''}`}
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-amber-600 via-amber-400 to-amber-200 p-0.5 shrink-0 shadow-md shadow-amber-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center text-amber-400">
                <Trophy className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
            </div>
            <div className="min-w-0">
              <div className="font-black text-xs sm:text-sm text-amber-300 truncate">
                {isAr ? 'تحدي الابطال :مسابقة لايف' : 'Champions Challenge'}
              </div>
              <div className="text-[10px] text-slate-400 hidden sm:block truncate">
                {isAr ? 'إصدار Amazon Appstore • باقة VIP' : 'Amazon Appstore • VIP Edition'}
              </div>
            </div>
          </div>
        </div>

        {/* Left/End: Actions & HUD */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* VIP Status / Upgrade Button */}
          <button
            type="button"
            onClick={onOpenVipModal}
            className={`flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl border text-[11px] font-black transition active:scale-95 ${
              isVIP
                ? 'bg-gradient-to-r from-amber-500 to-amber-400 border-amber-300 text-slate-950 shadow-md shadow-amber-500/25'
                : 'bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/50 text-amber-300'
            }`}
            title={isVIP ? (isAr ? 'عضوية VIP مفعلة' : 'VIP Active') : (isAr ? 'تفعيل باقة VIP' : 'Unlock VIP')}
          >
            <Crown className="w-3.5 h-3.5 shrink-0" />
            <span>VIP</span>
            {!isVIP && <Lock className="w-2.5 h-2.5 opacity-80" />}
          </button>

          {/* Points Pill */}
          <div className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl bg-slate-900 border border-amber-500/30 text-amber-300 text-[11px] font-mono font-black">
            <span>🪙</span>
            <span>{userPoints}</span>
          </div>

          {/* Badges Button */}
          <button
            type="button"
            onClick={onOpenBadges}
            className="relative flex items-center gap-1 px-2 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold transition"
            title={isAr ? 'الأوسمة والهدايا' : 'Badges & Gifts'}
          >
            <span>🏅</span>
            <span className="hidden md:inline font-mono">{badgesCount}</span>
            {hasDailyGift && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-950" />
            )}
          </button>

          {/* Profile Button */}
          <button
            type="button"
            onClick={onOpenProfile}
            className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold transition"
            title={isAr ? 'الملف الشخصي' : 'Profile'}
          >
            <span className="text-sm leading-none">{userProfile.avatar}</span>
            <span className="hidden lg:inline max-w-[90px] truncate">{userProfile.name}</span>
          </button>

          {/* Questions Bank */}
          <button
            type="button"
            onClick={onOpenQuestionBrowser}
            className="hidden sm:flex p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-amber-300 transition"
            title={isAr ? 'تصفح بنك الأسئلة' : 'Browse Questions'}
          >
            <BookOpen className="w-4 h-4" />
          </button>

          {/* Language Toggle */}
          <button
            type="button"
            onClick={onToggleLang}
            className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[11px] font-bold transition"
            title={isAr ? 'تغيير اللغة' : 'Switch Language'}
          >
            <Globe className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">{isAr ? 'EN' : 'عربي'}</span>
          </button>

          {/* Mute Toggle */}
          <button
            type="button"
            onClick={onToggleMute}
            className={`p-1.5 rounded-xl border transition ${
              isMuted
                ? 'bg-rose-950/60 border-rose-500/50 text-rose-400'
                : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300 hover:text-amber-300'
            }`}
            title={isMuted ? (isAr ? 'تشغيل الصوت' : 'Unmute') : (isAr ? 'كتم الصوت' : 'Mute')}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Audio Settings */}
          <button
            type="button"
            onClick={onOpenAudioSettings}
            className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-amber-300 transition"
            title={isAr ? 'إعدادات الصوت والقارئ' : 'Audio & Narrator Settings'}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
