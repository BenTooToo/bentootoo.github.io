# Horizon

Service de prévention collective de la santé mentale au travail, pour les PME.
Projet réalisé pour Vibe Coding Arena II (décembre 2026).

## Équipe

- Ilyes Gharbi : idée et juridique
- Beisong Lyu : exécution
- Badr Bourhim : technique
- Mano Brahi : marketing et commercial

## Contenu du dépôt

| Fichier | Rôle |
|---|---|
| `index.html` | Prototype (source). Deux téléphones : Salarié et Manager. |
| `demo.html` | Le même prototype, en version accélérée pour la démo du pitch. |
| `jeux.html` | Les mini-jeux, isolés. |
| `pitch.html` | La présentation, avec la démo intégrée. |

## Lancer

Aucune installation, aucun build, aucun serveur : chaque fichier est une page HTML autonome
(HTML, CSS et JavaScript dans le même fichier). Il suffit de l'ouvrir dans un navigateur récent
(Chrome ou Edge conseillés pour la voix).

- Démo : ouvrir `demo.html`.
- Présentation : ouvrir `pitch.html`, puis flèches gauche et droite pour naviguer.

Les polices sont chargées depuis Internet ; hors ligne, une police système les remplace.

## Notes

- Les données sont fictives. L'état de la démo est gardé dans le `localStorage` du navigateur
  (clés préfixées par `horizon.`).
- La voix utilise les API du navigateur (synthèse et reconnaissance vocales), avec des réponses
  scénarisées en repli. L'analyse par IA est simulée dans ce prototype.
