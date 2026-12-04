import React, { useEffect, useState } from 'react';
import { doc, getDoc, addDoc, collection } from 'firebase/firestore';
import { db } from '../firebase/config';
import { PublicLandingPage } from '../types';
import {
  Radio,
  Star,
  ExternalLink,
  Globe,
  Instagram,
  Share2,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  Send
} from 'lucide-react';

interface PublicCardLandingViewProps {
  cardId: string;
}

const normalizeExternalUrl = (raw?: string): string | null => {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

export const PublicCardLandingView: React.FC<PublicCardLandingViewProps> = ({ cardId }) => {
  const [page, setPage] = useState<PublicLandingPage | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'not-found' | 'error'>('loading');

  // Private Feedback form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerContact, setCustomerContact] = useState('');
  const [isSendingFeedback, setIsSendingFeedback] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  // Catalog filter
  const [activeCategory, setActiveCategory] = useState<string>('All');

  useEffect(() => {
    let active = true;

    const loadPage = async () => {
      if (!db || !cardId) {
        if (active) setStatus('not-found');
        return;
      }
      setStatus('loading');
      try {
        const snap = await getDoc(doc(db, 'public_pages', cardId));
        if (!active) return;
        if (!snap.exists()) {
          setStatus('not-found');
          return;
        }
        setPage(snap.data() as PublicLandingPage);
        setStatus('ready');
      } catch (err) {
        console.error('Failed to load public TapLink card page:', err);
        if (active) setStatus('error');
      }
    };

    void loadPage();
    return () => {
      active = false;
    };
  }, [cardId]);

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !page || !comment.trim()) return;

    setIsSendingFeedback(true);
    setFeedbackError(null);
    try {
      const payload: Record<string, any> = {
        ownerUid: page.ownerId,
        rating,
        comment: comment.trim().slice(0, 1000),
        source: 'NFC Tap',
        createdAt: new Date().toISOString()
      };
      if (customerName.trim()) {
        payload.customerName = customerName.trim().slice(0, 100);
      }
      if (customerContact.trim()) {
        payload.customerContact = customerContact.trim().slice(0, 100);
      }

      await addDoc(collection(db, 'feedbacks'), payload);
      setFeedbackSent(true);
      setComment('');
      setCustomerName('');
      setCustomerContact('');
    } catch (err) {
      console.error('Feedback submit failed:', err);
      setFeedbackError('Unable to send feedback right now. Please try again.');
    } finally {
      setIsSendingFeedback(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6">
        <div className="w-11 h-11 rounded-2xl bg-[#0B1329] text-teal-400 flex items-center justify-center">
          <Radio className="w-5 h-5" />
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
          <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 border-t-teal-600 animate-spin" />
          <span>Opening TapLink page...</span>
        </div>
      </div>
    );
  }

  if (status === 'not-found' || status === 'error' || !page || page.status === 'Suspended') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="max-w-sm w-full bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-3 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 mx-auto flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="text-base font-bold text-slate-900">
            {page?.status === 'Suspended' ? 'Page Temporarily Unavailable' : 'Card Not Activated'}
          </h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            {page?.status === 'Suspended'
              ? 'This business page is currently unavailable.'
              : 'This TapLink NFC card has not been linked to an active business page yet.'}
          </p>
        </div>
      </div>
    );
  }

  const links = page.socialLinks || { googleReviewUrl: '', facebookReviewUrl: '' };
  const enabled = page.enabledButtons;
  const pkg2 = page.package === 'Package 2' ? page.package2Data : undefined;
  const catalogItems = (pkg2?.items || []).filter((item) => item.isAvailable);
  const catalogCategories = pkg2?.categories || [];
  const filteredCatalog =
    activeCategory === 'All'
      ? catalogItems
      : catalogItems.filter((item) => item.category === activeCategory);

  const primaryActions: Array<{
    key: string;
    label: string;
    href: string;
    highlight?: boolean;
    icon: React.ReactNode;
  }> = [];

  const googleUrl = enabled?.googleReview ? normalizeExternalUrl(links.googleReviewUrl) : null;
  if (googleUrl) {
    primaryActions.push({
      key: 'google',
      label: 'Leave a Google Review',
      href: googleUrl,
      highlight: true,
      icon: <Star className="w-4 h-4 text-amber-400" />
    });
  }

  const fbUrl = enabled?.facebookReview ? normalizeExternalUrl(links.facebookReviewUrl) : null;
  if (fbUrl) {
    primaryActions.push({
      key: 'facebook',
      label: 'Review on Facebook',
      href: fbUrl,
      icon: <Share2 className="w-4 h-4 text-blue-600" />
    });
  }

  const igUrl = enabled?.instagram ? normalizeExternalUrl(links.instagramUrl) : null;
  if (igUrl) {
    primaryActions.push({
      key: 'instagram',
      label: 'Follow on Instagram',
      href: igUrl,
      icon: <Instagram className="w-4 h-4 text-pink-600" />
    });
  }

  const tiktokUrl = enabled?.tiktok ? normalizeExternalUrl(links.tiktokUrl) : null;
  if (tiktokUrl) {
    primaryActions.push({
      key: 'tiktok',
      label: 'Watch on TikTok',
      href: tiktokUrl,
      icon: <ExternalLink className="w-4 h-4 text-slate-700" />
    });
  }

  const viberRaw = enabled?.viber ? links.viberNumber?.trim() : '';
  if (viberRaw) {
    primaryActions.push({
      key: 'viber',
      label: 'Chat on Viber',
      href: `viber://chat?number=${encodeURIComponent(viberRaw)}`,
      icon: <MessageCircle className="w-4 h-4 text-violet-600" />
    });
  }

  const waRaw = enabled?.whatsapp ? links.whatsappNumber?.replace(/[^0-9]/g, '') : '';
  if (waRaw) {
    primaryActions.push({
      key: 'whatsapp',
      label: 'Message on WhatsApp',
      href: `https://wa.me/${waRaw}`,
      icon: <MessageCircle className="w-4 h-4 text-emerald-600" />
    });
  }

  const webUrl = enabled?.website ? normalizeExternalUrl(links.websiteUrl) : null;
  if (webUrl) {
    primaryActions.push({
      key: 'website',
      label: 'Visit Website',
      href: webUrl,
      icon: <Globe className="w-4 h-4 text-teal-600" />
    });
  }

  const quickContacts = pkg2?.quickContacts;
  const hasQuickContacts = Boolean(
    quickContacts?.phone || quickContacts?.messengerUrl || quickContacts?.directionsUrl
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 py-6 px-4">
      <div className="max-w-md mx-auto space-y-5">
        {/* Business Hero */}
        <section className="bg-white border border-slate-200/90 rounded-2xl p-6 text-center shadow-xs">
          <div className="w-20 h-20 rounded-2xl bg-[#0B1329] text-white mx-auto overflow-hidden flex items-center justify-center font-bold text-2xl shadow-sm">
            {page.logoUrl ? (
              <img
                src={page.logoUrl}
                alt={page.businessName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              page.businessName.slice(0, 2).toUpperCase()
            )}
          </div>

          <h1 className="text-xl font-bold tracking-tight text-slate-900 mt-4">
            {page.businessName}
          </h1>
          {page.category && (
            <p className="text-xs text-slate-500 mt-0.5">{page.category}</p>
          )}
          {page.tagline && (
            <p className="text-xs text-slate-600 mt-2.5 leading-relaxed max-w-xs mx-auto">
              {page.tagline}
            </p>
          )}

          {/* Quick Contact Actions (Package 2) */}
          {hasQuickContacts && (
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-center gap-2 flex-wrap">
              {quickContacts?.phone && (
                <a
                  href={`tel:${quickContacts.phone}`}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 min-h-[40px]"
                >
                  <Phone className="w-3.5 h-3.5 text-teal-600" />
                  <span>Call</span>
                </a>
              )}
              {quickContacts?.messengerUrl && (
                <a
                  href={normalizeExternalUrl(quickContacts.messengerUrl) || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 min-h-[40px]"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-blue-600" />
                  <span>Messenger</span>
                </a>
              )}
              {quickContacts?.directionsUrl && (
                <a
                  href={normalizeExternalUrl(quickContacts.directionsUrl) || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 min-h-[40px]"
                >
                  <MapPin className="w-3.5 h-3.5 text-red-600" />
                  <span>Directions</span>
                </a>
              )}
            </div>
          )}
        </section>

        {/* Action Links */}
        {primaryActions.length > 0 && (
          <section className="space-y-2.5">
            {primaryActions.map((action) => (
              <a
                key={action.key}
                href={action.href}
                target="_blank"
                rel="noreferrer"
                className={`w-full min-h-[50px] px-4 py-3 rounded-xl font-semibold text-sm flex items-center justify-between transition-colors ${
                  action.highlight
                    ? 'bg-[#0B1329] hover:bg-slate-800 text-white shadow-sm'
                    : 'bg-white hover:bg-slate-50 text-slate-900 border border-slate-200/90'
                }`}
              >
                <span className="flex items-center gap-3">
                  {action.icon}
                  <span>{action.label}</span>
                </span>
                <ExternalLink
                  className={`w-4 h-4 ${action.highlight ? 'text-slate-400' : 'text-slate-400'}`}
                />
              </a>
            ))}
          </section>
        )}

        {/* Package 2 Menu / Services Catalog */}
        {pkg2 && catalogItems.length > 0 && (
          <section className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                {pkg2.sectionTitle || (pkg2.displayMode === 'services' ? 'Services' : 'Menu')}
              </h2>
              {pkg2.businessHours?.enabled && pkg2.businessHours.monday && (
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{pkg2.businessHours.monday}</span>
                </span>
              )}
            </div>

            {catalogCategories.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setActiveCategory('All')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                    activeCategory === 'All'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  All
                </button>
                {catalogCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.name)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                      activeCategory === cat.name
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            )}

            <div className="divide-y divide-slate-100">
              {filteredCatalog.map((item) => (
                <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                  {item.photoUrl && (
                    <img
                      src={item.photoUrl}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-200"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-xs font-semibold text-slate-900">{item.name}</h3>
                      {item.price && (
                        <span className="text-xs font-mono font-semibold text-teal-700 shrink-0 tabular-nums">
                          {item.price}
                        </span>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Private Feedback Form */}
        <section className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3.5">
          <h2 className="text-sm font-bold text-slate-900">Send Private Feedback</h2>

          {feedbackSent ? (
            <div className="py-4 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-teal-600 mx-auto" />
              <p className="text-xs font-semibold text-slate-900">Thank you for your feedback!</p>
              <button
                type="button"
                onClick={() => setFeedbackSent(false)}
                className="text-xs text-teal-700 font-medium hover:underline cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleFeedbackSubmit} className="space-y-3 text-xs">
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} out of 5`}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= rating
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>

              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
                maxLength={1000}
                rows={3}
                placeholder="Share your experience..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
              />

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Name (optional)"
                  className="px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[40px]"
                />
                <input
                  type="text"
                  value={customerContact}
                  onChange={(e) => setCustomerContact(e.target.value)}
                  placeholder="Contact (optional)"
                  className="px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[40px]"
                />
              </div>

              {feedbackError && (
                <p className="text-red-600 text-[11px]">{feedbackError}</p>
              )}

              <button
                type="submit"
                disabled={isSendingFeedback || !comment.trim()}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSendingFeedback ? 'Sending...' : 'Submit Feedback'}</span>
              </button>
            </form>
          )}
        </section>

        {/* Quiet Brand Footer */}
        <footer className="pt-2 pb-4 flex items-center justify-center gap-1.5 text-xs text-slate-400">
          <Radio className="w-3.5 h-3.5 text-teal-600" />
          <span>Powered by TapLink</span>
        </footer>
      </div>
    </div>
  );
};
