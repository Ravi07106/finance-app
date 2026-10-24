import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { VictoryBar, VictoryChart, VictoryAxis, VictoryTheme } from "victory-native";
import { apiFetch } from "../api/client";

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value);
}

export function DashboardScreen() {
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

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const a = await apiFetch<any>(`/api/analytics/monthly?month=${encodeURIComponent(month)}`);
        const g = await apiFetch<any[]>(`/api/goals`);
        setAnalytics(a);
        setGoals(g || []);
      } catch (e: any) {
        setError(e?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [month]);

  if (loading) return <View style={styles.container}><Text style={styles.muted}>Loading...</Text></View>;
  if (error) return <View style={styles.container}><Text style={styles.error}>{error}</Text></View>;

  const categories = analytics?.categories || [];

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>This month ({month})</Text>

      <View style={styles.card}>
        <Text style={styles.muted}>Income</Text>
        <Text style={styles.value}>{formatINR(analytics?.totalIncome || 0)}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.muted}>Expenses</Text>
        <Text style={styles.value}>{formatINR(analytics?.totalExpense || 0)}</Text>
        <Text style={styles.muted}>Net</Text>
        <Text style={styles.value}>{formatINR(analytics?.net || 0)}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.subtitle}>Category breakdown (expenses)</Text>
        {categories.length === 0 ? (
          <Text style={styles.muted}>No expense transactions yet.</Text>
        ) : (
          <VictoryChart theme={VictoryTheme.material} height={220}>
            <VictoryAxis />
            <VictoryAxis dependentAxis />
            <VictoryBar
              data={categories.map((c: any) => ({ x: c.category, y: c.expenseAmount }))}
              x="x"
              y="y"
            />
          </VictoryChart>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.subtitle}>Goals</Text>
        {goals.length === 0 ? (
          <Text style={styles.muted}>Create a goal to track progress.</Text>
        ) : (
          goals.slice(0, 4).map((g) => (
            <View key={g.id} style={{ marginTop: 10, paddingBottom: 8, borderBottomWidth: 1, borderColor: "#e5e7eb" }}>
              <Text style={{ fontWeight: "800" }}>{g.title || "Goal"}</Text>
              <Text style={styles.muted}>
                {Math.round(g.progressPercent || 0)}% • {formatINR(g.savedAmount || 0)} / {formatINR(g.targetAmount || 0)}
              </Text>
              <Text style={styles.muted}>
                Deadline: {g.deadline ? new Date(g.deadline).toLocaleDateString() : "-"}
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 20, fontWeight: "900", marginBottom: 12 },
  subtitle: { fontSize: 16, fontWeight: "800", marginBottom: 10 },
  card: { borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12, padding: 14, marginBottom: 14 },
  value: { fontSize: 20, fontWeight: "900", marginTop: 6 },
  muted: { color: "#64748b", marginTop: 6 },
  error: { color: "#dc2626", fontWeight: "700" },
});

