
/**
 * Utility functions for working with IDs in a format that matches database UUIDs
 */

import { v4 as uuidv4 } from 'uuid';

/**
 * Converts or validates an ID to ensure it's in UUID format
 * This helps standardize IDs between mock data and future database integration
 * 
 * @param id Optional string ID to convert
 * @returns A UUID-like string
 */
export const ensureUuid = (id?: string): string => {
  if (!id) return uuidv4();
  
  // If it's already a valid UUID-like string, return it
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return id;
  }
  
  // Otherwise, generate a deterministic UUID-like string based on the input
  // This ensures consistent IDs for the same input strings
  const hash = id.split('').reduce((a, b) => {
    const charCode = b.charCodeAt(0);
    return ((a << 5) - a) + charCode; // Simple hash function
  }, 0);
  
  // Format to UUID-like string
  const pad = (num: number, length: number) => 
    num.toString(16).padStart(length, '0');
  
  return [
    pad(Math.abs(hash) & 0xffffffff, 8),
    pad(Math.abs((hash >> 32) & 0xffff), 4),
    pad(0x4000 | (Math.abs((hash >> 48) & 0x0fff)), 4), // Version 4
    pad(0x8000 | (Math.abs((hash >> 64) & 0x3fff)), 4), // Variant 1
    pad(Math.abs((hash >> 78) & 0xffffffffffff), 12)
  ].join('-');
};

/**
 * Logs a warning if the provided ID is not in UUID format
 * Useful for debugging ID format issues
 * 
 * @param id ID to validate
 * @param entityName Name of entity for logging
 * @returns True if valid UUID format, false otherwise
 */
export const validateUuid = (id: string, entityName: string = "entity"): boolean => {
  const isValid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  if (!isValid) {
    console.warn(`Invalid UUID format for ${entityName}: ${id}`);
  }
  return isValid;
};

/**
 * Creates a reference ID for relationships in mock data
 * 
 * @param prefix Parent entity identifier
 * @param suffix Child entity identifier
 * @returns A consistent reference ID
 */
export const createRefId = (prefix: string, suffix: string): string => {
  return ensureUuid(`${prefix}-${suffix}`); // Now always returns a UUID format
};

/**
 * Type guard to check if a value is a valid UUID
 * 
 * @param value Any value to check
 * @returns Boolean indicating if value is a valid UUID
 */
export const isValidUuid = (value: any): boolean => {
  if (typeof value !== 'string') return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
};
