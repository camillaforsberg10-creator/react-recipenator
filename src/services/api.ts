import type { Category, Meal, MealDetail, CategoriesResponse, ApiResponse, Ingredient } from '../types';

const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

export const fetchCategories = async (): Promise<Category[]> => {
  const response = await fetch(`${BASE_URL}/categories.php`);
  const data: CategoriesResponse = await response.json();
  return data.categories ?? [];
};

export const fetchMealsByCategory = async (category: string): Promise<Meal[]> => {
  const response = await fetch(`${BASE_URL}/filter.php?c=${encodeURIComponent(category)}`);
  const data: ApiResponse<Meal> = await response.json();
  return data.meals ?? [];
};

export const fetchMealById = async (id: string): Promise<MealDetail | null> => {
  const response = await fetch(`${BASE_URL}/lookup.php?i=${id}`);
  const data: ApiResponse<MealDetail> = await response.json();
  return data.meals?.[0] ?? null;
};

export const extractIngredients = (meal: MealDetail): Ingredient[] => {
  const ingredients: Ingredient[] = [];
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}` as keyof MealDetail];
    const measure = meal[`strMeasure${i}` as keyof MealDetail];
    if (!ingredient || ingredient.trim() === '') {
      continue;
    }
    ingredients.push({ name: ingredient, amount: measure ?? '' });
  }
  return ingredients;
};