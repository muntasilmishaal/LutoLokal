const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  const user = await User.findById(req.user.id).populate('favorites');
  res.json(user.favorites);
});

router.post('/:recipeId', protect, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user.id, { $addToSet: { favorites: req.params.recipeId } });
    res.status(201).json({ message: 'Added to favorites' });
  } catch (err) {
    res.status(400).json({ message: 'Invalid recipe id' });
  }
});

router.delete('/:recipeId', protect, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user.id, { $pull: { favorites: req.params.recipeId } });
    res.json({ message: 'Removed from favorites' });
  } catch (err) {
    res.status(400).json({ message: 'Invalid recipe id' });
  }
});

module.exports = router;