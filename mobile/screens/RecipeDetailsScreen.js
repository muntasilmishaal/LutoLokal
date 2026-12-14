import { useEffect, useState } from 'react';
import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { request } from '../api';
import { weekDays, MEALTIMES, cap } from '../dates';

export default function RecipeDetailsScreen({ token, recipeId, onBack, onAdded }) {
  const days = weekDays();
  const [recipe, setRecipe] = useState(null);
  const [error, setError] = useState('');
  const [dayIndex, setDayIndex] = useState(Math.max(0, days.findIndex((d) => d.isToday)));
  const [mealType, setMealType] = useState('dinner');
  const [busy, setBusy] = useState(false);
  const [fav, setFav] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setRecipe(await request(`/api/recipes/${recipeId}`, { token }));
      } catch (e) {
        setError(e.message);
      }
    })();
  }, []);

  async function addToPlan() {
    setError('');
    setBusy(true);
    try {
      await request('/api/mealplans', {
        method: 'POST',
        token,
        body: { date: days[dayIndex].date, mealType, recipe: recipeId },
      });
      onAdded();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  async function favorite() {
    try {
      await request(`/api/favorites/${recipeId}`, { method: 'POST', token });
      setFav(true);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={onBack}>
        <Text style={styles.back}>{'< Back'}</Text>
      </TouchableOpacity>

      {!recipe && !error && <ActivityIndicator size="large" color="#2e7d32" style={{ marginTop: 30 }} />}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {recipe && (
        <View>
          <Text style={styles.title}>{recipe.name}</Text>
          <Text style={styles.meta}>
            {cap(recipe.category)} | {recipe.servings} serving(s)
          </Text>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Ingredients</Text>
            {recipe.ingredients.map((i, idx) => (
              <Text key={idx} style={styles.line}>
                - {i.quantity} {i.unit} {i.name}
              </Text>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Steps</Text>
            <Text style={styles.line}>{recipe.instructions || 'No instructions yet.'}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Add to plan</Text>
            <View style={styles.row}>
              {days.map((d, i) => (
                <TouchableOpacity
                  key={d.date}
                  style={[styles.day, dayIndex === i && styles.on]}
                  onPress={() => setDayIndex(i)}
                >
                  <Text style={dayIndex === i ? styles.textOn : styles.text}>{d.label}</Text>
                  <Text style={dayIndex === i ? styles.numOn : styles.num}>{d.day}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.row}>
              {MEALTIMES.map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.chip, mealType === m && styles.on]}
                  onPress={() => setMealType(m)}
                >
                  <Text style={mealType === m ? styles.textOn : styles.text}>{cap(m)}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.button} onPress={addToPlan} disabled={busy}>
              {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Add to Plan</Text>}
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={[styles.favButton, fav && styles.on]} onPress={favorite} disabled={fav}>
            <Text style={fav ? styles.textOn : styles.text}>{fav ? 'Saved to favorites' : 'Favorite'}</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#f5f6f8' },
  content: { padding: 20, paddingTop: 56, paddingBottom: 40 },
  back: { color: '#2e7d32', fontSize: 16, fontWeight: '600', marginBottom: 8 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#2e7d32' },
  meta: { color: '#555', marginBottom: 14, marginTop: 2 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 14, elevation: 1 },
  cardTitle: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  line: { color: '#333', marginBottom: 4, fontSize: 15 },
  row: { flexDirection: 'row', gap: 6, marginBottom: 10 },
  day: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#2e7d32' },
  chip: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#2e7d32' },
  on: { backgroundColor: '#2e7d32' },
  text: { color: '#2e7d32', fontWeight: '700' },
  textOn: { color: '#fff', fontWeight: '700' },
  num: { color: '#555', fontSize: 12, marginTop: 2 },
  numOn: { color: '#fff', fontSize: 12, marginTop: 2 },
  button: { backgroundColor: '#2e7d32', padding: 14, borderRadius: 6, alignItems: 'center', marginTop: 4 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  favButton: { borderWidth: 1, borderColor: '#2e7d32', borderRadius: 6, padding: 12, alignItems: 'center' },
  error: { color: '#c62828', marginVertical: 8 },
});
