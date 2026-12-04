import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  BusinessOwner,
  NfcCard,
  PrivateFeedback,
  PackageType,
  AccountStatus,
  NavTab,
  UserRole,
  AdminNavTab,
  AuthUser,
  AuthAccessState,
  UserProfile,
  PublicLandingPage
} from '../types';
import { buildTapLinkCardUrl } from '../utils/webNfc';
import {
  auth,
  db,
  googleProvider,
  isFirebaseConfigured
} from '../firebase/config';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as fbSignOut,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  User
} from 'firebase/auth';
import { collection, doc, getDoc, getDocs, setDoc, updateDoc, query, where } from 'firebase/firestore';

export const SUPERADMIN_EMAIL = 'sieyiphone07@gmail.com';

export const formatFirebaseAuthError = (error: any): string | null => {
  const code = error?.code as string | undefined;
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return null;
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in window. Please allow popups for this site and try again.';
    case 'auth/network-request-failed':
      return 'Network connection failed. Please check your internet connection and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not yet authorized for Google Sign-In. Please contact the TapLink administrator.';
    case 'auth/too-many-requests':
      return 'Too many sign-in attempts. Please wait a moment and try again.';
    case 'auth/user-disabled':
      return 'This Google account has been disabled. Please contact TapLink support.';
    case 'auth/operation-not-allowed':
      return 'Google Sign-In is currently disabled for this workspace. Please contact TapLink support.';
    case 'auth/internal-error':
      return 'Google Sign-In encountered a temporary error. Please try again.';
    default:
      return 'Unable to complete Google sign-in right now. Please try again.';
  }
};

const cleanUndefined = (obj: any): any => {
  if (obj === null || obj === undefined) {
    return undefined;
  }
  if (Array.isArray(obj)) {
    return obj
      .map((item) => cleanUndefined(item))
      .filter((item) => item !== undefined);
  }
  if (typeof obj === 'object') {
    if (obj instanceof Date) return obj;
    const cleaned: Record<string, any> = {};
    for (const key of Object.keys(obj)) {
      const val = cleanUndefined(obj[key]);
      if (val !== undefined) {
        cleaned[key] = val;
      }
    }
    return cleaned;
  }
  return obj;
};


interface ToastState {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

interface AppContextType {
  // Live State
  businessOwners: BusinessOwner[];
  nfcCards: NfcCard[];
  feedbackList: PrivateFeedback[];

  // Authentication & Session
  currentUser: AuthUser | null;
  userProfile: UserProfile | null;
  firebaseUser: User | null;
  authAccessState: AuthAccessState;
  authError: string | null;
  clearAuthError: () => void;
  isFirebaseConfigured: boolean;
  signInWithGoogle: (options?: {
    rememberDevice?: boolean;
    preferredPortal?: 'owner' | 'superadmin';
  }) => Promise<void>;
  switchGoogleAccount: () => Promise<void>;
  recheckAccess: () => Promise<void>;
  isRecheckingAccess: boolean;
  suspendedOwnerInfo: { businessName: string; email: string; reason?: string } | null;
  lastLogoutNotice: string | null;
  dismissLogoutNotice: () => void;
  logout: () => Promise<void>;
  isProfileModalOpen: boolean;
  setIsProfileModalOpen: (open: boolean) => void;
  updateUserProfile: (updates: { displayName?: string; photoDataUrl?: string }) => Promise<void>;

  // Role & Navigation
  currentRole: UserRole;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  activeAdminTab: AdminNavTab;
  setActiveAdminTab: (tab: AdminNavTab) => void;
  hasUnsavedProfileChanges: boolean;
  setHasUnsavedProfileChanges: (val: boolean) => void;
  isUnsavedModalOpen: boolean;
  pendingAdminTab: AdminNavTab | null;
  requestAdminTabNavigation: (tab: AdminNavTab) => void;
  confirmDiscardAndNavigate: () => void;
  cancelAdminTabNavigation: () => void;
  currentAdminOwnerId: string;
  currentAdminBusinessOwner: BusinessOwner | undefined;

  // Modals & Drawers
  selectedOwner: BusinessOwner | null;
  setSelectedOwner: (owner: BusinessOwner | null) => void;
  changePackageOwner: BusinessOwner | null;
  setChangePackageOwner: (owner: BusinessOwner | null) => void;
  landingPreviewOwner: BusinessOwner | null;
  setLandingPreviewOwner: (owner: BusinessOwner | null) => void;
  assignCardTarget: NfcCard | null;
  setAssignCardTarget: (card: NfcCard | null) => void;
  isAddOwnerModalOpen: boolean;
  setIsAddOwnerModalOpen: (open: boolean) => void;
  isAddCardModalOpen: boolean;
  setIsAddCardModalOpen: (open: boolean) => void;

  // Notifications
  toasts: ToastState[];
  addToast: (message: string, type?: 'success' | 'info' | 'warning') => void;
  removeToast: (id: string) => void;

  // Real Platform Operations
  createBusinessOwner: (ownerData: {
    name: string;
    email: string;
    businessName: string;
    category: string;
    tagline: string;
    package: PackageType;
  }) => Promise<void>;
  changePackage: (ownerId: string, newPackage: PackageType, reason?: string) => Promise<void>;
  toggleOwnerStatus: (ownerId: string, newStatus: AccountStatus, reason?: string) => Promise<void>;
  createNfcCard: (cardData: {
    id: string;
    uid: string;
    model: 'Matte Black PVC' | 'Eco Bamboo' | 'Epoxy Metal' | 'Glossy Hybrid';
    assignedOwnerId?: string | null;
    programmedUrl?: string;
    writtenToChip?: boolean;
  }) => Promise<NfcCard>;
  assignCardToOwner: (
    cardId: string,
    ownerId: string,
    options?: { programmedUrl?: string; writtenToChip?: boolean }
  ) => Promise<void>;
  markCardProgrammed: (cardId: string, programmedUrl: string) => Promise<void>;
  updateBusinessOwnerProfile: (ownerId: string, updates: Partial<BusinessOwner>) => Promise<void>;
  submitCustomerFeedback: (
    ownerId: string,
    rating: number,
    comment: string,
    customerName?: string,
    customerContact?: string,
    channel?: 'NFC Tap' | 'QR Code'
  ) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_PREFIX = 'taplink_live_';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [businessOwners, setBusinessOwners] = useState<BusinessOwner[]>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}owners`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const seen = new Set<string>();
          const deduped: BusinessOwner[] = [];
          for (const owner of parsed) {
            const emailKey = (owner.email || owner.id || '').trim().toLowerCase();
            if (emailKey && !seen.has(emailKey)) {
              seen.add(emailKey);
              deduped.push(owner);
            }
          }
          return deduped;
        }
      }
      return [];
    } catch {
      return [];
    }
  });

  const [nfcCards, setNfcCards] = useState<NfcCard[]>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}cards`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [feedbackList, setFeedbackList] = useState<PrivateFeedback[]>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}feedback`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [authAccessState, setAuthAccessState] = useState<AuthAccessState>(() =>
    isFirebaseConfigured ? 'loading' : 'unauthenticated'
  );
  const [authError, setAuthError] = useState<string | null>(null);
  const [isRecheckingAccess, setIsRecheckingAccess] = useState(false);
  const [suspendedOwnerInfo, setSuspendedOwnerInfo] = useState<{
    businessName: string;
    email: string;
    reason?: string;
  } | null>(null);
  const [lastLogoutNotice, setLastLogoutNotice] = useState<string | null>(null);
  const [currentRole, setCurrentRole] = useState<UserRole>('superadmin');
  const [activeTab, setActiveTab] = useState<NavTab>('owners');
  const [activeAdminTab, setActiveAdminTab] = useState<AdminNavTab>('admin-analytics');
  const [hasUnsavedProfileChanges, setHasUnsavedProfileChanges] = useState(false);
  const [isUnsavedModalOpen, setIsUnsavedModalOpen] = useState(false);
  const [pendingAdminTab, setPendingAdminTab] = useState<AdminNavTab | null>(null);
  const [currentAdminOwnerId, setCurrentAdminOwnerId] = useState<string>('');
  const preferredPortalRef = React.useRef<'owner' | 'superadmin' | null>(null);
  const authEvalIdRef = React.useRef(0);

  const requestAdminTabNavigation = (tab: AdminNavTab) => {
    if (activeAdminTab === 'admin-profile' && tab !== 'admin-profile' && hasUnsavedProfileChanges) {
      setPendingAdminTab(tab);
      setIsUnsavedModalOpen(true);
    } else {
      setActiveAdminTab(tab);
    }
  };

  const confirmDiscardAndNavigate = () => {
    setHasUnsavedProfileChanges(false);
    if (pendingAdminTab) {
      setActiveAdminTab(pendingAdminTab);
    }
    setIsUnsavedModalOpen(false);
    setPendingAdminTab(null);
  };

  const cancelAdminTabNavigation = () => {
    setIsUnsavedModalOpen(false);
    setPendingAdminTab(null);
  };

  // Modals & Drawers
  const [selectedOwner, setSelectedOwner] = useState<BusinessOwner | null>(null);
  const [changePackageOwner, setChangePackageOwner] = useState<BusinessOwner | null>(null);
  const [landingPreviewOwner, setLandingPreviewOwner] = useState<BusinessOwner | null>(null);
  const [assignCardTarget, setAssignCardTarget] = useState<NfcCard | null>(null);
  const [isAddOwnerModalOpen, setIsAddOwnerModalOpen] = useState(false);
  const [isAddCardModalOpen, setIsAddCardModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastState[]>([]);

  // Sync state to local storage cache only when authenticated
  useEffect(() => {
    if (
      authAccessState !== 'authorized_superadmin' &&
      authAccessState !== 'authorized_business_owner'
    ) {
      return;
    }
    try {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}owners`, JSON.stringify(businessOwners));
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}cards`, JSON.stringify(nfcCards));
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}feedback`, JSON.stringify(feedbackList));
    } catch (e) {
      console.warn('Local storage cache update failed:', e);
    }
  }, [businessOwners, nfcCards, feedbackList, authAccessState]);

  // Keep selectedOwner in sync
  useEffect(() => {
    if (selectedOwner) {
      const updated = businessOwners.find((o) => o.id === selectedOwner.id);
      if (updated) setSelectedOwner(updated);
    }
  }, [businessOwners]);

  const businessOwnersRef = React.useRef(businessOwners);
  useEffect(() => {
    businessOwnersRef.current = businessOwners;
  }, [businessOwners]);

  const loadOrCreateProfile = React.useCallback(
    async (
      uid: string,
      email: string,
      defaultName: string,
      role: UserRole,
      defaultPhoto?: string
    ) => {
      let profile: UserProfile | null = null;
      if (db) {
        try {
          const snap = await getDoc(doc(db, 'users', uid));
          if (snap.exists()) {
            profile = snap.data() as UserProfile;
          } else {
            profile = {
              uid,
              email,
              displayName: defaultName,
              photoDataUrl: defaultPhoto || '',
              role,
              updatedAt: new Date().toISOString()
            };
            await setDoc(doc(db, 'users', uid), profile);
          }
        } catch (err) {
          console.warn('Profile load/create error:', err);
        }
      }
      if (!profile) {
        profile = {
          uid,
          email,
          displayName: defaultName,
          photoDataUrl: defaultPhoto || '',
          role,
          updatedAt: new Date().toISOString()
        };
      }
      setUserProfile(profile);
      return profile;
    },
    []
  );

  const resolveUserAccess = React.useCallback(
    async (user: User | null, options?: { showWelcomeToast?: boolean }) => {
      const evalId = ++authEvalIdRef.current;
      const isStale = () => evalId !== authEvalIdRef.current;

      setFirebaseUser(user);
      setAuthError(null);

      if (!user) {
        setCurrentUser(null);
        setUserProfile(null);
        setSuspendedOwnerInfo(null);
        setCurrentAdminOwnerId('');
        setAuthAccessState('unauthenticated');
        return;
      }

      setLastLogoutNotice(null);
      setAuthAccessState((prev) =>
        prev === 'authorized_superadmin' || prev === 'authorized_business_owner' ? prev : 'loading'
      );

      // 1. Enforce verified email
      if (!user.emailVerified) {
        setSuspendedOwnerInfo(null);
        setAuthAccessState('email_unverified');
        return;
      }

      const email = user.email?.trim().toLowerCase() || '';

      // 2. Superadmin verification: sieyiphone07@gmail.com
      if (email === SUPERADMIN_EMAIL.toLowerCase()) {
        try {
          const tokenResult = await user.getIdTokenResult(true);
          if (isStale()) return;

          const hasServerClaim = Boolean(
            tokenResult.claims.admin === true ||
              tokenResult.claims.role === 'superadmin' ||
              tokenResult.claims.superadmin === true
          );

          let hasAdminDoc = false;
          let firestoreVerifiedSuperadmin = false;
          let liveOwners: BusinessOwner[] | null = null;

          if (db) {
            try {
              const adminSnap = await getDoc(doc(db, 'admins', user.uid));
              if (adminSnap.exists()) {
                const data = adminSnap.data();
                if (
                  data.uid === user.uid &&
                  data.role === 'superadmin' &&
                  data.email?.trim().toLowerCase() === email
                ) {
                  hasAdminDoc = true;
                }
              }
            } catch (err) {
              console.warn('Admin doc check error:', err);
            }

            // Verify real server-side Firestore isSuperadmin() rule via list query on business_owners
            try {
              const ownersSnap = await getDocs(collection(db, 'business_owners'));
              firestoreVerifiedSuperadmin = true;
              const seen = new Set<string>();
              const hydrated: BusinessOwner[] = [];
              ownersSnap.forEach((docSnap) => {
                const data = docSnap.data() as BusinessOwner;
                const key = (data.email || docSnap.id || '').trim().toLowerCase();
                if (key && !seen.has(key)) {
                  seen.add(key);
                  hydrated.push({ ...data, id: docSnap.id });
                }
              });
              liveOwners = hydrated;
            } catch (err) {
              console.warn('Superadmin Firestore verification error:', err);
            }
          }

          if (isStale()) return;

          if (hasServerClaim || hasAdminDoc || firestoreVerifiedSuperadmin) {
            if (liveOwners) {
              setBusinessOwners(liveOwners);
            }

            // Hydrate NFC cards and feedback for Superadmin
            if (db) {
              try {
                const [cardsSnap, feedbackSnap] = await Promise.all([
                  getDocs(collection(db, 'nfc_cards')),
                  getDocs(collection(db, 'feedbacks'))
                ]);
                if (!isStale()) {
                  const loadedCards: NfcCard[] = [];
                  cardsSnap.forEach((d) => loadedCards.push({ ...(d.data() as NfcCard), id: d.id }));
                  setNfcCards(loadedCards);

                  const loadedFeedback: PrivateFeedback[] = [];
                  feedbackSnap.forEach((d) =>
                    loadedFeedback.push({ ...(d.data() as PrivateFeedback), id: d.id })
                  );
                  setFeedbackList(loadedFeedback);
                }
              } catch (err) {
                console.warn('Superadmin collection hydration warning:', err);
              }
            }

            const defaultName = user.displayName || 'Superadmin';
            const profile = await loadOrCreateProfile(
              user.uid,
              user.email || SUPERADMIN_EMAIL,
              defaultName,
              'superadmin',
              user.photoURL || undefined
            );
            if (isStale()) return;

            const superadminUser: AuthUser = {
              id: user.uid,
              uid: user.uid,
              name: profile.displayName || defaultName,
              email: user.email || SUPERADMIN_EMAIL,
              role: 'superadmin',
              photoURL: profile.photoDataUrl || user.photoURL || undefined,
              avatarText: 'SA'
            };
            setCurrentUser(superadminUser);
            setCurrentRole('superadmin');
            setSuspendedOwnerInfo(null);
            setAuthAccessState('authorized_superadmin');

            if (preferredPortalRef.current === 'owner') {
              addToast('Signed in to TapLink Admin console.', 'info');
            } else if (options?.showWelcomeToast) {
              addToast(`Welcome back, ${superadminUser.name}.`, 'success');
            }
            preferredPortalRef.current = null;
          } else {
            setSuspendedOwnerInfo(null);
            setAuthAccessState('superadmin_locked');
          }
        } catch (err: any) {
          console.error('Error verifying Superadmin access:', err);
          if (!isStale()) {
            setSuspendedOwnerInfo(null);
            setAuthAccessState('superadmin_locked');
          }
        }
        return;
      }

      // 3. Business Owner check: verify authorized owner record in Firestore
      let matchedOwner: BusinessOwner | undefined = undefined;

      if (db) {
        try {
          const docRef = doc(db, 'business_owners', email);
          const snap = await getDoc(docRef);
          if (isStale()) return;

          if (snap.exists()) {
            const docData = snap.data() as BusinessOwner;
            matchedOwner = { ...docData, id: snap.id };
          }
        } catch (err) {
          console.warn('Firestore owner getDoc error:', err);
        }
      }

      if (!matchedOwner) {
        matchedOwner = businessOwnersRef.current.find(
          (o) => o.email.trim().toLowerCase() === email
        );
      }

      if (isStale()) return;

      if (matchedOwner && matchedOwner.status === 'Suspended') {
        setSuspendedOwnerInfo({
          businessName: matchedOwner.businessName,
          email: matchedOwner.email || email,
          reason: matchedOwner.suspensionReason
        });
        setAuthAccessState('owner_suspended');
        preferredPortalRef.current = null;
        return;
      }

      if (matchedOwner && matchedOwner.status === 'Active') {
        setBusinessOwners([matchedOwner]);

        // Hydrate owner-scoped NFC cards & feedback if available
        if (db) {
          try {
            const [cardsSnap, feedbackSnap] = await Promise.all([
              getDocs(query(collection(db, 'nfc_cards'), where('ownerUid', '==', email))),
              getDocs(query(collection(db, 'feedbacks'), where('ownerUid', '==', email)))
            ]);
            if (!isStale()) {
              const ownerCards: NfcCard[] = [];
              cardsSnap.forEach((d) => ownerCards.push({ ...(d.data() as NfcCard), id: d.id }));
              if (ownerCards.length > 0) setNfcCards(ownerCards);

              const ownerFeedback: PrivateFeedback[] = [];
              feedbackSnap.forEach((d) =>
                ownerFeedback.push({ ...(d.data() as PrivateFeedback), id: d.id })
              );
              if (ownerFeedback.length > 0) setFeedbackList(ownerFeedback);
            }
          } catch (err) {
            console.warn('Owner scoped data hydration warning:', err);
          }
        }

        const defaultName = matchedOwner.name;
        const profile = await loadOrCreateProfile(
          user.uid,
          user.email || matchedOwner.email,
          defaultName,
          'business_owner',
          user.photoURL || undefined
        );
        if (isStale()) return;

        const ownerUser: AuthUser = {
          id: user.uid,
          uid: user.uid,
          name: profile.displayName || defaultName,
          email: user.email || matchedOwner.email,
          role: 'business_owner',
          businessOwnerId: matchedOwner.id,
          photoURL: profile.photoDataUrl || user.photoURL || undefined,
          avatarText: matchedOwner.businessName.slice(0, 2).toUpperCase()
        };
        setCurrentUser(ownerUser);
        setCurrentRole('business_owner');
        setCurrentAdminOwnerId(matchedOwner.id);
        setSuspendedOwnerInfo(null);
        setAuthAccessState('authorized_business_owner');

        if (preferredPortalRef.current === 'superadmin') {
          addToast(`Signed in to Business Owner portal (${matchedOwner.businessName}).`, 'info');
        } else if (options?.showWelcomeToast) {
          addToast(`Welcome back, ${matchedOwner.businessName}.`, 'success');
        }
        preferredPortalRef.current = null;
      } else {
        setSuspendedOwnerInfo(null);
        setAuthAccessState('owner_not_registered');
        preferredPortalRef.current = null;
      }
    },
    [loadOrCreateProfile]
  );

  // Firebase Auth State Observer
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthAccessState('unauthenticated');
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      void resolveUserAccess(user);
    });

    return () => unsubscribe();
  }, [resolveUserAccess]);

  const addToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const clearAuthError = () => setAuthError(null);
  const dismissLogoutNotice = () => setLastLogoutNotice(null);

  const signInWithGoogle = async (options?: {
    rememberDevice?: boolean;
    preferredPortal?: 'owner' | 'superadmin';
  }) => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      setAuthError('Sign-in service is currently unavailable. Please try again later.');
      return;
    }

    const rememberDevice = options?.rememberDevice ?? true;
    preferredPortalRef.current = options?.preferredPortal ?? null;
    setAuthError(null);
    setLastLogoutNotice(null);

    try {
      await setPersistence(
        auth,
        rememberDevice ? browserLocalPersistence : browserSessionPersistence
      );
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error('Google sign-in error:', err);
      preferredPortalRef.current = null;
      const friendlyMessage = formatFirebaseAuthError(err);
      if (friendlyMessage) {
        setAuthError(friendlyMessage);
      }
    }
  };

  const recheckAccess = async () => {
    if (!auth?.currentUser) {
      setAuthAccessState('unauthenticated');
      return;
    }
    setIsRecheckingAccess(true);
    try {
      await auth.currentUser.reload();
      await resolveUserAccess(auth.currentUser, { showWelcomeToast: true });
    } catch (err) {
      console.error('Recheck access error:', err);
      addToast('Unable to refresh account status. Please try again.', 'warning');
    } finally {
      setIsRecheckingAccess(false);
    }
  };

  const clearSessionState = () => {
    setCurrentUser(null);
    setUserProfile(null);
    setFirebaseUser(null);
    setCurrentAdminOwnerId('');
    setSuspendedOwnerInfo(null);
    setSelectedOwner(null);
    setChangePackageOwner(null);
    setLandingPreviewOwner(null);
    setAssignCardTarget(null);
    setIsProfileModalOpen(false);
    setIsAddOwnerModalOpen(false);
    setIsAddCardModalOpen(false);
    setHasUnsavedProfileChanges(false);
    setIsUnsavedModalOpen(false);
    setPendingAdminTab(null);
    setBusinessOwners([]);
    setNfcCards([]);
    setFeedbackList([]);
    try {
      localStorage.removeItem(`${LOCAL_STORAGE_PREFIX}owners`);
      localStorage.removeItem(`${LOCAL_STORAGE_PREFIX}cards`);
      localStorage.removeItem(`${LOCAL_STORAGE_PREFIX}feedback`);
    } catch {
      // Ignore storage cleanup errors
    }
  };

  const switchGoogleAccount = async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      setAuthError('Sign-in service is currently unavailable. Please try again later.');
      return;
    }
    setAuthError(null);
    try {
      await fbSignOut(auth);
      clearSessionState();
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error('Switch account error:', err);
      setAuthAccessState('unauthenticated');
      const friendlyMessage = formatFirebaseAuthError(err);
      if (friendlyMessage) {
        setAuthError(friendlyMessage);
      }
    }
  };

  const logout = async () => {
    if (auth) {
      try {
        await fbSignOut(auth);
      } catch (err) {
        console.error('Sign-out error:', err);
      }
    }
    clearSessionState();
    setAuthError(null);
    setLastLogoutNotice('You have been signed out of TapLink.');
    setAuthAccessState('unauthenticated');
    addToast('Signed out successfully.', 'info');
  };

  // Operations
  const createBusinessOwner = async (ownerData: {
    name: string;
    email: string;
    businessName: string;
    category: string;
    tagline: string;
    package: PackageType;
  }) => {
    const now = new Date();
    const signupDate = now.toISOString().split('T')[0];
    const emailKey = ownerData.email.trim().toLowerCase();

    const existingIndex = businessOwners.findIndex((o) => o.email.trim().toLowerCase() === emailKey);
    let existingOwner: BusinessOwner | undefined = existingIndex >= 0 ? businessOwners[existingIndex] : undefined;

    if (!existingOwner && db) {
      try {
        const snap = await getDoc(doc(db, 'business_owners', emailKey));
        if (snap.exists()) {
          existingOwner = { ...(snap.data() as BusinessOwner), id: snap.id };
        }
      } catch (err) {
        console.warn('Check existing owner error:', err);
      }
    }

    if (existingOwner) {
      throw new Error(`A business owner with email ${ownerData.email} already exists. Please use Change Package or Edit on the existing business record.`);
    }

    const newOwner: BusinessOwner = {
      id: emailKey,
      name: ownerData.name,
      email: ownerData.email,
      businessName: ownerData.businessName,
      category: ownerData.category,
      tagline: ownerData.tagline,
      logoUrl: '',
      package: ownerData.package,
      status: 'Active',
      signupDate,
      assignedCardIds: [],
      socialLinks: {
        googleReviewUrl: '',
        facebookReviewUrl: ''
      },
      enabledButtons: {
        googleReview: true,
        facebookReview: true,
        instagram: false,
        tiktok: false,
        viber: false,
        whatsapp: false,
        website: false
      },
      analytics: {
        profileViews: 0,
        qrScans: 0,
        nfcTaps: 0,
        linkClicks: {
          googleReview: 0,
          facebookReview: 0,
          instagram: 0,
          tiktok: 0,
          viber: 0,
          whatsapp: 0,
          website: 0
        },
        trend7d: []
      }
    };

    if (db) {
      try {
        await setDoc(doc(db, 'business_owners', emailKey), cleanUndefined(newOwner));
      } catch (err) {
        console.warn('Firestore setDoc failed:', err);
      }
    }

    setBusinessOwners((prev) => {
      const filtered = prev.filter((o) => o.email.trim().toLowerCase() !== emailKey);
      return [newOwner, ...filtered];
    });
    setIsAddOwnerModalOpen(false);
    addToast(`Successfully registered ${newOwner.businessName}.`, 'success');
  };

  const buildPublicPagePayload = (cardId: string, owner: BusinessOwner): PublicLandingPage => {
    const ownerEmailKey = (owner.email || owner.id || '').trim().toLowerCase();
    const base: PublicLandingPage = {
      cardId,
      ownerId: ownerEmailKey,
      businessName: owner.businessName || '',
      category: owner.category || '',
      tagline: owner.tagline || '',
      logoUrl: owner.logoUrl || '',
      package: owner.package,
      status: owner.status,
      socialLinks: owner.socialLinks || { googleReviewUrl: '', facebookReviewUrl: '' },
      enabledButtons: owner.enabledButtons || {
        googleReview: true,
        facebookReview: true,
        instagram: false,
        tiktok: false,
        viber: false,
        whatsapp: false,
        website: false
      },
      updatedAt: new Date().toISOString()
    };
    if (owner.package2Data) {
      base.package2Data = owner.package2Data;
    }
    return cleanUndefined(base);
  };

  const publishPublicPage = async (cardId: string, owner: BusinessOwner) => {
    if (!db || !cardId) return;
    try {
      const payload = buildPublicPagePayload(cardId, owner);
      await setDoc(doc(db, 'public_pages', cardId), payload);
    } catch (err) {
      console.warn('Public page publish warning:', err);
    }
  };

  const syncOwnerPublicPages = async (owner: BusinessOwner) => {
    if (!db) return;
    const cardIds = Array.from(
      new Set([
        ...(owner.assignedCardIds || []),
        ...nfcCards
          .filter(
            (c) =>
              c.assignedOwnerId === owner.id ||
              (c.ownerUid && c.ownerUid.toLowerCase() === owner.email.trim().toLowerCase())
          )
          .map((c) => c.id)
      ])
    );
    await Promise.all(cardIds.map((cardId) => publishPublicPage(cardId, owner)));
  };

  const changePackage = async (ownerId: string, newPackage: PackageType, _reason?: string) => {
    const owner = businessOwners.find((o) => o.id === ownerId);
    if (!owner) return;
    if (owner.package === newPackage) {
      addToast(`This business is already on ${newPackage}.`, 'info');
      return;
    }

    if (db) {
      try {
        await updateDoc(doc(db, 'business_owners', ownerId), cleanUndefined({ package: newPackage }));
      } catch (err) {
        console.warn('Firestore updateDoc failed:', err);
      }
    }

    const updatedOwner: BusinessOwner = { ...owner, package: newPackage };
    setBusinessOwners((prev) =>
      prev.map((o) => (o.id === ownerId ? updatedOwner : o))
    );
    void syncOwnerPublicPages(updatedOwner);
    addToast(`Updated ${owner.businessName}'s package to ${newPackage}.`, 'success');
  };

  const toggleOwnerStatus = async (ownerId: string, newStatus: AccountStatus, reason?: string) => {
    const owner = businessOwners.find((o) => o.id === ownerId);
    if (!owner) return;

    const updates: Partial<BusinessOwner> = {
      status: newStatus,
      suspensionReason: newStatus === 'Suspended' ? reason || 'Suspended by platform administrator' : undefined
    };

    if (db) {
      try {
        await updateDoc(doc(db, 'business_owners', ownerId), cleanUndefined(updates));
      } catch (err) {
        console.warn('Firestore updateDoc failed:', err);
      }
    }

    const updatedOwner: BusinessOwner = { ...owner, ...updates };
    setBusinessOwners((prev) =>
      prev.map((o) => (o.id === ownerId ? updatedOwner : o))
    );
    void syncOwnerPublicPages(updatedOwner);
    addToast(
      `Status for ${owner.businessName}: ${newStatus === 'Active' ? 'Active' : 'Suspended'}.`,
      newStatus === 'Suspended' ? 'warning' : 'success'
    );
  };

  const createNfcCard = async (cardData: {
    id: string;
    uid: string;
    model: 'Matte Black PVC' | 'Eco Bamboo' | 'Epoxy Metal' | 'Glossy Hybrid';
    assignedOwnerId?: string | null;
    programmedUrl?: string;
    writtenToChip?: boolean;
  }): Promise<NfcCard> => {
    const nowDate = new Date().toISOString().split('T')[0];
    const nowIso = new Date().toISOString();
    const sanitizedId = cardData.id.trim().replace(/[^a-zA-Z0-9_-]/g, '-');
    const assignedOwner = cardData.assignedOwnerId
      ? businessOwners.find((o) => o.id === cardData.assignedOwnerId)
      : undefined;

    const ownerEmail = assignedOwner ? assignedOwner.email.trim().toLowerCase() : null;
    const programmedUrl =
      cardData.programmedUrl?.trim() ||
      (assignedOwner ? buildTapLinkCardUrl(sanitizedId) : undefined);

    const newCard: NfcCard = cleanUndefined({
      id: sanitizedId,
      uid: cardData.uid.trim(),
      model: cardData.model,
      assignedOwnerId: assignedOwner ? assignedOwner.id : null,
      ownerUid: ownerEmail,
      assignedBusinessName: assignedOwner ? assignedOwner.businessName : null,
      programmedUrl,
      programmedAt: cardData.writtenToChip ? nowIso : undefined,
      writeStatus: cardData.writtenToChip
        ? 'Written'
        : assignedOwner
        ? 'Pending Write'
        : 'Blank',
      tapCount: 0,
      qrScanCount: 0,
      status: assignedOwner ? 'Active' : 'Unassigned',
      assignedDate: nowDate
    });

    if (db) {
      try {
        await setDoc(doc(db, 'nfc_cards', sanitizedId), newCard);
        if (assignedOwner) {
          const nextCardIds = Array.from(
            new Set([...(assignedOwner.assignedCardIds || []), sanitizedId])
          );
          await updateDoc(doc(db, 'business_owners', assignedOwner.id), {
            assignedCardIds: nextCardIds
          });
          await publishPublicPage(sanitizedId, {
            ...assignedOwner,
            assignedCardIds: nextCardIds
          });
        }
      } catch (err) {
        console.warn('Firestore setDoc failed:', err);
        throw err;
      }
    }

    setNfcCards((prev) => [newCard, ...prev.filter((c) => c.id !== sanitizedId)]);
    if (assignedOwner) {
      setBusinessOwners((prev) =>
        prev.map((o) =>
          o.id === assignedOwner.id
            ? {
                ...o,
                assignedCardIds: Array.from(new Set([...(o.assignedCardIds || []), sanitizedId]))
              }
            : o
        )
      );
    }

    setIsAddCardModalOpen(false);
    addToast(
      cardData.writtenToChip && assignedOwner
        ? `Card ${newCard.id} programmed for ${assignedOwner.businessName}.`
        : assignedOwner
        ? `Card ${newCard.id} assigned to ${assignedOwner.businessName}.`
        : `Added card ${newCard.id} to pool.`,
      'success'
    );
    return newCard;
  };

  const assignCardToOwner = async (
    cardId: string,
    ownerId: string,
    options?: { programmedUrl?: string; writtenToChip?: boolean }
  ) => {
    const card = nfcCards.find((c) => c.id === cardId);
    const owner = businessOwners.find((o) => o.id === ownerId);
    if (!card || !owner) return;

    const previousOwnerId =
      card.assignedOwnerId && card.assignedOwnerId !== ownerId ? card.assignedOwnerId : null;
    const previousOwner = previousOwnerId
      ? businessOwners.find((o) => o.id === previousOwnerId)
      : undefined;

    const nowDate = new Date().toISOString().split('T')[0];
    const nowIso = new Date().toISOString();
    const resolvedUrl = options?.programmedUrl?.trim() || buildTapLinkCardUrl(cardId);
    const written = Boolean(options?.writtenToChip);

    const cardUpdates: Partial<NfcCard> = cleanUndefined({
      assignedOwnerId: owner.id,
      ownerUid: owner.email.trim().toLowerCase(),
      assignedBusinessName: owner.businessName,
      programmedUrl: resolvedUrl,
      programmedAt: written ? nowIso : card.programmedAt,
      writeStatus: written ? 'Written' : 'Pending Write',
      status: 'Active',
      assignedDate: nowDate
    });

    if (db) {
      try {
        await setDoc(doc(db, 'nfc_cards', cardId), cardUpdates, { merge: true });
        await updateDoc(doc(db, 'business_owners', owner.id), cleanUndefined({
          assignedCardIds: Array.from(new Set([...(owner.assignedCardIds || []), cardId]))
        }));
        if (previousOwner) {
          await updateDoc(doc(db, 'business_owners', previousOwner.id), cleanUndefined({
            assignedCardIds: (previousOwner.assignedCardIds || []).filter((id) => id !== cardId)
          }));
        }
        await publishPublicPage(cardId, owner);
      } catch (err) {
        console.warn('Firestore assign/program failed:', err);
        throw err;
      }
    }

    setNfcCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, ...cardUpdates } : c))
    );

    setBusinessOwners((prev) =>
      prev.map((o) => {
        if (o.id === ownerId) {
          return { ...o, assignedCardIds: Array.from(new Set([...(o.assignedCardIds || []), cardId])) };
        }
        if (previousOwnerId && o.id === previousOwnerId) {
          return { ...o, assignedCardIds: (o.assignedCardIds || []).filter((id) => id !== cardId) };
        }
        return o;
      })
    );

    addToast(
      written
        ? `Page written to card ${card.id} (${owner.businessName}).`
        : `Assigned card ${card.id} to ${owner.businessName}.`,
      'success'
    );
  };

  const markCardProgrammed = async (cardId: string, programmedUrl: string) => {
    const card = nfcCards.find((c) => c.id === cardId);
    if (!card) return;
    const nowIso = new Date().toISOString();
    const updates: Partial<NfcCard> = {
      programmedUrl: programmedUrl.trim(),
      programmedAt: nowIso,
      writeStatus: 'Written'
    };

    if (db) {
      try {
        await setDoc(doc(db, 'nfc_cards', cardId), updates, { merge: true });
        if (card.assignedOwnerId) {
          const owner = businessOwners.find((o) => o.id === card.assignedOwnerId);
          if (owner) {
            await publishPublicPage(cardId, owner);
          }
        }
      } catch (err) {
        console.warn('Firestore markCardProgrammed failed:', err);
        throw err;
      }
    }

    setNfcCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, ...updates } : c))
    );
    addToast(`Card ${card.id} programmed successfully.`, 'success');
  };

  const updateBusinessOwnerProfile = async (ownerId: string, updates: Partial<BusinessOwner>) => {
    const owner = businessOwners.find((o) => o.id === ownerId);
    const userEmail = currentUser?.email || owner?.email || '';
    const rawPayload = {
      email: userEmail,
      ...updates,
      updatedAt: new Date().toISOString()
    };
    const payload = cleanUndefined(rawPayload);
    if (db) {
      try {
        await setDoc(doc(db, 'business_owners', ownerId), payload, { merge: true });
      } catch (err: any) {
        console.warn('Firestore setDoc failed:', err);
        const code = err.code ? `[${err.code}] ` : '';
        addToast(`Failed to save changes to database ${code}: ${err.message || 'Permission denied or network error'}`, 'warning');
        throw err;
      }
    }

    const mergedOwner = owner ? ({ ...owner, ...payload } as BusinessOwner) : undefined;
    setBusinessOwners((prev) =>
      prev.map((o) => (o.id === ownerId ? { ...o, ...payload } : o))
    );
    if (mergedOwner) {
      void syncOwnerPublicPages(mergedOwner);
    }
    addToast('Business profile saved successfully.', 'success');
  };

  const updateUserProfile = async (updates: { displayName?: string; photoDataUrl?: string }) => {
    if (!currentUser || !firebaseUser) return;
    const now = new Date().toISOString();
    const updatedProfile: UserProfile = {
      uid: currentUser.uid,
      email: currentUser.email,
      displayName: updates.displayName !== undefined ? updates.displayName : (userProfile?.displayName || currentUser.name),
      photoDataUrl: updates.photoDataUrl !== undefined ? updates.photoDataUrl : (userProfile?.photoDataUrl || ''),
      role: currentUser.role,
      updatedAt: now
    };

    if (db) {
      try {
        await setDoc(doc(db, 'users', currentUser.uid), updatedProfile, { merge: true });
      } catch (err) {
        console.warn('Firestore profile save failed:', err);
        throw err;
      }
    }

    setUserProfile(updatedProfile);
    setCurrentUser((prev) => prev ? {
      ...prev,
      name: updatedProfile.displayName,
      photoURL: updatedProfile.photoDataUrl || undefined,
      avatarText: currentUser.role === 'superadmin' ? 'SA' : prev.avatarText
    } : prev);
    addToast('Profile updated successfully.', 'success');
  };

  const submitCustomerFeedback = async (
    ownerId: string,
    rating: number,
    comment: string,
    customerName?: string,
    customerContact?: string,
    channel: 'NFC Tap' | 'QR Code' = 'NFC Tap'
  ) => {
    const owner = businessOwners.find((o) => o.id === ownerId);
    if (!owner) return;

    const newFb: PrivateFeedback = {
      id: `FB-${Date.now().toString().slice(-4)}`,
      ownerId,
      businessName: owner.businessName,
      customerName: customerName || 'Customer',
      customerContact,
      rating,
      comment,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      channel
    };

    if (db) {
      try {
        await setDoc(doc(db, 'feedbacks', newFb.id), newFb);
      } catch (err) {
        console.warn('Firestore setDoc failed:', err);
      }
    }

    setFeedbackList((prev) => [newFb, ...prev]);
    addToast(`Submitted private feedback for ${owner.businessName}.`, 'success');
  };

  const currentAdminBusinessOwner = businessOwners.find((o) => o.id === currentAdminOwnerId);

  return (
    <AppContext.Provider
      value={{
        businessOwners,
        nfcCards,
        feedbackList,
        currentUser,
        userProfile,
        firebaseUser,
        authAccessState,
        authError,
        clearAuthError,
        isFirebaseConfigured,
        signInWithGoogle,
        switchGoogleAccount,
        recheckAccess,
        isRecheckingAccess,
        suspendedOwnerInfo,
        lastLogoutNotice,
        dismissLogoutNotice,
        logout,
        isProfileModalOpen,
        setIsProfileModalOpen,
        updateUserProfile,
        currentRole,
        activeTab,
        setActiveTab,
        activeAdminTab,
        setActiveAdminTab,
        hasUnsavedProfileChanges,
        setHasUnsavedProfileChanges,
        isUnsavedModalOpen,
        pendingAdminTab,
        requestAdminTabNavigation,
        confirmDiscardAndNavigate,
        cancelAdminTabNavigation,
        currentAdminOwnerId,
        currentAdminBusinessOwner,
        selectedOwner,
        setSelectedOwner,
        changePackageOwner,
        setChangePackageOwner,
        landingPreviewOwner,
        setLandingPreviewOwner,
        assignCardTarget,
        setAssignCardTarget,
        isAddOwnerModalOpen,
        setIsAddOwnerModalOpen,
        isAddCardModalOpen,
        setIsAddCardModalOpen,
        toasts,
        addToast,
        removeToast,
        createBusinessOwner,
        changePackage,
        toggleOwnerStatus,
        createNfcCard,
        assignCardToOwner,
        markCardProgrammed,
        updateBusinessOwnerProfile,
        submitCustomerFeedback
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
