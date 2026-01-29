import { describe, it, expect } from 'vitest';
import { generateRoomCode, isValidRoomCode } from '@/lib/room-code';
import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from '@/lib/constants';

describe('room-code', () => {
  describe('generateRoomCode', () => {
    it('should generate a code with correct length', () => {
      const code = generateRoomCode();
      expect(code).toHaveLength(ROOM_CODE_LENGTH);
    });

    it('should only use allowed characters', () => {
      const code = generateRoomCode();
      for (const char of code) {
        expect(ROOM_CODE_ALPHABET).toContain(char);
      }
    });

    it('should generate unique codes', () => {
      const codes = new Set<string>();
      for (let i = 0; i < 100; i++) {
        codes.add(generateRoomCode());
      }
      expect(codes.size).toBe(100);
    });

    it('should not contain confusing characters', () => {
      const confusingChars = ['0', 'O', '1', 'I', 'L'];
      for (let i = 0; i < 50; i++) {
        const code = generateRoomCode();
        for (const char of confusingChars) {
          expect(code).not.toContain(char);
        }
      }
    });
  });

  describe('isValidRoomCode', () => {
    it('should accept valid codes', () => {
      expect(isValidRoomCode('ABC234')).toBe(true);
      expect(isValidRoomCode('XYZ789')).toBe(true);
      expect(isValidRoomCode('HJKMNP')).toBe(true);
    });

    it('should reject codes with wrong length', () => {
      expect(isValidRoomCode('ABC')).toBe(false);
      expect(isValidRoomCode('ABC12345')).toBe(false);
      expect(isValidRoomCode('')).toBe(false);
    });

    it('should reject codes with invalid characters', () => {
      expect(isValidRoomCode('ABC10O')).toBe(false); // Contains 0 and O
      expect(isValidRoomCode('ABCI1L')).toBe(false); // Contains I, 1, L
      expect(isValidRoomCode('abc234')).toBe(false); // Lowercase
    });
  });
});
