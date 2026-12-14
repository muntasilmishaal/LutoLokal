const mongoose = require('mongoose');

const groceryItemSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, lowercase: true, trim: true },
    quantity: { type: Number, default: 1 },
    unit: { type: String, default: '' },
    price: { type: Number, default: 0 },
    checked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('GroceryItem', groceryItemSchema);