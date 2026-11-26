import mongoose from 'mongoose';
import { config } from './config';

let isConnecting = false;

export const connectDB = async (): Promise<void> => {
  if (!config.mongoUri) {
    console.error('[Database Error] MONGO_URI is missing from your .env file.');
    return;
  }

  if (isConnecting || mongoose.connection.readyState === 1) {
    return;
  }

  isConnecting = true;

  try {
    const conn = await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[Database] MongoDB Connected successfully: ${conn.connection.host}`);
    isConnecting = false;
  } catch (error: any) {
    console.error(`[Database Warning] MongoDB connection attempt failed: ${error.message}`);
    console.log('[Database Info] Retrying MongoDB connection in 5 seconds... (Server stays running)');
    isConnecting = false;
    setTimeout(connectDB, 5000);
  }
};

mongoose.connection.on('disconnected', () => {
  console.log('[Database Warning] MongoDB disconnected. Reconnecting in 5 seconds...');
  setTimeout(connectDB, 5000);
});

export default connectDB;
