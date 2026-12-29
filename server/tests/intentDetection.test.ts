import { describe, it, expect } from 'vitest';
import { detectIntent } from '../src/services/intentDetection';

describe('Intent Detection', () => {
  // --- MONTHLY_ONBOARDING ---
  describe('MONTHLY_ONBOARDING', () => {
    it('detects monthly onboarding by segment', () => {
      expect(detectIntent('Show monthly onboarding applications by customer segment')).toBe('MONTHLY_ONBOARDING');
    });
    it('detects onboarding over time', () => {
      expect(detectIntent('Show onboarding applications over time')).toBe('MONTHLY_ONBOARDING');
    });
    it('detects case-insensitively', () => {
      expect(detectIntent('MONTHLY ONBOARDING BY SEGMENT')).toBe('MONTHLY_ONBOARDING');
    });
    it('handles leading/trailing spaces', () => {
      expect(detectIntent('  monthly onboarding applications  ')).toBe('MONTHLY_ONBOARDING');
    });
    it('detects with different phrasing', () => {
      expect(detectIntent('application trends by month and segment')).toBe('MONTHLY_ONBOARDING');
    });
  });

  // --- BRANCH_REJECTIONS ---
  describe('BRANCH_REJECTIONS', () => {
    it('detects branch rejection rate', () => {
      expect(detectIntent('Which branches have the highest rejection rate?')).toBe('BRANCH_REJECTIONS');
    });
    it('detects branch rejections', () => {
      expect(detectIntent('Show branch rejections')).toBe('BRANCH_REJECTIONS');
    });
    it('detects highest rejection rate', () => {
      expect(detectIntent('What is the highest rejection rate among branches?')).toBe('BRANCH_REJECTIONS');
    });
    it('detects which branch rejects most', () => {
      expect(detectIntent('which branch rejects the most applications?')).toBe('BRANCH_REJECTIONS');
    });
  });

  // --- SEGMENT_COMPARISON ---
  describe('SEGMENT_COMPARISON', () => {
    it('detects retail vs sme comparison', () => {
      expect(detectIntent('Compare Retail and SME onboarding volumes')).toBe('SEGMENT_COMPARISON');
    });
    it('detects retail sme phrase', () => {
      expect(detectIntent('Show retail and sme numbers')).toBe('SEGMENT_COMPARISON');
    });
    it('detects retail vs sme', () => {
      expect(detectIntent('retail vs sme applications')).toBe('SEGMENT_COMPARISON');
    });
  });

  // --- TOP_CUSTOMERS ---
  describe('TOP_CUSTOMERS', () => {
    it('detects top customers by transaction value', () => {
      expect(detectIntent('Show the top five customers by transaction value')).toBe('TOP_CUSTOMERS');
    });
    it('detects top 5 customers', () => {
      expect(detectIntent('Who are the top 5 customers?')).toBe('TOP_CUSTOMERS');
    });
    it('detects highest transaction customers', () => {
      expect(detectIntent('Show customers with highest transaction value')).toBe('TOP_CUSTOMERS');
    });
    it('detects customer transaction value', () => {
      expect(detectIntent('list customer transaction value')).toBe('TOP_CUSTOMERS');
    });
  });

  // --- APPLICATION_STATUS ---
  describe('APPLICATION_STATUS', () => {
    it('detects approved/rejected/pending', () => {
      expect(detectIntent('Compare approved, rejected, and pending applications')).toBe('APPLICATION_STATUS');
    });
    it('detects how many applications approved', () => {
      expect(detectIntent('How many applications were approved last month?')).toBe('APPLICATION_STATUS');
    });
    it('detects application status', () => {
      expect(detectIntent('Show application status breakdown')).toBe('APPLICATION_STATUS');
    });
    it('detects how many applications exist', () => {
      expect(detectIntent('how many applications are there?')).toBe('APPLICATION_STATUS');
    });
  });

  // --- MONTHLY_TRANSACTIONS ---
  describe('MONTHLY_TRANSACTIONS', () => {
    it('detects monthly transactions', () => {
      expect(detectIntent('Show total transaction value by month')).toBe('MONTHLY_TRANSACTIONS');
    });
    it('detects transaction over time', () => {
      expect(detectIntent('Show transactions over time')).toBe('MONTHLY_TRANSACTIONS');
    });
    it('detects transaction volume by month', () => {
      expect(detectIntent('What is the transaction volume by month?')).toBe('MONTHLY_TRANSACTIONS');
    });
  });

  // --- BRANCH_VOLUME ---
  describe('BRANCH_VOLUME', () => {
    it('detects branch application volume', () => {
      expect(detectIntent('Which branches processed the most applications?')).toBe('BRANCH_VOLUME');
    });
    it('detects applications per branch', () => {
      expect(detectIntent('Show applications per branch')).toBe('BRANCH_VOLUME');
    });
    it('detects branch volume', () => {
      expect(detectIntent('Show branch application volume')).toBe('BRANCH_VOLUME');
    });
  });

  // --- SEGMENT_VOLUME ---
  describe('SEGMENT_VOLUME', () => {
    it('detects segment application volume', () => {
      expect(detectIntent('Which customer segment has the highest application volume?')).toBe('SEGMENT_VOLUME');
    });
    it('detects segment volume', () => {
      expect(detectIntent('Show application volume by customer segment')).toBe('SEGMENT_VOLUME');
    });
    it('detects segment application count', () => {
      expect(detectIntent('Show application count per customer segment')).toBe('SEGMENT_VOLUME');
    });
  });

  // --- UNSUPPORTED ---
  describe('UNSUPPORTED', () => {
    it('returns UNSUPPORTED for unrecognized questions', () => {
      expect(detectIntent('What is the weather today?')).toBe('UNSUPPORTED');
    });
    it('returns UNSUPPORTED for empty string', () => {
      expect(detectIntent('')).toBe('UNSUPPORTED');
    });
    it('returns UNSUPPORTED for whitespace only', () => {
      expect(detectIntent('   ')).toBe('UNSUPPORTED');
    });
    it('returns UNSUPPORTED for SQL injection attempts', () => {
      expect(detectIntent("'; DROP TABLE customers; --")).toBe('UNSUPPORTED');
    });
    it('returns UNSUPPORTED for raw SQL', () => {
      expect(detectIntent('SELECT * FROM customers')).toBe('UNSUPPORTED');
    });
    it('returns UNSUPPORTED for gibberish', () => {
      expect(detectIntent('asdfghjkl qwerty')).toBe('UNSUPPORTED');
    });
    it('does not map irrelevant words to wrong intent', () => {
      const intent = detectIntent('branch office opened today');
      // Should not match BRANCH_VOLUME since no "volume" or "applications" keywords
      expect(intent).toBe('UNSUPPORTED');
    });
  });
});
