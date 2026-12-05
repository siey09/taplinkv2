import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AnimatePresence, motion } from 'motion/react';
import { Radio, AlertCircle, CheckCircle2, X, Loader2 } from 'lucide-react';

type LegalModalType = 'terms' | 'privacy' | null;

export const LoginPage: React.FC = () => {
  const {
    signInWithGoogle,
    setRememberDevicePreference,
    isFirebaseConfigured,
    authError,
    clearAuthError,
    lastLogoutNotice,
    dismissLogoutNotice
  } = useApp();

  const [rememberDevice, setRememberDevice] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);

  const handleGoogleSignIn = async () => {
    if (!isFirebaseConfigured) {
      setLocalError('Sign-in is currently unavailable.');
      return;
    }
    setLocalError(null);
    clearAuthError();
    dismissLogoutNotice();
    setIsLoading(true);
    try {
      await signInWithGoogle();
    } catch {
      setLocalError('Unable to open Google Sign-In. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const displayedError = localError || authError;

  const dismissErrors = () => {
    setLocalError(null);
    clearAuthError();
  };

  return (
    <div className="min-h-screen bg-[#F6F6F7] text-[#111111] grid lg:grid-cols-12 selection:bg-[#111111] selection:text-white">
      {/* Architectural Obsidian Showcase (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-6 bg-[#111111] text-white flex-col justify-between p-12 xl:p-16 relative overflow-hidden">
        {/* Wordmark */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-white/[0.08] ring-1 ring-white/[0.12] flex items-center justify-center text-white">
            <Radio className="w-4 h-4" strokeWidth={2} />
          </div>
          <span className="text-[15px] font-semibold tracking-[-0.02em]">TapLink</span>
        </div>

        {/* Center Matte Physical NFC Card */}
        <div className="my-auto mx-auto w-full max-w-[380px]">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4 }}
            className="rounded-[24px] bg-[#19191C] ring-1 ring-white/[0.1] p-7 aspect-[1.586/1] flex flex-col justify-between shadow-[0_28px_70px_-12px_rgba(0,0,0,0.65)] transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-white text-[#111111] flex items-center justify-center">
                  <Radio className="w-3.5 h-3.5" strokeWidth={2.2} />
                </span>
                <span className="text-[13px] font-semibold tracking-[-0.01em] text-white">
                  TapLink
                </span>
              </div>
              <svg
                className="w-5 h-5 text-white/45"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M8.5 16.5a5 5 0 0 1 0-9" />
                <path d="M12 19a8.5 8.5 0 0 1 0-14" />
                <path d="M15.5 21a12 12 0 0 1 0-18" />
              </svg>
            </div>

            <div className="flex items-end justify-between">
              <div>
                <p className="text-[15px] font-medium tracking-[-0.015em] text-white">
                  Smart Digital Card
                </p>
                <p className="text-[11px] text-white/45 mt-1 font-mono tracking-wider uppercase">
                  Business · Personal · NFC
                </p>
              </div>
              <span className="text-[11px] font-mono text-white/40">taplink.ph</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 space-y-2.5"
          >
            <h1 className="text-[28px] xl:text-[32px] font-semibold tracking-[-0.03em] leading-[1.15] text-white [text-wrap:balance]">
              One tap. Every connection.
            </h1>
            <p className="text-[13px] text-white/50 leading-relaxed max-w-[35ch]">
              Manage your business card and personal digital card from one Google account.
            </p>
          </motion.div>
        </div>

        {/* Minimal Footer */}
        <p className="text-xs text-white/35">© {new Date().getFullYear()} TapLink</p>
      </aside>

      {/* Sign-In Surface */}
      <main className="col-span-12 lg:col-span-6 flex flex-col justify-between bg-[#F6F6F7] lg:bg-white px-6 py-8 sm:px-10">
        {/* Mobile Wordmark */}
        <div className="flex items-center justify-center lg:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#111111] flex items-center justify-center text-white">
              <Radio className="w-4 h-4" strokeWidth={2} />
            </div>
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#111111]">
              TapLink
            </span>
          </div>
        </div>

        <div className="hidden lg:block" aria-hidden="true" />

        {/* Auth Card / Form */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[368px] mx-auto my-auto py-8"
        >
          <div className="bg-white lg:bg-transparent rounded-3xl lg:rounded-none ring-1 ring-black/[0.06] lg:ring-0 shadow-[0_8px_30px_rgba(0,0,0,0.03)] lg:shadow-none p-7 sm:p-8 lg:p-0">
            <div className="text-center lg:text-left">
              <h2 className="text-[26px] font-semibold tracking-[-0.03em] text-[#111111]">
                Sign in
              </h2>
              <p className="text-[13px] text-[#71717A] mt-1.5">
                Continue with your TapLink Google account
              </p>
            </div>

            {/* Signed-out Notice */}
            <AnimatePresence initial={false}>
              {lastLogoutNotice && !displayedError && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  role="status"
                  className="mt-5 px-3.5 py-2.5 rounded-2xl bg-[#F4F4F5] ring-1 ring-black/[0.06] text-[#111111] text-xs flex items-center gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="flex-1">{lastLogoutNotice}</span>
                  <button
                    type="button"
                    onClick={dismissLogoutNotice}
                    aria-label="Dismiss"
                    className="text-[#71717A] hover:text-[#111111] cursor-pointer p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error Alert */}
            <AnimatePresence initial={false}>
              {displayedError && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  role="alert"
                  className="mt-5 px-3.5 py-2.5 rounded-2xl bg-red-50 ring-1 ring-red-200/70 text-red-900 text-xs flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span className="flex-1 leading-relaxed">{displayedError}</span>
                  <button
                    type="button"
                    onClick={dismissErrors}
                    aria-label="Dismiss"
                    className="text-red-600 hover:text-red-800 cursor-pointer p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Primary Google CTA */}
            <div className="mt-7 space-y-4">
              <motion.button
                type="button"
                whileTap={{ scale: 0.985 }}
                onClick={handleGoogleSignIn}
                disabled={isLoading}
                className="w-full min-h-[50px] px-4 py-3 rounded-2xl bg-[#111111] hover:bg-[#222222] text-white font-medium text-[14px] flex items-center justify-center gap-3 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white/80 shrink-0" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                      </svg>
                    </span>
                    <span className="whitespace-nowrap">Continue with Google</span>
                  </>
                )}
              </motion.button>

              <label className="flex items-center gap-2.5 text-xs text-[#71717A] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setRememberDevice(checked);
                    setRememberDevicePreference(checked);
                  }}
                  disabled={isLoading}
                  className="w-4 h-4 rounded accent-[#111111] cursor-pointer"
                />
                <span>Keep me signed in on this device</span>
              </label>
            </div>
          </div>
        </motion.div>

        {/* Minimal Footer */}
        <footer className="flex items-center justify-center gap-3 text-xs text-[#A1A1AA]">
          <button
            type="button"
            onClick={() => setLegalModal('terms')}
            className="hover:text-[#111111] transition-colors cursor-pointer"
          >
            Terms
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setLegalModal('privacy')}
            className="hover:text-[#111111] transition-colors cursor-pointer"
          >
            Privacy
          </button>
        </footer>
      </main>

      {/* Legal Modal */}
      <AnimatePresence>
        {legalModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setLegalModal(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="legal-modal-title"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: 'spring', stiffness: 440, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white ring-1 ring-black/[0.08] rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3
                  id="legal-modal-title"
                  className="text-[15px] font-semibold tracking-[-0.01em] text-[#111111]"
                >
                  {legalModal === 'terms' ? 'Terms of Service' : 'Privacy Policy'}
                </h3>
                <button
                  type="button"
                  onClick={() => setLegalModal(null)}
                  aria-label="Close"
                  className="w-8 h-8 rounded-full text-[#71717A] hover:text-[#111111] hover:bg-[#F4F4F5] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-[13px] text-[#71717A] leading-relaxed">
                {legalModal === 'terms'
                  ? 'TapLink access is limited to registered card holders and authorized administrators. Account holders are responsible for keeping their business and personal profiles accurate.'
                  : 'TapLink uses Google Sign-In strictly to verify your identity and load your authorized workspace. Signing out clears local cached session data on this device.'}
              </p>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setLegalModal(null)}
                  className="px-4 py-2 rounded-xl bg-[#111111] hover:bg-[#222222] text-white text-xs font-medium cursor-pointer transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
