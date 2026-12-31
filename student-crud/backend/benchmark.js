// Compares the same query with and without the composite index on 100,000 rows
const mysql = require("mysql2/promise");

async function main() {
  const db = await mysql.createConnection({
    host: "localhost", user: "root",
    password: process.env.DB_PASSWORD || "", database: "advanced_crud_lab",
  });

  // A temporary table keeps the test data away from the real students
  await db.query("CREATE TEMPORARY TABLE test_students LIKE students");
  const rows = Array.from({ length: 100000 }, (_, i) => [`Student ${i}`, `student${i}@example.com`]);
  await db.query("INSERT INTO test_students (name, email) VALUES ?", [rows]);

  const where = "WHERE name = 'Student 90000' AND email = 'student90000@example.com'";
  const time = async (hint) => {
    const start = performance.now();
    for (let i = 0; i < 50; i++) await db.query(`SELECT * FROM test_students ${hint} ${where}`);
    return `${((performance.now() - start) / 50).toFixed(2)} ms`; // average of 50 runs
  };

  console.table({
    "Without index": { "Average time": await time("IGNORE INDEX (idx_email, idx_name_email)") },
    "With composite index": { "Average time": await time("FORCE INDEX (idx_name_email)") },
  });
  await db.end();
}
main();
