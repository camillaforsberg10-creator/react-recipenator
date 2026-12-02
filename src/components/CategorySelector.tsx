import React, { useCallback, useEffect, useState } from 'react';
import type { Category } from '../types';
import { fetchCategories } from '../services/api';
import './CategorySelector.css';

interface CategorySelectorProps {
  selected: string;
  onCategoryChange: (category: string) => void;
}

const applyCategoryResult = (
  categories: Category[],
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>,
  setLoadError: React.Dispatch<React.SetStateAction<string>>,
) => {
  setCategories(categories);
  setLoadError(categories.length ? '' : 'No categories available.');
};

const reportCategoryError = (
  error: unknown,
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>,
  setLoadError: React.Dispatch<React.SetStateAction<string>>,
) => {
  console.error('Failed to load categories:', error);
  setCategories([]);
  setLoadError('Could not load categories.');
};

export const CategorySelector: React.FC<CategorySelectorProps> = ({
  selected,
  onCategoryChange,
}) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const cats = await fetchCategories();
      applyCategoryResult(cats, setCategories, setLoadError);
    } catch (error) {
      reportCategoryError(error, setCategories, setLoadError);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((cats) => {
        if (active) applyCategoryResult(cats, setCategories, setLoadError);
      })
      .catch((error: unknown) => {
        if (active) reportCategoryError(error, setCategories, setLoadError);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="field-wrap">
        <label className="field-label" htmlFor="categories">Meal category</label>
        <select className="category-select" id="categories" name="categories" disabled>
          <option value="">Loading...</option>
        </select>
      </div>
    );
  }

  return (
    <div className="field-wrap">
      <label className="field-label" htmlFor="categories">Meal category</label>
      {loadError ? (
        <>
          <select className="category-select" id="categories" name="categories" value="" disabled>
            <option value="">Unavailable</option>
          </select>
          <p className="category-error" role="alert">{loadError}</p>
          <button className="button button-secondary category-retry" type="button" onClick={loadCategories}>
            Retry
          </button>
        </>
      ) : (
        <select
          className="category-select"
          id="categories"
          name="categories"
          value={selected}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          <option value="">Choose a category</option>
          {categories.map((cat) => (
            <option key={cat.strCategory} value={cat.strCategory}>
              {cat.strCategory}
            </option>
          ))}
        </select>
      )}
    </div>
  );
};
