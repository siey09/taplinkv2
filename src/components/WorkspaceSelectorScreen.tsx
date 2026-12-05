import React from 'react';
import { useApp } from '../context/AppContext';
import { motion } from 'motion/react';
import { Radio, Store, User, ArrowRight, LogOut } from 'lucide-react';

const smoothEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const WorkspaceSelectorScreen: React.FC = () => {
  const {
    currentUser,
    userProfile,
    currentAdminBusinessOwner,
    selectWorkspaceType,
    logout
  } = useApp();

  const owner = currentAdminBusinessOwner;
  const businessName = owner?.businessName?.trim() || 'My Business';
  const businessSubtitle = [owner?.category?.trim(), owner?.package].filter(Boolean).join(' · ');

  const personalPhoto = owner?.personalData?.photoUrl?.trim() || '';
  const personalName =
    owner?.personalData?.fullName?.trim() ||
    userProfile?.displayName ||
    owner?.name ||
    currentUser?.name ||
    'Personal Profile';
  const personalNickname = owner?.personalData?.nickname?.trim()
    ? owner.personalData.nickname.trim().startsWith('@')
      ? owner.personalData.nickname.trim()
      : `@${owner.personalData.nickname.trim()}`
    : '';
  const personalSubtitle =
    [personalNickname, owner?.personalData?.headline?.trim() || owner?.personalData?.jobTitle?.trim()]
      .filter(Boolean)
      .join(' · ') || 'Ready to customize';

  const accountEmail = currentUser?.email || owner?.email || '';

  return (
    <div className="min-h-screen bg-[#F6F6F7] text-[#111111] flex flex-col justify-between px-4 py-6 sm:px-8 sm:py-8">
      {/* Top Bar */}
      <header className="w-full max-w-3xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-[#111111] flex items-center justify-center text-white">
            <Radio className="w-4 h-4" strokeWidth={2} />
          </div>
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#111111]">
            TapLink
          </span>
        </div>

        <div className="flex items-center gap-3 min-w-0">
          {accountEmail && (
            <span className="hidden sm:inline text-xs font-mono text-[#71717A] truncate max-w-[220px]">
              {accountEmail}
            </span>
          )}
          <button
            type="button"
            onClick={logout}
            className="px-3.5 py-2 rounded-full text-xs font-medium text-[#71717A] hover:text-red-600 hover:bg-white ring-1 ring-transparent hover:ring-black/[0.06] inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap min-h-[38px]"
          >
            <LogOut className="w-3.5 h-3.5" strokeWidth={1.85} />
            <span>Sign out</span>
          </button>
        </div>
      </header>

      {/* Center Workspace Choice */}
      <main className="w-full max-w-3xl mx-auto my-auto py-10 sm:py-14">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: smoothEase }}
          className="text-center max-w-md mx-auto mb-8 sm:mb-10"
        >
          <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.03em] text-[#111111] leading-tight [text-wrap:balance]">
            Choose your card
          </h1>
          <p className="text-[13.5px] text-[#71717A] mt-2 leading-relaxed">
            Your Google account supports both a Business Card and a Personal Card. Select which
            workspace to open.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {/* Business Card Workspace */}
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.04, ease: smoothEase }}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => selectWorkspaceType('business')}
            className="group text-left bg-white hover:bg-[#111111] text-[#111111] hover:text-white rounded-[28px] ring-1 ring-black/[0.07] hover:ring-[#111111] p-6 sm:p-7 flex flex-col justify-between min-h-[248px] shadow-[0_10px_32px_-20px_rgba(0,0,0,0.12)] hover:shadow-[0_24px_48px_-20px_rgba(17,17,17,0.45)] transition-all cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#F4F4F5] group-hover:bg-white/15 ring-1 ring-black/[0.05] group-hover:ring-white/10 overflow-hidden flex items-center justify-center shrink-0 transition-colors">
                  {owner?.logoUrl ? (
                    <img
                      src={owner.logoUrl}
                      alt={businessName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Store
                      className="w-5 h-5 text-[#111111] group-hover:text-white transition-colors"
                      strokeWidth={1.85}
                    />
                  )}
                </div>
                <span className="text-[11px] font-medium text-[#71717A] group-hover:text-white/60 transition-colors">
                  {owner?.package || 'Package 1'}
                </span>
              </div>

              <h2 className="text-[20px] font-semibold tracking-[-0.025em] mt-5 leading-snug">
                Business Card
              </h2>
              <p className="text-[13px] font-medium text-[#52525B] group-hover:text-white/85 mt-1 truncate transition-colors">
                {businessName}
              </p>
              <p className="text-[12.5px] text-[#71717A] group-hover:text-white/55 mt-2.5 leading-relaxed transition-colors">
                Store profile, Google & Facebook reviews, menu or services catalog, and business
                analytics.
              </p>
            </div>

            <div className="pt-5 mt-5 border-t border-black/[0.06] group-hover:border-white/10 flex items-center justify-between text-xs font-semibold transition-colors">
              <span>Open Business Card</span>
              <ArrowRight
                className="w-4 h-4 text-[#71717A] group-hover:text-white group-hover:translate-x-0.5 transition-all"
                strokeWidth={2}
              />
            </div>
          </motion.button>

          {/* Personal Card Workspace */}
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.09, ease: smoothEase }}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => selectWorkspaceType('personal')}
            className="group text-left bg-white hover:bg-[#111111] text-[#111111] hover:text-white rounded-[28px] ring-1 ring-black/[0.07] hover:ring-[#111111] p-6 sm:p-7 flex flex-col justify-between min-h-[248px] shadow-[0_10px_32px_-20px_rgba(0,0,0,0.12)] hover:shadow-[0_24px_48px_-20px_rgba(17,17,17,0.45)] transition-all cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="w-12 h-12 rounded-full bg-[#F4F4F5] group-hover:bg-white/15 ring-1 ring-black/[0.05] group-hover:ring-white/10 overflow-hidden flex items-center justify-center shrink-0 transition-colors">
                  {personalPhoto ? (
                    <img
                      src={personalPhoto}
                      alt={personalName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User
                      className="w-5 h-5 text-[#111111] group-hover:text-white transition-colors"
                      strokeWidth={1.85}
                    />
                  )}
                </div>
                <span className="text-[11px] font-medium text-[#71717A] group-hover:text-white/60 transition-colors">
                  {owner?.personalData?.enabled ? 'Active' : 'Personal'}
                </span>
              </div>

              <h2 className="text-[20px] font-semibold tracking-[-0.025em] mt-5 leading-snug">
                Personal Card
              </h2>
              <p className="text-[13px] font-medium text-[#52525B] group-hover:text-white/85 mt-1 truncate transition-colors">
                {personalName}
                {personalSubtitle ? ` · ${personalSubtitle}` : ''}
              </p>
              <p className="text-[12.5px] text-[#71717A] group-hover:text-white/55 mt-2.5 leading-relaxed transition-colors">
                Your nickname, bio, personal vibe, social media grid, featured links, and one-tap
                Save Contact.
              </p>
            </div>

            <div className="pt-5 mt-5 border-t border-black/[0.06] group-hover:border-white/10 flex items-center justify-between text-xs font-semibold transition-colors">
              <span>Open Personal Card</span>
              <ArrowRight
                className="w-4 h-4 text-[#71717A] group-hover:text-white group-hover:translate-x-0.5 transition-all"
                strokeWidth={2}
              />
            </div>
          </motion.button>
        </div>

        {businessSubtitle && (
          <p className="text-center text-xs text-[#A1A1AA] mt-6">
            You can switch between Business and Personal cards anytime from your workspace.
          </p>
        )}
      </main>

      <div aria-hidden="true" className="h-4" />
    </div>
  );
};
