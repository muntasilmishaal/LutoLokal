'use client';
import { useState } from 'react';

const emptyIngredient = { name: '', quantity: 1, unit: '' };

export default function RecipeForm({ initial, onSubmit, submitLabel }) {
  const [name, setName] = useState(initial?.name || '');
  const [category, setCategory] = useState(initial?.category || 'dinner');
  const [servings, setServings] = useState(initial?.servings || 1);
  const [instructions, setInstructions] = useState(initial?.instructions || '');
  const [ingredients, setIngredients] = useState(
    initial?.ingredients?.length ? initial.ingredients : [{ ...emptyIngredient }]
  );
  const [error, setError] = useState('');

  function updateIngredient(index, field, value) {
    setIngredients((list) =>
      list.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  }

  function removeIngredient(index) {
    setIngredients((list) => list.filter((_, i) => i !== index));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const cleaned = ingredients
      .filter((i) => i.name.trim())
      .map((i) => ({
        name: i.name.trim(),
        quantity: Number(i.quantity) || 1,
        unit: i.unit.trim(),
      }));
    if (!name.trim()) return setError('Recipe name is required');
    if (cleaned.length === 0) return setError('Add at least one ingredient');

    try {
      await onSubmit({
        name: name.trim(),
        category,
        servings: Number(servings) || 1,
        instructions,
        ingredients: cleaned,
      });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card">
      <label>Recipe name</label>
      <input value={name} onChange={(e) => setName(e.target.value)} required />

      <div className="row">
        <div>
          <label>Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="dinner">Dinner</option>
            <option value="snack">Snack</option>
          </select>
        </div>
        <div>
          <label>Servings</label>
          <input type="number" min="1" value={servings} onChange={(e) => setServings(e.target.value)} />
        </div>
      </div>

      <label>Instructions</label>
      <textarea rows="4" value={instructions} onChange={(e) => setInstructions(e.target.value)} />

      <label>Ingredients</label>
      {ingredients.map((ing, i) => (
        <div className="row ingredient" key={i}>
          <input placeholder="Name" value={ing.name} onChange={(e) => updateIngredient(i, 'name', e.target.value)} />
          <input type="number" min="0" step="any" placeholder="Qty" value={ing.quantity} onChange={(e) => updateIngredient(i, 'quantity', e.target.value)} />
          <input placeholder="Unit" value={ing.unit} onChange={(e) => updateIngredient(i, 'unit', e.target.value)} />
          <button type="button" className="danger" onClick={() => removeIngredient(i)}>X</button>
        </div>
      ))}
      <button type="button" className="secondary" onClick={() => setIngredients([...ingredients, { ...emptyIngredient }])}>
        + Add ingredient
      </button>

      {error && <p className="error">{error}</p>}
      <button type="submit">{submitLabel}</button>
    </form>
  );
}
