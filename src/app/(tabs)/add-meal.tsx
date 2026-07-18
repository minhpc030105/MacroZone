
import {
  calculateMacros,
  FoodItem,
  FoodPortion,
  getFoodPortions,
  searchFoods,
} from '@/services/foodApi';
import { addMeal } from '@/storage/meals';
import { colors, globalStyles } from '@/styles/global';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type Step = 'search' | 'amount';            // only those exact string values are allowed

export default function AddMealScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);

  const [portions, setPortions] = useState<FoodPortion[]>([]);
  const [portionsLoading, setPortionsLoading] = useState(false);
  const [selectedPortion, setSelectedPortion] = useState<FoodPortion | null>(null);
  const [quantity, setQuantity] = useState('');

  const [step, setStep] = useState<Step>('search');

  const macros =
    selectedFood && selectedPortion && quantity
      ? calculateMacros(selectedFood, selectedPortion.grams * Number(quantity))
      : null;

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    const foods = await searchFoods(query); // translation happens inside searchFoods
    setResults(foods);
    setLoading(false);
  };

  const handleSelectFood = async (food: FoodItem) => {
    setSelectedFood(food);
    setResults([]);
    setStep('amount');
    setPortionsLoading(true);

    const foodPortions = await getFoodPortions(food.fdcId);
    setPortions(foodPortions);
    setSelectedPortion(foodPortions[0]); // defaults to "Grams (custom)"
    setQuantity(foodPortions[0].label === 'Grams (custom)' ? '100' : '1');
    setPortionsLoading(false);
  };

  const handleConfirm = async () => {
    if (!selectedFood || !macros) return;

    await addMeal({
      name: selectedFood.description,
      calories: macros.calories,
      protein: macros.protein,
      carbs: macros.carbs,
      fat: macros.fat,
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.push('/');
  };

  const handleReset = () => {
    setQuery('');
    setResults([]);
    setSelectedFood(null);
    setPortions([]);
    setSelectedPortion(null);
    setQuantity('');
    setStep('search');
  };

  const handleSelectPortion = (portion: FoodPortion) => {
    setSelectedPortion(portion);
    setQuantity(portion.label === 'Grams (custom)' ? '100' : '1');
  };

  // STEP 1 — Search for food
  if (step === 'search') {
    return (
      <View style={globalStyles.container}>
        <Text style={globalStyles.title}>Add Meal</Text>

        <View style={styles.searchRow}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder='Search food (English or Vietnamese)'
            placeholderTextColor={colors.textSecondary}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
            <Text style={styles.searchBtnText}>Search</Text>
          </TouchableOpacity>
        </View>

        {loading && (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 20 }} />
        )}

        <FlatList
          data={results}
          keyExtractor={(item) => item.fdcId.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.resultItem}
              onPress={() => handleSelectFood(item)}
            >
              <Text style={styles.resultName}>{item.description}</Text>
              <Text style={styles.resultMacros}>
                {item.calories} cal • {item.protein}g P • {item.carbs}g C • {item.fat}g F
                {'  '}
                <Text style={styles.per100}>(per 100g)</Text>
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>
    );
  }

  // STEP 2 — Pick unit + amount
  return (
    <ScrollView style={globalStyles.container}>
      <Text style={globalStyles.title}>How much?</Text>
      <Text style={styles.selectedFood}>{selectedFood?.description}</Text>

      {portionsLoading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 20 }} />
      ) : (
        <>
          <Text style={styles.sectionLabel}>Unit</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.unitRow}>
              {portions.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.unitChip,
                    selectedPortion?.id === item.id && styles.unitChipActive,
                  ]}
                  onPress={() => handleSelectPortion(item)}
                >
                  <Text
                    style={[
                      styles.unitChipText,
                      selectedPortion?.id === item.id && styles.unitChipTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <Text style={styles.sectionLabel}>
            {selectedPortion?.label === 'Grams (custom)'
              ? 'Amount in grams'
              : `Quantity (${selectedPortion?.label})`}
          </Text>
          <TextInput
            style={styles.input}
            placeholder='e.g. 2'
            placeholderTextColor={colors.textSecondary}
            keyboardType='numeric'
            value={quantity}
            onChangeText={setQuantity}
          />

          {macros && (
            <View style={styles.macroPreview}>
              <Text style={styles.macroPreviewTitle}>Nutritional Info</Text>
              <Text style={styles.macroRow}>Calories: {macros.calories}</Text>
              <Text style={styles.macroRow}>Protein:  {macros.protein}g</Text>
              <Text style={styles.macroRow}>Carbs:    {macros.carbs}g</Text>
              <Text style={styles.macroRow}>Fat:      {macros.fat}g</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.button, !macros && styles.buttonDisabled]}
            onPress={handleConfirm}
            disabled={!macros}
          >
            <Text style={styles.buttonText}>Add Meal</Text>
          </TouchableOpacity>
        </>
      )}

      <TouchableOpacity style={styles.backBtn} onPress={handleReset}>
        <Text style={styles.backBtnText}>← Search Again</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  searchRow: { flexDirection: 'row', gap: 10, marginTop: 20 },
  input: {
    backgroundColor: colors.surface,
    color: colors.text,
    padding: 16,
    borderRadius: 10,
    fontSize: 16,
    marginTop: 8,
  },
  searchBtn: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 10,
    justifyContent: 'center',
    marginTop: 16,
  },
  searchBtnText: { color: colors.background, fontWeight: 'bold' },
  resultItem: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: 16,
    marginTop: 10,
  },
  resultName: { color: colors.text, fontSize: 15, fontWeight: '600' },
  resultMacros: { color: colors.textSecondary, fontSize: 13, marginTop: 4 },
  per100: { fontSize: 11, color: colors.textSecondary },
  selectedFood: {
    color: colors.textSecondary,
    fontSize: 14,
    marginTop: 8,
    marginBottom: 4,
  },
  sectionLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 20,
    marginBottom: 4,
  },
  unitRow: { flexDirection: 'row', gap: 8, paddingVertical: 4 },
  unitChip: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  unitChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.background,
  },
  unitChipText: { color: colors.textSecondary, fontSize: 13 },
  unitChipTextActive: { color: colors.primary },
  macroPreview: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: 16,
    marginTop: 20,
    gap: 6,
  },
  macroPreviewTitle: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  macroRow: { color: colors.text, fontSize: 15 },
  button: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonDisabled: { opacity: 0.4 },
  buttonText: { color: colors.background, fontSize: 16, fontWeight: 'bold' },
  backBtn: { marginTop: 16, alignItems: 'center', marginBottom: 40 },
  backBtnText: { color: colors.textSecondary, fontSize: 14 },
});
/*Search food
      ↓
Choose a food
      ↓
Load serving sizes
      ↓
Choose portion & quantity
      ↓
Calculate macros
      ↓
Save meal
      ↓
Return Home
*/