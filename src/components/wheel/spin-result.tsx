'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CATEGORY_COLORS, type Category } from '@/lib/constants';
import type { Restaurant } from '@/types/room';

interface SpinResultProps {
  open: boolean;
  winner: Restaurant | null;
  onSpinAgain: () => void;
  onDecide: () => void;
}

export function SpinResult({ open, winner, onSpinAgain, onDecide }: SpinResultProps) {
  const [decided, setDecided] = useState(false);

  if (!winner) return null;

  const categoryColor = CATEGORY_COLORS[winner.category as Category] || CATEGORY_COLORS['其他'];

  const handleDecide = () => {
    setDecided(true);
    onDecide();
  };

  const handleSpinAgain = () => {
    setDecided(false);
    onSpinAgain();
  };

  return (
    <Dialog open={open}>
      <DialogContent
        data-testid="spin-result"
        data-decided={decided}
        className="sm:max-w-md"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="text-center text-xl">
            {decided ? '就這麼決定了！' : '轉盤結果'}
          </DialogTitle>
          <DialogDescription className="text-center">
            {decided ? '準備出發吧！' : '命運之輪選擇了...'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 py-6">
          <div data-testid="result-restaurant-name" className="text-3xl font-bold">
            {winner.name}
          </div>
          <Badge
            data-testid="result-restaurant-category"
            style={{ backgroundColor: categoryColor }}
            className="text-white"
          >
            {winner.category}
          </Badge>

          {decided && (
            <p className="mt-4 text-lg font-medium text-primary">今天就吃{winner.name}！</p>
          )}
        </div>

        {!decided && (
          <div className="flex gap-3">
            <Button
              data-testid="spin-again-btn"
              variant="outline"
              className="flex-1"
              onClick={handleSpinAgain}
            >
              再轉一次
            </Button>
            <Button data-testid="decide-btn" className="flex-1" onClick={handleDecide}>
              就決定是你了！
            </Button>
          </div>
        )}

        {decided && (
          <Button variant="outline" className="w-full" onClick={handleSpinAgain}>
            還是再轉一次好了...
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
