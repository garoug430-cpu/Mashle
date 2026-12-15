import type { DbClient } from '../db/pool.js';
import type { ActivityLevel, Gender, SafeUser, UserPreferences } from '../types/index.js';
import { computeRecoveredHearts, effectiveStreak } from '../utils/streakHearts.js';
import { calculateLevelProgress } from '../utils/xpLevel.js';

export interface UserRow {
  [column: string]: unknown;
  id: number;
  name: string;
  email: string;
  password_hash: string;
  weight_kg: number;
  height_cm: number;
  age: number;
  gender: Gender;
  activity_level: ActivityLevel;
  xp: number;
  level: number;
  streak_count: number;
  last_activity_date: string | Date | null;
  hearts: number;
  hearts_updated_at: string | Date;
  preferences: UserPreferences;
  created_at: string | Date;
}

function formatDateYmd(val: string | Date | null): string | null {
  if (!val) return null;
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return String(val).slice(0, 10);
}

export async function syncAndFormatUser(db: DbClient, row: UserRow): Promise<SafeUser> {
  const now = new Date();
  const heartsUpdatedAt =
    row.hearts_updated_at instanceof Date ? row.hearts_updated_at : new Date(row.hearts_updated_at);
  const recovered = computeRecoveredHearts(row.hearts, heartsUpdatedAt, now);
  const levelInfo = calculateLevelProgress(row.xp);
  const lastActivityDate = formatDateYmd(row.last_activity_date);
  const currentStreak = effectiveStreak(row.streak_count, lastActivityDate, now);

  if (recovered.hearts !== row.hearts || levelInfo.level !== row.level) {
    await db.query(
      `UPDATE users SET hearts = $1, hearts_updated_at = $2, level = $3 WHERE id = $4`,
      [recovered.hearts, recovered.heartsUpdatedAt.toISOString(), levelInfo.level, row.id]
    );
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    weightKg: Number(row.weight_kg),
    heightCm: Number(row.height_cm),
    age: Number(row.age),
    gender: row.gender,
    activityLevel: row.activity_level,
    xp: Number(row.xp),
    level: levelInfo.level,
    streakCount: currentStreak,
    lastActivityDate,
    hearts: recovered.hearts,
    heartsUpdatedAt: recovered.heartsUpdatedAt.toISOString(),
    nextHeartInSeconds: recovered.nextHeartInSeconds,
    preferences: {
      darkMode: Boolean(row.preferences?.darkMode),
      soundEnabled: row.preferences?.soundEnabled !== false,
      hapticsEnabled: row.preferences?.hapticsEnabled !== false,
    },
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}
