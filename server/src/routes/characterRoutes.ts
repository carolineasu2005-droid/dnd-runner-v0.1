import type { FastifyInstance } from 'fastify';
import { characterService } from '../services/characterService.js';
import { withErrorHandling, success, list } from '../lib/response.js';

export function characterRoutes(app: FastifyInstance) {
  // GET /api/v1/campaigns/:campaignId/characters
  app.get<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/characters',
    async (request, reply) => {
      const { page, pageSize } = request.query as { page?: string; pageSize?: string };
      return withErrorHandling(reply, async () => {
        const result = await characterService.listByCampaign(
          request.params.campaignId,
          parseInt(page || '1'),
          parseInt(pageSize || '50'),
        );
        return list(result.data, result.total, parseInt(page || '1'), parseInt(pageSize || '50'));
      });
    },
  );

  // GET /api/v1/characters/:id
  app.get<{ Params: { id: string } }>(
    '/api/v1/characters/:id',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await characterService.getById(request.params.id)),
      );
    },
  );

  // POST /api/v1/campaigns/:campaignId/characters
  app.post<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/characters',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await characterService.create({
          ...(request.body as never),
          campaign_id: request.params.campaignId,
        })),
      );
    },
  );

  // PATCH /api/v1/characters/:id
  app.patch<{ Params: { id: string } }>(
    '/api/v1/characters/:id',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await characterService.update(request.params.id, request.body as never)),
      );
    },
  );

  // PATCH /api/v1/characters/:id/stats
  app.patch<{ Params: { id: string } }>(
    '/api/v1/characters/:id/stats',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await characterService.updateStats(request.params.id, request.body as never)),
      );
    },
  );

  // POST /api/v1/characters/:id/soft-delete
  app.post<{ Params: { id: string } }>(
    '/api/v1/characters/:id/soft-delete',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await characterService.softDelete(request.params.id)),
      );
    },
  );
}
