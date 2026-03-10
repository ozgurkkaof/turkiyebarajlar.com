'use strict';

const request = require('supertest');
const app = require('../src/app');

describe('Web routes', () => {
  test('GET / returns 200 and includes dam and article data', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.text).toContain('Türkiye Barajları');
    expect(res.text).toContain('doluluk');
  });

  test('GET /barajlar returns 200 and lists dams', async () => {
    const res = await request(app).get('/barajlar');
    expect(res.status).toBe(200);
    expect(res.text).toContain('Atatürk Barajı');
    expect(res.text).toContain('Keban Barajı');
  });

  test('GET /barajlar/:id returns 200 for a valid dam', async () => {
    const res = await request(app).get('/barajlar/ataturk');
    expect(res.status).toBe(200);
    expect(res.text).toContain('Atatürk Barajı');
    expect(res.text).toContain('76.4');
  });

  test('GET /barajlar/:id returns 404 for unknown dam', async () => {
    const res = await request(app).get('/barajlar/bilinmeyen-baraj');
    expect(res.status).toBe(404);
  });

  test('GET /yazilar returns 200 and lists articles', async () => {
    const res = await request(app).get('/yazilar');
    expect(res.status).toBe(200);
    expect(res.text).toContain('Yazılar');
    expect(res.text).toContain('Atatürk Barajı Su Seviyesi');
  });

  test('GET /yazilar/:slug returns 200 for valid article', async () => {
    const res = await request(app).get('/yazilar/ataturk-baraji-su-seviyesi-2026');
    expect(res.status).toBe(200);
    expect(res.text).toContain('Atatürk Barajı Su Seviyesi');
  });

  test('GET /yazilar/:slug returns 404 for unknown article', async () => {
    const res = await request(app).get('/yazilar/olmayan-yazi');
    expect(res.status).toBe(404);
  });

  test('GET /unknown-route returns 404', async () => {
    const res = await request(app).get('/bilinmeyen-sayfa');
    expect(res.status).toBe(404);
  });
});

describe('API routes', () => {
  test('GET /api/dams returns JSON with all dams', async () => {
    const res = await request(app).get('/api/dams');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  test('GET /api/dams/:id returns a specific dam', async () => {
    const res = await request(app).get('/api/dams/ataturk');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('Atatürk Barajı');
    expect(res.body.data.currentLevelPercent).toBe(76.4);
  });

  test('GET /api/dams/:id returns 404 for unknown dam', async () => {
    const res = await request(app).get('/api/dams/bilinmeyen');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test('GET /api/articles returns JSON with all articles', async () => {
    const res = await request(app).get('/api/articles');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  test('GET /api/articles articles are sorted by date descending', async () => {
    const res = await request(app).get('/api/articles');
    const dates = res.body.data.map((a) => new Date(a.date).getTime());
    for (let i = 1; i < dates.length; i++) {
      expect(dates[i]).toBeLessThanOrEqual(dates[i - 1]);
    }
  });

  test('GET /api/articles/:slug returns a specific article', async () => {
    const res = await request(app).get(
      '/api/articles/ataturk-baraji-su-seviyesi-2026'
    );
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toContain('Atatürk Barajı');
  });

  test('GET /api/articles/:slug returns 404 for unknown slug', async () => {
    const res = await request(app).get('/api/articles/bilinmeyen-yazi');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});

describe('Data integrity', () => {
  const dams = require('../src/data/dams');
  const articles = require('../src/data/articles');

  test('all dams have required fields', () => {
    dams.forEach((dam) => {
      expect(dam).toHaveProperty('id');
      expect(dam).toHaveProperty('name');
      expect(dam).toHaveProperty('river');
      expect(dam).toHaveProperty('city');
      expect(dam).toHaveProperty('capacity');
      expect(dam).toHaveProperty('currentLevelPercent');
      expect(dam.currentLevelPercent).toBeGreaterThan(0);
      expect(dam.currentLevelPercent).toBeLessThanOrEqual(100);
    });
  });

  test('all articles have required fields', () => {
    articles.forEach((article) => {
      expect(article).toHaveProperty('id');
      expect(article).toHaveProperty('title');
      expect(article).toHaveProperty('slug');
      expect(article).toHaveProperty('date');
      expect(article).toHaveProperty('content');
      expect(article).toHaveProperty('summary');
      expect(article.tags).toBeInstanceOf(Array);
    });
  });

  test('article slugs match their ids', () => {
    articles.forEach((article) => {
      expect(article.id).toBe(article.slug);
    });
  });

  test('articles referencing a damId point to an existing dam', () => {
    const damIds = new Set(dams.map((d) => d.id));
    articles
      .filter((a) => a.damId !== null)
      .forEach((article) => {
        expect(damIds.has(article.damId)).toBe(true);
      });
  });
});
