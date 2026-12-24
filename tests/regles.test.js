/* Règles précises et cohérence des cartes. */
'use strict';
var test = require('node:test'), assert = require('node:assert'), J = require('../jeu.js');
function neuf(n, opt) { var G = { n: n, seats: [], opt: Object.assign({ carte: 'monde', but: 'conquete', depart: 'auto', ech: 'prog' }, opt), totals: [], rounds: [], mem: {}, roundNo: 1 }; for (var i = 0; i < n; i++) G.seats.push({ name: 'J' + i, bot: 0 }); J.newRound(G); return G; }
test('cartes : voisinage réciproque, tout relié, chaque région non vide', function () {
  Object.keys(J.M).forEach(function (k) { var C = J.M[k], vu = { 0: 1 }, f = [0]; C.v.forEach(function (l, i) { assert.ok(l.length, C.nom[i]); l.forEach(function (x) { assert.ok(C.v[x].indexOf(i) >= 0); }); });
    while (f.length) C.v[f.pop()].forEach(function (x) { if (!vu[x]) { vu[x] = 1; f.push(x); } }); assert.equal(Object.keys(vu).length, C.N); C.R.forEach(function (r) { assert.ok(r.t.length > 2); }); });
});
test('renforts : un tiers, trois au minimum, plus les régions', function () {
  var G = neuf(3), C = J.carte(G); G.R.o = G.R.o.map(function () { return 1; }); G.R.o[0] = 0; assert.equal(J.renforts(G, 0), 3);
  G.R.o = G.R.o.map(function (x, i) { return C.reg[i] === 0 ? 0 : 1; }); assert.equal(J.renforts(G, 0), 3 + C.R[0].bonus);
});
test('échanges : trio valide, valeur croissante, +2 sur un territoire tenu', function () {
  var G = neuf(3), p = G.R.turn, i = J.terr(G, p)[0], a = G.R.a[i]; G.R.main[p] = [i, (i + 3) % 42, (i + 4) % 42]; assert.equal(J.meilleur(G, p), null);
  G.R.main[p] = [i, 42, 43]; assert.equal(J.meilleur(G, p).v, 4); var r = G.R.reste; assert.ok(J.act(G, p, { t: 'echange' })); assert.equal(G.R.reste, r + 4); assert.equal(G.R.a[i], a + 2);
  G.R.main[p] = [i, 42, 43]; assert.equal(J.meilleur(G, p).v, 6); G.R.main[p] = [0, 3, 6, 9, 13]; G.R.reste = 0; assert.ok(!J.act(G, p, { t: 'go' }));
});
test('combat : pertes totales justes, conquête et transfert des cartes', function () {
  for (var k = 0; k < 300; k++) { var G = neuf(3), R = G.R, p = R.turn, q = (p + 1) % 3, C = J.carte(G), v = C.v[0][0];
    R.phase = 'attaque'; R.o = R.o.map(function () { return (p + 2) % 3; }); R.o[0] = p; R.o[v] = q; R.a[0] = 9; R.a[v] = 3; R.main[q] = [5]; R.main[p] = [];
    assert.ok(J.act(G, p, { t: 'att', de: 0, vers: v, fond: 1 })); var d = R.des;
    if (d.pris) { assert.equal(R.a[0] + R.a[v], 9 - d.pa); assert.equal(d.pd, 3); assert.deepEqual(R.main[p], [5]); assert.equal(R.tue[q], p); assert.equal(R.phase, R.a[0] > 1 ? 'occupe' : 'attaque'); assert.ok(R.a[v] >= 1); } else assert.equal(R.a[0], 1); }
});
test('chances : valeurs connues du combat 3 dés contre 2 et bornes', function () { assert.ok(Math.abs(J.chances(2, 1) - 15 / 36) < 1e-9); assert.ok(J.chances(4, 1) > .9); assert.ok(J.chances(20, 5) > .99); assert.ok(Math.abs(J.chances(6, 5) - .5) < .1); });
test('mission : elle termine la partie, et la cible éliminée par un autre donne la mission de repli', function () {
  var G = neuf(3, { but: 'missions' }), R = G.R, p = R.turn, q = (p + 1) % 3; R.mis = R.mis.map(function () { return { t: 'terr' }; }); R.mis[p] = { t: 'elim', q: q }; assert.ok(!J.reussie(G, p)); R.tue[q] = (p + 2) % 3; assert.ok(!J.reussie(G, p));
  R.o = R.o.map(function (x, i) { return i < J.seuil(G, 'terr') ? p : (p + 2) % 3; }); assert.ok(J.reussie(G, p)); R.reste = 0; assert.ok(J.act(G, p, { t: 'go' })); assert.ok(G.over); assert.deepEqual(J.winners(G), [p]);
});
test('départ : à deux, l\'armée neutre tient un tiers de la carte', function () {
  ['monde', 'europe', 'france'].forEach(function (c) { ['auto', 'choix'].forEach(function (dp) { var G = neuf(2, { carte: c, depart: dp }); while (G.R.phase === 'choix') assert.ok(J.act(G, G.R.turn, J.bot(G, G.R.turn))); var n = G.R.o.filter(function (x) { return x === 2; }).length; assert.ok(Math.abs(n - G.R.o.length / 3) <= 1, c + dp + n); assert.equal(G.R.o.indexOf(-1), -1); }); });
});
