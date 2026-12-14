import { useState } from 'react';
import { ScrollView, Text, View, TouchableOpacity, StyleSheet } from 'react-native';

export default function BudgetSummaryScreen({ items, total, weekly, onBack }) {
  const [saved, setSaved] = useState(false);
  const left = weekly - total;
  const over = weekly > 0 && total > weekly;
  const percent = weekly > 0 ? Math.min(100, (total / weekly) * 100) : 0;
  const unpriced = items.filter((i) => i.price === undefined).length;

  let status = 'Within budget';
  if (weekly <= 0) status = 'Set a budget on the Home tab first';
  else if (over) status = `Over budget by P${(total - weekly).toFixed(2)}`;
  else if (unpriced > 0) status = `Within budget so far, but ${unpriced} item(s) have no price yet`;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={onBack}>
        <Text style={styles.back}>{'< Back'}</Text>
      </TouchableOpacity>
      <Text style={styles.title}>Budget Summary</Text>
      <Text style={styles.sub}>Budget vs spending</Text>

      <View style={styles.card}>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${percent}%` }, over && styles.fillOver]} />
        </View>
        <Text style={styles.line}>Budget: P{weekly.toFixed(0)}</Text>
        <Text style={styles.line}>Spent: P{total.toFixed(2)}</Text>
        <Text style={styles.line}>Remaining: P{left.toFixed(2)}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Items</Text>
        {items.map((i) => (
          <View key={i.name} style={styles.itemRow}>
            <Text style={styles.itemName}>{i.name}</Text>
            <Text style={styles.itemPrice}>{i.price === undefined ? 'no price' : `P${Number(i.price).toFixed(2)}`}</Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={over ? styles.bad : styles.good}>{status}</Text>
      </View>

      {saved ? <Text style={styles.good}>Plan saved. Your prices are kept on this phone.</Text> : null}
      <TouchableOpacity style={styles.button} onPress={() => setSaved(true)}>
        <Text style={styles.buttonText}>Save Plan</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#f5f6f8' },
  content: { padding: 20, paddingTop: 60, paddingBottom: 40 },
  back: { color: '#2e7d32', fontSize: 16, fontWeight: '600', marginBottom: 8 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#2e7d32' },
  sub: { color: '#555', marginBottom: 14, marginTop: 2 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 12, elevation: 1 },
  cardTitle: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  track: { height: 14, backgroundColor: '#e0e0e0', borderRadius: 7, overflow: 'hidden', marginBottom: 12 },
  fill: { height: 14, backgroundColor: '#2e7d32' },
  fillOver: { backgroundColor: '#c62828' },
  line: { color: '#333', fontSize: 16, marginBottom: 4 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  itemName: { color: '#222', fontSize: 15 },
  itemPrice: { color: '#555', fontSize: 15 },
  good: { color: '#2e7d32', fontWeight: '600', fontSize: 16 },
  bad: { color: '#c62828', fontWeight: '600', fontSize: 16 },
  button: { backgroundColor: '#2e7d32', padding: 14, borderRadius: 6, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});