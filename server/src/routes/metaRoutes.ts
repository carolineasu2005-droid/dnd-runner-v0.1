import type { FastifyInstance } from 'fastify';
import { appConfig } from '../config/appConfig.js';

export function metaRoutes(app: FastifyInstance) {
  app.get('/api/v1/meta', async () => ({
    ok: true,
    data: {
      appVersion: appConfig.appVersion,
      schemaVersion: '0.1.0',
    },
  }));
}
