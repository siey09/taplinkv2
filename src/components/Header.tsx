import React from 'react';
import { useApp } from '../context/AppContext';
import { LogOut, ShieldCheck, Store, Radio, MessageSquare } from 'lucide-react';

interface HeaderProps {
  onOpenMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = () => {
  const {
    currentRole,
    currentUser,
    userProfile,
    setIsProfileModalOpen,
    logout,
    activeTab,
    activeAdminTab,
    requestAdminTabNavigation,
    currentAdminBusinessOwner
  } = useApp();

  const getBreadcrumb = () => {
    if (currentRole === 'superadmin') {
      switch (activeTab) {
        case 'owners':
          return { main: 'Business Owners', sub: 'Business Directory' };
        case 'nfc-cards':
          return { main: 'NFC Card Inventory', sub: 'Hardware Pool & Taps' };
        case 'messages':
          return { main: 'Messages & Support', sub: 'Owner Support Conversations' };
        case 'settings':
          return { main: 'Settings', sub: 'Platform Configuration' };
        default:
          return { main: 'Business Owners', sub: 'Business Directory' };
      }
    } else {
      switch (activeAdminTab) {
        case 'admin-profile':
          return { main: 'Business Profile', sub: 'Information & Review Links' };
        case 'admin-preview':
          return { main: 'Customer Landing Page', sub: 'NFC Card Mobile Preview' };
        case 'admin-analytics':
          return { main: 'Analytics', sub: 'Taps, Scans, & Outbound Clicks' };
        case 'admin-packages':
          return { main: 'Service Packages', sub: 'Tier Allocation & Scope' };
        case 'admin-feedback':
          return { main: 'Private Feedback', sub: 'Customer Inbox' };
        case 'admin-messages':
          return { main: 'Messages & Support', sub: 'Direct Chat with TapLink Admin' };
        default:
          return { main: 'Analytics', sub: 'Taps, Scans, & Outbound Clicks' };
      }
    }
  };

  const breadcrumb = getBreadcrumb();

  return (
    <header className="h-14 sm:h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30 shadow-2xs">
      {/* Title & Brand */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="lg:hidden w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-600 shrink-0">
          <Radio className="w-4 h-4" />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 truncate">
            <span className="font-semibold text-slate-900 truncate">{breadcrumb.main}</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="text-[11px] text-slate-500 hidden sm:inline truncate">{breadcrumb.sub}</span>
          </div>
        </div>
      </div>

      {/* User info & Sign out */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={() => setIsProfileModalOpen(true)}
          className="flex items-center gap-2 text-xs transition-opacity hover:opacity-80 cursor-pointer"
          title="Open User Profile"
        >
          <div
            className={`w-6 h-6 rounded-full overflow-hidden flex items-center justify-center font-bold text-[10px] font-mono shrink-0 ${
              currentRole === 'superadmin' ? 'bg-teal-600 text-white' : 'bg-slate-800 text-white'
            }`}
          >
            {userProfile?.photoDataUrl || currentUser?.photoURL ? (
              <img
                src={userProfile?.photoDataUrl || currentUser?.photoURL}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              currentUser?.avatarText || (currentRole === 'superadmin' ? 'SA' : 'BO')
            )}
          </div>
          <div className="hidden sm:block max-w-[130px] truncate text-left">
            <span className="block text-[11px] font-medium text-slate-800 truncate">
              {userProfile?.displayName || currentUser?.name || (currentRole === 'superadmin' ? 'Superadmin' : 'Owner')}
            </span>
          </div>
        </button>

        {currentRole === 'business_owner' && (
          <button
            type="button"
            onClick={() => requestAdminTabNavigation('admin-messages')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer min-h-[44px] ${
              activeAdminTab === 'admin-messages'
                ? 'bg-teal-600 text-white font-semibold shadow-xs'
                : 'text-slate-700 bg-white hover:bg-slate-100 border border-slate-200'
            }`}
            aria-label="Messages with TapLink"
            title="Messages with TapLink"
          >
            <MessageSquare className={`w-3.5 h-3.5 ${activeAdminTab === 'admin-messages' ? 'text-white' : 'text-teal-600'}`} />
            <span className="hidden xs:inline">Messages</span>
          </button>
        )}

        {/* Clean Sign-out control */}
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 bg-white hover:bg-red-50 border border-slate-200 hover:border-red-200 rounded-lg transition-colors cursor-pointer min-h-[36px]"
          title="Sign out"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden xs:inline text-xs">Sign out</span>
        </button>
      </div>
    </header>
  );
};
