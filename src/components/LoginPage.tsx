import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Radio, AlertCircle, CheckCircle2, X, Loader2 } from 'lucide-react';

type PortalPreference = 'owner' | 'superadmin';
type LegalModalType = 'terms' | 'privacy' | null;

export const LoginPage: React.FC = () => {
  const {
    signInWithGoogle,
    isFirebaseConfigured,
    authError,
    clearAuthError,
    lastLogoutNotice,
    dismissLogoutNotice
  } = useApp();

  const [portal, setPortal] = useState<PortalPreference>('owner');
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
      await signInWithGoogle({
        rememberDevice,
        preferredPortal: portal
      });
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
    <div className="min-h-screen bg-white text-slate-900 grid lg:grid-cols-12 selection:bg-teal-600 selection:text-white">
      {/* Minimal Modern Brand Panel (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-6 bg-[#0B1329] text-white flex-col justify-between p-12 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-28 w-96 h-96 rounded-full bg-teal-500/[0.08] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-24 w-80 h-80 rounded-full bg-sky-500/[0.06] blur-3xl"
        />

        {/* Wordmark */}
        <div className="relative z-10 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-teal-500/15 border border-teal-400/25 flex items-center justify-center text-teal-300">
            <Radio className="w-4 h-4" />
          </div>
          <span className="text-base font-bold tracking-tight">TapLink</span>
        </div>

        {/* Center Minimal NFC Card Visual */}
        <div className="relative z-10 my-auto mx-auto w-full max-w-sm">
          <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-[#0F172A] to-slate-950 border border-slate-700/70 p-7 aspect-[1.586/1] flex flex-col justify-between shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-teal-400" />
                <span className="text-sm font-semibold tracking-tight text-white">TapLink</span>
              </div>
              <svg
                className="w-6 h-6 text-slate-400"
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
                <p className="text-base font-semibold tracking-tight text-white">
                  Smart Business Card
                </p>
                <p className="text-xs text-slate-400 mt-0.5 font-mono">NFC · QR</p>
              </div>
              <span className="text-xs font-mono text-teal-300">taplink</span>
            </div>
          </div>

          <h1 className="text-2xl xl:text-3xl font-bold tracking-tight text-white mt-8 [text-wrap:balance]">
            Tap. Connect. Grow.
          </h1>
        </div>

        {/* Minimal Footer */}
        <p className="relative z-10 text-xs text-slate-500">
          © {new Date().getFullYear()} TapLink
        </p>
      </aside>

      {/* Clean Modern Sign-In Panel */}
      <main className="col-span-12 lg:col-span-6 flex flex-col justify-between bg-[#F8FAFC] lg:bg-white px-6 py-8 sm:px-10">
        {/* Mobile Wordmark */}
        <div className="flex items-center justify-center lg:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0B1329] flex items-center justify-center text-teal-400">
              <Radio className="w-4 h-4" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">TapLink</span>
          </div>
        </div>

        <div className="hidden lg:block" aria-hidden="true" />

        {/* Auth Form */}
        <div className="w-full max-w-[360px] mx-auto my-auto py-8">
          <div className="bg-white lg:bg-transparent rounded-2xl lg:rounded-none border border-slate-200/80 lg:border-0 p-6 sm:p-8 lg:p-0 shadow-xs lg:shadow-none">
            <div className="text-center lg:text-left">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Sign in
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Continue with your TapLink Google account
              </p>
            </div>

            {/* Minimal Role Segmented Control */}
            <div
              role="tablist"
              aria-label="Account role"
              className="mt-6 grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl"
            >
              <button
                type="button"
                role="tab"
                aria-selected={portal === 'owner'}
                onClick={() => setPortal('owner')}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  portal === 'owner'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Business Owner
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={portal === 'superadmin'}
                onClick={() => setPortal('superadmin')}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  portal === 'superadmin'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Admin
              </button>
            </div>

            {/* Signed-out Notice */}
            {lastLogoutNotice && !displayedError && (
              <div
                role="status"
                className="mt-4 px-3 py-2.5 rounded-xl bg-teal-50 border border-teal-200/80 text-teal-900 text-xs flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                <span className="flex-1">{lastLogoutNotice}</span>
                <button
                  type="button"
                  onClick={dismissLogoutNotice}
                  aria-label="Dismiss"
                  className="text-teal-700 hover:text-teal-900 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Error Alert */}
            {displayedError && (
              <div
                role="alert"
                className="mt-4 px-3 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span className="flex-1 leading-relaxed">{displayedError}</span>
                <button
                  type="button"
                  onClick={dismissErrors}
                  aria-label="Dismiss"
                  className="text-red-600 hover:text-red-800 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Primary Google CTA */}
            <div className="mt-6 space-y-4">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isLoading}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-semibold text-sm flex items-center justify-center gap-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 disabled:opacity-65 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-teal-300 shrink-0" />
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
              </button>

              <label className="flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  disabled={isLoading}
                  className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-600 cursor-pointer"
                />
                <span>Keep me signed in</span>
              </label>
            </div>
          </div>
        </div>

        {/* Quiet Minimal Footer */}
        <footer className="flex items-center justify-center gap-3 text-xs text-slate-400">
          <button
            type="button"
            onClick={() => setLegalModal('terms')}
            className="hover:text-slate-700 cursor-pointer"
          >
            Terms
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setLegalModal('privacy')}
            className="hover:text-slate-700 cursor-pointer"
          >
            Privacy
          </button>
        </footer>
      </main>

      {/* Concise Legal Modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLegalModal(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="legal-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 id="legal-modal-title" className="text-sm font-bold text-slate-900">
                {legalModal === 'terms' ? 'Terms of Service' : 'Privacy Policy'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {legalModal === 'terms'
                ? 'TapLink access is limited to registered business owners and authorized administrators. Owners are responsible for keeping their business profile and links accurate.'
                : 'TapLink uses Google Sign-In strictly to verify your identity and load your authorized workspace. Signing out clears local cached session data on this device.'}
            </p>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
