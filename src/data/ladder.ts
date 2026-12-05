import { Language } from '../types/game';

export interface LadderStep {
  step: number;
  amount: number;
  isMilestone: boolean;
}

const RAW_AMOUNTS: number[] = [
  100, 200, 300, 400, 500, 600, 700, 800, 900, 1000,
  1250, 1500, 1750, 2000, 2500, 3000, 3500, 4000, 4500, 5000,
  6000, 7000, 8000, 9000, 10000, 11500, 13000, 14500, 16000, 18000,
  20000, 22500, 25000, 27500, 30000, 33000, 36000, 39000, 42000, 45000,
  50000, 55000, 60000, 65000, 70000, 75000, 80000, 85000, 90000, 100000,
  110000, 120000, 130000, 140000, 150000, 160000, 170000, 180000, 190000, 200000,
  215000, 230000, 245000, 260000, 275000, 290000, 305000, 320000, 335000, 350000,
  370000, 390000, 410000, 430000, 450000, 470000, 490000, 510000, 530000, 550000,
  575000, 600000, 625000, 650000, 675000, 700000, 725000, 750000, 775000, 800000,
  820000, 840000, 860000, 880000, 900000, 920000, 940000, 960000, 980000, 1000000,
];

export const LADDER: LadderStep[] = RAW_AMOUNTS.map((amount, idx) => ({
  step: idx + 1,
  amount,
  isMilestone: (idx + 1) % 10 === 0 || idx + 1 === 100,
}));

export const MAX_LADDER_STEP = LADDER.length;

export function formatCurrency(amount: number, lang: Language = 'ar'): string {
  const formatted = amount.toLocaleString('en-US');
  return lang === 'ar' ? `${formatted} ريال` : `$${formatted}`;
}
