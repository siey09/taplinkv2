import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { motion } from 'motion/react';
import { MessageSquareQuote, Star } from 'lucide-react';

export const FeedbackView: React.FC = () => {
  const { feedbackList, businessOwners } = useApp();

  const [selectedBusinessFilter, setSelectedBusinessFilter] = useState<string>('All');
  const [ratingFilter, setRatingFilter] = useState<string>('All');

  const filteredFeedback = feedbackList.filter((fb) => {
    const matchesBusiness =
      selectedBusinessFilter === 'All' || fb.businessName === selectedBusinessFilter;

    const matchesRating =
      ratingFilter === 'All' || fb.rating === parseInt(ratingFilter, 10);

    return matchesBusiness && matchesRating;
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] sm:text-[30px] font-semibold text-[#111111] tracking-[-0.03em] leading-tight">
            Feedback
          </h1>
          {feedbackList.length > 0 && (
            <p className="text-[13px] text-[#71717A] mt-1 tabular-nums">
              {feedbackList.length} {feedbackList.length === 1 ? 'note' : 'notes'}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedBusinessFilter}
            onChange={(e) => setSelectedBusinessFilter(e.target.value)}
            className="px-3.5 py-2 text-xs font-medium rounded-2xl ring-1 ring-black/[0.06] bg-white text-[#111111] focus:outline-none focus:ring-black/20 min-h-[40px] cursor-pointer"
          >
            <option value="All">All Businesses</option>
            {businessOwners.map((owner) => (
              <option key={owner.id} value={owner.businessName}>
                {owner.businessName}
              </option>
            ))}
          </select>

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
                      layoutId="superadmin-feedback-rating-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 bg-white rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                    />
                  )}
                  <span className="relative z-10">{val === 'All' ? 'All' : `${val}★`}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Empty / Feed */}
      {feedbackList.length === 0 ? (
        <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl py-16 px-6 text-center">
          <div className="w-11 h-11 rounded-2xl bg-[#F4F4F5] mx-auto mb-3.5 flex items-center justify-center">
            <MessageSquareQuote className="w-5 h-5 text-[#71717A]" strokeWidth={1.7} />
          </div>
          <p className="text-sm font-semibold text-[#111111]">No feedback yet</p>
          <p className="text-xs text-[#71717A] mt-1">Customer notes appear here.</p>
        </div>
      ) : filteredFeedback.length === 0 ? (
        <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl py-12 px-6 text-center">
          <p className="text-sm text-[#71717A]">No matching feedback.</p>
        </div>
      ) : (
        <div className="bg-white ring-1 ring-black/[0.06] rounded-3xl divide-y divide-black/[0.05] overflow-hidden">
          {filteredFeedback.map((fb) => (
            <article key={fb.id} className="p-6 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm font-semibold text-[#111111] truncate">
                    {fb.businessName}
                  </span>
                  <span className="text-xs text-[#A1A1AA] truncate">
                    · {fb.customerName || 'Anonymous'}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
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
