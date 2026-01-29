'use client';

import { useState, useMemo, useCallback } from 'react';
import { CATEGORIES } from '@/lib/constants';
import type { Restaurant } from '@/types/room';

export function useCategoryFilter(restaurants: Restaurant[]) {
  // 預設全部分類都被選取
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(
    () => new Set(CATEGORIES)
  );

  // 取得有餐廳的分類
  const availableCategories = useMemo(() => {
    const categories = new Set<string>();
    restaurants.forEach((r) => categories.add(r.category));
    return categories;
  }, [restaurants]);

  // 篩選後的餐廳
  const filteredRestaurants = useMemo(() => {
    return restaurants.filter((r) => selectedCategories.has(r.category));
  }, [restaurants, selectedCategories]);

  // 切換單一分類
  const toggleCategory = useCallback((category: string) => {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  }, []);

  // 全選/全不選
  const toggleAll = useCallback(() => {
    setSelectedCategories((prev) => {
      const allSelected = CATEGORIES.every((cat) => prev.has(cat));
      if (allSelected) {
        return new Set();
      } else {
        return new Set(CATEGORIES);
      }
    });
  }, []);

  return {
    selectedCategories,
    availableCategories,
    filteredRestaurants,
    toggleCategory,
    toggleAll,
  };
}
