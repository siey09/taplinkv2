import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Star,
  ArrowUpRight,
  MessageCircle,
  Phone,
  MapPin,
  Instagram,
  Share2,
  Globe,
  Clock,
  ChevronDown,
  ChevronRight,
  Search,
  X,
  Check,
  Utensils,
  Briefcase,
  UserPlus,
  LayoutGrid,
  List,
  MessageSquareHeart
} from 'lucide-react';
import {
  AccountStatus,
  BusinessHours,
  CardType,
  EnabledButtons,
  MenuItem,
  Package2Data,
  PackageType,
  PersonalProfileData,
  SocialLinks
} from '../types';
import { PersonalCardExperience } from './PersonalCardExperience';

export interface CustomerFeedbackInput {
  rating: number;
  comment: string;
  customerName?: string;
  customerContact?: string;
}

export interface CustomerCardExperienceProps {
  cardType?: CardType;
  businessName: string;
  category?: string;
  tagline?: string;
  logoUrl?: string;
  status?: AccountStatus;
  packageType: PackageType;
  socialLinks: SocialLinks;
  enabledButtons: EnabledButtons;
  package2Data?: Package2Data;
  personalData?: PersonalProfileData;
  liveUrl?: string | null;
  isPreview?: boolean;
  onSubmitFeedback: (payload: CustomerFeedbackInput) => Promise<void> | void;
  onItemClick?: (itemId: string) => void;
  onActionNotice?: (message: string) => void;
}

export const normalizeExternalUrl = (raw?: string): string | null => {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^(https?:\/\/|tel:|mailto:|viber:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const extractDisplayHandle = (raw?: string, kind?: string): string | null => {
  if (!raw?.trim()) return null;
  const trimmed = raw.trim();
  if (kind === 'viber' || kind === 'whatsapp') return trimmed;
  try {
    const parsed = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    const host = parsed.hostname.replace(/^www\./, '');
    const path = parsed.pathname.replace(/^\/+|\/+$/g, '');
    if (kind === 'instagram' || kind === 'tiktok') {
      const seg = path.split('/')[0];
      if (seg) return seg.startsWith('@') ? seg : `@${seg}`;
    }
    return path ? `${host}/${path.split('/')[0]}` : host;
  } catch {
    return trimmed.replace(/^https?:\/\/(www\.)?/i, '').slice(0, 32);
  }
};

const GoogleMark: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

const FacebookMark: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#1877F2"
      d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.93-1.956 1.886v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"
    />
  </svg>
);

const RATING_LABELS: Record<number, string> = {
  1: 'Needs work',
  2: 'Could be better',
  3: 'It was okay',
  4: 'Great experience',
  5: 'Loved it'
};

const DAY_KEYS: Array<{ key: keyof Omit<BusinessHours, 'enabled'>; label: string; short: string }> =
  [
    { key: 'sunday', label: 'Sunday', short: 'Sun' },
    { key: 'monday', label: 'Monday', short: 'Mon' },
    { key: 'tuesday', label: 'Tuesday', short: 'Tue' },
    { key: 'wednesday', label: 'Wednesday', short: 'Wed' },
    { key: 'thursday', label: 'Thursday', short: 'Thu' },
    { key: 'friday', label: 'Friday', short: 'Fri' },
    { key: 'saturday', label: 'Saturday', short: 'Sat' }
  ];

const ORDERED_DAYS: Array<{ key: keyof Omit<BusinessHours, 'enabled'>; label: string }> = [
  { key: 'monday', label: 'Monday' },
  { key: 'tuesday', label: 'Tuesday' },
  { key: 'wednesday', label: 'Wednesday' },
  { key: 'thursday', label: 'Thursday' },
  { key: 'friday', label: 'Friday' },
  { key: 'saturday', label: 'Saturday' },
  { key: 'sunday', label: 'Sunday' }
];

const smoothEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

type CardTab = 'overview' | 'catalog' | 'feedback';

export const CustomerCardExperience: React.FC<CustomerCardExperienceProps> = (props) => {
  if (props.cardType === 'personal') {
    return (
      <PersonalCardExperience
        displayName={props.businessName}
        roleTitle={props.category}
        tagline={props.tagline}
        avatarUrl={props.logoUrl}
        status={props.status}
        socialLinks={props.socialLinks}
        enabledButtons={props.enabledButtons}
        personalData={props.personalData}
        liveUrl={props.liveUrl}
        isPreview={props.isPreview}
        onSubmitFeedback={props.onSubmitFeedback}
        onActionNotice={props.onActionNotice}
      />
    );
  }
  return <BusinessCardExperience {...props} />;
};

const BusinessCardExperience: React.FC<CustomerCardExperienceProps> = ({
  businessName,
  category,
  tagline,
  logoUrl,
  status,
  packageType,
  socialLinks,
  enabledButtons,
  package2Data,
  liveUrl,
  isPreview = false,
  onSubmitFeedback,
  onItemClick,
  onActionNotice
}) => {
  const [logoError, setLogoError] = useState(false);
  const [brokenItemPhotos, setBrokenItemPhotos] = useState<Record<string, boolean>>({});
  const [hoursOpen, setHoursOpen] = useState(false);

  const [sharedRecently, setSharedRecently] = useState(false);
  const [savedContactRecently, setSavedContactRecently] = useState(false);

  // Catalog setup (Package 2)
  const pkg2 = packageType === 'Package 2' ? package2Data : undefined;
  const displayMode =
    pkg2?.displayMode || (pkg2?.sectionTitle === 'Services' ? 'services' : 'menu');
  const rawItems = pkg2?.items || [];
  const rawCategories = pkg2?.categories || [];

  const menuItems = useMemo(
    () =>
      rawItems.filter((i) => {
        const type = i.type || (displayMode === 'services' ? 'service' : 'menu');
        return type === 'menu' && (isPreview || i.isAvailable !== false);
      }),
    [rawItems, displayMode, isPreview]
  );

  const serviceItems = useMemo(
    () =>
      rawItems.filter((i) => {
        const type = i.type || (displayMode === 'services' ? 'service' : 'menu');
        return type === 'service' && (isPreview || i.isAvailable !== false);
      }),
    [rawItems, displayMode, isPreview]
  );

  const hasMenuSection = (displayMode === 'menu' || displayMode === 'both') && menuItems.length > 0;
  const hasServiceSection =
    (displayMode === 'services' || displayMode === 'both') && serviceItems.length > 0;
  const hasBothCatalogSections = hasMenuSection && hasServiceSection;
  const hasCatalog = hasMenuSection || hasServiceSection;

  const allVisibleItems = useMemo(() => {
    const combined: MenuItem[] = [];
    if (hasMenuSection) combined.push(...menuItems);
    if (hasServiceSection) combined.push(...serviceItems);
    return combined;
  }, [hasMenuSection, hasServiceSection, menuItems, serviceItems]);

  // Featured / Lookbook items for Overview rail
  const showcaseItems = useMemo(() => {
    const featured = allVisibleItems.filter((i) => i.isFeatured);
    return (featured.length > 0 ? featured : allVisibleItems).slice(0, 6);
  }, [allVisibleItems]);

  const defaultCatalogLayout: 'grid' | 'list' = useMemo(() => {
    const withPhotos = allVisibleItems.filter((i) => Boolean(i.photoUrl)).length;
    return withPhotos >= Math.ceil(allVisibleItems.length / 2) && withPhotos > 0 ? 'grid' : 'list';
  }, [allVisibleItems]);

  // Top-level app tab state
  const [activeTab, setActiveTab] = useState<CardTab>('overview');
  const currentTab: CardTab = activeTab === 'catalog' && !hasCatalog ? 'overview' : activeTab;

  const [activeCatalogType, setActiveCatalogType] = useState<'menu' | 'service'>(() =>
    hasMenuSection ? 'menu' : 'service'
  );
  const currentCatalogType: 'menu' | 'service' = hasBothCatalogSections
    ? activeCatalogType
    : hasMenuSection
      ? 'menu'
      : 'service';

  const [catalogLayout, setCatalogLayout] = useState<'grid' | 'list'>(defaultCatalogLayout);
  const [selectedMenuCat, setSelectedMenuCat] = useState<string>('All');
  const [selectedServiceCat, setSelectedServiceCat] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);

  // Feedback state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerContact, setCustomerContact] = useState('');
  const [showOptionalContact, setShowOptionalContact] = useState(false);
  const [isSendingFeedback, setIsSendingFeedback] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  // Business hours
  const todayInfo = DAY_KEYS[new Date().getDay()];
  const businessHours = pkg2?.businessHours;
  const configuredHoursCount = useMemo(() => {
    if (!businessHours?.enabled) return 0;
    return ORDERED_DAYS.filter((d) => Boolean(businessHours[d.key]?.trim())).length;
  }, [businessHours]);
  const todayHoursText =
    businessHours?.enabled && todayInfo
      ? businessHours[todayInfo.key]?.trim() || businessHours.monday?.trim() || ''
      : '';

  // Quick contacts (Package 2)
  const quickContacts = pkg2?.quickContacts;
  const quickContactList = useMemo(() => {
    if (!quickContacts) return [];
    const list: Array<{
      key: string;
      label: string;
      href: string;
      external?: boolean;
      icon: React.ReactNode;
    }> = [];
    if (quickContacts.phone?.trim()) {
      list.push({
        key: 'call',
        label: 'Call',
        href: `tel:${quickContacts.phone.trim()}`,
        icon: <Phone className="w-[18px] h-[18px]" strokeWidth={1.8} />
      });
    }
    if (quickContacts.messengerUrl?.trim()) {
      const url = normalizeExternalUrl(quickContacts.messengerUrl);
      if (url) {
        list.push({
          key: 'message',
          label: 'Message',
          href: url,
          external: true,
          icon: <MessageCircle className="w-[18px] h-[18px]" strokeWidth={1.8} />
        });
      }
    }
    if (quickContacts.directionsUrl?.trim()) {
      const url = normalizeExternalUrl(quickContacts.directionsUrl);
      if (url) {
        list.push({
          key: 'map',
          label: 'Directions',
          href: url,
          external: true,
          icon: <MapPin className="w-[18px] h-[18px]" strokeWidth={1.8} />
        });
      }
    }
    return list;
  }, [quickContacts]);

  // Review buttons
  const googleReviewUrl = enabledButtons.googleReview
    ? normalizeExternalUrl(socialLinks.googleReviewUrl)
    : null;
  const facebookReviewUrl = enabledButtons.facebookReview
    ? normalizeExternalUrl(socialLinks.facebookReviewUrl)
    : null;

  const showGoogleReview = enabledButtons.googleReview && (Boolean(googleReviewUrl) || isPreview);
  const showFacebookReview =
    enabledButtons.facebookReview && (Boolean(facebookReviewUrl) || isPreview);

  // Social links
  const socialItems = useMemo(() => {
    const items: Array<{
      key: string;
      label: string;
      subtitle: string | null;
      href: string | null;
      icon: React.ReactNode;
    }> = [];

    if (enabledButtons.instagram) {
      const href = normalizeExternalUrl(socialLinks.instagramUrl);
      if (href || isPreview) {
        items.push({
          key: 'instagram',
          label: 'Instagram',
          subtitle: extractDisplayHandle(socialLinks.instagramUrl, 'instagram'),
          href,
          icon: <Instagram className="w-4 h-4" strokeWidth={1.75} />
        });
      }
    }
    if (enabledButtons.tiktok) {
      const href = normalizeExternalUrl(socialLinks.tiktokUrl);
      if (href || isPreview) {
        items.push({
          key: 'tiktok',
          label: 'TikTok',
          subtitle: extractDisplayHandle(socialLinks.tiktokUrl, 'tiktok'),
          href,
          icon: <Share2 className="w-4 h-4" strokeWidth={1.75} />
        });
      }
    }
    if (enabledButtons.viber) {
      const viberRaw = socialLinks.viberNumber?.trim();
      const href = viberRaw ? `viber://chat?number=${encodeURIComponent(viberRaw)}` : null;
      if (href || isPreview) {
        items.push({
          key: 'viber',
          label: 'Viber',
          subtitle: extractDisplayHandle(socialLinks.viberNumber, 'viber'),
          href,
          icon: <Phone className="w-4 h-4" strokeWidth={1.75} />
        });
      }
    }
    if (enabledButtons.whatsapp) {
      const waRaw = socialLinks.whatsappNumber?.replace(/[^0-9]/g, '');
      const href = waRaw ? `https://wa.me/${waRaw}` : null;
      if (href || isPreview) {
        items.push({
          key: 'whatsapp',
          label: 'WhatsApp',
          subtitle: extractDisplayHandle(socialLinks.whatsappNumber, 'whatsapp'),
          href,
          icon: <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
        });
      }
    }
    if (enabledButtons.website) {
      const href = normalizeExternalUrl(socialLinks.websiteUrl);
      if (href || isPreview) {
        items.push({
          key: 'website',
          label: 'Website',
          subtitle: extractDisplayHandle(socialLinks.websiteUrl, 'website'),
          href,
          icon: <Globe className="w-4 h-4" strokeWidth={1.75} />
        });
      }
    }
    return items;
  }, [enabledButtons, socialLinks, isPreview]);

  const handleShare = async () => {
    const shareTarget = liveUrl || (typeof window !== 'undefined' ? window.location.href : '');
    if (!shareTarget) return;

    try {
      if (typeof navigator !== 'undefined' && navigator.share && !isPreview) {
        await navigator.share({
          title: businessName,
          text: tagline || businessName,
          url: shareTarget
        });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareTarget);
        setSharedRecently(true);
        onActionNotice?.('Card link copied.');
        setTimeout(() => setSharedRecently(false), 1800);
      }
    } catch {
      // User dismissed share sheet
    }
  };

  const canSaveContact = Boolean(businessName && quickContacts?.phone?.trim());

  const handleSaveContact = () => {
    if (!canSaveContact) return;
    const lines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${businessName.replace(/[\r\n]/g, ' ')}`,
      `ORG:${businessName.replace(/[\r\n]/g, ' ')}`
    ];
    if (category) {
      lines.push(`TITLE:${category.replace(/[\r\n]/g, ' ')}`);
    }
    if (quickContacts?.phone?.trim()) {
      lines.push(`TEL;TYPE=WORK,VOICE:${quickContacts.phone.trim()}`);
    }
    const primaryWeb = normalizeExternalUrl(socialLinks.websiteUrl) || liveUrl;
    if (primaryWeb) {
      lines.push(`URL:${primaryWeb}`);
    }
    if (tagline) {
      lines.push(`NOTE:${tagline.replace(/[\r\n]/g, ' ')}`);
    }
    lines.push('END:VCARD');

    const blob = new Blob([lines.join('\r\n')], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const slug =
      businessName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'contact';
    link.href = url;
    link.download = `${slug}.vcf`;
    link.click();
    URL.revokeObjectURL(url);

    setSavedContactRecently(true);
    onActionNotice?.('Contact saved (.vcf).');
    setTimeout(() => setSavedContactRecently(false), 1800);
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || isSendingFeedback) return;

    setIsSendingFeedback(true);
    setFeedbackError(null);
    try {
      await onSubmitFeedback({
        rating,
        comment: comment.trim(),
        customerName: customerName.trim() || undefined,
        customerContact: customerContact.trim() || undefined
      });
      setFeedbackSent(true);
      setComment('');
      setCustomerName('');
      setCustomerContact('');
      setShowOptionalContact(false);
    } catch {
      setFeedbackError('Unable to send right now. Please try again.');
    } finally {
      setIsSendingFeedback(false);
    }
  };

  // Catalog derived state
  const activeSectionItems = currentCatalogType === 'menu' ? menuItems : serviceItems;
  const activeSectionCategories = useMemo(
    () =>
      rawCategories.filter(
        (c) => (c.type || (displayMode === 'services' ? 'service' : 'menu')) === currentCatalogType
      ),
    [rawCategories, displayMode, currentCatalogType]
  );
  const activeCatKey = currentCatalogType === 'menu' ? selectedMenuCat : selectedServiceCat;
  const setActiveCatKey =
    currentCatalogType === 'menu' ? setSelectedMenuCat : setSelectedServiceCat;

  const hasFeaturedInSection = useMemo(
    () => activeSectionItems.some((item) => item.isFeatured),
    [activeSectionItems]
  );

  const categoryTabs = useMemo(() => {
    const names = ['All'];
    if (hasFeaturedInSection) names.push('Featured');
    for (const cat of activeSectionCategories) {
      if (!names.includes(cat.name)) names.push(cat.name);
    }
    return names;
  }, [hasFeaturedInSection, activeSectionCategories]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeSectionItems.filter((item) => {
      const matchesCategory =
        activeCatKey === 'All' ||
        (activeCatKey === 'Featured' ? item.isFeatured : item.category === activeCatKey);
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [activeSectionItems, activeCatKey, searchQuery]);

  const handleOpenItem = (item: MenuItem) => {
    onItemClick?.(item.id);
    setActiveItem(item);
  };

  const monogram = (businessName || 'T').trim().slice(0, 1).toUpperCase();

  const catalogTabLabel = hasBothCatalogSections
    ? 'Catalog'
    : hasServiceSection && !hasMenuSection
      ? 'Services'
      : 'Menu';

  const navTabs: Array<{ key: CardTab; label: string; count?: number }> = hasCatalog
    ? [
        { key: 'overview', label: 'Overview' },
        { key: 'catalog', label: catalogTabLabel, count: allVisibleItems.length },
        { key: 'feedback', label: 'Feedback' }
      ]
    : [
        { key: 'overview', label: 'Connect' },
        { key: 'feedback', label: 'Feedback' }
      ];

  const inquireHref =
    normalizeExternalUrl(quickContacts?.messengerUrl) ||
    (quickContacts?.phone?.trim() ? `tel:${quickContacts.phone.trim()}` : null) ||
    (enabledButtons.whatsapp && socialLinks.whatsappNumber
      ? `https://wa.me/${socialLinks.whatsappNumber.replace(/[^0-9]/g, '')}`
      : null);
  const inquireIsPhone = Boolean(inquireHref && inquireHref.startsWith('tel:'));

  const totalActionCount = quickContactList.length + (canSaveContact ? 1 : 0);
  const actionGridClass =
    totalActionCount === 1
      ? 'grid-cols-1'
      : totalActionCount === 2
        ? 'grid-cols-2'
        : totalActionCount === 3
          ? 'grid-cols-3'
          : 'grid-cols-4';

  return (
    <div className="relative bg-white text-[#111111] flex flex-col min-h-full overflow-hidden">
      {/* Suspended Notice (Preview / Simulator only) */}
      {status === 'Suspended' && (
        <div className="px-5 py-2 bg-amber-50 border-b border-amber-200/70 text-amber-800 text-[11px] font-medium text-center">
          Account currently suspended
        </div>
      )}

      {/* Editorial Daylight Header */}
      <header className="px-6 pt-6 pb-5 space-y-5 bg-gradient-to-b from-[#FAFAFB] via-white to-white">
        <div className="flex items-start gap-4">
          {/* Brand Mark */}
          <div className="w-[66px] h-[66px] rounded-[20px] bg-[#111111] text-white overflow-hidden flex items-center justify-center font-semibold text-2xl tracking-[-0.03em] ring-1 ring-black/[0.08] shadow-[0_10px_24px_-10px_rgba(0,0,0,0.28)] shrink-0">
            {logoUrl && !logoError ? (
              <img
                src={logoUrl}
                alt={businessName}
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{monogram}</span>
            )}
          </div>

          {/* Identity & Unboxed Metadata */}
          <div className="min-w-0 flex-1 pt-0.5">
            <h1 className="text-[21px] font-semibold tracking-[-0.035em] text-[#111111] leading-[1.18] truncate">
              {businessName}
            </h1>

            {category && (
              <p className="text-[13px] text-[#71717A] font-medium truncate mt-1">{category}</p>
            )}

            {configuredHoursCount > 0 && (
              <button
                type="button"
                onClick={() => setHoursOpen((prev) => !prev)}
                className="mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] text-[#71717A] hover:text-[#111111] transition-colors cursor-pointer"
                aria-expanded={hoursOpen}
              >
                <Clock className="w-3 h-3 text-[#A1A1AA] shrink-0" strokeWidth={1.8} />
                <span className="font-semibold text-[#111111]">{todayInfo.short}</span>
                <span aria-hidden="true" className="text-[#D4D4D8]">
                  ·
                </span>
                <span className="tabular-nums truncate max-w-[140px]">
                  {todayHoursText || 'Hours'}
                </span>
                <ChevronDown
                  className={`w-3 h-3 text-[#A1A1AA] transition-transform duration-200 ${
                    hoursOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            )}
          </div>

          {/* Share Utility */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={handleShare}
            className="w-10 h-10 rounded-full bg-white hover:bg-[#F4F4F5] text-[#111111] ring-1 ring-black/[0.08] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title="Share card"
            aria-label="Share card"
          >
            {sharedRecently ? (
              <Check className="w-4 h-4 text-emerald-600" strokeWidth={2.2} />
            ) : (
              <Share2 className="w-4 h-4" strokeWidth={1.85} />
            )}
          </motion.button>
        </div>

        {/* Expandable Hours Schedule */}
        <AnimatePresence initial={false}>
          {hoursOpen && businessHours && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: smoothEase }}
              className="overflow-hidden"
            >
              <div className="p-4 rounded-2xl bg-[#F6F6F7] ring-1 ring-black/[0.04] space-y-1.5">
                {ORDERED_DAYS.map((day) => {
                  const value = businessHours[day.key]?.trim();
                  if (!value) return null;
                  const isToday = day.key === todayInfo.key;
                  return (
                    <div
                      key={day.key}
                      className={`flex items-center justify-between text-xs py-0.5 ${
                        isToday ? 'font-semibold text-[#111111]' : 'text-[#71717A]'
                      }`}
                    >
                      <span>{day.label}</span>
                      <span className="tabular-nums">{value}</span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tagline */}
        {tagline && (
          <p className="text-[13.5px] text-[#52525B] leading-[1.55]">{tagline}</p>
        )}

        {/* Primary Reviews (Positioned directly ABOVE Call & Quick Actions) */}
        {(showGoogleReview || showFacebookReview) && (
          <div
            className={`grid gap-2.5 ${
              showGoogleReview && showFacebookReview ? 'grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {showGoogleReview && (
              <motion.a
                href={googleReviewUrl || '#'}
                target={googleReviewUrl ? '_blank' : undefined}
                rel={googleReviewUrl ? 'noreferrer' : undefined}
                onClick={(e) => {
                  if (!googleReviewUrl) {
                    e.preventDefault();
                    onActionNotice?.('Add a Google Review link in Edit Business.');
                  }
                }}
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.975 }}
                transition={{ duration: 0.16, ease: smoothEase }}
                className={`group p-4 rounded-[22px] bg-[#111111] hover:bg-[#1C1C1F] text-white ring-1 ring-inset ring-white/[0.08] shadow-[0_12px_28px_-14px_rgba(0,0,0,0.45)] flex justify-between transition-colors ${
                  showFacebookReview
                    ? 'flex-col min-h-[106px]'
                    : 'flex-row items-center min-h-[58px]'
                }`}
              >
                <div
                  className={`flex items-center justify-between ${
                    showFacebookReview ? 'w-full' : 'gap-3'
                  }`}
                >
                  <span className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0 shadow-xs">
                    <GoogleMark className="w-4 h-4" />
                  </span>
                  {showFacebookReview && (
                    <ArrowUpRight className="w-4 h-4 text-white/45 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  )}
                </div>

                <div className={showFacebookReview ? 'pt-3.5' : 'pl-3 flex-1 min-w-0'}>
                  <span className="block text-[13.5px] font-semibold tracking-[-0.015em] leading-snug text-white">
                    {showFacebookReview ? 'Google' : 'Review on Google'}
                  </span>
                  <div className="flex items-center gap-1 mt-1">
                    <div className="flex items-center gap-0.5" aria-hidden="true">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className="w-2.5 h-2.5 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    <span className="text-[11px] text-white/55 ml-0.5">Review</span>
                  </div>
                </div>

                {!showFacebookReview && (
                  <ArrowUpRight className="w-4 h-4 text-white/50 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                )}
              </motion.a>
            )}

            {showFacebookReview && (
              <motion.a
                href={facebookReviewUrl || '#'}
                target={facebookReviewUrl ? '_blank' : undefined}
                rel={facebookReviewUrl ? 'noreferrer' : undefined}
                onClick={(e) => {
                  if (!facebookReviewUrl) {
                    e.preventDefault();
                    onActionNotice?.('Add a Facebook Review link in Edit Business.');
                  }
                }}
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.975 }}
                transition={{ duration: 0.16, ease: smoothEase }}
                className={`group p-4 rounded-[22px] bg-[#F5F5F7] hover:bg-[#ECECEF] text-[#111111] ring-1 ring-black/[0.05] flex justify-between transition-colors ${
                  showGoogleReview
                    ? 'flex-col min-h-[106px]'
                    : 'flex-row items-center min-h-[58px]'
                }`}
              >
                <div
                  className={`flex items-center justify-between ${
                    showGoogleReview ? 'w-full' : 'gap-3'
                  }`}
                >
                  <span className="w-8 h-8 rounded-full bg-white ring-1 ring-black/[0.05] flex items-center justify-center shrink-0">
                    <FacebookMark className="w-4 h-4" />
                  </span>
                  {showGoogleReview && (
                    <ArrowUpRight className="w-4 h-4 text-[#A1A1AA] group-hover:text-[#111111] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  )}
                </div>

                <div className={showGoogleReview ? 'pt-3.5' : 'pl-3 flex-1 min-w-0'}>
                  <span className="block text-[13.5px] font-semibold tracking-[-0.015em] leading-snug text-[#111111]">
                    {showGoogleReview ? 'Facebook' : 'Review on Facebook'}
                  </span>
                  <span className="block text-[11px] text-[#71717A] mt-0.5">
                    Leave a review
                  </span>
                </div>

                {!showGoogleReview && (
                  <ArrowUpRight className="w-4 h-4 text-[#A1A1AA] group-hover:text-[#111111] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                )}
              </motion.a>
            )}
          </div>
        )}

        {/* Symmetrical iOS-Style Quick Action Tile Dock */}
        {totalActionCount > 0 && (
          <div className={`grid ${actionGridClass} gap-2`}>
            {quickContactList.map((contact, idx) => {
              const isPrimary = idx === 0 && !showGoogleReview;
              return (
                <motion.a
                  key={contact.key}
                  href={contact.href}
                  target={contact.external ? '_blank' : undefined}
                  rel={contact.external ? 'noreferrer' : undefined}
                  whileTap={{ scale: 0.95 }}
                  className={`min-h-[62px] px-2 py-2.5 rounded-[18px] flex flex-col items-center justify-center gap-1.5 transition-colors ${
                    isPrimary
                      ? 'bg-[#111111] hover:bg-[#222222] text-white'
                      : 'bg-[#F6F6F7] hover:bg-[#ECECEF] text-[#111111] ring-1 ring-black/[0.04]'
                  }`}
                >
                  {contact.icon}
                  <span className="text-[11px] font-medium tracking-[-0.01em] whitespace-nowrap">
                    {contact.label}
                  </span>
                </motion.a>
              );
            })}

            {canSaveContact && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={handleSaveContact}
                className={`min-h-[62px] px-2 py-2.5 rounded-[18px] flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  quickContactList.length === 0 && !showGoogleReview
                    ? 'bg-[#111111] hover:bg-[#222222] text-white'
                    : 'bg-[#F6F6F7] hover:bg-[#ECECEF] text-[#111111] ring-1 ring-black/[0.04]'
                }`}
              >
                {savedContactRecently ? (
                  <>
                    <Check className="w-[18px] h-[18px] text-emerald-600" strokeWidth={2.2} />
                    <span className="text-[11px] font-medium tracking-[-0.01em] whitespace-nowrap">
                      Saved
                    </span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-[18px] h-[18px]" strokeWidth={1.8} />
                    <span className="text-[11px] font-medium tracking-[-0.01em] whitespace-nowrap">
                      Save
                    </span>
                  </>
                )}
              </motion.button>
            )}
          </div>
        )}
      </header>

      {/* Native-App Segmented Navigation Control */}
      <div className="px-6 pb-1">
        <div
          className="grid p-1 bg-[#F4F4F5] rounded-2xl gap-1"
          style={{ gridTemplateColumns: `repeat(${navTabs.length}, minmax(0, 1fr))` }}
          role="tablist"
          aria-label="Card sections"
        >
          {navTabs.map((tab) => {
            const active = currentTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`relative min-h-[38px] px-2.5 py-2 text-[12.5px] font-medium rounded-xl transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  active ? 'text-[#111111]' : 'text-[#71717A] hover:text-[#111111]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={isPreview ? 'preview-card-tab-pill' : 'live-card-tab-pill'}
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-0 bg-white rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.04]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span
                    className={`relative z-10 text-[11px] tabular-nums ${
                      active ? 'text-[#71717A]' : 'text-[#A1A1AA]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Tab Content */}
      <div className="px-6 py-5 flex-1 flex flex-col">
        <AnimatePresence mode="wait" initial={false}>
          {/* TAB 1: OVERVIEW / CONNECT */}
          {currentTab === 'overview' && (
            <motion.div
              key="tab-overview"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: smoothEase }}
              className="space-y-6 flex-1"
            >
              {/* Visual Lookbook Showcase Rail (Package 2) */}
              {hasCatalog && showcaseItems.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[13px] font-semibold tracking-[-0.01em] text-[#111111]">
                      {showcaseItems.some((i) => i.isFeatured) ? 'Featured' : catalogTabLabel}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('catalog')}
                      className="text-xs font-medium text-[#71717A] hover:text-[#111111] inline-flex items-center gap-0.5 transition-colors cursor-pointer"
                    >
                      <span>See all</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar -mx-6 px-6 pb-1">
                    {showcaseItems.map((item) => {
                      const showPhoto = Boolean(item.photoUrl && !brokenItemPhotos[item.id]);
                      return (
                        <motion.button
                          key={item.id}
                          type="button"
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.97 }}
                          transition={{ duration: 0.16 }}
                          onClick={() => handleOpenItem(item)}
                          className="group w-[148px] shrink-0 text-left flex flex-col cursor-pointer"
                        >
                          <div className="w-[148px] h-[156px] rounded-[20px] bg-[#F4F4F5] ring-1 ring-black/[0.05] overflow-hidden flex items-center justify-center relative">
                            {showPhoto ? (
                              <img
                                src={item.photoUrl}
                                alt={item.name}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setBrokenItemPhotos((prev) => ({ ...prev, [item.id]: true }))
                                }
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : item.type === 'service' ? (
                              <Briefcase className="w-5 h-5 text-[#A1A1AA]" strokeWidth={1.6} />
                            ) : (
                              <Utensils className="w-5 h-5 text-[#A1A1AA]" strokeWidth={1.6} />
                            )}
                          </div>
                          <p className="text-[13px] font-semibold text-[#111111] tracking-[-0.01em] truncate mt-2.5 leading-snug">
                            {item.name}
                          </p>
                          <div className="flex items-center justify-between gap-1 mt-0.5">
                            {item.price ? (
                              <span className="text-xs font-medium text-[#71717A] tabular-nums">
                                {item.price}
                              </span>
                            ) : (
                              <span className="text-xs text-[#A1A1AA] truncate">
                                {item.category || 'View details'}
                              </span>
                            )}
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Social Links */}
              {socialItems.length > 0 && (
                <section className="space-y-2.5">
                  <h2 className="text-[13px] font-semibold tracking-[-0.01em] text-[#111111]">
                    Social & Links
                  </h2>
                  <div className="divide-y divide-black/[0.05] rounded-[22px] bg-[#F6F6F7] ring-1 ring-black/[0.04] px-3.5">
                    {socialItems.map((social) => (
                      <motion.a
                        key={social.key}
                        href={social.href || '#'}
                        target={
                          social.href && !social.href.startsWith('viber:') ? '_blank' : undefined
                        }
                        rel={
                          social.href && !social.href.startsWith('viber:')
                            ? 'noreferrer'
                            : undefined
                        }
                        onClick={(e) => {
                          if (!social.href) {
                            e.preventDefault();
                            onActionNotice?.(`Add your ${social.label} link in Edit Business.`);
                          }
                        }}
                        whileTap={{ scale: 0.99 }}
                        className="group min-h-[56px] py-2.5 flex items-center justify-between gap-3 text-[#111111]"
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <span className="w-9 h-9 rounded-xl bg-white ring-1 ring-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center justify-center text-[#52525B] group-hover:text-[#111111] transition-colors shrink-0">
                            {social.icon}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[13.5px] font-semibold tracking-[-0.01em] truncate">
                              {social.label}
                            </span>
                            {social.subtitle && (
                              <span className="block text-[11.5px] text-[#71717A] truncate">
                                {social.subtitle}
                              </span>
                            )}
                          </span>
                        </span>
                        <ArrowUpRight className="w-4 h-4 text-[#A1A1AA] group-hover:text-[#111111] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                      </motion.a>
                    ))}
                  </div>
                </section>
              )}

              {/* Direct Private Feedback Prompt */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.985 }}
                onClick={() => setActiveTab('feedback')}
                className="group w-full p-4 rounded-[22px] bg-white ring-1 ring-black/[0.08] hover:ring-black/[0.16] hover:bg-[#FAFAFB] flex items-center justify-between gap-3 text-left transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#F4F4F5] flex items-center justify-center text-[#111111] shrink-0">
                    <MessageSquareHeart className="w-4 h-4" strokeWidth={1.85} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-[#111111] tracking-[-0.01em]">
                      Send private feedback
                    </p>
                    <p className="text-[11.5px] text-[#71717A] mt-0.5 truncate">
                      Share a private note directly with {businessName}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#A1A1AA] group-hover:text-[#111111] group-hover:translate-x-0.5 transition-all shrink-0" />
              </motion.button>
            </motion.div>
          )}

          {/* TAB 2: FULL VISUAL CATALOG (MENU / SERVICES) */}
          {currentTab === 'catalog' && hasCatalog && (
            <motion.div
              key="tab-catalog"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: smoothEase }}
              className="space-y-4 flex-1"
            >
              {/* Search + View Toggle Row */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#A1A1AA] pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={`Search ${currentCatalogType === 'menu' ? 'menu' : 'services'}...`}
                    className="w-full min-h-[42px] pl-9 pr-8 py-2 bg-[#F4F4F5] border border-transparent rounded-2xl text-xs text-[#111111] placeholder:text-[#A1A1AA] focus:bg-white focus:outline-none focus:border-black/20 transition-all"
                  />
                  <AnimatePresence>
                    {searchQuery && (
                      <motion.button
                        type="button"
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.85 }}
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full text-[#71717A] hover:text-[#111111] flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>

                {/* Grid / List Toggle */}
                <div className="inline-flex p-1 bg-[#F4F4F5] rounded-2xl shrink-0">
                  <button
                    type="button"
                    onClick={() => setCatalogLayout('grid')}
                    aria-label="Grid view"
                    className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                      catalogLayout === 'grid'
                        ? 'bg-white text-[#111111] shadow-[0_1px_3px_rgba(0,0,0,0.06)]'
                        : 'text-[#71717A] hover:text-[#111111]'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCatalogLayout('list')}
                    aria-label="List view"
                    className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                      catalogLayout === 'list'
                        ? 'bg-white text-[#111111] shadow-[0_1px_3px_rgba(0,0,0,0.06)]'
                        : 'text-[#71717A] hover:text-[#111111]'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Menu / Services Sub-switch (only when business has both) */}
              {hasBothCatalogSections && (
                <div className="inline-flex p-1 bg-[#F4F4F5] rounded-full gap-0.5">
                  {(
                    [
                      { key: 'menu', label: 'Menu' },
                      { key: 'service', label: 'Services' }
                    ] as const
                  ).map((sub) => {
                    const active = currentCatalogType === sub.key;
                    return (
                      <button
                        key={sub.key}
                        type="button"
                        onClick={() => setActiveCatalogType(sub.key)}
                        className={`relative px-4 py-1.5 text-xs font-medium rounded-full transition-colors cursor-pointer ${
                          active ? 'text-[#111111]' : 'text-[#71717A] hover:text-[#111111]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={isPreview ? 'preview-sub-tab' : 'live-sub-tab'}
                            transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                            className="absolute inset-0 bg-white rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                          />
                        )}
                        <span className="relative z-10">{sub.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Sliding Category Filter Buttons */}
              {categoryTabs.length > 1 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                  {categoryTabs.map((catName) => {
                    const active = activeCatKey === catName;
                    return (
                      <button
                        key={catName}
                        type="button"
                        onClick={() => setActiveCatKey(catName)}
                        className={`relative min-h-[34px] px-3.5 py-1 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                          active
                            ? 'text-white'
                            : 'text-[#52525B] hover:text-[#111111] bg-[#F4F4F5]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={`${isPreview ? 'preview' : 'live'}-cat-pill-${currentCatalogType}`}
                            transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                            className="absolute inset-0 bg-[#111111] rounded-full"
                          />
                        )}
                        <span className="relative z-10">{catName}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Items Grid or List */}
              <div className={isPreview ? 'max-h-[400px] overflow-y-auto pr-0.5' : ''}>
                {filteredItems.length === 0 ? (
                  <div className="py-10 text-center space-y-2">
                    <p className="text-xs text-[#71717A]">No items match your filter.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setActiveCatKey('All');
                      }}
                      className="text-xs font-medium text-[#111111] underline underline-offset-4 cursor-pointer"
                    >
                      Reset filters
                    </button>
                  </div>
                ) : catalogLayout === 'grid' ? (
                  <div className="grid grid-cols-2 gap-3.5">
                    {filteredItems.map((item, idx) => {
                      const showPhoto = Boolean(item.photoUrl && !brokenItemPhotos[item.id]);
                      return (
                        <motion.button
                          key={item.id}
                          type="button"
                          layout="position"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.18,
                            delay: Math.min(idx * 0.025, 0.12),
                            ease: smoothEase
                          }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => handleOpenItem(item)}
                          className={`group text-left flex flex-col cursor-pointer ${
                            item.isAvailable === false ? 'opacity-50' : ''
                          }`}
                        >
                          <div className="aspect-square w-full rounded-[20px] bg-[#F4F4F5] ring-1 ring-black/[0.05] overflow-hidden flex items-center justify-center">
                            {showPhoto ? (
                              <img
                                src={item.photoUrl}
                                alt={item.name}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setBrokenItemPhotos((prev) => ({ ...prev, [item.id]: true }))
                                }
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : currentCatalogType === 'menu' ? (
                              <Utensils className="w-5 h-5 text-[#A1A1AA]" strokeWidth={1.6} />
                            ) : (
                              <Briefcase className="w-5 h-5 text-[#A1A1AA]" strokeWidth={1.6} />
                            )}
                          </div>
                          <div className="pt-2.5 space-y-0.5">
                            <p className="text-[13px] font-semibold text-[#111111] tracking-[-0.01em] truncate leading-snug">
                              {item.name}
                            </p>
                            <div className="flex items-center justify-between gap-1">
                              {item.price ? (
                                <span className="text-xs font-medium text-[#71717A] tabular-nums">
                                  {item.price}
                                </span>
                              ) : (
                                <span className="text-xs text-[#A1A1AA] truncate">
                                  {item.category}
                                </span>
                              )}
                              {item.isAvailable === false && (
                                <span className="text-[10.5px] text-[#A1A1AA]">Sold out</span>
                              )}
                            </div>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="divide-y divide-black/[0.05]">
                    {filteredItems.map((item, idx) => {
                      const showPhoto = Boolean(item.photoUrl && !brokenItemPhotos[item.id]);
                      return (
                        <motion.button
                          key={item.id}
                          type="button"
                          layout="position"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.16,
                            delay: Math.min(idx * 0.02, 0.1),
                            ease: smoothEase
                          }}
                          whileTap={{ scale: 0.99 }}
                          onClick={() => handleOpenItem(item)}
                          className={`group w-full text-left py-3 first:pt-1 last:pb-1 px-2 -mx-2 rounded-2xl hover:bg-[#F6F6F7] transition-colors flex items-center gap-3.5 cursor-pointer ${
                            item.isAvailable === false ? 'opacity-50' : ''
                          }`}
                        >
                          <div className="w-14 h-14 rounded-2xl bg-[#F4F4F5] ring-1 ring-black/[0.05] overflow-hidden shrink-0 flex items-center justify-center">
                            {showPhoto ? (
                              <img
                                src={item.photoUrl}
                                alt={item.name}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setBrokenItemPhotos((prev) => ({ ...prev, [item.id]: true }))
                                }
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : currentCatalogType === 'menu' ? (
                              <Utensils className="w-4 h-4 text-[#A1A1AA]" strokeWidth={1.6} />
                            ) : (
                              <Briefcase className="w-4 h-4 text-[#A1A1AA]" strokeWidth={1.6} />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="font-semibold text-[13.5px] text-[#111111] tracking-[-0.01em] truncate">
                                {item.name}
                              </span>
                              {item.price && (
                                <span className="text-[13px] font-semibold text-[#111111] tabular-nums shrink-0">
                                  {item.price}
                                </span>
                              )}
                            </div>
                            {item.description && (
                              <p className="text-xs text-[#71717A] line-clamp-2 mt-0.5 leading-relaxed">
                                {item.description}
                              </p>
                            )}
                          </div>

                          <ChevronRight className="w-4 h-4 text-[#D4D4D8] group-hover:text-[#71717A] transition-colors shrink-0" />
                        </motion.button>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* TAB 3: FOCUSED FEEDBACK EXPERIENCE */}
          {currentTab === 'feedback' && (
            <motion.div
              key="tab-feedback"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: smoothEase }}
              className="flex-1 flex flex-col justify-center py-2"
            >
              <AnimatePresence mode="wait">
                {feedbackSent ? (
                  <motion.div
                    key="feedback-sent"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.2, ease: smoothEase }}
                    className="py-10 px-4 text-center space-y-3"
                  >
                    <motion.div
                      initial={{ scale: 0.5 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                      className="w-12 h-12 rounded-full bg-[#111111] text-white mx-auto flex items-center justify-center shadow-sm"
                    >
                      <Check className="w-5 h-5" strokeWidth={2.3} />
                    </motion.div>
                    <div className="space-y-1">
                      <p className="text-base font-semibold text-[#111111] tracking-[-0.02em]">
                        Thank you
                      </p>
                      <p className="text-xs text-[#71717A]">
                        Your note has been sent privately to {businessName}.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFeedbackSent(false)}
                      className="pt-2 text-xs font-medium text-[#111111] underline underline-offset-4 cursor-pointer"
                    >
                      Write another note
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="feedback-form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleFeedbackSubmit}
                    className="space-y-4"
                  >
                    <div className="text-center space-y-1">
                      <h2 className="text-[16px] font-semibold text-[#111111] tracking-[-0.02em]">
                        How was your experience?
                      </h2>
                      <p className="text-xs text-[#71717A]">Sent privately to the owner</p>
                    </div>

                    {/* Interactive Spring Stars */}
                    <div className="flex flex-col items-center gap-1.5 py-1">
                      <div className="flex items-center justify-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => {
                          const filled = star <= rating;
                          return (
                            <motion.button
                              key={star}
                              type="button"
                              whileTap={{ scale: 0.84 }}
                              animate={filled ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                              transition={{ duration: 0.2 }}
                              onClick={() => setRating(star)}
                              aria-label={`Rate ${star} out of 5`}
                              className="min-w-[46px] min-h-[46px] flex items-center justify-center cursor-pointer rounded-full hover:bg-[#F4F4F5] transition-colors"
                            >
                              <Star
                                className={`w-6 h-6 transition-colors ${
                                  filled ? 'fill-amber-400 text-amber-400' : 'text-[#E4E4E7]'
                                }`}
                              />
                            </motion.button>
                          );
                        })}
                      </div>
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={rating}
                          initial={{ opacity: 0, y: 2 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -2 }}
                          transition={{ duration: 0.14 }}
                          className="text-xs font-medium text-[#52525B]"
                        >
                          {RATING_LABELS[rating]}
                        </motion.span>
                      </AnimatePresence>
                    </div>

                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      required
                      maxLength={1000}
                      rows={3}
                      placeholder="Share your thoughts or suggestions..."
                      className="w-full px-4 py-3 rounded-2xl bg-[#F4F4F5] border border-transparent text-[13px] text-[#111111] placeholder:text-[#A1A1AA] focus:bg-white focus:outline-none focus:border-black/20 resize-none transition-all"
                    />

                    <div>
                      <button
                        type="button"
                        onClick={() => setShowOptionalContact((prev) => !prev)}
                        className="text-xs font-medium text-[#71717A] hover:text-[#111111] transition-colors cursor-pointer"
                      >
                        {showOptionalContact
                          ? 'Hide contact details'
                          : '+ Add your name or contact'}
                      </button>

                      <AnimatePresence initial={false}>
                        {showOptionalContact && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.18, ease: smoothEase }}
                            className="overflow-hidden"
                          >
                            <div className="grid grid-cols-2 gap-2 pt-2.5">
                              <input
                                type="text"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                placeholder="Name"
                                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#F4F4F5] border border-transparent text-xs text-[#111111] placeholder:text-[#A1A1AA] focus:bg-white focus:outline-none focus:border-black/20 transition-all"
                              />
                              <input
                                type="text"
                                value={customerContact}
                                onChange={(e) => setCustomerContact(e.target.value)}
                                placeholder="Phone or email"
                                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#F4F4F5] border border-transparent text-xs text-[#111111] placeholder:text-[#A1A1AA] focus:bg-white focus:outline-none focus:border-black/20 transition-all"
                              />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {feedbackError && (
                      <p className="text-xs text-red-600 text-center">{feedbackError}</p>
                    )}

                    <motion.button
                      type="submit"
                      whileTap={{ scale: 0.985 }}
                      disabled={isSendingFeedback || !comment.trim()}
                      className="w-full min-h-[48px] px-4 py-3 rounded-full bg-[#111111] hover:bg-[#222222] disabled:bg-[#E4E4E7] disabled:text-[#A1A1AA] text-white text-[13px] font-medium transition-colors cursor-pointer disabled:cursor-not-allowed"
                    >
                      {isSendingFeedback ? 'Sending...' : 'Send feedback'}
                    </motion.button>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quiet Wordmark */}
        <footer className="pt-7 text-center text-[11px] tracking-[-0.01em] text-[#D4D4D8] font-medium">
          TapLink
        </footer>
      </div>

      {/* Interactive Item Detail Bottom Sheet */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            key="item-sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setActiveItem(null)}
            className={`${
              isPreview ? 'absolute' : 'fixed'
            } inset-0 z-40 bg-black/40 backdrop-blur-[2px] flex items-end justify-center`}
          >
            <motion.div
              key="item-sheet-body"
              role="dialog"
              aria-modal="true"
              aria-label={activeItem.name}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 36 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[430px] bg-white rounded-t-[28px] shadow-2xl overflow-hidden max-h-[85%] flex flex-col"
            >
              <div className="pt-3 pb-2 flex items-center justify-center relative shrink-0">
                <div className="w-10 h-1 rounded-full bg-[#E4E4E7]" />
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  aria-label="Close item details"
                  className="absolute right-4 top-2.5 w-8 h-8 rounded-full bg-[#F4F4F5] hover:bg-[#E4E4E7] text-[#71717A] hover:text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-5 pb-6 overflow-y-auto space-y-4">
                {activeItem.photoUrl && !brokenItemPhotos[activeItem.id] ? (
                  <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#F4F4F5] ring-1 ring-black/[0.05]">
                    <img
                      src={activeItem.photoUrl}
                      alt={activeItem.name}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenItemPhotos((prev) => ({ ...prev, [activeItem.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-32 w-full rounded-2xl bg-[#F6F6F7] flex items-center justify-center">
                    {activeItem.type === 'service' ? (
                      <Briefcase className="w-6 h-6 text-[#A1A1AA]" strokeWidth={1.6} />
                    ) : (
                      <Utensils className="w-6 h-6 text-[#A1A1AA]" strokeWidth={1.6} />
                    )}
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      {activeItem.category && (
                        <p className="text-[11.5px] font-medium text-[#71717A]">
                          {activeItem.category}
                          {activeItem.isFeatured ? ' · Featured' : ''}
                        </p>
                      )}
                      <h3 className="text-[19px] font-semibold text-[#111111] tracking-[-0.025em] mt-0.5">
                        {activeItem.name}
                      </h3>
                    </div>
                    {activeItem.price && (
                      <span className="text-[16px] font-semibold text-[#111111] tabular-nums shrink-0 pt-1">
                        {activeItem.price}
                      </span>
                    )}
                  </div>

                  {activeItem.isAvailable === false && (
                    <p className="text-xs text-[#A1A1AA]">Currently unavailable</p>
                  )}

                  {activeItem.description && (
                    <p className="text-[13.5px] text-[#52525B] leading-relaxed pt-1">
                      {activeItem.description}
                    </p>
                  )}
                </div>

                <div className="pt-2 flex items-center gap-2">
                  {inquireHref && (
                    <a
                      href={inquireHref}
                      target={inquireIsPhone ? undefined : '_blank'}
                      rel={inquireIsPhone ? undefined : 'noreferrer'}
                      className="flex-1 min-h-[46px] px-4 py-2.5 rounded-full bg-[#111111] hover:bg-[#222222] text-white text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      {inquireIsPhone ? (
                        <Phone className="w-3.5 h-3.5" />
                      ) : (
                        <MessageCircle className="w-3.5 h-3.5" />
                      )}
                      <span>{inquireIsPhone ? 'Call to inquire' : 'Inquire now'}</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveItem(null)}
                    className={`${
                      inquireHref ? 'px-5' : 'w-full'
                    } min-h-[46px] py-2.5 rounded-full bg-[#F4F4F5] hover:bg-[#E4E4E7] text-[#111111] text-xs font-medium transition-colors cursor-pointer`}
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
