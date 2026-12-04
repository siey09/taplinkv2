import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Settings,
  ShieldCheck,
  Info,
  CheckCircle2,
  Lock,
  Layers,
  Server
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { businessOwners, nfcCards, currentUser } = useApp();

  return (
    <div className="space-y-5 sm:space-y-6 max-w-4xl">
      {/* Title */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          System Settings
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Superadmin console information, data privacy policies, and platform status.
        </p>
      </div>

      {/* Superadmin Profile Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 font-bold flex items-center justify-center font-mono">
              SA
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Superadmin Platform Owner
              </h2>
              <span className="text-xs text-slate-700 font-mono font-medium">
                {currentUser?.email || 'sieyiphone07@gmail.com'}
              </span>
            </div>
          </div>

          <span className="text-xs font-semibold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200 self-start sm:self-auto">
            Platform Owner
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="text-[11px] text-slate-400 block mb-0.5">Authorization Level</span>
            <strong className="text-slate-800 font-medium">Root Superadmin</strong>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="text-[11px] text-slate-400 block mb-0.5">System Scope</span>
            <strong className="text-slate-800 font-medium">{businessOwners.length} Businesses · {nfcCards.length} Cards</strong>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="text-[11px] text-slate-400 block mb-0.5">Authentication</span>
            <strong className="text-teal-700 font-medium">Google Firebase Auth</strong>
          </div>
        </div>
      </div>

      {/* Security and Privacy Compliance Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-teal-600" />
          <span>Security and Privacy Architecture</span>
        </h3>

        <div className="space-y-3 text-xs text-slate-600">
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-800 block">Server-Verified Role Authorization</strong>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                Client-side email string bypasses are not permitted. A server-verified custom claim or Firestore record is required for full access.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-800 block">No Personal Gmail Inbox Access</strong>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                The app account email is used solely for login identification. Private Gmail inboxes or Google Contacts are never read or accessed.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-800 block">Strict Role Separation</strong>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                Business Owners are restricted to their own business and Package 1 only. They cannot view other businesses directories or Superadmin management tools.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
