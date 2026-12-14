import { useState } from 'react';
import { ScrollView, Text, View, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { request } from '../api';
import { cap } from '../dates';

const CATEGORIES = ['breakfast', 'lunch', 'dinner', 'snack'];
const blank = () => ({ name: '', quantity: '1', unit: '' });

export default function AdminRecipeFormScreen({ token, recipe, onDone, onCancel }) {
  const editing = Boolean(recipe);
  const [name, setName] = useState(recipe?.name || '');
  const [category, setCategory] = useState(recipe?.category || 'dinner');
  const [servings, setServings] = useState(String(recipe?.servings || 1));
  const [instructions, setInstructions] = useState(recipe?.instructions || '');
  const [ingredients, setIngredients] = useState(
    recipe?.ingredients?.length
      ? recipe.ingredients.map((i) => ({ name: i.name, quantity: String(i.quantity), unit: i.unit || '' }))
      : [blank()]
  );
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function update(index, field, value) {
    setIngredients((list) => list.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  }

  function removeRow(index) {
    setIngredients((list) => (list.length > 1 ? list.filter((_, i) => i !== index) : list));
  }

  async function save() {
    setError('');
    const cleaned = ingredients
      .filter((i) => i.name.trim())
      .map((i) => ({ name: i.name.trim(), quantity: Number(i.quantity) || 1, unit: i.unit.trim() }));
    if (!name.trim() || cleaned.length === 0 || !instructions.trim()) {
      return setError('Complete all required fields');
    }
    setBusy(true);
    try {
      const body = {
        name: name.trim(),
        category,
        servings: Number(servings) || 1,
        instructions: instructions.trim(),
        ingredients: cleaned,
      };
      if (editing) {
        await request(`/api/recipes/${recipe._id}`, { method: 'PUT', token, body });
      } else {
        await request('/api/recipes', { method: 'POST', token, body });
      }
      onDone();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <TouchableOpacity onPress={onCancel}>
        <Text style={styles.back}>{'< Back'}</Text>
      </TouchableOpacity>
      <Text style={styles.title}>{editing ? 'Edit Recipe' : 'Add Recipe'}</Text>

      <Text style={styles.label}>Recipe name</Text>
      <TextInput style={styles.input} placeholder="Enter name" value={name} onChangeText={setName} />

      <Text style={styles.label}>Category</Text>
      <View style={styles.rowWrap}>
        {CATEGORIES.map((c) => (
          <TouchableOpacity key={c} style={[styles.chip, category === c && styles.chipOn]} onPress={() => setCategory(c)}>
            <Text style={category === c ? styles.chipTextOn : styles.chipText}>{cap(c)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Servings</Text>
      <TextInput style={styles.input} keyboardType="numeric" value={servings} onChangeText={setServings} />

      <Text style={styles.label}>Ingredients</Text>
      {ingredients.map((ing, i) => (
        <View key={i} style={styles.ingRow}>
          <TextInput
            style={[styles.input, styles.ingName]}
            placeholder="Name"
            autoCapitalize="none"
            value={ing.name}
            onChangeText={(v) => update(i, 'name', v)}
          />
          <TextInput
            style={[styles.input, styles.ingQty]}
            placeholder="Qty"
            keyboardType="decimal-pad"
            value={ing.quantity}
            onChangeText={(v) => update(i, 'quantity', v)}
          />
          <TextInput
            style={[styles.input, styles.ingUnit]}
            placeholder="Unit"
            autoCapitalize="none"
            value={ing.unit}
            onChangeText={(v) => update(i, 'unit', v)}
          />
          <TouchableOpacity style={styles.removeButton} onPress={() => removeRow(i)}>
            <Text style={styles.removeText}>X</Text>
          </TouchableOpacity>
        </View>
      ))}
      <TouchableOpacity style={styles.addRow} onPress={() => setIngredients([...ingredients, blank()])}>
        <Text style={styles.addRowText}>+ Add ingredient</Text>
      </TouchableOpacity>

      <Text style={styles.label}>Steps</Text>
      <TextInput
        style={[styles.input, styles.steps]}
        placeholder="Cooking steps"
        multiline
        value={instructions}
        onChangeText={setInstructions}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.rowWrap}>
        <TouchableOpacity style={styles.save} onPress={save} disabled={busy}>
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Save</Text>}
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancel} onPress={onCancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#f5f6f8' },
  content: { padding: 20, paddingTop: 60, paddingBottom: 60 },
  back: { color: '#2e7d32', fontSize: 16, fontWeight: '600', marginBottom: 8 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#2e7d32', marginBottom: 8 },
  label: { fontWeight: '700', marginTop: 10, marginBottom: 6, fontSize: 15 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 10, fontSize: 16 },
  steps: { minHeight: 110, textAlignVertical: 'top' },
  rowWrap: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: { borderWidth: 1, borderColor: '#2e7d32', borderRadius: 20, paddingVertical: 6, paddingHorizontal: 14 },
  chipOn: { backgroundColor: '#2e7d32' },
  chipText: { color: '#2e7d32', fontWeight: '600' },
  chipTextOn: { color: '#fff', fontWeight: '600' },
  ingRow: { flexDirection: 'row', gap: 6, marginBottom: 6, alignItems: 'center' },
  ingName: { flex: 3 },
  ingQty: { flex: 1.3 },
  ingUnit: { flex: 1.5 },
  removeButton: { backgroundColor: '#c62828', borderRadius: 6, paddingVertical: 11, paddingHorizontal: 12 },
  removeText: { color: '#fff', fontWeight: '700' },
  addRow: { borderWidth: 1, borderColor: '#607d8b', borderStyle: 'dashed', borderRadius: 6, padding: 10, alignItems: 'center', marginTop: 4 },
  addRowText: { color: '#607d8b', fontWeight: '600' },
  error: { color: '#c62828', marginVertical: 10 },
  save: { flex: 1, backgroundColor: '#2e7d32', padding: 14, borderRadius: 6, alignItems: 'center', marginTop: 14 },
  saveText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  cancel: { flex: 1, borderWidth: 1, borderColor: '#607d8b', padding: 14, borderRadius: 6, alignItems: 'center', marginTop: 14 },
  cancelText: { color: '#607d8b', fontSize: 16, fontWeight: '600' },
});
