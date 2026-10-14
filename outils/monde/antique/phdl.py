"""Télécharge les textures Poly Haven (CC0) : phdl.py <dossier> <res> <id> [id …] — couleur, normales (GL), rugosité, AO."""
import json, sys, os, urllib.request
o=urllib.request.build_opener();o.addheaders=[('User-Agent','curl/8.5.0')];urllib.request.install_opener(o)
out, res = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
for k in sys.argv[3:]:
    d = json.load(urllib.request.urlopen('https://api.polyhaven.com/files/' + k))
    for nom, cle in (('d', 'Diffuse'), ('n', 'nor_gl'), ('r', 'Rough'), ('ao', 'AO')):
        e = d.get(cle) or {}
        u = ((e.get(res) or {}).get('jpg') or {}).get('url')
        if not u:
            continue
        f = os.path.join(out, k + '_' + nom + '.jpg')
        if not os.path.exists(f):
            urllib.request.urlretrieve(u, f)
    print(k, 'ok')
