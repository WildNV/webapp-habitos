const db = require('../config/db');
const Habit = require('../models/habitModel');

const syncMissedHabits = async (client) => {
    // Find activities with >= 30 logs but NO linked habit
    const result = await client.query(`
        SELECT a.*, COUNT(al.id) as log_count
        FROM activities a
        JOIN activity_logs al ON a.id = al.activity_id
        LEFT JOIN habit_activities ha ON a.id = ha.activity_id
        WHERE ha.habit_id IS NULL
        GROUP BY a.id
        HAVING COUNT(al.id) >= 30
    `);

    console.log(`Found ${result.rows.length} activities eligible for auto-habit creation.`);

    let createdCount = 0;

    for (const activity of result.rows) {
        try {
            await Habit.createHabit(
                activity.user_id,
                activity.name,
                activity.description || 'Generado automáticamente por constancia.',
                activity.frequency_type,
                activity.target_per_period,
                activity.category || 'neutral',
                activity.area || 'general',
                activity.weight || 1,
                activity.tracking_type || 'single',
                [parseInt(activity.id)]
            );
            createdCount++;
        } catch (err) {
            console.error(`Failed to auto-create habit for activity ${activity.id}:`, err);
        }
    }
    return createdCount;
};

const migrateHabits = async (req, res) => {
    try {
        const client = await db.connect();
        try {
            await client.query('BEGIN');

            // Add columns that might be missing in habits table
            await client.query("ALTER TABLE habits ADD COLUMN IF NOT EXISTS category VARCHAR(50) DEFAULT 'neutral'");
            await client.query("ALTER TABLE habits ADD COLUMN IF NOT EXISTS area VARCHAR(100) DEFAULT 'general'");
            await client.query("ALTER TABLE habits ADD COLUMN IF NOT EXISTS weight INTEGER DEFAULT 1");
            await client.query("ALTER TABLE habits ADD COLUMN IF NOT EXISTS tracking_type VARCHAR(20) DEFAULT 'single'");
            await client.query("ALTER TABLE habits ADD COLUMN IF NOT EXISTS active BOOLEAN DEFAULT TRUE");

            // RUN SYNC
            const synced = await syncMissedHabits(client);

            await client.query('COMMIT');
            res.json({ message: `Schema migrated. Auto-created ${synced} missing habits.` });
        } catch (e) {
            await client.query('ROLLBACK');
            throw e;
        } finally {
            client.release();
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Migration failed', error: error.message });
    }
};

module.exports = { migrateHabits };
