/* LUCARNE : garde le jeu sous la main quand la connexion est mauvaise. Les vidéos passent toujours par le réseau.
   La réserve contient une version complète, jamais un mélange : une fois remplie, elle ne bouge plus.
   À chaque mise à jour, changer le numéro V ici, dans index.html, style.css et au bout de chaque script. */
const V = 12;
const RESERVE = 'lucarne-' + V;
const FICHIERS = ['./', 'index.html', 'manifest.webmanifest', 'style.css?v=12', 'js/pixel.js?v=12', 'js/joueurs.js?v=12', 'js/stades.js?v=12', 'js/beauce.js?v=12', 'js/chartres.js?v=12', 'js/touraine.js?v=12', 'js/fetes.js?v=12', 'js/scene.js?v=12', 'js/actions.js?v=12', 'js/terrain.js?v=12', 'js/decor.js?v=12', 'js/questions.js?v=12', 'js/saison1.js?v=12', 'js/chapitre2.js?v=12', 'js/chapitre3.js?v=12', 'js/chapitre4.js?v=12', 'js/chapitre5.js?v=12', 'js/chapitre6.js?v=12', 'js/chapitre7.js?v=12', 'js/chapitre7b.js?v=12', 'js/chapitre8.js?v=12', 'js/chapitre8b.js?v=12', 'js/sous-titres.js?v=12', 'js/bonus.js?v=12', 'js/droite.js?v=12', 'js/dessins.js?v=12', 'js/equipes.js?v=12', 'js/objets.js?v=12', 'js/etat.js?v=12', 'js/jour.js?v=12', 'js/histoire.js?v=12', 'js/sons.js?v=12', 'js/jeu.js?v=12', 'js/monde.js?v=12', 'js/meneur.js?v=12', 'js/match.js?v=12', 'js/var.js?v=12', 'js/finale.js?v=12', 'js/coach.js?v=12', 'js/gege.js?v=12', 'js/cinema.js?v=12', 'js/depart.js?v=12', 'fonts/jersey10-ext.woff2', 'fonts/jersey10.woff2', 'fonts/jersey15-ext.woff2', 'fonts/jersey15.woff2', 'fonts/signes.woff2?v=12', 'img/b1.png', 'img/e01.png', 'img/e02.png', 'img/e03.png', 'img/e04.png', 'img/e05a.png', 'img/e05b.png', 'img/e06.png', 'img/e07.png', 'img/e08.png', 'img/e09.png', 'img/e10.png', 'img/e11a.png', 'img/e11b.png', 'img/e12.png', 'img/e13.png', 'img/e14.png', 'img/e15.png', 'img/e16.png', 'img/e17.png', 'img/e18.png', 'img/e19.png', 'img/e20.png', 'img/e21.png', 'img/e22.png', 'img/e23.png', 'img/e24.png', 'img/e25.png', 'img/e26.png', 'img/e27.png', 'img/e28.png', 'img/e29.png', 'img/e30.png', 'img/e31.png', 'img/e32.png', 'img/e33.png', 'img/icone-180.png', 'img/icone-192.png', 'img/icone-32.png', 'sons/arret.mp3', 'sons/boum.mp3', 'sons/but.mp3', 'sons/contre.mp3', 'sons/crochet.mp3', 'sons/dehors.mp3', 'sons/elan.mp3', 'sons/encaisse.mp3', 'sons/fin.mp3', 'sons/flash.mp3', 'sons/frappe.mp3', 'sons/gagne.mp3', 'sons/glisse.mp3', 'sons/hymne.mp3', 'sons/lucarne.mp3', 'sons/menu.mp3', 'sons/mer.mp3', 'sons/non.mp3', 'sons/ok.mp3', 'sons/ouvre.mp3', 'sons/papier.mp3', 'sons/parade.mp3', 'sons/passe.mp3', 'sons/perd.mp3', 'sons/piece.mp3', 'sons/pluie.mp3', 'sons/poteau.mp3', 'sons/roulement.mp3', 'sons/serie.mp3', 'sons/sifflet.mp3', 'sons/siu.mp3', 'sons/stade.mp3', 'sons/tampon.mp3', 'sons/tic.mp3', 'sons/touche.mp3', 'sons/touche2.mp3'];
const MARQUE = { html: 'INDEX_V=' + V, js: 'LV || []).push(' + V + ')', css: '--version:' + V };
/** va chercher un fichier sur le réseau, et vérifie que c'est bien celui de cette version */
const prend = async u => {
  const r = await fetch(new Request(u, { cache: 'reload' })); if (!r.ok) throw new Error(u);
  const nom = u.split('?')[0], m = nom === 'js/depart.js' ? 'VERSION = ' + V : MARQUE[u === './' ? 'html' : nom.split('.').pop()];
  if (m && !(await r.clone().text()).includes(m)) throw new Error('ancienne version de ' + u);
  return r;
};
const reserve = u => caches.open(RESERVE).then(c => c.match(u));
/** remplit la réserve, ou ce qui y manque (téléphone éteint au milieu d'une mise à jour) */
const remplit = async () => {
  const c = await caches.open(RESERVE), a = new Set((await c.keys()).map(r => r.url));
  await Promise.all(FICHIERS.filter(u => !a.has(new URL(u, location).href)).map(u => prend(u).then(r => c.put(u, r))));
};
let pleine = false;
self.addEventListener('install', e => { e.waitUntil(remplit().then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(L => Promise.all(L.filter(n => /^lucarne-/.test(n) && n !== RESERVE).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
/** la page : le réseau d'abord, pour avoir les mises à jour ; la réserve s'il ne répond pas ou traîne trop */
const page = r => new Promise((ok, non) => {
  let fini = false; const rend = x => { if (!fini) { fini = true; clearTimeout(t); ok(x); } }, secours = f => reserve('index.html').then(x => x ? rend(x) : f && f());
  const t = setTimeout(() => secours(), 5000);
  fetch(r.url, { cache: 'no-cache' }).then(x => x.ok ? rend(x) : secours(() => rend(x)), e => secours(() => non(e))); // « no-cache » : on demande toujours au site si la page a changé
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || /\.mp4$/.test(u.pathname) || r.headers.has('range')) return;
  if (r.mode === 'navigate') { e.respondWith(page(r)); if (!pleine) { pleine = true; e.waitUntil(remplit().catch(() => { pleine = false; })); } return; }
  e.respondWith(reserve(r).then(x => x || fetch(r)));
});
