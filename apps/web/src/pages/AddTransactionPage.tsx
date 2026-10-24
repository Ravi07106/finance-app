import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL, apiFetch } from "../api/client";

type Goal = { id: string; title?: string; targetAmount?: number; deadline?: string };

export function AddTransactionPage() {
  const nav = useNavigate();
  const [type, setType] = useState<"INCOME" | "EXPENSE" | "SAVINGS">("EXPENSE");
  const [category, setCategory] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [date, setDate] = useState<string>("");
  const [goalId, setGoalId] = useState<string>("");
  const [goals, setGoals] = useState<Goal[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const g = await apiFetch<Goal[]>("/api/goals");
        setGoals(g || []);
        if (!date) {
          const now = new Date();
          setDate(now.toISOString().slice(0, 10));
        }
      } catch (e: any) {
        setError(e?.message || "Failed to load goals");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [date]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const amt = Number(amount);
      if (!category) throw new Error("Category is required");
      if (!amt || amt <= 0) throw new Error("Amount must be positive");

      const payload: any = {
        type,
        amount: amt,
        category,
        date: date ? new Date(date).toISOString() : new Date().toISOString(),
      };
      if (type === "SAVINGS") {
        if (!goalId) throw new Error("Select a goal for SAVINGS");
        payload.goalId = goalId;
      }

      const res = await fetch(`${API_BASE_URL}/api/transactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.message || `Request failed (${res.status})`);
      }

      nav("/transactions");
    } catch (e: any) {
      setError(e?.message || "Failed to add transaction");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 720, margin: "0 auto" }}>
        <h2 style={{ marginTop: 0 }}>Add transaction</h2>
        {error && <p style={{ color: "var(--danger)" }}>{error}</p>}
        {loading ? (
          <p className="muted">Loading...</p>
        ) : (
          <form onSubmit={onSubmit}>
            <div className="row">
              <div style={{ flex: 1, minWidth: 220 }}>
                <label>Type</label>
                <select value={type} onChange={(e) => setType(e.target.value as any)}>
                  <option value="INCOME">INCOME</option>
                  <option value="EXPENSE">EXPENSE</option>
                  <option value="SAVINGS">SAVINGS</option>
                </select>
              </div>
              <div style={{ flex: 1, minWidth: 220 }}>
                <label>Category</label>
                <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="food, travel, shopping..." />
              </div>
              <div style={{ flex: 1, minWidth: 180 }}>
                <label>Amount</label>
                <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="5000" />
              </div>
              <div style={{ flex: 1, minWidth: 180 }}>
                <label>Date</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              {type === "SAVINGS" && (
                <div style={{ flexBasis: "100%" }}>
                  <label>Goal</label>
                  <select value={goalId} onChange={(e) => setGoalId(e.target.value)}>
                    <option value="">Select a goal...</option>
                    {goals.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.title || g.id}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div style={{ height: 18 }} />
            <button className="btn" type="submit" disabled={submitting}>
              {submitting ? "Saving..." : "Save"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

