import { useEffect, useState } from 'react';
import { ScrollView, Text, View, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { request } from '../api';
import { weekDays } from '../dates';
import { PH_PRICES } from '../phPrices';

export default function GroceryScreen({ token, planner, onSavePlanner, onCheck }) {
  const days = weekDays();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [texts, setTexts] = useState(() => {
    const t = {};
    Object.entries(planner.prices || {}).forEach(([k, v]) => (t[k] = String(v)));
    return t;
  });

  useEffect(() => {
    (async () => {
      try {
        setPlans(await request(`/api/mealplans?from=${days[0].date}&to=${days[6].date}`, { token }));
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const have = planner.ingredients.map((i) => i.toLowerCase());
  const all = {};
  plans.forEach((p) => {
    if (!p.recipe || !p.recipe.ingredients) return;
    p.recipe.ingredients.forEach((ing) => {
      const key = String(ing.name).trim().toLowerCase();
      if (!key) return;
      if (!all[key]) all[key] = {};
      const unit = ing.unit || '';
      all[key][unit] = (all[key][unit] || 0) + (Number(ing.quantity) || 0);
    });
  });

  const allNames = Object.keys(all).sort();
  const toBuy = allNames.filter((n) => !have.includes(n));
  const owned = allNames.filter((n) => have.includes(n));
  const names = [...toBuy, ...owned];

  const saved = planner.prices || {};
  const prices = { ...PH_PRICES, ...saved };
  const checked = planner.checked || {};

  function setPrice(name, text) {
    setTexts((t) => ({ ...t, [name]: text }));
    const next = { ...saved };
    const value = Number(text);
    if (text.trim() && value >= 0) next[name] = value;
    else delete next[name];
    onSavePlanner({ ...planner, prices: next });
  }

  function toggle(name) {
    onSavePlanner({ ...planner, checked: { ...checked, [name]: !checked[name] } });
  }

  const total = toBuy.reduce((sum, n) => sum + (Number(prices[n]) || 0), 0);
  const unpriced = toBuy.filter((n) => prices[n] === undefined).length;
  const weekly = planner.budgetType === 'weekly' ? planner.budget : planner.budget * 7;
  const over = weekly > 0 && total > weekly;

  function checkBudget() {
    onCheck({
      items: toBuy.map((n) => ({ name: n, price: prices[n] })),
      total,
      weekly,
    });
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Grocery List</Text>
      <Text style={styles.sub}>
        {days[0].date} to {days[6].date}
      </Text>
      <Text style={styles.hint}>Prices are estimates in pesos. Type your own price to replace one.</Text>

      {loading && <ActivityIndicator size="large" color="#2e7d32" style={{ marginTop: 20 }} />}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {!loading && !error && plans.length === 0 && (
        <Text style={styles.empty}>No meals planned this week. Add meals in the Plan tab first.</Text>
      )}

      {names.map((n) => {
        const isOwned = have.includes(n);
        return (
          <View key={n} style={[styles.item, isOwned && styles.itemOwned]}>
            {isOwned ? (
              <View style={[styles.box, styles.boxOn]}>
                <Text style={styles.tick}>✓</Text>
              </View>
            ) : (
              <TouchableOpacity style={[styles.box, checked[n] && styles.boxOn]} onPress={() => toggle(n)}>
                <Text style={styles.tick}>{checked[n] ? '✓' : ''}</Text>
              </TouchableOpacity>
            )}
            <View style={styles.grow}>
              <Text style={[styles.name, (checked[n] || isOwned) && styles.done]}>{n}</Text>
              <Text style={styles.qty}>
                {Object.entries(all[n])
                  .map(([u, q]) => `${q} ${u}`.trim())
                  .join(' + ')}
              </Text>
            </View>
            {isOwned ? (
              <Text style={styles.have}>You have this</Text>
            ) : (
              <View style={styles.priceRow}>
                <Text style={styles.peso}>P</Text>
                <TextInput
                  style={styles.price}
                  placeholder={PH_PRICES[n] !== undefined ? String(PH_PRICES[n]) : '0'}
                  keyboardType="numeric"
                  value={texts[n] || ''}
                  onChangeText={(t) => setPrice(n, t)}
                />
              </View>
            )}
          </View>
        );
      })}

      {names.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Estimated total to buy</Text>
          <Text style={styles.total}>P{total.toFixed(2)}</Text>
          <Text style={styles.small}>
            {toBuy.length} item(s) to buy, {owned.length} you already have
          </Text>
          {weekly > 0 && <Text style={styles.small}>Weekly budget: P{weekly.toFixed(0)}</Text>}
          {over && <Text style={styles.error}>Warning: over budget by P{(total - weekly).toFixed(2)}</Text>}
          {weekly > 0 && !over && <Text style={styles.ok}>Within budget, P{(weekly - total).toFixed(2)} left</Text>}
          {unpriced > 0 && <Text style={styles.warn}>Enter the missing prices: {unpriced} item(s) have no estimate</Text>}
          <TouchableOpacity style={styles.button} onPress={checkBudget}>
            <Text style={styles.buttonText}>Check Budget</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#f5f6f8' },
  content: { padding: 20, paddingTop: 60, paddingBottom: 30 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#2e7d32' },
  sub: { color: '#555', marginTop: 2 },
  hint: { color: '#777', fontSize: 13, marginBottom: 14, marginTop: 4 },
  empty: { color: '#555', textAlign: 'center', marginTop: 30, fontSize: 16 },
  item: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 8, padding: 12, marginBottom: 8, elevation: 1 },
  itemOwned: { backgroundColor: '#eef6ee' },
  box: { width: 26, height: 26, borderWidth: 2, borderColor: '#2e7d32', borderRadius: 5, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  boxOn: { backgroundColor: '#2e7d32' },
  tick: { color: '#fff', fontWeight: '700' },
  grow: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: '#222' },
  done: { textDecorationLine: 'line-through', color: '#999' },
  qty: { color: '#777', marginTop: 2 },
  have: { color: '#2e7d32', fontWeight: '600', fontSize: 13 },
  priceRow: { flexDirection: 'row', alignItems: 'center' },
  peso: { color: '#555', marginRight: 4, fontWeight: '600' },
  price: { width: 80, borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 8, fontSize: 16, backgroundColor: '#fff', textAlign: 'right' },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginTop: 8, elevation: 1 },
  cardTitle: { fontSize: 18, fontWeight: '600' },
  total: { fontSize: 30, fontWeight: 'bold', color: '#2e7d32', marginVertical: 4 },
  small: { color: '#555', marginBottom: 4 },
  ok: { color: '#2e7d32', fontWeight: '600' },
  warn: { color: '#e65100', marginTop: 6 },
  error: { color: '#c62828', fontWeight: '600', marginVertical: 4 },
  button: { backgroundColor: '#2e7d32', padding: 14, borderRadius: 6, alignItems: 'center', marginTop: 12 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});