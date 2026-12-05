import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  AtSign,
  Check,
  ChevronRight,
  Copy,
  Github,
  Globe,
  Instagram,
  Link2,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Music2,
  Phone,
  Send,
  Share2,
  UserPlus,
  Youtube
} from 'lucide-react';
import {
  AccountStatus,
  EnabledButtons,
  PersonalCardTheme,
  PersonalProfileData,
  SocialLinks
} from '../types';
import { CustomerFeedbackInput, normalizeExternalUrl } from './CustomerCardExperience';

interface PersonalCardExperienceProps {
  displayName: string;
  roleTitle?: string;
  tagline?: string;
  avatarUrl?: string;
  status?: AccountStatus;
  socialLinks: SocialLinks;
  enabledButtons: EnabledButtons;
  personalData?: PersonalProfileData;
  liveUrl?: string | null;
  isPreview?: boolean;
  onSubmitFeedback: (payload: CustomerFeedbackInput) => Promise<void> | void;
  onActionNotice?: (message: string) => void;
}

const smoothEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface ThemeTokens {
  isDark: boolean;
  root: string;
  auraStyle: React.CSSProperties;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  shareBtn: string;
  avatarHalo: string;
  avatarBg: string;
  primaryCta: string;
  surface: string;
  surfaceHover: string;
  surfaceRing: string;
  featuredSurface: string;
  iconWell: string;
  segmentedBg: string;
  segmentedActive: string;
  divider: string;
  input: string;
  quoteBg: string;
  accentText: string;
}

const THEME_STYLES: Record<PersonalCardTheme, ThemeTokens> = {
  minimal: {
    isDark: false,
    root: 'bg-white text-[#111111]',
    auraStyle: {
      background:
        'radial-gradient(85% 65% at 50% 0%, rgba(228, 228, 234, 0.65) 0%, rgba(247, 247, 249, 0.35) 52%, rgba(255, 255, 255, 0) 100%)'
    },
    textPrimary: 'text-[#111111]',
    textSecondary: 'text-[#4A4A52]',
    textMuted: 'text-[#767680]',
    shareBtn: 'bg-white/90 hover:bg-white text-[#111111] ring-black/[0.08]',
    avatarHalo: 'ring-white shadow-[0_18px_40px_-14px_rgba(17,17,17,0.28)]',
    avatarBg: 'bg-[#111111] text-white',
    primaryCta:
      'bg-[#111111] hover:bg-[#1F1F24] text-white shadow-[0_16px_32px_-14px_rgba(17,17,17,0.55)]',
    surface: 'bg-[#F6F6F8]',
    surfaceHover: 'hover:bg-[#EEEEF2]',
    surfaceRing: 'ring-black/[0.055]',
    featuredSurface: 'bg-gradient-to-br from-[#F7F7F9] to-[#EFEFF3] hover:from-[#F1F1F5] hover:to-[#E8E8EE]',
    iconWell: 'bg-white ring-black/[0.06]',
    segmentedBg: 'bg-[#F2F2F5]',
    segmentedActive: 'bg-white ring-black/[0.05] shadow-[0_2px_10px_rgba(0,0,0,0.06)]',
    divider: 'border-black/[0.06]',
    input: 'bg-[#F4F4F6] text-[#111111] placeholder:text-[#A1A1AA] focus:bg-white focus:border-black/20',
    quoteBg: 'bg-[#F7F7F9]/90 ring-black/[0.06]',
    accentText: 'text-[#111111]'
  },
  obsidian: {
    isDark: true,
    root: 'bg-[#0C0C0F] text-[#F5F5F7]',
    auraStyle: {
      background:
        'radial-gradient(85% 62% at 50% 0%, rgba(255, 255, 255, 0.11) 0%, rgba(161, 161, 178, 0.04) 48%, rgba(12, 12, 15, 0) 100%)'
    },
    textPrimary: 'text-[#F8F8FA]',
    textSecondary: 'text-[#B8B8C4]',
    textMuted: 'text-[#828290]',
    shareBtn: 'bg-white/[0.07] hover:bg-white/[0.13] text-[#F8F8FA] ring-white/[0.12]',
    avatarHalo: 'ring-white/[0.14] shadow-[0_22px_48px_-14px_rgba(0,0,0,0.85)]',
    avatarBg: 'bg-[#F8F8FA] text-[#0C0C0F]',
    primaryCta:
      'bg-white hover:bg-[#ECECF2] text-[#0C0C0F] shadow-[0_16px_36px_-14px_rgba(255,255,255,0.28)]',
    surface: 'bg-[#15151A]',
    surfaceHover: 'hover:bg-[#1E1E25]',
    surfaceRing: 'ring-white/[0.08]',
    featuredSurface:
      'bg-gradient-to-br from-[#1C1C23] to-[#141419] hover:from-[#23232C] hover:to-[#1A1A21]',
    iconWell: 'bg-[#212129] ring-white/[0.09]',
    segmentedBg: 'bg-[#16161C]',
    segmentedActive: 'bg-[#262630] ring-white/[0.1] shadow-[0_2px_12px_rgba(0,0,0,0.45)]',
    divider: 'border-white/[0.08]',
    input: 'bg-[#17171D] text-[#F8F8FA] placeholder:text-[#686876] focus:bg-[#202028] focus:border-white/25',
    quoteBg: 'bg-white/[0.045] ring-white/[0.08]',
    accentText: 'text-white'
  },
  warm: {
    isDark: false,
    root: 'bg-[#FAF7F2] text-[#1C1917]',
    auraStyle: {
      background:
        'radial-gradient(85% 65% at 50% 0%, rgba(226, 212, 192, 0.62) 0%, rgba(244, 237, 226, 0.35) 52%, rgba(250, 247, 242, 0) 100%)'
    },
    textPrimary: 'text-[#1C1917]',
    textSecondary: 'text-[#57534E]',
    textMuted: 'text-[#7A736B]',
    shareBtn: 'bg-[#FAF7F2]/90 hover:bg-white text-[#1C1917] ring-[#1C1917]/[0.09]',
    avatarHalo: 'ring-[#FAF7F2] shadow-[0_18px_40px_-14px_rgba(41,37,36,0.28)]',
    avatarBg: 'bg-[#262220] text-[#FAF7F2]',
    primaryCta:
      'bg-[#1C1917] hover:bg-[#2E2926] text-[#FAF7F2] shadow-[0_16px_32px_-14px_rgba(28,25,23,0.48)]',
    surface: 'bg-[#F2EDE4]',
    surfaceHover: 'hover:bg-[#EAE3D7]',
    surfaceRing: 'ring-[#1C1917]/[0.065]',
    featuredSurface: 'bg-gradient-to-br from-[#F4EFE6] to-[#EAE2D5] hover:from-[#EFE8DC] hover:to-[#E4DACB]',
    iconWell: 'bg-[#FAF7F2] ring-[#1C1917]/[0.07]',
    segmentedBg: 'bg-[#EFE9DF]',
    segmentedActive: 'bg-[#FAF7F2] ring-[#1C1917]/[0.07] shadow-[0_2px_10px_rgba(28,25,23,0.06)]',
    divider: 'border-[#1C1917]/[0.07]',
    input: 'bg-[#F2EDE4] text-[#1C1917] placeholder:text-[#A8A097] focus:bg-white focus:border-[#1C1917]/20',
    quoteBg: 'bg-[#F3EDE3]/90 ring-[#1C1917]/[0.07]',
    accentText: 'text-[#292524]'
  },
  sage: {
    isDark: false,
    root: 'bg-[#F5F8F6] text-[#122019]',
    auraStyle: {
      background:
        'radial-gradient(85% 65% at 50% 0%, rgba(196, 219, 204, 0.58) 0%, rgba(232, 242, 236, 0.34) 52%, rgba(245, 248, 246, 0) 100%)'
    },
    textPrimary: 'text-[#122019]',
    textSecondary: 'text-[#3F5347]',
    textMuted: 'text-[#647A6D]',
    shareBtn: 'bg-white/90 hover:bg-white text-[#122019] ring-[#122019]/[0.08]',
    avatarHalo: 'ring-[#F5F8F6] shadow-[0_18px_40px_-14px_rgba(20,46,34,0.26)]',
    avatarBg: 'bg-[#173024] text-white',
    primaryCta:
      'bg-[#173024] hover:bg-[#214232] text-white shadow-[0_16px_32px_-14px_rgba(23,48,36,0.5)]',
    surface: 'bg-[#EBF2ED]',
    surfaceHover: 'hover:bg-[#E1EBE4]',
    surfaceRing: 'ring-[#122019]/[0.065]',
    featuredSurface: 'bg-gradient-to-br from-[#ECF3EE] to-[#E0EBE3] hover:from-[#E5EEE8] hover:to-[#D8E6DC]',
    iconWell: 'bg-white ring-[#122019]/[0.065]',
    segmentedBg: 'bg-[#E6EFE9]',
    segmentedActive: 'bg-white ring-[#122019]/[0.06] shadow-[0_2px_10px_rgba(18,32,25,0.06)]',
    divider: 'border-[#122019]/[0.07]',
    input: 'bg-[#EBF2ED] text-[#122019] placeholder:text-[#84998D] focus:bg-white focus:border-[#173024]/25',
    quoteBg: 'bg-[#EBF2ED]/90 ring-[#122019]/[0.065]',
    accentText: 'text-[#173024]'
  },
  cobalt: {
    isDark: false,
    root: 'bg-[#F6F9FE] text-[#0F172A]',
    auraStyle: {
      background:
        'radial-gradient(85% 65% at 50% 0%, rgba(191, 214, 254, 0.62) 0%, rgba(232, 240, 254, 0.36) 52%, rgba(246, 249, 254, 0) 100%)'
    },
    textPrimary: 'text-[#0F172A]',
    textSecondary: 'text-[#435169]',
    textMuted: 'text-[#64748B]',
    shareBtn: 'bg-white/95 hover:bg-white text-[#0F172A] ring-[#0F172A]/[0.08]',
    avatarHalo: 'ring-[#F6F9FE] shadow-[0_18px_40px_-14px_rgba(29,78,216,0.28)]',
    avatarBg: 'bg-[#1D4ED8] text-white',
    primaryCta:
      'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white shadow-[0_16px_34px_-14px_rgba(29,78,216,0.55)]',
    surface: 'bg-[#ECF2FB]',
    surfaceHover: 'hover:bg-[#E1EAF8]',
    surfaceRing: 'ring-[#0F172A]/[0.065]',
    featuredSurface: 'bg-gradient-to-br from-[#EEF4FC] to-[#E1EBF9] hover:from-[#E7EFFB] hover:to-[#D8E5F7]',
    iconWell: 'bg-white ring-[#0F172A]/[0.065]',
    segmentedBg: 'bg-[#E7EFFA]',
    segmentedActive: 'bg-white ring-[#0F172A]/[0.06] shadow-[0_2px_10px_rgba(15,23,42,0.06)]',
    divider: 'border-[#0F172A]/[0.07]',
    input: 'bg-[#ECF2FB] text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#1D4ED8]/30',
    quoteBg: 'bg-[#ECF2FB]/90 ring-[#0F172A]/[0.065]',
    accentText: 'text-[#1D4ED8]'
  }
};

// Crisp minimal social marks for platforms not in lucide-react
const TikTokIcon = () => (
  <svg viewBox="0 0 24 24" className="w-[17px] h-[17px]" fill="currentColor" aria-hidden="true">
    <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" />
  </svg>
);

const XBrandIcon = () => (
  <svg viewBox="0 0 24 24" className="w-[15px] h-[15px]" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" className="w-[16px] h-[16px]" fill="currentColor" aria-hidden="true">
    <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z" />
  </svg>
);

const DiscordIcon = () => (
  <svg viewBox="0 0 24 24" className="w-[16px] h-[16px]" fill="currentColor" aria-hidden="true">
    <path d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.09 16.09 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09-.01-.02-.04-.03-.07-.03-1.5.26-2.93.71-4.27 1.33-.01 0-.02.01-.03.02-2.72 4.07-3.47 8.03-3.1 11.95 0 .02.01.04.03.05 1.8 1.32 3.53 2.12 5.24 2.65.03.01.06 0 .07-.02.4-.55.76-1.13 1.07-1.74.02-.04 0-.08-.04-.09-.57-.22-1.11-.48-1.64-.78-.04-.02-.04-.08-.01-.11.11-.08.22-.17.33-.25.02-.02.05-.02.07-.01 3.44 1.57 7.15 1.57 10.55 0 .02-.01.05-.01.07.01.11.09.22.17.33.26.04.03.04.09-.01.11-.52.31-1.07.56-1.64.78-.04.01-.05.06-.04.09.32.61.68 1.19 1.07 1.74.03.01.06.02.09.01 1.72-.53 3.45-1.33 5.25-2.65.02-.01.03-.03.03-.05.44-4.53-.73-8.46-3.1-11.95-.01-.01-.02-.02-.04-.02ZM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.84 2.12-1.89 2.12Zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.83 2.12-1.89 2.12Z" />
  </svg>
);

const extractHandle = (raw?: string, kind?: string): string | null => {
  if (!raw?.trim()) return null;
  const trimmed = raw.trim();
  if (kind === 'phone' || kind === 'viber' || kind === 'whatsapp' || kind === 'email') {
    return trimmed;
  }
  if (kind === 'discord') {
    return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
  }
  if (
    (kind === 'instagram' ||
      kind === 'tiktok' ||
      kind === 'x' ||
      kind === 'threads' ||
      kind === 'telegram' ||
      kind === 'snapchat') &&
    !trimmed.includes('.') &&
    !trimmed.includes('/')
  ) {
    return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
  }
  try {
    const parsed = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    const host = parsed.hostname.replace(/^www\./, '');
    const path = parsed.pathname.replace(/^\/+|\/+$/g, '');
    if (
      kind === 'instagram' ||
      kind === 'tiktok' ||
      kind === 'x' ||
      kind === 'threads' ||
      kind === 'telegram'
    ) {
      const seg = path.split('/')[0];
      if (seg) return seg.startsWith('@') ? seg : `@${seg}`;
    }
    if (kind === 'snapchat') {
      const segs = path.split('/').filter(Boolean);
      const handle = segs[segs.length - 1];
      if (handle) return handle.startsWith('@') ? handle : `@${handle}`;
    }
    if (kind === 'youtube') {
      const seg = path.split('/')[0];
      if (seg) return seg.startsWith('@') ? seg : `@${seg}`;
    }
    if (kind === 'spotify') {
      const segs = path.split('/').filter(Boolean);
      if (segs[0] === 'playlist') return 'Playlist';
      if (segs[0] === 'artist') return 'Artist profile';
      if (segs[0] === 'user') return segs[1] ? `@${segs[1]}` : 'Profile';
      return 'Listen on Spotify';
    }
    if (kind === 'linkedin') {
      const segs = path.split('/').filter(Boolean);
      return segs.length >= 2 ? `in/${segs[1]}` : host;
    }
    if (kind === 'facebook') {
      const seg = path.split('/')[0];
      if (seg && seg !== 'profile.php') return `/${seg}`;
      return 'Facebook';
    }
    return path ? `${host}/${path.split('/')[0]}` : host;
  } catch {
    return trimmed.replace(/^https?:\/\/(www\.)?/i, '').slice(0, 28);
  }
};

const normalizeSocialPlatformUrl = (raw?: string, platform?: string): string | null => {
  if (!raw?.trim()) return null;
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed) || trimmed.includes('.')) {
    return normalizeExternalUrl(trimmed);
  }
  const cleanHandle = trimmed.replace(/^@+/, '');
  if (!cleanHandle) return null;
  switch (platform) {
    case 'instagram':
      return `https://instagram.com/${cleanHandle}`;
    case 'tiktok':
      return `https://tiktok.com/@${cleanHandle}`;
    case 'x':
      return `https://x.com/${cleanHandle}`;
    case 'threads':
      return `https://threads.net/@${cleanHandle}`;
    case 'telegram':
      return `https://t.me/${cleanHandle}`;
    case 'snapchat':
      return `https://snapchat.com/add/${cleanHandle}`;
    case 'facebook':
      return `https://facebook.com/${cleanHandle}`;
    case 'messenger':
      return `https://m.me/${cleanHandle}`;
    case 'youtube':
      return `https://youtube.com/@${cleanHandle}`;
    case 'github':
      return `https://github.com/${cleanHandle}`;
    default:
      return normalizeExternalUrl(trimmed);
  }
};

export const PersonalCardExperience: React.FC<PersonalCardExperienceProps> = ({
  displayName,
  roleTitle,
  tagline,
  avatarUrl,
  status,
  socialLinks,
  enabledButtons,
  personalData,
  liveUrl,
  isPreview = false,
  onSubmitFeedback,
  onActionNotice
}) => {
  const [avatarError, setAvatarError] = useState(false);
  const [sharedRecently, setSharedRecently] = useState(false);
  const [savedContactRecently, setSavedContactRecently] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'profile' | 'connect'>('profile');

  // Connect / Say Hello state
  const [senderName, setSenderName] = useState('');
  const [senderContact, setSenderContact] = useState('');
  const [noteText, setNoteText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const themeKey: PersonalCardTheme = personalData?.theme || 'minimal';
  const t = THEME_STYLES[themeKey] || THEME_STYLES.minimal;

  const effectiveAvatarUrl = personalData?.photoUrl?.trim() || avatarUrl || '';
  const fullName = personalData?.fullName?.trim() || displayName || 'TapLink Member';
  const rawNickname = personalData?.nickname?.trim() || '';
  const formattedNickname = rawNickname
    ? rawNickname.startsWith('@')
      ? rawNickname
      : `@${rawNickname}`
    : '';
  const pronouns = personalData?.pronouns?.trim() || '';
  const headline =
    personalData?.headline?.trim() ||
    personalData?.jobTitle?.trim() ||
    (!personalData?.enabled ? roleTitle || '' : '');
  const location = personalData?.location?.trim() || '';
  const statusNote = personalData?.statusNote?.trim() || '';
  const bio = personalData?.bio?.trim() || (!personalData?.enabled ? tagline || '' : '');
  const interests = useMemo(
    () => (personalData?.interests || []).map((i) => i.trim()).filter(Boolean).slice(0, 8),
    [personalData?.interests]
  );

  const phone = personalData?.phone?.trim() || '';
  const publicEmail = personalData?.email?.trim() || '';
  const waNumber =
    personalData?.whatsappNumber?.trim() ||
    (!personalData?.enabled && enabledButtons.whatsapp ? socialLinks.whatsappNumber?.trim() : '') ||
    '';
  const vbNumber =
    personalData?.viberNumber?.trim() ||
    (!personalData?.enabled && enabledButtons.viber ? socialLinks.viberNumber?.trim() : '') ||
    '';
  const messengerRaw = personalData?.messengerUrl?.trim() || '';
  const igRaw =
    personalData?.instagramUrl?.trim() ||
    (!personalData?.enabled && enabledButtons.instagram ? socialLinks.instagramUrl?.trim() : '') ||
    '';
  const ttRaw =
    personalData?.tiktokUrl?.trim() ||
    (!personalData?.enabled && enabledButtons.tiktok ? socialLinks.tiktokUrl?.trim() : '') ||
    '';
  const webRaw =
    personalData?.portfolioUrl?.trim() ||
    (!personalData?.enabled && enabledButtons.website ? socialLinks.websiteUrl?.trim() : '') ||
    '';

  const monogram = fullName.trim().slice(0, 1).toUpperCase() || 'T';

  // Direct contact dock tiles (up to 4)
  const quickActions = useMemo(() => {
    const list: Array<{
      key: string;
      label: string;
      href: string;
      external?: boolean;
      icon: React.ReactNode;
    }> = [];

    if (phone) {
      list.push({
        key: 'call',
        label: 'Call',
        href: `tel:${phone}`,
        icon: <Phone className="w-[17px] h-[17px]" strokeWidth={1.85} />
      });
    }
    if (publicEmail) {
      list.push({
        key: 'email',
        label: 'Email',
        href: `mailto:${publicEmail}`,
        icon: <Mail className="w-[17px] h-[17px]" strokeWidth={1.85} />
      });
    }
    const messengerHref = normalizeSocialPlatformUrl(messengerRaw, 'messenger');
    if (messengerHref) {
      list.push({
        key: 'messenger',
        label: 'Messenger',
        href: messengerHref,
        external: true,
        icon: <MessageCircle className="w-[17px] h-[17px]" strokeWidth={1.85} />
      });
    }
    if (waNumber) {
      const cleanWa = waNumber.replace(/[^0-9]/g, '');
      if (cleanWa) {
        list.push({
          key: 'whatsapp',
          label: 'WhatsApp',
          href: `https://wa.me/${cleanWa}`,
          external: true,
          icon: <MessageCircle className="w-[17px] h-[17px]" strokeWidth={1.85} />
        });
      }
    }
    if (vbNumber && list.length < 4) {
      list.push({
        key: 'viber',
        label: 'Viber',
        href: `viber://chat?number=${encodeURIComponent(vbNumber)}`,
        icon: <Phone className="w-[17px] h-[17px]" strokeWidth={1.85} />
      });
    }
    return list.slice(0, 4);
  }, [phone, publicEmail, messengerRaw, waNumber, vbNumber]);

  const actionGridClass =
    quickActions.length === 1
      ? 'grid-cols-1'
      : quickActions.length === 2
        ? 'grid-cols-2'
        : quickActions.length === 3
          ? 'grid-cols-3'
          : 'grid-cols-4';

  // Rich Bento Social Media Cards
  const socialCards = useMemo(() => {
    const items: Array<{
      key: string;
      label: string;
      handle: string;
      ctaLabel: string;
      href: string | null;
      copyValue?: string;
      icon: React.ReactNode;
      iconTint: string;
    }> = [];

    if (igRaw) {
      items.push({
        key: 'instagram',
        label: 'Instagram',
        handle: extractHandle(igRaw, 'instagram') || 'Instagram',
        ctaLabel: 'Follow',
        href: normalizeSocialPlatformUrl(igRaw, 'instagram'),
        icon: <Instagram className="w-[18px] h-[18px]" strokeWidth={1.9} />,
        iconTint: t.isDark
          ? 'bg-gradient-to-br from-rose-500/25 to-amber-500/20 text-rose-300 ring-1 ring-rose-400/20'
          : 'bg-gradient-to-br from-rose-50 to-amber-50 text-rose-600 ring-1 ring-rose-200/60'
      });
    }

    if (ttRaw) {
      items.push({
        key: 'tiktok',
        label: 'TikTok',
        handle: extractHandle(ttRaw, 'tiktok') || 'TikTok',
        ctaLabel: 'Follow',
        href: normalizeSocialPlatformUrl(ttRaw, 'tiktok'),
        icon: <TikTokIcon />,
        iconTint: t.isDark
          ? 'bg-white/12 text-white ring-1 ring-white/15'
          : 'bg-[#111111] text-white'
      });
    }

    if (personalData?.facebookUrl?.trim()) {
      items.push({
        key: 'facebook',
        label: 'Facebook',
        handle: extractHandle(personalData.facebookUrl, 'facebook') || 'Facebook',
        ctaLabel: 'Connect',
        href: normalizeSocialPlatformUrl(personalData.facebookUrl, 'facebook'),
        icon: <FacebookIcon />,
        iconTint: t.isDark
          ? 'bg-blue-500/22 text-blue-300 ring-1 ring-blue-400/20'
          : 'bg-blue-50 text-blue-600 ring-1 ring-blue-200/60'
      });
    }

    if (personalData?.threadsUrl?.trim()) {
      items.push({
        key: 'threads',
        label: 'Threads',
        handle: extractHandle(personalData.threadsUrl, 'threads') || 'Threads',
        ctaLabel: 'Follow',
        href: normalizeSocialPlatformUrl(personalData.threadsUrl, 'threads'),
        icon: <AtSign className="w-[17px] h-[17px]" strokeWidth={2} />,
        iconTint: t.isDark
          ? 'bg-white/12 text-white ring-1 ring-white/15'
          : 'bg-neutral-100 text-[#111111] ring-1 ring-black/[0.06]'
      });
    }

    if (personalData?.xUrl?.trim()) {
      items.push({
        key: 'x',
        label: 'X',
        handle: extractHandle(personalData.xUrl, 'x') || 'X',
        ctaLabel: 'Follow',
        href: normalizeSocialPlatformUrl(personalData.xUrl, 'x'),
        icon: <XBrandIcon />,
        iconTint: t.isDark
          ? 'bg-white/12 text-white ring-1 ring-white/15'
          : 'bg-[#111111] text-white'
      });
    }

    if (personalData?.youtubeUrl?.trim()) {
      items.push({
        key: 'youtube',
        label: 'YouTube',
        handle: extractHandle(personalData.youtubeUrl, 'youtube') || 'YouTube',
        ctaLabel: 'Watch',
        href: normalizeSocialPlatformUrl(personalData.youtubeUrl, 'youtube'),
        icon: <Youtube className="w-[18px] h-[18px]" strokeWidth={1.9} />,
        iconTint: t.isDark
          ? 'bg-red-500/22 text-red-300 ring-1 ring-red-400/20'
          : 'bg-red-50 text-red-600 ring-1 ring-red-200/60'
      });
    }

    if (personalData?.spotifyUrl?.trim()) {
      items.push({
        key: 'spotify',
        label: 'Spotify',
        handle: extractHandle(personalData.spotifyUrl, 'spotify') || 'Music',
        ctaLabel: 'Listen',
        href: normalizeExternalUrl(personalData.spotifyUrl),
        icon: <Music2 className="w-[17px] h-[17px]" strokeWidth={1.9} />,
        iconTint: t.isDark
          ? 'bg-emerald-500/22 text-emerald-300 ring-1 ring-emerald-400/20'
          : 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/60'
      });
    }

    if (personalData?.telegramUrl?.trim()) {
      items.push({
        key: 'telegram',
        label: 'Telegram',
        handle: extractHandle(personalData.telegramUrl, 'telegram') || 'Telegram',
        ctaLabel: 'Message',
        href: normalizeSocialPlatformUrl(personalData.telegramUrl, 'telegram'),
        icon: <Send className="w-[15px] h-[15px]" strokeWidth={1.9} />,
        iconTint: t.isDark
          ? 'bg-sky-500/22 text-sky-300 ring-1 ring-sky-400/20'
          : 'bg-sky-50 text-sky-600 ring-1 ring-sky-200/60'
      });
    }

    if (personalData?.discordHandle?.trim()) {
      const cleanDiscord = personalData.discordHandle.trim();
      items.push({
        key: 'discord',
        label: 'Discord',
        handle: extractHandle(cleanDiscord, 'discord') || cleanDiscord,
        ctaLabel: 'Copy',
        href: null,
        copyValue: cleanDiscord,
        icon: <DiscordIcon />,
        iconTint: t.isDark
          ? 'bg-indigo-500/22 text-indigo-300 ring-1 ring-indigo-400/20'
          : 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/60'
      });
    }

    if (personalData?.snapchatUrl?.trim()) {
      items.push({
        key: 'snapchat',
        label: 'Snapchat',
        handle: extractHandle(personalData.snapchatUrl, 'snapchat') || 'Snapchat',
        ctaLabel: 'Add',
        href: normalizeSocialPlatformUrl(personalData.snapchatUrl, 'snapchat'),
        icon: <MessageCircle className="w-[17px] h-[17px]" strokeWidth={1.9} />,
        iconTint: t.isDark
          ? 'bg-amber-400/22 text-amber-300 ring-1 ring-amber-400/20'
          : 'bg-amber-50 text-amber-600 ring-1 ring-amber-200/60'
      });
    }

    if (personalData?.linkedinUrl?.trim()) {
      items.push({
        key: 'linkedin',
        label: 'LinkedIn',
        handle: extractHandle(personalData.linkedinUrl, 'linkedin') || 'LinkedIn',
        ctaLabel: 'Connect',
        href: normalizeExternalUrl(personalData.linkedinUrl),
        icon: <Linkedin className="w-[16px] h-[16px]" strokeWidth={1.9} />,
        iconTint: t.isDark
          ? 'bg-blue-500/22 text-blue-300 ring-1 ring-blue-400/20'
          : 'bg-blue-50 text-blue-700 ring-1 ring-blue-200/60'
      });
    }

    if (personalData?.githubUrl?.trim()) {
      items.push({
        key: 'github',
        label: 'GitHub',
        handle: extractHandle(personalData.githubUrl, 'github') || 'GitHub',
        ctaLabel: 'View',
        href: normalizeSocialPlatformUrl(personalData.githubUrl, 'github'),
        icon: <Github className="w-[17px] h-[17px]" strokeWidth={1.9} />,
        iconTint: t.isDark
          ? 'bg-white/12 text-white ring-1 ring-white/15'
          : 'bg-slate-100 text-slate-900 ring-1 ring-slate-200/70'
      });
    }

    if (webRaw) {
      items.push({
        key: 'website',
        label: 'Website',
        handle: extractHandle(webRaw, 'website') || 'Visit site',
        ctaLabel: 'Visit',
        href: normalizeExternalUrl(webRaw),
        icon: <Globe className="w-[17px] h-[17px]" strokeWidth={1.9} />,
        iconTint: t.isDark
          ? 'bg-white/12 text-white ring-1 ring-white/15'
          : 'bg-neutral-100 text-[#111111] ring-1 ring-black/[0.06]'
      });
    }

    return items;
  }, [personalData, igRaw, ttRaw, webRaw, t.isDark]);

  // Spotlight the first social when 3+ accounts exist for editorial Bento hierarchy
  const hasSpotlightSocial = socialCards.length >= 3;
  const spotlightSocial = hasSpotlightSocial ? socialCards[0] : null;
  const gridSocials = hasSpotlightSocial ? socialCards.slice(1) : socialCards;

  // Custom featured links
  const customLinks = useMemo(() => {
    return (personalData?.customLinks || [])
      .map((item) => {
        const href = normalizeExternalUrl(item.url);
        return {
          ...item,
          href,
          displayHost: item.subtitle?.trim() || extractHandle(item.url, 'website')
        };
      })
      .filter((item) => Boolean(item.label?.trim()) && (Boolean(item.href) || isPreview));
  }, [personalData?.customLinks, isPreview]);

  const handleShare = async () => {
    const shareTarget = liveUrl || (typeof window !== 'undefined' ? window.location.href : '');
    if (!shareTarget) return;

    try {
      if (typeof navigator !== 'undefined' && navigator.share && !isPreview) {
        await navigator.share({
          title: fullName,
          text: headline || bio || fullName,
          url: shareTarget
        });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareTarget);
        setSharedRecently(true);
        onActionNotice?.('Personal card link copied.');
        setTimeout(() => setSharedRecently(false), 1800);
      }
    } catch {
      // User cancelled share sheet
    }
  };

  const handleCopyText = async (key: string, value: string, label: string) => {
    if (!navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      onActionNotice?.(`${label} copied.`);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const hasSaveablePhone = Boolean(phone);

  const handleSaveContact = () => {
    if (!hasSaveablePhone) return;
    const nameParts = fullName.split(/\s+/).filter(Boolean);
    const firstNamePart = nameParts[0] || fullName;
    const lastNamePart = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

    const lines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `N:${lastNamePart.replace(/[\r\n;]/g, ' ')};${firstNamePart.replace(/[\r\n;]/g, ' ')};;;`,
      `FN:${fullName.replace(/[\r\n;]/g, ' ')}`
    ];

    if (rawNickname) lines.push(`NICKNAME:${rawNickname.replace(/[\r\n;]/g, ' ')}`);
    if (phone) lines.push(`TEL;TYPE=CELL,VOICE:${phone}`);
    if (publicEmail) lines.push(`EMAIL;TYPE=INTERNET:${publicEmail}`);
    const primaryUrl = normalizeExternalUrl(webRaw) || liveUrl;
    if (primaryUrl) lines.push(`URL:${primaryUrl}`);
    if (location) lines.push(`ADR;TYPE=HOME:;;${location.replace(/[\r\n;]/g, ' ')};;;;`);
    const noteParts = [headline, bio].filter(Boolean).join(' — ');
    if (noteParts) lines.push(`NOTE:${noteParts.replace(/[\r\n;]/g, ' ')}`);
    lines.push('END:VCARD');

    const blob = new Blob([lines.join('\r\n')], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const slug =
      fullName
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

  const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim() || isSending) return;
    setIsSending(true);
    setSendError(null);
    try {
      await onSubmitFeedback({
        rating: 5,
        comment: noteText.trim(),
        customerName: senderName.trim() || undefined,
        customerContact: senderContact.trim() || undefined
      });
      setSentSuccess(true);
      setSenderName('');
      setSenderContact('');
      setNoteText('');
    } catch {
      setSendError('Unable to send right now. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const firstName = (rawNickname.replace(/^@+/, '') || fullName.split(' ')[0] || 'me').trim();

  return (
    <div
      className={`relative flex flex-col min-h-full overflow-hidden transition-colors duration-300 ${t.root}`}
    >
      {status === 'Suspended' && (
        <div className="px-5 py-2 bg-amber-50 border-b border-amber-200/70 text-amber-800 text-[11px] font-medium text-center">
          Account currently suspended
        </div>
      )}

      {/* Expressive Studio Light Hero */}
      <header className="relative px-6 pt-8 pb-6" style={t.auraStyle}>
        {/* Top-Right Share Button */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.92 }}
          onClick={handleShare}
          className={`absolute top-5 right-5 w-10 h-10 rounded-full ring-1 backdrop-blur-md shadow-[0_4px_14px_rgba(0,0,0,0.06)] flex items-center justify-center transition-colors cursor-pointer ${t.shareBtn}`}
          title="Share personal card"
          aria-label="Share personal card"
        >
          {sharedRecently ? (
            <Check className="w-4 h-4 text-emerald-500" strokeWidth={2.2} />
          ) : (
            <Share2 className="w-4 h-4" strokeWidth={1.85} />
          )}
        </motion.button>

        {/* Centered Portrait & Personal Identity */}
        <div className="flex flex-col items-center text-center pt-2">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.34, ease: smoothEase }}
            className={`w-[96px] h-[96px] rounded-full overflow-hidden flex items-center justify-center font-semibold text-[28px] tracking-[-0.03em] ring-[3.5px] ${t.avatarBg} ${t.avatarHalo}`}
          >
            {effectiveAvatarUrl && !avatarError ? (
              <img
                src={effectiveAvatarUrl}
                alt={fullName}
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{monogram}</span>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.05, ease: smoothEase }}
            className="mt-4 max-w-full px-1"
          >
            <h1
              className={`text-[25px] font-semibold tracking-[-0.035em] leading-[1.15] [text-wrap:balance] ${t.textPrimary}`}
            >
              {fullName}
            </h1>

            {(formattedNickname || pronouns || location) && (
              <div
                className={`mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[12.5px] ${t.textMuted}`}
              >
                {formattedNickname && (
                  <span className={`font-medium ${t.textSecondary}`}>{formattedNickname}</span>
                )}
                {formattedNickname && (pronouns || location) && <span aria-hidden="true">·</span>}
                {pronouns && <span>{pronouns}</span>}
                {pronouns && location && <span aria-hidden="true">·</span>}
                {location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 shrink-0 opacity-75" strokeWidth={1.8} />
                    <span>{location}</span>
                  </span>
                )}
              </div>
            )}

            {headline && (
              <p className={`text-[14px] font-medium mt-2.5 leading-snug ${t.textPrimary}`}>
                {headline}
              </p>
            )}
          </motion.div>

          {bio && (
            <p className={`text-[13px] leading-[1.68] mt-3 max-w-[308px] ${t.textSecondary}`}>
              {bio}
            </p>
          )}

          {statusNote && (
            <div
              className={`mt-4 px-4 py-2.5 rounded-2xl ring-1 max-w-[310px] text-[12.5px] leading-snug italic ${t.quoteBg} ${t.textSecondary}`}
            >
              “{statusNote}”
            </div>
          )}

          {interests.length > 0 && (
            <p
              className={`mt-4 text-[12px] font-medium tracking-[-0.005em] leading-relaxed max-w-[308px] ${t.textMuted}`}
            >
              {interests.join(' · ')}
            </p>
          )}
        </div>

        {/* Hero Action: One-Tap Save Contact (.vcf) (only when phone number is set) + Quick Contact Dock */}
        {(hasSaveablePhone || quickActions.length > 0) && (
          <div className="mt-6 space-y-2.5">
            {hasSaveablePhone && (
              <motion.button
                type="button"
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSaveContact}
                className={`w-full min-h-[52px] px-5 py-3 rounded-full text-[13.5px] font-semibold tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${t.primaryCta}`}
              >
                {savedContactRecently ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" strokeWidth={2.4} />
                    <span>Contact Saved</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" strokeWidth={2} />
                    <span>Save Contact</span>
                  </>
                )}
              </motion.button>
            )}

            {quickActions.length > 0 && (
              <div className={`grid ${actionGridClass} gap-2`}>
                {quickActions.map((act) => (
                  <motion.a
                    key={act.key}
                    href={act.href}
                    target={act.external ? '_blank' : undefined}
                    rel={act.external ? 'noreferrer' : undefined}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.95 }}
                    className={`min-h-[60px] px-2 py-2.5 rounded-[19px] ring-1 flex flex-col items-center justify-center gap-1.5 transition-all ${t.surface} ${t.surfaceHover} ${t.surfaceRing} ${t.textPrimary}`}
                  >
                    {act.icon}
                    <span className="text-[11px] font-medium tracking-[-0.01em] whitespace-nowrap">
                      {act.label}
                    </span>
                  </motion.a>
                ))}
              </div>
            )}
          </div>
        )}
      </header>

      {/* Segmented Navigation: Socials & Links | Say hello */}
      <div className="px-6 pb-1">
        <div
          className={`grid grid-cols-2 p-1 rounded-2xl gap-1 ${t.segmentedBg}`}
          role="tablist"
          aria-label="Personal card sections"
        >
          {(
            [
              { key: 'profile', label: 'Socials & Links' },
              { key: 'connect', label: 'Say hello' }
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`relative min-h-[40px] px-2.5 py-2 text-[12.5px] font-medium rounded-xl transition-colors cursor-pointer inline-flex items-center justify-center whitespace-nowrap ${
                  active ? t.textPrimary : t.textMuted
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={isPreview ? 'preview-personal-tab-pill' : 'live-personal-tab-pill'}
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className={`absolute inset-0 rounded-xl ring-1 ${t.segmentedActive}`}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="px-6 py-5 flex-1 flex flex-col">
        <AnimatePresence mode="wait" initial={false}>
          {activeTab === 'profile' ? (
            <motion.div
              key="personal-tab-profile"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: smoothEase }}
              className="space-y-6 flex-1"
            >
              {/* Modern Editorial Bento Social Media Showcase */}
              {socialCards.length > 0 && (
                <section className="space-y-2.5">
                  <div className="flex items-baseline justify-between px-0.5">
                    <h2 className={`text-[13px] font-semibold tracking-[-0.01em] ${t.textPrimary}`}>
                      Socials
                    </h2>
                    <span className={`text-[11px] tabular-nums ${t.textMuted}`}>
                      {socialCards.length} {socialCards.length === 1 ? 'account' : 'accounts'}
                    </span>
                  </div>

                  {/* Featured Spotlight First Social (when 3+ socials) */}
                  {spotlightSocial && (
                    (() => {
                      const isCopyCard = Boolean(spotlightSocial.copyValue);
                      const isCopied = copiedKey === spotlightSocial.key;
                      const spotlightClass = `group w-full p-4 rounded-[24px] ring-1 flex items-center justify-between gap-3.5 text-left transition-all cursor-pointer ${t.featuredSurface} ${t.surfaceRing}`;

                      const content = (
                        <>
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span
                              className={`w-11 h-11 rounded-[15px] flex items-center justify-center shrink-0 ${spotlightSocial.iconTint}`}
                            >
                              {spotlightSocial.icon}
                            </span>
                            <div className="min-w-0">
                              <span
                                className={`block text-[14px] font-semibold tracking-[-0.015em] truncate ${t.textPrimary}`}
                              >
                                {spotlightSocial.label}
                              </span>
                              <span className={`block text-[12px] truncate mt-0.5 ${t.textMuted}`}>
                                {isCopied ? 'Copied username' : spotlightSocial.handle}
                              </span>
                            </div>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 text-[11.5px] font-semibold shrink-0 ${t.textPrimary}`}
                          >
                            <span>{isCopied ? 'Copied' : spotlightSocial.ctaLabel}</span>
                            {isCopyCard ? (
                              isCopied ? (
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="w-3.5 h-3.5 opacity-65" />
                              )
                            ) : (
                              <ArrowUpRight className="w-3.5 h-3.5 opacity-65 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                            )}
                          </span>
                        </>
                      );

                      if (isCopyCard && spotlightSocial.copyValue) {
                        return (
                          <motion.button
                            type="button"
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() =>
                              handleCopyText(
                                spotlightSocial.key,
                                spotlightSocial.copyValue!,
                                spotlightSocial.label
                              )
                            }
                            className={spotlightClass}
                          >
                            {content}
                          </motion.button>
                        );
                      }

                      return (
                        <motion.a
                          href={spotlightSocial.href || '#'}
                          target={spotlightSocial.href ? '_blank' : undefined}
                          rel={spotlightSocial.href ? 'noreferrer' : undefined}
                          onClick={(e) => {
                            if (!spotlightSocial.href) {
                              e.preventDefault();
                              onActionNotice?.(
                                `Add your ${spotlightSocial.label} link in Edit Card.`
                              );
                            }
                          }}
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.98 }}
                          className={spotlightClass}
                        >
                          {content}
                        </motion.a>
                      );
                    })()
                  )}

                  {/* Balanced 2-Column Bento Grid */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {gridSocials.map((social, idx) => {
                      const isLastOdd =
                        gridSocials.length % 2 === 1 && idx === gridSocials.length - 1;
                      const isCopyCard = Boolean(social.copyValue);
                      const isCopied = copiedKey === social.key;

                      const cardClass = `${
                        isLastOdd ? 'col-span-2 min-h-[76px] flex-row items-center' : 'min-h-[104px] flex-col justify-between'
                      } group p-3.5 rounded-[22px] ring-1 flex gap-3 text-left transition-all cursor-pointer ${t.surface} ${t.surfaceHover} ${t.surfaceRing}`;

                      const inner = isLastOdd ? (
                        <>
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <span
                              className={`w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0 ${social.iconTint}`}
                            >
                              {social.icon}
                            </span>
                            <div className="min-w-0">
                              <span
                                className={`block text-[13.5px] font-semibold tracking-[-0.01em] truncate ${t.textPrimary}`}
                              >
                                {social.label}
                              </span>
                              <span className={`block text-[11.5px] truncate mt-0.5 ${t.textMuted}`}>
                                {isCopied ? 'Copied username' : social.handle}
                              </span>
                            </div>
                          </div>
                          {isCopyCard ? (
                            isCopied ? (
                              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                            ) : (
                              <Copy className={`w-3.5 h-3.5 opacity-60 shrink-0 ${t.textMuted}`} />
                            )
                          ) : (
                            <ArrowUpRight
                              className={`w-4 h-4 opacity-55 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 ${t.textMuted}`}
                            />
                          )}
                        </>
                      ) : (
                        <>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0 ${social.iconTint}`}
                            >
                              {social.icon}
                            </span>
                            {isCopyCard ? (
                              isCopied ? (
                                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                              ) : (
                                <Copy
                                  className={`w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity shrink-0 ${t.textMuted}`}
                                />
                              )
                            ) : (
                              <ArrowUpRight
                                className={`w-4 h-4 opacity-55 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 ${t.textMuted}`}
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <span
                              className={`block text-[13.5px] font-semibold tracking-[-0.01em] truncate ${t.textPrimary}`}
                            >
                              {social.label}
                            </span>
                            <span className={`block text-[11.5px] truncate mt-0.5 ${t.textMuted}`}>
                              {isCopied ? 'Copied username' : social.handle}
                            </span>
                          </div>
                        </>
                      );

                      if (isCopyCard && social.copyValue) {
                        return (
                          <motion.button
                            key={social.key}
                            type="button"
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() =>
                              handleCopyText(social.key, social.copyValue!, social.label)
                            }
                            className={cardClass}
                          >
                            {inner}
                          </motion.button>
                        );
                      }

                      return (
                        <motion.a
                          key={social.key}
                          href={social.href || '#'}
                          target={social.href ? '_blank' : undefined}
                          rel={social.href ? 'noreferrer' : undefined}
                          onClick={(e) => {
                            if (!social.href) {
                              e.preventDefault();
                              onActionNotice?.(`Add your ${social.label} link in Edit Card.`);
                            }
                          }}
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.97 }}
                          className={cardClass}
                        >
                          {inner}
                        </motion.a>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Featured Custom Links */}
              {customLinks.length > 0 && (
                <section className="space-y-2.5">
                  <h2 className={`text-[13px] font-semibold tracking-[-0.01em] px-0.5 ${t.textPrimary}`}>
                    Highlights & Links
                  </h2>
                  <div className="space-y-2">
                    {customLinks.map((item) => (
                      <motion.a
                        key={item.id}
                        href={item.href || '#'}
                        target={item.href ? '_blank' : undefined}
                        rel={item.href ? 'noreferrer' : undefined}
                        onClick={(e) => {
                          if (!item.href) {
                            e.preventDefault();
                            onActionNotice?.('Add a valid URL for this link.');
                          }
                        }}
                        whileHover={{ y: -1.5 }}
                        whileTap={{ scale: 0.985 }}
                        className={`group min-h-[60px] px-4 py-3 rounded-[20px] ring-1 flex items-center justify-between gap-3 transition-all ${t.surface} ${t.surfaceHover} ${t.surfaceRing}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-9 h-9 rounded-xl ring-1 flex items-center justify-center shrink-0 ${t.iconWell} ${t.textPrimary}`}
                          >
                            <Link2 className="w-4 h-4" strokeWidth={1.85} />
                          </span>
                          <div className="min-w-0">
                            <span
                              className={`block text-[13.5px] font-semibold tracking-[-0.01em] truncate ${t.textPrimary}`}
                            >
                              {item.label}
                            </span>
                            {item.displayHost && (
                              <span className={`block text-[11.5px] truncate ${t.textMuted}`}>
                                {item.displayHost}
                              </span>
                            )}
                          </div>
                        </div>
                        <ArrowUpRight
                          className={`w-4 h-4 opacity-55 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 ${t.textMuted}`}
                        />
                      </motion.a>
                    ))}
                  </div>
                </section>
              )}

              {/* Direct Contact Info (Tap to Copy) */}
              {(phone || publicEmail) && (
                <section className="space-y-2.5">
                  <h2 className={`text-[13px] font-semibold tracking-[-0.01em] px-0.5 ${t.textPrimary}`}>
                    Direct contact
                  </h2>
                  <div
                    className={`rounded-[22px] ring-1 px-3.5 divide-y ${t.surface} ${t.surfaceRing} ${
                      t.isDark ? 'divide-white/[0.06]' : 'divide-black/[0.05]'
                    }`}
                  >
                    {phone && (
                      <div className="min-h-[56px] py-2.5 flex items-center justify-between gap-3">
                        <a
                          href={`tel:${phone}`}
                          className="flex items-center gap-3 min-w-0 flex-1"
                        >
                          <span
                            className={`w-9 h-9 rounded-xl ring-1 flex items-center justify-center shrink-0 ${t.iconWell} ${t.textSecondary}`}
                          >
                            <Phone className="w-4 h-4" strokeWidth={1.8} />
                          </span>
                          <span className="min-w-0">
                            <span className={`block text-[11px] ${t.textMuted}`}>Phone</span>
                            <span
                              className={`block text-[13px] font-medium tabular-nums truncate ${t.textPrimary}`}
                            >
                              {phone}
                            </span>
                          </span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopyText('phone', phone, 'Phone number')}
                          className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${t.textMuted}`}
                          aria-label="Copy phone"
                        >
                          {copiedKey === 'phone' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    )}

                    {publicEmail && (
                      <div className="min-h-[56px] py-2.5 flex items-center justify-between gap-3">
                        <a
                          href={`mailto:${publicEmail}`}
                          className="flex items-center gap-3 min-w-0 flex-1"
                        >
                          <span
                            className={`w-9 h-9 rounded-xl ring-1 flex items-center justify-center shrink-0 ${t.iconWell} ${t.textSecondary}`}
                          >
                            <Mail className="w-4 h-4" strokeWidth={1.8} />
                          </span>
                          <span className="min-w-0">
                            <span className={`block text-[11px] ${t.textMuted}`}>Email</span>
                            <span className={`block text-[13px] font-medium truncate ${t.textPrimary}`}>
                              {publicEmail}
                            </span>
                          </span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopyText('email', publicEmail, 'Email')}
                          className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${t.textMuted}`}
                          aria-label="Copy email"
                        >
                          {copiedKey === 'email' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Inviting Preview Empty State when No Socials Added Yet */}
              {socialCards.length === 0 && customLinks.length === 0 && isPreview && (
                <div
                  className={`rounded-[24px] ring-1 px-5 py-7 text-center space-y-3 ${t.surface} ${t.surfaceRing}`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <span
                      className={`w-9 h-9 rounded-xl ring-1 flex items-center justify-center ${t.iconWell} ${t.textSecondary}`}
                    >
                      <Instagram className="w-4 h-4" strokeWidth={1.8} />
                    </span>
                    <span
                      className={`w-9 h-9 rounded-xl ring-1 flex items-center justify-center ${t.iconWell} ${t.textSecondary}`}
                    >
                      <TikTokIcon />
                    </span>
                    <span
                      className={`w-9 h-9 rounded-xl ring-1 flex items-center justify-center ${t.iconWell} ${t.textSecondary}`}
                    >
                      <Music2 className="w-4 h-4" strokeWidth={1.8} />
                    </span>
                    <span
                      className={`w-9 h-9 rounded-xl ring-1 flex items-center justify-center ${t.iconWell} ${t.textSecondary}`}
                    >
                      <Youtube className="w-4 h-4" strokeWidth={1.8} />
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className={`text-[13.5px] font-semibold ${t.textPrimary}`}>
                      Showcase your socials here
                    </p>
                    <p className={`text-[12px] leading-relaxed max-w-[250px] mx-auto ${t.textMuted}`}>
                      Open Edit Card → Contact & Links to add your Instagram, TikTok, Facebook,
                      Spotify, or Discord.
                    </p>
                  </div>
                </div>
              )}

              {/* Say Hello / Drop Your Contact Prompt */}
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => setActiveTab('connect')}
                className={`group w-full p-4 rounded-[22px] ring-1 flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${t.surface} ${t.surfaceHover} ${t.surfaceRing}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-xl ring-1 flex items-center justify-center shrink-0 ${t.iconWell} ${t.textPrimary}`}
                  >
                    <Send className="w-4 h-4" strokeWidth={1.85} />
                  </span>
                  <div className="min-w-0">
                    <p className={`text-[13px] font-semibold tracking-[-0.01em] ${t.textPrimary}`}>
                      Leave a note for {firstName}
                    </p>
                    <p className={`text-[11.5px] mt-0.5 truncate ${t.textMuted}`}>
                      Share your socials, number, or say hi
                    </p>
                  </div>
                </div>
                <ChevronRight
                  className={`w-4 h-4 opacity-55 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0 ${t.textMuted}`}
                />
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key="personal-tab-connect"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: smoothEase }}
              className="flex-1"
            >
              {sentSuccess ? (
                <div className="py-10 px-4 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/15 ring-1 ring-emerald-500/30 flex items-center justify-center mx-auto">
                    <Check className="w-5 h-5 text-emerald-500" strokeWidth={2.2} />
                  </div>
                  <div className="space-y-1">
                    <h2 className={`text-base font-semibold ${t.textPrimary}`}>Note sent</h2>
                    <p className={`text-xs max-w-[240px] mx-auto leading-relaxed ${t.textMuted}`}>
                      Your message was shared directly with {fullName}.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSentSuccess(false)}
                    className={`mt-2 px-4 py-2 text-xs font-medium rounded-full transition-colors cursor-pointer ${t.surface} ${t.surfaceHover} ${t.textPrimary}`}
                  >
                    Send another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleNoteSubmit} className="space-y-4">
                  <div>
                    <h2 className={`text-[15px] font-semibold tracking-[-0.015em] ${t.textPrimary}`}>
                      Say hello to {firstName}
                    </h2>
                    <p className={`text-xs mt-0.5 ${t.textMuted}`}>
                      Drop your handle, number, or a quick note to stay connected.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Your name or nickname"
                      maxLength={80}
                      className={`w-full px-3.5 py-2.5 border border-transparent rounded-2xl text-[13px] focus:outline-none transition-all ${t.input}`}
                    />
                    <input
                      type="text"
                      value={senderContact}
                      onChange={(e) => setSenderContact(e.target.value)}
                      placeholder="Your IG handle, phone, or email"
                      maxLength={80}
                      className={`w-full px-3.5 py-2.5 border border-transparent rounded-2xl text-[13px] focus:outline-none transition-all ${t.input}`}
                    />
                    <textarea
                      rows={3}
                      required
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Say hi or mention where we met..."
                      maxLength={600}
                      className={`w-full px-3.5 py-2.5 border border-transparent rounded-2xl text-[13px] focus:outline-none transition-all resize-none ${t.input}`}
                    />
                  </div>

                  {sendError && <p className="text-xs text-red-500">{sendError}</p>}

                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.98 }}
                    disabled={isSending || !noteText.trim()}
                    className={`w-full min-h-[48px] px-5 py-2.5 disabled:opacity-45 text-xs font-semibold rounded-full inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${t.primaryCta}`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSending ? 'Sending...' : 'Send note'}</span>
                  </motion.button>
                </form>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtle Footer */}
        <footer className={`mt-8 pt-4 border-t flex items-center justify-center ${t.divider}`}>
          <span className={`text-[11px] font-medium tracking-tight ${t.textMuted}`}>TapLink</span>
        </footer>
      </div>
    </div>
  );
};
