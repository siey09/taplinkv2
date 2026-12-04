import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  TrendingUp,
  Eye,
  Radio,
  Smartphone,
  MousePointerClick,
  Menu as MenuIcon,
  Sparkles,
  Info
} from 'lucide-react';

export const AdminAnalyticsView: React.FC = () => {
  const { currentAdminBusinessOwner } = useApp();

  const owner = currentAdminBusinessOwner;
  if (!owner) return null;

  const { analytics } = owner;
  const linkClicks = analytics.linkClicks;
  const totalClicks = Object.values(linkClicks).reduce((a, b) => a + b, 0);

  const pkg2 = owner.package2Data;
  const isPkg2 = owner.package === 'Package 2';
  const totalItemViews = pkg2?.analytics?.itemViews ? Object.values(pkg2.analytics.itemViews).reduce((a, b) => a + b, 0) : 0;

  // Find popular item if any
  let popularItemName = '';
  if (pkg2?.analytics?.itemViews && pkg2.items.length > 0) {
    const entries = Object.entries(pkg2.analytics.itemViews);
    if (entries.length > 0) {
      entries.sort((a, b) => b[1] - a[1]);
      const topItemId = entries[0][0];
      const foundItem = pkg2.items.find((i) => i.id === topItemId);
      if (foundItem) popularItemName = foundItem.name;
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Business Analytics
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track card taps, QR scans, button clicks, and catalog performance.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-600 bg-white border border-slate-200/80 px-3 py-1.5 rounded-xl font-mono">
          <span>{owner.businessName} ({owner.package})</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Views */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium text-slate-600">Total Views</span>
            <Eye className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-900 tabular-nums font-mono">
              {analytics.profileViews}
            </span>
            <span className="text-xs text-slate-500">views</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
            NFC taps + QR scans
          </div>
        </div>

        {/* NFC Taps */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium text-slate-600">NFC Taps</span>
            <Radio className="w-4 h-4 text-teal-600" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-teal-700 tabular-nums font-mono">
              {analytics.nfcTaps}
            </span>
            <span className="text-xs text-slate-500">taps</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
            Physical taps
          </div>
        </div>

        {/* QR Scans */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium text-slate-600">QR Code Scans</span>
            <Smartphone className="w-4 h-4 text-slate-500" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-900 tabular-nums font-mono">
              {analytics.qrScans}
            </span>
            <span className="text-xs text-slate-500">scans</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
            Camera scans
          </div>
        </div>

        {/* Total Outbound Link Clicks */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium text-slate-600">Button Clicks</span>
            <MousePointerClick className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-emerald-700 tabular-nums font-mono">
              {totalClicks}
            </span>
            <span className="text-xs text-slate-500">clicks</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
            Outbound reviews/socials
          </div>
        </div>
      </div>

      {/* Package 2 Catalog Analytics (If Package 2) */}
      {isPkg2 && pkg2 && (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <MenuIcon className="w-4 h-4 text-teal-600" />
                <span>{pkg2.sectionTitle || 'Menu'} & Catalog Performance</span>
              </h2>
              <p className="text-xs text-slate-500">Measured customer interactions with your items and catalog.</p>
            </div>
            {pkg2.lastUpdatedAt && (
              <span className="text-[11px] text-slate-400 font-mono">Last updated: {pkg2.lastUpdatedAt}</span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 block mb-1">Total Item Views / Interactions</span>
              <span className="text-2xl font-bold text-slate-900 font-mono tabular-nums">{totalItemViews}</span>
            </div>
            <div className="p-4 rounded-xl bg-teal-50/60 border border-teal-100">
              <span className="text-xs text-teal-800 font-semibold block mb-1">Most Viewed Item (Popular Insight)</span>
              <span className="text-base font-bold text-teal-950">{popularItemName || 'No item views recorded yet'}</span>
            </div>
          </div>
        </div>
      )}

      {/* Button Clicks Breakdown */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
        <h2 className="text-sm font-bold text-slate-900 mb-1">
          Button Clicks Breakdown
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          Customer actions taken on your landing page.
        </p>

        {totalClicks === 0 ? (
          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
            No link clicks recorded yet. Counting begins when customers click your review or social buttons.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {Object.entries(linkClicks).map(([key, val]) => (
              <div key={key} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block capitalize">
                  {key.replace('Review', ' Review')}
                </span>
                <span className="text-lg font-bold text-slate-900 font-mono tabular-nums">
                  {val}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
