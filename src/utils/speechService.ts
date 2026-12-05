import { Question, Language } from '../types/game';
import { LADDER, MAX_LADDER_STEP } from '../data/ladder';

export interface SpeechStatus {
  isSpeaking: boolean;
  autoRead: boolean;
}

type SpeechListener = (status: SpeechStatus) => void;

class SpeechServiceManager {
  private isSpeaking = false;
  private autoRead = true;
  private rate = 0.96;
  private listeners = new Set<SpeechListener>();
  private token = 0;
  private safetyTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    try {
      const saved = localStorage.getItem('millionaire_autoread');
      if (saved !== null) this.autoRead = saved === 'true';
      const savedRate = localStorage.getItem('millionaire_speech_rate');
      if (savedRate !== null) {
        const parsed = parseFloat(savedRate);
        if (!isNaN(parsed) && parsed >= 0.6 && parsed <= 1.5) this.rate = parsed;
      }
    } catch {}
  }

  private notify(): void {
    const snap: SpeechStatus = { isSpeaking: this.isSpeaking, autoRead: this.autoRead };
    this.listeners.forEach((fn) => fn(snap));
  }

  public subscribe(listener: SpeechListener): () => void {
    this.listeners.add(listener);
    listener({ isSpeaking: this.isSpeaking, autoRead: this.autoRead });
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getAutoRead(): boolean {
    return this.autoRead;
  }

  public setAutoRead(enabled: boolean): void {
    this.autoRead = enabled;
    try {
      localStorage.setItem('millionaire_autoread', String(enabled));
    } catch {}
    if (!enabled) this.stop();
    this.notify();
  }

  public getRate(): number {
    return this.rate;
  }

  public setRate(rate: number): void {
    this.rate = Math.max(0.6, Math.min(1.5, rate));
    try {
      localStorage.setItem('millionaire_speech_rate', String(this.rate));
    } catch {}
  }

  public prime(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    } catch {}
  }

  public stop(): void {
    this.token++;
    if (this.safetyTimer) {
      clearTimeout(this.safetyTimer);
      this.safetyTimer = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    if (this.isSpeaking) {
      this.isSpeaking = false;
      this.notify();
    }
  }

  public speakQuestionAndOptions(
    question: Question,
    lang: Language,
    level: number,
    onDone?: () => void,
    isMultiplayer = false
  ): void {
    this.stop();
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (onDone) onDone();
      return;
    }
    const myToken = ++this.token;
    const text = lang === 'ar' ? question.questionAr : question.questionEn;
    const options = lang === 'ar' ? question.optionsAr : question.optionsEn;
    const stageNum = Math.max(1, Math.min(MAX_LADDER_STEP, level));
    const prizeAmt = LADDER[stageNum - 1]?.amount || 100;
    const letters = lang === 'ar' ? ['ألف', 'باء', 'جيم', 'دال'] : ['A', 'B', 'C', 'D'];

    const fullText = isMultiplayer
      ? lang === 'ar'
        ? `الجولة ${stageNum}. ${text}. الخيار ${letters[0]}: ${options[0]}. الخيار ${letters[1]}: ${options[1]}. الخيار ${letters[2]}: ${options[2]}. الخيار ${letters[3]}: ${options[3]}.`
        : `Round ${stageNum}. ${text}. Option ${letters[0]}: ${options[0]}. Option ${letters[1]}: ${options[1]}. Option ${letters[2]}: ${options[2]}. Option ${letters[3]}: ${options[3]}.`
      : lang === 'ar'
      ? `السؤال رقم ${stageNum}، بقيمة ${prizeAmt.toLocaleString('en-US')} ريال. ${text}. الخيار ${letters[0]}: ${options[0]}. الخيار ${letters[1]}: ${options[1]}. الخيار ${letters[2]}: ${options[2]}. الخيار ${letters[3]}: ${options[3]}.`
      : `Question number ${stageNum}, for ${prizeAmt.toLocaleString('en-US')} dollars. ${text}. Option ${letters[0]}: ${options[0]}. Option ${letters[1]}: ${options[1]}. Option ${letters[2]}: ${options[2]}. Option ${letters[3]}: ${options[3]}.`;

    let completed = false;
    const finish = () => {
      if (completed || this.token !== myToken) return;
      completed = true;
      if (this.safetyTimer) {
        clearTimeout(this.safetyTimer);
        this.safetyTimer = null;
      }
      this.isSpeaking = false;
      this.notify();
      if (onDone) onDone();
    };

    try {
      const utt = new SpeechSynthesisUtterance(fullText);
      utt.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
      utt.rate = this.rate;
      utt.pitch = 0.98;
      utt.onstart = () => {
        if (this.token !== myToken) return;
        this.isSpeaking = true;
        this.notify();
      };
      utt.onend = finish;
      utt.onerror = finish;

      this.isSpeaking = true;
      this.notify();

      this.safetyTimer = setTimeout(finish, 15000);
      window.speechSynthesis.speak(utt);
    } catch {
      finish();
    }
  }
}

export const speechService = new SpeechServiceManager();
