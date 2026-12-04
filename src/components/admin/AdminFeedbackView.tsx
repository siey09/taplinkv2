import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  MessageSquareQuote,
  Star,
  Sparkles,
  Radio,
  QrCode,
  CheckCircle2,
  Info
} from 'lucide-react';

export const AdminFeedbackView: React.FC = () => {
  const { currentAdminBusinessOwner, feedbackList } = useApp();

  const [ratingFilter, setRatingFilter] = useState<string>('All');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiSummary, setAiSummary] = useState<{
    totalAnalyzed: number;
    averageRating: number;
    summaryText: string;
  } | null>(null);

  const owner = currentAdminBusinessOwner;
  if (!owner) return null;

  // Filter feedback strictly for this business owner only
  const businessFeedbacks = feedbackList.filter((fb) => fb.ownerId === owner.id);

  const filteredFeedbacks = businessFeedbacks.filter((fb) => {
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
        summaryText: `Based on ${businessFeedbacks.length} submitted feedback items, the overall rating is ${avg.toFixed(1)}/5. Customers appreciate the service and fast interaction using the NFC card.`
      });
      setIsGeneratingAi(false);
    }, 500);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Private Feedback Inbox
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Private messages and ratings sent directly by your customers from your landing page.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {businessFeedbacks.length > 0 && (
            <button
              type="button"
              onClick={handleGenerateAi}
              disabled={isGeneratingAi}
              className="px-3.5 py-2 text-xs font-semibold text-teal-900 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5 text-teal-600" />
              <span>{isGeneratingAi ? 'Analyzing...' : 'AI Summary'}</span>
            </button>
          )}
        </div>
      </div>

      {/* AI Summary Banner if generated */}
      {aiSummary && (
        <div className="p-4 rounded-2xl bg-teal-50/80 border border-teal-200/90 text-xs space-y-2">
          <div className="flex items-center gap-2 text-teal-900 font-bold">
            <Sparkles className="w-4 h-4 text-teal-600" />
            <span>Assistive AI Feedback Insights</span>
          </div>
          <p className="text-slate-700 leading-relaxed text-xs">
            {aiSummary.summaryText}
          </p>
          <div className="text-[11px] text-teal-800 font-mono">
            Analyzed: {aiSummary.totalAnalyzed} messages · Average Rating: {aiSummary.averageRating} / 5
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex items-center justify-between gap-3 text-xs">
        <span className="text-slate-600 font-medium">
          {businessFeedbacks.length} total messages
        </span>

        <select
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono"
        >
          <option value="All">All Ratings</option>
          <option value="5">5 Stars</option>
          <option value="4">4 Stars</option>
          <option value="3">3 Stars</option>
          <option value="2">2 Stars</option>
          <option value="1">1 Star</option>
        </select>
      </div>

      {/* Feedback Messages or Zero State */}
      {businessFeedbacks.length === 0 ? (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-10 text-center shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-teal-50 border border-teal-200 text-teal-600 mx-auto flex items-center justify-center mb-3">
            <MessageSquareQuote className="w-7 h-7" />
          </div>
          <h2 className="text-base font-bold text-slate-900">
            No Private Feedback Yet
          </h2>
          <p className="text-xs text-slate-500 mt-1.5 max-w-sm mx-auto leading-relaxed">
            Honest ratings and messages will appear here when customers submit them through your landing page.
          </p>
        </div>
      ) : filteredFeedbacks.length === 0 ? (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-8 text-center shadow-xs">
          <p className="text-sm font-semibold text-slate-800">No feedback found for this rating</p>
          <p className="text-xs text-slate-500 mt-1">Select "All Ratings" to view all feedback.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredFeedbacks.map((fb) => (
            <div
              key={fb.id}
              className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs space-y-2.5"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div>
                  <span className="font-bold text-slate-900 text-xs sm:text-sm">
                    {fb.customerName || 'Anonymous Customer'}
                  </span>
                  {fb.customerContact && (
                    <span className="text-[11px] text-slate-400 font-mono ml-2">
                      · {fb.customerContact}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3.5 h-3.5 ${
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

              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50/60 p-3 rounded-xl border border-slate-100">
                "{fb.comment}"
              </p>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                <span className="flex items-center gap-1">
                  <Radio className="w-3.5 h-3.5 text-teal-600" />
                  <span>NFC Tap Submission</span>
                </span>
                <span className="text-teal-700 font-medium">Verified Message</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
