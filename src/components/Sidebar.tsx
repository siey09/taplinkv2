import React from 'react';
import { useApp } from '../context/AppContext';
import { NavTab } from '../types';
import { motion } from 'motion/react';
import {
  Store,
  User,
  CreditCard,
  MessageSquare,
  Settings,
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
    currentUser,
    logout
  } = useApp();

  const businessCount = businessOwners.filter((o) => o.cardType !== 'personal').length;
  const personalCount = businessOwners.filter(
    (o) => o.cardType === 'personal' || Boolean(o.personalData?.enabled || o.personalData?.fullName?.trim())
  ).length;
  const unassignedCardsCount = nfcCards.filter((c) => c.status === 'Unassigned').length;

  const navItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: 'owners',
      label: 'Business',
      icon: <Store className="w-[17px] h-[17px]" strokeWidth={1.8} />,
      badge: businessCount > 0 ? businessCount : undefined
    },
    {
      id: 'personal-cards',
      label: 'Personal',
      icon: <User className="w-[17px] h-[17px]" strokeWidth={1.8} />,
      badge: personalCount > 0 ? personalCount : undefined
    },
    {
      id: 'nfc-cards',
      label: 'NFC Cards',
      icon: <CreditCard className="w-[17px] h-[17px]" strokeWidth={1.8} />,
      badge: unassignedCardsCount > 0 ? unassignedCardsCount : undefined
    },
    {
      id: 'messages',
      label: 'Messages',
      icon: <MessageSquare className="w-[17px] h-[17px]" strokeWidth={1.8} />
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings className="w-[17px] h-[17px]" strokeWidth={1.8} />
    }
  ];

  return (
    <aside className="hidden lg:flex fixed top-0 bottom-0 left-0 z-40 w-[256px] bg-white text-neutral-600 flex-col border-r border-black/[0.06]">
      {/* Brand */}
      <div className="h-16 flex items-center px-6 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-[9px] bg-[#111111] flex items-center justify-center text-white">
            <Radio className="w-3.5 h-3.5" />
          </div>
          <span className="font-semibold text-[15px] tracking-[-0.02em] text-[#111111]">
            TapLink
          </span>
        </div>
      </div>

      {/* Superadmin Identity */}
      <div className="px-3.5 py-3 mx-3 mb-4 rounded-2xl bg-[#F6F6F7] flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#111111] text-white flex items-center justify-center text-xs font-semibold shrink-0">
          SA
        </div>
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-[#111111] truncate leading-snug">
            {currentUser?.name || 'Superadmin'}
          </p>
          <p className="text-[11px] text-neutral-500 truncate mt-0.5">
            {currentUser?.email || 'Admin console'}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto" aria-label="Superadmin Navigation">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`relative w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] transition-colors text-left cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'text-[#111111] font-semibold'
                  : 'text-neutral-500 hover:bg-black/[0.03] hover:text-[#111111] font-medium'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="superadmin-sidebar-active"
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                  className="absolute inset-0 rounded-xl bg-[#F4F4F5]"
                />
              )}

              <span className="relative z-10 flex items-center gap-3 min-w-0">
                <span className={isActive ? 'text-[#111111]' : 'text-neutral-400'}>
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </span>

              {item.badge !== undefined && (
                <span
                  className={`relative z-10 text-xs tabular-nums ${
                    isActive ? 'text-[#111111] font-semibold' : 'text-neutral-400 font-medium'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sign Out */}
      <div className="p-3 border-t border-black/[0.06]">
        <button
          type="button"
          onClick={logout}
          className="w-full py-2.5 px-3.5 rounded-xl text-neutral-500 hover:text-red-600 hover:bg-red-50/70 text-[13px] font-medium transition-colors flex items-center gap-2.5 cursor-pointer"
        >
          <LogOut className="w-4 h-4" strokeWidth={1.8} />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
};
