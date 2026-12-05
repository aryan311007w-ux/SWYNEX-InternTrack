import { env } from '../config/env.js';

/**
 * Return Express API health metadata.
 * Implemented in Task 1 to verify server startup and routing.
 */
export function getHealth(_req, res) {
  res.status(200).json({
    success: true,
    data: {
      status: 'ok',
      service: 'InternTrack API',
      environment: env.nodeEnv,
      uptimeSeconds: Number(process.uptime().toFixed(2)),
      timestamp: new Date().toISOString(),
    },
  });
}
