import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { globalLimiter } from './middleware/rateLimiter';
import authRoutes from './routes/authRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import incidentRoutes from './routes/incidentRoutes';
import alertRoutes from './routes/alertRoutes';
import serviceRoutes from './routes/serviceRoutes';

const app = express();
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0';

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
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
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
  console.error('Unhandled Application Error:', err.message || err);
  res.status(500).json({ message: 'An internal server error occurred.' });
});

// Start the server
const server = app.listen(Number(PORT), HOST, () => {
  console.log(`MetroCore API Server running on http://${HOST}:${PORT}`);
});
export default server;
