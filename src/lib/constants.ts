// 餐廳分類
export const CATEGORIES = [
  '日式',
  '中式',
  '美式',
  '韓式',
  '義式',
  '泰式',
  '東南亞',
  '甜點',
  '飲料',
  '小吃',
  '其他',
] as const;

export type Category = (typeof CATEGORIES)[number];

// 分類對應顏色 (用於轉盤)
export const CATEGORY_COLORS: Record<Category, string> = {
  日式: '#FF6B6B',
  中式: '#FFD93D',
  美式: '#6BCB77',
  韓式: '#4D96FF',
  義式: '#FF8C32',
  泰式: '#A66CFF',
  東南亞: '#00D9FF',
  甜點: '#FF6FD8',
  飲料: '#36CFC9',
  小吃: '#FFA940',
  其他: '#8C8C8C',
};

// 轉盤顏色調色盤 (循環使用)
export const WHEEL_COLORS = [
  '#FF6B6B',
  '#4ECDC4',
  '#45B7D1',
  '#96CEB4',
  '#FFEAA7',
  '#DDA0DD',
  '#98D8C8',
  '#F7DC6F',
  '#BB8FCE',
  '#85C1E9',
  '#F0B27A',
  '#82E0AA',
];

// 驗證相關常數
export const MAX_NICKNAME_LENGTH = 20;
export const MAX_RESTAURANT_NAME_LENGTH = 50;
export const ROOM_CODE_LENGTH = 6;

// 房間代碼允許字元 (排除易混淆字元 0, O, I, L, 1)
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

// 轉盤動畫設定
export const WHEEL_SPIN_DURATION = 5000; // 毫秒
export const WHEEL_MIN_ROTATIONS = 5;
export const WHEEL_MAX_ROTATIONS = 8;
