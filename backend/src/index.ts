import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { globalLimiter } from './middleware/rateLimiter';
import authRoutes from './routes/authRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import incidentRoutes from './routes/incidentRoutes';
import alertRoutes from './routes/alertRoutes';
import serviceRoutes from './routes/serviceRoutes';
import { initializeJwtSecret } from './config/secret';
import logger from './utils/logger';
import { metricsRegistry, requestMetricsMiddleware } from './utils/metrics';

const app = express();
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0';

// Trust the first proxy (Next.js server) to correctly extract the client's IP for rate limiting
app.set('trust proxy', 1);

// Global Security Middlewares
app.use(express.json());
app.use(cookieParser());

// Strict CORS configuration
const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3001',
  'http://localhost:3002',
  'http://127.0.0.1:3002',
];

if (process.env.ALLOWED_ORIGINS) {
  const envOrigins = process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim());
  allowedOrigins.push(...envOrigins);
}

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin, matched origins, or raw IPv4 hosts (for AWS deployments)
      const isIpOrigin = origin && /^https?:\/\/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}(:\d+)?$/.test(origin);
      if (!origin || allowedOrigins.includes(origin) || isIpOrigin) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  })
);

// Standard HTTP Security Headers (Principle of Least Privilege & Clickjacking mitigation)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none';");
  next();
});

// Apply rate limiting to all requests
app.use(globalLimiter);
app.use(requestMetricsMiddleware);

app.get('/healthz', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.get('/metrics', async (_req, res, next) => {
  try {
    res.set('Content-Type', metricsRegistry.contentType);
    res.end(await metricsRegistry.metrics());
  } catch (error) {
    next(error);
  }
});

// API Route Mounts
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/services', serviceRoutes);

// Catch-all route
app.use((req, res) => {
  res.status(404).json({ message: 'Resource not found.' });
});

// Error handling middleware (Do not leak SQL or raw system logs to client)
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error(
    {
      err,
      method: req.method,
      path: req.path,
    },
    'Unhandled application error'
  );
  res.status(500).json({ message: 'An internal server error occurred.' });
});

export async function startServer() {
  await initializeJwtSecret();
  return app.listen(Number(PORT), HOST, () => {
    logger.info({ host: HOST, port: PORT }, 'MetroCore API server started');
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    logger.fatal({ err: error }, 'Failed to initialize required secrets');
    process.exit(1);
  });
}

export default app;
