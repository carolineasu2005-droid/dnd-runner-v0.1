import type { FastifyInstance } from 'fastify';
import { campaignLogService } from '../services/campaignLogService.js';
import { withErrorHandling, success, list } from '../lib/response.js';

export function campaignLogRoutes(app: FastifyInstance) {
  // GET /api/v1/campaigns/:campaignId/campaign-logs
  app.get<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/campaign-logs',
    async (request, reply) => {
      const { page, pageSize } = request.query as { page?: string; pageSize?: string };
      return withErrorHandling(reply, async () => {
        const result = await campaignLogService.listByCampaign(
          request.params.campaignId,
          parseInt(page || '1'),
          parseInt(pageSize || '50'),
        );
        return list(result.data, result.total, parseInt(page || '1'), parseInt(pageSize || '50'));
      });
    },
  );

  // GET /api/v1/sessions/:sessionId/campaign-logs
  app.get<{ Params: { sessionId: string } }>(
    '/api/v1/sessions/:sessionId/campaign-logs',
    async (request, reply) => {
      const { page, pageSize } = request.query as { page?: string; pageSize?: string };
      return withErrorHandling(reply, async () => {
        const result = await campaignLogService.listBySession(
          request.params.sessionId,
          parseInt(page || '1'),
          parseInt(pageSize || '50'),
        );
        return list(result.data, result.total, parseInt(page || '1'), parseInt(pageSize || '50'));
      });
    },
  );

  // POST /api/v1/campaigns/:campaignId/campaign-logs
  app.post<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/campaign-logs',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await campaignLogService.create({
          ...(request.body as never),
          campaign_id: request.params.campaignId,
        })),
      );
    },
  );

  // PATCH /api/v1/campaign-logs/:id
  app.patch<{ Params: { id: string } }>(
    '/api/v1/campaign-logs/:id',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await campaignLogService.update(request.params.id, request.body as never)),
      );
    },
  );

  // GET /api/v1/campaign-logs/:id
  app.get<{ Params: { id: string } }>(
    '/api/v1/campaign-logs/:id',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await campaignLogService.getById(request.params.id)),
      );
    },
  );
}
