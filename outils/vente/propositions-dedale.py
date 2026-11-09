# (Aperçu du 10 novembre 2026, à retirer avec vente/_heros3/ une fois le choix fait.) python3 -I outils/vente/propositions-dedale.py
# Cinq propositions de dédale pour le haut de l'accueil : « le problème du labyrinthe, c'est qu'il se coupe » ; chacune le garde entier
# ou fond ses bords dans le noir. Les dédales viennent du même générateur que celui du site (dedale() de pages.py), murs groupés par anneau.
import re, math, random, pathlib, sys
R = pathlib.Path(__file__).resolve().parents[2]
base = (R / 'vente/index.html').read_text(encoding='utf-8')
m = re.search(r'<div class="fond" aria-hidden="true">.*?</svg>.*?</div>\s*</div>', base, re.S)
assert m, 'fond introuvable'

def dedale(graine, anneaux, r0, n0, w=1.0):
    """Comme dedale() de pages.py, mais les murs rangés par anneau (pour les faire tourner ou les dessiner à part)."""
    rnd = random.Random(graine); N = [n0]
    for i in range(1, anneaux):
        r = r0 + i * w + w / 2; n = N[-1]; N.append(n * 2 if (2 * math.pi * r / n) / w > 1.8 else n)
    cells = [(i, j) for i in range(anneaux) for j in range(N[i])]
    def voisins(c):
        i, j = c; v = [(i, (j + 1) % N[i]), (i, (j - 1) % N[i])]
        if i > 0: v.append((i - 1, j * N[i - 1] // N[i]))
        if i < anneaux - 1:
            k = N[i + 1] // N[i]; v += [(i + 1, j * k + q) for q in range(k)]
        return v
    ouvert = set(); vu = {(0, 0)}; pile = [(0, 0)]
    while pile:
        c = pile[-1]; L = [v for v in voisins(c) if v not in vu]
        if not L: pile.pop(); continue
        v = rnd.choice(L); vu.add(v); ouvert.add(frozenset((c, v))); pile.append(v)
    a = lambda i, j: 360.0 * j / N[i]
    def P(r, deg): t = math.radians(deg); return (r * math.sin(t), -r * math.cos(t))
    f = lambda p: '%.3f %.3f' % p
    def arc(r, d1, d2):
        out = []; n = max(1, math.ceil((d2 - d1) / 170))
        for q in range(n):
            b0 = d1 + (d2 - d1) * q / n; b1 = d1 + (d2 - d1) * (q + 1) / n
            out.append(('M' + f(P(r, b0)) if q == 0 else '') + 'A%.3f %.3f 0 0 1 %s' % (r, r, f(P(r, b1))))
        return ''.join(out)
    entree = (anneaux - 1, 0); murs = [[] for _ in range(anneaux)]
    for (i, j) in cells:
        ri = r0 + i * w; ro = ri + w
        if frozenset(((i, j), (i, (j + 1) % N[i]))) not in ouvert: murs[i].append('M' + f(P(ri, a(i, j + 1))) + 'L' + f(P(ro, a(i, j + 1))))
        if i > 0:
            if frozenset(((i, j), (i - 1, j * N[i - 1] // N[i]))) not in ouvert: murs[i].append(arc(ri, a(i, j), a(i, j + 1)))
        elif j != 0: murs[i].append(arc(ri, a(i, j), a(i, j + 1)))
        if i == anneaux - 1 and (i, j) != entree: murs[i].append(arc(ro, a(i, j), a(i, j + 1)))
    prec = {(0, 0): None}; file = [(0, 0)]; adj = {}
    for e in ouvert:
        x, y = tuple(e); adj.setdefault(x, []).append(y); adj.setdefault(y, []).append(x)
    while file:
        c = file.pop(0)
        for v in adj.get(c, []):
            if v not in prec: prec[v] = c; file.append(v)
    ch = []; c = entree
    while c: ch.append(c); c = prec[c]
    mid = lambda c: (a(c[0], c[1]) + a(c[0], c[1] + 1)) / 2
    rm = lambda c: r0 + c[0] * w + w / 2
    pts = [P(r0 + anneaux * w + .6, mid(entree)), P(rm(entree), mid(entree))]
    for x, y in zip(ch, ch[1:]):
        if x[0] == y[0]:
            d1, d2 = mid(x), mid(y)
            if d2 - d1 > 180: d2 -= 360
            if d1 - d2 > 180: d2 += 360
            for q in range(1, 7): pts.append(P(rm(x), d1 + (d2 - d1) * q / 6))
        else:
            pts.append(P(rm(x), mid(y)) if y[0] > x[0] else P(rm(x), mid(x))); pts.append(P(rm(y), mid(y)))
    pts.append(P(r0 * .55, mid((0, 0))))
    return [''.join(x) for x in murs], 'M' + 'L'.join(f(p) for p in pts), r0 + anneaux * w

def svg(murs, sol, Rr, cls, coeur=False, groupes=False, extra=''):
    V = Rr + .9
    if groupes: corps = ''.join('<g class="an a%d"><path class="mu" pathLength="1" d="%s"/></g>' % (i, d) for i, d in enumerate(murs))
    else: corps = '<g class="tout">' + ''.join('<path class="mu a%d" pathLength="1" d="%s"/>' % (i, d) for i, d in enumerate(murs)) + '</g>'
    t = ('<image class="coeur" href="/vente/taureau.webp" x="%.2f" y="%.2f" width="%.2f" height="%.2f"/>' % (-coeur, -coeur, 2 * coeur, 2 * coeur)) if coeur else ''
    return ('<svg class="dd %s" viewBox="%.2f %.2f %.2f %.2f" aria-hidden="true">%s%s<path class="fil" pathLength="1000" d="%s"/>%s</svg>'
            % (cls, -V, -V, 2 * V, 2 * V, corps, t, sol, extra))

COMMUN = '''.hero{position:relative;min-height:100vh;min-height:100svh;box-sizing:border-box}.hx{position:absolute;inset:0;overflow:hidden;z-index:-1;pointer-events:none}
.dd{position:absolute;overflow:visible}.dd .mu{fill:none;stroke:rgba(233,199,95,.5);stroke-width:1.7;vector-effect:non-scaling-stroke;stroke-linecap:round}
.dd .fil{fill:none;stroke:#F6E4A6;stroke-width:2.2;vector-effect:non-scaling-stroke;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:90 910;filter:drop-shadow(0 0 4px rgba(246,228,166,.7))}
@keyframes ariane{from{stroke-dashoffset:1000}to{stroke-dashoffset:0}}@keyframes tourne{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.hx *{animation:none!important}}'''
P = {}
# 1. Le dédale entier, derrière le texte
m1, s1, R1 = dedale(11, 6, 3.4, 28)
P[1] = ("Le dédale entier", "Tout le dédale tient dans l'écran, centré derrière le texte ; il tourne lentement et le fil d'Ariane le parcourt.",
  '<div class="hx hx1">' + svg(m1, s1, R1, 'd1') + '<div class="voile"></div></div>',
  '''.hx1 .d1{--t:min(92svh,94vw);width:var(--t);height:var(--t);left:50%;top:calc(50% + 20px);margin:calc(var(--t)/-2) 0 0 calc(var(--t)/-2);animation:tourne 240s linear infinite}
.hx1 .d1 .fil{animation:ariane 14s linear infinite}
.hx1 .voile{position:absolute;inset:0;background:radial-gradient(closest-side at 50% calc(50% + 20px),rgba(0,0,0,.6) 28%,rgba(0,0,0,.12) 60%,transparent 100%)}
.hero{display:flex;flex-direction:column;justify-content:center;padding-top:96px!important;padding-bottom:40px!important}''')
# 2. Le dédale à côté du texte, le taureau au centre
m2, s2, R2 = dedale(7, 8, 1.6, 8)
P[2] = ("Le dédale à côté", "Le texte à gauche, le dédale entier à droite, le taureau Minotor en son cœur ; le fil d'Ariane va de l'entrée jusqu'à lui.",
  '<div class="hx hx2">' + svg(m2, s2, R2, 'd2', coeur=1.25) + '</div>',
  '''.hx2 .d2{--t:min(78svh,44vw);width:var(--t);height:var(--t);right:max(4vw,calc((100vw - 1200px)/2));top:50%;margin-top:calc(var(--t)/-2)}
.hx2 .d2 .tout{transform-origin:0 0;animation:tourne 200s linear infinite}.hx2 .d2 .fil{animation:ariane 12s linear infinite}
.hx2 .coeur{filter:drop-shadow(0 0 .3px rgba(233,199,95,.6));animation:pouls 4s ease-in-out infinite;transform-origin:0 0}
@keyframes pouls{50%{opacity:.75;transform:scale(.94)}}
.hero{display:flex;flex-direction:column;justify-content:center;padding-top:96px!important;padding-bottom:40px!important}
@media (min-width:901px){.hero.centre .enveloppe{text-align:left;width:100%}.hero.centre h1,.hero.centre .chapeau{margin-left:0;max-width:min(52%,620px)}.hero h1{font-size:clamp(44px,5.6vw,84px)}
  .hero .actions{justify-content:flex-start}.hero .pastille{margin-left:0}}
@media (max-width:900px){.hx2 .d2{--t:min(118vw,74svh);right:auto;left:50%;margin-left:calc(var(--t)/-2);top:auto;bottom:-8vw;margin-top:0;opacity:.85}.hero{justify-content:flex-start!important;padding-bottom:calc(70vw + 20px)!important}}''')
# 3. Le dédale à combinaison : chaque anneau tourne de son côté, puis tout s'aligne
m3, s3, R3 = dedale(5, 6, 1.9, 10)
tours = ''.join('.hx3 .an.a%d{animation:cx%d 16s cubic-bezier(.6,0,.2,1) infinite}@keyframes cx%d{0%%,%d%%{transform:rotate(0)}%d%%,100%%{transform:rotate(%ddeg)}}'
                % (i, i, i, 4 + i * 6, 40 + i * 6, (1 if i % 2 else -1) * (360 if i % 3 else 720)) for i in range(len(m3)))
P[3] = ("Le dédale à combinaison", "Chaque anneau tourne de son côté, comme la serrure d'un coffre ; quand tous s'alignent, le fil d'Ariane file jusqu'au taureau.",
  '<div class="hx hx3">' + svg(m3, s3, R3, 'd3', coeur=1.45, groupes=True) + '<div class="voile"></div></div>',
  '''.hx3 .d3{--t:min(90svh,94vw);width:var(--t);height:var(--t);left:50%;top:calc(50% + 20px);margin:calc(var(--t)/-2) 0 0 calc(var(--t)/-2)}
.hx3 .an{transform-origin:0 0}.hx3 .fil{stroke-dasharray:1000 1000;animation:fil3 16s linear infinite}
@keyframes fil3{0%,80%{stroke-dashoffset:1000;opacity:0}81%{opacity:1}97%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}
.hx3 .coeur{opacity:.9}.hx3 .voile{position:absolute;inset:0;background:radial-gradient(closest-side at 50% calc(50% + 20px),rgba(0,0,0,.55) 30%,rgba(0,0,0,.1) 62%,transparent 100%)}
.hero{display:flex;flex-direction:column;justify-content:center;padding-top:96px!important;padding-bottom:40px!important}''' + tours)
# 4. Le dédale qui se dessine, anneau après anneau
m4, s4, R4 = dedale(3, 6, 3.4, 28)
dessin = ''.join('.hx4 .mu.a%d{stroke-dasharray:1 1;animation:trace 18s ease-in-out infinite;animation-delay:%.1fs}' % (i, i * .45) for i in range(len(m4)))
P[4] = ("Le dédale qui se dessine", "Les murs se tracent anneau après anneau depuis le centre, puis le fil d'Ariane trouve son chemin ; et tout recommence.",
  '<div class="hx hx4">' + svg(m4, s4, R4, 'd4') + '<div class="voile"></div></div>',
  '''.hx4 .d4{--t:min(92svh,94vw);width:var(--t);height:var(--t);left:50%;top:calc(50% + 20px);margin:calc(var(--t)/-2) 0 0 calc(var(--t)/-2);animation:tourne 300s linear infinite}
@keyframes trace{0%{stroke-dashoffset:1;opacity:1}22%{stroke-dashoffset:0}88%{stroke-dashoffset:0;opacity:1}96%,100%{stroke-dashoffset:0;opacity:0}}
.hx4 .fil{stroke-dasharray:1000 1000;animation:fil4 18s linear infinite}
@keyframes fil4{0%,30%{stroke-dashoffset:1000;opacity:1}62%{stroke-dashoffset:0}88%{stroke-dashoffset:0;opacity:1}96%,100%{opacity:0;stroke-dashoffset:0}}
.hx4 .voile{position:absolute;inset:0;background:radial-gradient(closest-side at 50% calc(50% + 20px),rgba(0,0,0,.6) 28%,rgba(0,0,0,.12) 60%,transparent 100%)}
.hero{display:flex;flex-direction:column;justify-content:center;padding-top:96px!important;padding-bottom:40px!important}''' + dessin)
# 5. Le dédale au sol, en perspective
m5, s5, R5 = dedale(11, 9, 1.7, 8)
P[5] = ("Le dédale au sol", "Le dédale couché en perspective sous le texte, comme un sol qui s'éloigne vers l'horizon ; ses bords se fondent dans le noir.",
  '<div class="hx hx5"><div class="plan">' + svg(m5, s5, R5, 'd5') + '</div></div>',
  '''.hx5 .plan{position:absolute;left:50%;bottom:-48vw;width:120vw;height:120vw;margin-left:-60vw;transform:perspective(1000px) rotateX(62deg);transform-origin:50% 50%;
  -webkit-mask-image:radial-gradient(closest-side,#000 62%,transparent 100%);mask-image:radial-gradient(closest-side,#000 62%,transparent 100%)}
.hx5 .d5{inset:0;width:100%;height:100%}.hx5 .d5 .tout,.hx5 .d5 .fil,.hx5 .d5 .coeur{transform-origin:0 0;animation:tourne 160s linear infinite}.hx5 .d5 .fil{animation:tourne 160s linear infinite,ariane 12s linear infinite}
.hx5 .d5 .mu{stroke:rgba(233,199,95,.6);stroke-width:2}
.hx5::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#000 0%,rgba(0,0,0,.8) 48%,rgba(0,0,0,0) 64%)}
.hero{padding-bottom:calc(30vh + 30px)!important;padding-top:clamp(96px,10.5vw,124px)!important}.hero h1{font-size:clamp(42px,6.4vw,88px)!important}
@media (max-width:700px){.hx5 .plan{width:260vw;height:260vw;margin-left:-130vw;bottom:-120vw}}''')

SORT = R / 'vente/_heros3'; SORT.mkdir(parents=True, exist_ok=True)
for k, (nom, desc, html, css) in P.items():
    page = base.replace(m.group(0), '<div class="fond" aria-hidden="true"><div class="halo"></div></div>' + html, 1)
    page = page.replace('<head>', '<head>\n<meta name="robots" content="noindex">', 1)
    nav = ''.join('<a href="../%d/"%s>%d · %s</a>' % (i, ' class="on"' if i == k else '', i, P[i][0]) for i in sorted(P))
    choix = '<nav class="hx-choix" aria-label="Propositions"><span>Dédale %d sur %d</span>%s</nav>' % (k, len(P), nav)
    css_choix = ('.hx-choix{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:90;display:flex;gap:6px;align-items:center;padding:6px;border-radius:999px;'
                 'background:rgba(28,28,30,.82);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);font-size:13px;max-width:calc(100vw - 24px);overflow-x:auto}'
                 '.hx-choix span{padding:0 10px;color:rgba(235,235,245,.6);white-space:nowrap}.hx-choix a{padding:8px 12px;border-radius:999px;color:#fff;text-decoration:none;white-space:nowrap}'
                 '.hx-choix a.on{background:rgba(233,199,95,.16);color:#F6E4A6;box-shadow:inset 0 0 0 1px rgba(233,199,95,.35)}')
    page = page.replace('</head>', '<style>' + COMMUN + css + css_choix + '</style>\n</head>', 1)
    page = page.replace('</body>', choix + '\n</body>', 1)
    (SORT / str(k)).mkdir(exist_ok=True); (SORT / str(k) / 'index.html').write_text(page, encoding='utf-8')
cartes = ''.join('<a class="c" href="%d/"><b>%d · %s</b><span>%s</span></a>' % (k, k, v[0], v[1]) for k, v in P.items())
(SORT / 'index.html').write_text('''<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Le dédale du haut de l'accueil : cinq propositions</title><style>body{margin:0;background:#000;color:#fff;font-family:-apple-system,BlinkMacSystemFont,Inter,sans-serif;padding:60px 20px}
h1{font-size:40px;letter-spacing:-.03em;margin:0 0 8px;text-align:center}p{color:rgba(235,235,245,.6);text-align:center;margin:0 0 40px}
.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;max-width:1100px;margin:0 auto}
.c{display:block;padding:24px;border-radius:22px;background:#1C1C1E;color:#fff;text-decoration:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}.c b{display:block;font-size:20px;margin-bottom:8px;color:#F6E4A6}.c span{color:rgba(235,235,245,.7);line-height:1.45}</style></head>
<body><h1>Le dédale du haut de l'accueil</h1><p>Cinq façons de garder le dédale sans qu'il soit coupé. Ouvre chacune : la barre en bas passe de l'une à l'autre.</p><div class="g">''' + cartes + '</div></body></html>', encoding='utf-8')
print('ok')
