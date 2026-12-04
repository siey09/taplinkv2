import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  CreditCard,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Smartphone,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  Radio,
  Eye,
  MousePointerClick,
  Info
} from 'lucide-react';
import { AccountStatus } from '../types';

export const OwnerDetailDrawer: React.FC = () => {
  const {
    selectedOwner,
    setSelectedOwner,
    setChangePackageOwner,
    toggleOwnerStatus,
    setLandingPreviewOwner,
    nfcCards,
    setAssignCardTarget
  } = useApp();

  const [confirmStatusModal, setConfirmStatusModal] = useState(false);
  const [suspendReasonInput, setSuspendReasonInput] = useState('');

  if (!selectedOwner) return null;

  const ownerCards = nfcCards.filter((c) =>
    selectedOwner.assignedCardIds.includes(c.id)
  );

  const isSuspended = selectedOwner.status === 'Suspended';

  const handleToggleStatusClick = () => {
    setConfirmStatusModal(true);
  };

  const handleConfirmStatusChange = () => {
    const nextStatus: AccountStatus = isSuspended ? 'Active' : 'Suspended';
    toggleOwnerStatus(
      selectedOwner.id,
      nextStatus,
      !isSuspended ? suspendReasonInput || 'Suspended by platform administrator' : undefined
    );
    setConfirmStatusModal(false);
    setSuspendReasonInput('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col border-l border-slate-200">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/80 shrink-0">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-0.5">
              <span>Business Owner</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{selectedOwner.id}</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              {selectedOwner.businessName}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setLandingPreviewOwner(selectedOwner)}
              className="px-2.5 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded hover:bg-teal-100 flex items-center gap-1.5"
              title="Preview Landing Page"
            >
              <Smartphone className="w-3.5 h-3.5 text-teal-700" />
              <span>Preview Landing</span>
            </button>

            <button
              onClick={() => setSelectedOwner(null)}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-200/60 transition-colors"
              aria-label="Close drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Drawer Body - Scrollable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-slate-700">
          {/* Quick Notice: Privacy / Account email only */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-md flex items-start gap-2.5">
            <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <div className="text-[11px] text-slate-600 leading-relaxed">
              <strong className="text-slate-800">Account Privacy Notice:</strong> This email ({selectedOwner.email}) is an app account credential only. There is no access to or integration with the owner's personal Gmail inbox or Google contacts.
            </div>
          </div>

          {/* Section 1: Account Status & Package Controls */}
          <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wide text-slate-500">
              Status & Package
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {/* Package Control */}
              <div className="p-3 rounded-md bg-slate-50 border border-slate-200 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] text-slate-500 block mb-1">Assigned Package</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900 font-mono">
                      {selectedOwner.package}
                    </span>
                    {selectedOwner.package === 'Package 1' ? (
                      <span className="text-[10px] text-teal-700 bg-teal-50 px-1.5 py-0.2 rounded border border-teal-200">
                        Standard
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-500 italic">
                        To be defined
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setChangePackageOwner(selectedOwner)}
                  className="mt-3 w-full py-1.5 px-3 text-xs font-semibold text-teal-800 bg-white border border-teal-300 rounded hover:bg-teal-50 transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Layers className="w-3.5 h-3.5 text-teal-600" />
                  <span>Change Package</span>
                </button>
              </div>

              {/* Status Control */}
              <div className="p-3 rounded-md bg-slate-50 border border-slate-200 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] text-slate-500 block mb-1">Account Status</span>
                  <div className="flex items-center gap-1.5">
                    {isSuspended ? (
                      <span className="inline-flex items-center gap-1 text-xs text-amber-800 font-semibold bg-amber-100/70 border border-amber-300 px-2 py-0.5 rounded">
                        <AlertTriangle className="w-3 h-3 text-amber-700" />
                        <span>Suspended</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-800 font-semibold bg-emerald-100/70 border border-emerald-300 px-2 py-0.5 rounded">
                        <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                        <span>Active</span>
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400">· {selectedOwner.signupDate}</span>
                  </div>
                </div>

                <button
                  onClick={handleToggleStatusClick}
                  className={`mt-3 w-full py-1.5 px-3 text-xs font-semibold rounded border transition-colors flex items-center justify-center gap-1.5 shadow-xs ${
                    isSuspended
                      ? 'bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700'
                      : 'bg-white text-amber-900 border-amber-300 hover:bg-amber-50'
                  }`}
                >
                  {isSuspended ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                      <span>Activate Account</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>Suspend Account</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {isSuspended && selectedOwner.suspensionReason && (
              <div className="p-2.5 bg-amber-50 border border-amber-200 rounded text-[11px] text-amber-900">
                <strong>Suspension Reason:</strong> {selectedOwner.suspensionReason}
              </div>
            )}
          </div>

          {/* Section 2: Business Profile Basics */}
          <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wide text-slate-500">
              Business Profile Basics
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Owner Name</span>
                <span className="font-semibold text-slate-900">{selectedOwner.name}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">App Account Email</span>
                <span className="font-mono text-slate-800">{selectedOwner.email}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Category</span>
                <span className="text-slate-800">{selectedOwner.category}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Registration Date</span>
                <span className="font-mono tabular-nums text-slate-800">{selectedOwner.signupDate}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <span className="text-slate-400 block text-[11px] mb-1">Business Tagline</span>
              <p className="text-slate-700 italic bg-slate-50 p-2 rounded border border-slate-100">
                "{selectedOwner.tagline}"
              </p>
            </div>
          </div>

          {/* Section 3: Review Links & Social Buttons Configuration */}
          <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wide text-slate-500">
                Review Links & Social Buttons
              </h3>
              <span className="text-[11px] text-slate-400">Fixed template layout</span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-100">
                <div>
                  <span className="font-semibold text-slate-900 block">Google Review Link</span>
                  <span className="text-[11px] text-slate-500 font-mono truncate max-w-sm block">
                    {selectedOwner.socialLinks.googleReviewUrl || 'No link provided'}
                  </span>
                </div>
                <span
                  className={`text-[11px] font-mono px-2 py-0.5 rounded ${
                    selectedOwner.enabledButtons.googleReview
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {selectedOwner.enabledButtons.googleReview ? 'Enabled (ON)' : 'Disabled (OFF)'}
                </span>
              </div>

              <div className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-100">
                <div>
                  <span className="font-semibold text-slate-900 block">Facebook Review Link</span>
                  <span className="text-[11px] text-slate-500 font-mono truncate max-w-sm block">
                    {selectedOwner.socialLinks.facebookReviewUrl || 'No link provided'}
                  </span>
                </div>
                <span
                  className={`text-[11px] font-mono px-2 py-0.5 rounded ${
                    selectedOwner.enabledButtons.facebookReview
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {selectedOwner.enabledButtons.facebookReview ? 'Enabled (ON)' : 'Disabled (OFF)'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px]">
                <div className="p-2 rounded bg-slate-50 border border-slate-100 text-center">
                  <span className="text-slate-500 block">Instagram</span>
                  <strong className="text-slate-800 font-mono">
                    {selectedOwner.enabledButtons.instagram ? 'ON' : 'OFF'}
                  </strong>
                </div>
                <div className="p-2 rounded bg-slate-50 border border-slate-100 text-center">
                  <span className="text-slate-500 block">TikTok</span>
                  <strong className="text-slate-800 font-mono">
                    {selectedOwner.enabledButtons.tiktok ? 'ON' : 'OFF'}
                  </strong>
                </div>
                <div className="p-2 rounded bg-slate-50 border border-slate-100 text-center">
                  <span className="text-slate-500 block">Viber</span>
                  <strong className="text-slate-800 font-mono">
                    {selectedOwner.enabledButtons.viber ? 'ON' : 'OFF'}
                  </strong>
                </div>
                <div className="p-2 rounded bg-slate-50 border border-slate-100 text-center">
                  <span className="text-slate-500 block">Website</span>
                  <strong className="text-slate-800 font-mono">
                    {selectedOwner.enabledButtons.website ? 'ON' : 'OFF'}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Assigned NFC Hardware Cards */}
          <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-slate-600" />
                <span>Assigned NFC Cards</span>
              </h3>
              <span className="text-[11px] text-slate-400 font-mono">
                {ownerCards.length} card{ownerCards.length === 1 ? '' : 's'}
              </span>
            </div>

            {ownerCards.length === 0 ? (
              <div className="p-4 text-center bg-slate-50 rounded-md text-slate-500 text-xs">
                No NFC cards currently assigned to this owner.
              </div>
            ) : (
              <div className="space-y-2">
                {ownerCards.map((card) => (
                  <div
                    key={card.id}
                    className="p-3 rounded-md bg-slate-50 border border-slate-200 flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900 text-xs">{card.id}</span>
                        <span className="text-[10px] text-slate-500 bg-white border border-slate-200 px-1.5 py-0.2 rounded font-medium">
                          {card.model}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 font-mono block mt-0.5">
                        UID: {card.uid} · Assigned: {card.assignedDate}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-sm font-bold text-slate-900 tabular-nums font-mono block">
                          {card.tapCount}
                        </span>
                        <span className="text-[10px] text-slate-400 block">taps</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 5: Basic Analytics (Privacy-Conscious) */}
          <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-slate-600" />
                  <span>Basic Analytics</span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Clearly distinguishes Profile Views from Link Clicks
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center pt-1">
              <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500 block">Profile Views</span>
                <span className="text-base font-bold text-slate-900 font-mono tabular-nums">
                  {selectedOwner.analytics.profileViews.toLocaleString()}
                </span>
                <span className="text-[9px] text-slate-400 block mt-0.5">Total display count</span>
              </div>

              <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500 block">NFC Hardware Taps</span>
                <span className="text-base font-bold text-teal-800 font-mono tabular-nums">
                  {selectedOwner.analytics.nfcTaps.toLocaleString()}
                </span>
                <span className="text-[9px] text-slate-400 block mt-0.5">From physical card</span>
              </div>

              <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500 block">QR Fallback Scans</span>
                <span className="text-base font-bold text-slate-800 font-mono tabular-nums">
                  {selectedOwner.analytics.qrScans.toLocaleString()}
                </span>
                <span className="text-[9px] text-slate-400 block mt-0.5">Camera / QR scan</span>
              </div>

              <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500 block">Google Review Clicks</span>
                <span className="text-base font-bold text-emerald-700 font-mono tabular-nums">
                  {selectedOwner.analytics.linkClicks.googleReview.toLocaleString()}
                </span>
                <span className="text-[9px] text-slate-400 block mt-0.5">Clicks on review link</span>
              </div>
            </div>

            <div className="p-2.5 bg-slate-50 rounded border border-slate-100 text-[10px] text-slate-500 flex items-center justify-between">
              <span>* Note: These metrics represent interaction events, not unique individuals.</span>
              <span className="font-mono text-teal-700">Privacy Compliant</span>
            </div>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-slate-500">
            TapLink Admin Drawer · ID: {selectedOwner.id}
          </span>
          <button
            onClick={() => setSelectedOwner(null)}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-100 transition-colors"
          >
            Close
          </button>
        </div>
      </div>

      {/* Confirmation Modal for Active/Suspended Toggle */}
      {confirmStatusModal && (
        <div className="fixed inset-0 z-60 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-slate-200 max-w-md w-full p-5 shadow-xl space-y-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  isSuspended ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}
              >
                {isSuspended ? <CheckCircle2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {isSuspended ? 'Activate Account?' : 'Suspend Account?'}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedOwner.businessName} ({selectedOwner.email})
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {isSuspended
                ? 'When activated, the business landing page will respond normally when customers tap their NFC card.'
                : 'When suspended, customers will temporarily be unable to access the landing page from the NFC card or QR code pending administrative review.'}
            </p>

            {!isSuspended && (
              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">
                  Suspension Reason (Optional audit log note):
                </label>
                <input
                  type="text"
                  value={suspendReasonInput}
                  onChange={(e) => setSuspendReasonInput(e.target.value)}
                  placeholder="e.g., Verifying business registration credentials..."
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-teal-500"
                />
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setConfirmStatusModal(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmStatusChange}
                className={`px-3.5 py-1.5 text-xs font-semibold text-white rounded transition-colors shadow-xs ${
                  isSuspended
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-amber-700 hover:bg-amber-800'
                }`}
              >
                Confirm Status Change
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
