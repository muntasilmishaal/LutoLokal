import { useEffect, useState } from 'react';
import { ScrollView, Text, View, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { request } from '../api';
import { weekDays, MEALTIMES, cap } from '../dates';
import { PH_PRICES } from '../phPrices';

export default function HomeScreen({ user, token, planner, onSetBudget, onSetIngredients, onSuggest, onPlan, onLogout }) {
  const days = weekDays();
  const today = days.find((d) => d.isToday) || days[0];
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setPlans(await request(`/api/mealplans?from=${days[0].date}&to=${days[6].date}`, { token }));
      } catch (e) {
        setError(e.message);
      }
    })();
  }, []);

  const have = planner.ingredients.map((i) => i.toLowerCase());
  const prices = { ...PH_PRICES, ...(planner.prices || {}) };
  const needed = new Set();
  plans.forEach((p) => {
    if (!p.recipe || !p.recipe.ingredients) return;
    p.recipe.ingredients.forEach((ing) => {
      const key = String(ing.name).trim().toLowerCase();
      if (key && !have.includes(key)) needed.add(key);
    });
  });
  const spent = [...needed].reduce((sum, n) => sum + (Number(prices[n]) || 0), 0);
  const weekly = planner.budgetType === 'weekly' ? planner.budget : planner.budget * 7;
  const remaining = weekly - spent;
  const todayPlans = plans.filter((p) => String(p.date).slice(0, 10) === today.date);

  function handleSuggest() {
    if (!planner.budget || planner.budget <= 0) return setMsg('Set a budget first');
    if (planner.ingredients.length === 0) return setMsg('Add at least one ingredient first');
    setMsg('');
    onSuggest();
  }

  function confirmLogout() {
    Alert.alert('Logout', 'Do you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: onLogout },
    ]);
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Home</Text>
      <Text style={styles.sub}>Hi, {user?.name}</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>This week</Text>
        <View style={styles.line}>
          <Text style={styles.lineLabel}>Budget</Text>
          <Text style={styles.lineValue}>P{weekly.toFixed(0)}</Text>
        </View>
        <View style={styles.line}>
          <Text style={styles.lineLabel}>Spent (planned groceries)</Text>
          <Text style={styles.lineValue}>P{spent.toFixed(0)}</Text>
        </View>
        <View style={styles.line}>
          <Text style={styles.lineLabel}>Remaining</Text>
          <Text style={[styles.lineValue, remaining < 0 ? styles.bad : styles.good]}>P{remaining.toFixed(0)}</Text>
        </View>
        {weekly <= 0 && <Text style={styles.hint}>Tap Set Budget to start.</Text>}
      </View>

      <View style={styles.grid}>
        <TouchableOpacity style={styles.tile} onPress={onSetBudget}>
          <Text style={styles.tileText}>Set Budget</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tile} onPress={onSetIngredients}>
          <Text style={styles.tileText}>My Ingredients</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tile} onPress={handleSuggest}>
          <Text style={styles.tileText}>Meal Suggestions</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tile} onPress={onPlan}>
          <Text style={styles.tileText}>Weekly Plan</Text>
        </TouchableOpacity>
      </View>
      {msg ? <Text style={styles.error}>{msg}</Text> : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Today's meals</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {MEALTIMES.map((m) => {
          const items = todayPlans.filter((p) => p.mealType === m);
          return (
            <View key={m} style={styles.meal}>
              <Text style={styles.mealTime}>{cap(m)}</Text>
              <Text style={items.length ? styles.mealName : styles.mealEmpty}>
                {items.length ? items.map((p) => (p.recipe ? p.recipe.name : 'Deleted recipe')).join(', ') : 'Nothing planned'}
              </Text>
            </View>
          );
        })}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#f5f6f8' },
  content: { padding: 20, paddingTop: 60, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#2e7d32' },
  sub: { color: '#555', marginBottom: 16, marginTop: 2 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 16, elevation: 1 },
  cardTitle: { fontSize: 18, fontWeight: '600', marginBottom: 10 },
  line: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  lineLabel: { color: '#555', fontSize: 15 },
  lineValue: { color: '#222', fontSize: 16, fontWeight: '700' },
  good: { color: '#2e7d32' },
  bad: { color: '#c62828' },
  hint: { color: '#777', marginTop: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 10 },
  tile: { width: '48%', backgroundColor: '#2e7d32', borderRadius: 8, paddingVertical: 20, alignItems: 'center' },
  tileText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  meal: { paddingVertical: 6, borderTopWidth: 1, borderTopColor: '#eee' },
  mealTime: { color: '#2e7d32', fontWeight: '700', fontSize: 13 },
  mealName: { color: '#222', fontSize: 16, fontWeight: '600', marginTop: 2 },
  mealEmpty: { color: '#999', fontSize: 15, marginTop: 2 },
  error: { color: '#c62828', marginBottom: 10 },
  logoutButton: { borderWidth: 1, borderColor: '#607d8b', padding: 14, borderRadius: 6, alignItems: 'center' },
  logoutText: { color: '#607d8b', fontSize: 16, fontWeight: '600' },
});