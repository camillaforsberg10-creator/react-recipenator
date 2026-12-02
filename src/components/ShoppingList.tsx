import React from 'react';
import type { Ingredient } from '../types';
import './ShoppingList.css';

interface ShoppingListProps {
  shoppingList: Ingredient[];
  email: string;
  emailVisited: boolean;
  emailValid: boolean;
  disabled: boolean;
  onEmailChange: (email: string) => void;
  onEmailBlur: () => void;
  onSend: () => void;
  onGenerate: () => void;
  showShoppingList: boolean;
}

export const ShoppingList: React.FC<ShoppingListProps> = ({
  shoppingList,
  email,
  emailVisited,
  emailValid,
  disabled,
  onEmailChange,
  onEmailBlur,
  onSend,
  onGenerate,
  showShoppingList,
}) => {
  const errMessage = 'Kaikki kentät ovat pakollisia';

  if (!showShoppingList) {
    return (
      <div id="shoppinglist">
        <button id="generoilista" onClick={onGenerate}>
          Generate shoppinglist
        </button>
      </div>
    );
  }

  return (
    <div id="shoppinglist">
      <button id="generoilista" onClick={onGenerate}>
        Generate shoppinglist
      </button>
      {shoppingList.length > 0 && (
        <>
          {shoppingList.map((product) => (
            <p key={product.name} id="lista">
              {product.name} {product.amount}
            </p>
          ))}
          <input
            name="text1"
            value={email}
            type="text"
            onBlur={onEmailBlur}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder="Enter your email"
          />
          {emailVisited && !emailValid && (
            <p className="error-alert">{errMessage}</p>
          )}
          <button disabled={disabled} onClick={onSend}>
            Send shoppinglist
          </button>
        </>
      )}
    </div>
  );
};