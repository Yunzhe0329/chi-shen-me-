// 轉盤開始事件
export interface SpinStartEvent {
  type: 'SPIN_START';
  payload: {
    winnerId: string;
    winnerName: string;
    winnerCategory: string;
    targetAngle: number;
    duration: number;
    timestamp: number;
  };
}

// 轉盤結果事件
export interface SpinResultEvent {
  type: 'SPIN_RESULT';
  payload: {
    winnerId: string;
    winnerName: string;
    winnerCategory: string;
  };
}

// 房間狀態變更事件
export interface RoomStatusEvent {
  type: 'ROOM_STATUS';
  payload: {
    status: 'waiting' | 'spinning' | 'decided';
  };
}

// 所有廣播事件類型
export type BroadcastEvent = SpinStartEvent | SpinResultEvent | RoomStatusEvent;

// Presence 追蹤資料
export interface PresencePayload {
  participantId: string;
  nickname: string;
  isHost: boolean;
  joinedAt: string;
}
