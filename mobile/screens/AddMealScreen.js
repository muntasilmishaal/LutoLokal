import { useState } from 'react';
import { ScrollView, Text, View, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { request } from '../api';
import { findTemplate } from '../mealTemplates';
import { cap } from '../dates';

const CATEGORIES = ['breakfast', 'lunch', 'dinner', 'snack'];
const blankRow = () => ({ name: '', quantity: '1', unit: '' });

export default function AddMealScreen({ token, onBack, onSaved }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('dinner');
  const [rows, setRows] = useState([]);
  const [instructions, setInstructions] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [favorite, setFavorite] = useState(true);

  function autofill() {
    setError('');
    const t = findTemplate(name);
    if (t) {
      setCategory(t.category);
      setRows(t.ingredients.map((i) => ({ name: i.name, quantity: String(i.quantity), unit: i.unit })));
      setInstructions(t.instructions);
      setNote('Ingredients filled in. You can change, add or remove any of them.');
    } else {
      if (rows.length === 0) setRows([blankRow()]);
      setNote('No ready list for this dish. Type the ingredients below.');
    }
  }

  function updateRow(index, field, value) {
    setRows((list) => list.map((r, i) => (i === index ? { ...r, [field]: value } : r)));
  }

  function removeRow(index) {
    setRows((list) => list.filter((_, i) => i !== index));
  }

  async function save() {
    setError('');
    if (!name.trim()) return setError('Enter the meal name');
    const ingredients = rows
      .filter((r) => r.name.trim())
      .map((r) => ({
        name: r.name.trim().toLowerCase(),
        quantity: Number(r.quantity) || 1,
        unit: r.unit.trim(),
      }));
    if (ingredients.length === 0) return setError('Add at least one ingredient');
    setBusy(true);
    try {
      const created = await request('/api/recipes/custom', {
        method: 'POST',
        token,
        body: { name: name.trim(), category, instructions, servings: 1, ingredients },
      });
      if (favorite && created && created._id) {
        try {
          await request(`/api/favorites/${created._id}`, { method: 'POST', token });
        } catch (e) {
          // The meal is saved even if adding it to favorites fails.
        }
      }
      onSaved();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <TouchableOpacity onPress={onBack}>
        <Text style={styles.back}>{'< Back'}</Text>
      </TouchableOpacity>
      <Text style={styles.title}>Add a Meal</Text>
      <Text style={styles.sub}>Type the meal name and the ingredients fill in for you.</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Meal name</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Fried Rice"
          value={name}
          onChangeText={setName}
          onEndEditing={() => {
            if (rows.length === 0 && name.trim()) autofill();
          }}
        />
        <TouchableOpacity style={styles.autoButton} onPress={autofill}>
          <Text style={styles.autoText}>Auto-fill ingredients</Text>
        </TouchableOpacity>
        {note ? <Text style={styles.note}>{note}</Text> : null}

        <Text style={styles.label}>Category</Text>
        <View style={styles.row}>
          {CATEGORIES.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.chip, category === c && styles.chipOn]}
              onPress={() => setCategory(c)}
            >
              <Text style={category === c ? styles.chipTextOn : styles.chipText}>{cap(c)}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ingredients</Text>
        {rows.length === 0 && <Text style={styles.empty}>None yet. Tap Auto-fill or add one below.</Text>}
        {rows.map((r, i) => (
          <View key={i} style={styles.ingRow}>
            <TextInput
              style={[styles.input, styles.ingName]}
              placeholder="name"
              autoCapitalize="none"
              value={r.name}
              onChangeText={(t) => updateRow(i, 'name', t)}
            />
            <TextInput
              style={[styles.input, styles.ingQty]}
              placeholder="qty"
              keyboardType="numeric"
              value={r.quantity}
              onChangeText={(t) => updateRow(i, 'quantity', t)}
            />
            <TextInput
              style={[styles.input, styles.ingUnit]}
              placeholder="unit"
              autoCapitalize="none"
              value={r.unit}
              onChangeText={(t) => updateRow(i, 'unit', t)}
            />
            <TouchableOpacity onPress={() => removeRow(i)}>
              <Text style={styles.remove}>x</Text>
            </TouchableOpacity>
          </View>
        ))}
        <TouchableOpacity style={styles.addRow} onPress={() => setRows((list) => [...list, blankRow()])}>
          <Text style={styles.addRowText}>+ Add ingredient</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Steps</Text>
        <TextInput
          style={[styles.input, styles.steps]}
          placeholder="Cooking steps (optional)"
          multiline
          value={instructions}
          onChangeText={setInstructions}
        />
      </View>

      <TouchableOpacity style={styles.favRow} onPress={() => setFavorite((f) => !f)}>
        <View style={[styles.box, favorite && styles.boxOn]}>
          <Text style={styles.tick}>{favorite ? '✓' : ''}</Text>
        </View>
        <Text style={styles.favText}>Add to my favorites</Text>
      </TouchableOpacity>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <TouchableOpacity style={styles.button} onPress={save} disabled={busy}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Save Meal</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#f5f6f8' },
  content: { padding: 20, paddingTop: 56, paddingBottom: 40 },
  back: { color: '#2e7d32', fontSize: 16, fontWeight: '600', marginBottom: 8 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#2e7d32' },
  sub: { color: '#555', marginBottom: 14, marginTop: 2 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 14, elevation: 1 },
  cardTitle: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  label: { fontWeight: '600', color: '#333', marginBottom: 6, marginTop: 4 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 10, fontSize: 16, marginBottom: 8 },
  autoButton: { backgroundColor: '#2e7d32', padding: 12, borderRadius: 6, alignItems: 'center', marginBottom: 8 },
  autoText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  note: { color: '#555', marginBottom: 10 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#2e7d32', borderRadius: 20, paddingVertical: 6, paddingHorizontal: 14 },
  chipOn: { backgroundColor: '#2e7d32' },
  chipText: { color: '#2e7d32', fontWeight: '600' },
  chipTextOn: { color: '#fff', fontWeight: '600' },
  empty: { color: '#777', marginBottom: 8 },
  ingRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ingName: { flex: 1 },
  ingQty: { width: 54 },
  ingUnit: { width: 66 },
  remove: { color: '#c62828', fontSize: 20, fontWeight: '700', paddingHorizontal: 6, marginBottom: 8 },
  addRow: { borderWidth: 1, borderColor: '#2e7d32', borderRadius: 6, padding: 10, alignItems: 'center', marginTop: 4 },
  addRowText: { color: '#2e7d32', fontWeight: '600' },
  steps: { minHeight: 90, textAlignVertical: 'top' },
  favRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  box: { width: 26, height: 26, borderWidth: 2, borderColor: '#2e7d32', borderRadius: 5, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  boxOn: { backgroundColor: '#2e7d32' },
  tick: { color: '#fff', fontWeight: '700' },
  favText: { fontSize: 16, color: '#222', fontWeight: '600' },
  error: { color: '#c62828', fontWeight: '600', marginBottom: 8 },
  button: { backgroundColor: '#2e7d32', padding: 16, borderRadius: 6, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});