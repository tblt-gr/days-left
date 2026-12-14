# Jours restants

Widget Android d'écran d'accueil pour l'app Claude : jusqu'à 6 comptes à rebours affichés comme des feuilles d'éphéméride, dans une grille de 3 colonnes sur 2 lignes (remplie de haut en bas, puis de gauche à droite). Style moderne et sobre, en blanc et gris.

## Utilisation

- **Ajouter un compteur :** appuie sur **+** et écris un nom suivi d'une date, par ex. `Vacances 14/02/2027`, `Noël 25/12` ou `Bac 2027-06-15`. Sans année, le compteur repart chaque année.
- **Retirer un compteur :** appuie sur **+** et écris seulement son nom.
- Chaque feuille indique le nombre de jours restants. Dans les grands formats, elle affiche aussi la date, le nombre de semaines et un point par jour restant.

## Fichiers

- `widget.js` : le code du widget (moteur de widgets de l'app Claude, mise en page de type Jetpack Compose).
- `widget.json` : nom, réglages de saisie et de mise à jour.

Ce code tourne dans l'app Claude pour Android. Ce n'est pas une app Android autonome.
