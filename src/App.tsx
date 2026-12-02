import { useState } from 'react';
import { RecipeGenerator } from './components/RecipeGenerator';
import type { Ingredient } from './types';
import './App.css';

function App() {
  const [selected, setSelected] = useState('');
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [shoppingList, setShoppingList] = useState<Ingredient[]>([]);

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="/" aria-label="Foodnator home">
          <span className="brand-mark" aria-hidden="true">F</span>
          Foodnator
        </a>
      </header>
      <main className="page-shell">
        <RecipeGenerator
          selected={selected}
          onCategoryChange={setSelected}
          ingredients={ingredients}
          setIngredients={setIngredients}
          shoppingList={shoppingList}
          setShoppingList={setShoppingList}
        />
      </main>
    </div>
  );
}

export default App;

