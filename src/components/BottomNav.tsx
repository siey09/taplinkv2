import React from 'react';
import { useApp } from '../context/AppContext';
import { NavTab, AdminNavTab } from '../types';
import { motion } from 'motion/react';
import {
  Users,
  User,
  CreditCard,
  MessageSquare,
  MessageSquareQuote,
  Layers,
  Store,
  Smartphone,
  TrendingUp,
  Settings
} from 'lucide-react';

export const BottomNav: React.FC = () => {
  const {
    currentRole,
    activeTab,
    setActiveTab,
    activeAdminTab,
    requestAdminTabNavigation,
    activeWorkspaceType,
    feedbackList,
    currentAdminBusinessOwner
  } = useApp();

  if (currentRole === 'superadmin') {
    const superadminTabs: { id: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
      { id: 'owners', label: 'Business', icon: <Store className="w-[18px] h-[18px]" strokeWidth={1.85} /> },
      { id: 'personal-cards', label: 'Personal', icon: <User className="w-[18px] h-[18px]" strokeWidth={1.85} /> },
      { id: 'nfc-cards', label: 'Cards', icon: <CreditCard className="w-[18px] h-[18px]" strokeWidth={1.85} /> },
      { id: 'messages', label: 'Messages', icon: <MessageSquare className="w-[18px] h-[18px]" strokeWidth={1.85} /> },
      { id: 'settings', label: 'Settings', icon: <Settings className="w-[18px] h-[18px]" strokeWidth={1.85} /> }
    ];

    return (
      <div className="lg:hidden fixed bottom-3 left-3 right-3 z-40 pointer-events-none flex justify-center safe-area-bottom">
        <nav
          aria-label="Mobile Navigation"
          className="pointer-events-auto w-full max-w-md bg-white/90 backdrop-blur-xl ring-1 ring-black/[0.08] shadow-[0_14px_38px_-12px_rgba(0,0,0,0.18)] rounded-[22px] p-1.5"
        >
          <div className="flex items-center justify-around gap-0.5">
            {superadminTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-colors cursor-pointer min-h-[48px] ${
                    isActive ? 'text-white font-semibold' : 'text-neutral-500 hover:text-[#111111] font-medium'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sa-bottom-nav-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 bg-[#111111] rounded-2xl"
                    />
                  )}
                  <span className="relative z-10">{tab.icon}</span>
                  <span className="relative z-10 text-[10px] tracking-tight mt-0.5 leading-none whitespace-nowrap">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    );
  }

  // Business / Personal Owner Navigation
  const isPersonal = activeWorkspaceType === 'personal';
  const ownerFeedbackCount = feedbackList.filter(
    (fb) => fb.ownerId === currentAdminBusinessOwner?.id
  ).length;

  const adminTabs: { id: AdminNavTab; label: string; icon: React.ReactNode; badge?: number }[] = isPersonal
    ? [
        { id: 'admin-analytics', label: 'Analytics', icon: <TrendingUp className="w-[18px] h-[18px]" strokeWidth={1.85} /> },
        { id: 'admin-profile', label: 'My Card', icon: <User className="w-[18px] h-[18px]" strokeWidth={1.85} /> },
        { id: 'admin-preview', label: 'Preview', icon: <Smartphone className="w-[18px] h-[18px]" strokeWidth={1.85} /> },
        { id: 'admin-feedback', label: 'Contacts', icon: <MessageSquareQuote className="w-[18px] h-[18px]" strokeWidth={1.85} />, badge: ownerFeedbackCount },
        { id: 'admin-messages', label: 'Messages', icon: <MessageSquare className="w-[18px] h-[18px]" strokeWidth={1.85} /> }
      ]
    : [
        { id: 'admin-analytics', label: 'Analytics', icon: <TrendingUp className="w-[18px] h-[18px]" strokeWidth={1.85} /> },
        { id: 'admin-profile', label: 'Business', icon: <Store className="w-[18px] h-[18px]" strokeWidth={1.85} /> },
        { id: 'admin-preview', label: 'Preview', icon: <Smartphone className="w-[18px] h-[18px]" strokeWidth={1.85} /> },
        { id: 'admin-packages', label: 'Packages', icon: <Layers className="w-[18px] h-[18px]" strokeWidth={1.85} /> },
        { id: 'admin-feedback', label: 'Feedback', icon: <MessageSquareQuote className="w-[18px] h-[18px]" strokeWidth={1.85} />, badge: ownerFeedbackCount }
      ];

  return (
    <div className="lg:hidden fixed bottom-3 left-3 right-3 z-40 pointer-events-none flex justify-center safe-area-bottom">
      <nav
        aria-label="Mobile Navigation"
        className="pointer-events-auto w-full max-w-md bg-white/90 backdrop-blur-xl ring-1 ring-black/[0.08] shadow-[0_14px_38px_-12px_rgba(0,0,0,0.18)] rounded-[22px] p-1.5"
      >
        <div className="flex items-center justify-around gap-0.5">
          {adminTabs.map((tab) => {
            const isActive = activeAdminTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => requestAdminTabNavigation(tab.id)}
                className={`relative flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-colors cursor-pointer min-h-[48px] ${
                  isActive ? 'text-white font-semibold' : 'text-neutral-500 hover:text-[#111111] font-medium'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="bo-bottom-nav-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-0 bg-[#111111] rounded-2xl"
                  />
                )}
                <span className="relative z-10">{tab.icon}</span>
                <span className="relative z-10 text-[10px] tracking-tight mt-0.5 leading-none whitespace-nowrap">
                  {tab.label}
                </span>

                {Boolean(tab.badge && tab.badge > 0) && (
                  <span
                    className={`absolute top-1 right-1.5 z-20 min-w-[15px] h-[15px] px-1 rounded-full text-[9px] font-semibold tabular-nums flex items-center justify-center ${
                      isActive ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
