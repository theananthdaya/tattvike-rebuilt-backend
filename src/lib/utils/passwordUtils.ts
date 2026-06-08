/**
 * Password utility functions
 */

/**
 * Generate default password: first letter of first name + lastname (lowercase)
 * Example: "John Doe" -> "jdoe"
 * @param firstName - User's first name
 * @param lastName - User's last name
 * @returns Default password string
 */
export function generateDefaultPassword(firstName: string, lastName: string): string {
  if (!firstName || !lastName) {
    throw new Error('First name and last name are required to generate default password');
  }
  
  const firstLetter = firstName.trim().charAt(0).toLowerCase();
  const lastnameLower = lastName.trim().toLowerCase().replace(/\s+/g, '');
  
  return `${firstLetter}${lastnameLower}`;
}

/**
 * Check if password meets minimum requirements
 * @param password - Password to validate
 * @returns true if password meets requirements
 */
export function validatePassword(password: string): { valid: boolean; error?: string } {
  if (!password || password.length < 6) {
    return { valid: false, error: 'Password must be at least 6 characters long' };
  }
  
  return { valid: true };
}



