import { PGlite } from '@electric-sql/pglite';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { runMigrations } from '../db/migrate.js';
import type { DbClient, DbQueryResult, QueryResultRow } from '../db/pool.js';
import { seedDatabase } from '../db/seed.js';

function createPgliteDb(pg: PGlite): DbClient {
  const wrap = (executor: Pick<PGlite, 'query' | 'exec'>): DbClient => ({
    query: async <T extends QueryResultRow = QueryResultRow>(
      text: string,
      params?: unknown[]
    ): Promise<DbQueryResult<T>> => {
      if (!params || params.length === 0) {
        // Handle multi-statement SQL like migrations cleanly
        if (text.includes('CREATE TABLE') || text.includes(';')) {
          const trimmed = text.trim();
          const statements = trimmed.split(';').filter((s) => s.trim().length > 0);
          if (statements.length > 1) {
            await executor.exec(text);
            return { rows: [], rowCount: 0 };
          }
        }
      }
      const res = await executor.query<T>(text, params);
      return { rows: res.rows, rowCount: res.affectedRows ?? res.rows.length };
    },
    transaction: async <T>(fn: (tx: DbClient) => Promise<T>): Promise<T> => {
      return pg.transaction(async (tx) => fn(wrap(tx as unknown as Pick<PGlite, 'query' | 'exec'>)));
    },
    close: async () => {
      await pg.close();
    },
  });

  return wrap(pg);
}

describe('MASHLE REST API Integration Tests', () => {
  let pg: PGlite;
  let db: DbClient;
  let app: ReturnType<typeof createApp>;
  let authToken = '';
  let level1Id = 0;

  beforeAll(async () => {
    pg = new PGlite();
    db = createPgliteDb(pg);
    await runMigrations(db);
    await seedDatabase(db, { seedDemoUsers: true });
    app = createApp({ db, jwtSecret: 'test-jwt-secret-at-least-32-chars-long' });
  });

  afterAll(async () => {
    await db.close?.();
  });

  it('verifies seed data counts (6 units, 18 levels, 108 questions, 28 exercises, 11 muscles, 10 foods)', async () => {
    const qCount = await db.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM questions');
    expect(Number(qCount.rows[0]?.count)).toBe(108);

    const exCount = await db.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM exercises');
    expect(Number(exCount.rows[0]?.count)).toBe(28);

    const mCount = await db.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM muscle_groups');
    expect(Number(mCount.rows[0]?.count)).toBe(11);

    const fCount = await db.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM foods');
    expect(Number(fCount.rows[0]?.count)).toBe(10);
  });

  it('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('POST /auth/register, POST /auth/login, GET /auth/me, PATCH /auth/preferences', async () => {
    const reg = await request(app).post('/auth/register').send({
      name: 'Andi Pemula',
      email: 'andi@example.com',
      password: 'password123',
      weightKg: 65,
      heightCm: 170,
      age: 24,
      gender: 'male',
      activityLevel: 'light',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.token).toBeTruthy();
    expect(reg.body.user.hearts).toBe(5);
    expect(reg.body.user.level).toBe(1);

    const dup = await request(app).post('/auth/register').send({
      name: 'Andi 2',
      email: 'andi@example.com',
      password: 'password123',
      weightKg: 65,
      heightCm: 170,
      age: 24,
      gender: 'male',
      activityLevel: 'light',
    });
    expect(dup.status).toBe(409);

    const login = await request(app).post('/auth/login').send({
      email: 'andi@example.com',
      password: 'password123',
    });
    expect(login.status).toBe(200);
    authToken = login.body.token;

    const me = await request(app).get('/auth/me').set('Authorization', `Bearer ${authToken}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('andi@example.com');

    const prefs = await request(app)
      .patch('/auth/preferences')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ darkMode: true, soundEnabled: false });
    expect(prefs.status).toBe(200);
    expect(prefs.body.user.preferences.darkMode).toBe(true);
    expect(prefs.body.user.preferences.soundEnabled).toBe(false);

    const unauth = await request(app).get('/auth/me');
    expect(unauth.status).toBe(401);
  });

  it('GET /units, GET /levels/:id/questions, POST /levels/:id/complete & GET /reviews/due', async () => {
    const unitsRes = await request(app).get('/units').set('Authorization', `Bearer ${authToken}`);
    expect(unitsRes.status).toBe(200);
    expect(unitsRes.body.units).toHaveLength(6);
    expect(unitsRes.body.units[0].levels[0].status).toBe('active');
    expect(unitsRes.body.units[0].levels[1].status).toBe('locked');
    level1Id = unitsRes.body.units[0].levels[0].id;

    const qRes = await request(app)
      .get(`/levels/${level1Id}/questions`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(qRes.status).toBe(200);
    expect(qRes.body.questions).toHaveLength(6);

    // Submit 5 correct + 1 wrong answer to test grading, heart deduction, and spaced repetition queue
    const answers = qRes.body.questions.map((q: { id: number; type: string; answer: Record<string, unknown> }, idx: number) => {
      if (idx === 0) {
        return { questionId: q.id, userAnswer: { selectedIndex: 3 } }; // wrong
      }
      if (q.type === 'multiple_choice') return { questionId: q.id, userAnswer: { selectedIndex: q.answer.correctIndex } };
      if (q.type === 'true_false_myth') return { questionId: q.id, userAnswer: { isTrue: q.answer.isTrue } };
      if (q.type === 'tap_muscle') return { questionId: q.id, userAnswer: { muscleSlug: (q.answer.targetSlugs as string[])[0] } };
      if (q.type === 'order_steps') return { questionId: q.id, userAnswer: { orderedIds: q.answer.correctIds } };
      return { questionId: q.id, userAnswer: { pairs: q.answer.pairs } };
    });

    const completeRes = await request(app)
      .post(`/levels/${level1Id}/complete`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ answers });

    expect(completeRes.status).toBe(200);
    expect(completeRes.body.passed).toBe(true);
    expect(completeRes.body.correctCount).toBe(5);
    expect(completeRes.body.wrongCount).toBe(1);
    expect(completeRes.body.user.hearts).toBe(4);
    expect(completeRes.body.user.streakCount).toBe(1);
    expect(completeRes.body.newBadges.some((b: { slug: string }) => b.slug === 'first_lesson')).toBe(true);

    // Level 2 should now be unlocked/active
    const unitsAfter = await request(app).get('/units').set('Authorization', `Bearer ${authToken}`);
    expect(unitsAfter.body.units[0].levels[0].status).toBe('completed');
    expect(unitsAfter.body.units[0].levels[1].status).toBe('active');
  });

  it('GET /exercises, GET /exercises/:id, GET /muscles, GET /foods', async () => {
    const exList = await request(app).get('/exercises?category=strength');
    expect(exList.status).toBe(200);
    expect(exList.body.exercises.length).toBe(12);

    const exDetail = await request(app).get('/exercises/push-up');
    expect(exDetail.status).toBe(200);
    expect(exDetail.body.exercise.name).toBe('Push-Up');
    expect(exDetail.body.exercise.animationData.keyframes.length).toBeGreaterThanOrEqual(3);

    const musclesRes = await request(app).get('/muscles');
    expect(musclesRes.status).toBe(200);
    expect(musclesRes.body.muscles).toHaveLength(11);

    const foodsRes = await request(app).get('/foods');
    expect(foodsRes.status).toBe(200);
    expect(foodsRes.body.foods).toHaveLength(10);
  });

  it('POST /workouts updates recovery & GET /recovery reflects trained muscles', async () => {
    const logRes = await request(app)
      .post('/workouts')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        exerciseSlug: 'push-up',
        sets: 3,
        reps: 10,
        weightKg: 0,
      });
    expect(logRes.status).toBe(201);
    expect(logRes.body.updatedMuscles).toContain('dada');

    const recRes = await request(app)
      .get('/recovery')
      .set('Authorization', `Bearer ${authToken}`);
    expect(recRes.status).toBe(200);
    const chest = recRes.body.muscles.find((m: { slug: string }) => m.slug === 'dada');
    expect(chest.status).toBe('lelah');
  });

  it('POST /routines, GET /routines, PUT /routines/:id/sessions/:sid', async () => {
    const createRes = await request(app)
      .post('/routines')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ daysPerWeek: 3, goal: 'bugar' });
    expect(createRes.status).toBe(201);
    expect(createRes.body.routine.splitType).toBe('Full Body');
    expect(createRes.body.routine.sessions).toHaveLength(3);

    const routineId = createRes.body.routine.id;
    const sessionId = createRes.body.routine.sessions[0].id;

    const toggleRes = await request(app)
      .put(`/routines/${routineId}/sessions/${sessionId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ completed: true });
    expect(toggleRes.status).toBe(200);
    expect(toggleRes.body.session.completed).toBe(true);

    const listRes = await request(app).get('/routines').set('Authorization', `Bearer ${authToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.routines).toHaveLength(1);
  });

  it('POST /routines/custom and PUT /routines/:id manage custom workout schedules', async () => {
    const customRes = await request(app)
      .post('/routines/custom')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Jadwal Pagi Pemula',
        goal: 'bugar',
        sessions: [
          {
            dayLabel: 'Senin',
            focus: 'Full Body Pemula',
            exercises: [
              {
                slug: 'arm-circles',
                name: 'Arm Circles',
                section: 'warmup',
                sets: 1,
                reps: '30 detik',
                restSec: 20,
              },
              {
                slug: 'push-up',
                name: 'Push-Up',
                section: 'strength',
                sets: 2,
                reps: '8-10 rep',
                restSec: 60,
              },
            ],
          },
        ],
      });
    expect(customRes.status).toBe(201);
    expect(customRes.body.routine.name).toBe('Jadwal Pagi Pemula');
    expect(customRes.body.routine.splitType).toBe('Jadwal Mandiri');
    expect(customRes.body.routine.sessions[0].exercises).toHaveLength(2);
    expect(customRes.body.routine.sessions[0].exercises[0].section).toBe('warmup');

    const customId = customRes.body.routine.id;
    const updateRes = await request(app)
      .put(`/routines/${customId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Jadwal Pagi Revisi',
        goal: 'kekuatan',
        sessions: [
          {
            dayLabel: 'Senin',
            focus: 'Upper & Core',
            exercises: [
              {
                slug: 'push-up',
                name: 'Push-Up',
                section: 'strength',
                sets: 3,
                reps: '10 rep',
                restSec: 60,
              },
            ],
          },
          {
            dayLabel: 'Rabu',
            focus: 'Lower Body',
            exercises: [
              {
                slug: 'squat',
                name: 'Bodyweight Squat',
                section: 'strength',
                sets: 3,
                reps: '12 rep',
                restSec: 60,
              },
            ],
          },
        ],
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.routine.name).toBe('Jadwal Pagi Revisi');
    expect(updateRes.body.routine.daysPerWeek).toBe(2);
    expect(updateRes.body.routine.sessions).toHaveLength(2);

    const notFoundRes = await request(app)
      .put('/routines/999999')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Tidak Ada',
        goal: 'bugar',
        sessions: [
          {
            dayLabel: 'Jumat',
            focus: 'Full Body',
            exercises: [
              { slug: 'plank', name: 'Forearm Plank', section: 'strength', sets: 2, reps: '20 detik', restSec: 45 },
            ],
          },
        ],
      });
    expect(notFoundRes.status).toBe(404);
  });

  it('GET /leaderboard/weekly & GET /profile/stats', async () => {
    const boardRes = await request(app)
      .get('/leaderboard/weekly')
      .set('Authorization', `Bearer ${authToken}`);
    expect(boardRes.status).toBe(200);
    expect(boardRes.body.leaderboard.length).toBeGreaterThanOrEqual(5);
    expect(boardRes.body.currentUserRank).toBeTypeOf('number');

    const statsRes = await request(app)
      .get('/profile/stats')
      .set('Authorization', `Bearer ${authToken}`);
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.summary.levelsCompleted).toBe(1);
    expect(statsRes.body.summary.workoutsLogged).toBe(1);
    expect(statsRes.body.xpChart7Days).toHaveLength(7);
    expect(statsRes.body.bodyMetrics.bmr).toBeGreaterThan(1000);
  });
});
