/* LUCARNE : garde le jeu sous la main quand la connexion est mauvaise. Les vidéos passent toujours par le réseau. */
const RESERVE = 'lucarne-1';
const FICHIERS = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'fonts/jersey10.woff2', 'fonts/jersey10-ext.woff2', 'fonts/jersey15.woff2', 'fonts/jersey15-ext.woff2', 'fonts/signes.woff2', 'js/pixel.js', 'js/joueurs.js', 'js/stades.js', 'js/scene.js', 'js/terrain.js', 'js/decor.js', 'js/questions.js', 'js/saison1.js', 'js/sous-titres.js', 'js/etat.js', 'js/sons.js', 'js/jeu.js', 'js/match.js', 'js/coach.js', 'js/depart.js', 'img/e01.png', 'img/e02.png', 'img/e03.png', 'img/icone-32.png', 'img/icone-180.png', 'img/icone-192.png', 'sons/arret.mp3', 'sons/but.mp3', 'sons/dehors.mp3', 'sons/elan.mp3', 'sons/fin.mp3', 'sons/frappe.mp3', 'sons/gagne.mp3', 'sons/lucarne.mp3', 'sons/menu.mp3', 'sons/non.mp3', 'sons/ok.mp3', 'sons/ouvre.mp3', 'sons/papier.mp3', 'sons/perd.mp3', 'sons/poteau.mp3', 'sons/serie.mp3', 'sons/sifflet.mp3', 'sons/stade.mp3', 'sons/tampon.mp3', 'sons/tic.mp3', 'sons/touche.mp3'];
self.addEventListener('install', e => { e.waitUntil(caches.open(RESERVE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(L => Promise.all(L.filter(n => n !== RESERVE).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /\.mp4$/.test(u.pathname) || e.request.headers.has('range')) return;
  // le réseau d'abord, pour avoir les mises à jour ; la réserve si le réseau manque
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(RESERVE).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
