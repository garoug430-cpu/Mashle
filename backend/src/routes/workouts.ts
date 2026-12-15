import { Router } from 'express';
import { z } from 'zod';
import type { DbClient } from '../db/pool.js';
import { createAuthMiddleware } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { evaluateAndAwardBadges } from '../services/badgeService.js';
import { syncAndFormatUser, type UserRow } from '../services/userService.js';
import { calculateTotalVolume, evaluateMuscleRecovery, generateBeginnerRoutine } from '../utils/fitnessMath.js';
import { updateStreakOnActivity } from '../utils/streakHearts.js';
import { calculateLevelProgress } from '../utils/xpLevel.js';

const logWorkoutSchema = z.object({
  exerciseId: z.coerce.number().int().positive().optional(),
  exerciseSlug: z.string().min(1).optional(),
  sets: z.coerce.number().int().min(1).max(30).default(1),
  reps: z.coerce.number().int().min(0).max(500).default(10),
  weightKg: z.coerce.number().min(0).max(500).default(0),
  durationSec: z.coerce.number().int().min(0).max(7200).default(0),
  notes: z.string().max(300).optional(),
});

const createRoutineSchema = z.object({
  daysPerWeek: z.coerce.number().int().min(2).max(4),
  goal: z.enum(['bugar', 'kekuatan', 'turun_berat']).default('bugar'),
  customName: z.string().trim().min(2).max(100).optional(),
});

const customRoutineExerciseSchema = z.object({
  slug: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(120),
  section: z.enum(['warmup', 'strength', 'cooldown']).default('strength'),
  sets: z.coerce.number().int().min(1).max(10).default(2),
  reps: z.string().trim().min(1).max(40).default('10 rep'),
  restSec: z.coerce.number().int().min(0).max(300).default(45),
});

const customRoutineSessionSchema = z.object({
  dayLabel: z.string().trim().min(1).max(80),
  focus: z.string().trim().min(1).max(100),
  exercises: z.array(customRoutineExerciseSchema).min(1).max(20),
});

const upsertCustomRoutineSchema = z.object({
  name: z.string().trim().min(2).max(100),
  goal: z.enum(['bugar', 'kekuatan', 'turun_berat']).default('bugar'),
  splitType: z.string().trim().min(2).max(40).default('Jadwal Mandiri'),
  sessions: z.array(customRoutineSessionSchema).min(1).max(7),
});

const updateSessionSchema = z.object({
  completed: z.boolean(),
});

interface SessionInput {
  dayLabel: string;
  focus: string;
  exercises: unknown[];
}

async function insertRoutineSessions(
  tx: DbClient,
  routineId: number,
  userId: number,
  sessionsInput: SessionInput[]
) {
  const sessions = [];
  for (let i = 0; i < sessionsInput.length; i++) {
    const s = sessionsInput[i]!;
    const sRes = await tx.query<{
      id: number;
      order_index: number;
      day_label: string;
      focus: string;
      exercises: unknown[];
      completed: boolean;
      completed_at: string | null;
    }>(
      `INSERT INTO user_routine_sessions (routine_id, user_id, order_index, day_label, focus, exercises)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb)
       RETURNING id, order_index, day_label, focus, exercises, completed, completed_at`,
      [routineId, userId, i + 1, s.dayLabel, s.focus, JSON.stringify(s.exercises)]
    );
    const row = sRes.rows[0]!;
    sessions.push({
      id: row.id,
      orderIndex: row.order_index,
      dayLabel: row.day_label,
      focus: row.focus,
      exercises: row.exercises,
      completed: row.completed,
      completedAt: row.completed_at,
    });
  }
  return sessions;
}

export function createWorkoutsRouter(db: DbClient, jwtSecret: string): Router {
  const router = Router();
  const requireAuth = createAuthMiddleware(jwtSecret);

  // POST /workouts - catat latihan fisik & perbarui status recovery otot
  router.post('/workouts', requireAuth, async (req, res, next) => {
    try {
      const data = logWorkoutSchema.parse(req.body);
      const userId = req.userId!;

      const result = await db.transaction(async (tx) => {
        let exercise: {
          id: number;
          name: string;
          category: string;
          primary_muscles: string[];
        } | null = null;

        if (data.exerciseId || data.exerciseSlug) {
          const exRes = await tx.query<{
            id: number;
            name: string;
            category: string;
            primary_muscles: string[];
          }>(
            data.exerciseId
              ? `SELECT id, name, category, primary_muscles FROM exercises WHERE id = $1`
              : `SELECT id, name, category, primary_muscles FROM exercises WHERE slug = $1`,
            [data.exerciseId ?? data.exerciseSlug]
          );
          exercise = exRes.rows[0] ?? null;
          if (!exercise) {
            throw new AppError(404, 'EXERCISE_NOT_FOUND', 'Gerakan tidak ditemukan.');
          }
        }

        const now = new Date();
        const logRes = await tx.query<{ id: number; logged_at: string }>(
          `INSERT INTO workout_logs (user_id, exercise_id, sets, reps, weight_kg, duration_sec, notes, logged_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           RETURNING id, logged_at`,
          [
            userId,
            exercise?.id ?? null,
            data.sets,
            data.reps,
            data.weightKg,
            data.durationSec,
            data.notes ?? null,
            now.toISOString(),
          ]
        );

        // Update recovery otot hanya untuk latihan kekuatan (warmup/cooldown tidak membuat otot lelah)
        const updatedMuscles: string[] = [];
        if (exercise && exercise.category === 'strength') {
          for (const slug of exercise.primary_muscles) {
            await tx.query(
              `INSERT INTO muscle_recovery (user_id, muscle_slug, last_trained_at)
               VALUES ($1, $2, $3)
               ON CONFLICT (user_id, muscle_slug) DO UPDATE SET
                 last_trained_at = EXCLUDED.last_trained_at`,
              [userId, slug, now.toISOString()]
            );
            updatedMuscles.push(slug);
          }
        }

        // Tambah XP latihan & update streak
        const userRes = await tx.query<UserRow>(`SELECT * FROM users WHERE id = $1`, [userId]);
        const userRow = userRes.rows[0]!;
        const lastActStr = userRow.last_activity_date
          ? userRow.last_activity_date instanceof Date
            ? userRow.last_activity_date.toISOString().slice(0, 10)
            : String(userRow.last_activity_date).slice(0, 10)
          : null;
        const streakUpdate = updateStreakOnActivity(userRow.streak_count, lastActStr, now);
        const xpGain = exercise?.category === 'strength' ? 15 : 10;
        const newTotalXp = Number(userRow.xp) + xpGain;
        const levelInfo = calculateLevelProgress(newTotalXp);

        const updatedUserRes = await tx.query<UserRow>(
          `UPDATE users
           SET xp = $1, level = $2, streak_count = $3, last_activity_date = $4
           WHERE id = $5
           RETURNING *`,
          [newTotalXp, levelInfo.level, streakUpdate.streakCount, streakUpdate.lastActivityDate, userId]
        );

        await tx.query(
          `INSERT INTO xp_logs (user_id, source, amount) VALUES ($1, $2, $3)`,
          [userId, exercise ? `workout_${exercise.category}` : 'workout', xpGain]
        );

        const newBadges = await evaluateAndAwardBadges(tx, userId);
        const formattedUser = await syncAndFormatUser(tx, updatedUserRes.rows[0]!);

        return {
          workoutLog: {
            id: logRes.rows[0]!.id,
            exerciseId: exercise?.id ?? null,
            exerciseName: exercise?.name ?? 'Latihan Mandiri',
            sets: data.sets,
            reps: data.reps,
            weightKg: data.weightKg,
            totalVolumeKg: calculateTotalVolume(data.sets, data.reps, data.weightKg),
            durationSec: data.durationSec,
            loggedAt: logRes.rows[0]!.logged_at,
          },
          updatedMuscles,
          xpEarned: xpGain,
          newBadges,
          user: formattedUser,
        };
      });

      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  // GET /recovery - status pemulihan tiap kelompok otot pengguna
  router.get('/recovery', requireAuth, async (req, res, next) => {
    try {
      const musclesRes = await db.query<{
        slug: string;
        name_id: string;
        body_side: string;
        description: string;
        recovery_hours: number;
        last_trained_at: string | Date | null;
      }>(
        `SELECT mg.slug, mg.name_id, mg.body_side, mg.description, mg.recovery_hours,
                mr.last_trained_at
         FROM muscle_groups mg
         LEFT JOIN muscle_recovery mr ON mr.muscle_slug = mg.slug AND mr.user_id = $1
         ORDER BY mg.id ASC`,
        [req.userId]
      );

      const now = new Date();
      const muscles = musclesRes.rows.map((m) => {
        const lastTrained = m.last_trained_at
          ? m.last_trained_at instanceof Date
            ? m.last_trained_at
            : new Date(m.last_trained_at)
          : null;
        const evalResult = evaluateMuscleRecovery(lastTrained, m.recovery_hours, now);
        return {
          slug: m.slug,
          nameId: m.name_id,
          bodySide: m.body_side,
          description: m.description,
          recoveryHours: m.recovery_hours,
          lastTrainedAt: lastTrained ? lastTrained.toISOString() : null,
          status: evalResult.status,
          recoveryPercent: evalResult.recoveryPercent,
          hoursRemaining: evalResult.hoursRemaining,
        };
      });

      res.json({ muscles });
    } catch (err) {
      next(err);
    }
  });

  // GET /routines - daftar rutinitas & sesinya milik pengguna
  router.get('/routines', requireAuth, async (req, res, next) => {
    try {
      const routinesRes = await db.query<{
        id: number;
        name: string;
        goal: string;
        days_per_week: number;
        split_type: string;
        created_at: string;
      }>(
        `SELECT id, name, goal, days_per_week, split_type, created_at
         FROM user_routines
         WHERE user_id = $1
         ORDER BY created_at DESC`,
        [req.userId]
      );

      const sessionsRes = await db.query<{
        id: number;
        routine_id: number;
        order_index: number;
        day_label: string;
        focus: string;
        exercises: unknown[];
        completed: boolean;
        completed_at: string | null;
      }>(
        `SELECT id, routine_id, order_index, day_label, focus, exercises, completed, completed_at
         FROM user_routine_sessions
         WHERE user_id = $1
         ORDER BY order_index ASC`,
        [req.userId]
      );

      const routines = routinesRes.rows.map((r) => ({
        id: r.id,
        name: r.name,
        goal: r.goal,
        daysPerWeek: r.days_per_week,
        splitType: r.split_type,
        createdAt: r.created_at,
        sessions: sessionsRes.rows
          .filter((s) => s.routine_id === r.id)
          .map((s) => ({
            id: s.id,
            orderIndex: s.order_index,
            dayLabel: s.day_label,
            focus: s.focus,
            exercises: s.exercises,
            completed: s.completed,
            completedAt: s.completed_at,
          })),
      }));

      res.json({ routines });
    } catch (err) {
      next(err);
    }
  });

  // POST /routines - generate & simpan rutinitas pemula baru
  router.post('/routines', requireAuth, async (req, res, next) => {
    try {
      const data = createRoutineSchema.parse(req.body);
      const userId = req.userId!;
      const generated = generateBeginnerRoutine(data.daysPerWeek, data.goal);
      const routineName = data.customName ?? generated.name;

      const created = await db.transaction(async (tx) => {
        const rRes = await tx.query<{
          id: number;
          name: string;
          goal: string;
          days_per_week: number;
          split_type: string;
          created_at: string;
        }>(
          `INSERT INTO user_routines (user_id, name, goal, days_per_week, split_type)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id, name, goal, days_per_week, split_type, created_at`,
          [userId, routineName, generated.goal, generated.daysPerWeek, generated.splitType]
        );
        const routine = rRes.rows[0]!;
        const sessions = await insertRoutineSessions(tx, routine.id, userId, generated.sessions);

        return {
          id: routine.id,
          name: routine.name,
          goal: routine.goal,
          daysPerWeek: routine.days_per_week,
          splitType: routine.split_type,
          createdAt: routine.created_at,
          sessions,
        };
      });

      res.status(201).json({ routine: created });
    } catch (err) {
      next(err);
    }
  });

  // POST /routines/custom - buat jadwal latihan mandiri sesuai pilihan pengguna
  router.post('/routines/custom', requireAuth, async (req, res, next) => {
    try {
      const data = upsertCustomRoutineSchema.parse(req.body);
      const userId = req.userId!;

      const created = await db.transaction(async (tx) => {
        const rRes = await tx.query<{
          id: number;
          name: string;
          goal: string;
          days_per_week: number;
          split_type: string;
          created_at: string;
        }>(
          `INSERT INTO user_routines (user_id, name, goal, days_per_week, split_type)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id, name, goal, days_per_week, split_type, created_at`,
          [userId, data.name, data.goal, data.sessions.length, data.splitType]
        );
        const routine = rRes.rows[0]!;
        const sessions = await insertRoutineSessions(tx, routine.id, userId, data.sessions);

        return {
          id: routine.id,
          name: routine.name,
          goal: routine.goal,
          daysPerWeek: routine.days_per_week,
          splitType: routine.split_type,
          createdAt: routine.created_at,
          sessions,
        };
      });

      res.status(201).json({ routine: created });
    } catch (err) {
      next(err);
    }
  });

  // PUT /routines/:id - perbarui jadwal latihan mandiri beserta susunan sesinya
  router.put('/routines/:id', requireAuth, async (req, res, next) => {
    try {
      const routineId = Number(req.params.id);
      if (!Number.isInteger(routineId)) {
        throw new AppError(400, 'INVALID_ID', 'ID rutinitas tidak valid.');
      }

      const data = upsertCustomRoutineSchema.parse(req.body);
      const userId = req.userId!;

      const updated = await db.transaction(async (tx) => {
        const rRes = await tx.query<{
          id: number;
          name: string;
          goal: string;
          days_per_week: number;
          split_type: string;
          created_at: string;
        }>(
          `UPDATE user_routines
           SET name = $1, goal = $2, days_per_week = $3, split_type = $4
           WHERE id = $5 AND user_id = $6
           RETURNING id, name, goal, days_per_week, split_type, created_at`,
          [data.name, data.goal, data.sessions.length, data.splitType, routineId, userId]
        );
        const routine = rRes.rows[0];
        if (!routine) {
          throw new AppError(404, 'ROUTINE_NOT_FOUND', 'Rutinitas tidak ditemukan.');
        }

        await tx.query(
          `DELETE FROM user_routine_sessions WHERE routine_id = $1 AND user_id = $2`,
          [routineId, userId]
        );

        const sessions = await insertRoutineSessions(tx, routine.id, userId, data.sessions);

        return {
          id: routine.id,
          name: routine.name,
          goal: routine.goal,
          daysPerWeek: routine.days_per_week,
          splitType: routine.split_type,
          createdAt: routine.created_at,
          sessions,
        };
      });

      res.json({ routine: updated });
    } catch (err) {
      next(err);
    }
  });

  // PUT /routines/:id/sessions/:sid - tandai sesi rutinitas selesai / belum
  router.put('/routines/:id/sessions/:sid', requireAuth, async (req, res, next) => {
    try {
      const routineId = Number(req.params.id);
      const sessionId = Number(req.params.sid);
      if (!Number.isInteger(routineId) || !Number.isInteger(sessionId)) {
        throw new AppError(400, 'INVALID_ID', 'ID rutinitas atau sesi tidak valid.');
      }

      const body = updateSessionSchema.parse(req.body);
      const updated = await db.query<{
        id: number;
        routine_id: number;
        day_label: string;
        focus: string;
        completed: boolean;
        completed_at: string | null;
      }>(
        `UPDATE user_routine_sessions
         SET completed = $1, completed_at = $2
         WHERE id = $3 AND routine_id = $4 AND user_id = $5
         RETURNING id, routine_id, day_label, focus, completed, completed_at`,
        [body.completed, body.completed ? new Date().toISOString() : null, sessionId, routineId, req.userId]
      );

      const session = updated.rows[0];
      if (!session) {
        throw new AppError(404, 'SESSION_NOT_FOUND', 'Sesi rutinitas tidak ditemukan.');
      }

      res.json({
        session: {
          id: session.id,
          routineId: session.routine_id,
          dayLabel: session.day_label,
          focus: session.focus,
          completed: session.completed,
          completedAt: session.completed_at,
        },
      });
    } catch (err) {
      next(err);
    }
  });

  // DELETE /routines/:id - hapus rutinitas beserta seluruh sesinya (ON DELETE CASCADE)
  router.delete('/routines/:id', requireAuth, async (req, res, next) => {
    try {
      const routineId = Number(req.params.id);
      if (!Number.isInteger(routineId)) {
        throw new AppError(400, 'INVALID_ID', 'ID rutinitas tidak valid.');
      }

      const deleted = await db.query<{ id: number }>(
        `DELETE FROM user_routines
         WHERE id = $1 AND user_id = $2
         RETURNING id`,
        [routineId, req.userId]
      );

      if (!deleted.rows[0]) {
        throw new AppError(404, 'ROUTINE_NOT_FOUND', 'Rutinitas tidak ditemukan.');
      }

      res.json({ deleted: true, id: routineId });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
