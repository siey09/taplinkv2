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
  onreading: ((event: NdefReadingEventLike) => void) | null;
  onreadingerror: ((event: Event) => void) | null;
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
  reason?: 'not-https' | 'iframe-blocked' | 'unsupported-browser';
  message?: string;
}

export interface ScannedNfcCard {
  uid: string;
  existingUrl: string | null;
}

export const getWebNfcAvailability = (): WebNfcAvailability => {
  if (typeof window === 'undefined') {
    return {
      supported: false,
      reason: 'unsupported-browser',
      message: 'Web NFC is only available in a browser.'
    };
  }

  if (!window.isSecureContext) {
    return {
      supported: false,
      reason: 'not-https',
      message: 'Tap-to-write requires HTTPS.'
    };
  }

  if (typeof window.NDEFReader === 'undefined') {
    return {
      supported: false,
      reason: 'unsupported-browser',
      message: 'Use Chrome on Android to tap & write physical NFC cards directly.'
    };
  }

  // Web NFC is blocked inside cross-origin iframes without top-level browsing context
  try {
    if (window.self !== window.top) {
      return {
        supported: false,
        reason: 'iframe-blocked',
        message: 'Open TapLink directly in Chrome on Android (outside preview iframe) to tap NFC cards.'
      };
    }
  } catch {
    return {
      supported: false,
      reason: 'iframe-blocked',
      message: 'Open TapLink directly in Chrome on Android (outside preview iframe) to tap NFC cards.'
    };
  }

  return { supported: true };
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
  if (name === 'AbortError') {
    return new Error('NFC tap cancelled.');
  }
  if (name === 'NotAllowedError') {
    return new Error('NFC permission denied. Allow NFC access in Chrome and try again.');
  }
  if (name === 'NotSupportedError') {
    return new Error('NFC is not supported or is turned off on this device.');
  }
  if (name === 'NotReadableError') {
    return new Error('Could not read or write the card. Hold it steady on the back of your phone.');
  }
  if (name === 'NetworkError') {
    return new Error('Card moved too fast. Hold it still against your phone until complete.');
  }
  if (name === 'InvalidStateError') {
    return new Error('NFC is busy. Wait a moment and try again.');
  }
  return new Error(err?.message || 'NFC operation failed. Please try again.');
};

export const buildTapLinkCardUrl = (cardId: string, customBaseUrl?: string): string => {
  const base = (customBaseUrl?.trim() || (typeof window !== 'undefined' ? window.location.origin : ''))
    .replace(/\/+$/, '');
  const cleanId = cardId.trim();
  return `${base}/?card=${encodeURIComponent(cleanId)}`;
};

export const scanNfcTag = async (signal?: AbortSignal): Promise<ScannedNfcCard> => {
  const availability = getWebNfcAvailability();
  if (!availability.supported || !window.NDEFReader) {
    throw new Error(availability.message || 'Web NFC is not available on this device.');
  }

  const reader = new window.NDEFReader();

  return new Promise<ScannedNfcCard>((resolve, reject) => {
    let settled = false;

    const cleanup = () => {
      reader.onreading = null;
      reader.onreadingerror = null;
      signal?.removeEventListener('abort', handleAbort);
    };

    const handleAbort = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('NFC tap cancelled.'));
    };

    if (signal?.aborted) {
      handleAbort();
      return;
    }

    signal?.addEventListener('abort', handleAbort, { once: true });

    reader.onreading = (event) => {
      if (settled) return;
      settled = true;
      cleanup();
      const uid = formatChipUid(event.serialNumber);
      const existingUrl = decodeNdefUrl(event.message?.records || []);
      resolve({
        uid: uid || `CHIP-${Date.now().toString(16).toUpperCase().slice(-8)}`,
        existingUrl
      });
    };

    reader.onreadingerror = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('Unable to read NFC card. Hold the card steady and try again.'));
    };

    reader.scan({ signal }).catch((err) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(mapNfcError(err));
    });
  });
};

export const writeUrlToNfcTag = async (url: string, signal?: AbortSignal): Promise<void> => {
  const availability = getWebNfcAvailability();
  if (!availability.supported || !window.NDEFReader) {
    throw new Error(availability.message || 'Web NFC is not available on this device.');
  }

  const trimmedUrl = url.trim();
  if (!/^https?:\/\//i.test(trimmedUrl)) {
    throw new Error('Link must start with https:// or http://');
  }

  const reader = new window.NDEFReader();

  try {
    await reader.write(
      {
        records: [{ recordType: 'url', data: trimmedUrl }]
      },
      { overwrite: true, signal }
    );
  } catch (err) {
    throw mapNfcError(err);
  }
};
