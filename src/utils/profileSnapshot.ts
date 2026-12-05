import { BusinessOwner, CardType, PersonalProfileData } from '../types';

export interface ProfileDraftParams {
  cardType: CardType;
  businessName: string;
  tagline: string;
  category: string;
  logoUrl: string;
  googleReviewUrl: string;
  facebookReviewUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  viberNumber: string;
  whatsappNumber: string;
  websiteUrl: string;
  enabledButtons: {
    googleReview?: boolean;
    facebookReview?: boolean;
    instagram?: boolean;
    tiktok?: boolean;
    viber?: boolean;
    whatsapp?: boolean;
    website?: boolean;
  };
  quickContacts: {
    phone?: string;
    messengerUrl?: string;
    directionsUrl?: string;
  };
  businessHours: {
    enabled?: boolean;
    monday?: string;
    tuesday?: string;
    wednesday?: string;
    thursday?: string;
    friday?: string;
    saturday?: string;
    sunday?: string;
  };
  displayMode: string;
  personalData?: PersonalProfileData;
}

const normalizePersonalData = (p?: PersonalProfileData) => ({
  theme: p?.theme || 'minimal',
  photoUrl: (p?.photoUrl || '').trim(),
  fullName: (p?.fullName || '').trim(),
  nickname: (p?.nickname || '').trim(),
  headline: (p?.headline || '').trim(),
  statusNote: (p?.statusNote || '').trim(),
  interests: (p?.interests || []).map((t) => t.trim()).filter(Boolean),
  jobTitle: (p?.jobTitle || '').trim(),
  company: (p?.company || '').trim(),
  location: (p?.location || '').trim(),
  bio: (p?.bio || '').trim(),
  phone: (p?.phone || '').trim(),
  email: (p?.email || '').trim(),
  pronouns: (p?.pronouns || '').trim(),
  whatsappNumber: (p?.whatsappNumber || '').trim(),
  viberNumber: (p?.viberNumber || '').trim(),
  messengerUrl: (p?.messengerUrl || '').trim(),
  instagramUrl: (p?.instagramUrl || '').trim(),
  tiktokUrl: (p?.tiktokUrl || '').trim(),
  facebookUrl: (p?.facebookUrl || '').trim(),
  threadsUrl: (p?.threadsUrl || '').trim(),
  xUrl: (p?.xUrl || '').trim(),
  youtubeUrl: (p?.youtubeUrl || '').trim(),
  spotifyUrl: (p?.spotifyUrl || '').trim(),
  telegramUrl: (p?.telegramUrl || '').trim(),
  discordHandle: (p?.discordHandle || '').trim(),
  snapchatUrl: (p?.snapchatUrl || '').trim(),
  linkedinUrl: (p?.linkedinUrl || '').trim(),
  githubUrl: (p?.githubUrl || '').trim(),
  portfolioUrl: (p?.portfolioUrl || '').trim(),
  customLinks: (p?.customLinks || []).map((l) => ({
    id: l.id,
    label: (l.label || '').trim(),
    url: (l.url || '').trim(),
    subtitle: (l.subtitle || '').trim()
  }))
});

export const getProfileSnapshot = (params: ProfileDraftParams) => ({
  cardType: params.cardType || 'business',
  businessName: (params.businessName || '').trim(),
  tagline: (params.tagline || '').trim(),
  category: (params.category || '').trim(),
  logoUrl: (params.logoUrl || '').trim(),
  googleReviewUrl: (params.googleReviewUrl || '').trim(),
  facebookReviewUrl: (params.facebookReviewUrl || '').trim(),
  instagramUrl: (params.instagramUrl || '').trim(),
  tiktokUrl: (params.tiktokUrl || '').trim(),
  viberNumber: (params.viberNumber || '').trim(),
  whatsappNumber: (params.whatsappNumber || '').trim(),
  websiteUrl: (params.websiteUrl || '').trim(),
  enabledButtons: {
    googleReview: Boolean(params.enabledButtons?.googleReview),
    facebookReview: Boolean(params.enabledButtons?.facebookReview),
    instagram: Boolean(params.enabledButtons?.instagram),
    tiktok: Boolean(params.enabledButtons?.tiktok),
    viber: Boolean(params.enabledButtons?.viber),
    whatsapp: Boolean(params.enabledButtons?.whatsapp),
    website: Boolean(params.enabledButtons?.website)
  },
  quickContacts: {
    phone: (params.quickContacts?.phone || '').trim(),
    messengerUrl: (params.quickContacts?.messengerUrl || '').trim(),
    directionsUrl: (params.quickContacts?.directionsUrl || '').trim()
  },
  businessHours: {
    enabled: params.businessHours?.enabled !== false,
    monday: (params.businessHours?.monday || '').trim(),
    tuesday: (params.businessHours?.tuesday || '').trim(),
    wednesday: (params.businessHours?.wednesday || '').trim(),
    thursday: (params.businessHours?.thursday || '').trim(),
    friday: (params.businessHours?.friday || '').trim(),
    saturday: (params.businessHours?.saturday || '').trim(),
    sunday: (params.businessHours?.sunday || '').trim()
  },
  displayMode: params.displayMode || 'menu',
  personalData: normalizePersonalData(params.personalData)
});

export const getOwnerSnapshot = (o: BusinessOwner) => {
  const pkg2 = o.package2Data;
  const initialMode = pkg2?.displayMode || (pkg2?.sectionTitle === 'Services' ? 'services' : 'menu');
  const qc = pkg2?.quickContacts || { phone: '', messengerUrl: '', directionsUrl: '' };
  const bh = pkg2?.businessHours || {
    enabled: true,
    monday: '09:00 AM - 08:00 PM',
    tuesday: '09:00 AM - 08:00 PM',
    wednesday: '09:00 AM - 08:00 PM',
    thursday: '09:00 AM - 08:00 PM',
    friday: '09:00 AM - 09:00 PM',
    saturday: '09:00 AM - 09:00 PM',
    sunday: 'Closed'
  };
  return getProfileSnapshot({
    cardType: o.cardType || 'business',
    businessName: o.businessName,
    tagline: o.tagline,
    category: o.category,
    logoUrl: o.logoUrl || '',
    googleReviewUrl: o.socialLinks.googleReviewUrl,
    facebookReviewUrl: o.socialLinks.facebookReviewUrl,
    instagramUrl: o.socialLinks.instagramUrl || '',
    tiktokUrl: o.socialLinks.tiktokUrl || '',
    viberNumber: o.socialLinks.viberNumber || '',
    whatsappNumber: o.socialLinks.whatsappNumber || '',
    websiteUrl: o.socialLinks.websiteUrl || '',
    enabledButtons: o.enabledButtons,
    quickContacts: qc,
    businessHours: bh,
    displayMode: initialMode,
    personalData: o.personalData
  });
};
