import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Store,
  Car,
  UserCheck,
  FileCheck2,
  CalendarDays,
  CreditCard,
  Banknote,
  Percent,
  RotateCcw,
  Tag,
  Headphones,
  AlertTriangle,
  Star,
  BarChart3,
  ShieldAlert,
  History,
  Settings,
  X,
  Building2,
  Image as ImageIcon,
} from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import { cn } from '../../utils/cn';

const navGroups = [
  {
    title: 'Overview',
    items: [
      { name: 'Dashboard', path: ROUTES.DASHBOARD, icon: LayoutDashboard },
    ],
  },
  {
    title: 'Core Management',
    items: [
      { name: 'Customers', path: ROUTES.CUSTOMERS, icon: Users },
      { name: 'Partners', path: ROUTES.PARTNERS, icon: Briefcase },
      { name: 'Shops', path: ROUTES.SHOPS, icon: Store },
      { name: 'Vehicles', path: ROUTES.VEHICLES, icon: Car },
    ],
  },
  {
    title: 'Verification Hub',
    items: [
      { name: 'Partner KYC', path: ROUTES.VERIFY_PARTNERS, icon: UserCheck, roles: ['admin', 'super_admin'] },
      { name: 'Vehicle Docs', path: ROUTES.VERIFY_VEHICLES, icon: FileCheck2, roles: ['admin', 'super_admin'] },
    ],
  },
  {
    title: 'Operations',
    items: [
      { name: 'Bookings', path: ROUTES.BOOKINGS, icon: CalendarDays },
    ],
  },
  {
    title: 'Finance & Payouts',
    items: [
      { name: 'Payments', path: ROUTES.PAYMENTS, icon: CreditCard, roles: ['admin', 'super_admin'] },
      { name: 'Payout Requests', path: ROUTES.PAYOUT_REQUESTS, icon: Banknote, roles: ['admin', 'super_admin'] },
      { name: 'Commissions', path: ROUTES.COMMISSION, icon: Percent, roles: ['admin', 'super_admin'] },
      { name: 'Refunds', path: ROUTES.REFUNDS, icon: RotateCcw, roles: ['admin', 'super_admin'] },
    ],
  },
  {
    title: 'Marketplace',
    items: [
      { name: 'Home Banners', path: ROUTES.BANNERS, icon: ImageIcon },
      { name: 'Offers & Coupons', path: ROUTES.OFFERS, icon: Tag },
      { name: 'Franchise Leads', path: ROUTES.FRANCHISE, icon: Building2 },
      { name: 'Support Tickets', path: ROUTES.SUPPORT, icon: Headphones },
      { name: 'Disputes', path: ROUTES.DISPUTES, icon: AlertTriangle },
      { name: 'Reviews', path: ROUTES.REVIEWS, icon: Star },
    ],
  },
  {
    title: 'System & Governance',
    items: [
      { name: 'Analytics', path: ROUTES.ANALYTICS, icon: BarChart3, roles: ['admin', 'super_admin'] },
      { name: 'Admin Users', path: ROUTES.ADMIN_USERS, icon: ShieldAlert, roles: ['admin', 'super_admin'] },
      { name: 'Audit Logs', path: ROUTES.AUDIT_LOGS, icon: History, roles: ['admin', 'super_admin'] },
      { name: 'Settings', path: ROUTES.SETTINGS, icon: Settings, roles: ['admin', 'super_admin'] },
    ],
  },
];

export function Sidebar({ isOpen, onClose }) {
  const { admin } = useAuth();
  const userRole = String(admin?.role || 'admin').toLowerCase();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed top-0 bottom-0 left-0 z-40 w-64 bg-white dark:bg-dark-card border-r border-gray-200 dark:border-dark-border flex flex-col transition-transform duration-200 ease-in-out lg:static lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-gray-200 dark:border-dark-border flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-brand-500 flex items-center justify-center text-white font-black text-xl shadow-md shadow-brand-500/30">
              G
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-gray-900 dark:text-gray-100">
                GONGO
              </span>
              <span className="ml-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-brand-500/10 text-brand-500 border border-brand-500/20">
                Admin
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {navGroups
            .map((group) => {
              const visibleItems = group.items.filter((item) => {
                if (!item.roles) return true;
                return item.roles.includes(userRole);
              });
              return { ...group, items: visibleItems };
            })
            .filter((group) => group.items.length > 0)
            .map((group) => (
            <div key={group.title}>
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-2">
                {group.title}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => {
                        if (window.innerWidth < 1024) onClose();
                      }}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-brand-500 text-white shadow-sm shadow-brand-500/30 font-semibold'
                            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-elevated hover:text-gray-900 dark:hover:text-gray-100'
                        )
                      }
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">{item.name}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-gray-200 dark:border-dark-border text-xs text-gray-400 dark:text-gray-500 flex items-center justify-between">
          <span>v1.0.0 (Production)</span>
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        </div>
      </aside>
    </>
  );
}
