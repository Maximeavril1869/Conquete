# Conquête

Des dés, des frontières et un objectif que personne ne connaît.

Application web (PWA) prévue pour l'iPad : conquête de territoires aux dés, 2 à 6 joueurs. Mécanique inspirée de Risk ; nom, cartes, missions, textes et visuels originaux, projet sans lien avec l'éditeur.

## Modes

- **Contre l'ordinateur** : 1 à 5 adversaires, trois niveaux.
- **En ligne** : deux humains, chacun sur son appareil, plus 0 à 4 ordinateurs, avec un code à 4 lettres et le même compte que les autres jeux.
- **Plateau** : un iPad affiche la partie sans y jouer.

## Réglages de l'accueil

- **Carte** : Monde (42 territoires), Europe (35), France (22, anciennes régions). Le Monde se joue mieux en paysage.
- **Victoire** : missions secrètes ou conquête totale.
- **Placement de départ** : automatique, ou chacun choisit.
- **Échange des cartes** : de plus en plus fort (4, 6, 8, 10, 12, 15, puis +5) ou valeur fixe (4, 6, 8 ou 10).
- **Vitesse des ordinateurs**.

## Écarts avec le jeu d'origine

- Cartes dessinées pour ce jeu : découpage, régions et bonus propres.
- Missions propres, dont les seuils s'adaptent à la carte.
- Le nombre de dés est toujours le maximum permis, pour l'attaquant comme pour le défenseur.
- Le jeu choisit lui-même le meilleur trio de cartes à échanger.
- Placement choisi : après la répartition des territoires, chacun place toutes ses armées restantes d'un coup.
- À deux joueurs, l'armée neutre a 2 armées par territoire et n'en reçoit jamais.
- Armées de départ proportionnelles à la taille de la carte.

## Installer

Ouvrir l'adresse GitHub Pages dans Safari, puis Partager → « Sur l'écran d'accueil ». Fonctionne ensuite hors ligne.

## Tests

```
node --test tests/*.test.js
python3 tests/e2e/solo.py
python3 tests/e2e/en_ligne.py
```

Voir `ARCHITECTURE.md` et `CARNET_DE_BORD.md`.

## Licence

Tous droits réservés © Maximeavril1869. Code publié pour consultation uniquement. Voir `LICENSE`. Contours géographiques : Natural Earth, domaine public.
