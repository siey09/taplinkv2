import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { BusinessOwnersView } from './components/BusinessOwnersView';
import { PackagesView } from './components/PackagesView';
import { NfcCardsView } from './components/NfcCardsView';
import { SuperadminMessagesView } from './components/SuperadminMessagesView';
import { SettingsView } from './components/SettingsView';
import { OwnerDetailDrawer } from './components/OwnerDetailDrawer';
import { ChangePackageModal } from './components/ChangePackageModal';
import { AddOwnerModal } from './components/AddOwnerModal';
import { AddCardModal } from './components/AddCardModal';
import { LandingPageSimulator } from './components/LandingPageSimulator';
import { ProfileModal } from './components/ProfileModal';
import { ToastContainer } from './components/Toast';

// Admin (Business Owner) Views
import { AdminSidebar } from './components/admin/AdminSidebar';
import { AdminProfileView } from './components/admin/AdminProfileView';
import { AdminLandingPreviewView } from './components/admin/AdminLandingPreviewView';
import { AdminAnalyticsView } from './components/admin/AdminAnalyticsView';
import { AdminFeedbackView } from './components/admin/AdminFeedbackView';
import { AdminMessagesView } from './components/admin/AdminMessagesView';

// Auth & Access Gate Views
import { LoginPage } from './components/LoginPage';
import { LockedScreen } from './components/LockedScreen';
import { WorkspaceSelectorScreen } from './components/WorkspaceSelectorScreen';
import { PublicCardLandingView } from './components/PublicCardLandingView';
import { Radio, AlertCircle } from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';

const smoothEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

const DashboardContent: React.FC = () => {
  const {
    currentRole,
    activeTab,
    activeAdminTab,
    activeWorkspaceType,
    isUnsavedModalOpen,
    confirmDiscardAndNavigate,
    cancelAdminTabNavigation
  } = useApp();

  const viewKey =
    currentRole === 'superadmin'
      ? `sa-${activeTab}`
      : `bo-${activeWorkspaceType || 'business'}-${activeAdminTab}`;

  return (
    <div className="min-h-screen bg-[#F6F6F7] text-[#111111] flex flex-col lg:flex-row">
      {/* Desktop Sidebar (lg screens) */}
      {currentRole === 'superadmin' ? <Sidebar /> : <AdminSidebar />}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-[256px] min-w-0">
        <Header />

        {/* Responsive Viewport with Fluid View Transitions */}
        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-9 max-w-6xl w-full mx-auto pb-28 lg:pb-16">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={viewKey}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: smoothEase }}
            >
              {/* 1. Superadmin Views */}
              {currentRole === 'superadmin' && (
                <>
                  {activeTab === 'owners' && <BusinessOwnersView mode="business" />}
                  {activeTab === 'personal-cards' && <BusinessOwnersView mode="personal" />}
                  {activeTab === 'nfc-cards' && <NfcCardsView />}
                  {activeTab === 'messages' && <SuperadminMessagesView />}
                  {activeTab === 'settings' && <SettingsView />}
                </>
              )}

              {/* 2. Admin (Business Owner) Views */}
              {currentRole === 'business_owner' && (
                <>
                  {activeAdminTab === 'admin-profile' && <AdminProfileView />}
                  {activeAdminTab === 'admin-preview' && <AdminLandingPreviewView />}
                  {activeAdminTab === 'admin-analytics' && <AdminAnalyticsView />}
                  {activeAdminTab === 'admin-feedback' && <AdminFeedbackView />}
                  {activeAdminTab === 'admin-packages' && <PackagesView />}
                  {activeAdminTab === 'admin-messages' && <AdminMessagesView />}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Floating Mobile Bottom Navigation Dock (lg:hidden) */}
      <BottomNav />

      {/* Global Interactive Overlays */}
      <OwnerDetailDrawer />
      <ChangePackageModal />
      <AddOwnerModal />
      <AddCardModal />
      <LandingPageSimulator />
      <ProfileModal />

      {/* Global Unsaved Changes Guard Modal */}
      <AnimatePresence>
        {isUnsavedModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="unsaved-modal-title"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: 'spring', stiffness: 440, damping: 32 }}
              className="bg-white rounded-3xl ring-1 ring-black/[0.08] max-w-sm w-full p-6 shadow-2xl space-y-4 text-[#111111]"
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                <h3 id="unsaved-modal-title" className="font-semibold text-base tracking-tight">
                  Unsaved changes
                </h3>
              </div>
              <p className="text-sm text-neutral-500 leading-relaxed">
                You have unsaved edits. Discard them or stay to save?
              </p>
              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={cancelAdminTabNavigation}
                  className="px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  Stay
                </button>
                <button
                  type="button"
                  onClick={confirmDiscardAndNavigate}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  Discard
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const AuthGate: React.FC = () => {
  const { authAccessState, currentRole, activeWorkspaceType } = useApp();

  if (authAccessState === 'loading') {
    return (
      <div className="min-h-screen bg-[#F6F6F7] flex flex-col items-center justify-center p-6">
        <div className="flex flex-col items-center text-center max-w-xs">
          <div className="w-11 h-11 rounded-2xl bg-[#111111] flex items-center justify-center text-white shadow-sm">
            <Radio className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-[#111111] mt-4 tracking-tight">TapLink</p>
          <span
            className="mt-3 w-4 h-4 rounded-full border-2 border-neutral-300 border-t-[#111111] animate-spin"
            aria-label="Loading workspace"
          />
        </div>
      </div>
    );
  }

  if (authAccessState === 'unauthenticated') {
    return <LoginPage />;
  }

  if (
    authAccessState === 'superadmin_locked' ||
    authAccessState === 'owner_not_registered' ||
    authAccessState === 'owner_suspended' ||
    authAccessState === 'email_unverified'
  ) {
    return <LockedScreen />;
  }

  if (currentRole === 'business_owner' && activeWorkspaceType === null) {
    return <WorkspaceSelectorScreen />;
  }

  return <DashboardContent />;
};

export default function App() {
  const publicCardId =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('card')?.trim() || ''
      : '';

  if (publicCardId) {
    return (
      <MotionConfig reducedMotion="user">
        <PublicCardLandingView cardId={publicCardId} />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <AuthGate />
        <ToastContainer />
      </AppProvider>
    </MotionConfig>
  );
}
