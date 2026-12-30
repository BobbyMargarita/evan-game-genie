// Set or change the app's password: `npm run set-password`, then type it (nothing shows).
// It can also be piped in. The password itself is never written anywhere.
//
// Writes  src/data/vault.json      goes in the repo: a random key, scrambled with the password
//         vault-key.local.json     never committed: the bare key, for encrypting private files on this PC
//
// Every run makes a new key, so phones ask again and private files need encrypting again.

import { randomBytes, webcrypto } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const MIN = 16; // anyone can download vault.json and guess offline, so short passwords would fall
const ITERATIONS = 600_000;
const here = (p) => fileURLToPath(new URL(p, import.meta.url));

function askHidden(question) {
  return new Promise((resolve) => {
    let typed = '';
    process.stdout.write(question);
    process.stdin.setRawMode(true);
    process.stdin.setEncoding('utf8');
    process.stdin.resume();
    const onData = (chunk) => {
      for (const c of chunk) {
        if (c === '\u0003') process.exit(1);
        if (c === '\r' || c === '\n') {
          process.stdin.off('data', onData);
          process.stdin.setRawMode(false);
          process.stdin.pause();
          process.stdout.write('\n');
          resolve(typed);
          return;
        }
        typed = c === '\u007f' || c === '\b' ? typed.slice(0, -1) : typed + c;
      }
    };
    process.stdin.on('data', onData);
  });
}

async function readPassword() {
  if (process.stdin.isTTY) {
    const first = await askHidden('New password: ');
    if (first !== await askHidden('Same again:   ')) throw new Error("Those didn't match. Nothing changed.");
    return first;
  }
  let piped = '';
  for await (const chunk of process.stdin.setEncoding('utf8')) piped += chunk;
  return piped.replace(/^\uFEFF/, '');
}

try {
  // the lock screen cleans up what is typed in the same way
  const password = (await readPassword()).normalize('NFKC').trim();
  if (password.length < MIN) throw new Error(`Too short: use at least ${MIN} characters, such as four or five random words. Nothing changed.`);

  const { subtle } = webcrypto;
  const salt = randomBytes(16), iv = randomBytes(12), key = randomBytes(32);
  const base = await subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  const wrapper = await subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const wrapped = Buffer.from(await subtle.encrypt({ name: 'AES-GCM', iv }, wrapper, key));

  const b64 = (b) => b.toString('base64');
  writeFileSync(here('../vault-key.local.json'), JSON.stringify({ salt: b64(salt), key: b64(key) }, null, 2) + '\n');
  writeFileSync(here('../src/data/vault.json'), JSON.stringify({ salt: b64(salt), iterations: ITERATIONS, iv: b64(iv), wrapped: b64(wrapped) }, null, 2) + '\n');
  console.log('Password set. Commit src/data/vault.json and deploy for it to take effect.');
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
