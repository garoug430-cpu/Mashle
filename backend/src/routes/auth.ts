import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import type { DbClient } from '../db/pool.js';
import { AppError } from '../middleware/errorHandler.js';
import { createAuthMiddleware } from '../middleware/auth.js';
import { syncAndFormatUser, type UserRow } from '../services/userService.js';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(100),
  email: z.string().trim().toLowerCase().email('Format email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter').max(100),
  weightKg: z.coerce.number().min(25, 'Berat badan minimal 25 kg').max(300),
  heightCm: z.coerce.number().min(100, 'Tinggi badan minimal 100 cm').max(250),
  age: z.coerce.number().int().min(13, 'Usia minimal 13 tahun').max(100),
  gender: z.enum(['male', 'female']),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'active', 'very_active']),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Format email tidak valid'),
  password: z.string().min(1, 'Password wajib diisi'),
});

const preferencesSchema = z.object({
  darkMode: z.boolean().optional(),
  soundEnabled: z.boolean().optional(),
  hapticsEnabled: z.boolean().optional(),
});

export function createAuthRouter(db: DbClient, jwtSecret: string): Router {
  const router = Router();
  const requireAuth = createAuthMiddleware(jwtSecret);

  router.post('/register', async (req, res, next) => {
    try {
      const data = registerSchema.parse(req.body);
      const existing = await db.query<{ id: number }>(
        `SELECT id FROM users WHERE email = $1`,
        [data.email]
      );
      if (existing.rows.length > 0) {
        throw new AppError(409, 'EMAIL_EXISTS', 'Email sudah terdaftar. Silakan login.');
      }

      const passwordHash = await bcrypt.hash(data.password, 10);
      const inserted = await db.query<UserRow>(
        `INSERT INTO users (
           name, email, password_hash, weight_kg, height_cm, age, gender, activity_level
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [
          data.name,
          data.email,
          passwordHash,
          data.weightKg,
          data.heightCm,
          data.age,
          data.gender,
          data.activityLevel,
        ]
      );

      const userRow = inserted.rows[0]!;
      const token = jwt.sign({ userId: userRow.id, email: userRow.email }, jwtSecret, {
        expiresIn: '14d',
      });
      const user = await syncAndFormatUser(db, userRow);

      res.status(201).json({ token, user });
    } catch (err) {
      next(err);
    }
  });

  router.post('/login', async (req, res, next) => {
    try {
      const data = loginSchema.parse(req.body);
      const found = await db.query<UserRow>(`SELECT * FROM users WHERE email = $1`, [data.email]);
      const userRow = found.rows[0];

      if (!userRow) {
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Email atau password salah.');
      }

      const validPassword = await bcrypt.compare(data.password, userRow.password_hash);
      if (!validPassword) {
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Email atau password salah.');
      }

      const token = jwt.sign({ userId: userRow.id, email: userRow.email }, jwtSecret, {
        expiresIn: '14d',
      });
      const user = await syncAndFormatUser(db, userRow);

      res.json({ token, user });
    } catch (err) {
      next(err);
    }
  });

  router.get('/me', requireAuth, async (req, res, next) => {
    try {
      const found = await db.query<UserRow>(`SELECT * FROM users WHERE id = $1`, [req.userId]);
      const userRow = found.rows[0];
      if (!userRow) {
        throw new AppError(404, 'USER_NOT_FOUND', 'Pengguna tidak ditemukan.');
      }
      const user = await syncAndFormatUser(db, userRow);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/preferences', requireAuth, async (req, res, next) => {
    try {
      const patch = preferencesSchema.parse(req.body);
      const found = await db.query<UserRow>(`SELECT * FROM users WHERE id = $1`, [req.userId]);
      const userRow = found.rows[0];
      if (!userRow) {
        throw new AppError(404, 'USER_NOT_FOUND', 'Pengguna tidak ditemukan.');
      }

      const nextPrefs = {
        darkMode: patch.darkMode ?? Boolean(userRow.preferences?.darkMode),
        soundEnabled: patch.soundEnabled ?? userRow.preferences?.soundEnabled !== false,
        hapticsEnabled: patch.hapticsEnabled ?? userRow.preferences?.hapticsEnabled !== false,
      };

      const updated = await db.query<UserRow>(
        `UPDATE users SET preferences = $1::jsonb WHERE id = $2 RETURNING *`,
        [JSON.stringify(nextPrefs), req.userId]
      );
      const user = await syncAndFormatUser(db, updated.rows[0]!);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
