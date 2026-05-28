export interface AppUser {
  id: number;
  email: string;
  name: string;
  avatarUrl: string;
  role: string;
  isActive: boolean;
  isStaff: boolean;
  password: string;
  lastLogin: Date | null;
  isSuperuser: boolean;
  createdAt: Date;
}

declare global {
  namespace Express {
    interface Request {
      user?: AppUser;
    }
  }
}

export interface JwtPayload {
  userId: number;
  email: string;
  role: string;
  type: 'access' | 'refresh';
  jti?: string;
}

export interface TokenPair {
  access: string;
  refresh: string;
}

export interface ApiError {
  error: string;
}
