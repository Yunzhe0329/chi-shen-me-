import { v4 as uuidv4 } from 'uuid';

const SESSION_KEY_PREFIX = 'chi-shen-me-session';

interface RoomSession {
  sessionId: string;
  participantId: string;
  nickname: string;
  isHost: boolean;
}

/**
 * 取得或建立 session ID
 */
export function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') {
    return uuidv4();
  }

  const key = `${SESSION_KEY_PREFIX}-id`;
  let sessionId = sessionStorage.getItem(key);

  if (!sessionId) {
    sessionId = uuidv4();
    sessionStorage.setItem(key, sessionId);
  }

  return sessionId;
}

/**
 * 取得特定房間的 session 資料
 */
export function getRoomSession(roomCode: string): RoomSession | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const key = `${SESSION_KEY_PREFIX}-room-${roomCode}`;
  const data = sessionStorage.getItem(key);

  if (!data) {
    return null;
  }

  try {
    return JSON.parse(data) as RoomSession;
  } catch {
    return null;
  }
}

/**
 * 儲存房間 session 資料
 */
export function setRoomSession(roomCode: string, session: RoomSession): void {
  if (typeof window === 'undefined') {
    return;
  }

  const key = `${SESSION_KEY_PREFIX}-room-${roomCode}`;
  sessionStorage.setItem(key, JSON.stringify(session));
}

/**
 * 清除房間 session 資料
 */
export function clearRoomSession(roomCode: string): void {
  if (typeof window === 'undefined') {
    return;
  }

  const key = `${SESSION_KEY_PREFIX}-room-${roomCode}`;
  sessionStorage.removeItem(key);
}
