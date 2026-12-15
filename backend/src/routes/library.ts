import { Router } from 'express';
import type { DbClient } from '../db/pool.js';
import { AppError } from '../middleware/errorHandler.js';

export function createLibraryRouter(db: DbClient): Router {
  const router = Router();

  // GET /exercises?category=strength|warmup|cooldown&muscle=dada
  router.get('/exercises', async (req, res, next) => {
    try {
      const category = typeof req.query.category === 'string' ? req.query.category : undefined;
      const muscle = typeof req.query.muscle === 'string' ? req.query.muscle : undefined;

      const result = await db.query<{
        id: number;
        slug: string;
        name: string;
        category: string;
        difficulty: string;
        description: string;
        primary_muscles: string[];
        secondary_muscles: string[];
        steps: string[];
        common_mistakes: string[];
        animation_data: Record<string, unknown>;
        duration_sec: number;
      }>(
        `SELECT id, slug, name, category, difficulty, description,
                primary_muscles, secondary_muscles, steps, common_mistakes,
                animation_data, duration_sec
         FROM exercises
         ${category ? 'WHERE category = $1' : ''}
         ORDER BY id ASC`,
        category ? [category] : []
      );

      let rows = result.rows;
      if (muscle) {
        rows = rows.filter(
          (r) => r.primary_muscles.includes(muscle) || r.secondary_muscles.includes(muscle)
        );
      }

      res.json({
        exercises: rows.map((r) => ({
          id: r.id,
          slug: r.slug,
          name: r.name,
          category: r.category,
          difficulty: r.difficulty,
          description: r.description,
          primaryMuscles: r.primary_muscles,
          secondaryMuscles: r.secondary_muscles,
          steps: r.steps,
          commonMistakes: r.common_mistakes,
          animationData: r.animation_data,
          durationSec: r.duration_sec,
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  // GET /exercises/:id (mendukung id angka maupun slug)
  router.get('/exercises/:id', async (req, res, next) => {
    try {
      const raw = req.params.id ?? '';
      const numericId = Number(raw);
      const byId = Number.isInteger(numericId) && numericId > 0;

      const result = await db.query<{
        id: number;
        slug: string;
        name: string;
        category: string;
        difficulty: string;
        description: string;
        primary_muscles: string[];
        secondary_muscles: string[];
        steps: string[];
        common_mistakes: string[];
        animation_data: Record<string, unknown>;
        duration_sec: number;
      }>(
        `SELECT id, slug, name, category, difficulty, description,
                primary_muscles, secondary_muscles, steps, common_mistakes,
                animation_data, duration_sec
         FROM exercises
         WHERE ${byId ? 'id = $1' : 'slug = $1'}`,
        [byId ? numericId : raw]
      );

      const r = result.rows[0];
      if (!r) {
        throw new AppError(404, 'EXERCISE_NOT_FOUND', 'Gerakan tidak ditemukan.');
      }

      res.json({
        exercise: {
          id: r.id,
          slug: r.slug,
          name: r.name,
          category: r.category,
          difficulty: r.difficulty,
          description: r.description,
          primaryMuscles: r.primary_muscles,
          secondaryMuscles: r.secondary_muscles,
          steps: r.steps,
          commonMistakes: r.common_mistakes,
          animationData: r.animation_data,
          durationSec: r.duration_sec,
        },
      });
    } catch (err) {
      next(err);
    }
  });

  // GET /muscles
  router.get('/muscles', async (_req, res, next) => {
    try {
      const musclesRes = await db.query<{
        id: number;
        slug: string;
        name_id: string;
        body_side: string;
        description: string;
        recovery_hours: number;
      }>(`SELECT id, slug, name_id, body_side, description, recovery_hours FROM muscle_groups ORDER BY id ASC`);

      res.json({
        muscles: musclesRes.rows.map((m) => ({
          id: m.id,
          slug: m.slug,
          nameId: m.name_id,
          bodySide: m.body_side,
          description: m.description,
          recoveryHours: m.recovery_hours,
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  // GET /foods
  router.get('/foods', async (_req, res, next) => {
    try {
      const foodsRes = await db.query<{
        id: number;
        name: string;
        category: string;
        serving_size: string;
        protein_g: number;
        carbs_g: number;
        calories: number;
        benefits: string;
        pre_workout_tip: string;
        post_workout_tip: string;
        icon_name: string;
      }>(`SELECT * FROM foods ORDER BY id ASC`);

      res.json({
        foods: foodsRes.rows.map((f) => ({
          id: f.id,
          name: f.name,
          category: f.category,
          servingSize: f.serving_size,
          proteinG: Number(f.protein_g),
          carbsG: Number(f.carbs_g),
          calories: f.calories,
          benefits: f.benefits,
          preWorkoutTip: f.pre_workout_tip,
          postWorkoutTip: f.post_workout_tip,
          iconName: f.icon_name,
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
