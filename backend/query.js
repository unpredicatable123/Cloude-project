const { Client } = require('pg');
require('dotenv').config();

const client = new Client({
    connectionString: process.env.DATABASE_URL
});

client.connect()
    .then(() => client.query('SELECT id, full_name, email, role, created_at FROM users ORDER BY created_at DESC'))
    .then(res => {
        console.table(res.rows);
        client.end();
    })
    .catch(err => {
        console.error('Error:', err);
        client.end();
    });
