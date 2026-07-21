import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request = require('supertest');
import { configureApp } from '../src/app.config';
import { AppModule } from '../src/app.module';

describe('Posts API (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('handles the full post lifecycle', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/posts')
      .send({ title: 'NestJS', content: 'E2E testing' })
      .expect(201);

    const postId = created.body.data.id as string;

    await request(app.getHttpServer())
      .get(`/api/posts/${postId}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body.data.title).toBe('NestJS');
        expect(body.timestamp).toBeDefined();
      });

    await request(app.getHttpServer())
      .patch(`/api/posts/${postId}`)
      .send({ title: 'Updated NestJS' })
      .expect(200)
      .expect(({ body }) => {
        expect(body.data.title).toBe('Updated NestJS');
      });

    await request(app.getHttpServer())
      .delete(`/api/posts/${postId}`)
      .set('x-admin-key', 'local-admin-key-1234')
      .expect(204);
    await request(app.getHttpServer())
      .get(`/api/posts/${postId}`)
      .expect(404)
      .expect(({ body }) => {
        expect(body).toMatchObject({
          statusCode: 404,
          error: 'Not Found',
          path: `/api/posts/${postId}`,
        });
        expect(body.timestamp).toBeDefined();
      });
  });

  it('searches posts and sorts matching results', async () => {
    await request(app.getHttpServer())
      .post('/api/posts')
      .send({ title: 'First NestJS post', content: 'Modules' })
      .expect(201);
    await request(app.getHttpServer())
      .post('/api/posts')
      .send({ title: 'Second post', content: 'NESTJS providers' })
      .expect(201);
    await request(app.getHttpServer())
      .post('/api/posts')
      .send({ title: 'PostgreSQL', content: 'Database' })
      .expect(201);

    await request(app.getHttpServer())
      .get('/api/posts?keyword=nestjs&sort=latest')
      .expect(200)
      .expect(({ body }) => {
        expect(body.data).toHaveLength(2);
        expect(
          body.data.map(({ title }: { title: string }) => title),
        ).toEqual(['Second post', 'First NestJS post']);
      });

    await request(app.getHttpServer())
      .get('/api/posts?keyword=nestjs&sort=oldest')
      .expect(200)
      .expect(({ body }) => {
        expect(
          body.data.map(({ title }: { title: string }) => title),
        ).toEqual(['First NestJS post', 'Second post']);
      });
  });

  it('rejects invalid request bodies and query parameters', async () => {
    await request(app.getHttpServer())
      .post('/api/posts')
      .send({ title: '', unknown: true })
      .expect(400)
      .expect(({ body }) => {
        expect(body.statusCode).toBe(400);
        expect(body.error).toBe('Bad Request');
        expect(body.message).toEqual(expect.any(Array));
        expect(body.path).toBe('/api/posts');
      });

    await request(app.getHttpServer())
      .get('/api/posts?sort=popular')
      .expect(400);
  });

  it('protects post deletion with the admin API key', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/posts')
      .send({ title: 'Protected', content: 'Guard' })
      .expect(201);

    await request(app.getHttpServer())
      .delete(`/api/posts/${created.body.data.id}`)
      .expect(403)
      .expect(({ body }) => {
        expect(body).toMatchObject({
          statusCode: 403,
          error: 'Forbidden',
          message: 'Valid admin API key is required',
        });
      });
  });
});
