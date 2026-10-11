# Le décor de la ville du monde Minotor

`3d/ville/` (immeubles, végétation, rue, textures) se fabrique en deux temps à partir de kits libres (CC0, la liste
et les liens sont dans `3d/ville/LICENCE.txt`). Les kits ne sont pas dans le dépôt : les télécharger à part, chacun
dans son propre dossier, et ne rien y exécuter.

1. **Assembler** (Python 3, `numpy`, `Pillow`) — lit les pièces glTF et OBJ des kits, les met à l'échelle réelle,
   range les primitives par matière et réduit les textures :

   ```
   python3 -I construire.py "<Downtown City MegaKit>/Exports/glTF (Godot)" "<Stylized Nature MegaKit>/glTF" \
     "<Stylized Nature MegaKit>/Textures" "<textures Poly Haven>" <sortie> \
     "<LowPoly Cars>/Realistic Car Pack - Nov 2018/OBJ" "<LowPoly Modular Street Pack>/OBJ"
   ```

   Les textures Poly Haven attendues (1K, JPEG) : `<nom>_d.jpg` (couleur) et `<nom>_n.jpg` (normales) pour
   leafy_grass, rocky_terrain_02, sand_01, rock_05, clean_asphalt, concrete_pavement, marble_01.

2. **Compresser** (Node 18 et plus) — allège les pièces détaillées, ajoute la version lointaine des arbres et des
   rochers, quantifie et compresse (meshopt, lisible par three.js r128) :

   ```
   npm install
   node compresser.mjs <sortie> ../../../3d/ville
   ```

Au loin, les immeubles ne sont plus des pièces : leurs façades sont peintes au chargement du monde dans un atlas
(`mdvAtlas`, `outils/monde/monde-ville.js`), à partir de ces mêmes pièces.

## Les bateaux

`3d/ville/bateaux.glb` vient de trois modèles de Sketchfab sous licence CC BY 4.0 (crédits obligatoires : ils sont dans
`3d/ville/LICENCE.txt` et dans le panneau « Les commandes » du monde). Ils se téléchargent sans compte depuis le miroir
Objaverse (`https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/…`) :

- « Yacht » de Sergei — `000-118/0dd451f295d049cea20c17d3ffa87ee3.glb`
- « Yate » de vicente betoret ferrero — `000-109/38cd0b9138c64c4fa5fb125c5f6796f6.glb`
- « Sailboat » de Sergei — `000-094/76d0b1e24be14d2f9a524bfce3001aeb.glb`

```
node bateaux.mjs <Yacht.glb> <Yate.glb> <Sailboat.glb> ../../../3d/ville/bateaux.glb
```

Le script les remet à l'échelle réelle (40, 24 et 17 m), la proue vers +z et la ligne de flottaison à y = 0 (tirants
d'eau relevés sur les modèles), fusionne les matières, ajoute le voilier au port (voiles affalées), garde dans les extras
de chaque nœud le haut du mât (le pavillon) et les dimensions, passe les textures en WebP et compresse le tout.

## Les voitures et les motos

`3d/ville/vehicules.glb` (4,8 Mo) vient de quinze modèles de Sketchfab sous licence CC BY 4.0 : douze voitures de Daniel
Zhabotinsky et trois motos (Julio Cesar, Hurricane, dgeraci). Titres, auteurs et liens sont dans `3d/ville/LICENCE.txt` (crédits
obligatoires, rappelés dans le panneau « Les commandes » du monde). Ils se téléchargent sans compte depuis le miroir Objaverse
(`https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/…/<identifiant>.glb`, l'identifiant est la fin de l'adresse
Sketchfab), chacun dans son dossier, sous le nom attendu par `MODELES` dans `vehicules.mjs` (`dz-ace11`, `dz-fairheaven-lt80`…,
`moto-scrambler-pavel`…) :

```
node vehicules.mjs <dossier des modèles> ../../../3d/ville/vehicules.glb
```

Le script les remet à l'échelle réelle (la longueur de chaque modèle), l'avant vers +z, la gauche vers +x, les roues sur y = 0 ; ôte ce
qu'on ne voit jamais (moteur, doublures, suspensions) ; détache les roues (centrées sur leur moyeu, l'essieu le long de x) et le guidon
d'une moto (il tourne autour de la colonne de direction, inclinée de la chasse) ; garde la carrosserie peinte dans sa propre matière
(`peinture-<id>`, teintée par exemplaire dans le jeu ; marquée `peinture` dans ses extras, sinon dedup la refond dans la matière
d'origine quand elle en garde la texture, comme la citadine) ; allège la géométrie et fabrique la version lointaine (couleurs des textures
cuites dans les sommets, faces plates, carrosserie marquée `_PEINT`) ; met dans les extras de chaque nœud ses mesures (empattement,
voie, rayon des roues, place de chaque roue, place du conducteur, pivot de direction ; pour une moto, ses poignées et l'inclinaison du
buste du pilote, relevées sur le modèle) ; passe les textures en WebP et compresse le tout.
