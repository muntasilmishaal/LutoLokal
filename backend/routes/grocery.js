const express = require('express');
const GroceryItem = require('../models/GroceryItem');
const Recipe = require('../models/Recipe');
const { protect } = require('../middleware/auth');

const router = express.Router();

// List items with the running total (price = what the user enters for that item)
router.get('/', protect, async (req, res) => {
  const items = await GroceryItem.find({ user: req.user.id }).sort({ checked: 1, name: 1 });
  const total = items.reduce((sum, i) => sum + (i.price || 0), 0);
  const budget = req.query.budget !== undefined ? Number(req.query.budget) : null;
  res.json({
    items,
    total,
    budget,
    remaining: budget !== null && !Number.isNaN(budget) ? budget - total : null,
  });
});

// body: { recipeIds: [...], have: ["rice","egg"] }  -> adds the missing ingredients
router.post('/generate', protect, async (req, res) => {
  try {
    const have = (req.body.have || []).map((s) => String(s).toLowerCase().trim());
    const recipes = await Recipe.find({ _id: { $in: req.body.recipeIds || [] } });

    for (const recipe of recipes) {
      for (const ing of recipe.ingredients) {
        if (have.includes(ing.name)) continue;
        const existing = await GroceryItem.findOne({
          user: req.user.id,
          name: ing.name,
          unit: ing.unit,
        });
        if (existing) {
          existing.quantity += ing.quantity;
          await existing.save();
        } else {
          await GroceryItem.create({
            user: req.user.id,
            name: ing.name,
            quantity: ing.quantity,
            unit: ing.unit,
          });
        }
      }
    }
    res.status(201).json({ message: 'Grocery list updated' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// body: { price, checked, quantity }
router.put('/:id', protect, async (req, res) => {
  try {
    const { price, checked, quantity } = req.body;
    const update = {};
    if (price !== undefined) update.price = Number(price);
    if (checked !== undefined) update.checked = Boolean(checked);
    if (quantity !== undefined) update.quantity = Number(quantity);

    const item = await GroceryItem.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      update,
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const item = await GroceryItem.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json({ message: 'Item removed' });
  } catch (err) {
    res.status(400).json({ message: 'Invalid id' });
  }
});

module.exports = router;