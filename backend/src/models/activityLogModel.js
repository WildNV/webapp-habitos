const db = require('../config/db');

const logActivity = async (activityId, logDate, value = 1, note = null) => {
    const result = await db.query(
        'INSERT INTO activity_logs (activity_id, log_date, value, note) VALUES ($1, $2, $3, $4) RETURNING *',
        [activityId, logDate, value, note]
    );
    return result.rows[0];
};

const getLogsByActivityId = async (activityId, fromDate, toDate) => {
    let query = 'SELECT * FROM activity_logs WHERE activity_id = $1';
    const params = [activityId];

    if (fromDate) {
        query += ` AND log_date >= $${params.length + 1}`;
        params.push(fromDate);
    }
    if (toDate) {
        query += ` AND log_date <= $${params.length + 1}`;
        params.push(toDate);
    }

    query += ' ORDER BY log_date DESC, created_at DESC';

    const result = await db.query(query, params);
    return result.rows;
};

const getTodayLogsByUserId = async (userId) => {
    const result = await db.query(
        `SELECT al.*, a.name as activity_name, a.category, a.area, a.weight 
         FROM activity_logs al
         JOIN activities a ON al.activity_id = a.id
         WHERE a.user_id = $1 AND al.log_date = CURRENT_DATE
         ORDER BY al.created_at DESC`,
        [userId]
    );
    return result.rows;
};

module.exports = {
    logActivity,
    getLogsByActivityId,
    getTodayLogsByUserId
};
