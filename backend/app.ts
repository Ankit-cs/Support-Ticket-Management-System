import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import { config } from './config/config';
import connectDB from './config/db.config';
import authRoutes from './routes/auth.routes';
import ticketRoutes from './routes/ticket.routes';
import { attachUser } from './utils/attachUser';
import { errorHandler } from './utils/errorHandler';
import { registerTicketEventListeners } from './events/ticket.listeners';
import { parseCookiesMiddleware } from './middleware/cookie.middleware';

const app: Application = express();

app.use(
  cors({
    origin: [
      config.clientUrl,
      'http://localhost:3000',
      'http://localhost:5173',
      'http://127.0.0.1:3000',
    ],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(parseCookiesMiddleware);
app.use(attachUser);

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'support-ticket-backend',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  app.listen(config.port, () => {
    connectDB();
    registerTicketEventListeners();
    console.log(`[Server] Support Ticket API running on http://localhost:${config.port}`);
  });
}

export default app;
