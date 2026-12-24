/* Conquete — affichage : carte en SVG, choix du territoire au doigt. */
(function () {
  'use strict';
  var J = window.Jeu, pas = 1, SY = ['🗡️', '🐎', '💣', '🃏'];
  function A(a) { return window.Noyau.act(a); } function Se(s) { return window.Noyau.sel(s); }
  function pl(n, m) { return n + ' ' + m + (n > 1 ? 's' : ''); }
  function coul(G, p) { return p < 0 ? 'px' : p >= G.n ? 'pn' : 'p' + p; }
  function btn(t, c, at, non) { return '<button class="btn ' + c + '"' + (non ? ' disabled' : at) + '>' + t + '</button>'; }

  /* Ce que chaque territoire permet : { can: attribut de clic, cl: classe } */
  function gestes(c) {
    var G = c.G, R = c.R, S = c.S, me = c.me, C = J.carte(G), g = C.nom.map(function () { return { at: '', cl: '' }; }), ph = R.phase;
    if (R.des) { g[R.des.de].cl = 'de'; g[R.des.vers].cl = 'vi'; }
    if (!c.actif) return g;
    function chaque(f) { g.forEach(function (x, i) { var r = f(i); x.at = r ? r[0] : ''; x.cl = r ? r[1] : 'non'; }); }
    if (ph === 'choix') chaque(function (i) { return R.o[i] < 0 ? [A({ t: 'prend', i: i }), 'ci'] : null; });
    if (ph === 'pose' || ph === 'renfort') { var d = ph === 'pose' ? R.res[me] : R.reste; chaque(function (i) { return R.o[i] === me ? [d ? A({ t: 'pose', i: i, n: pas ? Math.min(pas, d) : d }) : '', d ? 'ci' : ''] : null; }); }
    if (ph === 'attaque') chaque(function (i) {
      if (S.de === i) return [Se('de:' + i), 'de'];
      if (S.de != null && R.o[i] !== me && C.v[S.de].indexOf(i) >= 0) return [Se('vers:' + i), S.vers === i ? 'vi' : 'ci'];
      if (R.o[i] === me && R.a[i] > 1 && J.ennemis(G, i, me).length) return [Se('de:' + i), S.de == null ? 'ci' : ''];
      return null; });
    if (ph === 'occupe') { chaque(function () { return null; }); g[R.depl.de].cl = 'de'; g[R.depl.vers].cl = 'vi'; }
    if (ph === 'deplace') { var ch = S.de != null ? J.chaine(G, S.de) : []; chaque(function (i) {
      if (S.de === i) return [Se('de:' + i), 'de'];
      if (ch.indexOf(i) >= 0) return [Se('vers:' + i), S.vers === i ? 'vi' : 'ci'];
      if (S.de == null && R.o[i] === me && R.a[i] > 1 && J.chaine(G, i).length) return [Se('de:' + i), 'ci'];
      return null; }); }
    return g;
  }
  function plan(c) {
    var G = c.G, R = c.R, C = J.carte(G), M = C.src, g = gestes(c), h, f = null, z = M.id === 'monde' ? 1 : 1.42;
    h = '<svg class="carte" viewBox="0 0 ' + M.w + ' ' + M.h + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Carte : ' + M.nom + '"><path class="fond" d="' + M.fond + '"/>';
    M.mer.forEach(function (m) { h += '<path class="mer" d="M' + m[0] + ' ' + m[1] + 'L' + m[2] + ' ' + m[3] + '"/>'; });
    M.terr.forEach(function (t, i) { h += '<path class="t ' + coul(G, R.o[i]) + ' ' + g[i].cl + (g[i].at ? ' can' : '') + '" d="' + t.d + '"' + g[i].at + '/>'; });
    M.regions.forEach(function (r) { h += '<path class="reg" d="' + r.d + '"/>'; });
    if (R.des) f = [R.des.de, R.des.vers]; if (c.actif && c.S.de != null && c.S.vers != null) f = [c.S.de, c.S.vers]; else if (R.depl) f = null; else if (c.actif && c.S.de != null) f = null;
    if (f && Math.abs(M.terr[f[0]].x - M.terr[f[1]].x) < M.w * .6) h += '<path class="fl" d="M' + M.terr[f[0]].x + ' ' + M.terr[f[0]].y + 'L' + M.terr[f[1]].x + ' ' + M.terr[f[1]].y + '"/>';
    M.terr.forEach(function (t, i) {
      var n = R.a[i], long = t.nom.length * 4.6 * z < Math.max(t.r * 3.1, M.id === 'monde' ? 0 : 82);
      h += '<g class="b ' + coul(G, R.o[i]) + ' ' + g[i].cl + (g[i].at ? ' can' : '') + '"' + g[i].at + ' data-i="' + i + '"><circle class="z" cx="' + t.x + '" cy="' + t.y + '" r="' + 19 * z + '"/><circle cx="' + t.x + '" cy="' + t.y + '" r="' + (n > 99 ? 14 : 11) * z + '"/><text style="font-size:' + 11 * z + 'px" x="' + t.x + '" y="' + (t.y + 4 * z) + '">' + (n || '') + '</text>' + (long ? '<text class="nt" style="font-size:' + 8.5 * z + 'px" x="' + t.x + '" y="' + (t.y + 21 * z) + '">' + t.nom + '</text>' : '') + '</g>'; });
    return '<div class="cadre">' + h + '</svg>' + (R.phase === 'over' ? '' : combat(c)) + '</div>';
  }
  function combat(c) {
    var d = c.R.des, G = c.G, C = J.carte(G); if (!d) return '';
    function l(a, p) { return a.map(function (x) { return '<b class="de6 ' + coul(G, p) + '">' + x + '</b>'; }).join(''); }
    return '<div class="des">' + l(d.A, d.p) + '<span>contre</span>' + l(d.D, d.q) + '<span>' + (d.nb > 1 ? d.nb + ' assauts · ' : '') + 'pertes ' + d.pa + ' / ' + d.pd + (d.pris ? ' · ' + C.nom[d.vers] + ' est pris' : '') + '</span></div>';
  }
  function reglage(S, max) { return btn('0', 'ghost pas', Se('n:0')) + btn('−', 'ghost pas', Se('n:-')) + '<span class="nb">' + S.n + '</span>' + btn('+', 'ghost pas', Se('n:+')) + btn('Tout', 'ghost pas', Se('n:' + max)); }
  function rend(c) {
    var G = c.G, R = c.R, me = c.me, S = c.S, C = J.carte(G), ph = R.phase, msg = '', ac = '', mine = '', o = '';
    /* après un assaut, on garde les deux territoires ; après une conquête, on repart du territoire pris */
    if (c.actif && ph === 'attaque' && !S.touche && R.des && R.des.p === me) {
      var d0 = R.des.pris ? R.des.vers : R.des.de; if (R.a[d0] > 1 && J.ennemis(G, d0, me).length) { S.de = d0; if (!R.des.pris) S.vers = R.des.vers; }
    }
    S.max = ph === 'occupe' ? R.a[R.depl.de] - 1 : ph === 'deplace' && S.de != null ? R.a[S.de] - 1 : 0; if (S.n == null || S.n > S.max) S.n = S.max;
    G.seats.forEach(function (s, p) {
      var t = J.terr(G, p), v = ph === 'choix' || t.length;
      o += '<div class="opp ' + coul(G, p) + (c.attend.indexOf(p) >= 0 ? ' turn' : '') + (v ? '' : ' mort') + '"><div class="nm"><span>' + c.nom(p) + '</span><em>' + (R.main[p].length ? '🎴' + R.main[p].length : '') + '</em></div><div class="inf">' + (v ? t.length + ' terr. · ' + t.reduce(function (x, i) { return x + R.a[i]; }, 0) + ' arm.' : 'éliminé') + '</div></div>'; });
    var regs = C.R.map(function (r, k) { var q = R.o[r.t[0]], t = q >= 0 && J.tient(G, q, k), n = me < 0 ? 0 : r.t.filter(function (i) { return R.o[i] === me; }).length; return '<span class="puce ' + (t ? coul(G, q) + ' tenu' : 'px') + '"><i></i>' + r.nom + ' +' + r.bonus + (me >= 0 && !t ? ' · ' + n + '/' + r.t.length : '') + '</span>'; }).join('');
    if (me >= 0) {
      mine = '<div class="moi">' + (G.opt.but === 'missions' ? '<span class="mis">Ta mission : <b>' + J.texteMission(G, me) + '</b></span>' : '') + (R.main[me].length ? '<span class="mis">Tes cartes :</span>' + R.main[me].map(function (x) { return '<span class="ct' + (R.o[x] === me ? ' a' : '') + '">' + SY[J.sym(G, x)] + ' ' + (x < C.N ? C.nom[x] : 'Joker') + '</span>'; }).join('') : '') + '</div>';
    }
    if (ph === 'over') msg = 'Partie terminée';
    else if (!c.actif) msg = me >= 0 && ph !== 'choix' && !J.vivant(G, me) ? 'Tu es éliminé. La partie continue.' : 'Au tour de ' + c.nom(R.turn) + '…';
    else if (ph === 'choix') msg = 'Choisis un territoire libre';
    else if (ph === 'pose' || ph === 'renfort') {
      var r = ph === 'pose' ? R.res[me] : R.reste, m = ph === 'renfort' ? J.meilleur(G, me) : null, force = ph === 'renfort' && R.main[me].length >= 5;
      msg = r ? 'Place ' + pl(r, 'armée') + ' : touche tes territoires' : force ? 'Tu as 5 cartes ou plus : échange-en 3' : ph === 'pose' ? 'Tout est placé' : 'Renforts placés : passe à l\'attaque';
      if (r) [[1, '+1'], [5, '+5'], [0, 'Tout']].forEach(function (x) { ac += btn(x[1], 'ghost pas' + (pas === x[0] ? ' on' : ''), Se('pas:' + x[0])); });
      if (R.poses.length) ac += btn('Annuler', 'ghost', A({ t: 'annule' }));
      if (m) ac += btn('Échanger 3 cartes : +' + m.v + (m.plus != null ? ' et +2' : ''), force || !r ? 'sun' : 'ghost', A({ t: 'echange' }));
      if (!r && !force) ac += btn(ph === 'pose' ? 'Valider' : 'Attaquer', m ? 'ghost' : 'sun', A({ t: 'go' }));
    } else if (ph === 'attaque') {
      if (S.de != null && S.vers != null) {
        msg = C.nom[S.de] + ' (' + R.a[S.de] + ') attaque ' + C.nom[S.vers] + ' (' + R.a[S.vers] + ') · ' + Math.max(1, Math.min(99, Math.round(100 * J.chances(R.a[S.de], R.a[S.vers])))) + ' % de chances en allant au bout';
        ac = btn('Un assaut', 'ghost', A({ t: 'att', de: S.de, vers: S.vers })) + btn('Jusqu\'au bout', 'sun', A({ t: 'att', de: S.de, vers: S.vers, fond: 1 }));
      } else msg = S.de != null ? 'Depuis ' + C.nom[S.de] + ' : touche le territoire à attaquer' : 'Touche un de tes territoires pour attaquer';
      ac += btn('Finir les attaques', 'ghost', A({ t: 'fin' }));
    } else if (ph === 'occupe') {
      msg = C.nom[R.depl.vers] + ' est à toi. Combien d\'armées en plus depuis ' + C.nom[R.depl.de] + ' ?';
      ac = reglage(S, S.max) + btn(S.n ? 'Avancer ' + S.n : 'Rester', 'sun', A({ t: 'occ', n: S.n }));
    } else if (ph === 'deplace') {
      if (S.de != null && S.vers != null) { msg = C.nom[S.de] + ' → ' + C.nom[S.vers]; ac = reglage(S, S.max) + btn('Déplacer et finir', 'sun', A({ t: 'depl', de: S.de, vers: S.vers, n: S.n }), !S.n); }
      else msg = S.de != null ? 'Touche le territoire d\'arrivée' : 'Un déplacement possible entre tes territoires reliés';
      ac += btn('Finir le tour', S.vers != null ? 'ghost' : 'sun', A({ t: 'passe' }));
    }
    return { titre: 'Conquête', sous: C.src.nom + ' · tour ' + R.tour + (ph === 'renfort' && R.bon ? ' · bonus de région +' + R.bon : ''), opps: o, table: plan(c) + '<div class="bas">' + regs + '</div>', msg: msg, mine: mine, actions: ac,
      bilan: ph === 'over' ? '<p>' + (R.pq === 'mission' ? 'Mission accomplie : ' + J.texteMission(G, R.gagne) + '.' : 'Tous les adversaires sont éliminés.') + '</p>' + (G.opt.but === 'missions' ? '<ul>' + G.seats.map(function (s, p) { return p === R.gagne ? '' : '<li>' + c.nom(p) + ' devait ' + J.texteMission(G, p) + '.</li>'; }).join('') + '</ul>' : '') : '' };
  }
  function sel(S, s) {
    var x = s.split(':'), v = x[1];
    if (x[0] === 'pas') { pas = +v; return; }
    if (x[0] === 'n') { S.n = v === '-' ? Math.max(0, S.n - 1) : v === '+' ? Math.min(S.max, S.n + 1) : Math.min(S.max, +v); return; }
    S.touche = 1; S.n = null;
    if (x[0] === 'de') { S.de = S.de === +v ? null : +v; S.vers = null; } else S.vers = S.vers === +v ? null : +v;
  }
  function scores(c) {
    var G = c.G, R = c.R;
    return '<div class="defil"><table class="sc"><tr><th></th><th>Territoires</th><th>Armées</th><th>Cartes</th><th>Prochain renfort</th></tr>' + G.seats.map(function (s, p) { var t = J.terr(G, p); return '<tr><td' + (G.over && R.gagne === p ? ' class="win"' : '') + '>' + c.nomBrut(p) + '</td><td>' + t.length + '</td><td>' + t.reduce(function (x, i) { return x + R.a[i]; }, 0) + '</td><td>' + R.main[p].length + '</td><td>' + (t.length ? '+' + J.renforts(G, p) : '–') + '</td></tr>'; }).join('') + '</table></div>';
  }
  window.Vue = { masquable: false, rend: rend, sel: sel, scores: scores, hero: function () { return [6, 4, 2].map(function (x, i) { return '<b class="de6 p' + i + '">' + x + '</b>'; }).join(''); },
    regles: '<h4>But</h4><p>Accomplir ta mission secrète avant les autres, ou conquérir toute la carte, selon le choix fait à l\'accueil. Éliminer tout le monde gagne toujours.</p><h4>Ton tour</h4><ul><li><b>Renforts</b> : un tiers de tes territoires, 3 au minimum, plus le bonus de chaque région tenue en entier.</li><li><b>Attaques</b> : depuis un territoire d\'au moins 2 armées vers un voisin, autant de fois que tu veux. Les pointillés sont des liaisons maritimes. L\'Alaska et l\'Extrême-Orient se touchent par le bord de la carte.</li><li><b>Déplacement</b> : une seule fois, entre deux territoires reliés par les tiens. Le tour s\'arrête ensuite.</li></ul><h4>Combat</h4><p>L\'attaquant lance jusqu\'à 3 dés, le défenseur jusqu\'à 2. On compare les plus forts entre eux, puis les seconds. Le plus faible perd une armée, et l\'égalité profite au défenseur. Le jeu lance toujours le maximum de dés.</p><h4>Cartes</h4><ul><li>Une carte par tour si tu as pris au moins un territoire.</li><li>Trois symboles identiques ou trois différents s\'échangent contre des armées. Le joker remplace n\'importe lequel. Le jeu choisit le meilleur trio.</li><li>Une carte échangée dont tu tiens le territoire (contour doré) y ajoute 2 armées.</li><li>Avec 5 cartes ou plus, l\'échange est obligatoire. Éliminer un joueur te donne ses cartes.</li></ul><h4>À deux</h4><p>Une armée neutre, en gris, occupe un tiers de la carte. Elle se défend mais ne joue pas.</p><p>Jeu prévu pour l\'iPad : sur un téléphone, les territoires sont trop petits.</p>' };
})();
