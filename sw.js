// Programı ve metinleri telefonda saklar, internet yokken buradan açar
const KOD = 'kuran-program-182aea081d', VERI = 'kuran-metin-4d6407aa18', ILK = ["./", "app.js", "katman.js", "fzstd.js", "manifest.webmanifest", "simge-180.png", "simge-192.png"], ILKVERI = ["v/d/meta.bin", "v/d/ar.bin", "v/d/ozek.bin", "f/amiri-quran.woff2", "f/inter-latin-ext-wght-normal.woff2", "f/inter-latin-wght-normal.woff2", "f/kuran-naskh.woff2", "f/literata-latin-ext-opsz-normal.woff2", "f/literata-latin-opsz-normal.woff2", "f/noto-naskh-arabic-arabic-wght-normal.woff2", "f/noto-naskh-arabic-latin-wght-normal.woff2"];
const al = l => l.map(f => new Request(f, {cache: 'reload'}));
self.addEventListener('install', e => e.waitUntil(Promise.all([caches.open(KOD).then(c => c.addAll(al(ILK))), caches.open(VERI).then(async c => { for (const f of ILKVERI) if (!await c.match(f)) await c.add(f) })]).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('kuran-') && k !== KOD && k !== VERI).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const v = await caches.match(e.request, {ignoreSearch: true}); if (v) return v;
    if (e.request.mode === 'navigate') { const s = await caches.match('./'); try { return await fetch(e.request) } catch (x) { if (s) return s; throw x } }
    const r = await fetch(e.request); if (r.ok && /\/(v|f)\//.test(u.pathname)) { const k = r.clone(); caches.open(VERI).then(c => c.put(e.request, k)) } return r;
  })());
});
