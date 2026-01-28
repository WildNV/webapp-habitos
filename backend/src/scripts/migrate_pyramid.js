const db = require('../config/db');

const migrate = async () => {
    try {
        console.log('Starting migration for Pyramid Architecture...');

        // Create habit_activities table
        await db.query(`
      CREATE TABLE IF NOT EXISTS habit_activities (
        habit_id INTEGER REFERENCES habits(id) ON DELETE CASCADE,
        activity_id INTEGER REFERENCES activities(id) ON DELETE CASCADE,
        PRIMARY KEY (habit_id, activity_id)
      );
    `);

        // Create goal_habits table
        await db.query(`
      CREATE TABLE IF NOT EXISTS goal_habits (
        goal_id INTEGER REFERENCES goals(id) ON DELETE CASCADE,
        habit_id INTEGER REFERENCES habits(id) ON DELETE CASCADE,
        PRIMARY KEY (goal_id, habit_id)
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
