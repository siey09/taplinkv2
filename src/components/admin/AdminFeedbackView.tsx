import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AnimatePresence, motion } from 'motion/react';
import { MessageSquareQuote, Star, Sparkles, X } from 'lucide-react';

export const AdminFeedbackView: React.FC = () => {
  const { currentAdminBusinessOwner, activeWorkspaceType, feedbackList } = useApp();

  const [ratingFilter, setRatingFilter] = useState<string>('All');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiSummary, setAiSummary] = useState<{
    totalAnalyzed: number;
    averageRating: number;
    summaryText: string;
  } | null>(null);

  const owner = currentAdminBusinessOwner;
  if (!owner) return null;

  const isPersonal = activeWorkspaceType === 'personal';
  const businessFeedbacks = feedbackList.filter((fb) => fb.ownerId === owner.id);
  const averageRating =
    !isPersonal && businessFeedbacks.length > 0
      ? (businessFeedbacks.reduce((acc, f) => acc + f.rating, 0) / businessFeedbacks.length).toFixed(
          1
        )
      : null;

  const filteredFeedbacks = isPersonal
    ? businessFeedbacks
    : businessFeedbacks.filter((fb) => {
        if (ratingFilter === 'All') return true;
        return fb.rating === parseInt(ratingFilter, 10);
      });

  const handleGenerateAi = () => {
    if (businessFeedbacks.length === 0) return;
    setIsGeneratingAi(true);
    setTimeout(() => {
      const avg =
        businessFeedbacks.reduce((acc, f) => acc + f.rating, 0) / businessFeedbacks.length;
      setAiSummary({
        totalAnalyzed: businessFeedbacks.length,
        averageRating: parseFloat(avg.toFixed(1)),
        summaryText: `Average score is ${avg.toFixed(1)}/5 across ${businessFeedbacks.length} ${
          businessFeedbacks.length === 1 ? 'response' : 'responses'
        }.`
      });
      setIsGeneratingAi(false);
    }, 300);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] sm:text-[30px] font-semibold text-[#111111] tracking-[-0.03em] leading-tight">
            {isPersonal ? 'Contacts & Notes' : 'Feedback'}
          </h1>
          {isPersonal ? (
            businessFeedbacks.length > 0 && (
              <p className="text-[13px] text-[#71717A] mt-1 tabular-nums">
                {businessFeedbacks.length}{' '}
                {businessFeedbacks.length === 1 ? 'contact note' : 'contact notes'}
              </p>
            )
          ) : (
            averageRating && (
              <p className="text-[13px] text-[#71717A] mt-1 tabular-nums">
                {averageRating} avg · {businessFeedbacks.length}{' '}
                {businessFeedbacks.length === 1 ? 'note' : 'notes'}
              </p>
            )
          )}
        </div>

        {!isPersonal && businessFeedbacks.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-1 bg-[#EFEFF1] rounded-full gap-0.5">
              {['All', '5', '4', '3', '2', '1'].map((val) => {
                const active = ratingFilter === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setRatingFilter(val)}
                    className={`relative px-2.5 py-1 text-xs font-medium rounded-full transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                      active ? 'text-[#111111]' : 'text-[#71717A] hover:text-[#111111]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="feedback-rating-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className="absolute inset-0 bg-white rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                      />
                    )}
                    <span className="relative z-10">{val === 'All' ? 'All' : `${val}★`}</span>
                  </button>
                );
              })}
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={handleGenerateAi}
              disabled={isGeneratingAi}
              className="px-3.5 py-2 text-xs font-medium text-[#111111] bg-white hover:bg-[#FAFAFA] ring-1 ring-black/[0.08] rounded-full transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#111111]" />
              <span>{isGeneratingAi ? 'Summarizing...' : 'Summary'}</span>
            </motion.button>
          </div>
        )}
      </div>

      {/* Summary Banner */}
      <AnimatePresence>
        {!isPersonal && aiSummary && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="px-5 py-4 rounded-2xl bg-[#111111] text-white flex items-center justify-between gap-4 shadow-sm"
          >
            <p className="text-[13px] font-medium">{aiSummary.summaryText}</p>
            <button
              type="button"
              onClick={() => setAiSummary(null)}
              className="text-white/60 hover:text-white p-1 rounded-full cursor-pointer shrink-0 transition-colors"
              aria-label="Dismiss summary"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List / Empty State */}
      {businessFeedbacks.length === 0 ? (
        <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl py-16 px-6 text-center">
          <div className="w-11 h-11 rounded-2xl bg-[#F4F4F5] mx-auto mb-3.5 flex items-center justify-center">
            <MessageSquareQuote className="w-5 h-5 text-[#71717A]" strokeWidth={1.7} />
          </div>
          <p className="text-sm font-semibold text-[#111111]">
            {isPersonal ? 'No contact notes yet' : 'No feedback yet'}
          </p>
          <p className="text-xs text-[#71717A] mt-1">
            {isPersonal
              ? 'Notes shared from your Personal Card appear here.'
              : 'Customer notes appear here.'}
          </p>
        </div>
      ) : filteredFeedbacks.length === 0 ? (
        <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl py-12 px-6 text-center">
          <p className="text-sm text-[#71717A]">No feedback with {ratingFilter} stars.</p>
        </div>
      ) : (
        <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl divide-y divide-black/[0.05] overflow-hidden">
          {filteredFeedbacks.map((fb) => (
            <article key={fb.id} className="p-6 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm font-semibold text-[#111111] truncate">
                    {fb.customerName || 'Anonymous'}
                  </span>
                  {fb.customerContact && (
                    <span className="text-xs text-[#71717A] truncate">
                      · {fb.customerContact}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  {!isPersonal && (
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`${fb.rating} out of 5 stars`}
                    >
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= fb.rating
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-[#E4E4E7]'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                  <span className="text-xs text-[#A1A1AA] tabular-nums">{fb.createdAt}</span>
                </div>
              </div>

              <p className="text-[14px] text-[#3F3F46] leading-relaxed max-w-[68ch]">
                {fb.comment}
              </p>

              {fb.channel && <p className="text-[11px] text-[#A1A1AA]">{fb.channel}</p>}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
