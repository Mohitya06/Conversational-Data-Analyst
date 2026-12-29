/**
 * Shared test utilities for backend tests.
 * Always uses an in-memory SQLite database — never touches dev data.
 */

import Database from 'better-sqlite3';
import { createTestDatabase, initializeSchema } from '../database/connection';
import { seedDatabase } from '../database/seed';

export function createSeededTestDb(): Database.Database {
  const db = createTestDatabase();
  initializeSchema(db);
  seedDatabase(db);
  return db;
}
