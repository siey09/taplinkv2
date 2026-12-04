import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { db, isFirebaseConfigured } from '../firebase/config';
import { collection, doc, getDocs, limit, onSnapshot, orderBy, query, runTransaction, serverTimestamp, startAfter } from 'firebase/firestore';
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import { AlertCircle, ArrowLeft, Loader2, MessageSquare, Search, Send } from 'lucide-react';

export type ChatRole = 'superadmin' | 'business_owner';
export interface ChatDraft { text: string; messageId?: string }
interface RenderedMessage { id: string; senderUid: string; senderRole: ChatRole; senderName: string; text: string; createdAt: number | null }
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
  if (code === 'permission-denied') return 'Chat access is unavailable. Please contact TapLink. [permission-denied]';
  if (code === 'unavailable') return 'Connection interrupted. Your draft is retained; please retry.';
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
    createdAt: value.createdAt?.toMillis?.() ?? null,
  };
};

// Both roles use the same canonical owner-email path and validated send flow.
export const BusinessChatThread: React.FC<ThreadProps> = ({ ownerEmail, businessName, role, draft, updateDraft, onBack }) => {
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
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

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
    const feed = query(collection(firestore, 'chatThreads', ownerEmail, 'messages'), orderBy('createdAt', 'desc'), limit(PAGE_SIZE));
    const unsubscribe = onSnapshot(feed, (snapshot) => {
      if (cancelled) return;
      const incoming = Object.fromEntries(snapshot.docs.map((item) => [item.id, readMessage(item)]));
      setMessageMap((previous) => ({ ...previous, ...incoming }));
      if (!paged.current) {
        cursor.current = snapshot.docs[snapshot.docs.length - 1] || null;
        setHasOlder(snapshot.size === PAGE_SIZE);
      }
      setLoadError(null);
      setLoading(false);
    }, (error) => {
      if (cancelled) return;
      console.error('Chat history load failed:', error);
      setLoadError(chatError(error));
      setLoading(false);
    });
    return () => { cancelled = true; unsubscribe(); };
  }, [ownerEmail, currentUser?.uid, retry]);

  const messages = useMemo(() => Object.values(messageMap).sort((a, b) =>
    (a.createdAt ?? Number.MAX_SAFE_INTEGER) - (b.createdAt ?? Number.MAX_SAFE_INTEGER) || a.id.localeCompare(b.id)
  ), [messageMap]);
  const newestId = messages[messages.length - 1]?.id;
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [newestId]);

  const loadOlder = async () => {
    const firestore = db;
    const before = cursor.current;
    if (!firestore || !before || loadingOlder) return;
    setLoadingOlder(true);
    setActionError(null);
    try {
      const snapshot = await getDocs(query(collection(firestore, 'chatThreads', ownerEmail, 'messages'), orderBy('createdAt', 'desc'), startAfter(before), limit(PAGE_SIZE)));
      if (!mounted.current) return;
      paged.current = true;
      const incoming = Object.fromEntries(snapshot.docs.map((item) => [item.id, readMessage(item)]));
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
    if (sendingRef.current || loading || loadError || !text || text.length > MAX_MESSAGE_LENGTH) return;
    if (!firestore || !isFirebaseConfigured || !currentUser?.uid) { setActionError('Please sign in again before sending.'); return; }
    const messageId = draft.messageId || doc(collection(firestore, 'chatThreads', ownerEmail, 'messages')).id;
    const senderUid = currentUser.uid;
    const senderName = (currentUser.name || (role === 'superadmin' ? 'TapLink' : businessName)).trim().slice(0, 120) || 'Business Owner';
    // Keep the same ID after an ambiguous network failure, so retry is idempotent.
    updateDraft((current) => current.text === draft.text ? { ...current, messageId } : current);
    sendingRef.current = true;
    setSending(true);
    setActionError(null);
    try {
      const messageRef = doc(firestore, 'chatThreads', ownerEmail, 'messages', messageId);
      await runTransaction(firestore, async (transaction) => {
        const existing = await transaction.get(messageRef);
        if (existing.exists()) {
          const value = existing.data();
          if (value.senderUid !== senderUid || value.text !== text || value.threadId !== ownerEmail || value.senderRole !== role) throw new Error('Message identity mismatch');
          return;
        }
        transaction.set(messageRef, { threadId: ownerEmail, senderUid, senderRole: role, senderName, text, createdAt: serverTimestamp() });
      });
      updateDraft((current) => current.messageId === messageId ? { text: '' } : current);
    } catch (error) {
      console.error('Chat send failed:', error);
      if (mounted.current) setActionError(chatError(error));
    } finally {
      sendingRef.current = false;
      if (mounted.current) setSending(false);
    }
  };

  return (
    <section className="flex h-full min-h-0 flex-col" aria-label="Private messages">
      <div className="flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white p-3.5">
        {onBack && <button type="button" onClick={onBack} aria-label="Back to conversations" className="rounded-xl p-3 text-slate-600 hover:bg-slate-100 md:hidden"><ArrowLeft className="h-4 w-4" /></button>}
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-sm font-bold text-white">{role === 'business_owner' ? 'T' : businessName.charAt(0)}</div>
        <div className="min-w-0"><h2 className="truncate text-sm font-bold text-slate-900">{role === 'business_owner' ? 'TapLink Support' : businessName}</h2><p className="text-xs text-slate-500">Private conversation</p></div>
      </div>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-slate-50/50 p-4" role="log" aria-label="Message history" aria-live="polite" aria-busy={loading}>
        {loading ? <p className="py-10 text-center text-sm text-slate-500">Loading messages…</p> : loadError ? (
          <div className="space-y-3 py-8 text-center" role="alert"><AlertCircle className="mx-auto h-7 w-7 text-amber-600" /><p className="text-sm text-slate-600">{loadError}</p><button type="button" onClick={() => setRetry((value) => value + 1)} className="rounded-xl border px-4 py-2 text-sm">Retry loading</button></div>
        ) : <>
          {hasOlder && <div className="text-center"><button type="button" disabled={loadingOlder} onClick={loadOlder} className="rounded-xl border bg-white px-4 py-2 text-xs text-slate-600 disabled:opacity-50">{loadingOlder ? 'Loading…' : 'Load earlier messages'}</button></div>}
          {messages.length === 0 && <div className="space-y-2 py-12 text-center"><MessageSquare className="mx-auto h-9 w-9 text-teal-600/50" /><p className="text-sm font-semibold text-slate-700">Start a conversation</p><p className="text-xs text-slate-500">Send a message to {role === 'business_owner' ? 'TapLink' : businessName}.</p></div>}
          {messages.map((message) => {
            const own = message.senderRole === role;
            return <div key={message.id} className={'flex ' + (own ? 'justify-end' : 'justify-start')}><div className={'max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ' + (own ? 'rounded-br-sm bg-teal-600 text-white' : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800')}><p className={'mb-1 text-[10px] font-medium ' + (own ? 'text-teal-100' : 'text-slate-500')}>{message.senderRole === 'superadmin' ? 'TapLink · Superadmin' : 'Business Owner'} · {message.createdAt === null ? 'Sending…' : new Date(message.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p><p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.text}</p></div></div>;
          })}
        </>}
        <div ref={endRef} />
      </div>
      {actionError && <div role="alert" className="border-t border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-800">{actionError} Your draft has been retained.</div>}
      <form onSubmit={sendMessage} className="shrink-0 space-y-2 border-t border-slate-200 bg-white p-3">
        <div className="flex items-end gap-2"><label className="min-w-0 flex-1"><span className="sr-only">Message</span><textarea rows={2} value={draft.text} onChange={(event) => { const text = event.target.value; updateDraft(() => ({ text })); }} maxLength={MAX_MESSAGE_LENGTH} disabled={sending} placeholder="Write a message…" className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100" /></label><button type="submit" aria-label="Send message" disabled={sending || loading || !!loadError || !currentUser?.uid || !draft.text.trim()} className="mb-1 flex min-h-11 items-center gap-2 rounded-xl bg-teal-600 px-4 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-40">{sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}<span>{sending ? 'Sending…' : 'Send'}</span></button></div>
        <p className="text-right text-[10px] text-slate-400">{draft.text.length}/{MAX_MESSAGE_LENGTH}</p>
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
  const filtered = businessOwners.filter((owner) => [owner.businessName, owner.name, owner.email].some((value) => value.toLowerCase().includes(search.toLowerCase())));
  return <section className="mx-auto max-w-6xl space-y-4 pb-24"><div><h1 className="text-xl font-bold tracking-tight text-slate-900">Messages</h1><p className="mt-1 text-xs text-slate-500">Private conversations with your business owners.</p></div><div className="grid h-[calc(100dvh-14rem)] min-h-[26rem] grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:grid-cols-12">
    <aside className={'min-h-0 flex-col border-r border-slate-200 md:col-span-4 ' + (selected ? 'hidden md:flex' : 'flex')} aria-label="Conversations"><label className="relative block border-b p-3"><Search className="absolute left-6 top-6 h-4 w-4 text-slate-400" /><span className="sr-only">Search business owners</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search business owners…" className="min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none focus:border-teal-500" /></label><div className="min-h-0 flex-1 overflow-y-auto">{filtered.length === 0 ? <p className="p-6 text-center text-sm text-slate-500">No business owners found.</p> : filtered.map((owner) => <button key={owner.email} type="button" onClick={() => setSelectedEmail(owner.email)} aria-pressed={selectedEmail === owner.email} className={'flex w-full items-center gap-3 border-b border-slate-100 p-4 text-left hover:bg-slate-50 ' + (selectedEmail === owner.email ? 'bg-teal-50' : '')}><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 font-bold text-teal-300">{owner.businessName.charAt(0)}</span><span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-900">{owner.businessName}</span><span className="block truncate text-xs text-slate-500">{owner.name}</span></span></button>)}</div></aside>
    <div className={'min-h-0 md:col-span-8 ' + (selected ? 'block' : 'hidden md:block')}>{selected ? <BusinessChatThread key={selected.email} ownerEmail={selected.email} businessName={selected.businessName} role="superadmin" draft={drafts[selected.email] || { text: '' }} updateDraft={(update) => setDrafts((previous) => ({ ...previous, [selected.email]: update(previous[selected.email] || { text: '' }) }))} onBack={() => setSelectedEmail(null)} /> : <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center text-slate-500"><MessageSquare className="h-10 w-10 text-teal-600/40" /><p className="text-sm">Select a business to open its conversation.</p></div>}</div>
  </div></section>;
};
