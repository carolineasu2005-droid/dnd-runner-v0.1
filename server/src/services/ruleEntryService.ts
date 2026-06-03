import { prisma } from '../db/prismaClient.js';
import { notFound } from '../lib/errors.js';

export const RULE_ENTRY_NO_MATCH_MESSAGE = '当前规则库未找到明确规则依据，请由 DM 临时裁定。';

export interface RuleQueryResult {
  matched: boolean;
  message: string;
  entries: unknown[];
}

export const ruleEntryService = {
  async list(page = 1, pageSize = 50) {
    const where = { deleted_at: null };
    const [data, total] = await Promise.all([
      prisma.ruleEntry.findMany({
        where,
        orderBy: { title: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.ruleEntry.count({ where }),
    ]);
    return { data, total };
  },

  async getById(id: string) {
    const entry = await prisma.ruleEntry.findFirst({
      where: { id, deleted_at: null },
    });
    if (!entry) notFound(`RuleEntry '${id}' not found.`);
    return entry;
  },

  async listByCampaign(campaignId: string, page = 1, pageSize = 50) {
    const where = { campaign_id: campaignId, deleted_at: null };
    const [data, total] = await Promise.all([
      prisma.ruleEntry.findMany({
        where,
        orderBy: { title: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.ruleEntry.count({ where }),
    ]);
    return { data, total };
  },

  // Query rule entries by keyword — no AI call on miss
  async query(keyword: string, campaignId?: string): Promise<RuleQueryResult> {
    // Empty keyword guard at service layer
    if (!keyword || keyword.trim().length === 0) {
      return {
        matched: false,
        message: '请输入搜索关键词。',
        entries: [],
      };
    }

    const where: Record<string, unknown> = {
      deleted_at: null,
      OR: [
        { title: { contains: keyword } },
        { content: { contains: keyword } },
        { content_summary: { contains: keyword } },
        { tags: { contains: keyword } },
        { category: { contains: keyword } },
      ],
    };

    if (campaignId) {
      // Include both campaign-specific and global (campaign_id=null) rules
      // Wrap in AND: (campaign_id = campaignId OR campaign_id = null) AND (keyword match)
      where.AND = [
        {
          OR: [
            { campaign_id: campaignId },
            { campaign_id: null },
          ],
        },
        {
          OR: [
            { title: { contains: keyword } },
            { content: { contains: keyword } },
            { content_summary: { contains: keyword } },
            { tags: { contains: keyword } },
            { category: { contains: keyword } },
          ],
        },
      ] as never;
      delete where.OR;
    }

    const entries = await prisma.ruleEntry.findMany({
      where: where as never,
      orderBy: { title: 'asc' },
      take: 20,
    });

    if (entries.length === 0) {
      return {
        matched: false,
        message: RULE_ENTRY_NO_MATCH_MESSAGE,
        entries: [],
      };
    }

    return {
      matched: true,
      message: `找到 ${entries.length} 条相关规则。`,
      entries,
    };
  },
};
