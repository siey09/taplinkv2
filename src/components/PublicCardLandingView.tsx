import React, { useEffect, useState } from 'react';
import { doc, getDoc, addDoc, collection } from 'firebase/firestore';
import { db } from '../firebase/config';
import { PublicLandingPage } from '../types';
import { AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { CustomerCardExperience, CustomerFeedbackInput } from './CustomerCardExperience';

const smoothEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface PublicCardLandingViewProps {
  cardId: string;
}

export const PublicCardLandingView: React.FC<PublicCardLandingViewProps> = ({ cardId }) => {
  const [page, setPage] = useState<PublicLandingPage | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'not-found' | 'error'>('loading');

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

  const handleFeedbackSubmit = async (input: CustomerFeedbackInput) => {
    if (!db || !page || !input.comment.trim()) {
      throw new Error('Feedback unavailable');
    }

    const payload: Record<string, unknown> = {
      ownerUid: page.ownerId,
      rating: input.rating,
      comment: input.comment.trim().slice(0, 1000),
      source: 'NFC Tap',
      createdAt: new Date().toISOString()
    };
    if (input.customerName?.trim()) {
      payload.customerName = input.customerName.trim().slice(0, 100);
    }
    if (input.customerContact?.trim()) {
      payload.customerContact = input.customerContact.trim().slice(0, 100);
    }

    await addDoc(collection(db, 'feedbacks'), payload);
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#F2F2F5] flex items-center justify-center p-6">
        <span className="w-5 h-5 rounded-full border-2 border-neutral-300 border-t-[#111111] animate-spin" />
      </div>
    );
  }

  if (status === 'not-found' || status === 'error' || !page || page.status === 'Suspended') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#F2F2F5] to-[#EAEAEF] flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: smoothEase }}
          className="max-w-xs w-full p-[6px] rounded-[34px] bg-white/75 ring-1 ring-black/[0.07] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.12)]"
        >
          <div className="bg-white rounded-[28px] ring-1 ring-black/[0.04] p-8 text-center space-y-2.5">
            <AlertCircle className="w-6 h-6 text-neutral-300 mx-auto" strokeWidth={1.6} />
            <h1 className="text-base font-semibold text-[#111111]">
              {page?.status === 'Suspended' ? 'Page unavailable' : 'Card not activated'}
            </h1>
            <p className="text-xs text-neutral-500 leading-relaxed">
              {page?.status === 'Suspended'
                ? 'This business page is temporarily unavailable.'
                : 'This TapLink card is not linked to a business yet.'}
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  const liveUrl = typeof window !== 'undefined' ? window.location.href : null;

  return (
    <div className="min-h-screen bg-white sm:bg-gradient-to-b sm:from-[#F2F2F5] sm:to-[#EAEAEF] sm:py-12 sm:px-4 flex flex-col items-center justify-start">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: smoothEase }}
        className="w-full sm:max-w-[424px] sm:p-[6px] sm:rounded-[38px] sm:bg-white/75 sm:ring-1 sm:ring-black/[0.07] sm:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.14)]"
      >
        <div className="w-full bg-white sm:rounded-[32px] sm:ring-1 sm:ring-black/[0.04] overflow-hidden min-h-screen sm:min-h-0">
          <CustomerCardExperience
            cardType={page.cardType}
            businessName={page.businessName}
            category={page.category}
            tagline={page.tagline}
            logoUrl={page.logoUrl}
            status={page.status}
            packageType={page.package}
            socialLinks={page.socialLinks || { googleReviewUrl: '', facebookReviewUrl: '' }}
            enabledButtons={page.enabledButtons}
            package2Data={page.package2Data}
            personalData={page.personalData}
            liveUrl={liveUrl}
            isPreview={false}
            onSubmitFeedback={handleFeedbackSubmit}
          />
        </div>
      </motion.div>
    </div>
  );
};
