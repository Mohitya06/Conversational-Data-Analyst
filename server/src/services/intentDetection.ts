/**
 * Rule-based intent detection engine.
 *
 * Converts a natural-language question into one of the supported QueryIntents.
 * This module is designed to be replaced by an LLM provider later —
 * the interface contract stays the same.
 */

import { QueryIntent } from '../types';

interface IntentRule {
  intent: QueryIntent;
  keywords: string[][];  // AND-groups: outer = OR, inner = AND (all must match)
  score: number;
}

// Each rule has an array of keyword groups.
// A group matches if ALL keywords in that group appear in the question.
// The rule matches if ANY group matches.
const INTENT_RULES: IntentRule[] = [
  {
    intent: 'MONTHLY_ONBOARDING',
    keywords: [
      ['monthly', 'onboarding'],
      ['monthly', 'application', 'segment'],
      ['onboarding', 'month', 'segment'],
      ['application', 'month', 'segment'],
      ['onboarding', 'over time'],
    ],
    score: 10,
  },
  {
    intent: 'BRANCH_REJECTIONS',
    keywords: [
      ['branch', 'rejection'],
      ['branch', 'reject'],
      ['highest rejection'],
      ['rejection rate', 'branch'],
      ['which branch', 'reject'],
    ],
    score: 10,
  },
  {
    intent: 'SEGMENT_COMPARISON',
    keywords: [
      ['retail', 'sme'],
      ['compare', 'segment'],
      ['retail', 'sme', 'comparison'],
      ['retail vs sme'],
      ['retail and sme'],
      ['segment', 'volume', 'compare'],
    ],
    score: 10,
  },
  {
    intent: 'TOP_CUSTOMERS',
    keywords: [
      ['top', 'customer', 'transaction'],
      ['top 5', 'customer'],
      ['top five', 'customer'],
      ['highest', 'transaction', 'customer'],
      ['best customer'],
      ['customer', 'transaction value'],
    ],
    score: 10,
  },
  {
    intent: 'APPLICATION_STATUS',
    keywords: [
      ['approved', 'rejected', 'pending'],
      ['application status'],
      ['status', 'application'],
      ['how many', 'approved'],
      ['how many', 'applications'],
      ['compare', 'approved', 'rejected'],
      ['application', 'breakdown'],
      ['how many application'],
    ],
    score: 10,
  },
  {
    intent: 'MONTHLY_TRANSACTIONS',
    keywords: [
      ['monthly', 'transaction'],
      ['transaction', 'month'],
      ['transaction', 'over time'],
      ['total transaction', 'month'],
      ['transaction volume', 'month'],
    ],
    score: 10,
  },
  {
    intent: 'BRANCH_VOLUME',
    keywords: [
      ['branch', 'volume'],
      ['branch', 'applications', 'processed'],
      ['which branch', 'most'],
      ['branch', 'most applications'],
      ['branches processed'],
      ['applications per branch'],
    ],
    score: 10,
  },
  {
    intent: 'SEGMENT_VOLUME',
    keywords: [
      ['segment', 'volume'],
      ['application volume', 'segment'],
      ['customer segment', 'application'],
      ['which segment', 'highest'],
      ['segment', 'most application'],
      ['segment', 'application count'],
      ['how many', 'each segment'],
      ['segment', 'how many application'],
    ],
    score: 10,
  },
];

/**
 * Normalize a question for matching:
 *  - lowercase
 *  - collapse extra whitespace
 *  - remove punctuation
 */
function normalize(question: string): string {
  return question
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function groupMatches(normalizedQuestion: string, keywordGroup: string[]): boolean {
  return keywordGroup.every(kw => normalizedQuestion.includes(kw.toLowerCase()));
}

function ruleMatches(normalizedQuestion: string, rule: IntentRule): boolean {
  return rule.keywords.some(group => groupMatches(normalizedQuestion, group));
}

export function detectIntent(question: string): QueryIntent {
  if (!question || typeof question !== 'string') return 'UNSUPPORTED';

  const normalized = normalize(question);

  if (normalized.length === 0) return 'UNSUPPORTED';

  // Find all matching rules (a question may match multiple)
  const matches = INTENT_RULES.filter(rule => ruleMatches(normalized, rule));

  if (matches.length === 0) return 'UNSUPPORTED';

  // Return the first match (rules are ordered by priority)
  return matches[0].intent;
}

export const SUPPORTED_QUESTIONS: string[] = [
  'Show monthly onboarding applications by customer segment',
  'Which branches have the highest rejection rate?',
  'Compare Retail and SME onboarding volumes',
  'Show the top five customers by transaction value',
  'How many applications were approved last month?',
  'Which customer segment has the highest application volume?',
  'Show total transaction value by month',
  'Compare approved, rejected, and pending applications',
  'Which branches processed the most applications?',
  'What is the average transaction value for each customer segment?',
];
