import React, { PropsWithChildren, useEffect, useMemo, useState } from "react";

export type ThemeMode = "light" | "dark";

export function ThemeProvider({ children }: PropsWithChildren) {
  const initial = useMemo<ThemeMode>(() => {
    if (typeof window === "undefined") return "light";
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    return prefersDark ? "dark" : "light";
  }, []);

  const [mode, setMode] = useState<ThemeMode>(initial);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", mode);
  }, [mode]);

  return <>{children}</>;
}

