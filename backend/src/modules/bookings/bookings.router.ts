import { Router } from 'express';
import { BookingController } from './bookings.controller';
import { authenticate } from '../../middleware/auth';
import { requireCreator } from '../../middleware/requireRole';
import { bookingRateLimit } from '../../middleware/rateLimit';

const router = Router();

// GET /api/bookings/ — user's bookings
router.get('/', authenticate, BookingController.list);

// POST /api/bookings/sessions/:session_id/book/ — book a session (rate limited)
router.post('/sessions/:session_id(\\d+)/book/', authenticate, bookingRateLimit, BookingController.book);

// DELETE /api/bookings/:booking_id/cancel/ — cancel a booking
router.delete('/:booking_id(\\d+)/cancel/', authenticate, BookingController.cancel);

export default router;
