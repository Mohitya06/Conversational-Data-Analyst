import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import Database from 'better-sqlite3';
import { createTestDatabase, initializeSchema } from '../src/database/connection';
import { seedDatabase } from '../src/database/seed';
import { executeAnalytics } from '../src/services/analyticsService';

let db: Database.Database;

beforeAll(() => {
  db = createTestDatabase();
  initializeSchema(db);
  seedDatabase(db);
});

afterAll(() => {
  db.close();
});

describe('Analytics Service — Monthly Onboarding', () => {
  it('returns correct intent', () => {
    const result = executeAnalytics('Show monthly onboarding applications by customer segment', db);
    expect(result.intent).toBe('MONTHLY_ONBOARDING');
  });

  it('returns line chart visualization', () => {
    const result = executeAnalytics('monthly onboarding segment', db);
    expect(result.visualization.type).toBe('line');
  });

  it('groups by month and segment', () => {
    const result = executeAnalytics('monthly onboarding segment', db);
    expect(result.columns).toContain('month');
    expect(result.columns).toContain('segment');
    expect(result.columns).toContain('application_count');
  });

  it('returns non-empty rows from seeded data', () => {
    const result = executeAnalytics('Show monthly onboarding applications by customer segment', db);
    expect(result.rows.length).toBeGreaterThan(0);
  });

  it('returns KPI cards', () => {
    const result = executeAnalytics('Show monthly onboarding applications by customer segment', db);
    expect(result.kpis.length).toBeGreaterThan(0);
  });
});

describe('Analytics Service — Branch Rejections', () => {
  it('returns correct intent', () => {
    const result = executeAnalytics('Which branches have the highest rejection rate?', db);
    expect(result.intent).toBe('BRANCH_REJECTIONS');
  });

  it('returns bar chart', () => {
    const result = executeAnalytics('branch rejection rate', db);
    expect(result.visualization.type).toBe('bar');
  });

  it('calculates rejection rate as a percentage', () => {
    const result = executeAnalytics('branch rejection rate', db);
    const rates = result.rows.map(r => r.rejection_rate as number);
    expect(rates.every(r => r >= 0 && r <= 100)).toBe(true);
  });

  it('sorts by rejection rate descending', () => {
    const result = executeAnalytics('branch rejection rate', db);
    const rates = result.rows.map(r => r.rejection_rate as number);
    for (let i = 1; i < rates.length; i++) {
      expect(rates[i - 1]).toBeGreaterThanOrEqual(rates[i]);
    }
  });

  it('includes required columns', () => {
    const result = executeAnalytics('branch rejection rate', db);
    expect(result.columns).toContain('branch_name');
    expect(result.columns).toContain('rejected_count');
    expect(result.columns).toContain('total_applications');
    expect(result.columns).toContain('rejection_rate');
  });
});

describe('Analytics Service — Segment Comparison', () => {
  it('returns correct intent', () => {
    const result = executeAnalytics('Compare Retail and SME onboarding volumes', db);
    expect(result.intent).toBe('SEGMENT_COMPARISON');
  });

  it('returns retail and sme rows', () => {
    const result = executeAnalytics('Compare Retail and SME', db);
    const segments = result.rows.map(r => r.segment);
    expect(segments).toContain('Retail');
    expect(segments).toContain('SME');
  });

  it('returns application counts', () => {
    const result = executeAnalytics('Compare Retail and SME', db);
    result.rows.forEach(r => {
      expect(typeof r.application_count).toBe('number');
      expect(r.application_count as number).toBeGreaterThan(0);
    });
  });
});

describe('Analytics Service — Top Customers', () => {
  it('returns correct intent', () => {
    const result = executeAnalytics('Show the top five customers by transaction value', db);
    expect(result.intent).toBe('TOP_CUSTOMERS');
  });

  it('returns at most 5 customers', () => {
    const result = executeAnalytics('top customers transaction value', db);
    expect(result.rows.length).toBeLessThanOrEqual(5);
  });

  it('sorts by total value descending', () => {
    const result = executeAnalytics('top customers transaction value', db);
    const values = result.rows.map(r => r.total_value as number);
    for (let i = 1; i < values.length; i++) {
      expect(values[i - 1]).toBeGreaterThanOrEqual(values[i]);
    }
  });
});

describe('Analytics Service — Application Status', () => {
  it('returns correct intent', () => {
    const result = executeAnalytics('Compare approved, rejected, and pending applications', db);
    expect(result.intent).toBe('APPLICATION_STATUS');
  });

  it('includes approved, rejected, pending', () => {
    const result = executeAnalytics('application status', db);
    const statuses = result.rows.map(r => r.status);
    expect(statuses).toContain('Approved');
    expect(statuses).toContain('Rejected');
    expect(statuses).toContain('Pending');
  });

  it('percentages sum to ~100', () => {
    const result = executeAnalytics('application status', db);
    const total = result.rows.reduce((s, r) => s + (r.percentage as number), 0);
    expect(total).toBeCloseTo(100, 0);
  });

  it('KPIs include approved/rejected/pending counts', () => {
    const result = executeAnalytics('application status', db);
    const labels = result.kpis.map(k => k.label.toLowerCase());
    expect(labels.some(l => l.includes('approved'))).toBe(true);
    expect(labels.some(l => l.includes('rejected'))).toBe(true);
    expect(labels.some(l => l.includes('pending'))).toBe(true);
  });
});

describe('Analytics Service — Monthly Transactions', () => {
  it('returns correct intent', () => {
    const result = executeAnalytics('Show total transaction value by month', db);
    expect(result.intent).toBe('MONTHLY_TRANSACTIONS');
  });

  it('returns line chart', () => {
    const result = executeAnalytics('monthly transactions', db);
    expect(result.visualization.type).toBe('line');
  });

  it('returns monthly totals', () => {
    const result = executeAnalytics('monthly transactions', db);
    expect(result.columns).toContain('month');
    expect(result.columns).toContain('total_value');
    expect(result.rows.length).toBeGreaterThan(0);
  });
});

describe('Analytics Service — Branch Volume', () => {
  it('returns correct intent', () => {
    const result = executeAnalytics('Which branches processed the most applications?', db);
    expect(result.intent).toBe('BRANCH_VOLUME');
  });

  it('returns all 10 branches', () => {
    const result = executeAnalytics('branch application volume', db);
    expect(result.rows.length).toBe(10);
  });

  it('sorts by application count descending', () => {
    const result = executeAnalytics('branch application volume', db);
    const counts = result.rows.map(r => r.application_count as number);
    for (let i = 1; i < counts.length; i++) {
      expect(counts[i - 1]).toBeGreaterThanOrEqual(counts[i]);
    }
  });
});

describe('Analytics Service — Segment Volume', () => {
  it('returns correct intent', () => {
    const result = executeAnalytics('Which customer segment has the highest application volume?', db);
    expect(result.intent).toBe('SEGMENT_VOLUME');
  });

  it('returns pie chart', () => {
    const result = executeAnalytics('application volume by segment', db);
    expect(result.visualization.type).toBe('pie');
  });

  it('percentages sum to ~100', () => {
    const result = executeAnalytics('segment application volume', db);
    const total = result.rows.reduce((s, r) => s + (r.percentage as number), 0);
    expect(total).toBeCloseTo(100, 0);
  });
});

describe('Analytics Service — Unsupported', () => {
  it('returns UNSUPPORTED intent for unknown questions', () => {
    const result = executeAnalytics('What is the weather?', db);
    expect(result.intent).toBe('UNSUPPORTED');
  });

  it('provides suggestions on unsupported questions', () => {
    const result = executeAnalytics('random question', db);
    expect(result.suggestions).toBeDefined();
    expect((result.suggestions ?? []).length).toBeGreaterThan(0);
  });

  it('returns empty rows for unsupported questions', () => {
    const result = executeAnalytics("'; DROP TABLE customers; --", db);
    expect(result.rows).toHaveLength(0);
    expect(result.intent).toBe('UNSUPPORTED');
  });
});
