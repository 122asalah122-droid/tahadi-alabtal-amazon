import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Lock,
  Crown,
  Minimize2,
  Maximize2,
  PhoneCall,
} from 'lucide-react';
import { Language } from '../types/game';
import { rtcCallManager, RtcCallSnapshot } from '../services/rtcCallManager';
import { vipService } from '../services/vipService';
import { sounds } from '../utils/soundEffects';

interface LiveCallDockProps {
  lang: Language;
  activeRoomId: string;
  onOpenRoomsModal: () => void;
}

export const LiveCallDock: React.FC<LiveCallDockProps> = ({
  lang,
  activeRoomId,
  onOpenRoomsModal,
}) => {
  const [rtc, setRtc] = useState<RtcCallSnapshot>(() => rtcCallManager.getSnapshot());
  const [isVIP, setIsVIP] = useState<boolean>(() => vipService.isVIP());
  const [minimized, setMinimized] = useState(false);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const unsubRtc = rtcCallManager.subscribe((snap) => setRtc(snap));
    const unsubVip = vipService.subscribe((snap) => setIsVIP(snap.isVIP));
    return () => {
      unsubRtc();
      unsubVip();
    };
  }, []);

  useEffect(() => {
    if (localVideoRef.current) {
      if (rtc.localStream && rtc.cameraEnabled) {
        localVideoRef.current.srcObject = rtc.localStream;
      } else {
        localVideoRef.current.srcObject = null;
      }
    }
  }, [rtc.localStream, rtc.cameraEnabled, rtc.inCall, minimized]);

  const isAr = lang === 'ar';

  const formatElapsed = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleMicClick = () => {
    sounds.playSelectAnswer();
    if (!isVIP) {
      vipService.openVipModal('mic', () => {
        void rtcCallManager.toggleMic(activeRoomId);
      });
      return;
    }
    void rtcCallManager.toggleMic(activeRoomId);
  };

  const handleCameraClick = () => {
    sounds.playSelectAnswer();
    if (!isVIP) {
      vipService.openVipModal('camera', () => {
        void rtcCallManager.toggleCamera(activeRoomId);
      });
      return;
    }
    void rtcCallManager.toggleCamera(activeRoomId);
  };

  // Active VIP Call Floating Stage
  if (rtc.inCall && !minimized) {
    return (
      <div className="fixed bottom-4 inset-x-3 sm:inset-x-auto sm:end-4 sm:w-[390px] z-40 bg-slate-950/95 border-2 border-amber-500/60 rounded-2xl p-3 shadow-2xl space-y-2.5 animate-fadeIn">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-xs gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="font-black text-amber-300 truncate">
              {isAr ? `مكالمة VIP مباشرة (${rtc.roomId})` : `VIP Live Call (${rtc.roomId})`}
            </span>
            <span className="font-mono text-emerald-400 font-bold shrink-0">
              {formatElapsed(rtc.callSeconds)}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleMicClick}
              className={`p-1.5 rounded-lg border text-xs transition ${
                rtc.micEnabled
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                  : 'bg-rose-500/20 border-rose-500/50 text-rose-300'
              }`}
              title={rtc.micEnabled ? (isAr ? 'كتم المايك' : 'Mute Mic') : (isAr ? 'فتح المايك' : 'Unmute Mic')}
            >
              {rtc.micEnabled ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={handleCameraClick}
              className={`p-1.5 rounded-lg border text-xs transition ${
                rtc.cameraEnabled
                  ? 'bg-blue-500/20 border-blue-500/50 text-blue-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
              title={rtc.cameraEnabled ? (isAr ? 'إيقاف الكاميرا' : 'Stop Camera') : (isAr ? 'تشغيل الكاميرا' : 'Start Camera')}
            >
              {rtc.cameraEnabled ? <Video className="w-3.5 h-3.5" /> : <VideoOff className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => setMinimized(true)}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
              title={isAr ? 'تصغير' : 'Minimize'}
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => rtcCallManager.hangup()}
              className="px-2 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] flex items-center gap-1"
            >
              <PhoneOff className="w-3.5 h-3.5" />
              <span>{isAr ? 'إنهاء' : 'End'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2">
          <div className="relative rounded-xl overflow-hidden bg-slate-900 border border-amber-500/40 aspect-video flex items-center justify-center">
            {rtc.cameraEnabled ? (
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center space-y-1.5">
                <div className="text-3xl">{rtcCallManager.getProfile().avatar}</div>
                <div className="text-xs text-amber-300 font-bold">
                  {isAr ? 'أنت (اتصال صوتي VIP مفتوح بلا حدود)' : 'You (Unlimited VIP Voice Call)'}
                </div>
              </div>
            )}
            <span className="absolute top-2 start-2 px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black flex items-center gap-1">
              <Crown className="w-3 h-3" />
              <span>{isAr ? 'مفتوح بلا حدود' : 'Unlimited VIP'}</span>
            </span>
          </div>
        </div>

        {rtc.error && (
          <div className="p-2 rounded-xl bg-rose-950/70 border border-rose-500/40 text-[11px] text-rose-200">
            {rtc.error}
          </div>
        )}
      </div>
    );
  }

  // Compact Persistent Bottom Dock
  return (
    <div className="fixed bottom-3 end-3 z-40 flex items-center gap-1.5 bg-slate-900/95 border border-amber-500/40 rounded-2xl p-1.5 shadow-2xl backdrop-blur-md">
      {rtc.inCall && minimized && (
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="px-2.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 text-xs font-black flex items-center gap-1.5"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span className="font-mono">{formatElapsed(rtc.callSeconds)}</span>
        </button>
      )}

      {/* Microphone Button — Locked with VIP badge when !isVIP, instant open when isVIP */}
      <button
        type="button"
        onClick={handleMicClick}
        className={`relative px-3 py-2 rounded-xl border text-xs font-black flex items-center gap-1.5 transition active:scale-95 ${
          !isVIP
            ? 'bg-slate-950/90 hover:bg-amber-500/15 border-amber-500/50 text-amber-300'
            : rtc.micEnabled || rtc.matchMicActive
            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-md shadow-emerald-500/20'
            : 'bg-slate-950 hover:bg-slate-800 border-slate-700 text-slate-200'
        }`}
        title={
          !isVIP
            ? isAr ? 'الميكروفون (ميزة حصرية لمشتركي VIP 👑)' : 'Microphone (VIP Exclusive 👑)'
            : isAr ? 'تشغيل/كتم الميكروفون' : 'Toggle Microphone'
        }
      >
        {!isVIP ? (
          <>
            <Mic className="w-4 h-4 opacity-75" />
            <Lock className="w-3 h-3 text-amber-400" />
            <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[9px] font-black">
              VIP
            </span>
          </>
        ) : rtc.micEnabled || rtc.matchMicActive ? (
          <>
            <Mic className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">{isAr ? 'المايك مفتوح' : 'Mic On'}</span>
          </>
        ) : (
          <>
            <MicOff className="w-4 h-4 text-slate-400" />
            <span className="hidden sm:inline">{isAr ? 'المايك' : 'Mic'}</span>
          </>
        )}
      </button>

      {/* Camera Button — Locked with VIP badge when !isVIP, instant open when isVIP */}
      <button
        type="button"
        onClick={handleCameraClick}
        className={`relative px-3 py-2 rounded-xl border text-xs font-black flex items-center gap-1.5 transition active:scale-95 ${
          !isVIP
            ? 'bg-slate-950/90 hover:bg-amber-500/15 border-amber-500/50 text-amber-300'
            : rtc.cameraEnabled
            ? 'bg-blue-500/25 border-blue-400 text-blue-200 shadow-md shadow-blue-500/20'
            : 'bg-slate-950 hover:bg-slate-800 border-slate-700 text-slate-200'
        }`}
        title={
          !isVIP
            ? isAr ? 'الكاميرا (ميزة حصرية لمشتركي VIP 👑)' : 'Camera (VIP Exclusive 👑)'
            : isAr ? 'تشغيل/إيقاف الكاميرا' : 'Toggle Camera'
        }
      >
        {!isVIP ? (
          <>
            <Video className="w-4 h-4 opacity-75" />
            <Lock className="w-3 h-3 text-amber-400" />
            <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[9px] font-black">
              VIP
            </span>
          </>
        ) : rtc.cameraEnabled ? (
          <>
            <Video className="w-4 h-4 text-blue-400" />
            <span className="hidden sm:inline">{isAr ? 'الكاميرا مفتوحة' : 'Cam On'}</span>
          </>
        ) : (
          <>
            <VideoOff className="w-4 h-4 text-slate-400" />
            <span className="hidden sm:inline">{isAr ? 'الكاميرا' : 'Cam'}</span>
          </>
        )}
      </button>

      {/* Private Call Room Button */}
      <button
        type="button"
        onClick={() => {
          sounds.playSelectAnswer();
          onOpenRoomsModal();
        }}
        className="px-2.5 py-2 rounded-xl bg-purple-600/25 hover:bg-purple-600/40 border border-purple-500/50 text-purple-200 text-xs font-bold flex items-center gap-1.5 transition active:scale-95"
        title={isAr ? 'الغرفة الخاصة للاتصال' : 'Private Call Room'}
      >
        <PhoneCall className="w-4 h-4 text-purple-300" />
        <span className="hidden md:inline">{isAr ? 'غرفة الاتصال' : 'Call Room'}</span>
      </button>
    </div>
  );
};
