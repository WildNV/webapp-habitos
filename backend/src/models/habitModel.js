const db = require('../config/db');

const createHabit = async (userId, name, description, frequencyType, targetPerPeriod, category = 'neutral', area = 'general', weight = 1, trackingType = 'single', activityIds = []) => {
    const client = await db.connect();
    try {
        await client.query('BEGIN');
        const result = await client.query(
            'INSERT INTO habits (user_id, name, description, frequency_type, target_per_period, category, area, weight, tracking_type) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *',
            [userId, name, description, frequencyType, targetPerPeriod, category, area, weight, trackingType]
        );
        const habit = result.rows[0];

        if (activityIds && activityIds.length > 0) {
            const values = activityIds.map((aid, index) => `($1, $${index + 2})`).join(',');
            await client.query(
                `INSERT INTO habit_activities (habit_id, activity_id) VALUES ${values}`,
                [habit.id, ...activityIds]
            );
        }

        await client.query('COMMIT');
        return habit;
    } catch (e) {
        await client.query('ROLLBACK');
        throw e;
    } finally {
        client.release();
    }
};

const getHabitsByUserId = async (userId) => {
    const habitsResult = await db.query(`
        SELECT h.*, 
               COALESCE(json_agg(a.*) FILTER (WHERE a.id IS NOT NULL), '[]') as activities
        FROM habits h
        LEFT JOIN habit_activities ha ON h.id = ha.habit_id
        LEFT JOIN activities a ON ha.activity_id = a.id
        WHERE h.user_id = $1
        GROUP BY h.id
        ORDER BY h.created_at DESC
    `, [userId]);
    const habits = habitsResult.rows;

    if (habits.length === 0) return [];

    // 1. Get all activity IDs linked to these habits
    const activityIds = habits.flatMap(h => h.activities.map(a => a.id));

    // 2. Fetch logs for these activities (if any)
    let logsByActivity = {};
    if (activityIds.length > 0) {
        const logsResult = await db.query(
            `SELECT activity_id, log_date, value FROM activity_logs 
             WHERE activity_id = ANY($1::int[]) AND log_date >= CURRENT_DATE - INTERVAL '30 days'`,
            [activityIds]
        );
        logsResult.rows.forEach(row => {
            if (!logsByActivity[row.activity_id]) logsByActivity[row.activity_id] = [];
            logsByActivity[row.activity_id].push({
                date: new Date(row.log_date),
                value: row.value
            });
        });
    }

    // 3. Fetch legacy habit_logs for habits (fallback)
    const habitIds = habits.map(h => h.id);
    const legacyLogsResult = await db.query(
        `SELECT habit_id, completed_at FROM habit_logs 
         WHERE habit_id = ANY($1::int[]) AND completed_at >= NOW() - INTERVAL '30 days'`,
        [habitIds]
    );
    const logsByHabit = {};
    legacyLogsResult.rows.forEach(row => {
        if (!logsByHabit[row.habit_id]) logsByHabit[row.habit_id] = [];
        logsByHabit[row.habit_id].push(new Date(row.completed_at));
    });

    // 4. Calculate progress
    habits.forEach(habit => {
        let periodLogs = [];

        if (habit.activities && habit.activities.length > 0) {
            // Strategy A: Use Activity Logs
            let allLogs = [];
            habit.activities.forEach(act => {
                if (logsByActivity[act.id]) {
                    allLogs = allLogs.concat(logsByActivity[act.id]);
                }
            });
            // Normalize to objects with date property
            periodLogs = allLogs.map(l => ({ date: l.date, value: l.value }));
        } else {
            // Strategy B: Use Legacy Habit Logs
            const logs = logsByHabit[habit.id] || [];
            periodLogs = logs.map(d => ({ date: d, value: 1 }));
        }

        // Calculate logs_count for current period
        let periodStart = new Date();
        periodStart.setHours(0, 0, 0, 0);

        if (habit.frequency_type === 'weekly') {
            const day = periodStart.getDay();
            const diff = periodStart.getDate() - day + (day === 0 ? -6 : 1);
            periodStart = new Date(periodStart);
            periodStart.setDate(diff);
            periodStart.setHours(0, 0, 0, 0);
        }

        // Filter logs within the period
        const periodLogsFiltered = periodLogs.filter(log => log.date >= periodStart);

        // Count distinct days
        const distinctDays = new Set(periodLogsFiltered.map(l => l.date.toISOString().split('T')[0]));
        habit.logs_count = distinctDays.size;

        // Recent history (last 5 days)
        habit.recent_history = [];
        for (let i = 0; i < 5; i++) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];

            // Check if any activity was done on this date
            const isDone = periodLogs.some(l => l.date.toISOString().split('T')[0] === dateStr);
            habit.recent_history.push(isDone);
        }
        habit.recent_history.reverse();
    });

    return habits;
};

const getHabitById = async (id) => {
    const result = await db.query(`
        SELECT h.*, 
               COALESCE(json_agg(a.*) FILTER (WHERE a.id IS NOT NULL), '[]') as activities
        FROM habits h
        LEFT JOIN habit_activities ha ON h.id = ha.habit_id
        LEFT JOIN activities a ON ha.activity_id = a.id
        WHERE h.id = $1
        GROUP BY h.id
    `, [id]);
    return result.rows[0];
};

const updateHabit = async (id, name, description, frequencyType, targetPerPeriod, active, category, area, weight, trackingType) => {
    const result = await db.query(
        'UPDATE habits SET name = $1, description = $2, frequency_type = $3, target_per_period = $4, active = $5, category = $6, area = $7, weight = $8, tracking_type = $9 WHERE id = $10 RETURNING *',
        [name, description, frequencyType, targetPerPeriod, active, category, area, weight, trackingType, id]
    );
    return result.rows[0];
};

const deleteHabit = async (id) => {
    await db.query('DELETE FROM habits WHERE id = $1', [id]);
};

module.exports = {
    createHabit,
    getHabitsByUserId,
    getHabitById,
    updateHabit,
    deleteHabit,
};
