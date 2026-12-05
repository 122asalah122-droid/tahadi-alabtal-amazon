import { Question } from '../types/game';
import { QUESTIONS_BANK } from '../data/questions';

const GLOBAL_USED_KEY = 'millionaire_global_used_questions_all_modes';

class QuestionTrackerManager {
  private globalUsed = new Set<string>();
  private lastTopicByCat: Record<string, string> = {};

  constructor() {
    try {
      const valid = new Set(QUESTIONS_BANK.map((q) => q.id));
      const raw = localStorage.getItem(GLOBAL_USED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          parsed.forEach((id) => {
            if (typeof id === 'string' && valid.has(id)) {
              this.globalUsed.add(id);
            }
          });
        }
      }
    } catch {}
  }

  public getTotalQuestionsCount(): number {
    return QUESTIONS_BANK.length;
  }

  public matchesCategory(q: Question, cat?: string): boolean {
    if (!cat || cat === 'all' || cat === 'general') return q.category === 'general';
    if (cat === 'islamic') return q.category === 'islamic';
    if (cat === 'entertainment') return q.category === 'sports' || q.category === 'cinema';
    return q.category === cat;
  }

  private saveGlobal(): void {
    try {
      localStorage.setItem(GLOBAL_USED_KEY, JSON.stringify(Array.from(this.globalUsed)));
    } catch {}
  }

  public getClassicQuestion(
    level: number,
    sessionUsed: Set<string>,
    category = 'all'
  ): Question {
    const catKey = category || 'all';
    const diffTier = Math.max(1, Math.min(5, Math.ceil((Math.max(1, Math.min(100, level)) / 100) * 5)));
    const catPool = QUESTIONS_BANK.filter((q) => this.matchesCategory(q, catKey));
    const basePool = catPool.length > 0 ? catPool : QUESTIONS_BANK;

    let candidates = basePool.filter((q) => !sessionUsed.has(q.id) && !this.globalUsed.has(q.id));
    if (candidates.length === 0) {
      // Reset global used for this category if exhausted
      basePool.forEach((q) => this.globalUsed.delete(q.id));
      candidates = basePool.filter((q) => !sessionUsed.has(q.id));
    }
    if (candidates.length === 0) {
      candidates = basePool;
    }

    const tierMatch = candidates.filter((q) => q.level === diffTier);
    const pool = tierMatch.length > 0 ? tierMatch : candidates;

    const prevTopic = this.lastTopicByCat[catKey];
    const varied = pool.filter((q) => (q.topic || q.category) !== prevTopic);
    const finalPool = varied.length > 0 ? varied : pool;

    const chosen = finalPool[Math.floor(Math.random() * finalPool.length)];
    this.lastTopicByCat[catKey] = chosen.topic || chosen.category;
    this.globalUsed.add(chosen.id);
    this.saveGlobal();
    return chosen;
  }

  public getMultiplayerQuestions(count = 15, category = 'all'): Question[] {
    const used = new Set<string>();
    const list: Question[] = [];
    for (let i = 1; i <= count; i++) {
      const q = this.getClassicQuestion(Math.min(100, i * 6), used, category);
      used.add(q.id);
      list.push(q);
    }
    return list;
  }
}

export const questionTracker = new QuestionTrackerManager();
