import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';
import authRouter from './routes/auth';
import apiRouter from './routes/api';
import usersRouter from './routes/users';
import eventsRouter from './routes/events';
import purchasesRouter from './routes/purchases';
import adminRouter from './routes/admin';
import vendorsRouter from './routes/vendors';
import { errorHandler } from './middleware/errorHandler';

const app = express();

// CORS configuration - allow all origins for development
app.use(cors({
  origin: true, // Allow all origins in development
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(morgan('dev'));

// connect to MongoDB
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/gatherup';
mongoose
  .connect(MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });

// auth and users
app.use('/auth', authRouter);
app.use('/users', usersRouter);

// api
app.use('/api', apiRouter);

// feature routers
app.use('/events', eventsRouter);
app.use('/tickets', purchasesRouter); // tickets/purchases mounting kept simple; purchasesRouter has /purchase and /my
app.use('/purchases', purchasesRouter);
app.use('/admin', adminRouter);
app.use('/api/vendors', vendorsRouter);

// basic healthcheck
app.get('/health', (_, res) => res.json({ status: 'ok' }));

// error handling
app.use(errorHandler);

export default app;