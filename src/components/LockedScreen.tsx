import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { motion } from 'motion/react';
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
          iconContainer: 'bg-red-50 ring-1 ring-red-200/70',
          title: 'Account suspended',
          message:
            suspendedOwnerInfo?.reason ||
            `${suspendedOwnerInfo?.businessName || 'This account'} is currently paused. Contact TapLink support to restore access.`
        };
      case 'superadmin_locked':
        return {
          icon: <Lock className="w-5 h-5 text-amber-600" />,
          iconContainer: 'bg-amber-50 ring-1 ring-amber-200/70',
          title: 'Admin access required',
          message: 'This account does not have verified administrator permissions.'
        };
      case 'email_unverified':
        return {
          icon: <Mail className="w-5 h-5 text-red-600" />,
          iconContainer: 'bg-red-50 ring-1 ring-red-200/70',
          title: 'Verify your email',
          message: 'Verify your Google email address, then try again.'
        };
      case 'owner_not_registered':
      default:
        return {
          icon: <ShieldAlert className="w-5 h-5 text-[#111111]" />,
          iconContainer: 'bg-[#F4F4F5] ring-1 ring-black/[0.06]',
          title: 'Account not activated',
          message: 'Ask TapLink to register this Google email, or switch to your registered account.'
        };
    }
  };

  const content = getContent();
  const busy = isRecheckingAccess || isSwitching;

  return (
    <div className="min-h-screen bg-[#F6F6F7] text-[#111111] flex flex-col justify-between px-4 py-6 sm:px-6 sm:py-8">
      <header className="w-full max-w-[390px] mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#111111] flex items-center justify-center text-white">
            <Radio className="w-4 h-4" strokeWidth={2} />
          </div>
          <span className="text-[15px] font-semibold tracking-[-0.02em]">TapLink</span>
        </div>
        <button
          type="button"
          onClick={logout}
          disabled={busy}
          className="px-3 py-1.5 rounded-full text-xs font-medium text-[#71717A] hover:text-red-600 hover:bg-white inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign out</span>
        </button>
      </header>

      <motion.main
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[390px] mx-auto my-auto py-8"
      >
        <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl p-6 sm:p-7 shadow-[0_8px_30px_rgba(0,0,0,0.03)] space-y-5">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${content.iconContainer}`}
            >
              {content.icon}
            </div>
            <h1 className="text-[19px] font-semibold tracking-[-0.02em] text-[#111111]">
              {content.title}
            </h1>
          </div>

          <p className="text-[13px] text-[#71717A] leading-relaxed">{content.message}</p>

          {userEmail && (
            <div className="p-3 rounded-2xl bg-[#F6F6F7] ring-1 ring-black/[0.05] flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#111111] text-white flex items-center justify-center font-semibold text-xs overflow-hidden shrink-0">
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
                <p className="text-xs font-semibold text-[#111111] truncate">{userName}</p>
                <p className="text-[11px] text-[#71717A] font-mono truncate">{userEmail}</p>
              </div>
            </div>
          )}

          <div className="space-y-2.5 pt-1">
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={recheckAccess}
              disabled={busy}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#111111] hover:bg-[#222222] text-white font-medium text-[13px] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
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
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={handleSwitchAccount}
              disabled={busy}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#F4F4F5] hover:bg-[#EAEAEF] text-[#111111] font-medium text-[13px] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSwitching ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#71717A]" />
                  <span>Switching...</span>
                </>
              ) : (
                <>
                  <ArrowLeftRight className="w-3.5 h-3.5 text-[#71717A]" />
                  <span>Switch Google account</span>
                </>
              )}
            </motion.button>
          </div>
        </div>
      </motion.main>

      <div aria-hidden="true" className="h-4" />
    </div>
  );
};
