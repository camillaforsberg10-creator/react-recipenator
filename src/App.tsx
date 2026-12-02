import { useState } from 'react';
import { CategorySelector } from './components/CategorySelector';
import { RecipeGenerator } from './components/RecipeGenerator';
import type { Ingredient } from './types';
import './App.css';

function App() {
  const [selected, setSelected] = useState('');
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [shoppingList, setShoppingList] = useState<Ingredient[]>([]);

  return (
    <main>
      <h1>Foodnator</h1>
      <CategorySelector
        selected={selected}
        onCategoryChange={setSelected}
      />

      {selected && (
        <RecipeGenerator
          selected={selected}
          ingredients={ingredients}
          setIngredients={setIngredients}
          shoppingList={shoppingList}
          setShoppingList={setShoppingList}
        />
      )}
    </main>
  );
}

export default App;

