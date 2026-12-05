import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { PackageType } from '../types';
import { AnimatePresence, motion } from 'motion/react';
import { X, ArrowRight, Check } from 'lucide-react';

const PACKAGE_OPTIONS: { id: PackageType; title: string; summary: string }[] = [
  {
    id: 'Package 1',
    title: 'Package 1',
    summary: 'Digital card, review links, social links, private feedback, and analytics.'
  },
  {
    id: 'Package 2',
    title: 'Package 2',
    summary: 'Includes Package 1 plus menu or services catalog, quick contacts, and hours.'
  },
  {
    id: 'Package 3',
    title: 'Package 3',
    summary: 'Custom enterprise tier.'
  }
];

export const ChangePackageModal: React.FC = () => {
  const { changePackageOwner, setChangePackageOwner, changePackage } = useApp();

  const [selectedPackage, setSelectedPackage] = useState<PackageType>('Package 1');
  const [adminNote, setAdminNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (changePackageOwner) {
      setSelectedPackage(changePackageOwner.package);
      setAdminNote('');
      setIsSubmitting(false);
    }
  }, [changePackageOwner]);

  const currentPackage = changePackageOwner?.package || 'Package 1';
  const isChanged = selectedPackage !== currentPackage;

  const handleConfirm = () => {
    if (!changePackageOwner) return;
    if (!isChanged) {
      setChangePackageOwner(null);
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      changePackage(changePackageOwner.id, selectedPackage, adminNote.trim() || undefined);
      setIsSubmitting(false);
      setChangePackageOwner(null);
    }, 150);
  };

  return (
    <AnimatePresence>
      {changePackageOwner && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-60 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setChangePackageOwner(null)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="change-pkg-title"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 440, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl ring-1 ring-black/[0.08] max-w-md w-full shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-black/[0.05] flex items-center justify-between">
              <div className="min-w-0">
                <h2
                  id="change-pkg-title"
                  className="text-[16px] font-semibold text-[#111111] tracking-[-0.015em]"
                >
                  Change Package
                </h2>
                <p className="text-xs text-[#71717A] truncate mt-0.5">
                  {changePackageOwner.businessName}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setChangePackageOwner(null)}
                className="w-8 h-8 rounded-full text-[#71717A] hover:text-[#111111] hover:bg-[#F4F4F5] flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Current -> New */}
              <div className="px-4 py-3 bg-[#F6F6F7] ring-1 ring-black/[0.05] rounded-2xl flex items-center justify-between text-xs">
                <div>
                  <span className="text-[11px] text-[#71717A] block">Current</span>
                  <span className="font-semibold text-[#111111]">{currentPackage}</span>
                </div>
                <ArrowRight className="w-4 h-4 text-[#A1A1AA]" />
                <div className="text-right">
                  <span className="text-[11px] text-[#71717A] block">Selected</span>
                  <span className="font-semibold text-[#111111]">{selectedPackage}</span>
                </div>
              </div>

              {/* Options */}
              <div className="space-y-2.5">
                {PACKAGE_OPTIONS.map((pkg) => {
                  const selected = selectedPackage === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedPackage(pkg.id)}
                      className={`w-full text-left p-4 rounded-2xl transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#111111] text-white shadow-sm'
                          : 'bg-white text-[#111111] ring-1 ring-black/[0.07] hover:bg-[#FAFAFA]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">{pkg.title}</span>
                        {selected && <Check className="w-4 h-4 text-white" strokeWidth={2.2} />}
                      </div>
                      <p
                        className={`text-xs mt-1 leading-relaxed ${
                          selected ? 'text-white/65' : 'text-[#71717A]'
                        }`}
                      >
                        {pkg.summary}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Optional Note */}
              <div>
                <label className="block text-xs font-medium text-[#71717A] mb-1.5">
                  Note (optional)
                </label>
                <input
                  type="text"
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Optional reason for change..."
                  className="w-full px-3.5 py-2.5 text-xs bg-[#F4F4F5] border border-transparent rounded-xl text-[#111111] placeholder:text-[#A1A1AA] focus:bg-white focus:outline-none focus:border-black/20 transition-all"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setChangePackageOwner(null)}
                  className="px-4 py-2 text-xs font-medium text-[#71717A] hover:text-[#111111] hover:bg-[#F4F4F5] rounded-full cursor-pointer transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={!isChanged || isSubmitting}
                  className="px-5 py-2 text-xs font-medium text-white bg-[#111111] hover:bg-[#222222] rounded-full transition-colors disabled:opacity-40 cursor-pointer"
                >
                  {isSubmitting ? 'Saving...' : 'Update Package'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
