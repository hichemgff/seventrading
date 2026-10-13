# Les personnages du monde Minotor

Les fichiers servis par Vercel sont dans `3d/persos/` (à la racine du dépôt, hors de `outils/`, que
`.vercelignore` exclut) :

| Fichier | Contenu |
|---|---|
| `persos-h.glb`, `persos-f.glb` | un squelette de 65 os et les pièces d'un corps (tête et mains, yeux, tenues Paysan et Rôdeur, capuche, épaulières, coiffures avec sourcils, barbe), chacune en un seul maillage animé |
| `anims.glb` | 16 animations sur le squelette des bibliothèques : repos, marche, jogging, sprint, envol, saut, réception, danse, pouce levé, bras croisés, téléphone, discussion, au volant, assis, nage, sur place dans l'eau |
| `tx/*.jpg` | les textures : tenues (4 planches, normales, ORM), peau (atlas tête + mains par corps), cheveux (atlas blanc, teinté par la matière), yeux |

Le jeu (`outils/monde/monde-perso.js`) re-cible les animations au chargement : chaque rotation d'os est appliquée
en écart à la pose de repos du personnage (sa posture), le bassin à l'échelle de ses jambes.

## Sources (CC0 1.0, Quaternius)

Toutes sous licence **CC0 1.0** (domaine public). Le fichier `License.txt` de chaque archive le dit ; elles ont
été téléchargées le 10 octobre 2026.

- [Universal Base Characters](https://quaternius.itch.io/universal-base-characters) — version Standard : têtes, yeux,
  sourcils, coiffures « rattachées à l'os de la tête » (`Hairstyles/Rigged to Head Bone/glTF`).
- [Modular Character Outfits – Fantasy](https://quaternius.itch.io/modular-character-outfits-fantasy) — version
  Standard : tenues Paysan et Rôdeur (`Exports/glTF (Godot-Unreal)/Outfits`), planches `T_Peasant_2` et `T_Ranger_3`.
- [Universal Animation Library](https://quaternius.itch.io/universal-animation-library) — version Standard :
  `Unreal Engine/AL_Standard.fbx`, converti en glTF par FBX2glTF (même squelette que les personnages).
- [Universal Animation Library 2](https://quaternius.itch.io/universal-animation-library-2) — version Standard :
  `Unreal-Godot/UAL2_Standard.glb` (pouce levé, bras croisés, téléphone).

## Refaire les fichiers

```
npm install                      # dans ce dossier (gltf-transform, meshoptimizer, fbx2gltf)
node_modules/fbx2gltf/bin/Linux/FBX2glTF --binary --input "AL_Standard.fbx" --output AL_UE
python3 -I construire.py <packs dézippés> <sortie> AL_UE.glb "<…>/UAL2_Standard.glb"
node compresser.mjs <sortie> ../../../3d/persos
```

`construire.py` découpe la tête (et le cou) du corps de base, l'assemble aux mains de chaque tenue en une seule
pièce de peau, range les UV dans des atlas, vérifie que les squelettes concordent (même chaîne bassin → tête) et
écrit les glTF. `compresser.mjs` simplifie les tenues (meshoptimizer, bords et coutures verrouillés), quantifie
la géométrie sur un volume commun (une seule peau partagée par toutes les pièces), passe les rotations des
animations en entiers 16 bits et compresse le tout (EXT_meshopt_compression sans filtres : le décodeur de
three.js r128 le lit).
