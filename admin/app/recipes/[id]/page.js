'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import RecipeForm from '@/components/RecipeForm';

export default function EditRecipePage() {
  const { id } = useParams();
  const router = useRouter();
  const [recipe, setRecipe] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/api/recipes/${id}`)
      .then(setRecipe)
      .catch((err) => setError(err.message));
  }, [id]);

  async function handleUpdate(data) {
    await api(`/api/recipes/${id}`, { method: 'PUT', body: data });
    router.push('/recipes');
  }

  return (
    <main className="container narrow">
      <Link href="/recipes">&larr; Back</Link>
      <h1>Edit recipe</h1>
      {error && <p className="error">{error}</p>}
      {recipe && (
        <RecipeForm initial={recipe} onSubmit={handleUpdate} submitLabel="Update recipe" />
      )}
    </main>
  );
}
