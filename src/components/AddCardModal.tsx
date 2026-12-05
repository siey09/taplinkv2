import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { CardType } from '../types';
import {
  buildTapLinkCardUrl,
  getWebNfcAvailability,
  scanNfcTag,
  writeUrlToNfcTag
} from '../utils/webNfc';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  Radio,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Copy,
  ExternalLink,
  Smartphone
} from 'lucide-react';

const generateCardId = () => `NFC-${Math.floor(1000 + Math.random() * 9000)}`;

export const AddCardModal: React.FC = () => {
  const {
    isAddCardModalOpen,
    setIsAddCardModalOpen,
    businessOwners,
    createNfcCard,
    addToast
  } = useApp();

  const [cardId, setCardId] = useState(generateCardId);
  const [uid, setUid] = useState('');
  const [existingChipUrl, setExistingChipUrl] = useState<string | null>(null);
  const [model, setModel] = useState<
    'Matte Black PVC' | 'Eco Bamboo' | 'Epoxy Metal' | 'Glossy Hybrid'
  >('Matte Black PVC');
  const [selectedOwnerId, setSelectedOwnerId] = useState('');
  const [selectedCardType, setSelectedCardType] = useState<CardType>('business');
  const [customUrl, setCustomUrl] = useState('');
  const [nfcMode, setNfcMode] = useState<
    'idle' | 'starting' | 'scanning' | 'writing' | 'scanned'
  >('idle');
  const [isBlankChip, setIsBlankChip] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const nfcAvailability = useMemo(() => getWebNfcAvailability(), []);

  useEffect(() => {
    if (isAddCardModalOpen) {
      setCardId(generateCardId());
      setError(null);
      setExistingChipUrl(null);
      setSelectedOwnerId('');
      setSelectedCardType('business');
      setCustomUrl('');
      setIsBlankChip(false);
      setNfcMode('idle');

      try {
        const prefill = sessionStorage.getItem('taplink_prefill_uid');
        if (prefill) {
          setUid(prefill);
          setNfcMode('scanned');
          sessionStorage.removeItem('taplink_prefill_uid');
        } else {
          setUid('');
        }
      } catch {
        setUid('');
      }
    } else {
      abortRef.current?.abort();
      abortRef.current = null;
    }
  }, [isAddCardModalOpen]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const cleanCardId = (cardId.trim() || generateCardId()).replace(/[^a-zA-Z0-9_-]/g, '-');
  const targetUrl = customUrl.trim() || buildTapLinkCardUrl(cleanCardId);
  const hasOwnerSelected = Boolean(selectedOwnerId);

  const cancelNfc = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setNfcMode(uid ? 'scanned' : 'idle');
  };

  const handleClose = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsAddCardModalOpen(false);
  };

  const handleScanChip = async () => {
    setError(null);
    setIsBlankChip(false);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setNfcMode('starting');

    try {
      const scanned = await scanNfcTag({
        signal: controller.signal,
        onListening: () => setNfcMode('scanning')
      });
      setUid(scanned.uid);
      setExistingChipUrl(scanned.existingUrl);
      setIsBlankChip(Boolean(scanned.isBlankOrUnformatted));
      setNfcMode('scanned');
      addToast(
        scanned.isBlankOrUnformatted
          ? 'Blank NFC card detected — ready to write page.'
          : `Card detected (${scanned.uid})`,
        'success'
      );
    } catch (err: any) {
      if (err?.message !== 'NFC tap cancelled.') {
        setError(err?.message || 'Could not scan NFC card.');
      }
      setNfcMode(uid ? 'scanned' : 'idle');
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  };

  const saveCardRecord = async (writtenToChip: boolean) => {
    const finalId = cleanCardId;
    const finalUid =
      uid.trim() ||
      `04:${Array.from({ length: 6 }, () =>
        Math.floor(Math.random() * 256)
          .toString(16)
          .padStart(2, '0')
          .toUpperCase()
      ).join(':')}`;

    setIsSaving(true);
    try {
      await createNfcCard({
        id: finalId,
        uid: finalUid,
        model,
        assignedOwnerId: selectedOwnerId || null,
        cardType: selectedOwnerId ? selectedCardType : undefined,
        programmedUrl: selectedOwnerId ? targetUrl : undefined,
        writtenToChip
      });
    } catch (err: any) {
      setError(err?.message || 'Failed to save NFC card.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTapAndWrite = async () => {
    if (!selectedOwnerId) return;
    setError(null);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setNfcMode('writing');

    try {
      await writeUrlToNfcTag(targetUrl, controller.signal);
      abortRef.current = null;
      setNfcMode('scanned');
      await saveCardRecord(true);
    } catch (err: any) {
      if (err?.message !== 'NFC tap cancelled.') {
        setError(err?.message || 'Failed to write page to NFC card.');
      }
      setNfcMode(uid ? 'scanned' : 'idle');
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      addToast('Page link copied.', 'info');
    } catch {
      addToast('Unable to copy link.', 'warning');
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-[#F4F4F5] border border-transparent text-xs text-[#111111] placeholder:text-[#A1A1AA] focus:bg-white focus:outline-none focus:border-black/20 focus:ring-2 focus:ring-black/[0.04] transition-all min-h-[40px]';

  return (
    <AnimatePresence>
      {isAddCardModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-card-title"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 440, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl ring-1 ring-black/[0.08] max-w-md w-full shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-black/[0.05] flex items-center justify-between shrink-0">
              <h2
                id="add-card-title"
                className="font-semibold text-[#111111] text-[16px] tracking-[-0.015em]"
              >
                Add NFC Card
              </h2>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close"
                className="w-8 h-8 rounded-full text-[#71717A] hover:text-[#111111] hover:bg-[#F4F4F5] flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto text-xs">
              {/* Built-in TapLink NFC Tap Zone */}
              <div className="rounded-2xl bg-[#111111] text-white p-4 space-y-3">
                {nfcMode === 'starting' || nfcMode === 'scanning' || nfcMode === 'writing' ? (
                  <div className="py-3 text-center space-y-3">
                    <div className="w-11 h-11 rounded-2xl bg-white/10 text-white mx-auto flex items-center justify-center">
                      <Loader2 className="w-5 h-5 animate-spin" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {nfcMode === 'starting'
                          ? 'Allow NFC access in Chrome...'
                          : nfcMode === 'writing'
                          ? 'Hold card flat on back of phone'
                          : 'Hold NFC card on back of phone'}
                      </p>
                      <p className="text-[11px] text-white/55 mt-0.5">
                        {nfcMode === 'starting'
                          ? 'Tap Allow if prompted'
                          : 'Keep steady for 1–2 seconds'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={cancelNfc}
                      className="px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-white/85 text-xs font-medium cursor-pointer transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          nfcMode === 'scanned'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-white/10 text-white'
                        }`}
                      >
                        {nfcMode === 'scanned' ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <Smartphone className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white">
                          {nfcMode === 'scanned'
                            ? isBlankChip
                              ? 'Blank NFC Card Ready'
                              : 'Card Chip Detected'
                            : 'TapLink NFC'}
                        </p>
                        <p
                          className={`text-[11px] text-white/55 ${
                            nfcAvailability.supported
                              ? 'font-mono truncate'
                              : 'leading-relaxed mt-0.5'
                          }`}
                        >
                          {nfcMode === 'scanned' && uid
                            ? isBlankChip
                              ? 'Unformatted chip · select business & write'
                              : uid
                            : nfcAvailability.supported
                            ? 'Tap card to read UID'
                            : nfcAvailability.message}
                        </p>
                      </div>
                    </div>

                    {nfcAvailability.supported && (
                      <button
                        type="button"
                        onClick={handleScanChip}
                        className="px-3.5 py-2 rounded-full bg-white hover:bg-[#F4F4F5] text-[#111111] font-semibold text-xs shrink-0 cursor-pointer whitespace-nowrap min-h-[38px] transition-colors"
                      >
                        {nfcMode === 'scanned' ? 'Rescan' : 'Tap to Scan'}
                      </button>
                    )}
                  </div>
                )}

                {existingChipUrl && nfcMode === 'scanned' && (
                  <div className="pt-2.5 border-t border-white/10 text-[11px] text-white/65 truncate">
                    Current link: <span className="font-mono text-white">{existingChipUrl}</span>
                  </div>
                )}
              </div>

              {error && (
                <div className="p-3 rounded-2xl bg-red-50 ring-1 ring-red-200/70 text-red-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{error}</span>
                </div>
              )}

              {/* Card ID + Chip UID */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#71717A] mb-1.5">Card ID</label>
                  <input
                    type="text"
                    value={cardId}
                    onChange={(e) => setCardId(e.target.value)}
                    placeholder="NFC-1024"
                    className={`${inputClass} font-mono`}
                  />
                </div>

                <div>
                  <label className="block font-medium text-[#71717A] mb-1.5">Chip UID</label>
                  <input
                    type="text"
                    value={uid}
                    onChange={(e) => setUid(e.target.value)}
                    placeholder="Tap or auto"
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>

              {/* Model + Optional Business Assignment */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#71717A] mb-1.5">Card Model</label>
                  <select
                    value={model}
                    onChange={(e) => setModel(e.target.value as any)}
                    className={inputClass}
                  >
                    <option value="Matte Black PVC">Matte Black PVC</option>
                    <option value="Eco Bamboo">Eco Bamboo</option>
                    <option value="Epoxy Metal">Epoxy Metal</option>
                    <option value="Glossy Hybrid">Glossy Hybrid</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-[#71717A] mb-1.5">
                    Assign Account
                  </label>
                  <select
                    value={selectedOwnerId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setSelectedOwnerId(nextId);
                      const found = businessOwners.find((o) => o.id === nextId);
                      if (found) {
                        setSelectedCardType(found.cardType === 'personal' ? 'personal' : 'business');
                      }
                    }}
                    className={inputClass}
                  >
                    <option value="">Unassigned (Pool)</option>
                    {businessOwners.map((owner) => (
                      <option key={owner.id} value={owner.id}>
                        {owner.businessName} ({owner.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Card Mode Selector & TapLink Page Link Preview when Owner Selected */}
              {hasOwnerSelected && (
                <>
                  <div>
                    <label className="block font-medium text-[#71717A] mb-1.5">Card Mode</label>
                    <div className="grid grid-cols-2 p-1 bg-[#F4F4F5] rounded-xl gap-1">
                      {(
                        [
                          { id: 'business', label: 'Business Card' },
                          { id: 'personal', label: 'Personal Card' }
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedCardType(opt.id)}
                          className={`py-2 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                            selectedCardType === opt.id
                              ? 'bg-white text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                              : 'text-[#71717A] hover:text-[#111111]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-[#71717A]">Page Link</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={handleCopyUrl}
                        className="p-1.5 rounded-full text-[#71717A] hover:text-[#111111] hover:bg-[#F4F4F5] cursor-pointer transition-colors"
                        title="Copy link"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <a
                        href={targetUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-full text-[#71717A] hover:text-[#111111] hover:bg-[#F4F4F5] transition-colors"
                        title="Open page"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                  <input
                    type="url"
                    value={customUrl || targetUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    className={`${inputClass} font-mono text-[11px]`}
                  />
                </div>
                </>
              )}
            </div>

            {/* Footer Actions */}
            <div className="px-6 py-4 border-t border-black/[0.05] bg-[#FAFAFA] flex flex-col gap-2.5 shrink-0">
              {hasOwnerSelected ? (
                <>
                  <button
                    type="button"
                    onClick={handleTapAndWrite}
                    disabled={isSaving || nfcMode === 'writing' || !nfcAvailability.supported}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-[#111111] hover:bg-[#222222] text-white font-medium text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <Radio className="w-4 h-4" />
                    <span>
                      {nfcMode === 'writing'
                        ? 'Waiting for NFC Card...'
                        : 'Tap Card & Write Page'}
                    </span>
                  </button>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-3 py-2 text-xs font-medium text-[#71717A] hover:text-[#111111] cursor-pointer transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => saveCardRecord(false)}
                      disabled={isSaving || nfcMode === 'writing'}
                      className="px-4 py-2 rounded-full bg-white hover:bg-[#F4F4F5] ring-1 ring-black/[0.08] text-[#111111] font-medium text-xs cursor-pointer disabled:opacity-50 transition-colors"
                    >
                      {isSaving ? 'Saving...' : 'Save Without Writing'}
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-4 py-2 text-xs font-medium text-[#71717A] hover:text-[#111111] hover:bg-[#EFEFF1] rounded-full cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => saveCardRecord(false)}
                    disabled={isSaving || nfcMode === 'scanning'}
                    className="px-5 py-2 text-xs font-medium text-white bg-[#111111] hover:bg-[#222222] rounded-full cursor-pointer disabled:opacity-50 min-h-[40px] transition-colors"
                  >
                    {isSaving ? 'Adding...' : 'Add Card'}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
