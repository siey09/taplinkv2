import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { db, isFirebaseConfigured } from '../firebase/config';
import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  startAfter
} from 'firebase/firestore';
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import { AlertCircle, ArrowLeft, Loader2, MessageSquare, Search, Send } from 'lucide-react';

export type ChatRole = 'superadmin' | 'business_owner';
export interface ChatDraft {
  text: string;
  messageId?: string;
}
interface RenderedMessage {
  id: string;
  senderUid: string;
  senderRole: ChatRole;
  senderName: string;
  text: string;
  createdAt: number | null;
}
interface ThreadProps {
  ownerEmail: string;
  businessName: string;
  role: ChatRole;
  draft: ChatDraft;
  updateDraft: (update: (current: ChatDraft) => ChatDraft) => void;
  onBack?: () => void;
}
const PAGE_SIZE = 50;
const MAX_MESSAGE_LENGTH = 2000;
const chatError = (error: unknown) => {
  const code = (error as { code?: string })?.code || 'unknown';
  if (code === 'permission-denied')
    return 'Chat access is unavailable. Please contact TapLink. [permission-denied]';
  if (code === 'unavailable')
    return 'Connection interrupted. Your draft is retained; please retry.';
  return 'Could not complete the chat request. Please retry. [' + code + ']';
};
const readMessage = (snapshot: QueryDocumentSnapshot<DocumentData>): RenderedMessage => {
  const value = snapshot.data();
  return {
    id: snapshot.id,
    senderUid: value.senderUid,
    senderRole: value.senderRole,
    senderName: value.senderName,
    text: value.text,
    createdAt: value.createdAt?.toMillis?.() ?? null
  };
};

// Both roles use the same canonical owner-email path and validated send flow.
export const BusinessChatThread: React.FC<ThreadProps> = ({
  ownerEmail,
  businessName,
  role,
  draft,
  updateDraft,
  onBack
}) => {
  const { currentUser } = useApp();
  const [messageMap, setMessageMap] = useState<Record<string, RenderedMessage>>({});
  const [loading, setLoading] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasOlder, setHasOlder] = useState(false);
  const [sending, setSending] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const cursor = useRef<QueryDocumentSnapshot<DocumentData> | null>(null);
  const paged = useRef(false);
  const mounted = useRef(true);
  const sendingRef = useRef(false);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    const firestore = db;
    let cancelled = false;
    setMessageMap({});
    setLoading(true);
    setLoadError(null);
    setActionError(null);
    cursor.current = null;
    paged.current = false;
    setHasOlder(false);
    if (!firestore || !isFirebaseConfigured || !currentUser?.uid || !ownerEmail) {
      setLoadError('Sign in to load this private conversation.');
      setLoading(false);
      return;
    }
    const feed = query(
      collection(firestore, 'chatThreads', ownerEmail, 'messages'),
      orderBy('createdAt', 'desc'),
      limit(PAGE_SIZE)
    );
    const unsubscribe = onSnapshot(
      feed,
      (snapshot) => {
        if (cancelled) return;
        const incoming = Object.fromEntries(
          snapshot.docs.map((item) => [item.id, readMessage(item)])
        );
        setMessageMap((previous) => ({ ...previous, ...incoming }));
        if (!paged.current) {
          cursor.current = snapshot.docs[snapshot.docs.length - 1] || null;
          setHasOlder(snapshot.size === PAGE_SIZE);
        }
        setLoadError(null);
        setLoading(false);
      },
      (error) => {
        if (cancelled) return;
        console.error('Chat history load failed:', error);
        setLoadError(chatError(error));
        setLoading(false);
      }
    );
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [ownerEmail, currentUser?.uid, retry]);

  const messages = useMemo(
    () =>
      Object.values(messageMap).sort(
        (a, b) =>
          (a.createdAt ?? Number.MAX_SAFE_INTEGER) - (b.createdAt ?? Number.MAX_SAFE_INTEGER) ||
          a.id.localeCompare(b.id)
      ),
    [messageMap]
  );
  const newestId = messages[messages.length - 1]?.id;
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [newestId]);

  const loadOlder = async () => {
    const firestore = db;
    const before = cursor.current;
    if (!firestore || !before || loadingOlder) return;
    setLoadingOlder(true);
    setActionError(null);
    try {
      const snapshot = await getDocs(
        query(
          collection(firestore, 'chatThreads', ownerEmail, 'messages'),
          orderBy('createdAt', 'desc'),
          startAfter(before),
          limit(PAGE_SIZE)
        )
      );
      if (!mounted.current) return;
      paged.current = true;
      const incoming = Object.fromEntries(
        snapshot.docs.map((item) => [item.id, readMessage(item)])
      );
      setMessageMap((previous) => ({ ...previous, ...incoming }));
      cursor.current = snapshot.docs[snapshot.docs.length - 1] || before;
      setHasOlder(snapshot.size === PAGE_SIZE);
    } catch (error) {
      if (mounted.current) setActionError(chatError(error));
    } finally {
      if (mounted.current) setLoadingOlder(false);
    }
  };

  const sendMessage = async (event: React.FormEvent) => {
    event.preventDefault();
    const firestore = db;
    const text = draft.text.trim();
    if (
      sendingRef.current ||
      loading ||
      loadError ||
      !text ||
      text.length > MAX_MESSAGE_LENGTH
    )
      return;
    if (!firestore || !isFirebaseConfigured || !currentUser?.uid) {
      setActionError('Please sign in again before sending.');
      return;
    }
    const messageId =
      draft.messageId || doc(collection(firestore, 'chatThreads', ownerEmail, 'messages')).id;
    const senderUid = currentUser.uid;
    const senderName =
      (currentUser.name || (role === 'superadmin' ? 'TapLink' : businessName))
        .trim()
        .slice(0, 120) || 'Business Owner';
    // Keep the same ID after an ambiguous network failure, so retry is idempotent.
    updateDraft((current) =>
      current.text === draft.text ? { ...current, messageId } : current
    );
    sendingRef.current = true;
    setSending(true);
    setActionError(null);
    try {
      const messageRef = doc(firestore, 'chatThreads', ownerEmail, 'messages', messageId);
      await runTransaction(firestore, async (transaction) => {
        const existing = await transaction.get(messageRef);
        if (existing.exists()) {
          const value = existing.data();
          if (
            value.senderUid !== senderUid ||
            value.text !== text ||
            value.threadId !== ownerEmail ||
            value.senderRole !== role
          )
            throw new Error('Message identity mismatch');
          return;
        }
        transaction.set(messageRef, {
          threadId: ownerEmail,
          senderUid,
          senderRole: role,
          senderName,
          text,
          createdAt: serverTimestamp()
        });
      });
      updateDraft((current) => (current.messageId === messageId ? { text: '' } : current));
    } catch (error) {
      console.error('Chat send failed:', error);
      if (mounted.current) setActionError(chatError(error));
    } finally {
      sendingRef.current = false;
      if (mounted.current) setSending(false);
    }
  };

  return (
    <section className="flex h-full min-h-0 flex-col bg-white" aria-label="Private messages">
      <div className="flex shrink-0 items-center gap-3 border-b border-black/[0.05] bg-white px-5 py-3.5">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to conversations"
            className="rounded-full p-2 text-[#71717A] hover:text-[#111111] hover:bg-[#F4F4F5] md:hidden cursor-pointer transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
        )}
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111111] text-xs font-semibold text-white">
          {role === 'business_owner' ? 'T' : businessName.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <h2 className="truncate text-[14px] font-semibold text-[#111111]">
            {role === 'business_owner' ? 'TapLink Support' : businessName}
          </h2>
          <p className="text-[11px] text-[#71717A]">Direct chat</p>
        </div>
      </div>

      <div
        className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-white px-5 py-5"
        role="log"
        aria-label="Message history"
        aria-live="polite"
        aria-busy={loading}
      >
        {loading ? (
          <p className="py-12 text-center text-xs text-[#A1A1AA]">Loading...</p>
        ) : loadError ? (
          <div className="space-y-3 py-10 text-center" role="alert">
            <AlertCircle className="mx-auto h-6 w-6 text-amber-600" />
            <p className="text-xs text-[#71717A] max-w-xs mx-auto">{loadError}</p>
            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
              className="rounded-full bg-[#F4F4F5] hover:bg-[#E4E4E7] px-4 py-2 text-xs font-medium text-[#111111] cursor-pointer transition-colors"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {hasOlder && (
              <div className="text-center pb-1">
                <button
                  type="button"
                  disabled={loadingOlder}
                  onClick={loadOlder}
                  className="rounded-full bg-[#F4F4F5] hover:bg-[#E4E4E7] px-4 py-1.5 text-xs font-medium text-[#52525B] disabled:opacity-50 cursor-pointer transition-colors"
                >
                  {loadingOlder ? 'Loading...' : 'Earlier messages'}
                </button>
              </div>
            )}
            {messages.length === 0 && (
              <div className="space-y-2 py-14 text-center">
                <div className="w-11 h-11 rounded-2xl bg-[#F4F4F5] mx-auto flex items-center justify-center">
                  <MessageSquare className="h-5 w-5 text-[#71717A]" strokeWidth={1.7} />
                </div>
                <p className="text-sm font-semibold text-[#111111]">No messages yet</p>
                <p className="text-xs text-[#71717A]">
                  Write to {role === 'business_owner' ? 'TapLink Support' : businessName}.
                </p>
              </div>
            )}
            {messages.map((message) => {
              const own = message.senderRole === role;
              return (
                <div
                  key={message.id}
                  className={'flex ' + (own ? 'justify-end' : 'justify-start')}
                >
                  <div
                    className={
                      'max-w-[82%] rounded-2xl px-4 py-2.5 ' +
                      (own
                        ? 'rounded-br-md bg-[#111111] text-white'
                        : 'rounded-bl-md bg-[#F4F4F5] text-[#111111]')
                    }
                  >
                    <p className="whitespace-pre-wrap break-words text-[14px] leading-relaxed">
                      {message.text}
                    </p>
                    <p
                      className={
                        'mt-1.5 text-[10px] tabular-nums ' +
                        (own ? 'text-white/50 text-right' : 'text-[#71717A]')
                      }
                    >
                      {message.createdAt === null
                        ? 'Sending...'
                        : new Date(message.createdAt).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                    </p>
                  </div>
                </div>
              );
            })}
          </>
        )}
        <div ref={endRef} />
      </div>

      {actionError && (
        <div
          role="alert"
          className="border-t border-amber-200/70 bg-amber-50 px-5 py-2.5 text-xs text-amber-800"
        >
          {actionError}
        </div>
      )}

      <form
        onSubmit={sendMessage}
        className="shrink-0 border-t border-black/[0.05] bg-white px-4 py-3"
      >
        <div className="flex items-end gap-2">
          <label className="min-w-0 flex-1">
            <span className="sr-only">Message</span>
            <textarea
              rows={1}
              value={draft.text}
              onChange={(event) => {
                const text = event.target.value;
                updateDraft(() => ({ text }));
              }}
              maxLength={MAX_MESSAGE_LENGTH}
              disabled={sending}
              placeholder="Write a message..."
              className="w-full resize-none rounded-2xl border border-transparent bg-[#F4F4F5] px-4 py-2.5 text-[14px] text-[#111111] placeholder:text-[#A1A1AA] outline-none focus:bg-white focus:border-black/20 transition-all min-h-[44px]"
            />
          </label>
          <button
            type="submit"
            aria-label="Send message"
            disabled={
              sending || loading || !!loadError || !currentUser?.uid || !draft.text.trim()
            }
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#111111] px-4.5 text-xs font-medium text-white hover:bg-[#222222] disabled:opacity-35 transition-colors cursor-pointer whitespace-nowrap"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            <span>{sending ? 'Sending' : 'Send'}</span>
          </button>
        </div>
      </form>
    </section>
  );
};

export const SuperadminMessagesView: React.FC = () => {
  const { businessOwners } = useApp();
  const [search, setSearch] = useState('');
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, ChatDraft>>({});
  const selected = businessOwners.find((owner) => owner.email === selectedEmail);
  const filtered = businessOwners.filter((owner) =>
    [owner.businessName, owner.name, owner.email].some((value) =>
      value.toLowerCase().includes(search.toLowerCase())
    )
  );

  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <h1 className="text-[26px] sm:text-[30px] font-semibold tracking-[-0.03em] text-[#111111] leading-tight">
        Messages
      </h1>

      <div className="grid h-[calc(100dvh-13.5rem)] min-h-[26rem] grid-cols-1 overflow-hidden rounded-3xl ring-1 ring-black/[0.06] bg-white shadow-[0_4px_24px_rgba(0,0,0,0.03)] md:grid-cols-12">
        <aside
          className={
            'min-h-0 flex-col border-r border-black/[0.05] md:col-span-4 ' +
            (selected ? 'hidden md:flex' : 'flex')
          }
          aria-label="Conversations"
        >
          <label className="relative block border-b border-black/[0.05] p-3">
            <Search className="absolute left-6 top-6 h-4 w-4 text-[#A1A1AA]" />
            <span className="sr-only">Search businesses</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search businesses..."
              className="min-h-10 w-full rounded-xl border border-transparent bg-[#F4F4F5] pl-9 pr-3 text-xs text-[#111111] placeholder:text-[#A1A1AA] outline-none focus:bg-white focus:border-black/20 transition-all"
            />
          </label>

          <div className="min-h-0 flex-1 overflow-y-auto p-2 space-y-1">
            {filtered.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#A1A1AA]">No businesses found.</p>
            ) : (
              filtered.map((owner) => {
                const isSelected = selectedEmail === owner.email;
                return (
                  <button
                    key={owner.email}
                    type="button"
                    onClick={() => setSelectedEmail(owner.email)}
                    aria-pressed={isSelected}
                    className={`flex w-full items-center gap-3 px-3 py-2.5 rounded-2xl text-left transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#F4F4F5]' : 'hover:bg-[#FAFAFA]'
                    }`}
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111111] text-xs font-semibold text-white">
                      {owner.businessName.charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold text-[#111111]">
                        {owner.businessName}
                      </span>
                      <span className="block truncate text-xs text-[#71717A]">{owner.name}</span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        <div className={'min-h-0 md:col-span-8 ' + (selected ? 'block' : 'hidden md:block')}>
          {selected ? (
            <BusinessChatThread
              key={selected.email}
              ownerEmail={selected.email}
              businessName={selected.businessName}
              role="superadmin"
              draft={drafts[selected.email] || { text: '' }}
              updateDraft={(update) =>
                setDrafts((previous) => ({
                  ...previous,
                  [selected.email]: update(previous[selected.email] || { text: '' })
                }))
              }
              onBack={() => setSelectedEmail(null)}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2.5 p-8 text-center">
              <div className="w-11 h-11 rounded-2xl bg-[#F4F4F5] flex items-center justify-center">
                <MessageSquare className="h-5 w-5 text-[#71717A]" strokeWidth={1.7} />
              </div>
              <p className="text-sm font-semibold text-[#111111]">Select a conversation</p>
              <p className="text-xs text-[#71717A]">Choose a business from the list.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
