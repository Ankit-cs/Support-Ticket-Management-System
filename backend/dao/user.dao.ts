import User, { IUser, UserRole } from '../models/user.model';

export const findUserByEmail = async (email: string): Promise<IUser | null> => {
  return await User.findOne({ email });
};

export const findUserByEmailWithPassword = async (email: string): Promise<IUser | null> => {
  return await User.findOne({ email }).select('+password');
};

export const findUserById = async (id: string): Promise<IUser | null> => {
  return await User.findById(id);
};

export const createUser = async (userData: {
  name: string;
  email: string;
  password?: string;
  role?: UserRole;
}): Promise<IUser> => {
  const newUser = new User(userData);
  return await newUser.save();
};

export const getAllUsers = async (): Promise<IUser[]> => {
  return await User.find().select('-__v');
};
