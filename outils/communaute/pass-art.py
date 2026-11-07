#!/usr/bin/env python3
"""Les œuvres du Minotor Pass (outils/communaute/pass-art.py ; 7 novembre 2026).

  python3 -I outils/communaute/pass-art.py            # fabrique ce qui manque
  python3 -I outils/communaute/pass-art.py --tout     # refait toutes les images
  python3 -I outils/communaute/pass-art.py zeus hydre # refait ces cartes seulement

Lit pass-art-oeuvres.json (le choix : la carte, l'œuvre, son recadrage), vérifie la licence à la source (le Met : isPublicDomain,
Open Access CC0 ; Wikimedia Commons : « Public domain » ou « CC0 » seulement), télécharge l'image, la recadre et lui donne le
traitement de Minotor — l'or sur le noir (un duotone : le noir, le bronze, l'or, le champagne), le fond du musée effacé —, puis
écrit à la racine du dépôt :
  pass-art/<nom>.webp (la grande : 600 × 800, ou 1200 × 675 pour une bannière) et pass-art/<nom>-p.webp (la petite : 240 × 320, ou 600 × 338) ;
  pass-art/registre.json : le registre des sources (musée, numéro, titre, date, licence, lien), une entrée par image ;
et réécrit le registre court de outils/communaute/pass-art.js (entre /*PSA-REGISTRE*/ et /*/PSA-REGISTRE*/).
Les originaux restent en cache hors du dépôt (~/.cache/minotor-pass-art, ou PASS_ART_CACHE). Puis : python3 -I outils/comparateur/injecte.py.
"""
import json, os, re, sys, time, hashlib, urllib.request, urllib.parse
from collections import deque
from PIL import Image, ImageFilter, ImageOps
import numpy as np

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(ICI, '..', '..'))
SORTIE = os.path.join(RACINE, 'pass-art')
SPEC = os.path.join(ICI, 'pass-art-oeuvres.json')
JS = os.path.join(ICI, 'pass-art.js')
CACHE = os.environ.get('PASS_ART_CACHE') or os.path.join(os.path.expanduser('~'), '.cache', 'minotor-pass-art')
os.makedirs(CACHE, exist_ok=True); os.makedirs(SORTIE, exist_ok=True)
UA = {'User-Agent': 'MinotorTrading/1.0 (https://www.minotortrading.com/; pass-art) python-urllib'}
LICENCES_LIBRES = ('Public domain', 'CC0')

# Le dégradé de Minotor : du noir d'onyx à l'or pâle (la lumière de l'œuvre devient l'or).
STOPS = [(0.00, (6, 5, 4)), (0.16, (26, 19, 10)), (0.34, (70, 50, 22)), (0.52, (132, 98, 44)),
         (0.70, (192, 152, 82)), (0.85, (229, 199, 132)), (1.00, (255, 243, 212))]
FOND = np.array([7, 6, 5], dtype=np.float32)

def lut():
    x = np.linspace(0, 1, 256); out = np.zeros((256, 3), dtype=np.float32)
    for c in range(3):
        out[:, c] = np.interp(x, [s[0] for s in STOPS], [s[1][c] for s in STOPS])
    return out
LUT = lut()

def get(url, essais=5):
    for i in range(essais):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as r:
                return r.read()
        except Exception as e:
            if i == essais - 1: raise
            time.sleep((20 if '429' in str(e) else 2) * (i + 1))

def cache_nom(url, ext='.jpg'):
    return os.path.join(CACHE, hashlib.sha1(url.encode()).hexdigest()[:20] + ext)

def cache(url, ext='.jpg'):
    f = cache_nom(url, ext)
    if not os.path.exists(f):
        b = get(url); open(f, 'wb').write(b)
        if 'wikimedia' in url: time.sleep(4)   # Commons limite les requêtes : une image toutes les quatre secondes
    return f

# ── Les sources et leurs licences ──
def met(oid):
    f = os.path.join(CACHE, 'met-%s.json' % oid)
    if not os.path.exists(f):
        b = get('https://collectionapi.metmuseum.org/public/collection/v1/objects/%s' % oid); open(f, 'wb').write(b)
    o = json.load(open(f))
    if o.get('isPublicDomain') is not True:
        raise SystemExit('Met %s : pas dans le domaine public (isPublicDomain = %r)' % (oid, o.get('isPublicDomain')))
    return o

def commons(fichier):
    f = os.path.join(CACHE, 'commons-%s.json' % hashlib.sha1(fichier.encode()).hexdigest()[:16])
    if not os.path.exists(f):
        q = urllib.parse.urlencode({'action': 'query', 'titles': 'File:' + fichier, 'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size',
                                    'iiurlwidth': '1280', 'format': 'json'})
        b = get('https://commons.wikimedia.org/w/api.php?' + q); open(f, 'wb').write(b)
    d = json.load(open(f)); p = list(d['query']['pages'].values())[0]; ii = p['imageinfo'][0]; m = ii.get('extmetadata', {})
    lic = re.sub('<[^>]+>', '', (m.get('LicenseShortName') or {}).get('value', '')).strip()
    if not any(lic.lower().startswith(l.lower()) for l in LICENCES_LIBRES):
        raise SystemExit('Commons %s : licence « %s » refusée (seulement le domaine public ou CC0)' % (fichier, lic))
    url = ii.get('thumburl') or ii['url']
    # Plus étroite que 1 280 px, l'image revient en original : Wikimedia en limite le téléchargement (429, Retry-After de 600 s,
    # « use thumbnail images in sizes listed on https://w.wiki/GHai ») ; on prend alors sa vignette standard de 960 px
    # (sauf si l'original est déjà en cache : une image déjà faite ne change pas).
    # Plus étroite encore (500 à 960 px), l'original reste tenté, et sa vignette de 500 px sert de repli s'il est refusé.
    base = ii['url'].split('?')[0]; w = ii.get('width') or 0; repli = None
    if '/thumb/' not in url and re.search(r'\.(jpe?g|png)$', base, re.I) and not os.path.exists(cache_nom(url)):
        vig = lambda p: base.replace('/wikipedia/commons/', '/wikipedia/commons/thumb/', 1) + '/%dpx-' % p + base.rsplit('/', 1)[1]
        if w > 960: url = vig(960)
        elif w > 500: repli = vig(500)
    return {'url': url, 'repli': repli, 'orig': ii['url'], 'page': ii.get('descriptionurl'), 'licence': lic,
            'auteur': re.sub('<[^>]+>', '', (m.get('Artist') or {}).get('value', '')).strip()[:200]}

def date_fr(d):
    """La date du musée en français (« ca. 460 BCE » → « vers 460 av. J.-C. ») ; une entrée peut donner la sienne (date_fr)."""
    d = (d or '').strip()
    rep = [(r'\bca\.\s*', 'vers '), (r'last decade of the', 'dernière décennie du'), (r'first half of the|1st half of the', 'première moitié du'),
           (r'second half of the|2nd half of the', 'seconde moitié du'), (r'1st quarter of the|first quarter of the', 'premier quart du'),
           (r'2nd quarter of the|second quarter of the', 'deuxième quart du'), (r'3rd quarter of the|third quarter of the', 'troisième quart du'),
           (r'4th quarter of the|fourth quarter of the|last quarter of the', 'dernier quart du'), (r'\bmiddle of the\b', 'milieu du'),
           (r'\bearly\b', 'début du'), (r'\blate\b', 'fin du'), (r'\bmid-', 'milieu du '),
           (r'\b1st century', '1er siècle'), (r'\b(\d+)(?:st|nd|rd|th) century', r'\1e siècle'), (r'\bcentury\b', 'siècle'), (r'\b1st\b', '1er'), (r'\b(\d+)(?:nd|rd|th)\b', r'\1e'),
           (r'\bBCE\b|\bB\.C\.', 'av. J.-C.'), (r'\bCE\b|\bA\.D\.', 'apr. J.-C.'), (r' or ', ' ou '), (r'\s+', ' ')]
    for a, b in rep: d = re.sub(a, b, d)
    return d.strip()

# ── Le traitement ──
def fond_masque(a, tol, sat):
    """Le fond du musée : un masque (1 = fond), sur une image réduite. Le fond d'une photo du Met est un dégradé lisse : on
    l'ajuste par une surface du second degré sur le pourtour (en écartant ce qui n'y ressemble pas), puis est « fond » ce qui
    colle à cette surface, sans texture, d'un seul tenant depuis les bords ; un trou fermé dans l'objet reste l'objet."""
    h, w, _ = a.shape
    yy, xx = np.mgrid[0:h, 0:w]; X = xx / w - 0.5; Y = yy / h - 0.5
    F = np.stack([np.ones_like(X), X, Y, X * X, X * Y, Y * Y], axis=-1)
    b = 3; anneau = np.zeros((h, w), bool); anneau[:b, :] = anneau[-b:, :] = True; anneau[:, :b] = anneau[:, -b:] = True
    s = a.max(axis=2) - a.min(axis=2)
    sel = anneau & (s < sat)
    if sel.sum() < 20: sel = anneau
    for _ in range(4):
        A = F[sel]; coef = np.linalg.lstsq(A, a[sel], rcond=None)[0]
        mod = F @ coef; d = np.abs(a - mod).max(axis=2)
        r = d[sel]; lim = max(0.02, np.median(r) + 2.5 * r.std())
        sel2 = sel & (d < lim)
        if sel2.sum() < 20 or sel2.sum() == sel.sum(): break
        sel = sel2
    # la texture : l'écart type local de la luminance (5 × 5, en flottants)
    def boite(z, r=2):
        p = np.pad(z, r + 1, mode='edge'); c = p.cumsum(0).cumsum(1); k = 2 * r + 1
        return (c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k])[:h, :w] / (k * k)
    Lm = a.mean(axis=2); std = np.sqrt(np.clip(boite(Lm * Lm) - boite(Lm) ** 2, 0, 1))
    # le fond : proche de la surface (largement), lisse, et sans saut d'un pixel à son voisin (un dégradé passe, un bord non)
    pret = (d < tol * 3) & (std < 0.035)
    vu = np.zeros((h, w), dtype=bool); q = deque()
    for y in range(h):
        for x in range(w):
            if (y < b or y >= h - b or x < b or x >= w - b) and pret[y, x] and d[y, x] < tol:
                vu[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft(); c0 = a[y, x]
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not vu[ny, nx] and pret[ny, nx] and np.abs(a[ny, nx] - c0).max() < 0.028:
                vu[ny, nx] = True; q.append((ny, nx))
    # les poches fermées du fond (entre un bras et le corps, sous une aile) : une grande plage lisse qui colle à la surface
    reste = pret & (d < tol) & ~vu; vu2 = np.zeros((h, w), bool); mini = max(60, h * w // 900)
    for y0 in range(h):
        for x0 in range(w):
            if reste[y0, x0] and not vu2[y0, x0]:
                comp = [(y0, x0)]; vu2[y0, x0] = True; k = 0
                while k < len(comp):
                    y, x = comp[k]; k += 1
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        ny, nx = y + dy, x + dx
                        if 0 <= ny < h and 0 <= nx < w and reste[ny, nx] and not vu2[ny, nx]:
                            vu2[ny, nx] = True; comp.append((ny, nx))
                if len(comp) >= mini:
                    for y, x in comp: vu[y, x] = True
    # les miettes de l'objet (le grain du sol, une ombre tachetée) : seules restent les pièces d'une taille qui compte
    obj = ~vu; vu3 = np.zeros((h, w), bool); comps = []
    for y0 in range(h):
        for x0 in range(w):
            if obj[y0, x0] and not vu3[y0, x0]:
                comp = [(y0, x0)]; vu3[y0, x0] = True; k = 0
                while k < len(comp):
                    y, x = comp[k]; k += 1
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        ny, nx = y + dy, x + dx
                        if 0 <= ny < h and 0 <= nx < w and obj[ny, nx] and not vu3[ny, nx]:
                            vu3[ny, nx] = True; comp.append((ny, nx))
                comps.append(comp)
    if comps:
        grand = max(len(c) for c in comps); seuil = max(h * w * 0.002, grand * 0.06)
        for c in comps:
            if len(c) < seuil:
                for y, x in c: vu[y, x] = True
    return vu

def traiter(src, e, nom, tailles):
    im = Image.open(src); im = ImageOps.exif_transpose(im).convert('RGB')
    if e.get('rot'): im = im.rotate(-e['rot'], resample=Image.BICUBIC, expand=True, fillcolor=(235, 235, 235))
    W0, H0 = im.size
    auto = e.get('fond', 'auto') == 'auto'
    # le fond du musée, analysé sur la photo entière (ses bords sont le fond), une fois réduite à 800 px
    if auto:
        k = 800 / max(W0, H0); pt = im.resize((max(8, int(W0 * k)), max(8, int(H0 * k))), Image.BILINEAR)
        m = fond_masque(np.asarray(pt, dtype=np.float32) / 255.0, e.get('tol', 0.06), e.get('sat', 0.16))
        msrc = Image.fromarray((m * 255).astype(np.uint8))
        msrc = msrc.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MaxFilter(3))   # les miettes, puis le liseré du fond
    c = e.get('crop', [0, 0, 1, 1])
    if c == 'auto':
        # la boîte de l'objet : tout ce qui n'est pas le fond, plus une marge
        ys, xs = np.nonzero(np.asarray(msrc) < 128); mg = e.get('marge', 0.05)
        c = [max(0, xs.min() / msrc.width - mg), max(0, ys.min() / msrc.height - mg), min(1, (xs.max() + 1) / msrc.width + mg), min(1, (ys.max() + 1) / msrc.height + mg)]
    x0, y0, x1, y1 = c
    TW, TH = tailles[0]
    ratio = TW / TH
    # la boîte demandée, élargie au format de la carte autour de son centre
    cx, cy = (x0 + x1) / 2 * W0, (y0 + y1) / 2 * H0
    bw, bh = (x1 - x0) * W0, (y1 - y0) * H0
    if bw / bh > ratio: bh = bw / ratio
    else: bw = bh * ratio
    box = (cx - bw / 2, cy - bh / 2, cx + bw / 2, cy + bh / 2)
    # hors de l'image : du fond, le noir
    big = Image.new('RGB', (int(round(bw)), int(round(bh))), (8, 7, 6))
    sx0, sy0 = max(0, int(box[0])), max(0, int(box[1])); sx1, sy1 = min(W0, int(box[2])), min(H0, int(box[3]))
    big.paste(im.crop((sx0, sy0, sx1, sy1)), (int(sx0 - box[0]), int(sy0 - box[1])))
    hors = Image.new('L', big.size, 255); hors.paste(0, (int(sx0 - box[0]), int(sy0 - box[1]), int(sx1 - box[0]), int(sy1 - box[1])))
    # travail à 2× la grande taille au plus (la netteté)
    WW = min(big.width, TW * 2); HH = int(round(WW / ratio))
    big = big.resize((WW, HH), Image.LANCZOS); hors = np.asarray(hors.resize((WW, HH), Image.BILINEAR), np.float32) / 255.0
    a = np.asarray(big, dtype=np.float32) / 255.0
    if auto:
        # le masque de la photo, recadré comme elle (le dehors est du fond), puis adouci
        mb = Image.new('L', (max(1, int(round(bw * k))), max(1, int(round(bh * k)))), 255)
        mb.paste(msrc.crop((int(sx0 * k), int(sy0 * k), max(int(sx0 * k) + 1, int(sx1 * k)), max(int(sy0 * k) + 1, int(sy1 * k)))), (int((sx0 - box[0]) * k), int((sy0 - box[1]) * k)))
        mb = mb.resize((WW, HH), Image.BILINEAR).filter(ImageFilter.GaussianBlur(e.get('flou', 1.4) * WW / 600))
        fond = np.maximum(np.asarray(mb, dtype=np.float32) / 255.0, hors)
    else:
        fond = hors
    obj = fond < 0.5
    # la lumière : la luminance, étalée entre ses percentiles sur l'objet seul, puis la « clarté » (un contraste local doux)
    L = a[..., 0] * 0.30 + a[..., 1] * 0.59 + a[..., 2] * 0.11
    vals = L[obj] if obj.sum() > 100 else L.ravel()
    lo, hi = np.percentile(vals, e.get('lo', 1.0)), np.percentile(vals, e.get('hi', 99.6))
    L = np.clip((L - lo) / max(1e-3, hi - lo), 0, 1)
    if e.get('inv'): L = 1 - L   # une gravure, un dessin à l'encre (le trait sombre sur le papier) : le trait devient l'or, le papier le noir
    Li = Image.fromarray((L * 255).astype(np.uint8))
    if e.get('lisse'): Li = Li.filter(ImageFilter.MedianFilter(e['lisse']))   # une fresque granuleuse : le grain du mur adouci
    Li = Li.filter(ImageFilter.UnsharpMask(radius=max(4, int(WW * 0.03)), percent=e.get('clarte', 45), threshold=0))
    Li = Li.filter(ImageFilter.UnsharpMask(radius=1.2, percent=e.get('nettete', 60), threshold=2))
    L = np.asarray(Li, dtype=np.float32) / 255.0
    g = e.get('gamma', 0.95); L = np.power(np.clip(L, 0, 1), g)
    # une légère courbe en S (des noirs profonds, des ors qui brillent)
    L = L + e.get('s', 0.10) * (L - 0.5) * (1 - np.abs(2 * L - 1))
    idx = np.clip((L * 255).round().astype(np.int32), 0, 255)
    col = LUT[idx]
    # une scène à fond perdu (un vase vu de près) : ses bords s'enfoncent dans le noir, l'œuvre sort de l'ombre
    if e.get('vig'):
        yy0, xx0 = np.mgrid[0:HH, 0:WW]
        rr = np.sqrt(((xx0 - WW / 2) / (WW / 2)) ** 2 + ((yy0 - HH / 2) / (HH / 2)) ** 2)
        t = np.clip((rr - 0.55) / 0.6, 0, 1); t = t * t * (3 - 2 * t)
        col = col * (1 - e['vig'] * t)[..., None] + FOND * (e['vig'] * t)[..., None]
    # le fond : le noir d'onyx, une lueur à peine plus chaude au centre
    yy, xx = np.mgrid[0:HH, 0:WW]
    r = np.sqrt(((xx - WW / 2) / (WW / 2)) ** 2 + ((yy - HH * 0.46) / (HH / 2)) ** 2)
    halo = np.clip(1 - r, 0, 1)[..., None] ** 1.6
    fondc = FOND + halo * np.array([22, 16, 8], dtype=np.float32) * e.get('halo', 1.0)
    out = col * (1 - fond[..., None]) + fondc * fond[..., None]
    # un grain très fin (l'or ne fait pas de marches dans le webp)
    rng = np.random.default_rng(7)
    out = out + rng.normal(0, 0.9, out.shape[:2])[..., None]
    img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    fichiers = []
    for i, (tw, th) in enumerate(tailles):
        f = os.path.join(SORTIE, nom + ('' if i == 0 else '-p') + '.webp')
        img.resize((tw, th), Image.LANCZOS).save(f, 'WEBP', quality=e.get('q', 70) if i == 0 else 70, method=6)
        fichiers.append(os.path.relpath(f, RACINE))
    return fichiers

REG_AVANT = []

def main():
    global REG_AVANT
    S = json.load(open(SPEC, encoding='utf-8'))
    try: REG_AVANT = json.load(open(os.path.join(SORTIE, 'registre.json'), encoding='utf-8'))['oeuvres']
    except Exception: REG_AVANT = []
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    tout = '--tout' in sys.argv
    reg = []; court = {}
    rates = []
    for e in S['oeuvres']:
        nom = e['id']
        fmt = e.get('format', 'carte'); wide = fmt in ('large', 'saison')
        tailles = {'large': [(1200, 675), (600, 338)], 'saison': [(1280, 540), (640, 270)], 'avatar': [(320, 320), (112, 112)]}.get(fmt, [(600, 800), (240, 320)])   # avatar : les objets du Pass (cos-…)
        f0 = os.path.join(SORTIE, nom + '.webp')
        try:
            if e['source'] == 'met':
                o = met(e['oid'])
                k = e.get('k', 0)
                url = o['primaryImage'] if k == 0 else o['additionalImages'][k - 1]
                info = {'musee': 'The Metropolitan Museum of Art', 'court': 'The Met', 'numero': o.get('accessionNumber'), 'objet': o['objectID'],
                        'titre_source': o.get('title') or o.get('objectName'), 'date_source': o.get('objectDate'), 'licence': 'CC0 1.0 (Open Access, domaine public)',
                        'lien': o.get('objectURL'), 'image': url}
            elif e['source'] == 'commons':
                c = commons(e['fichier'])
                url = c['url']
                info = {'musee': e.get('musee', 'Wikimedia Commons'), 'court': e.get('court', 'Wikimedia Commons'), 'numero': e.get('numero', ''),
                        'titre_source': e['fichier'], 'date_source': e.get('date', ''), 'licence': c['licence'], 'lien': c['page'], 'image': url,
                        'auteur_photo': c['auteur']}
            else:
                raise SystemExit('source inconnue : %s' % e['source'])
            if tout or nom in args or not os.path.exists(f0):
                try:
                    src = cache(url)
                except Exception:
                    if e['source'] != 'commons' or not c.get('repli'): raise
                    url = info['image'] = c['repli']; src = cache(url)   # l'original refusé : sa vignette standard de 500 px
                fichiers = traiter(src, e, nom, tailles)
                print('fait', nom, ' '.join('%s %d o' % (f, os.path.getsize(os.path.join(RACINE, f))) for f in fichiers))
            else:
                fichiers = [os.path.join('pass-art', nom + '.webp'), os.path.join('pass-art', nom + '-p.webp')]
                # l'image n'est pas refaite : le registre garde la source d'où elle a été tirée (l'original ou sa vignette)
                prec = {x['id']: x for x in REG_AVANT}.get(nom)
                if prec and prec.get('image') and prec.get('titre_source') == info.get('titre_source'): info['image'] = prec['image']
        except SystemExit:
            raise
        except Exception as err:
            # une source muette (une limite de requêtes) : l'image d'avant reste si elle existe, sinon la carte attend la prochaine fois
            rates.append(nom); print('raté', nom, ':', str(err)[:90])
            if not os.path.exists(f0): continue
            prec = {x['id']: x for x in REG_AVANT}.get(nom)
            if not prec: continue
            info = {k2: v for k2, v in prec.items() if k2 not in ('id', 'cartes', 'fichiers', 'titre', 'date', 'sujet')}
            fichiers = prec['fichiers']
        info.update({'id': nom, 'cartes': e.get('cartes', [nom]), 'fichiers': fichiers, 'titre': e['titre'], 'date': e.get('date_fr') or date_fr(info['date_source']),
                     'sujet': e.get('sujet', '')})
        reg.append(info)
        # le registre court de la page : [fichier, titre, date, musée court, focale x, focale y] ; « L:<carte> » pour une bannière
        for c in info['cartes']:
            court[('L:' if wide else '') + c] = [nom, e['titre'], info['date'], info['court'], e.get('fx', 50), e.get('fy', 42)]
    if rates: print('ratés (à refaire) :', ' '.join(rates))
    json.dump({'note': 'Les œuvres du Minotor Pass : chaque image, sa source et sa licence (outils/communaute/pass-art.py).',
               'oeuvres': reg}, open(os.path.join(SORTIE, 'registre.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    js = open(JS, encoding='utf-8').read()
    bloc = '/*PSA-REGISTRE*/var PSA_R=' + json.dumps(court, ensure_ascii=False, separators=(',', ':')) + ';/*/PSA-REGISTRE*/'
    js2 = re.sub(r'/\*PSA-REGISTRE\*/.*?/\*/PSA-REGISTRE\*/', lambda m: bloc, js, count=1, flags=re.S)
    if js2 == js and bloc not in js: raise SystemExit('pass-art.js : marques du registre introuvables')
    open(JS, 'w', encoding='utf-8').write(js2)
    garde = {os.path.basename(f) for x in reg for f in x['fichiers']}
    for f in os.listdir(SORTIE):
        if f.endswith('.webp') and f not in garde and not rates: os.remove(os.path.join(SORTIE, f)); print('retiré', f)
    tot = sum(os.path.getsize(os.path.join(SORTIE, f)) for f in os.listdir(SORTIE))
    print('ok', len(reg), 'images,', len(court), 'cartes,', tot, 'octets dans pass-art/')

main()
