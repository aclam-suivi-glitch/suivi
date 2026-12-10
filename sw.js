/* Notifications push : le moteur OneSignal est chargé ici (un seul service worker pour toute l'appli) */
try { importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js'); } catch (e) {}

/* Suivi quotidien : garde l'appli en mémoire pour qu'elle s'ouvre même sans réseau.
   La page est toujours rechargée depuis internet quand c'est possible (mises à jour immédiates). */
const CACHE = 'suivi-v4';
const FILES = ['./', './index.html', './icon.png', './icon-512.png', './manifest.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // les envois au Google Sheet ne passent jamais par le cache
  e.respondWith(fetch(e.request, e.request.mode === 'navigate' ? { cache: 'no-cache' } : undefined).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
