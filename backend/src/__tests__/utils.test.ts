import { describe, expect, it } from 'vitest';
import {
  calculateBmr,
  calculateDailyProteinTarget,
  calculateEpley1RM,
  calculateTdee,
  calculateTotalVolume,
  evaluateMuscleRecovery,
  generateBeginnerRoutine,
} from '../utils/fitnessMath.js';
import { computeNextReview } from '../utils/spacedRepetition.js';
import {
  computeRecoveredHearts,
  HEART_RECOVERY_MS,
  MAX_HEARTS,
  updateStreakOnActivity,
} from '../utils/streakHearts.js';
import {
  calculateLessonXp,
  calculateLevelProgress,
  xpRequiredForStep,
} from '../utils/xpLevel.js';
import { gradeQuestionAnswer } from '../services/questionGrader.js';

describe('XP & Level Computation', () => {
  it('computes xpForLevel(n) = round(100 * n^1.5)', () => {
    expect(xpRequiredForStep(1)).toBe(100);
    expect(xpRequiredForStep(2)).toBe(283);
    expect(xpRequiredForStep(3)).toBe(520);
  });

  it('calculates level and progress percent accurately', () => {
    expect(calculateLevelProgress(0)).toEqual({
      level: 1,
      totalXp: 0,
      currentLevelXp: 0,
      nextLevelXpNeeded: 100,
      progressPercent: 0,
    });
    expect(calculateLevelProgress(100).level).toBe(2);
    expect(calculateLevelProgress(241).level).toBe(2);
    expect(calculateLevelProgress(383).level).toBe(3);
  });

  it('calculates lesson XP with accuracy, perfect, and streak bonuses', () => {
    const perfect = calculateLessonXp({
      baseXp: 20,
      correctCount: 6,
      totalQuestions: 6,
      streakCount: 3,
    });
    expect(perfect.accuracyBonus).toBe(10);
    expect(perfect.perfectBonus).toBe(10);
    expect(perfect.streakBonus).toBe(6);
    expect(perfect.totalEarned).toBe(46);
    expect(perfect.stars).toBe(3);

    const partial = calculateLessonXp({
      baseXp: 20,
      correctCount: 4,
      totalQuestions: 6,
      streakCount: 0,
    });
    expect(partial.perfectBonus).toBe(0);
    expect(partial.stars).toBe(1);
  });
});

describe('Streak & Hearts Recovery', () => {
  it('recovers 1 heart per 30 minutes up to 5 max', () => {
    const t0 = new Date('2026-01-01T10:00:00Z');
    const after45Min = new Date(t0.getTime() + 45 * 60 * 1000);
    const res1 = computeRecoveredHearts(2, t0, after45Min);
    expect(res1.hearts).toBe(3);
    expect(res1.nextHeartInSeconds).toBe(900);

    const after3Hours = new Date(t0.getTime() + 6 * HEART_RECOVERY_MS);
    const res2 = computeRecoveredHearts(1, t0, after3Hours);
    expect(res2.hearts).toBe(MAX_HEARTS);
    expect(res2.nextHeartInSeconds).toBe(0);
  });

  it('updates streak based on calendar day difference', () => {
    const day1 = new Date('2026-05-01T08:00:00Z');
    const s1 = updateStreakOnActivity(0, null, day1);
    expect(s1.streakCount).toBe(1);

    const sameDay = new Date('2026-05-01T14:00:00Z');
    const sSame = updateStreakOnActivity(s1.streakCount, s1.lastActivityDate, sameDay);
    expect(sSame.streakCount).toBe(1);

    const nextDay = new Date('2026-05-02T08:00:00Z');
    const sNext = updateStreakOnActivity(sSame.streakCount, sSame.lastActivityDate, nextDay);
    expect(sNext.streakCount).toBe(2);

    const skippedTwoDays = new Date('2026-05-05T08:00:00Z');
    const sReset = updateStreakOnActivity(sNext.streakCount, sNext.lastActivityDate, skippedTwoDays);
    expect(sReset.streakCount).toBe(1);
  });
});

describe('Fitness Math & Calculators', () => {
  it('computes Mifflin-St Jeor BMR and TDEE', () => {
    const bmrMale = calculateBmr({ weightKg: 70, heightCm: 175, age: 25, gender: 'male' });
    expect(bmrMale).toBe(1674);
    expect(calculateTdee(bmrMale, 'moderate')).toBe(Math.round(1674 * 1.55));

    const bmrFemale = calculateBmr({ weightKg: 55, heightCm: 160, age: 25, gender: 'female' });
    expect(bmrFemale).toBe(1264);
  });

  it('computes beginner protein target, Epley 1RM, and total volume', () => {
    const protein = calculateDailyProteinTarget(60, 'general');
    expect(protein).toEqual({ minGrams: 72, recommendedGrams: 84, maxGrams: 96 });
    expect(calculateEpley1RM(50, 10)).toBe(66.7);
    expect(calculateTotalVolume(3, 10, 20)).toBe(600);
  });

  it('evaluates muscle recovery status from elapsed hours', () => {
    const now = new Date('2026-05-10T12:00:00Z');
    const twelveHoursAgo = new Date(now.getTime() - 12 * 3600 * 1000);
    expect(evaluateMuscleRecovery(twelveHoursAgo, 48, now).status).toBe('lelah');

    const thirtyHoursAgo = new Date(now.getTime() - 30 * 3600 * 1000);
    expect(evaluateMuscleRecovery(thirtyHoursAgo, 48, now).status).toBe('hampir_pulih');

    const fiftyHoursAgo = new Date(now.getTime() - 50 * 3600 * 1000);
    expect(evaluateMuscleRecovery(fiftyHoursAgo, 48, now).status).toBe('siap');
  });

  it('generates Full Body for 2-3 days and Upper/Lower for 4 days', () => {
    const fb = generateBeginnerRoutine(3, 'bugar');
    expect(fb.splitType).toBe('Full Body');
    expect(fb.sessions).toHaveLength(3);

    const ul = generateBeginnerRoutine(4, 'kekuatan');
    expect(ul.splitType).toBe('Upper / Lower');
    expect(ul.sessions).toHaveLength(4);
  });
});

describe('Spaced Repetition & Question Grader', () => {
  it('promotes on correct and resets to box 1 on wrong', () => {
    const now = new Date('2026-05-10T00:00:00Z');
    const promoted = computeNextReview(2, 1, true, now);
    expect(promoted.box).toBe(3);
    expect(promoted.wrongCount).toBe(1);

    const demoted = computeNextReview(4, 1, false, now);
    expect(demoted.box).toBe(1);
    expect(demoted.wrongCount).toBe(2);
  });

  it('grades all 5 question types accurately', () => {
    expect(gradeQuestionAnswer('multiple_choice', { correctIndex: 1 }, { selectedIndex: 1 })).toBe(true);
    expect(gradeQuestionAnswer('true_false_myth', { isTrue: false }, { isTrue: false })).toBe(true);
    expect(gradeQuestionAnswer('tap_muscle', { targetSlugs: ['dada', 'bahu'] }, { muscleSlug: 'dada' })).toBe(true);
    expect(gradeQuestionAnswer('order_steps', { correctIds: ['s1', 's2', 's3'] }, { orderedIds: ['s1', 's2', 's3'] })).toBe(true);
    expect(gradeQuestionAnswer('match_pairs', { pairs: { l1: 'r1', l2: 'r2' } }, { pairs: { l1: 'r1', l2: 'r2' } })).toBe(true);
  });
});
