import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { buildTapLinkCardUrl } from '../utils/webNfc';
import { QRCodeSVG } from 'qrcode.react';
import { AnimatePresence, motion } from 'motion/react';
import { X, QrCode, Smartphone } from 'lucide-react';
import { CustomerCardExperience, CustomerFeedbackInput } from './CustomerCardExperience';

const smoothEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const LandingPageSimulator: React.FC = () => {
  const {
    landingPreviewOwner,
    setLandingPreviewOwner,
    businessOwners,
    submitCustomerFeedback,
    updateBusinessOwnerProfile,
    addToast
  } = useApp();

  const [activeOwnerId, setActiveOwnerId] = useState(landingPreviewOwner?.id || '');
  const [showQrFallback, setShowQrFallback] = useState(false);

  useEffect(() => {
    if (landingPreviewOwner) {
      setActiveOwnerId(landingPreviewOwner.id);
      setShowQrFallback(false);
    }
  }, [landingPreviewOwner]);

  const currentOwner = landingPreviewOwner
    ? businessOwners.find((o) => o.id === (activeOwnerId || landingPreviewOwner.id)) ||
      landingPreviewOwner
    : null;

  const liveCardUrl =
    currentOwner && currentOwner.assignedCardIds?.[0]
      ? buildTapLinkCardUrl(currentOwner.assignedCardIds[0])
      : null;

  const handleSubmitFeedback = (payload: CustomerFeedbackInput) => {
    if (!currentOwner) return;
    submitCustomerFeedback(
      currentOwner.id,
      payload.rating,
      payload.comment,
      payload.customerName,
      payload.customerContact,
      showQrFallback ? 'QR Code' : 'NFC Tap'
    );
  };

  const handleItemClick = (itemId: string) => {
    if (!currentOwner) return;
    if (currentOwner.package === 'Package 2' && currentOwner.package2Data) {
      const currentViews = currentOwner.package2Data.analytics.itemViews || {};
      const updatedViews = { ...currentViews, [itemId]: (currentViews[itemId] || 0) + 1 };
      updateBusinessOwnerProfile(currentOwner.id, {
        package2Data: {
          ...currentOwner.package2Data,
          analytics: {
            ...currentOwner.package2Data.analytics,
            itemViews: updatedViews
          }
        }
      });
    }
  };

  return (
    <AnimatePresence>
      {currentOwner && (
        <motion.div
          key="landing-simulator-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-60 bg-black/45 backdrop-blur-[3px] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          onClick={() => setLandingPreviewOwner(null)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Customer Card Preview"
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.26, ease: smoothEase }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[32px] ring-1 ring-black/[0.08] max-w-[540px] w-full my-auto shadow-[0_32px_90px_-20px_rgba(0,0,0,0.28)] overflow-hidden flex flex-col max-h-[92vh]"
          >
            {/* Refined Studio Control Header */}
            <div className="px-5 py-3.5 bg-white border-b border-black/[0.06] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <select
                  value={currentOwner.id}
                  onChange={(e) => setActiveOwnerId(e.target.value)}
                  aria-label="Select business"
                  className="py-1.5 px-3.5 text-xs font-medium bg-[#F4F4F5] hover:bg-neutral-200/70 text-[#111111] border border-transparent rounded-full focus:outline-none focus:border-black/20 max-w-[180px] sm:max-w-[230px] truncate cursor-pointer min-h-[34px] transition-colors"
                >
                  {businessOwners.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.businessName} ({o.package})
                    </option>
                  ))}
                </select>

                <div className="inline-flex p-0.5 bg-black/[0.045] ring-1 ring-black/[0.04] rounded-full gap-0.5">
                  {(
                    [
                      { key: false, label: 'Card', icon: Smartphone },
                      { key: true, label: 'QR', icon: QrCode }
                    ] as const
                  ).map((opt) => {
                    const active = showQrFallback === opt.key;
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setShowQrFallback(opt.key)}
                        className={`relative px-3 py-1 text-xs font-medium rounded-full transition-colors cursor-pointer inline-flex items-center gap-1 min-h-[30px] ${
                          active ? 'text-[#111111]' : 'text-neutral-500 hover:text-[#111111]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="simulator-mode-pill"
                            transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                            className="absolute inset-0 bg-white rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.07)] ring-1 ring-black/[0.04]"
                          />
                        )}
                        <Icon className="w-3 h-3 relative z-10" strokeWidth={1.85} />
                        <span className="relative z-10">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setLandingPreviewOwner(null)}
                className="w-9 h-9 rounded-full text-neutral-400 hover:text-[#111111] hover:bg-neutral-100 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Architectural Gallery Stage */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-8 bg-gradient-to-b from-[#F1F1F4] to-[#E9E9EE] flex flex-col items-center">
              <AnimatePresence mode="wait">
                {showQrFallback ? (
                  <motion.div
                    key={`qr-${currentOwner.id}`}
                    initial={{ opacity: 0, y: 10, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.985 }}
                    transition={{ duration: 0.24, ease: smoothEase }}
                    className="w-full max-w-[360px] p-[6px] rounded-[38px] bg-white/75 ring-1 ring-black/[0.07] shadow-[0_32px_80px_-24px_rgba(0,0,0,0.16)]"
                  >
                    <div className="bg-white rounded-[32px] ring-1 ring-black/[0.04] px-7 py-8 text-center space-y-5">
                      <div className="flex flex-col items-center space-y-2.5">
                        {currentOwner.logoUrl ? (
                          <img
                            src={currentOwner.logoUrl}
                            alt={currentOwner.businessName}
                            className="w-12 h-12 rounded-[16px] object-cover ring-1 ring-black/[0.08]"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-[16px] bg-[#111111] text-white flex items-center justify-center text-lg font-semibold">
                            {currentOwner.businessName.trim().charAt(0).toUpperCase() || 'T'}
                          </div>
                        )}
                        <div className="space-y-0.5 max-w-full">
                          <h3 className="text-[17px] font-semibold text-[#111111] tracking-tight truncate">
                            {currentOwner.businessName}
                          </h3>
                          {currentOwner.category && (
                            <p className="text-xs text-neutral-500 truncate">
                              {currentOwner.category}
                            </p>
                          )}
                        </div>
                      </div>

                      {liveCardUrl ? (
                        <>
                          <div className="relative inline-flex p-5 bg-[#F7F7F8] ring-1 ring-black/[0.05] rounded-[26px] mx-auto">
                            <span
                              aria-hidden="true"
                              className="absolute top-2.5 left-2.5 w-2.5 h-2.5 border-t-[1.5px] border-l-[1.5px] border-black/20 rounded-tl-[4px]"
                            />
                            <span
                              aria-hidden="true"
                              className="absolute top-2.5 right-2.5 w-2.5 h-2.5 border-t-[1.5px] border-r-[1.5px] border-black/20 rounded-tr-[4px]"
                            />
                            <span
                              aria-hidden="true"
                              className="absolute bottom-2.5 left-2.5 w-2.5 h-2.5 border-b-[1.5px] border-l-[1.5px] border-black/20 rounded-bl-[4px]"
                            />
                            <span
                              aria-hidden="true"
                              className="absolute bottom-2.5 right-2.5 w-2.5 h-2.5 border-b-[1.5px] border-r-[1.5px] border-black/20 rounded-br-[4px]"
                            />
                            <QRCodeSVG
                              value={liveCardUrl}
                              size={172}
                              bgColor="#F7F7F8"
                              fgColor="#111111"
                              level="M"
                            />
                          </div>
                          <p className="text-xs text-neutral-500">Scan with camera to connect</p>
                        </>
                      ) : (
                        <div className="py-5 space-y-2">
                          <QrCode className="w-8 h-8 text-neutral-300 mx-auto" strokeWidth={1.5} />
                          <p className="text-xs text-neutral-500">No NFC card assigned yet.</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key={`card-${currentOwner.id}`}
                    initial={{ opacity: 0, y: 10, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.985 }}
                    transition={{ duration: 0.24, ease: smoothEase }}
                    className="w-full max-w-[396px] p-[6px] rounded-[38px] bg-white/75 ring-1 ring-black/[0.07] shadow-[0_32px_80px_-24px_rgba(0,0,0,0.16)]"
                  >
                    <div className="bg-white rounded-[32px] ring-1 ring-black/[0.04] overflow-hidden">
                      <CustomerCardExperience
                        cardType={currentOwner.cardType}
                        businessName={currentOwner.businessName}
                        category={currentOwner.category}
                        tagline={currentOwner.tagline}
                        logoUrl={currentOwner.logoUrl}
                        status={currentOwner.status}
                        packageType={currentOwner.package}
                        socialLinks={currentOwner.socialLinks}
                        enabledButtons={currentOwner.enabledButtons}
                        package2Data={currentOwner.package2Data}
                        personalData={currentOwner.personalData}
                        liveUrl={liveCardUrl}
                        isPreview
                        onSubmitFeedback={handleSubmitFeedback}
                        onItemClick={handleItemClick}
                        onActionNotice={(msg) => addToast(msg, 'info')}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
