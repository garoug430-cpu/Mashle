import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { loadEnv } from '../config/env.js';
import { createPgDb, type DbClient } from './pool.js';
import { BADGES_SEED, FOODS_SEED, MUSCLE_GROUPS_SEED } from './seed/musclesAndFoods.js';
import { EXERCISES_SEED } from './seed/exercisesData.js';
import { UNITS_SEED } from './seed/curriculumData.js';

const __filename = fileURLToPath(import.meta.url);

export async function seedDatabase(db: DbClient, options?: { seedDemoUsers?: boolean }): Promise<void> {
  await db.transaction(async (tx) => {
    // 1. Muscle groups
    for (const m of MUSCLE_GROUPS_SEED) {
      await tx.query(
        `INSERT INTO muscle_groups (slug, name_id, body_side, description, recovery_hours)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (slug) DO UPDATE SET
           name_id = EXCLUDED.name_id,
           body_side = EXCLUDED.body_side,
           description = EXCLUDED.description,
           recovery_hours = EXCLUDED.recovery_hours`,
        [m.slug, m.name_id, m.body_side, m.description, m.recovery_hours]
      );
    }

    // 2. Exercises
    for (const ex of EXERCISES_SEED) {
      await tx.query(
        `INSERT INTO exercises (
           slug, name, category, difficulty, description,
           primary_muscles, secondary_muscles, steps, common_mistakes,
           animation_data, duration_sec
         )
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb, $8::jsonb, $9::jsonb, $10::jsonb, $11)
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name,
           category = EXCLUDED.category,
           difficulty = EXCLUDED.difficulty,
           description = EXCLUDED.description,
           primary_muscles = EXCLUDED.primary_muscles,
           secondary_muscles = EXCLUDED.secondary_muscles,
           steps = EXCLUDED.steps,
           common_mistakes = EXCLUDED.common_mistakes,
           animation_data = EXCLUDED.animation_data,
           duration_sec = EXCLUDED.duration_sec`,
        [
          ex.slug,
          ex.name,
          ex.category,
          ex.difficulty,
          ex.description,
          JSON.stringify(ex.primary_muscles),
          JSON.stringify(ex.secondary_muscles),
          JSON.stringify(ex.steps),
          JSON.stringify(ex.common_mistakes),
          JSON.stringify(ex.animation_data),
          ex.duration_sec,
        ]
      );
    }

    // 3. Foods
    for (const food of FOODS_SEED) {
      await tx.query(
        `INSERT INTO foods (
           name, category, serving_size, protein_g, carbs_g, calories,
           benefits, pre_workout_tip, post_workout_tip, icon_name
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         ON CONFLICT (name) DO UPDATE SET
           category = EXCLUDED.category,
           serving_size = EXCLUDED.serving_size,
           protein_g = EXCLUDED.protein_g,
           carbs_g = EXCLUDED.carbs_g,
           calories = EXCLUDED.calories,
           benefits = EXCLUDED.benefits,
           pre_workout_tip = EXCLUDED.pre_workout_tip,
           post_workout_tip = EXCLUDED.post_workout_tip,
           icon_name = EXCLUDED.icon_name`,
        [
          food.name,
          food.category,
          food.serving_size,
          food.protein_g,
          food.carbs_g,
          food.calories,
          food.benefits,
          food.pre_workout_tip,
          food.post_workout_tip,
          food.icon_name,
        ]
      );
    }

    // 4. Badges
    for (const badge of BADGES_SEED) {
      await tx.query(
        `INSERT INTO badges (slug, title, description, icon, criteria_type, criteria_value)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (slug) DO UPDATE SET
           title = EXCLUDED.title,
           description = EXCLUDED.description,
           icon = EXCLUDED.icon,
           criteria_type = EXCLUDED.criteria_type,
           criteria_value = EXCLUDED.criteria_value`,
        [
          badge.slug,
          badge.title,
          badge.description,
          badge.icon,
          badge.criteria_type,
          badge.criteria_value,
        ]
      );
    }

    // 5. Units, Levels, Questions (6 x 3 x 6 = 108 questions)
    for (const unit of UNITS_SEED) {
      const unitRes = await tx.query<{ id: number }>(
        `INSERT INTO units (order_index, title, description, color, icon)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (order_index) DO UPDATE SET
           title = EXCLUDED.title,
           description = EXCLUDED.description,
           color = EXCLUDED.color,
           icon = EXCLUDED.icon
         RETURNING id`,
        [unit.order_index, unit.title, unit.description, unit.color, unit.icon]
      );
      const unitId = unitRes.rows[0]!.id;

      for (const lvl of unit.levels) {
        const lvlRes = await tx.query<{ id: number }>(
          `INSERT INTO levels (unit_id, order_index, title, xp_reward, icon)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (unit_id, order_index) DO UPDATE SET
             title = EXCLUDED.title,
             xp_reward = EXCLUDED.xp_reward,
             icon = EXCLUDED.icon
           RETURNING id`,
          [unitId, lvl.order_index, lvl.title, lvl.xp_reward, lvl.icon]
        );
        const levelId = lvlRes.rows[0]!.id;

        for (const q of lvl.questions) {
          await tx.query(
            `INSERT INTO questions (
               level_id, order_index, type, intro_title, intro_body,
               prompt, payload, answer, explanation
             )
             VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9)
             ON CONFLICT (level_id, order_index) DO UPDATE SET
               type = EXCLUDED.type,
               intro_title = EXCLUDED.intro_title,
               intro_body = EXCLUDED.intro_body,
               prompt = EXCLUDED.prompt,
               payload = EXCLUDED.payload,
               answer = EXCLUDED.answer,
               explanation = EXCLUDED.explanation`,
            [
              levelId,
              q.order_index,
              q.type,
              q.intro_title,
              q.intro_body,
              q.prompt,
              JSON.stringify(q.payload),
              JSON.stringify(q.answer),
              q.explanation,
            ]
          );
        }
      }
    }

    // 6. Optional demo users for leaderboard showcase (only if users table is empty)
    if (options?.seedDemoUsers !== false) {
      const existingUsers = await tx.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM users');
      if (Number(existingUsers.rows[0]?.count ?? '0') === 0) {
        const demoPasswordHash = await bcrypt.hash('MashleDemo123!', 10);
        const demos = [
          { name: 'Raka Pratama', email: 'raka@mashle.demo', xp: 420, level: 3, streak: 6 },
          { name: 'Sinta Dewi', email: 'sinta@mashle.demo', xp: 310, level: 2, streak: 4 },
          { name: 'Bima Wijaya', email: 'bima@mashle.demo', xp: 185, level: 2, streak: 3 },
          { name: 'Nadia Putri', email: 'nadia@mashle.demo', xp: 95, level: 1, streak: 2 },
        ];
        for (const d of demos) {
          const userRes = await tx.query<{ id: number }>(
            `INSERT INTO users (name, email, password_hash, xp, level, streak_count, last_activity_date)
             VALUES ($1, $2, $3, $4, $5, $6, CURRENT_DATE)
             ON CONFLICT (email) DO NOTHING
             RETURNING id`,
            [d.name, d.email, demoPasswordHash, d.xp, d.level, d.streak]
          );
          if (userRes.rows[0]) {
            await tx.query(
              `INSERT INTO xp_logs (user_id, source, amount) VALUES ($1, 'seed_weekly', $2)`,
              [userRes.rows[0].id, d.xp]
            );
          }
        }
      }
    }
  });
}

async function main() {
  const env = loadEnv();
  const db = createPgDb(env.databaseUrl);
  try {
    console.log('Mengisi data seed MASHLE...');
    await seedDatabase(db, { seedDemoUsers: true });
    console.log('Seed selesai! (6 unit, 18 level, 108 soal, 28 gerakan, 11 otot, 10 makanan, 8 badge)');
  } finally {
    await db.close?.();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  main().catch((err) => {
    console.error('Seed gagal:', err);
    process.exit(1);
  });
}
