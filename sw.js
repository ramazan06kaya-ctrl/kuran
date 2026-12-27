// Programı ve metinleri telefonda saklar, internet yokken buradan açar
const KOD = 'kuran-program-a5c1cee03e', VERI = 'kuran-metin-4d6407aa18', ILK = ["./", "app.js?v=a5c1cee03e", "katman.js?v=a5c1cee03e", "fzstd.js?v=a5c1cee03e", "manifest.webmanifest", "simge-180.png", "simge-192.png"], ILKVERI = ["d-meta.bin", "d-ar.bin", "d-ozek.bin", "amiri-quran.woff2", "inter-latin-ext-wght-normal.woff2", "inter-latin-wght-normal.woff2", "kuran-naskh.woff2", "literata-latin-ext-opsz-normal.woff2", "literata-latin-opsz-normal.woff2", "noto-naskh-arabic-arabic-wght-normal.woff2", "noto-naskh-arabic-latin-wght-normal.woff2"];
const al = l => l.map(f => new Request(f, {cache: 'reload'}));
self.addEventListener('install', e => e.waitUntil(Promise.all([caches.open(KOD).then(c => c.addAll(al(ILK))), caches.open(VERI).then(async c => { for (const f of ILKVERI) if (!await c.match(f)) await c.add(f) })]).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('kuran-') && k !== KOD && k !== VERI).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const v = await caches.match(e.request, {ignoreSearch: true}); if (v) return v;
    if (e.request.mode === 'navigate') { const s = await caches.match('./'); try { return await fetch(e.request) } catch (x) { if (s) return s; throw x } }
    const r = await fetch(e.request); if (r.ok && /\.(bin|woff2)$/.test(u.pathname)) { const k = r.clone(); caches.open(VERI).then(c => c.put(e.request, k)) } return r;
  })());
});
