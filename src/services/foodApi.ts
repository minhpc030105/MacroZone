import { translateToEnglish } from '@/data/vietnameseFoods';

export type FoodItem = {
  fdcId: number;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type FoodPortion = {
  id: number;
  label: string;
  grams: number; // grams per ONE unit
};

export const searchFoods = async (query: string): Promise<FoodItem[]> => {
  try {
    const englishQuery = translateToEnglish(query);

    const params = new URLSearchParams({
      query: englishQuery,
      dataType: 'Foundation,SR Legacy',
      api_key: 'SbaEcBPedNvgC2y6QknRkZfWlyXflvRYiu2nMMRF',
      pageSize: '100',
    });

    const response = await fetch(`https://api.nal.usda.gov/fdc/v1/foods/search?${params}`);
    const data = await response.json();

    if (!response.ok || !Array.isArray(data.foods)) {
      console.error('Food search API error:', data);
      return [];
    }

    return data.foods.map((food: any) => {
      const nutrients = food.foodNutrients;
      const get = (name: string) =>
        nutrients.find((n: any) => n.nutrientName === name)?.value || 0;

      return {
        fdcId: food.fdcId,
        description: food.description,
        calories: get('Energy'),
        protein: get('Protein'),
        carbs: get('Carbohydrate, by difference'),
        fat: get('Total lipid (fat)'),
      };
    });
  } catch (error) {
    console.error('Food search failed:', error);
    return [];
  }
};

export const getFoodPortions = async (fdcId: number): Promise<FoodPortion[]> => {
  try {
    const response = await fetch(
      `https://api.nal.usda.gov/fdc/v1/food/${fdcId}?api_key=SbaEcBPedNvgC2y6QknRkZfWlyXflvRYiu2nMMRF`
    );
    const data = await response.json();                 //TypeScript
   
    const portions: FoodPortion[] = (data.foodPortions || [])         //not data.foods
      .filter((p: any) => p.gramWeight)
      .map((p: any) => {
        const unitName = p.measureUnit?.name?.toLowerCase();      //suppose exist, no $ would crash if
        const modifier = p.modifier ? `, ${p.modifier}` : '';    //'small' -> ', small'
        const label =
          unitName && unitName !== 'undetermined'
            ? `1 ${unitName}${modifier}`
            : `1 serving${modifier}`;
        return { id: p.id, label, grams: p.gramWeight / (p.amount || 1) };      //2 slice 60g -> 1 slice 30 g
      });

    return [{ id: -1, label: 'Grams (custom)', grams: 1 }, ...portions];
  } catch (error) {
    console.error('Fetching portions failed:', error);
    return [{ id: -1, label: 'Grams (custom)', grams: 1 }];
  }
};

export const calculateMacros = (food: FoodItem, totalGrams: number) => {
  const ratio = totalGrams / 100;
  return {
    calories: Math.round(food.calories * ratio),
    protein: Math.round(food.protein * ratio),
    carbs: Math.round(food.carbs * ratio),
    fat: Math.round(food.fat * ratio),
  };
};