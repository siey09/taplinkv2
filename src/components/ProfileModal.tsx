import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, Camera, ShieldCheck, Mail, Loader2, Check } from 'lucide-react';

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

  if (!isProfileModalOpen || !currentUser) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrorMsg('Please upload a valid JPG, PNG, or WebP image.');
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

        // Center square crop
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

        ctx.drawImage(img, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, targetSize, targetSize);

        // Compress to WebP or JPEG under 350KB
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
      setErrorMsg('Display name cannot be empty.');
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
      setErrorMsg(err.message || 'Failed to save profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/70">
          <div>
            <h2 className="text-base font-bold text-slate-900">User Account Profile</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsProfileModalOpen(false)}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-5 overflow-y-auto space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs leading-relaxed">
              {errorMsg}
            </div>
          )}

          {/* Profile Photo Section */}
          <div className="flex flex-col items-center justify-center py-2">
            <div className="relative group">
              <div className="w-24 h-24 rounded-full overflow-hidden bg-slate-100 border-2 border-slate-200 flex items-center justify-center shadow-xs">
                {photoDataUrl ? (
                  <img src={photoDataUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="font-bold text-xl text-slate-600 font-mono">
                    {currentUser.avatarText || displayName.slice(0, 2).toUpperCase() || 'U'}
                  </span>
                )}
              </div>
              <label
                htmlFor="profile-avatar-input"
                className="absolute bottom-0 right-0 w-8 h-8 bg-teal-600 hover:bg-teal-500 text-white rounded-full flex items-center justify-center shadow-md cursor-pointer transition-colors"
                title="Change photo"
              >
                <Camera className="w-4 h-4" />
                <input
                  id="profile-avatar-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </label>
            </div>
          </div>

          {/* Display Name */}
          <div>
            <label className="block font-medium text-slate-700 mb-1">Display Name</label>
            <div className="relative">
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={64}
                required
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 font-medium"
                placeholder="Your Name"
              />
            </div>
          </div>

          {/* Read-Only Google Email */}
          <div>
            <label className="block font-medium text-slate-700 mb-1">Google Account Email (Read-only)</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                value={currentUser.email}
                disabled
                className="w-full pl-9 pr-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed font-mono text-[11px]"
              />
            </div>
          </div>

          {/* Read-Only Role */}
          <div>
            <label className="block font-medium text-slate-700 mb-1">Assigned Platform Role (Read-only)</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={currentUser.role === 'superadmin' ? 'Superadmin' : 'Business Owner'}
                disabled
                className="w-full pl-9 pr-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-slate-600 cursor-not-allowed font-medium capitalize"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="w-10 h-10 bg-teal-600 hover:bg-teal-500 text-white rounded-xl transition-colors flex items-center justify-center shadow-sm cursor-pointer disabled:opacity-50"
              title="Save Changes"
            >
              {isSaving ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Check className="w-5 h-5" />
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
