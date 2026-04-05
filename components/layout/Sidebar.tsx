'use client';
// components/layout/Sidebar.tsx
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Shield, LayoutDashboard, Users, Radio, Bell, MessageSquare,
  Settings, LogOut, MapPin, UserCheck, Activity, ChevronRight, X
} from 'lucide-react';
import { logoutUser } from '@/lib/firebase/auth';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/types';
import toast from 'react-hot-toast';
import clsx from 'clsx';

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  featureKey?: keyof NonNullable<import('@/types').UserProfile['features']>;
}

const ADMIN_NAV: NavItem[] = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/nodes', label: 'All Nodes', icon: Radio },
  { href: '/admin/alerts', label: 'All Alerts', icon: Bell },
  { href: '/admin/sms-logs', label: 'SMS Logs', icon: MessageSquare },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

const USER_NAV: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/buddy', label: 'Manage Buddy', icon: UserCheck, featureKey: 'canManageBuddy' },
  { href: '/nodes', label: 'Manage Nodes', icon: Radio, featureKey: 'canManageNodes' },
  { href: '/notifications', label: 'Notifications', icon: Bell, featureKey: 'canViewNotifications' },
  { href: '/sms-logs', label: 'SMS Logs', icon: MessageSquare, featureKey: 'canViewSMSLogs' },
  { href: '/settings', label: 'Settings', icon: Settings },
];

const GUARDIAN_NAV: NavItem[] = [
  { href: '/guardian/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/guardian/alerts', label: 'Active Alerts', icon: Bell },
  { href: '/guardian/users', label: 'Linked Users', icon: Users },
  { href: '/guardian/map', label: 'Location Map', icon: MapPin },
];

const NAV_MAP: Record<UserRole, NavItem[]> = {
  admin: ADMIN_NAV,
  user: USER_NAV,
  guardian: GUARDIAN_NAV,
};

interface SidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const { profile } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const role: UserRole = profile?.role ?? 'user';
  const nav = NAV_MAP[role];

  async function handleLogout() {
    await logoutUser();
    toast.success('Signed out');
    router.push('/login');
  }

  function isActive(href: string) {
    return pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
  }

  function isVisible(item: NavItem) {
    if (!item.featureKey || role !== 'user') return true;
    return profile?.features?.[item.featureKey] !== false;
  }

  const roleLabel = role === 'admin' ? 'Administrator' : role === 'guardian' ? 'Guardian' : 'User';
  const roleColor = role === 'admin' ? 'bg-purple-50 text-purple-700' : role === 'guardian' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700';

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={onClose} />
      )}

      <aside className={clsx(
        'fixed left-0 top-0 h-full w-64 bg-white border-r border-slate-100 flex flex-col z-50 transition-transform duration-300',
        'lg:translate-x-0',
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        {/* Logo */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-gradient flex items-center justify-center shadow-sm">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-900 text-lg tracking-tight">AEGIS</span>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-slate-600 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role badge */}
        <div className="px-4 py-3 border-b border-slate-100">
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${roleColor}`}>
            <Activity className="w-3 h-3" />
            {roleLabel} Portal
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          {nav.map((item) => {
            if (!isVisible(item)) return null;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={clsx('sidebar-link', active && 'active')}
              >
                <item.icon className="w-4.5 h-4.5 w-[18px] h-[18px] flex-shrink-0" />
                <span className="flex-1">{item.label}</span>
                {active && <ChevronRight className="w-3.5 h-3.5 opacity-60" />}
              </Link>
            );
          })}
        </nav>

        {/* User section */}
        <div className="border-t border-slate-100 p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {profile?.displayName?.charAt(0)?.toUpperCase() ?? 'U'}
            </div>
            <div className="overflow-hidden">
              <div className="text-sm font-semibold text-slate-900 truncate">
                {profile?.displayName ?? 'Loading...'}
              </div>
              <div className="text-xs text-slate-400 truncate">{profile?.email}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
