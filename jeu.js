/* Conquete — moteur pur. Conquête de territoires aux dés. Les cartes (territoires, voisins, régions) viennent de cartes.js. */
(function (root, f) { var n = typeof module !== 'undefined' && module.exports, x = f(n ? require('./cartes.js') : root.Cartes); if (n) module.exports = x; else root.Jeu = x; })(this, function (CARTES) {
  'use strict';
  function rnd(n) { return Math.floor(Math.random() * n); }
  function melange(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function serie(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function nom(G, p) { return p >= G.n ? 'Neutre' : G.seats[p].name.replace(/[<&]/g, ''); }
  function entier(v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }
  function somme(l) { return l.reduce(function (s, x) { return s + x; }, 0); }

  /* ---------- Cartes : voisins et régions en indices ---------- */
  var M = {};
  CARTES.forEach(function (c) {
    var ix = {}; c.terr.forEach(function (t, i) { ix[t.id] = i; });
    M[c.id] = { src: c, N: c.terr.length, nom: c.terr.map(function (t) { return t.nom; }), v: c.terr.map(function (t) { return t.v.map(function (x) { return ix[x]; }); }),
      reg: c.terr.map(function (t) { return c.regions.map(function (r) { return r.id; }).indexOf(t.reg); }),
      R: c.regions.map(function (r) { return { nom: r.nom, bonus: r.bonus, t: c.terr.map(function (t, i) { return t.reg === r.id ? i : -1; }).filter(function (i) { return i >= 0; }) }; }) };
  });
  function carte(G) { return M[G.opt.carte] || M.monde; }

  /* ---------- Mesures ---------- */
  function terr(G, p) { return serie(G.R.o.length).filter(function (i) { return G.R.o[i] === p; }); }
  function vivant(G, p) { return G.R.o.indexOf(p) >= 0; }
  function vivants(G) { return serie(G.n).filter(function (p) { return vivant(G, p); }); }
  function tient(G, p, r) { return carte(G).R[r].t.every(function (i) { return G.R.o[i] === p; }); }
  function bonus(G, p) { return somme(carte(G).R.map(function (r, k) { return tient(G, p, k) ? r.bonus : 0; })); }
  function renforts(G, p) { return Math.max(3, Math.floor(terr(G, p).length / 3)) + bonus(G, p); }
  function chaine(G, i) {      // territoires reliés à i sans quitter le même propriétaire
    var C = carte(G), p = G.R.o[i], vu = {}, f = [i]; vu[i] = 1;
    while (f.length) C.v[f.pop()].forEach(function (x) { if (!vu[x] && G.R.o[x] === p) { vu[x] = 1; f.push(x); } });
    return Object.keys(vu).map(Number).filter(function (x) { return x !== i; });
  }

  /* ---------- Cartes à échanger : territoire i = symbole i % 3 ; N et N + 1 = jokers ---------- */
  var SYM = ['Fantassin', 'Cavalier', 'Canon', 'Joker'], PROG = [4, 6, 8, 10, 12, 15];
  function sym(G, c) { return c >= G.R.o.length ? 3 : c % 3; }
  function valeur(G, l) {      // 0 si les trois cartes ne forment pas un échange
    var s = l.map(function (c) { return sym(G, c); }), v = s.filter(function (x) { return x < 3; }), d = {}; v.forEach(function (x) { d[x] = 1; });
    var k = Object.keys(d).length, dif = k === v.length, id = k <= 1;
    if (l.length !== 3 || !(dif || id)) return 0;
    if (G.opt.ech === 'fixe') return dif ? 10 : [4, 6, 8][v[0]];
    var n = G.R.ech; return n < 6 ? PROG[n] : 15 + 5 * (n - 5);
  }
  function meilleur(G, p) {      // meilleur échange possible : valeur, puis territoire possédé, puis peu de jokers
    var h = G.R.main[p], b = null, bs = -1, i, j, k;
    for (i = 0; i < h.length; i++) for (j = i + 1; j < h.length; j++) for (k = j + 1; k < h.length; k++) {
      var l = [h[i], h[j], h[k]], v = valeur(G, l); if (!v) continue;
      var s = v * 10 + (l.some(function (c) { return G.R.o[c] === p; }) ? 15 : 0) - 4 * l.filter(function (c) { return sym(G, c) === 3; }).length;
      if (s > bs) { bs = s; b = { l: l, v: v, plus: l.filter(function (c) { return G.R.o[c] === p; })[0] }; }
    }
    return b;
  }

  /* ---------- Missions ---------- */
  function seuil(G, t) { return Math.round(carte(G).N * (t === 'terr' ? 4 / 7 : 3 / 7)); }
  function missions(G) {
    var C = carte(G), l = [{ t: 'terr' }, { t: 'deux' }], a, b;
    for (a = 0; a < C.R.length; a++) for (b = a + 1; b < C.R.length; b++) { var x = (C.R[a].t.length + C.R[b].t.length) / C.N; if (x >= .24 && x <= .47) l.push({ t: 'reg', r: [a, b] }); }
    l = melange(l); if (G.n > 2) serie(G.n).forEach(function (q) { l.push({ t: 'elim', q: q }); });
    melange(l); var R = [];
    serie(G.n).forEach(function (p) { for (var i = 0; i < l.length; i++) if (!(l[i].t === 'elim' && l[i].q === p)) { R.push(l.splice(i, 1)[0]); return; } R.push({ t: 'terr' }); });
    return R;
  }
  function texteMission(G, p) {
    var m = G.R.mis[p], C = carte(G); if (!m) return 'conquérir toute la carte';
    if (m.t === 'reg') return 'tenir en même temps ' + C.R[m.r[0]].nom + ' et ' + C.R[m.r[1]].nom;
    if (m.t === 'elim') return 'éliminer ' + nom(G, m.q) + ' toi-même (sinon, tenir ' + seuil(G, 'terr') + ' territoires)';
    if (m.t === 'deux') return 'tenir ' + seuil(G, 'deux') + ' territoires avec au moins 2 armées sur chacun';
    return 'tenir ' + seuil(G, 'terr') + ' territoires';
  }
  function reussie(G, p) {
    var m = G.R.mis[p], R = G.R; if (!m) return false;
    if (m.t === 'reg') return tient(G, p, m.r[0]) && tient(G, p, m.r[1]);
    if (m.t === 'elim' && R.tue[m.q] == null) return false;
    if (m.t === 'elim' && R.tue[m.q] === p) return true;
    if (m.t === 'deux') return terr(G, p).filter(function (i) { return R.a[i] >= 2; }).length >= seuil(G, 'deux');
    return terr(G, p).length >= seuil(G, 'terr');
  }
  function fin(G, p, pq) {
    var R = G.R; R.phase = 'over'; R.gagne = p; R.pq = pq; G.over = true;
    G.rounds.push(serie(G.n).map(function (q) { return terr(G, q).length; })); G.totals = G.rounds[G.rounds.length - 1].slice(); G.note = '';
  }
  function verifie(G, p) {
    if (vivants(G).length === 1) { fin(G, p, 'conquete'); return true; }
    if (reussie(G, p)) { fin(G, p, 'mission'); return true; }
    return false;
  }

  /* ---------- Départ ---------- */
  function newRound(G) {
    var C = carte(G), N = C.N, n = G.n, par = n === 2 ? 3 : n, tot = Math.max(Math.ceil(N / par) + 3, Math.round([0, 0, 40, 35, 30, 25, 20][n] * N / 42));
    var R = G.R = { phase: 'choix', turn: rnd(n), tour: 1, o: serie(N).map(function () { return -1; }), a: serie(N).map(function () { return 0; }), res: serie(n).map(function () { return tot; }),
      main: serie(n).map(function () { return []; }), pio: melange(serie(N + 2)), def: [], ech: 0, reste: 0, poses: [], pris: 0, des: null, depl: null, tue: {}, mis: serie(n).map(function () { return null; }), der: -1 };
    R.prem = R.turn;
    if (G.opt.but === 'missions') R.mis = missions(G);
    if (G.opt.depart === 'choix') return;
    melange(serie(N)).forEach(function (i, k) { var q = k % par; q = q === n ? n : (R.turn + q) % n; R.o[i] = q; R.a[i] = q === n ? 2 : 1; if (q < n) R.res[q]--; });
    serie(n).forEach(function (p) { var l = terr(G, p); while (R.res[p] > 0) { var i = l[rnd(l.length)]; if (R.a[i] > 4 && Math.random() < .7) continue; R.a[i]++; R.res[p]--; } });
    debut(G);
  }
  function debut(G) {
    var R = G.R, p = R.turn; R.phase = 'renfort'; R.reste = renforts(G, p); R.poses = []; R.pris = 0; R.depl = null; R.bon = bonus(G, p);
    if (R.a.every(function (x) { return x; }) && !vivant(G, p)) suivant(G);
  }
  function suivant(G) {
    var R = G.R; do { R.turn = (R.turn + 1) % G.n; if (R.turn === R.prem) R.tour++; } while (!vivant(G, R.turn));
    debut(G);
  }
  function attend(G) { return G.R.phase === 'over' ? [] : [G.R.turn]; }

  /* ---------- Combat ---------- */
  function des(n) { return serie(n).map(function () { return 1 + rnd(6); }).sort(function (a, b) { return b - a; }); }
  function assaut(G, d) {
    var R = G.R, k = Math.min(3, R.a[d.de] - 1), A = des(k), D = des(Math.min(2, R.a[d.vers])), i;
    for (i = 0; i < Math.min(A.length, D.length); i++) if (A[i] > D[i]) { R.a[d.vers]--; d.pd++; } else { R.a[d.de]--; d.pa++; }
    d.A = A; d.D = D; d.nb++; d.k = k;
  }
  function conquiert(G, p, d) {
    var R = G.R, q = R.o[d.vers], C = carte(G), n = Math.min(d.k, R.a[d.de] - 1);
    R.o[d.vers] = p; R.a[d.vers] = n; R.a[d.de] -= n; R.pris = 1; d.pris = 1; G.note = nom(G, p) + ' prend ' + C.nom[d.vers] + '.';
    if (q < G.n && !vivant(G, q)) { R.tue[q] = p; G.note = nom(G, p) + ' élimine ' + nom(G, q) + (R.main[q].length ? ' et récupère ses cartes.' : ' !'); R.main[p] = R.main[p].concat(R.main[q]); R.main[q] = []; d.mort = q; }
    if (verifie(G, p)) return;
    if (R.a[d.de] > 1) { R.phase = 'occupe'; R.depl = { de: d.de, vers: d.vers }; } else apres(G, p);
  }
  function apres(G, p) { var R = G.R; R.depl = null; if (R.main[p].length >= 6) { R.phase = 'renfort'; R.reste = 0; R.poses = []; G.note += ' Trop de cartes : échange obligatoire.'; } else R.phase = 'attaque'; }
  function finTour(G, p) {
    var R = G.R;
    if (R.pris) { if (!R.pio.length) { R.pio = melange(R.def); R.def = []; } if (R.pio.length) R.main[p].push(R.pio.pop()); }
    if (!verifie(G, p)) suivant(G);
  }

  var MEMO = {};
  function issue(k, l) {      // répartition des pertes pour k dés contre l : [perte de l'attaquant, probabilité]
    if (MEMO['i' + k + l]) return MEMO['i' + k + l]; var r = {}, n = Math.pow(6, k + l), m = Math.min(k, l), x, y, t, A, D, q;
    for (x = 0; x < n; x++) { A = []; D = []; t = x; for (y = 0; y < k + l; y++) { (y < k ? A : D).push(t % 6); t = Math.floor(t / 6); } A.sort().reverse(); D.sort().reverse(); q = 0; for (y = 0; y < m; y++) if (A[y] <= D[y]) q++; r[q] = (r[q] || 0) + 1 / n; }
    return (MEMO['i' + k + l] = Object.keys(r).map(function (z) { return [+z, r[z], m]; }));
  }
  function chances(a, d) {      // probabilité de prendre d armées en attaquant jusqu'au bout avec a armées sur le territoire
    if (d <= 0) return 1; if (a <= 1) return 0; if (a > 60 || d > 60) return proba(a - 1, d); var c = a * 100 + d; if (MEMO[c] != null) return MEMO[c];
    return (MEMO[c] = somme(issue(Math.min(3, a - 1), Math.min(2, d)).map(function (x) { return x[1] * chances(a - x[0], d - (x[2] - x[0])); })));
  }

  /* ---------- Coups ---------- */
  function act(G, p, a) {
    var R = G.R, C = carte(G), N = C.N, b, i;
    if (!a || p !== R.turn) return false;
    if (R.phase === 'choix' && a.t === 'prend') {
      if (!entier(a.i, 0, N - 1) || R.o[a.i] !== -1) return false;
      R.o[a.i] = p; R.a[a.i] = 1; R.res[p]--; G.note = nom(G, p) + ' prend ' + C.nom[a.i] + '.';
      if (G.n === 2 && p !== R.prem) { b = serie(N).filter(function (x) { return R.o[x] < 0; }); if (b.length) { i = b[rnd(b.length)]; R.o[i] = 2; R.a[i] = 2; } }
      R.turn = (p + 1) % G.n; if (R.o.indexOf(-1) < 0) { R.phase = 'pose'; R.turn = R.prem; R.poses = []; } return true;
    }
    if ((R.phase === 'pose' || R.phase === 'renfort') && a.t === 'pose') {
      b = R.phase === 'pose' ? R.res[p] : R.reste; if (!entier(a.i, 0, N - 1) || R.o[a.i] !== p || !entier(a.n, 1, b)) return false;
      R.a[a.i] += a.n; if (R.phase === 'pose') R.res[p] -= a.n; else R.reste -= a.n; R.poses.push([a.i, a.n]); G.note = nom(G, p) + ' : +' + a.n + ' en ' + C.nom[a.i] + '.'; return true;
    }
    if ((R.phase === 'pose' || R.phase === 'renfort') && a.t === 'annule') {
      if (!R.poses.length) return false; b = R.poses.pop(); R.a[b[0]] -= b[1]; if (R.phase === 'pose') R.res[p] += b[1]; else R.reste += b[1]; G.note = ''; return true;
    }
    if (R.phase === 'pose' && a.t === 'go') {
      if (R.res[p]) return false; R.poses = []; G.note = ''; R.turn = (p + 1) % G.n; if (R.turn === R.prem) debut(G); return true;
    }
    if (R.phase === 'renfort' && a.t === 'echange') {
      b = meilleur(G, p); if (!b) return false; R.main[p] = R.main[p].filter(function (c) { return b.l.indexOf(c) < 0; }); R.def = R.def.concat(b.l); R.ech++; R.reste += b.v;
      G.note = nom(G, p) + ' échange 3 cartes : +' + b.v + '.'; if (b.plus != null) { R.a[b.plus] += 2; G.note += ' +2 en ' + C.nom[b.plus] + '.'; } return true;
    }
    if (R.phase === 'renfort' && a.t === 'go') {
      if (R.reste || R.main[p].length >= 5) return false; R.poses = []; G.note = ''; if (verifie(G, p)) return true; R.phase = 'attaque'; return true;
    }
    if (R.phase === 'attaque' && a.t === 'att') {
      if (!entier(a.de, 0, N - 1) || !entier(a.vers, 0, N - 1) || R.o[a.de] !== p || R.o[a.vers] === p || C.v[a.de].indexOf(a.vers) < 0 || R.a[a.de] < 2) return false;
      var d = R.des = { p: p, q: R.o[a.vers], de: a.de, vers: a.vers, pa: 0, pd: 0, nb: 0, k: 0, pris: 0 };
      do assaut(G, d); while (a.fond && R.a[a.de] > 1 && R.a[a.vers] > 0);
      if (R.a[a.vers] <= 0) conquiert(G, p, d); else G.note = nom(G, p) + ' attaque ' + C.nom[a.vers] + ' depuis ' + C.nom[a.de] + '.';
      return true;
    }
    if (R.phase === 'occupe' && a.t === 'occ') {
      b = R.depl; if (!entier(a.n, 0, R.a[b.de] - 1)) return false; R.a[b.de] -= a.n; R.a[b.vers] += a.n; if (verifie(G, p)) return true; apres(G, p); return true;
    }
    if (R.phase === 'attaque' && a.t === 'fin') { R.phase = 'deplace'; R.des = null; G.note = ''; return true; }
    if (R.phase === 'deplace' && a.t === 'depl') {
      if (!entier(a.de, 0, N - 1) || R.o[a.de] !== p || !entier(a.n, 1, R.a[a.de] - 1) || chaine(G, a.de).indexOf(a.vers) < 0) return false;
      R.a[a.de] -= a.n; R.a[a.vers] += a.n; G.note = nom(G, p) + ' déplace ' + a.n + ' armée' + (a.n > 1 ? 's' : '') + ' vers ' + C.nom[a.vers] + '.'; finTour(G, p); return true;
    }
    if (R.phase === 'deplace' && a.t === 'passe') { G.note = ''; finTour(G, p); return true; }
    return false;
  }

  /* ---------- Ordinateur ---------- */
  function proba(A, D) { return 1 / (1 + Math.exp(-(A - .87 * D - .45) / (.55 + .33 * Math.sqrt(D + A)))); }      // chances de prendre D armées avec A armées d'attaque
  function ennemis(G, i, p) { return carte(G).v[i].filter(function (x) { return G.R.o[x] !== p; }); }
  function menace(G, i, p) { return somme(ennemis(G, i, p).map(function (x) { return G.R.o[x] === G.n ? 0 : Math.max(0, G.R.a[x] - 1); })); }
  function cibles(G, p) {      // intérêt de chaque région : part déjà tenue, bonus, facilité à défendre, mission
    var R = G.R, C = carte(G), m = R.mis[p];
    return C.R.map(function (r, k) {
      var moi = 0, eux = 0, nb = 0; r.t.forEach(function (i) { if (R.o[i] === p) { nb++; moi += R.a[i]; } else eux += Math.max(1, R.a[i]); });
      var bord = r.t.filter(function (i) { return C.v[i].some(function (x) { return C.reg[x] !== k; }); }).length;
      return (r.bonus + 1) * (nb / r.t.length + .15) * (moi + 4) / (moi + eux + 4) / Math.sqrt(bord + 1) * (m && m.t === 'reg' && m.r.indexOf(k) >= 0 ? 3 : 1);
    });
  }
  function interet(G, p, v, cib, niv) {
    var R = G.R, C = carte(G), k = C.reg[v], q = R.o[v], m = R.mis[p], s = 1 + 4 * cib[k] / (Math.max.apply(null, cib) || 1);
    if (C.R[k].t.every(function (i) { return i === v || R.o[i] === p; })) s += 2.2 * C.R[k].bonus;
    if (q < G.n) {
      if (tient(G, q, k)) s += 1.6 * C.R[k].bonus;
      var l = terr(G, q); if (l.length <= 3) s += (4 - l.length) * (1.5 + R.main[q].length);
      if (niv === 3 && m && m.t === 'elim' && m.q === q) s += 4;
    } else s -= .5;
    return s + (R.pris ? 0 : 3);
  }
  function attaques(G, p, niv) {
    var R = G.R, C = carte(G), cib = cibles(G, p), l = [];
    terr(G, p).forEach(function (i) { if (R.a[i] < 2) return; ennemis(G, i, p).forEach(function (v) {
      var pr = proba(R.a[i] - 1, R.a[v]), reste = R.a[i] - 1 - .87 * R.a[v], autres = menace(G, i, p) - Math.max(0, R.a[v] - 1);
      var s = pr * interet(G, p, v, cib, niv) - (1 - pr) * R.a[i] * .55 - Math.max(0, autres - reste) * (niv === 3 ? .1 : .05);
      l.push({ i: i, v: v, pr: pr, s: s });
    }); });
    return l.sort(function (a, b) { return b.s - a.s; });
  }
  function bot(G, p) {
    var R = G.R, C = carte(G), niv = G.seats[p].bot || 2; if (niv === 1 && R.tour > 15 && R.tour % 2) niv = 2;      // un débutant se réveille si la partie s'éternise
    var br = [0, 2.5, .8, 0][niv], b, l, i;
    if (R.phase === 'choix') {
      l = serie(C.N).filter(function (x) { return R.o[x] < 0; }); if (niv === 1) return { t: 'prend', i: l[rnd(l.length)] };
      var bs = -1e9; l.forEach(function (x) { var r = C.R[C.reg[x]], nb = r.t.filter(function (y) { return R.o[y] === p; }).length, lib = r.t.filter(function (y) { return R.o[y] < 0; }).length;
        var s = (nb + 1) / r.t.length * r.bonus / Math.sqrt(r.t.length) + .3 * lib / r.t.length + .35 * C.v[x].filter(function (y) { return R.o[y] === p; }).length + (lib === 1 && nb < r.t.length - 1 ? .4 : 0) + Math.random() * (.2 + br / 3); if (s > bs) { bs = s; b = x; } });
      return { t: 'prend', i: b };
    }
    if (R.phase === 'pose' || R.phase === 'renfort') {
      var tot = R.phase === 'pose' ? R.res[p] : R.reste;
      if (R.phase === 'renfort' && R.main[p].length >= (niv === 1 ? 5 : 3) && meilleur(G, p)) return { t: 'echange' };
      if (!tot) return { t: 'go' };
      l = terr(G, p).filter(function (x) { return ennemis(G, x, p).length; }); if (!l.length) l = terr(G, p);
      if (niv === 1) return { t: 'pose', i: l[rnd(l.length)], n: Math.min(tot, Math.max(1 + rnd(4), Math.ceil(tot / 3))) };
      var cib = cibles(G, p), mx = Math.max.apply(null, cib) || 1, n = R.phase === 'pose' ? Math.min(tot, Math.ceil(tot / 3)) : tot; bs = -1e9;
      l.forEach(function (x) {
        var s = 0, mn = menace(G, x, p); ennemis(G, x, p).forEach(function (v) { s = Math.max(s, proba(R.a[x] + n - 1, R.a[v]) * interet(G, p, v, cib, niv)); });
        if (tient(G, p, C.reg[x]) && mn) s += C.R[C.reg[x]].bonus * Math.min(1, mn / (R.a[x] + 1)) * .9;
        s += 1.5 * cib[C.reg[x]] / mx + Math.min(R.a[x], 12) * .12 + Math.random() * br; if (s > bs) { bs = s; b = x; }
      });
      return { t: 'pose', i: b, n: n };
    }
    if (R.phase === 'attaque') {
      if (niv === 1) { l = []; terr(G, p).forEach(function (x) { ennemis(G, x, p).forEach(function (v) { if (R.a[x] > R.a[v] + 1) l.push({ i: x, v: v }); }); }); if (!l.length || (R.pris && Math.random() < .35)) return { t: 'fin' }; b = l[rnd(l.length)]; return { t: 'att', de: b.i, vers: b.v, fond: 1 }; }
      l = attaques(G, p, niv); b = l[0]; if (b && niv === 2 && l[1] && Math.random() < .25) b = l[1];
      var min = R.pris ? .62 : .48; if (niv === 2) min += .06;
      return b && b.s > (R.pris ? .8 : .1) && b.pr > min ? { t: 'att', de: b.i, vers: b.v, fond: 1 } : { t: 'fin' };
    }
    if (R.phase === 'occupe') {
      var de = R.depl.de, ve = R.depl.vers, dispo = R.a[de] - 1, md = menace(G, de, p), mv = menace(G, ve, p), ed = ennemis(G, de, p).length, ev = ennemis(G, ve, p).length;
      if (niv === 1) return { t: 'occ', n: rnd(dispo + 1) };
      if (!ed) return { t: 'occ', n: dispo }; if (!ev) return { t: 'occ', n: 0 };
      cib = cibles(G, p); var pe = (md + 1) * (tient(G, p, C.reg[de]) ? 1.8 : 1), pv = (mv + 1) * (1 + cib[C.reg[ve]] / (Math.max.apply(null, cib) || 1));
      return { t: 'occ', n: pv >= pe ? Math.max(0, dispo - (niv === 3 && tient(G, p, C.reg[de]) ? Math.min(dispo, Math.ceil(md / 4)) : 0)) : Math.round(dispo * pv / (pe + pv)) };
    }
    /* déplacement final : la plus grosse réserve sans ennemi voisin rejoint le front le plus menacé */
    if (niv === 1 && Math.random() < .5) return { t: 'passe' };
    var re = null; bs = 0;
    terr(G, p).forEach(function (x) { if (R.a[x] < 2 || ennemis(G, x, p).length) return; chaine(G, x).forEach(function (y) { if (!ennemis(G, y, p).length) return; var s = (R.a[x] - 1) * (1 + menace(G, y, p) / (R.a[y] + 2)); if (s > bs) { bs = s; re = { t: 'depl', de: x, vers: y, n: R.a[x] - 1 }; } }); });
    return re || { t: 'passe' };
  }

  return { id: 'conquete', nom: 'Conquête', format: 1, uneManche: true, SYM: SYM, M: M, carte: carte, terr: terr, vivant: vivant, tient: tient, renforts: renforts, chaine: chaine, sym: sym, meilleur: meilleur, chances: chances, ennemis: ennemis, texteMission: texteMission, seuil: seuil, reussie: reussie,
    bots: function (m) { return m === 'online' ? [0, 1, 2, 3, 4] : [1, 2, 3, 4, 5]; }, botsDefaut: function (m) { return m === 'online' ? 1 : 3; },
    texteSolo: '2 à 6 joueurs, trois niveaux', texteOnline: 'À deux, avec des ordinateurs en plus si tu veux',
    options: [
      { k: 'carte', titre: 'Carte', choix: CARTES.map(function (c) { return [c.id, c.nom]; }), def: 'monde', aide: CARTES.map(function (c) { return c.nom + ' : ' + c.terr.length + ' territoires'; }).join(' · ') + '.' },
      { k: 'but', titre: 'Victoire', choix: [['missions', 'Missions secrètes'], ['conquete', 'Conquête totale']], def: 'missions' },
      { k: 'depart', titre: 'Placement de départ', choix: [['auto', 'Automatique'], ['choix', 'Chacun choisit']], def: 'auto' },
      { k: 'ech', titre: 'Échange des cartes', choix: [['prog', 'De plus en plus fort'], ['fixe', 'Valeur fixe']], def: 'prog', aide: 'De plus en plus fort : 4, 6, 8, 10, 12, 15, puis 5 de plus à chaque échange. Les parties finissent plus vite.' },
      { k: 'vit', titre: 'Vitesse des ordinateurs', choix: [['lent', 'Posée'], ['rapide', 'Rapide']], def: 'lent' }],
    delai: function (G) { var R = G.R, v = G.opt.vit === 'rapide' ? .35 : 1; if (R.phase === 'choix') return 260 * v; if (!G.seats.some(function (s, p) { return !s.bot && vivant(G, p); })) return 60; return (R.phase === 'attaque' ? 1000 : R.phase === 'occupe' ? 450 : 750) * v; },
    newRound: newRound, attend: attend, act: act, bot: bot, winners: function (G) { return [G.R.gagne]; } };
});
