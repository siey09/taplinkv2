import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { CardType, NfcCard } from '../types';
import {
  buildTapLinkCardUrl,
  getWebNfcAvailability,
  scanNfcTag,
  writeUrlToNfcTag
} from '../utils/webNfc';
import { QRCodeSVG } from 'qrcode.react';
import { AnimatePresence, motion } from 'motion/react';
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
  Smartphone,
  QrCode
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
  const [selectedCardType, setSelectedCardType] = useState<CardType>('business');
  const [targetUrl, setTargetUrl] = useState('');
  const [showProgramQr, setShowProgramQr] = useState(false);
  const [writeState, setWriteState] = useState<'idle' | 'writing' | 'success'>('idle');
  const [writeError, setWriteError] = useState<string | null>(null);
  const [isSavingOnly, setIsSavingOnly] = useState(false);

  // Quick Scan Modal State
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [scanState, setScanState] = useState<'starting' | 'scanning' | 'found' | 'error'>(
    'starting'
  );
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

  const writtenCount = useMemo(
    () => nfcCards.filter((c) => c.writeStatus === 'Written').length,
    [nfcCards]
  );
  const unassignedCount = useMemo(
    () => nfcCards.filter((c) => c.status === 'Unassigned').length,
    [nfcCards]
  );
  const activeCount = useMemo(
    () => nfcCards.filter((c) => c.status === 'Active').length,
    [nfcCards]
  );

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
    const defaultOwnerId = card.assignedOwnerId || businessOwners[0]?.id || '';
    const defaultOwner = businessOwners.find((o) => o.id === defaultOwnerId);
    setSelectedOwnerId(defaultOwnerId);
    setSelectedCardType(card.cardType || defaultOwner?.cardType || 'business');
    setTargetUrl(card.programmedUrl || buildTapLinkCardUrl(card.id));
    setShowProgramQr(false);
    setWriteState('idle');
    setWriteError(null);
  };

  const closeProgramModal = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setProgramCard(null);
    setShowProgramQr(false);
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
        writtenToChip: true,
        cardType: selectedCardType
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
        writtenToChip: false,
        cardType: selectedCardType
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
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Written
        </span>
      );
    }
    if (card.assignedOwnerId) {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          Pending write
        </span>
      );
    }
    return <span className="text-xs text-[#A1A1AA]">Blank</span>;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] sm:text-[30px] font-semibold text-[#111111] tracking-[-0.03em] leading-tight">
          NFC Cards
        </h1>

        <div className="flex items-center gap-2 shrink-0">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={startQuickScan}
            className="px-4 py-2 text-xs font-medium text-[#111111] bg-white hover:bg-[#FAFAFA] ring-1 ring-black/[0.08] rounded-full transition-colors inline-flex items-center gap-1.5 cursor-pointer min-h-[40px] whitespace-nowrap"
          >
            <ScanLine className="w-3.5 h-3.5 text-[#52525B]" />
            <span>Scan Card</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => setIsAddCardModalOpen(true)}
            className="px-4 py-2 text-xs font-medium text-white bg-[#111111] hover:bg-[#222222] rounded-full transition-colors inline-flex items-center gap-1.5 cursor-pointer min-h-[40px] whitespace-nowrap shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Card</span>
          </motion.button>
        </div>
      </div>

      {/* Unified KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white ring-1 ring-black/[0.06] rounded-3xl overflow-hidden divide-y lg:divide-y-0 divide-x divide-black/[0.05]">
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#71717A]">Total</p>
          <p className="text-[28px] sm:text-[32px] font-semibold text-[#111111] tracking-[-0.03em] tabular-nums mt-2 leading-none">
            {nfcCards.length}
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#71717A]">Written</p>
          <p className="text-[28px] sm:text-[32px] font-semibold text-emerald-700 tracking-[-0.03em] tabular-nums mt-2 leading-none">
            {writtenCount}
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#71717A]">Active</p>
          <p className="text-[28px] sm:text-[32px] font-semibold text-[#111111] tracking-[-0.03em] tabular-nums mt-2 leading-none">
            {activeCount}
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#71717A]">Unassigned</p>
          <p className="text-[28px] sm:text-[32px] font-semibold text-[#111111] tracking-[-0.03em] tabular-nums mt-2 leading-none">
            {unassignedCount}
          </p>
        </div>
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Card ID, UID, or business..."
            className="w-full pl-10 pr-4 py-2.5 text-[13px] rounded-2xl bg-white ring-1 ring-black/[0.06] text-[#111111] placeholder:text-[#A1A1AA] focus:outline-none focus:ring-black/20 transition-all min-h-[42px]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 text-xs font-medium rounded-2xl ring-1 ring-black/[0.06] bg-white text-[#111111] focus:outline-none focus:ring-black/20 min-h-[42px] cursor-pointer"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Unassigned">Unassigned</option>
          <option value="Blocked">Blocked</option>
        </select>
      </div>

      {/* Empty State */}
      {nfcCards.length === 0 ? (
        <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl py-16 px-6 text-center">
          <div className="w-11 h-11 rounded-2xl bg-[#F4F4F5] mx-auto mb-3.5 flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-[#71717A]" strokeWidth={1.7} />
          </div>
          <p className="text-sm font-semibold text-[#111111]">No NFC cards yet</p>
          <p className="text-xs text-[#71717A] mt-1">
            Add a card and write its TapLink page from your phone.
          </p>
          <button
            type="button"
            onClick={() => setIsAddCardModalOpen(true)}
            className="mt-5 px-4 py-2 text-xs font-medium text-white bg-[#111111] hover:bg-[#222222] rounded-full transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Card</span>
          </button>
        </div>
      ) : filteredCards.length === 0 ? (
        <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl py-12 px-6 text-center">
          <p className="text-sm font-medium text-[#111111]">No matching cards</p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block bg-white ring-1 ring-black/[0.06] rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-black/[0.05] text-[#A1A1AA] font-medium">
                  <tr>
                    <th className="px-5 py-3.5">Card</th>
                    <th className="px-4 py-3.5">Chip UID</th>
                    <th className="px-4 py-3.5">Business</th>
                    <th className="px-4 py-3.5">Chip</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05]">
                  {filteredCards.map((card) => {
                    const cardUrl = card.programmedUrl || buildTapLinkCardUrl(card.id);
                    return (
                      <tr key={card.id} className="hover:bg-[#FAFAFA] transition-colors">
                        <td className="px-5 py-3.5">
                          <span className="font-mono font-semibold text-[#111111] block">
                            {card.id}
                          </span>
                          <span className="text-[11px] text-[#71717A]">{card.model}</span>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11px] text-[#71717A] tabular-nums">
                          {card.uid}
                        </td>
                        <td className="px-4 py-3.5">
                          {card.assignedBusinessName ? (
                            <span className="font-medium text-[#111111]">
                              {card.assignedBusinessName}
                            </span>
                          ) : (
                            <span className="text-[#A1A1AA]">Unassigned</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            {renderWriteLabel(card)}
                            {card.assignedOwnerId && (
                              <a
                                href={cardUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#A1A1AA] hover:text-[#111111] transition-colors"
                                title="Open customer page"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => openProgramModal(card)}
                            className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#111111] hover:bg-[#222222] rounded-full cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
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
          <div className="lg:hidden space-y-2.5">
            {filteredCards.map((card) => {
              const cardUrl = card.programmedUrl || buildTapLinkCardUrl(card.id);
              return (
                <div
                  key={card.id}
                  className="bg-white ring-1 ring-black/[0.06] rounded-3xl p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono font-semibold text-[#111111] text-sm block">
                        {card.id}
                      </span>
                      <span className="font-mono text-[11px] text-[#A1A1AA] block mt-0.5 tabular-nums">
                        {card.uid}
                      </span>
                    </div>
                    <div className="text-right">
                      {renderWriteLabel(card)}
                      <span className="block text-[11px] text-[#71717A] mt-0.5">{card.model}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs pt-2.5 border-t border-black/[0.05]">
                    <span className="font-medium text-[#111111] truncate">
                      {card.assignedBusinessName || 'Unassigned'}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {card.assignedOwnerId && (
                        <a
                          href={cardUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="w-9 h-9 rounded-full bg-[#F4F4F5] hover:bg-[#E4E4E7] flex items-center justify-center text-[#52525B] hover:text-[#111111] transition-colors"
                          title="Open customer page"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => openProgramModal(card)}
                        className="px-4 py-2 text-xs font-medium text-white bg-[#111111] hover:bg-[#222222] rounded-full cursor-pointer inline-flex items-center gap-1.5 min-h-[38px] whitespace-nowrap transition-colors"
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
      <AnimatePresence>
        {programCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={closeProgramModal}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="write-card-title"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: 'spring', stiffness: 440, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl ring-1 ring-black/[0.08] max-w-md w-full shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-black/[0.05] flex items-center justify-between">
                <div>
                  <h3
                    id="write-card-title"
                    className="font-semibold text-[#111111] text-[15px] tracking-[-0.015em]"
                  >
                    Program NFC Card
                  </h3>
                  <p className="text-[11px] text-[#71717A] font-mono mt-0.5">
                    {programCard.id} · {programCard.uid}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeProgramModal}
                  aria-label="Close"
                  className="w-8 h-8 rounded-full text-[#71717A] hover:text-[#111111] hover:bg-[#F4F4F5] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-4 text-xs">
                {businessOwners.length === 0 ? (
                  <p className="text-[#71717A] py-4 text-center">
                    Add a Business Owner first before writing a card.
                  </p>
                ) : (
                  <>
                    {/* Account Select */}
                    <div>
                      <label className="block font-medium text-[#71717A] mb-1.5">
                        Account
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
                        disabled={writeState === 'writing'}
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-transparent bg-[#F4F4F5] text-[#111111] focus:bg-white focus:outline-none focus:border-black/20 min-h-[42px] transition-all"
                      >
                        {businessOwners.map((owner) => (
                          <option key={owner.id} value={owner.id}>
                            {owner.businessName} ({owner.email})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Card Mode Select */}
                    <div>
                      <label className="block font-medium text-[#71717A] mb-1.5">
                        Card Mode
                      </label>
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
                            disabled={writeState === 'writing'}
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

                    {/* Page URL Written to Chip */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="font-medium text-[#71717A]">Link to Write</label>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setShowProgramQr((v) => !v)}
                            className={`p-1.5 rounded-full cursor-pointer transition-colors ${
                              showProgramQr
                                ? 'text-white bg-[#111111]'
                                : 'text-[#71717A] hover:text-[#111111] hover:bg-[#F4F4F5]'
                            }`}
                            title="Toggle QR preview"
                            aria-label="Toggle QR preview"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyUrl(targetUrl)}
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
                        value={targetUrl}
                        onChange={(e) => setTargetUrl(e.target.value)}
                        disabled={writeState === 'writing'}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-transparent bg-[#F4F4F5] font-mono text-[11px] text-[#111111] focus:bg-white focus:outline-none focus:border-black/20 min-h-[40px] transition-all"
                      />
                    </div>

                    {showProgramQr && targetUrl.trim() && (
                      <div className="p-4 rounded-2xl bg-[#F6F6F7] ring-1 ring-black/[0.05] flex flex-col items-center gap-2">
                        <div className="p-2.5 bg-white rounded-2xl ring-1 ring-black/[0.05]">
                          <QRCodeSVG
                            value={targetUrl.trim()}
                            size={128}
                            bgColor="#FFFFFF"
                            fgColor="#111111"
                            level="M"
                          />
                        </div>
                        <span className="text-[11px] text-[#71717A]">Test scan link</span>
                      </div>
                    )}

                    {/* Built-in Tap-to-Write Zone */}
                    <div className="rounded-2xl bg-[#111111] text-white p-5 text-center space-y-3.5">
                      {writeState === 'writing' ? (
                        <>
                          <div className="w-11 h-11 rounded-2xl bg-white/10 text-white mx-auto flex items-center justify-center">
                            <Loader2 className="w-5 h-5 animate-spin" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold">Hold NFC card on back of phone</p>
                            <p className="text-[11px] text-white/55 mt-0.5">
                              Writing TapLink page to chip...
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              abortRef.current?.abort();
                              setWriteState('idle');
                            }}
                            className="px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-white/85 text-xs font-medium cursor-pointer transition-colors"
                          >
                            Cancel
                          </button>
                        </>
                      ) : writeState === 'success' ? (
                        <>
                          <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
                            <CheckCircle2 className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">Page written to card</p>
                            <p className="text-[11px] text-white/55 mt-0.5">
                              Tap with any phone to open this business page.
                            </p>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="w-11 h-11 rounded-2xl bg-white/10 text-white mx-auto flex items-center justify-center">
                            <Smartphone className="w-5 h-5" />
                          </div>
                          {nfcAvailability.supported ? (
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.98 }}
                              onClick={handleTapToWrite}
                              className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-white hover:bg-[#F4F4F5] text-[#111111] font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                            >
                              <Radio className="w-4 h-4" />
                              <span>Tap Card to Write Page</span>
                            </motion.button>
                          ) : (
                            <p className="text-[11px] text-white/65 leading-relaxed">
                              {nfcAvailability.message}
                            </p>
                          )}
                        </>
                      )}
                    </div>

                    {writeError && (
                      <div className="p-3 rounded-2xl bg-red-50 ring-1 ring-red-200/70 text-red-800 flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        <span>{writeError}</span>
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="px-6 py-4 border-t border-black/[0.05] bg-[#FAFAFA] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={closeProgramModal}
                  className="px-4 py-2 text-xs font-medium text-[#71717A] hover:text-[#111111] hover:bg-[#EFEFF1] rounded-full cursor-pointer transition-colors"
                >
                  {writeState === 'success' ? 'Done' : 'Cancel'}
                </button>

                {businessOwners.length > 0 && writeState !== 'success' && (
                  <button
                    type="button"
                    onClick={handleAssignOnly}
                    disabled={isSavingOnly || writeState === 'writing'}
                    className="px-4 py-2 text-xs font-medium text-[#111111] bg-white hover:bg-[#F4F4F5] ring-1 ring-black/[0.08] rounded-full cursor-pointer disabled:opacity-50 transition-colors"
                  >
                    {isSavingOnly ? 'Saving...' : 'Assign Only'}
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Scan Card Modal */}
      <AnimatePresence>
        {isScanModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={closeScanModal}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="scan-card-title"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: 'spring', stiffness: 440, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl ring-1 ring-black/[0.08] max-w-sm w-full shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-black/[0.05] flex items-center justify-between">
                <h3
                  id="scan-card-title"
                  className="font-semibold text-[#111111] text-[15px] tracking-[-0.015em]"
                >
                  Scan NFC Card
                </h3>
                <button
                  type="button"
                  onClick={closeScanModal}
                  aria-label="Close"
                  className="w-8 h-8 rounded-full text-[#71717A] hover:text-[#111111] hover:bg-[#F4F4F5] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 text-center space-y-4">
                {(scanState === 'starting' || scanState === 'scanning') && (
                  <>
                    <div className="w-12 h-12 rounded-2xl bg-[#111111] text-white mx-auto flex items-center justify-center">
                      <Loader2 className="w-5 h-5 animate-spin" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">
                        {scanState === 'starting'
                          ? 'Allow NFC permission in Chrome...'
                          : 'Hold NFC card on back of phone'}
                      </p>
                      <p className="text-xs text-[#71717A] mt-1">
                        {scanState === 'starting'
                          ? 'Tap Allow if Chrome prompts you'
                          : 'Hold flat against the back NFC antenna'}
                      </p>
                    </div>
                  </>
                )}

                {scanState === 'error' && (
                  <>
                    <div className="w-11 h-11 rounded-2xl bg-red-50 text-red-600 mx-auto flex items-center justify-center">
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <p className="text-xs text-[#71717A] leading-relaxed">{scanError}</p>
                    {nfcAvailability.supported && (
                      <button
                        type="button"
                        onClick={startQuickScan}
                        className="w-full min-h-[44px] px-4 py-2 rounded-full bg-[#111111] hover:bg-[#222222] text-white text-xs font-medium cursor-pointer transition-colors"
                      >
                        Try Again
                      </button>
                    )}
                  </>
                )}

                {scanState === 'found' && (
                  <div className="space-y-4 text-left">
                    <div className="p-4 rounded-2xl bg-[#F6F6F7] ring-1 ring-black/[0.05] space-y-2.5 text-xs">
                      <div>
                        <span className="text-[#71717A] block text-[11px]">
                          {scannedBlank ? 'Card Status' : 'Chip UID'}
                        </span>
                        <span className="font-mono font-semibold text-[#111111]">
                          {scannedBlank ? 'Blank / Unformatted NFC Card' : scannedUid}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#71717A] block text-[11px]">Stored Link</span>
                        <span className="font-mono text-[11px] text-[#52525B] break-all">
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
                        className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-[#111111] hover:bg-[#222222] text-white text-xs font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors"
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
                        className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-[#111111] hover:bg-[#222222] text-white text-xs font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Register & Program Card</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
