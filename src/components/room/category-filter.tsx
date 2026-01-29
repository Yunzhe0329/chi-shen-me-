'use client';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CATEGORIES, CATEGORY_COLORS, type Category } from '@/lib/constants';

interface CategoryFilterProps {
  selectedCategories: Set<string>;
  availableCategories: Set<string>;
  onToggleCategory: (category: string) => void;
  onToggleAll: () => void;
}

export function CategoryFilter({
  selectedCategories,
  availableCategories,
  onToggleCategory,
  onToggleAll,
}: CategoryFilterProps) {
  const allSelected = CATEGORIES.every((cat) => selectedCategories.has(cat));

  return (
    <div data-testid="category-filter" className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-muted-foreground">分類篩選</h3>
        <Button data-testid="filter-toggle-all" variant="ghost" size="sm" onClick={onToggleAll}>
          {allSelected ? '全部取消' : '全部選取'}
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((category) => {
          const isSelected = selectedCategories.has(category);
          const hasRestaurants = availableCategories.has(category);
          const color = CATEGORY_COLORS[category as Category];

          return (
            <Badge
              key={category}
              data-testid={`filter-${category}`}
              data-selected={isSelected}
              variant={isSelected ? 'default' : 'outline'}
              className={`cursor-pointer transition-all ${!hasRestaurants ? 'opacity-50' : ''}`}
              style={
                isSelected
                  ? { backgroundColor: color, borderColor: color }
                  : { borderColor: color, color: color }
              }
              onClick={() => onToggleCategory(category)}
            >
              {category}
            </Badge>
          );
        })}
      </div>
    </div>
  );
}
