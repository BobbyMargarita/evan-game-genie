// Extra words on the wheel that are not part of this public repo. The signed-in site may carry an
// extra/ folder with a shelf.json; without one the wheel simply has its usual shelves.
//
// shelf.json: [{ t, alt, src, ar, lift, page, ahead }]
// `ar` is the picture's width over its height. `page` is a page of its own that opens in place of a shelf.
// `ahead` lists what that page needs first (ahead.js), relative to the page. Other paths are relative to extra/. What the two say to each other is in Home.jsx (onMessage, tellFrame).

import { early } from './early';

const FOLDER = import.meta.env.BASE_URL + 'extra/';

let text = '';
export const shelfText = () => text; // as it was when the app started (fresh.js)

export async function loadExtra() {
  try {
    const res = await early(FOLDER + 'shelf.json', { cache: 'no-cache' });
    // a missing file can come back as the app's own page
    if (!res.ok || !/json/.test(res.headers.get('content-type') || '')) return [];
    text = await res.text();
    const list = JSON.parse(text);
    const full = (page, url) => new URL(FOLDER + page + url, window.location.href).href;
    return list.map((x) => ({
      ...x,
      kind: 'extra',
      src: FOLDER + x.src,
      page: FOLDER + x.page,
      ahead: x.ahead && {
        store: x.ahead.store,
        files: x.ahead.files.map((f) => ({ ...f, url: full(x.page, f.url) })),
        code: x.ahead.code.map((url) => full(x.page, url)),
      },
    }));
  } catch (err) {
    console.warn(err);
    return [];
  }
}
