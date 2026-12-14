const express = require('express');
const MealPlan = require('../models/MealPlan');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/mealplans?from=2026-11-12&to=2026-11-18
router.get('/', protect, async (req, res) => {
  const filter = { user: req.user.id };
  if (req.query.from || req.query.to) {
    filter.date = {};
    if (req.query.from) filter.date.$gte = new Date(req.query.from);
    if (req.query.to) filter.date.$lte = new Date(req.query.to);
  }
  const plans = await MealPlan.find(filter).populate('recipe').sort({ date: 1 });
  res.json(plans);
});

// body: { date, mealType, recipe }
router.post('/', protect, async (req, res) => {
  try {
    const plan = await MealPlan.create({ ...req.body, user: req.user.id });
    res.status(201).json(await plan.populate('recipe'));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const plan = await MealPlan.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!plan) return res.status(404).json({ message: 'Meal plan not found' });
    res.json({ message: 'Removed from meal plan' });
  } catch (err) {
    res.status(400).json({ message: 'Invalid id' });
  }
});

module.exports = router;