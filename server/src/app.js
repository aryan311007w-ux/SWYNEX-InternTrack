import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import apiRouter from './routes/index.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

/**
 * Create and configure the Express application instance.
 */
export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/', (_req, res) => {
    res.status(200).json({
      success: true,
      data: {
        message: 'InternTrack API (Task 2)',
        healthCheck: '/api/health',
        endpoints: {
          jobs: '/api/jobs',
          auth: '/api/auth',
        },
      },
    });
  });

  app.use('/api', apiRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

const app = createApp();

export default app;
