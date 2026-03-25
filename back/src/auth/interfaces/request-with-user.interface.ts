import { Role } from '@prisma/client';
import { Request } from 'express';

export interface RequestWithUser extends Request {
  user: {
    userId: number;
    email: string;
    role: Role;
    sub?: number;
    refreshToken?: string;
  };
}
