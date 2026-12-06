
const { Pool } = require("pg");
require("dotenv").config();

if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing in Environment Variables.");
}

const db = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

async function initDatabase() {
    await db.query(`
        CREATE TABLE IF NOT EXISTS students (
            id BIGSERIAL PRIMARY KEY,
            name TEXT NOT NULL,
            roll TEXT,
            email TEXT,
            phone TEXT,
            course TEXT,
            status TEXT DEFAULT 'Active',
            created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
        )
    `);

    await db.query(`
        ALTER TABLE students
        ADD COLUMN IF NOT EXISTS roll TEXT,
        ADD COLUMN IF NOT EXISTS email TEXT,
        ADD COLUMN IF NOT EXISTS phone TEXT,
        ADD COLUMN IF NOT EXISTS course TEXT,
        ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'Active',
        ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    `);

    await db.query(`
        UPDATE students
        SET status = 'Active'
        WHERE status IS NULL OR TRIM(status) = ''
    `);

    console.log("Neon PostgreSQL Connected Successfully!");
    console.log("Student table is ready.");
}

module.exports = { db, initDatabase };
