/**
 * PermanentVoiceVault — Permanently stores Ritu's single signature voice (`RituCute15` / Kokoro-82M `hf_alpha`)
 * and caches synthesized 24kHz WAV buffers in IndexedDB (`ritu_permanent_voice_vault_v1`) so Ritu's exact same
 * voice is permanently saved on the user's device across browser refreshes, restarts, and sessions!
 */

export const PERMANENT_RITU_VOICE = 'RituCute15' as const;
const PERMANENT_VOICE_STORAGE_KEY = 'ritu_permanent_signature_voice_v1';
const DB_NAME = 'ritu_permanent_voice_vault_v1';
const STORE_NAME = 'voice_wav_clips';
const DB_VERSION = 1;
const MAX_STORED_CLIPS = 250;

let dbPromise: Promise<IDBDatabase | null> | null = null;

export function ensurePermanentSignatureVoiceSaved(): 'RituCute15' {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(PERMANENT_VOICE_STORAGE_KEY, PERMANENT_RITU_VOICE);
    } catch {}
  }
  return PERMANENT_RITU_VOICE;
}

function openVoiceVaultDB(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'key' });
          store.createIndex('savedAt', 'savedAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

export async function getPermanentVoiceClip(key: string): Promise<ArrayBuffer | null> {
  const db = await openVoiceVaultDB();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const entry = req.result;
        if (entry && entry.wav instanceof ArrayBuffer && entry.wav.byteLength > 44) {
          resolve(entry.wav);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function savePermanentVoiceClip(key: string, wav: ArrayBuffer): Promise<void> {
  if (!wav || wav.byteLength <= 44) return;
  const db = await openVoiceVaultDB();
  if (!db) return;

  try {
    // Copy slice so detached buffers never corrupt IndexedDB
    const safeCopy = wav.slice(0);
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put({
      key,
      voice: PERMANENT_RITU_VOICE,
      wav: safeCopy,
      savedAt: Date.now(),
    });

    // Keep vault bounded cleanly at MAX_STORED_CLIPS
    const countReq = store.count();
    countReq.onsuccess = () => {
      if (countReq.result > MAX_STORED_CLIPS) {
        const idx = store.index('savedAt');
        const cursorReq = idx.openCursor();
        let toDelete = countReq.result - MAX_STORED_CLIPS;
        cursorReq.onsuccess = () => {
          const cursor = cursorReq.result;
          if (cursor && toDelete > 0) {
            cursor.delete();
            toDelete--;
            cursor.continue();
          }
        };
      }
    };
  } catch {}
}
