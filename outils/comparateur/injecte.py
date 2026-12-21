#!/usr/bin/env python3
"""Réécrit le comparateur dans index.html, entre <!--CPF--> … <!--/CPF--> (CSS)
et <!--CPF-JS--> … <!--/CPF-JS--> (données de départ + JS).

  python3 outils/comparateur/injecte.py

Sources : cpf.css, cpf.js, cpf-guide.js, cpf-admin.js et firmes.json (données
de départ, régénérées par convertir.py). Ne pas éditer ces blocs dans
index.html : ils seraient écrasés.
"""
import json, re
from pathlib import Path

ICI = Path(__file__).resolve().parent
P = ICI.parent.parent / 'index.html'
h = P.read_text(encoding='utf-8')
ADM = ICI.parent / 'admin'
css = (ICI / 'cpf.css').read_text(encoding='utf-8') + (ICI / 'cpf-pf.css').read_text(encoding='utf-8') + (ICI / 'cpx.css').read_text(encoding='utf-8') + (ICI / 'cpx-guide.css').read_text(encoding='utf-8') + (ADM / 'pilotage.css').read_text(encoding='utf-8') + (ADM / 'moderation.css').read_text(encoding='utf-8') + (ICI.parent / 'barre' / 'barre.css').read_text(encoding='utf-8') + (ICI.parent / 'auth' / 'auth.css').read_text(encoding='utf-8') + (ICI.parent / 'compta' / 'compta.css').read_text(encoding='utf-8') + (ICI.parent / 'compta' / 'ajout.css').read_text(encoding='utf-8') + (ICI.parent / 'compta' / 'bilan.css').read_text(encoding='utf-8') + (ICI.parent / 'calendrier' / 'calendrier.css').read_text(encoding='utf-8') + (ICI.parent / 'dialogue' / 'alerte.css').read_text(encoding='utf-8') + (ICI.parent / 'accueil' / 'accueil.css').read_text(encoding='utf-8') + (ICI.parent / 'discipline' / 'discipline.css').read_text(encoding='utf-8') + (ICI.parent / 'discipline' / 'verif.css').read_text(encoding='utf-8') + (ICI.parent / 'coffre' / 'coffre.css').read_text(encoding='utf-8') + (ICI.parent / 'coffre' / 'moment.css').read_text(encoding='utf-8') + (ICI.parent / 'stats' / 'stats.css').read_text(encoding='utf-8') + (ICI.parent / 'objectifs' / 'objectifs.css').read_text(encoding='utf-8') + (ICI.parent / 'equation' / 'equation.css').read_text(encoding='utf-8') + (ICI.parent / 'equation' / 'strategies.css').read_text(encoding='utf-8') + (ICI.parent / 'onboarding' / 'onboarding.css').read_text(encoding='utf-8') + (ICI.parent / 'tutoriel' / 'tutoriel.css').read_text(encoding='utf-8') + (ICI.parent / 'responsive' / 'responsive.css').read_text(encoding='utf-8') + (ICI.parent / 'boutons' / 'or-verre.css').read_text(encoding='utf-8') + (ICI.parent / 'boutons' / 'or-rare.css').read_text(encoding='utf-8')
js = ''.join((ICI / f).read_text(encoding='utf-8') for f in ('cpf.js', 'cpf-guide.js', 'cpf-admin.js', 'cpf-pf.js')) + (ADM / 'pilotage.js').read_text(encoding='utf-8') + (ADM / 'moderation.js').read_text(encoding='utf-8') + (ICI.parent / 'barre' / 'barre.js').read_text(encoding='utf-8') + (ICI.parent / 'auth' / 'auth.js').read_text(encoding='utf-8') + (ICI.parent / 'compta' / 'compta.js').read_text(encoding='utf-8') + (ICI.parent / 'compta' / 'ajout.js').read_text(encoding='utf-8') + (ICI.parent / 'compta' / 'bilan.js').read_text(encoding='utf-8') + (ICI.parent / 'calendrier' / 'calendrier.js').read_text(encoding='utf-8') + (ICI.parent / 'dialogue' / 'alerte.js').read_text(encoding='utf-8') + (ICI.parent / 'accueil' / 'accueil.js').read_text(encoding='utf-8') + (ICI.parent / 'discipline' / 'discipline.js').read_text(encoding='utf-8') + (ICI.parent / 'discipline' / 'verif.js').read_text(encoding='utf-8') + (ICI.parent / 'coffre' / 'coffre.js').read_text(encoding='utf-8') + (ICI.parent / 'coffre' / 'certificat.js').read_text(encoding='utf-8') + (ICI.parent / 'coffre' / 'moment.js').read_text(encoding='utf-8') + (ICI.parent / 'stats' / 'stats.js').read_text(encoding='utf-8') + (ICI.parent / 'objectifs' / 'objectifs.js').read_text(encoding='utf-8')
depart = json.loads((ICI / 'firmes.json').read_text(encoding='utf-8'))
donnees = json.dumps(depart, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
# Le Mode Trading (outils/trading/), ajouté à part : ses fichiers viennent après tous les autres,
# puis son assistant (compte à rebours plein écran, titres en grand, bulles, pause, plan du jour), puis sa
# bibliothèque (graphiques, macro, micro, outils : des blocs qu'on ajoute à sa salle), puis les news expliquées
# (niveaux du fil, verdict pour le Nasdaq, la plaque d'explication) et leur affichage calibré (news-affiche : le sens
# « incertain » hors des catégories mesurées justes, le marché qui tranche), puis l'horloge de ta position (la synchro Tradovate) et ta voix au moment du trade.
TR = ICI.parent / 'trading'
css = css + (TR / 'trading.css').read_text(encoding='utf-8') + (TR / 'assistant.css').read_text(encoding='utf-8') + (TR / 'biblio.css').read_text(encoding='utf-8') + (TR / 'news.css').read_text(encoding='utf-8') + (TR / 'news-affiche.css').read_text(encoding='utf-8') + (TR / 'horloge.css').read_text(encoding='utf-8') + (TR / 'voix.css').read_text(encoding='utf-8')
js = js + (TR / 'trading.js').read_text(encoding='utf-8') + (TR / 'assistant.js').read_text(encoding='utf-8') + (TR / 'biblio.js').read_text(encoding='utf-8') + (TR / 'news.js').read_text(encoding='utf-8') + (TR / 'news-affiche.js').read_text(encoding='utf-8') + (TR / 'horloge.js').read_text(encoding='utf-8') + (TR / 'voix.js').read_text(encoding='utf-8')
# L'équation du risque (outils/equation/) : après le Mode Trading, dont elle partage les données (MT) ; ses stratégies
# (strategies.js : la bibliothèque, les tiennes, ce qu'elles changent dans l'équation) juste après.
js = js + (ICI.parent / 'equation' / 'equation.js').read_text(encoding='utf-8') + (ICI.parent / 'equation' / 'strategies.js').read_text(encoding='utf-8')
# Le monde Minotor (outils/monde/), le jeu de l'Empire : après le Mode Trading.
MO = ICI.parent / 'monde'
css = css + (MO / 'monde.css').read_text(encoding='utf-8')
js = js + ''.join((MO / f).read_text(encoding='utf-8') for f in ('monde-terre.js', 'monde-bati.js', 'monde-ville.js', 'monde-rue.js', 'monde-montures.js', 'monde-sol.js', 'monde-nature.js', 'monde-eau.js', 'monde-mer.js', 'monde-ciel.js', 'monde-perso.js', 'monde-jeu.js', 'monde-reseau.js', 'monde-enseignes.js', 'monde-missions.js', 'monde-empire.js', 'monde-deco.js', 'monde-defis.js', 'monde-statues.js', 'monde-ariane.js'))
# La Communauté (outils/communaute/) : le socle, le Fil et les profils (socle.css, fil.css, fil.js), puis
# Comparer les séances et le Classement (comparer.*), ce qu'on publie (publier.* : sections, partage en un clic,
# carrousel, graphique relié au compte, certificats, notes, repartages), Explorer (explorer.*), En direct (direct.*) et le plein écran
# (plein.* : la barre de la Communauté, ses rubriques, la recherche et l'activité, l'app qui s'ouvre depuis le menu) et les
# messages privés (messages.* : la boîte, les conversations en direct, envoyer une publication), puis le réseau de
# trading (marche.* : le marché, les annonces et les tendances du rail, les $cashtags, les publications en direct), puis les ligues de
# discipline (ligues.*) et les défis entre amis (defis.*), après les mentions. Les styles passent
# juste avant responsive.css (donc avant or-verre / or-rare), le code après le Mode Trading et l'équation.
CM = ICI.parent / 'communaute'
_cm_css = ''.join((CM / f).read_text(encoding='utf-8') for f in ('socle.css', 'fil.css', 'comparer.css', 'publier.css', 'explorer.css', 'direct.css', 'plein.css', 'messages.css', 'marche.css', 'vivant.css', 'replays.css', 'pass.css', 'pass-plus.css', 'pass-art.css', 'pass-cosmetiques.css', 'pass-admin-tout.css', 'mentions.css', 'revues.css', 'ligues.css', 'defis.css'))
_resp = (ICI.parent / 'responsive' / 'responsive.css').read_text(encoding='utf-8')
assert _resp in css, 'responsive.css introuvable dans la feuille assemblée'
css = css.replace(_resp, _cm_css + _resp, 1)
js = js + ''.join((CM / f).read_text(encoding='utf-8') for f in ('fil.js', 'comparer.js', 'publier.js', 'explorer.js', 'direct.js', 'plein.js', 'messages.js', 'marche.js', 'vivant.js', 'replays.js', 'pass-donnees.js', 'pass-cosmetiques.js', 'pass.js', 'pass-3d.js', 'pass-cles.js', 'pass-carte.js', 'pass-marche.js', 'pass-admin.js', 'pass-codex.js', 'pass-codex-2.js', 'pass-mythes.js', 'pass-album.js', 'pass-oracle.js', 'pass-quetes.js', 'pass-art.js', 'pass-admin-tout.js', 'mentions.js', 'revues.js', 'ligues.js', 'defis.js'))
# Les comptes (outils/comptes/) : Challenges, Financés, Live — le pupitre, la barre, les cartes, la liste,
# la fiche, et la feuille « Saisir ma séance » (seance.*). Styles avant responsive.css ; code en dernier (il remplace renderAccounts et carteCompte,
# que la couche v2, plus bas dans la page, enveloppe ensuite).
CO = ICI.parent / 'comptes'
css = css.replace(_resp, ''.join((CO / f).read_text(encoding='utf-8') for f in ('comptes.css', 'fiche.css', 'detail.css', 'seance.css', 'video.css', 'debrief.css', 'veille.css', 'story.css')) + _resp, 1)
js = js + ''.join((CO / f).read_text(encoding='utf-8') for f in ('comptes.js', 'fiche.js', 'detail.js', 'seance.js', 'video.js', 'debrief.js', 'veille.js', 'story.js'))
# Learning (outils/apprendre/) : la bibliothèque du trader — le lexique (lexique.js : les données), les leçons (lecons-*.js,
# un fichier par rayon : LRN_LECONS), le dictionnaire, ses cartes mémoire et son quiz (dico.js), puis la section elle-même
# (learning.js : l'accueil, la bibliothèque, le lecteur d'une leçon, l'entraînement). Styles avant responsive.css (donc avant
# or-verre / or-rare), code à la fin.
AP = ICI.parent / 'apprendre'
LECONS = ('lecons-prop', 'lecons-risque', 'lecons-futures', 'lecons-ordres', 'lecons-marche', 'lecons-macro', 'lecons-mental', 'lecons-progres', 'lecons-swing', 'lecons-strategies')
css = css.replace(_resp, (AP / 'dico.css').read_text(encoding='utf-8') + (AP / 'learning.css').read_text(encoding='utf-8') + (AP / 'survol.css').read_text(encoding='utf-8') + _resp, 1)
# Le dictionnaire au survol (survol.*) : les termes du lexique soulignés partout, leur définition dans une bulle — après dico.js
# (dicoTerme, dicoCat, dicoT, dicoOuvrir).
js = js + (AP / 'lexique.js').read_text(encoding='utf-8') + ''.join((AP / (f + '.js')).read_text(encoding='utf-8') for f in LECONS) + (AP / 'dico.js').read_text(encoding='utf-8') + (AP / 'learning.js').read_text(encoding='utf-8') + (AP / 'survol.js').read_text(encoding='utf-8')
# L'École (outils/ecole/, 21 décembre 2026) : le suivi des élèves d'une école de trading, ses cours et sa communauté. Styles
# avant responsive.css, code après les comptes (il lit cptEtat, cptLogo, ddEtat) et la vidéo (vdoInfo, vdoHTML).
EC_ = ICI.parent / 'ecole'
css = css.replace(_resp, (EC_ / 'ecole.css').read_text(encoding='utf-8') + (EC_ / 'ecole-plus.css').read_text(encoding='utf-8') + _resp, 1)
js = js + (EC_ / 'ecole.js').read_text(encoding='utf-8') + (EC_ / 'ecole-plus.js').read_text(encoding='utf-8')
# Les téléphones et les tablettes (outils/responsive/tactile.js) : les bulles d'aide à l'appui long, sur un appareil tactile seulement.
js = js + (ICI.parent / 'responsive' / 'tactile.js').read_text(encoding='utf-8')
# La page de l'Empire (outils/empire/) : le pupitre et ses plaques. Styles avant responsive.css, code après les
# comptes (il lit cptEtat) et le monde (mdFaits, mdNiveau, mdOr, MD_SKINS, mdmListe) ; il remplace renderEmpire.
# Puis l'Empire fermé (bientot.* : le panneau « Bientôt disponible », la capsule du menu ; l'interrupteur EMP_DISPO) :
# juste après empire.js, dont il enveloppe renderEmpire et empRendre.
EM = ICI.parent / 'empire'
css = css.replace(_resp, ''.join((EM / f).read_text(encoding='utf-8') for f in ('empire.css', 'bientot.css')) + _resp, 1)
js = js + ''.join((EM / f).read_text(encoding='utf-8') for f in ('empire.js', 'bientot.js'))
# Les deux admins ont accès à tout (outils/admin/tout.js, 8 novembre 2026) : l'Empire ouvert pour eux (empDispo), ce que le
# parcours débloque dans le monde en 3D, la synchro Tradovate (adtAdmin, lu par sync.js). Après le monde et bientot.js, dont il
# enveloppe empDispo ; le Minotor Pass entier, lui, est dans communaute/pass-admin-tout.* (après les autres modules du Pass).
js = js + (ADM / 'tout.js').read_text(encoding='utf-8')
# Les cycles d'achat (outils/cycles/) : la page « Cycles » (vue sim) en salle de contrôle — le pupitre, le panier, les
# cartes des prop firms, le plan. Styles avant responsive.css (donc avant or-verre / or-rare / vert), code après les
# autres modules : il remplace renderSim dans le nouveau design (l'ancien thème garde le sien).
CY = ICI.parent / 'cycles'
css = css.replace(_resp, (CY / 'cycles.css').read_text(encoding='utf-8') + (CY / 'reinvest.css').read_text(encoding='utf-8') + _resp, 1)
# Réinvestir ses payouts (reinvest.*) : la cagnotte, le plan proposé, les tranches — juste après cycles.js, qu'il complète.
js = js + (CY / 'cycles.js').read_text(encoding='utf-8') + (CY / 'reinvest.js').read_text(encoding='utf-8')
# L'onboarding (outils/onboarding/) et la visite guidée (outils/tutoriel/) : après tous les modules,
# dont ils lisent les données (comparateur, Discipline, comptes linkés…).
js = js + (ICI.parent / 'onboarding' / 'onboarding.js').read_text(encoding='utf-8') + (ICI.parent / 'tutoriel' / 'tutoriel.js').read_text(encoding='utf-8')
# Les vocaux des notes de session (outils/vocal/) : styles avant responsive.css, code en dernier.
VX = ICI.parent / 'vocal'
css = css.replace(_resp, (VX / 'vocal.css').read_text(encoding='utf-8') + _resp, 1)
js = js + (VX / 'vocal.js').read_text(encoding='utf-8')
# Les deux modes, Scalping et Swing (outils/swing/) : la bascule dans la barre du haut, le cockpit swing et les
# feuilles de ses positions, puis ce qui change dans les sections communes en mode Swing (adapte.js : la Discipline,
# l'onboarding ; sw-comptes.js : le mode de chaque compte, les positions dans le solde, Mes comptes ; sw-fiche.js : la
# fiche d'un compte), puis le socle commun (sw-commun.js : le mode d'une ligne de la comptabilité, les positions clôturées)
# et chaque section en mode Swing (sw-argent : la comptabilité et le coffre ; sw-stats ; sw-kal : le calendrier ; sw-obj :
# les objectifs ; sw-disc : la Discipline ; sw-empire ; sw-trading : le Mode Trading ; sw-barre : les notifications et la
# bande défilante ; sw-commu : la Communauté ; sw-firmes : le comparateur et Cycles ; sw-ob : l'onboarding ; sw-tour : la
# visite guidée). Styles avant responsive.css ; code en dernier (mode.js enveloppe renderHome et switchView).
SWG = ICI.parent / 'swing'
css = css.replace(_resp, ''.join((SWG / f).read_text(encoding='utf-8') for f in ('mode.css', 'swing.css', 'sw-comptes.css', 'sw-fiche.css', 'sw-argent.css', 'sw-stats.css', 'sw-kal.css', 'sw-obj.css', 'sw-disc.css', 'sw-empire.css', 'sw-trading.css', 'sw-barre.css', 'sw-commu.css', 'sw-firmes.css', 'sw-ob.css', 'sw-tour.css')) + _resp, 1)
js = js + ''.join((SWG / f).read_text(encoding='utf-8') for f in ('swing.js', 'positions.js', 'mode.js', 'adapte.js', 'sw-comptes.js', 'sw-fiche.js', 'sw-commun.js', 'sw-argent.js', 'sw-stats.js', 'sw-kal.js', 'sw-obj.js', 'sw-disc.js', 'sw-empire.js', 'sw-trading.js', 'sw-barre.js', 'sw-commu.js', 'sw-firmes.js', 'sw-ob.js', 'sw-tour.js'))

# La synchro Tradovate (outils/tradovate/) : l'extension de navigateur remet les trades à la page, qui les range par le
# chemin de l'import CSV. Styles avant responsive.css ; code en dernier (il lit tvCtxDe, tvAppliquer, sgFuseau).
TV2 = ICI.parent / 'tradovate'
css = css.replace(_resp, ''.join((TV2 / f).read_text(encoding='utf-8') for f in ('sync.css', 'verifiee.css', 'nouveau.css', 'comptes-sync.css')) + _resp, 1)
# verifiee.js : les séances « vérifiées » (leurs trades viennent de Tradovate par la synchro) — la fiche, la Communauté ;
# nouveau.js : un compte Tradovate qui apparaît se propose à la création (sa prop firm devinée, son achat).
# comptes-sync.js (9 novembre 2026) : la synchro dans Mes comptes (la plaque de la phase, les pastilles des comptes détectés,
# « Nouveau compte » et le lien de l'extension) — plus dans Mon profil.
js = js + ''.join((TV2 / f).read_text(encoding='utf-8') for f in ('sync.js', 'verifiee.js', 'nouveau.js', 'payout.js', 'comptes-sync.js'))

# La sauvegarde (outils/sauvegarde/, 23 octobre 2026) : les carnets compressés au-delà de 450 Ko (fflate), la copie de secours
# sur l'appareil, le bandeau d'une écriture refusée, récupérer depuis une copie. Le code en tête du bloc (index.html l'appelle
# au chargement et à chaque écriture du document), les styles avant responsive.css.
SV = ICI.parent / 'sauvegarde'
css = css.replace(_resp, (SV / 'sauvegarde.css').read_text(encoding='utf-8') + _resp, 1)
js = (SV / 'fflate.min.js').read_text(encoding='utf-8') + (SV / 'sauvegarde.js').read_text(encoding='utf-8') + js

# Les comptes démo (outils/demo/) : le socle (demo.js : qui est démo, le sélecteur « Réel · Démo » d'une page, « Passer en
# réel »), puis ce qui reste réel (dm-reel : comptabilité, coffre, Cycles, bande défilante, admin ; dm-social : Communauté, Empire), les
# sélecteurs des analyses (dm-stats, dm-kal, dm-obj, dm-accueil), ce qui sert à s'entraîner (dm-ops : équation, Discipline,
# Mode Trading, Swing, synchro) et l'onboarding (dm-ob). Styles avant responsive.css ; code en tout dernier (il enveloppe
# les fonctions de tous les modules).
DM = ICI.parent / 'demo'
DM_F = ('demo', 'dm-reel', 'dm-social', 'dm-stats', 'dm-kal', 'dm-obj', 'dm-accueil', 'dm-ops', 'dm-ob')
css = css.replace(_resp, ''.join((DM / (f + '.css')).read_text(encoding='utf-8') for f in DM_F) + _resp, 1)
js = js + ''.join((DM / (f + '.js')).read_text(encoding='utf-8') for f in DM_F)

# Le marché, dans les Statistiques (outils/stats/marche-*) : le moteur des statistiques de marché (mois, jours, nature des
# séances, amplitude, gaps, heures, séries, records, corrélations), puis la page « Le marché » et le sélecteur « Mes trades ·
# Le marché ». En tout dernier : la page enveloppe renderStats après sw-stats et les comptes démo. Styles avant responsive.css.
# Avant elle, l'argent réel de « Mes trades » et de « Mes positions » (outils/stats/argent.*) : la rubrique « Est-ce que le
# trading me rapporte vraiment ? » (les payouts reçus moins les dépenses de la comptabilité).
# Après la page : « Pour ta stratégie » (outils/stats/marche-strategie.*), le marché lu avec ce que le trader a réglé dans
# Ma stratégie (sa stratégie, son marché, sa base, ses heures, ses annonces).
ST = ICI.parent / 'stats'
css = css.replace(_resp, (ST / 'argent.css').read_text(encoding='utf-8') + (ST / 'marche-page.css').read_text(encoding='utf-8') + (ST / 'marche-strategie.css').read_text(encoding='utf-8') + _resp, 1)
js = js + (ST / 'argent.js').read_text(encoding='utf-8') + (ST / 'marche-moteur.js').read_text(encoding='utf-8') + (ST / 'marche-page.js').read_text(encoding='utf-8') + (ST / 'marche-strategie.js').read_text(encoding='utf-8')

# Les salles de marché de la Communauté (outils/communaute/salles.*, 1er novembre 2026) : une salle par annonce américaine forte
# (le compte à rebours, le marché en direct, le mouvement mesuré, les chiffres, la discussion). Styles avant responsive.css ; code
# après tous les modules de la Communauté (il enveloppe renderCommu, cmkAnnoncesHTML, notifLire, ntfContenu, notifAller, cmmEchap)
# et avant les adresses (il enveloppe adrVue, adrVers et adrTitre une fois la page lue).
css = css.replace(_resp, (CM / 'salles.css').read_text(encoding='utf-8') + _resp, 1)
js = js + (CM / 'salles.js').read_text(encoding='utf-8')

# La salle des traders (outils/communaute/traders.*, 6 novembre 2026) : la discussion en direct, ouverte en permanence, avec ses
# photos et ses vidéos ; la rubrique « La salle » de la Communauté et le bloc du Mode Trading (mtB_salle). Après les salles de
# marché (il enveloppe renderCommu, cmTabsBoutons, cmTabsMaj, switchView, cmmEchap) et avant les adresses.
css = css.replace(_resp, (CM / 'traders.css').read_text(encoding='utf-8') + _resp, 1)
js = js + (CM / 'traders.js').read_text(encoding='utf-8')
# La salle en direct (outils/communaute/salle-live.*, 8 novembre 2026) : « En séance maintenant », l'anneau du direct et le P&L
# du jour en temps réel des traders reliés à Tradovate qui sont dans la salle. Juste après la salle des traders.
css = css.replace(_resp, (CM / 'salle-live.css').read_text(encoding='utf-8') + _resp, 1)
js = js + (CM / 'salle-live.js').read_text(encoding='utf-8')

# La Communauté, une autre sphère (outils/communaute/sphere.*, 7 novembre 2026) : les écrans qui entrent dans le sens du geste,
# les nombres qui défilent, la présence en direct (« Là maintenant »), le profil en vitrine, le Classement qui bouge. Après tous
# les modules de la Communauté et la salle des traders (il enveloppe renderCommu, spPageHTML, spPartager, sfAimer, sfProfil,
# sdtPresMaj), avant la Communauté de l'accueil et les adresses (sphAdr, sphAdrVers). Styles avant responsive.css.
css = css.replace(_resp, (CM / 'sphere.css').read_text(encoding='utf-8') + _resp, 1)
js = js + (CM / 'sphere.js').read_text(encoding='utf-8')

# La Communauté sur l'accueil (outils/accueil/communaute.*, 7 novembre 2026) : le pupitre « La Communauté » sous le bandeau
# « Bonjour » (en Swing, sous « Ta semaine ») — ce qui se passe maintenant et les dernières publications. Après tous les modules
# de la Communauté, les salles, les ligues et la salle des traders, dont il lit l'état (il enveloppe renderHome, notifLire et
# notifBadge), et avant les adresses. Styles avant responsive.css.
css = css.replace(_resp, (ICI.parent / 'accueil' / 'communaute.css').read_text(encoding='utf-8') + _resp, 1)
js = js + (ICI.parent / 'accueil' / 'communaute.js').read_text(encoding='utf-8')

# Les adresses des sections (outils/adresses/adresses.js, 26 octobre 2026) : chaque écran a son adresse après le # (le bouton
# retour revient à l'écran d'avant, un lien ou un rechargement rouvre la section). En tout dernier : il enveloppe la
# navigation de tous les modules (switchView, les phases, la fiche, les rubriques, le Mode Trading, Ma stratégie…).
js = js + (ICI.parent / 'adresses' / 'adresses.js').read_text(encoding='utf-8')
# Les téléphones et les tablettes (outils/responsive/tactile.js) : les bulles d'aide à l'appui long, sur un appareil tactile seulement.
js = js + (ICI.parent / 'responsive' / 'tactile.js').read_text(encoding='utf-8')

# Le vert de la carte certificat (outils/couleurs/vert.css) : le vert plein seulement sur les chiffres, le reste à la
# matière du certificat — en tout dernier, après or-rare et le monde.
css = css + (ICI.parent / 'couleurs' / 'vert.css').read_text(encoding='utf-8')
# Le style Apple (outils/apple/apple.css) : la police système, les couleurs et matières d'Apple, les décors retirés,
# les mots géants en lettres pleines discrètes — en tout dernier, après vert.css.
css = css + (ICI.parent / 'apple' / 'apple.css').read_text(encoding='utf-8')
A = '<!--CPF-->\n<style id="cpf-css">\n' + css + '</style>\n<!--/CPF-->\n'
B = ('<!--CPF-JS-->\n<script>\n/* Données de départ du comparateur (outils/comparateur/firmes.json) */\nvar CPF_DEPART=' + donnees + ';\n'
     + (ICI.parent / 'apple' / 'apple-ui.js').read_text(encoding='utf-8') + js + '</script>\n<!--/CPF-JS-->\n')
if '<!--CPF-->' in h:
  h = re.sub(r'<!--CPF-->\n.*?<!--/CPF-->\n', lambda m: A, h, count=1, flags=re.S)
  h = re.sub(r'<!--CPF-JS-->\n.*?<!--/CPF-JS-->\n', lambda m: B, h, count=1, flags=re.S)
else:
  i = h.index('<!--/JD-V2-->\n') + len('<!--/JD-V2-->\n')
  h = h[:i] + A + h[i:]
  j = h.index('<!--JD-V2-JS-->\n')
  h = h[:j] + B + h[j:]
P.write_text(h, encoding='utf-8')
print('ok', len(h), 'octets')
# Le mode clair (outils/apple/clair.py) : chaque couleur des feuilles reçoit sa jumelle claire, en dernier.
import runpy
runpy.run_path(str(ICI.parent / 'apple' / 'clair.py'), run_name='__main__')
