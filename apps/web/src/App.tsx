import React, { useEffect, useState } from "react";
import { Navigate, Route, Routes, Link } from "react-router-dom";
import { ThemeProvider } from "./components/ThemeProvider";
import { AuthGate } from "./components/AuthGate";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { SignupPage } from "./pages/SignupPage";
import { TransactionsPage } from "./pages/TransactionsPage";
import { GoalsPage } from "./pages/GoalsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { AddTransactionPage } from "./pages/AddTransactionPage";

export function App() {
  return (
    <ThemeProvider>
      <div>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route
            path="*"
            element={
              <AuthGate>
                <MainAppShell />
              </AuthGate>
            }
          />
        </Routes>
      </div>
    </ThemeProvider>
  );
}

function MainAppShell() {
  return (
    <div>
      <nav className="container" style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <strong>Finance Goals</strong>
        <div style={{ marginLeft: "auto", display: "flex", gap: 12 }}>
          <Link to="/" style={{ textDecoration: "none" }}>
            Dashboard
          </Link>
          <Link to="/transactions" style={{ textDecoration: "none" }}>
            Transactions
          </Link>
          <Link to="/goals" style={{ textDecoration: "none" }}>
            Goals
          </Link>
          <Link to="/profile" style={{ textDecoration: "none" }}>
            Profile
          </Link>
        </div>
      </nav>

      <div className="container">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/transactions/new" element={<AddTransactionPage />} />
          <Route path="/goals" element={<GoalsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <div style={{ height: 24 }} />
      </div>
    </div>
  );
}

export default App;

