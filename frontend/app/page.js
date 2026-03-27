"use client";

import { useEffect, useState } from "react";

export default function HomePage() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [customer, setCustomer] = useState("");
  const [product, setProduct] = useState("");
  const [amount, setAmount] = useState("");
  const [creating, setCreating] = useState(false);

  const [scores, setScores] = useState({});
  const [updatingId, setUpdatingId] = useState(null);

  async function loadSales() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/sales", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("Failed to load sales");
      }
      const data = await res.json();
      setSales(data);
    } catch (err) {
      setError(err.message || "Unexpected error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSales();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    setError("");

    const numericAmount = Number(amount);

    try {
      const res = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          product,
          amount: numericAmount
        })
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to create sale");
      }

      setCustomer("");
      setProduct("");
      setAmount("");
      await loadSales();
    } catch (err) {
      setError(err.message || "Unexpected error");
    } finally {
      setCreating(false);
    }
  }

  async function handleEvaluate(id) {
    const scoreValue = Number(scores[id]);

    if (!Number.isInteger(scoreValue) || scoreValue < 1 || scoreValue > 5) {
      setError("Score must be between 1 and 5");
      return;
    }

    setUpdatingId(id);
    setError("");
    try {
      const res = await fetch(`/api/sales/${id}/evaluate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ score: scoreValue })
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to update score");
      }

      await loadSales();
    } catch (err) {
      setError(err.message || "Unexpected error");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <main className="container">
      <h1>Sales Management</h1>
      <p className="subtitle">Simple dashboard for creating and evaluating sales.</p>

      <section className="card">
        <h2>Create Sale</h2>
        <form onSubmit={handleCreate}>
          <input
            placeholder="Customer"
            value={customer}
            onChange={(e) => setCustomer(e.target.value)}
            required
          />
          <input
            placeholder="Product"
            value={product}
            onChange={(e) => setProduct(e.target.value)}
            required
          />
          <input
            placeholder="Amount"
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
          <button type="submit" disabled={creating}>
            {creating ? "Creating..." : "Create Sale"}
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Sales List</h2>
        {error ? <p className="muted error">{error}</p> : null}
        {loading ? <p className="muted">Loading...</p> : null}
        {!loading && sales.length === 0 ? <p className="muted">No sales yet.</p> : null}

        <ul>
          {sales.map((sale) => (
            <li key={sale.id}>
              <div className="row">
                <span className="sale-title">{sale.customer}</span>
                <span className="pill">{sale.product}</span>
                <span>-</span>
                <span>${sale.amount}</span>
                <span>-</span>
                <span>Score: {sale.score ?? "Not evaluated"}</span>
              </div>

              <div className="inline-controls">
                <select
                  value={scores[sale.id] ?? ""}
                  onChange={(e) =>
                    setScores((prev) => ({
                      ...prev,
                      [sale.id]: e.target.value
                    }))
                  }
                >
                  <option value="">Select score</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                  <option value="5">5</option>
                </select>
                <button
                  onClick={() => handleEvaluate(sale.id)}
                  disabled={updatingId === sale.id}
                >
                  {updatingId === sale.id ? "Saving..." : "Save Score"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

