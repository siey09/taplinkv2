import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AccountStatus } from '../types';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  Layers,
  Smartphone,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';

export const OwnerDetailDrawer: React.FC = () => {
  const {
    selectedOwner,
    setSelectedOwner,
    setChangePackageOwner,
    toggleOwnerStatus,
    setLandingPreviewOwner,
    nfcCards
  } = useApp();

  const [confirmStatusModal, setConfirmStatusModal] = useState(false);
  const [suspendReasonInput, setSuspendReasonInput] = useState('');

  const ownerCards = selectedOwner
    ? nfcCards.filter((c) => selectedOwner.assignedCardIds.includes(c.id))
    : [];

  const isSuspended = selectedOwner?.status === 'Suspended';

  const handleConfirmStatusChange = () => {
    if (!selectedOwner) return;
    const nextStatus: AccountStatus = isSuspended ? 'Active' : 'Suspended';
    toggleOwnerStatus(
      selectedOwner.id,
      nextStatus,
      !isSuspended ? suspendReasonInput.trim() || 'Suspended by administrator' : undefined
    );
    setConfirmStatusModal(false);
    setSuspendReasonInput('');
  };

  return (
    <AnimatePresence>
      {selectedOwner && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end"
          onClick={() => setSelectedOwner(null)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selectedOwner.businessName}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[#F6F6F7] h-full shadow-2xl flex flex-col border-l border-black/[0.06]"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-white border-b border-black/[0.06] flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h2 className="text-[16px] font-semibold text-[#111111] tracking-[-0.02em] truncate">
                  {selectedOwner.businessName}
                </h2>
                <p className="text-xs text-[#71717A] font-mono truncate mt-0.5">
                  {selectedOwner.email}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setLandingPreviewOwner(selectedOwner)}
                  className="px-3.5 py-1.5 text-xs font-medium text-[#111111] bg-[#F4F4F5] hover:bg-[#E4E4E7] rounded-full inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Smartphone className="w-3.5 h-3.5 text-[#52525B]" />
                  <span>Preview</span>
                </motion.button>

                <button
                  type="button"
                  onClick={() => setSelectedOwner(null)}
                  className="w-8 h-8 rounded-full text-[#71717A] hover:text-[#111111] hover:bg-[#F4F4F5] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Close drawer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Quick Metrics Strip */}
              <div className="grid grid-cols-4 bg-white ring-1 ring-black/[0.06] rounded-3xl overflow-hidden divide-x divide-black/[0.05]">
                <div className="p-4">
                  <span className="text-[11px] font-medium text-[#71717A] block">Views</span>
                  <span className="text-[17px] font-semibold text-[#111111] tabular-nums tracking-tight mt-1 block">
                    {selectedOwner.analytics.profileViews.toLocaleString()}
                  </span>
                </div>
                <div className="p-4">
                  <span className="text-[11px] font-medium text-[#71717A] block">NFC</span>
                  <span className="text-[17px] font-semibold text-[#111111] tabular-nums tracking-tight mt-1 block">
                    {selectedOwner.analytics.nfcTaps.toLocaleString()}
                  </span>
                </div>
                <div className="p-4">
                  <span className="text-[11px] font-medium text-[#71717A] block">QR</span>
                  <span className="text-[17px] font-semibold text-[#111111] tabular-nums tracking-tight mt-1 block">
                    {selectedOwner.analytics.qrScans.toLocaleString()}
                  </span>
                </div>
                <div className="p-4">
                  <span className="text-[11px] font-medium text-[#71717A] block">
                    {selectedOwner.cardType === 'personal' ? 'Cards' : 'Reviews'}
                  </span>
                  <span className="text-[17px] font-semibold text-[#111111] tabular-nums tracking-tight mt-1 block">
                    {selectedOwner.cardType === 'personal'
                      ? ownerCards.length.toLocaleString()
                      : selectedOwner.analytics.linkClicks.googleReview.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Account Controls */}
              <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl px-5 divide-y divide-black/[0.05]">
                {selectedOwner.cardType !== 'personal' && (
                  <div className="py-4 flex items-center justify-between gap-4">
                    <div>
                      <span className="text-[11px] font-medium text-[#71717A] block">Package</span>
                      <span className="text-sm font-semibold text-[#111111]">
                        {selectedOwner.package}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setChangePackageOwner(selectedOwner)}
                      className="px-3.5 py-1.5 text-xs font-medium text-[#111111] bg-[#F4F4F5] hover:bg-[#E4E4E7] rounded-full inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Layers className="w-3.5 h-3.5 text-[#52525B]" />
                      <span>Change</span>
                    </button>
                  </div>
                )}

                <div className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-medium text-[#71717A] block">Status</span>
                    <span
                      className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                        isSuspended ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSuspended ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                      />
                      {isSuspended ? 'Suspended' : 'Active'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmStatusModal(true)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                      isSuspended
                        ? 'bg-[#111111] hover:bg-[#222222] text-white'
                        : 'text-amber-800 bg-amber-50 hover:bg-amber-100'
                    }`}
                  >
                    {isSuspended ? 'Activate' : 'Suspend'}
                  </button>
                </div>

                {isSuspended && selectedOwner.suspensionReason && (
                  <div className="py-3 text-xs text-amber-800">
                    Reason: {selectedOwner.suspensionReason}
                  </div>
                )}
              </div>

              {/* Profile Details */}
              <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl px-5 divide-y divide-black/[0.05] text-xs">
                {selectedOwner.cardType === 'personal' ? (
                  <>
                    <div className="py-3.5 flex items-center justify-between gap-4">
                      <span className="text-[#71717A]">Full Name</span>
                      <span className="font-medium text-[#111111]">
                        {selectedOwner.personalData?.fullName || selectedOwner.name}
                      </span>
                    </div>
                    {selectedOwner.personalData?.nickname && (
                      <div className="py-3.5 flex items-center justify-between gap-4">
                        <span className="text-[#71717A]">Nickname</span>
                        <span className="text-[#111111]">
                          {selectedOwner.personalData.nickname}
                        </span>
                      </div>
                    )}
                    <div className="py-3.5 flex items-center justify-between gap-4">
                      <span className="text-[#71717A]">About / Vibe</span>
                      <span className="text-[#111111] truncate max-w-[200px]">
                        {selectedOwner.personalData?.headline ||
                          selectedOwner.personalData?.jobTitle ||
                          '—'}
                      </span>
                    </div>
                    {selectedOwner.personalData?.phone && (
                      <div className="py-3.5 flex items-center justify-between gap-4">
                        <span className="text-[#71717A]">Phone</span>
                        <span className="font-mono text-[#111111]">
                          {selectedOwner.personalData.phone}
                        </span>
                      </div>
                    )}
                    {selectedOwner.personalData?.location && (
                      <div className="py-3.5 flex items-center justify-between gap-4">
                        <span className="text-[#71717A]">Location</span>
                        <span className="text-[#111111]">{selectedOwner.personalData.location}</span>
                      </div>
                    )}
                    <div className="py-3.5 flex items-center justify-between gap-4">
                      <span className="text-[#71717A]">Joined</span>
                      <span className="font-mono tabular-nums text-[#111111]">
                        {selectedOwner.signupDate}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="py-3.5 flex items-center justify-between gap-4">
                      <span className="text-[#71717A]">Owner</span>
                      <span className="font-medium text-[#111111]">{selectedOwner.name}</span>
                    </div>
                    <div className="py-3.5 flex items-center justify-between gap-4">
                      <span className="text-[#71717A]">Category</span>
                      <span className="text-[#111111]">{selectedOwner.category || '—'}</span>
                    </div>
                    <div className="py-3.5 flex items-center justify-between gap-4">
                      <span className="text-[#71717A]">Joined</span>
                      <span className="font-mono tabular-nums text-[#111111]">
                        {selectedOwner.signupDate}
                      </span>
                    </div>
                    {selectedOwner.tagline && (
                      <div className="py-3.5 flex items-start justify-between gap-4">
                        <span className="text-[#71717A] shrink-0">Tagline</span>
                        <span className="text-[#52525B] text-right">{selectedOwner.tagline}</span>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Active Links */}
              <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl px-5 divide-y divide-black/[0.05] text-xs">
                <div className="py-3.5">
                  <h3 className="text-sm font-semibold text-[#111111]">Card Links</h3>
                </div>
                {(selectedOwner.cardType === 'personal'
                  ? [
                      {
                        label: 'LinkedIn',
                        active: Boolean(selectedOwner.personalData?.linkedinUrl),
                        url: selectedOwner.personalData?.linkedinUrl
                      },
                      {
                        label: 'Instagram',
                        active: Boolean(selectedOwner.socialLinks.instagramUrl),
                        url: selectedOwner.socialLinks.instagramUrl
                      },
                      {
                        label: 'Facebook',
                        active: Boolean(selectedOwner.personalData?.facebookUrl),
                        url: selectedOwner.personalData?.facebookUrl
                      },
                      {
                        label: 'TikTok',
                        active: Boolean(selectedOwner.socialLinks.tiktokUrl),
                        url: selectedOwner.socialLinks.tiktokUrl
                      },
                      {
                        label: 'Website / Portfolio',
                        active: Boolean(
                          selectedOwner.personalData?.portfolioUrl ||
                            selectedOwner.socialLinks.websiteUrl
                        ),
                        url:
                          selectedOwner.personalData?.portfolioUrl ||
                          selectedOwner.socialLinks.websiteUrl
                      }
                    ]
                  : [
                      {
                        label: 'Google Review',
                        active: selectedOwner.enabledButtons.googleReview,
                        url: selectedOwner.socialLinks.googleReviewUrl
                      },
                      {
                        label: 'Facebook Review',
                        active: selectedOwner.enabledButtons.facebookReview,
                        url: selectedOwner.socialLinks.facebookReviewUrl
                      },
                      {
                        label: 'Instagram',
                        active: selectedOwner.enabledButtons.instagram,
                        url: selectedOwner.socialLinks.instagramUrl
                      },
                      {
                        label: 'TikTok',
                        active: selectedOwner.enabledButtons.tiktok,
                        url: selectedOwner.socialLinks.tiktokUrl
                      },
                      {
                        label: 'Viber',
                        active: selectedOwner.enabledButtons.viber,
                        url: selectedOwner.socialLinks.viberNumber
                      },
                      {
                        label: 'Website',
                        active: selectedOwner.enabledButtons.website,
                        url: selectedOwner.socialLinks.websiteUrl
                      }
                    ]
                ).map((row) => (
                  <div key={row.label} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <span className="font-medium text-[#111111] block">{row.label}</span>
                      {row.url && (
                        <span className="text-[11px] text-[#71717A] font-mono truncate block max-w-[300px]">
                          {row.url}
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-xs font-medium shrink-0 ${
                        row.active ? 'text-emerald-700' : 'text-[#A1A1AA]'
                      }`}
                    >
                      {row.active ? 'Active' : 'Empty'}
                    </span>
                  </div>
                ))}
              </div>

              {/* Assigned NFC Cards */}
              <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl px-5 divide-y divide-black/[0.05] text-xs">
                <div className="py-3.5 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#111111]">NFC Cards</h3>
                  <span className="text-xs text-[#71717A] tabular-nums">{ownerCards.length}</span>
                </div>

                {ownerCards.length === 0 ? (
                  <p className="py-6 text-center text-[#A1A1AA]">No cards assigned.</p>
                ) : (
                  ownerCards.map((card) => (
                    <div key={card.id} className="py-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <span className="font-mono font-semibold text-[#111111] block">
                          {card.id}
                        </span>
                        <span className="text-[11px] text-[#71717A] font-mono truncate block">
                          {card.uid} · {card.model}
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-sm font-semibold text-[#111111] tabular-nums block">
                          {card.tapCount}
                        </span>
                        <span className="text-[10px] text-[#A1A1AA]">taps</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </motion.div>

          {/* Confirmation Modal for Active/Suspended Toggle */}
          <AnimatePresence>
            {confirmStatusModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmStatusModal(false);
                }}
                className="fixed inset-0 z-60 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  initial={{ opacity: 0, scale: 0.96, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 8 }}
                  transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white rounded-3xl ring-1 ring-black/[0.08] max-w-sm w-full p-6 shadow-2xl space-y-4"
                >
                  <div className="flex items-center gap-2.5">
                    {isSuspended ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                    )}
                    <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-[#111111]">
                      {isSuspended ? 'Activate account?' : 'Suspend account?'}
                    </h3>
                  </div>

                  <p className="text-[13px] text-[#71717A] leading-relaxed">
                    {isSuspended
                      ? `${selectedOwner.businessName} will immediately regain access and its live card will work normally.`
                      : `${selectedOwner.businessName} will be paused until reactivated.`}
                  </p>

                  {!isSuspended && (
                    <div>
                      <label className="block text-xs font-medium text-[#71717A] mb-1.5">
                        Reason (optional)
                      </label>
                      <input
                        type="text"
                        value={suspendReasonInput}
                        onChange={(e) => setSuspendReasonInput(e.target.value)}
                        placeholder="Optional note..."
                        className="w-full px-3.5 py-2.5 text-xs bg-[#F4F4F5] border border-transparent rounded-xl text-[#111111] placeholder:text-[#A1A1AA] focus:bg-white focus:outline-none focus:border-black/20 transition-all"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setConfirmStatusModal(false)}
                      className="px-4 py-2 text-xs font-medium text-[#71717A] hover:text-[#111111] hover:bg-[#F4F4F5] rounded-full cursor-pointer transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmStatusChange}
                      className={`px-4 py-2 text-xs font-medium text-white rounded-full transition-colors cursor-pointer ${
                        isSuspended
                          ? 'bg-[#111111] hover:bg-[#222222]'
                          : 'bg-amber-600 hover:bg-amber-700'
                      }`}
                    >
                      {isSuspended ? 'Activate' : 'Suspend'}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
