import { useState } from 'react';
import { ScrollView, Text, View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

export default function SetupScreen({ mode, planner, onSavePlanner, onFind, onBack }) {
  const [budgetText, setBudgetText] = useState(planner.budget ? String(planner.budget) : '');
  const [type, setType] = useState(planner.budgetType);
  const [ingredient, setIngredient] = useState('');
  const [budgetMsg, setBudgetMsg] = useState('');
  const [error, setError] = useState('');

  const perDay = planner.budgetType === 'weekly' ? planner.budget / 7 : planner.budget;
  const perWeek = planner.budgetType === 'weekly' ? planner.budget : planner.budget * 7;

  function saveBudget() {
    const amount = Number(budgetText);
    if (!amount || amount <= 0) {
      setBudgetMsg('Enter a valid amount');
      return;
    }
    onSavePlanner({ ...planner, budget: amount, budgetType: type });
    setBudgetMsg('Budget saved');
  }

  function addIngredient() {
    const names = ingredient
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (names.length === 0) return;
    const merged = [...planner.ingredients];
    names.forEach((n) => {
      if (!merged.includes(n)) merged.push(n);
    });
    onSavePlanner({ ...planner, ingredients: merged });
    setIngredient('');
    setError('');
  }

  function removeIngredient(name) {
    onSavePlanner({ ...planner, ingredients: planner.ingredients.filter((i) => i !== name) });
  }

  function handleFind() {
    if (!planner.budget || planner.budget <= 0) return setError('Set a budget first');
    if (planner.ingredients.length === 0) return setError('Add at least one ingredient');
    setError('');
    onFind();
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <TouchableOpacity onPress={onBack}>
        <Text style={styles.back}>{'< Back'}</Text>
      </TouchableOpacity>

      {mode === 'budget' && (
        <View>
          <Text style={styles.title}>Set Budget</Text>
          <View style={styles.card}>
            <Text style={styles.label}>Budget type</Text>
            <View style={styles.row}>
              {['daily', 'weekly'].map((t) => (
                <TouchableOpacity key={t} style={[styles.chip, type === t && styles.chipOn]} onPress={() => setType(t)}>
                  <Text style={type === t ? styles.chipTextOn : styles.chipText}>{t === 'daily' ? 'Daily' : 'Weekly'}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>Amount (P)</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter amount"
              keyboardType="numeric"
              value={budgetText}
              onChangeText={setBudgetText}
            />
            {planner.budget > 0 && (
              <Text style={styles.small}>
                Per day: P{perDay.toFixed(0)} | Per week: P{perWeek.toFixed(0)}
              </Text>
            )}
            {budgetMsg ? (
              <Text style={budgetMsg === 'Budget saved' ? styles.ok : styles.error}>{budgetMsg}</Text>
            ) : null}
            <TouchableOpacity style={styles.button} onPress={saveBudget}>
              <Text style={styles.buttonText}>Save Budget</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {mode === 'ingredients' && (
        <View>
          <Text style={styles.title}>My Ingredients</Text>

          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.grow]}
              placeholder="Ingredient name"
              autoCapitalize="none"
              value={ingredient}
              onChangeText={setIngredient}
              onSubmitEditing={addIngredient}
            />
            <TouchableOpacity style={styles.addButton} onPress={addIngredient}>
              <Text style={styles.buttonText}>Add</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.small}>Separate several with commas, like rice, egg. Use singular names.</Text>

          {planner.ingredients.length === 0 ? (
            <View style={styles.prompt}>
              <Text style={styles.promptText}>Add at least one ingredient you already have.</Text>
            </View>
          ) : (
            planner.ingredients.map((name) => (
              <View key={name} style={styles.ingRow}>
                <Text style={styles.ingName}>{name}</Text>
                <TouchableOpacity style={styles.xButton} onPress={() => removeIngredient(name)}>
                  <Text style={styles.xText}>x</Text>
                </TouchableOpacity>
              </View>
            ))
          )}

          {error ? <Text style={styles.error}>{error}</Text> : null}
          <TouchableOpacity style={[styles.button, styles.findButton]} onPress={handleFind}>
            <Text style={styles.buttonText}>Find Meals</Text>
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
  title: { fontSize: 26, fontWeight: 'bold', color: '#2e7d32', marginBottom: 14 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 16, elevation: 1 },
  label: { fontWeight: '600', color: '#333', marginBottom: 6, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#2e7d32', borderRadius: 20, paddingVertical: 6, paddingHorizontal: 18, marginBottom: 10 },
  chipOn: { backgroundColor: '#2e7d32' },
  chipText: { color: '#2e7d32', fontWeight: '600' },
  chipTextOn: { color: '#fff', fontWeight: '600' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 10, fontSize: 16, marginBottom: 10 },
  grow: { flex: 1 },
  addButton: { backgroundColor: '#2e7d32', paddingVertical: 12, paddingHorizontal: 22, borderRadius: 6, marginBottom: 10 },
  button: { backgroundColor: '#2e7d32', padding: 14, borderRadius: 6, alignItems: 'center' },
  findButton: { marginTop: 14 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  small: { color: '#555', marginBottom: 12 },
  ok: { color: '#2e7d32', fontWeight: '600', marginBottom: 8 },
  error: { color: '#c62828', marginTop: 10 },
  prompt: { borderWidth: 1, borderColor: '#999', borderStyle: 'dashed', borderRadius: 6, padding: 14, alignItems: 'center', backgroundColor: '#fff' },
  promptText: { color: '#555' },
  ingRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#ccc', borderRadius: 6, paddingVertical: 8, paddingLeft: 14, paddingRight: 8, marginBottom: 8 },
  ingName: { flex: 1, fontSize: 16, color: '#222' },
  xButton: { width: 34, height: 34, borderWidth: 1, borderColor: '#c62828', borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  xText: { color: '#c62828', fontSize: 18, fontWeight: '700' },
});