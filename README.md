# TCHOO TCHOO — Escape Before Impact
Escape game FPS/VR immersif : survivre à un danger visible et progressif en manipulant les objets à portée, avec mobilité limitée. Premier scénario : train approchant, prisonnier sur les rails, assemblages simulés, réactions en chaîne et libération avant impact.

## Prototype V0.10.1
- `npm ci` puis `npm run dev` : ouvrir /fps.html pour le prototype 3D et / pour la version 2D.
- `npm test` : tests de logique et d'intégration.
- `npm run build` : builds statiques dans dist/, prêts à héberger.

Souris : regarder, E ou clic : interagir, G : saisir / relâcher, H : changer de main, Échap : pause, R : réinitialiser. La planche et les composants libérés restent visibles et manipulables. Le module apparaît seulement après un déplacement de la planche mesuré par la simulation. Les mécanismes TERMINUS sont fictifs.

## Vision
AAA next-gen photoréaliste, interface diégétique, physique systémique, audio spatial, solutions multiples, confort VR. Aucun combat obligatoire. Le prototype emploie des géométries simples ; le rendu AAA, l'audio spatial et la VR native restent des cibles.

## Production
- [Bible de conception](docs/GDD.md)
- [Architecture et roadmap](docs/TECH.md)
- Unreal Engine 5/OpenXR envisagés pour la production native.
