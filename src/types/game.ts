export type Language = 'ar' | 'en';

export type GameMode = 'classic' | 'multiplayer4';

export type GameStatus =
  | 'lobby'
  | 'playing'
  | 'selected'
  | 'revealed'
  | 'victory'
  | 'gameover'
  | 'walkaway';

export interface Question {
  id: string;
  level: number;
  category: string;
  topic?: string;
  questionAr: string;
  questionEn: string;
  optionsAr: string[];
  optionsEn: string[];
  correctIndex: number;
  explanationAr?: string;
  explanationEn?: string;
}

export interface LifelinesState {
  fiftyFifty: boolean;
  askAudience: boolean;
  phoneFriend: boolean;
  switchQuestion: boolean;
}

export interface AudienceVoteResult {
  percentages: [number, number, number, number];
}

export interface PhoneFriendResult {
  friendName: string;
  avatar: string;
  confidence: number;
  suggestedIndex: number;
  messageAr: string;
  messageEn: string;
}

export interface UserProfile {
  name: string;
  avatar: string;
  gender: 'male' | 'female';
  birthDate: string;
  country: string;
}

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'المتسابق الذهبي',
  avatar: '👑',
  gender: 'male',
  birthDate: '2000-01-01',
  country: '🇸🇦 السعودية',
};
