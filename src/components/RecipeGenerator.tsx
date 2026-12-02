import React, { useCallback, useEffect, useState } from 'react';
import type { Ingredient, MealDetail } from '../types';
import {
  fetchMealById,
  fetchMealsByCategory,
  extractIngredients,
} from '../services/api';
import { ShoppingList } from './ShoppingList';
import './RecipeGenerator.css';

interface RecipeGeneratorProps {
  selected: string;
  ingredients: Ingredient[];
  setIngredients: (ingredients: Ingredient[]) => void;
  shoppingList: Ingredient[];
  setShoppingList: (ingredients: Ingredient[]) => void;
}

export const RecipeGenerator: React.FC<RecipeGeneratorProps> = ({
  selected,
  ingredients,
  setIngredients,
  shoppingList,
  setShoppingList,
}) => {
  const [showRecipe, setShowRecipe] = useState(false);
  const [recipe, setRecipe] = useState<MealDetail | null>(null);
  const [email, setEmail] = useState('');
  const [emailVisited, setEmailVisited] = useState(false);
  const [emailValid, setEmailValid] = useState(false);
  const [showShoppingList, setShowShoppingList] = useState(false);

  const validRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const updateEmail = useCallback((nextEmail: string) => {
    setEmail(nextEmail);
    setEmailValid(validRegex.test(nextEmail));
  }, []);

  const generate = useCallback(async () => {
    if (!selected) return;

    try {
      const meals = await fetchMealsByCategory(selected);
      if (!meals || meals.length === 0) return;

      const randomIndex = Math.floor(Math.random() * meals.length);
      const selectedMeal = meals[randomIndex];

      const detail = await fetchMealById(selectedMeal.idMeal);
      setRecipe(detail ?? null);
      setShowRecipe(true);

      const ingList = detail ? extractIngredients(detail) : [];
      setIngredients(ingList);
      setShoppingList([]);
      setShowShoppingList(false);
    } catch (error) {
      console.error('Failed to generate recipe:', error);
    }
  }, [selected, setIngredients, setShoppingList]);

  const generateShoppingList = useCallback(() => {
    const newShoppingList: Ingredient[] = [];
    ingredients.forEach((ing) => {
      const cb = document.getElementById(
        `ingredient_cb_${ing.name}`
      ) as HTMLInputElement | null;
      if (!cb || !cb.checked) {
        newShoppingList.push(ing);
      }
    });
    setShoppingList(newShoppingList);
    setShowShoppingList(true);
  }, [ingredients, setShoppingList]);

  const showConfirmation = useCallback(() => {
    alert('The shopping list has been sent successfully!');
    console.log(shoppingList);
  }, [shoppingList]);

  useEffect(() => {
    const button = document.getElementById('generoinappi');
    if (recipe && button) {
      button.scrollIntoView({ behavior: 'smooth' });
    }
  }, [recipe]);

  const disabled = !emailValid;

  if (!selected) {
    return null;
  }

  return (
    <main>
      <button id="generoinappi" onClick={generate}>
        Generate recipe
      </button>

      {showRecipe && recipe && (
        <>
          <h2 id="otsikko">Here is recipe</h2>
          <p id="ohjenimi">{recipe.strMeal}</p>
          <img
            id="meal"
            src={recipe.strMealThumb}
            alt={recipe.strMeal}
          />

          <div id="laatikot">
            <div id="laatikko1">
              <p className="teksti">Ingredients</p>
              <p className="teksti2">Click what you have in the fridge</p>
              {extractIngredients(recipe).map((ingredient) => (
                <div key={ingredient.name} className="ingredient-item">
                  <input
                    type="checkbox"
                    id={`ingredient_cb_${ingredient.name}`}
                  />
                  {ingredient.amount} {ingredient.name}
                </div>
              ))}
            </div>

            <div id="laatikko2">
              <p className="teksti">Instruction</p>
              <p className="ohje">{recipe.strInstructions}</p>
            </div>

            <ShoppingList
              shoppingList={shoppingList}
              email={email}
              emailVisited={emailVisited}
              emailValid={emailValid}
              disabled={disabled}
              onEmailChange={updateEmail}
              onEmailBlur={() => setEmailVisited(true)}
              onSend={showConfirmation}
              onGenerate={generateShoppingList}
              showShoppingList={showShoppingList}
            />
          </div>
        </>
      )}
    </main>
  );
};