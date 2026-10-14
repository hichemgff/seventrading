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

## Les statues (musée national du Danemark — SMK, domaine public)

Treize moulages d'œuvres grecques de la collection royale du SMK, scannés en 3D et versés au domaine public
(https://open.smk.dk). Les fichiers se téléchargent un par un, par l'API publique du musée, dans un dossier à part :

```
mkdir <dossier vide> && cd <dossier vide>
for f in 7m01br55g_smk-poseidon.stl wm117v118_smk-apollo-belvedere.stl w0892g669_smk-venus-de-milo.stl \
  pc289q07k_smk-doryphoros.glb 9c67ws64f_smk-kore.stl t148fn71j_KAS1074_small.stl 6t053m586_KAS838_small.stl \
  kd17cz49m_KAS224_small.stl p5547x350_KAS40_small.stl 4j03d4308_KAS782_small.stl ms35tf42j_KAS210_small.stl \
  8g84ms153_KAS635_small.stl m900p029n_KAS2126_small.stl; do curl -sL -o "$f" "https://api.smk.dk/api/v1/download-3d/$f"; done
```

(la liste de tous les scans : `https://api.smk.dk/api/v1/art/search/?keys=*&filters=[has_3d_file:true]&rows=100` —
le champ `files_3D` de chaque œuvre). Puis, depuis ce dossier-ci :

```
node statues.mjs <dossier des scans> ../../../3d/ville/statues.glb
```

`statues.mjs` lit les STL (binaires) et le GLB, soude les sommets, redresse chaque statue (debout sur +y, le visage vers
+z : `up`, `rot` dans la table `STATUES`), la met à sa vraie hauteur (`h`, en mètres), l'allège avec meshoptimizer (de
200 000 à 400 000 triangles à `pres`, et une version lointaine à `loin`), calcule des normales lisses, quantifie et
compresse le tout (≈ 620 Ko pour les treize). Pas de matière : le jeu les habille de marbre ou de bronze
(`outils/monde/monde-statues.js`). Une nouvelle statue : une ligne dans `STATUES`, puis une ligne dans `MDST_DEF` (son
nom, sa plaque, sa matière) et sa place dans `mdStatuesPoser`.

