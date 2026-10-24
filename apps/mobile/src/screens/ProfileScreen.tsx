import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Button, ScrollView } from "react-native";
import { apiFetch, logoutOnServer } from "../api/client";
import { getTokens } from "../storage/tokens";
import { useAuth } from "../context/AuthContext";

export function ProfileScreen() {
  const { logout: clearSession } = useAuth();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const me = await apiFetch<any>(`/api/auth/me`);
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
    const { refreshToken } = await getTokens();
    try {
      await logoutOnServer(refreshToken || "");
    } finally {
      // Always clear local session state even if the server call fails,
      // so the user isn't stuck logged in on a dead token. This also
      // flips shared auth state, which swaps the navigator back to Login.
      await clearSession();
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Profile</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? (
        <Text style={styles.muted}>Loading...</Text>
      ) : user ? (
        <View style={styles.card}>
          <Text style={styles.row}><Text style={styles.label}>Name:</Text> {user.name || "-"}</Text>
          <Text style={styles.row}><Text style={styles.label}>Email:</Text> {user.email || "-"}</Text>
          <Text style={styles.row}><Text style={styles.label}>User ID:</Text> {user.id || "-"}</Text>
        </View>
      ) : (
        <Text style={styles.muted}>No profile</Text>
      )}

      <View style={{ height: 18 }} />
      <Button title="Logout" onPress={logout} color="#dc2626" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 16, alignItems: "stretch" },
  title: { fontSize: 20, fontWeight: "900" },
  card: { marginTop: 12, borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12, padding: 14 },
  row: { marginTop: 8 },
  label: { fontWeight: "900" },
  muted: { color: "#64748b", marginTop: 10 },
  error: { color: "#dc2626", fontWeight: "800", marginTop: 10 },
});

