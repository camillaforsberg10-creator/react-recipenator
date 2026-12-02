import React from 'react';
import type { Ingredient } from '../types';
import './ShoppingList.css';

interface ShoppingListProps {
  shoppingList: Ingredient[];
  onGenerate: () => void;
  showShoppingList: boolean;
}

export const ShoppingList: React.FC<ShoppingListProps> = ({
  shoppingList,
  onGenerate,
  showShoppingList,
}) => {
  return (
    <div className="shopping-list">
      <button
        id="generoilista"
        className="button shopping-list-action"
        type="button"
        onClick={onGenerate}
      >
        {showShoppingList ? 'Update shopping list' : 'Make shopping list'}
      </button>

      {showShoppingList && (
        <section className="shopping-list-panel" aria-labelledby="shopping-list-title">
          <h3 id="shopping-list-title">Items to buy</h3>
          {shoppingList.length > 0 ? (
            <>
              <ul className="shopping-list-items">
                {shoppingList.map((product) => (
                  <li key={`${product.name}-${product.amount}`}>
                    <span>{product.name}</span>
                    {product.amount && <span className="ingredient-amount">{product.amount}</span>}
                  </li>
                ))}
              </ul>
              <p className="shopping-list-note">Email sharing is unavailable in this demo. You can copy the list.</p>
            </>
          ) : (
            <p className="shopping-list-empty">You already have everything you need. Time to cook.</p>
          )}
        </section>
      )}
    </div>
  );
};
