export interface BadgeDefinition {
  id: string;
  icon: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  pts: number;
  sectionAr: string;
  sectionEn: string;
}

export interface NewlyUnlockedReward {
  badge: BadgeDefinition;
  giftPoints: number;
}

export const BADGE_DEFS: BadgeDefinition[] = [
  {
    id: 'classic_level5',
    icon: '🥉',
    titleAr: 'انطلاقة البطل',
    titleEn: 'Champion Launch',
    descAr: 'تخطّ السؤال الخامس في اللعب مع الكمبيوتر',
    descEn: 'Pass Stage 5 in Play vs Computer',
    pts: 20,
    sectionAr: 'الكمبيوتر',
    sectionEn: 'Classic',
  },
  {
    id: 'classic_level10',
    icon: '🥈',
    titleAr: 'فارس المعرفة',
    titleEn: 'Knight of Knowledge',
    descAr: 'الوصول للمستوى العاشر مع الكمبيوتر',
    descEn: 'Reach Stage 10 in Play vs Computer',
    pts: 40,
    sectionAr: 'الكمبيوتر',
    sectionEn: 'Classic',
  },
  {
    id: 'classic_millionaire',
    icon: '👑',
    titleAr: 'بطل تحدي الأبطال',
    titleEn: 'Grand Champion',
    descAr: 'إتمام جميع الأسئلة الـ 100 والفوز بالجائزة الكبرى!',
    descEn: 'Complete all 100 stages and win the grand prize!',
    pts: 100,
    sectionAr: 'الكمبيوتر',
    sectionEn: 'Classic',
  },
  {
    id: 'classic_streak',
    icon: '🔥',
    titleAr: 'سلسلة الإبداع',
    titleEn: 'Brilliance Streak',
    descAr: 'الإجابة على 50 سؤالاً صحيحاً في الكلاسيك',
    descEn: 'Answer 50 questions correctly in Classic mode',
    pts: 35,
    sectionAr: 'الكمبيوتر',
    sectionEn: 'Classic',
  },
  {
    id: 'duel_first_win',
    icon: '⚔️',
    titleAr: 'نجم المبارزة الثنائية',
    titleEn: '1v1 Duel Star',
    descAr: 'حقق أول فوز في تحدي الكود الثنائي',
    descEn: 'Win your first 1v1 PIN Duel match',
    pts: 30,
    sectionAr: 'الثنائي',
    sectionEn: '1v1 Duel',
  },
  {
    id: 'duel_champion',
    icon: '🏅',
    titleAr: 'بطل الكود الرباعي',
    titleEn: 'PIN Code Champion',
    descAr: 'حقق 5 انتصارات في التحدي الثنائي',
    descEn: 'Win 5 matches in 1v1 PIN Duel',
    pts: 60,
    sectionAr: 'الثنائي',
    sectionEn: '1v1 Duel',
  },
  {
    id: 'arena_participant',
    icon: '🌍',
    titleAr: 'سفير الأذكياء حول العالم',
    titleEn: 'Global Quiz Ambassador',
    descAr: 'شارك في تحدي 4 لاعبين حول العالم',
    descEn: 'Participate in the 4-Player Online Arena',
    pts: 25,
    sectionAr: 'الجماعي',
    sectionEn: '4P Arena',
  },
  {
    id: 'arena_winner',
    icon: '🏆',
    titleAr: 'زعيم ساحة الـ 4 لاعبين',
    titleEn: '4-Player Arena Leader',
    descAr: 'احصد المركز الأول في التحدي الجماعي',
    descEn: 'Finish 1st place in the 4-Player Arena',
    pts: 50,
    sectionAr: 'الجماعي',
    sectionEn: '4P Arena',
  },
  {
    id: 'tournament_hero',
    icon: '🌟',
    titleAr: 'متألق بطولة الـ 72 ساعة',
    titleEn: '72-Hour Tournament Hero',
    descAr: 'شارك في جولات البطولة الدورية',
    descEn: 'Compete in the 72-Hour Championship',
    pts: 40,
    sectionAr: 'البطولة',
    sectionEn: 'Tournament',
  },
  {
    id: 'daily_loyal',
    icon: '🎁',
    titleAr: 'هدية الاستمرار اليومي',
    titleEn: 'Daily Loyalty Gift',
    descAr: 'استلام صندوق الهدية اليومي للتشجيع',
    descEn: 'Claim the daily encouragement gift box',
    pts: 15,
    sectionAr: 'الهدايا',
    sectionEn: 'Gifts',
  },
];

interface RewardsState {
  unlockedIds: string[];
  lastDailyGiftAt: number;
  classicCorrectTotal: number;
  duelWins: number;
  arenaMatches: number;
  arenaWins: number;
  tournamentPlayed: number;
}

const STORAGE_KEY = 'millionaire_rewards_state_v1';

class RewardsServiceManager {
  private state: RewardsState = {
    unlockedIds: [],
    lastDailyGiftAt: 0,
    classicCorrectTotal: 0,
    duelWins: 0,
    arenaMatches: 0,
    arenaWins: 0,
    tournamentPlayed: 0,
  };
  private listeners = new Set<() => void>();

  constructor() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        this.state = { ...this.state, ...JSON.parse(raw) };
      }
    } catch {}
  }

  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {}
    this.listeners.forEach((fn) => fn());
  }

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  public getUnlockedIds(): string[] {
    return [...this.state.unlockedIds];
  }

  public getUnlockedCount(): number {
    return this.state.unlockedIds.length;
  }

  public canClaimDailyGift(): boolean {
    return !this.state.lastDailyGiftAt || Date.now() - this.state.lastDailyGiftAt >= 24 * 60 * 60 * 1000;
  }

  public claimDailyGift(): { pts: number; badge: BadgeDefinition } | null {
    if (!this.canClaimDailyGift()) return null;
    this.state.lastDailyGiftAt = Date.now();
    let pts = 30;
    const dailyBadge = BADGE_DEFS.find((b) => b.id === 'daily_loyal')!;
    if (!this.state.unlockedIds.includes('daily_loyal')) {
      this.state.unlockedIds.push('daily_loyal');
      pts += dailyBadge.pts;
    }
    this.save();
    return { pts, badge: dailyBadge };
  }

  private tryUnlock(id: string, newly: NewlyUnlockedReward[]): void {
    if (this.state.unlockedIds.includes(id)) return;
    const badge = BADGE_DEFS.find((b) => b.id === id);
    if (!badge) return;
    this.state.unlockedIds.push(id);
    newly.push({ badge, giftPoints: badge.pts });
  }

  public recordClassicProgress(params: {
    correctCount: number;
    currentLevel: number;
    isVictory: boolean;
    isTournament: boolean;
  }): NewlyUnlockedReward[] {
    const newly: NewlyUnlockedReward[] = [];
    this.state.classicCorrectTotal += 1;
    if (params.isTournament) this.state.tournamentPlayed += 1;
    if (params.currentLevel >= 5) this.tryUnlock('classic_level5', newly);
    if (params.currentLevel >= 10) this.tryUnlock('classic_level10', newly);
    if (params.isVictory) this.tryUnlock('classic_millionaire', newly);
    if (this.state.classicCorrectTotal >= 50) this.tryUnlock('classic_streak', newly);
    if (this.state.tournamentPlayed >= 1) this.tryUnlock('tournament_hero', newly);
    this.save();
    return newly;
  }

  public recordMultiplayerResult(mode: '1v1_friend' | '4player', won: boolean): NewlyUnlockedReward[] {
    const newly: NewlyUnlockedReward[] = [];
    if (mode === '1v1_friend') {
      if (won) this.state.duelWins += 1;
      if (this.state.duelWins >= 1) this.tryUnlock('duel_first_win', newly);
      if (this.state.duelWins >= 5) this.tryUnlock('duel_champion', newly);
    } else {
      this.state.arenaMatches += 1;
      if (won) this.state.arenaWins += 1;
      if (this.state.arenaMatches >= 1) this.tryUnlock('arena_participant', newly);
      if (this.state.arenaWins >= 1) this.tryUnlock('arena_winner', newly);
    }
    this.save();
    return newly;
  }
}

export const rewardsService = new RewardsServiceManager();
