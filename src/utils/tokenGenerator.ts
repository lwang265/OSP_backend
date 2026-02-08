import crypto from 'crypto';

// Characters allowed in survey token: A-Z, a-z, 0-9
const ALPHANUMERIC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const TOKEN_LENGTH = 5;

/**
 * Generate a random 5-character alphanumeric token for survey access
 * @returns A string of exactly 5 random alphanumeric characters
 */
export const generateToken = (): string => {
  let token = '';
  const randomBytes = crypto.randomBytes(TOKEN_LENGTH);

  for (let i = 0; i < TOKEN_LENGTH; i++) {
    token += ALPHANUMERIC[randomBytes[i] % ALPHANUMERIC.length];
  }

  return token;
};

/**
 * Validate if a string is a valid survey token format
 * @param token - The token string to validate
 * @returns boolean indicating if the token format is valid
 */
export const isValidTokenFormat = (token: string): boolean => {
  if (token.length !== TOKEN_LENGTH) return false;
  return /^[A-Za-z0-9]{5}$/.test(token);
};
