import { useEffect, useState } from 'react';
import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { request } from '../api';
import { PH_PRICES } from '../phPrices';

export default function SuggestionsScreen({ token, planner, onBack, onOpen }) {
  const [loading, setLoading] = useState(true);
  const [meals, setMeals] = useState([]);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState({});

  const perDay = planner.budgetType === 'weekly' ? planner.budget / 7 : planner.budget;

  useEffect(() => {
    (async () => {
      try {
        const data = await request('/api/suggestions', {
          method: 'POST',
          token,
          body: { budget: perDay, have: planner.ingredients, prices: { ...PH_PRICES, ...(planner.prices || {}) } },
        });
        setMeals(data);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function favorite(id) {
    try {
      await request(`/api/favorites/${id}`, { method: 'POST', token });
      setSaved((s) => ({ ...s, [id]: true }));
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={onBack}>
        <Text style={styles.back}>{'< Back'}</Text>
      </TouchableOpacity>
      <Text style={styles.title}>Meal suggestions</Text>
      <Text style={styles.sub}>
        Budget per day: P{perDay.toFixed(0)} | {planner.ingredients.length} ingredient(s)
      </Text>

      {loading && <ActivityIndicator size="large" color="#2e7d32" style={{ marginTop: 30 }} />}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {!loading && !error && meals.length === 0 && (
        <Text style={styles.empty}>No suitable meal found. Adjust your budget or ingredients.</Text>
      )}

      {meals.map((m) => (
        <View key={m.recipeId} style={styles.card}>
          <Text style={styles.name}>{m.name}</Text>
          <Text style={styles.meta}>
            {m.category} | Match {m.matchPercent}%
          </Text>
          <Text style={styles.line}>
            Need to buy: {m.missing.length ? m.missing.join(', ') : 'nothing, you have it all'}
          </Text>
          {m.unpricedItems.length > 0 && (
            <Text style={styles.warn}>Price needed for {m.unpricedItems.length} item(s)</Text>
          )}
          <Text style={styles.line}>Estimated cost: P{m.estimatedCost}</Text>
          <View style={styles.buttons}>
            <TouchableOpacity style={styles.viewButton} onPress={() => onOpen(m.recipeId)}>
              <Text style={styles.viewText}>View recipe</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.favButton, saved[m.recipeId] && styles.favOn]}
              onPress={() => favorite(m.recipeId)}
              disabled={saved[m.recipeId]}
            >
              <Text style={saved[m.recipeId] ? styles.favTextOn : styles.favText}>
                {saved[m.recipeId] ? 'Saved' : 'Favorite'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#f5f6f8' },
  content: { padding: 20, paddingTop: 56, paddingBottom: 40 },
  back: { color: '#2e7d32', fontSize: 16, fontWeight: '600', marginBottom: 8 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#2e7d32' },
  sub: { color: '#555', marginBottom: 16, marginTop: 2 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 12, elevation: 1 },
  name: { fontSize: 18, fontWeight: '600' },
  meta: { color: '#2e7d32', marginBottom: 6, marginTop: 2, fontWeight: '600' },
  line: { color: '#333', marginBottom: 4 },
  warn: { color: '#e65100', marginBottom: 4 },
  error: { color: '#c62828', marginVertical: 8 },
  empty: { color: '#555', textAlign: 'center', marginTop: 30, fontSize: 16 },
  buttons: { flexDirection: 'row', gap: 8, marginTop: 8 },
  viewButton: { flex: 1, backgroundColor: '#2e7d32', borderRadius: 6, padding: 10, alignItems: 'center' },
  viewText: { color: '#fff', fontWeight: '600' },
  favButton: { flex: 1, borderWidth: 1, borderColor: '#2e7d32', borderRadius: 6, padding: 10, alignItems: 'center' },
  favOn: { backgroundColor: '#2e7d32' },
  favText: { color: '#2e7d32', fontWeight: '600' },
  favTextOn: { color: '#fff', fontWeight: '600' },
});