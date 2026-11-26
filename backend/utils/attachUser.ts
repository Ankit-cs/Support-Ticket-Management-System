import { Request, Response, NextFunction } from 'express';
import { findUserById } from '../dao/user.dao';
import { verifyToken } from './helper';

declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

export const attachUser = async (req: Request, _res: Response, next: NextFunction) => {
  const token =
    req.cookies?.accessToken ||
    (req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.split(' ')[1]
      : null);

  if (!token) return next();

  try {
    const decoded = verifyToken(token);
    const user = await findUserById(decoded.id);
    if (user) {
      req.user = user;
    }
    next();
  } catch (_error) {
    next();
  }
};
