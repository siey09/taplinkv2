import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  MessageSquareQuote,
  Star,
  Search,
  Filter,
  Radio,
  QrCode,
  ShieldCheck,
  Info
} from 'lucide-react';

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
    <div className="space-y-5 sm:space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Customer Feedback (Platform Oversight)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Private customer feedback submitted through NFC digital landing pages.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-600 bg-white border border-slate-200/80 px-3 py-1.5 rounded-xl font-mono">
          <span>{feedbackList.length} total messages</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-3 text-xs">
        <div className="flex-1">
          <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">
            Filter by Business
          </label>
          <select
            value={selectedBusinessFilter}
            onChange={(e) => setSelectedBusinessFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="All">All Businesses</option>
            {businessOwners.map((owner) => (
              <option key={owner.id} value={owner.businessName}>
                {owner.businessName}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:w-48">
          <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">
            Rating
          </label>
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="All">All Ratings (1-5)</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        </div>
      </div>

      {/* Zero State or Feedbacks */}
      {feedbackList.length === 0 ? (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-10 text-center shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-teal-50 border border-teal-200 text-teal-600 mx-auto flex items-center justify-center mb-3">
            <MessageSquareQuote className="w-7 h-7" />
          </div>
          <h2 className="text-base font-bold text-slate-900">
            No Private Feedback
          </h2>
          <p className="text-xs text-slate-500 mt-1.5 max-w-sm mx-auto leading-relaxed">
            Private ratings and messages will appear here when customers submit them on a business landing page.
          </p>
        </div>
      ) : filteredFeedback.length === 0 ? (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-8 text-center shadow-xs">
          <p className="text-sm font-semibold text-slate-800">No matching feedback</p>
          <p className="text-xs text-slate-500 mt-1">Try changing the selected business or rating filter.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredFeedback.map((fb) => (
            <div
              key={fb.id}
              className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">{fb.businessName}</span>
                    <span className="text-[10px] text-slate-400 font-mono">({fb.id})</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    From: <span className="font-medium text-slate-700">{fb.customerName}</span>
                    {fb.customerContact && (
                      <span className="font-mono text-slate-400 ml-1.5">· {fb.customerContact}</span>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {/* Rating Stars */}
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= fb.rating
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>

                  <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                    {fb.createdAt}
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                "{fb.comment}"
              </p>

              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Radio className="w-3.5 h-3.5 text-teal-600" />
                  <span>Channel: {fb.channel}</span>
                </span>
                <span className="text-emerald-700 font-medium">Verified</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
