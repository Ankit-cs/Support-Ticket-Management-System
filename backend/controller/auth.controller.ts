import { Request, Response } from 'express';
import { cookieOptions } from '../config/config';
import { loginUser, registerUser } from '../services/auth.service';
import wrapAsync from '../utils/tryCatchWrapper';

export const register_user = wrapAsync(async (req: Request, res: Response) => {
  const { name, email, password, role } = req.body;
  const { token, user } = await registerUser({ name, email, password, role });

  res.cookie('accessToken', token, cookieOptions);
  return res.status(201).json({
    success: true,
    message: 'User registered successfully',
    token,
    user,
  });
});

export const login_user = wrapAsync(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const { token, user } = await loginUser(email, password);

  res.cookie('accessToken', token, cookieOptions);
  return res.status(200).json({
    success: true,
    message: 'Login successful',
    token,
    user,
  });
});

export const logout_user = wrapAsync(async (_req: Request, res: Response) => {
  res.clearCookie('accessToken', cookieOptions);
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

export const get_current_user = wrapAsync(async (req: Request, res: Response) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
});
