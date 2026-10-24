import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Button, StyleSheet, ScrollView } from "react-native";
import { apiFetch } from "../api/client";

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value);
}

export function GoalsScreen() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [goals, setGoals] = useState<any[]>([]);

  const [title, setTitle] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [deadline, setDeadline] = useState("");

  const [contribAmountByGoal, setContribAmountByGoal] = useState<Record<string, string>>({});
  const [busyGoalId, setBusyGoalId] = useState<string | null>(null);

  async function refresh() {
    const g = await apiFetch<any[]>(`/api/goals`);
    setGoals(g || []);
  }

  useEffect(() => {
    refresh()
      .catch((e: any) => setError(e?.message || "Failed to load goals"))
      .finally(() => setLoading(false));
  }, []);

  async function createGoal() {
    setError(null);
    const target = Number(targetAmount);
    if (!target || target <= 0) return setError("Target amount is required");
    if (!deadline) return setError("Deadline is required");

    const payload = {
      title: title || undefined,
      targetAmount: target,
      deadline: new Date(deadline).toISOString(),
    };

    try {
      await apiFetch(`/api/goals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      } as any);
      setTitle("");
      setTargetAmount("");
      setDeadline("");
      await refresh();
    } catch (e: any) {
      setError(e?.message || "Failed to create goal");
    }
  }

  async function addContribution(goalId: string) {
    const amt = Number(contribAmountByGoal[goalId] || "");
    if (!amt || amt <= 0) return;
    setBusyGoalId(goalId);
    setError(null);
    try {
      await apiFetch(`/api/goals/${goalId}/contributions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: amt, date: new Date().toISOString() }),
      } as any);
      setContribAmountByGoal((prev) => ({ ...prev, [goalId]: "" }));
      await refresh();
    } catch (e: any) {
      setError(e?.message || "Failed to add contribution");
    } finally {
      setBusyGoalId(null);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 24 }}>
      <Text style={styles.title}>Goals</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Create goal</Text>
        <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Title (optional)" />
        <TextInput style={styles.input} value={targetAmount} onChangeText={setTargetAmount} placeholder="Target amount" keyboardType="numeric" />
        <TextInput style={styles.input} value={deadline} onChangeText={setDeadline} placeholder="Deadline YYYY-MM-DD" />
        <Button title="Create" onPress={createGoal} />
      </View>

      <View style={{ height: 12 }} />

      {loading ? (
        <Text style={styles.muted}>Loading...</Text>
      ) : goals.length === 0 ? (
        <Text style={styles.muted}>No goals yet.</Text>
      ) : (
        goals.map((g) => (
          <View key={g.id} style={styles.goalCard}>
            <Text style={{ fontWeight: "900", fontSize: 16 }}>{g.title || "Goal"}</Text>
            <Text style={styles.muted}>Deadline: {g.deadline ? new Date(g.deadline).toLocaleDateString() : "-"}</Text>
            <Text style={styles.muted}>
              {Math.round(g.progressPercent || 0)}% • {formatINR(g.savedAmount || 0)} / {formatINR(g.targetAmount || 0)}
            </Text>

            <Text style={styles.label}>Contribution amount</Text>
            <TextInput
              style={styles.input}
              value={contribAmountByGoal[g.id] || ""}
              onChangeText={(t) => setContribAmountByGoal((prev) => ({ ...prev, [g.id]: t }))}
              placeholder="Amount"
              keyboardType="numeric"
              editable={busyGoalId !== g.id}
            />
            <View style={{ height: 10 }} />
            <Button title={busyGoalId === g.id ? "Adding..." : "Add"} onPress={() => addContribution(g.id)} disabled={busyGoalId === g.id} />
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 20, fontWeight: "900", marginBottom: 10 },
  card: { borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12, padding: 14 },
  cardTitle: { fontWeight: "900", marginBottom: 10 },
  input: { borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, padding: 12, marginTop: 10 },
  goalCard: { borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12, padding: 14, marginTop: 12 },
  label: { marginTop: 10, fontWeight: "800" },
  muted: { color: "#64748b", marginTop: 6 },
  error: { color: "#dc2626", marginBottom: 6 },
});

