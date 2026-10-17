# Minotor pour Tradovate — l'extension de navigateur

Elle lit, **en lecture seule**, les trades que Tradovate affiche déjà dans
l'onglet du trader (`trader.tradovate.com`) et les envoie à son journal
**Minotor Trading**, à mesure qu'ils passent. Elle ne voit jamais le mot de
passe ni le jeton Tradovate, n'envoie rien à Tradovate, ne passe aucun ordre.

C'est la voie « navigateur » étudiée dans `../../` (voir l'étude) : elle
contourne le fait que l'API de Tradovate est fermée aux comptes de prop firms,
parce qu'elle n'appelle pas l'API — elle observe le flux que la page reçoit.

## Comment ça marche

```
trader.tradovate.com                        minotortrading.com
┌─────────────────────────┐                 ┌─────────────────────┐
│ hook.js (monde MAIN)     │  postMessage    │ minotor.js (isolé)   │
│  enveloppe WebSocket ────┼──► bridge.js ──► │  ◄── service worker  │
│  (lecture seule)         │   (isolé)   sw.js│  ──► la page écrit    │
└─────────────────────────┘                 └─────────────────────┘
```

- **`parse.js`** — le cœur : des trames Tradovate (`'a'`+JSON, `props`,
  l'instantané de `user/syncrequest`) aux trades aller-retour `fillPair`. Pur,
  testé par `outils/tests/tvxparse.mjs`. Partagé par le crochet et le service
  worker.
- **`hook.js`** (monde principal, `document_start`) — enveloppe `window.WebSocket`
  par un `Proxy` et écoute passivement. Ne touche jamais à ce que l'appli envoie
  (le jeton y passe en clair), ni au `sessionStorage`, ni aux en-têtes.
- **`bridge.js`** (monde isolé) — relaie du monde principal au service worker
  (la CSP de Tradovate interdit au monde principal d'appeler l'extérieur).
- **`sw.js`** — garde le magasin d'entités, en dérive les trades, met en file ce
  qui est nouveau, et le remet à l'onglet Minotor.
- **`minotor.js`** (sur les domaines Minotor) — le pont avec la page ; la page
  écrit les trades par son chemin habituel (le même que l'import CSV).

**Transport v1 : par l'onglet Minotor ouvert, sans aucun secret.** Les trades
attendent dans l'extension tant qu'aucun onglet Minotor n'est ouvert dans le
même navigateur. Une v2 (dépôt dans le nuage, pour le téléphone) est décrite
dans l'étude.

## Charger en développement (Chrome / Edge)

1. `chrome://extensions` → activer « Mode développeur ».
2. « Charger l'extension non empaquetée » → choisir ce dossier.
3. Ouvrir `trader.tradovate.com`, se connecter.
4. Ouvrir Minotor → Mon profil → Préférences → **Synchro Tradovate** → relier.

## Ce qui reste à faire avant un lancement public

- **Un essai sur un vrai compte de prop firm** : vérifier que les identifiants
  des paires et le brut recalculé collent au relevé « Performance », et ce que
  contient l'instantané (la journée en cours seule ?). Voir l'étude, étape 1.
- Écrire à NinjaTrader (accès partenaire en lecture seule), publier la politique
  de confidentialité, préparer la fiche du store.

## Note sur le build de test

Ce manifeste inclut `https://*.vercel.app/*` pour que la synchro marche aussi sur
les **aperçus Vercel** d'une branche (pratique pour tester avant la production).
Pour la publication sur le Chrome Web Store, **retirer ce motif** et ne garder que
`minotortrading.com` et `seventrading.vercel.app` : le store refuse un accès à des
hôtes plus larges que nécessaire.

## Licence

Code sous licence MIT (voir `LICENSE`). « Tradovate » et « NinjaTrader » sont des
marques de leurs propriétaires ; cette extension n'est ni affiliée ni approuvée
par eux.
