import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { NfcCard } from '../types';
import {
  buildTapLinkCardUrl,
  getWebNfcAvailability,
  scanNfcTag,
  writeUrlToNfcTag
} from '../utils/webNfc';
import {
  CreditCard,
  Radio,
  Search,
  CheckCircle2,
  AlertCircle,
  Plus,
  X,
  Copy,
  ExternalLink,
  Loader2,
  ScanLine,
  Smartphone
} from 'lucide-react';

export const NfcCardsView: React.FC = () => {
  const {
    nfcCards,
    businessOwners,
    assignCardToOwner,
    setIsAddCardModalOpen,
    addToast
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // Program / Assign Modal State
  const [programCard, setProgramCard] = useState<NfcCard | null>(null);
  const [selectedOwnerId, setSelectedOwnerId] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [writeState, setWriteState] = useState<'idle' | 'writing' | 'success'>('idle');
  const [writeError, setWriteError] = useState<string | null>(null);
  const [isSavingOnly, setIsSavingOnly] = useState(false);

  // Quick Scan Modal State
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [scanState, setScanState] = useState<'starting' | 'scanning' | 'found' | 'error'>('starting');
  const [scannedUid, setScannedUid] = useState<string>('');
  const [scannedUrl, setScannedUrl] = useState<string | null>(null);
  const [scannedBlank, setScannedBlank] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const nfcAvailability = useMemo(() => getWebNfcAvailability(), []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const filteredCards = nfcCards.filter((card) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      card.id.toLowerCase().includes(q) ||
      card.uid.toLowerCase().includes(q) ||
      (card.assignedBusinessName && card.assignedBusinessName.toLowerCase().includes(q)) ||
      card.model.toLowerCase().includes(q);

    const matchesStatus = statusFilter === 'All' || card.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const openProgramModal = (card: NfcCard) => {
    abortRef.current?.abort();
    abortRef.current = null;
    setProgramCard(card);
    setSelectedOwnerId(card.assignedOwnerId || businessOwners[0]?.id || '');
    setTargetUrl(card.programmedUrl || buildTapLinkCardUrl(card.id));
    setWriteState('idle');
    setWriteError(null);
  };

  const closeProgramModal = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setProgramCard(null);
    setWriteState('idle');
    setWriteError(null);
  };

  const handleTapToWrite = async () => {
    if (!programCard || !selectedOwnerId) return;
    setWriteError(null);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setWriteState('writing');

    const finalUrl = targetUrl.trim() || buildTapLinkCardUrl(programCard.id);

    try {
      await writeUrlToNfcTag(finalUrl, controller.signal);
      abortRef.current = null;
      await assignCardToOwner(programCard.id, selectedOwnerId, {
        programmedUrl: finalUrl,
        writtenToChip: true
      });
      setWriteState('success');
    } catch (err: any) {
      if (err?.message !== 'NFC tap cancelled.') {
        setWriteError(err?.message || 'Failed to write page to NFC card.');
      }
      setWriteState('idle');
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  };

  const handleAssignOnly = async () => {
    if (!programCard || !selectedOwnerId) return;
    setWriteError(null);
    setIsSavingOnly(true);
    try {
      const finalUrl = targetUrl.trim() || buildTapLinkCardUrl(programCard.id);
      await assignCardToOwner(programCard.id, selectedOwnerId, {
        programmedUrl: finalUrl,
        writtenToChip: false
      });
      closeProgramModal();
    } catch (err: any) {
      setWriteError(err?.message || 'Failed to save assignment.');
    } finally {
      setIsSavingOnly(false);
    }
  };

  const startQuickScan = async () => {
    setIsScanModalOpen(true);
    setScanState('starting');
    setScannedUid('');
    setScannedUrl(null);
    setScannedBlank(false);
    setScanError(null);

    if (!nfcAvailability.supported) {
      setScanState('error');
      setScanError(nfcAvailability.message || 'Web NFC is not supported on this device.');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const result = await scanNfcTag({
        signal: controller.signal,
        onListening: () => setScanState('scanning')
      });
      setScannedUid(result.uid);
      setScannedUrl(result.existingUrl);
      setScannedBlank(Boolean(result.isBlankOrUnformatted));
      setScanState('found');
    } catch (err: any) {
      if (err?.message === 'NFC tap cancelled.') return;
      setScanState('error');
      setScanError(err?.message || 'Failed to read NFC card.');
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  };

  const closeScanModal = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsScanModalOpen(false);
  };

  const matchedScannedCard = useMemo(() => {
    if (!scannedUid && !scannedUrl) return undefined;
    const normalizedUid = scannedUid.trim().toUpperCase();
    let cardIdFromUrl = '';
    if (scannedUrl) {
      try {
        cardIdFromUrl = new URL(scannedUrl).searchParams.get('card') || '';
      } catch {
        cardIdFromUrl = '';
      }
    }
    return nfcCards.find(
      (c) =>
        (normalizedUid && c.uid.trim().toUpperCase() === normalizedUid) ||
        (cardIdFromUrl && c.id === cardIdFromUrl)
    );
  }, [nfcCards, scannedUid, scannedUrl]);

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      addToast('Page link copied.', 'info');
    } catch {
      addToast('Unable to copy link.', 'warning');
    }
  };

  const renderWriteLabel = (card: NfcCard) => {
    if (card.writeStatus === 'Written') {
      return <span className="text-[11px] font-semibold text-emerald-700">Written</span>;
    }
    if (card.assignedOwnerId) {
      return <span className="text-[11px] font-semibold text-amber-700">Pending write</span>;
    }
    return <span className="text-[11px] text-slate-400">Blank</span>;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            NFC Cards
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Scan, assign, and write TapLink pages directly to physical cards.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={startQuickScan}
            className="px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px]"
          >
            <ScanLine className="w-4 h-4 text-teal-600" />
            <span>Scan Card</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAddCardModalOpen(true)}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-xs cursor-pointer min-h-[40px]"
          >
            <Plus className="w-4 h-4" />
            <span>Add Card</span>
          </button>
        </div>
      </div>

      {/* Search & Status Filter */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Card ID, UID, or business..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[40px]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[40px]"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Unassigned">Unassigned</option>
            <option value="Blocked">Blocked</option>
          </select>
        </div>
      </div>

      {/* Empty State */}
      {nfcCards.length === 0 ? (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-10 text-center shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-[#0B1329] text-teal-400 mx-auto flex items-center justify-center mb-3">
            <CreditCard className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900">No NFC cards yet</h2>
          <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
            Add a card and write its TapLink business page directly from your phone.
          </p>
          <button
            type="button"
            onClick={() => setIsAddCardModalOpen(true)}
            className="mt-4 px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add First Card</span>
          </button>
        </div>
      ) : filteredCards.length === 0 ? (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-8 text-center shadow-xs">
          <p className="text-sm font-semibold text-slate-800">No matching cards</p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold text-[11px]">
                  <tr>
                    <th className="px-4 py-3">Card</th>
                    <th className="px-4 py-3">Chip UID</th>
                    <th className="px-4 py-3">Business</th>
                    <th className="px-4 py-3">NFC Chip</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCards.map((card) => {
                    const cardUrl = card.programmedUrl || buildTapLinkCardUrl(card.id);
                    return (
                      <tr key={card.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3">
                          <span className="font-mono font-bold text-slate-900 block">
                            {card.id}
                          </span>
                          <span className="text-[11px] text-slate-500">{card.model}</span>
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-slate-600 tabular-nums">
                          {card.uid}
                        </td>
                        <td className="px-4 py-3">
                          {card.assignedBusinessName ? (
                            <span className="font-semibold text-slate-900">
                              {card.assignedBusinessName}
                            </span>
                          ) : (
                            <span className="text-slate-400">Unassigned</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            {renderWriteLabel(card)}
                            {card.assignedOwnerId && (
                              <a
                                href={cardUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-slate-400 hover:text-teal-700"
                                title="Open customer page"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => openProgramModal(card)}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-500 rounded-lg cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <Radio className="w-3.5 h-3.5" />
                            <span>{card.writeStatus === 'Written' ? 'Rewrite' : 'Tap & Write'}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card List */}
          <div className="lg:hidden space-y-3">
            {filteredCards.map((card) => {
              const cardUrl = card.programmedUrl || buildTapLinkCardUrl(card.id);
              return (
                <div
                  key={card.id}
                  className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold text-slate-900 text-sm block">
                        {card.id}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 block mt-0.5 tabular-nums">
                        {card.uid}
                      </span>
                    </div>
                    <div className="text-right">
                      {renderWriteLabel(card)}
                      <span className="block text-[11px] text-slate-400 mt-0.5">{card.model}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs pt-2 border-t border-slate-100">
                    <span className="font-semibold text-slate-800 truncate">
                      {card.assignedBusinessName || 'Unassigned'}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {card.assignedOwnerId && (
                        <a
                          href={cardUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="w-9 h-9 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:text-slate-900"
                          title="Open customer page"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => openProgramModal(card)}
                        className="px-3.5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-500 rounded-xl cursor-pointer inline-flex items-center gap-1.5 min-h-[38px] whitespace-nowrap"
                      >
                        <Radio className="w-3.5 h-3.5" />
                        <span>{card.writeStatus === 'Written' ? 'Rewrite' : 'Tap & Write'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Built-In TapLink NFC Writer Modal */}
      {programCard && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={closeProgramModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="write-card-title"
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 id="write-card-title" className="font-bold text-slate-900 text-sm">
                  Program NFC Card
                </h3>
                <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                  {programCard.id} · {programCard.uid}
                </p>
              </div>
              <button
                type="button"
                onClick={closeProgramModal}
                aria-label="Close"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              {businessOwners.length === 0 ? (
                <p className="text-slate-600 py-4 text-center">
                  Add a Business Owner first before writing a card.
                </p>
              ) : (
                <>
                  {/* Business Select */}
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
                      Business Page
                    </label>
                    <select
                      value={selectedOwnerId}
                      onChange={(e) => setSelectedOwnerId(e.target.value)}
                      disabled={writeState === 'writing'}
                      className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[42px]"
                    >
                      {businessOwners.map((owner) => (
                        <option key={owner.id} value={owner.id}>
                          {owner.businessName} ({owner.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Page URL Written to Chip */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="font-semibold text-slate-700">Link to Write</label>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleCopyUrl(targetUrl)}
                          className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
                          title="Copy link"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={targetUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1 text-slate-500 hover:text-slate-900"
                          title="Open page"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                    <input
                      type="url"
                      value={targetUrl}
                      onChange={(e) => setTargetUrl(e.target.value)}
                      disabled={writeState === 'writing'}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono text-[11px] text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[40px]"
                    />
                  </div>

                  {/* Built-in Tap-to-Write Zone */}
                  <div className="rounded-2xl bg-[#0B1329] text-white p-5 text-center space-y-3">
                    {writeState === 'writing' ? (
                      <>
                        <div className="w-12 h-12 rounded-2xl bg-teal-500/20 border border-teal-400/40 text-teal-300 mx-auto flex items-center justify-center">
                          <Loader2 className="w-6 h-6 animate-spin" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold">Hold NFC card on back of phone</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Writing TapLink page directly to chip...
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            abortRef.current?.abort();
                            setWriteState('idle');
                          }}
                          className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : writeState === 'success' ? (
                      <>
                        <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 mx-auto flex items-center justify-center">
                          <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">Page written to card</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Tap with any phone to open this business page.
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="w-11 h-11 rounded-2xl bg-teal-500/15 border border-teal-400/25 text-teal-300 mx-auto flex items-center justify-center">
                          <Smartphone className="w-5 h-5" />
                        </div>
                        {nfcAvailability.supported ? (
                          <button
                            type="button"
                            onClick={handleTapToWrite}
                            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                          >
                            <Radio className="w-4 h-4" />
                            <span>Tap Card to Write Page</span>
                          </button>
                        ) : (
                          <p className="text-[11px] text-slate-300 leading-relaxed">
                            {nfcAvailability.message}
                          </p>
                        )}
                      </>
                    )}
                  </div>

                  {writeError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <span>{writeError}</span>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={closeProgramModal}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-xl cursor-pointer"
              >
                {writeState === 'success' ? 'Done' : 'Cancel'}
              </button>

              {businessOwners.length > 0 && writeState !== 'success' && (
                <button
                  type="button"
                  onClick={handleAssignOnly}
                  disabled={isSavingOnly || writeState === 'writing'}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl cursor-pointer disabled:opacity-50"
                >
                  {isSavingOnly ? 'Saving...' : 'Assign Only (Write Later)'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Scan Card Modal */}
      {isScanModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={closeScanModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="scan-card-title"
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 id="scan-card-title" className="font-bold text-slate-900 text-sm">
                Scan NFC Card
              </h3>
              <button
                type="button"
                onClick={closeScanModal}
                aria-label="Close"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 text-center space-y-4">
              {(scanState === 'starting' || scanState === 'scanning') && (
                <>
                  <div className="w-14 h-14 rounded-2xl bg-[#0B1329] text-teal-400 mx-auto flex items-center justify-center">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {scanState === 'starting'
                        ? 'Allow NFC permission in Chrome...'
                        : 'Ready — hold NFC card on back of phone'}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {scanState === 'starting'
                        ? 'Tap Allow if Chrome prompts you'
                        : 'Hold flat against the back NFC antenna for 1–2 seconds'}
                    </p>
                  </div>
                </>
              )}

              {scanState === 'error' && (
                <>
                  <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200 text-red-600 mx-auto flex items-center justify-center">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{scanError}</p>
                  {nfcAvailability.supported && (
                    <button
                      type="button"
                      onClick={startQuickScan}
                      className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                    >
                      Try Again
                    </button>
                  )}
                </>
              )}

              {scanState === 'found' && (
                <div className="space-y-4 text-left">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[11px]">
                        {scannedBlank ? 'Card Status' : 'Chip UID'}
                      </span>
                      <span className="font-mono font-bold text-slate-900">
                        {scannedBlank ? 'Blank / Unformatted NFC Card' : scannedUid}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Stored Link</span>
                      <span className="font-mono text-[11px] text-slate-700 break-all">
                        {scannedUrl || 'Empty — ready to write TapLink page'}
                      </span>
                    </div>
                  </div>

                  {matchedScannedCard ? (
                    <button
                      type="button"
                      onClick={() => {
                        closeScanModal();
                        openProgramModal(matchedScannedCard);
                      }}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Radio className="w-4 h-4" />
                      <span>Write / Update {matchedScannedCard.id}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        try {
                          sessionStorage.setItem('taplink_prefill_uid', scannedUid);
                        } catch {
                          // Ignore storage error
                        }
                        closeScanModal();
                        setIsAddCardModalOpen(true);
                      }}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Register & Program Card</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
