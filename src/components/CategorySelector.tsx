import React, { useEffect, useState } from 'react';
import type { Category } from '../types';
import { fetchCategories } from '../services/api';
import './CategorySelector.css';

interface CategorySelectorProps {
  selected: string;
  onCategoryChange: (category: string) => void;
}

export const CategorySelector: React.FC<CategorySelectorProps> = ({
  selected,
  onCategoryChange,
}) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCategories = async () => {
      setLoading(true);
      try {
        const cats = await fetchCategories();
        setCategories(cats);
      } catch (error) {
        console.error('Failed to load categories:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  if (loading) {
    return (
      <div className="dropdown">
        <label htmlFor="categories">Choose categorie:</label>
        <select id="categories" name="categories" disabled>
          <option value="">Loading categories...</option>
        </select>
      </div>
    );
  }

  return (
    <div className="dropdown">
      <label htmlFor="categories">Choose categorie:</label>
      <select
        id="categories"
        name="categories"
        value={selected}
        onChange={(e) => onCategoryChange(e.target.value)}
      >
        <option value="">-- Select a category --</option>
        {categories.map((cat) => (
          <option key={cat.strCategory} value={cat.strCategory}>
            {cat.strCategory}
          </option>
        ))}
      </select>
    </div>
  );
};