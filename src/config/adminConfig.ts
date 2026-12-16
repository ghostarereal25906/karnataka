/**
 * ============================================================================
 * ADMIN AUTHENTICATION CONFIGURATION
 * ============================================================================
 *
 * Your Admin Credentials are configured here.
 *
 * - Admin ID: admin
 * - Password: Encrypted via cryptographic one-way SHA-256 hash below.
 *   This prevents anyone viewing the code, GitHub repository, or browser
 *   DevTools from seeing your actual password.
 * ============================================================================
 */

export const ADMIN_CONFIG = {
  /**
   * Administrator ID
   */
  ADMIN_ID: 'admin',

  /**
   * Plaintext password reference (leave empty when USE_PASSWORD_HASH is true
   * for maximum security)
   */
  ADMIN_PASSWORD: '',

  /**
   * Set to true to enforce cryptographic SHA-256 hash verification.
   * This ensures your real password is never exposed in the source code.
   */
  USE_PASSWORD_HASH: true,

  /**
   * Cryptographic SHA-256 hash of the admin password
   */
  ADMIN_PASSWORD_HASH: '9d0c1649e5ea5bcfe518679ee3119cfc3717b498f109f3c5434a44146226ae01',
};
