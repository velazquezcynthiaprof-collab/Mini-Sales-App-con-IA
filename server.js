const express = require("express");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const db = new sqlite3.Database("./sales.db");

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer TEXT NOT NULL,
      product TEXT NOT NULL,
      amount REAL NOT NULL,
      score INTEGER
    )
  `);
});

app.get("/sales", (req, res) => {
  db.all("SELECT * FROM sales ORDER BY id ASC", [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: "Failed to fetch sales" });
    }
    res.json(rows);
  });
});

app.post("/sales", (req, res) => {
  const { customer, product, amount } = req.body;

  if (
    typeof customer !== "string" ||
    customer.trim() === "" ||
    typeof product !== "string" ||
    product.trim() === "" ||
    typeof amount !== "number"
  ) {
    return res.status(400).json({
      error: "customer and product must be non-empty strings, amount must be a number"
    });
  }

  db.run(
    "INSERT INTO sales (customer, product, amount) VALUES (?, ?, ?)",
    [customer.trim(), product.trim(), amount],
    function (err) {
      if (err) {
        return res.status(500).json({ error: "Failed to create sale" });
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
      return res.status(500).json({ error: "Failed to evaluate sale" });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: "Sale not found" });
    }
    res.json({ id, score });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

