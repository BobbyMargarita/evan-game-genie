// The app's lock. vault.json (made by `npm run set-password`) holds a random key that is
// itself scrambled with the password; it is safe to publish as long as the password is long.
// A right password unscrambles the key, a wrong one can't. The key is there so private modules
// can ship as encrypted files: the games code and data are public in the repo anyway.
//
// "Stay unlocked" keeps the key, not the password, in this browser, marked so that no script
// can read it back out. A new password makes a new key, which locks every phone again.

import VAULT from '../data/vault.json';

const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

export const canUnlock = () => !!(window.crypto && window.crypto.subtle);

// The vault's key, or null if the password is wrong.
export async function unlock(password) {
  const typed = new TextEncoder().encode(password.normalize('NFKC').trim());
  const base = await crypto.subtle.importKey('raw', typed, 'PBKDF2', false, ['deriveKey']);
  const wrapper = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: bytes(VAULT.salt), iterations: VAULT.iterations },
    base, { name: 'AES-GCM', length: 256 }, false, ['unwrapKey'],
  );
  try {
    return await crypto.subtle.unwrapKey(
      'raw', bytes(VAULT.wrapped), wrapper, { name: 'AES-GCM', iv: bytes(VAULT.iv) }, 'AES-GCM', false, ['decrypt'],
    );
  } catch (err) {
    if (err.name === 'OperationError') return null;
    throw err;
  }
}

function store(mode, run) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('evan-app-lock', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('keys');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('keys', mode);
      const req = run(tx.objectStore('keys'));
      tx.oncomplete = () => { db.close(); resolve(req.result); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}

// Storage can be blocked (private browsing); then the password is simply asked for every time.
export async function remember(key) {
  try { await store('readwrite', (s) => s.put({ salt: VAULT.salt, key }, 'app')); } catch (err) { console.warn(err); }
}

export async function remembered() {
  try {
    const saved = await store('readonly', (s) => s.get('app'));
    return saved && saved.salt === VAULT.salt ? saved.key : null;
  } catch (err) {
    console.warn(err);
    return null;
  }
}
