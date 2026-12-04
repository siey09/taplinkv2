import React from 'react';
import { useApp } from '../../context/AppContext';
import { AdminNavTab } from '../../types';
import {
  Store,
  Smartphone,
  TrendingUp,
  MessageSquare,
  MessageSquareQuote,
  Layers,
  LogOut
} from 'lucide-react';

interface AdminSidebarProps {
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = () => {
  const {
    activeAdminTab,
    requestAdminTabNavigation,
    currentAdminBusinessOwner,
    feedbackList,
    currentUser,
    logout
  } = useApp();

  const owner = currentAdminBusinessOwner;
  const ownerFeedbackCount = feedbackList.filter((fb) => fb.ownerId === owner?.id).length;

  const navItems: { id: AdminNavTab; label: string; subLabel: string; icon: React.ReactNode; badge?: number | string }[] = [
    {
      id: 'admin-messages',
      label: 'Messages',
      subLabel: 'Support Chat',
      icon: <MessageSquare className="w-4 h-4" />
    },
    {
      id: 'admin-analytics',
      label: 'Analytics',
      subLabel: 'Taps & Outbound Clicks',
      icon: <TrendingUp className="w-4 h-4" />
    },
    {
      id: 'admin-profile',
      label: 'Business',
      subLabel: 'Editor & Content',
      icon: <Store className="w-4 h-4" />
    },
    {
      id: 'admin-preview',
      label: 'Landing Page Preview',
      subLabel: 'Customer Mobile View',
      icon: <Smartphone className="w-4 h-4" />
    },
    {
      id: 'admin-packages',
      label: 'Packages',
      subLabel: 'Service Tier & Features',
      icon: <Layers className="w-4 h-4" />
    },
    {
      id: 'admin-feedback',
      label: 'Private Inbox',
      subLabel: 'Customer Messages',
      icon: <MessageSquareQuote className="w-4 h-4" />,
      badge: ownerFeedbackCount > 0 ? ownerFeedbackCount : undefined
    }
  ];

  return (
    <aside className="hidden lg:flex fixed top-0 bottom-0 left-0 z-40 w-64 bg-[#0b1329] text-slate-300 flex-col border-r border-slate-800">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800/80 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
            <Store className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base tracking-tight text-white font-mono">TapLink</span>
              <span className="text-[10px] font-semibold text-teal-300 bg-teal-950/80 px-1.5 py-0.5 rounded border border-teal-800/50">
                OWNER
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Admin Portal</p>
          </div>
        </div>
      </div>

      {/* Business Owner Fixed Context & Fixed Package 1 Badge */}
      <div className="px-4 py-3 mx-3 my-3 rounded-xl bg-slate-900/90 border border-slate-800/80 text-xs space-y-2">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 block">
            Current Business
          </span>
          <span className="font-bold text-white block text-sm truncate" title={owner?.businessName}>
            {owner?.businessName || 'Business Owner'}
          </span>
          <span className="text-[11px] text-slate-400 font-mono block truncate">
            {owner?.email || currentUser?.email}
          </span>
        </div>

        {/* FIXED PACKAGE 1 BADGE - No upgrade or other packages shown */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-teal-400" />
            <span className="text-xs font-bold text-teal-300 font-mono">
              Package 1
            </span>
          </div>
          <span className="text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.2 rounded border border-slate-700/60">
            Active
          </span>
        </div>
      </div>

      {/* Navigation list */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto pt-1">
        <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Management
        </div>

        {navItems.map((item) => {
          const isActive = activeAdminTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => requestAdminTabNavigation(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-colors text-left cursor-pointer ${
                isActive
                  ? 'bg-teal-600/15 text-teal-300 border border-teal-500/30 font-semibold'
                  : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={isActive ? 'text-teal-400' : 'text-slate-400'}>
                  {item.icon}
                </span>
                <div>
                  <span className="block text-xs">{item.label}</span>
                  <span className="block text-[10px] text-slate-500 font-normal">{item.subLabel}</span>
                </div>
              </div>

              {item.badge !== undefined && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    isActive
                      ? 'bg-teal-500/20 text-teal-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sign Out Action */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 text-xs">
        <button
          type="button"
          onClick={logout}
          className="w-full py-2 px-3 rounded-lg bg-slate-900 border border-slate-800 hover:bg-red-950/40 hover:border-red-800/60 hover:text-red-300 text-slate-300 text-xs font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
        >
          <LogOut className="w-3.5 h-3.5 text-slate-400" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
};
