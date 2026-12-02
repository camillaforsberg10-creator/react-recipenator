import React, { useCallback, useState } from 'react';
import type { Ingredient, MealDetail } from '../types';
import {
  fetchMealById,
  fetchMealsByCategory,
  extractIngredients,
} from '../services/api';
import { CategorySelector } from './CategorySelector';
import { ShoppingList } from './ShoppingList';
import './RecipeGenerator.css';

interface RecipeGeneratorProps {
  selected: string;
  onCategoryChange: (category: string) => void;
  ingredients: Ingredient[];
  setIngredients: (ingredients: Ingredient[]) => void;
  shoppingList: Ingredient[];
  setShoppingList: (ingredients: Ingredient[]) => void;
}

export const RecipeGenerator: React.FC<RecipeGeneratorProps> = ({
  selected,
  onCategoryChange,
  ingredients,
  setIngredients,
  shoppingList,
  setShoppingList,
}) => {
  const [recipe, setRecipe] = useState<MealDetail | null>(null);
  const [recipeCategory, setRecipeCategory] = useState('');
  const [checkedIngredients, setCheckedIngredients] = useState<Set<string>>(new Set());
  const [showShoppingList, setShowShoppingList] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const handleCategoryChange = (category: string) => {
    onCategoryChange(category);
    setError('');
    setStatus(category ? 'Category updated.' : 'Choose a category.');
  };

  const generate = useCallback(async () => {
    if (!selected || isLoading) return;

    setIsLoading(true);
    setError('');
    setStatus('Finding a recipe...');

    try {
      const meals = await fetchMealsByCategory(selected);
      if (!meals.length) {
        setError(`No ${selected} recipes found. Choose another category.`);
        setStatus('');
        return;
      }

      const randomIndex = Math.floor(Math.random() * meals.length);
      const selectedMeal = meals[randomIndex];
      const detail = await fetchMealById(selectedMeal.idMeal);

      if (!detail) {
        setError('Could not load recipe. Try again.');
        setStatus('');
        return;
      }

      const nextIngredients = extractIngredients(detail);
      setRecipe(detail);
      setRecipeCategory(detail.strCategory?.trim() || selected);
      setIngredients(nextIngredients);
      setCheckedIngredients(new Set());
      setShoppingList([]);
      setShowShoppingList(false);
      setStatus('Recipe ready.');
    } catch (requestError) {
      console.error('Failed to generate recipe:', requestError);
      setError('Could not load recipes. Try again.');
      setStatus('');
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, selected, setIngredients, setShoppingList]);

  const generateShoppingList = useCallback(() => {
    const missingIngredients = ingredients.filter(
      (ingredient) => !checkedIngredients.has(ingredient.name),
    );
    setShoppingList(missingIngredients);
    setShowShoppingList(true);
    setStatus(
      missingIngredients.length
        ? `Shopping list updated: ${missingIngredients.length} ${missingIngredients.length === 1 ? 'item' : 'items'} to buy.`
        : 'Shopping list updated.',
    );
  }, [checkedIngredients, ingredients, setShoppingList]);

  const toggleIngredient = (name: string, checked: boolean) => {
    setCheckedIngredients((current) => {
      const next = new Set(current);
      if (checked) next.add(name);
      else next.delete(name);
      return next;
    });
  };

  return (
    <div className="recipe-generator">
      <section className="open-table-toolbar" aria-labelledby="open-picker-title">
        <div className="open-table-picker-copy">
          <h1 id="open-picker-title">What would you like to cook?</h1>
          <p className="open-table-picker-hint">Choose a category to get a recipe.</p>
        </div>
        <div className="open-table-picker-controls">
          <CategorySelector
            selected={selected}
            onCategoryChange={handleCategoryChange}
          />
          {recipe ? (
            <button
              className="button button-secondary generate-button"
              type="button"
              onClick={generate}
              disabled={!selected || isLoading}
            >
              {isLoading ? 'Finding a recipe...' : 'Try another recipe'}
            </button>
          ) : (
            <button
              className="button generate-button"
              type="button"
              onClick={generate}
              disabled={!selected || isLoading}
            >
              {isLoading ? 'Finding a recipe...' : 'Generate recipe'}
            </button>
          )}
        </div>
      </section>

      <p
        className={`notice open-table-status${error ? ' is-error' : ''}`}
        role={error ? 'alert' : 'status'}
        aria-live={error ? 'assertive' : 'polite'}
      >
        {error || status}
      </p>

      {recipe && (
        <article className="open-table-recipe" aria-labelledby="recipe-title">
          <section className="open-table-hero">
            <img className="recipe-image" src={recipe.strMealThumb} alt={recipe.strMeal} />
            <div className="open-table-copy">
              {recipeCategory && (
                <p className="recipe-category">
                  <span className="category-pill">{recipeCategory}</span>
                </p>
              )}
              <h2 id="recipe-title">{recipe.strMeal}</h2>
            </div>
          </section>

          <div className="recipe-content-layout">
            <div className="recipe-main-column">
              <section className="open-table-method" aria-labelledby="method-title">
                <h2 id="method-title">How to make it</h2>
                <p className="recipe-instructions">{recipe.strInstructions}</p>
              </section>
            </div>

            <aside className="recipe-sidebar" aria-label="Shopping list and recipe actions">
              <section className="open-table-pantry" aria-labelledby="pantry-title">
                <h2 id="pantry-title">What do you already have?</h2>
                <p className="open-table-section-hint">
                  Select what you have; the shopping list will include the rest.
                </p>
                <ul className="ingredient-list">
                  {ingredients.map((ingredient) => {
                    const id = `ingredient-${recipe.idMeal}-${ingredient.name.replace(/[^a-z0-9]+/gi, '-')}`;
                    return (
                      <li key={`${ingredient.name}-${ingredient.amount}`}>
                        <label className="ingredient-row" htmlFor={id}>
                          <input
                            id={id}
                            type="checkbox"
                            checked={checkedIngredients.has(ingredient.name)}
                            onChange={(event) => toggleIngredient(ingredient.name, event.target.checked)}
                          />
                          <span className="ingredient-name">{ingredient.name}</span>
                          <span className="ingredient-amount">{ingredient.amount}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </section>
              <div className="recipe-sidebar-heading">
                <h2>Shopping list</h2>
              </div>
              <ShoppingList
                shoppingList={shoppingList}
                onGenerate={generateShoppingList}
                showShoppingList={showShoppingList}
              />
            </aside>
          </div>
        </article>
      )}
    </div>
  );
};
