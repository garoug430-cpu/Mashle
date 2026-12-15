import { Router } from 'express';
import { z } from 'zod';
import type { DbClient } from '../db/pool.js';
import { createAuthMiddleware } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { evaluateAndAwardBadges } from '../services/badgeService.js';
import { gradeQuestionAnswer } from '../services/questionGrader.js';
import { syncAndFormatUser, type UserRow } from '../services/userService.js';
import type { QuestionType } from '../types/index.js';
import { computeNextReview } from '../utils/spacedRepetition.js';
import { computeRecoveredHearts, updateStreakOnActivity } from '../utils/streakHearts.js';
import { calculateLessonXp, calculateLevelProgress } from '../utils/xpLevel.js';

const completeLevelSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.coerce.number().int().positive(),
        userAnswer: z.unknown(),
      })
    )
    .min(1, 'Minimal 1 jawaban diperlukan'),
});

const submitReviewSchema = z.object({
  questionId: z.coerce.number().int().positive(),
  userAnswer: z.unknown(),
});

export function createLearningRouter(db: DbClient, jwtSecret: string): Router {
  const router = Router();
  const requireAuth = createAuthMiddleware(jwtSecret);

  // GET /units - daftar seluruh unit beserta level & status progres pengguna
  router.get('/units', requireAuth, async (req, res, next) => {
    try {
      const unitsRes = await db.query<{
        id: number;
        order_index: number;
        title: string;
        description: string;
        color: string;
        icon: string;
      }>(`SELECT id, order_index, title, description, color, icon FROM units ORDER BY order_index ASC`);

      const levelsRes = await db.query<{
        id: number;
        unit_id: number;
        order_index: number;
        title: string;
        xp_reward: number;
        icon: string;
        completed: boolean | null;
        stars: number | null;
        best_accuracy: number | null;
      }>(
        `SELECT l.id, l.unit_id, l.order_index, l.title, l.xp_reward, l.icon,
                up.completed, up.stars, up.best_accuracy
         FROM levels l
         LEFT JOIN user_progress up ON up.level_id = l.id AND up.user_id = $1
         ORDER BY l.unit_id ASC, l.order_index ASC`,
        [req.userId]
      );

      // Hitung unlock status secara berurutan dari Unit 1 Level 1
      const orderedLevels = [...levelsRes.rows];
      const unitOrderMap = new Map(unitsRes.rows.map((u) => [u.id, u.order_index]));
      orderedLevels.sort((a, b) => {
        const ua = unitOrderMap.get(a.unit_id) ?? 0;
        const ub = unitOrderMap.get(b.unit_id) ?? 0;
        if (ua !== ub) return ua - ub;
        return a.order_index - b.order_index;
      });

      const statusMap = new Map<number, 'completed' | 'active' | 'locked'>();
      let foundActive = false;
      for (const lvl of orderedLevels) {
        if (lvl.completed) {
          statusMap.set(lvl.id, 'completed');
        } else if (!foundActive) {
          statusMap.set(lvl.id, 'active');
          foundActive = true;
        } else {
          statusMap.set(lvl.id, 'locked');
        }
      }

      const units = unitsRes.rows.map((u) => ({
        id: u.id,
        orderIndex: u.order_index,
        title: u.title,
        description: u.description,
        color: u.color,
        icon: u.icon,
        levels: orderedLevels
          .filter((l) => l.unit_id === u.id)
          .map((l) => ({
            id: l.id,
            unitId: l.unit_id,
            orderIndex: l.order_index,
            title: l.title,
            xpReward: l.xp_reward,
            icon: l.icon,
            completed: Boolean(l.completed),
            stars: Number(l.stars ?? 0),
            bestAccuracy: Number(l.best_accuracy ?? 0),
            status: statusMap.get(l.id) ?? 'locked',
          })),
      }));

      res.json({ units });
    } catch (err) {
      next(err);
    }
  });

  // GET /levels/:id/questions
  router.get('/levels/:id/questions', requireAuth, async (req, res, next) => {
    try {
      const levelId = Number(req.params.id);
      if (!Number.isInteger(levelId) || levelId <= 0) {
        throw new AppError(400, 'INVALID_LEVEL_ID', 'ID level tidak valid.');
      }

      const levelRes = await db.query<{
        id: number;
        unit_id: number;
        title: string;
        xp_reward: number;
        unit_title: string;
        unit_color: string;
      }>(
        `SELECT l.id, l.unit_id, l.title, l.xp_reward, u.title AS unit_title, u.color AS unit_color
         FROM levels l
         JOIN units u ON u.id = l.unit_id
         WHERE l.id = $1`,
        [levelId]
      );
      const level = levelRes.rows[0];
      if (!level) {
        throw new AppError(404, 'LEVEL_NOT_FOUND', 'Level tidak ditemukan.');
      }

      const qRes = await db.query<{
        id: number;
        order_index: number;
        type: QuestionType;
        intro_title: string | null;
        intro_body: string | null;
        prompt: string;
        payload: Record<string, unknown>;
        answer: Record<string, unknown>;
        explanation: string;
      }>(
        `SELECT id, order_index, type, intro_title, intro_body, prompt, payload, answer, explanation
         FROM questions
         WHERE level_id = $1
         ORDER BY order_index ASC`,
        [levelId]
      );

      res.json({
        level: {
          id: level.id,
          unitId: level.unit_id,
          title: level.title,
          xpReward: level.xp_reward,
          unitTitle: level.unit_title,
          unitColor: level.unit_color,
        },
        questions: qRes.rows.map((q) => ({
          id: q.id,
          orderIndex: q.order_index,
          type: q.type,
          introTitle: q.intro_title,
          introBody: q.intro_body,
          prompt: q.prompt,
          payload: q.payload,
          answer: q.answer,
          explanation: q.explanation,
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  // POST /levels/:id/complete - verifikasi jawaban & hitung XP/streak/nyawa di server
  router.post('/levels/:id/complete', requireAuth, async (req, res, next) => {
    try {
      const levelId = Number(req.params.id);
      if (!Number.isInteger(levelId) || levelId <= 0) {
        throw new AppError(400, 'INVALID_LEVEL_ID', 'ID level tidak valid.');
      }

      const body = completeLevelSchema.parse(req.body);
      const userId = req.userId!;

      const result = await db.transaction(async (tx) => {
        const userRes = await tx.query<UserRow>(`SELECT * FROM users WHERE id = $1`, [userId]);
        const userRow = userRes.rows[0];
        if (!userRow) {
          throw new AppError(404, 'USER_NOT_FOUND', 'Pengguna tidak ditemukan.');
        }

        const now = new Date();
        const heartsUpdatedAt =
          userRow.hearts_updated_at instanceof Date
            ? userRow.hearts_updated_at
            : new Date(userRow.hearts_updated_at);
        const currentHeartsState = computeRecoveredHearts(userRow.hearts, heartsUpdatedAt, now);

        const levelRes = await tx.query<{ id: number; xp_reward: number; title: string }>(
          `SELECT id, xp_reward, title FROM levels WHERE id = $1`,
          [levelId]
        );
        const level = levelRes.rows[0];
        if (!level) {
          throw new AppError(404, 'LEVEL_NOT_FOUND', 'Level tidak ditemukan.');
        }

        const questionsRes = await tx.query<{
          id: number;
          type: QuestionType;
          answer: Record<string, unknown>;
        }>(`SELECT id, type, answer FROM questions WHERE level_id = $1`, [levelId]);

        const qMap = new Map(questionsRes.rows.map((q) => [q.id, q]));
        if (qMap.size === 0) {
          throw new AppError(400, 'LEVEL_EMPTY', 'Level ini belum memiliki soal.');
        }

        let correctCount = 0;
        let wrongCount = 0;
        const gradedResults: Array<{ questionId: number; isCorrect: boolean }> = [];

        for (const item of body.answers) {
          const question = qMap.get(item.questionId);
          if (!question) {
            throw new AppError(400, 'INVALID_QUESTION', `Soal ${item.questionId} tidak termasuk level ini.`);
          }
          const isCorrect = gradeQuestionAnswer(question.type, question.answer, item.userAnswer);
          if (isCorrect) correctCount += 1;
          else wrongCount += 1;
          gradedResults.push({ questionId: question.id, isCorrect });

          // Update spaced repetition review untuk tiap soal
          const existingRev = await tx.query<{ box: number; wrong_count: number }>(
            `SELECT box, wrong_count FROM question_reviews WHERE user_id = $1 AND question_id = $2`,
            [userId, question.id]
          );
          const revState = computeNextReview(
            existingRev.rows[0]?.box ?? 1,
            existingRev.rows[0]?.wrong_count ?? 0,
            isCorrect,
            now
          );

          await tx.query(
            `INSERT INTO question_reviews (user_id, question_id, box, wrong_count, next_review_at, last_reviewed_at)
             VALUES ($1, $2, $3, $4, $5, $6)
             ON CONFLICT (user_id, question_id) DO UPDATE SET
               box = EXCLUDED.box,
               wrong_count = EXCLUDED.wrong_count,
               next_review_at = EXCLUDED.next_review_at,
               last_reviewed_at = EXCLUDED.last_reviewed_at`,
            [userId, question.id, revState.box, revState.wrongCount, revState.nextReviewAt.toISOString(), now.toISOString()]
          );
        }

        // Hitung nyawa tersisa (maksimal berkurang sesuai salah, tidak di bawah 0)
        const nextHearts = Math.max(0, currentHeartsState.hearts - wrongCount);
        const nextHeartsUpdatedAt =
          nextHearts < currentHeartsState.hearts && currentHeartsState.hearts === 5
            ? now
            : currentHeartsState.heartsUpdatedAt;

        const lastActStr = userRow.last_activity_date
          ? userRow.last_activity_date instanceof Date
            ? userRow.last_activity_date.toISOString().slice(0, 10)
            : String(userRow.last_activity_date).slice(0, 10)
          : null;
        const streakUpdate = updateStreakOnActivity(userRow.streak_count, lastActStr, now);

        const xpBreakdown = calculateLessonXp({
          baseXp: level.xp_reward,
          correctCount,
          totalQuestions: questionsRes.rows.length,
          streakCount: streakUpdate.streakCount,
        });

        const passed = xpBreakdown.stars >= 1;
        const earnedXp = passed ? xpBreakdown.totalEarned : Math.max(5, Math.round(xpBreakdown.totalEarned * 0.3));
        const newTotalXp = Number(userRow.xp) + earnedXp;
        const levelInfo = calculateLevelProgress(newTotalXp);

        const updatedUserRes = await tx.query<UserRow>(
          `UPDATE users
           SET xp = $1,
               level = $2,
               streak_count = $3,
               last_activity_date = $4,
               hearts = $5,
               hearts_updated_at = $6
           WHERE id = $7
           RETURNING *`,
          [
            newTotalXp,
            levelInfo.level,
            streakUpdate.streakCount,
            streakUpdate.lastActivityDate,
            nextHearts,
            nextHeartsUpdatedAt.toISOString(),
            userId,
          ]
        );

        await tx.query(
          `INSERT INTO xp_logs (user_id, source, amount) VALUES ($1, $2, $3)`,
          [userId, `lesson_${levelId}`, earnedXp]
        );

        await tx.query(
          `INSERT INTO user_progress (user_id, level_id, completed, stars, best_accuracy, attempts, completed_at)
           VALUES ($1, $2, $3, $4, $5, 1, $6)
           ON CONFLICT (user_id, level_id) DO UPDATE SET
             completed = user_progress.completed OR EXCLUDED.completed,
             stars = GREATEST(user_progress.stars, EXCLUDED.stars),
             best_accuracy = GREATEST(user_progress.best_accuracy, EXCLUDED.best_accuracy),
             attempts = user_progress.attempts + 1,
             completed_at = COALESCE(user_progress.completed_at, EXCLUDED.completed_at)`,
          [
            userId,
            levelId,
            passed,
            xpBreakdown.stars,
            xpBreakdown.accuracyPercent,
            passed ? now.toISOString() : null,
          ]
        );

        const newBadges = await evaluateAndAwardBadges(tx, userId);
        const formattedUser = await syncAndFormatUser(tx, updatedUserRes.rows[0]!);

        return {
          passed,
          correctCount,
          wrongCount,
          gradedResults,
          xpBreakdown: {
            ...xpBreakdown,
            totalEarned: earnedXp,
          },
          levelProgress: levelInfo,
          newBadges,
          user: formattedUser,
        };
      });

      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  // GET /reviews/due - soal spaced repetition yang waktunya diulang (utamakan yang pernah salah)
  router.get('/reviews/due', requireAuth, async (req, res, next) => {
    try {
      const dueRes = await db.query<{
        id: number;
        level_id: number;
        type: QuestionType;
        prompt: string;
        payload: Record<string, unknown>;
        answer: Record<string, unknown>;
        explanation: string;
        box: number;
        wrong_count: number;
        next_review_at: string;
      }>(
        `SELECT q.id, q.level_id, q.type, q.prompt, q.payload, q.answer, q.explanation,
                qr.box, qr.wrong_count, qr.next_review_at
         FROM question_reviews qr
         JOIN questions q ON q.id = qr.question_id
         WHERE qr.user_id = $1
           AND qr.next_review_at <= NOW()
           AND (qr.wrong_count > 0 OR qr.box <= 2)
         ORDER BY qr.wrong_count DESC, qr.next_review_at ASC
         LIMIT 10`,
        [req.userId]
      );

      res.json({
        dueCount: dueRes.rows.length,
        questions: dueRes.rows.map((r) => ({
          id: r.id,
          levelId: r.level_id,
          type: r.type,
          prompt: r.prompt,
          payload: r.payload,
          answer: r.answer,
          explanation: r.explanation,
          box: r.box,
          wrongCount: r.wrong_count,
          nextReviewAt: r.next_review_at,
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  // POST /reviews/submit - kirim jawaban review kilat untuk menaikkan kotak Leitner & dapat +5 XP
  router.post('/reviews/submit', requireAuth, async (req, res, next) => {
    try {
      const body = submitReviewSchema.parse(req.body);
      const userId = req.userId!;

      const qRes = await db.query<{ id: number; type: QuestionType; answer: Record<string, unknown>; explanation: string }>(
        `SELECT id, type, answer, explanation FROM questions WHERE id = $1`,
        [body.questionId]
      );
      const q = qRes.rows[0];
      if (!q) {
        throw new AppError(404, 'QUESTION_NOT_FOUND', 'Soal tidak ditemukan.');
      }

      const isCorrect = gradeQuestionAnswer(q.type, q.answer, body.userAnswer);
      const now = new Date();
      const existingRev = await db.query<{ box: number; wrong_count: number }>(
        `SELECT box, wrong_count FROM question_reviews WHERE user_id = $1 AND question_id = $2`,
        [userId, q.id]
      );
      const revState = computeNextReview(
        existingRev.rows[0]?.box ?? 1,
        existingRev.rows[0]?.wrong_count ?? 0,
        isCorrect,
        now
      );

      await db.query(
        `INSERT INTO question_reviews (user_id, question_id, box, wrong_count, next_review_at, last_reviewed_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (user_id, question_id) DO UPDATE SET
           box = EXCLUDED.box,
           wrong_count = EXCLUDED.wrong_count,
           next_review_at = EXCLUDED.next_review_at,
           last_reviewed_at = EXCLUDED.last_reviewed_at`,
        [userId, q.id, revState.box, revState.wrongCount, revState.nextReviewAt.toISOString(), now.toISOString()]
      );

      let xpEarned = 0;
      if (isCorrect) {
        xpEarned = 5;
        await db.query(`UPDATE users SET xp = xp + $1 WHERE id = $2`, [xpEarned, userId]);
        await db.query(`INSERT INTO xp_logs (user_id, source, amount) VALUES ($1, 'review', $2)`, [
          userId,
          xpEarned,
        ]);
      }

      res.json({
        isCorrect,
        xpEarned,
        explanation: q.explanation,
        nextReviewAt: revState.nextReviewAt.toISOString(),
        box: revState.box,
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
