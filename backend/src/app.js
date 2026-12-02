import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { config } from './config.js';
import authRoutes from './routes/auth.js';

const app = express();

if (config.isProd) app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin: config.frontendUrl,
    credentials: true,
  })
);
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'housing-scheme-backend', time: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);

// Unknown API route
app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

// Malformed JSON and any other uncaught error
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid request body.' });
  }
  console.error('[unhandled]', err);
  return res.status(500).json({ message: 'Internal server error.' });
});

export default app;
