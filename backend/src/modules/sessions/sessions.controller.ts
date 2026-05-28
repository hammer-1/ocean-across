import { Request, Response, NextFunction } from 'express';
import { SessionService } from './sessions.service';
import { AppError } from '../../middleware/errorHandler';
import { AppUser } from '../../types';

function serializeUser(user: any) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatar_url: user.avatarUrl,
    role: user.role,
    created_at: user.createdAt.toISOString(),
  };
}

function serializeSession(session: any, requestUser?: AppUser, host?: string) {
  const bookingsConfirmed = session.bookings?.filter((b: any) => b.status === 'confirmed') || [];
  let thumbnailDisplay = session.thumbnailUrl || null;
  if (session.thumbnail) {
    thumbnailDisplay = `http://${host || 'localhost'}/storage/${session.thumbnail}`;
  }

  return {
    id: session.id,
    creator: serializeUser(session.creator),
    title: session.title,
    description: session.description,
    price: session.price.toString(),
    datetime: session.datetime.toISOString(),
    duration_mins: session.durationMins,
    capacity: session.capacity,
    spots_remaining: session.spotsRemaining,
    thumbnail_url: session.thumbnailUrl,
    thumbnail: session.thumbnail,
    thumbnail_display: thumbnailDisplay,
    status: session.status,
    created_at: session.createdAt.toISOString(),
    updated_at: session.updatedAt.toISOString(),
    is_booked: requestUser ? bookingsConfirmed.some((b: any) => b.userId === requestUser.id) : false,
    bookings_count: bookingsConfirmed.length,
  };
}

export class SessionController {
  static async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const search = (req.query.search as string) || '';
      const sessions = await SessionService.getPublicCatalog(search);
      const host = req.get('host') || 'localhost';
      res.json(sessions.map((s: any) => serializeSession(s, req.user, host)));
    } catch (e) {
      next(e);
    }
  }

  static async detail(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.pk || req.params.id, 10);
      const session = await SessionService.getSessionById(id);
      if (!session || session.status !== 'published') {
        res.status(404).json({ detail: 'Not found.' });
        return;
      }
      const host = req.get('host') || 'localhost';
      res.json(serializeSession(session, req.user, host));
    } catch (e) {
      next(e);
    }
  }

  static async creatorList(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const sessions = await SessionService.getCreatorSessions(req.user!);
      const host = req.get('host') || 'localhost';
      res.json(sessions.map((s: any) => serializeSession(s, req.user, host)));
    } catch (e) {
      next(e);
    }
  }

  static async creatorCreate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const session = await SessionService.createSession(req.user!, req.body);
      const host = req.get('host') || 'localhost';
      res.status(201).json(serializeSession(session, req.user, host));
    } catch (e: any) {
      if (e instanceof AppError) {
        next(e);
        return;
      }
      res.status(403).json({ error: e.message });
    }
  }

  static async creatorDetail(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.pk || req.params.id, 10);
      const sessions = await SessionService.getCreatorSessions(req.user!);
      const session = sessions.find((s: any) => s.id === id);
      if (!session) {
        res.status(404).json({ detail: 'Not found.' });
        return;
      }
      const host = req.get('host') || 'localhost';
      res.json(serializeSession(session, req.user, host));
    } catch (e) {
      next(e);
    }
  }

  static async creatorUpdate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.pk || req.params.id, 10);
      await SessionService.updateSession(req.user!, id, req.body);
      const full = await SessionService.getSessionById(id);
      const host = req.get('host') || 'localhost';
      res.json(serializeSession(full, req.user, host));
    } catch (e: any) {
      if (e instanceof AppError) {
        next(e);
        return;
      }
      res.status(400).json({ error: e.message });
    }
  }

  static async creatorDelete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.pk || req.params.id, 10);
      await SessionService.deleteSession(req.user!, id);
      res.status(204).send();
    } catch (e) {
      next(e);
    }
  }
}
