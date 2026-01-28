const db = require('../config/db');

const migrate = async () => {
    try {
        console.log('Starting migration for tracking_type...');

        await db.query(`
      ALTER TABLE habits 
      ADD COLUMN IF NOT EXISTS tracking_type VARCHAR(20) NOT NULL DEFAULT 'single';
    `);

        console.log('Migration completed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
};

migrate();
