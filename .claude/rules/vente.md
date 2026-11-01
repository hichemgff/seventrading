---
paths:
  - "vente/**"
  - "outils/vente/**"
  - "outils/tests/vente.mjs"
---
# La page de vente (`vente/`)

## Où on en est (1er novembre 2026)

Demande de l'utilisateur : « j'aimerais qu'on reprenne la page de vente publique de Minotor ». Ses choix :
- **une maquette d'abord**, dans son propre fichier, sans toucher à l'appli ni à la production (vue sur l'aperçu Vercel de la branche) ;
  la séparation (page de vente à `/`, appli à `/app`) attend — voir la note `referencement`, « Le plan, à la finalisation » ;
- **l'offre reste à décider** (avec son associé) : un **bloc Tarifs en attente** — trois formules sans prix (« Prix à venir »,
  « Bientôt »), la formule du milieu marquée « Emplacement » ; n'y écrire ni prix, ni essai, ni garantie sans lui ;
- **le design de l'appli** : verre sombre d'Apple, l'or pour l'action principale seule (capsule teintée), le logo MINOTOR TRADING,
  les vraies captures des écrans ;
- **« il faut que le comparateur soit visible dans la page de vente »** : une vraie portion du comparateur, utilisable ;
- **la structure s'inspire des concurrents** (« regarde tradezella etc. ») : TradeZella, Edgewonk, Tradervue, TradesViz, PropFirmMap lus
  le 1er novembre 2026 (TraderSync et PropFirmMatch refusent la lecture).
  - Leur squelette commun : barre, promesse, preuves, intégrations, fonctionnalités en onglets, « pour qui », témoignages, tarifs,
    FAQ, dernier appel, pied riche.
  - Écarté exprès : la fausse urgence (comptes à rebours, « 126 inscrits en 24 h ») et les chiffres sans méthode.
  - Pas de témoignages : aucun vrai pour l'instant.

## La page

`vente/index.html`, autonome et légère (~40 Ko, CSS et JS dedans ; les captures en WebP, ~60 Ko chacune), servie par Vercel à
`/vente/`. **`noindex` tant qu'elle est une maquette** (le canonical dit déjà `https://www.minotortrading.com/`). Un seul H1 (la promesse).
Les sections, de haut en bas :
1. la barre (ancres, « Se connecter », « Créer mon espace » en or → `/`, l'appli) ;
2. la promesse : « Le cockpit des traders de prop firms. », la capture de l'accueil qui se redresse, trois bulles flottantes ;
3. la bande des prop firms du comparateur (leurs logos, en défilé) ;
4. le problème : « Combien t'ont vraiment rapporté tes prop firms ? » (chiffres du trader de démonstration, dit sous les cartes) ;
5. « Ton vrai net, en trois étapes » ;
6. les fonctionnalités en sélecteur segmenté : Mes comptes, Statistiques, Comptabilité, Mode Trading, Discipline, Communauté ;
7. **le comparateur** (`#comparateur`) : tailles 25K à 150K, tri Score Minotor / Prix, huit lignes (une formule par firme, la
   meilleure à cette taille), l'anneau du score (vert ≥ 8, orange 4-7, rouge ≤ 3, comme le filtre de l'appli), le prix et la promo,
   le drawdown et son type, l'objectif et la constance ; « Voir tout le comparateur » → `/#comparateur` ; puis les trois parts du score ;
8. « Où que tu en sois » : Challenge, Financé, Live ;
9. les tarifs en attente ; 10. la FAQ (`details`) ; 11. le dernier appel ; 12. le pied (liens, avertissement sur les risques).
- Le texte ne promet rien que l'appli ne fait pas : le Classement compte les payouts sans montant ; aucune affirmation sur
  l'affiliation aux firmes (inconnue) ; ni FinancialJuice, ni Forex Factory, ni TradingView.
- Les règles du site valent ici : pas de `title` (bulles), pas de contrôle natif (`select`, case à cocher), vert = gain, rouge = perte.

## Les données et les captures : `outils/vente/extraire.mjs`

`cd outils/tests && node ../vente/extraire.mjs` (ou `… donnees` / `… captures`) ouvre l'appli comme les tests et écrit :
- `vente/comparateur.json` (~100 Ko) : les évaluations **futures** de `cpfOffres('eval')`, avec le score de `cpfScore` (une décimale),
  le prix, la promo active, l'activation, le drawdown, l'objectif, la constance ; et les firmes (nom, popularité, Trustpilot) ;
- `vente/logos/<id>.<ext>` : le logo de chaque firme, tiré de son `data:` ;
- `vente/img/*.webp` : les vrais écrans avec Thomas, le trader de démonstration (`testeurs-demo.mjs`) — accueil, comptes, stats,
  compta, commu, discipline (vue `risk`), objectifs, comparateur, trading.
- `vente/taureau.webp` (le logo `#jd-seal`) et `vente/icone.png` (le favicon) ont été tirés une fois d'`index.html`.
- À relancer quand le comparateur change (prix, promos) : la page dit la date du relevé.

## Le test : `outils/tests/vente.mjs`

`node vente.mjs 1440 900` et `390 844` : sans erreur, sans débordement, un seul H1, ni `title` ni contrôle natif ; huit lignes au
50K, scores décroissants, une firme par ligne ; le tri par prix croissant ; la taille 100K ; l'onglet Comptabilité change l'écran ;
la bande des firmes ; toutes les images chargées. Capture pleine page : `shots/vente-<largeur>.png`.

## Ce qui reste (à décider avec l'utilisateur)

L'offre et les prix ; des témoignages réels ; la séparation public / appli et le comparateur public complet à ses propres adresses ;
les guides publics ; `robots.txt`, `sitemap.xml`, le JSON-LD ; retirer le `noindex` le jour de la mise en ligne.
