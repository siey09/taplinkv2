import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Smartphone,
  Star,
  ExternalLink,
  MessageSquare,
  QrCode,
  Radio,
  CheckCircle2,
  Globe,
  Instagram,
  Share2,
  Phone,
  Sparkles,
  Info,
  Search,
  MapPin,
  Clock,
  Menu as MenuIcon,
  Utensils,
  Briefcase
} from 'lucide-react';

export const LandingPageSimulator: React.FC = () => {
  const {
    landingPreviewOwner,
    setLandingPreviewOwner,
    businessOwners,
    submitCustomerFeedback,
    updateBusinessOwnerProfile
  } = useApp();

  const [activeOwnerId, setActiveOwnerId] = useState(landingPreviewOwner?.id || '');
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

  if (!landingPreviewOwner) return null;

  const currentOwner =
    businessOwners.find((o) => o.id === (activeOwnerId || landingPreviewOwner.id)) ||
    landingPreviewOwner;

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    submitCustomerFeedback(
      currentOwner.id,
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
    if (currentOwner.package === 'Package 2' && currentOwner.package2Data) {
      const currentViews = currentOwner.package2Data.analytics.itemViews || {};
      const updatedViews = { ...currentViews, [itemId]: (currentViews[itemId] || 0) + 1 };
      updateBusinessOwnerProfile(currentOwner.id, {
        package2Data: {
          ...currentOwner.package2Data,
          analytics: {
            ...currentOwner.package2Data.analytics,
            itemViews: updatedViews
          }
        }
      });
    }
  };

  const pkg2 = currentOwner.package2Data;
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
    <div className="fixed inset-0 z-60 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full my-auto shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Simulator Control Header */}
        <div className="px-5 py-3.5 bg-slate-900 text-slate-200 flex items-center justify-between shrink-0 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-xs tracking-tight">
                  Customer Landing Page Preview
                </span>
                <span className="text-[10px] text-teal-300 font-mono bg-teal-950 px-1.5 py-0.2 rounded border border-teal-800">
                  {currentOwner.package}
                </span>
              </div>

            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={currentOwner.id}
              onChange={(e) => {
                setActiveOwnerId(e.target.value);
                setSubmitted(false);
              }}
              className="py-1 px-2 text-xs bg-slate-800 text-slate-200 border border-slate-700 rounded focus:outline-hidden text-[11px]"
            >
              {businessOwners.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.businessName} ({o.package})
                </option>
              ))}
            </select>

            <button
              onClick={() => setLandingPreviewOwner(null)}
              className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Simulator Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100 flex flex-col items-center">
          {/* Simulated Mobile Container */}
          <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl border-4 border-slate-900 overflow-hidden text-slate-900 flex flex-col">
            {/* Phone Top Speaker & Notch Bar */}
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
                onClick={() => setShowQrFallback(!showQrFallback)}
                className="text-[10px] text-teal-700 hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <QrCode className="w-3 h-3" />
                <span>{showQrFallback ? 'Hide QR' : 'QR Fallback'}</span>
              </button>
            </div>

            {currentOwner.status === 'Suspended' && (
              <div className="p-3 bg-amber-500 text-white text-xs text-center font-medium">
                This business profile is currently suspended.
              </div>
            )}

            {showQrFallback && (
              <div className="p-4 bg-slate-50 border-b border-slate-200 text-center space-y-2">
                <span className="text-xs font-bold text-slate-800 block">QR Code Fallback</span>
                <div className="w-32 h-32 mx-auto bg-white border border-slate-300 rounded-lg p-2 flex items-center justify-center shadow-xs">
                  <QrCode className="w-24 h-24 text-slate-800" />
                </div>
                <p className="text-[10px] text-slate-500">
                  Scan using a mobile camera if the device does not support NFC taps.
                </p>
              </div>
            )}

            {/* Landing Page Content */}
            <div className="p-5 space-y-4 flex-1">
              {/* Business Logo & Name */}
              <div className="text-center space-y-1.5">
                <div className="w-16 h-16 rounded-full bg-slate-900 text-teal-400 border-2 border-teal-500/40 mx-auto flex items-center justify-center font-bold text-xl shadow-xs font-mono">
                  {currentOwner.businessName.charAt(0)}
                </div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                  {currentOwner.businessName}
                </h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto leading-tight">
                  {currentOwner.tagline}
                </p>
                <span className="inline-block text-[10px] text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full font-medium border border-teal-200/60">
                  {currentOwner.category}
                </span>
              </div>

              {/* Quick Contacts Bar (Package 2 Feature) */}
              {currentOwner.package === 'Package 2' && pkg2?.quickContacts && (
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  {pkg2.quickContacts.phone && (
                    <a
                      href={`tel:${pkg2.quickContacts.phone}`}
                      className="py-2 px-2 bg-teal-50 hover:bg-teal-100 text-teal-800 rounded-xl text-[11px] font-semibold flex flex-col items-center justify-center gap-1 border border-teal-200 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-teal-700" />
                      <span>Call</span>
                    </a>
                  )}
                  {pkg2.quickContacts.messengerUrl && (
                    <a
                      href={pkg2.quickContacts.messengerUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="py-2 px-2 bg-blue-50 hover:bg-blue-100 text-blue-800 rounded-xl text-[11px] font-semibold flex flex-col items-center justify-center gap-1 border border-blue-200 transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-blue-700" />
                      <span>Messenger</span>
                    </a>
                  )}
                  {pkg2.quickContacts.directionsUrl && (
                    <a
                      href={pkg2.quickContacts.directionsUrl}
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

              {/* Review Buttons Section (Package 1 Feature) */}
              <div className="space-y-2 pt-2">
                {currentOwner.enabledButtons.googleReview && (
                  <a
                    href={currentOwner.socialLinks.googleReviewUrl}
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

                {currentOwner.enabledButtons.facebookReview && (
                  <a
                    href={currentOwner.socialLinks.facebookReviewUrl}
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
              {currentOwner.package === 'Package 2' && pkg2 && (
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
                  {currentOwner.enabledButtons.instagram && (
                    <div className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center gap-1.5 text-slate-700 font-medium">
                      <Instagram className="w-3.5 h-3.5 text-pink-600" />
                      <span className="truncate text-[11px]">Instagram</span>
                    </div>
                  )}

                  {currentOwner.enabledButtons.tiktok && (
                    <div className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center gap-1.5 text-slate-700 font-medium">
                      <Share2 className="w-3.5 h-3.5 text-slate-900" />
                      <span className="truncate text-[11px]">TikTok</span>
                    </div>
                  )}

                  {currentOwner.enabledButtons.viber && (
                    <div className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center gap-1.5 text-slate-700 font-medium">
                      <Phone className="w-3.5 h-3.5 text-purple-600" />
                      <span className="truncate text-[11px]">Viber Us</span>
                    </div>
                  )}

                  {currentOwner.enabledButtons.website && (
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
                      Send Private Feedback to Owner
                    </span>
                  </div>

                  {submitted ? (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg text-center font-medium animate-in fade-in">
                      Thank you! Your private feedback was sent successfully.
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitFeedback} className="space-y-2.5">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className="p-0.5 focus:outline-hidden cursor-pointer"
                          >
                            <Star
                              className={`w-4 h-4 ${
                                star <= rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-300'
                              }`}
                            />
                          </button>
                        ))}
                        <span className="text-[10px] text-slate-500 ml-1 font-mono">({rating}/5)</span>
                      </div>

                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Your Name (Optional)"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800"
                      />

                      <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Write your private message or suggestion..."
                        rows={2}
                        required
                        maxLength={1000}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 resize-none"
                      />

                      <button
                        type="submit"
                        className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer shadow-2xs"
                      >
                        Submit Private Feedback
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>

            {/* Simulated Phone Bottom Bar */}
            <div className="h-5 bg-slate-900 shrink-0 flex items-center justify-center">
              <div className="w-28 h-1 bg-slate-700 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
