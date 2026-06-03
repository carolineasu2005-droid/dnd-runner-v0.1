import type { FastifyInstance } from 'fastify';
import { questService } from '../services/questService.js';
import { withErrorHandling, success, list } from '../lib/response.js';

export function questRoutes(app: FastifyInstance) {
  // GET /api/v1/campaigns/:campaignId/quests
  app.get<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/quests',
    async (request, reply) => {
      const { page, pageSize } = request.query as { page?: string; pageSize?: string };
      return withErrorHandling(reply, async () => {
        const result = await questService.listByCampaign(
          request.params.campaignId,
          parseInt(page || '1'),
          parseInt(pageSize || '50'),
        );
        return list(result.data, result.total, parseInt(page || '1'), parseInt(pageSize || '50'));
      });
    },
  );

  // GET /api/v1/quests/:id
  app.get<{ Params: { id: string } }>(
    '/api/v1/quests/:id',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await questService.getById(request.params.id)),
      );
    },
  );

  // POST /api/v1/campaigns/:campaignId/quests
  app.post<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/quests',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await questService.create({
          ...(request.body as never),
          campaign_id: request.params.campaignId,
        })),
      );
    },
  );

  // PATCH /api/v1/quests/:id
  app.patch<{ Params: { id: string } }>(
    '/api/v1/quests/:id',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await questService.update(request.params.id, request.body as never)),
      );
    },
  );

  // POST /api/v1/quests/:id/soft-delete
  app.post<{ Params: { id: string } }>(
    '/api/v1/quests/:id/soft-delete',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await questService.softDelete(request.params.id)),
      );
    },
  );
}
