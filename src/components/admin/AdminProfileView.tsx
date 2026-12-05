import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  CardType,
  Package2Data,
  MenuItem,
  MenuCategory,
  PersonalCardTheme,
  PersonalProfileData,
  PersonalLinkItem
} from '../../types';
import { getProfileSnapshot } from '../../utils/profileSnapshot';
import { buildTapLinkCardUrl } from '../../utils/webNfc';
import { PersonalStylePicker } from '../PersonalStylePicker';
import { AnimatePresence, motion } from 'motion/react';
import {
  Store,
  User,
  ArrowUpRight,
  Plus,
  Trash2,
  Camera,
  X,
  ChevronDown,
  ChevronUp,
  Check,
  Loader2,
  Copy,
  Link2
} from 'lucide-react';

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: () => void;
  label: string;
}> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onChange}
    className={`relative inline-flex h-[22px] w-10 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
      checked ? 'bg-[#111111]' : 'bg-[#E4E4E7]'
    }`}
  >
    <span
      className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
        checked ? 'translate-x-[21px]' : 'translate-x-[3px]'
      }`}
    />
  </button>
);

export const AdminProfileView: React.FC = () => {
  const {
    currentAdminBusinessOwner,
    activeWorkspaceType,
    nfcCards,
    updateBusinessOwnerProfile,
    requestAdminTabNavigation,
    setHasUnsavedProfileChanges,
    addToast
  } = useApp();

  const owner = currentAdminBusinessOwner;
  if (!owner) return null;

  const activeCardType: CardType = activeWorkspaceType === 'personal' ? 'personal' : 'business';
  const isPersonal = activeCardType === 'personal';

  const [activeEditorTab, setActiveEditorTab] = useState<'details' | 'links' | 'catalog'>('details');
  const [copiedLiveLink, setCopiedLiveLink] = useState(false);

  const matchedWorkspaceCard = nfcCards.find(
    (c) =>
      c.assignedOwnerId === owner.id &&
      (c.cardType || owner.cardType || 'business') === activeCardType
  );
  const primaryCardId = matchedWorkspaceCard?.id || owner.assignedCardIds?.[0];
  const liveCardUrl = primaryCardId ? buildTapLinkCardUrl(primaryCardId) : null;

  const handleCopyLiveLink = async () => {
    if (!liveCardUrl) return;
    try {
      await navigator.clipboard.writeText(liveCardUrl);
      setCopiedLiveLink(true);
      addToast('Live card link copied.', 'success');
      setTimeout(() => setCopiedLiveLink(false), 2000);
    } catch {
      addToast('Unable to copy link.', 'warning');
    }
  };

  const buildInitialPersonalData = (): PersonalProfileData => ({
    enabled: owner.personalData?.enabled ?? owner.cardType === 'personal',
    theme: owner.personalData?.theme ?? 'minimal',
    photoUrl: owner.personalData?.photoUrl ?? (owner.cardType === 'personal' ? owner.logoUrl : '') ?? '',
    fullName: owner.personalData?.fullName ?? (owner.cardType === 'personal' ? owner.businessName : owner.name) ?? '',
    nickname: owner.personalData?.nickname ?? '',
    headline: owner.personalData?.headline ?? owner.personalData?.jobTitle ?? (owner.cardType === 'personal' ? owner.category : '') ?? '',
    statusNote: owner.personalData?.statusNote ?? '',
    interests: owner.personalData?.interests ?? [],
    location: owner.personalData?.location ?? '',
    bio: owner.personalData?.bio ?? (owner.cardType === 'personal' ? owner.tagline : '') ?? '',
    phone: owner.personalData?.phone ?? (owner.cardType === 'personal' ? owner.package2Data?.quickContacts?.phone : '') ?? '',
    email: owner.personalData?.email ?? owner.email ?? '',
    pronouns: owner.personalData?.pronouns ?? '',
    whatsappNumber: owner.personalData?.whatsappNumber ?? (owner.cardType === 'personal' ? owner.socialLinks.whatsappNumber : '') ?? '',
    viberNumber: owner.personalData?.viberNumber ?? (owner.cardType === 'personal' ? owner.socialLinks.viberNumber : '') ?? '',
    messengerUrl: owner.personalData?.messengerUrl ?? '',
    instagramUrl: owner.personalData?.instagramUrl ?? (owner.cardType === 'personal' ? owner.socialLinks.instagramUrl : '') ?? '',
    tiktokUrl: owner.personalData?.tiktokUrl ?? (owner.cardType === 'personal' ? owner.socialLinks.tiktokUrl : '') ?? '',
    facebookUrl: owner.personalData?.facebookUrl ?? '',
    threadsUrl: owner.personalData?.threadsUrl ?? '',
    xUrl: owner.personalData?.xUrl ?? '',
    youtubeUrl: owner.personalData?.youtubeUrl ?? '',
    spotifyUrl: owner.personalData?.spotifyUrl ?? '',
    telegramUrl: owner.personalData?.telegramUrl ?? '',
    discordHandle: owner.personalData?.discordHandle ?? '',
    snapchatUrl: owner.personalData?.snapchatUrl ?? '',
    linkedinUrl: owner.personalData?.linkedinUrl ?? '',
    githubUrl: owner.personalData?.githubUrl ?? '',
    portfolioUrl: owner.personalData?.portfolioUrl ?? (owner.cardType === 'personal' ? owner.socialLinks.websiteUrl : '') ?? '',
    customLinks: owner.personalData?.customLinks ?? []
  });

  const [businessName, setBusinessName] = useState(owner.businessName);
  const [tagline, setTagline] = useState(owner.tagline);
  const [category, setCategory] = useState(owner.category);
  const [logoUrl, setLogoUrl] = useState(owner.logoUrl || '');
  const [personalData, setPersonalData] = useState<PersonalProfileData>(buildInitialPersonalData);
  const [newInterest, setNewInterest] = useState('');
  const [newCustomLabel, setNewCustomLabel] = useState('');
  const [newCustomUrl, setNewCustomUrl] = useState('');

  const [googleReviewUrl, setGoogleReviewUrl] = useState(owner.socialLinks.googleReviewUrl);
  const [facebookReviewUrl, setFacebookReviewUrl] = useState(owner.socialLinks.facebookReviewUrl);
  const [instagramUrl, setInstagramUrl] = useState(owner.socialLinks.instagramUrl || '');
  const [tiktokUrl, setTiktokUrl] = useState(owner.socialLinks.tiktokUrl || '');
  const [viberNumber, setViberNumber] = useState(owner.socialLinks.viberNumber || '');
  const [whatsappNumber, setWhatsappNumber] = useState(owner.socialLinks.whatsappNumber || '');
  const [websiteUrl, setWebsiteUrl] = useState(owner.socialLinks.websiteUrl || '');

  const [buttons, setButtons] = useState({ ...owner.enabledButtons });

  const rawPkg2 = owner.package2Data;
  const initialDisplayMode =
    rawPkg2?.displayMode || (rawPkg2?.sectionTitle === 'Services' ? 'services' : 'menu');
  const defaultPkg2: Package2Data = rawPkg2
    ? {
        displayMode: initialDisplayMode,
        sectionTitle: rawPkg2.sectionTitle,
        categories:
          rawPkg2.categories && rawPkg2.categories.length > 0
            ? rawPkg2.categories.map((c) => ({
                ...c,
                type: c.type || (rawPkg2.sectionTitle === 'Services' ? 'service' : 'menu')
              }))
            : [
                { id: 'cat-m1', name: 'Best Sellers', type: 'menu' },
                { id: 'cat-s1', name: 'Core Services', type: 'service' }
              ],
        items: (rawPkg2.items || []).map((i) => ({
          ...i,
          type: i.type || (rawPkg2.sectionTitle === 'Services' ? 'service' : 'menu')
        })),
        businessHours: rawPkg2.businessHours || {
          enabled: true,
          monday: '09:00 AM - 08:00 PM',
          tuesday: '09:00 AM - 08:00 PM',
          wednesday: '09:00 AM - 08:00 PM',
          thursday: '09:00 AM - 08:00 PM',
          friday: '09:00 AM - 09:00 PM',
          saturday: '09:00 AM - 09:00 PM',
          sunday: 'Closed'
        },
        quickContacts: rawPkg2.quickContacts || { phone: '', messengerUrl: '', directionsUrl: '' },
        analytics: rawPkg2.analytics || { sectionViews: 0, itemViews: {} }
      }
    : {
        displayMode: 'menu',
        categories: [
          { id: 'cat-m1', name: 'Best Sellers', type: 'menu' },
          { id: 'cat-s1', name: 'Core Services', type: 'service' }
        ],
        items: [],
        businessHours: {
          enabled: true,
          monday: '09:00 AM - 08:00 PM',
          tuesday: '09:00 AM - 08:00 PM',
          wednesday: '09:00 AM - 08:00 PM',
          thursday: '09:00 AM - 08:00 PM',
          friday: '09:00 AM - 09:00 PM',
          saturday: '09:00 AM - 09:00 PM',
          sunday: 'Closed'
        },
        quickContacts: { phone: '', messengerUrl: '', directionsUrl: '' },
        analytics: { sectionViews: 0, itemViews: {} }
      };

  const [package2Data, setPackage2Data] = useState<Package2Data>(defaultPkg2);
  const [activeCatalogTab, setActiveCatalogTab] = useState<'menu' | 'service'>('menu');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isCategorySectionOpen, setIsCategorySectionOpen] = useState(false);

  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
  const [addingItemType, setAddingItemType] = useState<'menu' | 'service'>('menu');
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemCategory, setItemCategory] = useState('');
  const [itemPhoto, setItemPhoto] = useState('');
  const [itemFeatured, setItemFeatured] = useState(false);
  const [itemAvailable, setItemAvailable] = useState(true);

  const [quickContacts, setQuickContacts] = useState({ ...defaultPkg2.quickContacts });
  const [businessHours, setBusinessHours] = useState({ ...defaultPkg2.businessHours });
  const [displayMode, setDisplayMode] = useState(defaultPkg2.displayMode);

  const buildBaselineSnapshot = (initialPersonal: PersonalProfileData) =>
    getProfileSnapshot({
      cardType: activeCardType,
      businessName: owner.businessName,
      tagline: owner.tagline,
      category: owner.category,
      logoUrl: owner.logoUrl || '',
      googleReviewUrl: owner.socialLinks.googleReviewUrl,
      facebookReviewUrl: owner.socialLinks.facebookReviewUrl,
      instagramUrl: owner.socialLinks.instagramUrl || '',
      tiktokUrl: owner.socialLinks.tiktokUrl || '',
      viberNumber: owner.socialLinks.viberNumber || '',
      whatsappNumber: owner.socialLinks.whatsappNumber || '',
      websiteUrl: owner.socialLinks.websiteUrl || '',
      enabledButtons: owner.enabledButtons,
      quickContacts: defaultPkg2.quickContacts,
      businessHours: defaultPkg2.businessHours,
      displayMode: defaultPkg2.displayMode,
      personalData: initialPersonal
    });

  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    buildBaselineSnapshot(buildInitialPersonalData())
  );

  const resetDraftToOwner = () => {
    const initialPersonal = buildInitialPersonalData();
    setBusinessName(owner.businessName);
    setTagline(owner.tagline);
    setCategory(owner.category);
    setLogoUrl(owner.logoUrl || '');
    setPersonalData(initialPersonal);
    setGoogleReviewUrl(owner.socialLinks.googleReviewUrl);
    setFacebookReviewUrl(owner.socialLinks.facebookReviewUrl);
    setInstagramUrl(owner.socialLinks.instagramUrl || '');
    setTiktokUrl(owner.socialLinks.tiktokUrl || '');
    setViberNumber(owner.socialLinks.viberNumber || '');
    setWhatsappNumber(owner.socialLinks.whatsappNumber || '');
    setWebsiteUrl(owner.socialLinks.websiteUrl || '');
    setButtons({ ...owner.enabledButtons });
    setPackage2Data(defaultPkg2);
    setQuickContacts({ ...defaultPkg2.quickContacts });
    setBusinessHours({ ...defaultPkg2.businessHours });
    setDisplayMode(defaultPkg2.displayMode);
    setSavedSnapshot(buildBaselineSnapshot(initialPersonal));
    setActiveEditorTab('details');
    setSaveStatus('idle');
  };

  useEffect(() => {
    resetDraftToOwner();
  }, [owner.id, activeCardType]);

  const currentSnapshot = getProfileSnapshot({
    cardType: activeCardType,
    businessName,
    tagline,
    category,
    logoUrl,
    googleReviewUrl,
    facebookReviewUrl,
    instagramUrl,
    tiktokUrl,
    viberNumber,
    whatsappNumber,
    websiteUrl,
    enabledButtons: buttons,
    quickContacts,
    businessHours,
    displayMode,
    personalData
  });

  const hasUnsavedChanges = JSON.stringify(currentSnapshot) !== JSON.stringify(savedSnapshot);

  useEffect(() => {
    setHasUnsavedProfileChanges(hasUnsavedChanges);
  }, [hasUnsavedChanges, setHasUnsavedProfileChanges]);

  const handleAddInterest = () => {
    const clean = newInterest.trim();
    if (!clean) return;
    const existing = personalData.interests || [];
    if (existing.length >= 8) {
      addToast('Maximum of 8 interests reached.', 'info');
      return;
    }
    if (existing.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setNewInterest('');
      return;
    }
    setPersonalData((prev) => ({
      ...prev,
      interests: [...(prev.interests || []), clean.slice(0, 28)]
    }));
    setNewInterest('');
  };

  const handleRemoveInterest = (value: string) => {
    setPersonalData((prev) => ({
      ...prev,
      interests: (prev.interests || []).filter((t) => t !== value)
    }));
  };

  const handleAddCustomLink = () => {
    const label = newCustomLabel.trim();
    const url = newCustomUrl.trim();
    if (!label || !url) return;
    const existing = personalData.customLinks || [];
    if (existing.length >= 8) {
      addToast('Maximum of 8 featured links reached.', 'info');
      return;
    }
    const nextItem: PersonalLinkItem = {
      id: `plink-${Date.now()}`,
      label: label.slice(0, 60),
      url: url.slice(0, 260)
    };
    setPersonalData((prev) => ({
      ...prev,
      customLinks: [...(prev.customLinks || []), nextItem]
    }));
    setNewCustomLabel('');
    setNewCustomUrl('');
  };

  const handleRemoveCustomLink = (id: string) => {
    setPersonalData((prev) => ({
      ...prev,
      customLinks: (prev.customLinks || []).filter((l) => l.id !== id)
    }));
  };

  const handleToggle = (key: keyof typeof buttons) => {
    setButtons((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const targetSize = 256;
        canvas.width = targetSize;
        canvas.height = targetSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        let sw = img.width;
        let sh = img.height;
        let sx = 0;
        let sy = 0;
        if (sw > sh) {
          sx = (sw - sh) / 2;
          sw = sh;
        } else {
          sy = (sh - sw) / 2;
          sh = sw;
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetSize, targetSize);
        let quality = 0.8;
        let dataUrl = canvas.toDataURL('image/webp', quality);
        while (dataUrl.length > 200000 && quality > 0.3) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/webp', quality);
        }
        if (isPersonal) {
          setPersonalData((prev) => ({ ...prev, photoUrl: dataUrl }));
        } else {
          setLogoUrl(dataUrl);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleItemPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const targetSize = 512;
        canvas.width = targetSize;
        canvas.height = targetSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        let sw = img.width;
        let sh = img.height;
        let sx = 0;
        let sy = 0;
        if (sw > sh) {
          sx = (sw - sh) / 2;
          sw = sh;
        } else {
          sy = (sh - sw) / 2;
          sh = sw;
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetSize, targetSize);
        let quality = 0.8;
        let dataUrl = canvas.toDataURL('image/webp', quality);
        while (dataUrl.length > 350000 && quality > 0.3) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/webp', quality);
        }
        setItemPhoto(dataUrl);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const [isSavingCatalog, setIsSavingCatalog] = useState(false);

  const persistCatalogUpdate = async (updatedPkg2: Package2Data) => {
    setIsSavingCatalog(true);
    try {
      const existingPkg2 = (owner.package2Data || {}) as Partial<Package2Data>;
      const newPkg2 = {
        ...existingPkg2,
        ...updatedPkg2,
        displayMode,
        quickContacts,
        businessHours,
        items: updatedPkg2.items || existingPkg2.items || [],
        categories: updatedPkg2.categories || existingPkg2.categories || [],
        lastUpdatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
      };
      setPackage2Data(newPkg2);
      await updateBusinessOwnerProfile(owner.id, {
        package2Data: newPkg2
      });
    } catch (err) {
      console.error('Failed to persist catalog update:', err);
    } finally {
      setIsSavingCatalog(false);
    }
  };

  const handleAddCategory = async (type: 'menu' | 'service') => {
    if (!newCategoryName.trim() || isSavingCatalog) return;
    const newCat: MenuCategory = {
      id: `cat-${Date.now()}`,
      name: newCategoryName.trim(),
      type
    };
    const updated = {
      ...package2Data,
      categories: [...package2Data.categories, newCat]
    };
    setNewCategoryName('');
    await persistCatalogUpdate(updated);
  };

  const handleDeleteCategory = async (catId: string) => {
    if (isSavingCatalog) return;
    const updated = {
      ...package2Data,
      categories: package2Data.categories.filter((c) => c.id !== catId)
    };
    await persistCatalogUpdate(updated);
  };

  const handleOpenAddItemModal = (type: 'menu' | 'service') => {
    setAddingItemType(type);
    const catList = package2Data.categories.filter((c) => (c.type || 'menu') === type);
    setItemCategory(catList[0]?.name || (type === 'menu' ? 'General' : 'General Service'));
    setItemName('');
    setItemPrice('');
    setItemDesc('');
    setItemPhoto('');
    setItemFeatured(false);
    setItemAvailable(true);
    setIsAddItemModalOpen(true);
  };

  const handleAddItemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim() || isSavingCatalog) return;
    const type = addingItemType;
    const fallbackCategory =
      package2Data.categories.find((c) => (c.type || 'menu') === type)?.name ||
      (type === 'menu' ? 'General' : 'General Service');
    const newItem: MenuItem = {
      id: `item-${Date.now()}`,
      name: itemName.trim(),
      price: itemPrice.trim() || undefined,
      description: itemDesc.trim(),
      photoUrl: itemPhoto,
      category: itemCategory || fallbackCategory,
      type,
      isFeatured: itemFeatured,
      isAvailable: itemAvailable
    };

    const updated = {
      ...package2Data,
      items: [...package2Data.items, newItem]
    };

    await persistCatalogUpdate(updated);
    setIsAddItemModalOpen(false);
  };

  const handleDeleteItem = async (itemId: string) => {
    if (isSavingCatalog) return;
    const updated = {
      ...package2Data,
      items: package2Data.items.filter((i) => i.id !== itemId)
    };
    await persistCatalogUpdate(updated);
  };

  const handleToggleItemAvailability = async (itemId: string) => {
    if (isSavingCatalog) return;
    const updated = {
      ...package2Data,
      items: package2Data.items.map((i) =>
        i.id === itemId ? { ...i, isAvailable: i.isAvailable === false ? true : false } : i
      )
    };
    await persistCatalogUpdate(updated);
  };

  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSave = async (e?: React.FormEvent): Promise<boolean> => {
    if (e) e.preventDefault();
    setIsSavingProfile(true);
    setSaveStatus('idle');
    try {
      if (isPersonal) {
        const cleanedPersonalData: PersonalProfileData = {
          enabled: true,
          theme: personalData.theme || 'minimal',
          photoUrl: (personalData.photoUrl || '').trim() || undefined,
          fullName: (personalData.fullName || '').trim() || undefined,
          nickname: (personalData.nickname || '').trim() || undefined,
          headline: (personalData.headline || '').trim() || undefined,
          statusNote: (personalData.statusNote || '').trim() || undefined,
          interests: (personalData.interests || []).map((t) => t.trim()).filter(Boolean).slice(0, 8),
          location: (personalData.location || '').trim() || undefined,
          bio: (personalData.bio || '').trim() || undefined,
          phone: (personalData.phone || '').trim() || undefined,
          email: (personalData.email || '').trim() || undefined,
          pronouns: (personalData.pronouns || '').trim() || undefined,
          whatsappNumber: (personalData.whatsappNumber || '').trim() || undefined,
          viberNumber: (personalData.viberNumber || '').trim() || undefined,
          messengerUrl: (personalData.messengerUrl || '').trim() || undefined,
          instagramUrl: (personalData.instagramUrl || '').trim() || undefined,
          tiktokUrl: (personalData.tiktokUrl || '').trim() || undefined,
          facebookUrl: (personalData.facebookUrl || '').trim() || undefined,
          threadsUrl: (personalData.threadsUrl || '').trim() || undefined,
          xUrl: (personalData.xUrl || '').trim() || undefined,
          youtubeUrl: (personalData.youtubeUrl || '').trim() || undefined,
          spotifyUrl: (personalData.spotifyUrl || '').trim() || undefined,
          telegramUrl: (personalData.telegramUrl || '').trim() || undefined,
          discordHandle: (personalData.discordHandle || '').trim() || undefined,
          snapchatUrl: (personalData.snapchatUrl || '').trim() || undefined,
          linkedinUrl: (personalData.linkedinUrl || '').trim() || undefined,
          githubUrl: (personalData.githubUrl || '').trim() || undefined,
          portfolioUrl: (personalData.portfolioUrl || '').trim() || undefined,
          customLinks: (personalData.customLinks || []).slice(0, 8)
        };

        await updateBusinessOwnerProfile(owner.id, {
          personalData: cleanedPersonalData
        });
      } else {
        const existingPkg2 = (owner.package2Data || {}) as Partial<Package2Data>;
        const updatedPackage2Data =
          owner.package === 'Package 2'
            ? {
                ...existingPkg2,
                ...package2Data,
                displayMode,
                quickContacts,
                businessHours,
                items: existingPkg2.items || package2Data.items || [],
                categories: existingPkg2.categories || package2Data.categories || [],
                lastUpdatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
              }
            : undefined;

        await updateBusinessOwnerProfile(owner.id, {
          businessName,
          tagline,
          category,
          logoUrl,
          socialLinks: {
            googleReviewUrl,
            facebookReviewUrl,
            instagramUrl: instagramUrl.trim() || undefined,
            tiktokUrl: tiktokUrl.trim() || undefined,
            viberNumber: viberNumber.trim() || undefined,
            whatsappNumber: whatsappNumber.trim() || undefined,
            websiteUrl: websiteUrl.trim() || undefined
          },
          enabledButtons: buttons,
          package2Data: updatedPackage2Data
        });
      }

      const updatedSnapshot = getProfileSnapshot({
        cardType: activeCardType,
        businessName,
        tagline,
        category,
        logoUrl,
        googleReviewUrl,
        facebookReviewUrl,
        instagramUrl,
        tiktokUrl,
        viberNumber,
        whatsappNumber,
        websiteUrl,
        enabledButtons: buttons,
        quickContacts,
        businessHours,
        displayMode,
        personalData
      });
      setSavedSnapshot(updatedSnapshot);
      setHasUnsavedProfileChanges(false);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 2600);
      return true;
    } catch {
      setSaveStatus('error');
      return false;
    } finally {
      setIsSavingProfile(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 bg-[#F4F4F5] border border-transparent rounded-xl text-[14px] text-[#111111] placeholder:text-[#A1A1AA] focus:bg-white focus:outline-none focus:border-black/20 focus:ring-2 focus:ring-black/[0.04] transition-all';

  const renderCatalogEditorForType = (sectionType: 'menu' | 'service', sectionTitle: string) => {
    const categoriesForType = package2Data.categories.filter(
      (c) => (c.type || 'menu') === sectionType
    );
    const itemsForType = package2Data.items.filter((i) => (i.type || 'menu') === sectionType);

    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-[#71717A] tabular-nums">
            {itemsForType.length} {itemsForType.length === 1 ? 'item' : 'items'}
          </span>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => handleOpenAddItemModal(sectionType)}
            className="px-4 py-2 bg-[#111111] hover:bg-[#222222] text-white font-medium text-xs rounded-full transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap min-h-[38px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add {sectionTitle === 'Menu' ? 'Item' : 'Service'}</span>
          </motion.button>
        </div>

        {itemsForType.length === 0 ? (
          <div className="py-12 px-4 rounded-2xl bg-[#F6F6F7] ring-1 ring-black/[0.05] text-center">
            <p className="text-sm text-[#71717A]">No {sectionTitle.toLowerCase()} items yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-black/[0.05] ring-1 ring-black/[0.06] rounded-2xl overflow-hidden bg-white">
            {itemsForType.map((item) => (
              <div
                key={item.id}
                className="p-4 flex items-center justify-between gap-3 hover:bg-[#FAFAFA] transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-[#F4F4F5] overflow-hidden shrink-0 flex items-center justify-center ring-1 ring-black/[0.05]">
                    {item.photoUrl ? (
                      <img
                        src={item.photoUrl}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Camera className="w-4 h-4 text-[#A1A1AA]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#111111] truncate text-[14px]">
                        {item.name}
                      </span>
                      {item.price && (
                        <span className="text-xs font-semibold text-[#111111] bg-[#F4F4F5] px-2 py-0.5 rounded-full tabular-nums shrink-0">
                          {item.price}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#71717A] truncate mt-0.5">
                      {item.category}
                      {item.description ? ` · ${item.description}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isSavingCatalog}
                    onClick={() => handleToggleItemAvailability(item.id)}
                    className={`text-xs px-2.5 py-1 rounded-full font-medium cursor-pointer transition-colors whitespace-nowrap ${
                      item.isAvailable !== false
                        ? 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                        : 'text-[#71717A] bg-[#F4F4F5] hover:bg-[#E4E4E7]'
                    }`}
                  >
                    {item.isAvailable !== false ? 'Visible' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    disabled={isSavingCatalog}
                    onClick={() => handleDeleteItem(item.id)}
                    className="text-[#A1A1AA] hover:text-red-600 p-1.5 rounded-full hover:bg-red-50 cursor-pointer transition-colors"
                    title="Delete"
                    aria-label="Delete item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Collapsible Categories */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setIsCategorySectionOpen(!isCategorySectionOpen)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#71717A] hover:text-[#111111] cursor-pointer py-1 transition-colors"
          >
            <span>Categories ({categoriesForType.length})</span>
            {isCategorySectionOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          <AnimatePresence initial={false}>
            {isCategorySectionOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 space-y-3 overflow-hidden"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder={
                      sectionType === 'menu' ? 'Coffee, Pastries...' : 'Haircut, Spa...'
                    }
                    className={`${inputClass} flex-1`}
                  />
                  <button
                    type="button"
                    onClick={() => handleAddCategory(sectionType)}
                    className="px-4 py-2.5 bg-[#111111] hover:bg-[#222222] text-white rounded-xl font-medium cursor-pointer text-xs whitespace-nowrap transition-colors"
                  >
                    Add
                  </button>
                </div>

                {categoriesForType.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {categoriesForType.map((cat) => (
                      <span
                        key={cat.id}
                        className="inline-flex items-center gap-1.5 bg-[#F4F4F5] px-3 py-1.5 rounded-full text-[#111111] text-xs font-medium"
                      >
                        <span>{cat.name}</span>
                        {categoriesForType.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat.id)}
                            className="text-[#71717A] hover:text-red-600 cursor-pointer transition-colors"
                            title="Delete category"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  };

  const showFloatingBar = hasUnsavedChanges || saveStatus !== 'idle';

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-24">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] sm:text-[30px] font-semibold text-[#111111] tracking-[-0.03em] leading-tight">
          {isPersonal ? 'Personal Card' : 'Business'}
        </h1>

        <div className="flex items-center gap-2">
          {liveCardUrl && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={handleCopyLiveLink}
              className="px-3.5 py-2 text-xs font-medium text-[#111111] bg-white ring-1 ring-black/[0.08] rounded-full hover:bg-[#FAFAFA] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap min-h-[40px]"
            >
              {copiedLiveLink ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#71717A]" />
              )}
              <span>{copiedLiveLink ? 'Copied' : 'Copy link'}</span>
            </motion.button>
          )}

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => requestAdminTabNavigation('admin-preview')}
            className="px-4 py-2 text-xs font-medium text-[#111111] bg-white ring-1 ring-black/[0.08] rounded-full hover:bg-[#FAFAFA] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap min-h-[40px]"
          >
            <span>Preview</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#71717A]" />
          </motion.button>
        </div>
      </div>

      {/* Segmented Pill Tabs */}
      <div className="inline-flex p-1 bg-[#EFEFF1] rounded-full gap-0.5">
        {(
          [
            { id: 'details', label: isPersonal ? 'Profile' : 'Details' },
            { id: 'links', label: isPersonal ? 'Contact & Links' : 'Links' },
            ...(!isPersonal && owner.package === 'Package 2'
              ? [{ id: 'catalog', label: 'Catalog' }]
              : [])
          ] as const
        ).map((tab) => {
          const active = activeEditorTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveEditorTab(tab.id as 'details' | 'links' | 'catalog')}
              className={`relative px-4 py-1.5 text-[13px] font-medium rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                active ? 'text-[#111111]' : 'text-[#71717A] hover:text-[#111111]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="editor-tab-indicator"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  className="absolute inset-0 bg-white rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <AnimatePresence mode="wait" initial={false}>
          {/* TAB 1: Details */}
          {activeEditorTab === 'details' && (
            <motion.div
              key="editor-details"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="bg-white ring-1 ring-black/[0.06] rounded-3xl px-6 divide-y divide-black/[0.05]"
            >
              {/* Photo / Logo Row */}
              <div className="py-6 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-3 md:gap-8 items-center">
                <span className="text-xs font-medium text-[#71717A]">
                  {isPersonal ? 'Profile Photo' : 'Logo'}
                </span>
                <div className="flex items-center gap-4">
                  <div
                    className={`w-16 h-16 ${
                      isPersonal ? 'rounded-full' : 'rounded-2xl'
                    } bg-[#F4F4F5] ring-1 ring-black/[0.06] overflow-hidden flex items-center justify-center shrink-0`}
                  >
                    {(isPersonal ? personalData.photoUrl : logoUrl) ? (
                      <img
                        src={isPersonal ? personalData.photoUrl : logoUrl}
                        alt={isPersonal ? 'Profile photo' : 'Logo'}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : isPersonal ? (
                      <User className="w-5 h-5 text-[#A1A1AA]" />
                    ) : (
                      <Store className="w-5 h-5 text-[#A1A1AA]" />
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="px-4 py-2 bg-[#F4F4F5] hover:bg-[#E4E4E7] rounded-full text-[#111111] text-xs font-medium cursor-pointer inline-flex items-center gap-1.5 transition-colors whitespace-nowrap">
                      <Camera className="w-3.5 h-3.5 text-[#52525B]" />
                      <span>{(isPersonal ? personalData.photoUrl : logoUrl) ? 'Replace' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                    </label>
                    {(isPersonal ? personalData.photoUrl : logoUrl) && (
                      <button
                        type="button"
                        onClick={() =>
                          isPersonal
                            ? setPersonalData((p) => ({ ...p, photoUrl: '' }))
                            : setLogoUrl('')
                        }
                        className="px-2.5 py-2 text-xs text-[#71717A] hover:text-red-600 cursor-pointer transition-colors"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {isPersonal ? (
                <>
                  {/* Card Theme Picker */}
                  <div className="py-5 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-3 md:gap-8 items-start">
                    <div className="pt-1">
                      <span className="text-xs font-medium text-[#71717A] block">Card Style</span>
                      <span className="text-[11px] text-[#A1A1AA] block mt-0.5">
                        Pick your surface finish
                      </span>
                    </div>
                    <PersonalStylePicker
                      variant="grid"
                      value={personalData.theme || 'minimal'}
                      onChange={(nextTheme) =>
                        setPersonalData((p) => ({ ...p, theme: nextTheme }))
                      }
                      layoutGroupId="profile-editor-style"
                    />
                  </div>

                  {/* Full Name + Pronouns */}
                  <div className="py-5 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                    <label htmlFor="pers-name" className="text-xs font-medium text-[#71717A]">
                      Full Name
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-2.5">
                      <input
                        id="pers-name"
                        type="text"
                        value={personalData.fullName || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, fullName: e.target.value }))
                        }
                        placeholder="Juan Dela Cruz"
                        required
                        className={inputClass}
                      />
                      <input
                        type="text"
                        value={personalData.pronouns || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, pronouns: e.target.value }))
                        }
                        placeholder="he/him, she/her"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Nickname / Handle */}
                  <div className="py-5 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                    <label htmlFor="pers-nickname" className="text-xs font-medium text-[#71717A]">
                      Nickname / Handle
                    </label>
                    <input
                      id="pers-nickname"
                      type="text"
                      value={personalData.nickname || ''}
                      onChange={(e) =>
                        setPersonalData((p) => ({ ...p, nickname: e.target.value }))
                      }
                      placeholder="@juandc or Juan"
                      className={inputClass}
                    />
                  </div>

                  {/* About / Vibe Line */}
                  <div className="py-5 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                    <label htmlFor="pers-headline" className="text-xs font-medium text-[#71717A]">
                      Short Vibe / Headline
                    </label>
                    <input
                      id="pers-headline"
                      type="text"
                      value={personalData.headline || ''}
                      onChange={(e) =>
                        setPersonalData((p) => ({ ...p, headline: e.target.value }))
                      }
                      placeholder="Coffee lover · Photographer · Night owl"
                      className={inputClass}
                    />
                  </div>

                  {/* Bio */}
                  <div className="py-5 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-start">
                    <label htmlFor="pers-bio" className="text-xs font-medium text-[#71717A] md:pt-2.5">
                      Bio
                    </label>
                    <textarea
                      id="pers-bio"
                      rows={3}
                      value={personalData.bio || ''}
                      onChange={(e) => setPersonalData((p) => ({ ...p, bio: e.target.value }))}
                      placeholder="Tell people who you are, what you're into, or how to say hi..."
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  {/* Current Mood / Status */}
                  <div className="py-5 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                    <label htmlFor="pers-status" className="text-xs font-medium text-[#71717A]">
                      Current Mood / Note
                    </label>
                    <input
                      id="pers-status"
                      type="text"
                      value={personalData.statusNote || ''}
                      onChange={(e) =>
                        setPersonalData((p) => ({ ...p, statusNote: e.target.value }))
                      }
                      placeholder="Always down for iced matcha or weekend rides"
                      className={inputClass}
                    />
                  </div>

                  {/* Location */}
                  <div className="py-5 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                    <label htmlFor="pers-loc" className="text-xs font-medium text-[#71717A]">
                      City / Location
                    </label>
                    <input
                      id="pers-loc"
                      type="text"
                      value={personalData.location || ''}
                      onChange={(e) =>
                        setPersonalData((p) => ({ ...p, location: e.target.value }))
                      }
                      placeholder="Makati, Philippines"
                      className={inputClass}
                    />
                  </div>

                  {/* Interests */}
                  <div className="py-5 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-3 md:gap-8 items-start">
                    <div className="md:pt-2">
                      <span className="text-xs font-medium text-[#71717A] block">Interests</span>
                      <span className="text-[11px] text-[#A1A1AA] block mt-0.5">
                        Up to 8 hobbies or passions
                      </span>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={newInterest}
                          onChange={(e) => setNewInterest(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddInterest();
                            }
                          }}
                          placeholder="Photography, Coffee, Travel, Music..."
                          className={`${inputClass} flex-1`}
                        />
                        <button
                          type="button"
                          onClick={handleAddInterest}
                          disabled={!newInterest.trim()}
                          className="px-4 py-2.5 bg-[#111111] hover:bg-[#222222] disabled:opacity-40 text-white rounded-xl font-medium cursor-pointer text-xs whitespace-nowrap transition-colors"
                        >
                          Add
                        </button>
                      </div>

                      {(personalData.interests || []).length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {(personalData.interests || []).map((interest) => (
                            <span
                              key={interest}
                              className="inline-flex items-center gap-1.5 bg-[#F4F4F5] px-3 py-1.5 rounded-full text-[#111111] text-xs font-medium"
                            >
                              <span>{interest}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveInterest(interest)}
                                className="text-[#71717A] hover:text-red-600 cursor-pointer transition-colors"
                                aria-label={`Remove ${interest}`}
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Business Name */}
                  <div className="py-5 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                    <label htmlFor="biz-name" className="text-xs font-medium text-[#71717A]">
                      Name
                    </label>
                    <input
                      id="biz-name"
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      required
                      className={inputClass}
                    />
                  </div>

                  {/* Category */}
                  <div className="py-5 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                    <label htmlFor="biz-category" className="text-xs font-medium text-[#71717A]">
                      Category
                    </label>
                    <input
                      id="biz-category"
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="Cafe, Salon, Clinic..."
                      className={inputClass}
                    />
                  </div>

                  {/* Tagline */}
                  <div className="py-5 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                    <label htmlFor="biz-tagline" className="text-xs font-medium text-[#71717A]">
                      Tagline
                    </label>
                    <input
                      id="biz-tagline"
                      type="text"
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      placeholder="Short line shown on your card"
                      className={inputClass}
                    />
                  </div>
                </>
              )}
            </motion.div>
          )}

          {/* TAB 2: Links */}
          {activeEditorTab === 'links' && (
            <motion.div
              key="editor-links"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              {isPersonal ? (
                <>
                  {/* Social Media Showcase (Personal) */}
                  <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl px-6 divide-y divide-black/[0.05]">
                    <div className="py-4">
                      <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#111111]">
                        Social Media
                      </h2>
                      <p className="text-xs text-[#71717A] mt-0.5">
                        Enter your @username or full link — filled socials appear automatically in
                        your card grid.
                      </p>
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <label htmlFor="pers-ig" className="text-xs font-medium text-[#71717A]">
                        Instagram
                      </label>
                      <input
                        id="pers-ig"
                        type="text"
                        value={personalData.instagramUrl || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, instagramUrl: e.target.value }))
                        }
                        placeholder="@username or https://instagram.com/..."
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <label htmlFor="pers-tt" className="text-xs font-medium text-[#71717A]">
                        TikTok
                      </label>
                      <input
                        id="pers-tt"
                        type="text"
                        value={personalData.tiktokUrl || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, tiktokUrl: e.target.value }))
                        }
                        placeholder="@username or https://tiktok.com/@..."
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <label htmlFor="pers-fb" className="text-xs font-medium text-[#71717A]">
                        Facebook
                      </label>
                      <input
                        id="pers-fb"
                        type="text"
                        value={personalData.facebookUrl || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, facebookUrl: e.target.value }))
                        }
                        placeholder="username or https://facebook.com/..."
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <label htmlFor="pers-threads" className="text-xs font-medium text-[#71717A]">
                        Threads
                      </label>
                      <input
                        id="pers-threads"
                        type="text"
                        value={personalData.threadsUrl || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, threadsUrl: e.target.value }))
                        }
                        placeholder="@username or https://threads.net/@..."
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <label htmlFor="pers-x" className="text-xs font-medium text-[#71717A]">
                        X (Twitter)
                      </label>
                      <input
                        id="pers-x"
                        type="text"
                        value={personalData.xUrl || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, xUrl: e.target.value }))
                        }
                        placeholder="@username or https://x.com/..."
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <label htmlFor="pers-yt" className="text-xs font-medium text-[#71717A]">
                        YouTube
                      </label>
                      <input
                        id="pers-yt"
                        type="text"
                        value={personalData.youtubeUrl || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, youtubeUrl: e.target.value }))
                        }
                        placeholder="@channel or https://youtube.com/@..."
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <label htmlFor="pers-spotify" className="text-xs font-medium text-[#71717A]">
                        Spotify / Playlist
                      </label>
                      <input
                        id="pers-spotify"
                        type="url"
                        value={personalData.spotifyUrl || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, spotifyUrl: e.target.value }))
                        }
                        placeholder="https://open.spotify.com/..."
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <label htmlFor="pers-tg" className="text-xs font-medium text-[#71717A]">
                        Telegram
                      </label>
                      <input
                        id="pers-tg"
                        type="text"
                        value={personalData.telegramUrl || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, telegramUrl: e.target.value }))
                        }
                        placeholder="@username or https://t.me/..."
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <label htmlFor="pers-discord" className="text-xs font-medium text-[#71717A]">
                        Discord
                      </label>
                      <input
                        id="pers-discord"
                        type="text"
                        value={personalData.discordHandle || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, discordHandle: e.target.value }))
                        }
                        placeholder="username (tap to copy on card)"
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <label htmlFor="pers-snap" className="text-xs font-medium text-[#71717A]">
                        Snapchat
                      </label>
                      <input
                        id="pers-snap"
                        type="text"
                        value={personalData.snapchatUrl || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, snapchatUrl: e.target.value }))
                        }
                        placeholder="@username or https://snapchat.com/add/..."
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <label htmlFor="pers-li" className="text-xs font-medium text-[#71717A]">
                        LinkedIn
                      </label>
                      <input
                        id="pers-li"
                        type="url"
                        value={personalData.linkedinUrl || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, linkedinUrl: e.target.value }))
                        }
                        placeholder="https://linkedin.com/in/..."
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <label htmlFor="pers-gh" className="text-xs font-medium text-[#71717A]">
                        GitHub
                      </label>
                      <input
                        id="pers-gh"
                        type="text"
                        value={personalData.githubUrl || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, githubUrl: e.target.value }))
                        }
                        placeholder="username or https://github.com/..."
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <label htmlFor="pers-web" className="text-xs font-medium text-[#71717A]">
                        Personal Website
                      </label>
                      <input
                        id="pers-web"
                        type="url"
                        value={personalData.portfolioUrl || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, portfolioUrl: e.target.value }))
                        }
                        placeholder="https://yoursite.com"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Direct Contact (Personal) */}
                  <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl px-6 divide-y divide-black/[0.05]">
                    <div className="py-4">
                      <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#111111]">
                        Direct Contact
                      </h2>
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <label htmlFor="pers-phone" className="text-xs font-medium text-[#71717A]">
                        Phone
                      </label>
                      <input
                        id="pers-phone"
                        type="text"
                        value={personalData.phone || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, phone: e.target.value }))
                        }
                        placeholder="+63 917 123 4567"
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <label htmlFor="pers-email" className="text-xs font-medium text-[#71717A]">
                        Public Email
                      </label>
                      <input
                        id="pers-email"
                        type="email"
                        value={personalData.email || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, email: e.target.value }))
                        }
                        placeholder="you@gmail.com"
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <label htmlFor="pers-msgr" className="text-xs font-medium text-[#71717A]">
                        Messenger
                      </label>
                      <input
                        id="pers-msgr"
                        type="text"
                        value={personalData.messengerUrl || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, messengerUrl: e.target.value }))
                        }
                        placeholder="username or https://m.me/..."
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <label htmlFor="pers-wa" className="text-xs font-medium text-[#71717A]">
                        WhatsApp
                      </label>
                      <input
                        id="pers-wa"
                        type="text"
                        value={personalData.whatsappNumber || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, whatsappNumber: e.target.value }))
                        }
                        placeholder="+63 917..."
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <label htmlFor="pers-viber" className="text-xs font-medium text-[#71717A]">
                        Viber
                      </label>
                      <input
                        id="pers-viber"
                        type="text"
                        value={personalData.viberNumber || ''}
                        onChange={(e) =>
                          setPersonalData((p) => ({ ...p, viberNumber: e.target.value }))
                        }
                        placeholder="+63 917..."
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Featured Custom Links (Personal) */}
                  <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl p-6 space-y-4">
                    <div>
                      <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#111111]">
                        Highlights & Custom Links
                      </h2>
                      <p className="text-xs text-[#71717A] mt-0.5">
                        Share a favorite playlist, photo album, wishlist, vlog, or anything else.
                      </p>
                    </div>

                    {(personalData.customLinks || []).length > 0 && (
                      <div className="divide-y divide-black/[0.05] rounded-2xl ring-1 ring-black/[0.06] overflow-hidden">
                        {(personalData.customLinks || []).map((linkItem) => (
                          <div
                            key={linkItem.id}
                            className="px-4 py-3 flex items-center justify-between gap-3 bg-white"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="w-8 h-8 rounded-xl bg-[#F4F4F5] flex items-center justify-center text-[#52525B] shrink-0">
                                <Link2 className="w-3.5 h-3.5" />
                              </span>
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-[#111111] truncate">
                                  {linkItem.label}
                                </p>
                                <p className="text-[11px] text-[#71717A] font-mono truncate">
                                  {linkItem.url}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveCustomLink(linkItem.id)}
                              className="p-1.5 rounded-full text-[#A1A1AA] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                              aria-label={`Remove ${linkItem.label}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_1.4fr_auto] gap-2">
                      <input
                        type="text"
                        value={newCustomLabel}
                        onChange={(e) => setNewCustomLabel(e.target.value)}
                        placeholder="Label (e.g. Book a call)"
                        className={inputClass}
                      />
                      <input
                        type="url"
                        value={newCustomUrl}
                        onChange={(e) => setNewCustomUrl(e.target.value)}
                        placeholder="https://cal.com/..."
                        className={inputClass}
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomLink}
                        disabled={!newCustomLabel.trim() || !newCustomUrl.trim()}
                        className="px-4 py-2.5 bg-[#111111] hover:bg-[#222222] disabled:opacity-40 text-white text-xs font-medium rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Reviews */}
                  <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl px-6 divide-y divide-black/[0.05]">
                    <div className="py-4">
                      <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#111111]">
                        Reviews
                      </h2>
                    </div>

                    <div className="py-5 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2.5 md:gap-8 items-center">
                      <div className="flex items-center justify-between md:justify-start md:gap-3">
                        <label htmlFor="google-review" className="text-xs font-medium text-[#71717A]">
                          Google
                        </label>
                        <ToggleSwitch
                          checked={Boolean(buttons.googleReview)}
                          onChange={() => handleToggle('googleReview')}
                          label="Toggle Google Review"
                        />
                      </div>
                      <input
                        id="google-review"
                        type="url"
                        value={googleReviewUrl}
                        onChange={(e) => setGoogleReviewUrl(e.target.value)}
                        placeholder="https://g.page/r/.../review"
                        className={inputClass}
                      />
                    </div>

                    <div className="py-5 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2.5 md:gap-8 items-center">
                      <div className="flex items-center justify-between md:justify-start md:gap-3">
                        <label htmlFor="fb-review" className="text-xs font-medium text-[#71717A]">
                          Facebook
                        </label>
                        <ToggleSwitch
                          checked={Boolean(buttons.facebookReview)}
                          onChange={() => handleToggle('facebookReview')}
                          label="Toggle Facebook Review"
                        />
                      </div>
                      <input
                        id="fb-review"
                        type="url"
                        value={facebookReviewUrl}
                        onChange={(e) => setFacebookReviewUrl(e.target.value)}
                        placeholder="https://facebook.com/..."
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Social & Web */}
                  <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl px-6 divide-y divide-black/[0.05]">
                    <div className="py-4">
                      <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#111111]">
                        Social & Web
                      </h2>
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <div className="flex items-center justify-between md:justify-start md:gap-3">
                        <label htmlFor="ig-url" className="text-xs font-medium text-[#71717A]">
                          Instagram
                        </label>
                        <ToggleSwitch
                          checked={Boolean(buttons.instagram)}
                          onChange={() => handleToggle('instagram')}
                          label="Toggle Instagram"
                        />
                      </div>
                      <input
                        id="ig-url"
                        type="url"
                        value={instagramUrl}
                        onChange={(e) => setInstagramUrl(e.target.value)}
                        placeholder="https://instagram.com/..."
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <div className="flex items-center justify-between md:justify-start md:gap-3">
                        <label htmlFor="tt-url" className="text-xs font-medium text-[#71717A]">
                          TikTok
                        </label>
                        <ToggleSwitch
                          checked={Boolean(buttons.tiktok)}
                          onChange={() => handleToggle('tiktok')}
                          label="Toggle TikTok"
                        />
                      </div>
                      <input
                        id="tt-url"
                        type="url"
                        value={tiktokUrl}
                        onChange={(e) => setTiktokUrl(e.target.value)}
                        placeholder="https://tiktok.com/@..."
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <div className="flex items-center justify-between md:justify-start md:gap-3">
                        <label htmlFor="viber-num" className="text-xs font-medium text-[#71717A]">
                          Viber
                        </label>
                        <ToggleSwitch
                          checked={Boolean(buttons.viber)}
                          onChange={() => handleToggle('viber')}
                          label="Toggle Viber"
                        />
                      </div>
                      <input
                        id="viber-num"
                        type="text"
                        value={viberNumber}
                        onChange={(e) => setViberNumber(e.target.value)}
                        placeholder="+63 917..."
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <div className="flex items-center justify-between md:justify-start md:gap-3">
                        <label htmlFor="wa-num" className="text-xs font-medium text-[#71717A]">
                          WhatsApp
                        </label>
                        <ToggleSwitch
                          checked={Boolean(buttons.whatsapp)}
                          onChange={() => handleToggle('whatsapp')}
                          label="Toggle WhatsApp"
                        />
                      </div>
                      <input
                        id="wa-num"
                        type="text"
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        placeholder="+63 917..."
                        className={inputClass}
                      />
                    </div>

                    <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                      <div className="flex items-center justify-between md:justify-start md:gap-3">
                        <label htmlFor="web-url" className="text-xs font-medium text-[#71717A]">
                          Website
                        </label>
                        <ToggleSwitch
                          checked={Boolean(buttons.website)}
                          onChange={() => handleToggle('website')}
                          label="Toggle Website"
                        />
                      </div>
                      <input
                        id="web-url"
                        type="url"
                        value={websiteUrl}
                        onChange={(e) => setWebsiteUrl(e.target.value)}
                        placeholder="https://yourbusiness.com"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Package 2 Quick Contacts & Hours */}
                  {owner.package === 'Package 2' && (
                    <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl px-6 divide-y divide-black/[0.05]">
                      <div className="py-4">
                        <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#111111]">
                          Contact & Hours
                        </h2>
                      </div>

                      <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                        <label className="text-xs font-medium text-[#71717A]">Phone</label>
                        <input
                          type="text"
                          value={quickContacts.phone || ''}
                          onChange={(e) =>
                            setQuickContacts((q) => ({ ...q, phone: e.target.value }))
                          }
                          placeholder="+63 917 123 4567"
                          className={inputClass}
                        />
                      </div>

                      <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                        <label className="text-xs font-medium text-[#71717A]">Messenger</label>
                        <input
                          type="url"
                          value={quickContacts.messengerUrl || ''}
                          onChange={(e) =>
                            setQuickContacts((q) => ({ ...q, messengerUrl: e.target.value }))
                          }
                          placeholder="https://m.me/yourpage"
                          className={inputClass}
                        />
                      </div>

                      <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                        <label className="text-xs font-medium text-[#71717A]">Google Maps</label>
                        <input
                          type="url"
                          value={quickContacts.directionsUrl || ''}
                          onChange={(e) =>
                            setQuickContacts((q) => ({ ...q, directionsUrl: e.target.value }))
                          }
                          placeholder="https://maps.google.com/?q=..."
                          className={inputClass}
                        />
                      </div>

                      <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                        <label className="text-xs font-medium text-[#71717A]">Mon – Fri</label>
                        <input
                          type="text"
                          value={businessHours.monday || ''}
                          onChange={(e) =>
                            setBusinessHours((h) => ({
                              ...h,
                              monday: e.target.value,
                              tuesday: e.target.value,
                              wednesday: e.target.value,
                              thursday: e.target.value,
                              friday: e.target.value
                            }))
                          }
                          placeholder="09:00 AM - 08:00 PM"
                          className={inputClass}
                        />
                      </div>

                      <div className="py-4 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-2 md:gap-8 items-center">
                        <label className="text-xs font-medium text-[#71717A]">Sat – Sun</label>
                        <input
                          type="text"
                          value={businessHours.saturday || ''}
                          onChange={(e) =>
                            setBusinessHours((h) => ({
                              ...h,
                              saturday: e.target.value,
                              sunday: e.target.value
                            }))
                          }
                          placeholder="10:00 AM - 10:00 PM"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          )}

          {/* TAB 3: Catalog (Package 2 Business only) */}
          {activeEditorTab === 'catalog' && !isPersonal && owner.package === 'Package 2' && (
            <motion.div
              key="editor-catalog"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="bg-white ring-1 ring-black/[0.06] rounded-3xl p-6 space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-black/[0.05]">
                <span className="text-[15px] font-semibold tracking-[-0.015em] text-[#111111]">
                  Display
                </span>
                <div className="inline-flex p-1 bg-[#F4F4F5] rounded-full gap-0.5 self-start">
                  {(
                    [
                      { value: 'menu', label: 'Menu' },
                      { value: 'services', label: 'Services' },
                      { value: 'both', label: 'Both' }
                    ] as const
                  ).map((mode) => {
                    const active = displayMode === mode.value;
                    return (
                      <button
                        key={mode.value}
                        type="button"
                        onClick={() => setDisplayMode(mode.value)}
                        className={`relative px-3.5 py-1 text-xs font-medium rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                          active ? 'text-[#111111]' : 'text-[#71717A] hover:text-[#111111]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="catalog-display-mode"
                            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                            className="absolute inset-0 bg-white rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                          />
                        )}
                        <span className="relative z-10">{mode.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {displayMode === 'both' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveCatalogTab('menu')}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors cursor-pointer ${
                      activeCatalogTab === 'menu'
                        ? 'bg-[#111111] text-white'
                        : 'bg-[#F4F4F5] text-[#71717A] hover:text-[#111111]'
                    }`}
                  >
                    Menu (
                    {package2Data.items.filter((i) => (i.type || 'menu') === 'menu').length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveCatalogTab('service')}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors cursor-pointer ${
                      activeCatalogTab === 'service'
                        ? 'bg-[#111111] text-white'
                        : 'bg-[#F4F4F5] text-[#71717A] hover:text-[#111111]'
                    }`}
                  >
                    Services (
                    {package2Data.items.filter((i) => (i.type || 'menu') === 'service').length})
                  </button>
                </div>
              )}

              {displayMode === 'menu' && renderCatalogEditorForType('menu', 'Menu')}
              {displayMode === 'services' && renderCatalogEditorForType('service', 'Services')}
              {displayMode === 'both' &&
                activeCatalogTab === 'menu' &&
                renderCatalogEditorForType('menu', 'Menu')}
              {displayMode === 'both' &&
                activeCatalogTab === 'service' &&
                renderCatalogEditorForType('service', 'Services')}
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      {/* Add Item Modal */}
      <AnimatePresence>
        {isAddItemModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setIsAddItemModalOpen(false)}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: 'spring', stiffness: 440, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl ring-1 ring-black/[0.08] max-w-md w-full p-6 shadow-2xl space-y-5 text-[#111111]"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-[16px] tracking-[-0.015em]">
                  New {addingItemType === 'menu' ? 'Item' : 'Service'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAddItemModalOpen(false)}
                  className="text-[#71717A] hover:text-[#111111] w-8 h-8 rounded-full hover:bg-[#F4F4F5] flex items-center justify-center cursor-pointer transition-colors"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAddItemSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#71717A] mb-1.5">Name</label>
                  <input
                    type="text"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    placeholder={
                      addingItemType === 'menu' ? 'Caramel Macchiato' : '60-min Massage'
                    }
                    required
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#71717A] mb-1.5">
                      Price
                    </label>
                    <input
                      type="text"
                      value={itemPrice}
                      onChange={(e) => setItemPrice(e.target.value)}
                      placeholder="₱160"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#71717A] mb-1.5">
                      Category
                    </label>
                    <select
                      value={itemCategory}
                      onChange={(e) => setItemCategory(e.target.value)}
                      className={inputClass}
                    >
                      {package2Data.categories
                        .filter((c) => (c.type || 'menu') === addingItemType)
                        .map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#71717A] mb-1.5">
                    Description
                  </label>
                  <textarea
                    value={itemDesc}
                    onChange={(e) => setItemDesc(e.target.value)}
                    placeholder="Optional note"
                    rows={2}
                    className={`${inputClass} resize-none`}
                  />
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#F4F4F5] ring-1 ring-black/[0.06] overflow-hidden flex items-center justify-center shrink-0">
                    {itemPhoto ? (
                      <img src={itemPhoto} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-4 h-4 text-[#A1A1AA]" />
                    )}
                  </div>
                  <label className="px-4 py-2 bg-[#F4F4F5] hover:bg-[#E4E4E7] rounded-full text-[#111111] text-xs font-medium cursor-pointer transition-colors">
                    <span>{itemPhoto ? 'Replace photo' : 'Upload photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleItemPhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-5 pt-1 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer text-[#52525B]">
                    <input
                      type="checkbox"
                      checked={itemFeatured}
                      onChange={(e) => setItemFeatured(e.target.checked)}
                      className="accent-[#111111] rounded"
                    />
                    <span>Featured</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-[#52525B]">
                    <input
                      type="checkbox"
                      checked={itemAvailable}
                      onChange={(e) => setItemAvailable(e.target.checked)}
                      className="accent-[#111111] rounded"
                    />
                    <span>Visible</span>
                  </label>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddItemModalOpen(false)}
                    className="px-4 py-2 text-xs font-medium text-[#71717A] hover:text-[#111111] hover:bg-[#F4F4F5] rounded-full cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingCatalog}
                    className="px-5 py-2 bg-[#111111] hover:bg-[#222222] disabled:opacity-50 text-white text-xs font-medium rounded-full cursor-pointer transition-colors"
                  >
                    {isSavingCatalog ? 'Saving...' : 'Add'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contextual Floating Save Pill */}
      <AnimatePresence>
        {showFloatingBar && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="fixed bottom-24 lg:bottom-6 left-4 right-4 lg:left-[256px] flex justify-center z-40 pointer-events-none"
          >
            <div className="pointer-events-auto flex items-center gap-3 sm:gap-4 px-4 py-2 rounded-full bg-[#111111] text-white shadow-[0_16px_40px_rgba(0,0,0,0.28)] ring-1 ring-white/10">
              <div className="text-xs font-medium pl-1.5 whitespace-nowrap">
                {saveStatus === 'success' ? (
                  <span className="text-emerald-400 inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    Changes saved
                  </span>
                ) : saveStatus === 'error' ? (
                  <span className="text-red-400">Save failed</span>
                ) : (
                  <span className="text-white/85">Unsaved changes</span>
                )}
              </div>

              {hasUnsavedChanges && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isSavingProfile}
                    onClick={resetDraftToOwner}
                    className="px-3 py-1.5 text-xs font-medium text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    disabled={isSavingProfile}
                    onClick={() => handleSave()}
                    className="px-4 py-1.5 bg-white hover:bg-[#F4F4F5] disabled:opacity-50 text-[#111111] font-semibold text-xs rounded-full transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {isSavingProfile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{isSavingProfile ? 'Saving...' : 'Save'}</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
