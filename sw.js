// Keeps a copy of the game on the iPad so it opens without internet.
// Pages and scripts: always the newest from the internet, the kept copy only when there is none.
// Sounds, icons, fonts and three-2.min.js: the kept copy first. So a changed sound or three.js needs a NEW file name (see tools/README.md).
const CACHE = 'unicorn-v1', SHELL = ['./', 'index.html', 'data.js', 'camp.js', 'place.js', 'friends.js', 'log.js', 'characters.js', 'scouts.js', 'sea3d.js', 'ride3d.js', 'saigon3d.js', 'hoian3d.js', 'cholon3d.js', 'mekong3d.js', 'hanoi3d.js', 'quangngai3d.js', 'saigon-places3d.js', 'kit3d.js', 'story3d.js', 'manifest.webmanifest', 'audio/manifest.json', 'icon-180.png'];
const keepFirst = u => /\.(mp3|png)$|three-\d+\.min\.js$/.test(u.pathname) || /^fonts\./.test(u.hostname);
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('unicorn-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || (u.origin !== location.origin && !/^fonts\./.test(u.hostname))) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), old = () => c.match(r, { ignoreSearch: true });
    if (keepFirst(u)) { const hit = await old(); if (hit) return hit; }
    try {
      // ask the server again, so the page and data.js are never from two different versions
      const res = await fetch(u.origin === location.origin && !keepFirst(u) ? new Request(r.url, { cache: 'no-cache' }) : r);
      if (res.status === 200 || res.type === 'opaque') e.waitUntil(c.put(r, res.clone()).catch(() => {}));
      return res;
    } catch (err) { const hit = await old(); if (hit) return hit; throw err; }
  })());
});
