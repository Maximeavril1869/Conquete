# Architecture de Conquête

Application web statique : HTML, SVG et JavaScript classique, sans compilation ni bibliothèque.

| Fichier | Rôle | Propre au jeu |
|---|---|---|
| `index.html` | structure, identité visuelle (bloc `<style>`), `APP_VERSION` | en partie |
| `cartes.js` | les trois cartes : contours, voisins, régions, liaisons maritimes. **Fabriqué, ne pas modifier à la main** | oui |
| `outils/cartes.py` | fabrique `cartes.js` à partir de Natural Earth | oui |
| `jeu.js` | moteur pur, testable sous Node (`window.Jeu`) | oui |
| `vue.js` | affichage et règles (`window.Vue`) | oui |
| `outils.js`, `noyau.js`, `noyau.css`, `en-ligne.js` | accueil, sauvegarde, ordinateurs, en ligne, plateau, mise en page | non |
| `sw.js` | cache hors ligne ; `VERSION` identique à `APP_VERSION` | nom du cache |

Les fichiers communs viennent des jeux du 23/12/2026 (PlisPiquants, Drakkar…). `noyau.js` accepte ici en plus `Vue.scores`, un tableau de scores propre au jeu : les autres dépôts n'ont pas cet ajout et n'en ont pas besoin.

## Cartes

`outils/cartes.py` regroupe les provinces de Natural Earth en territoires, les projette (Monde : projection étirée autour de l'Europe pour garder des territoires touchables ; Europe et France : projection équivalente), simplifie les frontières communes ensemble, calcule les voisins par contact et ajoute les liaisons maritimes déclarées dans `mer`. Pour changer un territoire, une région ou un bonus : modifier ce script, le relancer, puis lancer les tests.

Un territoire : `id`, `nom`, `reg`, `x`/`y` (centre du jeton), `r` (place disponible), `v` (voisins), `d` (contour).

## Moteur

`G` est un objet JSON (sièges, options, totaux) et `G.R` la partie :

- `o` : propriétaire de chaque territoire (`-1` libre, `n` armée neutre), `a` : armées ;
- `phase` : `choix` → `pose` → (`renfort` → `attaque` ⇄ `occupe` → `deplace`) → `over` ;
- `reste` : renforts à placer, `poses` : pour annuler, `pris` : une conquête ce tour (donne une carte) ;
- `main`, `pio`, `def`, `ech` : cartes à échanger (numéro du territoire ; symbole = numéro modulo 3 ; les deux derniers sont des jokers) ;
- `des` : dernier combat, `depl` : avance en attente après une conquête ;
- `mis` : missions (`terr`, `deux`, `reg`, `elim`), `tue` : qui a éliminé qui.

Coups : `prend`, `pose`, `annule`, `echange`, `go`, `att` (`fond: 1` = jusqu'au bout), `occ`, `fin`, `depl`, `passe`. `act` renvoie `false` sans rien changer si le coup est interdit.

Éliminer un joueur et se retrouver avec 6 cartes ou plus renvoie en phase `renfort` pour l'échange obligatoire.

## Ordinateur

Il ne lit ni les missions ni les cartes des autres, seulement leur nombre. `cibles` note l'intérêt de chaque région, `attaques` classe les attaques selon leurs chances, l'intérêt et le risque. Le Débutant joue presque au hasard, le Normal ajoute du bruit, le Fort aucun. Après 15 tours, un Débutant joue un tour sur deux comme un Normal, sinon certaines parties ne finissaient pas.

Force mesurée sur 150 parties simulées (Monde, missions) : un Fort gagne 47 % contre deux Normal (hasard 33 %) et 93 % contre deux Débutant.

## En ligne

Table `parties` de Supabase, `jeu = 'conquete'`. Chaque coup est une action rejouable ; l'écriture est refusée si la version distante a bougé, l'appareil relit l'état et rejoue ses coups. L'hôte joue les ordinateurs. Missions et cartes des deux joueurs sont dans les données partagées : le jeu repose sur la confiance.

## Données locales

`conquete_partie_v1`, `conquete_prefs_v1`, `conquete_online_v1`, et `foyer_session_v1` (connexion commune à tous les jeux).

## Cache partagé entre applications

Toutes les applications du compte partagent la même origine GitHub Pages. `sw.js` n'efface que ses propres anciens caches (préfixe `conquete-v`).

## Identité visuelle

Mode sombre uniquement, ambiance carte d'état-major : fond #11150F, surfaces #1D241B, texte #F1EEDF, accent #D8A24A, mer #0C1A20. Six couleurs de joueur et un gris neutre (`--p0` à `--p6`). Haut d'écran : réglage de Plan du jour.

## Tactile

Pas de zoom au double appui : style et garde dans le `<head>` de chaque page.
