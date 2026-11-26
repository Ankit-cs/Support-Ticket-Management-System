import {
  createUser,
  findUserByEmail,
  findUserByEmailWithPassword,
  findUserById,
} from '../dao/user.dao';
import { ConflictError, NotFoundError, UnauthorizedError } from '../utils/errorHandler';
import { signToken } from '../utils/helper';
import { UserRole } from '../models/user.model';

export const registerUser = async (data: {
  name: string;
  email: string;
  password?: string;
  role?: UserRole;
}) => {
  const existingUser = await findUserByEmail(data.email);
  if (existingUser) {
    throw new ConflictError('An account with this email already exists');
  }

  const user = await createUser({
    name: data.name,
    email: data.email,
    password: data.password,
    role: data.role || 'USER',
  });

  const token = signToken({
    id: user._id.toString(),
    role: user.role,
    email: user.email,
  });

  return { token, user };
};

export const loginUser = async (email: string, password?: string) => {
  if (!email || !password) {
    throw new UnauthorizedError('Please provide both email and password');
  }

  const user = await findUserByEmailWithPassword(email);
  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const token = signToken({
    id: user._id.toString(),
    role: user.role,
    email: user.email,
  });

  return { token, user };
};

export const getCurrentUserProfile = async (userId: string) => {
  const user = await findUserById(userId);
  if (!user) {
    throw new NotFoundError('User profile not found');
  }
  return user;
};
