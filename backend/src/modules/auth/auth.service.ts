import prisma from '../../db/client';
import { issueTokens } from '../../lib/jwt';
import { TokenPair } from '../../types';
import crypto from 'crypto';

interface UserLike {
  id: number;
  email: string;
  role: string;
}

export class AuthService {
  static issueTokens(user: UserLike): TokenPair {
    return issueTokens(user.id, user.email, user.role);
  }

  static async setRole(user: UserLike, role: string): Promise<TokenPair> {
    if (role !== 'user' && role !== 'creator') {
      throw new Error(`Invalid role: '${role}'. Must be 'user' or 'creator'.`);
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { role },
    });
    return issueTokens(user.id, user.email, role);
  }

  static async updateProfile(user: UserLike, name?: string, avatarUrl?: string) {
    const data: Record<string, string> = {};
    if (name) data.name = name;
    if (avatarUrl) data.avatarUrl = avatarUrl;
    return prisma.user.update({
      where: { id: user.id },
      data,
    });
  }

  static hashPassword(password: string): string {
    return crypto.createHash('sha256').update(password).digest('hex');
  }

  static async register(email: string, password: string, name: string) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new Error('A user with this email already exists.');
    }

    const hashedPassword = AuthService.hashPassword(password);
    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name },
    });

    return user;
  }

  static async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new Error('Invalid email or password.');
    }

    const hashedPassword = AuthService.hashPassword(password);
    if (user.password !== hashedPassword) {
      throw new Error('Invalid email or password.');
    }

    if (!user.isActive) {
      throw new Error('Account is disabled.');
    }

    return user;
  }
}
