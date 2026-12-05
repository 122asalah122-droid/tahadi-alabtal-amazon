import React, { useEffect, useState, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  ArrowLeft,
  Mic,
  MicOff,
  Video,
  Lock,
  Copy,
  Check,
  Send,
  Trophy,
  Users,
  PhoneCall,
  RefreshCw,
  Volume2,
  Clock,
} from 'lucide-react';
import { Language, Question, UserProfile } from '../types/game';
import { questionTracker } from '../utils/questionTracker';
import { sounds } from '../utils/soundEffects';
import { speechService } from '../utils/speechService';
import { rewardsService, NewlyUnlockedReward } from '../services/rewardsService';
import { vipService } from '../services/vipService';
import {
  generatePrivateRoomCode,
  normalizePrivateRoomCode,
  rtcCallManager,
  RtcCallSnapshot,
} from '../services/rtcCallManager';

interface MultiplayerArenaProps {
  lang: Language;
  onExit: () => void;
  initialRoomCode?: string;
  initialCategory?: string;
  initialMatchType: '1v1_friend' | '4player' | 'custom_room' | 'world_live';
  userPoints: number;
  onSpendPoints: (amt: number) => void;
  onEarnPoints: (amt: number) => void;
  onRewardsUnlocked: (awards: NewlyUnlockedReward[]) => void;
  userProfile: UserProfile;
  onActiveRoomChange: (code: string) => void;
  onOpenPrivateCallRoom: () => void;
}

interface Competitor {
  id: string;
  name: string;
  avatar: string;
  score: number;
  statusAr: string;
  statusEn: string;
  isMe?: boolean;
}

interface MatchChat {
  id: string;
  sender: string;
  text: string;
}

const TOTAL_ROUNDS = 10;

export const MultiplayerArena: React.FC<MultiplayerArenaProps> = ({
  lang,
  onExit,
  initialRoomCode,
  initialCategory,
  initialMatchType,
  onEarnPoints,
  onRewardsUnlocked,
  userProfile,
  onActiveRoomChange,
  onOpenPrivateCallRoom,
}) => {
  const isAr = lang === 'ar';
  const is4P = initialMatchType === '4player';

  const [roomPin, setRoomPin] = useState<string>(() =>
    initialRoomCode ? normalizePrivateRoomCode(initialRoomCode) || generatePrivateRoomCode() : generatePrivateRoomCode()
  );
  const [joinPinInput, setJoinPinInput] = useState('');
  const [copiedPin, setCopiedPin] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'all');

  const [phase, setPhase] = useState<'setup' | 'playing' | 'finished'>(() =>
    is4P ? 'playing' : 'setup'
  );
  const [questions, setQuestions] = useState<Question[]>(() =>
    questionTracker.getMultiplayerQuestions(TOTAL_ROUNDS, initialCategory || 'all')
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [eliminatedOptions, setEliminatedOptions] = useState<number[]>([]);
  const [used5050, setUsed5050] = useState(false);
  const [usedSwitch, setUsedSwitch] = useState(false);

  const [isVIP, setIsVIP] = useState(() => vipService.isVIP());
  const [rtcSnap, setRtcSnap] = useState<RtcCallSnapshot>(() => rtcCallManager.getSnapshot());

  const [players, setPlayers] = useState<Competitor[]>(() => {
    const me: Competitor = {
      id: 'me',
      name: userProfile.name,
      avatar: userProfile.avatar,
      score: 0,
      statusAr: 'جاهز ⚡',
      statusEn: 'Ready ⚡',
      isMe: true,
    };
    if (is4P) {
      return [
        me,
        { id: 'p2', name: 'طارق النجم', avatar: '🦁', score: 0, statusAr: 'يفكر... ⏳', statusEn: 'Thinking... ⏳' },
        { id: 'p3', name: 'نورة الذكية', avatar: '🌟', score: 0, statusAr: 'يفكر... ⏳', statusEn: 'Thinking... ⏳' },
        { id: 'p4', name: 'كريم البطل', avatar: '🦅', score: 0, statusAr: 'يفكر... ⏳', statusEn: 'Thinking... ⏳' },
      ];
    }
    return [
      me,
      { id: 'p2', name: 'الخصم المباشر', avatar: '🚀', score: 0, statusAr: 'يفكر... ⏳', statusEn: 'Thinking... ⏳' },
    ];
  });

  const [chatMessages, setChatMessages] = useState<MatchChat[]>([
    {
      id: 'sys-1',
      sender: '🏆 الاستوديو',
      text: isAr
        ? 'مرحباً بكم في ساحة التحدي المباشر! حظاً موفقاً للجميع.'
        : 'Welcome to the Live Challenge Arena! Good luck everyone.',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    onActiveRoomChange(roomPin);
  }, [roomPin, onActiveRoomChange]);

  useEffect(() => {
    const u1 = vipService.subscribe((s) => setIsVIP(s.isVIP));
    const u2 = rtcCallManager.subscribe((s) => setRtcSnap(s));
    return () => {
      u1();
      u2();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      speechService.stop();
      rtcCallManager.stopMatchMic();
    };
  }, []);

  // Round countdown timer (pauses cleanly if in a call)
  useEffect(() => {
    if (phase !== 'playing' || revealed || rtcSnap.inCall) return;
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          handleRevealRound(-1);
          return 0;
        }
        if (prev <= 5) sounds.playClockTick(true);
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase, roundIdx, revealed, rtcSnap.inCall]);

  const currentQ = questions[roundIdx] || questions[0];

  const startDuelMatch = (overridePin?: string) => {
    const activePin = overridePin || roomPin;
    setRoomPin(activePin);
    const freshQs = questionTracker.getMultiplayerQuestions(TOTAL_ROUNDS, selectedCategory);
    setQuestions(freshQs);
    setRoundIdx(0);
    setTimeLeft(20);
    setSelectedOption(null);
    setRevealed(false);
    setEliminatedOptions([]);
    setUsed5050(false);
    setUsedSwitch(false);
    setPlayers((prev) =>
      prev.map((p) => ({ ...p, score: 0, statusAr: 'يفكر... ⏳', statusEn: 'Thinking... ⏳' }))
    );
    setPhase('playing');
    sounds.playQuestionIntro();
  };

  const handleRevealRound = (myChoice: number) => {
    if (revealed) return;
    setRevealed(true);
    const isCorrect = myChoice === currentQ.correctIndex;
    if (isCorrect) {
      sounds.playCorrect();
      onEarnPoints(25);
    } else {
      sounds.playWrong();
    }

    setPlayers((prev) =>
      prev.map((p) => {
        if (p.isMe) {
          return {
            ...p,
            score: p.score + (isCorrect ? 100 + timeLeft * 2 : 0),
            statusAr: isCorrect ? 'إجابة صحيحة ✅' : 'إجابة خاطئة ❌',
            statusEn: isCorrect ? 'Correct ✅' : 'Wrong ❌',
          };
        }
        const rivalCorrect = Math.random() < 0.65;
        return {
          ...p,
          score: p.score + (rivalCorrect ? 95 + Math.floor(Math.random() * 25) : 0),
          statusAr: rivalCorrect ? 'أجاب صح ✅' : 'أخطأ ❌',
          statusEn: rivalCorrect ? 'Correct ✅' : 'Wrong ❌',
        };
      })
    );

    advanceTimerRef.current = setTimeout(() => {
      if (roundIdx + 1 >= TOTAL_ROUNDS) {
        finishMatch();
      } else {
        setRoundIdx((r) => r + 1);
        setSelectedOption(null);
        setRevealed(false);
        setEliminatedOptions([]);
        setTimeLeft(20);
        sounds.playQuestionIntro();
      }
    }, 1800);
  };

  const finishMatch = () => {
    setPhase('finished');
    setPlayers((currentPlayers) => {
      const sorted = [...currentPlayers].sort((a, b) => b.score - a.score);
      const won = sorted[0]?.isMe === true;
      if (won) {
        sounds.playJackpotWin();
        onEarnPoints(50);
        try {
          confetti({ particleCount: 140, spread: 80, origin: { y: 0.55 } });
        } catch {}
      }
      const awards = rewardsService.recordMultiplayerResult(is4P ? '4player' : '1v1_friend', won);
      if (awards.length > 0) {
        onRewardsUnlocked(awards);
      }
      return currentPlayers;
    });
  };

  const handleSelectOption = (idx: number) => {
    if (revealed || selectedOption !== null || eliminatedOptions.includes(idx)) return;
    sounds.playSelectAnswer();
    setSelectedOption(idx);
    setTimeout(() => handleRevealRound(idx), 550);
  };

  const handleUse5050 = () => {
    if (used5050 || revealed) return;
    sounds.playLifeline();
    const wrong = [0, 1, 2, 3].filter((i) => i !== currentQ.correctIndex).sort(() => Math.random() - 0.5);
    setEliminatedOptions(wrong.slice(0, 2));
    setUsed5050(true);
  };

  const handleSwitchQ = () => {
    if (usedSwitch || revealed) return;
    sounds.playLifeline();
    const replacement = questionTracker.getClassicQuestion(50, new Set(questions.map((q) => q.id)), selectedCategory);
    setQuestions((prev) => prev.map((q, i) => (i === roundIdx ? replacement : q)));
    setEliminatedOptions([]);
    setTimeLeft(20);
    setUsedSwitch(true);
  };

  const handleToggleMic = () => {
    sounds.playSelectAnswer();
    if (!isVIP) {
      vipService.openVipModal('mic', () => {
        void rtcCallManager.toggleMic(roomPin);
      });
      return;
    }
    void rtcCallManager.toggleMic(roomPin);
  };

  const handleToggleCamera = () => {
    sounds.playSelectAnswer();
    if (!isVIP) {
      vipService.openVipModal('camera', () => {
        void rtcCallManager.toggleCamera(roomPin);
      });
      return;
    }
    void rtcCallManager.toggleCamera(roomPin);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const txt = chatInput.trim();
    if (!txt) return;
    setChatMessages((prev) => [...prev, { id: String(Date.now()), sender: userProfile.name, text: txt }]);
    setChatInput('');
  };

  const letters = isAr ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
  const sortedFinal = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4 animate-fadeIn">
      {/* Top Bar */}
      <div className="bg-slate-900/95 border border-amber-500/40 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 shadow-xl">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExit}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold border border-slate-700"
          >
            {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            <span>{isAr ? 'خروج' : 'Exit'}</span>
          </button>
          <div>
            <div className="text-xs sm:text-sm font-black text-amber-300 flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span>
                {is4P
                  ? isAr ? 'تحدي 4 لاعبين أونلاين' : '4-Player Online Arena'
                  : isAr ? `تحدي ثنائي (كود: ${roomPin})` : `1v1 Friend Duel (PIN: ${roomPin})`}
              </span>
            </div>
            <div className="text-[10px] text-slate-400">
              {phase === 'playing'
                ? isAr ? `الجولة ${roundIdx + 1} من ${TOTAL_ROUNDS}` : `Round ${roundIdx + 1} of ${TOTAL_ROUNDS}`
                : isAr ? 'غرفة تحدي مباشر' : 'Live Challenge Room'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Mic Button (VIP Locked for Non-VIP, Unlimited Open for VIP) */}
          <button
            type="button"
            onClick={handleToggleMic}
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-black flex items-center gap-1.5 transition active:scale-95 ${
              !isVIP
                ? 'bg-slate-950 hover:bg-amber-500/15 border-amber-500/60 text-amber-300'
                : rtcSnap.matchMicActive || rtcSnap.micEnabled
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                : 'bg-slate-950 border-slate-700 text-slate-300'
            }`}
          >
            {!isVIP ? (
              <>
                <Mic className="w-3.5 h-3.5" />
                <span>{isAr ? 'المايك' : 'Mic'}</span>
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[9px] font-black">
                  <Lock className="w-2.5 h-2.5" />
                  VIP
                </span>
              </>
            ) : rtcSnap.matchMicActive || rtcSnap.micEnabled ? (
              <>
                <Mic className="w-3.5 h-3.5 text-emerald-400" />
                <span>{isAr ? 'المايك مفتوح' : 'Mic On'}</span>
              </>
            ) : (
              <>
                <MicOff className="w-3.5 h-3.5 text-slate-400" />
                <span>{isAr ? 'فتح المايك' : 'Open Mic'}</span>
              </>
            )}
          </button>

          {/* Camera Button (VIP Locked for Non-VIP, Unlimited Open for VIP) */}
          <button
            type="button"
            onClick={handleToggleCamera}
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-black flex items-center gap-1.5 transition active:scale-95 ${
              !isVIP
                ? 'bg-slate-950 hover:bg-amber-500/15 border-amber-500/60 text-amber-300'
                : rtcSnap.cameraEnabled
                ? 'bg-blue-500/25 border-blue-400 text-blue-200'
                : 'bg-slate-950 border-slate-700 text-slate-300'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>{isAr ? 'الكاميرا' : 'Camera'}</span>
            {!isVIP && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[9px] font-black">
                <Lock className="w-2.5 h-2.5" />
                VIP
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenPrivateCallRoom}
            className="px-2.5 py-1.5 rounded-xl bg-purple-600/25 hover:bg-purple-600/40 border border-purple-500/50 text-purple-200 text-xs font-bold flex items-center gap-1"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isAr ? 'الغرفة الخاصة' : 'Call Room'}</span>
          </button>
        </div>
      </div>

      {phase === 'setup' ? (
        /* ================= 1v1 PIN SETUP ================= */
        <div className="bg-slate-900 border-2 border-blue-500/50 rounded-3xl p-5 sm:p-6 space-y-5 text-center shadow-2xl">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-blue-300">
              {isAr ? 'تحدي ثنائي بالكود (4 أرقام)' : '1v1 Friend Duel (4-Digit PIN)'}
            </h3>
            <p className="text-xs text-slate-400">
              {isAr
                ? 'شارك الكود مع صديقك أو أدخل كود غرفته وابدأ التحدي فوراً'
                : 'Share this 4-digit PIN with your friend or enter their PIN to start'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-amber-500/40 inline-flex flex-col items-center gap-2">
            <span className="text-[11px] text-slate-400 font-bold">
              {isAr ? 'كود غرفتك الحالي' : 'Your Room PIN'}
            </span>
            <div dir="ltr" className="text-4xl font-mono font-black tracking-[0.35em] text-amber-300">
              {roomPin}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(roomPin);
                    setCopiedPin(true);
                    setTimeout(() => setCopiedPin(false), 1800);
                  } catch {}
                }}
                className="px-3 py-1 rounded-lg bg-slate-800 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1"
              >
                {copiedPin ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedPin ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ الكود' : 'Copy PIN')}</span>
              </button>
              <button
                type="button"
                onClick={() => setRoomPin(generatePrivateRoomCode())}
                className="px-3 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{isAr ? 'كود جديد' : 'New PIN'}</span>
              </button>
            </div>
          </div>

          {/* Category Choice */}
          <div className="flex flex-wrap justify-center gap-2 text-xs">
            {[
              { key: 'all', ar: '🌟 شامل', en: '🌟 General' },
              { key: 'islamic', ar: '🕌 إسلامي', en: '🕌 Islamic' },
              { key: 'entertainment', ar: '🎬 أفلام ومسلسلات', en: '🎬 Entertainment' },
            ].map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setSelectedCategory(c.key)}
                className={`px-3 py-1.5 rounded-xl border font-bold ${
                  selectedCategory === c.key
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                {isAr ? c.ar : c.en}
              </button>
            ))}
          </div>

          {/* Join by PIN */}
          <div className="max-w-sm mx-auto flex gap-2">
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={joinPinInput}
              onChange={(e) => setJoinPinInput(normalizePrivateRoomCode(e.target.value))}
              placeholder={isAr ? 'أو أدخل كود صديقك (4 أرقام)...' : 'Or enter friend PIN (4 digits)...'}
              className="flex-1 bg-slate-950 border border-slate-700 focus:border-blue-400 rounded-xl px-3 py-2 text-xs font-mono tracking-widest text-slate-100 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (joinPinInput.length === 4) startDuelMatch(joinPinInput);
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs"
            >
              {isAr ? 'انضمام' : 'Join'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => startDuelMatch()}
            className="w-full max-w-sm mx-auto py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-sm shadow-xl"
          >
            {isAr ? '⚡ ابدأ التحدي الثنائي الآن' : '⚡ Start 1v1 Duel Now'}
          </button>
        </div>
      ) : phase === 'finished' ? (
        /* ================= MATCH RESULTS ================= */
        <div className="bg-slate-900 border-2 border-amber-500/60 rounded-3xl p-6 text-center space-y-5 shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-amber-400">
            <Trophy className="w-9 h-9" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-amber-300">
              {sortedFinal[0]?.isMe
                ? isAr ? '🎉 فوز مستحق! أنت بطل الجولة!' : '🎉 Victory! You Won the Match!'
                : isAr ? 'انتهت المنافسة!' : 'Match Finished!'}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              {isAr ? 'الترتيب النهائي للمتسابقين:' : 'Final Match Standings:'}
            </p>
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            {sortedFinal.map((p, idx) => (
              <div
                key={p.id}
                className={`p-3 rounded-2xl border flex items-center justify-between text-xs ${
                  p.isMe
                    ? 'bg-amber-500/15 border-amber-400 text-amber-200 font-black'
                    : 'bg-slate-950 border-slate-800 text-slate-200 font-bold'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-amber-400">#{idx + 1}</span>
                  <span className="text-lg">{p.avatar}</span>
                  <span>{p.name}</span>
                </div>
                <span className="font-mono text-emerald-400 font-black">{p.score} pts</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => startDuelMatch()}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs"
            >
              {isAr ? '🔄 جولة جديدة' : '🔄 Play Again'}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs"
            >
              {isAr ? '🏠 القائمة الرئيسية' : '🏠 Main Menu'}
            </button>
          </div>
        </div>
      ) : (
        /* ================= ACTIVE MATCH STAGE ================= */
        <div className="space-y-3.5">
          {/* Scoreboard Grid */}
          <div className={`grid gap-2 ${is4P ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2'}`}>
            {players.map((p) => (
              <div
                key={p.id}
                className={`rounded-2xl p-2.5 text-center border shadow ${
                  p.isMe
                    ? 'bg-amber-500/10 border-amber-400/60'
                    : 'bg-slate-900/90 border-slate-800'
                }`}
              >
                <div className="text-xl">{p.avatar}</div>
                <div className="text-xs font-black text-slate-100 truncate">
                  {p.name} {p.isMe ? (isAr ? '(أنت)' : '(You)') : ''}
                </div>
                <div className="text-sm font-mono font-black text-amber-400">{p.score}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {isAr ? p.statusAr : p.statusEn}
                </div>
              </div>
            ))}
          </div>

          {/* Match Lifelines + Timer + Narrator */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-2.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={used5050 || revealed}
                onClick={handleUse5050}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-black ${
                  used5050
                    ? 'bg-slate-950 border-slate-800 text-slate-600 line-through'
                    : 'bg-slate-950 hover:bg-amber-500/15 border-amber-500/50 text-amber-300'
                }`}
              >
                50:50
              </button>
              <button
                type="button"
                disabled={usedSwitch || revealed}
                onClick={handleSwitchQ}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold ${
                  usedSwitch
                    ? 'bg-slate-950 border-slate-800 text-slate-600 line-through'
                    : 'bg-slate-950 hover:bg-purple-500/15 border-purple-500/50 text-purple-300'
                }`}
              >
                {isAr ? '🔄 تبديل' : '🔄 Switch'}
              </button>
              <button
                type="button"
                onClick={() => speechService.speakQuestionAndOptions(currentQ, lang, roundIdx + 1, undefined, true)}
                className="px-2.5 py-1.5 rounded-xl bg-blue-500/15 border border-blue-500/40 text-blue-300 text-xs font-bold flex items-center gap-1"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isAr ? 'ناطق السؤال' : 'Read'}</span>
              </button>
            </div>

            <div
              className={`flex items-center gap-1.5 px-3 py-1 rounded-xl border font-mono font-black text-sm ${
                timeLeft <= 5
                  ? 'bg-rose-950 border-rose-500 text-rose-300'
                  : 'bg-slate-950 border-amber-500/40 text-amber-300'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{timeLeft}s</span>
            </div>
          </div>

          {/* Question Box */}
          <div className="p-4 sm:p-5 bg-slate-900/95 border-2 border-amber-500/40 rounded-3xl shadow-xl space-y-4">
            <h3 className="text-sm sm:text-lg font-black text-white text-center leading-relaxed">
              {isAr ? currentQ.questionAr : currentQ.questionEn}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(isAr ? currentQ.optionsAr : currentQ.optionsEn).map((opt, idx) => {
                const isElim = eliminatedOptions.includes(idx);
                const isSel = selectedOption === idx;
                const isCorr = idx === currentQ.correctIndex;
                let cls = 'bg-slate-950/90 border-slate-700 hover:border-amber-400 text-slate-100';
                if (isElim) cls = 'bg-slate-950/40 border-slate-800 text-slate-600 opacity-35 cursor-not-allowed';
                else if (revealed) {
                  if (isCorr) cls = 'bg-emerald-600/30 border-emerald-400 text-emerald-100';
                  else if (isSel) cls = 'bg-rose-600/30 border-rose-400 text-rose-100';
                } else if (isSel) {
                  cls = 'bg-amber-500/25 border-amber-400 text-amber-100';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isElim || revealed || selectedOption !== null}
                    onClick={() => handleSelectOption(idx)}
                    className={`p-3 rounded-2xl border-2 text-start flex items-center gap-2.5 transition ${cls}`}
                  >
                    <span className="w-7 h-7 rounded-lg bg-slate-900 border border-amber-500/30 text-amber-400 font-black text-xs flex items-center justify-center shrink-0">
                      {letters[idx]}
                    </span>
                    <span className="text-xs sm:text-sm font-bold">{isElim ? '—' : opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Match Chat */}
          <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-3 space-y-2">
            <div className="h-24 overflow-y-auto custom-scrollbar space-y-1.5 p-2 bg-slate-950 rounded-xl text-xs text-start">
              {chatMessages.map((m) => (
                <div key={m.id}>
                  <span className="font-black text-amber-300">{m.sender}: </span>
                  <span className="text-slate-200">{m.text}</span>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendChat} className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={isAr ? 'دردشة التحدي المباشر...' : 'Live match chat...'}
                className="flex-1 bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-1.5 text-xs text-slate-100 focus:outline-none"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isAr ? 'إرسال' : 'Send'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
