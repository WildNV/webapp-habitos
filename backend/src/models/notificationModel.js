const db = require('../config/db');

const createNotification = async (userId, habitId, type, message, scheduledFor) => {
    const result = await db.query(
        'INSERT INTO notifications (user_id, habit_id, type, message, scheduled_for) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [userId, habitId, type, message, scheduledFor]
    );
    return result.rows[0];
};

const getPendingNotifications = async (userId) => {
    const result = await db.query(
        'SELECT * FROM notifications WHERE user_id = $1 AND status = \'pending\' ORDER BY scheduled_for ASC',
        [userId]
    );
    return result.rows;
};

const updateNotificationStatus = async (id, status) => {
    const result = await db.query(
        'UPDATE notifications SET status = $1 WHERE id = $2 RETURNING *',
        [status, id]
    );
    return result.rows[0];
};

module.exports = {
    createNotification,
    getPendingNotifications,
    updateNotificationStatus,
};
