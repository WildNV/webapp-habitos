const db = require('../config/db');
const bcrypt = require('bcryptjs');

const createUser = async (email, password, name) => {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    const result = await db.query(
        'INSERT INTO users (email, password_hash, name) VALUES ($1, $2, $3) RETURNING id, email, name, created_at',
        [email, hash, name]
    );
    return result.rows[0];
};

const findUserByEmail = async (email) => {
    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    return result.rows[0];
};

const findUserById = async (id) => {
    const result = await db.query('SELECT id, email, name, created_at, password_hash FROM users WHERE id = $1', [id]);
    return result.rows[0];
};

const updatePassword = async (id, newPassword) => {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(newPassword, salt);
    await db.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, id]);
};

module.exports = {
    createUser,
    findUserByEmail,
    findUserById,
    updatePassword,
};
