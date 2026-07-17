// Each entry: Vietnamese name → English search term for USDA
export const vietnameseFoodMap: Record<string, string> = {
  // Proteins
  'thịt gà': 'chicken',
  'gà': 'chicken',
  'thịt bò': 'beef',
  'bò': 'beef',
  'thịt heo': 'pork',
  'heo': 'pork',
  'cá hồi': 'salmon',
  'cá ngừ': 'tuna',
  'cá': 'fish',
  'tôm': 'shrimp',
  'trứng': 'egg',
  'đậu': 'tofu',
  'đậu phụ' : 'tofu',

  // Carbs
  'cơm': 'white rice cooked',
  'cơm trắng': 'white rice cooked',
  'bún': 'rice noodles',
  'phở': 'pho noodles',
  'bánh mì': 'baguette bread',
  'mì': 'noodles',
  'khoai tây': 'potato',
  'khoai lang': 'sweet potato',

  // Vegetables
  'rau muống': 'water spinach',
  'cải xanh': 'bok choy',
  'bắp cải': 'cabbage',
  'cà chua': 'tomato',
  'dưa chuột': 'cucumber',
  'cà rốt': 'carrot',
  'hành': 'onion',
  'tỏi': 'garlic',
  'ớt': 'chili pepper',

  // Fruits
  'chuối': 'banana',
  'táo': 'apple',
  'cam': 'orange',
  'xoài': 'mango',
  'dứa': 'pineapple',
  'bưởi': 'grapefruit',
  'nho': 'grapes',
  'dâu': 'strawberry',
  'dưa hấu': 'watermelon',

  // Common dishes
  'phở bò': 'beef pho noodle soup',
  'bún bò': 'beef noodle soup',
  'cháo': 'rice porridge',
  'bánh cuốn': 'steamed rice roll',

  // Dairy & others
  'sữa': 'milk',
  'sữa chua': 'yogurt',
  'phô mai': 'cheese',
  'bơ': 'butter',
  'dầu ăn': 'cooking oil',
};

// Translates Vietnamese query to English
// Falls back to original query if no match found
export const translateToEnglish = (query: string): string => {
  const lower = query.toLowerCase().trim();

  // exact match first
  if (vietnameseFoodMap[lower]) {
    return vietnameseFoodMap[lower];
  }

  // partial match — check if query contains any Vietnamese key
  for (const [viet, english] of Object.entries(vietnameseFoodMap)) {
    if (lower.includes(viet)) {
      return english;
    }
  }

  // no match — return as is (might be English already)
  return query;
};