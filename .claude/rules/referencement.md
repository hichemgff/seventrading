---
paths:
  - "vercel.json"
  - "og.png"
  - "outils/tests/og.mjs"
  - "outils/auth/**"
  - "outils/comparateur/**"
---
# Le référencement (Google)

## Les choix de l'utilisateur (26 octobre 2026)

- **Public ou payant** : « les fonctionnalités qu'on a sur le site, le public entier ne pourra pas les voir car elles seront
  payantes à l'avenir ; il n'y a que le comparateur qui sera public ; le reste, il faudra soit être inscrit, soit avoir un
  abonnement ». Rien de l'abonnement n'est construit pour l'instant.
  - Ne jamais proposer de rendre publiques, pour Google, les leçons ou le dictionnaire de Learning, les Statistiques, la
    Communauté, le Mode Trading…
  - Les pages publiques à venir : **la page de vente**, **le comparateur** et **les guides des prop firms** (la page de
    chaque firme du comparateur ; confirmé par l'utilisateur le 26 octobre 2026 : « oui, elles seront publiques aussi »).
- **La page de vente est l'adresse principale depuis le 1er novembre 2026** (demande de l'utilisateur) : `/` sert `vente/index.html`,
  sans `noindex` ; l'appli est à `/app`, en `noindex` (en-tête) ; détail dans la note `vente`. Restent à décider : le JSON-LD, la Search Console, des adresses plus courtes pour les pages produit.
- **La page de vente** (la page d'accueil publique) : « on est déjà en train de travailler dessus, mais on n'a pas fini toutes
  les fonctionnalités : j'attends qu'on finisse tout pour se mettre à fond sur la page de vente ». Ne pas la lancer de
  soi-même.
- **L'offre attend aussi la finalisation** (26 octobre 2026 : « l'offre, on le fera une fois que le produit est finalisé, et je
  prendrai cette décision avec mon associé ») : ce qui est gratuit ou payant, le prix, l'abonnement. Ne pas la proposer d'ici là.
- **Tout attend la finalisation du SaaS** (26 octobre 2026, à propos de la limite des 15 Mo et de la porte d'entrée légère :
  « on fera quand le SaaS sera finalisé ; pour l'instant les seuls utilisateurs sont mes proches pour tester le produit, donc
  pas d'impact ; il nous reste pas mal de choses à finaliser avant ça »). Le dépassement des 15 Mo est accepté d'ici là : ne pas
  le relancer à chaque ajout, ne rien séparer de soi-même. Le plan est plus bas (« Le plan, à la finalisation »).
- **Ce qui existe déjà** : « il faudrait qu'on voie ensemble ». Les retouches de référencement de l'existant se proposent et se
  décident avec lui, jamais seul :
  - le H1 de l'écran d'accès ;
  - `robots.txt` et `sitemap.xml` ;
  - un favicon en fichier ;
  - les données structurées (JSON-LD) ;
  - le titre.

## Ce que Google voit (relevé du 26 octobre 2026)

Googlebot téléphone et ordinateur, la page de production rendue dans Chromium.

- **Les adresses** :
  - `minotortrading.com` renvoie en 308 vers `https://www.minotortrading.com/` ; le canonical et `og:url` disent www.
  - `seventrading.vercel.app` sert la même page avec le même canonical : pas de doublon.
- **Ce qui est bien** : le titre, la meta description, Open Graph et Twitter, `og.png` (200), `lang="fr"`, `og:locale`. La page
  répond en 0,4 s, sans erreur au rendu.
- **Une seule page** : aucun lien `<a href>` dans la page, et toute autre adresse est un 404 de Vercel (texte anglais brut).
- **Le texte rendu** : l'écran d'accès, environ 140 mots au téléphone (500 à l'ordinateur).
  - Le H1 visible est « Content de te revoir » ; la promesse « Le poste de pilotage des traders de prop firms. » n'est qu'un
    H2.
  - Le HTML brut a trois H1 : « Content de te revoir », « Crée ton espace », « Communauté ».
  - Le texte rendu contient aussi la coquille de l'appli derrière l'écran d'accès (le menu, « Bonjour — », « Bénéfice net
    global — », « Aller à… H, C, F… ») : du bruit pour Google.
- **Le poids** : `index.html` pèse 14 664 438 octets (4,1 Mo de CSS dans le `head`, 10,3 Mo de JS, 0,5 Mo d'images en
  `data:`), soit 3,9 Mo compressés à télécharger.
  - Googlebot ne lit que les 15 premiers Mo d'un fichier HTML : la page en est à 98 %.
  - Le code de l'appli est à la fin du fichier : au-delà de la limite, Google le couperait et le rendu qu'il voit casserait.
- **Les fichiers absents** : `robots.txt`, `sitemap.xml`, `favicon.ico` et `manifest.json` répondent 404.
  - Sans `robots.txt`, Google peut tout explorer (aucun blocage).
  - Le favicon et l'apple-touch-icon sont en `data:` dans la page. Google demande un fichier téléchargeable pour l'icône des
    résultats, sinon il montre le globe gris.
- Ni données structurées (JSON-LD), ni `noscript`, ni `meta robots` (tout est indexable par défaut).
- Le moteur de recherche interrogé ce jour-là ne connaissait pas Minotor. Ce que Google a vraiment indexé, seule la Search
  Console le dit ; elle n'était pas mise en place à notre connaissance.

## À garder en tête à chaque demande

- **Le poids d'`index.html`** : 14 679 402 octets le 26 octobre 2026 (321 Ko sous 15 000 000, la lecture la plus prudente de la
  limite ; 7,8 Mo le 16 octobre). Le dépasser est accepté jusqu'à la finalisation (voir plus haut) : pas d'alerte à chaque ajout.
- **Une page publique** (la page de vente, le comparateur, le guide d'une prop firm), quand elle viendra :
  - son H1 dit la promesse ;
  - elle a ses propres adresses (pas un `switchView` derrière la connexion) ;
  - elle se lit sans connexion ;
  - elle reste légère (pas les 14 Mo de l'appli) ;
  - elle va dans le sitemap.
- Le domaine à écrire partout : `https://www.minotortrading.com/`, avec www (c'est le canonical).

## Le plan, à la finalisation (à reprendre avec l'utilisateur)

Discuté le 26 octobre 2026, rien de fait. **La vraie porte d'entrée de Google sera la page de vente**, qui présente le SaaS (mot de
l'utilisateur : « n'oublie pas que la vraie porte d'entrée de Google sera la page de vente, présentation de notre SaaS »).

- **Séparer le public de l'appli**, une seule fois, avec la page de vente :
  - à `/`, la page de vente : légère, indexée, avec son H1 et ses liens vers le comparateur et les guides publics ;
  - l'appli dans son propre fichier, par exemple à `/app`, avec `X-Robots-Tag: noindex`. Les adresses après le `#` (note
    `adresses`) restent valables : `/app#statistiques` ;
  - la connexion depuis la page de vente mène à l'appli ;
  - un membre déjà connecté qui tape `minotortrading.com` va droit à l'appli : un signal posé par l'appli à la connexion,
    retiré à la déconnexion, lu tout de suite par la page de vente.
- **Vercel sert toujours un fichier présent avant une réécriture** (« the filesystem takes precedence over rewrites », docs
  Vercel) : `/` ne peut pas être réécrit tant qu'`index.html` est l'appli. Deux voies, à choisir à ce moment-là :
  - renommer l'appli (`app.html`, servie à `/app`) et faire de la page de vente l'`index.html` : à reporter dans tous les
    outils (`injecte.py`, `clair.py`, `base.mjs`, la vérification du déploiement) ;
  - ou passer `vercel.json` aux `routes` (une route `/` avant le système de fichiers). Elles ne se mélangent pas avec
    `redirects` et `headers` : les redirections de Before 30 et les en-têtes de `/ocr/` passeraient en routes.
- **Les données du comparateur** (`CPF_DEPART`, 2,63 Mo dans `index.html`) dans leur propre fichier : les pages publiques du
  comparateur et des guides en auront besoin.
- Puis ce qui attend la décision de l'utilisateur sur l'existant : `robots.txt`, `sitemap.xml`, un favicon en fichier, le JSON-LD,
  la Search Console.

## `robots.txt` et `sitemap.xml` (21 décembre 2026, décidés par l'utilisateur)

Demande : « fais moi un vrai site map comme les SAAS professionnelle ». À la racine, servis par Vercel :
- `robots.txt` : tout est permis sauf `/app` (l'appli, privée), `/api/`, `/index.html`, `/before30/` ; il nomme le sitemap.
- `sitemap.xml` : la page de vente (`/`) et ses pages produit, le comparateur, les tarifs (les `canonical` de `vente/*/index.html`).
  Une page publique nouvelle (les guides publics à venir) s'y ajoute.
- L'appli a de vrais chemins (`/app/statistiques`…), privés : note `adresses`.
