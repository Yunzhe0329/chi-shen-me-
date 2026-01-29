import { describe, it, expect } from 'vitest';
import {
  calculateSegmentAngle,
  polarToCartesian,
  describeArc,
  calculateSpinTarget,
  getWinnerFromAngle,
  calculateSegments,
} from '@/lib/wheel-math';

describe('wheel-math', () => {
  describe('calculateSegmentAngle', () => {
    it('should divide 360 degrees evenly', () => {
      expect(calculateSegmentAngle(4)).toBe(90);
      expect(calculateSegmentAngle(6)).toBe(60);
      expect(calculateSegmentAngle(12)).toBe(30);
      expect(calculateSegmentAngle(2)).toBe(180);
    });

    it('should handle odd numbers', () => {
      expect(calculateSegmentAngle(3)).toBe(120);
      expect(calculateSegmentAngle(5)).toBe(72);
    });
  });

  describe('polarToCartesian', () => {
    it('should convert 0 degrees to top position', () => {
      const result = polarToCartesian(100, 100, 50, 0);
      expect(result.x).toBeCloseTo(100);
      expect(result.y).toBeCloseTo(50);
    });

    it('should convert 90 degrees to right position', () => {
      const result = polarToCartesian(100, 100, 50, 90);
      expect(result.x).toBeCloseTo(150);
      expect(result.y).toBeCloseTo(100);
    });

    it('should convert 180 degrees to bottom position', () => {
      const result = polarToCartesian(100, 100, 50, 180);
      expect(result.x).toBeCloseTo(100);
      expect(result.y).toBeCloseTo(150);
    });

    it('should convert 270 degrees to left position', () => {
      const result = polarToCartesian(100, 100, 50, 270);
      expect(result.x).toBeCloseTo(50);
      expect(result.y).toBeCloseTo(100);
    });
  });

  describe('describeArc', () => {
    it('should generate a valid SVG path', () => {
      const path = describeArc(100, 100, 80, 0, 90);
      expect(path).toContain('M');
      expect(path).toContain('L');
      expect(path).toContain('A');
      expect(path).toContain('Z');
    });

    it('should start from center', () => {
      const path = describeArc(100, 100, 80, 0, 90);
      expect(path).toMatch(/^M 100 100/);
    });
  });

  describe('calculateSpinTarget', () => {
    it('should return a target angle with multiple rotations', () => {
      const { targetAngle, rotations } = calculateSpinTarget(0, 4);
      expect(targetAngle).toBeGreaterThan(360 * 5);
      expect(rotations).toBeGreaterThanOrEqual(5);
      expect(rotations).toBeLessThanOrEqual(8);
    });

    it('should produce different results on multiple calls', () => {
      const angles = new Set<number>();
      for (let i = 0; i < 10; i++) {
        const { targetAngle } = calculateSpinTarget(0, 4);
        angles.add(Math.round(targetAngle));
      }
      // Should have some variation due to jitter and rotation count
      expect(angles.size).toBeGreaterThan(1);
    });
  });

  describe('getWinnerFromAngle', () => {
    it('should return correct winner index for simple cases', () => {
      // With 4 segments (90 degrees each), angle 0 should be segment 0
      expect(getWinnerFromAngle(0, 4)).toBe(0);
    });

    it('should handle angles greater than 360', () => {
      // 720 degrees is same as 0 degrees
      expect(getWinnerFromAngle(720, 4)).toBe(0);
    });
  });

  describe('calculateSegments', () => {
    it('should return correct number of segments', () => {
      const items = ['A', 'B', 'C', 'D'];
      const segments = calculateSegments(items, 100, 100, 80);
      expect(segments).toHaveLength(4);
    });

    it('should include all required properties', () => {
      const items = ['A', 'B'];
      const segments = calculateSegments(items, 100, 100, 80);

      expect(segments[0]).toHaveProperty('item', 'A');
      expect(segments[0]).toHaveProperty('index', 0);
      expect(segments[0]).toHaveProperty('startAngle', 0);
      expect(segments[0]).toHaveProperty('endAngle', 180);
      expect(segments[0]).toHaveProperty('midAngle', 90);
      expect(segments[0]).toHaveProperty('path');
    });
  });
});
