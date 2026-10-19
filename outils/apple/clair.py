#!/usr/bin/env python3
"""Le mode clair de Minotor Trading (demande de l'utilisateur, 18 octobre 2026 : « fais-moi le site en mode clair pour
les gens qui ne sont pas fans du côté sombre, utilise la bibliothèque d'Apple »).

Le site est dessiné en sombre. Plutôt que de récrire à la main les quelque 10 000 couleurs de ses feuilles de style, ce
script donne à chacune sa jumelle claire, prise dans les couleurs sémantiques du mode clair d'Apple (fonds, libellés,
séparateurs, remplissages, couleurs système et leurs variantes accessibles), avec la fonction de CSS faite pour ça :

    color:#fff;  →  color:#fff;color:light-dark(#1D1D1F,#fff)

`light-dark(clair, sombre)` choisit selon la propriété `color-scheme` de l'élément : `dark` partout par défaut (le site
ne change pas d'un pixel), `light` quand la page porte la classe `clair` (outils/apple/clair.css). La déclaration
d'origine reste devant : un navigateur qui ne connaît pas `light-dark()` ignore la jumelle et garde le sombre. Une
valeur qui passe par `var()` (le navigateur ne la vérifie pas à la lecture) et une propriété personnalisée (`--x`) ont
leur jumelle dans un bloc `@supports (color:light-dark(#000,#fff))` posé juste après la règle : même sélecteur, même
place dans la cascade.

Le choix de la couleur claire dépend du rôle de la propriété : un texte blanc devient le libellé d'Apple (#1D1D1F), un
gris de texte le libellé secondaire (rgba(60,60,67,.6)) ; un fond noir la page groupée (#F2F2F7), une carte #1C1C1E
devient blanche, une piste #2C2C2E le gris 5 (#E5E5EA)… ; un voile blanc qui éclaircit sur le noir devient un voile noir
qui assombrit sur le blanc ; le vert, le rouge et l'orange d'Apple prennent leur version claire (#34C759, #FF3B30, #FF9500
pour les marques ; #248A3D, #D70015, #C93400, les variantes accessibles, pour le texte) ; une couleur d'identité pâle
(faite pour le noir) est assombrie jusqu'au contraste voulu sur le blanc (4,5:1 pour un texte, 3:1 pour un trait).
Ce qui doit rester sombre en mode clair (le monde 3D, le papier du bilan…) le reste par `color-scheme:dark` sur son
conteneur (clair.css) ; les règles du papier du bilan ne sont pas touchées (SANS).

Idempotent : chaque passage retire d'abord les jumelles du passage d'avant (toute déclaration qui contient
`light-dark(`, tout bloc `@supports (color:light-dark(#000,#fff))`) — les sources n'en écrivent jamais.

Appelé par outils/design/injecte.py et outils/comparateur/injecte.py, après eux ; seul : python3 outils/apple/clair.py
(et `--rapport` pour les chiffres).
"""
import math, re, sys
from pathlib import Path

ICI = Path(__file__).resolve().parent
PAGE = ICI.parent.parent / 'index.html'
SUP = '@supports (color:light-dark(#000,#fff))'

# ─── Couleurs ───────────────────────────────────────────────────────────────────────────────────────────────────────
NOMS = {'white': (255, 255, 255, 1.0), 'black': (0, 0, 0, 1.0)}
RE_COUL = re.compile(r'#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\([^()]*\)|\b(?:white|black)\b', re.I)


def lire(t):
    """'#fff', 'rgba(1,2,3,.5)', 'hsl(…)', 'white' → (r, g, b, a) ou None."""
    s = t.strip().lower()
    if s in NOMS:
        return NOMS[s]
    if s.startswith('#'):
        h = s[1:]
        if len(h) in (3, 4):
            h = ''.join(c * 2 for c in h)
        if len(h) not in (6, 8) or not re.fullmatch(r'[0-9a-f]+', h):
            return None
        r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
        a = int(h[6:8], 16) / 255 if len(h) == 8 else 1.0
        return (r, g, b, a)
    m = re.fullmatch(r'(rgba?|hsla?)\((.*)\)', s)
    if not m:
        return None
    f, args = m.group(1), m.group(2)
    if 'var(' in args or 'calc(' in args or 'from ' in args:
        return None
    parts = re.split(r'\s*[,/]\s*|\s+', args.strip())
    parts = [p for p in parts if p]
    if len(parts) not in (3, 4):
        return None
    try:
        def num(p, k):
            if p.endswith('%'):
                return float(p[:-1]) / 100 * k
            return float(p)
        if f.startswith('rgb'):
            r, g, b = (max(0, min(255, num(p, 255))) for p in parts[:3])
        else:
            hh = float(parts[0].replace('deg', '')) % 360
            ss = num(parts[1], 1) if parts[1].endswith('%') else float(parts[1]) / 100
            ll = num(parts[2], 1) if parts[2].endswith('%') else float(parts[2]) / 100
            r, g, b = hsl_rgb(hh, ss, ll)
        a = 1.0
        if len(parts) == 4:
            a = num(parts[3], 1) if parts[3].endswith('%') else float(parts[3])
        return (r, g, b, max(0.0, min(1.0, a)))
    except ValueError:
        return None


def hsl_rgb(h, s, l):
    c = (1 - abs(2 * l - 1)) * s
    x = c * (1 - abs((h / 60) % 2 - 1))
    m = l - c / 2
    r, g, b = [(c, x, 0), (x, c, 0), (0, c, x), (0, x, c), (x, 0, c), (c, 0, x)][int(h // 60) % 6]
    return ((r + m) * 255, (g + m) * 255, (b + m) * 255)


def ecrire(c):
    r, g, b, a = c
    r, g, b = (int(round(max(0, min(255, v)))) for v in (r, g, b))
    if a >= 0.999:
        return '#%02X%02X%02X' % (r, g, b)
    a = round(a, 3)
    return 'rgba(%d,%d,%d,%s)' % (r, g, b, ('%g' % a).lstrip('0') if a < 1 else '1')


def lin(v):
    v /= 255
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def delin(x):
    x = 12.92 * x if x <= 0.0031308 else 1.055 * (x ** (1 / 2.4)) - 0.055
    return x * 255


def oklab(r, g, b):
    R, G, B = lin(r), lin(g), lin(b)
    l = 0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B
    m = 0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B
    s = 0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B
    l, m, s = (math.copysign(abs(v) ** (1 / 3), v) for v in (l, m, s))
    return (0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
            1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s)


def de_oklab(L, A, B):
    l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
    m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
    s = (L - 0.0894841775 * A - 1.2914855480 * B) ** 3
    R = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    G = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    Bb = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    return R, G, Bb


def oklch(r, g, b):
    L, A, B = oklab(r, g, b)
    return L, math.hypot(A, B), math.degrees(math.atan2(B, A)) % 360


def de_oklch(L, C, H):
    """OKLCH → sRGB, la chroma réduite tant que la couleur sort de l'écran."""
    for _ in range(40):
        A, B = C * math.cos(math.radians(H)), C * math.sin(math.radians(H))
        R, G, Bb = de_oklab(L, A, B)
        if all(-0.0005 <= v <= 1.0005 for v in (R, G, Bb)) or C < 0.001:
            return tuple(delin(max(0.0, min(1.0, v))) for v in (R, G, Bb))
        C *= 0.92
    return tuple(delin(max(0.0, min(1.0, v))) for v in (R, G, Bb))


def lum(r, g, b):
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)


def contraste(c1, c2):
    a, b = lum(*c1[:3]), lum(*c2[:3])
    return (max(a, b) + 0.05) / (min(a, b) + 0.05)


def sur(c, fond=(255, 255, 255)):
    """Une couleur translucide posée sur un fond : la couleur qu'on voit."""
    r, g, b, a = c
    return (r * a + fond[0] * (1 - a), g * a + fond[1] * (1 - a), b * a + fond[2] * (1 - a))


def assombrir(c, cible, fond=(255, 255, 255)):
    """La même teinte, plus sombre (OKLCH), jusqu'au contraste voulu sur le fond (un blanc, en mode clair)."""
    r, g, b, a = c
    if contraste(sur((r, g, b, 1.0), fond), fond) >= cible:
        return None
    L, C, H = oklch(r, g, b)
    for _ in range(80):
        L -= 0.01
        rr, gg, bb = de_oklch(L, C, H)
        if contraste((rr, gg, bb), fond) >= cible or L <= 0.2:
            return (rr, gg, bb, a)
    return (rr, gg, bb, a)


# ─── Le mode clair d'Apple ──────────────────────────────────────────────────────────────────────────────────────────
LABEL = (29, 29, 31)            # #1D1D1F, le libellé (celui d'Apple sur le web)
LABEL2 = (60, 60, 67)           # rgba(60,60,67,…), les libellés secondaires d'iOS
# Les gris d'Apple, du sombre au clair (fonds, pistes, traits).
GRIS = {
    (0, 0, 0): (242, 242, 247),          # systemBackground → systemGroupedBackground
    (28, 28, 30): (255, 255, 255),       # #1C1C1E secondarySystemBackground → blanc
    (44, 44, 46): (229, 229, 234),       # #2C2C2E systemGray5
    (58, 58, 60): (209, 209, 214),       # #3A3A3C systemGray4
    (56, 56, 58): (198, 198, 200),       # #38383A opaqueSeparator
    (72, 72, 74): (199, 199, 204),       # #48484A systemGray3
    (92, 92, 97): (255, 255, 255),       # #5C5C61 le pouce des sélecteurs segmentés → blanc
    (99, 99, 102): (174, 174, 178),      # #636366 systemGray2
    (57, 57, 61): (233, 233, 234),       # #39393D la piste d'un interrupteur éteint
    (20, 20, 22): (255, 255, 255),       # #141416 la plaque
}
# Les couleurs système d'Apple, du sombre au clair : (marque, texte accessible).
SYS = {
    (48, 209, 88): ((52, 199, 89), (36, 138, 61)),        # vert
    (255, 69, 58): ((255, 59, 48), (215, 0, 21)),         # rouge
    (255, 159, 10): ((255, 149, 0), (201, 52, 0)),        # orange
    (255, 159, 67): ((255, 149, 0), (201, 52, 0)),        # l'orange de la maison
    (255, 182, 107): ((255, 149, 0), (201, 52, 0)),       # son texte pâle
    (255, 214, 10): ((255, 204, 0), (160, 90, 0)),        # jaune
    (10, 132, 255): ((0, 122, 255), (0, 64, 221)),        # bleu
    (100, 210, 255): ((50, 173, 230), (0, 113, 164)),     # cyan
    (64, 200, 224): ((48, 176, 199), (0, 130, 153)),      # sarcelle
    (99, 230, 226): ((0, 199, 190), (12, 129, 123)),      # menthe
    (94, 92, 230): ((88, 86, 214), (54, 52, 163)),        # indigo
    (191, 90, 242): ((175, 82, 222), (137, 68, 171)),     # violet
    (255, 55, 95): ((255, 45, 85), (211, 15, 69)),        # rose
    (172, 142, 104): ((162, 132, 94), (127, 101, 69)),    # brun
    (141, 230, 163): ((52, 199, 89), (36, 138, 61)),      # vert pâle (texte)
    (193, 241, 205): ((52, 199, 89), (36, 138, 61)),
    (255, 181, 176): ((255, 59, 48), (215, 0, 21)),       # rouge pâle (texte)
    (75, 224, 138): ((52, 199, 89), (36, 138, 61)),
    (255, 138, 142): ((255, 59, 48), (215, 0, 21)),
}


def proche(t, T, tol=3):
    for k, v in T.items():
        if all(abs(t[i] - k[i]) <= tol for i in range(3)):
            return v
    return None


def gris(L):
    r, g, b = de_oklch(max(0.0, min(1.0, L)), 0.004, 286)
    return (r, g, b)


def clair(c, role, ctx):
    """La jumelle claire d'une couleur, selon son rôle : 'texte', 'fond', 'bord', 'trait', 'ombre'. None = inchangée."""
    r, g, b, a = c
    if a < 0.015:
        return None
    L, C, H = oklch(r, g, b)
    rgb = (r, g, b)
    neutre = C < 0.035 or (C < 0.05 and L > 0.9)
    if neutre:
        return clair_neutre(rgb, a, L, role, ctx)
    return clair_couleur(rgb, a, L, C, H, role, ctx)


def clair_neutre(rgb, a, L, role, ctx):
    t = proche(rgb, GRIS, 2)
    if role == 'texte':
        if L < 0.42 and a > 0.4:
            return None                                   # un texte déjà sombre (sur un fond clair) : il le reste
        if L >= 0.8:
            if a >= 0.9:
                return LABEL + (a,)
            # Un gris clair translucide sur le noir se lit bien mieux que le même gris foncé sur le blanc : en clair,
            # les libellés secondaires d'Apple, un peu plus marqués (0,6 → 0,78 : 4,9:1 sur le blanc). Sous 0,2, c'est
            # un décor (les mots géants, en lettres pleines très discrètes) : il garde sa discrétion.
            if a < 0.2:
                return LABEL2 + (a,)
            return LABEL2 + (round(min(0.92, 0.36 + 0.7 * a), 3),)
        return gris(max(0.22, min(0.8, 1.23 - L))) + (a,)
    if role == 'ombre':
        if L < 0.3:
            return rgb + (round(a * 0.5, 3),) if a > 0.04 else None
        if ctx.get('relief'):
            return None                                   # un reflet en haut d'un bord : il reste blanc
        return (0, 0, 0, min(0.5, a * 0.7))
    # fond, bord, trait
    if a >= 0.97:
        if t:
            if t == (242, 242, 247) and role != 'fond':
                return (255, 255, 255, 1.0)               # un noir de bord ou de trait : la plaque
            return t + (1.0,)
        if L < 0.25:
            return (255, 255, 255, 1.0)
        if L < 0.55:
            return gris(1 - (L - 0.23) * 1.05) + (1.0,)
        if L > 0.88 and role == 'trait':
            return LABEL + (1.0,)                         # un symbole blanc : sombre sur le clair
        return None
    # translucide
    if L < 0.3:
        noir = max(rgb) <= 8
        if role == 'fond':
            if noir and ctx.get('voile'):
                return (0, 0, 0, max(0.06, round(a * 0.45, 3)))   # un voile derrière une fenêtre : plus léger
            if noir and a < 0.45:
                # un creux (un champ, une piste, un puits sous un graphique) : le remplissage discret d'Apple
                return (0, 0, 0, round(min(0.12, max(0.025, a * 0.3)), 3))
            return (255, 255, 255, round(min(0.94, a + 0.18), 3))  # une matière sombre : la matière claire
        if noir:
            return None
        return (255, 255, 255, round(min(0.94, a + 0.18), 3))
    if L > 0.8:
        if role == 'fond' and (ctx.get('calque') or ctx.get('reflet')):
            return None                                   # un reflet par-dessus une matière : il reste blanc
        if role == 'fond' and a >= 0.5:
            return None                                   # une surface claire (un pouce, un bouton clair)
        k = 0.6 if role == 'fond' else 0.75
        return (0, 0, 0, round(max(0.03, a * k), 3))
    # gris moyens translucides : les remplissages et séparateurs d'Apple, plus légers en clair
    base = (60, 60, 67) if role in ('bord', 'trait') and rgb[0] < 100 else rgb
    return base + (round(a * (0.5 if role == 'bord' else 0.55), 3),)


def or_(H, C, L):
    return 70 <= H <= 105 and C > 0.06 and L > 0.55


def clair_couleur(rgb, a, L, C, H, role, ctx):
    s = proche(rgb, SYS, 4)
    if role == 'texte':
        if ctx.get('surCouleur'):
            return None                                   # un texte posé sur un aplat de couleur : il le reste
        if s:
            return s[1] + (a,)
        cible = 4.8 if or_(H, C, L) else 4.5
        return assombrir(rgb + (a,), cible)
    if role == 'fond':
        if s:
            return s[0] + (a if a < 0.97 else 1.0,)
        return None
    if role == 'ombre':
        return None
    # bord, trait
    if s:
        return s[0] + (a,)
    if or_(H, C, L) and role == 'bord':
        return None
    if a < 0.6:
        return None
    return assombrir(rgb + (a,), 3.0)


# ─── Les propriétés ─────────────────────────────────────────────────────────────────────────────────────────────────
ROLE = {}
for p in ('color', '-webkit-text-fill-color', 'caret-color', 'text-decoration-color', 'text-decoration',
          'text-emphasis-color', '-webkit-text-stroke-color', '-webkit-text-stroke', 'accent-color'):
    ROLE[p] = 'texte'
for p in ('background', 'background-color', 'background-image'):
    ROLE[p] = 'fond'
for p in ('border', 'border-color', 'border-top', 'border-right', 'border-bottom', 'border-left', 'border-top-color',
          'border-right-color', 'border-bottom-color', 'border-left-color', 'border-block', 'border-inline',
          'border-block-start', 'border-block-end', 'border-inline-start', 'border-inline-end', 'outline',
          'outline-color', 'column-rule', 'column-rule-color', 'scrollbar-color'):
    ROLE[p] = 'bord'
for p in ('fill', 'stroke', 'stop-color', 'flood-color', 'lighting-color'):
    ROLE[p] = 'trait'
for p in ('box-shadow', 'text-shadow', 'filter'):
    ROLE[p] = 'ombre'

# Les règles qui ne changent pas en mode clair : le papier du bilan (il est déjà clair), le monde 3D.
# Un voile posé derrière une fenêtre (il assombrit la page, en clair comme en sombre).
RE_VOILE = re.compile(r'overlay|scrim|voile|backdrop|-ov\b|-ov[-_]|#[\w-]*-ov\b|-veil|lightbox', re.I)
RE_COM = re.compile(r'/\*.*?\*/', re.S)
RE_CS = re.compile(r'(color-scheme\s*:\s*)dark\b', re.I)
SANS = re.compile(r'\.cpb-(doc|pg|pgw|mesure|marque|suite)|#cpb-print|\.cpb-imprime|#md\b|\.md-|#vc-cv|\.vc-papier')


# ─── Le découpage des feuilles ──────────────────────────────────────────────────────────────────────────────────────
def bout(s, i, fin, stop):
    """L'indice du premier caractère de `stop` hors des chaînes, commentaires et parenthèses, à partir de i."""
    prof = 0
    while i < fin:
        c = s[i]
        if c == '/' and s.startswith('/*', i):
            j = s.find('*/', i + 2)
            i = fin if j < 0 else j + 2
            continue
        if c in '"\'':
            j = i + 1
            while j < fin and s[j] != c:
                j += 2 if s[j] == '\\' else 1
            i = j + 1
            continue
        if c == '(':
            prof += 1
        elif c == ')':
            prof = max(0, prof - 1)
        elif prof == 0 and c in stop:
            return i
        i += 1
    return fin


def accolade(s, i, fin):
    """L'indice de l'accolade fermante qui répond à celle de i."""
    prof = 0
    while i < fin:
        j = bout(s, i, fin, '{}')
        if j >= fin:
            return fin
        prof += 1 if s[j] == '{' else -1
        if prof == 0:
            return j
        i = j + 1
    return fin


GROUPES = ('@media', '@supports', '@container', '@layer', '@document', '@scope', '@starting-style')


def regles(s, i, fin):
    """Une liste de nœuds : ('brut', texte), ('regle', prélude, corps), ('groupe', prélude, enfants)."""
    out = []
    while i < fin:
        j = bout(s, i, fin, '{};')
        if j >= fin:
            out.append(('brut', s[i:fin]))
            break
        if s[j] == '}':
            out.append(('brut', s[i:j + 1]))
            i = j + 1
            continue
        if s[j] == ';':
            out.append(('brut', s[i:j + 1]))
            i = j + 1
            continue
        pre = s[i:j]
        k = accolade(s, j, fin)
        nom = pre.strip().split(None, 1)[0].split('(')[0].lower() if pre.strip().startswith('@') else ''
        if nom in GROUPES or nom.endswith('keyframes'):
            out.append(('groupe', pre, regles(s, j + 1, k)))
        elif nom:
            out.append(('brut', s[i:k + 1]))
        else:
            out.append(('regle', pre, s[j + 1:k]))
        i = k + 1
    return out


def declarations(corps):
    """Le corps d'une règle en déclarations (le texte de chacune, sans le point-virgule)."""
    out, i, n = [], 0, len(corps)
    while i < n:
        j = bout(corps, i, n, ';')
        out.append(corps[i:j])
        i = j + 1
    return out


# ─── La transformation d'une valeur ─────────────────────────────────────────────────────────────────────────────────
def couches(v):
    """Les calques d'une valeur (séparés par des virgules hors des parenthèses)."""
    out, i, n = [], 0, len(v)
    while i <= n:
        j = bout(v, i, n, ',')
        out.append(v[i:j])
        i = j + 1
    return out


def remplacer(v, role, ctx, inv):
    """Chaque couleur de la valeur → light-dark(claire, d'origine). Les url(…) et les chaînes ne sont pas touchées."""
    out, i, n, change = [], 0, len(v), False
    while i < n:
        m = re.compile(r'url\(|"|\'|' + RE_COUL.pattern, re.I).search(v, i)
        if not m:
            out.append(v[i:])
            break
        out.append(v[i:m.start()])
        t = m.group(0)
        if t.lower() == 'url(':
            j = bout(v, m.end(), n, ')')
            out.append(v[m.start():j + 1])
            i = j + 1
            continue
        if t in '"\'':
            j = m.start() + 1
            while j < n and v[j] != t:
                j += 2 if v[j] == '\\' else 1
            out.append(v[m.start():j + 1])
            i = j + 1
            continue
        c = lire(t)
        nc = clair(c, role, ctx) if c else None
        if nc is not None:
            e = ecrire(nc)
            if e.lower() != ecrire(c).lower():
                out.append('light-dark(%s,%s)' % (e, t))
                change = True
                inv.append((role, t, e))
                i = m.end()
                continue
        out.append(t)
        i = m.end()
    return ''.join(out), change


RE_OMBRE_V = re.compile(r'\binset\b|-?[\d.]+(px|em|rem)?\s+-?[\d.]+(px|em|rem)?\s+-?[\d.]+(px|em|rem)\b')
RE_REFLET = re.compile(r'voile|reflet|eclat|brill|lumi|shine|gloss', re.I)


RE_VAR = re.compile(r'var\(\s*(--[\w-]+)')


def var_marques(v, mq, inv):
    """Dans une valeur qui n'est pas un texte : chaque var(--x) d'une couleur système lue surtout par des textes (sa
    définition porte en clair la variante accessible, plus sombre) → light-dark(marque, var(--x))."""
    out, i, n, ch = [], 0, len(v), False
    while True:
        m = RE_VAR.search(v, i)
        if not m:
            out.append(v[i:])
            break
        j, prof = m.end(), 1                      # la parenthèse qui ferme ce var( (un repli peut en ouvrir d'autres)
        while j < n:
            prof += 1 if v[j] == '(' else -1 if v[j] == ')' else 0
            if prof == 0:
                break
            j += 1
        if m.group(1) not in mq or j >= n:
            out.append(v[i:m.end()])
            i = m.end()
            continue
        expr = v[m.start():j + 1]
        out.append(v[i:m.start()])
        out.append('light-dark(%s,%s)' % (mq[m.group(1)], expr))
        inv.append(('marque', expr, mq[m.group(1)]))
        ch = True
        i = j + 1
    return ''.join(out), ch


def valeur_claire(prop, v, ctx, roles_var, inv):
    nv = valeur_claire_(prop, v, ctx, roles_var, inv)
    mq = roles_var.get('__marque__')
    if not mq or 'var(' not in v:
        return nv
    # Le rôle final de la propriété : seules les marques (fond, bord, trait, ombre) prennent la marque.
    role = ROLE.get(prop)
    if prop.startswith('--'):
        role = roles_var.get(prop) or role_du_nom(prop)
    elif role == 'fond' and ctx.get('clipTexte'):
        role = 'texte'
    if role not in ('fond', 'bord', 'trait', 'ombre'):
        return nv
    base = nv if nv is not None else v
    if 'light-dark(' in base and nv is None:
        return None
    r, ch = var_marques(base, mq, inv)
    return r if ch else nv


def valeur_claire_(prop, v, ctx, roles_var, inv):
    role = ROLE.get(prop)
    if role == 'texte' and not prop.startswith('--'):
        # Un texte à la couleur d'une variable : la variante accessible d'une couleur système, sinon la couleur de la
        # variable assombrie (un vert, un rouge, un orange faits pour le noir se lisent mal sur le blanc).
        m = re.fullmatch(r'\s*var\(\s*(--[\w-]+)\s*(,[^()]*)?\)\s*', v)
        tv, sat = roles_var.get('__texte__', {}), roles_var.get('__sat__', {})
        if m and m.group(1) in tv:
            ecr = tv[m.group(1)]
            inv.append(('texte', v.strip(), ecr))
            return 'light-dark(%s,%s)' % (ecr, v.strip())
        if m and sat.get(m.group(1)) == 'couleur':
            inv.append(('texte', v.strip(), 'assombrie'))
            return 'light-dark(color-mix(in oklab,%s 75%%,#000),%s)' % (v.strip(), v.strip())
        m = re.fullmatch(r'\s*rgba?\(\s*var\(\s*(--[\w-]+)\s*\)\s*\)\s*', v)
        if m and m.group(1) in roles_var.get('__trip__', ()):
            inv.append(('texte', v.strip(), 'triplet'))
            return 'var(%s-clair,%s)' % (m.group(1), v.strip())
    if role == 'fond' and ctx.get('clipTexte'):
        role = 'texte'
        prop = 'color'
    elif role == 'fond' and ctx.get('masque'):
        role = 'trait'
        prop = 'fill'
    if prop.startswith('--'):
        role = roles_var.get(prop) or role_du_nom(prop)
        if not role:
            return None
        # Une variable qui porte des ombres (une arête de lumière, un anneau) se lit comme un box-shadow.
        if 'gradient' not in v and RE_OMBRE_V.search(v):
            prop = 'box-shadow'
            role = 'ombre'
        if RE_REFLET.search(prop):
            ctx = dict(ctx, reflet=True)
    if not role:
        return None
    if prop in ('background', 'background-image') and 'gradient' in v:
        cs = couches(v)
        if len(cs) > 1:
            res, ch = [], False
            for k, c in enumerate(cs):
                cc = dict(ctx)
                if 'gradient' in c:
                    cc['calque'] = True
                nv, x = remplacer(c, role, cc, inv)
                res.append(nv)
                ch = ch or x
            return ','.join(res) if ch else None
    if role == 'ombre' and prop == 'box-shadow':
        res, ch = [], False
        for c in couches(v):
            cc = dict(ctx)
            mots = c.split()
            nums = [w for w in mots if re.fullmatch(r'-?[\d.]+(px|em|rem)?', w)]
            if 'inset' in mots and len(nums) >= 3 and nums[2] in ('0', '0px') and len(nums) >= 2 and nums[1] not in ('0', '0px'):
                cc['relief'] = True
            if len(nums) >= 4 and nums[0] in ('0', '0px') and nums[1] in ('0', '0px') and nums[2] in ('0', '0px'):
                nv, x = remplacer(c, 'bord', cc, inv)    # un anneau tracé par une ombre : un bord
            else:
                nv, x = remplacer(c, 'ombre', cc, inv)
            res.append(nv)
            ch = ch or x
        return ','.join(res) if ch else None
    nv, ch = remplacer(v, role, ctx, inv)
    return nv if ch else None


def fond_de(decls):
    """Le fond qu'une règle pose, s'il en pose un : sert à garder le texte d'un aplat de couleur."""
    for d in decls:
        d = RE_COM.sub('', d)
        k = d.find(':')
        if k < 0:
            continue
        p = d[:k].strip().lower()
        if p in ('background', 'background-color'):
            for m in RE_COUL.finditer(d[k + 1:]):
                c = lire(m.group(0))
                if not c:
                    continue
                L, C, H = oklch(*c[:3])
                if c[3] >= 0.55 and C >= 0.08:
                    return 'couleur'
    return ''


def corps_clair(sel, corps, roles_var, inv, stats):
    """Le corps d'une règle avec ses jumelles claires ; et celles qu'il faut poser dans un @supports."""
    decls = declarations(corps)
    garde = [d for d in decls if 'light-dark(' not in d]
    if SANS.search(sel):
        return ';'.join(garde) if len(garde) != len(decls) else corps, []
    tout = RE_COM.sub('', ';'.join(garde)).lower()
    ctx = {'surCouleur': fond_de(garde) == 'couleur', 'voile': bool(RE_VOILE.search(sel)),
           # Un dégradé posé sur les lettres (background-clip:text) est la couleur d'un texte ; le fond d'un élément
           # découpé par un masque est la couleur d'une icône.
           'clipTexte': bool(re.search(r'background-clip\s*:\s*text', tout)),
           'masque': bool(re.search(r'(^|;|\s)(-webkit-)?mask(-image)?\s*:', tout))}
    out, apres, L = [], [], []      # L : chaque déclaration (propriété, elle, sa jumelle dans la règle, dans @supports)
    for d in garde:
        # Un « color-scheme:dark » d'un module (un champ de date, la page) suit l'interrupteur : sombre tant que
        # --jd-cs n'est pas posé (clair.css le pose sous html.clair, et le remet à dark là où tout reste sombre).
        d = RE_CS.sub(lambda m: m.group(1) + 'var(--jd-cs,dark)', d)
        out.append(d)
        e = [None, d, None, None]
        L.append(e)
        # Les commentaires (souvent devant une déclaration, parfois avec un « : ») ne comptent pas.
        dd = RE_COM.sub('', d)
        k = dd.find(':')
        if k < 0:
            continue
        p = dd[:k].strip().lower()
        e[0] = p
        v = dd[k + 1:]
        imp = ''
        mi = re.search(r'!\s*important\s*$', v, re.I)
        if mi:
            imp = '!important'
            v = v[:mi.start()]
        t = re.fullmatch(r'\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*', v) if p.startswith('--') else None
        if t and p in roles_var.get('__trip__', ()):
            c = (int(t.group(1)), int(t.group(2)), int(t.group(3)), 1.0)
            nc = clair(c, 'texte', ctx)
            if nc is not None:
                stats['decl'] += 1
                apres.append('%s-clair:light-dark(%s,rgb(%s))%s' % (p, ecrire(nc), v.strip(), imp))
            continue
        if p.startswith('--') or ROLE.get(p):
            nv = valeur_claire(p, v, ctx, roles_var, inv)
            if nv is None:
                continue
            stats['decl'] += 1
            tw = p + ':' + nv.strip() + imp
            if p.startswith('--') or 'var(' in nv:
                e[3] = tw
            else:
                out.append(tw)
                e[2] = tw
    return ';'.join(out), apres + suite_supports(L)


def famille(p):
    """Les propriétés qu'une déclaration recouvre (un raccourci et ses détails)."""
    if not p:
        return None
    if p.startswith('-webkit-') and not p.startswith('-webkit-text-'):
        p = p[8:]                                   # -webkit-background-clip, -webkit-mask… : leurs propriétés
    for f in ('background', 'outline', 'text-decoration', 'column-rule', '-webkit-text-stroke', 'mask'):
        if p == f or p.startswith(f + '-'):
            return f
    if p.startswith('border') and not re.search(r'radius|collapse|spacing', p):
        return 'border'
    return p


def suite_supports(L):
    """Les jumelles posées dans le @supports qui suit la règle : chacune, puis ce que la règle déclarait après elle
    sur les mêmes propriétés (un détail après un raccourci, une seconde valeur), pour que la cascade reste celle de
    la règle — un « background » posé après la règle effacerait sinon le background-size ou le background-image
    qu'elle déclarait ensuite, en sombre comme en clair."""
    res, fams = [], set()
    for p, d, en, sup in L:
        f = famille(p)
        if sup:
            res.append(sup)
            fams.add(f)
        elif f in fams:
            res.append(d.strip())
            if en:
                res.append(en)
    return res


def serialiser(noeuds, roles_var, inv, stats):
    out = []
    for n in noeuds:
        if n[0] == 'brut':
            out.append(n[1])
        elif n[0] == 'groupe':
            pre = n[1]
            if pre.strip().replace(' ', '') == SUP.replace(' ', ''):
                continue                                  # une jumelle d'un passage d'avant
            out.append(pre + '{' + serialiser(n[2], roles_var, inv, stats) + '}')
        else:
            sel, corps = n[1], n[2]
            pur = RE_COM.sub('', sel).strip()
            nc, apres = corps_clair(pur, corps, roles_var, inv, stats)
            out.append(sel + '{' + nc + '}')
            if apres:
                stats['sup'] += 1
                out.append(SUP + '{' + pur + '{' + ';'.join(apres) + '}}')
    return ''.join(out)


def roles_variables(feuilles):
    """Le rôle de chaque propriété personnalisée, d'après les propriétés qui s'en servent (et son nom)."""
    usage = {}
    for css in feuilles:
        for m in re.finditer(r'([a-zA-Z-]+)\s*:([^;{}]*)', css):
            p = m.group(1).lower()
            role = ROLE.get(p)
            if not role and not p.startswith('--'):
                continue
            for v in re.finditer(r'var\(\s*(--[\w-]+)', m.group(2)):
                usage.setdefault(v.group(1), []).append(role or ('@' + p))
    roles = {}

    def de(nom, vus):
        if nom in roles:
            return roles[nom]
        if nom in vus:
            return None
        vus.add(nom)
        cpt = {}
        for r in usage.get(nom, []):
            if r and r.startswith('@'):
                r = de(r[1:], vus)
            if r:
                cpt[r] = cpt.get(r, 0) + 1
        if not cpt:
            return role_du_nom(nom)
        ordre = ['fond', 'texte', 'trait', 'bord', 'ombre']
        return max(sorted(cpt), key=lambda r: (cpt[r], -ordre.index(r)))

    for nom in usage:
        roles[nom] = de(nom, set())
    # Les variables qui ne portent qu'une couleur système (le vert, le rouge, l'orange d'Apple…) : lues dans un texte,
    # elles prennent la variante accessible du mode clair (#248A3D plutôt que #34C759).
    defs = {}
    for css in feuilles:
        for m in re.finditer(r'(--[\w-]+)\s*:([^;{}]*)', RE_COM.sub('', css)):
            defs.setdefault(m.group(1), []).append(re.sub(r'!\s*important', '', m.group(2)).strip())
    tv, sat, mq = {}, {}, {}
    for nom, vals in defs.items():
        fam, mar, cs, ok = set(), set(), [], True
        for v in vals:
            if 'light-dark(' in v:
                continue
            c = lire(v) if RE_COUL.fullmatch(v) else None
            t = re.fullmatch(r'(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})', v)
            if t:
                c = (int(t.group(1)), int(t.group(2)), int(t.group(3)), 1.0)
            if c is None and not re.fullmatch(r'var\(--[\w-]+(,[^()]*)?\)|transparent|currentcolor|inherit', v, re.I):
                ok = False
            if c:
                cs.append((c, bool(t)))
            s = proche(c[:3], SYS, 4) if c and c[3] > 0.9 and not t else None
            fam.add(ecrire(s[1] + (1.0,)) if s else None)
            mar.add(ecrire(s[0] + (1.0,)) if s else None)
        if len(fam) == 1 and None not in fam:
            tv[nom] = fam.pop()
            if len(mar) == 1:
                mq[nom] = mar.pop()
        elif ok and cs and any(oklch(*c[:3])[1] >= 0.06 for c, _ in cs):
            sat[nom] = 'triplet' if all(t for _, t in cs) else 'couleur'
    roles['__texte__'] = tv
    roles['__sat__'] = sat
    # Une couleur système que lisent surtout des textes porte, en clair, sa variante accessible (#248A3D, plus sombre) :
    # un fond, un trait ou un bord qui la lit aussi (une barre, un point, un anneau) prend la marque du mode clair
    # (#34C759), comme celles qui ne servent qu'aux marques.
    roles['__marque__'] = {n: c for n, c in mq.items() if roles.get(n) == 'texte'}
    # Les variables en triplets (« 48,209,88 ») qu'un texte lit par rgb(var(--x)) : leur définition reçoit une jumelle
    # « --x-clair » (la couleur de texte du mode clair), que le texte lit en clair.
    trip = set()
    for css in feuilles:
        for m in re.finditer(r'(?:^|[;{\s])color\s*:\s*rgba?\(\s*var\(\s*(--[\w-]+)\s*\)\s*\)', RE_COM.sub('', css)):
            trip.add(m.group(1))
    roles['__trip__'] = trip
    return roles


def role_du_nom(nom):
    """Le rôle d'une variable que rien ne lit (ou que seules d'autres variables lisent), d'après son nom."""
    n = nom.lower()
    if re.search(r'txt|text|texte|label|lib|ink|-t$|-tx|-body|-mute|-white', n):
        return 'texte'
    if re.search(r'filet|bord|line|sep|ligne|ring|anneau|arete', n):
        return 'bord'
    if re.search(r'bg|fond|teinte|surf|plaque|voile|verre|piste|pill|fill|page|pouce|-f$', n):
        return 'fond'
    if re.search(r'ombre|shadow', n):
        return 'ombre'
    return 'fond' if re.search(r'green|red|orange|yellow|blue|indigo|purple|pink|gray|grey|vert|rouge|or$|-or-', n) else None


def nettoyer(noeuds):
    """La feuille sans les jumelles d'un passage d'avant (pour que l'analyse et le résultat ne dépendent pas d'eux)."""
    out = []
    for n in noeuds:
        if n[0] == 'brut':
            out.append(n[1])
        elif n[0] == 'groupe':
            if n[1].strip().replace(' ', '') == SUP.replace(' ', ''):
                continue
            out.append(n[1] + '{' + nettoyer(n[2]) + '}')
        else:
            decls = declarations(n[2])
            garde = [d for d in decls if 'light-dark(' not in d]
            out.append(n[1] + '{' + (';'.join(garde) if len(garde) != len(decls) else n[2]) + '}')
    return ''.join(out)


def transformer(feuilles):
    feuilles = [nettoyer(regles(css, 0, len(css))) for css in feuilles]
    roles_var = roles_variables(feuilles)
    inv, stats, res = [], {'decl': 0, 'sup': 0}, []
    for css in feuilles:
        res.append(serialiser(regles(css, 0, len(css)), roles_var, inv, stats))
    return res, inv, stats


# ─── La page ────────────────────────────────────────────────────────────────────────────────────────────────────────
RE_STYLE = re.compile(r'(<style(?![^>]*\bid="jd-clair")[^>]*>)(.*?)(</style>)', re.S)


def appliquer(h, rapport=False):
    blocs = [m for m in RE_STYLE.finditer(h)]
    feuilles = [m.group(2) for m in blocs]
    res, inv, stats = transformer(feuilles)
    out, k = [], 0
    for m, css in zip(blocs, res):
        out.append(h[k:m.start(2)])
        out.append(css)
        k = m.end(2)
    out.append(h[k:])
    h = ''.join(out)
    # La feuille écrite à la main (outils/apple/clair.css) : en tout dernier, après toutes les autres.
    feuille = (ICI / 'clair.css').read_text(encoding='utf-8') if (ICI / 'clair.css').exists() else ''
    bloc = '<!--JD-CLAIR-->\n<style id="jd-clair">\n' + feuille + '</style>\n<!--/JD-CLAIR-->\n'
    if '<!--JD-CLAIR-->' in h:
        h = re.sub(r'<!--JD-CLAIR-->\n.*?<!--/JD-CLAIR-->\n', lambda m: bloc, h, count=1, flags=re.S)
    else:
        i = h.index('</head>')
        h = h[:i] + bloc + h[i:]
    # Le choix de l'apparence, avant le premier dessin (pas d'éclair sombre en mode clair).
    tete = (ICI / 'clair-tete.js').read_text(encoding='utf-8') if (ICI / 'clair-tete.js').exists() else ''
    bt = '<!--JD-CLAIR-TETE-->\n<script>\n' + tete + '</script>\n<!--/JD-CLAIR-TETE-->\n'
    if '<!--JD-CLAIR-TETE-->' in h:
        h = re.sub(r'<!--JD-CLAIR-TETE-->\n.*?<!--/JD-CLAIR-TETE-->\n', lambda m: bt, h, count=1, flags=re.S)
    else:
        i = h.index('\n', h.index('<meta name="viewport"')) + 1
        h = h[:i] + bt + h[i:]
    # Le réglage (Mon profil, la palette, le menu du compte) et les graphiques : à la fin de la page.
    js = (ICI / 'clair.js').read_text(encoding='utf-8') if (ICI / 'clair.js').exists() else ''
    bj = '<!--JD-CLAIR-JS-->\n<script>\n' + js + '</script>\n<!--/JD-CLAIR-JS-->\n'
    if '<!--JD-CLAIR-JS-->' in h:
        h = re.sub(r'<!--JD-CLAIR-JS-->\n.*?<!--/JD-CLAIR-JS-->\n', lambda m: bj, h, count=1, flags=re.S)
    else:
        j = h.rindex('</body>')
        h = h[:j] + bj + h[j:]
    if rapport:
        from collections import Counter
        print('déclarations jumelles :', stats['decl'], '· blocs @supports :', stats['sup'])
        cpt = Counter((r, o.lower(), e) for r, o, e in inv)
        for (r, o, e), n in cpt.most_common(60):
            print('%5d  %-6s %-28s → %s' % (n, r, o, e))
    return h


if __name__ == '__main__':
    h = PAGE.read_text(encoding='utf-8')
    avant = len(h)
    h = appliquer(h, rapport='--rapport' in sys.argv)
    PAGE.write_text(h, encoding='utf-8')
    print('ok', len(h), 'octets (', len(h) - avant, ')')
