'use client';

import { Button } from '@/components/ui/button';

interface SpinButtonProps {
  filteredCount: number;
  isHost: boolean;
  isSpinning: boolean;
  onSpin: () => void;
}

const MIN_RESTAURANTS_FOR_SPIN = 2;

export function SpinButton({ filteredCount, isHost, isSpinning, onSpin }: SpinButtonProps) {
  const canSpin = filteredCount >= MIN_RESTAURANTS_FOR_SPIN && !isSpinning;
  const disabled = !canSpin;

  // 只有主持人可以操作轉盤
  if (!isHost) {
    return (
      <div className="text-center">
        <p className="text-sm text-muted-foreground">只有主持人可以操作轉盤</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Button
        data-testid="spin-btn"
        className="w-full"
        size="lg"
        disabled={disabled}
        onClick={onSpin}
      >
        {isSpinning ? '轉盤中...' : '開始轉盤'}
      </Button>
      {filteredCount < MIN_RESTAURANTS_FOR_SPIN && (
        <p className="text-center text-sm text-muted-foreground">
          至少需要 {MIN_RESTAURANTS_FOR_SPIN} 家餐廳才能轉盤
        </p>
      )}
    </div>
  );
}
