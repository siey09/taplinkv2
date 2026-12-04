import React from 'react';
import { useApp } from '../context/AppContext';
import { NavTab } from '../types';
import {
  Users,
  Layers,
  CreditCard,
  MessageSquare,
  MessageSquareQuote,
  Settings,
  ShieldCheck,
  Radio,
  LogOut
} from 'lucide-react';

interface SidebarProps {
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = () => {
  const {
    activeTab,
    setActiveTab,
    businessOwners,
    nfcCards,
    feedbackList,
    currentUser,
    logout
  } = useApp();

  const unassignedCardsCount = nfcCards.filter((c) => c.status === 'Unassigned').length;

  const navItems: { id: NavTab; label: string; subLabel: string; icon: React.ReactNode; badge?: number | string }[] = [
    {
      id: 'owners',
      label: 'Business Owners',
      subLabel: 'Business Directory',
      icon: <Users className="w-4 h-4" />,
      badge: businessOwners.length > 0 ? businessOwners.length : undefined
    },
    {
      id: 'nfc-cards',
      label: 'NFC Cards Pool',
      subLabel: 'Hardware Inventory',
      icon: <CreditCard className="w-4 h-4" />,
      badge: unassignedCardsCount > 0 ? `${unassignedCardsCount} new` : undefined
    },
    {
      id: 'messages',
      label: 'Messages',
      subLabel: 'Owner Support Chat',
      icon: <MessageSquare className="w-4 h-4" />
    },
    {
      id: 'settings',
      label: 'Settings',
      subLabel: 'Platform Config',
      icon: <Settings className="w-4 h-4" />
    }
  ];

  return (
    <aside className="hidden lg:flex fixed top-0 bottom-0 left-0 z-40 w-64 bg-[#0b1329] text-slate-300 flex-col border-r border-slate-800">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800/80 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
            <Radio className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base tracking-tight text-white font-mono">TapLink</span>
              <span className="text-[10px] font-semibold text-teal-400 bg-teal-950/80 px-1.5 py-0.5 rounded border border-teal-800/50">
                ADMIN
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Superadmin Control Panel</p>
          </div>
        </div>
      </div>

      {/* Superadmin Context Tag */}
      <div className="px-4 py-3 mx-3 my-3 rounded-xl bg-slate-900/90 border border-slate-800/80 text-xs">
        <div className="flex items-center justify-between text-slate-400 mb-1">
          <span className="flex items-center gap-1 text-[11px] font-medium text-teal-400">
            <ShieldCheck className="w-3.5 h-3.5" /> Superadmin
          </span>
          <span className="text-[10px] text-slate-500 font-mono">Platform Root</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-snug">
          Management of registered businesses and NFC hardware inventory.
        </p>
      </div>

      {/* Navigation list */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto pt-1">
        <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Main Menu
        </div>

        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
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

      {/* Bottom Profile & Sign-out */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 text-xs space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-teal-600/20 border border-teal-500/40 flex items-center justify-center font-bold text-teal-300 text-xs font-mono">
            SA
          </div>
          <div className="overflow-hidden min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-200 truncate">
              {currentUser?.name || 'Superadmin'}
            </p>
            <p className="text-[11px] text-teal-400/90 truncate font-mono">
              {currentUser?.email}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="w-full py-2 px-3 rounded-lg bg-slate-900 border border-slate-800 hover:bg-red-950/40 hover:border-red-800/60 hover:text-red-300 text-slate-300 text-xs font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 text-slate-400" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
};
