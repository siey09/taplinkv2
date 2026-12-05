import React from 'react';
import { useApp } from '../context/AppContext';
import { LogOut, Radio, MessageSquare, ArrowLeftRight } from 'lucide-react';

interface HeaderProps {
  onOpenMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = () => {
  const {
    currentRole,
    currentUser,
    userProfile,
    activeWorkspaceType,
    openWorkspacePicker,
    setIsProfileModalOpen,
    logout,
    activeTab,
    activeAdminTab,
    requestAdminTabNavigation
  } = useApp();

  const isPersonalOwner = activeWorkspaceType === 'personal';

  const getTitle = () => {
    if (currentRole === 'superadmin') {
      switch (activeTab) {
        case 'owners':
          return 'Business Cards';
        case 'personal-cards':
          return 'Personal Cards';
        case 'nfc-cards':
          return 'NFC Cards';
        case 'messages':
          return 'Messages';
        case 'settings':
          return 'Settings';
        default:
          return 'Business Cards';
      }
    }

    switch (activeAdminTab) {
      case 'admin-profile':
        return isPersonalOwner ? 'My Card' : 'Business';
      case 'admin-preview':
        return 'Preview';
      case 'admin-analytics':
        return 'Analytics';
      case 'admin-packages':
        return 'Packages';
      case 'admin-feedback':
        return isPersonalOwner ? 'Contacts' : 'Feedback';
      case 'admin-messages':
        return 'Messages';
      default:
        return 'Analytics';
    }
  };

  return (
    <header className="h-14 sm:h-16 bg-[#F6F6F7]/85 backdrop-blur-xl border-b border-black/[0.06] px-4 sm:px-8 flex items-center justify-between gap-3 sticky top-0 z-30">
      {/* Left: Mobile Brand + Context */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="lg:hidden w-7 h-7 rounded-[9px] bg-[#111111] flex items-center justify-center text-white shrink-0">
          <Radio className="w-3.5 h-3.5" />
        </div>

        <span className="text-sm font-semibold text-[#111111] tracking-tight truncate">
          {getTitle()}
        </span>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {currentRole === 'business_owner' && (
          <>
            <button
              type="button"
              onClick={openWorkspacePicker}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-full text-neutral-600 hover:text-[#111111] hover:bg-black/[0.05] transition-colors cursor-pointer min-h-[38px] whitespace-nowrap"
              aria-label="Switch card"
              title="Switch between Business and Personal Card"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" strokeWidth={1.85} />
              <span className="hidden sm:inline">Switch card</span>
            </button>

            <button
              type="button"
              onClick={() => requestAdminTabNavigation('admin-messages')}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-full transition-colors cursor-pointer min-h-[38px] whitespace-nowrap ${
                activeAdminTab === 'admin-messages'
                  ? 'bg-[#111111] text-white'
                  : 'text-neutral-600 hover:text-[#111111] hover:bg-black/[0.05]'
              }`}
              aria-label="Messages with TapLink"
              title="Messages with TapLink"
            >
              <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.85} />
              <span className="hidden xs:inline">Messages</span>
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => setIsProfileModalOpen(true)}
          className="flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-full hover:bg-black/[0.05] transition-colors cursor-pointer min-h-[40px]"
          title="Account"
        >
          <div className="w-7 h-7 rounded-full overflow-hidden flex items-center justify-center font-semibold text-[11px] shrink-0 bg-[#111111] text-white ring-1 ring-black/[0.08]">
            {userProfile?.photoDataUrl || currentUser?.photoURL ? (
              <img
                src={userProfile?.photoDataUrl || currentUser?.photoURL}
                alt="Profile"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              currentUser?.avatarText || (currentRole === 'superadmin' ? 'SA' : 'BO')
            )}
          </div>
          <span className="hidden sm:block max-w-[120px] truncate text-xs font-medium text-neutral-700">
            {userProfile?.displayName || currentUser?.name || (currentRole === 'superadmin' ? 'Superadmin' : 'Owner')}
          </span>
        </button>

        <button
          type="button"
          onClick={logout}
          className="lg:hidden flex items-center justify-center w-10 h-10 text-neutral-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors cursor-pointer min-h-[44px] min-w-[44px]"
          title="Sign out"
          aria-label="Sign out"
        >
          <LogOut className="w-4 h-4" strokeWidth={1.8} />
        </button>
      </div>
    </header>
  );
};
