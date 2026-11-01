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
import base64, json, re, shutil, sys
from pathlib import Path

ICI = Path(__file__).resolve().parent
RACINE = ICI.parent.parent
SORTIE = RACINE / 'vente'
CPF = RACINE / 'outils' / 'comparateur'
BASE = '/vente/'          # l'adresse des pages tant qu'elles sont une maquette ; '/' le jour où elles prennent l'accueil
APPLI = '/'               # l'appli (connexion, inscription)

PRODUITS = [
  ('comptes', 'comptes/', 'Mes comptes', 'Challenges, financés, drawdown et payouts',
   '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>'),
  ('comptabilite', 'comptabilite/', 'Comptabilité', 'Dépenses, payouts et ton vrai net',
   '<path d="M5 3h10l4 4v14H5z"/><path d="M15 3v4h4M8 12h8M8 16h5"/>'),
  ('statistiques', 'statistiques/', 'Statistiques et discipline', 'Ton edge, tes règles, tes objectifs',
   '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  ('mode-trading', 'mode-trading/', 'Mode Trading', 'La salle de séance, en direct',
   '<rect x="2" y="4" width="20" height="13" rx="2.5"/><path d="M8 21h8M12 17v4M6 13l3-3 3 2 5-5"/>'),
  ('communaute', 'communaute/', 'Communauté', 'Les traders qui avancent avec toi',
   '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c2.9.3 5 2.6 5 5.8"/>'),
]
IC_CMP = '<path d="M12 3v18M5 7h14M5 7l-3 7a3.5 3.5 0 0 0 6 0zM19 7l-3 7a3.5 3.5 0 0 0 6 0z"/>'
IC_TARIF = '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/>'

def ic(chemin):
    return '<span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">' + chemin + '</svg></span>'

def nav(menu):
    cour = lambda k: ' aria-current="page"' if k == menu else ''
    mega = ''.join('<a href="%s%s"%s>%s<span><b>%s</b><small>%s</small></span></a>' % (BASE, c, cour(k), ic(i), n, d)
                   for k, c, n, d, i in PRODUITS)
    mega += ('<a class="gratuit" href="%scomparateur/"%s>%s<span><b>Le comparateur des prop firms<span class="etiq">Gratuit</span></b>'
             '<small>Les challenges de futures classés par le score Minotor</small></span></a>') % (BASE, cour('comparateur'), ic(IC_CMP))
    feuille = ''.join('<a href="%s%s">%s%s</a>' % (BASE, c, ic(i), n) for k, c, n, d, i in PRODUITS)
    feuille += '<a href="%scomparateur/">%sComparateur</a><a href="%starifs/">%sTarifs</a>' % (BASE, ic(IC_CMP), BASE, ic(IC_TARIF))
    return f'''<header class="nav" id="nav">
  <div class="enveloppe nav-l">
    <a class="marque" href="{BASE}" aria-label="Minotor Trading, accueil">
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
        <a class="marque" href="{BASE}"><img src="{BASE}taureau.webp" alt="" width="34" height="34" loading="lazy"><span class="marque-mot"><b>MINOTOR</b></span></a>
        <p class="mot-pied">Le cockpit des traders de prop firms de futures.</p>
      </div>
      <div><h4>Produit</h4><ul>{''.join('<li><a href="%s%s">%s</a></li>' % (BASE, c, n) for k, c, n, d, i in PRODUITS)}</ul></div>
      <div><h4>Prop firms</h4><ul><li><a href="{BASE}comparateur/">Le comparateur</a></li><li><a href="{BASE}comparateur/#guides">Les guides</a></li><li><a href="{BASE}tarifs/">Tarifs</a></li></ul></div>
      <div><h4>Compte</h4><ul><li><a href="{APPLI}">Se connecter</a></li><li><a href="{APPLI}">Créer mon espace</a></li></ul></div>
    </div>
    <p class="risque">Le trading de contrats à terme (futures) comporte un risque important de perte et ne convient pas à tous les investisseurs. Minotor Trading est un outil de suivi : il ne fournit aucun conseil en investissement, et les performances passées ne préjugent pas des performances futures. Les données du comparateur sont relevées sur les sites des firmes et peuvent changer : vérifie-les toujours chez la firme avant d'acheter.</p>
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

# Le labyrinthe crétois à sept circuits (celui du Minotaure), en cercles concentriques, dessiné par son chemin unique :
# l'entrée en bas, puis les circuits 3, 2, 1, 4, 7, 6, 5 et le centre (1 = le plus extérieur). Les demi-tours et les sauts
# sont des verticales, chacune à exactement un couloir de sa voisine (sinon les murs se dédoublent). Les murs ne sont pas
# dessinés : ce sont les bords du couloir (un masque : le chemin large, moins le chemin étroit), toujours justes.
LAB_C = {k: 10.5 - k for k in range(1, 8)}       # le milieu du circuit k : 9,5 (extérieur) … 3,5 ; la chambre : rayon 3
LAB_X = dict(u32=-2.5, j14=-1.0, u76=-2.0, j5c=-.5, u21=1.5, j47=.5, u65=2.0)   # l'abscisse de chaque demi-tour, de chaque saut
LAB_T = .022                                     # la demi-épaisseur d'un mur (un couloir = 1)

def lab_chemin():
    """Le chemin, tout en courbes : des arcs, des demi-tours dans l'axe du rayon (ils prolongent l'arc sans pli) et des
    sauts verticaux raccordés aux arcs par des congés de rayon RHO (aucun angle vif : l'utilisateur trouvait le mélange
    de rond et de carré bizarre)."""
    import math
    RHO = .78
    C, X = LAB_C, LAB_X
    def P(r,a): t=math.radians(a); return (r*math.sin(t), r*math.cos(t))
    def angp(p): return math.degrees(math.atan2(p[0],p[1]))
    def ang(r,x): return math.degrees(math.atan2(x, math.sqrt(r*r-x*x)))
    def f(p): return '%.3f %.3f'%p
    def sens(A,M,B): return 1 if (M[0]-A[0])*(B[1]-M[1])-(M[1]-A[1])*(B[0]-M[0])>0 else 0
    def arc(r,a1,a2):
        n=max(1,math.ceil(abs(a2-a1)/170));out=[]
        for i in range(1,n+1):
            b0=a1+(a2-a1)*(i-1)/n;b1=a1+(a2-a1)*i/n
            out.append('A%.3f %.3f 0 0 %d %s'%(r,r,sens(P(r,b0),P(r,(b0+b1)/2),P(r,b1)),f(P(r,b1))))
        return out
    def demi(r1,r2,a,bombe):
        # demi-tour dans l'axe du rayon : de (r1, a) à (r2, a), bombé vers l'angle a+bombe
        rm=(r1+r2)/2;A,B=P(r1,a),P(r2,a);M=P(rm,a+bombe*math.degrees(abs(r1-r2)/2/rm))
        return ['A%.3f %.3f 0 0 %d %s'%(abs(r1-r2)/2,abs(r1-r2)/2,sens(A,M,B),f(B))]
    def conge(R,x0,sx,dedans):
        # le congé entre le cercle R et la verticale x0 : son centre, le point sur le cercle, le point sur la verticale
        cx=x0+sx*RHO;Rc=R-RHO if dedans else R+RHO;cy=math.sqrt(Rc*Rc-cx*cx)
        Ta=(cx*R/Rc,cy*R/Rc);Tl=(x0,cy);return (cx,cy),Ta,Tl
    def fil(A,B,c):
        M0=((A[0]+B[0])/2-c[0],(A[1]+B[1])/2-c[1]);n=math.hypot(*M0);M=(c[0]+M0[0]/n*RHO,c[1]+M0[1]/n*RHO)
        return 'A%.3f %.3f 0 0 %d %s'%(RHO,RHO,sens(A,M,B),f(B))
    G=lambda a:360+a
    # les demi-tours (angles, dans l'axe du rayon moyen) ; bombés vers l'axe
    def au(x,r1,r2): return ang((r1+r2)/2,x)
    a32=au(X['u32'],C[3],C[2]);a21=au(X['u21'],C[2],C[1]);a76=au(X['u76'],C[7],C[6]);a65=au(X['u65'],C[6],C[5])
    # l'entrée : la verticale x = 0 jusqu'au circuit 3, raccordée par un congé (le circuit 3 part vers la droite)
    c,Ta,Tl=conge(C[3],0,+1,False)
    d=['M'+f((0,10.12)),'L'+f(Tl),fil(Tl,Ta,c)]
    d+=arc(C[3],angp(Ta),G(a32))+demi(C[3],C[2],G(a32),+1)
    d+=arc(C[2],G(a32),a21)+demi(C[2],C[1],a21,-1)
    c1,Ta1,Tl1=conge(C[1],X['j14'],-1,True); c4,Ta4,Tl4=conge(C[4],X['j14'],-1,False)
    d+=arc(C[1],a21,G(angp(Ta1)))+[fil(Ta1,Tl1,c1),'L'+f(Tl4),fil(Tl4,Ta4,c4)]
    c4b,Ta4b,Tl4b=conge(C[4],X['j47'],+1,True); c7,Ta7,Tl7=conge(C[7],X['j47'],+1,False)
    d+=arc(C[4],G(angp(Ta4)),angp(Ta4b))+[fil(Ta4b,Tl4b,c4b),'L'+f(Tl7),fil(Tl7,Ta7,c7)]
    d+=arc(C[7],angp(Ta7),G(a76))+demi(C[7],C[6],G(a76),+1)
    d+=arc(C[6],G(a76),a65)+demi(C[6],C[5],a65,-1)
    c5,Ta5,Tl5=conge(C[5],X['j5c'],-1,True)
    d+=arc(C[5],a65,G(angp(Ta5)))+[fil(Ta5,Tl5,c5),'L'+f((X['j5c'],0.0))]
    return ''.join(d)

def laby():
    t = LAB_T
    return ('<svg class="laby" viewBox="-11 -11 22 22" aria-hidden="true"><defs><path id="lab-p" pathLength="2000" d="%s"/>'
            '<mask id="lab-m" maskUnits="userSpaceOnUse" x="-11" y="-11" width="22" height="22">'
            '<use href="#lab-p" fill="none" stroke="#fff" stroke-width="1" stroke-linejoin="round"/><circle r="3" fill="#fff"/>'
            '<circle r="10" fill="none" stroke="#fff" stroke-width="%.3f"/>'
            '<use href="#lab-p" fill="none" stroke="#000" stroke-width="%.3f" stroke-linejoin="round"/><circle r="%.3f" fill="#000"/></mask></defs>'
            '<rect class="laby-murs" x="-11" y="-11" width="22" height="22" mask="url(#lab-m)"/><use class="laby-fil" href="#lab-p"/></svg>'
            ) % (lab_chemin(), 2 * t, 1 - 2 * t, 3 - t)

def gabarits(contenu):
    contenu = contenu.replace('<div class="grille"></div>', laby())
    return re.sub(r'\{\{iphone\s+([\w-]+)(?:\s+(gris|argent))?(?:\s+"([^"]*)")?\s*\}\}',
                  lambda m: iphone(m.group(1), m.group(2) or 'gris', m.group(3) or ''), contenu)

def page(reg, contenu):
    titre = reg['titre']
    plein = titre if titre.startswith('Minotor') else titre + ' — Minotor Trading'
    canon = 'https://www.minotortrading.com/' + reg['chemin']
    tete_plus = reg.get('tete', '')
    html_cls = reg.get('html', '')
    return f'''<!DOCTYPE html>
<html lang="fr" data-base="{BASE}"{(' class="%s"' % html_cls) if html_cls else ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- Page construite par outils/vente/pages.py : ne pas l'éditer ici. MAQUETTE (novembre 2026) : pas encore indexée. -->
<meta name="robots" content="noindex, nofollow">
<title>{plein}</title>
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
{nav(reg.get('menu', ''))}
<main id="haut">
{contenu.strip()}
</main>
{PIED}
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
    (SORTIE / 'labyrinthe.svg').unlink(missing_ok=True)
    faites = []
    for src in sorted((ICI / 'pages').glob('*.html')):
        brut = src.read_text(encoding='utf-8')
        m = re.match(r'\s*<!--(\{.*?\})-->\s*', brut, re.S)
        if not m: sys.exit(src.name + ' : la première ligne doit être <!--{réglages JSON}-->')
        reg = json.loads(m.group(1))
        cible = SORTIE / reg['chemin'] / 'index.html'
        cible.parent.mkdir(parents=True, exist_ok=True)
        contenu = gabarits(brut[m.end():].replace('/vente/', BASE))
        cible.write_text(page(reg, contenu), encoding='utf-8')
        faites.append(BASE + reg['chemin'])
    print('pages :', ' '.join(faites))

if __name__ == '__main__':
    main()
