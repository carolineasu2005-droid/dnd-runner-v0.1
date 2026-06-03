import type { FastifyInstance } from 'fastify';
import { sessionService } from '../services/sessionService.js';
import { withErrorHandling, success, list } from '../lib/response.js';

export function sessionRoutes(app: FastifyInstance) {
  // GET /api/v1/campaigns/:campaignId/sessions
  app.get<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/sessions',
    async (request, reply) => {
      const { page, pageSize } = request.query as { page?: string; pageSize?: string };
      return withErrorHandling(reply, async () => {
        const result = await sessionService.listByCampaign(
          request.params.campaignId,
          parseInt(page || '1'),
          parseInt(pageSize || '50'),
        );
        return list(result.data, result.total, parseInt(page || '1'), parseInt(pageSize || '50'));
      });
    },
  );

  // GET /api/v1/sessions/:id
  app.get<{ Params: { id: string } }>(
    '/api/v1/sessions/:id',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await sessionService.getById(request.params.id)),
      );
    },
  );

  // POST /api/v1/campaigns/:campaignId/sessions
  app.post<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/sessions',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await sessionService.create({
          ...(request.body as never),
          campaign_id: request.params.campaignId,
        })),
      );
    },
  );

  // PATCH /api/v1/sessions/:id
  app.patch<{ Params: { id: string } }>(
    '/api/v1/sessions/:id',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await sessionService.update(request.params.id, request.body as never)),
      );
    },
  );

  // POST /api/v1/sessions/:id/start
  app.post<{ Params: { id: string } }>(
    '/api/v1/sessions/:id/start',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await sessionService.start(request.params.id)),
      );
    },
  );

  // POST /api/v1/sessions/:id/end
  app.post<{ Params: { id: string } }>(
    '/api/v1/sessions/:id/end',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await sessionService.end(request.params.id)),
      );
    },
  );
}
