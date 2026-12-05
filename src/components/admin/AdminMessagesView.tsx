import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BusinessChatThread } from '../SuperadminMessagesView';
import type { ChatDraft } from '../SuperadminMessagesView';

export const AdminMessagesView: React.FC = () => {
  const { currentAdminBusinessOwner } = useApp();
  const owner = currentAdminBusinessOwner;
  const [draft, setDraft] = useState<ChatDraft>({ text: '' });

  useEffect(() => {
    setDraft({ text: '' });
  }, [owner?.email]);

  if (!owner?.email) {
    return (
      <p role="status" className="p-6 text-sm text-[#71717A]">
        Loading workspace...
      </p>
    );
  }

  return (
    <section className="mx-auto max-w-4xl space-y-5">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="text-[26px] sm:text-[30px] font-semibold tracking-[-0.03em] text-[#111111]">
          Messages
        </h1>
        <span className="text-xs font-medium text-[#71717A]">TapLink Support</span>
      </div>
      <div className="h-[calc(100dvh-13.5rem)] min-h-[26rem] overflow-hidden rounded-3xl ring-1 ring-black/[0.06] bg-white shadow-[0_4px_24px_rgba(0,0,0,0.03)]">
        <BusinessChatThread
          key={owner.email}
          ownerEmail={owner.email}
          businessName={owner.businessName}
          role="business_owner"
          draft={draft}
          updateDraft={setDraft}
        />
      </div>
    </section>
  );
};
