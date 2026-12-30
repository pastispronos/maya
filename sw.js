// Maya : l'appli s'ouvre même sans réseau (les données restent dans le téléphone et se synchronisent au retour)
const CACHE = 'maya-v1';
const FICHIERS = ['./', './index.html', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // Le serveur Apps Script n'est jamais mis en cache
  if (url.hostname === 'script.google.com' || url.hostname.indexOf('googleusercontent') >= 0) return;
  // Page et fichiers de l'appli : réseau d'abord (pour avoir la dernière version), sinon la copie gardée
  if (url.origin === location.origin) {
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
    return;
  }
  // Police d'écriture : copie gardée d'abord
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(rr => { const c = rr.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return rr; })));
  }
});
