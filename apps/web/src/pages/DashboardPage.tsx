import React, { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../api/client";
import { Link } from "react-router-dom";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value);
}

export function DashboardPage() {
  const month = useMemo(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    return `${y}-${m}`;
  }, []);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [goals, setGoals] = useState<any[]>([]);
  const [recentExpenses, setRecentExpenses] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const a = await apiFetch(`/api/analytics/monthly?month=${encodeURIComponent(month)}`);
        const g = await apiFetch(`/api/goals`);
        const recent = await apiFetch(
          `/api/transactions?type=EXPENSE&page=0&pageSize=5`
        );
        setAnalytics(a);
        setGoals(g);
        setRecentExpenses(recent.items || []);
      } catch (e: any) {
        setError(e?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [month]);

  if (loading) return <div className="container">Loading...</div>;
  if (error) return <div className="container" style={{ color: "var(--danger)" }}>{error}</div>;

  const categories = analytics?.categories || [];

  return (
    <div>
      <div className="row" style={{ alignItems: "stretch" }}>
        <div className="card" style={{ flex: 1, minWidth: 260 }}>
          <h3 style={{ marginTop: 0 }}>This month ({month})</h3>
          <p className="muted">Income</p>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{formatINR(analytics.totalIncome || 0)}</div>
          <p className="muted" style={{ marginTop: 12 }}>Expenses</p>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{formatINR(analytics.totalExpense || 0)}</div>
          <p className="muted" style={{ marginTop: 12 }}>Net</p>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{formatINR(analytics.net || 0)}</div>
        </div>

        <div className="card" style={{ flex: 1, minWidth: 320 }}>
          <h3 style={{ marginTop: 0 }}>Category breakdown</h3>
          {categories.length === 0 ? (
            <p className="muted">Add some expense transactions to see analytics.</p>
          ) : (
            <div style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categories} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="expenseAmount" fill="var(--primary)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          <div style={{ marginTop: 8 }} />
          {categories.length > 0 && (
            <div style={{ height: 180 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categories}
                    dataKey="expenseAmount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={70}
                    label
                  >
                    {categories.map((_, idx) => (
                      <Cell key={idx} fill={idx % 2 === 0 ? "var(--primary)" : "#22c55e"} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div style={{ height: 16 }} />

      <div className="row">
        <div className="card" style={{ flex: 1, minWidth: 320 }}>
          <h3 style={{ marginTop: 0 }}>Goals</h3>
          {goals.length === 0 ? (
            <p className="muted">Create your first goal to start tracking progress.</p>
          ) : (
            <div style={{ display: "grid", gap: 12 }}>
              {goals.slice(0, 4).map((g) => (
                <div key={g.id} style={{ border: "1px solid var(--border)", borderRadius: 12, padding: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <strong>{g.title || "Goal"}</strong>
                    <span className="muted">{Math.round(g.progressPercent || 0)}%</span>
                  </div>
                  <div className="muted" style={{ marginTop: 6 }}>
                    Saved: {formatINR(g.savedAmount || 0)} / {formatINR(g.targetAmount || 0)}
                  </div>
                  <div className="muted" style={{ marginTop: 6 }}>
                    Deadline: {g.deadline ? new Date(g.deadline).toLocaleDateString() : "-"}
                  </div>
                </div>
              ))}
              <Link to="/goals" className="muted" style={{ textDecoration: "none" }}>View all goals</Link>
            </div>
          )}
        </div>

        <div className="card" style={{ flex: 1, minWidth: 320 }}>
          <h3 style={{ marginTop: 0 }}>Recent expenses</h3>
          {recentExpenses.length === 0 ? (
            <p className="muted">No expenses yet.</p>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {recentExpenses.map((t) => (
                <div key={t.id} style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <div>
                    <strong>{t.category}</strong>
                    <div className="muted" style={{ fontSize: 13 }}>
                      {t.date ? new Date(t.date).toLocaleDateString() : "-"}
                    </div>
                  </div>
                  <div style={{ fontWeight: 800 }}>{formatINR(t.amount || 0)}</div>
                </div>
              ))}
            </div>
          )}
          <div style={{ height: 12 }} />
          <Link to="/transactions/new" className="btn secondary" style={{ display: "inline-block", textDecoration: "none" }}>
            Add transaction
          </Link>
        </div>
      </div>
    </div>
  );
}

