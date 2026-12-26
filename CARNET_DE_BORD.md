# Carnet de bord de Conquête

## 2026-12-24, version 1 : création

1. Décisions de l'auteur : cartes Monde, Europe et France ; missions ou conquête totale au choix ; solo, en ligne et plateau, pas de partage d'un même appareil ; bouton « Jusqu'au bout » ; placement automatique ou choisi ; prévu pour l'iPad seulement.
2. Cartes fabriquées à partir de Natural Earth (`outils/cartes.py`).
3. Moteur, trois niveaux d'ordinateur, armée neutre à deux joueurs.
4. Interface en SVG : on touche directement les territoires ; chances de réussite affichées avant une attaque.
5. Problème rencontré : des parties entre Débutants ne finissaient jamais (armées entassées). Corrigé en les faisant jouer mieux après 15 tours.
6. Tests passés : moteur sur tous les effectifs et réglages, règles précises, parcours solo et en ligne à deux appareils et un plateau dans Chrome (faux serveur), justesse du toucher sur les trois cartes en portrait et en paysage, ouverture hors ligne.

## 2026-12-26 — 2 : plus de zoom au double appui

- Correction : un double appui zoomait l’écran sur iPhone. `touch-action: manipulation` posé sur tous les éléments, et garde sur `touchend` (le second appui est rejoué en clic).

## À faire

- Valider sur un iPad réel, et en ligne avec le vrai service.
