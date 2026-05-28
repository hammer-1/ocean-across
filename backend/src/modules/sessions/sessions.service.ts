import prisma from '../../db/client';
import { NotFoundError, CapacityError } from '../../middleware/errorHandler';

interface UserLike {
  id: number;
  role: string;
}

export class SessionService {
  static async createSession(creator: UserLike, data: any) {
    if (creator.role !== 'creator') {
      throw new Error('Only creators can create sessions.');
    }
    const capacity = parseInt(data.capacity, 10) || 10;
    return prisma.session.create({
      data: {
        creatorId: creator.id,
        title: data.title,
        description: data.description,
        price: String(data.price || '0'),
        datetime: new Date(data.datetime),
        durationMins: parseInt(data.duration_mins, 10) || 60,
        capacity,
        spotsRemaining: capacity,
        thumbnailUrl: data.thumbnail_url || '',
        thumbnail: data.thumbnail || '',
        status: data.status || 'published',
      },
      include: { creator: true },
    });
  }

  static async updateSession(creator: UserLike, sessionId: number, data: any) {
    const session = await prisma.session.findFirst({
      where: { id: sessionId, creatorId: creator.id },
    });
    if (!session) throw new NotFoundError('Session not found or not owned by you.');

    const updateData: any = {};

    // Handle capacity change carefully
    if (data.capacity !== undefined) {
      const newCapacity = parseInt(data.capacity, 10);
      if (newCapacity !== session.capacity) {
        const booked = session.capacity - session.spotsRemaining;
        if (newCapacity < booked) {
          throw new CapacityError(`Cannot reduce capacity below ${booked} (current bookings)`);
        }
        updateData.spotsRemaining = newCapacity - booked;
        updateData.capacity = newCapacity;
      }
    }

    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.price !== undefined) updateData.price = String(data.price);
    if (data.datetime !== undefined) updateData.datetime = new Date(data.datetime);
    if (data.duration_mins !== undefined) updateData.durationMins = parseInt(data.duration_mins, 10);
    if (data.thumbnail_url !== undefined) updateData.thumbnailUrl = data.thumbnail_url;
    if (data.thumbnail !== undefined) updateData.thumbnail = data.thumbnail;
    if (data.status !== undefined) updateData.status = data.status;

    return prisma.session.update({
      where: { id: sessionId },
      data: updateData,
      include: { creator: true },
    });
  }

  static async deleteSession(creator: UserLike, sessionId: number): Promise<void> {
    const session = await prisma.session.findFirst({
      where: { id: sessionId, creatorId: creator.id },
    });
    if (!session) throw new NotFoundError('Session not found or not owned by you.');
    await prisma.session.delete({ where: { id: sessionId } });
  }

  static async getPublicCatalog(search: string = '') {
    const where: any = { status: 'published' };
    if (search) {
      where.title = { contains: search, mode: 'insensitive' };
    }
    return prisma.session.findMany({
      where,
      include: { creator: true, bookings: true },
      orderBy: { datetime: 'asc' },
    });
  }

  static async getSessionById(id: number) {
    return prisma.session.findUnique({
      where: { id },
      include: { creator: true, bookings: true },
    });
  }

  static async getCreatorSessions(creator: UserLike) {
    return prisma.session.findMany({
      where: { creatorId: creator.id },
      include: { creator: true, bookings: true },
      orderBy: { datetime: 'asc' },
    });
  }
}
