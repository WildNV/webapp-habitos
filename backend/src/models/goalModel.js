const db = require('../config/db');

const createGoal = async (userId, title, description, deadline, habitIds = []) => {
    const client = await db.connect();
    try {
        await client.query('BEGIN');
        const result = await client.query(
            'INSERT INTO goals (user_id, title, description, deadline) VALUES ($1, $2, $3, $4) RETURNING *',
            [userId, title, description, deadline]
        );
        const goal = result.rows[0];

        if (habitIds && habitIds.length > 0) {
            const values = habitIds.map((hid, index) => `($1, $${index + 2})`).join(',');
            await client.query(
                `INSERT INTO goal_habits (goal_id, habit_id) VALUES ${values}`,
                [goal.id, ...habitIds]
            );
        }

        await client.query('COMMIT');
        return goal;
    } catch (e) {
        await client.query('ROLLBACK');
        throw e;
    } finally {
        client.release();
    }
};

const getGoalsByUserId = async (userId) => {
    const result = await db.query(`
    SELECT g.*, 
           (SELECT json_agg(t.*) FROM goal_tasks t WHERE t.goal_id = g.id) as tasks,
           COALESCE(json_agg(h.*) FILTER (WHERE h.id IS NOT NULL), '[]') as habits
    FROM goals g
    LEFT JOIN goal_habits gh ON g.id = gh.goal_id
    LEFT JOIN habits h ON gh.habit_id = h.id
    WHERE g.user_id = $1 
    GROUP BY g.id
    ORDER BY g.created_at DESC
  `, [userId]);
    return result.rows;
};

const getGoalById = async (id) => {
    const result = await db.query('SELECT * FROM goals WHERE id = $1', [id]);
    return result.rows[0];
};

const updateGoal = async (id, title, description, deadline, status) => {
    const result = await db.query(
        'UPDATE goals SET title = $1, description = $2, deadline = $3, status = $4 WHERE id = $5 RETURNING *',
        [title, description, deadline, status, id]
    );
    return result.rows[0];
};

const deleteGoal = async (id) => {
    await db.query('DELETE FROM goals WHERE id = $1', [id]);
};

module.exports = {
    createGoal,
    getGoalsByUserId,
    getGoalById,
    updateGoal,
    deleteGoal,
};
