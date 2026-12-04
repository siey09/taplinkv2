import React from 'react';
import { useApp } from '../context/AppContext';
import { Layers, CheckCircle2 } from 'lucide-react';

export const PackagesView: React.FC = () => {
  const { currentAdminBusinessOwner } = useApp();
  const currentPkg = currentAdminBusinessOwner?.package || 'Package 1';

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-24">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Subscription Packages & Tiers
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Review your active service plan and available platform tiers.
        </p>
      </div>

      {/* Active Plan Banner */}
      <div className="bg-gradient-to-r from-teal-900 to-slate-900 text-white p-5 rounded-2xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-300">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono text-teal-400 tracking-wider block">Your current package</span>
            <h2 className="text-lg font-bold">{currentPkg}</h2>
            <p className="text-xs text-slate-300">Your assigned plan is active.</p>
          </div>
        </div>
        <div className="px-3 py-1.5 rounded-lg bg-teal-500/20 text-teal-300 font-mono text-xs border border-teal-500/30">
          Active Plan
        </div>
      </div>

      {/* Package Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Package 1 */}
        <div className={`bg-white rounded-2xl p-6 border transition-all flex flex-col justify-between ${currentPkg === 'Package 1' ? 'border-teal-600 ring-2 ring-teal-500/20 shadow-md' : 'border-slate-200'}`}>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 font-mono text-base">Package 1</span>
              {currentPkg === 'Package 1' && (
                <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                  Current
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">Standard digital business card and direct review links.</p>

            <ul className="space-y-2.5 text-xs text-slate-700 pt-2 border-t border-slate-100">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>Custom business profile & logo</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>Google & Facebook review buttons</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>Private customer feedback inbox</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>Basic analytics & tap counts</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Package 2 */}
        <div className={`bg-white rounded-2xl p-6 border transition-all flex flex-col justify-between ${currentPkg === 'Package 2' ? 'border-teal-600 ring-2 ring-teal-500/20 shadow-md' : 'border-slate-200'}`}>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 font-mono text-base">Package 2</span>
              {currentPkg === 'Package 2' && (
                <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                  Current
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">Interactive catalog and quick contact actions.</p>

            <ul className="space-y-2.5 text-xs text-slate-700 pt-2 border-t border-slate-100">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>All Package 1 features</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>Menu and Services, together or separately</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>Categories, photos, & item availability</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>Operating hours & quick contact actions</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Package 3 */}
        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 flex flex-col justify-between opacity-80">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 font-mono text-base">Package 3</span>
              <span className="text-[10px] font-medium text-slate-500 bg-slate-200 px-2 py-0.5 rounded">
                Coming soon
              </span>
            </div>
            <p className="text-xs text-slate-500">Details will be announced.</p>
          </div>
        </div>
      </div>

      {/* Footer note */}
      <div className="p-4 bg-white border border-slate-200 rounded-xl text-center text-xs text-slate-500 shadow-2xs">
        Plan upgrades and tier assignments are managed by TapLink. Contact support or your administrator for assistance.
      </div>
    </div>
  );
};
