import React, { useState } from 'react';
import { Lock, User, KeyRound, ShieldCheck, Eye, EyeOff, Settings } from 'lucide-react';
import { authService } from '../services/authService';
import { AdminUser } from '../types/lottery';

interface LoginPageProps {
  onLoginSuccess: (user: AdminUser) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [adminId, setAdminId] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Settings modal to customize initial admin credentials
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [newAdminId, setNewAdminId] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [configSuccess, setConfigSuccess] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    setTimeout(() => {
      const res = authService.login(adminId, password);
      if (res.success && res.user) {
        onLoginSuccess(res.user);
      } else {
        setError(res.error || 'Authentication failed.');
      }
      setLoading(false);
    }, 200);
  };

  const handleSaveCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminId.trim() || !newPassword.trim()) {
      return;
    }
    authService.updateCredentials(newAdminId.trim(), newPassword.trim());
    setConfigSuccess('Admin credentials updated successfully! You can now log in with the new details.');
    setAdminId(newAdminId.trim());
    setPassword(newPassword.trim());
    setTimeout(() => {
      setShowConfigModal(false);
      setConfigSuccess(null);
    }, 1500);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-purple-950 via-indigo-950 to-purple-900 flex items-center justify-center p-4 sm:p-6 text-white font-sans selection:bg-pink-500 selection:text-white relative overflow-hidden">
      {/* Decorative ambient background glows */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-pink-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Logo / Header Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-tr from-pink-500 to-purple-600 shadow-xl shadow-purple-950/60 text-4xl mb-4 border border-white/20">
            🎰
          </div>
          <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-white via-pink-200 to-purple-200 bg-clip-text text-transparent">
            North Sikkim State Lotteries
          </h1>
          <p className="text-purple-300 text-sm mt-1.5 font-medium">
            Administrative Portal & Ticket Studio
          </p>
        </div>

        {/* Card */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-purple-950/80">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-purple-700/50">
            <div className="flex items-center space-x-2.5">
              <ShieldCheck className="w-5 h-5 text-pink-400" />
              <h2 className="text-lg font-bold text-white tracking-wide">
                Admin Authentication
              </h2>
            </div>
            <button
              onClick={() => {
                const creds = authService.getStoredCredentials();
                setNewAdminId(creds.adminId);
                setShowConfigModal(true);
              }}
              className="text-xs text-purple-300 hover:text-white flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-purple-900/40 hover:bg-purple-800/60 transition-colors"
              title="Configure Admin Account"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Configure</span>
            </button>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500/20 border border-red-500/40 text-red-200 text-xs sm:text-sm font-medium flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Admin ID */}
            <div>
              <label className="block text-xs font-semibold text-purple-200 uppercase tracking-wider mb-2">
                Admin ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={adminId}
                  onChange={(e) => setAdminId(e.target.value)}
                  placeholder="Enter Admin ID"
                  required
                  className="w-full pl-10 pr-4 py-3 bg-purple-950/60 border border-purple-700/60 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/30 rounded-xl text-white placeholder-purple-400/60 text-sm font-medium outline-none transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-purple-200 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter Password"
                  required
                  className="w-full pl-10 pr-11 py-3 bg-purple-950/60 border border-purple-700/60 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/30 rounded-xl text-white placeholder-purple-400/60 text-sm font-medium outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-purple-400 hover:text-purple-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Helper default credentials note */}
            <div className="p-3 rounded-xl bg-purple-900/40 border border-purple-700/30 text-xs text-purple-300 flex items-center justify-between">
              <span>Default login:</span>
              <span className="font-mono bg-purple-950 px-2 py-0.5 rounded text-pink-300 font-semibold">
                admin / admin
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold rounded-xl shadow-lg shadow-pink-500/30 active:scale-[0.98] transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
            >
              <KeyRound className="w-4 h-4" />
              <span>{loading ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
            </button>
          </form>
        </div>

        {/* Footer info */}
        <p className="text-center text-xs text-purple-400/80 mt-6">
          Lottery Administrative System • Authorized Personnel Only
        </p>
      </div>

      {/* Admin Credentials Setup Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-purple-950 border border-purple-700 rounded-3xl p-6 w-full max-w-sm text-white shadow-2xl">
            <h3 className="text-lg font-bold mb-2 flex items-center space-x-2">
              <Settings className="w-5 h-5 text-pink-400" />
              <span>Configure Admin Account</span>
            </h3>
            <p className="text-xs text-purple-300 mb-4">
              Update the admin username and password for this workstation.
            </p>

            {configSuccess && (
              <div className="p-3 mb-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs">
                {configSuccess}
              </div>
            )}

            <form onSubmit={handleSaveCredentials} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-purple-200 mb-1">
                  New Admin ID
                </label>
                <input
                  type="text"
                  value={newAdminId}
                  onChange={(e) => setNewAdminId(e.target.value)}
                  placeholder="e.g. admin"
                  required
                  className="w-full px-3.5 py-2.5 bg-purple-900/60 border border-purple-700 rounded-xl text-white text-sm outline-none focus:border-pink-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-purple-200 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  required
                  className="w-full px-3.5 py-2.5 bg-purple-900/60 border border-purple-700 rounded-xl text-white text-sm outline-none focus:border-pink-500"
                />
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="flex-1 py-2 px-3 bg-purple-900/80 hover:bg-purple-800 text-purple-200 text-sm font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 px-3 bg-pink-600 hover:bg-pink-700 text-white text-sm font-bold rounded-xl shadow-md shadow-pink-600/30"
                >
                  Save Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
