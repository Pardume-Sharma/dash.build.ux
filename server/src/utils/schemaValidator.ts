import { FieldDefinition } from '../types/dashboard.types';

export const validateDataAgainstSchema = (
  data: Record<string, any>,
  schema: FieldDefinition[]
): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  // If no schema is defined, allow any data
  if (!schema || schema.length === 0) {
    return { valid: true, errors: [] };
  }
  
  for (const field of schema) {
    const value = data[field.name];
    
    // Check required fields
    if (field.required && (value === undefined || value === null || value === '')) {
      errors.push(`Field '${field.name}' is required`);
      continue;
    }
    
    // Skip validation if field is not present and not required
    if (value === undefined || value === null) {
      continue;
    }
    
    // Type validation
    switch (field.type) {
      case 'string':
        if (typeof value !== 'string') {
          errors.push(`Field '${field.name}' must be a string`);
        }
        break;
      case 'number':
        if (typeof value !== 'number') {
          errors.push(`Field '${field.name}' must be a number`);
        }
        break;
      case 'boolean':
        if (typeof value !== 'boolean') {
          errors.push(`Field '${field.name}' must be a boolean`);
        }
        break;
      case 'date':
      case 'datetime':
        if (!(value instanceof Date) && isNaN(Date.parse(value))) {
          errors.push(`Field '${field.name}' must be a valid date`);
        }
        break;
      case 'email':
        if (typeof value !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          errors.push(`Field '${field.name}' must be a valid email`);
        }
        break;
      case 'url':
        if (typeof value !== 'string') {
          errors.push(`Field '${field.name}' must be a valid URL`);
        } else {
          try {
            new URL(value);
          } catch {
            errors.push(`Field '${field.name}' must be a valid URL`);
          }
        }
        break;
      case 'array':
        if (!Array.isArray(value)) {
          errors.push(`Field '${field.name}' must be an array`);
        }
        break;
      case 'object':
        if (typeof value !== 'object' || Array.isArray(value)) {
          errors.push(`Field '${field.name}' must be an object`);
        }
        break;
    }
    
    // Validation rules
    if (field.validation) {
      if (field.validation.min !== undefined && typeof value === 'number' && value < field.validation.min) {
        errors.push(`Field '${field.name}' must be at least ${field.validation.min}`);
      }
      if (field.validation.max !== undefined && typeof value === 'number' && value > field.validation.max) {
        errors.push(`Field '${field.name}' must be at most ${field.validation.max}`);
      }
      if (field.validation.pattern && typeof value === 'string') {
        const regex = new RegExp(field.validation.pattern);
        if (!regex.test(value)) {
          errors.push(`Field '${field.name}' does not match required pattern`);
        }
      }
      if (field.validation.enum && field.validation.enum.length > 0 && !field.validation.enum.includes(value)) {
        errors.push(`Field '${field.name}' must be one of: ${field.validation.enum.join(', ')}`);
      }
    }
  }
  
  // Note: We allow extra fields in data that are not in schema
  // This provides flexibility for dynamic data structures
  
  return {
    valid: errors.length === 0,
    errors,
  };
};
