# La nature du monde Minotor

`3d/ville/nature.glb` (arbres, pins, buissons, fleurs, herbes, rochers, et la version lointaine des arbres et des rochers)
et ses textures, avec celles du sol, se fabriquent ici en deux temps à partir de ressources libres (CC0 : la liste et les
liens sont dans `3d/ville/LICENCE.txt`). La cité antique est faite en code (`outils/monde/monde-ville.js`) : ses textures
et le cheval se fabriquent avec `outils/monde/antique/`. Les sources ne sont pas dans le dépôt : les télécharger à part,
chacune dans son propre dossier, et ne rien y exécuter.

1. **Assembler** (Python 3, `numpy`, `Pillow`) — lit les pièces glTF du kit, range les primitives par matière et réduit
   les textures :

   ```
   python3 -I construire.py "<Stylized Nature MegaKit>/glTF" "<Stylized Nature MegaKit>/Textures" "<textures Poly Haven>" <sortie>
   ```

   Les textures Poly Haven attendues (1K, JPEG) : `<nom>_d.jpg` (couleur) et `<nom>_n.jpg` (normales) pour leafy_grass,
   rocky_terrain_02, sand_01, rock_05, marble_01.

2. **Compresser** (Node 18 et plus) — ajoute la version lointaine des arbres et des rochers, quantifie et compresse
   (meshopt, lisible par three.js r128) :

   ```
   npm install
   node compresser.mjs <sortie> ../../../3d/ville
   ```
