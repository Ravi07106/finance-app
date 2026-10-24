import React from "react";
import { Navigate } from "react-router-dom";
import { hasSession, clearTokens } from "../api/client";

type Props = {
  children: React.ReactNode;
};

export function AuthGate({ children }: Props) {
  if (!hasSession()) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export function useLogout() {
  return async () => {
    clearTokens();
  };
}

