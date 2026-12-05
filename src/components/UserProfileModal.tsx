import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Language, UserProfile } from '../types/game';
import { sounds } from '../utils/soundEffects';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  profile: UserProfile;
  onSaveProfile: (profile: UserProfile) => void;
}

const AVATARS = ['👑', '🦁', '🦅', '🚀', '🧠', '⚡', '💎', '🌟', '👨‍💼', '👩‍💼', '🏆', '🎯'];

const COUNTRIES = [
  '🇸🇦 السعودية',
  '🇪🇬 مصر',
  '🇩🇿 الجزائر',
  '🇲🇦 المغرب',
  '🇦🇪 الإمارات',
  '🇮🇶 العراق',
  '🇯🇴 الأردن',
  '🇰🇼 الكويت',
  '🇹🇳 تونس',
  '🇴🇲 عُمان',
  '🌐 أخرى',
];

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  lang,
  profile,
  onSaveProfile,
}) => {
  const [draft, setDraft] = useState<UserProfile>(profile);

  useEffect(() => {
    if (isOpen) setDraft(profile);
  }, [isOpen, profile]);

  if (!isOpen) return null;
  const isAr = lang === 'ar';

  const handleSave = () => {
    const cleaned: UserProfile = {
      ...draft,
      name: draft.name.trim() || (isAr ? 'المتسابق الذهبي' : 'Golden Champion'),
    };
    try {
      localStorage.setItem('millionaire_user_profile', JSON.stringify(cleaned));
    } catch {}
    onSaveProfile(cleaned);
    sounds.playSelectAnswer();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border-2 border-amber-500/60 rounded-3xl max-w-sm w-full p-5 max-h-[88vh] overflow-y-auto custom-scrollbar space-y-4 text-slate-100 shadow-2xl text-start">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
          <h3 className="text-sm font-black text-amber-400">
            {isAr ? '👤 الملف الشخصي للمتسابق' : '👤 Contestant Profile'}
          </h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 bg-slate-950 rounded-2xl border border-amber-500/30 flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400 flex items-center justify-center text-2xl shrink-0">
            {draft.avatar}
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-black text-sm text-amber-300 truncate">{draft.name || '...'}</div>
            <div className="text-[11px] text-slate-400">
              {draft.gender === 'female' ? (isAr ? 'أنثى' : 'Female') : (isAr ? 'ذكر' : 'Male')} • {draft.country}
            </div>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="font-bold text-slate-300 block mb-1">
              {isAr ? 'الاسم أو اللقب المستعار:' : 'Nickname:'}
            </label>
            <input
              type="text"
              maxLength={24}
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none"
            />
          </div>

          <div>
            <label className="font-bold text-slate-300 block mb-1">
              {isAr ? 'الصورة الرمزية (الأفاتار):' : 'Avatar:'}
            </label>
            <div className="grid grid-cols-6 gap-1.5">
              {AVATARS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setDraft({ ...draft, avatar: em })}
                  className={`p-1.5 rounded-xl border text-lg transition ${
                    draft.avatar === em
                      ? 'bg-amber-500/20 border-amber-400'
                      : 'bg-slate-950 border-slate-700 hover:border-amber-400/60'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-300 block mb-1">
              {isAr ? 'النوع / الجنس:' : 'Gender:'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDraft({ ...draft, gender: 'male' })}
                className={`py-2 px-3 rounded-xl border font-bold text-xs ${
                  draft.gender === 'male'
                    ? 'border-blue-500 bg-blue-500/20 text-blue-300'
                    : 'border-slate-700 bg-slate-950 text-slate-400'
                }`}
              >
                👨 {isAr ? 'ذكر' : 'Male'}
              </button>
              <button
                type="button"
                onClick={() => setDraft({ ...draft, gender: 'female' })}
                className={`py-2 px-3 rounded-xl border font-bold text-xs ${
                  draft.gender === 'female'
                    ? 'border-pink-500 bg-pink-500/20 text-pink-300'
                    : 'border-slate-700 bg-slate-950 text-slate-400'
                }`}
              >
                👩 {isAr ? 'أنثى' : 'Female'}
              </button>
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-300 block mb-1">
              {isAr ? 'تاريخ الميلاد:' : 'Birth Date:'}
            </label>
            <input
              type="date"
              value={draft.birthDate}
              onChange={(e) => setDraft({ ...draft, birthDate: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3 py-1.5 text-xs text-slate-100 focus:outline-none"
            />
          </div>

          <div>
            <label className="font-bold text-slate-300 block mb-1">
              {isAr ? 'الدولة:' : 'Country:'}
            </label>
            <select
              value={draft.country}
              onChange={(e) => setDraft({ ...draft, country: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3 py-1.5 text-xs text-slate-100 focus:outline-none"
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs rounded-xl shadow-lg"
        >
          {isAr ? '💾 حفظ وتطبيق في جميع الأقسام' : '💾 Save & Apply Everywhere'}
        </button>
      </div>
    </div>
  );
};
