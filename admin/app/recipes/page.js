'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, getToken } from '@/lib/api';

export default function RecipesPage() {
  const router = useRouter();
  const [recipes, setRecipes] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!getToken()) {
      router.replace('/');
      return;
    }
    api('/api/recipes')
      .then(setRecipes)
      .catch((err) => setError(err.message));
  }, [router]);

  async function handleDelete(id) {
    if (!confirm('Delete this recipe?')) return;
    try {
      await api(`/api/recipes/${id}`, { method: 'DELETE' });
      setRecipes((list) => list.filter((r) => r._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  function logout() {
    localStorage.removeItem('token');
    router.push('/');
  }

  return (
    <main className="container">
      <div className="topbar">
        <h1>Recipes</h1>
        <div>
          <Link href="/recipes/new" className="button">+ Add recipe</Link>
          <button className="secondary" onClick={logout}>Log out</button>
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      <table>
        <thead>
          <tr><th>Name</th><th>Category</th><th>Ingredients</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {recipes.map((r) => (
            <tr key={r._id}>
              <td>{r.name}</td>
              <td>{r.category}</td>
              <td>{r.ingredients.length}</td>
              <td>
                <Link href={`/recipes/${r._id}`} className="button small">Edit</Link>
                <button className="danger small" onClick={() => handleDelete(r._id)}>Delete</button>
              </td>
            </tr>
          ))}
          {recipes.length === 0 && (
            <tr><td colSpan="4">No recipes yet.</td></tr>
          )}
        </tbody>
      </table>
    </main>
  );
}
