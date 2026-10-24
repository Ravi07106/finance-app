import React, { useEffect, useMemo, useState } from "react";
import { API_BASE_URL, apiFetch } from "../api/client";
import { Link } from "react-router-dom";

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value);
}

export function TransactionsPage() {
  const [type, setType] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [page, setPage] = useState<number>(0);

  const pageSize = 10;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState<number>(0);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (type) params.set("type", type);
    if (category) params.set("category", category);
    if (search) params.set("search", search);
    if (startDate) params.set("startDate", new Date(startDate).toISOString());
    if (endDate) params.set("endDate", new Date(endDate).toISOString());
    params.set("page", String(page));
    params.set("pageSize", String(pageSize));
    return params.toString();
  }, [type, category, search, startDate, endDate, page]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch(`/api/transactions?${queryString}`);
        setItems(res.items || []);
        setTotal(res.total || 0);
      } catch (e: any) {
        setError(e?.message || "Failed to load transactions");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [queryString]);

  async function remove(id: string) {
    if (!confirm("Delete this transaction?")) return;

    const accessToken = localStorage.getItem("accessToken");
    const res = await fetch(`${API_BASE_URL}/api/transactions/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    });
    if (!res.ok) {
      // Try to show server message if available
      let msg = `Delete failed (${res.status})`;
      try {
        const data = await res.json();
        msg = data?.message || msg;
      } catch {}
      throw new Error(msg);
    }

    const updated = await apiFetch(`/api/transactions?${queryString}`);
    setItems(updated.items || []);
    setTotal(updated.total || 0);
  }

  return (
    <div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Transactions</h2>
        <div className="row">
          <div style={{ flex: 1, minWidth: 200 }}>
            <label>Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">All</option>
              <option value="INCOME">INCOME</option>
              <option value="EXPENSE">EXPENSE</option>
              <option value="SAVINGS">SAVINGS</option>
            </select>
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <label>Category</label>
            <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="food, travel..." />
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <label>Search</label>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="keyword..." />
          </div>
          <div style={{ flex: 1, minWidth: 160 }}>
            <label>From</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div style={{ flex: 1, minWidth: 160 }}>
            <label>To</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
          <div style={{ minWidth: 160, alignSelf: "flex-end" }}>
            <Link to="/transactions/new" className="btn secondary" style={{ textDecoration: "none", display: "inline-block", width: "100%" }}>
              Add
            </Link>
          </div>
        </div>

        <div style={{ height: 12 }} />

        {loading ? (
          <p className="muted">Loading...</p>
        ) : error ? (
          <p style={{ color: "var(--danger)" }}>{error}</p>
        ) : (
          <>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ textAlign: "left" }}>
                    <th style={{ padding: 10, borderBottom: "1px solid var(--border)" }}>Date</th>
                    <th style={{ padding: 10, borderBottom: "1px solid var(--border)" }}>Type</th>
                    <th style={{ padding: 10, borderBottom: "1px solid var(--border)" }}>Category</th>
                    <th style={{ padding: 10, borderBottom: "1px solid var(--border)" }}>Amount</th>
                    <th style={{ padding: 10, borderBottom: "1px solid var(--border)" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((t) => (
                    <tr key={t.id}>
                      <td style={{ padding: 10, borderBottom: "1px solid var(--border)" }}>
                        {t.date ? new Date(t.date).toLocaleDateString() : "-"}
                      </td>
                      <td style={{ padding: 10, borderBottom: "1px solid var(--border)" }}>{t.type}</td>
                      <td style={{ padding: 10, borderBottom: "1px solid var(--border)" }}>{t.category}</td>
                      <td style={{ padding: 10, borderBottom: "1px solid var(--border)", fontWeight: 800 }}>
                        {formatINR(t.amount || 0)}
                      </td>
                      <td style={{ padding: 10, borderBottom: "1px solid var(--border)" }}>
                        <button className="btn danger" style={{ padding: "8px 10px" }} onClick={() => remove(t.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {items.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ padding: 12 }} className="muted">
                        No transactions found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 12 }}>
              <button className="btn secondary" disabled={page <= 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
                Previous
              </button>
              <span className="muted">
                Page {page + 1} / {Math.max(1, Math.ceil(total / pageSize))}
              </span>
              <button
                className="btn secondary"
                disabled={(page + 1) * pageSize >= total}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

