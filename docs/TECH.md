# Architecture et roadmap
Prototype web sans dépendances, puis moteur natif UE5/OpenXR envisagé. Séparer simulation, rendu, entrées et contenu.
## Contrats
Scenario: id, duration, objects, danger, puzzleGraph, exits, hints.
Object: id, transform, material, state, affordances.
Action: actor, target, verb, preconditions, effects.
Simulation: pas fixe, événements ordonnés, seed, snapshots, replay.
Validation: chaque branche doit être atteignable, aucun verrouillage involontaire, remise à zéro déterministe.
## Production
1. Prototype ferroviaire et boucle complète.
2. Graphe de puzzles réutilisable et outils.
3. Physique 3D, IK, audio spatial, PBR, éclairage, LOD.
4. FPS natif et OpenXR, interactions deux mains, confort, rendu fovéal.
5. Scénarios supplémentaires et narration.
6. Coopération autoritaire, éditeur et modération.
## Tests
Victoire par chaque route, échec au délai, pause, reprise, redémarrage, clavier, souris, manette, VR assise et debout, performances sur matériel cible.
Aucun résultat de test natif ou benchmark AAA n'est encore disponible.
