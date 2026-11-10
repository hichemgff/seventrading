#!/usr/bin/env python3
"""Les pages de vente de Minotor : construit vente/ à partir d'outils/vente/.

  python3 -I outils/vente/pages.py

- Chaque page vit dans outils/vente/pages/<nom>.html : une première ligne de réglages en JSON dans un commentaire
  (<!--{"chemin":"comptes/","titre":"…","description":"…","menu":"comptes"}-->), puis son contenu (les <section> de <main>).
- Le gabarit (la tête, la barre et son menu Produit, le pied) est ici : une seule source pour toutes les pages, écrite en
  dur dans chaque fichier (les liens se lisent sans JavaScript).
- commun.css et commun.js sont copiés à la racine de vente/.
- Le comparateur public (vente/comparateur/) : le vrai code du comparateur de l'appli (cpf.js et cpf-guide.js, recopiés tels
  quels derrière un petit adaptateur), ses vrais styles (app.css, extraits par styles-comparateur.mjs) et les données de
  départ (firmes.json, les logos à part dans vente/logos/).
"""
import base64, json, math, random, re, shutil, sys
from pathlib import Path

ICI = Path(__file__).resolve().parent
RACINE = ICI.parent.parent
SORTIE = RACINE / 'vente'
CPF = RACINE / 'outils' / 'comparateur'
BASE = '/vente/'          # le dossier des pages et de leurs fichiers ; l'accueil est servi à « / » (vercel.json, routes)
ACCUEIL = '/'             # l'adresse de l'accueil (la page de vente est l'adresse principale depuis le 1er novembre 2026)
APPLI = '/app'            # l'appli (connexion, inscription), servie à /app

PRODUITS = [  # (clé, chemin, nom, description, symbole : le même que dans le menu de l'appli)
  ('comptes', 'comptes/', 'Mes comptes', 'Challenges, financés, live, démo et payouts', 'creditcard'),
  ('comptabilite', 'comptabilite/', 'Comptabilité', 'Dépenses, payouts, coffre-fort', 'money_dollar_circle'),
  ('statistiques', 'statistiques/', 'Statistiques', 'Ton edge, ton calendrier, le marché', 'chart_bar'),
  ('discipline', 'discipline/', 'Discipline', 'Tes règles, cochées chaque soir', 'checkmark_shield'),
  ('objectifs', 'objectifs/', 'Objectifs', 'Ta semaine et ton mois, en chiffres', 'flag'),
  ('ma-strategie', 'ma-strategie/', 'Ma stratégie', 'Ton plan du jour, compte par compte', 'function'),
  ('mode-trading', 'mode-trading/', 'Mode Trading', 'La salle de séance, en direct', 'desktopcomputer'),
  ('communaute', 'communaute/', 'Communauté', 'Le Fil, le Classement, le Minotor Pass', 'person_2'),
  ('learning', 'learning/', 'Learning', 'Leçons, parcours et dictionnaire', 'book'),
]
SF_CMP, SF_TARIF = 'arrow_right_arrow_left', 'tag'

# Les symboles de l'appli (outils/apple/symboles.js, JD_SF : Framework7 Icons, licence MIT, le dessin des SF Symbols d'Apple).
# Une page n'embarque que ceux qu'elle montre, une fois chacun (<symbol>), puis <use> : sf('nom') ; {{sf nom}} et {{tuile nom}}
# dans les pages.
def _charge_sf():
    js = (RACINE / 'outils' / 'apple' / 'symboles.js').read_text(encoding='utf-8')
    bloc = js[js.index('var JD_SF={'):]
    bloc = bloc[:bloc.index('};')]
    return dict(re.findall(r"""['"]?(\w+)['"]?:'([^']+)'""", bloc))
SF = _charge_sf()

def sf(nom, cls=''):
    if nom not in SF: sys.exit('symbole inconnu : ' + nom)
    return '<svg class="sf%s" viewBox="0 0 56 56" aria-hidden="true"><use href="#sf-%s"/></svg>' % ((' ' + cls) if cls else '', nom)

def tuile(nom, cls=''):  # la tuile grise d'iOS (.ap-tu de l'appli) : le symbole en blanc
    return '<span class="tu%s">%s</span>' % ((' ' + cls) if cls else '', sf(nom))

def sprite(html):
    noms = sorted(set(re.findall(r'href="#sf-(\w+)"', html)))
    if not noms: return ''
    return ('<svg class="sf-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>' +
            ''.join('<symbol id="sf-%s" viewBox="0 0 56 56"><path fill="currentColor" d="%s"/></symbol>' % (n, SF[n]) for n in noms) +
            '</defs></svg>\n<!-- Les symboles : Framework7 Icons 5.0.5, licence MIT, (c) 2016 Vladimir Kharlampidi -->')


def nav(menu):
    cour = lambda k: ' aria-current="page"' if k == menu else ''
    mega = ''.join('<a href="%s%s"%s>%s<span><b>%s</b><small>%s</small></span></a>' % (BASE, c, cour(k), tuile(i), n, d)
                   for k, c, n, d, i in PRODUITS)
    mega += ('<a class="gratuit" href="%scomparateur/"%s>%s<span><b>Le comparateur des prop firms<span class="etiq">Gratuit</span></b>'
             '<small>Futures, forex et CFD, crypto : classés par le score Minotor</small></span></a>') % (BASE, cour('comparateur'), tuile(SF_CMP))
    feuille = ''.join('<a href="%s%s">%s%s</a>' % (BASE, c, tuile(i), n) for k, c, n, d, i in PRODUITS)
    feuille += '<a href="%scomparateur/">%sComparateur</a><a href="%starifs/">%sTarifs</a>' % (BASE, tuile(SF_CMP), BASE, tuile(SF_TARIF))
    return f'''<header class="nav" id="nav">
  <div class="enveloppe nav-l">
    <a class="marque" href="{ACCUEIL}" aria-label="Minotor Trading, accueil">
      <img src="{BASE}taureau.webp" alt="" width="34" height="34">
      <span class="marque-mot"><b>MINOTOR</b></span>
    </a>
    <nav class="nav-liens" aria-label="Pages">
      <div class="produits"><button type="button" aria-expanded="false" aria-haspopup="true">Produit<svg class="chev" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button>
        <div class="mega">{mega}</div></div>
      <a href="{BASE}comparateur/"{cour('comparateur')}>Comparateur</a>
      <a href="{BASE}tarifs/"{cour('tarifs')}>Tarifs</a>
    </nav>
    <div class="nav-actions">
      <a class="nav-co" href="{APPLI}">Se connecter</a>
      <a class="btn btn-or btn-petit" href="{APPLI}">Créer mon espace</a>
      <button type="button" class="burger" aria-label="Menu" aria-expanded="false"><span><i></i><i></i></span></button>
    </div>
  </div>
</header>
<div class="feuille" id="feuille">{feuille}<a class="btn btn-or" href="{APPLI}">Créer mon espace</a><a class="nav-co-f" href="{APPLI}">Se connecter</a></div>'''

PIED = f'''<footer>
  <div class="enveloppe">
    <div class="pied">
      <div>
        <a class="marque" href="{ACCUEIL}"><img src="{BASE}taureau.webp" alt="" width="34" height="34" loading="lazy"><span class="marque-mot"><b>MINOTOR</b></span></a>
        <p class="mot-pied">Le cockpit des traders de prop firms.</p>
      </div>
      <div><h4>Produit</h4><ul>{''.join('<li><a href="%s%s">%s</a></li>' % (BASE, c, n) for k, c, n, d, i in PRODUITS)}</ul></div>
      <div><h4>Prop firms</h4><ul><li><a href="{BASE}comparateur/">Le comparateur</a></li><li><a href="{BASE}comparateur/#guides">Les guides</a></li><li><a href="{BASE}tarifs/">Tarifs</a></li></ul></div>
      <div><h4>Compte</h4><ul><li><a href="{APPLI}">Se connecter</a></li><li><a href="{APPLI}">Créer mon espace</a></li></ul></div>
    </div>
    <p class="risque">Le trading de contrats à terme (futures), du forex, des CFD et des cryptomonnaies comporte un risque important de perte et ne convient pas à tous les investisseurs. Minotor Trading est un outil de suivi : il ne fournit aucun conseil en investissement, et les performances passées ne préjugent pas des performances futures. Les données du comparateur sont relevées sur les sites des firmes et peuvent changer : vérifie-les toujours chez la firme avant d'acheter.</p>
    <p class="copy">© 2026 Minotor Trading · minotortrading.com</p>
  </div>
</footer>'''

STATUT = ('<svg viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx=".8"/><rect x="5" y="5.5" width="3" height="6.5" rx=".8"/>'
          '<rect x="10" y="3" width="3" height="9" rx=".8"/><rect x="15" y="0" width="3" height="12" rx=".8"/></svg>'
          '<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M8 2.2c2.4 0 4.6.9 6.3 2.5l1.2-1.3A10.6 10.6 0 0 0 8 .4 10.6 10.6 0 0 0 .5 3.4l1.2 1.3A8.9 8.9 0 0 1 8 2.2zm0 3.5c1.4 0 2.7.5 3.8 1.4l1.2-1.3A7.4 7.4 0 0 0 8 3.9a7.4 7.4 0 0 0-5 1.9l1.2 1.3A5.7 5.7 0 0 1 8 5.7zm0 3.4c-.6 0-1.2.2-1.6.6L8 11.5l1.6-1.8A2.4 2.4 0 0 0 8 9.1z"/></svg>'
          '<svg viewBox="0 0 27 12" aria-hidden="true"><rect x=".5" y=".5" width="22" height="11" rx="3.2" fill="none" stroke="#fff" stroke-opacity=".45"/>'
          '<rect x="2" y="2" width="19" height="8" rx="2"/><path d="M24.2 4v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill-opacity=".5"/></svg>')

def iphone(capture, couleur='gris', alt=''):
    """L'iPhone 18 Pro de face, avec une capture de l'appli au téléphone (vente/img/<capture>.webp)."""
    return ('<div class="iphone iphone-%s" role="img" aria-label="%s"><i class="ip-btn ip-action"></i><i class="ip-btn ip-vol1"></i>'
            '<i class="ip-btn ip-vol2"></i><i class="ip-btn ip-cote"></i><i class="ip-btn ip-camera"></i><div class="ip-cadre"><div class="ip-ecran">'
            '<div class="ip-statut"><span class="ip-h">9:41</span><span class="ip-ic">%s</span></div><i class="ip-ile"></i>'
            '<img src="%simg/%s.webp" alt="" loading="lazy"><i class="ip-barre"></i></div></div></div>') % (
            couleur, alt or 'Minotor sur iPhone', STATUT, BASE, capture)

# Le dédale du fond (choix de l'utilisateur, 1er novembre 2026 : « un vrai labyrinthe ressemble plutôt à ça », une image
# de dédale circulaire) : des anneaux de cellules, de plus en plus découpés vers l'extérieur ; un arbre couvrant creusé au
# hasard avec une graine fixe (le même dédale à chaque construction) ; une entrée en haut, le cœur ouvert ; la solution,
# de l'entrée au centre, que parcourt le fil d'Ariane. Écrit une fois dans vente/labyrinthe.svg (#m les murs, #s la solution).
def dedale(graine=11, anneaux=9, r0=1.7, w=1.0, n0=8, par_anneau=False):
    rnd=random.Random(graine)
    N=[n0]
    for i in range(1,anneaux):
        r=r0+i*w+w/2; n=N[-1]
        N.append(n*2 if (2*math.pi*r/n)/w>1.8 else n)
    cells=[(i,j) for i in range(anneaux) for j in range(N[i])]
    def voisins(c):
        i,j=c;v=[(i,(j+1)%N[i]),(i,(j-1)%N[i])]
        if i>0: v.append((i-1,j*N[i-1]//N[i]))
        if i<anneaux-1:
            k=N[i+1]//N[i];v+=[(i+1,j*k+q) for q in range(k)]
        return v
    ouvert=set();vu={(0,0)};pile=[(0,0)]
    while pile:
        c=pile[-1];L=[v for v in voisins(c) if v not in vu]
        if not L: pile.pop();continue
        v=rnd.choice(L);vu.add(v);ouvert.add(frozenset((c,v)));pile.append(v)
    def a(i,j): return 360.0*j/N[i]          # depuis le haut, dans le sens des aiguilles d'une montre
    def P(r,deg): t=math.radians(deg); return (r*math.sin(t), -r*math.cos(t))
    def f(p): return '%.3f %.3f'%p
    def arc(r,d1,d2):  # d1 < d2, en morceaux de moins de 180°
        out=[];n=max(1,math.ceil((d2-d1)/170))
        for q in range(n):
            b0=d1+(d2-d1)*q/n;b1=d1+(d2-d1)*(q+1)/n
            out.append(('M'+f(P(r,b0)) if q==0 else '')+'A%.3f %.3f 0 0 1 %s'%(r,r,f(P(r,b1))))
        return ''.join(out)
    entree=(anneaux-1,0)                     # la cellule du haut, à l'extérieur
    murs=[];MA=[[] for _ in range(anneaux)]
    for (i,j) in cells:
        ri=r0+i*w;ro=ri+w
        # le mur radial à la fin de la cellule (entre j et j+1)
        nm=len(murs)
        if frozenset(((i,j),(i,(j+1)%N[i]))) not in ouvert: murs.append('M'+f(P(ri,a(i,j+1)))+'L'+f(P(ro,a(i,j+1))))
        # le mur intérieur (vers l'anneau i-1), ou le cercle du centre
        if i>0:
            if frozenset(((i,j),(i-1,j*N[i-1]//N[i]))) not in ouvert: murs.append(arc(ri,a(i,j),a(i,j+1)))
        elif j!=0: murs.append(arc(ri,a(i,j),a(i,j+1)))   # le centre s'ouvre par la cellule (0,0)
        # le mur extérieur, sauf l'entrée
        if i==anneaux-1 and (i,j)!=entree: murs.append(arc(ro,a(i,j),a(i,j+1)))
        MA[i]+=murs[nm:]
    # la solution : de l'entrée au centre (le chemin dans l'arbre)
    prec={(0,0):None};file=[(0,0)]
    adj={}
    for e in ouvert:
        x,y=tuple(e);adj.setdefault(x,[]).append(y);adj.setdefault(y,[]).append(x)
    while file:
        c=file.pop(0)
        for v in adj.get(c,[]):
            if v not in prec: prec[v]=c;file.append(v)
    ch=[];c=entree
    while c: ch.append(c);c=prec[c]
    mid=lambda c:(a(c[0],c[1])+a(c[0],c[1]+1))/2
    rm=lambda c:r0+c[0]*w+w/2
    pts=[P(r0+anneaux*w,mid(entree)),P(rm(entree),mid(entree))]   # le fil part de l'entrée, pas d'au-delà du mur
    for x,y in zip(ch,ch[1:]):
        if x[0]==y[0]:
            d1,d2=mid(x),mid(y)
            if d2-d1>180: d2-=360
            if d1-d2>180: d2+=360
            for q in range(1,7): pts.append(P(rm(x),d1+(d2-d1)*q/6))
        else:
            pts.append(P(rm(x),mid(y)) if y[0]>x[0] else P(rm(x),mid(x)))
            pts.append(P(rm(y),mid(y)))
    pts.append((0.0,0.0))
    sol='M'+'L'.join(f(p) for p in pts)
    R=r0+anneaux*w
    if par_anneau: return [''.join(x) for x in MA],sol,R,N
    return ''.join(murs),sol,R,N

def labyrinthe():
    # un grand cœur vide (r0 = 6, la moitié du rayon) : le texte du haut de page s'y loge (demande de l'utilisateur)
    m, sol, R, N = dedale(11, anneaux=5, r0=7.0, w=1.0, n0=44)
    V = R + .8
    (SORTIE / 'labyrinthe.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%.2f %.2f %.2f %.2f"><path id="m" d="%s"/>'
        '<path id="s" pathLength="1000" d="%s"/></svg>' % (-V, -V, 2 * V, 2 * V, m, sol), encoding='utf-8')
    return V

LAB_V = None

def laby():
    # sans le fil d'Ariane (10 novembre 2026 : « je veux pas de fil d'Ariane »)
    return ('<svg class="laby" viewBox="%.2f %.2f %.2f %.2f" aria-hidden="true"><use class="laby-murs" href="%slabyrinthe.svg#m"/></svg>'
            % (-LAB_V, -LAB_V, 2 * LAB_V, 2 * LAB_V, BASE))

def dedale_sol():
    """Le haut de l'accueil (10 novembre 2026, « mélange le dédale au sol avec la combinaison ») : le dédale couché en perspective sous
    le texte, ses bords fondus dans le noir (il ne se coupe plus) ; chaque anneau tourne de son côté, comme la serrure d'un coffre,
    puis tous s'alignent ; ni fil d'Ariane ni lumière (même jour : « je veux pas de fil d'Ariane et rien qui s'illumine »). Tout en
    CSS, dans le SVG ; immobile en mouvement réduit."""
    M, sol, R, N = dedale(11, anneaux=9, r0=1.7, n0=8, par_anneau=True)
    V = R + .9; n = len(M); cyc = 18
    st = ''.join('.ds-a%d{animation:ds-a%d %ds cubic-bezier(.62,0,.22,1) infinite}@keyframes ds-a%d{0%%,%d%%{transform:rotate(0)}%d%%,100%%{transform:rotate(%ddeg)}}'
                 % (i, i, cyc, i, 3 + i * 4, 35 + i * 4, (1 if i % 2 else -1) * (720 if i % 3 == 0 else 360)) for i in range(n))
    anneaux = ''.join('<g class="ds-an ds-a%d"><path d="%s"/></g>' % (i, d) for i, d in enumerate(M))
    return ('<div class="dedale-sol"><svg class="ds" viewBox="%.2f %.2f %.2f %.2f" aria-hidden="true"><style>%s</style><g class="ds-tout">%s</g></svg></div>'
            % (-V, -V, 2 * V, 2 * V, st, anneaux))

def gabarits(contenu):
    contenu = contenu.replace('<div class="dedale-sol"></div>', dedale_sol())
    contenu = contenu.replace('<div class="grille"></div>', laby())
    contenu = re.sub(r'\{\{(sf|tuile)\s+(\w+)\s*\}\}', lambda m: (sf if m.group(1) == 'sf' else tuile)(m.group(2)), contenu)
    return re.sub(r'\{\{iphone\s+([\w-]+)(?:\s+(gris|argent))?(?:\s+"([^"]*)")?\s*\}\}',
                  lambda m: iphone(m.group(1), m.group(2) or 'gris', m.group(3) or ''), contenu)

ECRANS = None

def vivants(contenu):
    """Chaque image d'un écran de l'appli (img/<nom>.webp) devient l'écran lui-même, en HTML (vente/ecrans/<nom>.html, écrit par
    ecrans.mjs), dans une <iframe> à l'échelle (9 novembre 2026 : « tout doit être en HTML, pas en screen »)."""
    global ECRANS
    if ECRANS is None:
        f = SORTIE / 'ecrans' / 'index.json'
        ECRANS = json.loads(f.read_text(encoding='utf-8')) if f.exists() else {}
    def un(m):
        nom, attrs = m.group(1), m.group(2)
        if nom not in ECRANS: return m.group(0)
        w, h = ECRANS[nom]
        alt = re.search(r'alt="([^"]*)"', attrs); alt = alt.group(1) if alt else ''
        pret = 'fetchpriority="high"' in attrs
        role = (' role="img" aria-label="%s"' % alt) if alt else ' aria-hidden="true"'
        return ('<span class="vif"%s style="--w:%d;--h:%d"><iframe src="%secrans/%s.html" width="%d" height="%d"%s tabindex="-1" aria-hidden="true"'
                ' scrolling="no"></iframe></span>') % (role, w, h, BASE, nom, w, h, '' if pret else ' loading="lazy"')
    return re.sub(r'<img src="' + re.escape(BASE) + r'img/([\w-]+)\.webp"([^>]*)>', un, contenu)

def page(reg, contenu):
    titre = reg['titre']
    plein = titre if titre.startswith('Minotor') else titre + ' — Minotor Trading'
    canon = 'https://www.minotortrading.com/' + (('vente/' + reg['chemin']) if reg['chemin'] else '')
    tete_plus = reg.get('tete', '')
    html_cls = reg.get('html', '')
    corps = nav(reg.get('menu', '')) + '\n<main id="haut">\n' + contenu.strip() + '\n</main>\n' + PIED
    return f'''<!DOCTYPE html>
<html lang="fr" data-base="{BASE}"{(' class="%s"' % html_cls) if html_cls else ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- Page construite par outils/vente/pages.py : ne pas l'éditer ici. -->
{reg.get('tete_avant', '')}<title>{plein}</title>
<meta name="description" content="{reg['description']}">
<link rel="canonical" href="{canon}">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="Minotor Trading">
<meta property="og:title" content="{plein}">
<meta property="og:description" content="{reg['description']}">
<meta property="og:url" content="{canon}">
<meta property="og:image" content="https://www.minotortrading.com/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#000000">
<link rel="icon" type="image/png" href="{BASE}icone.png">
<link rel="apple-touch-icon" href="{BASE}icone.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="{BASE}commun.css">
{tete_plus}</head>
<body{(' class="%s"' % reg['body']) if reg.get('body') else ''}>
{sprite(corps)}
{corps}
<script src="{BASE}commun.js" defer></script>
{reg.get('pied', '')}</body>
</html>
'''

def logos():
    """Le logo de chaque firme et de chaque plateforme du comparateur, en fichier (vente/logos/)."""
    d = json.loads((CPF / 'firmes.json').read_text(encoding='utf-8'))
    dossier = SORTIE / 'logos'; dossier.mkdir(parents=True, exist_ok=True)
    def ecrit(nom, uri):
        m = re.match(r'^data:image/([\w+.-]+);base64,(.+)$', uri or '', re.S)
        if not m: return uri or ''
        ext = {'jpeg': 'jpg', 'svg+xml': 'svg'}.get(m.group(1), m.group(1))
        (dossier / (nom + '.' + ext)).write_bytes(base64.b64decode(m.group(2)))
        return BASE + 'logos/' + nom + '.' + ext
    for f in d['firmes']:
        f['logo'] = ecrit(f['id'], f.get('logo'))
    for k, p in (d.get('plateformes') or {}).items():
        p['logo'] = ecrit('plateforme-' + re.sub(r'[^\w-]', '', k), p.get('logo'))
    return d

ADAPTATEUR = r'''/* Le comparateur PUBLIC de Minotor : le vrai code du comparateur de l'appli (outils/comparateur/cpf.js et cpf-guide.js,
   recopiés tels quels par outils/vente/pages.py), derrière ce petit adaptateur qui tient la place de l'appli.
   Les données : les données de départ (firmes.json), celles de Firestore n'étant lisibles qu'une fois connecté. */
var currentView='comparateur';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function parisNow(){try{var p={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});return new Date(+p.year,+p.month-1,+p.day,(+p.hour)%24,+p.minute,+p.second)}catch(_){return new Date()}}
function isoDay(d){return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
function todayISO(){return isoDay(parisNow())}
function jdMode(){return 'scalping'}
function getUserData(){return {accounts:{}}}
function sfToast(t){var b=document.getElementById('cpv-toast');if(!b){b=document.createElement('div');b.id='cpv-toast';document.body.appendChild(b)}b.textContent=t;b.classList.add('on');clearTimeout(b._t);b._t=setTimeout(function(){b.classList.remove('on')},2200)}
(function(){var FIRMES=[[/apex/i,'#F97316'],[/take ?profit|^tpt/i,'#1D7443'],[/my ?funded|^mff/i,'#3B82F6'],[/top ?step/i,'#A855F7'],[/tradeify/i,'#06B6D4'],[/lucid/i,'#1D7443'],[/alpha/i,'#EC4899'],[/bulenox/i,'#EAB308'],[/funded ?next/i,'#8B5CF6'],[/earn ?2 ?trade|^e2t/i,'#EF4444'],[/trade ?day/i,'#84CC16']];
  var PAL=['#60A5FA','#1D7443','#C084FC','#FB923C','#22D3EE','#F472B6','#FACC15','#1D7443','#A78BFA','#F87171'];
  window.jdFirmeCouleur=function(f){f=String(f||'');for(var i=0;i<FIRMES.length;i++)if(FIRMES[i][0].test(f))return FIRMES[i][1];var h=0;for(i=0;i<f.length;i++)h=(h*31+f.charCodeAt(i))>>>0;return PAL[h%PAL.length]}})();
var CPF_DEPART=null;
'''

DEMARRAGE = r'''
/* Le démarrage : les données, puis le comparateur ; l'adresse après le # suit la vue (#guides, #guide/apex), comme dans l'appli. */
(function(){
  function lireAdresse(){var h=decodeURIComponent(location.hash.replace(/^#\/?/,'')),s=h.split('/');
    if(s[0]==='guides')return ['guides'];if(s[0]==='guide'&&s[1])return ['guide',s[1]];return ['liste']}
  var ecrit=false;
  function adresse(){var v=cpf.vue==='guide'&&cpf.guide?'#guide/'+cpf.guide:cpf.vue==='guides'?'#guides':'';
    if(v!==location.hash&&!(v===''&&!location.hash)){ecrit=true;history.pushState(null,'',v||location.pathname)}}
  var rendu=renderComparateur;
  renderComparateur=function(){rendu.apply(this,arguments);adresse()};
  addEventListener('popstate',function(){var a=lireAdresse();cpf.vue=a[0];if(a[1])cpf.guide=a[1];cpf.fiche='';cpf.aff=false;cpf.modal=false;rendu();scrollTo(0,0)});
  fetch((document.documentElement.getAttribute('data-base')||'/')+'comparateur/firmes.json').then(function(r){return r.json()}).then(function(d){
    CPF_DEPART=d;var a=lireAdresse();cpf.vue=a[0];if(a[1])cpf.guide=a[1];rendu();
  }).catch(function(){var h=document.getElementById('cpf-host');if(h)h.innerHTML='<p style="padding:40px 0;color:var(--c-mute,#888)">Le comparateur ne répond pas pour le moment.</p>'});
})();
'''

def comparateur():
    dossier = SORTIE / 'comparateur'; dossier.mkdir(parents=True, exist_ok=True)
    d = logos()
    (dossier / 'firmes.json').write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    shutil.copyfile(ICI / 'page-comparateur.css', dossier / 'page.css')
    code = ''.join((CPF / f).read_text(encoding='utf-8') for f in ('cpf.js', 'cpf-guide.js'))
    (dossier / 'cpf.js').write_text(ADAPTATEUR + code + DEMARRAGE, encoding='utf-8')
    if not (dossier / 'app.css').exists():
        sys.exit('vente/comparateur/app.css manque : cd outils/tests && node ../vente/styles-comparateur.mjs')

def main():
    SORTIE.mkdir(exist_ok=True)
    for f in ('commun.css', 'commun.js'):
        shutil.copyfile(ICI / f, SORTIE / f)
    comparateur()
    global LAB_V
    LAB_V = labyrinthe()
    faites = []
    for src in sorted((ICI / 'pages').glob('*.html')):
        brut = src.read_text(encoding='utf-8')
        m = re.match(r'\s*<!--(\{.*?\})-->\s*', brut, re.S)
        if not m: sys.exit(src.name + ' : la première ligne doit être <!--{réglages JSON}-->')
        reg = json.loads(m.group(1))
        cible = SORTIE / reg['chemin'] / 'index.html'
        cible.parent.mkdir(parents=True, exist_ok=True)
        contenu = gabarits(brut[m.end():].replace('/vente/', BASE))
        contenu = vivants(contenu)
        cible.write_text(page(reg, contenu), encoding='utf-8')
        faites.append(BASE + reg['chemin'])
    print('pages :', ' '.join(faites))

if __name__ == '__main__':
    main()
