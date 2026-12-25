/* Service worker: makes the app open with no internet, retries sync in the background,
   and shows a daily task summary where the phone supports periodic background sync. */

const CACHE = 'snu-records-v1.9.0';
const SHELL = [
  './', 'index.html', 'styles.css', 'manifest.webmanifest',
  'js/config.js', 'js/schema.js', 'js/db.js', 'js/tasks.js', 'js/sync.js', 'js/i18n.js', 'js/learn.js', 'js/companies.js', 'js/resources.js', 'js/app.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'
];

// resources.js must come before schema.js: the Market price form uses its market and crop lists.
importScripts('js/config.js', 'js/resources.js', 'js/schema.js', 'js/db.js', 'js/tasks.js', 'js/sync.js');

self.addEventListener('install', e => {
  // cache: 'reload' = take the files from the server, never from the browser's own 10-minute store,
  // so a new version never starts with old files.
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Stale-while-revalidate for the app's own files; never cache the sync calls.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(e.request, { ignoreSearch: true });
    // 'no-cache' = always ask the server whether the file changed (a tiny check when it did not).
    const network = fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
      if (res && res.ok) cache.put(e.request, res.clone());
      return res;
    }).catch(() => cached || (e.request.mode === 'navigate' ? cache.match('index.html') : Response.error()));
    return cached || network;
  }));
});

async function backgroundSync() {
  try {
    const r = await Sync.run();
    if (!r.skipped) {
      const clients = await self.clients.matchAll();
      clients.forEach(c => c.postMessage('synced'));
    }
  } catch (e) { /* will retry on the next sync event */ }
}

self.addEventListener('sync', e => {
  if (e.tag === 'push-records') e.waitUntil(backgroundSync());
});

self.addEventListener('periodicsync', e => {
  if (e.tag !== 'daily-tasks') return;
  e.waitUntil((async () => {
    await backgroundSync();
    const settings = await getSettings();
    if (!settings.notify) return;
    const day = ymd(new Date());
    if (await DB.metaGet('summary_' + day, false)) return;
    const items = await DB.all('task');
    const todays = occurrencesOn(items.filter(t => !t.deleted && taskIsFor(t, settings.username)), day);
    if (!todays.length || new Date().getHours() < 6) return;
    await DB.metaSet('summary_' + day, true);
    const body = FARM_SESSIONS.map(s => { const l = todays.filter(t => sessionOf(t) === s.key); return l.length ? `${s.icon} ${s.label}: ${l.map(t => t.data.title).join(', ')}` : ''; }).filter(Boolean).join('\n');
    await self.registration.showNotification(`📋 Today's farm plan — ${todays.length} task${todays.length > 1 ? 's' : ''} for you`, { body, tag: 'plan-' + day, icon: 'icons/icon-192.png', data: { url: './#/today' } });
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const target = (e.notification.data && e.notification.data.url) || './#/today';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if ('focus' in c) { c.navigate(target).catch(() => {}); return c.focus(); } }
    return self.clients.openWindow(target);
  }));
});
