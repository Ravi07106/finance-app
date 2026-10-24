import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL, clearTokens, apiFetch } from "../api/client";

export function ProfilePage() {
  const nav = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const me = await apiFetch(`/api/auth/me`);
        setUser(me);
      } catch (e: any) {
        setError(e?.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function logout() {
    const refreshToken = localStorage.getItem("refreshToken");
    try {
      if (refreshToken) {
        await fetch(`${API_BASE_URL}/api/auth/logout`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        });
      }
    } finally {
      clearTokens();
      nav("/login");
    }
  }

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 720, margin: "0 auto" }}>
        <h2 style={{ marginTop: 0 }}>Profile</h2>
        {error && <p style={{ color: "var(--danger)" }}>{error}</p>}
        {loading ? (
          <p className="muted">Loading...</p>
        ) : user ? (
          <div style={{ display: "grid", gap: 10 }}>
            <div><strong>Name:</strong> {user.name || "-"}</div>
            <div><strong>Email:</strong> {user.email || "-"}</div>
            <div className="muted"><strong>User ID:</strong> {user.id || "-"}</div>
            <div style={{ height: 10 }} />
            <button className="btn danger" onClick={logout}>Logout</button>
          </div>
        ) : (
          <p className="muted">No profile loaded.</p>
        )}
      </div>
    </div>
  );
}

