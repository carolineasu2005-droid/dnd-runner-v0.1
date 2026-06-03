import type { FastifyInstance } from 'fastify';
import { ruleEntryService } from '../services/ruleEntryService.js';
import { withErrorHandling, success, list } from '../lib/response.js';

export function ruleEntryRoutes(app: FastifyInstance) {
  // GET /api/v1/rule-entries
  app.get('/api/v1/rule-entries', async (request, reply) => {
    const { page, pageSize } = request.query as { page?: string; pageSize?: string };
    return withErrorHandling(reply, async () => {
      const result = await ruleEntryService.list(
        parseInt(page || '1'),
        parseInt(pageSize || '50'),
      );
      return list(result.data, result.total, parseInt(page || '1'), parseInt(pageSize || '50'));
    });
  });

  // GET /api/v1/campaigns/:campaignId/rule-entries
  app.get<{ Params: { campaignId: string } }>(
    '/api/v1/campaigns/:campaignId/rule-entries',
    async (request, reply) => {
      const { page, pageSize } = request.query as { page?: string; pageSize?: string };
      return withErrorHandling(reply, async () => {
        const result = await ruleEntryService.listByCampaign(
          request.params.campaignId,
          parseInt(page || '1'),
          parseInt(pageSize || '50'),
        );
        return list(result.data, result.total, parseInt(page || '1'), parseInt(pageSize || '50'));
      });
    },
  );

  // GET /api/v1/rule-entries/:id
  app.get<{ Params: { id: string } }>(
    '/api/v1/rule-entries/:id',
    async (request, reply) => {
      return withErrorHandling(reply, async () =>
        success(await ruleEntryService.getById(request.params.id)),
      );
    },
  );

  // GET /api/v1/rule-entries/query?keyword=xxx&campaignId=xxx
  app.get('/api/v1/rule-entries/query', async (request, reply) => {
    const { keyword, campaignId } = request.query as { keyword?: string; campaignId?: string };
    return withErrorHandling(reply, async () => {
      if (!keyword || keyword.trim().length === 0) {
        return success({
          matched: false,
          message: '请输入搜索关键词。',
          entries: [],
        });
      }
      const result = await ruleEntryService.query(keyword.trim(), campaignId);
      return success(result);
    });
  });
}
