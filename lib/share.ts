/**
 * Share utility for generating and managing list share codes
 */

const SHARE_CODE_LENGTH = 8;
const SHARE_CODE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/**
 * Generate a unique share code for a list
 * Format: 8 random alphanumeric characters (e.g., "ABC12XYZ")
 */
export function generateShareCode(): string {
  let code = "";
  for (let i = 0; i < SHARE_CODE_LENGTH; i++) {
    code += SHARE_CODE_CHARS.charAt(Math.floor(Math.random() * SHARE_CODE_CHARS.length));
  }
  return code;
}

/**
 * Generate a shareable link for a list
 * In production, this would use a backend service to create short URLs
 * For now, we generate a deep link with the share code
 */
export function generateShareLink(shareCode: string, scheme: string = "shoppinglist"): string {
  return `${scheme}://list/${shareCode}`;
}

/**
 * Parse a share link to extract the share code
 */
export function parseShareLink(link: string): string | null {
  const match = link.match(/\/list\/([A-Z0-9]+)$/);
  return match ? match[1] : null;
}

/**
 * Validate a share code format
 */
export function isValidShareCode(code: string): boolean {
  return /^[A-Z0-9]{8}$/.test(code);
}
