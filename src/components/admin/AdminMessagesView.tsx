import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BusinessChatThread } from '../SuperadminMessagesView';
import type { ChatDraft } from '../SuperadminMessagesView';

export const AdminMessagesView: React.FC = () => {
  const { currentAdminBusinessOwner } = useApp();
  const owner = currentAdminBusinessOwner;
  const [draft, setDraft] = useState<ChatDraft>({ text: '' });
  useEffect(() => { setDraft({ text: '' }); }, [owner?.email]);
  if (!owner?.email) return <p role="status" className="p-6 text-sm text-slate-500">Your business profile is loading. Please try again shortly.</p>;
  return <section className="mx-auto max-w-4xl space-y-4 pb-24"><div><h1 className="text-xl font-bold tracking-tight text-slate-900">Messages</h1><p className="mt-1 text-xs text-slate-500">Your private conversation with TapLink.</p></div><div className="h-[calc(100dvh-14rem)] min-h-[26rem] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><BusinessChatThread key={owner.email} ownerEmail={owner.email} businessName={owner.businessName} role="business_owner" draft={draft} updateDraft={setDraft} /></div></section>;
};
