import { useEffect, useState } from 'react';
import { ScrollView, Text, View, TextInput, TouchableOpacity, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { request } from '../api';
import { cap } from '../dates';

export default function AdminRecipesScreen({ token, onAdd, onEdit, onLogout }) {
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    try {
      setRecipes(await request('/api/recipes', { token }));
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

  function confirmDelete(recipe) {
    Alert.alert('Delete this recipe?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await request(`/api/recipes/${recipe._id}`, { method: 'DELETE', token });
            await load();
          } catch (e) {
            setError(e.message);
          }
        },
      },
    ]);
  }

  function confirmLogout() {
    Alert.alert('Logout', 'Do you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: onLogout },
    ]);
  }

  const shown = recipes.filter((r) => r.name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Admin: Recipes</Text>
        <Text style={styles.sub}>{recipes.length} recipe(s)</Text>

        <TouchableOpacity style={styles.addButton} onPress={onAdd}>
          <Text style={styles.buttonText}>+ Add Recipe</Text>
        </TouchableOpacity>

        <TextInput style={styles.input} placeholder="Search recipe" value={search} onChangeText={setSearch} />

        {loading && <ActivityIndicator size="large" color="#2e7d32" style={{ marginTop: 20 }} />}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {!loading && shown.length === 0 && <Text style={styles.empty}>No recipes found.</Text>}

        {shown.map((r) => (
          <View key={r._id} style={styles.card}>
            <Text style={styles.name}>{r.name}</Text>
            <Text style={styles.meta}>
              {cap(r.category)} | {r.ingredients.length} ingredient(s)
            </Text>
            <View style={styles.row}>
              <TouchableOpacity style={styles.editButton} onPress={() => onEdit(r)}>
                <Text style={styles.editText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.deleteButton} onPress={() => confirmDelete(r)}>
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.bottom}>
        <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f5f6f8' },
  scroll: { flex: 1 },
  content: { padding: 20, paddingTop: 60, paddingBottom: 20 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#2e7d32' },
  sub: { color: '#555', marginBottom: 14, marginTop: 2 },
  addButton: { backgroundColor: '#2e7d32', padding: 14, borderRadius: 6, alignItems: 'center', marginBottom: 12 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 10, fontSize: 16, marginBottom: 12 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginBottom: 12, elevation: 1 },
  name: { fontSize: 18, fontWeight: '600' },
  meta: { color: '#555', marginTop: 2, marginBottom: 10 },
  row: { flexDirection: 'row', gap: 8 },
  editButton: { flex: 1, borderWidth: 1, borderColor: '#2e7d32', borderRadius: 6, padding: 10, alignItems: 'center' },
  editText: { color: '#2e7d32', fontWeight: '600' },
  deleteButton: { flex: 1, borderWidth: 1, borderColor: '#c62828', borderRadius: 6, padding: 10, alignItems: 'center' },
  deleteText: { color: '#c62828', fontWeight: '600' },
  empty: { color: '#555', textAlign: 'center', marginTop: 20 },
  error: { color: '#c62828', marginVertical: 8 },
  bottom: { backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#ddd', padding: 12, paddingBottom: 30 },
  logoutButton: { borderWidth: 1, borderColor: '#607d8b', padding: 12, borderRadius: 6, alignItems: 'center' },
  logoutText: { color: '#607d8b', fontSize: 16, fontWeight: '600' },
});
