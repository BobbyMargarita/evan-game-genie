// A file the page may have asked for before the app's code arrived (the list is in vite.config.js).
// Each early answer is good for one use; anything else, or an early one that failed, is fetched as usual.
export function early(url, options) {
  const asked = window.early?.[url];
  if (!asked) return fetch(url, options);
  delete window.early[url];
  return asked.then((res) => (res.ok ? res : fetch(url, options)), () => fetch(url, options));
}
