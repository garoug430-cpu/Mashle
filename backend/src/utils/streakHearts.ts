/**
 * Logika Streak & Nyawa (Hearts) berbasis timestamp server agar tidak bisa dicurangi.
 * - Maksimal nyawa: 5
 * - Pemulihan: +1 nyawa per 30 menit (1.800.000 ms) sejak hearts_updated_at
 */

export const MAX_HEARTS = 5;
export const HEART_RECOVERY_MS = 30 * 60 * 1000; // 30 menit

export interface HeartsState {
  hearts: number;
  heartsUpdatedAt: Date;
  nextHeartInSeconds: number;
}

export function computeRecoveredHearts(
  storedHearts: number,
  heartsUpdatedAt: Date,
  now: Date = new Date()
): HeartsState {
  const clamped = Math.max(0, Math.min(MAX_HEARTS, Math.floor(storedHearts)));
  if (clamped >= MAX_HEARTS) {
    return {
      hearts: MAX_HEARTS,
      heartsUpdatedAt: now,
      nextHeartInSeconds: 0,
    };
  }

  const elapsedMs = Math.max(0, now.getTime() - heartsUpdatedAt.getTime());
  const recoveredCount = Math.floor(elapsedMs / HEART_RECOVERY_MS);
  const newHearts = Math.min(MAX_HEARTS, clamped + recoveredCount);

  if (newHearts >= MAX_HEARTS) {
    return {
      hearts: MAX_HEARTS,
      heartsUpdatedAt: now,
      nextHeartInSeconds: 0,
    };
  }

  const newUpdatedAt = new Date(heartsUpdatedAt.getTime() + recoveredCount * HEART_RECOVERY_MS);
  const msIntoCurrentCycle = now.getTime() - newUpdatedAt.getTime();
  const nextHeartInSeconds = Math.max(
    1,
    Math.ceil((HEART_RECOVERY_MS - msIntoCurrentCycle) / 1000)
  );

  return {
    hearts: newHearts,
    heartsUpdatedAt: newUpdatedAt,
    nextHeartInSeconds,
  };
}

/**
 * Mengubah Date menjadi string YYYY-MM-DD pada zona waktu Asia/Jakarta (UTC+7)
 * sehingga reset streak terasa natural bagi pengguna di Indonesia.
 */
export function toWibDateString(date: Date): string {
  const wibOffsetMs = 7 * 60 * 60 * 1000;
  const wibDate = new Date(date.getTime() + wibOffsetMs);
  return wibDate.toISOString().slice(0, 10);
}

export function diffCalendarDays(earlierYmd: string, laterYmd: string): number {
  const a = Date.parse(`${earlierYmd}T00:00:00Z`);
  const b = Date.parse(`${laterYmd}T00:00:00Z`);
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

export interface StreakUpdateResult {
  streakCount: number;
  lastActivityDate: string;
  incremented: boolean;
}

/**
 * Menghitung streak baru saat pengguna menyelesaikan aktivitas hari ini:
 * - Belum pernah beraktivitas -> streak = 1
 * - Hari sama (diff === 0) -> streak tetap
 * - Kemarin (diff === 1) -> streak + 1
 * - Lewat > 1 hari -> reset streak = 1
 */
export function updateStreakOnActivity(
  currentStreak: number,
  lastActivityDate: string | null,
  now: Date = new Date()
): StreakUpdateResult {
  const today = toWibDateString(now);

  if (!lastActivityDate) {
    return {
      streakCount: 1,
      lastActivityDate: today,
      incremented: true,
    };
  }

  const normalizedLast = lastActivityDate.slice(0, 10);
  const diff = diffCalendarDays(normalizedLast, today);

  if (diff <= 0) {
    return {
      streakCount: Math.max(1, currentStreak),
      lastActivityDate: today,
      incremented: false,
    };
  }

  if (diff === 1) {
    return {
      streakCount: Math.max(0, currentStreak) + 1,
      lastActivityDate: today,
      incremented: true,
    };
  }

  return {
    streakCount: 1,
    lastActivityDate: today,
    incremented: true,
  };
}

/**
 * Untuk pembacaan profil/status: jika pengguna sudah melewatkan > 1 hari,
 * streak yang ditampilkan menjadi 0 sampai mereka beraktivitas lagi.
 */
export function effectiveStreak(
  storedStreak: number,
  lastActivityDate: string | null,
  now: Date = new Date()
): number {
  if (!lastActivityDate || storedStreak <= 0) return 0;
  const today = toWibDateString(now);
  const diff = diffCalendarDays(lastActivityDate.slice(0, 10), today);
  return diff > 1 ? 0 : storedStreak;
}
