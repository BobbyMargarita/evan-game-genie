// Extra words on the wheel that are not part of this public repo. The signed-in site may carry an
// extra/ folder with a shelf.json; without one the wheel simply has its usual shelves.
//
// shelf.json: [{ t, alt, src, ar, lift, page }]
// `ar` is the picture's width over its height. `page` is a page of its own that opens in place of a shelf.
// Paths are relative to extra/. What the two say to each other is in Home.jsx (onMessage, tellFrame).

const FOLDER = import.meta.env.BASE_URL + 'extra/';

export async function loadExtra() {
  try {
    const res = await fetch(FOLDER + 'shelf.json', { cache: 'no-cache', signal: AbortSignal.timeout(6000) });
    // a missing file can come back as the app's own page
    if (!res.ok || !/json/.test(res.headers.get('content-type') || '')) return [];
    const list = await res.json();
    return list.map((x) => ({
      ...x,
      kind: 'extra',
      src: FOLDER + x.src,
      page: FOLDER + x.page,
    }));
  } catch (err) {
    console.warn(err);
    return [];
  }
}
