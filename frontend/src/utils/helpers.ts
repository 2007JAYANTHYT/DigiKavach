/**
 * Format a date string into human-readable format
 */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format a date string into relative time (e.g., "2 hours ago")
 */
export function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
  return formatDate(dateStr);
}

/**
 * Capitalize first letter
 */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Truncate text to max length with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '…';
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Validate password strength
 */
export function validatePassword(password: string): { valid: boolean; errors: string[]; errorKeys: string[] } {
  const errors: string[] = [];
  const errorKeys: string[] = [];
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters');
    errorKeys.push('authExtra.pwdRuleLength');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain an uppercase letter');
    errorKeys.push('authExtra.pwdRuleUpper');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain a lowercase letter');
    errorKeys.push('authExtra.pwdRuleLower');
  }
  if (!/\d/.test(password)) {
    errors.push('Password must contain a number');
    errorKeys.push('authExtra.pwdRuleDigit');
  }
  return { valid: errors.length === 0, errors, errorKeys };
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Generate initials from a name
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Validate external link URL scheme to block javascript:/data:/vbscript: XSS vectors
 */
export function sanitizeExternalUrl(url: string | null | undefined, fallback = 'https://cybercrime.gov.in/'): string {
  const raw = (url || '').trim();
  if (!raw) return fallback;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Reject invalid URLs
  }
  return fallback;
}

/**
 * Classname utility (joins truthy strings)
 */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
