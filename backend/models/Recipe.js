const mongoose = require('mongoose');

const recipeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, enum: ['breakfast', 'lunch', 'dinner', 'snack'], default: 'dinner' },
    instructions: { type: String, default: '' },
    servings: { type: Number, default: 1 },
    ingredients: [
      {
        name: { type: String, required: true, lowercase: true, trim: true },
        quantity: { type: Number, default: 1 },
        unit: { type: String, default: '' },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Recipe', recipeSchema);