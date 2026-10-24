import React, { useEffect, useState } from "react";
import { apiFetch } from "../api/client";

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value);
}

export function GoalsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [goals, setGoals] = useState<any[]>([]);

  const [title, setTitle] = useState("");
  const [targetAmount, setTargetAmount] = useState<string>("");
  const [deadline, setDeadline] = useState<string>("");

  const [contribAmountByGoal, setContribAmountByGoal] = useState<Record<string, string>>({});
  const [submittingGoalId, setSubmittingGoalId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const g = await apiFetch("/api/goals");
        setGoals(g || []);
      } catch (e: any) {
        setError(e?.message || "Failed to load goals");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function refresh() {
    const g = await apiFetch("/api/goals");
    setGoals(g || []);
  }

  async function createGoal(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (!targetAmount) throw new Error("Target amount is required");
      if (!deadline) throw new Error("Deadline is required");
      const payload = {
        title: title || undefined,
        targetAmount: Number(targetAmount),
        deadline: new Date(deadline).toISOString(),
      };
      await apiFetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      setTitle("");
      setTargetAmount("");
      setDeadline("");
      await refresh();
    } catch (e: any) {
      setError(e?.message || "Failed to create goal");
    }
  }

  async function addContribution(goalId: string) {
    const amtStr = contribAmountByGoal[goalId] || "";
    const amt = Number(amtStr);
    if (!amt || amt <= 0) return;
    setSubmittingGoalId(goalId);
    setError(null);
    try {
      await apiFetch(`/api/goals/${goalId}/contributions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: amt, date: new Date().toISOString() }),
      });
      setContribAmountByGoal((prev) => ({ ...prev, [goalId]: "" }));
      await refresh();
    } catch (e: any) {
      setError(e?.message || "Failed to add contribution");
    } finally {
      setSubmittingGoalId(null);
    }
  }

  async function removeGoal(goalId: string) {
    if (!confirm("Delete goal? You can only delete goals without contributions.")) return;
    setError(null);
    const accessToken = localStorage.getItem("accessToken");
    const res = await fetch(`/api/goals/${goalId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    });
    if (!res.ok) {
      throw new Error(`Delete failed (${res.status})`);
    }
    await refresh();
  }

  return (
    <div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Goals</h2>
        {error && <p style={{ color: "var(--danger)" }}>{error}</p>}

        <form onSubmit={createGoal}>
          <div className="row">
            <div style={{ flex: 1, minWidth: 220 }}>
              <label>Title (optional)</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Save for emergency fund..." />
            </div>
            <div style={{ flex: 1, minWidth: 220 }}>
              <label>Target amount</label>
              <input value={targetAmount} onChange={(e) => setTargetAmount(e.target.value)} placeholder="50000" />
            </div>
            <div style={{ flex: 1, minWidth: 220 }}>
              <label>Deadline</label>
              <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
          </div>
          <div style={{ height: 12 }} />
          <button className="btn" type="submit">
            Create goal
          </button>
        </form>

        <div style={{ height: 20 }} />

        {loading ? (
          <p className="muted">Loading...</p>
        ) : goals.length === 0 ? (
          <p className="muted">No goals yet.</p>
        ) : (
          <div style={{ display: "grid", gap: 14 }}>
            {goals.map((g) => {
              const progress = Math.round(g.progressPercent || 0);
              const disabled = submittingGoalId === g.id;
              return (
                <div key={g.id} style={{ border: "1px solid var(--border)", borderRadius: 12, padding: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <div>
                      <strong style={{ fontSize: 16 }}>{g.title || "Goal"}</strong>
                      <div className="muted" style={{ marginTop: 6 }}>
                        Deadline: {g.deadline ? new Date(g.deadline).toLocaleDateString() : "-"}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 18, fontWeight: 900 }}>{progress}%</div>
                      <div className="muted">{formatINR(g.savedAmount || 0)} saved</div>
                    </div>
                  </div>
                  <div style={{ height: 10 }} />
                  <div className="muted">
                    Target: {formatINR(g.targetAmount || 0)}
                  </div>
                  <div style={{ height: 10 }} />
                  <div className="row" style={{ alignItems: "flex-end" }}>
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <label>Add contribution</label>
                      <input
                        value={contribAmountByGoal[g.id] || ""}
                        onChange={(e) => setContribAmountByGoal((prev) => ({ ...prev, [g.id]: e.target.value }))}
                        placeholder="Amount"
                        disabled={disabled}
                      />
                    </div>
                    <div style={{ minWidth: 160 }}>
                      <button className="btn" disabled={disabled} type="button" onClick={() => addContribution(g.id)}>
                        {disabled ? "Adding..." : "Add"}
                      </button>
                    </div>
                    <div style={{ minWidth: 160 }}>
                      <button className="btn secondary" type="button" onClick={() => removeGoal(g.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

