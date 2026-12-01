// Client-side AES-GCM encryption helper using the browser Web Crypto API.
// Sensitive data (e.g., HERReport private evidence notes or local health journals)
// is encrypted locally before storing in localStorage or optional private storage.

const DEVICE_KEY_STORAGE = 'ai_sahaayi_local_crypto_key_v1';

async function getOrCreateDeviceAesKey(): Promise<CryptoKey | null> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    return null;
  }
  try {
    const existingB64 = localStorage.getItem(DEVICE_KEY_STORAGE);
    if (existingB64) {
      const raw = Uint8Array.from(atob(existingB64), (c) => c.charCodeAt(0));
      return await window.crypto.subtle.importKey(
        'raw',
        raw,
        { name: 'AES-GCM' },
        false,
        ['encrypt', 'decrypt']
      );
    }
    const rawKey = window.crypto.getRandomValues(new Uint8Array(32));
    const b64 = btoa(String.fromCharCode(...rawKey));
    localStorage.setItem(DEVICE_KEY_STORAGE, b64);
    return await window.crypto.subtle.importKey(
      'raw',
      rawKey,
      { name: 'AES-GCM' },
      false,
      ['encrypt', 'decrypt']
    );
  } catch {
    return null;
  }
}

export async function encryptSensitiveText(plainText: string): Promise<string> {
  if (!plainText) return '';
  const key = await getOrCreateDeviceAesKey();
  if (!key) {
    return `plain:${plainText}`;
  }
  try {
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encoded = new TextEncoder().encode(plainText);
    const cipherBuf = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      encoded
    );
    const combined = new Uint8Array(iv.length + cipherBuf.byteLength);
    combined.set(iv, 0);
    combined.set(new Uint8Array(cipherBuf), iv.length);
    let binary = '';
    for (let i = 0; i < combined.length; i += 1) {
      binary += String.fromCharCode(combined[i]);
    }
    return `aesgcm:${btoa(binary)}`;
  } catch {
    return `plain:${plainText}`;
  }
}

export async function decryptSensitiveText(cipherText: string): Promise<string> {
  if (!cipherText) return '';
  if (cipherText.startsWith('plain:')) {
    return cipherText.slice(6);
  }
  if (!cipherText.startsWith('aesgcm:')) {
    return cipherText;
  }
  const key = await getOrCreateDeviceAesKey();
  if (!key) return '';
  try {
    const binary = atob(cipherText.slice(7));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const iv = bytes.slice(0, 12);
    const data = bytes.slice(12);
    const decrypted = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      data
    );
    return new TextDecoder().decode(decrypted);
  } catch {
    return '';
  }
}

export function clearLocalEncryptionKey(): void {
  try {
    localStorage.removeItem(DEVICE_KEY_STORAGE);
  } catch {
    // ignore
  }
}
