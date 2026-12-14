require('dotenv').config();
const mongoose = require('mongoose');
const Recipe = require('./models/Recipe');

const recipes = [
  {
    name: 'Adobong Manok',
    category: 'dinner',
    servings: 4,
    instructions: 'Simmer chicken in soy sauce, vinegar, garlic and bay leaf until tender.',
    ingredients: [
      { name: 'chicken', quantity: 500, unit: 'g' },
      { name: 'soy sauce', quantity: 4, unit: 'tbsp' },
      { name: 'vinegar', quantity: 3, unit: 'tbsp' },
      { name: 'garlic', quantity: 5, unit: 'cloves' },
      { name: 'bay leaf', quantity: 2, unit: 'pcs' },
    ],
  },
  {
    name: 'Tortang Talong',
    category: 'lunch',
    servings: 2,
    instructions: 'Grill eggplant, peel, dip in beaten egg and pan-fry.',
    ingredients: [
      { name: 'eggplant', quantity: 2, unit: 'pcs' },
      { name: 'egg', quantity: 2, unit: 'pcs' },
      { name: 'cooking oil', quantity: 3, unit: 'tbsp' },
    ],
  },
  {
    name: 'Sinangag at Itlog',
    category: 'breakfast',
    servings: 2,
    instructions: 'Fry day-old rice with garlic, serve with fried egg.',
    ingredients: [
      { name: 'rice', quantity: 2, unit: 'cups' },
      { name: 'garlic', quantity: 4, unit: 'cloves' },
      { name: 'egg', quantity: 2, unit: 'pcs' },
      { name: 'cooking oil', quantity: 2, unit: 'tbsp' },
    ],
  },
  {
    name: 'Ginisang Monggo',
    category: 'dinner',
    servings: 4,
    instructions: 'Boil mung beans, saute garlic and onion, add beans and malunggay.',
    ingredients: [
      { name: 'mung beans', quantity: 1, unit: 'cup' },
      { name: 'garlic', quantity: 3, unit: 'cloves' },
      { name: 'onion', quantity: 1, unit: 'pcs' },
      { name: 'malunggay', quantity: 1, unit: 'cup' },
      { name: 'cooking oil', quantity: 2, unit: 'tbsp' },
    ],
  },
  {
    name: 'Fried Egg and Rice',
    category: 'breakfast',
    servings: 1,
    instructions: 'Fry an egg and serve over steamed rice.',
    ingredients: [
      { name: 'rice', quantity: 1, unit: 'cup' },
      { name: 'egg', quantity: 1, unit: 'pcs' },
      { name: 'cooking oil', quantity: 1, unit: 'tbsp' },
    ],
  },
];

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Recipe.deleteMany({});
    await Recipe.insertMany(recipes);
    console.log(`Seeded ${recipes.length} recipes`);
  } catch (err) {
    console.error('Seed error:', err.message);
  } finally {
    await mongoose.disconnect();
  }
})();