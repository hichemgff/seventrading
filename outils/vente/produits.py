#!/usr/bin/env python3
"""Les neuf pages produit des pages de vente : écrit outils/vente/pages/<produit>.html, puis pages.py les construit.

  python3 -I outils/vente/produits.py && python3 -I outils/vente/pages.py

Le contenu vient de l'inventaire des notes de chaque zone (.claude/rules/), au 1er novembre 2026. Il ne présente que ce qu'un
membre a vraiment, en production :
  - jamais la synchro Tradovate ni ce qu'elle nourrit (réservée au compte de Hichem) : le direct, les séances vérifiées,
    le payout ou le compte détectés tout seuls ;
  - jamais le drawdown des challenges réels (à l'essai : en production, seulement les comptes démo et le live de
    Take Profit Trader) ;
  - jamais le marché des traders ni les clés secrètes du Pass (fermés) ;
  - jamais de montant au Classement ni sur les profils, jamais un conseil, jamais FinancialJuice, Forex Factory ni TradingView.
Chaque page : le haut, des rangées (texte + instrument animé ou capture), « Tout ce que fait … », un texte qui s'allume,
sa FAQ, les autres produits, le dernier appel.
"""
import json
from pathlib import Path

ICI = Path(__file__).resolve().parent / 'pages'

IC = {  # de petites icônes au trait (24 × 24)
  'carte': '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18"/>',
  'cible': '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  'liste': '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  'courbe': '<path d="M3 17l5-5 4 3 8-8"/><path d="M15 7h5v5"/>',
  'cal': '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  'video': '<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10l5-3v10l-5-3z"/>',
  'micro': '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  'lien': '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  'dollar': '<path d="M12 3v18M16.5 7.5c0-1.9-2-3-4.5-3s-4.5 1.2-4.5 3.2 2 2.8 4.5 3.3 4.5 1.3 4.5 3.3-2 3.2-4.5 3.2-4.5-1.1-4.5-3"/>',
  'coffre': '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="12" cy="12" r="3.5"/><path d="M12 8.5V7M15.5 12H17"/>',
  'doc': '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h5"/>',
  'photo': '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/>',
  'tableau': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 4v16"/>',
  'euro': '<path d="M17 6.5A7 7 0 1 0 17 17.5M4 10h9M4 14h9"/>',
  'cycle': '<path d="M20 12a8 8 0 0 1-14.3 4.9M4 12A8 8 0 0 1 18.3 7.1"/><path d="M18 3v4.5h-4.5M6 21v-4.5h4.5"/>',
  'horloge': '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  'alerte': '<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17h.01"/>',
  'globe': '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z"/>',
  'bouclier': '<path d="M12 3l7 3v6c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  'coche': '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 12l3 3 5-6"/>',
  'serie': '<path d="M13 3L5 13h6l-1 8 8-10h-6z"/>',
  'reglage': '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  'feu': '<rect x="8" y="2.5" width="8" height="19" rx="4"/><circle cx="12" cy="7" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="17" r="1.6"/>',
  'chemin': '<path d="M5 20c0-4 3-5 7-6s7-2 7-6"/><circle cx="19" cy="6" r="2"/><circle cx="5" cy="20" r="1.5"/>',
  'livre': '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5A2.5 2.5 0 0 1 6.5 19H20"/>',
  'carte-memo': '<rect x="4" y="6" width="13" height="14" rx="2"/><path d="M8 3h11a1 1 0 0 1 1 1v13"/>',
  'loupe': '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
  'bulle': '<path d="M4 5h16v11H9l-5 4z"/>',
  'avion': '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',
  'coeur': '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  'podium': '<path d="M3 21V14h6v7M9 21V9h6v12M15 21v-5h6v5"/>',
  'jeu': '<rect x="3" y="6" width="18" height="12" rx="4"/><path d="M8 10v4M6 12h4M15.5 11h.01M17.5 13h.01"/>',
  'trophee': '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M10 17h4"/>',
  'personne': '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
  'sondage': '<path d="M5 20V12M10 20V6M15 20v-9M20 20V9"/>',
  'cadenas': '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  'eclair': '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  'carte-th': '<rect x="3" y="3" width="8" height="10" rx="1"/><rect x="13" y="3" width="8" height="6" rx="1"/><rect x="13" y="11" width="8" height="10" rx="1"/><rect x="3" y="15" width="8" height="6" rx="1"/>',
  'fed': '<path d="M3 21h18M5 21V10M10 21V10M14 21V10M19 21V10M2 10l10-6 10 6z"/>',
  'pause': '<circle cx="12" cy="12" r="8.5"/><path d="M10 9v6M14 9v6"/>',
  'mobile': '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
}

def ic(k): return '<span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">%s</svg></span>' % IC[k]

def hero(sur, h1, chap, img, alt, tel=None):
    vis = ('<div class="duo"><div class="ecran"><img src="/vente/img/%s.webp" alt="%s" width="1440" height="900" fetchpriority="high"></div>%s</div>'
           % (img, alt, '{{iphone %s %s "%s"}}' % tel)) if tel else \
          '<div class="ecran"><img src="/vente/img/%s.webp" alt="%s" width="1440" height="900" fetchpriority="high"></div>' % (img, alt)
    return '''<section class="hero page-hero centre">
  <div class="fond" aria-hidden="true"><i class="a"></i><i class="b"></i><i class="c"></i><div class="grille"></div><div class="halo"></div></div>
  <div class="enveloppe">
    <div class="sur-titre" data-anim>%s</div>
    <h1 data-mots>%s</h1>
    <p class="chapeau" data-anim style="--i:3">%s</p>
    <div class="actions" data-anim style="--i:4"><a class="btn btn-or" href="/app">Créer mon espace <span class="fl">→</span></a></div>
    <div class="scene ecran-hero">%s<div class="fondu-bas"></div></div>
  </div>
</section>''' % (sur, h1, chap, vis)

def rangee(sur, h3, p, points, visuel, inverse=False):
    return '''<div class="rangee%s">
  <div class="rangee-texte"><div class="sur-titre" data-anim>%s</div><h3 data-mots>%s</h3><p data-anim>%s</p><ul class="liste" data-anim style="--i:1">%s</ul></div>
  <div data-anim="zoom">%s</div>
</div>''' % (' inverse' if inverse else '', sur, h3, p, ''.join('<li><span>%s</span></li>' % x for x in points), visuel)

def rangees(*R): return '<section><div class="enveloppe">' + ''.join(R) + '</div></section>'

def capt(img, alt): return '<div class="ecran grandit"><img src="/vente/img/%s.webp" alt="%s" loading="lazy" width="1440" height="900"></div>' % (img, alt)

def fonctions(titre, groupes):
    h = '<section><div class="enveloppe"><div class="tete-section"><div class="sur-titre" data-anim>Tout, en détail</div><h2 data-mots>%s</h2></div>' % titre
    for g, sous, L in groupes:
        h += '<h3 class="groupe-titre" data-anim>%s%s</h3><div class="fonctions">' % (g, '<small>%s</small>' % sous if sous else '')
        h += ''.join('<article class="fonction verre lumiere" data-anim style="--i:%d">%s<h4>%s</h4><p>%s</p></article>' % (i % 3, ic(k), t, d)
                     for i, (k, t, d) in enumerate(L))
        h += '</div>'
    return h + '</div></section>'

def allume(t): return '<section><div class="enveloppe"><p class="allume">%s</p></div></section>' % t

def faq(Q):
    return ('<section class="faq-page"><div class="enveloppe"><div class="tete-section centre"><div class="sur-titre" data-anim>Questions</div>'
            '<h2 data-mots>Ce qu\'on nous demande.</h2></div><div class="faq" data-anim>' +
            ''.join('<details><summary>%s</summary><p>%s</p></details>' % q for q in Q) + '</div></div></section>')

PROD = [('comptes', 'Mes comptes', 'Challenges, financés, live, démo et payouts'), ('comptabilite', 'Comptabilité', 'Dépenses, payouts, coffre-fort'),
        ('statistiques', 'Statistiques', 'Ton edge, ton calendrier, le marché'), ('discipline', 'Discipline', 'Tes règles, chaque soir'),
        ('objectifs', 'Objectifs', 'Ta semaine et ton mois'), ('ma-strategie', 'Ma stratégie', 'Ton plan du jour'),
        ('mode-trading', 'Mode Trading', 'La salle de séance'), ('communaute', 'Communauté', 'Le Fil, le Classement, le Pass'),
        ('learning', 'Learning', 'Leçons et dictionnaire'), ('comparateur', 'Le comparateur', 'Gratuit, sans inscription')]
SUITE = {'comptes': ['comptabilite', 'ma-strategie', 'comparateur'], 'comptabilite': ['comptes', 'statistiques', 'objectifs'],
         'statistiques': ['discipline', 'ma-strategie', 'comptabilite'], 'discipline': ['ma-strategie', 'objectifs', 'statistiques'],
         'objectifs': ['discipline', 'statistiques', 'comptabilite'], 'ma-strategie': ['mode-trading', 'discipline', 'comptes'],
         'mode-trading': ['ma-strategie', 'discipline', 'learning'], 'communaute': ['comptes', 'learning', 'comparateur'],
         'learning': ['comparateur', 'mode-trading', 'communaute']}

def autres(moi):
    D = {k: (n, d) for k, n, d in PROD}
    return ('<section style="padding-top:0"><div class="enveloppe"><div class="sur-titre" data-anim>Aussi dans Minotor</div><div class="autres">' +
            ''.join('<a class="verre lumiere" href="/vente/%s/" data-anim style="--i:%d"><span class="ic">→</span><span><b>%s</b><small>%s</small></span></a>'
                    % (k, i, D[k][0], D[k][1]) for i, k in enumerate(SUITE[moi])) + '</div></div></section>')

def final(h2):
    return ('<section class="final"><div class="enveloppe"><div class="verre" data-anim="zoom"><img class="taureau" src="/vente/taureau.webp" alt="" width="92" height="92" loading="lazy">'
            '<h2 data-mots>%s</h2><p class="chapeau" style="margin-left:auto;margin-right:auto">Ton espace est prêt en moins d\'une minute.</p>'
            '<div class="actions"><a class="btn btn-or" href="/app">Créer mon espace <span class="fl">→</span></a><a class="btn btn-verre" href="/vente/comparateur/">Comparer les prop firms</a></div>'
            '</div></div></section>') % h2

def ecrire(nom, reg, *parts):
    (ICI / (nom + '.html')).write_text('<!--' + json.dumps(reg, ensure_ascii=False) + '-->\n' + '\n'.join(parts) + '\n', encoding='utf-8')

def vive(lignes, h=200, n=4):
    return "<div class=\"liste-vive\" data-max=\"%d\" style=\"height:%dpx\" data-vive='%s'></div>" % (n, h, json.dumps(lignes, ensure_ascii=False).replace("'", '&#39;'))

# ───────────────────────── les instruments (des morceaux d'appli, animés) ─────────────────────────
TUILE = '<div style="padding:10px;border-radius:12px;background:rgba(255,255,255,.04)">%s</div>'
INST_COMPTE = ('<div class="verre lumiere vivant" style="padding:28px;display:flex;justify-content:center"><div class="inst" style="border-radius:20px;max-width:400px">'
  '<div class="inst-h"><b><img class="logo" src="/vente/logos/apex.png" alt="">Apex 50K</b><span class="badge">Challenge</span></div>'
  '<div style="display:flex;gap:18px;align-items:center"><div class="anneau-bloc"><div class="anneau-g" style="--v:72;width:110px;height:110px"><svg viewBox="0 0 100 100" aria-hidden="true">'
  '<circle class="f" cx="50" cy="50" r="42" pathLength="100"/><circle class="p" cx="50" cy="50" r="42" pathLength="100"/></svg><span><b data-compte="72" data-suf=" %">72 %</b></span></div>'
  '<small class="lbl">de l\'objectif</small></div><div style="flex:1;display:grid;gap:10px"><div><span class="lbl">Objectif</span><div class="val">$3 000</div></div>'
  '<div><span class="lbl">Atteint</span><div class="val hausse" data-compte="2160" data-pre="$" data-signe>+$2 160</div></div>'
  '<div><span class="lbl">Reste à faire</span><div class="val" data-compte="840" data-pre="$">$840</div><div class="jauge" style="--v:72%"><i></i></div></div></div></div>'
  '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:16px;text-align:center">'
  + TUILE % '<div class="val" data-compte="11">11</div><span class="lbl">séances</span>'
  + TUILE % '<div class="val">5 / 7</div><span class="lbl">jours exigés</span>'
  + TUILE % '<div class="val attente">Mode boss</div><span class="lbl">dès 50 %</span>'
  + '</div></div></div>')

INST_COMPTA = ('<div class="verre lumiere vivant" style="padding:28px"><div class="inst-h"><b>Bilan net · depuis le début</b><span class="badge vert">Rentable</span></div>'
  '<div class="chiffre hausse" data-compte="9244" data-pre="$" data-signe>+$9 244</div><p class="lbl" style="margin:8px 0 22px">Pour 1 $ investi, <b style="color:var(--ink)" data-compte="7.92" data-dec="2" data-pre="$">$7,92</b> encaissés</p>'
  '<div class="barres"><i style="--h:22%;--i:0"></i><i class="perte" style="--h:12%;--i:1"></i><i style="--h:38%;--i:2"></i><i style="--h:30%;--i:3"></i><i class="perte" style="--h:9%;--i:4"></i><i style="--h:55%;--i:5"></i><i style="--h:71%;--i:6"></i><i style="--h:100%;--i:7"></i></div>'
  '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:18px"><div><span class="lbl">Payouts encaissés</span><div class="val hausse" data-compte="10580" data-pre="$" data-signe>+$10 580</div><div class="jauge vert" style="--v:100%"><i></i></div></div>'
  '<div><span class="lbl">Dépenses</span><div class="val baisse" data-compte="-1336" data-pre="$">−$1 336</div><div class="jauge" style="--v:13%"><i style="background:var(--rouge)"></i></div></div></div>'
  '<p class="lbl" style="margin-top:14px">Chiffres du trader de démonstration</p></div>')

INST_STATS = ('<div class="verre lumiere vivant" style="padding:28px"><div class="inst-h"><b>P&amp;L de trading · 30 jours</b><span class="lbl">Exemple</span></div>'
  '<div class="chiffre hausse" data-compte="7888" data-pre="$" data-signe>+$7 888</div>'
  '<svg class="courbe" viewBox="0 0 300 110" style="margin:18px 0" aria-hidden="true"><line class="ligne-zero" x1="0" y1="100" x2="300" y2="100"/><path class="trait" pathLength="1" d="M0,100 L15,95 L30,97 L45,86 L60,90 L75,78 L90,82 L105,70 L120,74 L135,60 L150,66 L165,52 L180,56 L195,44 L210,48 L225,34 L240,38 L255,26 L270,22 L285,16 L300,12"/><circle class="pulse" cx="300" cy="12" r="4"/><circle class="point" cx="300" cy="12" r="4"/></svg>'
  '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">'
  + TUILE % '<span class="lbl">Profit factor</span><div class="val" data-compte="1.5" data-dec="2">1,50</div>'
  + TUILE % '<span class="lbl">Trades gagnants</span><div class="val" data-compte="54" data-suf=" %">54 %</div>'
  + TUILE % '<span class="lbl">Un trade en moyenne</span><div class="val hausse" data-compte="14.76" data-dec="2" data-pre="$" data-signe>+$14,76</div>'
  + '</div></div>')

INST_DISC = ('<div class="verre lumiere vivant" style="padding:28px"><div class="inst-h"><b>Aujourd\'hui, as-tu tenu parole ?</b><span class="badge vert">Série · <span data-compte="7">7</span> jours</span></div>'
  '<div class="coches"><div class="coche"><i></i>Équation du risque remplie</div><div class="coche"><i></i>Trader seulement de 15:30 à 17:30</div><div class="coche"><i></i>2 contrats au maximum</div>'
  '<div class="coche"><i></i>3 trades par séance au plus</div><div class="coche"><i></i>Pas de trade pendant les annonces fortes</div><div class="coche"><i></i>Pas de revenge trading</div></div></div>')

INST_OBJ = ('<div class="verre lumiere vivant" style="padding:28px"><div class="inst-h"><b>Ta semaine</b><span class="lbl">Exemple</span></div>'
  '<div style="display:flex;gap:20px;align-items:center;margin-bottom:18px"><div class="anneau-bloc"><div class="anneau-g" style="--v:67;width:100px;height:100px"><svg viewBox="0 0 100 100" aria-hidden="true">'
  '<circle class="f" cx="50" cy="50" r="42" pathLength="100"/><circle class="p" cx="50" cy="50" r="42" pathLength="100" style="stroke:var(--orange)"/></svg><span><b data-compte="67" data-suf=" %">67 %</b></span></div>'
  '<small class="lbl">tenue</small></div><div style="display:grid;gap:4px"><div class="val">2 atteints · 1 en bonne voie</div><span class="lbl">16 semaines d\'historique</span></div></div>'
  '<div style="display:grid;gap:14px"><div><div style="display:flex;justify-content:space-between"><span class="lbl">Payouts de la semaine</span><span class="val hausse" style="font-size:13px">$1 200 / $1 500</span></div><div class="jauge vert" style="--v:80%"><i></i></div></div>'
  '<div><div style="display:flex;justify-content:space-between"><span class="lbl">Budget de la semaine (plafond)</span><span class="val" style="font-size:13px">$321 / $400</span></div><div class="jauge" style="--v:80%"><i></i></div></div>'
  '<div><div style="display:flex;justify-content:space-between"><span class="lbl">Pas d\'écran après 22 h</span><span class="val" style="font-size:13px">5 / 7</span></div><div class="jauge vert" style="--v:71%"><i></i></div></div></div></div>')

INST_STRAT = ('<div class="verre lumiere vivant" style="padding:28px"><div class="inst-h"><b>Ton plan du jour</b><span class="lbl">Exemple</span></div>'
  '<div style="display:flex;align-items:center;gap:18px;margin-bottom:18px"><div class="feu"><i class="on v"></i><i></i><i></i></div>'
  '<div><div class="chiffre" style="font-size:40px"><span data-compte="16">16</span><span class="lbl" style="font-size:16px"> / 20</span></div><span class="lbl">En forme · feu vert</span></div></div>'
  '<div style="display:grid;gap:8px"><div class="ligne-plan"><span class="lbl">Ta taille</span><b>1 → 2 micros au plus</b></div><div class="ligne-plan"><span class="lbl">Ton entrée</span><b>Attends T1 → T3</b></div>'
  '<div class="ligne-plan"><span class="lbl">Ton amplitude</span><b>Normale</b></div><div class="ligne-plan"><span class="lbl">Ta fenêtre</span><b>15:30 → 17:30</b></div></div></div>')

INST_MT = ('<div class="verre lumiere vivant" style="padding:28px"><div class="inst-h"><b>Le calendrier Minotor</b><span class="lbl">Exemple · heure de Paris</span></div>'
  '<div class="horloge" data-horloge style="margin-bottom:16px">14:29:58</div>' + vive([
    '<span class="impact fort"><i></i><i></i><i></i></span><b>14:30</b><span class="lbl">Inscriptions au chômage (US)</span>',
    '<span class="impact moyen"><i></i><i></i><i></i></span><b>15:45</b><span class="lbl">PMI composite (US)</span>',
    '<span class="impact fort"><i></i><i></i><i></i></span><b>16:00</b><span class="lbl">ISM des services (US)</span>',
    '<span class="impact faible"><i></i><i></i><i></i></span><b>16:30</b><span class="lbl">Stocks de pétrole (US)</span>',
    '<span class="impact fort"><i></i><i></i><i></i></span><b>20:00</b><span class="lbl">Minutes de la Fed</span>']) + '</div>')

INST_FIL = ('<div class="verre lumiere vivant" style="padding:28px"><div class="inst-h"><b>Le Fil</b><span class="lbl">Exemple</span></div>' + vive([
    '<span class="av">SN</span><span><b>SniperNQ</b> <span class="lbl">a partagé sa séance · NQ</span></span><span class="val hausse" style="margin-left:auto">+$842</span>',
    '<span class="av">ME</span><span><b>Marco.ES</b> <span class="lbl">payout certifié</span></span><span class="badge vert" style="margin-left:auto">Certifié</span>',
    '<span class="av">LS</span><span><b>LeaScalp</b> <span class="lbl">un sondage : « NQ ou ES ce soir ? »</span></span>',
    '<span class="av">QK</span><span><b>QuantKid</b> <span class="lbl">challenge Apex 50K</span></span><span class="badge vert" style="margin-left:auto">Validé</span>',
    '<span class="av">YF</span><span><b>Yasmine_F</b> <span class="lbl">a publié un replay · 32 s</span></span>'], 220) + '</div>')

INST_LRN = ('<div class="verre lumiere vivant" style="padding:28px"><div class="inst-h"><b>Entraînement · carte mémoire</b><span class="lbl">Exemple</span></div>'
  '<div class="memo"><div class="memo-c"><div class="memo-f"><span class="lbl">Le terme</span><b>Drawdown EOD</b><p>Retourne la carte…</p></div>'
  '<div class="memo-f dos"><span class="lbl">La définition</span><b style="font-size:17px">Calculé en fin de journée</b><p>La perte maximale suit ton plus haut solde de clôture, pas tes gains en cours de séance.</p></div></div></div>'
  '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:16px;text-align:center">'
  + TUILE % '<div class="val" data-compte="63">63</div><span class="lbl">leçons</span>' + TUILE % '<div class="val" data-compte="268">268</div><span class="lbl">termes</span>'
  + TUILE % '<div class="val" data-compte="44">44</div><span class="lbl">annonces</span>' + '</div></div>')

# ───────────────────────── Mes comptes ─────────────────────────
ecrire('comptes', {"chemin": "comptes/", "menu": "comptes", "titre": "Mes comptes : challenges, financés, live et payouts",
  "description": "Suis chaque compte de prop firm : l'objectif, la constance, les jours exigés, le prochain payout et ses conditions, tes séances et ton carnet de trades."},
  hero('Mes comptes', 'Chaque compte, <em>sous contrôle</em>.', 'Challenges, financés, live et démo : l\'objectif qui se remplit, les règles de ta prop firm, tes séances et le prochain payout, compte par compte.', 'comptes', 'Mes comptes dans Minotor', ('tel-comptes', 'gris', 'Mes comptes sur iPhone')),
  rangees(
    rangee('Les cartes', 'Où en est chaque compte.', 'Une carte par compte : la médaille du pourcentage qui compte, le solde, la courbe, les jours exigés par la firme en cases et l\'action utile du moment. Rangés par phase : Challenge, Financé, Live, Démo.',
      ['<b>La course</b> : chaque compte en cours placé selon son avancement', '<b>Le mode boss</b> dès 50 % de l\'objectif : « Payout dans $X »', '<b>Rechercher, filtrer, grouper</b> par mois ou par semaine, en cartes ou en liste'], INST_COMPTE),
    rangee('Les règles de ta firme', 'Créé en un geste, réglé d\'avance.', 'Depuis le comparateur, tu choisis la firme, la formule et la taille : l\'objectif, la constance, les jours minimum et la règle de payout sont déjà remplis. L\'achat peut rejoindre tes dépenses du même geste.',
      ['<b>La constance</b> appliquée : « Constance 50 % · objectif porté à $4 800 »', '<b>Les jours exigés</b> en cases sur la carte', '<b>La fiche</b> avec ton parcours : départ → mode boss → objectif'], capt('comptes', 'Les cartes des comptes'), True),
    rangee('Tes séances', 'Saisir sa séance, en deux gestes.', 'Importe le relevé CSV de ta plateforme, ou saisis à la main le résultat, la note sur 10 et tes notes. Le carnet se remplit trade par trade, avec le graphique de la séance et tes trades posés au prix et à la seconde.',
      ['<b>Le débrief</b> de la séance : tes chiffres, tes règles, ce qui change de tes habitudes', '<b>Les vocaux</b>, retranscrits dans tes notes, et la <b>vidéo</b> de ta séance', '<b>Ta story</b> : 15 secondes verticales de ta séance, à partager'], capt('accueil', 'Le tableau de bord')),
    rangee('Les payouts', 'Le prochain payout, condition par condition.', 'Pour chaque financé : le buffer, le payout n°N, ce qui manque pour le demander selon la règle de ta firme (plafond, part du gain, minimum, jours gagnants, cohérence), le retirable.',
      ['<b>Payout sorti</b> : seule ta part, après le profit split, rejoint la comptabilité', '<b>Le compte live</b> de Take Profit Trader et sa règle, chaque jour dès le premier', '<b>Le certificat</b> de chaque payout, rangé au coffre-fort'], capt('coffre', 'Le coffre-fort des payouts'), True)),
  fonctions('Tout ce que fait Mes comptes.', [
    ('Tes comptes', 'Une carte, une fiche, une phase pour chacun', [
      ('carte', 'Quatre phases', 'Challenge, Financé, Live et Démo, chacune avec son pupitre : le P&L des challenges en cours ou les payouts retirés.'),
      ('cible', 'La course et le mode boss', 'Chaque compte sur une piste vers son objectif ; le mode boss s\'allume dès 50 % : « Payout dans $X ».'),
      ('liste', 'Cartes ou liste', 'Recherche (nom, firme, « 50K »), filtres (en cours, validés, cramés, payout), regroupement par mois ou par semaine.'),
      ('reglage', 'Le menu ⋯', 'Challenge passé, payout sorti, compte cramé, dupliquer, racheter le même compte, restaurer.'),
      ('chemin', 'La fiche d\'un compte', 'Ton parcours (départ → mode boss → objectif, ou buffer → payout n°N), les règles en pastilles et le sommaire collant.'),
      ('courbe', 'L\'analyse', 'Courbe, calendrier et trades du compte, avec l\'objectif, le buffer et le plus gros recul ; la courbe s\'agrandit.')]),
    ('Tes séances', 'Le carnet de chaque compte', [
      ('doc', 'Importer le relevé', 'Le CSV de ta plateforme remplit la séance et le carnet, trade par trade.'),
      ('coche', 'Saisir à la main', 'Le jour, gain, breakeven ou perte, le montant, la note sur 10 et tes notes.'),
      ('courbe', 'Le graphique de la séance', 'Les bougies du contrat avec tes trades posés au prix et à la seconde.'),
      ('liste', 'Le carnet', 'Brut → frais → net, réussite, long / short et dix mesures, trade par trade.'),
      ('micro', 'Les vocaux', 'Enregistre un vocal de 5 minutes au plus : il se retranscrit dans tes notes.'),
      ('video', 'La vidéo et ta story', 'Un lien YouTube, Vimeo ou Twitch se lit dans le site ; ta story de 15 s se télécharge.')]),
    ('Les payouts et les groupes', None, [
      ('dollar', 'Le cycle d\'un financé', 'Buffer → payout n°N → payout disponible, selon la règle de payout de ta firme.'),
      ('alerte', 'Le compte se met à jour', 'Il propose « Objectif atteint le … » ou « Marquer cramé » d\'après tes séances.'),
      ('lien', 'Les comptes copiés', 'Lie les comptes que tu trades ensemble : un relevé importé remplit tout le groupe.'),
      ('jeu', 'Les comptes démo', 'Des comptes d\'entraînement aux règles d\'une firme, jamais mêlés à ton argent réel, puis « Passer en réel ».'),
      ('eclair', 'Le compte live', 'Take Profit Trader (PRO+) : un payout chaque jour dès le premier, et ce qui resterait si tu retirais.'),
      ('coffre', 'Payé avec le solde', 'Un achat réglé avec l\'argent d\'un financé est compté comme tel.')])]),
  allume('Un challenge, c\'est <em>des règles à tenir chaque jour</em>. Minotor les garde sous tes yeux, compte par compte, séance après séance.'),
  faq([('Minotor passe-t-il des ordres sur mes comptes ?', 'Non. Minotor ne touche jamais à tes comptes de trading : tu y enregistres tes séances (à la main ou par le relevé de ta plateforme), et il calcule le reste.'),
       ('Quelles prop firms puis-je suivre ?', 'Toutes. Un compte se crée depuis le comparateur, qui connaît les règles des prop firms de futures, ou à la main pour n\'importe quelle firme.'),
       ('Comment j\'importe mes trades ?', 'Avec le relevé CSV de ta plateforme, dans « Saisir ma séance » : la séance, le carnet et le graphique se remplissent. Tu peux aussi saisir ta séance à la main.'),
       ('Je trade plusieurs comptes en copie, je dois tout saisir ?', 'Non. Lie-les en groupe : une séance importée sur le groupe remplit chaque compte, qui garde ses propres règles.'),
       ('Mes comptes démo faussent-ils mes chiffres ?', 'Jamais. La démo est à part : elle n\'entre ni dans ton argent, ni dans la comptabilité, ni dans la Communauté.'),
       ('Que se passe-t-il quand je valide un challenge ?', 'Tu le marques « Challenge passé » : le certificat se range au coffre-fort, et les frais d\'activation du financé deviennent une dépense.')]),
  autres('comptes'), final('Tous tes comptes, enfin au même endroit.'))

# ───────────────────────── Comptabilité ─────────────────────────
ecrire('comptabilite', {"chemin": "comptabilite/", "menu": "comptabilite", "titre": "Comptabilité du trader de prop firms",
  "description": "Dépenses, payouts, euros et dollars : le bilan net de ton activité, la lecture des captures et des factures, le net par prop firm, le coffre-fort et le bilan pour ton comptable."},
  hero('Comptabilité', 'Le bilan que <em>personne</em> ne fait.', 'Chaque dépense et chaque payout, en dollars et en euros : le net de toute ton activité de trader de prop firms, firme par firme et mois par mois.', 'compta', 'La comptabilité de Minotor'),
  rangees(
    rangee('Le bilan', 'Ton vrai net, en un chiffre.', 'Évaluations, activations, réinitialisations d\'un côté ; payouts de l\'autre. Minotor fait le compte et te dit si tes prop firms te paient.',
      ['<b>Le net</b> depuis le début, sur 12 mois, par année ou par mois', '<b>Pour 1 $ investi</b> : ce que tu as encaissé', '<b>La réussite</b> de tes évaluations et la part de chaque firme'], INST_COMPTA),
    rangee('Ajouter', 'Une capture devient des lignes.', 'Dépose une capture de ton historique de commandes, une facture, un reçu ou un relevé bancaire : Minotor le lit dans ton navigateur et ne garde que les lignes de prop firm. Un tableau Excel, Sheets ou Notion se colle aussi.',
      ['<b>Factures et reçus</b> : PDF, photos, captures, e-mails', '<b>Relevés bancaires</b> : les lignes écartées restent visibles', '<b>Une par une</b>, ou « Chaque mois » pour un abonnement'], capt('compta', 'Le centre d\'ajout de la comptabilité'), True),
    rangee('Le coffre-fort', 'Chaque payout, avec sa preuve.', 'Le trésor de tes payouts sur 12 mois, la vitrine de tes certificats, un compartiment par prop firm, et tes justificatifs rangés : preuves, factures, documents à compléter.',
      ['<b>Les certificats</b> à télécharger ou à partager', '<b>Les justificatifs</b> : glisse un fichier, il entre au coffre', '<b>Six instruments</b> : moyenne, record, rythme, pour 1 $ investi…'], capt('coffre', 'Le coffre-fort')),
    rangee('Pour ton comptable', 'Le bilan, prêt à envoyer.', 'Un document A4 : la synthèse, le mois par mois, le détail par firme et par nature, les justificatifs. En PDF, ou les lignes en CSV.',
      ['<b>Le journal</b> : chaque opération modifiable, l\'export CSV', '<b>Les payouts en attente</b>, comptés une fois reçus', '<b>Les remboursements</b> d\'une firme'], capt('compta', 'Le bilan'), True)),
  fonctions('Tout ce que fait la Comptabilité.', [
    ('Voir', 'Une seule page, trois vues', [
      ('tableau', 'Vue d\'ensemble', 'Le pupitre du bilan, la courbe du net cumulé et cinq instruments, sur la période de ton choix.'),
      ('cal', 'Mois par mois', 'Ce que tu as dépensé et encaissé chaque mois, et la tendance.'),
      ('liste', 'Le journal', 'Toutes les lignes, avec recherche, filtre par firme, export CSV et les lots « ×N ».'),
      ('globe', 'Par prop firm', 'Une carte par firme : net, balance, ROI, % validés et payés ; un clic ouvre son journal.'),
      ('lien', 'Le statut lu sur le compte', 'En cours, Validé, Cramé, Payé ×N : une ligne reliée à un compte suit sa vie.'),
      ('euro', 'Euros et dollars', 'Chaque montant dans la devise de ton choix, au taux du jour.')]),
    ('Ajouter', 'Le centre d\'ajout', [
      ('photo', 'Lire une capture', 'L\'historique de commandes d\'une firme, une ligne par achat.'),
      ('doc', 'Factures et relevés', 'PDF, photos, e-mails, relevés bancaires : seules les lignes de prop firm sont gardées.'),
      ('tableau', 'Coller un tableau', 'Excel, Google Sheets, Notion ou CSV.'),
      ('carte', 'Depuis tes comptes Minotor', 'Les achats de tes comptes suivis, en un geste.'),
      ('dollar', 'Payouts', 'Sur plusieurs comptes, un payout groupé, en attente ou reçu.'),
      ('cycle', 'Remboursements et récurrences', 'Le remboursement d\'une firme, une dépense « Chaque mois ».')]),
    ('Ranger et réinvestir', None, [
      ('coffre', 'Le coffre-fort', 'Le trésor, la vitrine des certificats, un compartiment par firme.'),
      ('doc', 'Les justificatifs', 'Preuves, factures, à compléter ; « C\'est la preuve de… » relie un document à un payout.'),
      ('livre', 'Le bilan pour le comptable', 'Un A4 complet, en PDF ou en CSV.'),
      ('cycle', 'Cycles', 'Ce que te coûte un cycle d\'achats, qui le paie, l\'économie des codes promo.'),
      ('courbe', 'Réinvestir', 'Ta cagnotte : la part de chaque payout que tu réinvestis, et un plan en tranches.'),
      ('coche', 'Les achats « à préciser »', 'Triés un à un, pour un bilan juste.')])]),
  allume('Un payout ne dit rien <em>sans les dépenses en face</em>. Le bilan net, lui, dit si tu gagnes ta vie ou si tu la finances.'),
  faq([('Mes données bancaires sont-elles envoyées quelque part ?', 'Non. Un relevé ou une capture est lu dans ton navigateur ; seules les lignes que tu gardes entrent dans ta comptabilité.'),
       ('Puis-je importer mon historique d\'un coup ?', 'Oui : une capture de ton historique de commandes, un tableau collé ou un CSV. Chaque achat devient une ligne.'),
       ('Comment est compté un payout en attente ?', 'Il apparaît « En attente » et n\'entre dans ton net qu\'une fois reçu.'),
       ('En quelle devise ?', 'En dollars et en euros, au taux du jour.'),
       ('Que contient le bilan pour le comptable ?', 'La synthèse, le mois par mois, le détail par firme et par nature, et la liste des justificatifs, en PDF ; les lignes en CSV.'),
       ('Les comptes démo comptent-ils ?', 'Jamais : la démo n\'entre pas dans ton argent.')]),
  autres('comptabilite'), final('Ton vrai net, enfin.'))

# ───────────────────────── Statistiques ─────────────────────────
ecrire('statistiques', {"chemin": "statistiques/", "menu": "statistiques", "titre": "Statistiques du trader de prop firms",
  "description": "P&L de trading, profit factor, trades gagnants, tes horaires et tes erreurs ; le calendrier de tes séances ; et le marché relu pour ta stratégie."},
  hero('Statistiques', 'Tes chiffres, <em>sans te mentir</em>.', 'Le P&L, ton edge, tes horaires, tes erreurs et ton argent réel ; le calendrier de tes séances ; et dix marchés relus sur des décennies.', 'stats', 'Les statistiques de Minotor'),
  rangees(
    rangee('L\'essentiel', 'Tu progresses, ou pas.', 'Le P&L de trading face à la période d\'avant, avec un verdict clair, ce qui est resté dans ta poche, la courbe cumulée et la plus grosse baisse marquée.',
      ['<b>Quatre chiffres clés</b> : un trade en moyenne, profit factor, trades gagnants, plus grosse baisse', '<b>Le mot du coach</b> : « À faire », « À garder »', '<b>Tous tes comptes</b>, une phase, une firme ou un seul compte'], INST_STATS),
    rangee('Ton edge', 'Là où tu gagnes, là où tu perds.', 'Long ou short, par instrument, du brut au net, heure par heure (heures de Paris), et tes erreurs classées en chiffres : surtrading, après une perte, taille, règles tenues…',
      ['<b>Tes horaires</b>, tes jours d\'annonce', '<b>Tes erreurs</b>, et « Ajouter à ma Discipline » pour celles qui comptent', '<b>Tes comptes</b> : combien de temps ils tiennent, par taille et par firme'], capt('stats', 'Les statistiques'), True),
    rangee('Le calendrier', 'Ton mois, jour par jour.', 'Le P&L de chaque jour, tes payouts, tes dépenses, tes jalons, ta Discipline et les annonces, sur un mois ou une année ; et le mois en relief, chaque jour tradé en tour.',
      ['<b>Le panneau du jour</b> : séances, argent, note du jour', '<b>Les couches</b> : argent, jalons, discipline, annonces, notes', '<b>L\'argent réel</b> : « pour 1 $ dépensé »'], capt('calendrier', 'Le calendrier')),
    rangee('Le marché', 'Dix marchés, relus sur des décennies.', 'Nasdaq 100, S&P 500, Dow, Russell, or, pétrole, DAX, CAC 40, bitcoin, euro/dollar : leurs mois, leurs jours, leurs heures, leurs gaps et leurs séries ; puis le marché relu avec la fenêtre et l\'amplitude de ta stratégie. Une lecture du passé, jamais une prévision.',
      ['<b>Onze parties</b> : bilan, mois, jours, heures, séries, records…', '<b>Pour ta stratégie</b> : ta fenêtre, ta base d\'amplitude', '<b>Comparer</b> : qui bouge avec qui'], capt('stats', 'Le marché'), True)),
  fonctions('Tout ce que font les Statistiques.', [
    ('Mes trades', 'Une seule page, ton argent réel', [
      ('courbe', 'L\'essentiel', 'Le P&L face à la période d\'avant, la courbe cumulée et quatre chiffres clés.'),
      ('bulle', 'Le mot du coach', '« À faire », « À garder » : ce que disent tes chiffres, en clair.'),
      ('cal', 'La carte des séances', 'Un calendrier coloré, ta semaine à partager, ta régularité.'),
      ('carte', 'Tes comptes', 'Un par un, par firme, ta perte max du jour, la règle de constance, leur durée de vie.'),
      ('dollar', 'Ton argent réel', 'P&L de trading, payouts reçus, dépenses : ce qui est resté dans ta poche.'),
      ('cible', 'Ton edge', 'Long / short, par instrument, du brut au net, meilleur et pire trade.'),
      ('horloge', 'Tes horaires', 'Heure par heure ou par quart d\'heure, tes horaires de la Discipline, les jours d\'annonce.'),
      ('alerte', 'Tes erreurs', 'Un classement chiffré et sept lectures : surtrading, après une perte, taille, plusieurs comptes…'),
      ('livre', 'Les définitions', 'Chaque terme souligné s\'explique d\'un survol.')]),
    ('Le calendrier et le marché', None, [
      ('cal', 'Le mois et l\'année', 'Le P&L par jour, payouts, dépenses, jalons, Discipline, annonces et notes.'),
      ('podium', 'Le relief 3D', 'Le mois incliné, chaque jour tradé monte en tour.'),
      ('globe', 'Dix marchés', 'De 1 à 30 ans d\'historique : mois, jours, heures, gaps, séries, records.')])]),
  allume('Le marché ne te doit rien. <em>Tes chiffres, eux, ne mentent pas.</em>'),
  faq([('D\'où viennent mes statistiques ?', 'De tes séances enregistrées dans Minotor : saisies à la main, ou importées par le relevé de ta plateforme pour le détail trade par trade.'),
       ('Puis-je voir un seul compte ?', 'Oui : tous tes comptes, une phase, une firme ou un seul compte, sur la période de ton choix.'),
       ('« Le marché » me dit-il quoi trader ?', 'Non. C\'est une lecture du passé, jamais une prévision ni un conseil.'),
       ('Les comptes démo sont-ils mêlés au réel ?', 'Jamais : un sélecteur Réel · Démo les sépare.'),
       ('Mes statistiques sont-elles publiques ?', 'Non. Elles restent dans ton espace ; dans la Communauté, tu choisis ce que tu publies.')]),
  autres('statistiques'), final('Mesure ce qui compte.'))

# ───────────────────────── Discipline ─────────────────────────
ecrire('discipline', {"chemin": "discipline/", "menu": "discipline", "titre": "Discipline : tes règles de trading, chaque soir",
  "description": "Écris tes règles de trading, coche-les chaque soir, et vois ta série de jours tenus. Certaines se cochent seules d'après tes trades importés."},
  hero('Discipline', 'Ta parole, <em>tenue chaque soir</em>.', 'Tes règles, écrites par toi. Chaque soir, tu les coches ; certaines se vérifient seules sur tes trades. La constance devient visible.', 'discipline', 'La Discipline de Minotor'),
  rangees(
    rangee('Chaque soir', 'Aujourd\'hui, as-tu tenu parole ?', 'L\'anneau du jour, une case par règle, pour tous tes comptes ou compte par compte, le mot du soir et le verdict : respecté, partiel, non respecté.',
      ['<b>Ta série</b> de jours parfaits', '<b>Les 35 derniers jours</b>, les cinq dernières semaines', '<b>Règle par règle</b> : celles qui tiennent, celles qui lâchent'], INST_DISC),
    rangee('Tes règles', 'Une bibliothèque, ou les tiennes.', 'Routine, horaires (sessions européenne, US, asiatique, ou les tiennes), taille, trades par séance, annonces fortes, mental ; et tes propres règles, par jour de la semaine.',
      ['<b>Par compte</b> ou pour tous', '<b>Par jour</b> de la semaine', '<b>Depuis tes erreurs</b> : « Ajouter à ma Discipline » dans les Statistiques'], capt('discipline', 'La Discipline'), True),
    rangee('Vérifiées', 'Certaines se cochent seules.', 'Taille, horaires, nombre de trades, perte max du jour, annonces : vérifiées sur les trades de ton relevé importé, avec la preuve (« Vérifiée · 7 trades… »).',
      ['<b>La preuve</b> affichée sous la règle', '<b>Avec ton relevé</b> CSV', '<b>Ton plan du jour</b> validé coche aussi ta Discipline'], capt('discipline', 'Les règles vérifiées'))),
  fonctions('Tout ce que fait la Discipline.', [('', None, [
      ('bouclier', 'L\'anneau du jour', 'Une case par règle, et « Tout est respecté » d\'un geste.'),
      ('coche', 'Les règles à cocher', 'Pour tous les comptes et par compte.'),
      ('bulle', 'Le mot du soir', 'Une phrase sur ta séance, gardée avec ta journée.'),
      ('serie', 'Les tuiles', 'Série de jours parfaits, moyenne, jours parfaits sur 30 jours.'),
      ('cal', 'L\'historique', 'Les 35 derniers jours, les cinq dernières semaines, règle par règle.'),
      ('reglage', 'Configurer', 'Une bibliothèque de règles (routine, horaires, taille, trades, annonces, mental) et les tiennes.'),
      ('eclair', 'Vérifiées sur tes trades', 'Taille, horaires, nombre de trades, perte max du jour, annonces : cochées seules avec la preuve.'),
      ('horloge', 'Par jour de la semaine', 'Une règle peut ne valoir que certains jours.'),
      ('alerte', 'Depuis tes erreurs', 'Une erreur qui revient dans tes Statistiques devient une règle.')])]),
  allume('Les comptes ne se perdent pas sur une idée. <em>Ils se perdent sur une règle oubliée.</em>'),
  faq([('Dois-je tout cocher à la main ?', 'Non : avec ton relevé importé, la taille, les horaires, le nombre de trades, la perte max du jour et les annonces se vérifient seuls.'),
       ('Puis-je avoir des règles différentes par compte ?', 'Oui : pour tous les comptes, par compte, et par jour de la semaine.'),
       ('Que se passe-t-il si je ne tiens pas une règle ?', 'Le verdict du jour devient « Partiel » ou « Non respecté », et l\'historique montre quelle règle lâche le plus.'),
       ('Et en mode Swing ?', 'La Discipline vérifiée sur les trades sert au Scalping ; en Swing, tu coches toi-même.')]),
  autres('discipline'), final('Tiens parole, chaque soir.'))

# ───────────────────────── Objectifs ─────────────────────────
ecrire('objectifs', {"chemin": "objectifs/", "menu": "objectifs", "titre": "Objectifs du trader : ta semaine et ton mois",
  "description": "Fixe tes objectifs de la semaine et du mois (payouts, budget, comptes, discipline), suis leur rythme, et lis le bilan de chaque semaine."},
  hero('Objectifs', 'Des objectifs <em>qui se suivent</em>.', 'Payouts, budget, comptes, discipline : fixe tes objectifs de la semaine et du mois, Minotor les suit et fait le bilan.', 'objectifs', 'Les objectifs de Minotor'),
  rangees(
    rangee('Ta période', 'Ta semaine, en un anneau.', 'L\'anneau de la semaine ou du mois, les barres des 16 dernières semaines ou des 12 derniers mois, et quatre instruments : atteints, en bonne voie, en retard, série.',
      ['<b>Une carte par objectif</b> : anneau, cumul, rythme, reste', '<b>Une cible</b> à atteindre ou <b>un plafond</b> à ne pas dépasser', '<b>Le détail par firme</b> et la saisie manuelle'], INST_OBJ),
    rangee('Configurer', 'Choisis ce qui compte pour toi.', 'Une bibliothèque d\'objectifs (argent, comptes, discipline, libre), trois suggestions, et « Reprendre la semaine d\'avant ».',
      ['<b>Argent</b> : payouts, budget de dépenses', '<b>Comptes</b> et <b>discipline</b>', '<b>Libre</b> : « Pas d\'écran après 22 h »'], capt('objectifs', 'Les objectifs'), True),
    rangee('Le bilan', 'Chaque semaine, ce qui a tenu.', 'L\'historique de tes semaines et la lecture mesure par mesure : « la mieux tenue », « celle qui te résiste ».',
      ['<b>Atteint</b>, <b>manqué</b>, en un coup d\'œil', '<b>Ta série</b> de semaines tenues', '<b>Sur l\'accueil</b> : tes objectifs du moment'], capt('objectifs', 'Le bilan de la semaine'))),
  fonctions('Tout ce que font les Objectifs.', [('', None, [
      ('cible', 'Semaine et mois', 'L\'anneau de la période et ses barres : 16 semaines, 12 mois.'),
      ('podium', 'Quatre instruments', 'Atteints, en bonne voie, en retard, série.'),
      ('courbe', 'Une carte par objectif', 'Anneau, courbe du cumul, rythme, cible ou plafond, reste, par séance.'),
      ('globe', 'Par firme', 'Le détail d\'un objectif firme par firme.'),
      ('livre', 'La bibliothèque', 'Argent, comptes, discipline, ou un objectif libre.'),
      ('eclair', 'Les suggestions', 'Trois idées, et « Reprendre la semaine d\'avant ».'),
      ('cal', 'L\'historique', 'Tes semaines et tes mois passés.'),
      ('trophee', 'Mesure par mesure', '« La mieux tenue », « Celle qui te résiste ».'),
      ('coche', 'La saisie manuelle', 'Pour un objectif que Minotor ne peut pas mesurer seul.')])]),
  allume('Un bon mois se construit <em>une semaine à la fois</em>.'),
  faq([('Quels objectifs puis-je suivre ?', 'Des objectifs d\'argent (payouts, budget), de comptes, de discipline, ou libres.'),
       ('Un objectif peut-il être un plafond ?', 'Oui : un budget de dépenses, par exemple, se suit comme un plafond à ne pas dépasser.'),
       ('Dois-je tout saisir ?', 'Non : ce qui se mesure (payouts, dépenses, discipline) se remplit tout seul ; le reste se saisit d\'un geste.'),
       ('Et si je rate une semaine ?', 'Le bilan le dit sans juger, et « Reprendre la semaine d\'avant » repart en un geste.')]),
  autres('objectifs'), final('Fixe ta semaine.'))

# ───────────────────────── Ma stratégie ─────────────────────────
ecrire('ma-strategie', {"chemin": "ma-strategie/", "menu": "ma-strategie", "titre": "Ma stratégie : ton plan du jour",
  "description": "L'équation du risque : chaque jour, ton plan (taille, entrée, amplitude, fenêtre) selon ta forme, le marché et ta stratégie, compte par compte."},
  hero('Ma stratégie', 'Ton plan du jour, <em>avant le premier trade</em>.', 'L\'équation du risque : selon ta forme, le marché et ta stratégie, Minotor te propose ta taille, ton entrée, ton amplitude et ta fenêtre, compte par compte.', 'strategie', 'Ma stratégie dans Minotor'),
  rangees(
    rangee('Le plan du jour', 'Un feu, un score, quatre réponses.', 'Un feu (vert, prudence, stop), un score sur 20 et quatre réponses : ta taille, ton entrée, ton amplitude, ta fenêtre (avec la prochaine annonce forte). Ta forme passe avant le feu.',
      ['<b>Ta forme</b> : en forme, pas au top, pas en état', '<b>Pourquoi ce feu</b> : un voyant par paramètre, avec sa fiche', '<b>Le chemin</b> : une question par écran'], INST_STRAT),
    rangee('Compte par compte', 'Ton plan, réglé pour chaque compte.', 'Un tableau réglable en − / + : taille, entrée, amplitude ; une ligne « Tous tes comptes », les groupes de comptes copiés réglés d\'un coup, et ton point de départ.',
      ['<b>Valider mon plan</b> : il se reporte sur tes comptes et coche ta Discipline', '<b>Ton plan face au réel</b> : tenu, en partie, pas tenu', '<b>L\'historique</b> de tes plans'], capt('strategie', 'Le plan compte par compte'), True),
    rangee('Ta stratégie', 'Dix stratégies, ou la tienne.', 'Six questions (stratégie, marché et contrat, amplitude de base, heures, arbre d\'entrée, annonces), puis l\'une des dix stratégies : Contrarien Minotor, Opening Range Breakout, retour à la VWAP, pullback, ICT Silver Bullet, cassure du range asiatique, comblement du gap, scalping au carnet, range, trading des annonces.',
      ['<b>Créer ma stratégie</b> : jusqu\'à douze', '<b>Refaire mon équation</b> quand tu changes', '<b>Le Mode Trading</b> lit ton plan pendant la séance'], capt('strategie', 'Ta stratégie'))),
  fonctions('Tout ce que fait Ma stratégie.', [('', None, [
      ('feu', 'Le feu du jour', 'Vert, prudence ou stop, et un score sur 20.'),
      ('personne', 'Ta forme', 'En forme, pas au top, pas en état : elle passe avant le feu.'),
      ('reglage', 'Quatre réponses', 'Ta taille, ton entrée (T1 → T4), ton amplitude, ta fenêtre.'),
      ('alerte', 'Pourquoi ce feu', 'Douze paramètres et ta forme, en cinq familles, chacun avec sa fiche.'),
      ('chemin', 'Le chemin', 'L\'équation, une question par écran.'),
      ('tableau', 'Compte par compte', 'Le plan réglable pour chaque compte, les groupes d\'un coup.'),
      ('coche', 'Valider mon plan', 'Reporté sur tes comptes, coché dans ta Discipline.'),
      ('courbe', 'Ton plan face au réel', 'Tenu, en partie ou pas, lu sur ton relevé importé.'),
      ('livre', 'Dix stratégies', 'Et « Créer ma stratégie », jusqu\'à douze.')])]),
  allume('Le meilleur trade de la journée est souvent <em>celui que ton plan t\'a évité</em>.'),
  faq([('Ma stratégie me dit-elle quoi acheter ou vendre ?', 'Non. Elle règle ton risque (taille, entrée, amplitude, fenêtre), jamais le sens d\'un trade : aucun conseil d\'achat ou de vente, aucune promesse de réussite.'),
       ('D\'où vient le feu ?', 'De ta forme du jour, du marché et des paramètres de ta stratégie ; « Pourquoi ce feu » montre chaque voyant.'),
       ('Et si ma stratégie n\'est pas dans la liste ?', 'Crée la tienne : jusqu\'à douze stratégies.'),
       ('Mon plan sert-il ailleurs ?', 'Oui : validé, il se reporte sur tes comptes, coche ta Discipline, et le Mode Trading le lit pendant la séance.')]),
  autres('ma-strategie'), final('Commence par ton plan.'))

# ───────────────────────── Mode Trading ─────────────────────────
ecrire('mode-trading', {"chemin": "mode-trading/", "menu": "mode-trading", "titre": "Mode Trading : la salle de séance",
  "description": "La salle de séance plein écran : le briefing, le chrono des news, le calendrier Minotor, le fil Minotor, la carte thermique, tes comptes et ta discipline, et un assistant."},
  hero('Mode Trading', 'La salle de séance, <em>en direct</em>.', 'Un écran plein, des blocs que tu ranges : le briefing, les annonces, le fil Minotor, la carte thermique, tes comptes et ta discipline, avec un assistant à côté.', 'trading', 'Le Mode Trading de Minotor'),
  rangees(
    rangee('Les annonces', 'Le calendrier Minotor, à l\'heure de Paris.', 'Toutes les annonces jour par jour, avec leur impact (fort, moyen, faible) ; le chrono de la prochaine annonce forte, les prévisions, la règle news de chaque firme et le chiffre qui tombe.',
      ['<b>Un cadre ambre</b> 5 minutes avant une annonce forte, <b>rouge</b> à 1 minute', '<b>« Comprendre ce chiffre »</b> : chaque annonce expliquée', '<b>Neuf pays</b> et leurs drapeaux'], INST_MT),
    rangee('Le fil Minotor', 'Les nouvelles, expliquées honnêtement.', 'Les titres en continu, traduits en français, cliquables : ce qui s\'est passé, pourquoi ça compte, la réaction habituelle, ce qui peut changer la donne. Le sens d\'une nouvelle n\'est affiché que là où Minotor l\'a mesuré juste ; ailleurs, la plaque dit « Non tranché » et montre ce que le marché en a fait.',
      ['<b>Tout · Important · Mes mots</b>, « Urgent seulement »', '<b>Les chiffres américains</b> et les annonces du calendrier : le sens mesuré', '<b>Le reste</b> : « Non tranché », les deux lectures possibles'], capt('trading', 'Le fil et le calendrier'), True),
    rangee('Le marché', 'Tout le contexte, d\'un regard.', 'Le bandeau des marchés, les niveaux du jour, le mouvement attendu, les poids lourds du Nasdaq, la carte thermique dessinée par Minotor (Nasdaq 100, S&P 500, Dow, DAX, CAC, Nikkei, Kospi), la Fed et les obligations américaines.',
      ['<b>La carte thermique</b> avec logos, secteurs et zoom', '<b>La Fed</b> : probabilités et trajectoire', '<b>Les obligations</b> : de 3 mois à 30 ans'], capt('trading', 'Le marché dans le Mode Trading')),
    rangee('L\'assistant', 'Un œil sur toi pendant la séance.', 'Le compte à rebours plein écran avant une annonce, les titres urgents en grand, les rappels de ta firme et de ta séance, le journal du jour, et la pause anti-revanche avec une respiration guidée.',
      ['<b>Tes comptes en séance</b>, par groupe, avec ton plan', '<b>Ta discipline</b> cochable pendant la séance', '<b>Ton plan du jour</b>, lu dans Ma stratégie'], capt('trading', 'L\'assistant'), True)),
  fonctions('Tout ce que fait le Mode Trading.', [
    ('La salle', None, [
      ('carte-th', 'Mur ou colonne', 'Des blocs que tu déplaces, redimensionnes, masques ou verrouilles ; plein écran, écran toujours allumé.'),
      ('livre', 'La bibliothèque', '116 éléments en 11 catégories, à ajouter comme blocs ; des unités de temps de 5 minutes à la semaine.'),
      ('alerte', 'Les alertes visuelles', 'Le cadre ambre puis rouge avant une annonce forte. Rien de sonore.')]),
    ('Les blocs', None, [
      ('bulle', 'Le briefing', 'Une phrase-titre et les cinq choses qui comptent maintenant.'),
      ('horloge', 'Le chrono des news', 'Compte à rebours, prévisions, règle news de chaque firme, le chiffre qui tombe.'),
      ('cal', 'Le calendrier Minotor', 'Toutes devises, tous impacts, jour par jour.'),
      ('liste', 'Le fil Minotor', 'Les titres en continu, traduits en français, chacun expliqué.'),
      ('cible', 'Les niveaux du jour', 'Et le mouvement attendu de la séance.'),
      ('carte-th', 'La carte thermique', 'Sept marchés, au design de Minotor.'),
      ('podium', 'Les poids lourds', 'Les valeurs qui font le Nasdaq.'),
      ('fed', 'La Fed et les taux', 'Probabilités, trajectoire, courbe des obligations.'),
      ('carte', 'Tes comptes en séance', 'Par groupe, avec l\'heure de flat, la perte max, la règle news et ton plan.')]),
    ('L\'assistant', None, [
      ('horloge', 'Avant l\'annonce', 'Un compte à rebours plein écran.'),
      ('eclair', 'Les titres urgents', 'En grand, pour ne rien rater.'),
      ('pause', 'La pause anti-revanche', 'Une respiration guidée après une perte.')])]),
  allume('Tout ce qu\'il faut pendant la séance, <em>et rien d\'autre</em>.'),
  faq([('Les cours sont-ils en temps réel ?', 'Non. Le Mode Trading donne le contexte de la séance ; ses cours ne servent jamais à passer un ordre : garde ta plateforme pour ça.'),
       ('Le fil Minotor me dit-il si une nouvelle est bonne ou mauvaise ?', 'Seulement là où Minotor a mesuré qu\'il lit juste : les chiffres américains publiés et les annonces américaines du calendrier. Pour tout le reste, la plaque dit « Non tranché » et montre ce que le marché en a fait.'),
       ('Puis-je organiser l\'écran à ma façon ?', 'Oui : mur ou colonne, blocs déplaçables, redimensionnables, masquables, et 116 éléments à ajouter.'),
       ('Y a-t-il des sons ?', 'Non. Les alertes sont visuelles : un cadre ambre, puis rouge, avant une annonce forte.'),
       ('Le Mode Trading me donne-t-il des signaux ?', 'Non. Aucun signal, aucun conseil : du contexte, ton plan et ta discipline.')]),
  autres('mode-trading'), final('Entre dans la salle de séance.'))

# ───────────────────────── Communauté ─────────────────────────
ecrire('communaute', {"chemin": "communaute/", "menu": "communaute", "titre": "La Communauté des traders de prop firms",
  "description": "Le Fil de séances façon Strava, les Replays, Explorer, le Classement sans montant, Comparer, les messages, les payouts certifiés et le Pass de saison."},
  hero('Communauté', 'Les traders qui <em>avancent avec toi</em>.', 'Le Fil de séances façon Strava, les Replays façon Instagram, un Classement sans aucun montant, et le Pass de saison : la Bourse en labyrinthe quantique.', 'commu', 'La Communauté de Minotor', ('tel-commu', 'argent', 'La Communauté sur iPhone')),
  rangees(
    rangee('Le Fil', 'Raconte ta séance.', 'Partage ta séance avec son vrai graphique, ton payout avec son certificat, ton challenge validé, ton bilan du mois, une analyse, un sondage. Ta séance se rejoue : les bougies, la courbe du P&L, chaque trade annoncé.',
      ['<b>Stories</b>, likes, commentaires, repartages, enregistrés', '<b>Noter une séance</b> sur 5 étoiles', '<b>Les $cashtags</b> : qui a tradé ce contrat aujourd\'hui'], INST_FIL),
    rangee('Replays', 'Le Reel du trading.', 'Ta séance rejouée en vertical, trade par trade, en 15 à 45 secondes. Le lecteur plein écran défile comme des Reels : pause, vitesse ×0,5 à ×2, double-tap pour liker.',
      ['<b>Les Replays</b> sur ton profil', '<b>À la une</b> dans Explorer', '<b>Sondages</b> : 2 à 4 réponses, de 1 heure à 7 jours'], capt('commu-explorer', 'Explorer et les Replays'), True),
    rangee('Classement', 'Sans jamais un montant.', 'Trois classements : l\'alpha de la saison, les payouts certifiés, les challenges validés. Aujourd\'hui, la semaine, le mois ou depuis le début ; tous les traders ou tes abonnements. Seuls les payouts avec certificat comptent.',
      ['<b>Ta place</b> et ce qu\'il te manque pour passer devant', '<b>Les ligues</b> de la saison et les champions', '<b>Comparer</b> : vos séances côte à côte, la même bougie'], capt('commu-classement', 'Le Classement')),
    rangee('Le Pass de saison', 'Saison 1 : le Labyrinthe quantique.', 'L\'an 3000 : la Bourse est un labyrinthe quantique, les dieux de l\'Olympe y tradent, le Minotaure en est le taureau. L\'alpha récompense tes habitudes (ton bilan de Discipline, ton équation, une séance notée, un payout certifié), jamais la prise de risque.',
      ['<b>La piste</b> à deux voies, du niveau 1 au niveau 100', '<b>Les défis</b> et les travaux de la saison', '<b>Les coffres</b> en 3D, le Trésor, ta carte de trader'], capt('commu-pass', 'Le Pass de saison'), True)),
  fonctions('Tout ce que fait la Communauté.', [
    ('Partager', 'Le Fil, les Replays, les messages', [
      ('bulle', 'Le compositeur', 'Ta séance (son graphique), photos, payout (son certificat), bilan du mois, challenge, actu macro, sondage.'),
      ('video', 'La séance qui se rejoue', 'Les vraies bougies, la courbe du P&L, chaque trade annoncé.'),
      ('jeu', 'Les Replays', 'Le Reel du trading : 15 à 45 secondes, en vertical.'),
      ('sondage', 'Les sondages', '2 à 4 réponses, de 1 heure à 7 jours ; on peut changer son vote.'),
      ('coeur', 'Les gestes', 'Like, commentaire, réponse, repartage, enregistrer, épingler sur ton profil.'),
      ('avion', 'Les messages', 'Une boîte façon iMessage : demandes, « Vu », « écrit… », publications envoyées.'),
      ('personne', 'Les @mentions', 'Tague un trader, il est prévenu.'),
      ('trophee', 'Les payouts certifiés', 'Ton certificat reste au coffre ; la Communauté voit « Certifié ».'),
      ('cal', 'Le pouls du jour', 'Qui a tradé, le moral, les posts, les payouts certifiés de la semaine.')]),
    ('Découvrir', 'Explorer, Classement, Comparer', [
      ('loupe', 'Trouver tes traders', 'Par pseudo, ville ou style, par numéro, ou autour de toi (sur ton accord).'),
      ('eclair', 'À la une', 'La séance du jour, le payout de la semaine, le challenge validé, le trader de la semaine.'),
      ('globe', 'Par prop firm', 'Les traders d\'une firme, et son guide dans le comparateur.'),
      ('podium', 'Trois classements', 'Alpha, payouts, challenges validés : sans aucun montant.'),
      ('chemin', 'Comparer', 'Vos séances côte à côte sur l\'heure de Paris, rejouées, et la même bougie.'),
      ('personne', 'Ton profil', 'Façon Instagram : publications, abonnés, records à la une, Replays, trophées ; public ou privé.')]),
    ('Le Pass de saison', 'Saison 1 · Le Labyrinthe quantique', [
      ('chemin', 'La piste', 'Deux voies : la voie du trader et la voie d\'Ariane, ouverte par tes bilans.'),
      ('cible', 'Les défis', 'Du jour, de la semaine, du mois, et les travaux de la saison.'),
      ('coffre', 'Les coffres', 'D\'Hermès, de Ploutos, de Midas, du Minotaure : chances et contenu montrés en entier.'),
      ('trophee', 'Le Trésor', 'Cadres, bannières, titres, avatars, ambiances, habillages de certificat.'),
      ('carte', 'Ma carte', 'Ta carte de trader, tes insignes, à partager.'),
      ('podium', 'Les ligues', 'Bronze, Argent, Or, Orichalque, Adamant, Minotaure.')])]),
  allume('Le trading en prop firm se vit souvent seul. <em>Plus maintenant.</em>'),
  faq([('Les autres voient-ils combien je gagne ?', 'Non. Aucun montant au Classement ni sur les profils. Seuls s\'affichent ce que tu publies toi-même : le net d\'une séance partagée, un payout, ton bilan du mois.'),
       ('Comment un payout est-il certifié ?', 'Tu ranges le certificat de ta prop firm dans ton coffre-fort : la Communauté voit « Certifié », jamais le document.'),
       ('Mon profil peut-il rester privé ?', 'Oui : en privé, on te demande à suivre. Tu choisis aussi d\'apparaître ou non dans le Classement et dans Comparer.'),
       ('Le Pass m\'oblige-t-il à trader plus ?', 'Jamais. L\'alpha récompense tes habitudes (bilan de Discipline, équation, séance notée, payout certifié), jamais le nombre de trades ni le risque.'),
       ('Qu\'est-ce que l\'alpha ?', 'La monnaie de la saison : elle fait monter ton niveau sur la piste et ta ligue au Classement.'),
       ('Puis-je envoyer des messages privés ?', 'Oui : une boîte principale et les demandes, que tu acceptes, bloques ou supprimes.')]),
  autres('communaute'), final('Rejoins les traders de Minotor.'))

# ───────────────────────── Learning ─────────────────────────
ecrire('learning', {"chemin": "learning/", "menu": "learning", "titre": "Learning : la bibliothèque du trader de prop firms",
  "description": "63 leçons, 268 termes, 44 annonces expliquées : des parcours, un dictionnaire, des cartes mémoire et des quiz pour apprendre le trading en prop firm."},
  hero('Learning', 'La bibliothèque <em>du trader</em>.', 'Des leçons, des parcours, un dictionnaire de 268 termes et 44 annonces expliquées : de ton premier challenge à la maîtrise de ton risque.', 'learning', 'Learning dans Minotor'),
  rangees(
    rangee('Les parcours', 'Commence ici, reprends là.', 'Neuf parcours (débuter en prop firm, maîtriser son risque…), la leçon du jour et le terme du jour, douze rayons et ta progression.',
      ['<b>Une leçon en pleine page</b> : sommaire, exemples chiffrés, schémas', '<b>À retenir</b> et un quiz à la fin', '<b>« Dans Minotor »</b> : où la retrouver dans l\'appli'], INST_LRN),
    rangee('La bibliothèque', 'Tout le trading des prop firms.', 'Les leçons par rayon et par niveau, tes signets, l\'annuaire des 44 annonces économiques et les prop firms une par une, avec leurs guides.',
      ['<b>Les annonces</b> : ce qu\'elles mesurent, pourquoi elles bougent le marché', '<b>Les guides</b> des prop firms', '<b>Une recherche</b> dans toute la bibliothèque'], capt('learning', 'La bibliothèque'), True),
    rangee('Le dictionnaire', '268 termes, partout dans l\'appli.', 'Neuf catégories, un index de A à Z, tes favoris ; et partout dans Minotor, un terme souligné s\'explique d\'un survol.',
      ['<b>Les cartes mémoire</b> en répétition espacée', '<b>Les quiz</b> du lexique et des leçons', '<b>Le survol</b>, à couper dans Mon profil'], capt('learning', 'Le dictionnaire'))),
  fonctions('Tout ce que fait Learning.', [('', None, [
      ('chemin', 'Neuf parcours', 'De « Débuter en prop firm » à « Maîtriser son risque ».'),
      ('livre', '63 leçons', 'En pleine page : sommaire, exemples chiffrés, schémas, à retenir, quiz.'),
      ('cal', 'Le jour', 'La leçon du jour et le terme du jour.'),
      ('globe', 'Les annonces', '44 indicateurs économiques expliqués.'),
      ('doc', 'Les prop firms', 'Une par une, avec leurs guides.'),
      ('loupe', 'Le dictionnaire', '268 termes en 9 catégories, index A → Z, favoris.'),
      ('carte-memo', 'Les cartes mémoire', 'En répétition espacée.'),
      ('coche', 'Les quiz', 'Du lexique et des leçons.'),
      ('bulle', 'Le survol', 'Partout dans l\'appli, un terme s\'explique sous ta souris.')])]),
  allume('On ne passe pas un challenge <em>sans en connaître les règles</em>.'),
  faq([('Learning est-il pour les débutants ?', 'Pour tous : le parcours « Débuter en prop firm » part de zéro, d\'autres vont jusqu\'à la gestion du risque.'),
       ('Les leçons donnent-elles des conseils d\'investissement ?', 'Non : elles expliquent le fonctionnement des prop firms, du marché et du risque, sans jamais dire quoi trader.'),
       ('Puis-je suivre ma progression ?', 'Oui : tes leçons lues, tes signets, tes cartes mémoire et tes quiz.'),
       ('Le dictionnaire au survol me gêne, puis-je le couper ?', 'Oui, dans Mon profil.')]),
  autres('learning'), final('Apprends avec les meilleurs outils.'))
print('pages écrites :', ', '.join(k for k, _, _ in PROD[:-1]))
