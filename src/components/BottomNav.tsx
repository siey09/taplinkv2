import React from 'react';
import { useApp } from '../context/AppContext';
import { NavTab, AdminNavTab } from '../types';
import {
  LayoutDashboard,
  Users,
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
    setActiveAdminTab,
    requestAdminTabNavigation,
    hasUnsavedProfileChanges,
    feedbackList,
    currentAdminBusinessOwner
  } = useApp();

  if (currentRole === 'superadmin') {
    const superadminTabs: { id: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
      { id: 'owners', label: 'Owners', icon: <Users className="w-4 h-4" /> },
      { id: 'nfc-cards', label: 'Cards', icon: <CreditCard className="w-4 h-4" /> },
      { id: 'messages', label: 'Messages', icon: <MessageSquare className="w-4 h-4" /> },
      { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> }
    ];

    return (
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-md border-t border-slate-800/90 px-1 py-1 safe-area-bottom shadow-2xl"
      >
        <div className="flex items-center justify-around max-w-md mx-auto">
          {superadminTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all cursor-pointer min-h-[48px] relative ${
                  isActive
                    ? 'text-teal-400 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                    isActive ? 'bg-teal-500/15' : 'bg-transparent'
                  }`}
                >
                  {tab.icon}
                </div>
                <span className="text-[10px] tracking-tight mt-0.5 leading-none">
                  {tab.label}
                </span>

                {Boolean(tab.badge && tab.badge > 0) && (
                  <span className="absolute top-1 right-2 min-w-[16px] h-4 px-1 rounded-full bg-teal-500 text-slate-950 text-[9px] font-bold flex items-center justify-center">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    );
  }

  // Business Owner Navigation
  const ownerFeedbackCount = feedbackList.filter(
    (fb) => fb.ownerId === currentAdminBusinessOwner?.id
  ).length;

  const adminTabs: { id: AdminNavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'admin-analytics', label: 'Analytics', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'admin-profile', label: 'Business', icon: <Store className="w-4 h-4" /> },
    { id: 'admin-preview', label: 'Preview', icon: <Smartphone className="w-4 h-4" /> },
    { id: 'admin-packages', label: 'Packages', icon: <Layers className="w-4 h-4" /> },
    { id: 'admin-feedback', label: 'Feedback', icon: <MessageSquareQuote className="w-4 h-4" />, badge: ownerFeedbackCount }
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-md border-t border-slate-800/90 px-1 py-1 safe-area-bottom shadow-2xl"
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        {adminTabs.map((tab) => {
          const isActive = activeAdminTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (activeAdminTab === 'admin-profile' && tab.id === 'admin-preview' && hasUnsavedProfileChanges) {
                  requestAdminTabNavigation(tab.id);
                } else {
                  setActiveAdminTab(tab.id);
                }
              }}
              className={`flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all cursor-pointer min-h-[48px] relative ${
                isActive
                  ? 'text-teal-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                  isActive ? 'bg-teal-500/15' : 'bg-transparent'
                }`}
              >
                {tab.icon}
              </div>
              <span className="text-[10px] tracking-tight mt-0.5 leading-none">
                {tab.label}
              </span>

              {Boolean(tab.badge && tab.badge > 0) && (
                <span className="absolute top-1 right-2 min-w-[16px] h-4 px-1 rounded-full bg-teal-500 text-slate-950 text-[9px] font-bold flex items-center justify-center">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
