import type { FastifyInstance } from 'fastify';
import { aiDraftService } from '../services/aiDraftService.js';
import { withErrorHandling, success, list } from '../lib/response.js';

export function aiDraftRoutes(app: FastifyInstance) {
  // GET /api/v1/campaigns/:campaignId/ai-drafts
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

  // POST /api/v1/campaigns/:campaignId/ai-drafts/mock
  app.post<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/ai-drafts/mock',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await aiDraftService.createMock(
          request.params.campaignId,
          request.body as never,
        )),
      );
    },
  );

  // GET /api/v1/ai-drafts/:id
  app.get<{ Params: { id: string } }>(
    '/api/v1/ai-drafts/:id',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await aiDraftService.getById(request.params.id)),
      );
    },
  );

  // PATCH /api/v1/ai-drafts/:id
  app.patch<{ Params: { id: string } }>(
    '/api/v1/ai-drafts/:id',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await aiDraftService.update(request.params.id, request.body as never)),
      );
    },
  );

  // POST /api/v1/ai-drafts/:id/confirm
  app.post<{ Params: { id: string } }>(
    '/api/v1/ai-drafts/:id/confirm',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await aiDraftService.confirm(request.params.id)),
      );
    },
  );

  // POST /api/v1/ai-drafts/:id/reject
  app.post<{ Params: { id: string } }>(
    '/api/v1/ai-drafts/:id/reject',
    async (request, reply) => {
      const body = request.body as { reason?: string } | undefined;
      return withErrorHandling(reply, async () =>
        success(await aiDraftService.reject(request.params.id, body?.reason)),
      );
    },
  );

  // POST /api/v1/ai-drafts/:id/archive
  app.post<{ Params: { id: string } }>(
    '/api/v1/ai-drafts/:id/archive',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await aiDraftService.archive(request.params.id)),
      );
    },
  );
}
