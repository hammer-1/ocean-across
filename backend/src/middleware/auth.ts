import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../lib/jwt';
import prisma from '../db/client';
import { AppUser } from '../types';

export async function authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication credentials were not provided.' });
    return;
  }

  const token = header.slice(7);
  try {
    const payload = verifyToken(token);
    if (payload.type !== 'access') {
      res.status(401).json({ error: 'Invalid token type.' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user || !user.isActive) {
      res.status(401).json({ error: 'User not found or inactive.' });
      return;
    }

    req.user = user as AppUser;
    next();
  } catch {
    res.status(401).json({ error: 'Token is invalid or expired.' });
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    next();
    return;
  }

  const token = header.slice(7);
  try {
    const payload = verifyToken(token);
    if (payload.type === 'access') {
      prisma.user
        .findUnique({ where: { id: payload.userId } })
        .then((user: any) => {
          if (user?.isActive) req.user = user as AppUser;
          next();
        })
        .catch(() => next());
    } else {
      next();
    }
  } catch {
    next();
  }
}
