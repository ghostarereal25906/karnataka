import React, { useState } from 'react';
import { LogOut, Menu, X, Ticket, Sparkles } from 'lucide-react';
import { AdminUser } from '../types/lottery';

interface HeaderProps {
  user: AdminUser | null;
  onLogout: () => void;
  activeTab: 'home' | 'create_ticket';
  setActiveTab: (tab: 'home' | 'create_ticket') => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  onLogout,
  activeTab,
  setActiveTab,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleCreateTicketClick = () => {
    // Requirements: "For now, this button must be ready for future functionality.
    // When clicked, it should do absolutely nothing. Do not create a new page, modal, form, or workflow yet."
    // Intentionally no action
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-purple-950/90 backdrop-blur-md border-b border-purple-800/50 shadow-lg text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & App Name */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center shadow-md shadow-pink-500/20 text-xl">
              🎰
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-purple-100 to-pink-200 bg-clip-text text-transparent">
                  North Sikkim Lotteries
                </span>
                <span className="hidden sm:inline-block text-xs uppercase px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 font-semibold border border-pink-500/30">
                  Admin
                </span>
              </div>
              <p className="hidden md:block text-[11px] text-purple-300 font-medium -mt-0.5">
                North Sikkim State Lotteries • Number Generator & Ticket Studio
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 bg-purple-900/60 p-1 rounded-xl border border-purple-700/40">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'home'
                  ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-sm'
                  : 'text-purple-200 hover:text-white hover:bg-purple-800/50'
              }`}
            >
              Home
            </button>
            <button
              onClick={handleCreateTicketClick}
              title="Ready for future functionality"
              className="px-4 py-1.5 rounded-lg text-sm font-medium text-purple-300/80 hover:text-purple-200 transition-all cursor-default"
            >
              Create Ticket
            </button>
          </nav>

          {/* Desktop Top-Right Actions: Admin Badge & Logout */}
          <div className="hidden md:flex items-center space-x-3">
            {user && (
              <div className="text-right text-xs text-purple-300 pr-2 border-r border-purple-800">
                <span className="text-purple-400 block font-normal">Logged in as</span>
                <span className="font-semibold text-white">{user.adminId}</span>
              </div>
            )}
            <button
              onClick={onLogout}
              className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 active:scale-95 text-white text-sm font-bold px-4 py-2 rounded-xl shadow-md shadow-red-600/30 transition-all cursor-pointer"
              title="Logout from admin session"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center space-x-2">
            <button
              onClick={onLogout}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm flex items-center space-x-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-purple-900/60 text-purple-200 hover:text-white hover:bg-purple-800/60 border border-purple-700/40"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-purple-800/60 bg-purple-950/95 px-4 pt-3 pb-4 space-y-2">
          <button
            onClick={() => {
              setActiveTab('home');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold flex items-center space-x-2 ${
              activeTab === 'home'
                ? 'bg-pink-600 text-white'
                : 'text-purple-200 hover:bg-purple-900/50'
            }`}
          >
            <Ticket className="w-4 h-4" />
            <span>Home</span>
          </button>
          <button
            onClick={() => {
              handleCreateTicketClick();
              setMobileMenuOpen(false);
            }}
            className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-purple-300 hover:bg-purple-900/30 flex items-center space-x-2"
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>Create Ticket</span>
          </button>
          <div className="pt-2 border-t border-purple-800/40 flex items-center justify-between text-xs text-purple-400">
            <span>Admin ID: {user?.adminId || 'admin'}</span>
            <span className="text-emerald-400 font-medium">Session Active</span>
          </div>
        </div>
      )}
    </header>
  );
};
