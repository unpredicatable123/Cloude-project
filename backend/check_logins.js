const pool = require('./src/config/db');

async function checkLogins() {
    try {
        const result = await pool.query('SELECT id, full_name, email, role, created_at FROM users ORDER BY created_at DESC');
        console.table(result.rows);
    } catch (err) {
        console.error('Error fetching logins:', err);
    } finally {
        pool.end();
    }
}

checkLogins();
