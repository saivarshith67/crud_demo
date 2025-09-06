import dotenv from "dotenv";
import express from "express";
import pkg from "pg";

dotenv.config();

const { Pool } = pkg;

const app = express();
const port = 3000;

// Middleware
app.use(express.json());

// PostgreSQL connection
const pool = new Pool({
    user: process.env.DB_USERNAME,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

// --- CRUD Routes ---

// Create a user
app.post("/users", async (req, res) => {
    try {
        const { name, email } = req.body;
        const result = await pool.query(
            "INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *",
            [name, email]
        );
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Read all users
app.get("/users", async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM users");
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Read one user
app.get("/users/:id", async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM users WHERE id = $1", [
            req.params.id,
        ]);
        if (result.rows.length === 0) return res.status(404).json({ error: "User not found" });
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update user
app.put("/users/:id", async (req, res) => {
    try {
        const { name, email } = req.body;
        const result = await pool.query(
            "UPDATE users SET name = $1, email = $2 WHERE id = $3 RETURNING *",
            [name, email, req.params.id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: "User not found" });
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete user
app.delete("/users/:id", async (req, res) => {
    try {
        const result = await pool.query("DELETE FROM users WHERE id = $1 RETURNING *", [
            req.params.id,
        ]);
        if (result.rows.length === 0) return res.status(404).json({ error: "User not found" });
        res.json({ message: "User deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Start server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
