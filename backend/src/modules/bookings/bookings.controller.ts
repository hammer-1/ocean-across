import { Request, Response, NextFunction } from 'express';
import { BookingService } from './bookings.service';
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

function serializeBooking(booking: any, requestUser?: AppUser, host?: string) {
  return {
    id: booking.id,
    session: serializeSession(booking.session, requestUser, host),
    user: serializeUser(booking.user),
    status: booking.status,
    booked_at: booking.bookedAt.toISOString(),
  };
}

export class BookingController {
  static async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const bookings = await BookingService.getUserBookings(req.user!);
      const host = req.get('host') || 'localhost';
      res.json(bookings.map((b: any) => serializeBooking(b, req.user, host)));
    } catch (e) {
      next(e);
    }
  }

  static async book(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const sessionId = parseInt(req.params.session_id, 10);
      const booking = await BookingService.bookSession(req.user!, sessionId);
      const host = req.get('host') || 'localhost';
      res.status(201).json(serializeBooking(booking, req.user, host));
    } catch (e: any) {
      if (e.name === 'PermissionError') {
        res.status(403).json({ error: e.message });
        return;
      }
      if (e.name === 'NotFoundError') {
        res.status(404).json({ error: e.message });
        return;
      }
      if (e.name === 'ValidationError') {
        res.status(400).json({ error: e.message });
        return;
      }
      next(e);
    }
  }

  static async cancel(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const bookingId = parseInt(req.params.booking_id, 10);
      await BookingService.cancelBooking(req.user!, bookingId);
      res.json({ message: 'Booking cancelled.' });
    } catch (e: any) {
      if (e.name === 'NotFoundError') {
        res.status(404).json({ error: e.message });
        return;
      }
      next(e);
    }
  }

  static async creatorOverview(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const bookings = await BookingService.getCreatorBookings(req.user!);
      const host = req.get('host') || 'localhost';
      res.json(bookings.map((b: any) => serializeBooking(b, req.user, host)));
    } catch (e) {
      next(e);
    }
  }
}
