import { generateToken, isValidTokenFormat } from '../src/utils';

describe('Token Generator', () => {
  describe('generateToken', () => {
    it('should generate a token of exactly 5 characters', () => {
      const token = generateToken();
      expect(token).toHaveLength(5);
    });

    it('should only contain alphanumeric characters', () => {
      const token = generateToken();
      expect(token).toMatch(/^[A-Za-z0-9]{5}$/);
    });

    it('should generate unique tokens', () => {
      const tokens = new Set<string>();
      for (let i = 0; i < 100; i++) {
        tokens.add(generateToken());
      }
      // With 62^5 possibilities, 100 tokens should all be unique
      expect(tokens.size).toBe(100);
    });
  });

  describe('isValidTokenFormat', () => {
    it('should return true for valid tokens', () => {
      expect(isValidTokenFormat('Ab12X')).toBe(true);
      expect(isValidTokenFormat('aaaaa')).toBe(true);
      expect(isValidTokenFormat('ZZZZZ')).toBe(true);
      expect(isValidTokenFormat('12345')).toBe(true);
    });

    it('should return false for invalid tokens', () => {
      expect(isValidTokenFormat('abc')).toBe(false);      // too short
      expect(isValidTokenFormat('abcdef')).toBe(false);   // too long
      expect(isValidTokenFormat('abc-1')).toBe(false);    // invalid char
      expect(isValidTokenFormat('abc_1')).toBe(false);    // invalid char
      expect(isValidTokenFormat('')).toBe(false);         // empty
    });
  });
});
