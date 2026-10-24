import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_BASE_URL, storeTokens } from "../api/client";

export function SignupPage() {
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Signup failed");
      storeTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
      nav("/");
    } catch (err: any) {
      setError(err?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 460, margin: "24px auto" }}>
        <h2>Create account</h2>
        <p className="muted">Start tracking your goals in minutes.</p>
        {error && <p style={{ color: "var(--danger)" }}>{error}</p>}
        <form onSubmit={onSubmit}>
          <label>Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />

          <label style={{ marginTop: 12 }}>Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />

          <label style={{ marginTop: 12 }}>Password</label>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            autoComplete="new-password"
          />

          <div style={{ height: 16 }} />
          <button className="btn" disabled={loading} type="submit">
            {loading ? "Creating..." : "Sign up"}
          </button>
        </form>
        <p className="muted" style={{ marginTop: 12 }}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}

