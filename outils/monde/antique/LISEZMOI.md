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

## Le cheval (Sketchfab, CC BY 4.0 : crédits obligatoires)

« Horse » de Nicole Harris (https://sketchfab.com/3d-models/horse-dbd3c65e8df94e6d80f5ca95ea0c6977), téléchargé au
format glTF (« Download 3D model » → glTF, un `.glb`). `cheval.mjs` en fait `3d/ville/cheval.glb` : sans ses animations
(le jeu l'anime lui-même — `monde-montures.js` calcule le pas, le trot, le galop, la course et l'arrêt sur ses 36 os, puis
les cuit en poses dans une texture), allégé (~11 000 triangles) avec une version lointaine (~2 400) liée au même squelette,
textures en WebP (couleur 1024, normales 512), compressé meshopt (sans quantifier les sommets : le jeu les lit pour cuire
les poses).

```
npm install            # dans ce dossier (@gltf-transform, meshoptimizer, sharp)
node cheval.mjs <dossier du téléchargement>/horse.glb ../../../3d/ville/cheval.glb
node inspecter.mjs ../../../3d/ville/cheval.glb      # matières, textures, maillages, squelette
```

Les crédits sont dans `3d/ville/LICENCE.txt` et dans le monde (« Les commandes ») : ne pas les retirer tant que le cheval
sert. Les robes (bai, alezan, noir, gris pommelé, isabelle, pie, blanc), les tapis de selle, les ailes de Pégase, les chars
(char de course, bige, quadrige, char d'apparat) et leurs harnais sont faits en code dans `monde-montures.js`.
