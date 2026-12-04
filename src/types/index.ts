export type PackageType = 'Package 1' | 'Package 2' | 'Package 3';

export type AccountStatus = 'Active' | 'Suspended';

export type NfcCardStatus = 'Active' | 'Unassigned' | 'Blocked';

export interface SocialLinks {
  googleReviewUrl: string;
  facebookReviewUrl: string;
  instagramUrl?: string;
  tiktokUrl?: string;
  viberNumber?: string;
  whatsappNumber?: string;
  websiteUrl?: string;
}

export interface EnabledButtons {
  googleReview: boolean;
  facebookReview: boolean;
  instagram: boolean;
  tiktok: boolean;
  viber: boolean;
  whatsapp: boolean;
  website: boolean;
}

export interface AnalyticsTrend {
  date: string;
  profileViews: number;
  linkClicks: number;
}

export interface BusinessAnalytics {
  profileViews: number;
  qrScans: number;
  nfcTaps: number;
  linkClicks: {
    googleReview: number;
    facebookReview: number;
    instagram: number;
    tiktok: number;
    viber: number;
    whatsapp: number;
    website: number;
  };
  trend7d: AnalyticsTrend[];
}

export interface MenuItem {
  id: string;
  name: string;
  price?: string;
  description: string;
  photoUrl: string;
  category: string;
  type: 'menu' | 'service';
  isFeatured: boolean;
  isAvailable: boolean;
}

export interface MenuCategory {
  id: string;
  name: string;
  type: 'menu' | 'service';
}

export interface BusinessHours {
  monday?: string;
  tuesday?: string;
  wednesday?: string;
  thursday?: string;
  friday?: string;
  saturday?: string;
  sunday?: string;
  enabled: boolean;
}

export interface QuickContacts {
  phone?: string;
  messengerUrl?: string;
  directionsUrl?: string;
}

export interface Package2Analytics {
  sectionViews: number;
  itemViews: Record<string, number>;
}

export interface Package2Data {
  displayMode: 'menu' | 'services' | 'both';
  sectionTitle?: 'Menu' | 'Services';
  categories: MenuCategory[];
  items: MenuItem[];
  businessHours: BusinessHours;
  quickContacts: QuickContacts;
  lastUpdatedAt?: string;
  analytics: Package2Analytics;
}

export interface BusinessOwner {
  id: string;
  uid?: string; // Firebase Auth UID if linked
  name: string; // Pangalan ng May-ari
  email: string; // App account email
  businessName: string; // Pangalan ng Negosyo
  category: string;
  tagline: string;
  logoUrl: string;
  package: PackageType;
  status: AccountStatus;
  signupDate: string; // YYYY-MM-DD
  socialLinks: SocialLinks;
  enabledButtons: EnabledButtons;
  assignedCardIds: string[];
  analytics: BusinessAnalytics;
  package2Data?: Package2Data;
  suspensionReason?: string;
}

export type NfcWriteStatus = 'Blank' | 'Pending Write' | 'Written';

export interface NfcCard {
  id: string;
  uid: string;
  model: 'Matte Black PVC' | 'Eco Bamboo' | 'Epoxy Metal' | 'Glossy Hybrid';
  assignedOwnerId: string | null;
  ownerUid?: string | null;
  assignedBusinessName: string | null;
  programmedUrl?: string;
  programmedAt?: string;
  writeStatus?: NfcWriteStatus;
  tapCount: number;
  qrScanCount: number;
  status: NfcCardStatus;
  assignedDate: string;
  lastTappedDate?: string;
}

export interface PublicLandingPage {
  cardId: string;
  ownerId: string;
  businessName: string;
  category: string;
  tagline: string;
  logoUrl: string;
  package: PackageType;
  status: AccountStatus;
  socialLinks: SocialLinks;
  enabledButtons: EnabledButtons;
  package2Data?: Package2Data;
  updatedAt: string;
}

export interface PrivateFeedback {
  id: string;
  ownerId: string;
  businessName: string;
  customerName?: string;
  customerContact?: string;
  rating: number; // 1-5
  comment: string;
  createdAt: string;
  channel: 'NFC Tap' | 'QR Code';
}

export type UserRole = 'superadmin' | 'business_owner';

export type AuthAccessState =
  | 'loading'
  | 'unauthenticated'
  | 'authorized_superadmin'
  | 'authorized_business_owner'
  | 'superadmin_locked'
  | 'owner_not_registered'
  | 'owner_suspended'
  | 'email_unverified';

export interface AuthUser {
  id: string;
  uid: string;
  name: string;
  email: string;
  photoURL?: string;
  role: UserRole;
  businessOwnerId?: string;
  avatarText?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoDataUrl: string;
  role: UserRole;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderUid: string;
  senderRole: UserRole;
  senderName: string;
  text: string;
  createdAt: string;
  read?: boolean;
}

export interface ChatThread {
  id: string;
  ownerId: string;
  businessName: string;
  ownerEmail: string;
  lastMessageText?: string;
  lastMessageAt?: string;
  unreadBySuperadmin?: boolean;
  unreadByOwner?: boolean;
  updatedAt: string;
}

export type NavTab = 'owners' | 'nfc-cards' | 'messages' | 'settings';

export type AdminNavTab = 'admin-profile' | 'admin-preview' | 'admin-analytics' | 'admin-feedback' | 'admin-packages' | 'admin-messages';
