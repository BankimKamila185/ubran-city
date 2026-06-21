import { NextFunction, Request, Response } from 'express';
import client from 'prom-client';

export const metricsRegistry = new client.Registry();

client.collectDefaultMetrics({
  prefix: 'metrocore_',
  register: metricsRegistry,
});

const httpRequestDuration = new client.Histogram({
  name: 'metrocore_http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
});

const httpRequestsTotal = new client.Counter({
  name: 'metrocore_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
});

metricsRegistry.registerMetric(httpRequestDuration);
metricsRegistry.registerMetric(httpRequestsTotal);

function getRouteLabel(req: Request): string {
  if (req.route?.path) {
    return `${req.baseUrl}${req.route.path}`;
  }

  return req.path;
}

export function requestMetricsMiddleware(req: Request, res: Response, next: NextFunction) {
  const endTimer = httpRequestDuration.startTimer();

  res.on('finish', () => {
    const labels = {
      method: req.method,
      route: getRouteLabel(req),
      status_code: String(res.statusCode),
    };

    httpRequestsTotal.inc(labels);
    endTimer(labels);
  });

  next();
}
