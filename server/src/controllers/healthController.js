import { env } from '../config/env.js';
import { isDatabaseConnected } from '../config/db.js';

/**
 * Return Express API and database health metadata.
 */
export function getHealth(_req, res) {
  res.status(200).json({
    success: true,
    data: {
      status: 'ok',
      service: 'InternTrack API',
      environment: env.nodeEnv,
      database: isDatabaseConnected() ? 'connected' : 'disconnected',
      uptimeSeconds: Number(process.uptime().toFixed(2)),
      timestamp: new Date().toISOString(),
    },
  });
}
