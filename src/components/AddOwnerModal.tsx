import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { PackageType } from '../types';
import { AnimatePresence, motion } from 'motion/react';
import { X, AlertCircle } from 'lucide-react';

export const AddOwnerModal: React.FC = () => {
  const {
    isAddOwnerModalOpen,
    setIsAddOwnerModalOpen,
    addOwnerDefaultType,
    createBusinessOwner
  } = useApp();

  const isPersonal = addOwnerDefaultType === 'personal';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState('');
  const [nickname, setNickname] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [tagline, setTagline] = useState('');
  const [selectedPackage, setSelectedPackage] = useState<PackageType>('Package 1');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAddOwnerModalOpen) {
      setError(null);
    }
  }, [isAddOwnerModalOpen, addOwnerDefaultType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isPersonal) {
      if (!name.trim() || !email.trim()) {
        setError('Please fill in Full Name and Google Email.');
        return;
      }
    } else if (!name.trim() || !email.trim() || !businessName.trim()) {
      setError('Please fill in Name, Email, and Business Name.');
      return;
    }

    setIsSubmitting(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      if (isPersonal) {
        await createBusinessOwner({
          cardType: 'personal',
          name: name.trim(),
          email: cleanEmail,
          businessName: name.trim(),
          category: category.trim() || 'Personal Profile',
          tagline: tagline.trim() || '',
          package: 'Package 1',
          personalData: {
            enabled: true,
            theme: 'minimal',
            fullName: name.trim(),
            nickname: nickname.trim() || undefined,
            headline: category.trim() || undefined,
            location: location.trim() || undefined,
            bio: tagline.trim() || undefined,
            phone: phone.trim() || undefined,
            email: cleanEmail,
            interests: [],
            customLinks: []
          }
        });
      } else {
        await createBusinessOwner({
          cardType: 'business',
          name: name.trim(),
          email: cleanEmail,
          businessName: businessName.trim(),
          category: category.trim() || 'General Business',
          tagline: tagline.trim() || 'Digital Business Card',
          package: selectedPackage
        });
      }

      setName('');
      setEmail('');
      setBusinessName('');
      setCategory('');
      setNickname('');
      setPhone('');
      setLocation('');
      setTagline('');
    } catch (err: any) {
      setError(err.message || 'Failed to register account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-[14px] bg-[#F4F4F5] border border-transparent rounded-xl text-[#111111] placeholder:text-[#A1A1AA] focus:bg-white focus:outline-none focus:border-black/20 focus:ring-2 focus:ring-black/[0.04] transition-all';

  return (
    <AnimatePresence>
      {isAddOwnerModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setIsAddOwnerModalOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-owner-title"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 440, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl ring-1 ring-black/[0.08] max-w-md w-full my-auto shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-black/[0.05] flex items-center justify-between">
              <h2
                id="add-owner-title"
                className="font-semibold text-[#111111] text-[16px] tracking-[-0.015em]"
              >
                {isPersonal ? 'Add Personal Card' : 'Add Business Owner'}
              </h2>
              <button
                type="button"
                onClick={() => setIsAddOwnerModalOpen(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-full text-[#71717A] hover:text-[#111111] hover:bg-[#F4F4F5] flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-2xl bg-red-50 ring-1 ring-red-200/70 text-red-800 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#71717A] mb-1.5">
                  {isPersonal ? 'Full Name' : 'Owner Name'}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Juan Dela Cruz"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#71717A] mb-1.5">
                  Google Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isPersonal ? 'juan@gmail.com' : 'owner@gmail.com'}
                  className={`${inputClass} font-mono text-[13px]`}
                  required
                />
              </div>

              {isPersonal ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#71717A] mb-1.5">
                        Nickname (optional)
                      </label>
                      <input
                        type="text"
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        placeholder="@juandc"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#71717A] mb-1.5">
                        About / Vibe (optional)
                      </label>
                      <input
                        type="text"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="Creator, Traveler..."
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#71717A] mb-1.5">
                        Phone (optional)
                      </label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+63 917..."
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#71717A] mb-1.5">
                        Location (optional)
                      </label>
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Makati, PH"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#71717A] mb-1.5">
                      Short Bio (optional)
                    </label>
                    <input
                      type="text"
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      placeholder="Short intro shown on the personal card"
                      className={inputClass}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-medium text-[#71717A] mb-1.5">
                      Business Name
                    </label>
                    <input
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Manila Coffee Co."
                      className={inputClass}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#71717A] mb-1.5">
                        Category
                      </label>
                      <input
                        type="text"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="Cafe, Salon..."
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#71717A] mb-1.5">
                        Package
                      </label>
                      <select
                        value={selectedPackage}
                        onChange={(e) => setSelectedPackage(e.target.value as PackageType)}
                        className={inputClass}
                      >
                        <option value="Package 1">Package 1</option>
                        <option value="Package 2">Package 2</option>
                        <option value="Package 3">Package 3</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#71717A] mb-1.5">
                      Tagline
                    </label>
                    <input
                      type="text"
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      placeholder="Optional short tagline"
                      className={inputClass}
                    />
                  </div>
                </>
              )}

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddOwnerModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-[#71717A] hover:text-[#111111] hover:bg-[#F4F4F5] rounded-full cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 text-xs font-medium text-white bg-[#111111] hover:bg-[#222222] rounded-full disabled:opacity-50 cursor-pointer transition-colors"
                >
                  {isSubmitting
                    ? 'Adding...'
                    : isPersonal
                      ? 'Add Personal Card'
                      : 'Add Business'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
