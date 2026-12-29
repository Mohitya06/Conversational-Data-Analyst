/**
 * Analytics Query Engine.
 *
 * All SQL here is reviewed and allowlisted — never generated from user input.
 * Dynamic values (limits, etc.) are passed as parameterized bind values.
 * User input only influences WHICH template is selected (via intent), never the SQL text.
 */

import Database from 'better-sqlite3';
import { QueryIntent, AnalyticsResponse, KPI } from '../types';
import { getDatabase } from '../database/connection';
import { detectIntent, SUPPORTED_QUESTIONS } from './intentDetection';

// --- Query Templates --------------------------------------------------------
// All SQL is static and reviewed. No user input enters SQL text.

function monthlyOnboarding(db: Database.Database): AnalyticsResponse {
  const rows = db
    .prepare(
      `SELECT
         strftime('%Y-%m', oa.application_date) AS month,
         c.segment,
         COUNT(*) AS application_count
       FROM onboarding_applications oa
       JOIN customers c ON c.id = oa.customer_id
       WHERE oa.application_date >= date('now', '-18 months')
       GROUP BY month, c.segment
       ORDER BY month ASC, c.segment ASC`
    )
    .all() as Array<{ month: string; segment: string; application_count: number }>;

  const totalApps = rows.reduce((s, r) => s + r.application_count, 0);

  const kpis: KPI[] = [
    { label: 'Total Applications', value: totalApps, color: 'blue' },
    { label: 'Months Covered', value: [...new Set(rows.map(r => r.month))].length, color: 'green' },
    { label: 'Segments', value: [...new Set(rows.map(r => r.segment))].length, color: 'purple' },
  ];

  return {
    intent: 'MONTHLY_ONBOARDING',
    answer: `Monthly onboarding applications grouped by customer segment over the past 18 months. Total: ${totalApps} applications across ${[...new Set(rows.map(r => r.segment))].join(', ')} segments.`,
    visualization: { type: 'line', title: 'Monthly Onboarding Applications by Segment' },
    columns: ['month', 'segment', 'application_count'],
    rows,
    kpis,
  };
}

function branchRejections(db: Database.Database): AnalyticsResponse {
  const rows = db
    .prepare(
      `SELECT
         b.name AS branch_name,
         b.city,
         COUNT(*) AS total_applications,
         SUM(CASE WHEN oa.status = 'Rejected' THEN 1 ELSE 0 END) AS rejected_count,
         ROUND(
           SUM(CASE WHEN oa.status = 'Rejected' THEN 1 ELSE 0 END) * 100.0 / COUNT(*),
           2
         ) AS rejection_rate
       FROM onboarding_applications oa
       JOIN branches b ON b.id = oa.branch_id
       GROUP BY b.id, b.name, b.city
       HAVING total_applications > 0
       ORDER BY rejection_rate DESC`
    )
    .all() as Array<{
      branch_name: string;
      city: string;
      total_applications: number;
      rejected_count: number;
      rejection_rate: number;
    }>;

  const highest = rows[0];
  const kpis: KPI[] = highest
    ? [
        { label: 'Highest Rejection Rate', value: `${highest.rejection_rate}%`, color: 'red' },
        { label: 'Branch', value: highest.branch_name, color: 'orange' },
        { label: 'Branches Analyzed', value: rows.length, color: 'blue' },
      ]
    : [];

  return {
    intent: 'BRANCH_REJECTIONS',
    answer: highest
      ? `${highest.branch_name} in ${highest.city} has the highest rejection rate at ${highest.rejection_rate}% (${highest.rejected_count} of ${highest.total_applications} applications rejected).`
      : 'No branch rejection data available.',
    visualization: { type: 'bar', title: 'Branch Rejection Rates (%)' },
    columns: ['branch_name', 'city', 'total_applications', 'rejected_count', 'rejection_rate'],
    rows,
    kpis,
  };
}

function segmentComparison(db: Database.Database): AnalyticsResponse {
  const rows = db
    .prepare(
      `SELECT
         c.segment,
         COUNT(*) AS application_count,
         SUM(CASE WHEN oa.status = 'Approved' THEN 1 ELSE 0 END) AS approved_count,
         SUM(CASE WHEN oa.status = 'Rejected' THEN 1 ELSE 0 END) AS rejected_count,
         SUM(CASE WHEN oa.status = 'Pending' THEN 1 ELSE 0 END) AS pending_count
       FROM onboarding_applications oa
       JOIN customers c ON c.id = oa.customer_id
       WHERE c.segment IN ('Retail', 'SME')
       GROUP BY c.segment
       ORDER BY application_count DESC`
    )
    .all() as Array<{
      segment: string;
      application_count: number;
      approved_count: number;
      rejected_count: number;
      pending_count: number;
    }>;

  const retail = rows.find(r => r.segment === 'Retail');
  const sme = rows.find(r => r.segment === 'SME');

  const kpis: KPI[] = [
    { label: 'Retail Applications', value: retail?.application_count ?? 0, color: 'blue' },
    { label: 'SME Applications', value: sme?.application_count ?? 0, color: 'green' },
  ];

  return {
    intent: 'SEGMENT_COMPARISON',
    answer: retail && sme
      ? `Retail has ${retail.application_count} applications vs SME's ${sme.application_count} applications. Retail leads by ${retail.application_count - sme.application_count} applications.`
      : `Segment comparison data: ${rows.map(r => `${r.segment}: ${r.application_count}`).join(', ')}.`,
    visualization: { type: 'bar', title: 'Retail vs SME Onboarding Volumes' },
    columns: ['segment', 'application_count', 'approved_count', 'rejected_count', 'pending_count'],
    rows,
    kpis,
  };
}

function topCustomers(db: Database.Database): AnalyticsResponse {
  const rows = db
    .prepare(
      `SELECT
         c.name AS customer_name,
         c.segment,
         COUNT(t.id) AS transaction_count,
         ROUND(SUM(t.amount), 2) AS total_value
       FROM transactions t
       JOIN customers c ON c.id = t.customer_id
       GROUP BY c.id, c.name, c.segment
       ORDER BY total_value DESC
       LIMIT 5`
    )
    .all() as Array<{
      customer_name: string;
      segment: string;
      transaction_count: number;
      total_value: number;
    }>;

  const top = rows[0];
  const kpis: KPI[] = top
    ? [
        { label: 'Top Customer', value: top.customer_name, color: 'gold' },
        { label: 'Top Transaction Value', value: `$${top.total_value.toLocaleString()}`, color: 'green' },
        { label: 'Top Transactions Count', value: top.transaction_count, color: 'blue' },
      ]
    : [];

  return {
    intent: 'TOP_CUSTOMERS',
    answer: top
      ? `Top customer is ${top.customer_name} (${top.segment}) with $${top.total_value.toLocaleString()} in total transaction value across ${top.transaction_count} transactions.`
      : 'No transaction data available.',
    visualization: { type: 'bar', title: 'Top 5 Customers by Transaction Value' },
    columns: ['customer_name', 'segment', 'transaction_count', 'total_value'],
    rows,
    kpis,
  };
}

function applicationStatus(db: Database.Database): AnalyticsResponse {
  const rows = db
    .prepare(
      `SELECT
         status,
         COUNT(*) AS count,
         ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM onboarding_applications), 2) AS percentage
       FROM onboarding_applications
       GROUP BY status
       ORDER BY count DESC`
    )
    .all() as Array<{ status: string; count: number; percentage: number }>;

  const total = rows.reduce((s, r) => s + r.count, 0);
  const approved = rows.find(r => r.status === 'Approved');
  const rejected = rows.find(r => r.status === 'Rejected');
  const pending = rows.find(r => r.status === 'Pending');

  const kpis: KPI[] = [
    { label: 'Total Applications', value: total, color: 'blue' },
    { label: 'Approved', value: approved?.count ?? 0, color: 'green' },
    { label: 'Rejected', value: rejected?.count ?? 0, color: 'red' },
    { label: 'Pending', value: pending?.count ?? 0, color: 'orange' },
  ];

  return {
    intent: 'APPLICATION_STATUS',
    answer: `Total ${total} applications: ${approved?.count ?? 0} approved (${approved?.percentage ?? 0}%), ${rejected?.count ?? 0} rejected (${rejected?.percentage ?? 0}%), ${pending?.count ?? 0} pending (${pending?.percentage ?? 0}%).`,
    visualization: { type: 'bar', title: 'Application Status Distribution' },
    columns: ['status', 'count', 'percentage'],
    rows,
    kpis,
  };
}

function monthlyTransactions(db: Database.Database): AnalyticsResponse {
  const rows = db
    .prepare(
      `SELECT
         strftime('%Y-%m', transaction_date) AS month,
         COUNT(*) AS transaction_count,
         ROUND(SUM(amount), 2) AS total_value
       FROM transactions
       WHERE transaction_date >= date('now', '-18 months')
       GROUP BY month
       ORDER BY month ASC`
    )
    .all() as Array<{ month: string; transaction_count: number; total_value: number }>;

  const grandTotal = rows.reduce((s, r) => s + r.total_value, 0);
  const kpis: KPI[] = [
    { label: 'Total Value', value: `$${Math.round(grandTotal).toLocaleString()}`, color: 'green' },
    { label: 'Total Transactions', value: rows.reduce((s, r) => s + r.transaction_count, 0), color: 'blue' },
    { label: 'Months', value: rows.length, color: 'purple' },
  ];

  return {
    intent: 'MONTHLY_TRANSACTIONS',
    answer: `Transaction volume over the past 18 months: $${Math.round(grandTotal).toLocaleString()} total across ${rows.reduce((s, r) => s + r.transaction_count, 0)} transactions.`,
    visualization: { type: 'line', title: 'Monthly Transaction Volume' },
    columns: ['month', 'transaction_count', 'total_value'],
    rows,
    kpis,
  };
}

function branchVolume(db: Database.Database): AnalyticsResponse {
  const rows = db
    .prepare(
      `SELECT
         b.name AS branch_name,
         b.city,
         b.region,
         COUNT(oa.id) AS application_count,
         SUM(CASE WHEN oa.status = 'Approved' THEN 1 ELSE 0 END) AS approved_count
       FROM branches b
       LEFT JOIN onboarding_applications oa ON oa.branch_id = b.id
       GROUP BY b.id, b.name, b.city, b.region
       ORDER BY application_count DESC`
    )
    .all() as Array<{
      branch_name: string;
      city: string;
      region: string;
      application_count: number;
      approved_count: number;
    }>;

  const top = rows[0];
  const kpis: KPI[] = top
    ? [
        { label: 'Most Active Branch', value: top.branch_name, color: 'blue' },
        { label: 'Applications', value: top.application_count, color: 'green' },
        { label: 'Total Branches', value: rows.length, color: 'purple' },
      ]
    : [];

  return {
    intent: 'BRANCH_VOLUME',
    answer: top
      ? `${top.branch_name} in ${top.city} processed the most applications (${top.application_count}), followed by ${rows[1]?.branch_name ?? 'other branches'} (${rows[1]?.application_count ?? 0}).`
      : 'No branch volume data available.',
    visualization: { type: 'bar', title: 'Application Volume by Branch' },
    columns: ['branch_name', 'city', 'region', 'application_count', 'approved_count'],
    rows,
    kpis,
  };
}

function segmentVolume(db: Database.Database): AnalyticsResponse {
  const rows = db
    .prepare(
      `SELECT
         c.segment,
         COUNT(oa.id) AS application_count,
         ROUND(COUNT(oa.id) * 100.0 / (SELECT COUNT(*) FROM onboarding_applications), 2) AS percentage
       FROM onboarding_applications oa
       JOIN customers c ON c.id = oa.customer_id
       GROUP BY c.segment
       ORDER BY application_count DESC`
    )
    .all() as Array<{ segment: string; application_count: number; percentage: number }>;

  const top = rows[0];
  const kpis: KPI[] = rows.map(r => ({
    label: r.segment,
    value: `${r.application_count} (${r.percentage}%)`,
    color: r.segment === 'Retail' ? 'blue' : r.segment === 'SME' ? 'green' : 'purple',
  }));

  return {
    intent: 'SEGMENT_VOLUME',
    answer: top
      ? `${top.segment} has the highest application volume with ${top.application_count} applications (${top.percentage}% of total).`
      : 'No segment volume data available.',
    visualization: { type: 'pie', title: 'Application Volume by Customer Segment' },
    columns: ['segment', 'application_count', 'percentage'],
    rows,
    kpis,
  };
}

function unsupportedResponse(question: string): AnalyticsResponse {
  return {
    intent: 'UNSUPPORTED',
    answer: `I couldn't identify a supported analytics question from: "${question}". Please try one of the supported questions below.`,
    visualization: { type: 'none', title: '' },
    columns: [],
    rows: [],
    kpis: [],
    suggestions: SUPPORTED_QUESTIONS.slice(0, 5),
  };
}

// --- Main entry point -------------------------------------------------------

const QUERY_MAP: Record<string, (db: Database.Database) => AnalyticsResponse> = {
  MONTHLY_ONBOARDING: monthlyOnboarding,
  BRANCH_REJECTIONS: branchRejections,
  SEGMENT_COMPARISON: segmentComparison,
  TOP_CUSTOMERS: topCustomers,
  APPLICATION_STATUS: applicationStatus,
  MONTHLY_TRANSACTIONS: monthlyTransactions,
  BRANCH_VOLUME: branchVolume,
  SEGMENT_VOLUME: segmentVolume,
};

export function executeAnalytics(
  question: string,
  db?: Database.Database
): AnalyticsResponse {
  const database = db ?? getDatabase();
  const intent: QueryIntent = detectIntent(question);

  if (intent === 'UNSUPPORTED') {
    return unsupportedResponse(question);
  }

  const handler = QUERY_MAP[intent];
  if (!handler) {
    return unsupportedResponse(question);
  }

  return handler(database);
}
