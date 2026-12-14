const express = require('express');
const Recipe = require('../models/Recipe');
const { protect } = require('../middleware/auth');

const router = express.Router();

// body: { budget: 100, have: ["rice","egg"], prices: { "garlic": 5 } }
router.post('/', protect, async (req, res) => {
  try {
    const budget = Number(req.body.budget);
    if (Number.isNaN(budget) || budget < 0) {
      return res.status(400).json({ message: 'A valid budget is required' });
    }

    const have = (req.body.have || []).map((s) => String(s).toLowerCase().trim());
    const prices = {};
    for (const [name, value] of Object.entries(req.body.prices || {})) {
      prices[name.toLowerCase().trim()] = Number(value);
    }

    const recipes = await Recipe.find();

    const results = recipes
      .map((recipe) => {
        const total = recipe.ingredients.length;
        const missing = recipe.ingredients.filter((i) => !have.includes(i.name));
        const matched = total - missing.length;

        let estimatedCost = 0;
        const unpricedItems = [];
        missing.forEach((i) => {
          const price = prices[i.name];
          if (Number.isFinite(price)) estimatedCost += price;
          else unpricedItems.push(i.name);
        });

        return {
          recipeId: recipe._id,
          name: recipe.name,
          category: recipe.category,
          matchPercent: total ? Math.round((matched / total) * 100) : 0,
          missing: missing.map((i) => i.name),
          estimatedCost,
          unpricedItems,
        };
      })
      .filter((r) => r.estimatedCost <= budget)
      .sort((a, b) => b.matchPercent - a.matchPercent || a.estimatedCost - b.estimatedCost);

    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;