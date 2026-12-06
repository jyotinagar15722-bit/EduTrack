
const express = require("express");
const path = require("path");
const { db, initDatabase } = require("./database");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(__dirname, { index: false }));

// GET - Fetch all students
app.get("/api/students", async (req, res) => {
    try {
        const result = await db.query(`
            SELECT * FROM students
            ORDER BY id ASC
        `);

        res.json(result.rows);
    } catch (error) {
        console.error("Fetch Error:", error);
        res.status(500).json({
            message: "Unable to fetch students."
        });
    }
});

// POST - Add student
app.post("/api/students", async (req, res) => {
    try {
        const { name, roll, email, phone, course, status } = req.body;

        if (!name?.trim() || !roll?.trim()) {
            return res.status(400).json({
                message: "Name and Roll Number are required."
            });
        }

        const result = await db.query(`
            INSERT INTO students
            (name, roll, email, phone, course, status)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `, [
            name.trim(),
            roll.trim(),
            email || "",
            phone || "",
            course || "",
            status === "Inactive" ? "Inactive" : "Active"
        ]);

        res.status(201).json({
            message: "Student saved successfully.",
            student: result.rows[0]
        });

    } catch (error) {
        console.error("Add Error:", error);
        res.status(500).json({
            message: "Unable to save student."
        });
    }
});

// PUT - Update student
app.put("/api/students/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { name, roll, email, phone, course, status } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid student ID."
            });
        }

        if (!name?.trim() || !roll?.trim()) {
            return res.status(400).json({
                message: "Name and Roll Number are required."
            });
        }

        const result = await db.query(`
            UPDATE students
            SET name = $1,
                roll = $2,
                email = $3,
                phone = $4,
                course = $5,
                status = $6
            WHERE id = $7
            RETURNING *
        `, [
            name.trim(),
            roll.trim(),
            email || "",
            phone || "",
            course || "",
            status === "Inactive" ? "Inactive" : "Active",
            id
        ]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Student not found."
            });
        }

        res.json({
            message: "Student updated successfully.",
            student: result.rows[0]
        });

    } catch (error) {
        console.error("Update Error:", error);
        res.status(500).json({
            message: "Unable to update student."
        });
    }
});

// DELETE - Delete student
app.delete("/api/students/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid student ID."
            });
        }

        const result = await db.query(`
            DELETE FROM students
            WHERE id = $1
            RETURNING id
        `, [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Student not found."
            });
        }

        res.json({
            message: "Student deleted successfully."
        });

    } catch (error) {
        console.error("Delete Error:", error);
        res.status(500).json({
            message: "Unable to delete student."
        });
    }
});

// Website
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// Start only after database is ready
async function startServer() {
    try {
        await initDatabase();

        app.listen(PORT, "0.0.0.0", () => {
            console.log("--------------------------------");
            console.log("EduTrack Server Started!");
            console.log("Port:", PORT);
            console.log("Database: Neon PostgreSQL");
            console.log("--------------------------------");
        });
    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
}

startServer();
