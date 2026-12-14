import { useEffect, useState } from 'react';
import { ScrollView, Text, View, TouchableOpacity, Modal, ActivityIndicator, StyleSheet } from 'react-native';
import { request } from '../api';
import { weekDays, MEALTIMES, cap } from '../dates';

export default function FavoritesScreen({ token, onOpen }) {
  const days = weekDays();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [target, setTarget] = useState(null);
  const [dayIndex, setDayIndex] = useState(Math.max(0, days.findIndex((d) => d.isToday)));
  const [mealType, setMealType] = useState('dinner');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setItems(await request('/api/favorites', { token }));
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function remove(id) {
    setMessage('');
    try {
      await request(`/api/favorites/${id}`, { method: 'DELETE', token });
      setItems((list) => list.filter((r) => r._id !== id));
    } catch (e) {
      setError(e.message);
    }
  }

  async function addToPlan() {
    setBusy(true);
    try {
      await request('/api/mealplans', {
        method: 'POST',
        token,
        body: { date: days[dayIndex].date, mealType, recipe: target._id },
      });
      setMessage(`${target.name} added to ${days[dayIndex].name} ${mealType}`);
      setError('');
      setTarget(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Favorites</Text>
      <Text style={styles.sub}>Your saved meals</Text>

      {loading && <ActivityIndicator size="large" color="#2e7d32" style={{ marginTop: 20 }} />}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {message ? <Text style={styles.ok}>{message}</Text> : null}

      {!loading && !error && items.length === 0 && (
        <Text style={styles.empty}>No favorites yet. Tap Favorite on a meal to save it here.</Text>
      )}

      {items.map((r) => (
        <View key={r._id} style={styles.card}>
          <Text style={styles.name}>{r.name}</Text>
          <Text style={styles.meta}>{cap(r.category || '')}</Text>
          <View style={styles.buttons}>
            <TouchableOpacity style={styles.viewButton} onPress={() => onOpen(r._id)}>
              <Text style={styles.viewText}>View</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.planButton} onPress={() => setTarget(r)}>
              <Text style={styles.planText}>Add to Plan</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={() => remove(r._id)}>
            <Text style={styles.remove}>Remove from favorites</Text>
          </TouchableOpacity>
        </View>
      ))}

      <Modal visible={target !== null} transparent animationType="fade" onRequestClose={() => setTarget(null)}>
        <View style={styles.backdrop}>
          <View style={styles.modal}>
            <Text style={styles.cardTitle}>Add to plan</Text>
            <Text style={styles.meta}>{target ? target.name : ''}</Text>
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
            <TouchableOpacity style={styles.cancel} onPress={() => setTarget(null)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#f5f6f8' },
  content: { padding: 20, paddingTop: 60, paddingBottom: 30 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#2e7d32' },
  sub: { color: '#555', marginBottom: 14, marginTop: 2 },
  empty: { color: '#555', textAlign: 'center', marginTop: 30, fontSize: 16 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 12, elevation: 1 },
  name: { fontSize: 18, fontWeight: '600' },
  meta: { color: '#2e7d32', fontWeight: '600', marginTop: 2, marginBottom: 8 },
  buttons: { flexDirection: 'row', gap: 8 },
  viewButton: { flex: 1, backgroundColor: '#2e7d32', borderRadius: 6, padding: 10, alignItems: 'center' },
  viewText: { color: '#fff', fontWeight: '600' },
  planButton: { flex: 1, borderWidth: 1, borderColor: '#2e7d32', borderRadius: 6, padding: 10, alignItems: 'center' },
  planText: { color: '#2e7d32', fontWeight: '600' },
  remove: { color: '#c62828', textAlign: 'center', marginTop: 12, fontWeight: '600' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 20 },
  modal: { backgroundColor: '#fff', borderRadius: 10, padding: 18 },
  cardTitle: { fontSize: 20, fontWeight: '700' },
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
  cancel: { borderWidth: 1, borderColor: '#607d8b', borderRadius: 6, padding: 12, alignItems: 'center', marginTop: 8 },
  cancelText: { color: '#607d8b', fontWeight: '700' },
  ok: { color: '#2e7d32', fontWeight: '600', marginBottom: 8 },
  error: { color: '#c62828', marginVertical: 8 },
});