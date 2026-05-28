import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '8000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',

  // Database
  databaseUrl:
    process.env.DATABASE_URL ||
    `postgresql://${process.env.POSTGRES_USER || 'oceanuser'}:${process.env.POSTGRES_PASSWORD || 'oceanpass'}@${process.env.POSTGRES_HOST || 'db'}:${process.env.POSTGRES_PORT || '5432'}/${process.env.POSTGRES_DB || 'oceanacross'}`,

  // JWT
  jwtSecret: process.env.DJANGO_SECRET_KEY || 'fallback-dev-key',
  jwtAccessLifetimeMinutes: parseInt(process.env.JWT_ACCESS_TOKEN_LIFETIME_MINUTES || '60', 10),
  jwtRefreshLifetimeDays: parseInt(process.env.JWT_REFRESH_TOKEN_LIFETIME_DAYS || '7', 10),

  // Frontend
  frontendBase: process.env.FRONTEND_BASE || 'http://localhost',

  // MinIO / S3
  minioEndpoint: process.env.MINIO_ENDPOINT || 'http://minio:9000',
  minioAccessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
  minioSecretKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
  minioBucket: process.env.MINIO_BUCKET || 'ocean-across',
};

// Set DATABASE_URL for Prisma if not already set
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = config.databaseUrl;
}
