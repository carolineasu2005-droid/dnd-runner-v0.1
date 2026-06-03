import { FastifyInstance } from 'fastify';
import { appConfig } from '../config/appConfig.js';

export function healthRoutes(app: FastifyInstance) {
  app.get('/health', async () => {
    return {
      ok: true,
      data: {
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: appConfig.appVersion,
        schemaVersion: appConfig.schemaVersion,
      },
    };
  });
}
