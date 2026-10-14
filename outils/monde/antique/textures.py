"""Les textures de la cité antique (Poly Haven, CC0) : couleur 1024, normales 512, ORM 256 (R = occlusion, G = rugosité).
   python3 -I textures.py <dossier des textures Poly Haven 1k (fichiers <id>_d / _n / _r / _ao .jpg)> <3d/ville/tx>
   (phdl.py, à côté, les télécharge.)"""
import sys, os
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2]
TEX = {'enduit': 'white_stucco_02', 'tuiles': 'clay_roof_tiles_03', 'pierre_taille': 'sandstone_blocks_08',
       'pierre_blanche': 'white_sandstone_blocks_02', 'maconnerie': 'seaworn_stone_tiles', 'voie': 'volcanic_rock_tiles',
       'sol_dalle': 'rock_tile_floor', 'bois': 'weathered_planks'}
def lire(f):
    return Image.open(os.path.join(SRC, f)).convert('RGB')
for k, ph in TEX.items():
    lire(ph + '_d.jpg').resize((1024, 1024), Image.LANCZOS).save(os.path.join(OUT, k + '.jpg'), quality=80, optimize=True)
    lire(ph + '_n.jpg').resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, k + '_n.jpg'), quality=86, optimize=True)
    print(k, '←', ph)
    # (le dallage des trottoirs n'a pas besoin de son ORM : son shader, dalle() de monde-rue.js, ne le lit pas)
    if k == 'sol_dalle':
        continue
    fa = os.path.join(SRC, ph + '_ao.jpg')
    ao = lire(ph + '_ao.jpg').convert('L').resize((256, 256), Image.LANCZOS) if os.path.exists(fa) else Image.new('L', (256, 256), 255)
    ru = lire(ph + '_r.jpg').convert('L').resize((256, 256), Image.LANCZOS)
    Image.merge('RGB', (ao, ru, Image.new('L', (256, 256), 0))).save(os.path.join(OUT, k + '_orm.jpg'), quality=85, optimize=True)
