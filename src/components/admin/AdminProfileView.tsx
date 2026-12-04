import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Package2Data, MenuItem, MenuCategory, BusinessOwner } from '../../types';
import { getProfileSnapshot, getOwnerSnapshot } from '../../utils/profileSnapshot';
import {
  Store,
  Save,
  CheckCircle2,
  Smartphone,
  ExternalLink,
  Info,
  Radio,
  Plus,
  Trash2,
  Camera,
  Clock,
  Phone,
  MessageSquare,
  MapPin,
  Sparkles,
  ShieldCheck,
  Layers,
  Link as LinkIcon,
  HelpCircle,
  AlertCircle,
  X,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export const AdminProfileView: React.FC = () => {
  const {
    currentAdminBusinessOwner,
    updateBusinessOwnerProfile,
    setActiveAdminTab,
    requestAdminTabNavigation,
    setHasUnsavedProfileChanges
  } = useApp();

  const owner = currentAdminBusinessOwner;
  if (!owner) return null;

  const [activeEditorTab, setActiveEditorTab] = useState<'details' | 'links' | 'catalog'>('details');

  const [businessName, setBusinessName] = useState(owner.businessName);
  const [tagline, setTagline] = useState(owner.tagline);
  const [category, setCategory] = useState(owner.category);
  const [logoUrl, setLogoUrl] = useState(owner.logoUrl || '');

  const [googleReviewUrl, setGoogleReviewUrl] = useState(owner.socialLinks.googleReviewUrl);
  const [facebookReviewUrl, setFacebookReviewUrl] = useState(owner.socialLinks.facebookReviewUrl);
  const [instagramUrl, setInstagramUrl] = useState(owner.socialLinks.instagramUrl || '');
  const [tiktokUrl, setTiktokUrl] = useState(owner.socialLinks.tiktokUrl || '');
  const [viberNumber, setViberNumber] = useState(owner.socialLinks.viberNumber || '');
  const [whatsappNumber, setWhatsappNumber] = useState(owner.socialLinks.whatsappNumber || '');
  const [websiteUrl, setWebsiteUrl] = useState(owner.socialLinks.websiteUrl || '');

  const [buttons, setButtons] = useState({ ...owner.enabledButtons });

  // Package 2 state with migration and Menu + Services support
  const rawPkg2 = owner.package2Data;
  const initialDisplayMode = rawPkg2?.displayMode || (rawPkg2?.sectionTitle === 'Services' ? 'services' : 'menu');
  const defaultPkg2: Package2Data = rawPkg2 ? {
    displayMode: initialDisplayMode,
    sectionTitle: rawPkg2.sectionTitle,
    categories: (rawPkg2.categories && rawPkg2.categories.length > 0)
      ? rawPkg2.categories.map(c => ({
          ...c,
          type: c.type || (rawPkg2.sectionTitle === 'Services' ? 'service' : 'menu')
        }))
      : [
          { id: 'cat-m1', name: 'Best Sellers', type: 'menu' },
          { id: 'cat-s1', name: 'Core Services', type: 'service' }
        ],
    items: (rawPkg2.items || []).map(i => ({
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
  } : {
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

  // Modal form state for adding item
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

  const getProfileSnapshot = (
    bName: string,
    tag: string,
    cat: string,
    logo: string,
    gReview: string,
    fReview: string,
    ig: string,
    tt: string,
    viber: string,
    wa: string,
    web: string,
    btns: typeof owner.enabledButtons,
    qc: { phone?: string; messengerUrl?: string; directionsUrl?: string },
    bh: { enabled?: boolean; monday?: string; tuesday?: string; wednesday?: string; thursday?: string; friday?: string; saturday?: string; sunday?: string },
    dMode: string
  ) => ({
    businessName: (bName || '').trim(),
    tagline: (tag || '').trim(),
    category: (cat || '').trim(),
    logoUrl: (logo || '').trim(),
    googleReviewUrl: (gReview || '').trim(),
    facebookReviewUrl: (fReview || '').trim(),
    instagramUrl: (ig || '').trim(),
    tiktokUrl: (tt || '').trim(),
    viberNumber: (viber || '').trim(),
    whatsappNumber: (wa || '').trim(),
    websiteUrl: (web || '').trim(),
    enabledButtons: {
      googleReview: Boolean(btns?.googleReview),
      facebookReview: Boolean(btns?.facebookReview),
      instagram: Boolean(btns?.instagram),
      tiktok: Boolean(btns?.tiktok),
      viber: Boolean(btns?.viber),
      website: Boolean(btns?.website)
    },
    quickContacts: {
      phone: (qc?.phone || '').trim(),
      messengerUrl: (qc?.messengerUrl || '').trim(),
      directionsUrl: (qc?.directionsUrl || '').trim()
    },
    businessHours: {
      enabled: bh?.enabled !== false,
      monday: (bh?.monday || '').trim(),
      tuesday: (bh?.tuesday || '').trim(),
      wednesday: (bh?.wednesday || '').trim(),
      thursday: (bh?.thursday || '').trim(),
      friday: (bh?.friday || '').trim(),
      saturday: (bh?.saturday || '').trim(),
      sunday: (bh?.sunday || '').trim()
    },
    displayMode: dMode || 'menu'
  });

  const getOwnerSnapshot = (o: BusinessOwner) => {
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
    return getProfileSnapshot(
      o.businessName,
      o.tagline,
      o.category,
      o.logoUrl || '',
      o.socialLinks.googleReviewUrl,
      o.socialLinks.facebookReviewUrl,
      o.socialLinks.instagramUrl || '',
      o.socialLinks.tiktokUrl || '',
      o.socialLinks.viberNumber || '',
      o.socialLinks.whatsappNumber || '',
      o.socialLinks.websiteUrl || '',
      o.enabledButtons,
      qc,
      bh,
      initialMode
    );
  };

  const [savedSnapshot, setSavedSnapshot] = useState(() => getOwnerSnapshot(owner));

  useEffect(() => {
    const newSnap = getOwnerSnapshot(owner);
    setSavedSnapshot(newSnap);
    setBusinessName(owner.businessName);
    setTagline(owner.tagline);
    setCategory(owner.category);
    setLogoUrl(owner.logoUrl || '');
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
  }, [owner.id]);

  const currentSnapshot = getProfileSnapshot(
    businessName, tagline, category, logoUrl,
    googleReviewUrl, facebookReviewUrl, instagramUrl, tiktokUrl, viberNumber, whatsappNumber, websiteUrl,
    buttons, quickContacts, businessHours, displayMode
  );

  const hasUnsavedChanges = JSON.stringify(currentSnapshot) !== JSON.stringify(savedSnapshot);

  useEffect(() => {
    setHasUnsavedProfileChanges(hasUnsavedChanges);
  }, [hasUnsavedChanges, setHasUnsavedProfileChanges]);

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
        let sw = img.width, sh = img.height, sx = 0, sy = 0;
        if (sw > sh) { sx = (sw - sh) / 2; sw = sh; } else { sy = (sh - sw) / 2; sh = sw; }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetSize, targetSize);
        let quality = 0.8;
        let dataUrl = canvas.toDataURL('image/webp', quality);
        while (dataUrl.length > 200000 && quality > 0.3) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/webp', quality);
        }
        setLogoUrl(dataUrl);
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
        let sw = img.width, sh = img.height, sx = 0, sy = 0;
        if (sw > sh) { sx = (sw - sh) / 2; sw = sh; } else { sy = (sh - sw) / 2; sh = sw; }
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
    const catList = package2Data.categories.filter(c => (c.type || 'menu') === type);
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
    const fallbackCategory = package2Data.categories.find(c => (c.type || 'menu') === type)?.name || (type === 'menu' ? 'General' : 'General Service');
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
      items: package2Data.items.map((i) => i.id === itemId ? { ...i, isAvailable: i.isAvailable === false ? true : false } : i)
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
      const existingPkg2 = (owner.package2Data || {}) as Partial<Package2Data>;
      const updatedPackage2Data = owner.package === 'Package 2' ? {
        ...existingPkg2,
        ...package2Data,
        displayMode,
        quickContacts,
        businessHours,
        items: existingPkg2.items || package2Data.items || [],
        categories: existingPkg2.categories || package2Data.categories || [],
        lastUpdatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
      } : undefined;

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
      const updatedSnapshot = getProfileSnapshot(
        businessName, tagline, category, logoUrl,
        googleReviewUrl, facebookReviewUrl, instagramUrl, tiktokUrl, viberNumber, whatsappNumber, websiteUrl,
        buttons, quickContacts, businessHours, displayMode
      );
      setSavedSnapshot(updatedSnapshot);
      setHasUnsavedProfileChanges(false);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
      return true;
    } catch (err) {
      setSaveStatus('error');
      return false;
    } finally {
      setIsSavingProfile(false);
    }
  };

  const renderCatalogEditorForType = (sectionType: 'menu' | 'service', sectionTitle: string) => {
    const categoriesForType = package2Data.categories.filter((c) => (c.type || 'menu') === sectionType);
    const itemsForType = package2Data.items.filter((i) => (i.type || 'menu') === sectionType);

    return (
      <div className="space-y-6 pt-2">
        {/* Action Header: Existing Items First with Add Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">{sectionTitle} Offerings</h3>
            <span className="text-[11px] text-slate-500 font-mono">{itemsForType.length} items listed · {categoriesForType.length} categories</span>
          </div>

          <button
            type="button"
            onClick={() => handleOpenAddItemModal(sectionType)}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add {sectionTitle === 'Menu' ? 'Menu Item' : 'Service'}</span>
          </button>
        </div>

        {/* Existing Items List (First) */}
        <div className="space-y-2">
          {itemsForType.length === 0 ? (
            <div className="p-8 bg-slate-50 border border-slate-200 rounded-2xl text-center space-y-2">
              <p className="text-xs text-slate-500 font-medium">No {sectionTitle.toLowerCase()} items added yet.</p>
              <p className="text-[11px] text-slate-400">Click the "Add {sectionTitle === 'Menu' ? 'Menu Item' : 'Service'}" button above to list your first offering.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-2xs">
              {itemsForType.map((item) => (
                <div key={item.id} className="p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200 shadow-2xs">
                      {item.photoUrl ? (
                        <img src={item.photoUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400">No img</div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 truncate text-xs">{item.name}</span>
                        {item.price && <span className="font-mono text-teal-700 font-semibold text-xs">{item.price}</span>}
                        {item.isFeatured && <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-medium">Featured</span>}
                        {!item.isAvailable && <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-medium">Unavailable</span>}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{item.description} · <span className="text-slate-700 font-medium">{item.category}</span></p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isSavingCatalog}
                      onClick={() => handleToggleItemAvailability(item.id)}
                      className={`text-[10px] px-2.5 py-1 rounded-lg font-medium cursor-pointer transition-colors ${item.isAvailable !== false ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' : 'bg-amber-50 text-amber-700 hover:bg-amber-100'}`}
                    >
                      {item.isAvailable !== false ? 'Available' : 'Unavailable'}
                    </button>
                    <button
                      type="button"
                      disabled={isSavingCatalog}
                      onClick={() => handleDeleteItem(item.id)}
                      className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 cursor-pointer transition-colors"
                      title="Delete item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Compact / Collapsible Category Management Section */}
        <div className="pt-2 border-t border-slate-100 text-xs">
          <button
            type="button"
            onClick={() => setIsCategorySectionOpen(!isCategorySectionOpen)}
            className="w-full flex items-center justify-between py-2 px-3 bg-slate-50 hover:bg-slate-100 rounded-xl font-semibold text-slate-700 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <span>Manage {sectionTitle} Categories</span>
              <span className="text-[10px] font-mono text-slate-400 bg-white px-2 py-0.5 rounded border border-slate-200">
                {categoriesForType.length} active
              </span>
            </span>
            {isCategorySectionOpen ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
          </button>

          {isCategorySectionOpen && (
            <div className="p-4 bg-slate-50/80 border border-slate-200 rounded-xl mt-2 space-y-3 animate-in fade-in duration-150">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder={`New Category Name (e.g. ${sectionType === 'menu' ? 'Coffee, Pastries' : 'Consultations'})`}
                  className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-slate-800 flex-1 text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleAddCategory(sectionType)}
                  className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-medium cursor-pointer text-xs"
                >
                  Add Category
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {categoriesForType.length === 0 ? (
                  <p className="text-slate-400 italic text-[11px]">No categories created yet.</p>
                ) : (
                  categoriesForType.map((cat) => (
                    <div key={cat.id} className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1 rounded-full text-slate-700 text-xs shadow-2xs">
                      <span>{cat.name}</span>
                      {categoriesForType.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="text-slate-400 hover:text-red-600 ml-0.5 cursor-pointer font-bold"
                          title="Delete category"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-4xl pb-36">
      {/* Title & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Business Editor
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your store details, review links, contact actions, and catalog items.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            requestAdminTabNavigation('admin-preview');
          }}
          className="px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
        >
          <Smartphone className="w-3.5 h-3.5 text-teal-700" />
          <span>Preview Landing Page</span>
        </button>
      </div>

      {/* Editor Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveEditorTab('details')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${activeEditorTab === 'details' ? 'bg-teal-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
        >
          <Store className="w-3.5 h-3.5" />
          <span>Business Details</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveEditorTab('links')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${activeEditorTab === 'links' ? 'bg-teal-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
        >
          <LinkIcon className="w-3.5 h-3.5" />
          <span>Links & Contact</span>
        </button>
        {owner.package === 'Package 2' && (
          <button
            type="button"
            onClick={() => setActiveEditorTab('catalog')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${activeEditorTab === 'catalog' ? 'bg-teal-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Menu & Services</span>
          </button>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* TAB 1: Business Details */}
        {activeEditorTab === 'details' && (
          <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs space-y-4 animate-in fade-in duration-150">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900">
                Business Information & Branding
              </h2>
              <p className="text-xs text-slate-500">
                Appears prominently at the top of your digital business card.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2 flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="w-16 h-16 rounded-xl bg-white border border-slate-300 overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
                  {logoUrl ? (
                    <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" />
                  ) : (
                    <Store className="w-7 h-7 text-slate-400" />
                  )}
                </div>
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">Business Logo</label>
                  <label className="px-3 py-1.5 bg-white border border-slate-300 rounded text-slate-700 text-xs cursor-pointer hover:bg-slate-100 inline-flex items-center gap-1 shadow-2xs">
                    <Camera className="w-3.5 h-3.5 text-teal-600" />
                    <span>Upload Logo</span>
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                  </label>
                  <p className="text-[11px] text-slate-400 mt-1">Recommended: square image, WebP or JPEG.</p>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Business Name *
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-teal-500 text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Business Category
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. Specialty Cafe, Dental Clinic"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-teal-500 text-slate-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">
                  Tagline or Short Description
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="e.g. Artisanal Single-Origin Coffee & Fresh Pastries"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-teal-500 text-slate-900"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Links & Contact */}
        {activeEditorTab === 'links' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* Review Links */}
            <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs space-y-4">
              <div className="border-b border-slate-100 pb-3 flex items-start justify-between">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Public Review Links
                  </h2>
                  <p className="text-xs text-slate-500">
                    Direct URLs where customers leave Google and Facebook reviews.
                  </p>
                </div>
                <span className="text-[10px] text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded font-medium">
                  Anti-Review-Gating
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-semibold text-slate-700">
                      Google Review URL:
                    </label>
                    <button
                      type="button"
                      onClick={() => handleToggle('googleReview')}
                      className={`text-[11px] font-mono px-2 py-0.5 rounded font-medium transition-colors cursor-pointer ${
                        buttons.googleReview
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {buttons.googleReview ? 'Enabled (ON)' : 'Disabled (OFF)'}
                    </button>
                  </div>
                  <input
                    type="url"
                    value={googleReviewUrl}
                    onChange={(e) => setGoogleReviewUrl(e.target.value)}
                    placeholder="https://g.page/r/.../review"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-teal-500 text-slate-900 font-mono text-[11px]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-semibold text-slate-700">
                      Facebook Review URL:
                    </label>
                    <button
                      type="button"
                      onClick={() => handleToggle('facebookReview')}
                      className={`text-[11px] font-mono px-2 py-0.5 rounded font-medium transition-colors cursor-pointer ${
                        buttons.facebookReview
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {buttons.facebookReview ? 'Enabled (ON)' : 'Disabled (OFF)'}
                    </button>
                  </div>
                  <input
                    type="url"
                    value={facebookReviewUrl}
                    onChange={(e) => setFacebookReviewUrl(e.target.value)}
                    placeholder="https://facebook.com/..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-teal-500 text-slate-900 font-mono text-[11px]"
                  />
                </div>
              </div>
            </div>

            {/* Social & Contact Links */}
            <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900">
                  Additional Social & Quick Contacts
                </h2>
                <p className="text-xs text-slate-500">
                  Optional links and quick communication channels.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Instagram URL</label>
                  <input
                    type="url"
                    value={instagramUrl}
                    onChange={(e) => setInstagramUrl(e.target.value)}
                    placeholder="https://instagram.com/..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-slate-900 font-mono text-[11px]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">TikTok URL</label>
                  <input
                    type="url"
                    value={tiktokUrl}
                    onChange={(e) => setTiktokUrl(e.target.value)}
                    placeholder="https://tiktok.com/@..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-slate-900 font-mono text-[11px]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Viber Number</label>
                  <input
                    type="text"
                    value={viberNumber}
                    onChange={(e) => setViberNumber(e.target.value)}
                    placeholder="+63 917..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-slate-900 font-mono text-[11px]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">WhatsApp Number</label>
                  <input
                    type="text"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="+63 917..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-slate-900 font-mono text-[11px]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Official Website URL</label>
                  <input
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://yourbusiness.com"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-slate-900 font-mono text-[11px]"
                  />
                </div>
              </div>
            </div>

            {/* Package 2 Quick Contacts & Hours (if Package 2) */}
            {owner.package === 'Package 2' && (
              <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h2 className="text-sm font-bold text-slate-900">
                    Quick Action Buttons & Business Hours
                  </h2>
                  <p className="text-xs text-slate-500">
                    Phone, Messenger, Maps directions, and operating hours for customers.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-3">
                    <h3 className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-teal-600" />
                      <span>Action URLs</span>
                    </h3>
                    <div>
                      <label className="block text-slate-600 mb-1">Phone / Call Number:</label>
                      <input
                        type="text"
                        value={quickContacts.phone || ''}
                        onChange={(e) => setQuickContacts(q => ({ ...q, phone: e.target.value }))}
                        placeholder="+63 917 123 4567"
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1">Messenger Link:</label>
                      <input
                        type="url"
                        value={quickContacts.messengerUrl || ''}
                        onChange={(e) => setQuickContacts(q => ({ ...q, messengerUrl: e.target.value }))}
                        placeholder="https://m.me/yourpage"
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1">Google Maps Directions URL:</label>
                      <input
                        type="url"
                        value={quickContacts.directionsUrl || ''}
                        onChange={(e) => setQuickContacts(q => ({ ...q, directionsUrl: e.target.value }))}
                        placeholder="https://maps.google.com/?q=..."
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-teal-600" />
                      <span>Business Hours</span>
                    </h3>
                    <div>
                      <label className="block text-slate-600 mb-1">Weekday Hours (Mon-Fri):</label>
                      <input
                        type="text"
                        value={businessHours.monday || ''}
                        onChange={(e) => setBusinessHours(h => ({ ...h, monday: e.target.value, tuesday: e.target.value, wednesday: e.target.value, thursday: e.target.value, friday: e.target.value }))}
                        placeholder="09:00 AM - 08:00 PM"
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1">Weekend Hours (Sat-Sun):</label>
                      <input
                        type="text"
                        value={businessHours.saturday || ''}
                        onChange={(e) => setBusinessHours(h => ({ ...h, saturday: e.target.value, sunday: e.target.value }))}
                        placeholder="10:00 AM - 10:00 PM"
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-slate-800"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Menu & Services (Package 2 only) */}
        {activeEditorTab === 'catalog' && owner.package === 'Package 2' && (
          <div className="bg-white border-2 border-teal-600/40 rounded-lg p-5 shadow-sm space-y-6 animate-in fade-in duration-150">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold text-slate-900">Menu & Services Catalog</h2>
                  <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                    Package 2 Active
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Manage your interactive offerings with categories, photos, and availability.
                </p>
              </div>
              {package2Data.lastUpdatedAt && (
                <span className="text-[11px] text-slate-400 font-mono">
                  Updated: {package2Data.lastUpdatedAt}
                </span>
              )}
            </div>

            {/* Display Mode Selection */}
            <div className="space-y-2 text-xs">
              <label className="block font-semibold text-slate-700">
                Catalog Display Mode:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${displayMode === 'menu' ? 'bg-teal-50 border-teal-500 font-semibold text-teal-900' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>
                  <input
                    type="radio"
                    name="displayMode"
                    value="menu"
                    checked={displayMode === 'menu'}
                    onChange={() => setDisplayMode('menu')}
                    className="text-teal-600"
                  />
                  <div>
                    <span className="block font-bold">Menu only</span>
                    <span className="block text-[10px] text-slate-500">For cafes & restaurants</span>
                  </div>
                </label>

                <label className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${displayMode === 'services' ? 'bg-teal-50 border-teal-500 font-semibold text-teal-900' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>
                  <input
                    type="radio"
                    name="displayMode"
                    value="services"
                    checked={displayMode === 'services'}
                    onChange={() => setDisplayMode('services')}
                    className="text-teal-600"
                  />
                  <div>
                    <span className="block font-bold">Services only</span>
                    <span className="block text-[10px] text-slate-500">For salons & clinics</span>
                  </div>
                </label>

                <label className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${displayMode === 'both' ? 'bg-teal-50 border-teal-500 font-semibold text-teal-900' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>
                  <input
                    type="radio"
                    name="displayMode"
                    value="both"
                    checked={displayMode === 'both'}
                    onChange={() => setDisplayMode('both')}
                    className="text-teal-600"
                  />
                  <div>
                    <span className="block font-bold">Menu + Services</span>
                    <span className="block text-[10px] text-slate-500">Both sections visible</span>
                  </div>
                </label>
              </div>
            </div>

            {/* Catalog Tabs (If displayMode === 'both') */}
            {displayMode === 'both' && (
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveCatalogTab('menu')}
                  className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${activeCatalogTab === 'menu' ? 'bg-teal-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                >
                  Menu Catalog ({package2Data.items.filter(i => (i.type || 'menu') === 'menu').length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCatalogTab('service')}
                  className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${activeCatalogTab === 'service' ? 'bg-teal-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                >
                  Services Catalog ({package2Data.items.filter(i => (i.type || 'menu') === 'service').length})
                </button>
              </div>
            )}

            {/* Active Catalog Editor Section */}
            {displayMode === 'menu' && renderCatalogEditorForType('menu', 'Menu')}
            {displayMode === 'services' && renderCatalogEditorForType('service', 'Services')}
            {displayMode === 'both' && activeCatalogTab === 'menu' && renderCatalogEditorForType('menu', 'Menu')}
            {displayMode === 'both' && activeCatalogTab === 'service' && renderCatalogEditorForType('service', 'Services')}
          </div>
        )}
      </form>

      {/* Add Item Modal */}
      {isAddItemModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl space-y-4 text-slate-800 animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900">
                Add {addingItemType === 'menu' ? 'Menu Item' : 'Service Offering'}
              </h3>
              <button
                type="button"
                onClick={() => setIsAddItemModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddItemSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Item Name *</label>
                <input
                  type="text"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder={addingItemType === 'menu' ? 'e.g. Caramel Macchiato' : 'e.g. 60-min Massage'}
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Price / Rate</label>
                  <input
                    type="text"
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                    placeholder="e.g. ₱160 or $50"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:ring-1 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Category</label>
                  <select
                    value={itemCategory}
                    onChange={(e) => setItemCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:ring-1 focus:ring-teal-500 font-medium"
                  >
                    {package2Data.categories
                      .filter(c => (c.type || 'menu') === addingItemType)
                      .map(c => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Short Description</label>
                <textarea
                  value={itemDesc}
                  onChange={(e) => setItemDesc(e.target.value)}
                  placeholder="Describe ingredients, features, or duration..."
                  rows={2}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:ring-1 focus:ring-teal-500 resize-none"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Item Photo</label>
                <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div className="w-12 h-12 rounded-lg bg-white border border-slate-300 overflow-hidden flex items-center justify-center shrink-0">
                    {itemPhoto ? (
                      <img src={itemPhoto} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div>
                    <label className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-700 text-xs cursor-pointer hover:bg-slate-100 inline-flex items-center gap-1 shadow-2xs">
                      <span>Upload Photo</span>
                      <input type="file" accept="image/*" onChange={handleItemPhotoUpload} className="hidden" />
                    </label>
                    {itemPhoto && <span className="text-[11px] text-emerald-600 font-medium block mt-1">Photo attached</span>}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={itemFeatured}
                    onChange={(e) => setItemFeatured(e.target.checked)}
                    className="text-teal-600 rounded"
                  />
                  <span className="font-medium text-slate-700">Featured item</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={itemAvailable}
                    onChange={(e) => setItemAvailable(e.target.checked)}
                    className="text-teal-600 rounded"
                  />
                  <span className="font-medium text-slate-700">Available</span>
                </label>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddItemModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl hover:bg-slate-50 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingCatalog}
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white font-semibold rounded-xl shadow-xs cursor-pointer"
                >
                  {isSavingCatalog ? 'Saving...' : 'Save & Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sticky Save Bar */}
      <div className="fixed bottom-16 lg:bottom-0 left-0 right-0 lg:left-64 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 p-4 z-40 shadow-2xl flex items-center justify-between gap-4 max-w-7xl mx-auto px-6">
        <div className="flex items-center gap-3">
          <div className={`w-2.5 h-2.5 rounded-full ${hasUnsavedChanges ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
          <span className="text-xs text-slate-200 font-medium">
            {hasUnsavedChanges ? 'Unsaved changes in business profile' : 'All business details saved'}
          </span>
          {saveStatus === 'success' && <span className="text-xs text-emerald-400 font-mono">✓ Saved to database</span>}
          {saveStatus === 'error' && <span className="text-xs text-red-400 font-mono">⚠️ Save failed. Check permissions.</span>}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!hasUnsavedChanges || isSavingProfile}
            onClick={() => handleSave()}
            className="px-5 py-2.5 bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isSavingProfile ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
