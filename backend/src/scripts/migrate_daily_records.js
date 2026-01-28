const db = require('../config/db');

const migrate = async () => {
    try {
        console.log('Starting migration for Daily Records...');

        // Create activities table
        await db.query(`
      CREATE TABLE IF NOT EXISTS activities (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        frequency_type VARCHAR(50) NOT NULL, -- 'daily', 'weekly', 'custom'
        target_per_period INTEGER DEFAULT 1,
        active BOOLEAN DEFAULT TRUE,
        category VARCHAR(50) DEFAULT 'neutral', -- 'good', 'bad', 'neutral'
        area VARCHAR(100) DEFAULT 'general',
        weight INTEGER DEFAULT 1,
        tracking_type VARCHAR(20) DEFAULT 'single', -- 'single', 'multiple', 'duration'
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

        // Create activity_logs table
        await db.query(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id SERIAL PRIMARY KEY,
        activity_id INTEGER REFERENCES activities(id) ON DELETE CASCADE,
        log_date DATE NOT NULL,
        log_time TIME DEFAULT CURRENT_TIME,
        value INTEGER DEFAULT 1, -- count or duration in minutes
        note TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

        console.log('Migration completed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
};

migrate();
