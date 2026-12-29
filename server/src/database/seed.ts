/**
 * Deterministic seed for the SQLite database.
 * Safe to run multiple times — uses INSERT OR IGNORE to avoid duplicates.
 */

import Database from 'better-sqlite3';
import { getDatabase, initializeSchema } from './connection';

// Deterministic pseudo-random number generator (simple LCG)
function createRng(seed: number) {
  let state = seed;
  return function next(max: number): number {
    state = (state * 1664525 + 1013904223) & 0xffffffff;
    return Math.abs(state) % max;
  };
}

const rng = createRng(42);

// --- Reference data ---------------------------------------------------------

const SEGMENTS: Array<'Retail' | 'SME' | 'Corporate'> = ['Retail', 'SME', 'Corporate'];
const STATUSES: Array<'Approved' | 'Rejected' | 'Pending'> = ['Approved', 'Rejected', 'Pending'];
const TX_TYPES: Array<'Credit' | 'Debit' | 'Transfer'> = ['Credit', 'Debit', 'Transfer'];

const BRANCHES = [
  { name: 'Downtown Branch', city: 'New York', region: 'Northeast' },
  { name: 'Midtown Office', city: 'New York', region: 'Northeast' },
  { name: 'West Side Branch', city: 'Los Angeles', region: 'West' },
  { name: 'South Bay Office', city: 'San Francisco', region: 'West' },
  { name: 'Loop Branch', city: 'Chicago', region: 'Midwest' },
  { name: 'North Shore Office', city: 'Chicago', region: 'Midwest' },
  { name: 'Southside Branch', city: 'Houston', region: 'South' },
  { name: 'Energy Corridor', city: 'Houston', region: 'South' },
  { name: 'Buckhead Office', city: 'Atlanta', region: 'Southeast' },
  { name: 'Midtown Atlanta', city: 'Atlanta', region: 'Southeast' },
];

const FIRST_NAMES = [
  'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
  'William', 'Barbara', 'David', 'Elizabeth', 'Richard', 'Susan', 'Joseph', 'Jessica',
  'Thomas', 'Sarah', 'Charles', 'Karen', 'Christopher', 'Lisa', 'Daniel', 'Nancy',
  'Matthew', 'Betty', 'Anthony', 'Margaret', 'Mark', 'Sandra', 'Donald', 'Ashley',
  'Steven', 'Dorothy', 'Paul', 'Kimberly', 'Andrew', 'Emily', 'Joshua', 'Donna',
  'Kenneth', 'Michelle', 'Kevin', 'Carol', 'Brian', 'Amanda', 'George', 'Melissa',
  'Timothy', 'Deborah',
];

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson',
  'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson',
  'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
  'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen',
  'Hill', 'Flores', 'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera',
  'Campbell', 'Mitchell', 'Carter', 'Roberts',
];

// --- Helpers ----------------------------------------------------------------

function formatDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

function randomDate(startMonthsAgo: number, endMonthsAgo: number): string {
  // Use actual current date so data is always within query lookback windows
  const now = new Date();
  const start = new Date(now);
  start.setMonth(start.getMonth() - startMonthsAgo);
  const end = new Date(now);
  end.setMonth(end.getMonth() - endMonthsAgo);

  const range = end.getTime() - start.getTime();
  const offset = rng(Math.max(1, Math.abs(range)));
  return formatDate(new Date(start.getTime() + offset));
}

function pickWeighted<T>(items: T[], weights: number[]): T {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng(total);
  for (let i = 0; i < items.length; i++) {
    if (r < weights[i]) return items[i];
    r -= weights[i];
  }
  return items[items.length - 1];
}

// --- Seed function ----------------------------------------------------------

export function seedDatabase(database: Database.Database = getDatabase()): void {
  console.log('Initializing schema...');
  initializeSchema(database);

  // Check if already seeded
  const customerCount = (database.prepare('SELECT COUNT(*) as cnt FROM customers').get() as { cnt: number }).cnt;
  if (customerCount >= 100) {
    console.log(`Database already seeded (${customerCount} customers found). Skipping.`);
    return;
  }

  console.log('Seeding branches...');
  const insertBranch = database.prepare(
    'INSERT OR IGNORE INTO branches (name, city, region) VALUES (?, ?, ?)'
  );
  for (const b of BRANCHES) {
    insertBranch.run(b.name, b.city, b.region);
  }

  console.log('Seeding 100 customers...');
  const insertCustomer = database.prepare(
    'INSERT OR IGNORE INTO customers (name, segment, email, created_at) VALUES (?, ?, ?, ?)'
  );

  const customerIds: number[] = [];
  const seedTransaction = database.transaction(() => {
    for (let i = 0; i < 100; i++) {
      const firstName = FIRST_NAMES[rng(FIRST_NAMES.length)];
      const lastName = LAST_NAMES[rng(LAST_NAMES.length)];
      const name = `${firstName} ${lastName}`;
      // Weighted: Retail 50%, SME 35%, Corporate 15%
      const segment = pickWeighted(SEGMENTS, [50, 35, 15]);
      const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i + 1}@example.com`;
      const createdAt = randomDate(24, 0);
      const result = insertCustomer.run(name, segment, email, createdAt);
      if (result.lastInsertRowid) {
        customerIds.push(result.lastInsertRowid as number);
      }
    }
  });
  seedTransaction();

  // Fetch actual IDs
  const allCustomers = database
    .prepare('SELECT id FROM customers ORDER BY id')
    .all() as Array<{ id: number }>;
  const ids = allCustomers.map(r => r.id);

  const allBranches = database
    .prepare('SELECT id FROM branches ORDER BY id')
    .all() as Array<{ id: number }>;
  const branchIds = allBranches.map(r => r.id);

  console.log('Seeding 500 onboarding applications...');
  const insertApp = database.prepare(
    'INSERT INTO onboarding_applications (customer_id, branch_id, status, application_date) VALUES (?, ?, ?, ?)'
  );
  const appTransaction = database.transaction(() => {
    for (let i = 0; i < 500; i++) {
      const customerId = ids[rng(ids.length)];
      const branchId = branchIds[rng(branchIds.length)];
      // Weighted status: Approved 55%, Rejected 25%, Pending 20%
      const status = pickWeighted(STATUSES, [55, 25, 20]);
      const appDate = randomDate(18, 0);
      insertApp.run(customerId, branchId, status, appDate);
    }
  });
  appTransaction();

  console.log('Seeding 1000 transactions...');
  const insertTx = database.prepare(
    'INSERT INTO transactions (customer_id, amount, transaction_type, transaction_date) VALUES (?, ?, ?, ?)'
  );
  const txTransaction = database.transaction(() => {
    for (let i = 0; i < 1000; i++) {
      const customerId = ids[rng(ids.length)];
      // Amounts from 100 to 50000 (deterministic)
      const amount = 100 + rng(49901);
      const type = TX_TYPES[rng(TX_TYPES.length)];
      const txDate = randomDate(18, 0);
      insertTx.run(customerId, amount, type, txDate);
    }
  });
  txTransaction();

  // Verification
  const counts = {
    customers: (database.prepare('SELECT COUNT(*) as cnt FROM customers').get() as { cnt: number }).cnt,
    branches: (database.prepare('SELECT COUNT(*) as cnt FROM branches').get() as { cnt: number }).cnt,
    applications: (database.prepare('SELECT COUNT(*) as cnt FROM onboarding_applications').get() as { cnt: number }).cnt,
    transactions: (database.prepare('SELECT COUNT(*) as cnt FROM transactions').get() as { cnt: number }).cnt,
  };

  console.log('\nSeed complete. Record counts:');
  console.log(`  Customers:    ${counts.customers}`);
  console.log(`  Branches:     ${counts.branches}`);
  console.log(`  Applications: ${counts.applications}`);
  console.log(`  Transactions: ${counts.transactions}`);
}

// Run directly when called as a script
if (require.main === module) {
  seedDatabase();
  process.exit(0);
}
