import { AdminUser } from '../types/lottery';

const AUTH_STORAGE_KEY = 'lottery_admin_session';
const CONFIG_STORAGE_KEY = 'lottery_admin_credentials';

interface StoredCredentials {
  adminId: string;
  passwordHash: string; // Base64 or hash simulation for local admin config
}

const DEFAULT_ADMIN: StoredCredentials = {
  adminId: 'admin',
  // Default password: 'admin'
  passwordHash: btoa('admin'),
};

export const authService = {
  getStoredCredentials(): StoredCredentials {
    try {
      const stored = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // ignore
    }
    return DEFAULT_ADMIN;
  },

  updateCredentials(newAdminId: string, newPassword: string): void {
    const creds: StoredCredentials = {
      adminId: newAdminId.trim(),
      passwordHash: btoa(newPassword.trim()),
    };
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(creds));
  },

  login(adminId: string, password: string): { success: boolean; user?: AdminUser; error?: string } {
    const creds = this.getStoredCredentials();
    const cleanId = adminId.trim();
    const cleanPass = password.trim();

    if (!cleanId || !cleanPass) {
      return { success: false, error: 'Admin ID and Password are required.' };
    }

    if (cleanId === creds.adminId && btoa(cleanPass) === creds.passwordHash) {
      const token = `adm_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      const user: AdminUser = {
        adminId: cleanId,
        name: 'Administrator',
        token,
      };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      return { success: true, user };
    }

    return { success: false, error: 'Invalid Admin ID or Password. Default: admin / admin' };
  },

  getCurrentUser(): AdminUser | null {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // ignore
    }
    return null;
  },

  logout(): void {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  },

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  },
};
