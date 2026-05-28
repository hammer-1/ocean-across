import { Router } from 'express';
import multer from 'multer';
import { SessionController } from './sessions.controller';
import { authenticate, optionalAuth } from '../../middleware/auth';
import { requireCreator } from '../../middleware/requireRole';
import { uploadFile } from '../../lib/s3';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { Request, Response, NextFunction } from 'express';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// Middleware: if multipart with thumbnail file, upload to S3 and set body.thumbnail
async function handleThumbnailUpload(req: Request, _res: Response, next: NextFunction): Promise<void> {
  if (req.file) {
    const ext = path.extname(req.file.originalname) || '.jpg';
    const key = `${uuidv4()}${ext}`;
    const storedPath = await uploadFile(key, req.file.buffer, req.file.mimetype);
    req.body.thumbnail = storedPath;
  }
  next();
}

// ── Routes ──────────────────────────────────────────────────
// GET /api/sessions/
router.get('/', authenticate, SessionController.list);

// GET /api/sessions/:pk/
router.get('/:pk(\\d+)/', authenticate, SessionController.detail);

// ── Creator routes ─────────────────────────────────────────
// GET /api/sessions/creator/
router.get('/creator/', authenticate, requireCreator, SessionController.creatorList);

// POST /api/sessions/creator/
router.post(
  '/creator/',
  authenticate,
  requireCreator,
  upload.single('thumbnail'),
  handleThumbnailUpload,
  SessionController.creatorCreate,
);

// GET /api/sessions/creator/:pk/
router.get('/creator/:pk(\\d+)/', authenticate, requireCreator, SessionController.creatorDetail);

// PATCH /api/sessions/creator/:pk/
router.patch(
  '/creator/:pk(\\d+)/',
  authenticate,
  requireCreator,
  upload.single('thumbnail'),
  handleThumbnailUpload,
  SessionController.creatorUpdate,
);

// PUT /api/sessions/creator/:pk/
router.put(
  '/creator/:pk(\\d+)/',
  authenticate,
  requireCreator,
  upload.single('thumbnail'),
  handleThumbnailUpload,
  SessionController.creatorUpdate,
);

// DELETE /api/sessions/creator/:pk/
router.delete('/creator/:pk(\\d+)/', authenticate, requireCreator, SessionController.creatorDelete);

export default router;
