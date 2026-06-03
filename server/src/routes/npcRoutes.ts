import type { FastifyInstance } from 'fastify';
import { npcService } from '../services/npcService.js';
import { withErrorHandling, success, list } from '../lib/response.js';

export function npcRoutes(app: FastifyInstance) {
  // GET /api/v1/campaigns/:campaignId/npcs
  app.get<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/npcs',
    async (request, reply) => {
      const { page, pageSize } = request.query as { page?: string; pageSize?: string };
      return withErrorHandling(reply, async () => {
        const result = await npcService.listByCampaign(
          request.params.campaignId,
          parseInt(page || '1'),
          parseInt(pageSize || '50'),
        );
        return list(result.data, result.total, parseInt(page || '1'), parseInt(pageSize || '50'));
      });
    },
  );

  // GET /api/v1/npcs/:id
  app.get<{ Params: { id: string } }>(
    '/api/v1/npcs/:id',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await npcService.getById(request.params.id)),
      );
    },
  );

  // POST /api/v1/campaigns/:campaignId/npcs
  app.post<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/npcs',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await npcService.create({
          ...(request.body as never),
          campaign_id: request.params.campaignId,
        })),
      );
    },
  );

  // PATCH /api/v1/npcs/:id
  app.patch<{ Params: { id: string } }>(
    '/api/v1/npcs/:id',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await npcService.update(request.params.id, request.body as never)),
      );
    },
  );

  // POST /api/v1/npcs/:id/soft-delete
  app.post<{ Params: { id: string } }>(
    '/api/v1/npcs/:id/soft-delete',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await npcService.softDelete(request.params.id)),
      );
    },
  );
}
