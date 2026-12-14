const express = require('express');
const Recipe = require('../models/Recipe');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Any logged-in user: list and view recipes
router.get('/', protect, async (req, res) => {
  const recipes = await Recipe.find().sort({ name: 1 });
  res.json(recipes);
});

router.get('/:id', protect, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });
    res.json(recipe);
  } catch (err) {
    res.status(400).json({ message: 'Invalid recipe id' });
  }
});

// Any logged-in user: add their own meal from the mobile app
router.post('/custom', protect, async (req, res) => {
  try {
    const { name, category, instructions, servings, ingredients } = req.body;
    const cleanName = String(name || '').trim();
    if (!cleanName) return res.status(400).json({ message: 'Meal name is required' });

    const list = (Array.isArray(ingredients) ? ingredients : [])
      .filter((i) => i && String(i.name || '').trim())
      .map((i) => ({
        name: String(i.name).trim(),
        quantity: Number(i.quantity) || 1,
        unit: String(i.unit || '').trim(),
      }));
    if (list.length === 0) return res.status(400).json({ message: 'Add at least one ingredient' });

    const escaped = cleanName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const exists = await Recipe.findOne({ name: new RegExp(`^${escaped}$`, 'i') });
    if (exists) return res.status(400).json({ message: 'A meal with that name already exists' });

    const recipe = await Recipe.create({
      name: cleanName,
      category,
      instructions,
      servings,
      ingredients: list,
    });
    res.status(201).json(recipe);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Admin only: add, edit, delete
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const recipe = await Recipe.create(req.body);
    res.status(201).json(recipe);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const recipe = await Recipe.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });
    res.json(recipe);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const recipe = await Recipe.findByIdAndDelete(req.params.id);
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });
    res.json({ message: 'Recipe deleted' });
  } catch (err) {
    res.status(400).json({ message: 'Invalid recipe id' });
  }
});

module.exports = router;