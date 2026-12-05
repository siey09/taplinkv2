import React from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck } from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { businessOwners, nfcCards, currentUser } = useApp();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-[26px] sm:text-[30px] font-semibold text-[#111111] tracking-[-0.03em] leading-tight">
        Settings
      </h1>

      {/* Console Account */}
      <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl px-6 divide-y divide-black/[0.05]">
        <div className="py-4">
          <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#111111]">
            Console
          </h2>
        </div>

        <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-1 md:gap-8 items-center">
          <span className="text-xs font-medium text-[#71717A]">Account</span>
          <span className="text-[14px] font-medium text-[#111111] font-mono truncate">
            {currentUser?.email || 'sieyiphone07@gmail.com'}
          </span>
        </div>

        <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-1 md:gap-8 items-center">
          <span className="text-xs font-medium text-[#71717A]">Role</span>
          <span className="text-[14px] text-[#111111]">Superadmin</span>
        </div>

        <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-1 md:gap-8 items-center">
          <span className="text-xs font-medium text-[#71717A]">Workspace</span>
          <span className="text-[14px] text-[#111111] tabular-nums">
            {businessOwners.length} {businessOwners.length === 1 ? 'business' : 'businesses'} ·{' '}
            {nfcCards.length} {nfcCards.length === 1 ? 'card' : 'cards'}
          </span>
        </div>

        <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-1 md:gap-8 items-center">
          <span className="text-xs font-medium text-[#71717A]">Authentication</span>
          <span className="inline-flex items-center gap-1.5 text-[13px] text-emerald-700 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Firebase Google Auth
          </span>
        </div>
      </div>

      {/* Access & Privacy */}
      <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl px-6 divide-y divide-black/[0.05]">
        <div className="py-4 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#111111]" strokeWidth={1.9} />
          <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#111111]">
            Access & Privacy
          </h2>
        </div>

        <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-1.5 md:gap-8 items-start">
          <span className="text-xs font-medium text-[#71717A]">Role verification</span>
          <p className="text-[13px] text-[#52525B] leading-relaxed max-w-[60ch]">
            Access is enforced server-side via Firestore security rules and authenticated account
            records.
          </p>
        </div>

        <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-1.5 md:gap-8 items-start">
          <span className="text-xs font-medium text-[#71717A]">Owner isolation</span>
          <p className="text-[13px] text-[#52525B] leading-relaxed max-w-[60ch]">
            Business Owners can only view and edit their own business profile, catalog, and
            private feedback.
          </p>
        </div>

        <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-1.5 md:gap-8 items-start">
          <span className="text-xs font-medium text-[#71717A]">Email scope</span>
          <p className="text-[13px] text-[#52525B] leading-relaxed max-w-[60ch]">
            Google sign-in is used strictly for identity verification. Personal Gmail data is
            never accessed.
          </p>
        </div>
      </div>
    </div>
  );
};
