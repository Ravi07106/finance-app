import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getTokens, storeTokens as persistTokens, clearTokens as wipeTokens } from "../storage/tokens";

type AuthContextValue = {
  sessionReady: boolean;
  hasSession: boolean;
  login: (tokens: { accessToken: string; refreshToken: string }) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [sessionReady, setSessionReady] = useState(false);
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    (async () => {
      const tokens = await getTokens();
      setHasSession(!!tokens.accessToken);
      setSessionReady(true);
    })();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      sessionReady,
      hasSession,
      // Called after a successful login/signup so the navigator swaps
      // from the auth stack to the main app stack immediately.
      login: async (tokens) => {
        await persistTokens(tokens);
        setHasSession(true);
      },
      // Called on logout so the navigator swaps back to the auth stack.
      logout: async () => {
        await wipeTokens();
        setHasSession(false);
      },
    }),
    [sessionReady, hasSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
