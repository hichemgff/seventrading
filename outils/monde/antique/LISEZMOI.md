# Les ressources du monde antique de Minotor

Le monde de l'Empire est une **cité grecque** (choix de l'utilisateur) : presque tout y est fait en code
(`outils/monde/monde-ville.js` : maisons, palais minoens, temples, Labyrinthe ; `monde-rue.js` : voies dallées, ponts de
pierre, braseros). Ce dossier fabrique ce qui vient de l'extérieur. Les sources téléchargées ne sont pas dans le dépôt :
les télécharger à part, chacune dans son propre dossier, et ne rien y exécuter.

## Les textures (Poly Haven, CC0)

Enduit à la chaux, tuiles romaines, blocs de grès, pierre blanche, maçonnerie de moellons, dalles de basalte de la voie,
dallage des trottoirs, planches de bois : `3d/ville/tx/<nom>.jpg` (couleur 1024), `<nom>_n.jpg` (normales 512),
`<nom>_orm.jpg` (256 : R = occlusion, G = rugosité).

```
python3 -I phdl.py <dossier vide> 1k white_stucco_02 clay_roof_tiles_03 sandstone_blocks_08 white_sandstone_blocks_02 \
  seaworn_stone_tiles volcanic_rock_tiles rock_tile_floor weathered_planks
python3 -I textures.py <ce dossier> ../../../3d/ville/tx
```

(`textures.py` dit quelle texture Poly Haven devient quel fichier ; Python 3 et Pillow.)
