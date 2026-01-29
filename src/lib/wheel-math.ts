import { WHEEL_MIN_ROTATIONS, WHEEL_MAX_ROTATIONS } from './constants';

/**
 * 計算每個區塊的角度
 */
export function calculateSegmentAngle(totalSegments: number): number {
  return 360 / totalSegments;
}

/**
 * 將極座標轉換為笛卡爾座標
 */
export function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number
): { x: number; y: number } {
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(angleRad),
    y: cy + radius * Math.sin(angleRad),
  };
}

/**
 * 產生 SVG 弧形路徑
 */
export function describeArc(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

  return [
    'M',
    cx,
    cy,
    'L',
    start.x,
    start.y,
    'A',
    radius,
    radius,
    0,
    largeArcFlag,
    0,
    end.x,
    end.y,
    'Z',
  ].join(' ');
}

/**
 * 計算轉盤的目標角度
 * @param winnerIndex 獲選者的索引
 * @param totalSegments 總區塊數
 * @returns 目標角度（包含多圈旋轉）
 */
export function calculateSpinTarget(
  winnerIndex: number,
  totalSegments: number
): { targetAngle: number; rotations: number } {
  const segmentAngle = calculateSegmentAngle(totalSegments);

  // 計算獲選區塊中心點相對於 12 點鐘方向的偏移角度
  const winnerMidAngle = winnerIndex * segmentAngle + segmentAngle / 2;

  // 為了讓指針指向該區塊，需要將該角度轉到 12 點鐘位置
  const offsetAngle = 360 - winnerMidAngle;

  // 隨機決定旋轉圈數
  const rotations =
    WHEEL_MIN_ROTATIONS +
    Math.floor(Math.random() * (WHEEL_MAX_ROTATIONS - WHEEL_MIN_ROTATIONS + 1));

  // 在區塊內加入隨機偏移（避免每次都指向正中心）
  const jitter = (Math.random() - 0.5) * segmentAngle * 0.6;

  const targetAngle = rotations * 360 + offsetAngle + jitter;

  return { targetAngle, rotations };
}

/**
 * 根據最終角度計算獲選者索引
 * @param finalAngle 轉盤停止時的角度
 * @param totalSegments 總區塊數
 * @returns 獲選者的索引
 */
export function getWinnerFromAngle(finalAngle: number, totalSegments: number): number {
  const segmentAngle = calculateSegmentAngle(totalSegments);
  // 正規化角度到 0-360
  const normalizedAngle = (360 - (finalAngle % 360) + 360) % 360;
  return Math.floor(normalizedAngle / segmentAngle) % totalSegments;
}

/**
 * 計算區塊資訊
 */
export function calculateSegments<T>(
  items: T[],
  cx: number,
  cy: number,
  radius: number
): Array<{
  item: T;
  index: number;
  startAngle: number;
  endAngle: number;
  midAngle: number;
  path: string;
}> {
  const segmentAngle = calculateSegmentAngle(items.length);

  return items.map((item, index) => {
    const startAngle = index * segmentAngle;
    const endAngle = (index + 1) * segmentAngle;
    const midAngle = startAngle + segmentAngle / 2;

    return {
      item,
      index,
      startAngle,
      endAngle,
      midAngle,
      path: describeArc(cx, cy, radius, startAngle, endAngle),
    };
  });
}
