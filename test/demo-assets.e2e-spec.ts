import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { createTestApp } from './create-test-app';

describe('Demo assets (e2e)', () => {
  let app: INestApplication<App>;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    ({ app } = await createTestApp());
  });

  afterAll(async () => {
    await app.close();
  });

  it.each([
    ['lojas/cjr.png', 'image/png'],
    ['produtos/banana.jpg', 'image/jpeg'],
  ])('serves %s publicly, with cache', async (file, type) => {
    const response = await http().get(`/demo-assets/${file}`).expect(200);
    expect(response.headers['content-type']).toBe(type);
    expect(response.headers['cache-control']).toContain('max-age=86400');
    expect((response.body as Buffer).length).toBeGreaterThan(1000);
  });

  it.each([
    '/demo-assets/lojas/nao-existe.png',
    '/demo-assets',
    '/demo-assets/',
    '/demo-assets/lojas/',
    '/demo-assets/%2e%2e/package.json',
    '/demo-assets/..%2fpackage.json',
  ])('shows nothing else at %s', async (path) => {
    const response = await http().get(path);
    expect([403, 404]).toContain(response.status);
    expect(response.text).not.toContain('"dependencies"');
  });

  it('is read only', async () => {
    for (const method of ['post', 'put', 'patch', 'delete'] as const) {
      await http()[method]('/demo-assets/lojas/cjr.png').expect(404);
    }
    await http().get('/demo-assets/lojas/cjr.png').expect(200);
  });
});
