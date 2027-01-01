// Go to one of the site's own pages from code (a search result, a notification tap, a link
// that opened the app, the reader's arrow keys): in place when the one-app router draws that
// address (routes/AppHost.jsx sets window.hbApp), else an ordinary page load. Not for moves
// after signing in or out, or anything else that changes what the whole page knows: load those.
export function openPage(href, { replace = false } = {}) {
  try {
    const url = new URL(href, window.location.href);
    if (url.origin === window.location.origin && window.hbApp?.owns(url.pathname)) {
      window.hbApp.navigate(url.href, { replace });
      return;
    }
  } catch { /* not an address: let the browser say so */ }
  if (replace) window.location.replace(href);
  else window.location.assign(href);
}
