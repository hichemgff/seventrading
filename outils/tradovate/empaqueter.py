"""Empaquette l'extension pour le lien de Mes comptes (9 novembre 2026) : telechargements/minotor-tradovate.zip, servi par
Vercel (le dossier extension/ ne l'est pas : .vercelignore). Le zip contient le dossier tradovate-minotor, sans .DS_Store, et
des dates fixes (le même code donne le même fichier). La version est relue dans le manifest et doit être celle de TSC_EXT
dans outils/tradovate/comptes-sync.js (sinon le script s'arrête et le dit).
Usage : python3 -I outils/tradovate/empaqueter.py"""
import json, pathlib, re, sys, zipfile

RACINE = pathlib.Path(__file__).resolve().parents[2]
SRC = RACINE / 'extension' / 'tradovate-minotor'
DEST = RACINE / 'telechargements' / 'minotor-tradovate.zip'
ver = json.loads((SRC / 'manifest.json').read_text(encoding='utf-8'))['version']
cs = (RACINE / 'outils' / 'tradovate' / 'comptes-sync.js').read_text(encoding='utf-8')
m = re.search(r"TSC_EXT\s*=\s*\{\s*ver:\s*'([^']+)'", cs)
if not m or m.group(1) != ver:
    sys.exit('La version de TSC_EXT (%s) n\'est pas celle du manifest (%s) : mets-la à jour dans comptes-sync.js.' % (m.group(1) if m else '?', ver))
DEST.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(DEST, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in sorted(SRC.rglob('*')):
        if f.is_dir() or f.name == '.DS_Store':
            continue
        info = zipfile.ZipInfo('tradovate-minotor/' + f.relative_to(SRC).as_posix(), date_time=(2026, 1, 1, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = 0o644 << 16
        z.writestr(info, f.read_bytes())
print('telechargements/minotor-tradovate.zip · version', ver, '·', DEST.stat().st_size, 'octets')
