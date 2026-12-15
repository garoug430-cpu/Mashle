/**
 * Spaced Repetition sederhana berbasis sistem Leitner (kotak 1..5).
 * Interval pengulangan:
 * - Box 1: 4 jam (soal baru salah / sering salah)
 * - Box 2: 1 hari
 * - Box 3: 3 hari
 * - Box 4: 7 hari
 * - Box 5: 14 hari
 */

const BOX_INTERVAL_HOURS: Record<number, number> = {
  1: 4,
  2: 24,
  3: 72,
  4: 168,
  5: 336,
};

export interface ReviewScheduleResult {
  box: number;
  wrongCount: number;
  nextReviewAt: Date;
}

export function computeNextReview(
  currentBox: number,
  currentWrongCount: number,
  isCorrect: boolean,
  now: Date = new Date()
): ReviewScheduleResult {
  const safeBox = Math.max(1, Math.min(5, currentBox || 1));

  if (isCorrect) {
    const nextBox = Math.min(5, safeBox + 1);
    const hours = BOX_INTERVAL_HOURS[nextBox] ?? 24;
    return {
      box: nextBox,
      wrongCount: currentWrongCount,
      nextReviewAt: new Date(now.getTime() + hours * 60 * 60 * 1000),
    };
  }

  // Salah: turun kembali ke Box 1 agar diulang lebih cepat
  const hours = BOX_INTERVAL_HOURS[1] ?? 4;
  return {
    box: 1,
    wrongCount: currentWrongCount + 1,
    nextReviewAt: new Date(now.getTime() + hours * 60 * 60 * 1000),
  };
}
