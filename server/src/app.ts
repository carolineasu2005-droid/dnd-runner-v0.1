import Fastify from 'fastify';
import { registerRoutes } from './routes/index.js';

export function buildApp() {
  const app = Fastify({
    logger: {
      level: 'info',
    },
  });

  registerRoutes(app);

  return app;
}
