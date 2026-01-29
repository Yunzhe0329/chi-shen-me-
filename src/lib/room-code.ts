import { customAlphabet } from 'nanoid';
import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from './constants';

const nanoid = customAlphabet(ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH);

/**
 * 產生 6 碼房間代碼
 * 使用 nanoid，排除容易混淆的字元 (0, O, I, L, 1)
 */
export function generateRoomCode(): string {
  return nanoid();
}

/**
 * 驗證房間代碼格式是否正確
 */
export function isValidRoomCode(code: string): boolean {
  if (code.length !== ROOM_CODE_LENGTH) {
    return false;
  }
  return [...code].every((c) => ROOM_CODE_ALPHABET.includes(c));
}
