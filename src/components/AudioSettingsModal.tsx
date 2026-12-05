import React, { useState } from 'react';
import { Volume2, VolumeX, X, Mic } from 'lucide-react';
import { Language } from '../types/game';
import { sounds } from '../utils/soundEffects';
import { speechService } from '../utils/speechService';

interface AudioSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

export const AudioSettingsModal: React.FC<AudioSettingsModalProps> = ({ isOpen, onClose, lang }) => {
  const [volume, setVolume] = useState(sounds.getVolume());
  const [autoRead, setAutoRead] = useState(speechService.getAutoRead());
  const [rate, setRate] = useState(speechService.getRate());
  const [muted, setMuted] = useState(sounds.getMuted());

  if (!isOpen) return null;
  const isAr = lang === 'ar';

  return (
    <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border-2 border-amber-500/50 rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h4 className="text-sm font-black text-amber-400 flex items-center gap-2">
            <Volume2 className="w-4 h-4" />
            <span>{isAr ? 'إعدادات الصوت والمذيع' : 'Audio & Narrator Settings'}</span>
          </h4>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          {/* Mute toggle */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950 border border-slate-800">
            <span className="font-bold text-slate-200 flex items-center gap-2">
              {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
              <span>{isAr ? 'كتم جميع المؤثرات الصوتية' : 'Mute All Sound Effects'}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                const next = !muted;
                setMuted(next);
                sounds.setMuted(next);
              }}
              className={`px-3 py-1 rounded-xl font-bold text-[11px] transition ${
                muted
                  ? 'bg-rose-600 text-white'
                  : 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
              }`}
            >
              {muted ? (isAr ? 'مكتوم' : 'Muted') : (isAr ? 'مفعّل' : 'Active')}
            </button>
          </div>

          {/* Volume slider */}
          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-200">{isAr ? 'مستوى الصوت' : 'Effects Volume'}</span>
              <span className="font-mono text-amber-300 font-bold">{Math.round(volume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setVolume(val);
                sounds.setVolume(val);
              }}
              className="w-full accent-amber-400"
            />
          </div>

          {/* Auto-Read toggle */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950 border border-slate-800">
            <span className="font-bold text-slate-200 flex items-center gap-2">
              <Mic className="w-4 h-4 text-blue-400" />
              <span>{isAr ? 'القراءة التلقائية للأسئلة (المذيع)' : 'Auto-Read Questions (Narrator)'}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                const next = !autoRead;
                setAutoRead(next);
                speechService.setAutoRead(next);
              }}
              className={`px-3 py-1 rounded-xl font-bold text-[11px] transition ${
                autoRead
                  ? 'bg-emerald-500 text-slate-950 font-black'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {autoRead ? (isAr ? 'مفعّل' : 'On') : (isAr ? 'متوقف' : 'Off')}
            </button>
          </div>

          {/* Speech Rate */}
          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-200">{isAr ? 'سرعة نطق المذيع' : 'Narrator Speed'}</span>
              <span className="font-mono text-blue-300 font-bold">{rate.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0.7"
              max="1.35"
              step="0.05"
              value={rate}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setRate(val);
                speechService.setRate(val);
              }}
              className="w-full accent-blue-400"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl transition"
        >
          {isAr ? 'حفظ وإغلاق' : 'Save & Close'}
        </button>
      </div>
    </div>
  );
};
