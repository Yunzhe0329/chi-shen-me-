'use client';

import { motion } from 'framer-motion';
import { calculateSegments, polarToCartesian } from '@/lib/wheel-math';
import { WHEEL_COLORS, WHEEL_SPIN_DURATION } from '@/lib/constants';
import type { Restaurant } from '@/types/room';

interface RouletteWheelProps {
  restaurants: Restaurant[];
  isSpinning: boolean;
  targetAngle: number;
  onSpinComplete?: () => void;
}

const WHEEL_SIZE = 300;
const WHEEL_CENTER = WHEEL_SIZE / 2;
const WHEEL_RADIUS = WHEEL_SIZE / 2 - 10;
const TEXT_RADIUS = WHEEL_RADIUS * 0.65;

export function RouletteWheel({
  restaurants,
  isSpinning,
  targetAngle,
  onSpinComplete,
}: RouletteWheelProps) {
  const segments = calculateSegments(restaurants, WHEEL_CENTER, WHEEL_CENTER, WHEEL_RADIUS);

  return (
    <div className="relative flex items-center justify-center">
      {/* 指針 */}
      <div className="absolute -top-2 z-10 flex flex-col items-center">
        <div className="h-0 w-0 border-l-[12px] border-r-[12px] border-t-[20px] border-l-transparent border-r-transparent border-t-primary" />
      </div>

      {/* 轉盤 */}
      <motion.svg
        data-testid="wheel"
        data-spinning={isSpinning}
        width={WHEEL_SIZE}
        height={WHEEL_SIZE}
        viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
        initial={{ rotate: 0 }}
        animate={{ rotate: targetAngle }}
        transition={{
          duration: WHEEL_SPIN_DURATION / 1000,
          ease: [0.2, 0.8, 0.3, 1],
        }}
        onAnimationComplete={() => {
          if (isSpinning && onSpinComplete) {
            onSpinComplete();
          }
        }}
        className="drop-shadow-lg"
      >
        {/* 外框 */}
        <circle
          cx={WHEEL_CENTER}
          cy={WHEEL_CENTER}
          r={WHEEL_RADIUS}
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth="4"
        />

        {/* 區塊 */}
        {segments.map((segment, index) => {
          const color = WHEEL_COLORS[index % WHEEL_COLORS.length];
          const textPosition = polarToCartesian(
            WHEEL_CENTER,
            WHEEL_CENTER,
            TEXT_RADIUS,
            segment.midAngle
          );

          // 計算文字旋轉角度，使文字朝外
          const textRotation = segment.midAngle;

          return (
            <g key={segment.item.id} data-testid="wheel-segment">
              <path d={segment.path} fill={color} stroke="white" strokeWidth="2" />
              <text
                x={textPosition.x}
                y={textPosition.y}
                fill="white"
                fontSize="12"
                fontWeight="bold"
                textAnchor="middle"
                dominantBaseline="middle"
                transform={`rotate(${textRotation}, ${textPosition.x}, ${textPosition.y})`}
                style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}
              >
                {segment.item.name.length > 6
                  ? segment.item.name.slice(0, 6) + '...'
                  : segment.item.name}
              </text>
            </g>
          );
        })}

        {/* 中心圓 */}
        <circle
          cx={WHEEL_CENTER}
          cy={WHEEL_CENTER}
          r={20}
          fill="white"
          stroke="hsl(var(--border))"
          strokeWidth="2"
        />
      </motion.svg>
    </div>
  );
}
