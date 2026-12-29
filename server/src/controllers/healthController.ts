import { Request, Response } from 'express';
import { getDatabase } from '../database/connection';

export function handleHealth(_req: Request, res: Response): void {
  try {
    const db = getDatabase();

    const customerCount = (db.prepare('SELECT COUNT(*) as cnt FROM customers').get() as { cnt: number }).cnt;
    const branchCount = (db.prepare('SELECT COUNT(*) as cnt FROM branches').get() as { cnt: number }).cnt;
    const appCount = (db.prepare('SELECT COUNT(*) as cnt FROM onboarding_applications').get() as { cnt: number }).cnt;
    const txCount = (db.prepare('SELECT COUNT(*) as cnt FROM transactions').get() as { cnt: number }).cnt;

    res.status(200).json({
      success: true,
      data: {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        database: {
          connected: true,
          recordCounts: {
            customers: customerCount,
            branches: branchCount,
            applications: appCount,
            transactions: txCount,
          },
        },
      },
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      data: {
        status: 'degraded',
        timestamp: new Date().toISOString(),
        database: {
          connected: false,
        },
      },
      error: {
        code: 'DATABASE_ERROR',
        message: 'Could not connect to database',
      },
    });
  }
}
