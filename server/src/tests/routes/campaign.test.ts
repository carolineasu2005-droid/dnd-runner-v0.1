import { describe, it, expect, afterAll } from 'vitest';
import { buildApp } from '../../app.js';
import { prisma } from '../../db/prismaClient.js';

const app = buildApp();

describe('Campaign API', () => {
  afterAll(async () => {
    // Soft-delete test campaigns instead of hard-delete (FK constraints)
    const testCampaigns = await prisma.campaign.findMany({
      where: { name: { startsWith: 'API Test' }, deleted_at: null },
      select: { id: true },
    });
    for (const c of testCampaigns) {
      await prisma.campaign.update({
        where: { id: c.id },
        data: { deleted_at: new Date(), status: 'deleted' },
      });
    }
  });

  it('GET /api/v1/campaigns returns a list', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/campaigns',
    });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.ok).toBe(true);
    expect(Array.isArray(body.data)).toBe(true);
    expect(body.meta).toBeDefined();
    expect(typeof body.meta.total).toBe('number');
  });

  it('POST /api/v1/campaigns creates a campaign', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/campaigns',
      body: { name: 'API Test Campaign' },
      headers: { 'content-type': 'application/json' },
    });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.ok).toBe(true);
    expect(body.data.name).toBe('API Test Campaign');
    expect(body.data.id).toBeDefined();
  });

  it('POST /api/v1/campaigns rejects empty name', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/campaigns',
      body: { name: '' },
      headers: { 'content-type': 'application/json' },
    });

    expect(res.statusCode).toBe(400);
    const body = JSON.parse(res.body);
    expect(body.ok).toBe(false);
    expect(body.error.code).toBe('VALIDATION_ERROR');
  });

  it('GET /api/v1/campaigns/:campaignId returns a campaign', async () => {
    // First create one
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/v1/campaigns',
      body: { name: 'API Test Get By ID' },
      headers: { 'content-type': 'application/json' },
    });
    const created = JSON.parse(createRes.body);
    const id = created.data.id;

    const res = await app.inject({
      method: 'GET',
      url: `/api/v1/campaigns/${id}`,
    });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.ok).toBe(true);
    expect(body.data.name).toBe('API Test Get By ID');
  });

  it('GET /api/v1/campaigns/:campaignId returns 404 for unknown id', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/campaigns/nonexistent-id',
    });

    expect(res.statusCode).toBe(404);
    const body = JSON.parse(res.body);
    expect(body.ok).toBe(false);
    expect(body.error.code).toBe('NOT_FOUND');
  });

  it('PATCH /api/v1/campaigns/:campaignId updates a campaign', async () => {
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/v1/campaigns',
      body: { name: 'API Test To Update' },
      headers: { 'content-type': 'application/json' },
    });
    const id = JSON.parse(createRes.body).data.id;

    const res = await app.inject({
      method: 'PATCH',
      url: `/api/v1/campaigns/${id}`,
      body: { name: 'API Test Updated' },
      headers: { 'content-type': 'application/json' },
    });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.ok).toBe(true);
    expect(body.data.name).toBe('API Test Updated');
  });

  it('POST /api/v1/campaigns/:campaignId/soft-delete soft-deletes a campaign', async () => {
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/v1/campaigns',
      body: { name: 'API Test To Delete' },
      headers: { 'content-type': 'application/json' },
    });
    const id = JSON.parse(createRes.body).data.id;

    const res = await app.inject({
      method: 'POST',
      url: `/api/v1/campaigns/${id}/soft-delete`,
    });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.ok).toBe(true);

    // Verify it's soft-deleted (should not appear in list)
    const listRes = await app.inject({
      method: 'GET',
      url: '/api/v1/campaigns',
    });
    const list = JSON.parse(listRes.body);
    const found = list.data.find((c: { id: string }) => c.id === id);
    expect(found).toBeUndefined();
  });
});
