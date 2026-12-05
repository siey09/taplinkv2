import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';

const formatChannelLabel = (key: string) => {
  const map: Record<string, string> = {
    googleReview: 'Google Review',
    facebookReview: 'Facebook Review',
    instagram: 'Instagram',
    tiktok: 'TikTok',
    viber: 'Viber',
    whatsapp: 'WhatsApp',
    website: 'Website'
  };
  return map[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
};

export const AdminAnalyticsView: React.FC = () => {
  const { currentAdminBusinessOwner, requestAdminTabNavigation } = useApp();
  const [trendMetric, setTrendMetric] = useState<'profileViews' | 'linkClicks'>('profileViews');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const owner = currentAdminBusinessOwner;
  if (!owner) return null;

  const { analytics } = owner;
  const linkClicks = analytics.linkClicks;
  const clickEntries = Object.entries(linkClicks).sort((a, b) => b[1] - a[1]);
  const totalClicks = clickEntries.reduce((sum, [, val]) => sum + val, 0);
  const maxClick = clickEntries.length > 0 ? Math.max(...clickEntries.map(([, v]) => v), 1) : 1;

  const clickRate =
    analytics.profileViews > 0
      ? `${Math.min(100, Math.round((totalClicks / analytics.profileViews) * 100))}%`
      : null;

  const totalSourceHits = analytics.nfcTaps + analytics.qrScans;
  const nfcPct = totalSourceHits > 0 ? Math.round((analytics.nfcTaps / totalSourceHits) * 100) : 0;
  const qrPct = totalSourceHits > 0 ? 100 - nfcPct : 0;

  const pkg2 = owner.package2Data;
  const isPkg2 = owner.package === 'Package 2';
  const totalItemViews = pkg2?.analytics?.itemViews
    ? Object.values(pkg2.analytics.itemViews).reduce((a, b) => a + b, 0)
    : 0;

  let popularItemName = '';
  if (pkg2?.analytics?.itemViews && pkg2.items.length > 0) {
    const entries = Object.entries(pkg2.analytics.itemViews).sort((a, b) => b[1] - a[1]);
    if (entries.length > 0 && entries[0][1] > 0) {
      const foundItem = pkg2.items.find((i) => i.id === entries[0][0]);
      if (foundItem) popularItemName = foundItem.name;
    }
  }

  const trend = analytics.trend7d || [];
  const hasTrendData =
    trend.length > 1 && trend.some((d) => d.profileViews > 0 || d.linkClicks > 0);

  // Build smooth SVG path for 7-day trend
  const chartW = 600;
  const chartH = 152;
  const padX = 12;
  const padY = 16;
  const values = trend.map((d) => d[trendMetric]);
  const maxVal = Math.max(...values, 1);

  const points = trend.map((d, i) => {
    const x =
      trend.length > 1
        ? padX + (i / (trend.length - 1)) * (chartW - padX * 2)
        : chartW / 2;
    const y = chartH - padY - (d[trendMetric] / maxVal) * (chartH - padY * 2);
    return { x, y, item: d };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${chartH} L ${points[0].x.toFixed(1)} ${chartH} Z`
      : '';

  const activePoint = hoveredIndex !== null ? points[hoveredIndex] : null;

  const metrics = [
    { label: 'Views', value: analytics.profileViews },
    { label: 'NFC Taps', value: analytics.nfcTaps },
    { label: 'QR Scans', value: analytics.qrScans },
    { label: 'Link Clicks', value: totalClicks, meta: clickRate ? `${clickRate} CTR` : undefined }
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[26px] sm:text-[30px] font-semibold text-[#111111] tracking-[-0.03em] leading-tight">
            Analytics
          </h1>
          <p className="text-[13px] text-[#71717A] mt-1 truncate">
            {owner.businessName} · {owner.package}
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => requestAdminTabNavigation('admin-preview')}
          className="px-4 py-2 text-xs font-medium text-[#111111] bg-white hover:bg-[#FAFAFA] ring-1 ring-black/[0.08] rounded-full transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap min-h-[40px]"
        >
          <span>Preview card</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#71717A]" />
        </motion.button>
      </div>

      {/* Unified 4-Column Metric Strip */}
      <section className="bg-white ring-1 ring-black/[0.06] rounded-3xl grid grid-cols-2 lg:grid-cols-4 overflow-hidden">
        {metrics.map((m, idx) => (
          <div
            key={m.label}
            className={`p-5 sm:p-6 ${idx % 2 === 1 ? 'border-l border-black/[0.05]' : ''} ${
              idx >= 2 ? 'border-t lg:border-t-0 lg:border-l border-black/[0.05]' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-medium text-[#71717A]">{m.label}</span>
              {m.meta && (
                <span className="text-[11px] font-medium text-[#111111] bg-[#F4F4F5] px-2 py-0.5 rounded-full tabular-nums">
                  {m.meta}
                </span>
              )}
            </div>
            <div className="text-[30px] sm:text-[36px] font-semibold text-[#111111] tabular-nums tracking-[-0.03em] leading-none">
              {m.value.toLocaleString()}
            </div>
          </div>
        ))}
      </section>

      {/* 7-Day Activity Trend */}
      {hasTrendData && (
        <section className="bg-white ring-1 ring-black/[0.06] rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-3">
              <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#111111]">
                Last 7 days
              </h2>
              {activePoint ? (
                <span className="text-xs text-[#71717A] tabular-nums">
                  {activePoint.item.date} ·{' '}
                  <strong className="font-semibold text-[#111111]">
                    {activePoint.item[trendMetric].toLocaleString()}
                  </strong>{' '}
                  {trendMetric === 'profileViews' ? 'views' : 'clicks'}
                </span>
              ) : (
                <span className="text-xs text-[#A1A1AA] tabular-nums">
                  {values.reduce((a, b) => a + b, 0).toLocaleString()} total
                </span>
              )}
            </div>

            <div className="inline-flex p-1 bg-[#F4F4F5] rounded-full gap-0.5">
              {(
                [
                  { id: 'profileViews', label: 'Views' },
                  { id: 'linkClicks', label: 'Clicks' }
                ] as const
              ).map((tab) => {
                const active = trendMetric === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTrendMetric(tab.id)}
                    className={`relative px-3.5 py-1 text-xs font-medium rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                      active ? 'text-[#111111]' : 'text-[#71717A] hover:text-[#111111]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="analytics-trend-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className="absolute inset-0 bg-white rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="w-full overflow-hidden">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full h-36 overflow-visible"
              onMouseLeave={() => setHoveredIndex(null)}
              role="img"
              aria-label="7-day activity trend"
            >
              <defs>
                <linearGradient id="taplinkTrendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#111111" stopOpacity="0.11" />
                  <stop offset="100%" stopColor="#111111" stopOpacity="0" />
                </linearGradient>
              </defs>

              <line
                x1={padX}
                y1={chartH - padY}
                x2={chartW - padX}
                y2={chartH - padY}
                stroke="#F4F4F5"
                strokeWidth="1"
              />

              <path d={areaPath} fill="url(#taplinkTrendFill)" />
              <path
                d={linePath}
                fill="none"
                stroke="#111111"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {points.map((pt, idx) => {
                const isHovered = hoveredIndex === idx;
                return (
                  <g
                    key={pt.item.date}
                    onMouseEnter={() => setHoveredIndex(idx)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={pt.x - 24}
                      y={0}
                      width={48}
                      height={chartH}
                      fill="transparent"
                    />
                    {isHovered && (
                      <line
                        x1={pt.x}
                        y1={padY}
                        x2={pt.x}
                        y2={chartH - padY}
                        stroke="#E4E4E7"
                        strokeWidth="1"
                        strokeDasharray="3 3"
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHovered ? 5 : 3}
                      fill="#111111"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                  </g>
                );
              })}
            </svg>

            <div className="flex items-center justify-between pt-2.5 text-[11px] text-[#A1A1AA] tabular-nums">
              {trend.map((d) => (
                <span key={d.date} className="truncate">
                  {d.date.slice(5)}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Link Clicks */}
        <section className="lg:col-span-7 bg-white ring-1 ring-black/[0.06] rounded-3xl overflow-hidden">
          <div className="px-6 py-4 border-b border-black/[0.05] flex items-center justify-between">
            <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#111111]">
              Link Clicks
            </h2>
            <span className="text-xs text-[#A1A1AA] tabular-nums">
              {totalClicks.toLocaleString()} total
            </span>
          </div>

          {totalClicks === 0 ? (
            <div className="px-6 py-12 text-center space-y-3">
              <p className="text-sm text-[#71717A]">No link clicks recorded yet.</p>
              <button
                type="button"
                onClick={() => requestAdminTabNavigation('admin-profile')}
                className="text-xs font-medium text-[#111111] underline underline-offset-4 hover:opacity-75 cursor-pointer"
              >
                Manage links
              </button>
            </div>
          ) : (
            <div className="divide-y divide-black/[0.05]">
              {clickEntries.map(([key, val], idx) => {
                const widthPct = Math.round((val / maxClick) * 100);
                return (
                  <div key={key} className="px-6 py-4 flex items-center justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-2">
                      <span className="text-[13px] font-medium text-[#111111] block truncate">
                        {formatChannelLabel(key)}
                      </span>
                      <div className="h-1.5 w-full bg-[#F4F4F5] rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${widthPct}%` }}
                          transition={{
                            duration: 0.45,
                            delay: idx * 0.04,
                            ease: [0.22, 1, 0.36, 1]
                          }}
                          className="h-full bg-[#111111] rounded-full"
                        />
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-[#111111] tabular-nums shrink-0">
                      {val.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Column: Traffic Split + Package 2 Catalog */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white ring-1 ring-black/[0.06] rounded-3xl p-6 space-y-4">
            <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#111111]">
              Traffic Source
            </h2>

            {totalSourceHits === 0 ? (
              <p className="text-sm text-[#A1A1AA] py-3">No taps or scans yet.</p>
            ) : (
              <div className="space-y-4">
                <div className="h-2.5 w-full bg-[#F4F4F5] rounded-full overflow-hidden flex gap-0.5">
                  <div className="h-full bg-[#111111] rounded-l-full" style={{ width: `${nfcPct}%` }} />
                  <div className="h-full bg-[#A1A1AA] rounded-r-full" style={{ width: `${qrPct}%` }} />
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-[#52525B] font-medium">
                      <span className="w-2 h-2 rounded-full bg-[#111111]" />
                      NFC Taps
                    </span>
                    <span className="tabular-nums text-[#111111] font-semibold">
                      {analytics.nfcTaps.toLocaleString()}{' '}
                      <span className="text-[#A1A1AA] font-normal">({nfcPct}%)</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-[#52525B] font-medium">
                      <span className="w-2 h-2 rounded-full bg-[#A1A1AA]" />
                      QR Scans
                    </span>
                    <span className="tabular-nums text-[#111111] font-semibold">
                      {analytics.qrScans.toLocaleString()}{' '}
                      <span className="text-[#A1A1AA] font-normal">({qrPct}%)</span>
                    </span>
                  </div>
                </div>
              </div>
            )}
          </section>

          {isPkg2 && pkg2 && (
            <section className="bg-white ring-1 ring-black/[0.06] rounded-3xl overflow-hidden">
              <div className="px-6 py-4 border-b border-black/[0.05] flex items-center justify-between">
                <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#111111]">
                  Catalog
                </h2>
                {pkg2.lastUpdatedAt && (
                  <span className="text-[11px] text-[#A1A1AA] tabular-nums">
                    {pkg2.lastUpdatedAt}
                  </span>
                )}
              </div>
              <div className="divide-y divide-black/[0.05]">
                <div className="px-6 py-4 flex items-center justify-between">
                  <span className="text-xs text-[#71717A]">Item views</span>
                  <span className="text-sm font-semibold text-[#111111] tabular-nums">
                    {totalItemViews.toLocaleString()}
                  </span>
                </div>
                <div className="px-6 py-4 flex items-center justify-between gap-4">
                  <span className="text-xs text-[#71717A] shrink-0">Most viewed</span>
                  <span className="text-sm font-medium text-[#111111] truncate">
                    {popularItemName || '—'}
                  </span>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
