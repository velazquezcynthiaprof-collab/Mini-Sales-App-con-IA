"use client";

import { useEffect, useMemo, useState } from "react";

function averageScore(sales) {
  const scored = sales.filter(
    (s) => s.score != null && Number.isFinite(Number(s.score))
  );
  if (scored.length === 0) return null;
  const sum = scored.reduce((acc, s) => acc + Number(s.score), 0);
  return sum / scored.length;
}

export default function HomePage() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");

  const [customer, setCustomer] = useState("");
  const [product, setProduct] = useState("");
  const [amount, setAmount] = useState("");
  const [creating, setCreating] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const [scores, setScores] = useState({});
  const [updatingId, setUpdatingId] = useState(null);

  const [feedback, setFeedback] = useState(null);

  const avg = useMemo(() => averageScore(sales), [sales]);
  const busyEvaluate = updatingId !== null;

  useEffect(() => {
    if (!feedback) return;
    const t = setTimeout(() => setFeedback(null), 4500);
    return () => clearTimeout(t);
  }, [feedback]);

  async function loadSales() {
    setLoading(true);
    setListError("");
    try {
      const res = await fetch("/api/sales", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("Failed to load sales");
      }
      const data = await res.json();
      setSales(data);
    } catch (err) {
      setListError(err.message || "Unexpected error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSales();
  }, []);

  function validateCreateForm() {
    const c = customer.trim();
    const p = product.trim();
    const raw = amount.trim();
    const num = Number(raw);
    const next = {};

    if (!c) next.customer = "Customer is required";
    if (!p) next.product = "Product is required";
    if (raw === "" || Number.isNaN(num)) {
      next.amount = "Enter a valid amount";
    } else if (num <= 0) {
      next.amount = "Amount must be greater than 0";
    }

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleCreate(e) {
    e.preventDefault();
    setFeedback(null);
    if (!validateCreateForm()) return;

    setCreating(true);
    const numericAmount = Number(amount.trim());

    try {
      const res = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: customer.trim(),
          product: product.trim(),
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
      setFieldErrors({});
      setFeedback({ type: "success", text: "Sale created successfully ✅" });
      await loadSales();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Could not create sale"
      });
    } finally {
      setCreating(false);
    }
  }

  async function handleEvaluate(id) {
    const scoreValue = Number(scores[id] ?? "");

    if (!Number.isInteger(scoreValue) || scoreValue < 1 || scoreValue > 5) {
      setFeedback({
        type: "error",
        text: "Pick a score from 1 to 5 before saving"
      });
      return;
    }

    setUpdatingId(id);
    setFeedback(null);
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

      setFeedback({ type: "success", text: "Score saved ⭐" });
      await loadSales();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Could not save score"
      });
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <main className="container">
      <header className="page-header">
        <h1>
          <span className="emoji-title" aria-hidden>
            💰
          </span>{" "}
          Sales Management
        </h1>
        <p className="subtitle">
          Simple dashboard for creating and evaluating sales.
        </p>

        <div className="average-banner" role="status">
          {avg == null ? (
            <span className="average-empty">No evaluations yet</span>
          ) : (
            <span className="average-value">
              ⭐ Average score: {avg.toFixed(1)}
            </span>
          )}
        </div>
      </header>

      {feedback ? (
        <div
          className={`feedback feedback-${feedback.type}`}
          role="alert"
        >
          {feedback.text}
        </div>
      ) : null}

      <section className="card card-create">
        <h2>
          <span className="emoji-inline" aria-hidden>
            ➕
          </span>{" "}
          Create sale
        </h2>
        <form onSubmit={handleCreate} noValidate>
          <label className="field">
            <span className="field-label">Customer</span>
            <input
              placeholder="Customer name"
              value={customer}
              onChange={(e) => {
                setCustomer(e.target.value);
                if (fieldErrors.customer) {
                  setFieldErrors((f) => {
                    const n = { ...f };
                    delete n.customer;
                    return n;
                  });
                }
              }}
              disabled={creating}
              aria-invalid={!!fieldErrors.customer}
            />
            {fieldErrors.customer ? (
              <span className="inline-error">{fieldErrors.customer}</span>
            ) : null}
          </label>
          <label className="field">
            <span className="field-label">Product</span>
            <input
              placeholder="Product"
              value={product}
              onChange={(e) => {
                setProduct(e.target.value);
                if (fieldErrors.product) {
                  setFieldErrors((f) => {
                    const n = { ...f };
                    delete n.product;
                    return n;
                  });
                }
              }}
              disabled={creating}
              aria-invalid={!!fieldErrors.product}
            />
            {fieldErrors.product ? (
              <span className="inline-error">{fieldErrors.product}</span>
            ) : null}
          </label>
          <label className="field">
            <span className="field-label">Amount</span>
            <input
              placeholder="Amount"
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (fieldErrors.amount) {
                  setFieldErrors((f) => {
                    const n = { ...f };
                    delete n.amount;
                    return n;
                  });
                }
              }}
              disabled={creating}
              aria-invalid={!!fieldErrors.amount}
            />
            {fieldErrors.amount ? (
              <span className="inline-error">{fieldErrors.amount}</span>
            ) : null}
          </label>
          <button type="submit" className="btn btn-primary" disabled={creating}>
            {creating ? "Loading…" : "➕ Create sale"}
          </button>
        </form>
      </section>

      <section className="card card-list">
        <h2>
          <span className="emoji-inline" aria-hidden>
            💰
          </span>{" "}
          Sales list
        </h2>
        {listError ? <p className="muted error">{listError}</p> : null}
        {loading ? <p className="muted">Loading…</p> : null}
        {!loading && sales.length === 0 ? (
          <p className="muted">No sales yet.</p>
        ) : null}

        <ul className="sales-list">
          {sales.map((sale) => {
            const evaluated = sale.score != null;
            const selectValue =
              scores[sale.id] ??
              (sale.score != null ? String(sale.score) : "");

            return (
              <li
                key={sale.id}
                className={`sale-item ${evaluated ? "sale-scored" : "sale-pending"}`}
              >
                <div className="row">
                  <span className="sale-title">{sale.customer}</span>
                  <span className="pill">{sale.product}</span>
                  <span className="amount">${Number(sale.amount).toFixed(2)}</span>
                  <span className={`score-badge ${evaluated ? "has-score" : ""}`}>
                    ⭐{" "}
                    {evaluated ? (
                      <strong>{sale.score}</strong>
                    ) : (
                      <span className="muted">Not evaluated</span>
                    )}
                  </span>
                </div>

                <div className="inline-controls">
                  <select
                    value={selectValue}
                    onChange={(e) =>
                      setScores((prev) => ({
                        ...prev,
                        [sale.id]: e.target.value
                      }))
                    }
                    disabled={busyEvaluate}
                  >
                    <option value="">Select score</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                  </select>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleEvaluate(sale.id)}
                    disabled={busyEvaluate}
                  >
                    {updatingId === sale.id ? "Loading…" : "Save score ⭐"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
