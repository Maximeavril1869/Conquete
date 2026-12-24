"""Fabrique cartes.js à partir de Natural Earth (domaine public).
Usage : python3 outils/cartes.py ne_10m_admin_1_states_provinces.geojson cartes.js   (pip install shapely, version 2.1 ou plus)
Source : https://github.com/nvkelso/natural-earth-vector (dossier geojson)"""
import json, math, sys
import shapely
from shapely.geometry import shape, box
from shapely.ops import unary_union, transform, polylabel, nearest_points
from shapely.affinity import translate
F = json.load(open(sys.argv[1]))['features']

def lst(s): return s.split()
# ---------- Monde ----------
M = {}
def pays(t, s):
    for a in lst(s): M[a] = t
pays('mex', 'MEX GTM BLZ HND SLV NIC CRI PAN CUB HTI DOM JAM PRI BHS TTO'); pays('gro', 'GRL')
pays('car', 'COL VEN GUY SUR'); pays('and', 'ECU PER BOL'); pays('con', 'ARG CHL PRY URY FLK')
pays('ile', 'GBR IRL ISL IMN'); pays('sca', 'NOR SWE FIN DNK'); pays('ibe', 'ESP PRT AND'); pays('oue', 'FRA BEL NLD LUX CHE LIE MCO')
pays('cen', 'DEU POL CZE AUT SVK HUN'); pays('med', 'ITA SMR VAT SVN HRV BIH MNE SRB KOS ALB MKD GRC BGR MLT'); pays('est', 'UKR BLR EST LVA LTU ROU MDA')
pays('mag', 'MAR SAH DZA TUN LBY'); pays('nil', 'EGY SDN SDS'); pays('sah', 'MRT MLI NER TCD BFA SEN GMB'); pays('gui', 'GNB GIN SLE LBR CIV GHA TGO BEN NGA CMR GNQ')
pays('cor', 'ETH ERI DJI SOM SOL KEN UGA RWA BDI TZA'); pays('con2', 'COD COG GAB CAF AGO ZMB'); pays('afs', 'ZAF NAM BWA ZWE MOZ MWI LSO SWZ MDG')
pays('lev', 'TUR SYR LBN ISR PSX JOR IRQ CYP CYN GEO ARM AZE'); pays('ara', 'SAU YEM OMN ARE QAT BHR KWT'); pays('per', 'IRN AFG PAK')
pays('asc', 'KAZ KAB UZB TKM KGZ TJK'); pays('ind', 'IND NPL BTN BGD LKA KAS'); pays('aor', 'CHN TWN HKG MAC MNG'); pays('jap', 'JPN KOR PRK')
pays('ase', 'MMR THA LAO KHM VNM MYS SGP BRN PHL'); pays('ins', 'IDN TLS'); pays('ngu', 'PNG'); pays('aus', 'AUS'); pays('nze', 'NZL')
USO = lst('WA OR CA NV ID UT AZ MT WY CO NM'); USC = lst('ND SD NE KS OK TX MN IA MO AR LA WI IL')
BRO = lst('AM AC RO RR PA AP MT TO MA')
def crimee(p): return p['iso_3166_2'] in ('UA-43', 'UA-40')
def monde(p):
    a, i, lo, la = p['adm0_a3'], (p['iso_3166_2'] or '')[3:], p['longitude'] or 0, p['latitude'] or 0
    if crimee(p): return 'est'
    if a == 'USA': return 'ala' if i == 'AK' else None if i == 'HI' else 'uso' if i in USO else 'usc' if i in USC else 'use'
    if a == 'CAN': return 'cae' if i in lst('ON QC NB NS PE NL') else 'cao'
    if a == 'BRA': return 'ama' if i in BRO else 'bre'
    if a == 'FRA': return 'car' if i == 'GF' else 'oue' if len(i) == 2 and i[0] in '0123456789' else None
    if a == 'RUS': return 'rus' if lo < 60 and lo > 0 else 'sio' if lo < 98 and lo > 0 else 'exo'
    if a == 'IDN' and i in ('PA', 'PB', 'PD', 'PE', 'PS', 'PT'): return 'ngu'
    return M.get(a)
# ---------- Europe ----------
E = {}
def eu(t, s):
    for a in lst(s): E[a] = t
eu('isl', 'ISL'); eu('irl', 'IRL'); eu('nor', 'NOR'); eu('sue', 'SWE'); eu('fin', 'FIN'); eu('dan', 'DNK'); eu('bal', 'EST LVA LTU'); eu('por', 'PRT'); eu('ben', 'BEL NLD LUX')
eu('alp', 'CHE AUT LIE'); eu('boh', 'CZE SVK'); eu('pol', 'POL'); eu('hon', 'HUN'); eu('adr', 'SVN HRV BIH'); eu('ser', 'SRB MNE KOS MKD ALB'); eu('gre', 'GRC'); eu('bul', 'BGR'); eu('rou', 'ROU MDA'); eu('tur', 'TUR'); eu('bie', 'BLR')
def europe(p):
    a, i, lo, la = p['adm0_a3'], (p['iso_3166_2'] or '')[3:], p['longitude'] or 0, p['latitude'] or 0
    if crimee(p): return 'uke'
    if a == 'GBR': return 'irl' if p['geonunit'] == 'Northern Ireland' else 'eco' if p['geonunit'] == 'Scotland' else 'ang'
    if a == 'FRA': return None if not i[:1].isdigit() else 'frn' if la >= 46.75 else 'frs'
    if a in ('ESP', 'AND'): return None if la < 35.99 else 'esn' if la >= 40.6 else 'ess'
    if a == 'DEU': return 'aln' if la >= 51.2 else 'als'
    if a in ('ITA', 'SMR', 'VAT'): return 'itn' if la >= 43.4 else 'its'
    if a == 'UKR': return 'uke' if lo >= 32 else 'uko'
    if (a == 'NOR' and (la > 71.2 or lo < 3)) or (a in ('PRT', 'ESP') and lo < -12): return None
    if a == 'RUS':
        if lo < 23: return 'bal'
        if lo > 60 or lo < 0: return None
        return 'run' if la >= 58.4 or i in ('PSK', 'NGR') else 'rus' if la < 50.2 and lo < 49 else 'ruc'
    return E.get(a)
# ---------- France ----------
A = {}
def fr(t, s):
    for a in lst(s): A[a] = t
fr('npc', '59 62'); fr('pic', '02 60 80'); fr('hno', '27 76'); fr('bno', '14 50 61'); fr('bzh', '22 29 35 56'); fr('pdl', '44 49 53 72 85'); fr('idf', '75 77 78 91 92 93 94 95'); fr('cvl', '18 28 36 37 41 45')
fr('cha', '08 10 51 52'); fr('lor', '54 55 57 88'); fr('als', '67 68'); fr('bou', '21 58 71 89'); fr('fco', '25 39 70 90'); fr('poi', '16 17 79 86'); fr('lim', '19 23 87'); fr('aqu', '24 33 40 47 64')
fr('mpy', '09 12 31 32 46 65 81 82'); fr('auv', '03 15 43 63'); fr('rha', '01 07 26 38 42 69 73 74'); fr('lan', '11 30 34 48 66'); fr('pac', '04 05 06 13 83 84'); fr('cse', '2A 2B')
def france(p): return A.get((p['iso_3166_2'] or '')[3:]) if p['adm0_a3'] == 'FRA' else None

def pmonde(x, y):
    # Longitudes et latitudes étirées autour de l'Europe pour que ses territoires restent touchables.
    e = lambda t: math.erf(t)
    X = x + 32 * e((x - 14) / 30)
    y = max(-58, min(83.5, y)); Y = y + 13 * e((y - 46) / 16) - 0.10 * max(0, y - 62) ** 1.25
    return X * 2.6, -Y * 3.6
def laea(l0, p0, k):
    l0, p0 = math.radians(l0), math.radians(p0)
    def f(x, y):
        l, p = math.radians(x) - l0, math.radians(y)
        d = math.sqrt(2 / max(1e-6, 1 + math.sin(p0) * math.sin(p) + math.cos(p0) * math.cos(p) * math.cos(l)))
        return k * d * math.cos(p) * math.sin(l), -k * d * (math.cos(p0) * math.sin(p) - math.sin(p0) * math.cos(p) * math.cos(l))
    return f
def pt(f): return lambda xs, ys: tuple(zip(*[f(x, y) for x, y in zip(xs, ys)])) if hasattr(xs, '__iter__') else f(xs, ys)

CARTES = [
 dict(id='monde', nom='Monde', f=monde, proj=pmonde, clip=None, tol=1.6, mini=14, fond=None,
  regions=[('an', 'Amérique du Nord', 5), ('as', 'Amérique du Sud', 3), ('eu', 'Europe', 5), ('af', 'Afrique', 4), ('si', 'Asie', 7), ('oc', 'Océanie', 2)],
  terr=[('ala', 'Alaska', 'an'), ('cao', 'Canada Ouest', 'an'), ('cae', 'Canada Est', 'an'), ('gro', 'Groenland', 'an'), ('uso', 'Rocheuses', 'an'), ('usc', 'Grandes Plaines', 'an'), ('use', 'Côte Est', 'an'), ('mex', 'Mexique et Caraïbes', 'an'),
   ('car', 'Nouvelle-Grenade', 'as'), ('ama', 'Amazonie', 'as'), ('bre', 'Brésil', 'as'), ('and', 'Andes', 'as'), ('con', 'Cône Sud', 'as'),
   ('ile', 'Îles du Nord', 'eu'), ('sca', 'Scandinavie', 'eu'), ('ibe', 'Ibérie', 'eu'), ('oue', 'Europe de l\'Ouest', 'eu'), ('cen', 'Europe centrale', 'eu'), ('med', 'Méditerranée', 'eu'), ('est', 'Europe de l\'Est', 'eu'), ('rus', 'Moscovie', 'eu'),
   ('mag', 'Maghreb', 'af'), ('nil', 'Vallée du Nil', 'af'), ('sah', 'Sahel', 'af'), ('gui', 'Golfe de Guinée', 'af'), ('cor', 'Grands Lacs', 'af'), ('con2', 'Bassin du Congo', 'af'), ('afs', 'Afrique australe', 'af'),
   ('sio', 'Sibérie', 'si'), ('exo', 'Extrême-Orient', 'si'), ('asc', 'Asie centrale', 'si'), ('lev', 'Levant', 'si'), ('ara', 'Arabie', 'si'), ('per', 'Perse et Indus', 'si'), ('ind', 'Inde', 'si'), ('aor', 'Asie orientale', 'si'), ('jap', 'Japon et Corée', 'si'), ('ase', 'Asie du Sud-Est', 'si'),
   ('ins', 'Insulinde', 'oc'), ('ngu', 'Nouvelle-Guinée', 'oc'), ('aus', 'Australie', 'oc'), ('nze', 'Nouvelle-Zélande', 'oc')],
  mer=['ala exo', 'gro cae', 'gro ile', 'ile oue', 'ile sca', 'ibe mag', 'med mag', 'med lev', 'bre gui', 'cor ara', 'mex use', 'jap exo', 'ase ins', 'ins aus', 'ngu aus', 'ins ngu', 'aus nze']),
 dict(id='europe', nom='Europe', f=europe, proj=laea(12, 53, 6371 / 5.2), clip=box(-25, 33.5, 61, 71.3), tol=1.8, mini=70, fond=lambda p: (p['latitude'] or 0) > 12 and -30 < (p['longitude'] or 0) < 85,
  regions=[('il', 'Îles', 2), ('no', 'Nord', 3), ('ou', 'Ouest', 4), ('ce', 'Centre', 5), ('su', 'Sud', 5), ('es', 'Est', 4)],
  terr=[('isl', 'Islande', 'il'), ('irl', 'Irlande', 'il'), ('eco', 'Écosse', 'il'), ('ang', 'Angleterre', 'il'),
   ('nor', 'Norvège', 'no'), ('sue', 'Suède', 'no'), ('fin', 'Finlande', 'no'), ('dan', 'Danemark', 'no'), ('bal', 'Pays baltes', 'no'),
   ('por', 'Portugal', 'ou'), ('esn', 'Castille', 'ou'), ('ess', 'Andalousie', 'ou'), ('frn', 'France Nord', 'ou'), ('frs', 'France Sud', 'ou'), ('ben', 'Benelux', 'ou'),
   ('aln', 'Allemagne Nord', 'ce'), ('als', 'Allemagne Sud', 'ce'), ('alp', 'Alpes', 'ce'), ('boh', 'Bohême', 'ce'), ('pol', 'Pologne', 'ce'), ('hon', 'Hongrie', 'ce'),
   ('itn', 'Italie Nord', 'su'), ('its', 'Italie Sud', 'su'), ('adr', 'Adriatique', 'su'), ('ser', 'Balkans', 'su'), ('gre', 'Grèce', 'su'), ('bul', 'Bulgarie', 'su'), ('rou', 'Roumanie', 'su'), ('tur', 'Anatolie', 'su'),
   ('bie', 'Biélorussie', 'es'), ('uko', 'Ukraine Ouest', 'es'), ('uke', 'Ukraine Est', 'es'), ('run', 'Russie Nord', 'es'), ('ruc', 'Russie centrale', 'es'), ('rus', 'Russie Sud', 'es')],
  mer=['isl eco', 'isl nor', 'irl eco', 'irl ang', 'ang frn', 'ang ben', 'eco nor', 'dan nor', 'dan sue', 'sue bal', 'fin bal', 'its gre', 'gre tur', 'its adr', 'rus tur']),
 dict(id='france', nom='France', f=france, proj=laea(2.6, 46.6, 6371 / 1.25), clip=None, tol=1.8, mini=14, fond=lambda p: 32 < (p['latitude'] or 0) < 60 and -20 < (p['longitude'] or 0) < 30,
  regions=[('no', 'Nord-Ouest', 4), ('ce', 'Bassin parisien', 3), ('es', 'Est', 3), ('so', 'Sud-Ouest', 2), ('se', 'Sud-Est', 3)],
  terr=[('bzh', 'Bretagne', 'no'), ('bno', 'Basse-Normandie', 'no'), ('hno', 'Haute-Normandie', 'no'), ('pdl', 'Pays de la Loire', 'no'),
   ('npc', 'Nord-Pas-de-Calais', 'ce'), ('pic', 'Picardie', 'ce'), ('idf', 'Île-de-France', 'ce'), ('cvl', 'Centre', 'ce'),
   ('cha', 'Champagne-Ardenne', 'es'), ('lor', 'Lorraine', 'es'), ('als', 'Alsace', 'es'), ('bou', 'Bourgogne', 'es'), ('fco', 'Franche-Comté', 'es'),
   ('poi', 'Poitou-Charentes', 'so'), ('lim', 'Limousin', 'so'), ('aqu', 'Aquitaine', 'so'), ('mpy', 'Midi-Pyrénées', 'so'),
   ('auv', 'Auvergne', 'se'), ('rha', 'Rhône-Alpes', 'se'), ('lan', 'Languedoc-Roussillon', 'se'), ('pac', 'Provence', 'se'), ('cse', 'Corse', 'se')],
  mer=['cse pac', 'cse lan']),
]
def polys(g): return [g] if g.geom_type == 'Polygon' else [y for x in getattr(g, 'geoms', []) for y in polys(x)]
def chemin(g, mini):
    out = []
    for p in polys(g):
        if p.area < mini: continue
        for r in [p.exterior] + [i for i in p.interiors if shapely.Polygon(i).area > mini]:
            pts = [(round(x, 1), round(y, 1)) for x, y in r.coords[:-1]]
            out.append('M' + 'L'.join('%g %g' % q for q in pts) + 'Z')
    return ''.join(out)
sortie = []
for C in CARTES:
    G, B = {}, []
    for f in F:
        p = f['properties']
        if not f['geometry']: continue
        t = C['f'](p)
        if t is None and not (C['fond'] and C['fond'](p)): continue
        g = shapely.make_valid(shape(f['geometry']))
        if C['id'] == 'monde' and p['adm0_a3'] == 'RUS': g = unary_union([translate(x, 360) if x.bounds[0] < -100 else x for x in polys(g)])
        if C['id'] == 'monde' and p['iso_3166_2'] == 'US-AK': g = unary_union([x for x in polys(g) if x.bounds[0] < 0])
        if C['clip'] is not None: g = g.intersection(C['clip'] if t else box(-40, 14, 85, 80))
        g = shapely.set_precision(g, 1e-4)
        (G.setdefault(t, []) if t else B).append(g)
    ids = [t[0] for t in C['terr']]; assert set(ids) == set(G), (C['id'], set(ids) ^ set(G))
    pr = pt(C['proj'])
    un = [transform(pr, unary_union([x.buffer(1e-4, join_style='mitre') for x in G[i]])) for i in ids]
    # les bords partagés sont rendus exacts, puis simplifiés ensemble
    for a in range(len(un)):
        for b in range(a): 
            if un[a].intersects(un[b]): un[a] = unary_union(polys(un[a].difference(un[b])))
    un = [unary_union(polys(shapely.set_precision(unary_union(polys(shapely.make_valid(u))), .01))) for u in un]
    grand = [unary_union([q for q in polys(u) if q.area > C['mini'] / 2] or polys(u)) for u in un]
    for i, g in zip(ids, grand): assert g.geom_type in ('Polygon', 'MultiPolygon') and not g.is_empty, (C['id'], i, g.geom_type)
    si = list(shapely.coverage_simplify(grand, C['tol']))
    x0, y0, x1, y1 = unary_union(si).bounds; m = 12; W, H = x1 - x0 + 2 * m, y1 - y0 + 2 * m
    dep = lambda g: translate(g, m - x0, m - y0)
    si = [dep(s) for s in si]; vois = {i: set() for i in ids}
    for a in range(len(si)):
        for b in range(a):
            if si[a].distance(si[b]) < .4 and si[a].buffer(.5).intersection(si[b].buffer(.5)).area > 4: vois[ids[a]].add(ids[b]); vois[ids[b]].add(ids[a])
    mer = [m2.split() for m2 in C['mer']]
    mer = [m2 for m2 in mer if m2[1] not in vois[m2[0]]]
    for a, b in mer: vois[a].add(b); vois[b].add(a)
    ix = dict(zip(ids, si)); traits = []
    for a, b in mer:
        if (a, b) == ('ala', 'exo'):      # la liaison passe par le bord de la carte
            g, e = ix['ala'].bounds, ix['exo'].bounds; ya, yb = 62, 62
            traits += [[0, ya, round(g[0] + 14, 1), ya], [round(e[2] - 14, 1), yb, round(W), yb]]; continue
        gr = lambda g: unary_union([x for x in polys(g) if x.area > 90] or polys(g)); p, q = nearest_points(gr(ix[a]), gr(ix[b])); d = max(.1, p.distance(q)); e = 5 / d; dx, dy = (q.x - p.x) * e, (q.y - p.y) * e
        traits.append([round(v, 1) for v in (p.x - dx, p.y - dy, q.x + dx, q.y + dy)])
    zone = {k: chemin(unary_union([x.buffer(.15) for x, t in zip(si, C['terr']) if t[2] == k]).simplify(.3), C['mini']) for k, _, _ in C['regions']}
    T = []
    for (i, nom, reg), s in zip(C['terr'], si):
        g = max(polys(s), key=lambda q: q.area); c = polylabel(g, .5); r = g.exterior.distance(c)
        T.append(dict(id=i, nom=nom, reg=reg, x=round(c.x, 1), y=round(c.y, 1), r=round(r, 1), v=sorted(vois[i]), d=chemin(s, C['mini'] / 2)))
    fond = ''
    if B: fond = chemin(dep(transform(pr, unary_union([x.buffer(1e-4) for x in B]))).intersection(box(-W, -H / 2, 2 * W, 1.5 * H)).simplify(2.5), 30)
    sortie.append(dict(id=C['id'], nom=C['nom'], w=round(W), h=round(H), fond=fond, mer=traits, regions=[dict(id=a, nom=b, bonus=c, d=zone[a]) for a, b, c in C['regions']], terr=T))
    print(C['id'], round(W), round(H), len(T), 'territoires', len(json.dumps(sortie[-1])), 'octets')
    for t in T: print('  ', t['id'], t['r'], ' '.join(t['v']))
js = '/* Cartes de Conquete : fichier fabriqué par outils/cartes.py, ne pas modifier à la main. Contours : Natural Earth (domaine public). */\n(function (g) { var C = ' + json.dumps(sortie, ensure_ascii=False, separators=(',', ':')) + ';\n  if (typeof module !== "undefined" && module.exports) module.exports = C; else g.Cartes = C; })(this);\n'
open(sys.argv[2], 'w', encoding='utf-8').write(js)
