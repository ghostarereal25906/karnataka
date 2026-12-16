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
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & App Name */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shadow-xs text-xl">
              🎰
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-xl font-extrabold tracking-tight text-slate-900">
                  KARNATAKA STATE LOTTERY
                </span>
                <span className="hidden sm:inline-block text-xs uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                  Admin
                </span>
              </div>
              <p className="hidden md:block text-[11px] text-slate-500 font-medium -mt-0.5">
                KARNATAKA STATE LOTTERY • Number Generator & Ticket Studio
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'home'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              Home
            </button>
            <button
              onClick={handleCreateTicketClick}
              title="Ready for future functionality"
              className="px-4 py-1.5 rounded-lg text-sm font-medium text-slate-500 hover:text-slate-700 transition-all cursor-default"
            >
              Create Ticket
            </button>
          </nav>

          {/* Desktop Top-Right Actions: Admin Badge & Logout */}
          <div className="hidden md:flex items-center space-x-3">
            {user && (
              <div className="text-right text-xs text-slate-500 pr-2 border-r border-slate-200">
                <span className="text-slate-400 block font-normal">Logged in as</span>
                <span className="font-semibold text-slate-900">{user.adminId}</span>
              </div>
            )}
            <button
              onClick={onLogout}
              className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 active:scale-95 text-white text-sm font-bold px-4 py-2 rounded-xl shadow-md shadow-red-600/20 transition-all cursor-pointer"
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
              className="p-2 rounded-lg bg-slate-100 text-slate-700 hover:text-slate-900 hover:bg-slate-200 border border-slate-200"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-4 space-y-2">
          <button
            onClick={() => {
              setActiveTab('home');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold flex items-center space-x-2 ${
              activeTab === 'home'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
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
            className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 flex items-center space-x-2"
          >
            <Sparkles className="w-4 h-4 text-slate-400" />
            <span>Create Ticket</span>
          </button>
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>Admin ID: {user?.adminId || 'admin'}</span>
            <span className="text-emerald-600 font-medium">Session Active</span>
          </div>
        </div>
      )}
    </header>
  );
};
