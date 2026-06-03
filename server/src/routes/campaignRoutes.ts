import type { FastifyInstance } from 'fastify';
import { campaignService } from '../services/campaignService.js';
import { withErrorHandling, success, list } from '../lib/response.js';

export function campaignRoutes(app: FastifyInstance) {
  // GET /api/v1/campaigns
  app.get('/api/v1/campaigns', async (request, reply) => {
    const { page, pageSize } = request.query as { page?: string; pageSize?: string };
    return withErrorHandling(reply, async () => {
      const result = await campaignService.list(
        parseInt(page || '1'),
        parseInt(pageSize || '50'),
      );
      return list(result.data, result.total, parseInt(page || '1'), parseInt(pageSize || '50'));
    });
  });

  // GET /api/v1/campaigns/:campaignId
  app.get<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await campaignService.getById(request.params.campaignId)),
      );
    },
  );

  // POST /api/v1/campaigns
  app.post('/api/v1/campaigns', async (request, reply) => {
    return withErrorHandling(reply, async () =>
      success(await campaignService.create(request.body as never)),
    );
  });

  // PATCH /api/v1/campaigns/:campaignId
  app.patch<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await campaignService.update(request.params.campaignId, request.body as never)),
      );
    },
  );

  // POST /api/v1/campaigns/:campaignId/archive
  app.post<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/archive',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await campaignService.archive(request.params.campaignId)),
      );
    },
  );

  // POST /api/v1/campaigns/:campaignId/restore
  app.post<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/restore',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await campaignService.restore(request.params.campaignId)),
      );
    },
  );

  // POST /api/v1/campaigns/:campaignId/soft-delete
  app.post<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/soft-delete',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await campaignService.softDelete(request.params.campaignId)),
      );
    },
  );
}
