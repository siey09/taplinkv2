import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PackageType } from '../types';
import {
  Layers,
  X,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ShieldAlert,
  Info
} from 'lucide-react';

export const ChangePackageModal: React.FC = () => {
  const { changePackageOwner, setChangePackageOwner, changePackage } = useApp();

  const [selectedPackage, setSelectedPackage] = useState<PackageType>(() => {
    return changePackageOwner?.package || 'Package 1';
  });
  const [adminNote, setAdminNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!changePackageOwner) return null;

  const currentPackage = changePackageOwner.package;
  const isChanged = selectedPackage !== currentPackage;

  const handleConfirm = () => {
    if (!isChanged) {
      setChangePackageOwner(null);
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      changePackage(changePackageOwner.id, selectedPackage, adminNote.trim() || undefined);
      setIsSubmitting(false);
      setChangePackageOwner(null);
    }, 200);
  };

  return (
    <div className="fixed inset-0 z-60 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-lg border border-slate-200 max-w-lg w-full p-6 shadow-2xl space-y-5 text-slate-800">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Change Business Package
              </h2>
              <p className="text-xs text-slate-500">
                Tier assignment for <strong className="text-slate-800">{changePackageOwner.businessName}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={() => setChangePackageOwner(null)}
            className="text-slate-400 hover:text-slate-600 p-1 rounded"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current vs New Comparison Banner */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-md flex items-center justify-between text-xs">
          <div>
            <span className="text-[10px] text-slate-500 block uppercase tracking-wide">Current Package</span>
            <span className="font-bold text-slate-800 font-mono text-sm">{currentPackage}</span>
          </div>

          <div className="text-slate-400 font-mono">
            <ArrowRight className="w-4 h-4" />
          </div>

          <div className="text-right">
            <span className="text-[10px] text-slate-500 block uppercase tracking-wide">New Assignment</span>
            <span className="font-bold text-teal-700 font-mono text-sm">{selectedPackage}</span>
          </div>
        </div>

        {/* Radio Option Choices: 3 Platform Packages */}
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold text-slate-700">
            Select New Package:
          </label>

          {/* Option 1: Package 1 */}
          <div
            onClick={() => setSelectedPackage('Package 1')}
            className={`p-3 rounded-md border cursor-pointer transition-all ${
              selectedPackage === 'Package 1'
                ? 'bg-teal-50/70 border-teal-500 ring-1 ring-teal-500 text-slate-900'
                : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="package_selection"
                  checked={selectedPackage === 'Package 1'}
                  onChange={() => setSelectedPackage('Package 1')}
                  className="text-teal-600 focus:ring-teal-500"
                />
                <span className="font-bold text-xs">Package 1</span>
                <span className="text-[10px] text-teal-800 bg-teal-100/80 px-1.5 py-0.2 rounded font-medium">
                  Standard Defined
                </span>
              </div>
              <span className="text-[11px] text-slate-500 font-mono">Currently Active</span>
            </div>
            <p className="text-[11px] text-slate-600 mt-1 pl-5 leading-relaxed">
              1 business profile using fixed template, Google & Facebook review links, private feedback inbox, basic analytics, and assistive AI summary.
            </p>
          </div>

          {/* Option 2: Package 2 */}
          <div
            onClick={() => setSelectedPackage('Package 2')}
            className={`p-3 rounded-md border cursor-pointer transition-all ${
              selectedPackage === 'Package 2'
                ? 'bg-teal-50/70 border-teal-500 ring-1 ring-teal-500 text-slate-900'
                : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="package_selection"
                  checked={selectedPackage === 'Package 2'}
                  onChange={() => setSelectedPackage('Package 2')}
                  className="text-teal-600 focus:ring-teal-500"
                />
                <span className="font-bold text-xs">Package 2 — To be defined</span>
              </div>
              <span className="text-[10px] text-slate-400 italic">No invented benefits</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 pl-5 leading-relaxed">
              Official feature set definition currently pending.
            </p>
          </div>

          {/* Option 3: Package 3 */}
          <div
            onClick={() => setSelectedPackage('Package 3')}
            className={`p-3 rounded-md border cursor-pointer transition-all ${
              selectedPackage === 'Package 3'
                ? 'bg-teal-50/70 border-teal-500 ring-1 ring-teal-500 text-slate-900'
                : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="package_selection"
                  checked={selectedPackage === 'Package 3'}
                  onChange={() => setSelectedPackage('Package 3')}
                  className="text-teal-600 focus:ring-teal-500"
                />
                <span className="font-bold text-xs">Package 3 — To be defined</span>
              </div>
              <span className="text-[10px] text-slate-400 italic">No invented benefits</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 pl-5 leading-relaxed">
              Official feature set definition currently pending.
            </p>
          </div>
        </div>

        {/* Optional Admin Action Note */}
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Admin Action Note (Recorded in Activity Log):
          </label>
          <input
            type="text"
            value={adminNote}
            onChange={(e) => setAdminNote(e.target.value)}
            placeholder="e.g., Upgraded for pilot testing, VIP customer request..."
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-teal-500"
          />
        </div>

        {/* Local Demo State Notice */}
        <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-md flex items-start gap-2.5 text-[11px] text-amber-900 leading-relaxed">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>Prototype Interaction Note:</strong> This is local demo state for the Superadmin. Changes will immediately update the table and add an entry to the audit activity log, but are not yet persisted to a production database or payment processor.
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            onClick={() => setChangePackageOwner(null)}
            className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>

          <button
            onClick={handleConfirm}
            disabled={!isChanged || isSubmitting}
            className={`px-4 py-2 text-xs font-semibold text-white rounded-md transition-colors flex items-center gap-1.5 shadow-xs ${
              !isChanged
                ? 'bg-slate-300 cursor-not-allowed'
                : 'bg-teal-700 hover:bg-teal-800'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Confirm Package Change</span>
          </button>
        </div>
      </div>
    </div>
  );
};
