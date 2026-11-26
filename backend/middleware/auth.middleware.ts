import { Request, Response, NextFunction } from 'express';
import { findUserById } from '../dao/user.dao';
import { verifyToken } from '../utils/helper';
import { ForbiddenError, UnauthorizedError } from '../utils/errorHandler';

export const authMiddleware = async (req: Request, _res: Response, next: NextFunction) => {
  const token =
    req.cookies?.accessToken ||
    (req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.split(' ')[1]
      : null);

  if (!token) {
    return next(new UnauthorizedError('Authentication token required'));
  }

  try {
    const decoded = verifyToken(token);
    const user = await findUserById(decoded.id);

    if (!user) {
      return next(new UnauthorizedError('User account not found'));
    }

    req.user = user;
    next();
  } catch (_error) {
    return next(new UnauthorizedError('Invalid or expired authentication token'));
  }
};

export const requireAdmin = (req: Request, _res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new UnauthorizedError('Authentication required'));
  }

  if (req.user.role !== 'ADMIN') {
    return next(new ForbiddenError('Access restricted to administrators only'));
  }

  next();
};
