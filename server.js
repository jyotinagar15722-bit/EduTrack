
// EduTrack - Backend Server

const express = require("express");
const path = require("path");
const db = require("./database");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend files
app.use(express.static(__dirname, { index: false }));

// GET API - Fetch all students
app.get("/api/students", (req, res) => {
    try {
        const students = db.prepare(`
            SELECT *
            FROM students
            ORDER BY id ASC
        `).all();

        res.json(students);

    } catch (error) {
        console.error("Fetch Error:", error);
        res.status(500).json({
            message: "Unable to fetch students."
        });
    }
});

// POST API - Add student permanently
app.post("/api/students", (req, res) => {
    try {
        const {
            name, roll, email, phone, course, status
        } = req.body;

        if (!name || !String(name).trim() ||
            !roll || !String(roll).trim()) {
            return res.status(400).json({
                message: "Name and Roll Number are required."
            });
        }

        const result = db.prepare(`
            INSERT INTO students
            (name, roll, email, phone, course, status)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(
            String(name).trim(),
            String(roll).trim(),
            email || "",
            phone || "",
            course || "",
            status === "Inactive" ? "Inactive" : "Active"
        );

        const student = db.prepare(
            "SELECT * FROM students WHERE id = ?"
        ).get(result.lastInsertRowid);

        console.log("Student permanently saved:", student);

        res.status(201).json({
            message: "Student saved successfully.",
            student
        });

    } catch (error) {
        console.error("Add Student Error:", error);
        res.status(500).json({
            message: "Unable to save student."
        });
    }
});

// PUT API - Update student
app.put("/api/students/:id", (req, res) => {
    try {
        const id = Number(req.params.id);

        const {
            name, roll, email, phone, course, status
        } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid student ID."
            });
        }

        if (!name || !String(name).trim() ||
            !roll || !String(roll).trim()) {
            return res.status(400).json({
                message: "Name and Roll Number are required."
            });
        }

        const result = db.prepare(`
            UPDATE students
            SET name = ?,
                roll = ?,
                email = ?,
                phone = ?,
                course = ?,
                status = ?
            WHERE id = ?
        `).run(
            String(name).trim(),
            String(roll).trim(),
            email || "",
            phone || "",
            course || "",
            status === "Inactive" ? "Inactive" : "Active",
            id
        );

        if (result.changes === 0) {
            return res.status(404).json({
                message: "Student not found."
            });
        }

        const student = db.prepare(
            "SELECT * FROM students WHERE id = ?"
        ).get(id);

        console.log("Student updated:", student);

        res.json({
            message: "Student updated successfully.",
            student
        });

    } catch (error) {
        console.error("Update Error:", error);
        res.status(500).json({
            message: "Unable to update student."
        });
    }
});

// DELETE API - Delete student
app.delete("/api/students/:id", (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid student ID."
            });
        }

        const result = db.prepare(
            "DELETE FROM students WHERE id = ?"
        ).run(id);

        if (result.changes === 0) {
            return res.status(404).json({
                message: "Student not found."
            });
        }

        console.log("Student deleted. ID:", id);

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

// Open website
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// Start server
app.listen(PORT, "127.0.0.1", () => {
    console.log("--------------------------------");
    console.log("EduTrack Server Started!");
    console.log("Website: http://localhost:3000");
    console.log("Database: students.db");
    console.log("--------------------------------");
});
