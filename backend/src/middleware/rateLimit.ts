import rateLimit from 'express-rate-limit';

export const bookingRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  keyGenerator: (req) => {
    return req.user?.id?.toString() || req.ip || 'unknown';
  },
  handler: (_req, res) => {
    res.status(429).json({ error: 'Too many requests. Try again later.' });
  },
});
