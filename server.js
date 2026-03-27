const express = require("express");
const fs = require("fs");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const dataDir = path.join(__dirname, "data");
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, "sales.db");
console.log(`[DB] Resolving SQLite path: ${dbPath}`);

const db = new sqlite3.Database(
  dbPath,
  sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE,
  (err) => {
    if (err) {
      console.error("[DB] Failed to open database:", err.message);
      return;
    }
    console.log("[DB] SQLite database opened successfully");
  }
);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer TEXT NOT NULL,
      product TEXT NOT NULL,
      amount REAL NOT NULL,
      score INTEGER
    )
  `, (err) => {
    if (err) {
      console.error("[DB] Failed to initialize schema:", err.message);
      return;
    }
    console.log("[DB] Schema ready");
  });
});

app.get("/sales", (req, res) => {
  console.log("HIT /sales");
  db.all("SELECT * FROM sales ORDER BY id ASC", [], (err, rows) => {
    if (err) {
      console.error("[GET /sales] SQLite error:", err.message);
      return res.status(500).json({
        error: "Failed to fetch sales",
        details: err.message
      });
    }
    res.json(rows);
  });
});

app.post("/sales", (req, res) => {
  console.log("HIT /sales");
  const { customer, product, amount } = req.body;

  if (
    typeof customer !== "string" ||
    customer.trim() === "" ||
    typeof product !== "string" ||
    product.trim() === "" ||
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return res.status(400).json({
      error:
        "customer and product must be non-empty strings, amount must be a number greater than 0"
    });
  }

  db.run(
    "INSERT INTO sales (customer, product, amount) VALUES (?, ?, ?)",
    [customer.trim(), product.trim(), amount],
    function (err) {
      if (err) {
        console.error("[POST /sales] SQLite error:", err.message);
        return res.status(500).json({
          error: "Failed to create sale",
          details: err.message
        });
      }
      res.status(201).json({
        id: this.lastID,
        customer: customer.trim(),
        product: product.trim(),
        amount,
        score: null
      });
    }
  );
});

app.post("/sales/:id/evaluate", (req, res) => {
  console.log(`HIT /sales/${req.params.id}/evaluate`);
  const id = Number(req.params.id);
  const { score } = req.body;

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid sale id" });
  }

  if (!Number.isInteger(score) || score < 1 || score > 5) {
    return res.status(400).json({ error: "score must be an integer between 1 and 5" });
  }

  db.run("UPDATE sales SET score = ? WHERE id = ?", [score, id], function (err) {
    if (err) {
      console.error("[POST /sales/:id/evaluate] SQLite error:", err.message);
      return res.status(500).json({
        error: "Failed to evaluate sale",
        details: err.message
      });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: "Sale not found" });
    }
    res.json({ id, score });
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});

