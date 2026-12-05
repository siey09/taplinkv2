import React from 'react';
import { useApp } from '../context/AppContext';
import { motion } from 'motion/react';
import { Check, ArrowUpRight } from 'lucide-react';

export const PackagesView: React.FC = () => {
  const { currentAdminBusinessOwner, requestAdminTabNavigation } = useApp();
  const currentPkg = currentAdminBusinessOwner?.package || 'Package 1';

  const tiers = [
    {
      name: 'Package 1',
      audience: 'For essentials & reviews',
      features: [
        'Custom profile & logo',
        'Google & Facebook reviews',
        'Private feedback inbox',
        'Tap & click analytics'
      ]
    },
    {
      name: 'Package 2',
      audience: 'For menus & services',
      features: [
        'Everything in Package 1',
        'Menu & Services catalog',
        'Categories, photos & stock toggle',
        'Hours & quick contact actions'
      ]
    }
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] sm:text-[30px] font-semibold text-[#111111] tracking-[-0.03em] leading-tight">
            Packages
          </h1>
          <p className="text-[13px] text-[#71717A] mt-1">
            Current plan · <span className="font-medium text-[#111111]">{currentPkg}</span>
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => requestAdminTabNavigation('admin-messages')}
          className="px-4 py-2 text-xs font-medium text-[#111111] bg-white hover:bg-[#FAFAFA] ring-1 ring-black/[0.08] rounded-full transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap min-h-[40px]"
        >
          <span>Request change</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#71717A]" />
        </motion.button>
      </div>

      {/* Tier Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {tiers.map((tier) => {
          const isCurrent = currentPkg === tier.name;
          return (
            <div
              key={tier.name}
              className={`rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all ${
                isCurrent
                  ? 'bg-[#111111] text-white shadow-[0_14px_36px_-10px_rgba(0,0,0,0.28)]'
                  : 'bg-white text-[#111111] ring-1 ring-black/[0.06]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[19px] font-semibold tracking-[-0.02em]">{tier.name}</h2>
                  {isCurrent && (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white bg-white/10 px-2.5 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      Active
                    </span>
                  )}
                </div>
                <p className={`text-xs mt-1.5 ${isCurrent ? 'text-white/60' : 'text-[#71717A]'}`}>
                  {tier.audience}
                </p>

                <ul
                  className={`space-y-3 mt-6 pt-6 border-t ${
                    isCurrent
                      ? 'border-white/10 text-white/85'
                      : 'border-black/[0.05] text-[#3F3F46]'
                  }`}
                >
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-[13px]">
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          isCurrent ? 'text-white' : 'text-[#111111]'
                        }`}
                        strokeWidth={2}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}

        {/* Package 3 */}
        <div className="bg-white/70 rounded-3xl p-6 sm:p-7 ring-1 ring-black/[0.05] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-[#71717A]">
                Package 3
              </h2>
              <span className="text-[11px] font-medium text-[#A1A1AA] bg-[#F4F4F5] px-2.5 py-1 rounded-full">
                Soon
              </span>
            </div>
            <p className="text-xs text-[#A1A1AA] mt-1.5">In development</p>
          </div>
        </div>
      </div>
    </div>
  );
};
