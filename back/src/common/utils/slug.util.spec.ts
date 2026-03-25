import { generateSlug } from './slug.util';

describe('generateSlug', () => {
  describe('category slug mapping', () => {
    it('should return "tv" for "Телевизоры"', () => {
      expect(generateSlug('Телевизоры')).toBe('tv');
    });

    it('should return "smartphones" for "Смартфоны"', () => {
      expect(generateSlug('Смартфоны')).toBe('smartphones');
    });

    it('should return "laptops" for "Ноутбуки"', () => {
      expect(generateSlug('Ноутбуки')).toBe('laptops');
    });
  });

  describe('cyrillic transliteration', () => {
    it('should transliterate Cyrillic characters', () => {
      const result = generateSlug('Привет');
      expect(result).toMatch(/^[a-z0-9-]+$/);
    });

    it('should convert spaces to dashes', () => {
      const result = generateSlug('Some Unknown Category');
      expect(result).toBe('some-unknown-category');
    });

    it('should lowercase the result', () => {
      const result = generateSlug('UPPERCASE');
      expect(result).toBe(result.toLowerCase());
    });
  });

  describe('edge cases', () => {
    it('should handle empty string', () => {
      const result = generateSlug('');
      expect(typeof result).toBe('string');
    });

    it('should handle single word', () => {
      const result = generateSlug('Test');
      expect(result).toBe('test');
    });

    it('should handle mixed Cyrillic and Latin', () => {
      const result = generateSlug('iPhone Айфон');
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  });
});
