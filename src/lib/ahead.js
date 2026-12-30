// Fetches what an extra page will need while the wheel is idle, and keeps it on the phone (Cache Storage).
// The list comes from the shelf entry: ahead: { store, files: [{ url, size }], code: [url] }.
// The page in the frame reads window.ahead: files[url] = { got, done } is one already on its way,
// and it sets `stop` when it opens, because from then on it fetches what is left itself.
export async function fetchAhead(items) {
  const lots = items.filter((x) => x.ahead).map((x) => x.ahead);
  if (!lots.length || !window.caches || window.ahead || navigator.connection?.saveData) return;
  const ahead = window.ahead = { files: {}, stop: false };
  try {
    for (const { store, files, code } of lots) {
      const kept = await caches.open(store);
      // The browser's own cache holds the code
      for (const url of code) if (!ahead.stop) await fetch(url).then((r) => r.blob());
      for (const { url, size } of files) {
        if (ahead.stop) return;
        if (await kept.match(url)) continue;
        if (ahead.stop) return;
        const one = ahead.files[url] = { got: 0 };
        one.done = get(url, size, one).catch(() => null);
        const blob = await one.done;
        if (!blob) return; // no connection, or signed out: the page can say so when it is opened
        await kept.put(url, new Response(blob)).catch(() => {});
        delete ahead.files[url];
      }
    }
  } catch (err) {
    console.warn(err);
  }
}

async function get(url, size, one) {
  const res = await fetch(url, { signal: AbortSignal.timeout(180000) });
  if (!res.ok) return null;
  const parts = [];
  const reader = res.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    one.got += value.length;
  }
  return one.got === size ? new Blob(parts) : null;
}
