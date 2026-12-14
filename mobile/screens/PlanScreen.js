import { useEffect, useState } from 'react';
import { ScrollView, Text, View, TouchableOpacity, Modal, ActivityIndicator, StyleSheet } from 'react-native';
import { request } from '../api';
import { weekDays, MEALTIMES, cap } from '../dates';

export default function PlanScreen({ token, onAddMeal }) {
  const days = weekDays();
  const [selected, setSelected] = useState(Math.max(0, days.findIndex((d) => d.isToday)));
  const [plans, setPlans] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [picker, setPicker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    try {
      setPlans(await request(`/api/mealplans?from=${days[0].date}&to=${days[6].date}`, { token }));
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function openPicker(mealType) {
    try {
      if (recipes.length === 0) {
        setRecipes(await request('/api/recipes', { token }));
      }
      setPicker(mealType);
    } catch (e) {
      setError(e.message);
    }
  }

  async function choose(recipe) {
    const mealType = picker;
    setPicker(null);
    try {
      await request('/api/mealplans', {
        method: 'POST',
        token,
        body: { date: days[selected].date, mealType, recipe: recipe._id },
      });
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function remove(id) {
    try {
      await request(`/api/mealplans/${id}`, { method: 'DELETE', token });
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  const dayPlans = plans.filter((p) => String(p.date).slice(0, 10) === days[selected].date);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Weekly Meal Plan</Text>
      <Text style={styles.sub}>
        {days[selected].name}, {days[selected].date}
      </Text>

      <View style={styles.days}>
        {days.map((d, i) => (
          <TouchableOpacity key={d.date} style={[styles.day, selected === i && styles.dayOn]} onPress={() => setSelected(i)}>
            <Text style={selected === i ? styles.dayTextOn : styles.dayText}>{d.label}</Text>
            <Text style={selected === i ? styles.dayNumOn : styles.dayNum}>{d.day}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.addMeal} onPress={onAddMeal}>
        <Text style={styles.addMealText}>+ Add a new meal</Text>
      </TouchableOpacity>

      {loading && <ActivityIndicator size="large" color="#2e7d32" style={{ marginTop: 20 }} />}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {MEALTIMES.map((m) => {
        const items = dayPlans.filter((p) => p.mealType === m);
        return (
          <View key={m} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{cap(m)}</Text>
              <TouchableOpacity style={styles.plus} onPress={() => openPicker(m)}>
                <Text style={styles.plusText}>+</Text>
              </TouchableOpacity>
            </View>
            {items.length === 0 ? (
              <Text style={styles.empty}>Nothing planned</Text>
            ) : (
              items.map((p) => (
                <View key={p._id} style={styles.item}>
                  <Text style={styles.itemName}>{p.recipe ? p.recipe.name : 'Deleted recipe'}</Text>
                  <TouchableOpacity onPress={() => remove(p._id)}>
                    <Text style={styles.remove}>Remove</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        );
      })}

      <Modal visible={picker !== null} animationType="slide" onRequestClose={() => setPicker(null)}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
          <Text style={styles.title}>Choose a meal</Text>
          <Text style={styles.sub}>
            {picker ? cap(picker) : ''} on {days[selected].name}
          </Text>
          {recipes.map((r) => (
            <TouchableOpacity key={r._id} style={styles.pick} onPress={() => choose(r)}>
              <Text style={styles.itemName}>{r.name}</Text>
              <Text style={styles.empty}>{cap(r.category)}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.cancel} onPress={() => setPicker(null)}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </ScrollView>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#f5f6f8' },
  content: { padding: 20, paddingTop: 56, paddingBottom: 30 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#2e7d32' },
  sub: { color: '#555', marginBottom: 14, marginTop: 2 },
  days: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  day: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#2e7d32', backgroundColor: '#fff' },
  dayOn: { backgroundColor: '#2e7d32' },
  dayText: { color: '#2e7d32', fontWeight: '700' },
  dayTextOn: { color: '#fff', fontWeight: '700' },
  dayNum: { color: '#555', fontSize: 12, marginTop: 2 },
  dayNumOn: { color: '#fff', fontSize: 12, marginTop: 2 },
  addMeal: { borderWidth: 1, borderColor: '#2e7d32', borderRadius: 6, padding: 10, alignItems: 'center', marginBottom: 14, backgroundColor: '#fff' },
  addMealText: { color: '#2e7d32', fontWeight: '700', fontSize: 15 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 12, elevation: 1 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  cardTitle: { fontSize: 18, fontWeight: '600' },
  plus: { backgroundColor: '#2e7d32', width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  plusText: { color: '#fff', fontSize: 22, fontWeight: '700', marginTop: -2 },
  empty: { color: '#777' },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
  itemName: { fontSize: 16, color: '#222', fontWeight: '600' },
  remove: { color: '#c62828', fontWeight: '600' },
  pick: { backgroundColor: '#fff', borderRadius: 8, padding: 14, marginBottom: 10, elevation: 1 },
  cancel: { borderWidth: 1, borderColor: '#607d8b', borderRadius: 6, padding: 12, alignItems: 'center', marginTop: 8 },
  cancelText: { color: '#607d8b', fontWeight: '700' },
  error: { color: '#c62828', marginVertical: 8 },
});