// Service worker of the staff app (aplikace.html) — phase 1: app shell, phase 2: push, phase 4: offline fallback + write queue.
// Scope "/" so the tool pages opened from the app stay inside the installed app window,
// but EVERY request outside the shell list passes straight to the network untouched
// (login redirects of nw_auth, APIs, Trello, tool pages — nothing is cached or rewritten).
const VERZE = 'nw-app-6';
const SHELL = ['/aplikace.html', '/stranky-data.js', '/pwa/aplikace.webmanifest',
  '/pwa/ikona-192.png', '/pwa/ikona-512.png', '/pwa/apple-touch-icon.png', '/pwa/favicon-64.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERZE)
    .then(c => Promise.all(SHELL.map(u => c.add(new Request(u, {credentials: 'include'})).catch(() => {}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith('nw-app-') && n !== VERZE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

// ── phase 4: offline (Jan 2026-11-29 „plán dne bez signálu“) ──
// Tool pages, their scripts/data and the shared data (NWData, boards) are fetched from the network as always;
// only when there is NO network the last copy from this phone is used. Writes to the shared data (ticks in
// Výroba / Plán dne, notes) made without signal wait in a queue on the phone and are sent when the network is back.
const OFF = 'nw-off-1';
const OFF_GET = u => u.origin === location.origin && (/\.(html|js|json|css)$/.test(u.pathname) || u.pathname === '/'
  || /^\/api\/(nwdata|trello|nastenky|appka\/(stav|zakazky))/.test(u.pathname));
const OFF_POST = u => u.origin === location.origin && u.pathname === '/api/nwdata';
function idb() { return new Promise((ok, ko) => { const q = indexedDB.open('nw-fronta', 1);
  q.onupgradeneeded = () => q.result.createObjectStore('q', {autoIncrement: true}); q.onsuccess = () => ok(q.result); q.onerror = () => ko(q.error); }); }
async function qAdd(x) { const d = await idb(); return new Promise(ok => { const t = d.transaction('q', 'readwrite'); t.objectStore('q').add(x); t.oncomplete = ok; }); }
async function qAll() { const d = await idb(); return new Promise(ok => { const s = d.transaction('q').objectStore('q'), out = [];
  s.openCursor().onsuccess = e => { const c = e.target.result; if (c) { out.push([c.key, c.value]); c.continue(); } else ok(out); }; }); }
async function qDel(k) { const d = await idb(); return new Promise(ok => { const t = d.transaction('q', 'readwrite'); t.objectStore('q').delete(k); t.oncomplete = ok; }); }
async function tell() { const n = (await qAll()).length; (await self.clients.matchAll({type: 'window', includeUncontrolled: true})).forEach(c => c.postMessage({nwFronta: n})); }
let FLUSHING = null;
function flush() {            // send the waiting writes in order; stop at the first one without network
  return FLUSHING = FLUSHING || (async () => {
    try { for (const [k, x] of await qAll()) {
      let res; try { res = await fetch(x.url, {method: 'POST', credentials: 'include', headers: {'Content-Type': x.ct}, body: x.body}); } catch (e) { break; }
      if (res.status === 401 || res.redirected) break;             // login expired: keep it, the person signs in again
      await qDel(k);
    } } finally { FLUSHING = null; tell(); }
  })();
}
self.addEventListener('message', e => { if (e.data && e.data.nwFlush) e.waitUntil(flush()); });
self.addEventListener('sync', e => { if (e.tag === 'nw-fronta') e.waitUntil(flush()); });

self.addEventListener('fetch', e => {
  const r = e.request;
  const u = new URL(r.url);
  if (r.method === 'POST' && OFF_POST(u)) {
    e.respondWith(r.clone().text().then(body => fetch(r).then(res => { flush(); return res; }).catch(async () => {
      await qAdd({url: r.url, ct: r.headers.get('Content-Type') || 'application/json', body, kdy: Date.now()});
      try { await self.registration.sync.register('nw-fronta'); } catch (x) {}
      tell();
      return new Response(JSON.stringify({ok: true, offline: true, item: null, items: []}), {headers: {'Content-Type': 'application/json'}});
    })));
    return;
  }
  if (r.method !== 'GET') return;
  // logout: first send what waits from the offline time (the session is still valid), then let the logout page wipe the copy
  if (u.origin === location.origin && u.pathname === '/_auth/logout') {
    e.respondWith(Promise.race([flush().catch(() => {}), new Promise(ok => setTimeout(ok, 8000))]).then(() => caches.delete(OFF)).catch(() => {}).then(() => fetch(r)));
    return;
  }
  if (!SHELL.includes(u.pathname) && OFF_GET(u)) {
    e.respondWith(fetch(r).then(res => {
      if (res.ok && !res.redirected && res.type === 'basic') { const cp = res.clone(); caches.open(OFF).then(c => c.put(r, cp)); }
      return res;
    }).catch(() => caches.open(OFF).then(c => c.match(r, {ignoreVary: true})).then(m => m || Response.error())));
    return;
  }
  if (u.origin !== location.origin || !SHELL.includes(u.pathname)) return;   // not ours -> browser default
  // network first (always the newest version), cache only as a fallback without signal
  e.respondWith(fetch(r).then(res => {
    // keep only real pages, never the login form a redirect may have produced
    if (res.ok && !res.redirected) { const cp = res.clone(); caches.open(VERZE).then(c => c.put(u.pathname, cp)); }
    return res;
  }).catch(() => caches.match(u.pathname).then(m => m || Response.error())));
});

// ── phase 2: push notifications (nw_push.py on the server) ──
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = {title: 'Nutworld', body: e.data ? e.data.text() : ''}; }
  // the app open on screen shows it too (iPhone shows no banner over the open app)
  self.clients.matchAll({type: 'window'}).then(l => l.forEach(c => c.postMessage({nwPush: d})));
  e.waitUntil(self.registration.showNotification(d.title || 'Nutworld', {
    body: d.body || '', tag: d.tag || undefined, renotify: !!d.tag,
    icon: '/pwa/ikona-192.png', badge: '/pwa/favicon-64.png',
    data: {url: d.url || '/aplikace.html'},
  }));
});

// tap -> focus the open app and go to the place, or open the app there
self.addEventListener('notificationclick', e => {
  e.notification.close();
  // a tool page (/nastenky.html#…, /kalendar.html#u=…) opens inside the app shell, so the menu stays (Jan 2026-11-27)
  const raw = new URL((e.notification.data && e.notification.data.url) || '/aplikace.html', location.origin);
  const url = raw.origin !== location.origin || raw.pathname === '/aplikace.html' ? raw.href
    : location.origin + '/aplikace.html#/s/' + raw.pathname.slice(1) + raw.search + raw.hash;
  // the target is parked first (Jan 2026-12-07: „připomínka se přímo neukáže“): a message to an app sleeping in the
  // background can get lost and iOS may open the app at its start page — the app picks it up whenever it shows itself
  e.waitUntil(caches.open('nw-cil').then(c => c.put('/__nw_cil', new Response(JSON.stringify({url, t: Date.now()}))))
    .catch(() => {}).then(() => self.clients.matchAll({type: 'window', includeUncontrolled: true})).then(list => {
    const app = list.find(c => new URL(c.url).pathname === '/aplikace.html');
    if (app) { app.postMessage({nwOtevri: url}); return app.focus(); }
    return self.clients.openWindow(url);
  }));
});

// the browser renewed the subscription -> tell the server (cookie of the login goes along, same origin)
self.addEventListener('pushsubscriptionchange', e => {
  e.waitUntil(fetch('/api/push/stav', {credentials: 'include'}).then(r => r.json()).then(s => {
    const key = Uint8Array.from(atob(s.klic.replace(/-/g, '+').replace(/_/g, '/') + '=='.slice(0, (4 - s.klic.length % 4) % 4)), c => c.charCodeAt(0));
    return self.registration.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: key});
  }).then(sub => fetch('/api/push/odber', {method: 'POST', credentials: 'include', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({sub: sub.toJSON()})})).catch(() => {}));
});
