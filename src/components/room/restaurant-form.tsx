'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { addRestaurant } from '@/actions/add-restaurant';
import { CATEGORIES, MAX_RESTAURANT_NAME_LENGTH } from '@/lib/constants';

interface RestaurantFormProps {
  roomId: string;
  roomCode: string;
  participantId: string;
}

export function RestaurantForm({ roomId, roomCode, participantId }: RestaurantFormProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const result = await addRestaurant(roomId, roomCode, participantId, name, category);

    if (result.success) {
      setName('');
      // 保持分類選擇，方便連續新增同分類餐廳
    } else {
      setError(result.error || '發生未知錯誤');
    }

    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex gap-2">
        <Input
          data-testid="restaurant-name-input"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          placeholder="輸入餐廳名稱"
          maxLength={MAX_RESTAURANT_NAME_LENGTH}
          disabled={isSubmitting}
          className="flex-1"
        />
        <Select
          value={category}
          onValueChange={(value) => setCategory(value)}
          disabled={isSubmitting}
        >
          <SelectTrigger data-testid="category-select" className="w-28">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat} data-value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button data-testid="add-restaurant-btn" type="submit" disabled={isSubmitting}>
          {isSubmitting ? '新增中...' : '新增'}
        </Button>
      </div>
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
