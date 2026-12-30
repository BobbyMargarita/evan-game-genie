// Opened from the Home Screen, the app can sit in the phone's memory for days and come back as it was.
// Coming back after a while, it looks whether a newer version is online and loads itself again if so.
import { shelfText } from './extra';

const AWAY = 60000; // shorter than this he is only switching apps for a moment
const SOON = 4000; // an answer later than this waits for the next time: he may already be in the middle of something

export function keepFresh() {
  if (!import.meta.env.PROD) return;
  let left = 0;
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) { left = Date.now(); return; }
    const back = Date.now();
    if (!left || back - left < AWAY) return;
    const old = await outOfDate().catch(() => false); // no connection yet: next time
    if (old && !document.hidden && Date.now() - back < SOON) window.location.reload();
  });
}

async function outOfDate() {
  const get = (url) => fetch(url, { cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(SOON) });
  const [page, shelf] = await Promise.all([get(import.meta.env.BASE_URL), get(import.meta.env.BASE_URL + 'extra/shelf.json')]);
  if (page.type === 'opaqueredirect') return true; // the sign-in ran out: loading again brings it up
  if (!page.ok) return false;
  // Built files are named after what is in them, so a new version has a new name
  const code = document.querySelector('script[type="module"][src]').getAttribute('src');
  if (!(await page.text()).includes(code)) return true;
  // The shelf list names the extra page's files in the same way
  const was = shelfText();
  return !!was && shelf.ok && /json/.test(shelf.headers.get('content-type') || '') && (await shelf.text()) !== was;
}
