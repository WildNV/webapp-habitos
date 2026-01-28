const db = require('../config/db');

const migrate = async () => {
    try {
        console.log('Starting migration...');

        await db.query(`
      ALTER TABLE habits 
      ADD COLUMN IF NOT EXISTS category VARCHAR(50) DEFAULT 'neutral',
      ADD COLUMN IF NOT EXISTS area VARCHAR(100) DEFAULT 'general',
      ADD COLUMN IF NOT EXISTS weight INTEGER DEFAULT 1;
    `);

        console.log('Migration completed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
};

migrate();
