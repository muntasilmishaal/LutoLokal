import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function TabBar({ tabs, active, onChange }) {
  return (
    <View style={styles.bar}>
      {tabs.map((t) => (
        <TouchableOpacity key={t.key} style={styles.tab} onPress={() => onChange(t.key)}>
          <Text style={active === t.key ? styles.textOn : styles.text}>{t.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#ddd', paddingTop: 12, paddingBottom: 30 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 4 },
  text: { color: '#777', fontSize: 16, fontWeight: '600' },
  textOn: { color: '#2e7d32', fontSize: 16, fontWeight: '700' },
});
