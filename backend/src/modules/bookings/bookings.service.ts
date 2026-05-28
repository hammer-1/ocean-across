import prisma from '../../db/client';

interface UserLike {
  id: number;
  role: string;
}

export class BookingService {
  static async bookSession(user: UserLike, sessionId: number) {
    if (user.role === 'creator') {
      throw new PermissionError('Creators cannot book sessions.');
    }

    const session = await prisma.session.findFirst({
      where: { id: sessionId, status: 'published' },
    });
    if (!session) throw new NotFoundError('Session not found.');

    // Check for existing booking
    const existing = await prisma.booking.findUnique({
      where: { sessionId_userId: { sessionId, userId: user.id } },
    });
    if (existing) {
      if (existing.status === 'confirmed') {
        throw new ValidationError('You have already booked this session.');
      }
      throw new ValidationError('You previously cancelled this booking and cannot rebook the same session.');
    }

    // Atomic: SELECT FOR UPDATE + create booking + decrement spots
    const booking = await prisma.$transaction(async (tx: any) => {
      // Lock the session row
      const [locked] = await tx.$queryRaw<any[]>`
        SELECT * FROM sessions_app_session WHERE id = ${sessionId} FOR UPDATE
      `;
      if (!locked || locked.spots_remaining <= 0) {
        throw new ValidationError('No spots remaining.');
      }

      const newBooking = await tx.booking.create({
        data: { sessionId, userId: user.id },
      });

      await tx.session.update({
        where: { id: sessionId },
        data: { spotsRemaining: { decrement: 1 } },
      });

      return newBooking;
    });

    // Return with relations
    return prisma.booking.findUniqueOrThrow({
      where: { id: booking.id },
      include: {
        session: { include: { creator: true, bookings: true } },
        user: true,
      },
    });
  }

  static async cancelBooking(user: UserLike, bookingId: number): Promise<void> {
    const booking = await prisma.booking.findFirst({
      where: { id: bookingId, userId: user.id, status: 'confirmed' },
    });
    if (!booking) throw new NotFoundError('Booking not found.');

    await prisma.$transaction(async (tx: any) => {
      await tx.booking.update({
        where: { id: bookingId },
        data: { status: 'cancelled' },
      });

      // Lock and increment spots
      await tx.$queryRaw`
        SELECT * FROM sessions_app_session WHERE id = ${booking.sessionId} FOR UPDATE
      `;
      await tx.session.update({
        where: { id: booking.sessionId },
        data: { spotsRemaining: { increment: 1 } },
      });
    });
  }

  static async getUserBookings(user: UserLike) {
    return prisma.booking.findMany({
      where: { userId: user.id },
      include: {
        session: { include: { creator: true, bookings: true } },
        user: true,
      },
      orderBy: { bookedAt: 'desc' },
    });
  }

  static async getCreatorBookings(creator: UserLike) {
    return prisma.booking.findMany({
      where: { session: { creatorId: creator.id } },
      include: {
        session: { include: { creator: true, bookings: true } },
        user: true,
      },
      orderBy: { bookedAt: 'desc' },
    });
  }
}

// ── Error classes ────────────────────────────────────────────
class PermissionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PermissionError';
  }
}

class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}
