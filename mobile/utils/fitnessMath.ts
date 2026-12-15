import type { ActivityLevel, Gender } from '@/types';

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

/**
 * XP dibutuhkan untuk naik dari level n ke n+1: round(100 * n^1.5)
 */
export function xpRequiredForStep(level: number): number {
  return Math.round(100 * Math.pow(Math.max(1, level), 1.5));
}

export function calculateLevelProgress(totalXp: number) {
  let remaining = Math.max(0, Math.floor(totalXp));
  let level = 1;
  while (true) {
    const needed = xpRequiredForStep(level);
    if (remaining < needed) {
      return {
        level,
        currentLevelXp: remaining,
        nextLevelXpNeeded: needed,
        progressPercent: Math.min(100, Math.round((remaining / needed) * 100)),
      };
    }
    remaining -= needed;
    level += 1;
  }
}

/**
 * BMR Mifflin-St Jeor:
 * Pria: (10 * kg) + (6.25 * cm) - (5 * usia) + 5
 * Wanita: (10 * kg) + (6.25 * cm) - (5 * usia) - 161
 */
export function calculateBmr(weightKg: number, heightCm: number, age: number, gender: Gender): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return Math.round(base + (gender === 'male' ? 5 : -161));
}

/**
 * TDEE = BMR * faktor aktivitas
 */
export function calculateTdee(bmr: number, activityLevel: ActivityLevel): number {
  return Math.round(bmr * (ACTIVITY_MULTIPLIERS[activityLevel] ?? 1.375));
}

/**
 * Target protein pemula (umum: 1.2 - 1.6 g/kg BB, fokus otot: 1.4 - 1.8 g/kg BB)
 */
export function calculateProteinRange(
  weightKg: number,
  goal: 'general' | 'muscle' = 'general'
) {
  const w = Math.max(30, weightKg);
  if (goal === 'muscle') {
    return {
      min: Math.round(w * 1.4),
      recommended: Math.round(w * 1.6),
      max: Math.round(w * 1.8),
    };
  }
  return {
    min: Math.round(w * 1.2),
    recommended: Math.round(w * 1.4),
    max: Math.round(w * 1.6),
  };
}

/**
 * 1RM Epley = beban * (1 + reps / 30)
 */
export function calculateEpley1RM(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weightKg * 10) / 10;
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

/**
 * Total Volume = set * reps * beban (kg)
 */
export function calculateTotalVolume(sets: number, reps: number, weightKg: number): number {
  if (sets <= 0 || reps <= 0 || weightKg < 0) return 0;
  return Math.round(sets * reps * weightKg * 10) / 10;
}
