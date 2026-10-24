import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TextInput, Button, TouchableOpacity } from "react-native";
import { apiDelete, apiFetch } from "../api/client";
import { useNavigation } from "@react-navigation/native";

export function TransactionsScreen() {
  const nav = useNavigation<any>();
  const [type, setType] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (type) params.set("type", type);
    if (category) params.set("category", category);
    if (search) params.set("search", search);
    params.set("page", "0");
    params.set("pageSize", "20");
    return params.toString();
  }, [type, category, search]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<any>(`/api/transactions?${queryString}`);
        setItems(res.items || []);
      } catch (e: any) {
        setError(e?.message || "Failed to load");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [queryString]);

  async function remove(id: string) {
    await apiDelete(`/api/transactions/${id}`);
    const res = await apiFetch<any>(`/api/transactions?${queryString}`);
    setItems(res.items || []);
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Transactions</Text>

      <View style={styles.filters}>
        <TextInput value={category} onChangeText={setCategory} placeholder="Category" style={styles.input} />
        <TextInput value={search} onChangeText={setSearch} placeholder="Search (category)" style={styles.input} />
      </View>

      <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
        {["", "INCOME", "EXPENSE", "SAVINGS"].map((t) => (
          <TouchableOpacity key={t} style={[styles.pill, type === t && styles.pillActive]} onPress={() => setType(t)}>
            <Text style={styles.pillText}>{t === "" ? "All" : t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={{ height: 14 }} />

      {loading ? (
        <Text style={styles.muted}>Loading...</Text>
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        items.map((t) => (
          <View key={t.id} style={styles.itemRow}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: "800" }}>{t.category}</Text>
              <Text style={styles.muted}>{t.date ? new Date(t.date).toLocaleDateString() : "-"}</Text>
              <Text style={styles.muted}>{t.type}</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={{ fontWeight: "900" }}>{t.amount}</Text>
              <Button title="Delete" onPress={() => remove(t.id)} />
            </View>
          </View>
        ))
      )}

      <View style={{ height: 16 }} />
      <Button title="Add transaction" onPress={() => nav.navigate("AddTransaction")} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 20, fontWeight: "900" },
  filters: { marginTop: 12 },
  input: { borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, padding: 10, marginTop: 10 },
  itemRow: { flexDirection: "row", gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderColor: "#e5e7eb" },
  muted: { color: "#64748b", marginTop: 4 },
  error: { color: "#dc2626", fontWeight: "700" },
  pill: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: "#e5e7eb" },
  pillActive: { backgroundColor: "#2563eb", borderColor: "#2563eb" },
  pillText: { color: "#111827", fontWeight: "800" },
});

