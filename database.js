
// EduTrack - SQLite Database Connection

const Database = require("better-sqlite3");
const path = require("path");

// Connect to the existing database file
const dbPath = path.join(__dirname, "students.db");
const db = new Database(dbPath);

// Enable foreign key support
db.pragma("foreign_keys = ON");

// Create table only if it does not already exist
db.exec(`
    CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        roll TEXT,
        email TEXT,
        phone TEXT,
        course TEXT,
        status TEXT DEFAULT 'Active',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
`);

// Check existing table columns
const existingColumns = db.pragma("table_info(students)");
const columnNames = existingColumns.map(column => column.name);

// Add missing columns without deleting existing records
const migrations = [
    ["name", "TEXT"],
    ["roll", "TEXT"],
    ["email", "TEXT"],
    ["phone", "TEXT"],
    ["course", "TEXT"],
    ["status", "TEXT DEFAULT 'Active'"],
    ["created_at", "TEXT"]
];

for (const [column, definition] of migrations) {
    if (!columnNames.includes(column)) {
        db.exec(
            `ALTER TABLE students ADD COLUMN ${column} ${definition}`
        );
    }
}

// Fill blank or missing status values
db.prepare(`
    UPDATE students
    SET status = 'Active'
    WHERE status IS NULL OR TRIM(status) = ''
`).run();

console.log("Student Database Connected Successfully!");
console.log("Database location:", dbPath);

module.exports = db;
