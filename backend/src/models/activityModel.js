const db = require('../config/db');

const createActivity = async (userId, name, description, frequencyType, targetPerPeriod, category = 'neutral', area = 'general', weight = 1, trackingType = 'single', time = null) => {
    const result = await db.query(
        'INSERT INTO activities (user_id, name, description, frequency_type, target_per_period, category, area, weight, tracking_type, time) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *',
        [userId, name, description, frequencyType, targetPerPeriod, category, area, weight, trackingType, time]
    );
    return result.rows[0];
};

const getActivitiesByUserId = async (userId) => {
    const result = await db.query('SELECT * FROM activities WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
    return result.rows;
};

const getActivityById = async (id) => {
    const result = await db.query('SELECT * FROM activities WHERE id = $1', [id]);
    return result.rows[0];
};

const updateActivity = async (id, name, description, frequencyType, targetPerPeriod, active, category, area, weight, trackingType) => {
    const result = await db.query(
        'UPDATE activities SET name = $1, description = $2, frequency_type = $3, target_per_period = $4, active = $5, category = $6, area = $7, weight = $8, tracking_type = $9 WHERE id = $10 RETURNING *',
        [name, description, frequencyType, targetPerPeriod, active, category, area, weight, trackingType, id]
    );
    return result.rows[0];
};

const deleteActivity = async (id) => {
    await db.query('DELETE FROM activities WHERE id = $1', [id]);
};

module.exports = {
    createActivity,
    getActivitiesByUserId,
    getActivityById,
    updateActivity,
    deleteActivity,
};
