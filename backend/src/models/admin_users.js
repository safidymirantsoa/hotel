const pool = require('../config/db');

async function getAdminbyNameandpwd({ username, password }) {
    const result = await pool.query(
        'SELECT id FROM admin_users WHERE username = $1 AND password = $2',
        [username, password]
    );
    return result.rows[0];
}

module.exports = { getAdminbyNameandpwd };