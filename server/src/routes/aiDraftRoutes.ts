import type { FastifyInstance } from 'fastify';
import { aiDraftService } from '../services/aiDraftService.js';
import { withErrorHandling, success, list } from '../lib/response.js';

export function aiDraftRoutes(app: FastifyInstance) {
  app.get<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/ai-drafts',
    async (request, reply) => {
      const { page, pageSize } = request.query as { page?: string; pageSize?: string };
      return withErrorHandling(reply, async () => {
        const result = await aiDraftService.listByCampaign(
          request.params.campaignId,
          parseInt(page || '1'),
          parseInt(pageSize || '50'),
        );
        return list(result.data, result.total, parseInt(page || '1'), parseInt(pageSize || '50'));
      });
    },
  );

  app.get<{ Params: { id: string } }>(
    '/api/v1/ai-drafts/:id',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await aiDraftService.getById(request.params.id)),
      );
    },
  );
}
