/* sw.js — เก็บไฟล์แอปไว้ในเครื่องเพื่อเปิดแบบออฟไลน์
   VERSION ถูกเปลี่ยนโดย npm run build ทุกครั้งที่ไฟล์เปลี่ยน เครื่องผู้ใช้จึงรู้ว่ามีเวอร์ชันใหม่
   เวอร์ชันใหม่โหลดมารอไว้ก่อน จะเริ่มใช้เมื่อผู้ใช้กดโหลดใหม่ (ข้อความ 'skip') หรือปิดแอปแล้วเปิดใหม่ */
const VERSION = '89b27476fd';
const PREFIX = 'weight-diary-', CACHE = PREFIX + VERSION;
const FILES = ['./', 'index.html', 'styles.css', 'logic.js', 'store.js', 'app.js', 'manifest.webmanifest',
  'vendor/react.production.min.js', 'vendor/react-dom.production.min.js', 'vendor/htm.umd.js', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon.svg',
  ...['thai', 'latin'].flatMap(k => [400, 500, 600, 700].map(w => `fonts/anuphan-${k}-${w}-normal.woff2`))];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
