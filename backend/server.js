import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';

import connectDB from './config/db.js';
import { startAlertWatcher } from './utils/alertWatcher.js';

import authRoutes from './routes/authRoutes.js';
import coinsRoutes from './routes/coinsRoutes.js';
import holdingsRoutes from './routes/holdingsRoutes.js';
import alertsRoutes from './routes/alertsRoutes.js';

dotenv.config();

const app = express();

// --- Middleware ---
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

// Basic rate limiting to protect both our server and the CoinGecko quota
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please slow down.' },
});
app.use('/api', apiLimiter);

// --- Routes ---
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/coins', coinsRoutes);
app.use('/api/holdings', holdingsRoutes);
app.use('/api/alerts', alertsRoutes);

// --- 404 handler ---
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// --- Global error handler ---
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  startAlertWatcher();
  app.listen(PORT, () => {
    console.log(`Crypto Tracker API running on port ${PORT}`);
  });
};

start();
