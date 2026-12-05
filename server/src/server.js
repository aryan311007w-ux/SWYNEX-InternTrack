import app from './app.js';
import { env } from './config/env.js';

/**
 * Start the Express HTTP server.
 * Note: Database connection (connectDatabase) and full CRUD routes
 * are scheduled for Task 2; Task 1 runs the API skeleton and health check.
 */
const server = app.listen(env.port, () => {
  console.log(
    `[InternTrack API] Listening on http://localhost:${env.port} (${env.nodeEnv})`
  );
  console.log(
    `[InternTrack API] Health check available at http://localhost:${env.port}/api/health`
  );
});

export default server;
