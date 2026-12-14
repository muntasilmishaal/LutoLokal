// Ready-made ingredient lists for common Filipino dishes.
// Ingredient names match the names in phPrices.js so prices fill in too.
const TEMPLATES = [
  {
    keys: ['adobong manok', 'chicken adobo'],
    category: 'dinner',
    ingredients: [
      { name: 'chicken', quantity: 500, unit: 'g' },
      { name: 'soy sauce', quantity: 3, unit: 'tbsp' },
      { name: 'vinegar', quantity: 3, unit: 'tbsp' },
      { name: 'garlic', quantity: 5, unit: 'cloves' },
      { name: 'onion', quantity: 1, unit: 'pcs' },
      { name: 'pepper', quantity: 1, unit: 'tsp' },
      { name: 'cooking oil', quantity: 2, unit: 'tbsp' },
    ],
    instructions:
      'Saute garlic and onion in oil. Add the chicken, soy sauce, vinegar, pepper and 1 cup of water. Simmer for 30 to 40 minutes until tender.',
  },
  {
    keys: ['adobong baboy', 'pork adobo'],
    category: 'dinner',
    ingredients: [
      { name: 'pork', quantity: 500, unit: 'g' },
      { name: 'soy sauce', quantity: 3, unit: 'tbsp' },
      { name: 'vinegar', quantity: 3, unit: 'tbsp' },
      { name: 'garlic', quantity: 5, unit: 'cloves' },
      { name: 'onion', quantity: 1, unit: 'pcs' },
      { name: 'pepper', quantity: 1, unit: 'tsp' },
      { name: 'cooking oil', quantity: 2, unit: 'tbsp' },
    ],
    instructions:
      'Saute garlic and onion in oil. Add the pork, soy sauce, vinegar, pepper and 1 cup of water. Simmer for 40 to 50 minutes until tender.',
  },
  {
    keys: ['sinigang na baboy', 'sinigang'],
    category: 'dinner',
    ingredients: [
      { name: 'pork', quantity: 500, unit: 'g' },
      { name: 'tomato', quantity: 2, unit: 'pcs' },
      { name: 'onion', quantity: 1, unit: 'pcs' },
      { name: 'kangkong', quantity: 1, unit: 'cup' },
      { name: 'calamansi', quantity: 5, unit: 'pcs' },
      { name: 'salt', quantity: 1, unit: 'tsp' },
    ],
    instructions:
      'Boil the pork with onion and tomato until tender. Add salt and calamansi juice for the sour taste. Add the kangkong last and cook for 2 minutes.',
  },
  {
    keys: ['tinola'],
    category: 'dinner',
    ingredients: [
      { name: 'chicken', quantity: 500, unit: 'g' },
      { name: 'ginger', quantity: 2, unit: 'tbsp' },
      { name: 'garlic', quantity: 3, unit: 'cloves' },
      { name: 'onion', quantity: 1, unit: 'pcs' },
      { name: 'malunggay', quantity: 1, unit: 'cup' },
      { name: 'fish sauce', quantity: 1, unit: 'tbsp' },
      { name: 'cooking oil', quantity: 1, unit: 'tbsp' },
    ],
    instructions:
      'Saute ginger, garlic and onion in oil. Add the chicken and fish sauce, then 3 cups of water. Simmer for 30 minutes. Add the malunggay and cook for 2 minutes.',
  },
  {
    keys: ['sinangag', 'fried rice'],
    category: 'breakfast',
    ingredients: [
      { name: 'rice', quantity: 2, unit: 'cup' },
      { name: 'garlic', quantity: 4, unit: 'cloves' },
      { name: 'egg', quantity: 1, unit: 'pcs' },
      { name: 'cooking oil', quantity: 2, unit: 'tbsp' },
      { name: 'salt', quantity: 1, unit: 'tsp' },
    ],
    instructions:
      'Fry the garlic in oil until golden. Add the cold cooked rice and salt and stir for 3 minutes. Serve with a fried egg.',
  },
  {
    keys: ['tortang talong'],
    category: 'lunch',
    ingredients: [
      { name: 'talong', quantity: 2, unit: 'pcs' },
      { name: 'egg', quantity: 2, unit: 'pcs' },
      { name: 'cooking oil', quantity: 3, unit: 'tbsp' },
      { name: 'salt', quantity: 1, unit: 'tsp' },
    ],
    instructions:
      'Grill the eggplant and peel it. Flatten it, dip it in beaten egg with salt, and fry on both sides until golden.',
  },
  {
    keys: ['ginisang monggo', 'monggo'],
    category: 'lunch',
    ingredients: [
      { name: 'mung beans', quantity: 1, unit: 'cup' },
      { name: 'garlic', quantity: 3, unit: 'cloves' },
      { name: 'onion', quantity: 1, unit: 'pcs' },
      { name: 'tomato', quantity: 1, unit: 'pcs' },
      { name: 'malunggay', quantity: 1, unit: 'cup' },
      { name: 'cooking oil', quantity: 2, unit: 'tbsp' },
      { name: 'salt', quantity: 1, unit: 'tsp' },
    ],
    instructions:
      'Boil the mung beans until soft. Saute garlic, onion and tomato in oil, then add the beans and salt. Add the malunggay and cook for 2 minutes.',
  },
  {
    keys: ['pritong bangus', 'fried bangus', 'daing na bangus'],
    category: 'breakfast',
    ingredients: [
      { name: 'bangus', quantity: 1, unit: 'pcs' },
      { name: 'garlic', quantity: 4, unit: 'cloves' },
      { name: 'vinegar', quantity: 2, unit: 'tbsp' },
      { name: 'cooking oil', quantity: 4, unit: 'tbsp' },
      { name: 'salt', quantity: 1, unit: 'tsp' },
    ],
    instructions:
      'Marinate the bangus in vinegar, crushed garlic and salt for 30 minutes. Fry in hot oil until golden on both sides.',
  },
  {
    keys: ['pritong tilapia', 'fried tilapia'],
    category: 'lunch',
    ingredients: [
      { name: 'tilapia', quantity: 2, unit: 'pcs' },
      { name: 'cooking oil', quantity: 4, unit: 'tbsp' },
      { name: 'salt', quantity: 1, unit: 'tsp' },
    ],
    instructions: 'Rub the tilapia with salt. Fry in hot oil for 5 minutes on each side until crispy.',
  },
  {
    keys: ['nilagang baboy', 'nilaga'],
    category: 'dinner',
    ingredients: [
      { name: 'pork', quantity: 500, unit: 'g' },
      { name: 'potato', quantity: 2, unit: 'pcs' },
      { name: 'cabbage', quantity: 1, unit: 'cup' },
      { name: 'onion', quantity: 1, unit: 'pcs' },
      { name: 'pepper', quantity: 1, unit: 'tsp' },
      { name: 'salt', quantity: 1, unit: 'tsp' },
    ],
    instructions:
      'Boil the pork with onion and pepper for 1 hour until tender. Add the potato and cook for 15 minutes. Add the cabbage and salt, then cook for 3 minutes.',
  },
  {
    keys: ['lugaw'],
    category: 'breakfast',
    ingredients: [
      { name: 'rice', quantity: 1, unit: 'cup' },
      { name: 'chicken', quantity: 250, unit: 'g' },
      { name: 'ginger', quantity: 2, unit: 'tbsp' },
      { name: 'garlic', quantity: 3, unit: 'cloves' },
      { name: 'onion', quantity: 1, unit: 'pcs' },
      { name: 'egg', quantity: 1, unit: 'pcs' },
      { name: 'fish sauce', quantity: 1, unit: 'tbsp' },
      { name: 'salt', quantity: 1, unit: 'tsp' },
    ],
    instructions:
      'Saute ginger, garlic and onion. Add the chicken, rice and 5 cups of water. Simmer for 40 minutes, stirring often. Season with fish sauce and salt and top with a boiled egg.',
  },
  {
    keys: ['ginisang sitaw', 'sitaw'],
    category: 'lunch',
    ingredients: [
      { name: 'sitaw', quantity: 1, unit: 'cup' },
      { name: 'pork', quantity: 150, unit: 'g' },
      { name: 'garlic', quantity: 3, unit: 'cloves' },
      { name: 'onion', quantity: 1, unit: 'pcs' },
      { name: 'tomato', quantity: 1, unit: 'pcs' },
      { name: 'cooking oil', quantity: 2, unit: 'tbsp' },
      { name: 'soy sauce', quantity: 1, unit: 'tbsp' },
    ],
    instructions:
      'Saute garlic, onion and tomato in oil. Add the pork and cook until browned. Add the sitaw and soy sauce and cook for 5 minutes.',
  },
  {
    keys: ['ginisang ampalaya', 'ampalaya'],
    category: 'lunch',
    ingredients: [
      { name: 'ampalaya', quantity: 1, unit: 'pcs' },
      { name: 'egg', quantity: 2, unit: 'pcs' },
      { name: 'garlic', quantity: 3, unit: 'cloves' },
      { name: 'onion', quantity: 1, unit: 'pcs' },
      { name: 'tomato', quantity: 1, unit: 'pcs' },
      { name: 'cooking oil', quantity: 2, unit: 'tbsp' },
      { name: 'salt', quantity: 1, unit: 'tsp' },
    ],
    instructions:
      'Saute garlic, onion and tomato in oil. Add the sliced ampalaya and salt and cook for 5 minutes. Pour in the beaten eggs and stir until cooked.',
  },
  {
    keys: ['tortang itlog', 'scrambled egg'],
    category: 'breakfast',
    ingredients: [
      { name: 'egg', quantity: 3, unit: 'pcs' },
      { name: 'onion', quantity: 1, unit: 'pcs' },
      { name: 'tomato', quantity: 1, unit: 'pcs' },
      { name: 'cooking oil', quantity: 2, unit: 'tbsp' },
      { name: 'salt', quantity: 0.5, unit: 'tsp' },
    ],
    instructions: 'Saute onion and tomato in oil. Pour in the beaten eggs with salt and cook until set.',
  },
  {
    keys: ['corned beef'],
    category: 'breakfast',
    ingredients: [
      { name: 'corned beef', quantity: 1, unit: 'pcs' },
      { name: 'onion', quantity: 1, unit: 'pcs' },
      { name: 'garlic', quantity: 3, unit: 'cloves' },
      { name: 'potato', quantity: 1, unit: 'pcs' },
      { name: 'cooking oil', quantity: 1, unit: 'tbsp' },
    ],
    instructions:
      'Saute garlic and onion in oil. Add the diced potato and cook until soft. Add the corned beef and cook for 3 minutes.',
  },
];

// Returns the best matching template for a typed meal name, or null.
export function findTemplate(typed) {
  const text = String(typed || '').toLowerCase().trim();
  if (!text) return null;
  let best = null;
  let bestLength = 0;
  TEMPLATES.forEach((t) => {
    t.keys.forEach((k) => {
      if (text.includes(k) && k.length > bestLength) {
        best = t;
        bestLength = k.length;
      }
    });
  });
  return best;
}