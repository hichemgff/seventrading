#!/usr/bin/env python3
"""Les œuvres du Minotor Pass (outils/communaute/pass-art.py ; 7 novembre 2026).

  python3 -I outils/communaute/pass-art.py            # fabrique ce qui manque
  python3 -I outils/communaute/pass-art.py --tout     # refait toutes les images
  python3 -I outils/communaute/pass-art.py zeus hydre # refait ces cartes seulement
  python3 -I outils/communaute/pass-art.py --large [cos-b-nuit …]   # les versions larges des bannières seulement (9 novembre 2026)

Lit pass-art-oeuvres.json (le choix : la carte, l'œuvre, son recadrage), vérifie la licence à la source (le Met : isPublicDomain,
Open Access CC0 ; Wikimedia Commons : « Public domain » ou « CC0 » seulement ; la Library of Congress, `source: "loc"` et son
numéro (`loc`, ou `lccn` par les « Prints & Photographs ») : « No known restrictions », le domaine public, ou la division des cartes et
sa phrase « free to use and reuse » ; la NASA : une œuvre du gouvernement des États-Unis), télécharge l'image, la recadre et lui donne le
traitement de Minotor — l'or sur le noir (un duotone : le noir, le bronze, l'or, le champagne), le fond du musée effacé —, puis
écrit à la racine du dépôt :
  pass-art/<nom>.webp (la grande : 600 × 800, ou 1200 × 675 pour une bannière) et pass-art/<nom>-p.webp (la petite : 240 × 320, ou 600 × 338) ;
  pour une bannière qui a `l`, sa version large (l'en-tête d'un profil) : pass-art/<nom>-l.webp (2640 × 440) et <nom>-l-p.webp (1320 × 220) ;
  pass-art/registre.json : le registre des sources (musée, numéro, titre, date, licence, lien), une entrée par image ;
et réécrit le registre court de outils/communaute/pass-art.js (entre /*PSA-REGISTRE*/ et /*/PSA-REGISTRE*/).
Les originaux restent en cache hors du dépôt (~/.cache/minotor-pass-art, ou PASS_ART_CACHE). Puis : python3 -I outils/comparateur/injecte.py.
"""
import io, json, os, re, sys, time, hashlib, urllib.request, urllib.parse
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
    # une adresse qui porte une espace ou un accent (le Met : « …/DP102163 .jpg ») est encodée ; ce qui l'est déjà (%20, %27) ne change
    # pas, et le cache garde le nom tiré de l'adresse telle que la source la donne
    url = urllib.parse.quote(url, safe=":/?#[]@!$&'()*+,;=%~")
    for i in range(essais):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as r:
                return r.read()
        except Exception as e:
            if i == essais - 1: raise
            # Commons limite les requêtes (429) et dit combien attendre (Retry-After) : on attend ce qu'il demande, une seule
            # requête à la fois ; au-delà de deux minutes (un original refusé : 600 s), inutile d'insister
            ra = getattr(e, 'headers', None) and e.headers.get('Retry-After')
            if '429' in str(e) and ra and ra.isdigit():
                if int(ra) > 120: raise
                time.sleep(int(ra) + 2 + 3 * i)
            else:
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

def loc(num, tif=False):
    """La Library of Congress (loc.gov, 9 novembre 2026) : la notice d'un numéro (LCCN) ; seulement « No known restrictions on
    publication » ou le domaine public lus dans la notice. L'image : la plus grande de service (1 024 px), ou l'original (TIFF) quand
    l'entrée le demande (`tif`) — un recadrage serré."""
    f = os.path.join(CACHE, 'loc-%s.json' % num)
    if not os.path.exists(f):
        b = get('https://www.loc.gov/item/%s/?fo=json' % num); open(f, 'wb').write(b)
    d = json.load(open(f)); it = d['item']
    ra = it.get('rights_advisory') or ''
    ra = ' '.join(ra) if isinstance(ra, list) else ra
    # la division des cartes (Geography and Map Division) n'écrit pas d'avis sur la notice : « free to use and reuse unless a Rights
    # Advisory statement is present » — sans avis, sa phrase vaut
    dr = re.sub('<[^>]+>', '', ' '.join(it.get('rights') or []) if isinstance(it.get('rights'), list) else str(it.get('rights') or ''))
    if not ra and re.search(r'free to use and reuse unless a Rights Advisory', dr):
        ra = 'Free to use and reuse (Geography and Map Division)'
    if not re.search(r'no known restrictions|public domain|free to use and reuse', ra, re.I):
        raise SystemExit('Library of Congress %s : « %s » (seulement « No known restrictions » ou le domaine public)' % (num, ra[:80]))
    imgs = []
    for r in d.get('resources', [])[:1]:
        for x in (r.get('files') or [[]])[0]:
            if (x.get('mimetype') or '').startswith('image/'): imgs.append(x)
    jpg = max((x for x in imgs if x['url'].endswith('.jpg')), key=lambda x: x.get('width') or 0)
    url = jpg['url']
    if tif:
        t = [x['url'] for x in imgs if x['url'].endswith('.tif')]
        if t: url = t[-1] if tif == 'a' else t[0]
    titre = it.get('title') or ''
    titre = titre[0] if isinstance(titre, list) else titre
    rep = it.get('reproduction_number') or ''
    rep = rep[0] if isinstance(rep, list) else rep
    return {'url': url, 'page': 'https://www.loc.gov/item/%s/' % num, 'titre': titre, 'date': it.get('date') or '',
            'numero': 'LCCN %s' % num + (' · ' + rep.split(' (')[0] if rep else ''),
            'licence': 'Public domain (Library of Congress : « %s »)' % ra.split(' See ')[0].strip().rstrip('.'),
            'auteur': ', '.join(it.get('contributor_names') or it.get('creators') or [])[:200] if isinstance(it.get('contributor_names') or [], list) else ''}

# La Library of Congress (9 novembre 2026, les grands événements des marchés) : la notice (l'API des « Prints & Photographs »,
# /pictures/item/<numéro>/?fo=json, plus sûre que /item/ qui tombe souvent) ; seulement ce qu'elle dit libre — « No known restrictions
# on publication » (Detroit Publishing, Bain, Harris & Ewing, Highsmith, Gottscho-Schleisner…), « No known copyright restriction »
# (le New York World-Telegram), le domaine public ; l'image : sa grande version (1 024 px, `large`), `k` = la ressource.
def loc_pp(lccn):
    f = os.path.join(CACHE, 'loc-%s.json' % lccn)
    if not os.path.exists(f):
        try: b = get('https://www.loc.gov/pictures/item/%s/?fo=json' % lccn)
        except Exception as x:
            if '404' not in str(x): raise
            b = get('https://www.loc.gov/item/%s/?fo=json' % lccn)   # une notice que l'ancienne API ne connaît pas
        open(f, 'wb').write(b)
    d = json.load(open(f)); it = d['item']
    droits = it.get('rights_information') or it.get('rights_advisory') or ''
    if isinstance(droits, list): droits = ' '.join(droits)
    droits = re.sub(r'\s+', ' ', droits).strip()
    if not re.match(r'(no known (copyright )?restrictions?\b|public domain)', droits, re.I):
        raise SystemExit('LoC %s : droits « %s » refusés (seulement « No known restrictions » ou le domaine public)' % (lccn, droits[:80]))
    return d, droits

def loc_image(d, k=0):
    # la grande version (1 024 px) : `large` dans la notice des « Prints & Photographs », sinon le plus grand JPEG des fichiers
    # (la notice revient parfois sous la forme de /item/)
    r = d['resources'][k]
    if r.get('large') and 'notdig' not in r['large']: return r['large']
    js = [f for g in r.get('files') or [] for f in (g if isinstance(g, list) else [g]) if f.get('mimetype') == 'image/jpeg' and (f.get('width') or 0) <= 2000]
    if not js: raise ValueError('LoC : aucune image JPEG (pas numérisée)')
    return max(js, key=lambda f: f.get('width') or 0)['url']

# La NASA (images-api.nasa.gov) : une œuvre du gouvernement des États-Unis, sans droit d'auteur — sauf ce qu'un partenaire signe
# (l'ESA, la JAXA, une agence de presse) : refusé.
def nasa(nid):
    f = os.path.join(CACHE, 'nasa-%s.json' % re.sub(r'[^\w.-]', '_', nid))
    if not os.path.exists(f):
        m = json.loads(get('https://images-api.nasa.gov/search?' + urllib.parse.urlencode({'nasa_id': nid})))['collection']['items'][0]['data'][0]
        a = [x['href'] for x in json.loads(get('https://images-api.nasa.gov/asset/' + urllib.parse.quote(nid)))['collection']['items']]
        open(f, 'w').write(json.dumps({'m': m, 'a': a}))
    d = json.load(open(f)); m = d['m']
    qui = ' '.join(str(m.get(k, '')) for k in ('photographer', 'secondary_creator', 'description', 'title'))
    if re.search(r'\bESA\b|JAXA|Roscosmos|CSA|©|copyright|Getty|Reuters|AP Photo', qui, re.I):
        raise SystemExit('NASA %s : un partenaire ou des droits sont nommés (%s)' % (nid, qui[:80]))
    url = next((h for h in d['a'] if '~large.' in h), None) or next((h for h in d['a'] if '~orig.' in h), d['a'][0])
    return m, url.replace('http://', 'https://')

# La Library of Congress et la NASA (9 novembre 2026, les cartes de la culture : une scène du domaine public qui raconte un mème,
# un film ou un livre ; trois chantiers à la fois, ne pas marteler Commons). La LoC : seulement « No known restrictions » ou le
# domaine public lus sur la notice ; le TIFF maître s'il reste raisonnable (60 Mo au plus), sinon la plus grande image servie (`v.jpg`), sinon `r.jpg`.
# La NASA : une œuvre du gouvernement des États-Unis (domaine public), la plus grande des images de l'asset (`~large`, `~orig`).
def loc_c(pk):
    f = os.path.join(CACHE, 'loc-%s.json' % pk)
    if not os.path.exists(f):
        b = get('https://www.loc.gov/pictures/item/%s/?fo=json' % pk); open(f, 'wb').write(b)
    d = json.load(open(f)); it = d['item']
    droits = ' '.join(str(it.get(k) or '') for k in ('rights_information', 'rights_advisory')).strip()
    if not re.search(r'no known restrictions|public domain', droits, re.I):
        raise SystemExit('LoC %s : droits « %s » refusés (seulement « No known restrictions » ou le domaine public)' % (pk, droits[:120]))
    r = (d.get('resources') or [{}])[0]
    if 'files' in r:   # la notice au format récent de loc.gov : des listes de fichiers {mimetype, size, width, url}
        fs = [x for g in r['files'] for x in g]
        tif = [x for x in fs if x.get('mimetype') == 'image/tiff' and 0 < (x.get('size') or 0) <= 60e6]
        jpg = sorted([x for x in fs if x.get('mimetype') == 'image/jpeg'], key=lambda x: -(x.get('width') or 0))
        cand = [x['url'] for x in tif + jpg]
    else:
        cand = [r.get('larger') if str(r.get('larger', '')).endswith('.tif') and 0 < (r.get('larger_s') or 0) <= 60e6 else None,
                r.get('large') if str(r.get('large', '')).endswith('.jpg') and (r.get('large_s') or 0) > 0 else None, r.get('medium'), r.get('small')]
    url = next((u for u in cand if u), None)
    if not url: raise SystemExit('LoC %s : aucune image' % pk)
    lien = it.get('link') or 'https://www.loc.gov/pictures/item/%s/' % pk
    if lien.startswith('//'): lien = 'https:' + lien
    return {'url': url, 'titre': it.get('title'), 'date': it.get('created_published_date'),
            'numero': (it.get('reproduction_number') or it.get('call_number') or '').strip().split('\n')[0].strip(), 'lien': lien, 'droits': droits}


def nasa_c(nid):
    f = os.path.join(CACHE, 'nasa-%s.json' % hashlib.sha1(nid.encode()).hexdigest()[:16])
    if not os.path.exists(f):
        b1 = get('https://images-api.nasa.gov/search?' + urllib.parse.urlencode({'nasa_id': nid}))
        b2 = get('https://images-api.nasa.gov/asset/' + urllib.parse.quote(nid))
        open(f, 'w').write(json.dumps({'s': json.loads(b1), 'a': json.loads(b2)}))
    d = json.load(open(f)); m = d['s']['collection']['items'][0]['data'][0]
    hs = [x['href'].replace('http://', 'https://') for x in d['a']['collection']['items']]
    url = next((h for suf in ('~large.jpg', '~orig.jpg', '~medium.jpg') for h in hs if h.endswith(suf)), None)
    if not url: raise SystemExit('NASA %s : aucune image' % nid)
    return {'url': url, 'titre': m.get('title'), 'date': (m.get('date_created') or '')[:10], 'centre': m.get('center'),
            'lien': 'https://images.nasa.gov/details/' + urllib.parse.quote(nid)}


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

def papier(L, r):
    """Le niveau du papier (ou du fond clair d'un vase) autour de chaque point : le plus clair alentour — un maximum local pris sur
    une image réduite, puis adouci — ; r : le rayon, en fraction de la largeur. Diviser la lumière par lui efface les taches, le ton
    de la plaque et l'ombre d'un vase qui tourne, et garde le trait."""
    h, w = L.shape; f = max(1, int(round(w * r / 3)))
    H2, W2 = -(-h // f) * f, -(-w // f) * f
    p = np.pad(L, ((0, H2 - h), (0, W2 - w)), mode='edge').reshape(H2 // f, f, W2 // f, f).max(axis=(1, 3))
    im = Image.fromarray((np.clip(p, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2))
    return np.asarray(im.resize((w, h), Image.BILINEAR), np.float32) / 255.0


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
    mx = e.get('mix', [0.30, 0.59, 0.11])   # le mélange des couches (un ciel bleu plus sombre : plus de rouge, moins de bleu)
    L = a[..., 0] * mx[0] + a[..., 1] * mx[1] + a[..., 2] * mx[2]
    # une gravure, un dessin, un vase à fond blanc (8 novembre 2026) : le papier ramené à un même blanc avant d'être passé au noir
    if e.get('plat'): L = np.clip(L / np.maximum(papier(L, e['plat']), 0.08), 0, 1)
    vals = L[obj] if obj.sum() > 100 else L.ravel()
    lo, hi = np.percentile(vals, e.get('lo', 1.0)), np.percentile(vals, e.get('hi', 99.6))
    L = np.clip((L - lo) / max(1e-3, hi - lo), 0, 1)
    if e.get('inv'):
        # une gravure, un dessin à l'encre, un vase à fond blanc (le trait sombre sur le papier) : le trait devient l'or, le papier le noir
        Lp = L; L = 1 - L
        if e.get('positif'):
            # une photographie dans la page (un portrait dans un journal) : elle reste dans son sens, jamais en négatif
            m = np.zeros_like(L)
            for x0, y0, x1, y1 in e['positif']: m[int(y0 * HH):int(y1 * HH), int(x0 * WW):int(x1 * WW)] = 1
            m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(WW * 0.004)), np.float32) / 255.0
            L = L * (1 - m) + np.power(Lp, e.get('positif_gamma', 1.0)) * m
    Li = Image.fromarray((L * 255).astype(np.uint8))
    if e.get('lisse'): Li = Li.filter(ImageFilter.MedianFilter(e['lisse']))   # une fresque granuleuse : le grain du mur adouci
    Li = Li.filter(ImageFilter.UnsharpMask(radius=max(4, int(WW * 0.03)), percent=e.get('clarte', 45), threshold=0))
    Li = Li.filter(ImageFilter.UnsharpMask(radius=1.2, percent=e.get('nettete', 60), threshold=2))
    L = np.asarray(Li, dtype=np.float32) / 255.0
    g = e.get('gamma', 0.95); L = np.power(np.clip(L, 0, 1), g)
    # une légère courbe en S (des noirs profonds, des ors qui brillent)
    L = L + e.get('s', 0.10) * (L - 0.5) * (1 - np.abs(2 * L - 1))
    if e.get('plafond'): L = L * e['plafond']   # un papier clair qui reste l'or, sans monter au champagne
    idx = np.clip((L * 255).round().astype(np.int32), 0, 255)
    col = LUT[idx]
    # une scène à fond perdu (un vase vu de près) : ses bords s'enfoncent dans le noir, l'œuvre sort de l'ombre
    if e.get('vig'):
        yy0, xx0 = np.mgrid[0:HH, 0:WW]
        rr = np.sqrt(((xx0 - WW / 2) / (WW / 2)) ** 2 + ((yy0 - HH / 2) / (HH / 2)) ** 2)
        t = np.clip((rr - 0.55) / 0.6, 0, 1); t = t * t * (3 - 2 * t)
        col = col * (1 - e['vig'] * t)[..., None] + FOND * (e['vig'] * t)[..., None]
    # un ciel ou une marge claire en haut : le haut qui s'enfonce dans le noir ([force, jusqu'où], en fraction de la hauteur)
    if e.get('haut'):
        fh, jh = e['haut']; u = np.clip(1 - np.arange(HH, dtype=np.float32) / (HH * jh), 0, 1); u = u * u * (3 - 2 * u)
        k = (fh * u)[:, None, None]; col = col * (1 - k) + FOND * k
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

# ── Les bannières du Pass (format « banniere », 7 novembre 2026) : une scène plein cadre, cadrée de l'intérieur de l'œuvre ──
# Une gravure de luxe plutôt qu'une vieille photo sépia : de vrais noirs, un or franc au milieu, des lumières champagne ; le
# contraste local qui sculpte la scène, la netteté fine, un grain d'argent ; jamais le bord du papier, de la plaque ou du cadre
# (le recadrage reste DANS l'œuvre : il rétrécit au format, il ne complète jamais avec du noir).
STOPS_BAN = [(0.00, (5, 4, 3)), (0.09, (12, 9, 6)), (0.24, (40, 28, 12)), (0.42, (98, 69, 28)), (0.58, (160, 118, 50)),
             (0.73, (212, 168, 88)), (0.87, (241, 214, 152)), (1.00, (255, 248, 230))]


def lut_ban():
    x = np.linspace(0, 1, 256); out = np.zeros((256, 3), dtype=np.float32)
    for c in range(3):
        out[:, c] = np.interp(x, [s[0] for s in STOPS_BAN], [s[1][c] for s in STOPS_BAN])
    return out
LUT_BAN = lut_ban()


def flou(L, r, ry=None):
    """Un flou presque gaussien d'une luminance en flottants (trois passes de boîte, en sommes cumulées ; r : l'écart type ;
    ry : un autre écart type en hauteur — la version large étire sa scène en largeur, elle garde ses lignes d'horizon)."""
    demi = lambda s: max(1, int(round(np.sqrt(12 * s * s / 3 + 1))) // 2)   # le demi-côté de la boîte pour trois passes
    kx = demi(r); ky = kx if ry is None else demi(ry)

    def boite(z, ax):
        k = ky if ax == 0 else kx
        p = np.pad(z, [((k + 1, k) if a == ax else (0, 0)) for a in range(2)], mode='edge')
        c = np.cumsum(p, axis=ax, dtype=np.float64)
        n = 2 * k + 1
        return ((np.take(c, range(n, c.shape[ax]), axis=ax) - np.take(c, range(0, c.shape[ax] - n), axis=ax)) / n).astype(np.float32)
    z = np.asarray(L, dtype=np.float32)
    for _ in range(3):
        z = boite(boite(z, 0), 1)
    return z


def ban_ouvrir(src, e):
    im = Image.open(src); im = ImageOps.exif_transpose(im).convert('RGB')
    if e.get('rot'): im = im.rotate(-e['rot'], resample=Image.BICUBIC, expand=False)
    return im


def ban_boite(im, e, ratio):
    """La boîte de la scène dans l'original (en pixels, flottants) : le recadrage `crop` rétréci au format, puis la marge de sûreté."""
    W0, H0 = im.size
    x0, y0, x1, y1 = e.get('crop', [0, 0, 1, 1])
    bx0, by0, bx1, by1 = x0 * W0, y0 * H0, x1 * W0, y1 * H0
    bw, bh = bx1 - bx0, by1 - by0
    ax, ay = e.get('ax', 0.5), e.get('ay', 0.5)   # où garder la boîte quand elle rétrécit au format (0 : à gauche / en haut)
    if bw / bh > ratio:
        nw = bh * ratio; bx0 = bx0 + (bw - nw) * ax; bw = nw
    else:
        nh = bw / ratio; by0 = by0 + (bh - nh) * ay; bh = nh
    # une marge de sûreté rentrée (1,5 % de chaque côté, au même format) : jamais le liseré d'un cadre, d'une toile ou d'une plaque
    rg = e.get('rogne', 0.015); bx0 += bw * rg; by0 += bh * rg; bw *= 1 - 2 * rg; bh *= 1 - 2 * rg
    return bx0, by0, bw, bh


def traiter_banniere(src, e, nom, tailles):
    im = ban_ouvrir(src, e)
    TW, TH = tailles[0]; ratio = TW / TH
    bx0, by0, bw, bh = ban_boite(im, e, ratio)
    box = (int(round(bx0)), int(round(by0)), int(round(bx0 + bw)), int(round(by0 + bh)))
    c = im.crop(box)
    # le travail à 1,5 fois la grande taille (au plus la définition de l'original) : la netteté, puis une réduction propre
    WW = min(c.width, int(TW * 1.5)); HH = int(round(WW / ratio))
    c = c.resize((WW, HH), Image.LANCZOS)
    col = ban_couleurs(c, e)
    img = Image.fromarray(np.clip(col, 0, 255).astype(np.uint8))
    fichiers = []
    for i, (tw, th) in enumerate(tailles):
        f = os.path.join(SORTIE, nom + ('' if i == 0 else '-p') + '.webp')
        r1 = img.resize((tw, th), Image.LANCZOS)
        # une gravure très fouillée (un trait par pixel) : adoucie d'un rien pour tenir sous la limite de poids
        if i == 0 and e.get('doux'): r1 = r1.filter(ImageFilter.GaussianBlur(e['doux']))
        # la qualité la plus haute qui tient sous la cible (la grande : 180 Ko au plus, sous la limite de 190 Ko du dépôt)
        ban_ecrire(r1, e, f, 11 + i, e.get('q', 72) if i == 0 else e.get('qp', 74), e.get('cible', 180000) if i == 0 else 70000)
        fichiers.append(os.path.relpath(f, RACINE))
    return fichiers


# ── La version large des bannières (9 novembre 2026) : la bande de l'en-tête d'un profil de la Communauté ──
# Une bande très basse (de 3:1 au téléphone à 7:1 et plus sur un grand écran) : la scène 16:9 y était rognée en haut et en bas,
# le sujet coupé. La version large pose LA ZONE DU SUJET (`l.zone` : une boîte de l'original, dans l'œuvre — jamais le bord du
# papier, de la plaque ni du cadre — ; d'office la scène 16:9 entière) sur toute la hauteur d'une bande de 6:1, au milieu, et
# prolonge ses deux côtés dans la même gravure : un fond tiré de la scène elle-même (reprise au-delà de ses bords, puis très
# floutée — le reflet ne se voit plus — et assombrie), sur lequel la zone se pose en fondu, et qui s'éteint jusqu'au noir d'onyx
# aux deux bouts — ni couture ni bande nette. La page la pose sur toute la hauteur de la bande (`auto 100%`) : la zone se voit
# en entier à toutes les largeurs ; au-delà de 6:1, l'onyx de la page continue celui des bouts.
LARGE = [(2640, 440), (1320, 220)]   # la grande : la double densité et le téléphone ; la petite : la simple densité (214 px de haut)


def traiter_large(src, e, nom, tailles=LARGE):
    L = e.get('l') or {}
    im = ban_ouvrir(src, e)
    W0, H0 = im.size
    if L.get('zone'):   # la zone du sujet, en fractions de l'original (dans l'œuvre : jamais le bord du papier ni du cadre)
        x0, y0, x1, y1 = L['zone']; bx0, by0, bw, bh = x0 * W0, y0 * H0, (x1 - x0) * W0, (y1 - y0) * H0
    else:
        bx0, by0, bw, bh = ban_boite(im, e, 1200 / 675)
    TW, TH = tailles[0]
    HH = int(round(TH * 1.5)); WC = int(round(HH * TW / TH)); WZ = int(round(HH * bw / bh))
    if WZ > WC - 40: raise SystemExit('%s : la zone de la version large est plus large que la bande' % nom)
    c = im.crop((int(round(bx0)), int(round(by0)), int(round(bx0 + bw)), int(round(by0 + bh)))).resize((WZ, HH), Image.LANCZOS)
    # le même traitement que la 16:9 (sa clarté rapportée à la hauteur) ; les bords de la zone presque pas assombris : c'est
    # l'extension qui s'éteint
    e2 = dict(e); e2.update({'vig': L.get('vig', 0.1), 'bas': L.get('bas', 0.0), 'fx': L.get('fx', 50), 'fy': L.get('fy', 50)})
    for k2 in ('gamma', 'noir', 'clarte', 'lo', 'hi', 's'):
        if k2 in L: e2[k2] = L[k2]
    col = ban_couleurs(c, e2, rayon_h=16 / 9)
    # l'extension, dans la lumière de la gravure (sa valeur sur le dégradé STOPS_BAN, retrouvée couleur par couleur : assombrie, elle
    # reste de l'or — jamais un beige gris) : la scène reprise au-delà de ses bords (une continuité de tons : le ciel en haut, le sol
    # en bas)…
    pg = (WC - WZ) // 2; pd = WC - WZ - pg
    xx = np.arange(WC, dtype=np.float32)
    d = np.maximum(np.maximum(pg - xx, xx - (pg + WZ - 1)), 0)
    lum = LUT_BAN @ np.array([0.30, 0.59, 0.11], np.float32)   # croissante d'un bout à l'autre du dégradé
    V = np.interp(col @ np.array([0.30, 0.59, 0.11], np.float32), lum, np.linspace(0, 1, 256)).astype(np.float32)
    fond = np.pad(V, ((0, 0), (pg, pd)), mode='symmetric')
    D = np.where(xx < pg, pg, pd).astype(np.float32)
    u = np.clip(d / np.maximum(D, 1), 0, 1)
    # … très floutée : deux flous, l'un près de la zone (la scène s'y prolonge sans qu'aucune forme ne s'y répète), l'autre bien
    # plus fort au loin (une lumière, plus une image) ; assombrie, elle s'éteint jusqu'à l'onyx aux deux bouts
    vf = L.get('vfac', 0.7); s1 = L.get('flou1', 60); sf = L.get('flou', 200)
    t = np.clip(u / L.get('loin', 0.35), 0, 1); t = (t * t * (3 - 2 * t))[None, :]
    fond = flou(fond, s1, s1 * vf) * (1 - t) + flou(fond, sf, sf * vf) * t
    fond = fond * (L.get('fond', 0.85) * (1 - u) ** L.get('fondu', 1.6))[None, :]
    out = np.stack([np.interp(fond, np.linspace(0, 1, 256), LUT_BAN[:, ch]) for ch in range(3)], axis=-1).astype(np.float32)
    # la zone en fondu sur son fond (`plume` : la part de sa largeur, de chaque côté, qui passe du fond à la scène)
    pl = max(1, int(WZ * L.get('plume', 0.14))); zx = np.arange(WZ, dtype=np.float32)
    a_ = np.clip(np.minimum(zx + 0.5, WZ - zx - 0.5) / pl, 0, 1); a_ = (a_ * a_ * (3 - 2 * a_))[None, :, None]
    out[:, pg:pg + WZ] = col * a_ + out[:, pg:pg + WZ] * (1 - a_)
    img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    fichiers = []
    for i, (tw, th) in enumerate(tailles):
        f1 = os.path.join(SORTIE, nom + ('-l' if i == 0 else '-l-p') + '.webp')
        r1 = img.resize((tw, th), Image.LANCZOS)
        if i == 0 and e.get('doux'): r1 = r1.filter(ImageFilter.GaussianBlur(e['doux']))
        # légères : 150 Ko au plus pour la grande, 50 Ko pour la petite
        ban_ecrire(r1, e, f1, 21 + i, L.get('q', 72) if i == 0 else L.get('qp', 74), L.get('cible', 150000) if i == 0 else 50000)
        fichiers.append(os.path.relpath(f1, RACINE))
    return fichiers, round(WZ / WC, 3)


def ban_ecrire(r1, e, f, graine, q, cible):
    """Le grain d'argent posé à la taille finale, puis le webp de la qualité la plus haute qui tient sous la cible (`q` → 34)."""
    x = np.asarray(r1, np.float32)
    # le grain d'argent, à la taille finale (un pixel : pas de marches dans l'or, rien de flou), plus fin dans les noirs
    g = np.random.default_rng(graine).normal(0, e.get('grain', 0.8), x.shape[:2])[..., None]
    x = x + g * (0.35 + 0.65 * np.clip(x.mean(axis=2, keepdims=True) / 90.0, 0, 1))
    im8 = Image.fromarray(np.clip(x, 0, 255).astype(np.uint8))
    while True:
        buf = io.BytesIO(); im8.save(buf, 'WEBP', quality=q, method=6)
        if buf.tell() <= cible or q <= 34: break
        q -= 3
    open(f + '.tmp', 'wb').write(buf.getvalue()); os.replace(f + '.tmp', f)   # d'un coup : jamais un fichier à moitié écrit servi
    return q


def ban_couleurs(c, e, rayon_h=None):
    """Le traitement « bannière » d'une boîte déjà mise à sa taille de travail (une image PIL) : la gravure de luxe, en couleurs
    flottantes (HH × WW × 3). `rayon_h` : la clarté rapportée à la hauteur (la version large : une boîte d'un autre format garde
    le même modelé qu'en 16:9)."""
    WW, HH = c.size
    a = np.asarray(c, dtype=np.float32) / 255.0
    mx = e.get('mix', [0.30, 0.59, 0.11])   # le mélange des couches : un ciel bleu plus sombre, une lumière chaude plus claire…
    L = a[..., 0] * mx[0] + a[..., 1] * mx[1] + a[..., 2] * mx[2]
    if e.get('lisse'): L = np.asarray(Image.fromarray((L * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(e['lisse'])), np.float32) / 255.0
    lo, hi = np.percentile(L, e.get('lo', 0.6)), np.percentile(L, e.get('hi', 99.7))
    L = np.clip((L - lo) / max(1e-3, hi - lo), 0, 1)
    if e.get('inv'): L = 1 - L   # une gravure au trait : le trait devient l'or, le papier le noir
    # le contraste local (la « clarté ») : la scène se sculpte, les grandes masses gardent leur valeur
    r = max(6, (WW if rayon_h is None else HH * rayon_h) * e.get('rayon', 0.022))
    L = np.clip(L + e.get('clarte', 0.55) * (L - flou(L, r)), 0, 1)
    # le détail fin, sans halo
    L = np.clip(L + e.get('nettete', 0.7) * (L - flou(L, 1.1)), 0, 1)
    # la courbe : le point noir (de vrais noirs), le gamma, une courbe en S (des ors qui brillent)
    b = e.get('noir', 0.05); L = np.clip((L - b) / (1 - b), 0, 1)
    L = np.power(L, e.get('gamma', 1.0))
    s = e.get('s', 0.22); L = np.clip(L + s * (L - 0.5) * (1 - np.abs(2 * L - 1)), 0, 1)
    col = LUT_BAN[np.clip((L * 255).round().astype(np.int32), 0, 255)]
    # la composition pour le texte : les bords qui s'apaisent autour du point focal, et, si on le demande, le bas qui s'enfonce
    # dans le noir (là où se posent le pseudo et les chiffres)
    yy, xx = np.mgrid[0:HH, 0:WW]
    fx, fy = e.get('fx', 50) / 100.0, e.get('fy', 40) / 100.0
    rr = np.sqrt(((xx / WW - fx) / 0.75) ** 2 + ((yy / HH - fy) / 0.75) ** 2)
    t = np.clip((rr - 0.45) / 0.7, 0, 1); t = t * t * (3 - 2 * t)
    k = e.get('vig', 0.3) * t
    bas = e.get('bas', 0.0)
    if bas:
        d0 = e.get('bas_de', 0.55); u = np.clip((yy / HH - d0) / (1 - d0), 0, 1)
        k = 1 - (1 - k) * (1 - bas * u * u * (3 - 2 * u))
    return col * (1 - k)[..., None] + np.array([5, 4, 3], np.float32) * k[..., None]


REG_AVANT = []

def main():
    global REG_AVANT
    S = json.load(open(SPEC, encoding='utf-8'))
    try: REG_AVANT = json.load(open(os.path.join(SORTIE, 'registre.json'), encoding='utf-8'))['oeuvres']
    except Exception: REG_AVANT = []
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    tout = '--tout' in sys.argv
    seul_l = '--large' in sys.argv   # les versions larges seulement (les 16:9 ne sont refaites que si elles manquent)
    reg = []; court = {}
    rates = []
    for e in S['oeuvres']:
        nom = e['id']
        fmt = e.get('format', 'carte'); wide = fmt in ('large', 'saison', 'banniere')
        tailles = {'large': [(1200, 675), (600, 338)], 'banniere': [(1200, 675), (600, 338)], 'saison': [(1280, 540), (640, 270)],
                   'avatar': [(320, 320), (112, 112)]}.get(fmt, [(600, 800), (240, 320)])   # avatar, banniere : les objets du Pass (cos-…)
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
            elif e['source'] == 'loc':
                if e.get('loc'):
                    c = loc(e['loc'], e.get('tif'))
                    url = c['url']
                    info = {'musee': e.get('musee', 'Library of Congress, Prints & Photographs Division'), 'court': 'Library of Congress',
                            'numero': c['numero'], 'titre_source': c['titre'], 'date_source': c['date'], 'licence': c['licence'],
                            'lien': c['page'], 'image': url, 'auteur_photo': c['auteur']}
                elif e.get('lccn'):
                    d, droits = loc_pp(e['lccn']); it = d['item']
                    url = loc_image(d, e.get('k', 0))
                    qui = '; '.join(x.get('title', '') for x in it.get('creators') or [])
                    info = {'musee': 'Library of Congress, Prints & Photographs Division' + (' (%s)' % qui if qui else ''), 'court': 'Library of Congress',
                            'numero': it.get('reproduction_number') or ('LCCN ' + e['lccn']), 'objet': e['lccn'],
                            'titre_source': it.get('title'), 'date_source': it.get('date') or it.get('created_published_date') or '',
                            'licence': 'Public domain — Library of Congress : « %s »' % droits[:160], 'lien': 'https://www.loc.gov/pictures/item/%s/' % e['lccn'],
                            'image': url, 'auteur_photo': qui[:200]}
                else:
                    c = loc_c(e['oid']); url = c['url']
                    info = {'musee': 'Library of Congress, Prints and Photographs Division', 'court': 'Library of Congress', 'numero': c['numero'] or str(e['oid']),
                            'objet': str(e['oid']), 'titre_source': c['titre'], 'date_source': c['date'],
                            'licence': 'Public domain (Library of Congress : « %s »)' % c['droits'].rstrip('.'), 'lien': c['lien'], 'image': url}
            elif e['source'] == 'nasa':
                if e.get('nasa'):
                    m, url = nasa(e['nasa'])
                    info = {'musee': 'NASA (%s)' % m.get('center', ''), 'court': 'NASA', 'numero': e['nasa'], 'objet': e['nasa'],
                            'titre_source': m.get('title'), 'date_source': (m.get('date_created') or '')[:10],
                            'licence': 'Public domain — NASA, œuvre du gouvernement des États-Unis', 'lien': 'https://images.nasa.gov/details/' + urllib.parse.quote(e['nasa']),
                            'image': url, 'auteur_photo': (m.get('photographer') or m.get('secondary_creator') or 'NASA')[:200]}
                else:
                    c = nasa_c(e['oid']); url = c['url']
                    info = {'musee': 'NASA (%s)' % (c['centre'] or 'images.nasa.gov'), 'court': 'NASA', 'numero': e['oid'], 'objet': e['oid'],
                            'titre_source': c['titre'], 'date_source': c['date'], 'licence': 'Public domain (NASA, œuvre du gouvernement des États-Unis)',
                            'lien': c['lien'], 'image': url}
            else:
                raise SystemExit('source inconnue : %s' % e['source'])
            if ((tout or nom in args) and not seul_l) or not os.path.exists(f0):
                try:
                    src = cache(url)
                except Exception:
                    if e['source'] != 'commons' or not c.get('repli'): raise
                    url = info['image'] = c['repli']; src = cache(url)   # l'original refusé : sa vignette standard de 500 px
                fichiers = (traiter_banniere if fmt == 'banniere' else traiter)(src, e, nom, tailles)
                print('fait', nom, ' '.join('%s %d o' % (f, os.path.getsize(os.path.join(RACINE, f))) for f in fichiers))
            else:
                fichiers = [os.path.join('pass-art', nom + '.webp'), os.path.join('pass-art', nom + '-p.webp')]
                # l'image n'est pas refaite : le registre garde la source d'où elle a été tirée (l'original ou sa vignette)
                prec = {x['id']: x for x in REG_AVANT}.get(nom)
                if prec and prec.get('image') and prec.get('titre_source') == info.get('titre_source'): info['image'] = prec['image']
            # la version large d'une bannière (l'en-tête d'un profil) : `l` dans l'entrée ; tirée du même original que la 16:9
            if fmt == 'banniere' and 'l' in e:
                fl0 = os.path.join(SORTIE, nom + '-l.webp')
                prec = {x['id']: x for x in REG_AVANT}.get(nom) or {}
                if tout or nom in args or (seul_l and not args) or not os.path.exists(fl0) or 'zone_l' not in prec:
                    fl, bz = traiter_large(cache(info['image']), e, nom)
                    print('fait', nom, '(large)', ' '.join('%s %d o' % (f, os.path.getsize(os.path.join(RACINE, f))) for f in fl))
                else:
                    fl, bz = prec['fichiers_l'], prec['zone_l']
                info['fichiers_l'] = fl; info['zone_l'] = bz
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
        # (une bannière qui a sa version large : en 7e, la part de sa largeur qu'y prend la zone du sujet — la page la cale)
        for c in info['cartes']:
            court[('L:' if wide else '') + c] = [nom, e['titre'], info['date'], info['court'], e.get('fx', 50), e.get('fy', 42)] + (
                [info['zone_l']] if info.get('fichiers_l') else [])
    if rates: print('ratés (à refaire) :', ' '.join(rates))
    json.dump({'note': 'Les œuvres du Minotor Pass : chaque image, sa source et sa licence (outils/communaute/pass-art.py).',
               'oeuvres': reg}, open(os.path.join(SORTIE, 'registre.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    js = open(JS, encoding='utf-8').read()
    bloc = '/*PSA-REGISTRE*/var PSA_R=' + json.dumps(court, ensure_ascii=False, separators=(',', ':')) + ';/*/PSA-REGISTRE*/'
    js2 = re.sub(r'/\*PSA-REGISTRE\*/.*?/\*/PSA-REGISTRE\*/', lambda m: bloc, js, count=1, flags=re.S)
    if js2 == js and bloc not in js: raise SystemExit('pass-art.js : marques du registre introuvables')
    open(JS, 'w', encoding='utf-8').write(js2)
    garde = {os.path.basename(f) for x in reg for f in x['fichiers'] + x.get('fichiers_l', [])}
    for f in os.listdir(SORTIE):
        if f.endswith('.webp') and f not in garde and not rates: os.remove(os.path.join(SORTIE, f)); print('retiré', f)
    tot = sum(os.path.getsize(os.path.join(SORTIE, f)) for f in os.listdir(SORTIE))
    print('ok', len(reg), 'images,', len(court), 'cartes,', tot, 'octets dans pass-art/')

if __name__ == '__main__':
    main()
