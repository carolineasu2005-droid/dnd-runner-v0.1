import type { FastifyInstance } from 'fastify';
import { locationService } from '../services/locationService.js';
import { withErrorHandling, success, list } from '../lib/response.js';

export function locationRoutes(app: FastifyInstance) {
  // GET /api/v1/campaigns/:campaignId/locations
  app.get<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/locations',
    async (request, reply) => {
      const { page, pageSize } = request.query as { page?: string; pageSize?: string };
      return withErrorHandling(reply, async () => {
        const result = await locationService.listByCampaign(
          request.params.campaignId,
          parseInt(page || '1'),
          parseInt(pageSize || '50'),
        );
        return list(result.data, result.total, parseInt(page || '1'), parseInt(pageSize || '50'));
      });
    },
  );

  // GET /api/v1/locations/:id
  app.get<{ Params: { id: string } }>(
    '/api/v1/locations/:id',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await locationService.getById(request.params.id)),
      );
    },
  );

  // POST /api/v1/campaigns/:campaignId/locations
  app.post<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/locations',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await locationService.create({
          ...(request.body as never),
          campaign_id: request.params.campaignId,
        })),
      );
    },
  );

  // PATCH /api/v1/locations/:id
  app.patch<{ Params: { id: string } }>(
    '/api/v1/locations/:id',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await locationService.update(request.params.id, request.body as never)),
      );
    },
  );

  // POST /api/v1/locations/:id/soft-delete
  app.post<{ Params: { id: string } }>(
    '/api/v1/locations/:id/soft-delete',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await locationService.softDelete(request.params.id)),
      );
    },
  );
}
