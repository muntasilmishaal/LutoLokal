import { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { request } from './api';
import AuthScreen from './screens/AuthScreen';
import HomeScreen from './screens/HomeScreen';
import SetupScreen from './screens/SetupScreen';
import SuggestionsScreen from './screens/SuggestionsScreen';
import RecipeDetailsScreen from './screens/RecipeDetailsScreen';
import PlanScreen from './screens/PlanScreen';
import AddMealScreen from './screens/AddMealScreen';
import GroceryScreen from './screens/GroceryScreen';
import BudgetSummaryScreen from './screens/BudgetSummaryScreen';
import FavoritesScreen from './screens/FavoritesScreen';
import AdminRecipesScreen from './screens/AdminRecipesScreen';
import AdminRecipeFormScreen from './screens/AdminRecipeFormScreen';
import TabBar from './components/TabBar';

const emptyPlanner = { budget: 0, budgetType: 'daily', ingredients: [], prices: {}, checked: {} };
const userKey = (u) => `planner_${u._id || u.id}`;
const TABS = [
  { key: 'home', label: 'Home' },
  { key: 'plan', label: 'Plan' },
  { key: 'grocery', label: 'Grocery' },
  { key: 'favorites', label: 'Favorites' },
];

async function loadPlanner(u) {
  try {
    const raw = await SecureStore.getItemAsync(userKey(u));
    return raw ? { ...emptyPlanner, ...JSON.parse(raw) } : emptyPlanner;
  } catch (e) {
    return emptyPlanner;
  }
}

export default function App() {
  const [checking, setChecking] = useState(true);
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [planner, setPlanner] = useState(emptyPlanner);
  const [tab, setTab] = useState('home');
  const [stack, setStack] = useState([]);

  const push = (name, params = {}) => setStack((s) => [...s, { name, params }]);
  const pop = () => setStack((s) => s.slice(0, -1));

  useEffect(() => {
    (async () => {
      try {
        const saved = await SecureStore.getItemAsync('token');
        if (saved) {
          const me = await request('/api/auth/me', { token: saved });
          setPlanner(await loadPlanner(me));
          setToken(saved);
          setUser(me);
        }
      } catch (e) {
        if (/token|authorized/i.test(e.message)) {
          await SecureStore.deleteItemAsync('token');
        }
      } finally {
        setChecking(false);
      }
    })();
  }, []);

  async function handleAuth(data) {
    await SecureStore.setItemAsync('token', data.token);
    const p = await loadPlanner(data.user);
    setPlanner(p);
    setUser(data.user);
    setToken(data.token);
    setTab('home');
    setStack([]);
  }

  async function handleLogout() {
    await SecureStore.deleteItemAsync('token');
    setToken(null);
    setUser(null);
    setPlanner(emptyPlanner);
    setTab('home');
    setStack([]);
  }

  async function savePlanner(next) {
    setPlanner(next);
    try {
      await SecureStore.setItemAsync(userKey(user), JSON.stringify(next));
    } catch (e) {}
  }

  if (checking) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2e7d32" />
      </View>
    );
  }

  if (!token) {
    return <AuthScreen onAuth={handleAuth} />;
  }

  const top = stack[stack.length - 1];

  if (user?.role === 'admin') {
    if (top && top.name === 'adminForm') {
      return (
        <AdminRecipeFormScreen token={token} recipe={top.params.recipe} onDone={pop} onCancel={pop} />
      );
    }
    return (
      <AdminRecipesScreen
        token={token}
        onAdd={() => push('adminForm', { recipe: null })}
        onEdit={(recipe) => push('adminForm', { recipe })}
        onLogout={handleLogout}
      />
    );
  }

  if (top) {
    if (top.name === 'setup') {
      return (
        <SetupScreen
          mode={top.params.mode}
          planner={planner}
          onSavePlanner={savePlanner}
          onFind={() => push('suggestions')}
          onBack={pop}
        />
      );
    }
    if (top.name === 'suggestions') {
      return (
        <SuggestionsScreen
          token={token}
          planner={planner}
          onBack={pop}
          onOpen={(id) => push('recipe', { id })}
        />
      );
    }
    if (top.name === 'recipe') {
      return (
        <RecipeDetailsScreen
          token={token}
          recipeId={top.params.id}
          onBack={pop}
          onAdded={() => {
            setStack([]);
            setTab('plan');
          }}
        />
      );
    }
    if (top.name === 'addMeal') {
      return <AddMealScreen token={token} onBack={pop} onSaved={pop} />;
    }
    if (top.name === 'summary') {
      return (
        <BudgetSummaryScreen
          items={top.params.items}
          total={top.params.total}
          weekly={top.params.weekly}
          onBack={pop}
        />
      );
    }
  }

  return (
    <View style={styles.flex}>
      <View style={styles.flex}>
        {tab === 'home' && (
          <HomeScreen
            user={user}
            token={token}
            planner={planner}
            onSetBudget={() => push('setup', { mode: 'budget' })}
            onSetIngredients={() => push('setup', { mode: 'ingredients' })}
            onSuggest={() => push('suggestions')}
            onPlan={() => setTab('plan')}
            onLogout={handleLogout}
          />
        )}
        {tab === 'plan' && <PlanScreen token={token} onAddMeal={() => push('addMeal')} />}
        {tab === 'grocery' && (
          <GroceryScreen
            token={token}
            planner={planner}
            onSavePlanner={savePlanner}
            onCheck={(data) => push('summary', data)}
          />
        )}
        {tab === 'favorites' && (
          <FavoritesScreen token={token} onOpen={(id) => push('recipe', { id })} />
        )}
      </View>
      <TabBar tabs={TABS} active={tab} onChange={setTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f6f8' },
});
