import type { FastifyInstance } from 'fastify';
import { exportService } from '../services/exportService.js';
import { withErrorHandling, success } from '../lib/response.js';

export function exportRoutes(app: FastifyInstance) {
  // GET /api/v1/campaigns/:campaignId/export-json
  app.get<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/export-json',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await exportService.exportCampaign(request.params.campaignId)),
      );
    },
  );

  // GET /api/v1/exports
  app.get('/api/v1/exports', async (request, reply) => {
    return withErrorHandling(reply, async () =>
      success(await exportService.listExports()),
    );
  });
}
