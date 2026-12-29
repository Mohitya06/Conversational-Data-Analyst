import app from './app';
import { config } from './config';
import { getDatabase, initializeSchema } from './database/connection';
import { seedDatabase } from './database/seed';

async function start(): Promise<void> {
  try {
    // Initialize and seed the database on startup if needed
    const db = getDatabase();
    initializeSchema(db);

    const customerCount = (
      db.prepare('SELECT COUNT(*) as cnt FROM customers').get() as { cnt: number }
    ).cnt;

    if (customerCount === 0) {
      console.log('Database is empty. Running seed...');
      seedDatabase(db);
    }

    app.listen(config.port, () => {
      console.log(`\n🚀 Server running on http://localhost:${config.port}`);
      console.log(`   Environment: ${config.nodeEnv}`);
      console.log(`   Database:    ${config.databasePath}`);
      console.log(`   CORS:        ${config.corsOrigin}\n`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
