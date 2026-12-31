// Guarda la app en el teléfono para que abra sin internet. Al cambiar archivos, sube el número de V.
// Sube también VV solo si cambia algo dentro de vendor/ (son 16 MB). La ropa no se guarda aquí, sino en IndexedDB.
const V = 'mi-closet-v4', VV = 'mi-closet-vendor-1';
const FILES = ['./', 'index.html', 'app.css', 'combinar.js', 'app.js', 'worker.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
const VENDOR = ['vendor/fuente.woff2', 'vendor/ort.wasm.min.js', 'vendor/ort-wasm-simd-threaded.mjs', 'vendor/ort-wasm-simd-threaded.wasm', 'vendor/u2netp.onnx'];
async function install() {
  const vv = await caches.open(VV);
  for (const f of VENDOR) if (!await vv.match(f)) { const r = await caches.match(f) || await fetch(f); if (!r.ok) throw new Error(f); await vv.put(f, r); }
  await (await caches.open(V)).addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
  await self.skipWaiting();
}
self.addEventListener('install', e => e.waitUntil(install()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mi-closet-') && k !== V && k !== VV).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const find = async n => (await caches.open(n)).match(e.request, { ignoreSearch: true });
  e.respondWith(find(V).then(r => r || find(VV)).then(r => r || fetch(e.request)));
});
