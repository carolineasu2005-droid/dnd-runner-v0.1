import { describe, it, expect } from 'vitest';
import { buildApp } from '../app.js';

describe('Health Check', () => {
  it('GET /health returns ok', async () => {
    const app = buildApp();
    const response = await app.inject({
      method: 'GET',
      url: '/health',
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.ok).toBe(true);
    expect(body.data.status).toBe('ok');
    expect(body.data.version).toBe('0.1.0');
    expect(body.data.schemaVersion).toBe('0.1.0');
    expect(body.data.timestamp).toBeDefined();
  });
});
