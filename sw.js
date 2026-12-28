// Service worker MW Games: utamakan versi terbaru dari internet, simpan salinan untuk dibuka saat sinyal lemah.
// Hanya berlaku di folder /games/ (tidak mengganggu SakuSKO atau Guardians).
const CACHE = 'mwg-v0.20.3';
const CORE = ['./', './index.html', './css/app.css', './manifest.webmanifest', './icons/icon-192.png',
  './undercover/', './undercover/index.html', './undercover/app.js', './undercover/engine.js', './undercover/words.js',
  './pasien-nol/', './pasien-nol/index.html', './pasien-nol/app.js', './pasien-nol/engine.js', './pasien-nol/story.js',
  './kartu-kilat/', './kartu-kilat/index.html', './kartu-kilat/app.js', './kartu-kilat/engine.js',
  './tembak-kapal/', './tembak-kapal/index.html', './tembak-kapal/app.js', './tembak-kapal/engine.js',
  './catur-berempat/', './catur-berempat/index.html', './catur-berempat/app.js', './catur-berempat/engine.js',
  './juragan-klinik/', './juragan-klinik/index.html', './juragan-klinik/app.js', './juragan-klinik/engine.js', './warung-oma/', './warung-oma/index.html', './warung-oma/app.js', './warung-oma/engine.js', './warung-oma/audio.js', './warung-oma/img/judul.webp', './warung-oma/img/oma-senang.webp', './warung-oma/img/oma-bicara.webp', './warung-oma/img/oma-cemas.webp', './warung-oma/img/cowo-senang.webp', './warung-oma/img/cowo-bicara.webp', './warung-oma/img/cowo-cemas.webp', './warung-oma/img/cewe-senang.webp', './warung-oma/img/cewe-bicara.webp', './warung-oma/img/cewe-cemas.webp', './js/i18n.js', './js/sfx.js', './js/tr.js', './js/keep-open.js', './js/tr-common.js', './undercover/en.js', './undercover/words-en.js', './pasien-nol/en.js', './kartu-kilat/en.js', './tembak-kapal/en.js',
  './benteng-samurai/', './benteng-samurai/index.html', './benteng-samurai/app.js', './benteng-samurai/engine.js', './benteng-samurai/sync.js', './benteng-samurai/pvp.js',
  ...['samurai', 'pemanah', 'ninja', 'oni', 'pagar', 'sawah', 'pagoda'].map(n => `./benteng-samurai/models/${n}.glb`),
  './lab/diorama-3d/vendor/three.module.min.js', './lab/diorama-3d/vendor/three.core.min.js', './lab/diorama-3d/vendor/BufferGeometryUtils.js', './lab/diorama-3d/vendor/GLTFLoader.js',
  ...['', 'index.html', 'app.js', 'aturan.js', 'bahasa.js', 'daring.js', 'efek.js', 'dunia.js', 'tokoh.js', 'gaya.js', 'bunyi.js', 'font/lilita.woff2', 'font/nunito.woff2', 'img/tokoh.bin', 'img/tokoh.json'].map(n => `./lab/juragan-3d/${n}`),
  './js/db.js', './js/qrcode.mjs', './js/firebase-app.js', './js/firebase-auth.js', './js/firebase-database.js'];
const WAIT_MS = 2500; let slowUntil = 0; // sinyal menggantung: paling lama menunggu 2,5 detik lalu pakai salinan di HP
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mwg-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Firebase & lainnya tidak disentuh
  const net = fetch(e.request).then(res => {
    if (res.ok && !/\/lab\/(kejar-tuyul|jamu-[a-z-]+)\/img\//.test(url.pathname)) { /* gambar Jamu Run disimpan sendiri oleh gamenya (simpan.js) di laci jr-… */ const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const persis = await caches.match(e.request), lain = persis || await caches.match(e.request, { ignoreSearch: true });
    if (!persis && /[?&]v=/.test(url.search)) { try { return await net; } catch { if (lain) return lain; throw new Error('tanpa internet'); } } // berkas bernomor versi: jangan campur dengan versi lama selama ada internet
    const saved = lain; if (!saved) return net;
    if (Date.now() < slowUntil) return saved; // satu berkas sudah macet: sisanya langsung dari salinan
    let timer; const late = new Promise(ok => { timer = setTimeout(() => { slowUntil = Date.now() + 20000; ok(saved); }, WAIT_MS); });
    try { return await Promise.race([net, late]); } catch { return saved; } finally { clearTimeout(timer); }
  })());
});
