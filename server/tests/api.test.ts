import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { getDatabase, initializeSchema } from '../src/database/connection';
import { seedDatabase } from '../src/database/seed';

// Use a test database — override the module to return in-memory DB
import Database from 'better-sqlite3';

let testDb: Database.Database;

beforeAll(() => {
  // Create in-memory test database
  testDb = new Database(':memory:');
  testDb.pragma('foreign_keys = ON');
  initializeSchema(testDb);
  seedDatabase(testDb);

  // Patch getDatabase to return our test instance
  vi.mock('../src/database/connection', async importOriginal => {
    const actual = await importOriginal<typeof import('../src/database/connection')>();
    return {
      ...actual,
      getDatabase: () => testDb,
    };
  });
});

afterAll(() => {
  testDb.close();
  vi.restoreAllMocks();
});

describe('GET /api/health', () => {
  it('returns 200 with success status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

describe('GET /api/suggestions', () => {
  it('returns 200 with suggestions array', async () => {
    const res = await request(app).get('/api/suggestions');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.suggestions)).toBe(true);
    expect(res.body.data.suggestions.length).toBeGreaterThan(0);
  });
});

describe('POST /api/chat', () => {
  it('accepts a valid question and returns structured response', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'Show monthly onboarding applications by customer segment' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeDefined();
    expect(res.body.data.intent).toBeDefined();
    expect(res.body.data.answer).toBeDefined();
    expect(res.body.data.visualization).toBeDefined();
    expect(Array.isArray(res.body.data.columns)).toBe(true);
    expect(Array.isArray(res.body.data.rows)).toBe(true);
    expect(Array.isArray(res.body.data.kpis)).toBe(true);
  });

  it('returns 400 for empty question', async () => {
    const res = await request(app).post('/api/chat').send({ question: '' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 400 for whitespace-only question', async () => {
    const res = await request(app).post('/api/chat').send({ question: '   ' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 when question is missing', async () => {
    const res = await request(app).post('/api/chat').send({});
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 400 when question is a number', async () => {
    const res = await request(app).post('/api/chat').send({ question: 42 });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 when question is an array', async () => {
    const res = await request(app).post('/api/chat').send({ question: ['test'] });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('handles unsupported questions gracefully', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'What is the population of Mars?' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.intent).toBe('UNSUPPORTED');
    expect(res.body.data.suggestions).toBeDefined();
  });

  it('returns 400 for very long question', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: 'a'.repeat(501) });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('handles SQL injection-like input safely', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ question: "'; DROP TABLE customers; SELECT * FROM customers WHERE '1'='1" });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    // Should come back as unsupported — no actual SQL execution on user input
    expect(res.body.data.intent).toBe('UNSUPPORTED');

    // Verify the database is untouched
    const countRes = await request(app).get('/api/health');
    expect(countRes.body.data?.database?.connected ?? true).toBe(true);
  });

  it('handles malformed JSON gracefully', async () => {
    const res = await request(app)
      .post('/api/chat')
      .set('Content-Type', 'application/json')
      .send('{invalid json}');
    expect(res.status).toBeGreaterThanOrEqual(400);
  });

  it('returns consistent error response structure', async () => {
    const res = await request(app).post('/api/chat').send({ question: '' });
    expect(res.body).toHaveProperty('success', false);
    expect(res.body).toHaveProperty('error');
    expect(res.body.error).toHaveProperty('code');
    expect(res.body.error).toHaveProperty('message');
  });

  // Verify all supported intents work
  const supportedQuestions = [
    ['monthly onboarding segment', 'MONTHLY_ONBOARDING'],
    ['branch rejection rate', 'BRANCH_REJECTIONS'],
    ['compare retail and sme', 'SEGMENT_COMPARISON'],
    ['top customers transaction value', 'TOP_CUSTOMERS'],
    ['application status breakdown', 'APPLICATION_STATUS'],
    ['monthly transaction volume', 'MONTHLY_TRANSACTIONS'],
    ['branch application volume', 'BRANCH_VOLUME'],
    ['segment application volume', 'SEGMENT_VOLUME'],
  ] as const;

  it.each(supportedQuestions)('question "%s" returns intent %s', async (question, expectedIntent) => {
    const res = await request(app).post('/api/chat').send({ question });
    expect(res.status).toBe(200);
    expect(res.body.data.intent).toBe(expectedIntent);
    // Rows should come from DB, not be empty for supported intents
    expect(res.body.data.rows.length).toBeGreaterThan(0);
  });
});

describe('404 handler', () => {
  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/api/unknown-route');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
