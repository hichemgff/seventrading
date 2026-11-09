---
paths:
  - "outils/communaute/pass-art*"
  - "outils/communaute/pass-3d.js"
  - "pass-art/**"
  - "outils/tests/passart.mjs"
---
# Le Minotor Pass : le trading et la culture illustrés (partie 2 de la direction artistique, 9 novembre 2026)

Suite de la note `communaute-pass-art` (mêmes chemins ; le style, le pipeline `pass-art.py`, les licences et les tests y sont). Demande de
l'utilisateur : « pour les cartes du Codex, il faut mettre des visuels pour les cartes trading et culture, il y en a qui ont seulement un
symbole ; récupère sur internet tout ce dont tu as besoin et fais-moi quelque chose d'incroyable ». Trois chantiers en parallèle, réunis
le même jour : les légendes (7 → 45 sur 53), les événements (15 → 93 sur 108), la culture (0 → 64 sur 64). **`pass-art.py` lit trois
notices de la Library of Congress** selon la clé de l'entrée — `loc` (légendes : `loc()`, l'original TIFF avec `tif`), `lccn` (événements :
`loc_pp()` et `loc_image()`), `oid` (culture : `loc_c()`) — **et deux de la NASA** — `nasa` (événements : `nasa()`, refusée si un partenaire
est nommé) et `oid` (culture : `nasa_c()`) ; toutes n'acceptent que « No known restrictions » ou le domaine public.

## Les légendes du trading (9 novembre 2026)

Demande de l'utilisateur : « pour les cartes du Codex, il faut mettre des visuels pour les cartes trading et culture… fais-moi quelque
chose d'incroyable ». **38 cartes de plus (7 → 45 sur 53)**. Une personne vivante n'a jamais sa photo : à sa place, **le lieu, l'objet
ou l'époque de sa légende**, et une légende qui dit ce que montre l'image. Une nouvelle source, **la Library of Congress** (`source:
"loc"`, `loc` = le numéro LCCN ; `loc()` de `pass-art.py` n'accepte que « No known restrictions on publication » lu sur la notice, ou la
phrase « free to use and reuse » de la division des cartes ; l'image de service de 1 024 px, ou l'original TIFF avec `tif` pour un
recadrage serré — une moitié de stéréographie), `court` « Library of Congress » ; les crédits de Mon profil la nomment.
- **Le lieu** : la Banque d'Angleterre (Soros, 1901 ; Druckenmiller, 1897), le parquet du CBOT photographié par Stanley Kubrick pour
  Look en 1949 (Dennis, Steidlmayer devant le tableau des cours, Donchian — l'année de son fonds), le CBOT en séance (Eckhardt, vers 1905 ;
  Raschke, vers 1900), le CBOT Building (Sandor), la Bourse du coton de New York (Paul Tudor Jones, 1884), la Bourse de Paris en 1900
  (Bachelier), Broad Street et Wall Street en 1892 (Dow), Omaha à vol d'oiseau, 1868 (Buffett), l'inauguration du siège de la Fed en
  1937 (Greenspan), le parquet du NYSE vers 1980 (Schwager), le poste central des téléscripteurs du NYSE, 1922 (Fama), Osaka (Nison),
  des lotissements vus du ciel de Carol M. Highsmith (Burry, Paulson).
- **L'objet** : un téléscripteur de 1926 (Wyckoff), les ordinateurs d'IBM en 1969 (Seykota), un dé romain (Douglas), l'as de pique
  (Thorp), une amphore panathénaïque — le prix d'une course (Williams), un panier d'œufs (Markowitz), un globe de 1828 (Templeton), le
  Penseur de Rodin (Dalio), un masque de théâtre (Satoshi), Daikoku sur une balle de riz (Homma), un navire de la VOC de Hollar (de la
  Vega), un tigre de Barye (Robertson), le cygne noir d'Allen & Ginter (Taleb), la tortue de Hokusai (les Turtles), « le Chat favori » de
  Currier (Gill, « Roaring Kitty »), Europe et le taureau en porcelaine (Draghi, la figure des billets en euros), la médaille de Nelson,
  vainqueur du Nil sur le Vanguard (Bogle), Magellan (Lynch, le fonds Magellan), le monde d'Ortelius (Rogers), l'Arithmétique de
  Sadeler (Simons).
- **Restent en médaille** (rien de libre qui les raconte sans tricher) : Munger, Wilder, Bollinger, Appel, Lane (des indicateurs),
  Melamed (aucune image libre du CME), Black-Scholes-Merton (une formule), Kahneman (sa seule photo libre le montre avec un vivant).
- Les photographies de foule (Kubrick, 1949) gardent des inconnus, jamais la personne de la carte. Commons refusait tout (429) ce jour-là :
  tout vient du Met et de la Library of Congress.
- **Le poids** : `index.html` +5,9 Ko (17 276 779 → 17 282 678 octets : le registre court, les crédits) ; `pass-art/` +3,0 Mo (76
  fichiers webp, 3 056 598 octets) et `registre.json` +30 Ko.

## Les grands événements des marchés (9 novembre 2026)

Demande de l'utilisateur : « pour les cartes du Codex, il faut mettre des visuels pour les cartes trading et culture, il y en a qui ont
seulement un symbole… fais-moi quelque chose d'incroyable » (trois chantiers en parallèle : les légendes, les événements, la culture).
**78 cartes de plus** (15 → 93 sur 108), dans le même traitement, chacune légendée telle qu'elle est :
- **Deux sources de plus dans `pass-art.py`** : `loc` (la notice `/pictures/item/<lccn>/?fo=json`, repli sur `/item/` ; seulement « No known
  restrictions » ou le domaine public — « Rights status not evaluated », « Publication may be restricted » refusés ; une notice « pas
  numérisée » est écartée ; l'image : la grande de 1 024 px, `loc_image`) et `nasa` (images-api.nasa.gov ; refusée si un partenaire est
  nommé — ESA, JAXA, une agence —, comme une vue de l'Europe créditée à la JAXA). Commons (« Public domain » ou CC0) et le Met restent.
- **Les anciens** : gravures, lithographies et photos du domaine public (le Merchants' Exchange de 1837, Wall Street et Broad Street de
  Detroit Publishing, Underwood et Keystone, l'eau-forte de Pennell, les téléscripteurs de 1922, la Bonus Army de 1932, la banque fermée
  de 1933, Steagall, la SEC en 1938, la façade de Rizzuto en 1952) ; **des pièces du Met** (le souverain de George III pour la livre qui
  quitte l'or, le double aigle de Saint-Gaudens pour Nixon, le thaler de Marie-Thérèse pour l'argent, le ducat de Berne pour la BNS, un
  billet gravé par Durand pour les futures sur devises) ; des photochromes (la Banque d'Angleterre, Westminster, le Kremlin, Zurich).
- **Les récents** : les bâtiments (le Trésor, le Capitole, la Fed et sa salle du conseil — photos du Federal Reserve Board —, Fannie
  Mae, le stade d'Enron, Lehman à Montgomery, le 70 Pine Street d'AIG, Amazon, Google, Apple — Carol M. Highsmith, qui a versé ses
  photos dans le domaine public), le coronavirus du CDC, la carte du nickel de la CIA (1947), Koizumi Kishio (la Bourse de Kabutochō,
  1937), la Bourse d'Amsterdam deux jours après le lundi noir (Anefo, CC0) ; **les villes la nuit vues de la Station spatiale**
  (Chicago pour le CME, Tokyo, Shanghai, Bangkok, l'Europe ; la baie de San Francisco, les Bahamas) — un réglage `gamma` 0,75 à 0,8 les
  éclaircit. **Jamais une personne vivante** : des foules anonymes et lointaines seulement ; Madoff (mort en 2021) par sa photo
  d'identité judiciaire du département de la Justice.
- **Restent en médaille** (aucune image libre ne raconte la carte sans logo ni personne vivante) : le Nasdaq en 1971 et le Nasdaq-100,
  Microsoft, Facebook, le Flash Crash (le témoin du test), Knight Capital, le Volmageddon, GameStop, Archegos, Bear Stearns, MF Global,
  LTCM (aucune photo libre de la Fed de New York), le premier bloc de Bitcoin et le Pizza Day, le carry trade du yen (la Banque du Japon
  de la LoC n'est identifiée qu'avec un « ? »).
- **L'outil** : les entrées s'écrivent à la fin de `pass-art-oeuvres.json` ; un recadrage 3:4 se pense en (centre, hauteur), changé en
  `crop` d'après la taille de l'image.

**La culture illustrée (9 novembre 2026)** — les 64 cartes « Mèmes et expressions » (30), « Films et séries » (14) et « Livres » (20),
toutes en œuvre, aucune médaille. **Deux sources de plus dans `pass-art.py`** (pour ne pas marteler Commons, trois chantiers à la fois) :
`source: "loc"` (`oid` = le numéro de la notice de loc.gov/pictures ; **seulement « No known restrictions » ou le domaine public lus sur la
notice** — « Rights status not evaluated » est refusé, même pour une carte postale de 1905 ; le TIFF maître jusqu'à 60 Mo, sinon la plus
grande image ; la notice arrive sous deux formats, l'ancien `resources[].larger` et le récent `resources[].files`) et `source: "nasa"`
(`oid` = le `nasa_id` d'images.nasa.gov, œuvre du gouvernement des États-Unis ; `~large`, sinon `~orig`). Le choix, carte par carte :
- **une expression, sa scène** : la Lune d'Apollo 11 (*to the moon*), la Saturn V qui s'élève (*stonks*), le creux de la Grande Vague
  d'Hokusai (*buy the dip*), un poignard la lame en bas (*le couteau qui tombe*), une bague de diamants, l'étude de mains de Jacob de Wit
  (*paper hands*), un navire qui tient dans la tempête (della Bella, *HODL*), l'incendie de Chicago de Currier & Ives (*this is fine*), la
  salle de jeu du Libertin de Hogarth (*revenge trading*), l'Empire State Express (*FOMO*), la ruée sur une banque (*FUD*), la roulette
  de Monte-Carlo (*YOLO*), les singes blottis de Kyōsai (*apes*), un coq de bronze (*tendies*), l'homme au sac de Nicoletto da Modena
  (*bagholder*), un chat de bronze égyptien (*dead cat bounce*), le voilier Resolute (*the trend*), la Réserve fédérale (*don't fight the
  Fed*), un homme qui taille un arbre (Hornick, *cut your losses*), des crieurs de journaux de Lewis Hine (*sell the news*), le père Noël
  de Nast (1881), les Moissonneurs de Bruegel (*sell in May*), les escaliers des Prisons de Piranèse, un cochon (*pigs*), les Joueurs
  d'échecs de Liberale da Verona (*plan the trade*), le Sommeil de la raison de Goya (*le marché irrationnel*), la Frayeur d'après Le Brun
  (*wojak*), une balance de marchand (*priced in*), une chasse au cerf de Stradanus (*la chasse aux stops*), la presse à billets du
  Bureau of Engraving and Printing (*brrr*) ;
- **un film ou une série, son décor ou son sujet** : Wall Street et Trinity Church, une orangeraie de Floride (*Un fauteuil pour deux*),
  New York et Chicago la nuit vus de l'ISS (*Margin Call*, *Flash Boys*), les maisons de Greenbelt (*The Big Short*), un loup en netsuke,
  le port de Singapour (*Rogue Trader*), des opératrices au téléphone de la Bourse (*Boiler Room*), un assaut d'escrime d'Eakins
  (*Billions*), la Banque d'Angleterre (*Industry*), une foule dans Wall Street (*Dumb Money*), Broad Street et la Bourse (*Inside Job*), un
  pylône du barrage de Boulder (*Enron*), le parquet de 1907 photographié en cachette (*Trader*), le Trésor (*Too Big to Fail*) ;
- **un livre, son sujet ou son époque** : « The Tapeworm » (1907, le ruban du téléscripteur, *Reminiscences* — la seule « édition de
  1923 » de Commons est un exemplaire de bibliothèque à ex-libris, écarté), le Faust de Rembrandt (*Market Wizards*), Melencolia I
  (*Trading in the Zone*), un mousquetaire de Gheyn (*The Disciplined Trader*), l'Orfèvre de Petrus Christus (*L'Investisseur
  intelligent*), la bibliothèque de Columbia (*Security Analysis*), Broad Street en 1892 (*A Random Walk*), une main de poker (*Liar's
  Poker*), l'Icare de Goltzius (*When Genius Failed*), le frontispice de l'édition illustrée de 1852 de Mackay (Commons : 1852, pas 1841),
  l'Alchimiste d'après Bruegel, un cygne noir (Allen & Ginter, 1889), des dés, le Saint Jérôme de Dürer (*Principles*), une épicerie de
  1937 (*One Up*), une tortue en netsuke (*Way of the Turtle*), la Geometria de Beham (*The Man Who Solved the Market*), le graphique de
  Playfair (1786, *l'analyse technique*), les Gros poissons de Bruegel (*Barbarians at the Gate*).
Sources : le Met 33, la LoC 24, la NASA 4, Commons 3 (Nast, Playfair, Mackay). Les traitements : une photographie jamais inversée (`vig`
0,75, `haut` pour un ciel) ; un burin ou une eau-forte modelés en clé basse (`gamma` 1,5, `lo` 3) ; le trait d'or (`inv`) seulement pour
un dessin au trait (le graphique de Playfair, « The Tapeworm ») — sur une gravure modelée (de Gheyn, la Frayeur, les mains), l'inversion
faisait un négatif, et le papier effacé (`fond` auto) des taches : écartés. Un objet (le cochon, le coq, le chat, les dés, la bague, le
poignard, la balance, les netsukes) : le fond du musée effacé. `PSA_FAM_EMB` inchangé (stonks, wallstreet, reminiscences).

