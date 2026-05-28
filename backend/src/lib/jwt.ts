import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config';
import { JwtPayload, TokenPair } from '../types';
import prisma from '../db/client';

export function signAccessToken(userId: number, email: string, role: string): string {
  const payload: JwtPayload = { userId, email, role, type: 'access' };
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: `${config.jwtAccessLifetimeMinutes}m`,
  });
}

export function signRefreshToken(userId: number, email: string, role: string): string {
  const jti = uuidv4();
  const payload: JwtPayload = { userId, email, role, type: 'refresh', jti };
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: `${config.jwtRefreshLifetimeDays}d`,
  });
}

export function issueTokens(userId: number, email: string, role: string): TokenPair {
  return {
    access: signAccessToken(userId, email, role),
    refresh: signRefreshToken(userId, email, role),
  };
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, config.jwtSecret) as JwtPayload;
}

export async function blacklistToken(jti: string, userId: number, expiresAt: Date): Promise<void> {
  await prisma.tokenBlacklist.create({
    data: { jti, userId, expiresAt },
  });
}

export async function isTokenBlacklisted(jti: string): Promise<boolean> {
  const entry = await prisma.tokenBlacklist.findUnique({ where: { jti } });
  return !!entry;
}
