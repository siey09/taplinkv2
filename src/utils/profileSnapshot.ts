import { BusinessOwner, Package2Data } from '../types';

export interface ProfileDraftParams {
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
}

export const getProfileSnapshot = (params: ProfileDraftParams) => ({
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
  displayMode: params.displayMode || 'menu'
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
    displayMode: initialMode
  });
};
