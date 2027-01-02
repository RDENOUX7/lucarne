/* LUCARNE : le son. Rien ne sort avant le premier toucher (règle des téléphones). */
'use strict';
const Son = {
  ctx: null, buf: {}, pret: false, boucle: null, veut: null, reg: { son: 1, musique: 1 },
  REP: { menu: [.1, .1 + 20.8695652], stade: [.1, 8.1], mer: [.1, 12.1], pluie: [.1, 8.1] },
  /** à appeler dans un geste de l'utilisateur */
  reveille() {
    if (!this.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { this.ctx = new A(); } catch (e) { return; } this.gE = this.ctx.createGain(); this.gE.gain.value = .8; this.gE.connect(this.ctx.destination); this.charge(); }
    if (this.ctx.state !== 'running') { const p = this.ctx.resume(); if (p && p.catch) p.catch(() => {}); }
  },
  async charge() {
    const lit = async n => {
      try {
        const r = await fetch(`sons/${n}.mp3`); if (!r.ok) throw new Error(n); const a = await r.arrayBuffer();
        this.buf[n] = await new Promise((ok, ko) => { const p = this.ctx.decodeAudioData(a, ok, ko); if (p && p.catch) p.catch(ko); });
      } catch (e) { this.buf[n] = 'balise'; } // fichier ouvert hors ligne : on passera par une balise audio
      if (this.veut && this.veut.n === n && !this.boucle) this.ambiance(n, this.veut.v);
    };
    await Promise.all(['tic', 'touche', 'elan', 'frappe', 'but', 'lucarne', 'arret', 'poteau', 'dehors', 'sifflet', 'ok', 'non', 'papier', 'menu'].map(lit));
    await Promise.all(['fin', 'gagne', 'perd', 'ouvre', 'serie', 'tampon', 'piece', 'stade', 'passe', 'crochet', 'glisse', 'touche2', 'parade', 'contre', 'encaisse', 'siu', 'flash', 'boum', 'roulement', 'hymne', 'mer', 'pluie'].map(lit)); this.pret = true;
  },
  balise(n, v) { const a = new Audio(`sons/${n}.mp3`); a.volume = Math.min(1, v); const p = a.play(); if (p && p.catch) p.catch(() => {}); return a; },
  joue(n, v = 1) { if (!this.reg.son || !this.ctx || !this.buf[n]) return; if (this.buf[n] === 'balise') return void this.balise(n, v * .8); const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); g.gain.value = v; s.buffer = this.buf[n]; s.connect(g); g.connect(this.gE); s.start(); },
  /** musique ou ambiance en boucle ; null pour couper */
  ambiance(n, v = .34) {
    this.veut = n ? { n, v } : null; const permis = n && (n === 'menu' ? this.reg.musique : this.reg.son), b = this.boucle;
    if (b && b.n === n && permis) { if (b.a) b.a.volume = v; else b.g.gain.setTargetAtTime(v, this.ctx.currentTime, .25); return; }
    if (b) { this.boucle = null; if (b.a) b.a.pause(); else { b.g.gain.setTargetAtTime(0, this.ctx.currentTime, .16); setTimeout(() => { try { b.s.stop(); } catch (e) { /* déjà arrêté */ } }, 900); } }
    if (!permis || !this.ctx || !this.buf[n]) return;
    if (this.buf[n] === 'balise') { const a = this.balise(n, v); a.loop = true; this.boucle = { n, a }; return; }
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(), [a, z] = this.REP[n]; s.buffer = this.buf[n]; s.loop = true; s.loopStart = a; s.loopEnd = z; g.gain.value = 0; s.connect(g); g.connect(this.ctx.destination); s.start(0, a); g.gain.setTargetAtTime(v, this.ctx.currentTime, .4); this.boucle = { n, s, g };
  },
  regle(r) { this.reg = r; const w = this.veut; if (w) { const p = w.n === 'menu' ? r.musique : r.son; if (!p) { this.ambiance(null); this.veut = w; } else this.ambiance(w.n, w.v); } },
  dort() { if (this.boucle && this.boucle.a) this.boucle.a.pause(); if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {}); },
  retour() { if (this.boucle && this.boucle.a) this.boucle.a.play().catch(() => {}); if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); }
};
const vibre = m => { try { if (Son.reg.son && navigator.vibrate) navigator.vibrate(m); } catch (e) { /* pas de vibreur */ } };
(window.LV = window.LV || []).push(12);
