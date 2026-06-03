import type { FastifyInstance } from 'fastify';
import { backupService } from '../services/backupService.js';
import { withErrorHandling, success, list } from '../lib/response.js';

export function backupRoutes(app: FastifyInstance) {
  // GET /api/v1/backups
  app.get('/api/v1/backups', async (request, reply) => {
    const { page, pageSize } = request.query as { page?: string; pageSize?: string };
    return withErrorHandling(reply, async () => {
      const result = await backupService.list(
        parseInt(page || '1'),
        parseInt(pageSize || '50'),
      );
      return list(result.data, result.total, parseInt(page || '1'), parseInt(pageSize || '50'));
    });
  });

  // GET /api/v1/backups/:id
  app.get<{ Params: { id: string } }>(
    '/api/v1/backups/:id',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await backupService.getById(request.params.id)),
      );
    },
  );

  // POST /api/v1/backups
  app.post('/api/v1/backups', async (request, reply) => {
    const body = (request.body || {}) as { campaignId?: string; reason?: string };
    return withErrorHandling(reply, async () =>
      success(await backupService.createBackup(body.campaignId, body.reason)),
    );
  });
}
