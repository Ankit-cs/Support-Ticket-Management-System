import { Request, Response, NextFunction } from 'express';

declare global {
  namespace Express {
    interface Request {
      cookies?: Record<string, string>;
    }
  }
}

export const parseCookiesMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  const cookieHeader = req.headers.cookie;
  const cookies: Record<string, string> = {};

  if (cookieHeader) {
    cookieHeader.split(';').forEach((cookie) => {
      const parts = cookie.split('=');
      const key = parts[0]?.trim();
      const val = parts.slice(1).join('=').trim();
      if (key) {
        cookies[key] = decodeURIComponent(val);
      }
    });
  }

  req.cookies = cookies;
  next();
};
