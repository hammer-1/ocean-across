import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { verifyToken, blacklistToken, isTokenBlacklisted, issueTokens } from '../../lib/jwt';
import { AppUser } from '../../types';

function serializeUser(user: AppUser) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatar_url: user.avatarUrl,
    role: user.role,
    created_at: user.createdAt.toISOString(),
  };
}

export class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    const { email, password, name } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }

    try {
      const user = await AuthService.register(email, password, name || '');
      const tokens = AuthService.issueTokens(user);
      res.status(201).json({ ...tokens, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    try {
      const user = await AuthService.login(email, password);
      const tokens = AuthService.issueTokens(user);
      res.json({ ...tokens, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
    } catch (e: any) {
      res.status(401).json({ error: e.message });
    }
  }

  static async me(req: Request, res: Response): Promise<void> {
    res.json(serializeUser(req.user!));
  }

  static async updateProfile(req: Request, res: Response): Promise<void> {
    const user = await AuthService.updateProfile(req.user!, req.body.name, req.body.avatar_url);
    res.json(serializeUser(user));
  }

  static async setRole(req: Request, res: Response): Promise<void> {
    try {
      const tokens = await AuthService.setRole(req.user!, req.body.role);
      res.json({ role: req.body.role, ...tokens });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  }

  static async refreshToken(req: Request, res: Response): Promise<void> {
    const { refresh } = req.body;
    if (!refresh) {
      res.status(400).json({ error: 'Refresh token is required.' });
      return;
    }

    try {
      const payload = verifyToken(refresh);
      if (payload.type !== 'refresh') {
        res.status(401).json({ error: 'Invalid token type.' });
        return;
      }

      // Check blacklist
      if (payload.jti && (await isTokenBlacklisted(payload.jti))) {
        res.status(401).json({ error: 'Token has been blacklisted.' });
        return;
      }

      // Blacklist old refresh token (rotate)
      if (payload.jti) {
        const exp = new Date((payload as any).exp * 1000);
        await blacklistToken(payload.jti, payload.userId, exp);
      }

      // Issue new pair
      const tokens = issueTokens(payload.userId, payload.email, payload.role);
      res.json(tokens);
    } catch {
      res.status(401).json({ error: 'Token is invalid or expired.' });
    }
  }

  static async logout(req: Request, res: Response): Promise<void> {
    const { refresh } = req.body;
    if (!refresh) {
      res.status(400).json({ error: 'Invalid token.' });
      return;
    }

    try {
      const payload = verifyToken(refresh);
      if (payload.jti) {
        const exp = new Date((payload as any).exp * 1000);
        await blacklistToken(payload.jti, payload.userId, exp);
      }
      res.json({ message: 'Logged out successfully.' });
    } catch {
      res.status(400).json({ error: 'Invalid token.' });
    }
  }
}
