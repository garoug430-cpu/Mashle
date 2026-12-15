import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './errorHandler.js';

export interface AuthJwtPayload {
  userId: number;
  email: string;
}

declare global {
  namespace Express {
    interface Request {
      userId?: number;
      userEmail?: string;
    }
  }
}

export function createAuthMiddleware(jwtSecret: string) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      next(new AppError(401, 'UNAUTHORIZED', 'Token autentikasi tidak ditemukan. Silakan login kembali.'));
      return;
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      next(new AppError(401, 'UNAUTHORIZED', 'Token autentikasi kosong.'));
      return;
    }

    try {
      const decoded = jwt.verify(token, jwtSecret) as AuthJwtPayload;
      if (!decoded || typeof decoded.userId !== 'number') {
        next(new AppError(401, 'INVALID_TOKEN', 'Token autentikasi tidak valid.'));
        return;
      }
      req.userId = decoded.userId;
      req.userEmail = decoded.email;
      next();
    } catch (err) {
      if (err instanceof jwt.TokenExpiredError) {
        next(new AppError(401, 'TOKEN_EXPIRED', 'Sesi login telah berakhir. Silakan login ulang.'));
        return;
      }
      next(new AppError(401, 'INVALID_TOKEN', 'Token autentikasi tidak valid.'));
    }
  };
}
