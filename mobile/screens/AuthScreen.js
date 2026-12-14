import { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { request } from '../api';

export default function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleLogin() {
    setError('');
    setInfo('');
    if (!email.trim() || !password) return setError('Enter your email and password');
    setBusy(true);
    try {
      const data = await request('/api/auth/login', {
        method: 'POST',
        body: { email: email.trim(), password },
      });
      setPassword('');
      await onAuth(data);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  async function handleRegister() {
    setError('');
    if (!name.trim() || !email.trim() || !password) return setError('Complete all fields');
    if (password.length < 6) return setError('Password must be at least 6 characters');
    if (password !== confirm) return setError('Passwords do not match');
    setBusy(true);
    try {
      await request('/api/auth/register', {
        method: 'POST',
        body: { name: name.trim(), email: email.trim(), password },
      });
      setPassword('');
      setConfirm('');
      setInfo('Account created. Please log in.');
      setMode('login');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const isRegister = mode === 'register';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>LutoLokal</Text>
      <Text style={styles.sub}>{isRegister ? 'Create your account' : 'Budget Meal Planner'}</Text>

      {isRegister && (
        <TextInput style={styles.input} placeholder="Full name" value={name} onChangeText={setName} />
      )}
      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      {isRegister && (
        <TextInput
          style={styles.input}
          placeholder="Confirm password"
          secureTextEntry
          value={confirm}
          onChangeText={setConfirm}
        />
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {info ? <Text style={styles.info}>{info}</Text> : null}

      <TouchableOpacity style={styles.button} onPress={isRegister ? handleRegister : handleLogin} disabled={busy}>
        {busy ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>{isRegister ? 'Register' : 'Login'}</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => {
          setError('');
          setInfo('');
          setMode(isRegister ? 'login' : 'register');
        }}
      >
        <Text style={styles.link}>
          {isRegister ? 'Already have an account? Login' : 'No account yet? Register'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#f5f6f8' },
  title: { fontSize: 32, fontWeight: 'bold', color: '#2e7d32', textAlign: 'center' },
  sub: { textAlign: 'center', color: '#555', marginBottom: 20, marginTop: 4 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 12, marginBottom: 12, fontSize: 16 },
  button: { backgroundColor: '#2e7d32', padding: 14, borderRadius: 6, alignItems: 'center', marginTop: 4 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  link: { color: '#2e7d32', textAlign: 'center', marginTop: 18, fontSize: 15 },
  error: { color: '#c62828', marginBottom: 8 },
  info: { color: '#2e7d32', marginBottom: 8 },
});
