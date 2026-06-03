import type { FastifyInstance } from 'fastify';
import { diceService } from '../services/diceService.js';
import { withErrorHandling, success, list } from '../lib/response.js';

export function diceRoutes(app: FastifyInstance) {
  // POST /api/v1/campaigns/:campaignId/dice-rolls
  app.post<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/dice-rolls',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await diceService.roll({
          ...(request.body as never),
          campaign_id: request.params.campaignId,
        })),
      );
    },
  );

  // GET /api/v1/campaigns/:campaignId/dice-rolls
  app.get<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/dice-rolls',
    async (request, reply) => {
      const { page, pageSize } = request.query as { page?: string; pageSize?: string };
      return withErrorHandling(reply, async () => {
        const result = await diceService.listByCampaign(
          request.params.campaignId,
          parseInt(page || '1'),
          parseInt(pageSize || '50'),
        );
        return list(result.data, result.total, parseInt(page || '1'), parseInt(pageSize || '50'));
      });
    },
  );

  // GET /api/v1/sessions/:sessionId/dice-rolls
  app.get<{ Params: { sessionId: string } }>(
    '/api/v1/sessions/:sessionId/dice-rolls',
    async (request, reply) => {
      const { page, pageSize } = request.query as { page?: string; pageSize?: string };
      return withErrorHandling(reply, async () => {
        const result = await diceService.listBySession(
          request.params.sessionId,
          parseInt(page || '1'),
          parseInt(pageSize || '50'),
        );
        return list(result.data, result.total, parseInt(page || '1'), parseInt(pageSize || '50'));
      });
    },
  );

  // GET /api/v1/dice-rolls/:id
  app.get<{ Params: { id: string } }>(
    '/api/v1/dice-rolls/:id',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await diceService.getById(request.params.id)),
      );
    },
  );

  // POST /api/v1/dice-rolls/:id/dm-ruling
  app.post<{ Params: { id: string } }>(
    '/api/v1/dice-rolls/:id/dm-ruling',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await diceService.applyDmRuling(request.params.id, request.body as never)),
      );
    },
  );
}
