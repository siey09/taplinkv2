import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { AnimatePresence, motion } from 'motion/react';
import { X, Camera, Loader2 } from 'lucide-react';

export const ProfileModal: React.FC = () => {
  const {
    currentUser,
    userProfile,
    isProfileModalOpen,
    setIsProfileModalOpen,
    updateUserProfile
  } = useApp();

  const [displayName, setDisplayName] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || currentUser?.name || '');
      setPhotoDataUrl(userProfile.photoDataUrl || '');
    } else if (currentUser) {
      setDisplayName(currentUser.name || '');
      setPhotoDataUrl(currentUser.photoURL || '');
    }
  }, [userProfile, currentUser, isProfileModalOpen]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrorMsg('Use JPG, PNG, or WebP.');
      return;
    }

    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const targetSize = 512;
        canvas.width = targetSize;
        canvas.height = targetSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let sourceWidth = img.width;
        let sourceHeight = img.height;
        let sourceX = 0;
        let sourceY = 0;

        if (sourceWidth > sourceHeight) {
          sourceX = (sourceWidth - sourceHeight) / 2;
          sourceWidth = sourceHeight;
        } else {
          sourceY = (sourceHeight - sourceWidth) / 2;
          sourceHeight = sourceWidth;
        }

        ctx.drawImage(
          img,
          sourceX,
          sourceY,
          sourceWidth,
          sourceHeight,
          0,
          0,
          targetSize,
          targetSize
        );

        let quality = 0.85;
        let dataUrl = canvas.toDataURL('image/webp', quality);
        while (dataUrl.length > 350000 && quality > 0.4) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/webp', quality);
        }

        if (dataUrl.length > 400000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.6);
        }

        setPhotoDataUrl(dataUrl);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setErrorMsg('Display name is required.');
      return;
    }

    setIsSaving(true);
    setErrorMsg(null);

    try {
      await updateUserProfile({
        displayName: displayName.trim(),
        photoDataUrl
      });
      setIsProfileModalOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Could not save changes.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {isProfileModalOpen && currentUser && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => setIsProfileModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-modal-title"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 440, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white ring-1 ring-black/[0.08] rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="px-6 py-4 border-b border-black/[0.05] flex items-center justify-between shrink-0">
              <h2
                id="account-modal-title"
                className="text-[15px] font-semibold tracking-[-0.015em] text-[#111111]"
              >
                Account
              </h2>
              <button
                type="button"
                onClick={() => setIsProfileModalOpen(false)}
                className="w-8 h-8 rounded-full text-[#71717A] hover:text-[#111111] hover:bg-[#F4F4F5] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-5">
              {errorMsg && (
                <div className="p-3 bg-red-50 ring-1 ring-red-200/70 text-red-700 rounded-2xl text-xs">
                  {errorMsg}
                </div>
              )}

              {/* Avatar */}
              <div className="flex flex-col items-center">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full overflow-hidden bg-[#111111] text-white flex items-center justify-center ring-1 ring-black/10">
                    {photoDataUrl ? (
                      <img
                        src={photoDataUrl}
                        alt="Profile"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-semibold text-lg">
                        {currentUser.avatarText || displayName.slice(0, 2).toUpperCase() || 'U'}
                      </span>
                    )}
                  </div>
                  <label
                    htmlFor="profile-avatar-input"
                    className="absolute -bottom-1 -right-1 w-8 h-8 bg-white ring-1 ring-black/[0.1] hover:bg-[#F4F4F5] text-[#111111] rounded-full flex items-center justify-center shadow-xs cursor-pointer transition-colors"
                    title="Change photo"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <input
                      id="profile-avatar-input"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>
                <p className="text-xs text-[#71717A] font-mono mt-3">{currentUser.email}</p>
                <p className="text-[11px] text-[#A1A1AA] mt-0.5">
                  {currentUser.role === 'superadmin' ? 'Superadmin' : 'Business Owner'}
                </p>
              </div>

              {/* Display Name */}
              <div>
                <label className="block text-xs font-medium text-[#71717A] mb-1.5">Name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={64}
                  required
                  className="w-full px-3.5 py-2.5 bg-[#F4F4F5] border border-transparent rounded-xl text-[14px] text-[#111111] placeholder:text-[#A1A1AA] focus:bg-white focus:outline-none focus:border-black/20 focus:ring-2 focus:ring-black/[0.04] transition-all"
                  placeholder="Your name"
                />
              </div>

              {/* Actions */}
              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsProfileModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-[#71717A] hover:text-[#111111] hover:bg-[#F4F4F5] rounded-full transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#111111] hover:bg-[#222222] text-white text-xs font-medium rounded-full transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isSaving ? 'Saving...' : 'Save'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
