import { Request, Response, NextFunction } from 'express';
import '../types';

export function requireRole(role: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication credentials were not provided.' });
      return;
    }
    if (req.user.role !== role) {
      res.status(403).json({ error: `Only ${role}s can access this resource.` });
      return;
    }
    next();
  };
}

export const requireCreator = requireRole('creator');
