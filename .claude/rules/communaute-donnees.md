---
paths:
  - "outils/communaute/**"
  - "outils/tests/regles/**"
  - "outils/tests/sfmock.mjs"
---
# Les collections Firestore de la Communauté et leurs règles

Note déplacée de CLAUDE.md le 26 octobre 2026, telle quelle. Elle se charge seule quand Claude lit ou modifie un fichier de ses chemins.

- Collections de la Communauté :
  - `public/{uid}` — pseudo, avatar 96 px (`av`), stats par jour (`stats.jours`
    : `pay` = le montant des payouts **certifiés** du jour, `pn` = leur nombre, `pnl`, `sv` = le nombre de comptes dont la
    séance du jour est **vérifiée** — voir « Les séances vérifiées » ; `cv` = les challenges validés ce jour-là, comptes réels, au jour
    de `passedAt` ; `stats.pay` / `stats.nPay` de même ; `stats.val` = ses challenges validés depuis le début, `stats.cvSe` = le moins
    de séances tradées pour valider un challenge — le Classement, voir « Le Classement »), `epingles` (ses publications épinglées en
    tête de son mur, trois au plus), `pass` (son Pass de la saison, 23 octobre 2026 : `{s, n, g, l, w:{k, g}, m:{k, g}, d:{k, g}, f, eq,
    dm}` — voir « Le Pass de la Communauté »),
    bio, ville, tags, couverture, firmes, `suivis`, et `geo` = `{la, lo}` arrondis à 0,1° seulement si le membre a choisi
    d'apparaître dans « Autour de moi » ; pour un profil privé : `prive:true`, `autorises` (abonnés acceptés), rien d'autre.
  - `public/{uid}.pass`, version 2 (31 octobre 2026, voir « Le Pass de la Communauté (partie 2) ») : en plus, `eq.a`, `eq.p`, `eq.m`
    (l'avatar, la typographie, l'ambiance portés ; `eq.m` ni publié ni relu depuis le 8 novembre 2026, les ambiances retirées), `eq.in` (trois insignes au plus), `eq.ch` (quatre chiffres au plus), `k:{dj, su, no}`
    (défis du jour de la saison, paliers de succès pris, objets possédés), `wp:{k, g}` et `mp:{k, g}` (l'alpha de la semaine et du mois
    d'avant), `sp:{s, n, g, l}` (la saison d'avant), `ins` (les 24 derniers insignes) — relus en les vérifiant (`psLirePublic`). La
    règle de `public/{uid}` ne limite pas ses champs : rien à publier dans la console pour eux.
  - `users/{uid}.pass`, version 2 (`v:2`) : en plus, `mk` et `mkVu` (le marché des traders), `cles` (les clés secrètes utilisées),
    `sai:{saison:{dj, ds, dm, sw, co, mk, tr}}` (les compteurs de la saison), `ins:{insigne:ms}` et `insVu` (les insignes),
    `tot.defJ`, `tot.defS`, `tot.defM` (les défis réclamés à vie) ; trois objets de départ de plus (`a-taureau`, `p-systeme`,
    `m-olympe` — l'ambiance, retirée le 8 novembre 2026 : gardée sans effet —, jamais portés d'office) ; une clé inconnue n'y est jamais effacée. Depuis le lot 5 (31 octobre 2026, voir « Le Pass de la
    Communauté (partie 4) ») : `sai[saison].tr` (les travaux de la saison réclamés), `sai[saison].fin` (le bilan de fin de saison : `{s, n,
    g, l, f, r, nb, rem, ins, ts, vu}` — ce qui a été remis d'office, montré une fois), `hist[saison]` = `{n, g, l, f, r, nb}`, `insVu` =
    `{w (lundi), m (mois), s (saison)}` : les périodes déjà jugées pour les insignes ; au Grand Livre (`tx`), les mouvements `travail`,
    `insigne` (`ins`) et `fin` (`s`, `sn`, `n`, `cos`, `os`). Rien à publier dans la console.
  - `marche/{lid}` — le marché des traders du Pass (31 octobre 2026, voir « Le Pass de la Communauté (partie 3) », lot 4) : une
    annonce = `{v:1, vend, vps, o, t, r, px (entier de 10 à 100 000), cree, exp (+7 j), etat:'ouvert'|'vendu'|'retire'}`, puis `ach,
    aps, vendu, pxv` (la vente, par une transaction ; `aps`, le pseudo de l'acheteur, un texte de 40 caractères au plus
    comme `vps`), `ra` / `rv` (l'acheteur / le vendeur s'est réglé) et `res:{a, px, fin, oid}` (une
    offre acceptée, 24 h) ; lue par `where('etat','==','ouvert')` (200), `where('vend','==', moi)`, `where('ach','==', moi)` — aucun
    index composé, le tri côté client. Une annonce fermée ne se lit plus que par ses deux traders.
  - `marcheOffres/{oid}` — `{de, dps, a, lid, o, px, cree, etat:'ouverte'|'acceptee'|'refusee'|'annulee'}` ; lue par
    `where('a','==', moi)` et `where('de','==', moi)`. `users/{uid}.pass.mk[lid]` = la trace de chaque dépôt et de chaque achat
    (`{k, o, px, ts, e, s, tc, q, n, tf, db}`), `mkVu` les offres déjà dites.
  - `passCles/{code}` — les clés secrètes du Pass (31 octobre 2026, voir « Le Pass de la Communauté (partie 2) », lot 2) : le code en
    capitales sans tiret (« ARIANE7KQ2X », « ARIANE-7KQ2X » à l'écran) ; `{r:{dr} | {co, n} | {o}, max, n, fin (ms), pris:{uid: ms},
    cree, par (l'e-mail de l'admin), note}` ; créées par les admins (`n = 0`, `pris` vide) ; un membre la lit par son code (jamais la
    liste) et l'utilise une fois en transaction (`n + 1` et sa clé dans `pris`) ; la récompense est assainie à la lecture. Dans
    `users/{uid}.pass.cles` = `{code: ms}`.
  - `partage/{uid}` — trades par jour (chaînes `t0|t1|ent|sor|sens|qty|net|sec|compte|contrat|fuseau|v`,
    contrat = racine `sgRacine` (MNQ…), fuseau du relevé du trader `P`/`NY`/`C`/`U` ; `v` = `1` quand le trade vient de
    Tradovate par la synchro (absent sinon : les lecteurs d'autrefois s'arrêtent au 11e) ;
    contrat et fuseau manquent dans les anciens partages)
    + réglages `cmp` (apparaître dans Comparer) et `story` (`res`/`masque`/`non`).
  - `prive/{uid}` — profil complet d'un compte privé, lisible par ses abonnés acceptés.
  - `posts/{pid}`, `posts/{pid}/comments/{cid}`, `postImg/{pid}`, `reports/{rid}`. Une publication porte aussi (18 octobre
    2026) `cat` (seance | payout | challenge | macro | micro | analyse), `ni` (son nombre d'images), `g` (le graphique relié
    au compte : `{iso, k, cpt, f, sym, tz, n, net, t:['t0|t1|ent|sor|sens|qty|net|sec'], v}` — `v` = 1 : vérifiée ; il fait aussi son
    replay, voir « L'Instagram du trading »), `sd` (un sondage, 23 octobre 2026 : `{q, o:[deux à quatre réponses], fin}`), `pay` (`{id, f, c, v, d, n,
    cert}`), `chal` (`{id, f, c, d, t, se, v}`), `bil` (le bilan du mois, 30 octobre 2026 : `{m, vue, pay, n, cert, f, dep, net}`, seulement ce que le trader montre — voir « Le bilan du mois »), `ev` (une annonce ou une news : `{k, id, t, fr, j, h, pays, imp, pr, pc, v,
    th, gl, urg}`), `rp` (un repartage : `{pid, uid, pseudo, cat}`) ; refusés par les règles, ils partent dans une enveloppe
    au bout du texte (`cmEnvTexte`, après `SF_MARQUE`, lue par `cmEnv`) que **l'ancienne version lit sans se tromper** (elle
    prend ce qui suit la marque pour une séance) : avec une séance, la séance au premier niveau et le reste dans `_v2` ; sans
    séance, `~` puis `{v:2, …}`, qu'elle ne sait pas lire (le texte et l'image seulement, jamais une fausse séance) ; le
    `{v:2, …}` seul des premiers essais se relit. L'enveloppe tient en 1 900 caractères et le texte en garde au moins 400 : trop
    longue, elle laisse d'abord les derniers trades et les repères de la séance (`tr`, `mk`, qu'aucune publication ne montre),
    puis des trades du graphique (`g.n` et `g.net` restent ceux de toute la séance), puis des points de la courbe. Une séance
    publiée porte `s` **et** `g` (depuis le 18 octobre 2026). Les images en plus : `postImg/{pid}_2`, `_3`… (six
    au plus). Le vote d'un membre : `votes.<uid>` = `{l (like), n (sa note d'une séance, 1 à 5), r (repartagée), c (les commentaires
    qu'il a likés : leurs identifiants, 300 au plus), p (sa réponse à un sondage : son index)}` — un seul champ, écrit par `cmVoter` : la règle qui laisse liker une
    publication laisse liker un commentaire, aucune règle de plus. Un commentaire (`posts/{pid}/comments/{cid}`) =
    `{uid, pseudo, texte, cree, re}` — `re` = le commentaire du haut du fil auquel il répond (19 octobre 2026) ; si la règle des
    commentaires limite ses champs, y ajouter `re` : sinon la réponse part avec son enveloppe au bout du texte (`SF_MARQUE` puis
    `{"re":"…"}`, lue par `cmComLire` ; l'ancienne version montre le texte seul). Une publication et un commentaire qui taguent des
    traders portent `men` (leurs identifiants, dix au plus, 23 octobre 2026 ; voir « Taguer un trader »).
  - `mentions/{id}` — `{de, a, pid, cid, t ('post' | 'com'), ps, ex, cree}` : le mot laissé au trader tagué (@Pseudo) ; lu par
    `where('a','==', moi)`, effacé par lui (voir « Règle Firestore des mentions »).
  - `annuaire/{empreinte}` — `{uid, maj}` : l'empreinte SHA-256 de « minotor: » + le numéro au format international, seulement
    si le membre l'a lié dans Explorer (jamais le numéro) ; lue une à une, jamais listée.
  - `direct/{uid}` — le direct d'un trader qui l'a allumé (voir « En direct dans la Communauté ») : `{uid, p, deb, maj, del, sym,
    tr, pos, n, net?, fin}`, ses trades de la synchro déjà sortis depuis plus que le différé ; lu un à un, seulement par ses
    abonnés (acceptés, pour un profil privé).
  - `conversations/{a_b}` — les messages privés (19 octobre 2026, voir « La Communauté en plein écran ») : l'identifiant = les
    deux uid rangés et joints par `_` (`cmmCid`) ; `{membres:[a, b], cree, maj, dernier:{t, uid, cree, p, r}, lu:{uid: ms}, ok:{uid:
    true} (acceptée), masque:{uid: ms}, bloque:{uid: true}, ecrit:{uid: ms} (« écrit… »), noms:{uid: pseudo}}` — chacun n'écrit que
    **sa** clé de chaque carte ; `conversations/{a_b}/messages/{mid}` = `{uid, texte (1 000 caractères au plus), cree, p (une
    publication envoyée : {pid, uid, ps, ex, cat, img})}`, le like d'un message `aime.<uid>`. Lues par
    `where('membres','array-contains', moi)` (aucun index composé) et `orderBy('cree')` pour les messages.
  - Si les règles Firestore refusent un champ nouveau, le code **republie
    sans ce champ** (voir `socPublier` — position, puis les champs facultatifs —, `sfPublier`) : ne pas casser ce repli.

### Règle Firestore des clés secrètes du Pass (« passCles », à publier dans la console, 31 octobre 2026)

Sans elle, « Une clé secrète ? » dit « Les clés secrètes ne sont pas encore ouvertes. », le panneau d'admin le dit aussi, et rien
d'autre ne change. Dans `outils/tests/regles/firestore.rules` (bloc « // Pass : les clés secrètes », après le marché des traders) et ses 23
scénarios dans `regles/complet.mjs` (229 sur 229 dans l'émulateur v1.22.0 avec le marché, à l'intégration). Un membre doit s'inscrire dans `pris` — sa clé et
seulement elle, avec une heure (relecture du 31 octobre 2026 : avec `hasOnly`, un `pris` inchangé passait, et n'importe quel membre
comptait des usages sans s'inscrire jusqu'à épuiser la clé d'un live ; une chaîne d'un mégaoctet dans `pris` remplissait le
document).

```
match /passCles/{code} {
  allow get: if connecte();
  allow list, delete: if admin();
  allow create: if admin()
    && request.resource.data.keys().hasOnly(['r','max','n','fin','pris','cree','par','note'])
    && request.resource.data.n == 0 && request.resource.data.pris.size() == 0
    && request.resource.data.max is int && request.resource.data.max >= 1 && request.resource.data.max <= 10000
    && request.resource.data.fin is int;
  allow update: if admin() || (connecte() && !suspendu()
    && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['n','pris'])
    && resource.data.n < resource.data.max && request.resource.data.n == resource.data.n + 1
    && request.time.toMillis() < resource.data.fin
    && !(request.auth.uid in resource.data.pris)
    && request.resource.data.pris.diff(resource.data.pris).affectedKeys() == [request.auth.uid].toSet()
    && request.resource.data.pris[request.auth.uid] is int);
}
```

### Règle Firestore attendue pour les profils privés

```
match /prive/{uid} {
  allow write: if request.auth != null && request.auth.uid == uid;
  allow read: if request.auth != null && (request.auth.uid == uid
    || request.auth.uid in get(/databases/$(database)/documents/public/$(uid)).data.autorises);
}
```

### Règle Firestore de l'annuaire (« Trouver vos traders » par numéro, publiée le 18 octobre 2026)

Sans elle, la recherche par numéro et « Lier mon numéro » le disent (« la règle Firestore « annuaire » doit être publiée ») ;
le reste d'Explorer marche. Personne ne prend l'empreinte d'un autre (`update` seulement sur la sienne, 18 octobre 2026) : lier
un numéro déjà lié à un autre compte est refusé, et « Lier mon numéro » le dit (« Ce numéro est déjà lié à un autre compte
Minotor », `exTelLier` relit l'empreinte après le refus).

```
match /annuaire/{h} {
  allow get: if connecte();
  allow list: if false;
  allow create: if connecte() && request.resource.data.uid == request.auth.uid
    && request.resource.data.keys().hasOnly(['uid','maj']);
  allow update: if connecte() && resource.data.uid == request.auth.uid
    && request.resource.data.uid == request.auth.uid
    && request.resource.data.keys().hasOnly(['uid','maj']);
  allow delete: if connecte() && resource.data.uid == request.auth.uid;
}
```
Si la règle de `public/{uid}` limite ses champs, y ajouter `geo` (sinon le profil se republie sans la position).

### Règle Firestore des vocaux (publiée)

```
match /vocaux/{id} {
  allow read, delete: if connecte() && resource.data.uid == request.auth.uid;
  allow create, update: if connecte() && request.resource.data.uid == request.auth.uid;
}
```

### Règle Firestore du direct (« En direct dans la Communauté », publiée le 18 octobre 2026)

Sans elle, allumer le direct le dit tout de suite (une fenêtre, et la feuille « Modifier le profil ») et rien ne part ; le
reste de la Communauté marche. Un abonné lit le direct d'un trader qu'il suit (`suivis` de son propre `public/{uid}`, qu'un
profil privé publie aussi) ; un profil privé, seulement ses abonnés acceptés (`autorises`).
**Le fichier de règles complet publié le 18 octobre 2026** (celui de la console, ces deux règles comprises) a été passé dans
l'émulateur Firestore de Google (le jar `cloud-firestore-emulator` et `@firebase/rules-unit-testing`, installés hors du dépôt,
projet `demo-…`) : 32 scénarios, direct (le propriétaire écrit, un champ en trop refusé ; l'abonné lit, le non-abonné, un membre
sans profil et un visiteur non ; un profil privé : l'abonné accepté lit, les autres non ; lister refusé) et annuaire (lire une
empreinte, jamais lister ; lier et relier la sienne ; prendre celle d'un autre, écrire au nom d'un autre, un champ en trop,
effacer celle d'un autre : refusés). Pour arrêter l'émulateur, son numéro de processus (pas `pkill -f` : le motif tue le shell).

```
match /direct/{uid} {
  allow create, update: if connecte() && request.auth.uid == uid
    && request.resource.data.keys().hasOnly(['uid','p','deb','maj','del','sym','tr','pos','n','net','fin']);
  allow delete: if connecte() && request.auth.uid == uid;
  allow read: if connecte() && (request.auth.uid == uid
    || (uid in get(/databases/$(database)/documents/public/$(request.auth.uid)).data.get('suivis', [])
        && (get(/databases/$(database)/documents/public/$(uid)).data.get('prive', false) == false
            || request.auth.uid in get(/databases/$(database)/documents/public/$(uid)).data.get('autorises', []))));
}
```

### Règle Firestore des messages privés (« conversations », publiée le 19 octobre 2026)

Sans elle, la boîte le dit (« La messagerie n'est pas encore ouverte », `CMM.ko = 'regle'`) et rien ne part ; le reste de la
Communauté marche. Seuls les deux membres lisent une conversation et ses messages ; chacun n'écrit que sa clé (`lu`, `ok`,
`masque`, `bloque`, `ecrit`, `noms`) ; on n'écrit plus à qui nous a bloqué ; on ne retire que ses propres messages ; un like ne
touche que `aime.<soi>`. Passée dans l'émulateur Firestore de Google le 19 octobre 2026 (50 scénarios :
`outils/tests/regles/conversations.rules` et `conversations.mjs`, le jar et `@firebase/rules-unit-testing` installés hors du
dépôt). Les trois fonctions vont à côté de `connecte()`, le `match` avec les autres. **Le fichier complet de la console**
(les règles publiées jusque-là, recopiées par l'utilisateur le 19 octobre 2026, plus celles-ci) : `outils/tests/regles/firestore.rules`,
à copier tel quel ; passé dans l'émulateur par `outils/tests/regles/complet.mjs` (78 scénarios : les 50 des conversations et 28
sur les règles d'avant, inchangées — la comparaison avec le fichier de la console ne montre que les deux ajouts ; depuis le 23 octobre
2026, 96 avec les 18 des mentions et du Pass publié : voir « Règle Firestore des mentions » ; depuis le 25 octobre 2026, 131
avec les 35 de la suspension d'un membre : voir « Règle Firestore de la suspension d'un membre »). Une règle à
venir s'ajoute à ce fichier, et ce test avec elle :

```
function convChamps(d) {
  return d.keys().hasOnly(['membres','cree','maj','dernier','lu','ok','masque','bloque','ecrit','noms']);
}
function convSeul(m) {
  return request.resource.data.get(m, {}).keys().hasOnly([request.auth.uid]);
}
function convMienne(m) {
  return request.resource.data.get(m, {}).diff(resource.data.get(m, {})).affectedKeys().hasOnly([request.auth.uid]);
}
match /conversations/{cid} {
  allow get: if connecte() && ((resource == null && request.auth.uid in cid.split('_'))
    || (resource != null && request.auth.uid in resource.data.membres));
  allow list: if connecte() && request.auth.uid in resource.data.membres;
  allow create: if connecte()
    && request.resource.data.membres is list && request.resource.data.membres.size() == 2
    && request.auth.uid in request.resource.data.membres
    && request.resource.data.membres[0] < request.resource.data.membres[1]
    && cid == request.resource.data.membres[0] + '_' + request.resource.data.membres[1]
    && convChamps(request.resource.data)
    && convSeul('lu') && convSeul('ok') && convSeul('masque') && convSeul('bloque') && convSeul('ecrit')
    && request.resource.data.dernier.uid == request.auth.uid;
  allow update: if connecte() && request.auth.uid in resource.data.membres
    && request.resource.data.membres == resource.data.membres
    && request.resource.data.cree == resource.data.cree
    && convChamps(request.resource.data)
    && convMienne('lu') && convMienne('ok') && convMienne('masque') && convMienne('bloque') && convMienne('ecrit') && convMienne('noms')
    && (request.resource.data.get('dernier', null) == resource.data.get('dernier', null)
      || (request.resource.data.dernier.uid == request.auth.uid
        && !resource.data.get('bloque', {}).keys().hasAny(resource.data.membres.removeAll([request.auth.uid]))));
  allow delete: if false;

  match /messages/{mid} {
    function conv() { return get(/databases/$(database)/documents/conversations/$(cid)).data; }
    allow read: if connecte() && request.auth.uid in conv().membres;
    allow create: if connecte() && request.resource.data.uid == request.auth.uid
      && request.auth.uid in conv().membres
      && !conv().get('bloque', {}).keys().hasAny(conv().membres.removeAll([request.auth.uid]))
      && request.resource.data.keys().hasOnly(['uid','texte','cree','p'])
      && request.resource.data.texte is string && request.resource.data.texte.size() <= 1000;
    allow update: if connecte() && request.auth.uid in conv().membres
      && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['aime'])
      && request.resource.data.get('aime', {}).diff(resource.data.get('aime', {})).affectedKeys().hasOnly([request.auth.uid]);
    allow delete: if connecte() && resource.data.uid == request.auth.uid;
  }
}
```

### Règles Firestore du marché des traders (« marche », « marcheOffres », à publier, 31 octobre 2026)

Sans elles, le marché le dit (« Le marché des traders n'est pas encore ouvert », `PSM.ko = 'regle'`), une mise en vente rend
l'objet tout de suite, et la vitrine des dieux comme tout le reste du Pass marchent. Ce qu'elles garantissent : une annonce se crée
au nom de son vendeur, ouverte, au prix entier de 10 à 100 000, pour 8 jours au plus, ses dix champs seulement ; elle se vend une
fois (un autre que le vendeur, pas suspendu, avant `exp`, au prix affiché ou, réservée, à celui de l'offre acceptée pour son seul
auteur) ; chacun dit seulement son propre règlement (`ra` l'acheteur, `rv` le vendeur) ; le vendeur la retire tant qu'elle est
ouverte ; elle s'efface retirée, ou réglée des deux côtés (ou par un admin) ; personne ne change un prix. Une offre : moins que le prix
d'une annonce ouverte d'un autre, lue par ses deux traders seulement ; le vendeur l'accepte (avec la réservation de l'annonce, dans la
même écriture : `getAfter`) ou la refuse ; l'auteur la retire. Le texte est dans `outils/tests/regles/firestore.rules` (bloc « Pass :
le marché des traders », après les conversations), passé dans l'émulateur par `complet.mjs` : 229 scénarios (75 pour le marché, 23
pour les clés secrètes), à l'intégration du Pass.
