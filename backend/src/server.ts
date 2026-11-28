import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { connectDB } from './config/db';
import incidentRoutes from './routes/incidents';
import { errorHandler, notFound } from './middleware/errorHandler';
import { apiKeyAuth } from './middleware/auth';

dotenv.config();

const app = express();
app.set('trust proxy', 1); // Required behind Render / reverse proxy for express-rate-limit
const PORT = process.env.PORT || 4000;

// ─── Security middleware ──────────────────────────────────────────────────────

app.use(helmet());

const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (curl, Postman, server-to-server) or wildcard
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS: origin '${origin}' not allowed`));
      }
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-API-Key', 'X-Performed-By'],
    credentials: true,
  })
);

// ─── Rate limiting ────────────────────────────────────────────────────────────

const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
  max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

app.use('/api', limiter);

// ─── Body parsing ─────────────────────────────────────────────────────────────

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Health check (no auth required) ─────────────────────────────────────────

app.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'AEGIS Volopay Backend',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// ─── API routes (auth required) ───────────────────────────────────────────────

app.use('/api/incidents', apiKeyAuth, incidentRoutes);

// ─── 404 + error handler ──────────────────────────────────────────────────────

app.use(notFound);
app.use(errorHandler);

// ─── Start server ─────────────────────────────────────────────────────────────

const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`\n🛡️  AEGIS Volopay Backend`);
    console.log(`   Environment : ${process.env.NODE_ENV || 'development'}`);
    console.log(`   Port        : ${PORT}`);
    console.log(`   Health      : http://localhost:${PORT}/health`);
    console.log(`   API         : http://localhost:${PORT}/api/incidents\n`);
  });
};

start().catch(console.error);

export default app;
