const db = require('../config/db');

const logHabit = async (habitId, logDate, value) => {
    const result = await db.query(
        'INSERT INTO habit_logs (habit_id, log_date, value) VALUES ($1, $2, $3) ON CONFLICT (habit_id, log_date) DO UPDATE SET value = $3 RETURNING *',
        [habitId, logDate, value]
    );
    return result.rows[0];
};

const getLogsByHabitId = async (habitId, fromDate, toDate) => {
    let query = 'SELECT * FROM habit_logs WHERE habit_id = $1';
    const params = [habitId];

    if (fromDate && toDate) {
        query += ' AND log_date BETWEEN $2 AND $3';
        params.push(fromDate, toDate);
    }

    query += ' ORDER BY log_date DESC';

    const result = await db.query(query, params);
    return result.rows;
};

const deleteLog = async (habitId, logDate) => {
    await db.query('DELETE FROM habit_logs WHERE habit_id = $1 AND log_date = $2', [habitId, logDate]);
}

module.exports = {
    logHabit,
    getLogsByHabitId,
    deleteLog
};
