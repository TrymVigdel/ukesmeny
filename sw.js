// Gjør at siden åpnes uten dekning. Nettet går alltid først, så en ny utgave vises med en gang.
const BOKS = 'ukesmeny-side';
const FILER = ['./', 'ikon.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(BOKS).then(c => c.addAll(FILER)));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const side = e.request.mode === 'navigate' && /\/(index\.html)?$/.test(url.pathname);
  // Oppskrifter (/hent/) og andre nettsteder skal aldri hentes fra lageret
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/hent/')) return;
  if (!side && !url.pathname.endsWith('/ikon.png')) return;
  const nokkel = side ? './' : e.request;
  e.respondWith(fetch(e.request).then(svar => {
    if (svar.ok) { const kopi = svar.clone(); e.waitUntil(caches.open(BOKS).then(c => c.put(nokkel, kopi))); }
    return svar;
  }).catch(async () => (await caches.match(nokkel)) || Response.error()));
});
