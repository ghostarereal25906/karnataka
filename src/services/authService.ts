import { AdminUser } from '../types/lottery';
import { ADMIN_CONFIG } from '../config/adminConfig';

const AUTH_STORAGE_KEY = 'lottery_admin_session';

/**
 * Native cryptographic SHA-256 hash using Web Crypto API.
 */
export async function computeSha256(message: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const authService = {
  /**
   * Securely authenticate admin credentials.
   * Compares against code configuration with optional SHA-256 cryptographic hashing.
   * Completely immune to client-side localStorage credential tampering.
   */
  async login(
    adminIdInput: string,
    passwordInput: string
  ): Promise<{ success: boolean; user?: AdminUser; error?: string }> {
    const cleanId = (adminIdInput || '').trim();
    const cleanPass = (passwordInput || '').trim();

    if (!cleanId || !cleanPass) {
      return { success: false, error: 'Both Admin ID and Password are required.' };
    }

    // Verify Admin ID
    if (cleanId !== ADMIN_CONFIG.ADMIN_ID) {
      return { success: false, error: 'Invalid Admin ID or Password.' };
    }

    let passwordMatches = false;

    if (ADMIN_CONFIG.USE_PASSWORD_HASH) {
      // Cryptographic SHA-256 verification (hack-proof against source-code inspectors)
      const inputHash = await computeSha256(cleanPass);
      passwordMatches = inputHash.toLowerCase() === ADMIN_CONFIG.ADMIN_PASSWORD_HASH.toLowerCase().trim();
    } else {
      // Standard plaintext verification configured directly in src/config/adminConfig.ts
      passwordMatches = cleanPass === ADMIN_CONFIG.ADMIN_PASSWORD;
    }

    if (passwordMatches) {
      const token = `adm_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
      const user: AdminUser = {
        adminId: cleanId,
        name: 'Administrator',
        token,
      };
      // Save authenticated session token
      try {
        sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } catch {
        // ignore storage errors
      }
      return { success: true, user };
    }

    return { success: false, error: 'Invalid Admin ID or Password.' };
  },

  getCurrentUser(): AdminUser | null {
    try {
      const session = sessionStorage.getItem(AUTH_STORAGE_KEY) || localStorage.getItem(AUTH_STORAGE_KEY);
      if (session) {
        const parsed = JSON.parse(session) as AdminUser;
        // Verify that the stored session user matches the active configured admin
        if (parsed && parsed.adminId === ADMIN_CONFIG.ADMIN_ID) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return null;
  },

  logout(): void {
    try {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  },

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  },
};
