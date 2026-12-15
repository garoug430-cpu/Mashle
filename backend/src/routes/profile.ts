import { Router } from 'express';
import type { DbClient } from '../db/pool.js';
import { createAuthMiddleware } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { syncAndFormatUser, type UserRow } from '../services/userService.js';
import {
  calculateBmr,
  calculateDailyProteinTarget,
  calculateTdee,
} from '../utils/fitnessMath.js';
import { toWibDateString } from '../utils/streakHearts.js';
import { calculateLevelProgress } from '../utils/xpLevel.js';

export function createProfileRouter(db: DbClient, jwtSecret: string): Router {
  const router = Router();
  const requireAuth = createAuthMiddleware(jwtSecret);

  // GET /leaderboard/weekly - peringkat XP 7 hari terakhir
  router.get('/leaderboard/weekly', requireAuth, async (req, res, next) => {
    try {
      const boardRes = await db.query<{
        id: number;
        name: string;
        level: number;
        streak_count: number;
        total_xp: number;
        weekly_xp: string;
      }>(
        `SELECT u.id, u.name, u.level, u.streak_count, u.xp AS total_xp,
                COALESCE(SUM(xl.amount) FILTER (WHERE xl.created_at >= NOW() - INTERVAL '7 days'), 0)::text AS weekly_xp
         FROM users u
         LEFT JOIN xp_logs xl ON xl.user_id = u.id
         GROUP BY u.id
         ORDER BY COALESCE(SUM(xl.amount) FILTER (WHERE xl.created_at >= NOW() - INTERVAL '7 days'), 0) DESC,
                  u.xp DESC
         LIMIT 25`
      );

      const leaderboard = boardRes.rows.map((row, idx) => ({
        rank: idx + 1,
        userId: row.id,
        name: row.name,
        level: row.level,
        streakCount: row.streak_count,
        totalXp: Number(row.total_xp),
        weeklyXp: Number(row.weekly_xp),
        isCurrentUser: row.id === req.userId,
      }));

      const currentUserRank = leaderboard.find((e) => e.isCurrentUser)?.rank ?? null;

      res.json({
        leaderboard,
        currentUserRank,
      });
    } catch (err) {
      next(err);
    }
  });

  // GET /profile/stats - statistik, badge, grafik XP 7 hari, kalkulasi tubuh
  router.get('/profile/stats', requireAuth, async (req, res, next) => {
    try {
      const userId = req.userId!;
      const userRes = await db.query<UserRow>(`SELECT * FROM users WHERE id = $1`, [userId]);
      const userRow = userRes.rows[0];
      if (!userRow) {
        throw new AppError(404, 'USER_NOT_FOUND', 'Pengguna tidak ditemukan.');
      }

      const user = await syncAndFormatUser(db, userRow);
      const levelProgress = calculateLevelProgress(user.xp);

      const [completedRes, totalLevelsRes, workoutsRes, badgesRes, xpLogsRes] = await Promise.all([
        db.query<{ count: string }>(
          `SELECT COUNT(*)::text AS count FROM user_progress WHERE user_id = $1 AND completed = TRUE`,
          [userId]
        ),
        db.query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM levels`),
        db.query<{ count: string }>(
          `SELECT COUNT(*)::text AS count FROM workout_logs WHERE user_id = $1`,
          [userId]
        ),
        db.query<{
          id: number;
          slug: string;
          title: string;
          description: string;
          icon: string;
          earned_at: string | null;
        }>(
          `SELECT b.id, b.slug, b.title, b.description, b.icon, ub.earned_at
           FROM badges b
           LEFT JOIN user_badges ub ON ub.badge_id = b.id AND ub.user_id = $1
           ORDER BY b.id ASC`,
          [userId]
        ),
        db.query<{ amount: number; created_at: string | Date }>(
          `SELECT amount, created_at
           FROM xp_logs
           WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '7 days'`,
          [userId]
        ),
      ]);

      // Buat 7 hari terakhir (WIB) untuk grafik XP
      const now = new Date();
      const dayLabels = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
      const dailyTotals = new Map<string, number>();
      for (const row of xpLogsRes.rows) {
        const dt = row.created_at instanceof Date ? row.created_at : new Date(row.created_at);
        const ymd = toWibDateString(dt);
        dailyTotals.set(ymd, (dailyTotals.get(ymd) ?? 0) + Number(row.amount));
      }

      const xpChart7Days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const ymd = toWibDateString(d);
        const wibDate = new Date(d.getTime() + 7 * 60 * 60 * 1000);
        xpChart7Days.push({
          date: ymd,
          label: dayLabels[wibDate.getUTCDay()] ?? '',
          xp: dailyTotals.get(ymd) ?? 0,
        });
      }

      const bmr = calculateBmr({
        weightKg: user.weightKg,
        heightCm: user.heightCm,
        age: user.age,
        gender: user.gender,
      });
      const tdee = calculateTdee(bmr, user.activityLevel);
      const proteinTarget = calculateDailyProteinTarget(user.weightKg, 'general');

      res.json({
        user,
        levelProgress,
        summary: {
          levelsCompleted: Number(completedRes.rows[0]?.count ?? '0'),
          totalLevels: Number(totalLevelsRes.rows[0]?.count ?? '0'),
          workoutsLogged: Number(workoutsRes.rows[0]?.count ?? '0'),
          badgesEarned: badgesRes.rows.filter((b) => b.earned_at !== null).length,
          totalBadges: badgesRes.rows.length,
        },
        bodyMetrics: {
          bmr,
          tdee,
          proteinTarget,
        },
        xpChart7Days,
        badges: badgesRes.rows.map((b) => ({
          id: b.id,
          slug: b.slug,
          title: b.title,
          description: b.description,
          icon: b.icon,
          earned: b.earned_at !== null,
          earnedAt: b.earned_at,
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
