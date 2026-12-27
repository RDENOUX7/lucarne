/* LUCARNE : le coup d'envoi */
'use strict';
(function () {
  const regle = () => document.documentElement.style.setProperty('--p', PX() + 'px');
  /** autour du téléphone, sur grand écran : une pelouse vue de haut */
  const dehors = () => { const c = $('#dehors'), W = innerWidth, H = innerHeight; if (W <= boite.clientWidth + 4) { c.hidden = true; return; } c.hidden = false; const p = PX(), w = Math.ceil(W / p), h = Math.ceil(H / p), b = new Buf(w, h), g = graine(6); for (let x = 0, k = 0; x < w; x += 34, k++) b.rect(x, 0, 34, h, k % 2 ? '#2f7a3a' : '#358442'); for (let i = 0; i < w * h / 60; i++) { const x = g() * w, y = g() * h, q = b.lit(x, y); b.rect(x, y, 1, 2, g() < .5 ? plusSombre(q, .1) : plusClair(q, .08)); } const cx = w / 2, cy = h / 2; for (let a = 0; a < 6.3; a += .004) b.rect(cx + Math.cos(a) * h * .42, cy + Math.sin(a) * h * .42, 2, 2, '#a9d1a0'); b.rect(0, cy, w, 2, '#a9d1a0'); b.toile(c); c.style.width = w * p + 'px'; c.style.height = h * p + 'px'; };
  regle(); dehors(); Son.reg = E.reg;
  let lw = LJ(), lh = HJ(), min;
  addEventListener('resize', () => { clearTimeout(min); min = setTimeout(() => { const f = document.activeElement; if ((f && /INPUT|TEXTAREA/.test(f.tagName)) || matchMedia('(orientation:landscape) and (max-height:500px)').matches) return; if (document.fullscreenElement || (Math.abs(LJ() - lw) < 3 && Math.abs(HJ() - lh) < 3)) return; lw = LJ(); lh = HJ(); regle(); dehors(); if (!ecran || enRoute) return; if (typeof ecran.redim === 'function') ecran.redim(); else if (ecran.redim) refais(); }, 160); });
  addEventListener('focusout', () => setTimeout(() => dispatchEvent(new Event('resize')), 250));
  document.addEventListener('visibilitychange', () => { if (document.hidden) { garde(); Son.dort(); } else Son.retour(); }); addEventListener('pagehide', garde);
  // le bouton retour du téléphone revient à l'écran d'avant, sans quitter le jeu
  const retenue = () => { try { history.pushState({ lucarne: 1 }, ''); } catch (e) { /* page encadrée */ } }; retenue();
  addEventListener('popstate', () => { const p = $('.pardessus'); if (p) { p.fin(); return retenue(); } if ($('#dialogue')) { fermeDialogue(); return retenue(); } if (!ecran || ecran.nom === 'terrain' || ecran.nom === 'titre') return; retenue(); if (ecran.nom === 'match') { $('[data-stop]').click(); return; } const c = PARENT[ecran.nom] || 'terrain', n = +ecran.arg; if (c === 'episode' && !n) va('finale'); else va(c, c === 'episode' ? n : undefined); });
  // si la page est mise à jour pendant qu'il joue, la partie en cours repart d'où elle en était
  const vif = window.claude && window.claude.hot; if (vif && vif.snapshot) vif.snapshot(() => ({ partie: E }));
  const entre = d => { if (d && d.partie && (!memoireOk || !E.joueur)) { E = repare(d.partie); Son.reg = E.reg; } monte('titre'); document.body.classList.add('pret'); };
  const pret = () => { if (vif && vif.ready) vif.ready(entre); else entre((vif && vif.data) || {}); };
  if (document.fonts && document.fonts.load) Promise.race([Promise.all([document.fonts.load('28px "Jersey 10"'), document.fonts.load('28px "Jersey 15"'), document.fonts.load('28px "Signes"', '✓')]), attend(2500)]).then(pret, pret); else pret();
  // jeu installé sur l'écran d'accueil : on garde les fichiers sous la main
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && window.top === window.self && document.querySelector('link[rel=manifest]')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
