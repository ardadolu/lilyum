// Lilyum – service worker (çevrimdışı açılış + kapalıyken bildirim + sürüm güncelleme)
const VERSION = '3.6.1';
const CACHE = 'lilyum-' + VERSION;
const CDN_CACHE = 'lilyum-cdn-v1';
const ASSETS = ['./', './index.html', './manifest.json', './css/app.css', './js/app.js', './js/icerik.js', './js/boot.js',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];
// /test/ altında çalışıyorsa test odası kullanılır
const TEST = /\/test\/$/.test(new URL(self.registration.scope).pathname);

self.addEventListener('install', e => {
  // Eksik dosya kurulumu bozmasın diye tek tek eklenir. Yeni sürüm kullanıcı "Yenile" deyince devreye girer.
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(ASSETS.map(a => c.add(new Request(a, { cache: 'reload' })).catch(() => {})))));
});
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== CDN_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  // Firebase kütüphanesi (sürümü sabit, SRI ile doğrulanıyor): önbellekten — internet yokken de uygulama açılır
  if ((u.hostname === 'cdn.jsdelivr.net' || u.hostname === 'unpkg.com') && /firebase@9\.23\.0/.test(u.pathname)) {
    e.respondWith(caches.open(CDN_CACHE).then(c => c.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }))));
    return;
  }
  // Yazı tipi ve harita kütüphanesi (sürümü sabit): önbellekten, arka planda tazele
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com' || (u.hostname === 'cdn.jsdelivr.net' && /leaflet@1\.9\.4/.test(u.pathname))) {
    e.respondWith(caches.open(CDN_CACHE).then(c => c.match(req).then(hit => { const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => hit); return hit || net; })));
    return;
  }
  if (u.origin !== location.origin) return; // Firebase / Cloudinary / diğer isteklere dokunulmaz
  // Kendi dosyalarımız: önce ağ (her zaman en güncel); ağ 3 sn içinde cevap vermezse ya da yoksa önbellek → yavaş internette de hızlı açılış
  e.respondWith((async () => {
    const net = fetch(req, { cache: 'no-cache' }).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; });
    const cached = () => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : null));
    const slow = new Promise(res => setTimeout(() => cached().then(r => r && res(r)), 3000));
    try { return await Promise.race([net, slow]); } catch (err) { return (await cached()) || Response.error(); }
  })());
});

// Uygulama kapalıyken gelen mesaj bildirimi → karşı tarafta "iletildi" (gri çift tik)
const FB = { key:'AIzaSyBwlRsuR43k7OPmcQiF3Ou__2GZOaO3WRk', db:'https://dumanlahaberlesme-58b89-default-rtdb.europe-west1.firebasedatabase.app', room:'arda_yagmur_gizli_oda_749182' + (TEST ? '_test' : '') };
function authUser(){
  return new Promise(res => {
    let r; try { r = indexedDB.open('firebaseLocalStorageDb'); } catch (e) { return res(null); }
    r.onupgradeneeded = () => { try { r.transaction.abort(); } catch (e) {} res(null); };
    r.onerror = () => res(null);
    r.onsuccess = () => {
      const db = r.result;
      if (!db.objectStoreNames.contains('firebaseLocalStorage')) { db.close(); return res(null); }
      const g = db.transaction('firebaseLocalStorage', 'readonly').objectStore('firebaseLocalStorage').getAll();
      g.onsuccess = () => { const it = (g.result || []).find(x => x && String(x.fbase_key || '').startsWith('firebase:authUser:')); db.close(); res(it ? it.value : null); };
      g.onerror = () => { db.close(); res(null); };
    };
  });
}
async function idToken(u){
  const st = u.stsTokenManager || {};
  if (st.accessToken && st.expirationTime && st.expirationTime - Date.now() > 60000) return st.accessToken;
  if (!st.refreshToken) return null;
  const r = await fetch('https://securetoken.googleapis.com/v1/token?key=' + FB.key, { method:'POST', headers:{ 'Content-Type':'application/x-www-form-urlencoded' }, body:'grant_type=refresh_token&refresh_token=' + encodeURIComponent(st.refreshToken) });
  const j = await r.json(); return j.id_token || null;
}
async function markDeliveredSW(d){
  if (d.kind !== 'msg' || !d.to || !d.dts) return;
  const u = await authUser(); if (!u || !u.email) return;
  const me = String(u.email).split('@')[0].toLowerCase(); if (me !== d.to) return;
  const tok = await idToken(u); if (!tok) return;
  const url = `${FB.db}/${FB.room}/delivered/${me}.json?auth=${encodeURIComponent(tok)}`;
  const cur = await fetch(url).then(r => r.json()).catch(() => 0);
  if ((+cur || 0) < d.dts) await fetch(url, { method:'PUT', body:JSON.stringify(d.dts) });
}
// Sunucudan gelen bildirim (uygulama kapalıyken de çalışır)
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : '' }; }
  let tag = d.tag || 'dh';
  // Geç gelen arama bildirimi: çalmaya devam etmesin, cevapsız arama olarak göster
  if (tag === 'call' && d.ts && Date.now() - d.ts > 45000) { tag = 'callmiss'; d.title = '📞 Cevapsız arama'; d.body = (d.body || '').replace(/arıyor.*$/i, '') || 'Sen müsait değilken aradı'; }
  if ((tag === 'msg' || tag === 'dh') && self.navigator && self.navigator.setAppBadge) self.navigator.setAppBadge().catch(() => {});
  e.waitUntil(Promise.all([markDeliveredSW(d).catch(() => {}), self.registration.showNotification(d.title || 'Lilyum', {
    body: d.body || 'Yeni bir şey var 💌',
    tag,
    renotify: true,
    icon: 'icons/icon-192.png?v=2',
    badge: 'icons/icon-192.png?v=2',
    vibrate: tag === 'call' ? [400, 200, 400, 200, 400] : (Array.isArray(d.vib) && d.vib.length ? d.vib.slice(0, 20) : [100, 50, 100]),
    requireInteraction: tag === 'call',
    timestamp: Date.now(),
    data: { url: d.url || './', tag }
  })]));
});
// Bildirime dokununca: açık uygulama varsa öne getir ve ilgili yere götür, yoksa o yerle aç
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const data = e.notification.data || {}, tag = data.tag || '';
  const target = new URL(data.url || './', self.registration.scope);
  if (tag) target.searchParams.set('go', tag);
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const mine = cs.filter(c => c.url.startsWith(self.registration.scope));
    for (const c of mine) if ('focus' in c) { c.postMessage({ type: 'notif', tag }); return c.focus(); }
    return self.clients.openWindow(target.href);
  }));
});
