import React from 'react';
import { useApp } from '../../context/AppContext';
import { AdminNavTab } from '../../types';
import { motion } from 'motion/react';
import {
  Radio,
  Store,
  User,
  Smartphone,
  TrendingUp,
  MessageSquare,
  MessageSquareQuote,
  Layers,
  LogOut,
  ArrowLeftRight
} from 'lucide-react';

interface AdminSidebarProps {
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = () => {
  const {
    activeAdminTab,
    requestAdminTabNavigation,
    activeWorkspaceType,
    openWorkspacePicker,
    currentAdminBusinessOwner,
    feedbackList,
    logout
  } = useApp();

  const owner = currentAdminBusinessOwner;
  const isPersonal = activeWorkspaceType === 'personal';
  const ownerFeedbackCount = feedbackList.filter((fb) => fb.ownerId === owner?.id).length;
  const activePackage = isPersonal ? 'Personal Card' : owner?.package || 'Package 1';
  const identityPhoto = isPersonal ? owner?.personalData?.photoUrl || '' : owner?.logoUrl || '';
  const identityTitle = isPersonal
    ? owner?.personalData?.fullName?.trim() || owner?.name || 'Personal Card'
    : owner?.businessName || 'Business Card';

  const navItems: { id: AdminNavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: 'admin-analytics',
      label: 'Analytics',
      icon: <TrendingUp className="w-[17px] h-[17px]" strokeWidth={1.8} />
    },
    {
      id: 'admin-profile',
      label: isPersonal ? 'My Card' : 'Business',
      icon: isPersonal ? (
        <User className="w-[17px] h-[17px]" strokeWidth={1.8} />
      ) : (
        <Store className="w-[17px] h-[17px]" strokeWidth={1.8} />
      )
    },
    {
      id: 'admin-preview',
      label: 'Preview',
      icon: <Smartphone className="w-[17px] h-[17px]" strokeWidth={1.8} />
    },
    ...(!isPersonal
      ? [
          {
            id: 'admin-packages' as AdminNavTab,
            label: 'Packages',
            icon: <Layers className="w-[17px] h-[17px]" strokeWidth={1.8} />
          }
        ]
      : []),
    {
      id: 'admin-feedback',
      label: isPersonal ? 'Contacts' : 'Feedback',
      icon: <MessageSquareQuote className="w-[17px] h-[17px]" strokeWidth={1.8} />,
      badge: ownerFeedbackCount > 0 ? ownerFeedbackCount : undefined
    },
    {
      id: 'admin-messages',
      label: 'Messages',
      icon: <MessageSquare className="w-[17px] h-[17px]" strokeWidth={1.8} />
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

      {/* Active Workspace Identity + Switcher */}
      <div className="mx-3 mb-4 rounded-2xl bg-[#F6F6F7] p-3 space-y-2.5">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 ${isPersonal ? 'rounded-full' : 'rounded-xl'} bg-[#111111] text-white overflow-hidden flex items-center justify-center text-xs font-semibold shrink-0 ring-1 ring-black/[0.06]`}
          >
            {identityPhoto ? (
              <img
                src={identityPhoto}
                alt={identityTitle}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              identityTitle.charAt(0).toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <p
              className="text-[13px] font-semibold text-[#111111] truncate leading-snug"
              title={identityTitle}
            >
              {identityTitle}
            </p>
            <p className="text-[11px] text-neutral-500 truncate mt-0.5">{activePackage}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={openWorkspacePicker}
          className="w-full py-1.5 px-2.5 rounded-xl bg-white hover:bg-neutral-50 text-[#111111] ring-1 ring-black/[0.06] text-[11.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <ArrowLeftRight className="w-3 h-3 text-neutral-500" strokeWidth={1.9} />
          <span>Switch card</span>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto" aria-label="Owner Navigation">
        {navItems.map((item) => {
          const isActive = activeAdminTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => requestAdminTabNavigation(item.id)}
              className={`relative w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] transition-colors text-left cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'text-[#111111] font-semibold'
                  : 'text-neutral-500 hover:bg-black/[0.03] hover:text-[#111111] font-medium'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="owner-sidebar-active"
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
