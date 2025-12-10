import { validateFieldSchema } from '../../../utils/schemaValidator';

describe('Schema Validator', () => {
  describe('validateFieldSchema', () => {
    it('should validate string fields correctly', () => {
      const schema = [
        { name: 'title', type: 'string', required: true },
        { name: 'description', type: 'string', required: false }
      ];

      const validData = { title: 'Test Title', description: 'Test Description' };
      const result = validateFieldSchema(validData, schema);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate number fields correctly', () => {
      const schema = [
        { name: 'count', type: 'number', required: true },
        { name: 'price', type: 'number', required: false }
      ];

      const validData = { count: 42, price: 19.99 };
      const result = validateFieldSchema(validData, schema);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate boolean fields correctly', () => {
      const schema = [
        { name: 'isActive', type: 'boolean', required: true },
        { name: 'isPublic', type: 'boolean', required: false }
      ];

      const validData = { isActive: true, isPublic: false };
      const result = validateFieldSchema(validData, schema);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate date fields correctly', () => {
      const schema = [
        { name: 'createdAt', type: 'date', required: true },
        { name: 'updatedAt', type: 'date', required: false }
      ];

      const validData = { 
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      };
      const result = validateFieldSchema(validData, schema);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate array fields correctly', () => {
      const schema = [
        { name: 'tags', type: 'array', required: true },
        { name: 'categories', type: 'array', required: false }
      ];

      const validData = { 
        tags: ['tag1', 'tag2'],
        categories: ['cat1']
      };
      const result = validateFieldSchema(validData, schema);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate object fields correctly', () => {
      const schema = [
        { name: 'metadata', type: 'object', required: true },
        { name: 'config', type: 'object', required: false }
      ];

      const validData = { 
        metadata: { key: 'value' },
        config: { setting: true }
      };
      const result = validateFieldSchema(validData, schema);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should return errors for missing required fields', () => {
      const schema = [
        { name: 'title', type: 'string', required: true },
        { name: 'count', type: 'number', required: true }
      ];

      const invalidData = { title: 'Test' }; // missing count
      const result = validateFieldSchema(invalidData, schema);

      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toContain('count is required');
    });

    it('should return errors for incorrect types', () => {
      const schema = [
        { name: 'count', type: 'number', required: true },
        { name: 'isActive', type: 'boolean', required: true }
      ];

      const invalidData = { count: 'not a number', isActive: 'not a boolean' };
      const result = validateFieldSchema(invalidData, schema);

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors.some(error => error.includes('count'))).toBe(true);
      expect(result.errors.some(error => error.includes('isActive'))).toBe(true);
    });

    it('should handle null and undefined values correctly', () => {
      const schema = [
        { name: 'optional', type: 'string', required: false },
        { name: 'nullable', type: 'string', required: false }
      ];

      const dataWithNulls = { optional: null, nullable: undefined };
      const result = validateFieldSchema(dataWithNulls, schema);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate invalid date strings', () => {
      const schema = [
        { name: 'invalidDate', type: 'date', required: true }
      ];

      const invalidData = { invalidDate: 'not a date' };
      const result = validateFieldSchema(invalidData, schema);

      expect(result.isValid).toBe(false);
      expect(result.errors.some(error => error.includes('invalidDate'))).toBe(true);
    });

    it('should handle empty schema', () => {
      const schema: any[] = [];
      const data = { anything: 'goes' };
      const result = validateFieldSchema(data, schema);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should handle empty data with optional fields', () => {
      const schema = [
        { name: 'optional1', type: 'string', required: false },
        { name: 'optional2', type: 'number', required: false }
      ];

      const emptyData = {};
      const result = validateFieldSchema(emptyData, schema);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });
});