/**
 * Perhitungan Level & XP untuk MASHLE.
 * Rumus XP kumulatif untuk mencapai level n (n >= 1):
 * - Level 1 dimulai dari 0 XP
 * - Total XP yang dibutuhkan untuk naik ke level n+1: round(100 * n^1.5)
 *   Contoh:
 *   - Level 1 -> 2 butuh 100 XP (total 100)
 *   - Level 2 -> 3 butuh round(100 * 2^1.5) = 283 XP (total 383)
 *   - Level 3 -> 4 butuh round(100 * 3^1.5) = 520 XP (total 903)
 */

export function xpRequiredForStep(level: number): number {
  if (level < 1) return 100;
  return Math.round(100 * Math.pow(level, 1.5));
}

export function totalXpForLevel(targetLevel: number): number {
  if (targetLevel <= 1) return 0;
  let total = 0;
  for (let lvl = 1; lvl < targetLevel; lvl++) {
    total += xpRequiredForStep(lvl);
  }
  return total;
}

export interface LevelProgress {
  level: number;
  totalXp: number;
  currentLevelXp: number;
  nextLevelXpNeeded: number;
  progressPercent: number;
}

export function calculateLevelProgress(totalXp: number): LevelProgress {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  let remaining = safeXp;

  while (true) {
    const needed = xpRequiredForStep(level);
    if (remaining < needed) {
      const progressPercent = needed > 0 ? Math.min(100, Math.round((remaining / needed) * 100)) : 0;
      return {
        level,
        totalXp: safeXp,
        currentLevelXp: remaining,
        nextLevelXpNeeded: needed,
        progressPercent,
      };
    }
    remaining -= needed;
    level += 1;
  }
}

export interface LessonXpInput {
  baseXp: number;
  correctCount: number;
  totalQuestions: number;
  streakCount: number;
}

export interface LessonXpBreakdown {
  baseXp: number;
  accuracyBonus: number;
  perfectBonus: number;
  streakBonus: number;
  totalEarned: number;
  accuracyPercent: number;
  stars: number;
}

/**
 * Rumus XP per Lesson:
 * - baseXp: XP dasar level (default 20)
 * - accuracyBonus: round(baseXp * 0.5 * (correct / total))
 * - perfectBonus: +10 XP jika 100% benar
 * - streakBonus: min(streakCount, 7) * 2 XP (maks +14 XP)
 * - Bintang: 100% -> 3 bintang, >= 70% -> 2 bintang, >= 40% -> 1 bintang, < 40% -> 0 bintang
 */
export function calculateLessonXp(input: LessonXpInput): LessonXpBreakdown {
  const total = Math.max(1, input.totalQuestions);
  const correct = Math.max(0, Math.min(input.correctCount, total));
  const ratio = correct / total;
  const accuracyPercent = Math.round(ratio * 100);

  const baseXp = Math.max(0, input.baseXp);
  const accuracyBonus = Math.round(baseXp * 0.5 * ratio);
  const perfectBonus = correct === total ? 10 : 0;
  const streakBonus = Math.min(Math.max(0, input.streakCount), 7) * 2;

  let stars = 0;
  if (accuracyPercent === 100) stars = 3;
  else if (accuracyPercent >= 70) stars = 2;
  else if (accuracyPercent >= 40) stars = 1;

  return {
    baseXp,
    accuracyBonus,
    perfectBonus,
    streakBonus,
    totalEarned: baseXp + accuracyBonus + perfectBonus + streakBonus,
    accuracyPercent,
    stars,
  };
}
