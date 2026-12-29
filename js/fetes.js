/* LUCARNE : les célébrations. Chacune est une fonction du temps écoulé ; elle rend une posture, un déplacement et des accessoires. */
'use strict';

/* ---------- des postures en plus (mêmes unités que POSES0) ---------- */
const neg = p => [-p[0], p[1]];
/** la même posture, retournée de gauche à droite */
const miroir = P => ({ ...P, hip: neg(P.hip), cou: neg(P.cou), tete: neg(P.tete), gG: neg(P.gD), gD: neg(P.gG), pG: neg(P.pD), pD: neg(P.pG), cG: neg(P.cD), cD: neg(P.cG), mG: neg(P.mD), mD: neg(P.mG), ...(P.doigt && P.doigt !== 2 ? { doigt: -P.doigt } : {}), ...(P.el && P.el !== 2 ? { el: -P.el } : {}), ...(P.trois ? { trois: -P.trois } : {}) });
const POSES1 = {
  etoile: { hip: [0, -20], cou: [0, -34.4], tete: [0, -41.2], gG: [-6, -11.4], pG: [-11, -1.6], gD: [6, -11.4], pD: [11, -1.6], cG: [-12.4, -36.6], mG: [-20, -39.6], cD: [12.4, -36.6], mD: [20, -39.6] },
  tendu: { hip: [0, -21.4], cou: [0, -36], tete: [0, -42.8], gG: [-3, -11.8], pG: [-3.4, -1.4], gD: [3, -11.8], pD: [3.6, -1.4], cG: [-10, -42], mG: [-12.6, -51], cD: [9.4, -29.6], mD: [13.4, -23.4] },
  siu: { hip: [0, -19.4], cou: [0, -33.8], tete: [0, -40.8], gG: [-6.6, -10.6], pG: [-10.4, 0], gD: [6.6, -10.6], pD: [10.4, 0], cG: [-10.8, -26.2], mG: [-15.4, -18], cD: [10.8, -26.2], mD: [15.4, -18] },
  montre: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42], gG: [-4, -11], pG: [-5.4, 0], gD: [4, -11], pD: [5.4, 0], cG: [-10.8, -43], mG: [-9.4, -53], cD: [10.8, -43], mD: [9.4, -53] },
  montre2: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-4, -11], pG: [-5.4, 0], gD: [4, -11], pD: [5.4, 0], cG: [-12.6, -29], mG: [-10.4, -36.4], cD: [12.6, -29], mD: [10.4, -36.4] },
  assis: { hip: [0, -7.6], cou: [0, -22], tete: [0, -28.8], gG: [-10.4, -5.4], pG: [1.6, -1.2], gD: [10.4, -5.4], pD: [-1.6, -1.2], cG: [-10.6, -14.4], mG: [-12.4, -7.2], cD: [10.6, -14.4], mD: [12.4, -7.2] },
  souleve: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-4, -11], pG: [-5.2, 0], gD: [4, -11], pD: [5.2, 0], cG: [-11.4, -29.4], mG: [-6.6, -34.2], cD: [11.4, -29.4], mD: [6.6, -34.2] },
  poings: { aGenoux: 1, hip: [0, -11.4], cou: [0, -25.6], tete: [0, -32.2], gG: [-6.6, -2], pG: [-6.6, -1.8], gD: [6.6, -2], pD: [6.6, -1.8], cG: [-11.6, -18.6], mG: [-10.4, -26.4], cD: [11.6, -18.6], mD: [10.4, -26.4] },
  genouxbras: { aGenoux: 1, hip: [0, -11.4], cou: [0, -25.6], tete: [0, -32.2], gG: [-6.2, -2], pG: [-6.2, -1.8], gD: [6.2, -2], pD: [6.2, -1.8], cG: [-8.4, -18.2], mG: [2, -18.6], cD: [8.4, -17.4], mD: [-2.6, -17.6] },
  el1: { hip: [-.6, -21], cou: [-1, -35.4], tete: [-1.4, -42.2], gG: [-3.8, -11], pG: [-4.4, 0], gD: [7, -13.4], pD: [13.4, -7], cG: [-10.6, -29], mG: [-15.4, -24], cD: [9, -38.4], mD: [1, -46], el: 1, pouce: -1, mainsDevant: 1 },
  el2: { hip: [.6, -21], cou: [1, -35.4], tete: [1.4, -42.2], gG: [-7, -13.4], pG: [-13.4, -7], gD: [3.8, -11], pD: [4.4, 0], cG: [-8.6, -27.4], mG: [-6, -20.6], cD: [11.4, -38.4], mD: [3.6, -46], el: 1, pouce: -1, mainsDevant: 1 },
  fierte: { hip: [0, -21.2], cou: [0, -36], tete: [0, -43], gG: [-4.2, -11], pG: [-5.8, 0], gD: [4.2, -11], pD: [5.8, 0], cG: [-11.4, -29.4], mG: [-15.4, -22.6], cD: [11.4, -29.4], mD: [15.4, -22.6] },
  hanche1: { hip: [2.4, -20.2], cou: [-1, -34.4], tete: [-2, -41], gG: [-2.4, -10.8], pG: [-4.6, 0], gD: [7.4, -11.6], pD: [5.4, 0], cG: [-8.4, -26.4], mG: [-1.4, -25.4], cD: [9, -38.4], mD: [13, -46.4] },
  hanche2: { hip: [-2.4, -20.2], cou: [1, -34.4], tete: [2, -41], gG: [-7.4, -11.6], pG: [-5.4, 0], gD: [2.4, -10.8], pD: [4.6, 0], cG: [-7.4, -26.4], mG: [-.4, -24.8], cD: [11, -37.4], mD: [15, -45] },
  arbre: { hip: [.2, -21.6], cou: [0, -36.2], tete: [0, -43], gG: [-1.2, -11.4], pG: [-.6, 0], gD: [9, -16.4], pD: [2.4, -12.4], cG: [-9, -28.6], mG: [-1.1, -31.6], cD: [9, -28.6], mD: [1.1, -31.6] },
  tempe: { hip: [.4, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-3.9, -11], pG: [-5, 0], gD: [4.3, -11], pD: [5.8, 0], cG: [-11.4, -28.6], mG: [-5.6, -22.6], cD: [12.6, -35.4], mD: [5.4, -42.6], doigt: 1, mainsDevant: 1 },
  froid1: { hip: [0, -20.4], cou: [0, -34.6], tete: [0, -40.8], gG: [-3.4, -10.6], pG: [-4, 0], gD: [3.4, -10.6], pD: [4, 0], cG: [-8, -26], mG: [4.8, -30.4], cD: [8, -26.6], mD: [-4.8, -31.4] },
  froid2: { hip: [0, -20.2], cou: [0, -34.2], tete: [0, -40.2], gG: [-3.2, -10.4], pG: [-4, 0], gD: [3.2, -10.4], pD: [4, 0], cG: [-8, -26.6], mG: [4.8, -32.6], cD: [8, -26], mD: [-4.8, -28.6] },
  mainvisage: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-4, -11], pG: [-5.4, 0], gD: [4, -11], pD: [5.4, 0], cG: [-11, -28.6], mG: [-6, -22.4], cD: [12, -33.4], mD: [4.6, -39.6], mainsDevant: 1 },
  pistolets: { hip: [0, -20.6], cou: [0, -35], tete: [0, -41.8], gG: [-5, -10.8], pG: [-6.8, 0], gD: [5, -10.8], pD: [6.8, 0], cG: [-11.6, -28.6], mG: [-14.6, -36.6], cD: [11.6, -28.6], mD: [14.6, -36.6], el: 2, pouce: -1 },
  pistolets2: { hip: [0, -20.2], cou: [0, -34.4], tete: [0, -41], gG: [-5, -10.6], pG: [-6.8, 0], gD: [5, -10.6], pD: [6.8, 0], cG: [-11.4, -27.6], mG: [-12.6, -36.4], cD: [11.4, -27.6], mD: [12.6, -36.4], el: 2, pouce: -1 },
  boxe1: { hip: [0, -20.2], cou: [-.6, -34.4], tete: [-1, -40.8], gG: [-4.8, -10.6], pG: [-6.6, 0], gD: [4.6, -10.8], pD: [6, 0], cG: [-9, -27.4], mG: [-5.6, -35.4], cD: [12, -33], mD: [18.6, -36.4] },
  boxe2: { hip: [0, -20.2], cou: [.6, -34.4], tete: [1, -40.8], gG: [-4.6, -10.8], pG: [-6, 0], gD: [4.8, -10.6], pD: [6.6, 0], cG: [-12, -33], mG: [-18.6, -36.4], cD: [9, -27.4], mD: [5.6, -35.4] },
  selfie: { hip: [-1, -21], cou: [-1.6, -35.4], tete: [-1.6, -42.2], gG: [-4.4, -11], pG: [-5.6, 0], gD: [3.6, -11], pD: [5, 0], cG: [-11.4, -27.6], mG: [-6.2, -21.8], cD: [9.6, -37.6], mD: [17, -45] },
  leve1: { hip: [0, -21.4], cou: [-.6, -35.8], tete: [-.8, -42.6], gG: [-3.4, -11.4], pG: [-3.6, 0], gD: [3.8, -14.6], pD: [4.2, -10], cG: [-9.4, -29.6], mG: [-10.6, -23.4], cD: [7.4, -45], mD: [8.4, -55.4] },
  leve2: { hip: [0, -20.4], cou: [.6, -34.8], tete: [.8, -41.6], gG: [-3.8, -14], pG: [-4.2, -9.6], gD: [3.4, -11], pD: [3.6, 0], cG: [-9, -28], mG: [-11.6, -33.4], cD: [8.4, -44], mD: [9.4, -54.4] },
  berce1: { hip: [1.4, -20.6], cou: [-.4, -34.8], tete: [-1.4, -41.2], gG: [-2.8, -10.8], pG: [-5, 0], gD: [5.6, -11], pD: [5.4, 0], cG: [-10.8, -28.4], mG: [-1.4, -26.6], cD: [7.6, -26.6], mD: [-6, -25.4] },
  berce2: { hip: [-1.4, -20.6], cou: [.4, -34.8], tete: [1.4, -41.2], gG: [-5.6, -11], pG: [-5.4, 0], gD: [2.8, -10.8], pD: [5, 0], cG: [-7.6, -26.6], mG: [6, -25.4], cD: [10.8, -28.4], mD: [1.4, -26.6] },
  fauve1: { hip: [0, -11.6], cou: [0, -18.4], tete: [0, -22.4], gG: [-5.4, -4.4], pG: [-7.4, -1.6], gD: [5.4, -4.4], pD: [7.4, -1.6], cG: [-10.6, -10.8], mG: [-9.4, -1.8], cD: [12.2, -15.4], mD: [11, -23.4], griffes: 1 },
  fauve2: { hip: [0, -11.6], cou: [0, -18.4], tete: [0, -22.4], gG: [-5.4, -4.4], pG: [-7.4, -1.6], gD: [5.4, -4.4], pD: [7.4, -1.6], cG: [-12.2, -15.4], mG: [-11, -23.4], cD: [10.6, -10.8], mD: [9.4, -1.8], griffes: 1 },
  samba1: { hip: [2.2, -20.2], cou: [-.6, -34.4], tete: [-1.2, -41], gG: [-2.2, -11.4], pG: [-7, 0], gD: [7, -12], pD: [3.4, 0], cG: [-11, -31.4], mG: [-15.4, -38.4], cD: [10, -27], mD: [14, -20.6] },
  samba3: { hip: [0, -21.4], cou: [.4, -35.6], tete: [.8, -42.2], gG: [-3.2, -11.4], pG: [-3, 0], gD: [6.4, -18.6], pD: [2.8, -10.4], cG: [-11.6, -37.4], mG: [-14, -46], cD: [10.4, -29], mD: [6, -22.6] },
  epaule: { hip: [0, -20.8], cou: [0, -35.4], tete: [0, -42.2], gG: [-3.8, -11], pG: [-4.8, 0], gD: [3.8, -11], pD: [4.8, 0], cG: [-10.6, -39.6], mG: [-13, -48.4], cD: [12.4, -34.4], mD: [18.4, -33] },
  rame1: { hip: [-1.2, -20.4], cou: [-.8, -34.6], tete: [-1.4, -41.2], gG: [-6, -11], pG: [-7.4, 0], gD: [2.4, -11.2], pD: [2.6, 0], cG: [-11.4, -30], mG: [-17.6, -27.4], cD: [2.6, -26.8], mD: [-5.6, -25.6] },
  cadre: { hip: [0, -20.6], cou: [0, -35], tete: [0, -41.8], gG: [-4.4, -10.8], pG: [-6, 0], gD: [4.4, -10.8], pD: [6, 0], cG: [-11.6, -35], mG: [-5.6, -42.4], cD: [11.6, -35], mD: [5.6, -42.4], el: 2, mainsDevant: 1 },
  arc1: { hip: [0, -20.8], cou: [0, -35.2], tete: [-.8, -42], gG: [-6, -11], pG: [-8, 0], gD: [5, -11], pD: [7, 0], cG: [-13, -35.4], mG: [-20.4, -36.6], cD: [9.6, -37.6], mD: [1.6, -36.2], mainsDevant: 1 },
  arc2: { hip: [0, -20.6], cou: [.4, -35], tete: [-.6, -41.8], gG: [-6, -11], pG: [-8, 0], gD: [5, -11], pD: [7, 0], cG: [-13, -35.4], mG: [-20.4, -36.6], cD: [12.4, -38], mD: [10.6, -46] },
  bisou1: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-4, -11], pG: [-5.2, 0], gD: [4, -11], pD: [5.2, 0], cG: [-10.8, -28.4], mG: [-6.4, -22], cD: [10.6, -31.4], mD: [2, -38.6], mainsDevant: 1 },
  bisou3: { hip: [0, -21.2], cou: [0, -35.8], tete: [0, -42.6], gG: [-4, -11], pG: [-5.2, 0], gD: [4, -11], pD: [5.2, 0], cG: [-10.8, -28.4], mG: [-6.4, -22], cD: [11.2, -39], mD: [12.4, -48], trois: 1 },
  ciel: { hip: [0, -21.2], cou: [0, -35.8], tete: [0, -42.6], gG: [-3.8, -11], pG: [-5, 0], gD: [3.8, -11], pD: [5, 0], cG: [-10.8, -41], mG: [-13.2, -50.6], cD: [10.8, -41], mD: [13.2, -50.6], doigt: 2 },
  genouxciel: { aGenoux: 1, hip: [0, -11.6], cou: [0, -26], tete: [0, -32.8], gG: [-5.4, -2], pG: [-5.4, -1.8], gD: [5.4, -2], pD: [5.4, -1.8], cG: [-11, -31.4], mG: [-13.6, -41], cD: [11, -31.4], mD: [13.6, -41], doigt: 2 },
  mdoigts: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-4, -11], pG: [-5.2, 0], gD: [4, -11], pD: [5.2, 0], cG: [-10.8, -28.4], mG: [-6.4, -22], cD: [12.4, -28.6], mD: [2.6, -31.4], trois: 1 },
  bouches: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-4, -11], pG: [-5.2, 0], gD: [4, -11], pD: [5.2, 0], cG: [-12.6, -36.4], mG: [-6.2, -42], cD: [12.6, -36.4], mD: [6.2, -42], doigt: 2, mainsDevant: 1 },
  bling1: { hip: [1.8, -20.4], cou: [0, -34.6], tete: [-.8, -41.2], gG: [-2.8, -10.8], pG: [-6, 0], gD: [6.6, -11.4], pD: [5.4, 0], cG: [-11, -30], mG: [-16.4, -34], cD: [11.6, -35], mD: [5.6, -40.8], mainsDevant: 1 },
  bling2: { hip: [-1.8, -20.4], cou: [0, -34.6], tete: [.8, -41.2], gG: [-6.6, -11.4], pG: [-5.4, 0], gD: [2.8, -10.8], pD: [6, 0], cG: [-9.4, -27], mG: [-14.8, -22.8], cD: [12.4, -35], mD: [7, -40.8], mainsDevant: 1 },
  coeurhaut: { hip: [0, -21.2], cou: [0, -35.8], tete: [0, -42.4], gG: [-4, -11], pG: [-5.2, 0], gD: [4, -11], pD: [5.2, 0], cG: [-10.4, -44.6], mG: [-2, -52.4], cD: [10.4, -44.6], mD: [2, -52.4], coeur: 1 },
  // pour le jeu
  lat1: { hip: [0, -20.6], cou: [1.8, -35], tete: [2.8, -41.8], gG: [-5.4, -12.4], pG: [-12, -7.6], gD: [6.4, -13], pD: [7.6, -1], cG: [-6.8, -29.4], mG: [-2.4, -23.4], cD: [6, -28.4], mD: [12, -31.6] },
  lat2: { hip: [0, -21], cou: [1.6, -35.4], tete: [2.6, -42.2], gG: [-1.4, -11.4], pG: [-2.8, 0], gD: [3.2, -15], pD: [-1.4, -8.4], cG: [-8.6, -28.6], mG: [-11, -21.8], cD: [8.4, -28.4], mD: [8, -20.8] },
  tacle: { hip: [-3, -6], cou: [-13, -14.6], tete: [-16.6, -20.4], gD: [6.4, -7], pD: [16.6, -3], gG: [2, -10], pG: [6, -1.6], cG: [-18, -8], mG: [-18.8, -.8], cD: [-8, -21], mD: [-2, -26.4] },
  volee: { hip: [0, -20.8], cou: [-.4, -35], tete: [-.6, -41.8], gG: [-3, -11.2], pG: [-3.4, -1], gD: [8.6, -20.4], pD: [17.4, -21.6], cG: [-12, -35], mG: [-18.4, -39.4], cD: [10.8, -32], mD: [15.6, -27] },
  ciseau: { hip: [0, -20.8], cou: [0, -35], tete: [0, -41.8], gG: [-6, -14.6], pG: [-9.4, -6.4], gD: [2.6, -10.2], pD: [3, 1], cG: [-12, -34], mG: [-17.6, -38], cD: [12, -34], mD: [17.6, -38] },
  detente: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.8], gG: [-3.8, -12], pG: [-5.4, -3.4], gD: [4.2, -13.6], pD: [5.4, -5.8], cG: [-11.6, -33.4], mG: [-17.4, -30.4], cD: [11.6, -33.4], mD: [17.4, -30.4] },
  mur1: { hip: [0, -20.8], cou: [0, -35.2], tete: [0, -41.8], gG: [-3.2, -11], pG: [-3.8, 0], gD: [3.2, -11], pD: [3.8, 0], cG: [-8.8, -27.4], mG: [-1.6, -20.4], cD: [8.8, -27.4], mD: [1.6, -20.4] },
  mur2: { hip: [0, -21.4], cou: [0, -36], tete: [0, -42.8], gG: [-3.4, -12.4], pG: [-4, -3], gD: [3.4, -12.4], pD: [4, -3], cG: [-8.8, -28], mG: [-1.6, -21], cD: [8.8, -28], mD: [1.6, -21] },
  tient: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-3.9, -11], pG: [-5, 0], gD: [3.9, -11], pD: [5, 0], cG: [-9.6, -28.4], mG: [-2.7, -28.4], cD: [9.6, -28.4], mD: [2.7, -28.4] },
  penche: { hip: [-1, -20.4], cou: [2.6, -33.6], tete: [4.4, -39.6], gG: [-5.6, -11.4], pG: [-9, 0], gD: [5, -11.6], pD: [6.4, 0], cG: [-9, -31], mG: [-13.6, -26], cD: [10.4, -27.4], mD: [14.4, -22] },
  talon: { hip: [0, -20.8], cou: [.8, -35.2], tete: [1.2, -42], gG: [-3.6, -11], pG: [-4.6, 0], gD: [4.6, -12.8], pD: [6, -8.4], cG: [-11.8, -31.4], mG: [-17.6, -27], cD: [11.6, -32], mD: [17.4, -35.6] },
  foulard: { hip: [1, -20.4], cou: [-1.6, -34.6], tete: [-2.4, -41.4], gG: [-2, -10.8], pG: [-1.4, 0], gD: [1, -12.4], pD: [-8.8, -4.8], cG: [-12.6, -33.6], mG: [-18.8, -37.4], cD: [9.4, -30.2], mD: [14.8, -24.4], jambeDerriere: 1 },
  boxeur: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-4.2, -12.6], pG: [-5.6, -4.6], gD: [4.4, -15], pD: [6, -8], cG: [-7, -45.2], mG: [-2.2, -55.2], cD: [7, -45.2], mD: [2.2, -55.2] },
  cri1: { hip: [0, -20.6], cou: [.4, -34.8], tete: [.8, -41.4], gG: [-3, -12.4], pG: [-6.8, -5.6], gD: [4.4, -12.2], pD: [4, 0], cG: [-11.4, -26.8], mG: [-6.4, -32], cD: [11.4, -26.8], mD: [6.4, -32], mainsDevant: 1 },
  rava1: { hip: [0, -20.8], cou: [0, -35.4], tete: [0, -42.2], gG: [-2.8, -12.6], pG: [-6, -5.8], gD: [4.4, -12], pD: [4.4, 0], cG: [-12.2, -34], mG: [-19.6, -32.4], cD: [12.2, -34], mD: [19.6, -32.4] },
  baigne: { hip: [0, -9], cou: [0, -23.4], tete: [0, -30.2], gG: [-5, -4], pG: [-3, -1], gD: [5, -4], pD: [3, -1], cG: [-11.2, -17.6], mG: [-15.4, -13.4], cD: [11.2, -17.6], mD: [15.4, -13.4] },
  // avec le chapitre 4
  dab: { hip: [.6, -20.6], cou: [-.4, -34.8], tete: [-1.8, -39.8], gG: [-4.6, -11], pG: [-6.6, 0], gD: [4.8, -11], pD: [6.4, 0], cG: [-11.6, -40.6], mG: [-20.6, -49], cD: [9.8, -39.2], mD: [-5.6, -44.6], mainsDevant: 1 },
  clap1: { hip: [0, -20.8], cou: [0, -35.2], tete: [0, -41.8], gG: [-6, -11], pG: [-9.4, 0], gD: [6, -11], pD: [9.4, 0], cG: [-13, -40.6], mG: [-19, -50.6], cD: [13, -40.6], mD: [19, -50.6] },
  clap2: { hip: [0, -20.4], cou: [0, -34.8], tete: [0, -41.4], gG: [-6, -10.8], pG: [-9.4, 0], gD: [6, -10.8], pD: [9.4, 0], cG: [-8.4, -45.6], mG: [-1.6, -55], cD: [8.4, -45.6], mD: [1.6, -55] },
  peche1: { hip: [-1, -20.4], cou: [-2.6, -34.4], tete: [-2.8, -41], gG: [-6.6, -11], pG: [-9.6, 0], gD: [4.6, -11.2], pD: [7.4, 0], cG: [-9.8, -27], mG: [1.4, -28.4], cD: [8, -28], mD: [6.4, -32.4] },
  peche2: { hip: [-1.6, -20.2], cou: [-4.4, -33.8], tete: [-5, -40.2], gG: [-6.8, -10.8], pG: [-9.6, 0], gD: [4.4, -11], pD: [7.4, 0], cG: [-11.6, -27.6], mG: [-.8, -30.6], cD: [6.2, -29], mD: [3.6, -35.4] },
  the1: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-3.9, -11], pG: [-4.8, 0], gD: [3.9, -11], pD: [5, 0], cG: [-9.8, -27], mG: [.4, -27.6], cD: [10.6, -27.6], mD: [2.8, -31.6], mainsDevant: 1 },
  the2: { hip: [0, -21], cou: [0, -35.6], tete: [.3, -42.6], gG: [-3.9, -11], pG: [-4.8, 0], gD: [3.9, -11], pD: [5, 0], cG: [-9.8, -27], mG: [.4, -27.6], cD: [12.4, -33.6], mD: [4.8, -38.6], mainsDevant: 1 },
  scorpion: { hip: [0, -19.4], cou: [0, -13.4], tete: [0, -10.6], gG: [-6.6, -27.6], pG: [-3.2, -38], gD: [6.6, -27.6], pD: [3.2, -38], cG: [-11.6, -8.4], mG: [-10.8, -.6], cD: [11.6, -8.4], mD: [10.8, -.6] },
  porte: { hip: [0, -21], cou: [0, -35.6], tete: [0, -42.4], gG: [-3.8, -11], pG: [-4.6, 0], gD: [3.8, -11], pD: [4.6, 0], cG: [-10.8, -42.6], mG: [-8.6, -52.6], cD: [10.8, -42.6], mD: [8.6, -52.6] },
  // avec le chapitre 5
  pese0: { hip: [0, -20.8], cou: [0, -35.4], tete: [0, -42.2], gG: [-4.6, -11], pG: [-6.6, 0], gD: [4.6, -11], pD: [6.6, 0], cG: [-12.4, -35.2], mG: [-21.4, -35.6], cD: [12.4, -35.2], mD: [21.4, -35.6] },
  pese1: { hip: [.6, -20.6], cou: [-.6, -35.2], tete: [-1.4, -41.8], gG: [-4.4, -11], pG: [-6.6, 0], gD: [5, -11], pD: [6.6, 0], cG: [-12.6, -31.6], mG: [-20.6, -28.4], cD: [11.8, -38.6], mD: [20.2, -42.6] },
  lune1: { hip: [0, -21], cou: [-.9, -35.4], tete: [-1.6, -42], gG: [-3.4, -11], pG: [-4.8, 0], gD: [6, -12.8], pD: [2.6, -3], cG: [-8.6, -28.4], mG: [-3.4, -23], cD: [7.4, -28.6], mD: [11.4, -23] },
  lune2: { hip: [0, -21], cou: [-.9, -35.4], tete: [-1.6, -42], gG: [-6, -12.8], pG: [-3.6, -3], gD: [3.4, -11], pD: [6.4, 0], cG: [-7.6, -28], mG: [-9.4, -20.6], cD: [8, -28.4], mD: [4, -22.6] },
  file1: { hip: [0, -20.8], cou: [.8, -35.2], tete: [1.4, -42], gG: [-3.2, -11], pG: [-4.4, 0], gD: [5.8, -13], pD: [9.6, -5.6], cG: [6.8, -34], mG: [15.6, -34.4], cD: [9, -31.8], mD: [17.4, -33.6] },
  file2: { hip: [0, -20.4], cou: [.8, -34.8], tete: [1.4, -41.6], gG: [-5.4, -12.6], pG: [-9.4, -5.6], gD: [3.4, -10.8], pD: [4.4, 0], cG: [6.8, -33.6], mG: [15.6, -34], cD: [9, -31.4], mD: [17.4, -33.2] }
};
for (const n in POSES1) POSES[n] = etirePose(POSES1[n]);
Object.assign(POSES, { samba2: miroir(POSES.samba1), samba4: miroir(POSES.samba3), rame2: miroir(POSES.rame1), epauleG: miroir(POSES.epaule), latg1: miroir(POSES.lat1), latg2: miroir(POSES.lat2), tacleG: miroir(POSES.tacle), voleeG: miroir(POSES.volee), pencheG: miroir(POSES.penche), armeG: miroir(POSES.arme), frappeG: miroir(POSES.frappe), suiviG: { ...miroir(POSES.suivi), jambeDerriere: 0 }, talonG: miroir(POSES.talon), foulardG: miroir(POSES.foulard), cri2: miroir(POSES.cri1), rava2: miroir(POSES.rava1), dabG: miroir(POSES.dab), pese2: miroir(POSES.pese1) });
{ // les mains posées sur la tête, réglées sur les bonnes proportions
  const met = (n, m, dx, dy) => { const T = POSES[n].tete; POSES[n][m] = [T[0] + dx, T[1] + dy]; };
  met('el1', 'mD', 1.4, -3.4); met('el2', 'mD', 1.4, -3.4); met('tempe', 'mD', 6.2, -1.2); met('mainvisage', 'mD', 4.4, 3); met('cadre', 'mG', -5, .6); met('cadre', 'mD', 5, .6); met('bisou1', 'mD', 1.2, 4.4); met('bouches', 'mG', -6, .6); met('bouches', 'mD', 6, .6); met('bling1', 'mD', 5.4, 1); met('bling2', 'mD', 5.4, 1); met('bisou3', 'mD', 11, -6); met('dab', 'mD', -4.6, -2.6); met('dabG', 'mG', 4.6, -2.6); met('the2', 'mD', 3.6, 4.2);
  for (const n of ['coeurhaut']) { const P = POSES[n], T = P.tete; P.mG = [T[0] - 1.9, T[1] - 8.6]; P.mD = [T[0] + 1.9, T[1] - 8.6]; }
  POSES.bisou2 = { ...miroir(POSES.bisou1) };
}

/* ---------- petits outils ---------- */
const pasDe = (q, d, L) => L[Math.floor(q / d) % L.length];
const entre = (q, a, b) => borne01((q - a) / (b - a));
const doux = t => t * t * (3 - 2 * t), sortie = t => 1 - (1 - t) ** 3;
/** fait défiler des étapes : [[fin, f(q depuis le début de l'étape, avancement)], ...] ; la dernière dure toujours */
const suiteDe = (q, L) => { let a = 0; for (const [b, f] of L) { if (q < b || b === L[L.length - 1][0]) return f(q - a, borne01((q - a) / (b - a))); a = b; } };
const lerpF = (a, b, t) => a + (b - a) * t;
const tremble = (q, k = 1) => (Math.floor(q * 22) % 2 ? .5 : -.5) * k;

/* ---------- les accessoires : dessinés une fois par taille, puis collés ---------- */
const TEXTES = {};
/** un mot en gros pixels, avec son contour */
function motGros(t, c = '#ffd23e', e = 1, bord = '#161226') { const k = t + c + e; if (TEXTES[k]) return TEXTES[k]; const w = largeurEn(t, L57P) * e / FIN, b = new Buf(Math.ceil(w) + 4, Math.ceil(7 * e / FIN) + 4); ecrisFin(b, t, 4, 4, e, c, L57P); if (e > 1) { const h = K(plusClair(c, .5)); for (let y = 0; y < b.H; y++) for (let x = 0; x < b.W; x++) if (b.d[y * b.W + x] && (y - 4) % (7 * e) < e) b.d[y * b.W + x] = h; } b.contour(bord, e > 2 ? 3 : 2); const c_ = b.toile(); return TEXTES[k] = c_; }
/** un maillot vu de dos, à plat : le nom et le numéro */
function peintMaillot(t, nom, num, s = 1, o = {}) {
  const w = 34 * s, h = 24 * s, B = new Buf(Math.ceil(w), Math.ceil(h)), e = B.e, k = s * e, cx = B.W / 2, y0 = 1.5 * k, r1 = rampe(t.c1), r2 = rampe(t.c2), r3 = rampe(t.c3 || t.c2), man = rampe(t.manche || (t.m === 'raies' ? t.c2 : t.c1));
  for (let Y = 0; Y < B.H; Y++) for (let X = 0; X < B.W; X++) {
    const a = (X + .5 - cx) / k, b = (Y + .5 - y0) / k, A = Math.abs(a), haut = A < 2.6 ? .1 : (A - 2.6) * .3; let c = 0;
    const corps = b > haut && b < 19.4 + .3 * Math.sin(a * .8) && A < 8.2 + (b > 17 ? .2 : 0) - .5 * cloche(b - 12, 4);
    const mx = A - 7.6, manche = !corps && mx > -.6 && mx < 6.6 && b > .6 + mx * .62 && b < 8.8 + mx * .36 - Math.max(0, mx - 5.6) * 2;
    if (corps) { if (b < 1.5 && A < 3) c = ton(r3, .5 - a * .06); else { const m = motif(t, a, b, X, Y, k), l = .62 - a * .055 - .3 * cloche(Math.abs(a) - 5.4 - b * .06, .5) * (b > 6 ? 1 : 0) - (b > 18.6 ? .2 : 0); c = ton(m === 2 ? r2 : r1, l); } }
    else if (manche) c = ton(mx > 5.1 ? r3 : man, .66 - a * .045 - (b > 7.4 + mx * .36 ? .25 : 0));
    if (c) B.d[Y * B.W + X] = c;
  }
  const clair = lumi(t.c1) > .55, col = t.num || (clair ? '#1a2233' : '#fffdf2'), n = sansAccent(nom || '');
  if (num !== undefined && num !== null) { const S_ = String(num), ch = Math.max(7, Math.round(8.6 * k)), ec = ch / 10, lg = Math.round(7 * ec), esp = Math.max(1, Math.round(ec)), tot = S_.length * lg + (S_.length - 1) * esp, x0 = Math.round(cx - tot / 2), y1 = Math.round(y0 + (n ? 7.4 : 5.6) * k); [...S_].forEach((d, j) => { for (let y = 0; y < ch; y++) for (let x = 0; x < lg; x++) if (CHM[d][Math.min(9, Math.floor((y + .5) / ec))][Math.min(6, Math.floor((x + .5) / lg * 7))] === '#') B.f(x0 + j * (lg + esp) + x, y1 + y, K(col)); }); }
  if (n) { const P_ = largeurEn(n, L57P) <= 15.4 * k ? L57P : { ...CH35, ...AL }, la = largeurEn(n, P_); if (la <= 18 * k) ecrisFin(B, n, Math.round(cx - la / 2), Math.round(y0 + 3 * k), 1, col, P_, 1); }
  if (!o.nu) B.contour('#161226'); return B;
}
/** les objets tenus ou posés : (échelle, options) => [tampon, x, y de l'origine] */
const OBJETS_F = {
  drapeau: (s, o) => { const B = new Buf(Math.ceil(20 * s), Math.ceil(36 * s)), x = 4 * s, y = B.h - 2, r = rampe(o.c || '#e0412f'), h = 31 * s; B.cap(x, y, x, y - h, .65 * s, .55 * s, '#fbf3dc'); B.cap(x + .3 * s, y, x + .3 * s, y - h, .28 * s, .22 * s, '#c9bfa0'); const v = o.v || 0; for (let i = 0; i < 12 * s * FIN; i++) { const a = i / (12 * s * FIN), dy = Math.sin(a * 5 + v * 2.1) * 1.1 * s * a, H = 8.6 * s * (1 - a * .12); for (let j = 0; j < H * FIN; j++) B.f(Math.round((x + .6 * s) * FIN + i), Math.round((y - h + dy) * FIN + j), ton(r, .62 + Math.cos(a * 5 + v * 2.1) * .34 - (j / (H * FIN)) * .16)); } B.disc(x, y - h - .8 * s, 1 * s, '#ffd23e'); B.contour('#161226'); return [B, x, y]; },
  tasse: s => { const B = new Buf(Math.ceil(9 * s) + 2, Math.ceil(7 * s) + 2), x = 1 + 3.4 * s, y = 1; B.ell(x + 3.4 * s, y + 2.6 * s, 1.7 * s, 1.6 * s, '#e6edf2'); B.ell(x + 3.4 * s, y + 2.6 * s, .8 * s, .8 * s, '#161226'); B.poly([[x - 3 * s, y + .6 * s], [x + 3 * s, y + .6 * s], [x + 2.2 * s, y + 5 * s], [x - 2.2 * s, y + 5 * s]], '#fffdf6'); B.poly([[x + .6 * s, y + .6 * s], [x + 3 * s, y + .6 * s], [x + 2.2 * s, y + 5 * s], [x + .4 * s, y + 5 * s]], '#d5dfe8'); B.rect(x - 2.6 * s, y + 2.2 * s, 5.2 * s, .9 * s, '#e0412f'); B.ell(x, y + .7 * s, 3 * s, .8 * s, '#8a5a2f'); B.contour('#161226'); return [B, x, y + 3 * s]; },
  soucoupe: s => { const B = new Buf(Math.ceil(13 * s) + 2, Math.ceil(4 * s) + 2), x = B.w / 2, y = 1 + 1.6 * s; B.ell(x, y, 5.6 * s, 1.4 * s, '#fffdf6'); B.ell(x, y + .3 * s, 3 * s, .7 * s, '#cbd6e0'); B.contour('#161226'); return [B, x, y]; },
  canne: s => { const B = new Buf(Math.ceil(30 * s), Math.ceil(26 * s)), x = 2 * s, y = B.h - 2 * s; let q = [x, y]; for (let i = 1; i <= 14; i++) { const u = i / 14, p = [x + u * 24 * s, y - Math.sin(u * 1.5) * 20 * s]; B.cap(q[0], q[1], p[0], p[1], (1 - u * .7) * .8 * s, (1 - u * .7) * .75 * s, i < 3 ? '#20202c' : i % 5 ? '#b0713a' : '#7a4a24'); q = p; } B.disc(x + 4 * s, y - 4.6 * s + 3 * s, 1.5 * s, '#c3ccd6'); B.contour('#161226'); return [B, x + 3 * s, y - 1.6 * s]; },
  parchemin: s => { const w = 62 * s, h = 17 * s, B = new Buf(Math.ceil(w) + 4, Math.ceil(h) + 4), cx = B.w / 2, r = rampe('#f0dfb0'); for (let Y = 2; Y < B.H - 2; Y++) for (let X = 6; X < B.W - 6; X++) { const a = X / B.W, b = Y / B.H, d = Math.sin(a * 9) * .6 * s * FIN; if (Y + d < 5 || Y + d > B.H - 6) continue; B.d[Y * B.W + X] = ton(r, .72 - .22 * Math.abs(a * 2 - 1) - .12 * Math.abs(b * 2 - 1) + (graineCase(X >> 2, Y >> 2) - .5) * .12); } for (const x of [2.6 * s, B.w - 2.6 * s]) { B.cap(x, 2, x, B.h - 2, 1.7 * s, 1.7 * s, '#b0713a'); B.cap(x - .5 * s, 3, x - .5 * s, B.h - 3, .6 * s, .6 * s, '#d99a5c'); } B.contour('#161226'); return [B, cx, B.h / 2]; },
  /** un plateau de balance, pendu à la main ; o.q : ce qu'il porte ('ballon' ou 'x') */
  plateau: (s, o) => { const B = new Buf(Math.ceil(20 * s), Math.ceil(27 * s)), cx = B.w / 2, y = B.h - 3.6 * s, or = rampe('#f2c14e', 'm'); for (const d of [-7.4, 0, 7.4]) B.seg(cx, 1.5, cx + d * s, y, '#c9a24a', 1, 1); B.ell(cx, y + .4 * s, 8.6 * s, 2.4 * s, or[1]); B.ell(cx, y, 8.6 * s, 1.5 * s, or[4]); B.ell(cx, y, 7 * s, .9 * s, or[2]); B.disc(cx, 1.6 * s, 1.2 * s, or[3]); if (o.q === 'ballon') dessineBallon(B, cx, y - 4.4 * s, 4.4 * s, .5); else { const r = rampe('#c98f4a'); for (let Y = 0; Y < 9 * s * FIN; Y++) for (let X = -5 * s * FIN; X <= 5 * s * FIN; X++) { const a = X / (5 * s * FIN), b = Y / (9 * s * FIN), l = b < .24 ? .42 : Math.min(1, .72 + b * .5); if (Math.abs(a) > l) continue; B.f(Math.round(cx * FIN + X), Math.round((y - 8.6 * s) * FIN + Y), b > .2 && b < .3 ? K('#e0412f') : ton(r, .72 - a * .34 - b * .2)); } { const c = Math.max(1, Math.round(s * .9)); ecrisFin(B, 'x', Math.round(cx * FIN - 2.5 * c), Math.round((y - 3.6 * s) * FIN - 2.5 * c), c, '#2b1a0c', { x: ['10001', '01010', '00100', '01010', '10001'] }); } } B.contour('#161226'); return [B, cx, 1.6 * s]; },
  /** un tapis volant ; v : le moment de la vague */
  tapis: (s, o) => { const w = 46 * s, B = new Buf(Math.ceil(w) + 4, Math.ceil(17 * s)), v = (o.v || 0) * 1.571, r = rampe('#b8283c'), r2 = rampe('#f2c14e'), r3 = rampe('#1f8a9c'); for (let X = 0; X < w * FIN; X++) { const a = X / (w * FIN), y0 = (6.4 + Math.sin(a * 7 + v) * 1.7) * s, ep = 5.4 * s; for (let Y = 0; Y < ep * FIN; Y++) { const b = Y / (ep * FIN), u = Math.abs(a - .5) * 2, bord = b < .16 || b > .84 || u > .9, los = Math.abs(((a * 9) % 1) - .5) * 2 + Math.abs(b - .5) * 2 < .62; B.f(X + 4, Math.round(y0 * FIN) + Y, b > .8 ? plusSombre('#8a1c2c', .1) : ton(bord ? r2 : los ? r3 : r, .74 - b * .3 + Math.cos(a * 7 + v) * .2)); } } for (const d of [0, 1]) { const y = (6.4 + Math.sin(d * 7 + v) * 1.7) * s; for (let i = 0; i < 4; i++) B.rect(d ? w + 1.5 : .5, y + i * 1.4 * s, 2, .7 * s, '#fff0c4'); } B.contour('#161226'); return [B, B.w / 2, 7.4 * s]; },
  tel: s => { const B = new Buf(Math.ceil(6 * s) + 2, Math.ceil(9 * s) + 2); B.rect(1, 1, 4.6 * s, 7.6 * s, '#20202c'); B.rect(1 + .6 * s, 1 + .8 * s, 3.4 * s, 5.8 * s, '#8fd0ee'); B.rect(1 + .6 * s, 1 + .8 * s, 3.4 * s, 1.6 * s, '#c8ecf8'); B.contour('#161226'); return [B, 1 + 2.3 * s, 1 + 6 * s]; },
  gourde: s => { const B = new Buf(Math.ceil(5 * s) + 2, Math.ceil(9 * s) + 2); B.rect(1 + .4 * s, 1 + 2 * s, 3.2 * s, 6 * s, '#4fb3e8'); B.rect(1 + .4 * s, 1 + 2 * s, 1 * s, 6 * s, '#a9dcf5'); B.rect(1 + 1.1 * s, 1, 1.8 * s, 2 * s, '#e0412f'); B.contour('#161226'); return [B, 1 + 2 * s, 1 + 5 * s]; },
  rouleau: (s, o) => { const B = new Buf(Math.ceil(17 * s), Math.ceil(6 * s)), r = rampe(o.c1), r2 = rampe(o.c2), cx = B.w / 2; for (let i = -7; i <= 7; i += .25) { const y = 2.6 * s - Math.cos(i / 7 * 1.4) * .9 * s; B.disc(cx + i * s, y, 1.5 * s, (a, b) => ton(Math.abs(i % 2.4) < .7 ? r2 : r, .6 - a * .2 - b * .5)); } B.contour('#161226'); return [B, cx, 2.6 * s]; },
  col: (s, o) => { const B = new Buf(Math.ceil(12 * s), Math.ceil(7 * s)), cx = B.w / 2, r = rampe(o.c); for (const d of [-1, 1]) B.poly([[cx + d * .5 * s, 5.4 * s], [cx + d * 3.7 * s, 4.2 * s], [cx + d * 4.3 * s, .8 * s], [cx + d * 2.1 * s, 2.6 * s]], (x, y) => r[(x - cx) * d > 3.2 * s ? 3 : 2]); B.contour('#161226'); return [B, cx, 4.4 * s]; },
  flash: s => { const B = new Buf(Math.ceil(22 * s), Math.ceil(22 * s)), c = B.w / 2; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, L = (i % 2 ? 5.6 : 10) * s, w = .26; B.poly([[c + Math.cos(a) * L, c + Math.sin(a) * L], [c + Math.cos(a + w * 2) * 2.4 * s, c + Math.sin(a + w * 2) * 2.4 * s], [c + Math.cos(a - w * 2) * 2.4 * s, c + Math.sin(a - w * 2) * 2.4 * s]], '#fffdf2'); } B.disc(c, c, 3.4 * s, '#ffffff'); return [B, c, c]; },
  etoile: (s, o) => { const B = new Buf(Math.ceil(7 * s) + 2, Math.ceil(7 * s) + 2), c = B.w / 2, P = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 1.3 : 3) * s; P.push([c + Math.cos(a) * r, c + Math.sin(a) * r]); } B.poly(P, o.c || '#ffd23e'); B.contour('#161226'); return [B, c, c]; },
  masqueheros: (s, o) => { const B = new Buf(Math.ceil(9 * s) + 2, Math.ceil(5 * s) + 2), cx = B.w / 2, cy = B.h / 2; B.ell(cx, cy, 4 * s, 1.9 * s, o.c); for (const d of [-1, 1]) B.ell(cx + d * 1.7 * s, cy, 1 * s, .7 * s, '#ffffff'); B.contour('#161226'); return [B, cx, cy]; },
  maillot: (s, o) => { const B = peintMaillot(o.t, o.nom, o.num, s * .92); return [B, B.w / 2, 1.4 * s]; },
  flocon: s => { const B = new Buf(7, 7), c = '#eaf6ff'; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + .5; B.seg(3.5 - Math.cos(a) * 2.8, 3.5 - Math.sin(a) * 2.8, 3.5 + Math.cos(a) * 2.8, 3.5 + Math.sin(a) * 2.8, c, 1, 1); } return [B, 3.5, 3.5]; },
  souffle: s => { const B = new Buf(Math.ceil(9 * s), Math.ceil(7 * s)), c = B.w / 2, y = B.h / 2; for (const [a, b, r] of [[-2, .6, 1.7], [0, -.5, 2.3], [2.2, .5, 1.6]]) B.disc(c + a * s, y + b * s, r * s, '#f4fbff'); return [B, c, y]; },
  grandcoeur: s => { const B = new Buf(Math.ceil(17 * s), Math.ceil(16 * s)), cx = B.w / 2, cy = B.h / 2, R = 6 * s, r = rampe('#e0412f', 'm'); for (let Y = 0; Y < B.H; Y++) for (let X = 0; X < B.W; X++) { const x = (X / FIN - cx) / R, y = -(Y / FIN - cy + .6 * s) / R; if ((x * x + y * y - 1) ** 3 - x * x * y * y * y < 0) B.d[Y * B.W + X] = Math.hypot(x + .42, y - .42) < .24 ? K('#ffd7cf') : tonB(r, .55 - x * .28 + y * .3); } B.contour('#161226'); return [B, cx, cy]; },
  baignoire: s => { const B = new Buf(Math.ceil(44 * s), Math.ceil(23 * s)), cx = B.w / 2, y1 = B.h - 1.5, h = 13 * s, r = rampe('#eef4f6'), or = rampe('#e0a43a', 'm'); for (const d of [-1, 1]) { B.ell(cx + d * 11 * s, y1 - 1.2 * s, 2.6 * s, 1.5 * s, or[2]); B.ell(cx + d * 11.6 * s, y1 - 2.6 * s, 1.4 * s, 1.5 * s, or[3]); }
    for (let j = 0; j < h * FIN; j++) { const t = j / (h * FIN), l = (17.6 - 6.6 * t ** 2.2) * s * FIN; for (let i = -l; i <= l; i++) { const u = i / l; B.f(Math.round(cx * FIN + i), Math.round((y1 - 1.4 * s - h) * FIN + j), t > .3 && t < .42 ? tonB(or, .7 - u * .35) : ton(r, .8 - u * .32 - t * .3 + (Math.abs(u + .5) < .07 ? .3 : 0))); } }
    const y = y1 - 1.4 * s - h; B.ell(cx, y, 18.8 * s, 2.5 * s, r[4]); B.ell(cx, y, 17 * s, 1.7 * s, '#4fb8cc'); for (const [a, b, q] of [[-13, .2, 2.4], [-9.4, -.8, 3], [-5, .4, 2.6], [0, .8, 2.8], [4.8, .3, 2.6], [9.2, -.7, 3.1], [13, .3, 2.3], [-11, -2.4, 1.6], [10.6, -2.8, 1.7]]) { B.disc(cx + a * s, y + b * s, q * s, '#ffffff'); B.disc(cx + a * s + .5 * s, y + b * s + .6 * s, q * .62 * s, '#dff1f7'); B.disc(cx + a * s - .5 * s, y + b * s - .5 * s, q * .4 * s, '#ffffff'); } B.contour('#161226'); return [B, cx, y1]; },
  cagoule: (s, o) => { const B = new Buf(Math.ceil(19 * s), Math.ceil(21 * s)), cx = B.w / 2, r = rampe(o.c1), r2 = rampe(o.c2); for (let Y = 0; Y < B.H; Y++) for (let X = 0; X < B.W; X++) { const a = (X + .5) / FIN / s - cx / s, b = (Y + .5) / FIN / s - 1, l = b < 6 ? 6.6 * Math.sqrt(Math.max(0, 1 - ((b - 6) / 6) ** 2)) : 6.6 + (b - 6) * .17; if (b < 0 || b > 17.4 + .5 * Math.sin(a * 1.3) || Math.abs(a) > l) continue; const pli = Math.sin(a * 1.5 + b * .16) * .16; B.d[Y * B.W + X] = b > 15.6 ? ton(r2, .55 - a * .05) : ton(r, .62 - a * .055 - b * .012 + pli); } B.contour('#161226'); return [B, cx, 8 * s]; },
  photo: (s, o) => { const w = 34, h = 40, B = new Buf(w + 4, h + 4); B.rect(2, 2, w, h, '#fffdf6'); const st = o.fond ? 0 : 1; B.degrade(4, 4, w - 4, h - 12, [[0, '#24407e'], [1, st ? '#e2a27e' : '#7ecb74']]); foule(B, 4, w, 16, 2, graine(4), { plein: 1, tenues: [o.j.tenue.c1, o.j.tenue.c2], idx: 1, exc: .5 }); const f = figure({ ...o.j, s: 1.5, pose: POSES.debout, humeur: 'content', large: 40, haut: 66 }), t = POSES.debout.tete, m = f.b.coupe(f.ox - 13, f.oy + t[1] * 1.5 - 13, 28, 30); B.colle(m, 5, 5); B.rect(2, h - 7, w, 9, '#fffdf6'); B.rect(0, h + 2, w + 4, 4, '#fffdf6'); B.contour('#161226'); return [B, B.w / 2, B.h / 2]; }
};

/* ---------- les célébrations : q = secondes depuis le but ----------
   p posture, dx dy déplacement (unités), ang rotation, dos, hum humeur, yeux, tour (tête), accs en plus, message sous le maillot,
   av / ap accessoires derrière / devant [nom, x, y, options], amis [{ i, p, dx... }], mots [texte, x, y, couleur, taille] */
const fete_ = (d, f, z = {}) => Object.assign(f, { d }, z);
const FETES = {
  saut: fete_(1.7, q => ({ p: pasDe(q, .16, ['joie', 'joie2']), dy: -Math.abs(Math.sin(q * 9)) * 5.4 })),
  glissade: fete_(1.7, q => ({ p: q < .22 ? 'joie2' : 'glisse', dx: 24 * sortie(borne01((q - .22) / 1)) - 6, herbe: q > .22 && q < .9 }), { boucle: 2 }),
  avion: fete_(1.7, q => ({ p: pasDe(q, .17, ['avion1', 'avion2']), dx: Math.sin(q * 3.1) * 13, dy: -Math.abs(Math.sin(q * 18.5)) * 1.2, tour: Math.cos(q * 3.1) * .7 })),
  salto: fete_(1.8, q => { const c = q % 1.7; if (c < .14) return { p: 'danse3' }; const t = borne01((c - .14) / .66); return t < 1 ? { p: t < .16 || t > .88 ? 'joie' : 'boule', dy: -Math.sin(Math.PI * t) * 25, ang: -6.283 * doux(t) } : { p: 'joie2', dy: c < .95 ? 1 : 0 }; }),
  silence: fete_(1.7, q => ({ p: 'silence', dx: Math.sin(q * 2.4) * .8, hum: 'fier' })),
  oreille: fete_(1.7, q => ({ p: 'oreille', dx: Math.sin(q * 3) * 1.6, tour: -.6 })),
  muscles: fete_(1.7, q => ({ p: pasDe(q, .28, ['muscles', 'muscles2']) })),
  patron: fete_(1.7, q => ({ p: 'bras', dy: Math.abs(Math.sin(q * 3.4)) * .7, hum: 'fier' })),
  danse: fete_(1.8, q => ({ p: pasDe(q, .15, ['danse1', 'danse3', 'danse2', 'danse3']) })),
  robot: fete_(2.2, q => { const c = Math.floor(q / .24) % 6; return { p: ['robot1', 'robot2', 'robot1', 'robot2', 'debout', 'robot2'][c], tour: [0, 0, 1, 1, 0, -1][c], hum: '' }; }),
  freestyle: fete_(1.8, q => ({ p: pasDe(q, .19, ['micro1', 'micro2']) })),
  dj: fete_(1.8, q => ({ p: pasDe(q, .17, ['dj1', 'dj2']) })),
  coeur: fete_(1.8, q => ({ p: 'coeur', dy: Math.abs(Math.sin(q * 5)) * .9, coeurs: 1 })),

  // ---- celles des grands joueurs ----
  siu: fete_(2.7, q => suiteDe(q, [
    [.42, (u, t) => ({ p: pasDe(u, .09, ['course1', 'course2']), dx: -22 + 22 * t, dy: -Math.abs(Math.sin(u * 17)) * 1.4, tour: .8 })],
    [1.04, (u, t) => ({ p: 'tendu', dy: -Math.sin(Math.PI * t) * 26, dos: t > .24 && t < .76, tour: t < .24 ? -1 : t > .76 ? 1 : 0 })],
    [1.14, () => ({ p: 'siu', dy: 1.6, hum: 'crie' })],
    [9, u => ({ p: 'siu', hum: 'crie', poussiere: u < .3 ? u / .3 : 0, mots: [['SIUUU' + 'U'.repeat(Math.min(5, Math.floor(u * 7))), 0, -64, '#ffd23e', 3]], secoue: u < .16 })]]), { boucle: 3 }),
  maillot: fete_(2.7, q => suiteDe(q, [
    [.34, (u, t) => ({ p: 'souleve', nu: 1, dy: -t })],
    [.6, (u, t) => ({ p: 'montre', nu: 1, ap: [['maillot', 0, -44 - 12 * t]] })],
    [.86, (u, t) => ({ p: 'montre', nu: 1, ap: [['maillot', 0, -56]] })],
    [9, u => ({ p: 'montre2', nu: 1, hum: 'fier', dy: -Math.min(1.4, u * 9), ap: [['maillot', 0, -39.4 + Math.sin(u * 3) * .4]], flashs: u })]])),
  mbappe: fete_(2, q => suiteDe(q, [
    [.3, (u, t) => ({ p: pasDe(u, .09, ['course1', 'course2']), dx: -14 + 14 * t, tour: .6 })],
    [.44, () => ({ p: 'danse3', dy: 1.4 })],
    [9, u => ({ p: 'bras', hum: 'fier', dy: u < .14 ? -2 * Math.sin(u / .14 * 3.14) : 0, tour: u > .9 ? .8 : 0 })]])),
  zen: fete_(2.6, q => { const u = Math.max(0, q - .4), m = sortie(entre(q, .5, 1.5)) * 5 + Math.sin(u * 2.4) * .8 * entre(q, .9, 1.6); return q < .3 ? { p: 'joie2', dy: 0 } : { p: 'assis', yeux: 'clos', hum: '', dy: -Math.max(0, m), aura: entre(q, .5, 1.2), petiteOmbre: m > 1 }; }),
  why: fete_(2.6, q => q < .36 ? { p: 'souleve', hum: '' } : { p: 'souleve', hum: '', uni: 1, message: ['WHY', 'ALWAYS', 'ME?'], ap: [['rouleau', 0, -37.4]], dx: Math.sin(q * 2) * .4, tour: q > 1.5 ? -.7 : 0 }),
  henry: fete_(2.1, q => suiteDe(q, [[.24, (u, t) => ({ p: pasDe(u, .08, ['course1', 'course2']), dx: -30 + 10 * t, tour: .8 })], [9, u => ({ p: 'poings', dx: -20 + 32 * sortie(borne01(u / 1.1)), herbe: u < .9, hum: 'crie', dy: 0 })]]), { boucle: 2.4 }),
  takel: fete_(2.4, q => ({ p: pasDe(q, .2, ['el1', 'el2']), dy: -Math.abs(Math.sin(q * 15.7)) * 1.6, hum: 'langue' })),
  dentiste: fete_(3, q => suiteDe(q, [
    [.5, (u, t) => ({ p: 'fierte', ang: -1.5 * doux(t), dy: 18 * t, dx: 8 * t, hum: 'crie', amis: [{ i: 0, p: pasDe(u, .09, ['lat1', 'lat2']), dx: -52 + 18 * t, tour: 1, derriere: 1 }] })],
    [9, u => ({ p: 'fierte', ang: -1.5, dy: 18 + Math.abs(Math.sin(u * 14)) * .4, dx: 8, hum: 'crie', yeux: u > .5 ? 'clos' : '', plat: 1, amis: [{ i: 0, p: 'epaule', dx: -34, dy: -Math.abs(Math.sin(u * 7)) * .8, tour: 1, hum: 'content', derriere: 1 }], av: [['gourde', -23, -53]], eau: [-21.5, -38, -22.6, -6, u] })]])),
  cantona: fete_(3, q => { const a = q < .5 ? 2 : q < 1.05 ? -1 : q < 1.6 ? -.4 : q < 2 ? 0 : .6; return { p: 'fierte', dos: q < .5, tour: a === 2 ? 0 : a, hum: q > 2.2 ? 'fier' : '', ap: q < .5 ? [] : [['col', 0, -38.6]] }; }),
  corner: fete_(2.6, q => ({ p: pasDe(q, .2, ['hanche1', 'hanche2']), dx: -4, dy: -Math.abs(Math.sin(q * 15.7)) * .9, av: [['drapeau', 12, 0]] })),
  yoga: fete_(2.6, q => q < .4 ? { p: 'debout', hum: '' } : { p: 'arbre', yeux: 'clos', hum: '', dx: Math.sin(q * 3) * .5 }),
  tempe: fete_(2.1, q => ({ p: 'tempe', hum: 'fier', dy: Math.abs(Math.sin(q * 5)) < .12 ? .5 : 0, tour: q > .9 ? .5 : 0 })),
  froid: fete_(2.6, q => ({ p: pasDe(q, .13, ['froid1', 'froid2']), hum: 'fier', dx: tremble(q, .8), glace: q })),
  dybala: fete_(2.2, q => q < .3 ? { p: 'debout' } : { p: 'mainvisage', accs: [{ id: 'maindevant' }], hum: '', tour: q > 1.2 ? -.5 : 0 }),
  roue: fete_(2.9, q => suiteDe(q, [
    [.66, (u, t) => ({ p: 'etoile', ang: 6.283 * t, dx: -30 + 24 * t, dy: 3 * Math.sin(Math.PI * t) })],
    [1.16, (u, t) => ({ p: 'boule', ang: 6.283 * t, dx: -6 + 12 * t, dy: 8 * Math.sin(Math.PI * t) })],
    [9, u => ({ p: pasDe(u, .13, ['pistolets', 'pistolets2']), dx: 6, hum: 'content', tour: Math.sin(u * 5) > 0 ? .8 : -.8, etincelles: u })]]), { boucle: 3.1 }),
  adebayor: fete_(2.6, q => suiteDe(q, [
    [1.15, (u, t) => ({ p: pasDe(u, .085, ['avion1', 'avion2']), dx: -26 + 26 * t, dy: -Math.abs(Math.sin(u * 18)) * 1.5, vent: 1, tour: 1, hum: 'crie' })],
    [9, u => ({ p: 'glisse', dx: 20 * sortie(borne01(u / .8)), herbe: u < .7, hum: 'crie' })]]), { boucle: 2.8 }),
  ko: fete_(2.9, q => suiteDe(q, [
    [1.1, u => ({ p: pasDe(u, .14, ['boxe1', 'boxe2']), dx: Math.sin(u * 9) * 2, dy: -Math.abs(Math.sin(u * 11)) * 1.4, hum: '' })],
    [1.5, (u, t) => ({ p: 'etoile', ang: 1.5 * t * t, dx: -6 * t, dy: 17 * t * t, hum: 'crie' })],
    [9, u => ({ p: 'fierte', ang: 1.5, dx: -6, dy: 18, yeux: 'clos', hum: '', plat: 1, ko: u, mots: u > .25 ? [['KO !', 0, -34, '#ff7a5c', 3]] : [] })]]), { boucle: 3.2 }),
  selfie: fete_(2.8, q => ({ p: 'selfie', tour: .7, hum: q > .3 ? 'content' : '', ap: [['tel', 18.4, -49]], flash: q > .95 && q < 1.1 ? 1 - (q - .95) / .15 : 0, photo: q > 1.15 ? sortie(entre(q, 1.15, 1.5)) : 0, dx: 8 * doux(entre(q, 1.05, 1.4)) })),
  brasleve: fete_(2, q => ({ p: pasDe(q, .15, ['leve1', 'leve2']), dx: Math.sin(q * 2.2) * 12, dy: -Math.abs(Math.sin(q * 20)) * .8, tour: Math.cos(q * 2.2) * .7 })),
  bebe: fete_(2.6, q => { const p = pasDe(q, .26, ['berce1', 'berce2']); const g = p === 'berce1' ? -1 : 1; return { p, hum: 'content', dx: g * 1.6, bebe: [g * 2.6, -30 + Math.abs(Math.sin(q * 12)) * .6], amis: [{ i: 0, p, dx: g * 1.6 - 22, derriere: 1 }, { i: 1, p, dx: g * 1.6 + 22, derriere: 1 }] }; }),
  panthere: fete_(2.6, q => ({ p: pasDe(q, .3, ['fauve1', 'fauve2']), dx: Math.sin(q * 5.2) * 3, dy: 1, hum: 'crie', plat: .8, griffes: q })),
  samba: fete_(2.3, q => ({ p: pasDe(q, .13, ['samba1', 'samba3', 'samba2', 'samba4']), dx: Math.sin(q * 6) * 2 })),
  banc: fete_(2.5, q => suiteDe(q, [
    [.8, (u, t) => ({ p: pasDe(u, .09, ['lat1', 'lat2']), dx: -34 + 26 * t, tour: 1, hum: 'crie', amis: [{ i: 0, p: 'joie2', dx: 13, tour: -1 }] })],
    [9, u => { const y = -Math.abs(Math.sin(u * 9)) * 4.4; return { p: 'epaule', dx: -8, dy: y, hum: 'crie', amis: [{ i: 0, p: 'epauleG', dx: 11, dy: y, hum: 'crie', derriere: 1 }] }; }]])),
  dimaria: fete_(2.1, q => ({ p: 'coeurhaut', dx: Math.sin(q * 2.4) * 5, dy: Math.abs(Math.sin(q * 5)) * .9, ap: [['grandcoeur', 0, -65 - Math.abs(Math.sin(q * 5)) * 1.6]] })),
  james: fete_(2.6, q => { const p = pasDe(q, .24, ['rame1', 'samba3', 'rame2', 'samba4']), dx = Math.sin(q * 6.5) * 3; return { p, dx, amis: [{ i: 0, p, dx: dx - 21, derriere: 1 }, { i: 1, p, dx: dx + 21, derriere: 1 }] }; }),
  photo: fete_(2.2, q => { const c = q % .9; return { p: 'cadre', yeux: 'clin', hum: 'content', flash: c > .5 && c < .62 ? .55 * (1 - (c - .5) / .12) : 0, ap: c > .5 && c < .66 ? [['flash', 0, -47]] : [], mots: c > .5 ? [['CLIC', 16, -58, '#fffdf2', 2]] : [] }; }),
  heros: fete_(2.6, q => q < .4 ? { p: 'debout', ap: [['masqueheros', 9.4, -22]] } : q < .75 ? { p: 'decu', hum: '', accs: [{ id: 'heros' }] } : { p: q < 1.5 ? 'hanches' : 'leve1', accs: [{ id: 'heros' }], hum: 'fier', cape: q, dy: q > 1.5 ? -6 - Math.sin(q * 5) * 1.5 : 0 }),
  arc: fete_(2.4, q => { const c = q % 1.3; return c < .8 ? { p: 'arc1', tour: -1, hum: 'fier', arc: entre(c, .1, .6) } : { p: 'arc2', tour: -1, hum: 'content', fleche: (c - .8) / .5 }; }),
  baiser: fete_(2.5, q => q < .7 ? { p: 'bisou1', yeux: 'clos', hum: 'bisou' } : q < 1.4 ? { p: 'bisou2', yeux: 'clos', hum: 'bisou' } : { p: 'bisou3', hum: 'content', tour: .5, dx: Math.sin(q * 3) * 1 }),
  drogba: fete_(2.2, q => suiteDe(q, [[.2, (u, t) => ({ p: 'avion1', dx: -34 + 10 * t, tour: 1 })], [9, u => ({ p: 'glisse', dx: -24 + 40 * sortie(borne01(u / 1.2)), herbe: u < 1, hum: 'crie', yeux: u > 1 ? 'clos' : '' })]]), { boucle: 2.4 }),
  kaka: fete_(2.6, q => q < .3 ? { p: 'joie2' } : { p: 'genouxciel', uni: 1, message: ['I', 'BELONG', 'TO', 'JESUS'], yeux: 'clos', hum: '', aura: .5 }),
  mdemira: fete_(2.4, q => q < .7 ? { p: 'bisou1', hum: '' } : { p: 'mdoigts', hum: 'content', mots: [['M', 0, -60, '#ff9ec2', 4]], coeurs: q > 1.2 }),
  sourd: fete_(2.2, q => ({ p: 'bouches', yeux: 'clos', hum: 'fier', dx: Math.sin(q * 8) * .5 })),
  bling: fete_(2.4, q => ({ p: pasDe(q, .23, ['bling1', 'bling2']), dy: -Math.abs(Math.sin(q * 13.6)) * 1, hum: 'content', note: q })),
  giroud: fete_(2.2, q => ({ p: 'ciel', yeux: 'clos', hum: 'content', dy: Math.abs(Math.sin(q * 3)) * .6 })),
  chiesa: fete_(2.3, q => suiteDe(q, [[.18, (u, t) => ({ p: 'course1', dx: -36 + 8 * t, tour: 1 })], [1.1, (u, t) => ({ p: 'poings', dx: -28 + 36 * sortie(t), herbe: t < .8, hum: 'crie' })], [9, u => ({ p: 'poing', dx: 8, dy: -Math.max(0, Math.sin(u * 9)) * 7 * Math.exp(-u * 1.4), hum: 'crie' })]]), { boucle: 2.6 }),
  vini: fete_(2.5, q => ({ p: pasDe(q, .16, ['samba4', 'hanche1', 'samba3', 'hanche2']), dx: -5 + Math.sin(q * 5) * 2, hum: 'content', av: [['drapeau', 13, 0]] })),
  tardelli: fete_(2.5, q => suiteDe(q, [
    [1.5, (u, t) => ({ p: pasDe(u, .1, ['cri1', 'cri2']), dx: -30 + 40 * t, dy: -Math.abs(Math.sin(u * 15.7)) * 1.6, tour: Math.sin(u * 9) > 0 ? 1 : -1, hum: 'crie', yeux: 'clos', vent: 1, mots: u > .3 ? [['GOL !', 0, -60, '#8fd0ee', u % .5 < .25 ? 3 : 2]] : [] })],
    [9, u => ({ p: pasDe(u, .15, ['cri1', 'cri2']), dx: 10, tour: Math.sin(u * 8) > 0 ? .5 : -.5, hum: 'crie', yeux: 'clos', dy: Math.abs(Math.sin(u * 8)) * .6, mots: [['GOL !', 0, -60, '#8fd0ee', 3]] })]]), { boucle: 2.9 }),
  plongeon: fete_(2.2, q => suiteDe(q, [
    [.4, (u, t) => ({ p: pasDe(u, .085, ['course1', 'course2']), dx: -50 + 14 * t, tour: 1, hum: 'content' })],
    [.76, (u, t) => ({ p: 'montre', ang: 1.4 * doux(t), dx: -36 + 6 * t, dy: -13 * Math.sin(Math.PI * t) + 17 * t * t, hum: 'content' })],
    [9, u => ({ p: 'montre', ang: 1.5, dx: -30 + 18 * sortie(borne01(u / .9)), dy: 15.4, plat: 1, herbe: u < .7, hum: 'content' })]]), { boucle: 2.6 }),
  ravanelli: fete_(2.3, q => { const p = pasDe(q, .11, ['rava1', 'rava2']); return { p, nu: 1, sous: 1, dx: Math.sin(q * 2.6) * 18, dy: -Math.abs(Math.sin(q * 14.3)) * 1.5, ap: [['cagoule', 0, -46 + Math.abs(Math.sin(q * 14.3)) * .5]] }; }),
  eureka: fete_(3.3, q => { const accs = [{ id: 'bain', c: '#1f9a9a', c2: '#fffdf2' }], bain = r => ({ nu: 1, accs, ...r }); return suiteDe(q, [
    [1.05, u => bain({ p: 'baigne', hum: u > .7 ? 'crie' : 'content', yeux: u < .6 ? 'clos' : '', ap: [['baignoire', 0, 0]], vapeur: u, mots: u > .7 ? [['!', 13, -40, '#ffd23e', 3]] : [] })],
    [1.55, (u, t) => { const dx = 20 * t, dy = -Math.sin(Math.PI * t) * 24; return bain({ p: 'joie2', dx, dy, hum: 'crie', av: [['baignoire', -dx, -dy]], gouttes: u * 2 }); }],
    [9, u => { const dx = 20 + Math.sin(u * 2.2) * 4; return bain({ p: pasDe(u, .15, ['leve1', 'leve2']), dx, dy: -Math.abs(Math.sin(u * 20)) * 1, hum: 'crie', av: [['baignoire', -dx, 0]], gouttes: u < .3 ? 1 + u : undefined, mots: [['EUREKA !', -10, -58, '#7ff0e0', 3]] }); }]]); }, { boucle: 3.8 }),
  glissebras: fete_(2.2, q => suiteDe(q, [[.2, (u, t) => ({ p: 'course2', dx: -34 + 10 * t, tour: 1 })], [9, u => ({ p: u < .5 ? 'glisse' : 'genouxbras', dx: -24 + 34 * sortie(borne01(u / 1)), herbe: u < .8, hum: 'fier' })]]), { boucle: 2.4 })
};

Object.assign(FETES, { // avec le chapitre 4
  dab: fete_(2, q => { const c = q % 1.1, g = Math.floor(q / 1.1) % 2; return c < .16 ? { p: 'danse3', dy: 1 } : { p: g ? 'dabG' : 'dab', dy: c < .3 ? -1.8 * Math.sin((c - .16) / .14 * 3.14) : 0, dx: (g ? 1 : -1) * Math.min(3, (c - .16) * 40), yeux: 'clos', hum: 'fier', tour: g ? .8 : -.8 }; }),
  viking: fete_(3.2, q => { const B = [.75, 1.6, 2.3, 2.85, 3.25, 3.55, 3.8], i = B.findIndex(b => q < b + .16), b = i < 0 ? 0 : B[i], u = i < 0 ? 1 : q - b, tape = u > -.09, p = tape ? 'clap2' : 'clap1', hou = u > -.02; return { p, dy: tape ? 1 : 0, hum: hou ? 'crie' : 'fier', secoue: hou && u < .06, mots: hou ? [['HOU !', 0, -68, '#8fd0ee', 3]] : [], amis: [{ i: 0, p, dx: -31, dy: tape ? 1 : 0, hum: hou ? 'crie' : '', derriere: 1 }, { i: 1, p, dx: 31, dy: tape ? 1 : 0, hum: hou ? 'crie' : '', derriere: 1 }] }; }, { boucle: 3.6 }),
  the: fete_(2.6, q => { const m = doux(entre(q, .45, .85)), bu = q > .85 && q < 1.75, haut = q > .62 && q < 1.85; return { p: haut ? 'the2' : 'the1', yeux: bu ? 'clos' : '', hum: bu ? '' : 'fier', tour: q > 1.85 ? -.6 : 0, ap: [['soucoupe', .4, -26.4], ['tasse', haut ? 3.2 : lerpF(.6, 2.6, m), haut ? -40.2 : lerpF(-29, -33, m)]], vapeur: q < .7 || q > 1.8 ? q : undefined, mots: q > 1.9 ? [['MMH !', 17, -56, '#ffd9a0', 2]] : [] }; }),
  saumon: fete_(3.4, q => suiteDe(q, [
    [.45, (u, t) => ({ p: t < .5 ? 'peche2' : 'peche1', dx: -22, hum: 'fier', ap: [['canne', 5, -31]], amis: [{ i: 0, p: 'etire', ang: -1.6, dx: 92, dy: 16, hum: '', derriere: 1 }] })],
    [2, (u, t) => { const tire = Math.floor(u / .26) % 2, x = 50 - 34 * t, h = Math.abs(Math.sin(u * 11)) * 9; return { p: tire ? 'peche2' : 'peche1', dx: -22, hum: tire ? 'crie' : 'fier', ap: [['canne', tire ? 2 : 5, tire ? -34 : -31]], fil: [tire ? 25 : 28, tire ? -54 : -51, x, -5 - h], amis: [{ i: 0, p: 'etire', ang: -1.6 + (tire ? .2 : -.2), dx: x + 41, dy: 16 - h, hum: 'crie' }], mots: u > .5 && u < 1.1 ? [['IL MORD !', 14, -66, '#8fe0d8', 2]] : [] }; }],
    [9, u => { const h = Math.abs(Math.sin(u * 13)) * 1.2; return { p: 'tient', dx: -13, hum: 'content', amis: [{ i: 1, p: 'tient', dx: 15, hum: 'content', derriere: 1 }, { i: 0, p: 'etire', ang: -1.6, dx: 11, dy: -7 - h, hum: '', yeux: 'clos' }], flash: u > .5 && u < .66 ? 1 - (u - .5) / .16 : 0, mots: u > .66 ? [['QUELLE PRISE !', 0, -64, '#8fe0d8', 2]] : [] }; }]]), { boucle: 4 }),
  code: fete_(3.2, q => { const V = 'VAINQUEUR', C = 'YDLQTXHXU', k = Math.max(0, Math.min(9, Math.floor((q - .55) / .17))), fini = k === 9; return { p: 'montre', hum: fini ? 'crie' : 'fier', dy: fini ? -Math.abs(Math.sin((q - 2.08) * 8)) * 2 : 0, aura: fini ? .8 : 0, ap: [['parchemin', 0, -60]], mots: [[V.slice(0, k) + C.slice(k), 0, -60, fini ? '#ffd23e' : '#fffdf2', 2, 1]] }; }, { boucle: 3.8 })
});
Object.assign(FETES, { // avec le chapitre 5
  balance: fete_(3.1, q => { const P = q < .35 ? 0 : q < .85 ? 1 : q < 1.3 ? -1 : q < 1.6 ? 1 : q < 1.85 ? -1 : 0, p = P > 0 ? 'pese1' : P < 0 ? 'pese2' : 'pese0', A = POSES[p], fini = q > 1.85; return { p, hum: fini ? 'content' : '', tour: P * -.5, aura: fini ? .7 : 0, dy: fini ? -Math.abs(Math.sin((q - 1.85) * 7)) * .8 : 0, ap: [['plateau', A.mG[0], A.mG[1] + 1, { q: 'x', v: 1 }], ['plateau', A.mD[0], A.mD[1] + 1, { q: 'ballon', v: 2 }]], mots: fini ? [['x = BUT !', 0, -60, '#ffd23e', 3]] : [] }; }, { boucle: 3.6 }),
  saltos: fete_(3.2, q => { const D = .36, n = Math.floor((q - .25) / D), t = ((q - .25) % D) / D; return q < .25 ? { p: 'danse3', dx: 44 } : n < 6 ? { p: t < .2 ? 'montre' : t > .84 ? 'joie' : 'boule', ang: -6.283 * t, dy: 6 - Math.sin(Math.PI * t) * 21, dx: 44 - (n + doux(t)) * 14.4, hum: 'content', mots: [[String(n + 1), 0, -74, '#ffd23e', 4]] } : { p: pasDe(q, .2, ['siu', 'joie2']), dx: -43, hum: 'crie', poussiere: q < 2.7 ? (q - 2.41) / .3 : 0, mots: [['6 !', 0, -58, '#ffd23e', 4]] }; }, { boucle: 3.8 }),
  moonwalk: fete_(2.9, q => suiteDe(q, [
    [1.75, u => { const n = Math.floor(u / .25), t = (u % .25) / .25; return { p: n % 2 ? 'lune2' : 'lune1', tour: -1, hum: 'fier', dx: -30 + (n + doux(Math.min(1, t * 1.25))) * 9.4, dy: 0, poussiere: t < .5 ? t * 1.4 : 0 }; }],
    [2.2, (u, t) => { const k = Math.floor(t * 6) % 4; return { p: 'arbre', dos: k === 2, tour: k === 1 ? 1 : k === 3 ? -1 : 0, hum: 'fier', dx: 35, dy: -1 }; }],
    [9, u => ({ p: 'tendu', dx: 35, dy: -1.4, hum: 'fier', tour: -.5, etincelles: u })]]), { boucle: 3.3 }),
  chenille: fete_(3, q => { const g = Math.sin(q * 1.5) * 13, pas = (d, L) => pasDe(q + d, .2, L), saut = d => -Math.abs(Math.sin((q + d) * 15.7)) * 2.4; return { p: pas(0, ['rava1', 'rava2']), dx: 24 + g, dy: saut(0), hum: 'crie', tour: .8, amis: [{ i: 0, p: pas(.1, ['file1', 'file2']), dx: g - 3, dy: saut(.1), hum: 'content', tour: 1, derriere: 1 }, { i: 1, p: pas(.2, ['file2', 'file1']), dx: g - 30, dy: saut(.2), hum: 'content', tour: 1, derriere: 1 }], mots: Math.floor(q / .8) % 2 ? [['ALLEZ !', 0, -62, '#8fe0d8', 2]] : [] }; }, { boucle: 4.2 }),
  tapis: fete_(3.4, q => { const h = doux(entre(q, .5, 1.3)) * 25, u = Math.max(0, q - 1), dx = Math.sin(u * 1.9) * 30 * entre(q, 1, 1.5), v = Math.floor(q * 8) % 4, dy = -h + Math.sin(u * 3.8) * 3.4; return { p: q > 1.9 && q < 2.7 ? 'assis' : 'assis', dx, dy: dy + 1, hum: q > 1 ? 'content' : 'fier', yeux: q < .5 ? 'clos' : '', tour: Math.cos(u * 1.9) > 0 ? .6 : -.6, petiteOmbre: h > 3, aura: entre(q, .4, 1) * .7, av: [['tapis', 0, 1.2, { v }]], etincelles: q > 1 ? q : undefined, mots: q > 1.4 && q < 2.8 ? [['WAOUH !', 0, -46, '#7ff0e0', 2]] : [] }; }, { boucle: 4.4 })
});
/** les bruitages d'une célébration : [[à quel moment, quel son]] */
for (const [k, L] of Object.entries({ siu: [[1.1, 'siu']], photo: [[.5, 'flash'], [1.4, 'flash']], selfie: [[.95, 'flash']], ko: [[.14, 'passe'], [.42, 'passe'], [.7, 'passe'], [1.45, 'contre']], henry: [[.24, 'glisse']], drogba: [[.2, 'glisse']], chiesa: [[.18, 'glisse']], glissebras: [[.2, 'glisse']], adebayor: [[1.15, 'glisse']], arc: [[.8, 'crochet']], roue: [[1.3, 'passe'], [1.56, 'passe'], [1.82, 'passe']], plongeon: [[.72, 'glisse']], eureka: [[.7, 'ouvre'], [1.08, 'glisse']], heros: [[.75, 'ouvre']], zen: [[.5, 'ok']], dab: [[.16, 'crochet'], [1.26, 'crochet']], viking: [[.66, 'contre'], [1.51, 'contre'], [2.21, 'contre'], [2.76, 'contre']], saumon: [[.5, 'crochet'], [2.5, 'flash']], the: [[2, 'ok']], code: [[.56, 'tic'], [.9, 'tic'], [1.24, 'tic'], [1.58, 'tic'], [2.09, 'ok']], balance: [[.35, 'tic'], [.85, 'tic'], [1.3, 'tic'], [1.86, 'ok']], saltos: [[.3, 'elan'], [.66, 'passe'], [1.02, 'passe'], [1.38, 'passe'], [1.74, 'passe'], [2.1, 'passe'], [2.42, 'contre']], moonwalk: [[.02, 'glisse'], [1.76, 'crochet'], [2.2, 'ok']], tapis: [[.5, 'ouvre']] })) FETES[k].sons = L;

/* ---------- le dessin d'une célébration ---------- */
/** o : { g toile, x, y pieds, s échelle, j joueur, amis [options des coéquipiers], im(cle, options) => image, prop(cle, fabrique) => image, W largeur visible } */
function dessineFete(r, q, o) {
  const { g, s, j } = o, X = o.x + (r.dx || 0) * s, Y = o.y + (r.dy || 0) * s, F = FIN;
  const pose1 = z => { const a = z.ang ? Math.round(z.ang * 5) / 5 : 0, P = typeof z.p === 'string' ? POSES[z.p] : z.p; return [a ? tournePose(P, a) : P, z.p + (a ? 'a' + a : '')]; };
  const c1 = j.tenue.c1, c2 = j.tenue.c2, fade = c => lumi(c) > .82 || lumi(c) < .13, vif = !fade(c1) ? c1 : !fade(c2) ? c2 : '#e0412f';
  const colle = (c, x, y) => g.drawImage(c, Math.round(x * F), Math.round(y * F));
  const ombre = (x, y, w) => { g.globalAlpha = .3; g.fillStyle = '#0e1a22'; g.beginPath(); g.ellipse(x * F, y * F, w * s * F, w * .27 * s * F, 0, 0, 6.3); g.fill(); g.globalAlpha = 1; };
  const perso = (z, base, cle) => { const [pose, n] = pose1(z), t = Math.round((z.tour || 0) * 2) / 2, f = o.im(cle + n + (z.dos ? 'd' : '') + (z.hum ?? 'content') + (z.yeux || '') + t + (z.nu ? 'n' : '') + (z.sous ? 's' : '') + (z.uni ? 'u' : '') + (z.message ? 'm' : '') + (z.accs ? z.accs.map(a => a.id).join() : ''), { ...base, pose, dos: !!z.dos, humeur: z.hum ?? 'content', yeux: z.yeux, tour: t, ...(z.nu || z.uni ? { tenue: { ...base.tenue, c1: z.sous && lumi(c1) > .6 ? '#3a4661' : '#fbfbf4', c2: z.sous && lumi(c1) > .6 ? '#2a344c' : '#e6e6dc', c3: '#d9d9cc', m: 'uni', manche: z.sous && lumi(c1) > .6 ? '#3a4661' : '#fbfbf4', toge: 0, sponsor: false, ecusson: false, num: '#1a2233', long: 0 }, toge: 0, brassard: null } : {}), message: z.message, accs: [...(base.accs || []), ...(z.accs || []).map(a => ({ ...a, c: a.c || (a.id === 'maindevant' ? PEAUX[base.peau] || base.peau : vif), c2: a.c2 || '#ffd23e' }))], large: a_(z) ? 110 : 84, haut: a_(z) ? 96 : 84 }); return f; };
  const a_ = z => !!z.ang || z.p === 'etoile';
  const prop = (n, z = {}) => o.prop(n + s + (z.v || 0) + (z.c || ''), () => { const [b, ox, oy] = OBJETS_F[n](s, z); return { c: b.toile(), ox, oy }; });
  const pose = (n, x, y, z) => { const p = prop(n, { c1: j.tenue.c1, c2: j.tenue.c2, t: j.tenue, nom: j.nom, num: j.num, j, c: n === 'drapeau' || n === 'masqueheros' ? vif : n === 'col' ? j.tenue.c3 || c1 : undefined, v: n === 'drapeau' ? Math.floor(q * 7) % 3 : 0, ...z }); colle(p.c, X + x * s - p.ox, Y + y * s - p.oy); };
  if (r.aura) { const R = 26 * s * F, G = g.createRadialGradient(X * F, (Y - 20 * s) * F, 2, X * F, (Y - 20 * s) * F, R); G.addColorStop(0, `rgba(255,240,170,${.55 * r.aura})`); G.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = G; g.fillRect(X * F - R, (Y - 20 * s) * F - R, R * 2, R * 2); }
  if (r.vent) { g.fillStyle = '#ffffff'; g.globalAlpha = .6; for (let i = 0; i < 9; i++) { const a = (q * 5 + i * .37) % 1; g.fillRect(Math.round((X - (14 + a * 46) * s) * F), Math.round((o.y - (4 + (i * 17) % 44) * s) * F), Math.round((6 + (i % 3) * 3) * s * F), 2); } g.globalAlpha = 1; }
  const amis = r.amis || []; const ami = z => { const A = (o.amis || [])[z.i % Math.max(1, (o.amis || []).length)] || { peau: 3, coiffe: { s: 'court', c: '#23191a' }, num: 9 }, x = o.x + (z.dx || 0) * s, y = o.y + (z.dy || 0) * s, f = perso(z, { ...A, tenue: { ...j.tenue, toge: 0 } }, 'ami' + z.i); ombre(x, o.y, 11); colle(f.c, x - f.ox, y - f.oy); };
  for (const z of amis) if (z.derriere) ami(z);
  for (const p of r.av || []) { if (p[0] === 'drapeau') ombre(X + p[1] * s, o.y, 3); pose(...p); }
  const w = r.plat ? 21 * r.plat : r.dy < -8 || r.petiteOmbre ? 8 : 12.5; ombre(X, o.y + (r.plat ? 1 : 0), w);
  if (r.cape) { const c = rampe(vif), C = o.prop('cape' + s + Math.floor(r.cape * 8) % 4, () => { const B = new Buf(Math.ceil(34 * s), Math.ceil(34 * s)), v = Math.floor(r.cape * 8) % 4, cx = B.w / 2; for (let i = 0; i < 30 * s * F; i++) { const t = i / (30 * s * F), L = (5 + 8 * t + Math.sin(t * 6 + v * 1.57) * 1.2 * t) * s; for (let x = -L * F; x <= L * F; x++) B.f(Math.round(cx * F + x), i + 2, ton(c, .5 + .4 * Math.sin(x / F / s * .9 + v * 1.57 + t * 3) - t * .1)); } B.contour('#161226'); return { c: B.toile(), ox: cx, oy: 0 }; }); colle(C.c, X - C.ox, Y - 39.5 * s); }
  { const f = perso(r, j, 'moi'); if (r.secoue) { colle(f.c, X - f.ox + tremble(q, 2), Y - f.oy); } else colle(f.c, X - f.ox, Y - f.oy); }
  for (const z of amis) if (!z.derriere) ami(z);
  for (const p of r.ap || []) pose(...p);
  if (r.bebe) { const c = o.prop('bebe' + s, () => { const n = Math.ceil(12 * s) + 2, b = new Buf(n, n); dessineBallon(b, n / 2, n / 2, 4.3 * s, .6, o.ballon); return { c: b.toile() }; }); colle(c.c, X + r.bebe[0] * s - c.c.lw / 2, Y + r.bebe[1] * s - c.c.lh / 2); }
  if (r.eau) { const [x0, y0, x1, y1, u] = r.eau; g.fillStyle = '#8fd6f4'; for (let i = 0; i < 22; i++) { const t = ((u * 2.4 + i / 22) % 1), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * 7; g.fillStyle = i % 3 ? '#8fd6f4' : '#e8f8ff'; g.fillRect(Math.round((X + x * s) * F), Math.round((o.y + y * s) * F), 3, 3); } }
  if (r.gouttes !== undefined) for (let i = 0; i < 26; i++) { const a = -2.9 + i * .108, v = (34 + (i * 17) % 26) * s, u = r.gouttes; if (u > 1.3) break; g.globalAlpha = Math.max(0, 1 - u / 1.3); g.fillStyle = i % 3 ? '#8fd6f4' : '#ffffff'; g.fillRect(Math.round((o.x + Math.cos(a) * v * u) * F), Math.round((o.y - 15 * s + Math.sin(a) * v * 1.2 * u + 34 * s * u * u) * F), i % 3 ? 4 : 6, i % 3 ? 4 : 6); g.globalAlpha = 1; }
  if (r.vapeur !== undefined) for (let i = 0; i < 4; i++) { const b = (r.vapeur * .8 + i * .25) % 1, p = prop('souffle'); g.globalAlpha = .55 * Math.sin(b * Math.PI); colle(p.c, X + ([-13, -5, 6, 13][i] + Math.sin(b * 6 + i) * 2) * s - p.ox, Y - (17 + b * 20) * s - p.oy); g.globalAlpha = 1; }
  if (r.herbe) for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? o.motte || '#8fd066' : '#5a3f28'; const a = (q * 7 + i * 1.7) % 1; g.fillRect(Math.round((X - (6 + i * 3 + a * 9) * s) * F), Math.round((o.y - a * 10 * s) * F), 3, 3); }
  if (r.poussiere) { g.fillStyle = '#f4efe0'; g.globalAlpha = .75 * (1 - r.poussiere); for (const d of [-1, 1]) for (let i = 0; i < 4; i++) g.fillRect(Math.round((X + d * (9 + i * 3 + r.poussiere * 16) * s) * F), Math.round((o.y - (1 + i % 2 * 2 + r.poussiere * 5) * s) * F), 5, 4); g.globalAlpha = 1; }
  if (r.coeurs) for (let i = 0; i < 3; i++) { const a = (q * .8 + i / 3) % 1, c = o.prop('ptcoeur', () => { const b = new Buf(7, 7); b.spr(['.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..'], { R: '#e0412f' }, 1, 1); b.contour('#161226'); return { c: b.toile() }; }); g.globalAlpha = 1 - a; colle(c.c, X - 12 + i * 11, Y - 58 * s - a * 18); g.globalAlpha = 1; }
  if (r.glace !== undefined) { const c = o.prop('flocon', () => { const [b] = OBJETS_F.flocon(1); return { c: b.toile() }; }); for (let i = 0; i < 7; i++) { const a = (q * .5 + i * .143) % 1; g.globalAlpha = Math.min(1, 2 - a * 2) * .9; colle(c.c, X + (Math.sin(i * 2.4 + q * 2) * 17 - 3) * s, Y - (62 - a * 58) * s); } g.globalAlpha = 1; const b = (q * 1.2) % 1, p = prop('souffle'); g.globalAlpha = .85 * (1 - b); colle(p.c, X + (4 + b * 8) * s - p.ox, Y - (42 + b * 5) * s - p.oy); g.globalAlpha = 1; }
  if (r.etincelles !== undefined) for (const d of [-1, 1]) { const b = (r.etincelles * 7.7) % 1; if (b < .5) { const p = prop('etoile'); colle(p.c, X + d * (16.6 + b * 14) * s - p.ox, Y - (44 + b * 10) * s - p.oy); } }
  if (r.ko !== undefined) for (let i = 0; i < 4; i++) { const a = r.ko * 4 + i * 1.571, p = prop('etoile'); colle(p.c, X + (17 + Math.cos(a) * 9) * s - p.ox, o.y - (14 + Math.sin(a) * 3) * s - p.oy); }
  if (r.griffes !== undefined && (r.griffes % .6) < .22) { const d = Math.floor(r.griffes / .3) % 2 ? -1 : 1; g.fillStyle = '#fffdf2'; for (let i = 0; i < 3; i++) for (let k = 0; k < 14; k++) g.fillRect(Math.round((X + d * (15 + i * 4 - k * .22) * s) * F), Math.round((Y - (30 - k * 1.3) * s) * F), 3, 3); }
  if (r.arc !== undefined) { g.fillStyle = '#fff0a8'; const x0 = X - 21 * s, y0 = Y - 40.4 * s; for (let i = -14; i <= 14; i++) { const t = i / 14; g.fillRect(Math.round((x0 - (1 - t * t) * 4 * s + 2 * s) * F), Math.round((y0 + t * 15 * s) * F), 3, 3); } g.globalAlpha = .8; const mx = X + 2 * s * r.arc; for (const d of [-1, 1]) for (let k = 0; k <= 12; k++) g.fillRect(Math.round((x0 + 2 * s + (mx - x0 - 2 * s) * r.arc * k / 12) * F), Math.round((y0 + d * 15 * s * (1 - k / 12)) * F), 1, 1); for (let k = 0; k < 26; k++) g.fillRect(Math.round((mx - k * s) * F), Math.round(y0 * F), 3, 2); g.globalAlpha = 1; }
  if (r.fleche !== undefined) { const x = X - (22 + r.fleche * 130) * s, y = Y - (40.4 + r.fleche * 12) * s; g.fillStyle = '#fff0a8'; for (let k = 0; k < 24; k++) { g.globalAlpha = 1 - k / 26; g.fillRect(Math.round((x + k * s) * F), Math.round((y + k * .1 * s) * F), 4, 3); } g.globalAlpha = 1; }
  if (r.note !== undefined) for (let i = 0; i < 2; i++) { const a = (r.note * .7 + i * .5) % 1, c = o.prop('note', () => { const b = new Buf(8, 10); b.disc(2.6, 7.2, 1.6, '#fffdf2'); b.rect(3.6, 1.4, 1, 6, '#fffdf2'); b.rect(4.4, 1.4, 2, 1.4, '#fffdf2'); b.contour('#161226'); return { c: b.toile() }; }); g.globalAlpha = 1 - a; colle(c.c, X + (12 + i * 5 + Math.sin(a * 6) * 2) * s, Y - (46 + a * 16) * s); g.globalAlpha = 1; }
  if (r.flashs !== undefined) for (let i = 0; i < 3; i++) { const a = (r.flashs * 1.9 + i * .37) % 1; if (a < .16) { const p = prop('flash'); g.globalAlpha = .9; colle(p.c, X + [-34, 30, -12][i] * s - p.ox, Y - [52, 60, 76][i] * s - p.oy); g.globalAlpha = 1; } }
  if (r.photo) { const p = o.prop('photo', () => { const [b, ox, oy] = OBJETS_F.photo(s, { j }); return { c: b.toile(), ox, oy }; }), k = r.photo, W = p.c.width * k, H = p.c.height * k, x = X - 35 * s, y = Y - 42 * s; g.save(); g.translate(Math.round(x * F), Math.round(y * F)); g.rotate(-.12 * k); g.drawImage(p.c, -W / 2, -H / 2, W, H); g.restore(); }
  if (r.fil) { const [x0, y0, x1, y1] = r.fil; g.fillStyle = '#ffffff'; for (let i = 0; i <= 40; i++) { const u = i / 40; g.fillRect(Math.round((X + x0 * s + (o.x + x1 * s - X - x0 * s) * u) * F), Math.round((o.y + (y0 + (y1 - y0) * u + Math.sin(u * 3.1416) * 5) * s) * F), 2, 2); } }
  for (const [t, x, y, c, e, mil] of r.mots || []) { const m = motGros(t, c, e); let px = X + x * s - m.lw / 2; if (o.W) px = Math.max(1, Math.min(o.W - m.lw - 1, px)); colle(m, px, Math.max(1, Y + y * s - (mil ? m.lh / 2 : m.lh))); }
  if (r.flash) { g.globalAlpha = r.flash; g.fillStyle = '#ffffff'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.globalAlpha = 1; }
}
(window.LV = window.LV || []).push(6);
