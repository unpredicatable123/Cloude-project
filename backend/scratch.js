require('dotenv').config();
const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/hexoria' });

async function run() {
    try {
        const res = await pool.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'lesson_progress';
        `);
        console.log("COLUMNS:");
        console.log(res.rows);

        const res2 = await pool.query(`
            SELECT
                tc.constraint_name, tc.constraint_type, kcu.column_name
            FROM information_schema.table_constraints AS tc
            JOIN information_schema.key_column_usage AS kcu
              ON tc.constraint_name = kcu.constraint_name
            WHERE tc.table_name = 'lesson_progress';
        `);
        console.log("CONSTRAINTS:");
        console.log(res2.rows);

        const res3 = await pool.query(`SELECT * FROM lesson_progress LIMIT 5;`);
        console.log("DATA:");
        console.log(res3.rows);

        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
run();
