'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import RecipeForm from '@/components/RecipeForm';

export default function NewRecipePage() {
  const router = useRouter();

  async function handleCreate(data) {
    await api('/api/recipes', { method: 'POST', body: data });
    router.push('/recipes');
  }

  return (
    <main className="container narrow">
      <Link href="/recipes">&larr; Back</Link>
      <h1>Add recipe</h1>
      <RecipeForm onSubmit={handleCreate} submitLabel="Save recipe" />
    </main>
  );
}
