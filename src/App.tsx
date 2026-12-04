import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { BusinessOwnersView } from './components/BusinessOwnersView';
import { PackagesView } from './components/PackagesView';
import { NfcCardsView } from './components/NfcCardsView';
import { FeedbackView } from './components/FeedbackView';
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
import { PublicCardLandingView } from './components/PublicCardLandingView';
import { Radio, AlertCircle } from 'lucide-react';

const DashboardContent: React.FC = () => {
  const {
    currentRole,
    activeTab,
    activeAdminTab,
    isUnsavedModalOpen,
    confirmDiscardAndNavigate,
    cancelAdminTabNavigation
  } = useApp();

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar (lg screens) */}
      {currentRole === 'superadmin' ? <Sidebar /> : <AdminSidebar />}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <Header />

        {/* Responsive Container with padding-bottom for mobile bottom navigation */}
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-36 lg:pb-16">
          {/* 1. Superadmin Views */}
          {currentRole === 'superadmin' && (
            <>
              {activeTab === 'owners' && <BusinessOwnersView />}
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
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (lg:hidden) */}
      <BottomNav />

      {/* Global Interactive Overlays */}
      <OwnerDetailDrawer />
      <ChangePackageModal />
      <AddOwnerModal />
      <AddCardModal />
      <LandingPageSimulator />
      <ProfileModal />

      {/* Global Unsaved Changes Guard Modal */}
      {isUnsavedModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="unsaved-modal-title" className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4 text-slate-800">
            <div className="flex items-center gap-3 text-amber-600">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <h3 id="unsaved-modal-title" className="font-bold text-base text-slate-900">Unsaved Business Changes</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              You have unsaved changes in your business editor. Would you like to discard them or stay and save?
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={cancelAdminTabNavigation}
                className="w-full sm:w-auto px-4 py-2 border border-slate-300 rounded-xl hover:bg-slate-50 font-medium cursor-pointer"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={confirmDiscardAndNavigate}
                className="w-full sm:w-auto px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-medium rounded-xl shadow-xs cursor-pointer"
              >
                Discard & Navigate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const AuthGate: React.FC = () => {
  const { authAccessState } = useApp();

  if (authAccessState === 'loading') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6">
        <div className="flex flex-col items-center text-center max-w-xs">
          <div className="w-12 h-12 rounded-2xl bg-[#0B1329] flex items-center justify-center text-teal-400 shadow-sm">
            <Radio className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-900 mt-4">TapLink</p>
          <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-500">
            <span
              className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 border-t-teal-600 animate-spin"
              aria-hidden="true"
            />
            <span>Verifying your TapLink workspace...</span>
          </div>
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

  return <DashboardContent />;
};

export default function App() {
  const publicCardId =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('card')?.trim() || ''
      : '';

  if (publicCardId) {
    return <PublicCardLandingView cardId={publicCardId} />;
  }

  return (
    <AppProvider>
      <AuthGate />
      <ToastContainer />
    </AppProvider>
  );
}
