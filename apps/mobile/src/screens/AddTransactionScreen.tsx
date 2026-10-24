import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Button, StyleSheet, ScrollView } from "react-native";
import { apiFetch } from "../api/client";
import { useNavigation } from "@react-navigation/native";

export function AddTransactionScreen() {
  const nav = useNavigation<any>();

  const [type, setType] = useState<"INCOME" | "EXPENSE" | "SAVINGS">("EXPENSE");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(""); // YYYY-MM-DD (optional)
  const [goalId, setGoalId] = useState("");
  const [goals, setGoals] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const g = await apiFetch<any[]>(`/api/goals`);
        setGoals(g || []);
      } catch (e: any) {
        setError(e?.message || "Failed to load goals");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function submit() {
    setError(null);
    const amt = Number(amount);
    if (!category) return setError("Category is required");
    if (!amt || amt <= 0) return setError("Amount must be positive");

    let isoDate = new Date().toISOString();
    if (date) {
      const parsed = new Date(date);
      if (!isNaN(parsed.getTime())) isoDate = parsed.toISOString();
    }

    const payload: any = {
      type,
      amount: amt,
      category,
      date: isoDate,
    };
    if (type === "SAVINGS") {
      if (!goalId) return setError("Select a goal for SAVINGS");
      payload.goalId = goalId;
    }

    try {
      await apiFetch(`/api/transactions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      } as any);
      nav.goBack();
    } catch (e: any) {
      setError(e?.message || "Failed to add transaction");
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 24 }}>
      <Text style={styles.title}>Add transaction</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Text style={styles.label}>Type</Text>
      <View style={{ flexDirection: "row", gap: 8 }}>
        {(["INCOME", "EXPENSE", "SAVINGS"] as const).map((t) => (
          <Button key={t} title={t} onPress={() => setType(t)} disabled={type === t} />
        ))}
      </View>

      <Text style={styles.label}>Category</Text>
      <TextInput value={category} onChangeText={setCategory} placeholder="food, travel..." style={styles.input} />

      <Text style={styles.label}>Amount</Text>
      <TextInput value={amount} onChangeText={setAmount} placeholder="5000" keyboardType="numeric" style={styles.input} />

      <Text style={styles.label}>Date (optional)</Text>
      <TextInput value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" style={styles.input} />

      {type === "SAVINGS" && (
        <>
          <Text style={styles.label}>Goal</Text>
          {loading ? (
            <Text style={styles.muted}>Loading goals...</Text>
          ) : (
            <View style={{ borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, padding: 10 }}>
              {goals.map((g) => (
                <Button key={g.id} title={g.title || g.id} onPress={() => setGoalId(g.id)} disabled={goalId === g.id} />
              ))}
            </View>
          )}
        </>
      )}

      <View style={{ height: 16 }} />
      <Button title="Save" onPress={submit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 20, fontWeight: "900", marginBottom: 12 },
  label: { marginTop: 12, fontWeight: "800" },
  input: { borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, padding: 12, marginTop: 8 },
  error: { color: "#dc2626", fontWeight: "700", marginTop: 8 },
  muted: { color: "#64748b", marginTop: 10 },
});

