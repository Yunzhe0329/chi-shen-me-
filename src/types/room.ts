import type { Category } from '@/lib/constants';

// 房間狀態
export type RoomStatus = 'waiting' | 'spinning' | 'decided';

// 房間
export interface Room {
  id: string;
  code: string;
  status: RoomStatus;
  result_id: string | null;
  created_at: string;
  expires_at: string;
}

// 參與者
export interface Participant {
  id: string;
  room_id: string;
  nickname: string;
  session_id: string;
  is_host: boolean;
  joined_at: string;
}

// 餐廳
export interface Restaurant {
  id: string;
  room_id: string;
  name: string;
  category: Category;
  added_by: string;
  created_at: string;
}

// 轉盤歷史
export interface SpinHistory {
  id: string;
  room_id: string;
  restaurant_id: string;
  spun_at: string;
}

// 帶關聯的房間資料
export interface RoomWithRelations extends Room {
  participants: Participant[];
  restaurants: Restaurant[];
}

// 帶新增者資訊的餐廳
export interface RestaurantWithAddedBy extends Restaurant {
  participant: Pick<Participant, 'nickname'>;
}
