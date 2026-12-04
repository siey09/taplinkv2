import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  buildTapLinkCardUrl,
  getWebNfcAvailability,
  scanNfcTag,
  writeUrlToNfcTag
} from '../utils/webNfc';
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
  const [customUrl, setCustomUrl] = useState('');
  const [nfcMode, setNfcMode] = useState<'idle' | 'starting' | 'scanning' | 'writing' | 'scanned'>('idle');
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

  if (!isAddCardModalOpen) return null;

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

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-card-title"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl border border-slate-200 max-w-md w-full shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0B1329] text-teal-400 flex items-center justify-center">
              <Radio className="w-4 h-4" />
            </div>
            <h2 id="add-card-title" className="font-bold text-slate-900 text-sm">
              Add NFC Card
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto text-xs">
          {/* Built-in TapLink NFC Tap Zone */}
          <div className="rounded-2xl bg-[#0B1329] text-white p-4 space-y-3">
            {nfcMode === 'starting' || nfcMode === 'scanning' || nfcMode === 'writing' ? (
              <div className="py-3 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-teal-500/20 border border-teal-400/40 text-teal-300 mx-auto flex items-center justify-center">
                  <Loader2 className="w-6 h-6 animate-spin" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    {nfcMode === 'starting'
                      ? 'Allow NFC access in Chrome...'
                      : nfcMode === 'writing'
                      ? 'Hold card flat on back of phone'
                      : 'Ready — tap NFC card on back of phone'}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {nfcMode === 'starting'
                      ? 'Tap Allow if prompted'
                      : 'Keep steady for 1–2 seconds until detected'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={cancelNfc}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium cursor-pointer"
                >
                  Cancel Tap
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      nfcMode === 'scanned'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                        : 'bg-teal-500/15 text-teal-300 border border-teal-400/25'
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
                        : 'Built-in TapLink NFC'}
                    </p>
                    <p
                      className={`text-[11px] text-slate-400 ${
                        nfcAvailability.supported ? 'font-mono truncate' : 'leading-relaxed mt-0.5'
                      }`}
                    >
                      {nfcMode === 'scanned' && uid
                        ? isBlankChip
                          ? 'Unformatted chip · select business & write'
                          : uid
                        : nfcAvailability.supported
                        ? 'Tap card to read UID automatically'
                        : nfcAvailability.message}
                    </p>
                  </div>
                </div>

                {nfcAvailability.supported && (
                  <button
                    type="button"
                    onClick={handleScanChip}
                    className="px-3.5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-xs shrink-0 cursor-pointer whitespace-nowrap min-h-[38px]"
                  >
                    {nfcMode === 'scanned' ? 'Rescan' : 'Tap to Scan'}
                  </button>
                )}
              </div>
            )}

            {existingChipUrl && nfcMode === 'scanned' && (
              <div className="pt-2.5 border-t border-slate-800 text-[11px] text-slate-300 truncate">
                Current chip link: <span className="font-mono text-teal-300">{existingChipUrl}</span>
              </div>
            )}
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{error}</span>
            </div>
          )}

          {/* Card ID + Chip UID */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Card ID</label>
              <input
                type="text"
                value={cardId}
                onChange={(e) => setCardId(e.target.value)}
                placeholder="NFC-1024"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono text-xs min-h-[40px]"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Chip UID</label>
              <input
                type="text"
                value={uid}
                onChange={(e) => setUid(e.target.value)}
                placeholder="Tap or auto"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono text-xs min-h-[40px]"
              />
            </div>
          </div>

          {/* Model + Optional Business Assignment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Card Model</label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[40px]"
              >
                <option value="Matte Black PVC">Matte Black PVC</option>
                <option value="Eco Bamboo">Eco Bamboo</option>
                <option value="Epoxy Metal">Epoxy Metal</option>
                <option value="Glossy Hybrid">Glossy Hybrid</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Assign Business
              </label>
              <select
                value={selectedOwnerId}
                onChange={(e) => setSelectedOwnerId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[40px]"
              >
                <option value="">Unassigned (Pool)</option>
                {businessOwners.map((owner) => (
                  <option key={owner.id} value={owner.id}>
                    {owner.businessName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* TapLink Page Link Preview when Business Selected */}
          {hasOwnerSelected && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700">TapLink Page Link</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 cursor-pointer"
                    title="Copy link"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={targetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70"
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
                className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-mono text-[11px] text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/70 flex flex-col gap-2 shrink-0">
          {hasOwnerSelected ? (
            <>
              <button
                type="button"
                onClick={handleTapAndWrite}
                disabled={isSaving || nfcMode === 'writing' || !nfcAvailability.supported}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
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
                  className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => saveCardRecord(false)}
                  disabled={isSaving || nfcMode === 'writing'}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-xs cursor-pointer disabled:opacity-50"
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
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => saveCardRecord(false)}
                disabled={isSaving || nfcMode === 'scanning'}
                className="px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl cursor-pointer disabled:opacity-50 min-h-[40px]"
              >
                {isSaving ? 'Adding...' : 'Add Card'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
