import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';

/**
 * Start the Express HTTP server and attempt MongoDB connection safely.
 */
async function startServer() {
  const dbConnected = await connectDatabase();

  if (!dbConnected) {
    console.warn(
      '[InternTrack API] Server starting without an active MongoDB connection. Database-backed routes will return 503 until MongoDB is reachable.'
    );
  }

  const server = app.listen(env.port, () => {
    console.log(
      `[InternTrack API] Listening on http://localhost:${env.port} (${env.nodeEnv})`
    );
    console.log(
      `[InternTrack API] Health check available at http://localhost:${env.port}/api/health`
    );
  });

  return server;
}

const serverPromise = startServer();

export default serverPromise;
