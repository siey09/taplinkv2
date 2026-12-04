// Web NFC API helper for reading chip UIDs and writing TapLink landing page URLs
// directly from TapLink without external NFC Tools apps.

export interface NdefRecordLike {
  recordType: string;
  mediaType?: string;
  id?: string;
  data?: DataView | string;
  encoding?: string;
  lang?: string;
}

export interface NdefMessageLike {
  records: NdefRecordLike[];
}

export interface NdefReadingEventLike extends Event {
  serialNumber?: string;
  message: NdefMessageLike;
}

interface NdefReaderInstance extends EventTarget {
  scan: (options?: { signal?: AbortSignal }) => Promise<void>;
  write: (
    message: string | { records: Array<{ recordType: string; data: string }> },
    options?: { overwrite?: boolean; signal?: AbortSignal }
  ) => Promise<void>;
}

interface NdefReaderConstructor {
  new (): NdefReaderInstance;
}

declare global {
  interface Window {
    NDEFReader?: NdefReaderConstructor;
  }
}

export interface WebNfcAvailability {
  supported: boolean;
  isIos: boolean;
  isAndroid: boolean;
  reason?: 'not-https' | 'iframe-blocked' | 'ios-unsupported' | 'unsupported-browser';
  message?: string;
}

export interface ScannedNfcCard {
  uid: string;
  existingUrl: string | null;
  isBlankOrUnformatted?: boolean;
}

export const getWebNfcAvailability = (): WebNfcAvailability => {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      supported: false,
      isIos: false,
      isAndroid: false,
      reason: 'unsupported-browser',
      message: 'Web NFC is only available in a browser.'
    };
  }

  const ua = navigator.userAgent || '';
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);

  if (!window.isSecureContext) {
    return {
      supported: false,
      isIos,
      isAndroid,
      reason: 'not-https',
      message: 'Tap-to-write requires HTTPS.'
    };
  }

  // Web NFC is blocked inside cross-origin iframes without top-level browsing context
  try {
    if (window.self !== window.top) {
      return {
        supported: false,
        isIos,
        isAndroid,
        reason: 'iframe-blocked',
        message: 'Open TapLink directly in Chrome on Android (not inside preview iframe) to tap NFC cards.'
      };
    }
  } catch {
    return {
      supported: false,
      isIos,
      isAndroid,
      reason: 'iframe-blocked',
      message: 'Open TapLink directly in Chrome on Android (not inside preview iframe) to tap NFC cards.'
    };
  }

  if (typeof window.NDEFReader === 'undefined') {
    if (isIos) {
      return {
        supported: false,
        isIos: true,
        isAndroid: false,
        reason: 'ios-unsupported',
        message: 'iPhone/iOS browsers block Web NFC scanning and writing. Use Chrome on an Android phone to program cards.'
      };
    }
    return {
      supported: false,
      isIos,
      isAndroid,
      reason: 'unsupported-browser',
      message: isAndroid
        ? 'Open this link in Google Chrome on Android (not an in-app browser) to use NFC.'
        : 'Use Google Chrome on an Android phone with NFC turned on to tap & write physical cards.'
    };
  }

  return { supported: true, isIos, isAndroid };
};

export const formatChipUid = (serialNumber?: string): string => {
  if (!serialNumber) return '';
  const cleaned = serialNumber.trim().replace(/[^a-fA-F0-9]/g, '').toUpperCase();
  if (!cleaned) return serialNumber.trim().toUpperCase();
  const pairs = cleaned.match(/.{1,2}/g);
  return pairs ? pairs.join(':') : cleaned;
};

export const decodeNdefUrl = (records: NdefRecordLike[] = []): string | null => {
  const decoder = new TextDecoder();
  for (const record of records) {
    if (record.recordType === 'url' && record.data) {
      if (typeof record.data === 'string') return record.data.trim();
      try {
        return decoder.decode(record.data).trim();
      } catch {
        // Ignore decode failure
      }
    }
    if (record.recordType === 'text' && record.data) {
      try {
        const text =
          typeof record.data === 'string'
            ? record.data.trim()
            : decoder.decode(record.data).trim();
        if (/^https?:\/\//i.test(text)) {
          return text;
        }
      } catch {
        // Ignore decode failure
      }
    }
  }
  return null;
};

const mapNfcError = (err: any): Error => {
  const name = err?.name as string | undefined;
  const rawMsg = err?.message as string | undefined;
  if (name === 'AbortError') {
    return new Error('NFC tap cancelled.');
  }
  if (name === 'NotAllowedError') {
    return new Error(
      'NFC permission blocked. Tap the lock icon in Chrome address bar → Permissions → allow NFC, then try again.'
    );
  }
  if (name === 'NotSupportedError') {
    return new Error(
      'NFC is turned off or not available on this phone. Turn on NFC in Android Settings and try again.'
    );
  }
  if (name === 'NotReadableError') {
    return new Error(
      'Could not read or write the card. Hold the card flat against the back NFC antenna of your phone.'
    );
  }
  if (name === 'NetworkError') {
    return new Error('Card moved too fast. Keep it still against the back of your phone until done.');
  }
  if (name === 'InvalidStateError') {
    return new Error('NFC reader is busy. Wait a second and tap again.');
  }
  return new Error(rawMsg ? `NFC error (${name || 'unknown'}): ${rawMsg}` : 'NFC operation failed.');
};

export const buildTapLinkCardUrl = (cardId: string, customBaseUrl?: string): string => {
  const base = (
    customBaseUrl?.trim() || (typeof window !== 'undefined' ? window.location.origin : '')
  ).replace(/\/+$/, '');
  const cleanId = cardId.trim();
  return `${base}/?card=${encodeURIComponent(cleanId)}`;
};

export const scanNfcTag = async (options?: {
  signal?: AbortSignal;
  onListening?: () => void;
}): Promise<ScannedNfcCard> => {
  const availability = getWebNfcAvailability();
  if (!availability.supported || !window.NDEFReader) {
    throw new Error(availability.message || 'Web NFC is not available on this device.');
  }

  const externalSignal = options?.signal;
  const internalController = new AbortController();

  const forwardAbort = () => {
    internalController.abort();
  };

  if (externalSignal?.aborted) {
    throw new Error('NFC tap cancelled.');
  }
  externalSignal?.addEventListener('abort', forwardAbort, { once: true });

  const reader = new window.NDEFReader();

  return new Promise<ScannedNfcCard>((resolve, reject) => {
    let settled = false;

    const cleanup = () => {
      reader.removeEventListener('reading', handleReading);
      reader.removeEventListener('readingerror', handleReadingError);
      externalSignal?.removeEventListener('abort', forwardAbort);
      // CRITICAL: Abort the internal scan controller so Android Chrome releases
      // the NFC foreground dispatch immediately after reading or erroring.
      if (!internalController.signal.aborted) {
        internalController.abort();
      }
    };

    const handleAbort = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('NFC tap cancelled.'));
    };

    const handleReading = (evt: Event) => {
      if (settled) return;
      settled = true;
      const readingEvent = evt as NdefReadingEventLike;
      const uid = formatChipUid(readingEvent.serialNumber);
      const existingUrl = decodeNdefUrl(readingEvent.message?.records || []);
      cleanup();
      resolve({
        uid: uid || `CHIP-${Date.now().toString(16).toUpperCase().slice(-8)}`,
        existingUrl,
        isBlankOrUnformatted: false
      });
    };

    const handleReadingError = () => {
      // Brand-new or non-NDEF-formatted NTAG213/215/216 cards often fire readingerror
      // on scan(), even though Android Chrome can still format & write them via write().
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        uid: `BLANK-${Date.now().toString(16).toUpperCase().slice(-6)}`,
        existingUrl: null,
        isBlankOrUnformatted: true
      });
    };

    internalController.signal.addEventListener('abort', handleAbort, { once: true });
    reader.addEventListener('reading', handleReading);
    reader.addEventListener('readingerror', handleReadingError);

    reader
      .scan({ signal: internalController.signal })
      .then(() => {
        if (!settled) {
          options?.onListening?.();
        }
      })
      .catch((err) => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(mapNfcError(err));
      });
  });
};

export const writeUrlToNfcTag = async (
  url: string,
  signal?: AbortSignal
): Promise<void> => {
  const availability = getWebNfcAvailability();
  if (!availability.supported || !window.NDEFReader) {
    throw new Error(availability.message || 'Web NFC is not available on this device.');
  }

  let normalizedUrl: string;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new Error('Link must start with https:// or http://');
    }
    normalizedUrl = parsed.toString();
  } catch {
    throw new Error('Enter a valid https:// link before writing to the card.');
  }

  const internalController = new AbortController();
  const forwardAbort = () => internalController.abort();

  if (signal?.aborted) {
    throw new Error('NFC tap cancelled.');
  }
  signal?.addEventListener('abort', forwardAbort, { once: true });

  const reader = new window.NDEFReader();

  try {
    await reader.write(
      {
        records: [{ recordType: 'url', data: normalizedUrl }]
      },
      { overwrite: true, signal: internalController.signal }
    );
  } catch (err) {
    throw mapNfcError(err);
  } finally {
    signal?.removeEventListener('abort', forwardAbort);
    if (!internalController.signal.aborted) {
      internalController.abort();
    }
  }
};
