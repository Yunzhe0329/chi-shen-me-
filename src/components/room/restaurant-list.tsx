'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { removeRestaurant } from '@/actions/remove-restaurant';
import { CATEGORY_COLORS, type Category } from '@/lib/constants';
import type { Restaurant } from '@/types/room';

interface RestaurantListProps {
  restaurants: Restaurant[];
  roomCode: string;
  currentParticipantId: string;
}

export function RestaurantList({
  restaurants,
  roomCode,
  currentParticipantId,
}: RestaurantListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (restaurantId: string) => {
    setDeletingId(restaurantId);
    await removeRestaurant(restaurantId, roomCode, currentParticipantId);
    setDeletingId(null);
  };

  if (restaurants.length === 0) {
    return <p className="py-8 text-center text-muted-foreground">還沒有餐廳，快來新增吧！</p>;
  }

  return (
    <div data-testid="restaurant-list" className="space-y-2">
      {restaurants.map((restaurant) => {
        const isOwner = restaurant.added_by === currentParticipantId;
        const isDeleting = deletingId === restaurant.id;
        const categoryColor =
          CATEGORY_COLORS[restaurant.category as Category] || CATEGORY_COLORS['其他'];

        return (
          <div
            key={restaurant.id}
            data-testid="restaurant-item"
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3"
          >
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              <span className="truncate font-medium">{restaurant.name}</span>
              <Badge
                variant="secondary"
                className="shrink-0"
                style={{ backgroundColor: `${categoryColor}20`, color: categoryColor }}
              >
                {restaurant.category}
              </Badge>
            </div>
            {isOwner && (
              <Button
                data-testid="delete-btn"
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(restaurant.id)}
                disabled={isDeleting}
                className="shrink-0 text-destructive hover:text-destructive"
              >
                {isDeleting ? '刪除中...' : '刪除'}
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}
