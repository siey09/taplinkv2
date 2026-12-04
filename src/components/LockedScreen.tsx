import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Radio,
  Lock,
  LogOut,
  ShieldAlert,
  Ban,
  Mail,
  RefreshCw,
  ArrowLeftRight,
  Loader2
} from 'lucide-react';

export const LockedScreen: React.FC = () => {
  const {
    authAccessState,
    firebaseUser,
    suspendedOwnerInfo,
    recheckAccess,
    isRecheckingAccess,
    switchGoogleAccount,
    logout
  } = useApp();

  const [isSwitching, setIsSwitching] = useState(false);

  const handleSwitchAccount = async () => {
    setIsSwitching(true);
    try {
      await switchGoogleAccount();
    } finally {
      setIsSwitching(false);
    }
  };

  const userEmail = firebaseUser?.email || suspendedOwnerInfo?.email || '';
  const userName = firebaseUser?.displayName || 'Google Account';
  const userInitial = (userName || userEmail || 'U').trim().charAt(0).toUpperCase();

  const getContent = () => {
    switch (authAccessState) {
      case 'owner_suspended':
        return {
          icon: <Ban className="w-5 h-5 text-red-600" />,
          iconContainer: 'bg-red-50 border-red-200',
          title: 'Account suspended',
          message:
            suspendedOwnerInfo?.reason ||
            `${suspendedOwnerInfo?.businessName || 'This business'} is currently paused. Contact TapLink support to restore access.`
        };
      case 'superadmin_locked':
        return {
          icon: <Lock className="w-5 h-5 text-amber-600" />,
          iconContainer: 'bg-amber-50 border-amber-200',
          title: 'Admin access required',
          message: 'This account does not have verified administrator permissions.'
        };
      case 'email_unverified':
        return {
          icon: <Mail className="w-5 h-5 text-red-600" />,
          iconContainer: 'bg-red-50 border-red-200',
          title: 'Verify your email',
          message: 'Verify your Google email address, then try again.'
        };
      case 'owner_not_registered':
      default:
        return {
          icon: <ShieldAlert className="w-5 h-5 text-teal-600" />,
          iconContainer: 'bg-teal-50 border-teal-200',
          title: 'Account not activated',
          message: 'Ask TapLink to register this Google email, or switch to your business account.'
        };
    }
  };

  const content = getContent();
  const busy = isRecheckingAccess || isSwitching;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col justify-between px-4 py-6 sm:px-6 sm:py-8">
      <header className="w-full max-w-sm mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#0B1329] flex items-center justify-center text-teal-400">
            <Radio className="w-4 h-4" />
          </div>
          <span className="text-base font-bold tracking-tight">TapLink</span>
        </div>
        <button
          type="button"
          onClick={logout}
          disabled={busy}
          className="text-xs font-medium text-slate-500 hover:text-slate-900 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign out</span>
        </button>
      </header>

      <main className="w-full max-w-sm mx-auto my-auto py-8">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${content.iconContainer}`}
            >
              {content.icon}
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">{content.title}</h1>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">{content.message}</p>

          {userEmail && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-semibold text-xs overflow-hidden shrink-0">
                {firebaseUser?.photoURL ? (
                  <img
                    src={firebaseUser.photoURL}
                    alt={userName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  userInitial
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-900 truncate">{userName}</p>
                <p className="text-xs text-slate-500 font-mono truncate">{userEmail}</p>
              </div>
            </div>
          )}

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={recheckAccess}
              disabled={busy}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {isRecheckingAccess ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Checking...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Try again</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSwitchAccount}
              disabled={busy}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs flex items-center justify-center gap-2 border border-slate-200 transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSwitching ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
                  <span>Switching...</span>
                </>
              ) : (
                <>
                  <ArrowLeftRight className="w-3.5 h-3.5 text-slate-500" />
                  <span>Switch Google account</span>
                </>
              )}
            </button>
          </div>
        </div>
      </main>

      <div aria-hidden="true" className="h-4" />
    </div>
  );
};
