const db = require('../config/db');

const addTask = async (goalId, title) => {
    const result = await db.query(
        'INSERT INTO goal_tasks (goal_id, title) VALUES ($1, $2) RETURNING *',
        [goalId, title]
    );
    return result.rows[0];
};

const updateTask = async (id, title, status) => {
    const result = await db.query(
        'UPDATE goal_tasks SET title = COALESCE($1, title), status = COALESCE($2, status) WHERE id = $3 RETURNING *',
        [title, status, id]
    );
    return result.rows[0];
};

const deleteTask = async (id) => {
    await db.query('DELETE FROM goal_tasks WHERE id = $1', [id]);
};

const getTaskById = async (id) => {
    const result = await db.query('SELECT * FROM goal_tasks WHERE id = $1', [id]);
    return result.rows[0];
}

module.exports = {
    addTask,
    updateTask,
    deleteTask,
    getTaskById
};
