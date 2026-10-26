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
- **La page de vente** (la page d'accueil publique) : « on est déjà en train de travailler dessus, mais on n'a pas fini toutes
  les fonctionnalités : j'attends qu'on finisse tout pour se mettre à fond sur la page de vente ». Ne pas la lancer de
  soi-même.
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

- **Le poids d'`index.html`** : le mesurer (`wc -c index.html`) après un gros ajout. Prévenir l'utilisateur quand il approche ou
  dépasse 15 000 000 octets (la lecture la plus prudente de la limite). La parade se décide avec lui : sortir des modules en
  fichiers servis à part, alléger…
- **Une page publique** (la page de vente, le comparateur, le guide d'une prop firm), quand elle viendra :
  - son H1 dit la promesse ;
  - elle a ses propres adresses (pas un `switchView` derrière la connexion) ;
  - elle se lit sans connexion ;
  - elle reste légère (pas les 14 Mo de l'appli) ;
  - elle va dans le sitemap.
- Le domaine à écrire partout : `https://www.minotortrading.com/`, avec www (c'est le canonical).
