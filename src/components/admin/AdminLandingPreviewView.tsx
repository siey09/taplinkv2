import React, { useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PersonalCardTheme } from '../../types';
import { buildTapLinkCardUrl } from '../../utils/webNfc';
import { QRCodeSVG } from 'qrcode.react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Edit,
  Copy,
  Download,
  ArrowUpRight,
  QrCode,
  Smartphone,
  ChevronRight
} from 'lucide-react';
import { CustomerCardExperience, CustomerFeedbackInput } from '../CustomerCardExperience';

const smoothEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface StudioStageTheme {
  id: PersonalCardTheme;
  label: string;
  isDark: boolean;
  stageClass: string;
  stageAura: string;
  cardSurfaceClass: string;
  standeeCardClass: string;
  standeeTitleClass: string;
  standeeSubClass: string;
  standeeWellClass: string;
  standeeTickClass: string;
  standeeDividerClass: string;
  standeePrimaryBtnClass: string;
  standeeSecondaryBtnClass: string;
  standeeAvatarFallbackClass: string;
  standeeUrlClass: string;
  qrBgHex: string;
  qrFgHex: string;
  exportCardBg: string;
  exportBorder: string;
  exportTitle: string;
  exportSub: string;
  exportWellBg: string;
  exportWellBorder: string;
  exportFooterTitle: string;
  exportFooterSub: string;
}

const STUDIO_STAGE_THEMES: StudioStageTheme[] = [
  {
    id: 'minimal',
    label: 'Minimal',
    isDark: false,
    stageClass: 'bg-[#ECECEF] ring-black/[0.05]',
    stageAura:
      'radial-gradient(85% 55% at 50% 0%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 100%)',
    cardSurfaceClass:
      'bg-white ring-1 ring-black/[0.06] shadow-[0_28px_72px_-28px_rgba(0,0,0,0.2),0_2px_8px_-2px_rgba(0,0,0,0.05)]',
    standeeCardClass:
      'bg-white ring-1 ring-black/[0.06] shadow-[0_28px_72px_-28px_rgba(0,0,0,0.2),0_2px_8px_-2px_rgba(0,0,0,0.05)]',
    standeeTitleClass: 'text-[#111111]',
    standeeSubClass: 'text-neutral-500',
    standeeWellClass: 'bg-[#F7F7F8] ring-1 ring-black/[0.05]',
    standeeTickClass: 'border-black/20',
    standeeDividerClass: 'border-black/[0.06]',
    standeePrimaryBtnClass: 'bg-[#111111] hover:bg-[#222222] text-white',
    standeeSecondaryBtnClass: 'bg-[#F3F3F5] hover:bg-neutral-200/80 text-[#111111]',
    standeeAvatarFallbackClass: 'bg-[#111111] text-white',
    standeeUrlClass: 'text-neutral-400',
    qrBgHex: '#F7F7F8',
    qrFgHex: '#111111',
    exportCardBg: '#FFFFFF',
    exportBorder: 'rgba(17, 17, 17, 0.08)',
    exportTitle: '#111111',
    exportSub: '#737373',
    exportWellBg: '#F7F7F8',
    exportWellBorder: 'rgba(17, 17, 17, 0.06)',
    exportFooterTitle: '#111111',
    exportFooterSub: '#8A8A8E'
  },
  {
    id: 'obsidian',
    label: 'Obsidian',
    isDark: true,
    stageClass: 'bg-[#111115] ring-white/[0.08]',
    stageAura:
      'radial-gradient(85% 50% at 50% 0%, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 100%)',
    cardSurfaceClass:
      'bg-[#0C0C0F] ring-1 ring-white/[0.12] shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)]',
    standeeCardClass:
      'bg-[#131317] ring-1 ring-white/[0.12] shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)]',
    standeeTitleClass: 'text-white',
    standeeSubClass: 'text-neutral-400',
    standeeWellClass: 'bg-white ring-1 ring-white/20 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.55)]',
    standeeTickClass: 'border-black/20',
    standeeDividerClass: 'border-white/[0.08]',
    standeePrimaryBtnClass: 'bg-white hover:bg-neutral-200 text-[#111111]',
    standeeSecondaryBtnClass: 'bg-white/[0.09] hover:bg-white/[0.15] text-white',
    standeeAvatarFallbackClass: 'bg-white text-[#111111]',
    standeeUrlClass: 'text-neutral-500',
    qrBgHex: '#FFFFFF',
    qrFgHex: '#111111',
    exportCardBg: '#111114',
    exportBorder: 'rgba(255, 255, 255, 0.12)',
    exportTitle: '#FFFFFF',
    exportSub: '#A1A1AA',
    exportWellBg: '#FFFFFF',
    exportWellBorder: 'rgba(255, 255, 255, 0.2)',
    exportFooterTitle: '#FFFFFF',
    exportFooterSub: '#A1A1AA'
  },
  {
    id: 'warm',
    label: 'Warm',
    isDark: false,
    stageClass: 'bg-[#E9E3DA] ring-[#1C1917]/[0.06]',
    stageAura:
      'radial-gradient(85% 55% at 50% 0%, rgba(255,250,242,0.88) 0%, rgba(255,250,242,0) 100%)',
    cardSurfaceClass:
      'bg-[#FAF7F2] ring-1 ring-[#1C1917]/[0.075] shadow-[0_28px_72px_-28px_rgba(68,48,26,0.24)]',
    standeeCardClass:
      'bg-[#FAF7F2] ring-1 ring-[#1C1917]/[0.075] shadow-[0_28px_72px_-28px_rgba(68,48,26,0.24)]',
    standeeTitleClass: 'text-[#1C1917]',
    standeeSubClass: 'text-[#78716C]',
    standeeWellClass: 'bg-white ring-1 ring-[#1C1917]/[0.07]',
    standeeTickClass: 'border-[#1C1917]/20',
    standeeDividerClass: 'border-[#1C1917]/[0.07]',
    standeePrimaryBtnClass: 'bg-[#1C1917] hover:bg-[#292524] text-[#FAF7F2]',
    standeeSecondaryBtnClass: 'bg-[#EFE8DD] hover:bg-[#E7DED0] text-[#1C1917]',
    standeeAvatarFallbackClass: 'bg-[#1C1917] text-[#FAF7F2]',
    standeeUrlClass: 'text-[#A8A29E]',
    qrBgHex: '#FFFFFF',
    qrFgHex: '#1C1917',
    exportCardBg: '#FAF7F2',
    exportBorder: 'rgba(28, 25, 23, 0.1)',
    exportTitle: '#1C1917',
    exportSub: '#78716C',
    exportWellBg: '#FFFFFF',
    exportWellBorder: 'rgba(28, 25, 23, 0.08)',
    exportFooterTitle: '#1C1917',
    exportFooterSub: '#78716C'
  },
  {
    id: 'sage',
    label: 'Sage',
    isDark: false,
    stageClass: 'bg-[#E0EAE3] ring-[#122019]/[0.06]',
    stageAura:
      'radial-gradient(85% 55% at 50% 0%, rgba(247,253,249,0.9) 0%, rgba(247,253,249,0) 100%)',
    cardSurfaceClass:
      'bg-[#F5F8F6] ring-1 ring-[#122019]/[0.075] shadow-[0_28px_72px_-28px_rgba(20,62,38,0.2)]',
    standeeCardClass:
      'bg-[#F5F8F6] ring-1 ring-[#122019]/[0.075] shadow-[0_28px_72px_-28px_rgba(20,62,38,0.2)]',
    standeeTitleClass: 'text-[#122019]',
    standeeSubClass: 'text-[#4D6356]',
    standeeWellClass: 'bg-white ring-1 ring-[#122019]/[0.07]',
    standeeTickClass: 'border-[#122019]/20',
    standeeDividerClass: 'border-[#122019]/[0.07]',
    standeePrimaryBtnClass: 'bg-[#173024] hover:bg-[#214232] text-white',
    standeeSecondaryBtnClass: 'bg-[#E5EEE8] hover:bg-[#DAE7DF] text-[#122019]',
    standeeAvatarFallbackClass: 'bg-[#173024] text-white',
    standeeUrlClass: 'text-[#6D8576]',
    qrBgHex: '#FFFFFF',
    qrFgHex: '#122019',
    exportCardBg: '#F5F8F6',
    exportBorder: 'rgba(18, 32, 25, 0.1)',
    exportTitle: '#122019',
    exportSub: '#4D6356',
    exportWellBg: '#FFFFFF',
    exportWellBorder: 'rgba(18, 32, 25, 0.08)',
    exportFooterTitle: '#122019',
    exportFooterSub: '#5F7768'
  },
  {
    id: 'cobalt',
    label: 'Cobalt',
    isDark: false,
    stageClass: 'bg-[#E1EAF8] ring-[#0F172A]/[0.06]',
    stageAura:
      'radial-gradient(85% 55% at 50% 0%, rgba(248,251,255,0.9) 0%, rgba(248,251,255,0) 100%)',
    cardSurfaceClass:
      'bg-[#F6F9FE] ring-1 ring-[#1D4ED8]/[0.09] shadow-[0_28px_72px_-28px_rgba(29,78,216,0.2)]',
    standeeCardClass:
      'bg-[#F6F9FE] ring-1 ring-[#1D4ED8]/[0.09] shadow-[0_28px_72px_-28px_rgba(29,78,216,0.2)]',
    standeeTitleClass: 'text-[#0F172A]',
    standeeSubClass: 'text-[#475569]',
    standeeWellClass: 'bg-white ring-1 ring-[#0F172A]/[0.07]',
    standeeTickClass: 'border-[#0F172A]/20',
    standeeDividerClass: 'border-[#0F172A]/[0.07]',
    standeePrimaryBtnClass: 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white',
    standeeSecondaryBtnClass: 'bg-[#E5EEF9] hover:bg-[#D9E6F7] text-[#0F172A]',
    standeeAvatarFallbackClass: 'bg-[#1D4ED8] text-white',
    standeeUrlClass: 'text-[#64748B]',
    qrBgHex: '#FFFFFF',
    qrFgHex: '#0F172A',
    exportCardBg: '#F6F9FE',
    exportBorder: 'rgba(15, 23, 42, 0.1)',
    exportTitle: '#0F172A',
    exportSub: '#475569',
    exportWellBg: '#FFFFFF',
    exportWellBorder: 'rgba(15, 23, 42, 0.08)',
    exportFooterTitle: '#0F172A',
    exportFooterSub: '#64748B'
  }
];

export const AdminLandingPreviewView: React.FC = () => {
  const {
    currentAdminBusinessOwner,
    activeWorkspaceType,
    nfcCards,
    feedbackList,
    setActiveAdminTab,
    submitCustomerFeedback,
    updateBusinessOwnerProfile,
    addToast
  } = useApp();

  const [showQrFallback, setShowQrFallback] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const qrSvgWrapRef = useRef<HTMLDivElement>(null);

  const owner = currentAdminBusinessOwner;

  // Compute live connected channels cleanly before early return? Use safe optional chaining.
  const personalConnectedChannels = useMemo(() => {
    const p = owner?.personalData;
    if (!p) return [] as string[];
    const channels: string[] = [];
    if (p.instagramUrl?.trim()) channels.push('Instagram');
    if (p.tiktokUrl?.trim()) channels.push('TikTok');
    if (p.facebookUrl?.trim()) channels.push('Facebook');
    if (p.threadsUrl?.trim()) channels.push('Threads');
    if (p.xUrl?.trim()) channels.push('X');
    if (p.youtubeUrl?.trim()) channels.push('YouTube');
    if (p.spotifyUrl?.trim()) channels.push('Spotify');
    if (p.telegramUrl?.trim()) channels.push('Telegram');
    if (p.discordHandle?.trim()) channels.push('Discord');
    if (p.snapchatUrl?.trim()) channels.push('Snapchat');
    if (p.linkedinUrl?.trim()) channels.push('LinkedIn');
    if (p.githubUrl?.trim()) channels.push('GitHub');
    if (p.portfolioUrl?.trim()) channels.push('Website');
    if (p.messengerUrl?.trim()) channels.push('Messenger');
    if (p.whatsappNumber?.trim()) channels.push('WhatsApp');
    if (p.viberNumber?.trim()) channels.push('Viber');
    if (p.email?.trim()) channels.push('Email');
    if (p.phone?.trim()) channels.push('Phone');
    return channels;
  }, [owner?.personalData]);

  const personalSocialCount = useMemo(() => {
    const p = owner?.personalData;
    if (!p) return 0;
    return [
      p.instagramUrl,
      p.tiktokUrl,
      p.facebookUrl,
      p.threadsUrl,
      p.xUrl,
      p.youtubeUrl,
      p.spotifyUrl,
      p.telegramUrl,
      p.discordHandle,
      p.snapchatUrl,
      p.linkedinUrl,
      p.githubUrl,
      p.portfolioUrl
    ].filter((val) => Boolean(val?.trim())).length;
  }, [owner?.personalData]);

  const businessConnectedChannels = useMemo(() => {
    if (!owner) return [] as string[];
    const list: string[] = [];
    const { enabledButtons, socialLinks, package2Data } = owner;
    if (enabledButtons.googleReview && socialLinks.googleReviewUrl?.trim()) list.push('Google Reviews');
    if (enabledButtons.facebookReview && socialLinks.facebookReviewUrl?.trim()) list.push('Facebook Reviews');
    if (enabledButtons.instagram && socialLinks.instagramUrl?.trim()) list.push('Instagram');
    if (enabledButtons.tiktok && socialLinks.tiktokUrl?.trim()) list.push('TikTok');
    if (enabledButtons.whatsapp && socialLinks.whatsappNumber?.trim()) list.push('WhatsApp');
    if (enabledButtons.viber && socialLinks.viberNumber?.trim()) list.push('Viber');
    if (enabledButtons.website && socialLinks.websiteUrl?.trim()) list.push('Website');
    if (package2Data?.quickContacts?.phone?.trim()) list.push('Phone');
    if (package2Data?.quickContacts?.messengerUrl?.trim()) list.push('Messenger');
    if (package2Data?.quickContacts?.directionsUrl?.trim()) list.push('Directions');
    return list;
  }, [owner]);

  if (!owner) return null;

  const isPersonal = activeWorkspaceType === 'personal';
  const targetCardType = isPersonal ? 'personal' : 'business';
  const activePersonalTheme: PersonalCardTheme = owner.personalData?.theme || 'minimal';
  const activePersonalStyle =
    STUDIO_STAGE_THEMES.find((t) => t.id === activePersonalTheme) || STUDIO_STAGE_THEMES[0];
  const activeStageStyle = isPersonal ? activePersonalStyle : STUDIO_STAGE_THEMES[0];

  const matchedCard = nfcCards.find(
    (c) =>
      c.assignedOwnerId === owner.id &&
      (c.cardType || owner.cardType || 'business') === targetCardType
  );
  const primaryCardId = matchedCard?.id || owner.assignedCardIds?.[0];
  const liveCardUrl = primaryCardId ? buildTapLinkCardUrl(primaryCardId) : null;
  const displayPhoto = isPersonal ? owner.personalData?.photoUrl || '' : owner.logoUrl || '';
  const displayTitle = isPersonal
    ? owner.personalData?.fullName?.trim() || owner.name || 'Personal Card'
    : owner.businessName;
  const personalNickname = owner.personalData?.nickname?.trim()
    ? owner.personalData.nickname.trim().startsWith('@')
      ? owner.personalData.nickname.trim()
      : `@${owner.personalData.nickname.trim()}`
    : '';
  const displaySubtitle = isPersonal
    ? [personalNickname, owner.personalData?.headline?.trim() || owner.personalData?.jobTitle?.trim()]
        .filter(Boolean)
        .join(' · ')
    : owner.category;
  const displayInitial = displayTitle.trim().charAt(0).toUpperCase() || 'T';
  const cleanDisplayUrl = liveCardUrl ? liveCardUrl.replace(/^https?:\/\//, '') : '';

  const customLinkCount = (owner.personalData?.customLinks || []).filter(
    (item) => Boolean(item.label?.trim()) && Boolean(item.url?.trim())
  ).length;
  const ownerMessageCount = feedbackList.filter((fb) => fb.ownerId === owner.id).length;
  const activeCatalogCount = (owner.package2Data?.items || []).filter((item) => item.isAvailable).length;

  const handleCopyLiveLink = async () => {
    if (!liveCardUrl) return;
    try {
      await navigator.clipboard.writeText(liveCardUrl);
      setCopiedLink(true);
      addToast('Live card link copied.', 'success');
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      addToast('Unable to copy link.', 'warning');
    }
  };

  const handleDownloadQrPng = () => {
    if (!liveCardUrl || !qrSvgWrapRef.current) return;
    const svgEl = qrSvgWrapRef.current.querySelector('svg');
    if (!svgEl) return;

    const svgString = new XMLSerializer().serializeToString(svgEl);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const style = activeStageStyle;
    const img = new Image();
    img.onload = () => {
      const width = 720;
      const height = 880;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        return;
      }

      ctx.fillStyle = style.exportCardBg;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = style.exportBorder;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(28, 28, width - 56, height - 56, 36);
      ctx.stroke();

      ctx.fillStyle = style.exportTitle;
      ctx.font = '600 32px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(displayTitle.slice(0, 30), width / 2, 114);

      if (displaySubtitle) {
        ctx.fillStyle = style.exportSub;
        ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(displaySubtitle.slice(0, 42), width / 2, 148);
      }

      const wellSize = 492;
      const wellX = (width - wellSize) / 2;
      const wellY = 192;
      ctx.fillStyle = style.exportWellBg;
      ctx.beginPath();
      ctx.roundRect(wellX, wellY, wellSize, wellSize, 32);
      ctx.fill();

      ctx.strokeStyle = style.exportWellBorder;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const qrSize = 408;
      const qrX = (width - qrSize) / 2;
      const qrY = wellY + (wellSize - qrSize) / 2;
      ctx.drawImage(img, qrX, qrY, qrSize, qrSize);

      ctx.fillStyle = style.exportFooterTitle;
      ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('Scan with camera to connect', width / 2, 756);

      ctx.fillStyle = style.exportFooterSub;
      ctx.font = '500 15px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(isPersonal ? 'TapLink Personal Card' : 'TapLink Digital Card', width / 2, 790);

      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      const slug =
        displayTitle
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'taplink';
      link.download = `${slug}-qr-pass.png`;
      link.href = pngUrl;
      link.click();

      URL.revokeObjectURL(url);
      addToast('QR pass downloaded.', 'success');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      addToast('Unable to export QR code.', 'warning');
    };
    img.src = url;
  };

  const handleSubmitFeedback = (payload: CustomerFeedbackInput) => {
    submitCustomerFeedback(
      owner.id,
      payload.rating,
      payload.comment,
      payload.customerName,
      payload.customerContact,
      showQrFallback ? 'QR Code' : 'NFC Tap'
    );
  };

  const handleItemClick = (itemId: string) => {
    if (owner.package === 'Package 2' && owner.package2Data) {
      const currentViews = owner.package2Data.analytics.itemViews || {};
      const updatedViews = { ...currentViews, [itemId]: (currentViews[itemId] || 0) + 1 };
      updateBusinessOwnerProfile(owner.id, {
        package2Data: {
          ...owner.package2Data,
          analytics: {
            ...owner.package2Data.analytics,
            itemViews: updatedViews
          }
        }
      });
    }
  };

  const activeChannels = isPersonal ? personalConnectedChannels : businessConnectedChannels;

  return (
    <div className="max-w-[1060px] mx-auto space-y-6 animate-subtle-rise">
      {/* Crisp Minimalist Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[24px] sm:text-[26px] font-semibold text-[#111111] tracking-[-0.03em] leading-tight">
            Preview
          </h1>
          <p className="mt-0.5 text-[12.5px] text-neutral-500 truncate">
            {displayTitle}
            <span className="mx-1.5 text-neutral-300" aria-hidden="true">
              ·
            </span>
            <span>{isPersonal ? `${activePersonalStyle.label} finish` : owner.package}</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Segmented Card | QR Pass Switcher */}
          <div className="inline-flex p-1 bg-black/[0.045] rounded-full gap-0.5">
            {(
              [
                { key: false, label: 'Card', icon: Smartphone },
                { key: true, label: 'QR Pass', icon: QrCode }
              ] as const
            ).map((opt) => {
              const active = showQrFallback === opt.key;
              const Icon = opt.icon;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setShowQrFallback(opt.key)}
                  className={`relative px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 min-h-[36px] ${
                    active ? 'text-[#111111]' : 'text-neutral-500 hover:text-[#111111]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="preview-mode-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 bg-white rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" strokeWidth={1.8} />
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => setActiveAdminTab('admin-profile')}
            className="px-4 py-2 text-xs font-medium text-white bg-[#111111] hover:bg-[#222222] rounded-full transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap min-h-[42px]"
          >
            <Edit className="w-3.5 h-3.5" strokeWidth={1.85} />
            <span>{isPersonal ? 'Edit Card' : 'Edit Business'}</span>
          </motion.button>
        </div>
      </div>

      {/* Hidden Offscreen High-Res QR Source for Instant PNG Export */}
      {liveCardUrl && (
        <div ref={qrSvgWrapRef} className="sr-only" aria-hidden="true">
          <QRCodeSVG
            value={liveCardUrl}
            size={320}
            bgColor={activeStageStyle.qrBgHex}
            fgColor={activeStageStyle.qrFgHex}
            level="M"
          />
        </div>
      )}

      {/* Zero-Dead-Space Two-Column Editorial Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-[436px_minmax(0,1fr)] gap-6 items-start">
        {/* LEFT COLUMN: Sculpted Live Card Showcase (Zero Side Dead Space) */}
        <section
          aria-label="Live card showcase"
          className={`relative overflow-hidden rounded-[34px] ${activeStageStyle.stageClass} ring-1 p-4 sm:p-5 flex justify-center transition-colors duration-300`}
        >
          {/* Overhead Diffused Studio Light */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: activeStageStyle.stageAura }}
          />

          <div className="relative z-10 w-full flex justify-center">
            <AnimatePresence mode="wait">
              {showQrFallback ? (
                <motion.div
                  key={`qr-studio-standee-${isPersonal ? activePersonalTheme : 'business'}`}
                  initial={{ opacity: 0, y: 10, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.985 }}
                  transition={{ duration: 0.24, ease: smoothEase }}
                  className={`w-full rounded-[26px] px-6 py-9 text-center space-y-6 transition-colors duration-300 ${activeStageStyle.standeeCardClass}`}
                >
                  <div className="flex flex-col items-center space-y-3">
                    {displayPhoto ? (
                      <img
                        src={displayPhoto}
                        alt={displayTitle}
                        referrerPolicy="no-referrer"
                        className={`w-14 h-14 ${isPersonal ? 'rounded-full' : 'rounded-[18px]'} object-cover ring-1 ring-black/[0.08]`}
                      />
                    ) : (
                      <div
                        className={`w-14 h-14 ${isPersonal ? 'rounded-full' : 'rounded-[18px]'} ${activeStageStyle.standeeAvatarFallbackClass} flex items-center justify-center text-xl font-semibold tracking-tight`}
                      >
                        {displayInitial}
                      </div>
                    )}

                    <div className="space-y-0.5 max-w-full">
                      <h2
                        className={`text-[18px] font-semibold tracking-[-0.02em] truncate ${activeStageStyle.standeeTitleClass}`}
                      >
                        {displayTitle}
                      </h2>
                      {displaySubtitle && (
                        <p className={`text-[12.5px] truncate ${activeStageStyle.standeeSubClass}`}>
                          {displaySubtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  {liveCardUrl ? (
                    <>
                      <div
                        className={`relative inline-flex p-6 ${activeStageStyle.standeeWellClass} rounded-[26px] mx-auto`}
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute top-3 left-3 w-3 h-3 border-t-[1.5px] border-l-[1.5px] ${activeStageStyle.standeeTickClass} rounded-tl-[4px]`}
                        />
                        <span
                          aria-hidden="true"
                          className={`absolute top-3 right-3 w-3 h-3 border-t-[1.5px] border-r-[1.5px] ${activeStageStyle.standeeTickClass} rounded-tr-[4px]`}
                        />
                        <span
                          aria-hidden="true"
                          className={`absolute bottom-3 left-3 w-3 h-3 border-b-[1.5px] border-l-[1.5px] ${activeStageStyle.standeeTickClass} rounded-bl-[4px]`}
                        />
                        <span
                          aria-hidden="true"
                          className={`absolute bottom-3 right-3 w-3 h-3 border-b-[1.5px] border-r-[1.5px] ${activeStageStyle.standeeTickClass} rounded-br-[4px]`}
                        />
                        <QRCodeSVG
                          value={liveCardUrl}
                          size={196}
                          bgColor={activeStageStyle.qrBgHex}
                          fgColor={activeStageStyle.qrFgHex}
                          level="M"
                        />
                      </div>

                      <div className="space-y-1">
                        <p className={`text-[13px] font-medium ${activeStageStyle.standeeTitleClass}`}>
                          Scan with camera to connect
                        </p>
                        <p
                          className={`text-[11px] font-mono truncate px-4 ${activeStageStyle.standeeUrlClass}`}
                        >
                          {cleanDisplayUrl}
                        </p>
                      </div>

                      <div
                        className={`grid grid-cols-2 gap-2.5 pt-4 border-t ${activeStageStyle.standeeDividerClass}`}
                      >
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={handleDownloadQrPng}
                          className={`min-h-[44px] px-4 py-2.5 text-xs font-medium rounded-full inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${activeStageStyle.standeePrimaryBtnClass}`}
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Save PNG</span>
                        </motion.button>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={handleCopyLiveLink}
                          className={`min-h-[44px] px-4 py-2.5 text-xs font-medium rounded-full inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${activeStageStyle.standeeSecondaryBtnClass}`}
                        >
                          {copiedLink ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 opacity-70" />
                          )}
                          <span>{copiedLink ? 'Copied' : 'Copy link'}</span>
                        </motion.button>
                      </div>
                    </>
                  ) : (
                    <div className="py-8 space-y-2.5">
                      <div
                        className={`w-12 h-12 rounded-2xl ${activeStageStyle.standeeWellClass} flex items-center justify-center mx-auto`}
                      >
                        <QrCode
                          className={`w-6 h-6 ${activeStageStyle.standeeSubClass}`}
                          strokeWidth={1.6}
                        />
                      </div>
                      <p
                        className={`text-xs leading-relaxed max-w-[230px] mx-auto ${activeStageStyle.standeeSubClass}`}
                      >
                        Your scannable QR pass activates as soon as an NFC card is linked to your
                        account.
                      </p>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="card-preview-surface"
                  initial={{ opacity: 0, y: 10, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.985 }}
                  transition={{ duration: 0.24, ease: smoothEase }}
                  className={`w-full rounded-[26px] overflow-hidden transition-all duration-300 ${activeStageStyle.cardSurfaceClass}`}
                >
                  <CustomerCardExperience
                    cardType={targetCardType}
                    businessName={owner.businessName}
                    category={owner.category}
                    tagline={owner.tagline}
                    logoUrl={displayPhoto}
                    status={owner.status}
                    packageType={owner.package}
                    socialLinks={owner.socialLinks}
                    enabledButtons={owner.enabledButtons}
                    package2Data={owner.package2Data}
                    personalData={owner.personalData}
                    liveUrl={liveCardUrl}
                    isPreview
                    onSubmitFeedback={handleSubmitFeedback}
                    onItemClick={handleItemClick}
                    onActionNotice={(msg) => addToast(msg, 'info')}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* RIGHT COLUMN: Serene Architectural Companion Panel (Single Elevation, Zero Dead Space) */}
        <aside className="lg:sticky lg:top-6">
          <div className="bg-white rounded-[34px] ring-1 ring-black/[0.055] divide-y divide-black/[0.055] shadow-[0_1px_3px_rgba(0,0,0,0.025)]">
            {/* Block 1: Live Identity & One-Tap Share Link */}
            <div className="p-6 sm:p-7 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <p className="text-[11.5px] font-medium text-neutral-400">
                    {isPersonal ? 'Personal card' : 'Business card'}
                    <span className="mx-1.5 text-neutral-300" aria-hidden="true">
                      ·
                    </span>
                    <span>{liveCardUrl ? 'Ready to tap & scan' : 'NFC card pending'}</span>
                  </p>
                  <h2 className="text-[20px] sm:text-[22px] font-semibold text-[#111111] tracking-[-0.03em] leading-snug truncate">
                    {displayTitle}
                  </h2>
                  {displaySubtitle && (
                    <p className="text-[13px] text-neutral-500 truncate">{displaySubtitle}</p>
                  )}
                </div>

                {liveCardUrl && (
                  <a
                    href={liveCardUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 min-h-[38px] px-3.5 py-2 rounded-full bg-[#F4F4F6] hover:bg-[#EAEAEF] text-[12px] font-medium text-[#111111] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                  >
                    <span>Open live</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500" strokeWidth={1.9} />
                  </a>
                )}
              </div>

              {liveCardUrl ? (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.99 }}
                  onClick={handleCopyLiveLink}
                  title="Copy live link"
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#F5F5F7] hover:bg-[#EFEFF3] transition-colors flex items-center justify-between gap-3 cursor-pointer group text-left"
                >
                  <span className="text-[12px] text-neutral-600 font-mono truncate">
                    {cleanDisplayUrl}
                  </span>
                  <span className="shrink-0 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#111111]">
                    <AnimatePresence mode="wait" initial={false}>
                      {copiedLink ? (
                        <motion.span
                          key="link-copied"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          transition={{ duration: 0.14 }}
                          className="inline-flex items-center gap-1 text-emerald-600"
                        >
                          <Check className="w-3.5 h-3.5" strokeWidth={2.3} />
                          <span>Copied</span>
                        </motion.span>
                      ) : (
                        <motion.span
                          key="link-copy"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          transition={{ duration: 0.14 }}
                          className="inline-flex items-center gap-1 text-neutral-600 group-hover:text-[#111111] transition-colors"
                        >
                          <Copy className="w-3.5 h-3.5" strokeWidth={1.85} />
                          <span>Copy</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                </motion.button>
              ) : (
                <p className="text-[12.5px] text-neutral-400 leading-relaxed">
                  Your public tap URL and scannable QR pass activate as soon as an NFC card is
                  assigned to this workspace.
                </p>
              )}
            </div>

            {/* Block 2: Instant Phone Test & Scannable QR Pass */}
            <div className="p-6 sm:p-7">
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                {liveCardUrl ? (
                  <button
                    type="button"
                    onClick={() => setShowQrFallback((prev) => !prev)}
                    title={showQrFallback ? 'Return to card preview' : 'Expand QR Pass'}
                    className={`relative shrink-0 p-3.5 rounded-[22px] self-start sm:self-center cursor-pointer group transition-transform hover:scale-[1.02] ${activeStageStyle.standeeWellClass}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute top-2 left-2 w-2.5 h-2.5 border-t-[1.5px] border-l-[1.5px] ${activeStageStyle.standeeTickClass} rounded-tl-[3px]`}
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute top-2 right-2 w-2.5 h-2.5 border-t-[1.5px] border-r-[1.5px] ${activeStageStyle.standeeTickClass} rounded-tr-[3px]`}
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-2 left-2 w-2.5 h-2.5 border-b-[1.5px] border-l-[1.5px] ${activeStageStyle.standeeTickClass} rounded-bl-[3px]`}
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-2 right-2 w-2.5 h-2.5 border-b-[1.5px] border-r-[1.5px] ${activeStageStyle.standeeTickClass} rounded-br-[3px]`}
                    />
                    <QRCodeSVG
                      value={liveCardUrl}
                      size={108}
                      bgColor={activeStageStyle.qrBgHex}
                      fgColor={activeStageStyle.qrFgHex}
                      level="M"
                    />
                  </button>
                ) : (
                  <div className="w-[136px] h-[136px] rounded-[22px] bg-[#F5F5F7] ring-1 ring-black/[0.04] flex items-center justify-center shrink-0">
                    <QrCode className="w-7 h-7 text-neutral-300" strokeWidth={1.6} />
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="space-y-1">
                    <h3 className="text-[14.5px] font-semibold text-[#111111] tracking-[-0.015em]">
                      Test on your phone
                    </h3>
                    <p className="text-[12.5px] text-neutral-500 leading-relaxed">
                      {liveCardUrl
                        ? 'Point your phone camera at the code to preview the live tap experience or export a print-ready pass.'
                        : 'Once your NFC card is linked, scan here to test on any phone or export a print-ready QR pass.'}
                    </p>
                  </div>

                  {liveCardUrl && (
                    <div className="flex flex-wrap items-center gap-2">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={handleDownloadQrPng}
                        className="min-h-[38px] px-4 py-2 bg-[#111111] hover:bg-[#222222] text-white text-xs font-medium rounded-full inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" strokeWidth={1.9} />
                        <span>Download PNG</span>
                      </motion.button>
                      <button
                        type="button"
                        onClick={() => setShowQrFallback((prev) => !prev)}
                        className="min-h-[38px] px-3.5 py-2 text-xs font-medium text-neutral-600 hover:text-[#111111] hover:bg-[#F4F4F6] rounded-full transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {showQrFallback ? 'Show card' : 'Expand QR'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Block 3: Live Card Snapshot (Real Data, Tabular Numerals, Zero Pills) */}
            <div className="p-6 sm:p-7 space-y-5">
              <div className="grid grid-cols-3 divide-x divide-black/[0.06]">
                <div className="pr-4">
                  <p className="text-[22px] sm:text-[24px] font-semibold text-[#111111] tracking-[-0.03em] tabular-nums leading-none">
                    {isPersonal ? personalSocialCount : businessConnectedChannels.length}
                  </p>
                  <p className="text-[11.5px] text-neutral-400 mt-1.5">
                    {isPersonal ? 'Socials linked' : 'Active links'}
                  </p>
                </div>
                <div className="px-4">
                  <p className="text-[22px] sm:text-[24px] font-semibold text-[#111111] tracking-[-0.03em] tabular-nums leading-none">
                    {isPersonal ? customLinkCount : activeCatalogCount}
                  </p>
                  <p className="text-[11.5px] text-neutral-400 mt-1.5">
                    {isPersonal ? 'Custom links' : 'Catalog items'}
                  </p>
                </div>
                <div className="pl-4">
                  <p className="text-[22px] sm:text-[24px] font-semibold text-[#111111] tracking-[-0.03em] tabular-nums leading-none">
                    {ownerMessageCount}
                  </p>
                  <p className="text-[11.5px] text-neutral-400 mt-1.5">
                    {isPersonal ? 'Notes received' : 'Feedbacks'}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-black/[0.05] space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-medium text-neutral-400">
                    Active channels
                  </span>
                  {activeChannels.length === 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveAdminTab('admin-profile')}
                      className="text-[11.5px] font-medium text-[#111111] hover:opacity-70 transition-opacity cursor-pointer"
                    >
                      Add socials
                    </button>
                  )}
                </div>
                {activeChannels.length > 0 ? (
                  <p className="text-[13px] text-neutral-600 leading-relaxed">
                    {activeChannels.join(' · ')}
                  </p>
                ) : (
                  <p className="text-[12.5px] text-neutral-400 leading-relaxed">
                    {isPersonal
                      ? 'No socials connected yet. Add your Instagram, TikTok, Facebook, or Spotify in Edit Card.'
                      : 'No channels enabled yet. Configure your reviews and social links in Edit Business.'}
                  </p>
                )}
              </div>
            </div>

            {/* Block 4: Minimalist Studio Navigation Row */}
            <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setActiveAdminTab('admin-profile')}
                className="px-3.5 py-3 rounded-2xl hover:bg-[#F5F5F7] transition-colors flex items-center justify-between gap-3 cursor-pointer group text-left min-h-[54px]"
              >
                <div className="min-w-0">
                  <p className="text-[12.5px] font-medium text-[#111111] truncate">
                    {isPersonal ? 'Edit profile & socials' : 'Customize business'}
                  </p>
                  <p className="text-[11px] text-neutral-400 truncate mt-0.5">
                    {isPersonal
                      ? 'Photo, style, bio & social links'
                      : 'Logo, reviews, buttons & catalog'}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-300 group-hover:text-[#111111] group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => setActiveAdminTab('admin-feedback')}
                className="px-3.5 py-3 rounded-2xl hover:bg-[#F5F5F7] transition-colors flex items-center justify-between gap-3 cursor-pointer group text-left min-h-[54px]"
              >
                <div className="min-w-0">
                  <p className="text-[12.5px] font-medium text-[#111111] truncate">
                    {isPersonal ? 'Messages & notes' : 'Customer feedback'}
                  </p>
                  <p className="text-[11px] text-neutral-400 truncate mt-0.5">
                    {isPersonal
                      ? 'Notes shared from your card'
                      : 'Submitted ratings & notes'}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-300 group-hover:text-[#111111] group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
