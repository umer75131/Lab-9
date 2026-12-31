const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: process.env.DB_PASSWORD || "", // your MySQL root password
  database: "advanced_crud_lab",
});

const fail = (res, err) => {
  console.error(err.message);
  res.status(500).json({ error: "Database error." });
};
const isValid = ({ name, email }) => name?.trim() && /^\S+@\S+\.\S+$/.test(email || "");

// Read, with an optional search: /students?email=ali (emails that start with "ali")
app.get("/students", (req, res) => {
  const search = `${req.query.email || ""}%`;
  db.query("SELECT * FROM students WHERE email LIKE ? ORDER BY id", [search],
    (err, rows) => (err ? fail(res, err) : res.json(rows)));
});

app.post("/students", (req, res) => {
  if (!isValid(req.body)) return res.status(400).json({ error: "Enter a name and a valid email." });
  const { name, email } = req.body;
  db.query("INSERT INTO students (name, email) VALUES (?, ?)", [name, email],
    (err) => (err ? fail(res, err) : res.status(201).json({ message: "Student added." })));
});

app.put("/students/:id", (req, res) => {
  if (!isValid(req.body)) return res.status(400).json({ error: "Enter a name and a valid email." });
  const { name, email } = req.body;
  db.query("UPDATE students SET name = ?, email = ? WHERE id = ?", [name, email, req.params.id],
    (err, result) => {
      if (err) return fail(res, err);
      if (!result.affectedRows) return res.status(404).json({ error: "Student not found." });
      res.json({ message: "Student updated." });
    });
});

app.delete("/students/:id", (req, res) => {
  db.query("DELETE FROM students WHERE id = ?", [req.params.id], (err, result) => {
    if (err) return fail(res, err);
    if (!result.affectedRows) return res.status(404).json({ error: "Student not found." });
    res.json({ message: "Student deleted." });
  });
});

app.listen(3001, () => console.log("Server running on port 3001"));
