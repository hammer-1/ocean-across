import express from 'express';
import cors from 'cors';
import { config } from './config';
import { errorHandler } from './middleware/errorHandler';
import { ensureBucket } from './lib/s3';

import authRouter from './modules/auth/auth.router';
import sessionsRouter from './modules/sessions/sessions.router';
import bookingsRouter from './modules/bookings/bookings.router';
import { BookingController } from './modules/bookings/bookings.controller';
import { authenticate } from './middleware/auth';
import { requireCreator } from './middleware/requireRole';

const app = express();

// ── Global middleware ─────────────────────────────────────────
app.use(
  cors({
    origin: ['http://localhost', 'http://localhost:3000', 'http://127.0.0.1'],
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes ─────────────────────────────────────────────────────
app.use('/api/auth', authRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/api/bookings', bookingsRouter);

// Creator bookings overview lives under sessions URL path
app.get('/api/sessions/creator/bookings/', authenticate, requireCreator, BookingController.creatorOverview);

// ── Error handler ──────────────────────────────────────────────
app.use(errorHandler);

// ── Start ──────────────────────────────────────────────────────
async function main() {
  try {
    await ensureBucket();
    console.log('MinIO bucket ensured.');
  } catch (e) {
    console.warn('Could not ensure MinIO bucket (will retry on upload):', (e as Error).message);
  }

  app.listen(config.port, '0.0.0.0', () => {
    console.log(`Backend (Node.js) listening on port ${config.port}`);
  });
}

main();
