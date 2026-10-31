---
paths:
  - "outils/tests/base.mjs"
  - "outils/tests/package.json"
  - "outils/tests/mtlogo.mjs"
  - "outils/tests/mtcartes.mjs"
---
# Les tests, un par un : les cartes thermiques du Mode Trading

Les notes `tests` et `tests-2` (le catalogue) sont pleines (une note reste sous 40 000 caractères) : les tests de la carte
thermique, de ses marchés et des logos des entreprises (31 octobre 2026, note `trading-cartes`) s'écrivent ici.

```
node mtlogo.mjs            # Mode Trading, les logos des entreprises et les cartes des autres marchés (api/marche q=logo et q=carte), sans réseau : PNG servi et ses en-têtes (CDN 30 jours, nosniff, CSP sandbox), GOOG → GOOGL, refus d'un PNG de 16 px, d'une page HTML, d'un SVG, de plus de 400 Ko, JPEG et WebP reconnus à leurs octets, l'image par défaut d'une source, l'icône du site (SPCX, une valeur de Séoul), 502 / 404 / 400, la mémoire, une source muette coupée à 2,5 s, des sources qui refusent (403, 401 : 502, jamais un 404 d'une semaine), le jeton LOGO_DEV_TOKEN jamais écrit ; les cartes : la forme de q=ndx, le tri par capitalisation, le « spark » par 20, le graphe pour ce qui manque, une valeur retirée, trop peu de valeurs (502), la mémoire de 60 s, chaque marché et sa monnaie, les noms du prototype (constructor, __proto__ : 400), les tables et leurs secteurs, les grandes valeurs candidates du S&P 500 (Intuit, Adobe, Blackstone…), un « spark » muet (48 contrôles)
node mtcartes.mjs 1440 900 # Mode Trading, la carte thermique et ses marchés : le sélecteur (sept boutons radio, souris, clavier, le réglage gardé), le titre qui suit, la carte qui arrive, le Kospi (40 valeurs à leur nom court, secteurs, logos servis par Minotor, Kia en monogramme, la bulle en wons et ≈ Md₩), la séance à l'heure de Paris (Séoul ouverte, Tokyo à midi, Francfort avant l'ouverture, New York fermé, un jour férié à Séoul, Thanksgiving à New York — dit de minuit à la clôture, pas le soir), le S&P 500 (80 valeurs, Alphabet une fois), un secteur ouvert puis un autre marché, seul le marché montré relu chaque minute, une source muette (le sélecteur reste, la carte garde sa hauteur), rien de natif, aucun title, aucune source nommée, rien ne déborde ; au bureau, à 1280 × 800 (le sélecteur défile), la salle rouverte, source tenue en attente : le Nasdaq 100 puis le CAC 40 en vue dès le premier affichage (captures mtc_premier_ndx_1280.png, mtc_premier_cac_1280.png) (et 390 844 : les sept marchés tiennent, cibles de 40 px ; JD_CLAIR=1)
```

Les tests de la salle vérifient aussi la carte (31 octobre 2026) : `mtrade.mjs` (les logos dans la carte du Nasdaq 100 — les huit
plus grosses, `alt=""`, la pastille blanche, au-dessus / à côté / seuls, rien sous 20 px, le texte des cases inchangé, SPCX en
monogramme jamais redemandé, la bulle, le secteur ouvert, agrandie ×1,5 — et la séance de New York en légende) ; `mtaille.mjs`
(la carte à ses quatre tailles : les logos dans leurs cases, le sélecteur dans le bloc, parti dans un bloc trop bas) ;
`mtbiblio.mjs` (les dix plus grosses valeurs de la bibliothèque et leurs logos) ; `clair.mjs` (la pastille blanche cernée d'un
filet, le pouce blanc du sélecteur, la capsule de la séance lisible). `base.mjs` répond 404 à `q=logo` et 502 à `q=carte` par
défaut (sinon le serveur des tests rendrait la page entière, 14 Mo, à chaque logo) ; `mtdonnees.mjs` : `pngPlein`, `apiMarche`,
`muette`.
