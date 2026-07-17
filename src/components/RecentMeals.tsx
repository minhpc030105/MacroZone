import { Meal } from '@/storage/meals';
import { StyleSheet, Text, View } from 'react-native';
import MealItem from './MealItem';

type RecentMealsProps = {
  mealsRe: Meal[];
  onDelete: () => void;
};

export default function RecentMeals({ mealsRe, onDelete }: RecentMealsProps) {
  return (
    <View style={{ marginTop: 30 }}>
      <Text style={styles.sectionTitle}>Recent Meals</Text>
      {mealsRe.length === 0 ? (
        <Text style={styles.empty}>No meals logged yet.</Text>
      ) : (
        mealsRe.slice(0, 5).map((meal) => (
          <MealItem
            key={meal.id}
            id={meal.id}
            name={meal.name}
            calories={meal.calories}
            protein={meal.protein}
            carbs={meal.carbs}
            fat={meal.fat}
            onDelete={onDelete}
          />
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 16,
  },
  empty: {
    color: '#a0a0b0',
    fontSize: 14,
  },
});