import { useState, useRef, useEffect } from 'react';
import { Menu, Bell, Moon, Sun, LogOut, Shield, User, Info } from 'lucide-react';
import { useTheme } from '../../app/providers/ThemeProvider';
import { useAuth } from '../../app/providers/AuthProvider';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

export function Header({ onMenuClick }) {
  const { theme, toggleTheme } = useTheme();
  const { admin, logout } = useAuth();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN);
  };

  return (
    <header className="h-16 border-b border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Left: Mobile Toggle & Section Info */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-dark-elevated lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded bg-gray-100 dark:bg-dark-elevated text-gray-600 dark:text-gray-300">
          Marketplace Operations
        </span>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notification Bell */}
        <button
          onClick={() => navigate(ROUTES.SUPPORT)}
          className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-dark-elevated relative transition-colors"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-500 ring-2 ring-white dark:ring-dark-card" />
        </button>

        <div className="h-5 w-[1px] bg-gray-200 dark:bg-dark-border mx-1" />

        {/* Admin User Profile & Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setUserDropdownOpen(!userDropdownOpen)}
            className="flex items-center gap-3 p-1 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-elevated transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-brand-500/10 text-brand-500 flex items-center justify-center font-bold text-xs border border-brand-500/20">
              {admin?.name ? admin.name.charAt(0).toUpperCase() : 'A'}
            </div>
            <div className="text-left hidden md:block">
              <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 leading-tight">
                {admin?.name || 'Administrator'}
              </p>
              <p className="text-[10px] text-gray-500 dark:text-gray-400">
                {admin?.role || 'SUPER_ADMIN'}
              </p>
            </div>
          </button>

          {userDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border shadow-xl py-1.5 z-50">
              <div className="px-4 py-2.5 border-b border-gray-100 dark:border-dark-border">
                <p className="text-xs font-bold text-gray-900 dark:text-gray-100">
                  {admin?.name || 'Administrator'}
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                  {admin?.email || 'admin@gongo.com'}
                </p>
                <span className="mt-1.5 inline-block text-[10px] font-semibold px-2 py-0.5 rounded bg-brand-500/10 text-brand-500">
                  {admin?.role || 'SUPER_ADMIN'}
                </span>
              </div>

              <div className="py-1">
                <button
                  onClick={() => {
                    setUserDropdownOpen(false);
                    navigate(ROUTES.ADMIN_USERS);
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-elevated flex items-center gap-2"
                >
                  <Shield className="w-3.5 h-3.5 text-gray-400" />
                  Admin Roles & Permissions
                </button>
                <button
                  onClick={() => {
                    setUserDropdownOpen(false);
                    navigate(ROUTES.SETTINGS);
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-elevated flex items-center gap-2"
                >
                  <User className="w-3.5 h-3.5 text-gray-400" />
                  Platform Settings
                </button>
                <button
                  onClick={() => {
                    setUserDropdownOpen(false);
                    navigate('/landing');
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-elevated flex items-center gap-2"
                >
                  <Info className="w-3.5 h-3.5 text-gray-400" />
                  About GONGO Platform
                </button>
              </div>

              <div className="border-t border-gray-100 dark:border-dark-border pt-1">
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-2 font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
