/* LUCARNE : le coup d'envoi */
'use strict';
(function () {
  const VERSION = 11;
  // tous les fichiers doivent être de la même version : sinon (mise à jour prise en cours de route), on les redemande, une seule fois
  const css = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--version'), 10), L = [...document.querySelectorAll('script[src]')].map(x => x.getAttribute('src'));
  if (window.INDEX_V !== VERSION || css !== VERSION || !window.LV || LV.length !== L.length - 1 || LV.some(v => v !== VERSION)) {
    const dit = () => { if (window.souci) return window.souci(); const a = document.getElementById('attente'); if (a) { a.innerHTML = '<p>Une mise à jour est en route. Touche l’écran dans une minute.</p>'; a.onclick = () => location.reload(); } };
    let deja = true; try { deja = !!sessionStorage.getItem('lucarne.maj'); sessionStorage.setItem('lucarne.maj', '1'); } catch (e) { /* pas de mémoire : on prévient */ }
    if (deja) return dit();
    return void Promise.all(['./', 'index.html', 'style.css?v=' + VERSION, ...L].map(u => fetch(u, { cache: 'reload' }))).then(() => location.reload(), dit);
  }
  try { sessionStorage.removeItem('lucarne.maj'); } catch (e) { /* rien à effacer */ }
  const regle = () => document.documentElement.style.setProperty('--p', PX() + 'px');
  /** autour du téléphone, sur grand écran : une pelouse vue de haut */
  const dehors = () => { const c = $('#dehors'), W = innerWidth, H = innerHeight; if (W <= boite.clientWidth + 4) { c.hidden = true; return; } c.hidden = false; const p = PX(), w = Math.ceil(W / p), h = Math.ceil(H / p), b = new Buf(w, h), g = graine(6); for (let x = 0, k = 0; x < w; x += 34, k++) b.rect(x, 0, 34, h, k % 2 ? '#2f7a3a' : '#358442'); for (let i = 0; i < w * h / 60; i++) { const x = g() * w, y = g() * h, q = b.lit(x, y); b.rect(x, y, 1, 2, g() < .5 ? plusSombre(q, .1) : plusClair(q, .08)); } const cx = w / 2, cy = h / 2; for (let a = 0; a < 6.3; a += .004) b.rect(cx + Math.cos(a) * h * .42, cy + Math.sin(a) * h * .42, 2, 2, '#a9d1a0'); b.rect(0, cy, w, 2, '#a9d1a0'); b.toile(c); c.style.width = w * p + 'px'; c.style.height = h * p + 'px'; };
  /** un iPhone qui a installé le jeu annonce parfois un écran trop court, de la hauteur de la barre du haut : le décor descend jusqu'au vrai bas de l'écran, et les boutons restent au-dessus */
  let manque = 0;
  const cadre = () => { const f = document.activeElement, d = navigator.standalone && !(f && /INPUT|TEXTAREA/.test(f.tagName)) && Math.abs(innerWidth - screen.width) < 2 ? Math.round(screen.height - innerHeight) : 0, m = d > 3 && d < 120 ? d : 0, neuf = m !== manque; manque = m; const s = document.documentElement.style; if (m) { s.setProperty('--plus', m + 'px'); s.setProperty('--sb', m + 'px'); } else { s.removeProperty('--plus'); s.removeProperty('--sb'); } return neuf; };
  cadre(); regle(); dehors(); Son.reg = E.reg;
  let lw = LJ(), lh = HJ(), min;
  addEventListener('resize', () => { clearTimeout(min); min = setTimeout(() => { const f = document.activeElement; if ((f && /INPUT|TEXTAREA/.test(f.tagName)) || matchMedia('(orientation:landscape) and (max-height:500px)').matches) return; const bouge = cadre(); if (document.fullscreenElement || (!bouge && Math.abs(LJ() - lw) < 3 && Math.abs(HJ() - lh) < 3)) return; lw = LJ(); lh = HJ(); regle(); dehors(); if (!ecran || enRoute) return; if (typeof ecran.redim === 'function') ecran.redim(); else if (ecran.redim) refais(); }, 160); });
  for (const t of [400, 1500, 4000]) setTimeout(() => dispatchEvent(new Event('resize')), t); // l'iPhone change parfois d'avis juste après l'ouverture
  addEventListener('focusout', () => setTimeout(() => dispatchEvent(new Event('resize')), 250));
  let parti = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { parti = Date.now(); garde(); Son.dort(); } else { Son.retour(); if (parti && Date.now() - parti > 18e5) neuf(); } }); addEventListener('pagehide', garde);
  // le jeu est resté ouvert longtemps en arrière-plan : s'il y a une version plus récente en ligne, on la prend
  const neuf = () => { if (!/^https?:$/.test(location.protocol) || window.top !== window.self) return; fetch('index.html', { cache: 'no-cache' }).then(r => r.ok ? r.text() : '').then(t => { const m = /INDEX_V=(\d+)/.exec(t); if (m && +m[1] > VERSION && ecran && /^(terrain|titre)$/.test(ecran.nom) && !$('.pardessus')) { garde(); location.reload(); } }).catch(() => {}); };
  // le bouton retour du téléphone revient à l'écran d'avant, sans quitter le jeu
  const retenue = () => { try { history.pushState({ lucarne: 1 }, ''); } catch (e) { /* page encadrée */ } }; retenue();
  addEventListener('popstate', () => { const p = $('.pardessus'); if (p) { p.fin(); return retenue(); } if ($('#dialogue')) { fermeDialogue(); return retenue(); } if (!ecran || ecran.nom === 'terrain' || ecran.nom === 'titre') return; retenue(); if (ecran.nom === 'match') { $('[data-stop]').click(); return; } if (ecran.nom === 'scene' && ecran.passe) return void ecran.passe(); if (ecran.nom === 'flamme' && ecran.arg && ecran.arg.suite) return void va(...ecran.arg.suite); if (BONUS[ecran.arg]) return void va(...(ecran.nom === 'video' ? ['bonus', ecran.arg] : ['episode', BONUS[ecran.arg].apres])); const c = PARENT[ecran.nom] || 'terrain', n = parseInt(ecran.arg, 10), F = chFin(String(ecran.arg)); if (c === 'episode' && F) va('finale', F); else va(c, c === 'episode' ? n : undefined); });
  // si la page est mise à jour pendant qu'il joue, la partie en cours repart d'où elle en était
  const vif = window.claude && window.claude.hot; if (vif && vif.snapshot) vif.snapshot(() => ({ partie: E }));
  const entre = d => { if (d && d.partie && (!memoireOk || !E.joueur)) { E = repare(d.partie); Son.reg = E.reg; } monte('titre'); document.body.classList.add('pret'); };
  const pret = () => { if (vif && vif.ready) vif.ready(entre); else entre((vif && vif.data) || {}); };
  if (document.fonts && document.fonts.load) Promise.race([Promise.all([document.fonts.load('28px "Jersey 10"'), document.fonts.load('28px "Jersey 15"'), document.fonts.load('28px "Signes"', '✓')]), attend(2500)]).then(pret, pret); else pret();
  // jeu installé : on demande au téléphone de ne jamais effacer la partie pour faire de la place
  try { if (navigator.storage && navigator.storage.persist && (matchMedia('(display-mode: standalone)').matches || navigator.standalone)) navigator.storage.persist().catch(() => {}); } catch (e) { /* pas prévu sur ce téléphone */ }
  // et on garde les fichiers sous la main
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && window.top === window.self && document.querySelector('link[rel=manifest]')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
