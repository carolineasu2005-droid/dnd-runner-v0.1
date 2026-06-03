import { describe, it, expect } from 'vitest';
import { buildApp } from '../../app.js';

describe('GET /api/v1/meta', () => {
  const app = buildApp();

  it('returns app version and schema version', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/meta',
    });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.ok).toBe(true);
    expect(body.data.appVersion).toBe('0.1.0');
    expect(body.data.schemaVersion).toBe('0.1.0');
  });
});
