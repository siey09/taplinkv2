import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Smartphone,
  Star,
  ExternalLink,
  MessageSquare,
  QrCode,
  Radio,
  CheckCircle2,
  Instagram,
  Share2,
  Phone,
  Globe,
  Edit,
  Clock,
  Search,
  MapPin,
  Menu as MenuIcon,
  Utensils,
  Briefcase
} from 'lucide-react';

export const AdminLandingPreviewView: React.FC = () => {
  const { currentAdminBusinessOwner, setActiveAdminTab, submitCustomerFeedback, updateBusinessOwnerProfile } = useApp();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerContact, setCustomerContact] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [showQrFallback, setShowQrFallback] = useState(false);

  // Package 2 simulator state
  const [selectedMenuCategory, setSelectedMenuCategory] = useState<string>('All');
  const [selectedServiceCategory, setSelectedServiceCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const owner = currentAdminBusinessOwner;
  if (!owner) return null;

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    submitCustomerFeedback(
      owner.id,
      rating,
      comment.trim(),
      customerName.trim() || undefined,
      customerContact.trim() || undefined,
      showQrFallback ? 'QR Code' : 'NFC Tap'
    );
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setComment('');
      setCustomerName('');
      setCustomerContact('');
    }, 2500);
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

  const pkg2 = owner.package2Data;
  const displayMode = pkg2?.displayMode || (pkg2?.sectionTitle === 'Services' ? 'services' : 'menu');
  const categories = pkg2?.categories || [];
  const items = pkg2?.items || [];

  const renderCatalogSection = (title: string, sectionType: 'menu' | 'service') => {
    const sectionItems = items.filter(i => (i.type || (displayMode === 'services' ? 'service' : 'menu')) === sectionType);
    if (sectionItems.length === 0) return null;

    const sectionCategories = categories.filter(c => (c.type || (displayMode === 'services' ? 'service' : 'menu')) === sectionType);
    const activeCatKey = sectionType === 'menu' ? selectedMenuCategory : selectedServiceCategory;
    const setActiveCatKey = sectionType === 'menu' ? setSelectedMenuCategory : setSelectedServiceCategory;

    const filtered = sectionItems.filter((item) => {
      const matchesCategory = activeCatKey === 'All' || (activeCatKey === 'Featured' ? item.isFeatured : item.category === activeCatKey);
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });

    return (
      <div className="pt-3 border-t border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
            <MenuIcon className="w-4 h-4 text-teal-600" />
            <span>{title}</span>
          </h4>
          {pkg2?.businessHours?.monday && (
            <span className="text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400" />
              <span>Open Today</span>
            </span>
          )}
        </div>

        {/* Search input */}
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${title.toLowerCase()}...`}
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-hidden"
          />
        </div>

        {/* Category filter pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
          <button
            type="button"
            onClick={() => setActiveCatKey('All')}
            className={`px-2.5 py-1 rounded-full whitespace-nowrap cursor-pointer transition-colors ${
              activeCatKey === 'All' ? 'bg-teal-600 text-white font-medium' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setActiveCatKey('Featured')}
            className={`px-2.5 py-1 rounded-full whitespace-nowrap cursor-pointer transition-colors ${
              activeCatKey === 'Featured' ? 'bg-teal-600 text-white font-medium' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Featured ⭐
          </button>
          {sectionCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCatKey(cat.name)}
              className={`px-2.5 py-1 rounded-full whitespace-nowrap cursor-pointer transition-colors ${
                activeCatKey === cat.name ? 'bg-teal-600 text-white font-medium' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Items List / Grid */}
        <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <p className="text-center text-xs text-slate-400 py-3">No items found.</p>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={`p-3 rounded-2xl border border-slate-200/90 bg-white hover:border-teal-400 transition-all flex items-center justify-between gap-3 shadow-2xs cursor-pointer ${item.isAvailable === false ? 'opacity-65 bg-slate-50' : ''}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-14 h-14 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200 flex items-center justify-center">
                    {item.photoUrl ? (
                      <img src={item.photoUrl} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      sectionType === 'menu' ? (
                        <Utensils className="w-5 h-5 text-slate-400" />
                      ) : (
                        <Briefcase className="w-5 h-5 text-slate-400" />
                      )
                    )}
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-xs text-slate-900 truncate">{item.name}</span>
                      {item.isFeatured && (
                        <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded-full font-semibold">Featured</span>
                      )}
                      {item.category && item.category !== 'All' && (
                        <span className="text-[10px] text-slate-500 font-medium">· {item.category}</span>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-[11px] text-slate-500 line-clamp-2 leading-tight">{item.description}</p>
                    )}
                    <div className="flex items-center gap-2 pt-0.5">
                      {item.price && (
                        <span className="text-xs font-mono font-bold text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200/60">{item.price}</span>
                      )}
                      {item.isAvailable === false && (
                        <span className="text-[9px] text-red-700 bg-red-100 px-1.5 py-0.5 rounded-full font-semibold">Unavailable</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Preview Customer Landing Page
          </h1>
        </div>

        <button
          onClick={() => setActiveAdminTab('admin-profile')}
          className="px-3.5 py-2 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-md hover:bg-teal-100 transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
        >
          <Edit className="w-3.5 h-3.5 text-teal-600" />
          <span>Edit Business</span>
        </button>
      </div>

      {/* Main Container - Phone Simulator Centered */}
      <div className="flex justify-center">
        <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl border-4 border-slate-900 overflow-hidden text-slate-900 flex flex-col">
          {/* Phone Top Notch */}
          <div className="h-6 bg-slate-900 flex items-center justify-center shrink-0">
            <div className="w-16 h-1.5 bg-slate-700 rounded-full" />
          </div>

          {/* Tap Banner Header */}
          <div className="bg-slate-50 border-b border-slate-100 px-4 py-2 flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1 font-mono text-[10px]">
              <Radio className="w-3 h-3 text-teal-600" />
              <span>NFC Connected</span>
            </span>
            <button
              type="button"
              onClick={() => setShowQrFallback(!showQrFallback)}
              className="text-[10px] text-teal-700 hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              <QrCode className="w-3 h-3" />
              <span>{showQrFallback ? 'Hide QR' : 'QR Fallback'}</span>
            </button>
          </div>

          {/* QR Fallback view if toggled */}
          {showQrFallback && (
            <div className="p-4 bg-slate-50 border-b border-slate-200 text-center space-y-2">
              <span className="text-xs font-bold text-slate-800 block">QR Code Fallback</span>
              <div className="w-32 h-32 mx-auto bg-white border border-slate-300 rounded-lg p-2 flex items-center justify-center shadow-xs">
                <QrCode className="w-24 h-24 text-slate-800" />
              </div>
              <p className="text-[10px] text-slate-500">
                Scan with a phone camera if the device does not have a built-in NFC reader.
              </p>
            </div>
          )}

          {/* Fixed Template Content */}
          <div className="p-5 space-y-4 flex-1">
            {/* Logo & Name */}
            <div className="text-center space-y-1.5">
              <div className="w-16 h-16 rounded-full bg-slate-900 text-teal-400 border-2 border-teal-500/40 mx-auto flex items-center justify-center font-bold text-xl shadow-xs font-mono">
                {owner.businessName.charAt(0)}
              </div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                {owner.businessName}
              </h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto leading-tight">
                {owner.tagline}
              </p>
              <span className="inline-block text-[10px] text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full font-medium border border-teal-200/60">
                {owner.category}
              </span>
            </div>

            {/* Quick Contacts Bar (Package 2 Feature) */}
            {owner.package === 'Package 2' && owner.package2Data?.quickContacts && (
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {owner.package2Data.quickContacts.phone && (
                  <a
                    href={`tel:${owner.package2Data.quickContacts.phone}`}
                    className="py-2 px-2 bg-teal-50 hover:bg-teal-100 text-teal-800 rounded-xl text-[11px] font-semibold flex flex-col items-center justify-center gap-1 border border-teal-200 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-teal-700" />
                    <span>Call</span>
                  </a>
                )}
                {owner.package2Data.quickContacts.messengerUrl && (
                  <a
                    href={owner.package2Data.quickContacts.messengerUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2 px-2 bg-blue-50 hover:bg-blue-100 text-blue-800 rounded-xl text-[11px] font-semibold flex flex-col items-center justify-center gap-1 border border-blue-200 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-blue-700" />
                    <span>Messenger</span>
                  </a>
                )}
                {owner.package2Data.quickContacts.directionsUrl && (
                  <a
                    href={owner.package2Data.quickContacts.directionsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2 px-2 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-xl text-[11px] font-semibold flex flex-col items-center justify-center gap-1 border border-amber-200 transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-amber-700" />
                    <span>Directions</span>
                  </a>
                )}
              </div>
            )}

            {/* Review Buttons Section */}
            <div className="space-y-2 pt-2">
              {owner.enabledButtons.googleReview && (
                <a
                  href={owner.socialLinks.googleReviewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 px-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl flex items-center justify-between transition-colors shadow-xs"
                >
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 fill-amber-300 text-amber-300" />
                    <span>Rate Us on Google</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>
              )}

              {owner.enabledButtons.facebookReview && (
                <a
                  href={owner.socialLinks.facebookReviewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 px-3 bg-blue-800 hover:bg-blue-900 text-white font-semibold text-xs rounded-xl flex items-center justify-between transition-colors shadow-xs"
                >
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 fill-amber-300 text-amber-300" />
                    <span>Rate Us on Facebook</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>
              )}
            </div>

            {/* PACKAGE 2 MENU / SERVICES CATALOG SECTION */}
            {owner.package === 'Package 2' && pkg2 && (
              <>
                {(displayMode === 'menu' || displayMode === 'both') && renderCatalogSection('Menu', 'menu')}
                {(displayMode === 'services' || displayMode === 'both') && renderCatalogSection('Services', 'service')}
              </>
            )}

            {/* Social Buttons */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] font-semibold uppercase text-slate-400 block tracking-wider text-center">
                Official Links
              </span>

              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {owner.enabledButtons.instagram && (
                  <div className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center gap-1.5 text-slate-700 font-medium">
                    <Instagram className="w-3.5 h-3.5 text-pink-600" />
                    <span className="truncate text-[11px]">Instagram</span>
                  </div>
                )}

                {owner.enabledButtons.tiktok && (
                  <div className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center gap-1.5 text-slate-700 font-medium">
                    <Share2 className="w-3.5 h-3.5 text-slate-900" />
                    <span className="truncate text-[11px]">TikTok</span>
                  </div>
                )}

                {owner.enabledButtons.viber && (
                  <div className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center gap-1.5 text-slate-700 font-medium">
                    <Phone className="w-3.5 h-3.5 text-purple-600" />
                    <span className="truncate text-[11px]">Viber Us</span>
                  </div>
                )}

                {owner.enabledButtons.website && (
                  <div className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center gap-1.5 text-slate-700 font-medium">
                    <Globe className="w-3.5 h-3.5 text-teal-700" />
                    <span className="truncate text-[11px]">Website</span>
                  </div>
                )}
              </div>
            </div>

            {/* Private Feedback Box */}
            <div className="pt-2 border-t border-slate-100">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-teal-700" />
                  <span className="text-xs font-bold text-slate-900">
                    Send Private Feedback
                  </span>
                </div>

                {submitted ? (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-center text-xs text-emerald-800 space-y-1">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto" />
                    <strong className="block">Thank you for your feedback!</strong>
                    <span className="text-[10px] text-emerald-700">Delivered directly to your private inbox.</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitFeedback} className="space-y-2">
                    <div className="flex items-center justify-center gap-1.5 py-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          type="button"
                          key={s}
                          onClick={() => setRating(s)}
                          className="p-1 text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              s <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>

                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your experience, compliments, or suggestions..."
                      rows={2}
                      required
                      className="w-full p-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-teal-500 placeholder:text-slate-400"
                    />

                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Name (Optional)"
                        className="w-full p-1.5 text-[11px] bg-white border border-slate-200 rounded-md placeholder:text-slate-400"
                      />
                      <input
                        type="text"
                        value={customerContact}
                        onChange={(e) => setCustomerContact(e.target.value)}
                        placeholder="Phone / Email"
                        className="w-full p-1.5 text-[11px] bg-white border border-slate-200 rounded-md placeholder:text-slate-400"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors shadow-xs cursor-pointer"
                    >
                      Submit Private Feedback
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
