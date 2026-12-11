import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import dns from 'dns/promises';
import { config } from './config.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import propertyRoutes from './routes/properties.js';
import adminRoutes from './routes/admin.js';

const app = express();

if (config.isProd) app.set('trust proxy', 1);

app.use(helmet());

app.use(
  cors({
    origin: [config.frontendUrl, process.env.ADMIN_FRONTEND_URL].filter(Boolean),
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

// Health & internet connectivity check
app.get('/api/health', async (_req, res) => {
  try {
    await dns.lookup('supabase.co');
    return res.json({
      online: true,
      status: 'ok',
      service: 'housing-scheme-backend',
      time: new Date().toISOString(),
    });
  } catch {
    return res.status(503).json({
      online: false,
      status: 'offline',
      message: 'No internet connection. Please connect to Wi-Fi.',
      time: new Date().toISOString(),
    });
  }
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/admin', adminRoutes);

// Unknown API route
app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      message: 'Invalid request body.',
    });
  }

  console.error('[unhandled]', err);

  return res.status(500).json({
    message: 'Internal server error.',
  });
});

export default app;