#!/usr/bin/env python3
"""Le panel de testeurs de Minotor Trading (skill minotor-testeurs). Bibliothèque standard, sans réseau.

Des traders simulés (des sous-agents) se baladent dans le vrai Minotor, ouvert dans la salle de test
(outils/tests/testeurs-salle.mjs) sur le compte d'un trader de démonstration, font des tâches et répondent à un
questionnaire. Cet outil tient les comptes : il distribue les profils, écrit les consignes, range les réponses et
dépouille le tout avec les journaux de la salle.

    python3 testeurs.py init [--n 12] [--seed 7]        # distribue les profils (dans founder/testeurs/)
    python3 testeurs.py briefs [--vague 6]              # une consigne par testeur qui n'a pas encore répondu
    python3 testeurs.py check                           # les réponses manquantes ou mal formées
    python3 testeurs.py save P003 < reponse.txt         # range la réponse qu'un testeur a rendue
    python3 testeurs.py tally                           # resultats.md et resultats.json
    python3 testeurs.py status

L'outil n'invente jamais une réponse : chaque nombre de resultats.md vient des journaux de la salle (ce que les
testeurs ont fait) ou des réponses qu'ils ont rendues (ce qu'ils en disent). Des testeurs simulés trouvent vite ce
qui est flou ou difficile à trouver ; ils ne remplacent pas de vrais traders.
"""

import argparse
import json
import os
import random
import re
import statistics
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
FREQ = ["jour", "semaine", "mois", "jamais"]
A_VOIR = ["challenges", "finances", "live", "equation", "trading", "discipline", "stats", "calendrier", "objectifs",
          "empire", "compta", "mois", "coffre", "comparateur", "cycles", "dico", "communaute"]
PAR_TESTEUR = 4          # tâches par testeur
VAGUE = 6


class Erreur(Exception):
    pass


def _lire(p):
    with open(p, encoding="utf-8") as fh:
        return json.load(fh)


def _ecrire(p, o):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as fh:
        json.dump(o, fh, ensure_ascii=False, indent=1)


def _chemin(d, *a):
    return os.path.join(d, *a)


def catalogue():
    return {"taches": _lire(_chemin(HERE, "taches.json")), "sections": _lire(_chemin(HERE, "sections.json"))}


# ── la distribution ─────────────────────────────────────────────────────────────────────────────────────────────
def _quota(items, n, key="share"):
    """Répartit n entre les éléments selon leur part, exactement (plus forts restes)."""
    total = sum(float(it.get(key, 1)) for it in items) or 1.0
    brut = [n * float(it.get(key, 1)) / total for it in items]
    nb = [int(b) for b in brut]
    ordre = sorted(range(len(items)), key=lambda i: brut[i] - nb[i], reverse=True)
    for i in ordre[: n - sum(nb)]:
        nb[i] += 1
    return nb


def _tirer(items, n, rng):
    out = []
    for it, k in zip(items, _quota(items, n)):
        out += [it] * k
    rng.shuffle(out)
    return out


def distribuer(traders, n, seed):
    if n < 1:
        raise Erreur("il faut au moins un testeur")
    for s in traders.get("segments", []):
        if "nom" not in s or "age" not in s:
            raise Erreur("chaque segment a besoin d'un nom et d'un âge [min, max]")
    rng = random.Random(seed)
    cat = catalogue()
    ids_t = [t["id"] for t in cat["taches"]]
    segs, apps, outils = _tirer(traders["segments"], n, rng), _tirer(traders["appareils"], n, rng), _tirer(traders["outils"], n, rng)
    prenoms = list(traders["prenoms"])
    rng.shuffle(prenoms)
    a_voir = list(A_VOIR)
    rng.shuffle(a_voir)
    cartes = []
    for i in range(n):
        s = segs[i]
        taches = [ids_t[(i + 2 * j) % len(ids_t)] for j in range(min(PAR_TESTEUR, len(ids_t)))]
        rng.shuffle(taches)
        cartes.append({
            "id": "P%03d" % (i + 1),
            "prenom": prenoms[i % len(prenoms)] + ("" if i < len(prenoms) else " " + str(i // len(prenoms) + 1)),
            "age": rng.randint(int(s["age"][0]), int(s["age"][1])),
            "segment": s["nom"], "experience": s["experience"], "comptes": s["comptes"], "jargon": s["jargon"],
            "attente": s["attente"], "appareil": apps[i]["nom"], "outil": outils[i]["nom"],
            "plateforme": rng.choice(traders["plateformes"]),
            "firmes": rng.sample(traders["firmes"], 2 + (i % 2)),
            "doute": rng.choice(traders["doutes"]), "habitude": rng.choice(traders["habitudes"]),
            "taches": taches,
            "a_voir": [a_voir[(2 * i) % len(a_voir)], a_voir[(2 * i + 1) % len(a_voir)]],
        })
    return cartes


# ── les consignes ───────────────────────────────────────────────────────────────────────────────────────────────
BRIEF = """# {id} · Tu es {prenom} et tu testes Minotor Trading

Tu joues un vrai trader qui découvre une application. Ton avis honnête vaut de l'or : un « je ne comprends pas »
aide plus qu'un compliment. Tout ce que tu dis doit venir de ce que tu as vu à l'écran.

## Qui tu es
- {prenom}, {age} ans. {segment} : {experience}, {comptes}.
- Tes prop firms : {firmes}. Tu trades sur {plateforme}.
- Aujourd'hui, tu suis tes comptes avec {outil}.
- Tu utilises Minotor sur ton **{appareil}**.
- Ton vocabulaire : {jargon}.
- Une habitude : {habitude}. Ce que tu attends d’un outil : {attente}.
- Ton doute en arrivant : {doute}

## La situation
Un ami t'a montré Minotor Trading, une application web pour suivre ses comptes de prop firms. On t'ouvre le compte
de démonstration de Thomas (pseudo ThomasNQ), un trader de prop firms : ses comptes, ses séances, ses payouts. Les
chiffres sont fictifs ; fais comme si c'étaient tes comptes. Tu n'as jamais vu Minotor.

## Comment tu te déplaces
Une seule commande (outil Bash), toujours lancée depuis la racine du dépôt :

    node outils/tests/testeurs-nav.mjs {id} <commande>

- `ouvrir {appareil}` : ouvre Minotor (une seule fois, au tout début)
- `regarder` : décrit l'écran actuel
- `clic 12` ou `clic "Statistiques"` : clique sur l'élément n°12, ou sur celui qui porte ce texte
- `survoler 12` : passe la souris dessus (pour lire une bulle d'aide)
- `ecrire 12 350` : écrit « 350 » dans le champ n°12
- `touche Entrée` (ou `Échap`, `Tab`, `Espace`, `Haut`, `Bas`, `Gauche`, `Droite`)
- `defiler` (vers le bas), `defiler haut`, `defiler debut` ; `defiler menu` et `defiler menu haut` pour le menu de gauche
- `fichier releve-du-jour.csv` : choisit ce fichier quand une fenêtre de choix de fichier s'est ouverte
- `tache T2 debut`, puis `tache T2 fin <ta réponse>`
- `bilan` : la liste des sections que tu as ouvertes, avec leur identifiant
- `fermer` : à la toute fin

Chaque commande te répond : l'écran où tu es, le texte qu'on y lit, les éléments numérotés (les numéros changent
après chaque geste) et le chemin d'une capture. **À chaque nouvel écran, regarde la capture avec l'outil Read**,
comme un vrai utilisateur regarde son écran : ton avis porte aussi sur ce que tu vois (la clarté, la mise en page).
{tel}
**Interdit** : ne lis aucun fichier du dépôt (ni index.html, ni outils/, ni CLAUDE.md, ni .claude/, ni founder/),
ne cherche rien dans le code : tu es un trader, pas un développeur. Tu n'utilises que la commande ci-dessus, l'outil
Read sur les captures qu'elle te donne, et c'est tout.

## 1. La découverte (une dizaine de gestes)
`ouvrir {appareil}`, puis balade-toi comme la première fois que tu ouvres une application : ce qui t'attire, ce qui
t'intrigue. Retiens ce que tu comprends et ce qui te perd.

## 2. Deux sections à découvrir
Va voir ces deux sections (trois ou quatre gestes chacune : ouvre-la, regarde, fais défiler) :
{a_voir}

## 3. Les tâches
Pour chacune : `tache <T> debut` (tu reviens à l'accueil), fais ce que demande la consigne en 15 gestes au plus,
puis `tache <T> fin <ta réponse en une ligne>`. Si tu n'y arrives pas : `tache <T> fin abandon : <pourquoi>`.
Ne cherche pas à être rapide : fais comme tu ferais vraiment.
{taches}

## 4. Le questionnaire
Lance `bilan`, puis `fermer`. Ensuite, ton **message final** est uniquement l'objet JSON ci-dessous (pas de texte
autour, pas de bloc de code), rempli avec honnêteté, en français, avec tes propres mots :

{gabarit}

- `sections` : une entrée pour **chaque section que `bilan` a listée** (même vue rapidement), avec son identifiant ;
  `clarte` et `utilite` de 1 (perdu, inutile) à 5 (limpide, indispensable) pour toi ; `frequence` : jour, semaine,
  mois ou jamais ; `perdu` : ce qui t'a perdu, ou un mot que tu n'as pas compris (vide si rien).
- `taches` : une entrée par tâche ({ids_taches}) ; `facile` de 1 (impossible) à 5 (évident).
- `top3`, `moins_utile` : des identifiants de sections que tu as ouvertes.
- `recommande` : de 0 à 10, la note que tu donnerais pour recommander Minotor à un ami trader.
"""

GABARIT = {
    "id": "{id}",
    "premiere_impression": "ce que tu as pensé en ouvrant l'application, en deux phrases",
    "taches": {"T?": {"facile": 3, "commentaire": "ce qui t'a aidé ou bloqué"}},
    "sections": {"<identifiant>": {"comprend": "à quoi sert cette section, en tes mots", "clarte": 3, "utilite": 3,
                                    "frequence": "semaine", "perdu": "", "manque": "ce qui te manque ici (vide si rien)"}},
    "pas_ouvertes": "pourquoi tu n'as pas ouvert les autres sections du menu (leurs noms te parlaient-ils ?)",
    "mots_flous": ["les mots ou libellés que tu n'as pas compris"],
    "top3": ["<identifiant>", "<identifiant>", "<identifiant>"],
    "moins_utile": "<identifiant>",
    "remplace": "ce que Minotor remplacerait chez toi (ou rien)",
    "frein": "ce qui t'empêcherait de l'utiliser",
    "manque": "ce qui manque le plus à Minotor",
    "recommande": 5,
    "mot_de_la_fin": "ta phrase honnête sur Minotor",
}

TEL = ("Sur téléphone, le menu est caché derrière le bouton ☰ en haut à gauche ; « clic » touche l'écran du doigt.")


def brief(c, cat):
    T = {t["id"]: t for t in cat["taches"]}
    S = {s["id"]: s for s in cat["sections"]}
    taches = "\n".join("- **%s · %s** : %s (ta réponse : %s)" % (i, T[i]["nom"], T[i]["consigne"], T[i]["reponse"]) for i in c["taches"])
    a_voir = "\n".join("- %s (dans le menu)" % S[s]["nom"].split(" › ")[-1] for s in c["a_voir"])
    g = json.loads(json.dumps(GABARIT).replace("{id}", c["id"]))
    g["taches"] = {i: {"facile": 3, "commentaire": "ce qui t'a aidé ou bloqué"} for i in c["taches"]}
    return BRIEF.format(gabarit=json.dumps(g, ensure_ascii=False, indent=1), taches=taches, a_voir=a_voir,
                        tel=TEL if c["appareil"].startswith("t") else "", ids_taches=", ".join(c["taches"]),
                        firmes=", ".join(c["firmes"]), **{k: v for k, v in c.items() if k not in ("firmes", "taches", "a_voir")})


# ── les réponses ────────────────────────────────────────────────────────────────────────────────────────────────
def extraire(texte):
    """L'objet JSON d'une réponse rendue en texte (avec ou sans bloc de code autour)."""
    t = texte.strip()
    t = re.sub(r"^```(?:json)?\s*|\s*```$", "", t)
    a, b = t.find("{"), t.rfind("}")
    if a < 0 or b <= a:
        raise Erreur("pas d'objet JSON dans la réponse")
    try:
        return json.loads(t[a:b + 1])
    except json.JSONDecodeError as e:
        raise Erreur("JSON illisible : %s" % e)


def valider(r, carte, ids_sections):
    pb = []
    if r.get("id") != carte["id"]:
        pb.append("id %r au lieu de %r" % (r.get("id"), carte["id"]))
    T = r.get("taches")
    if not isinstance(T, dict):
        pb.append("taches manquantes")
    else:
        for t in carte["taches"]:
            x = T.get(t)
            if not isinstance(x, dict) or not isinstance(x.get("facile"), int) or not 1 <= x["facile"] <= 5:
                pb.append("tâche %s : facile (1 à 5) manquant" % t)
    S = r.get("sections")
    if not isinstance(S, dict) or not S:
        pb.append("sections manquantes")
    else:
        for k, x in S.items():
            if k not in ids_sections:
                pb.append("section inconnue %r" % k)
                continue
            if not isinstance(x, dict):
                pb.append("section %s mal formée" % k)
                continue
            for f in ("clarte", "utilite"):
                if not isinstance(x.get(f), int) or not 1 <= x[f] <= 5:
                    pb.append("section %s : %s (1 à 5)" % (k, f))
            if x.get("frequence") not in FREQ:
                pb.append("section %s : frequence parmi %s" % (k, ", ".join(FREQ)))
    if not isinstance(r.get("recommande"), int) or not 0 <= r["recommande"] <= 10:
        pb.append("recommande (0 à 10)")
    for k in r.get("top3") or []:
        if k not in ids_sections:
            pb.append("top3 : section inconnue %r" % k)
    return pb


# ── les journaux de la salle ────────────────────────────────────────────────────────────────────────────────────
def journal(d, pid):
    p = _chemin(d, "journaux", pid + ".jsonl")
    if not os.path.exists(p):
        return []
    out = []
    with open(p, encoding="utf-8") as fh:
        for l in fh:
            l = l.strip()
            if l:
                try:
                    out.append(json.loads(l))
                except json.JSONDecodeError:
                    pass
    return out


def _moy(L):
    return round(statistics.mean(L), 2) if L else None


def _med(L):
    return statistics.median(L) if L else None


def depouiller(d):
    cartes = _lire(_chemin(d, "personas.json"))
    cat = catalogue()
    S = {s["id"]: s for s in cat["sections"]}
    T = {t["id"]: t for t in cat["taches"]}
    reps = {}
    for c in cartes:
        p = _chemin(d, "reponses", c["id"] + ".json")
        if os.path.exists(p):
            r = _lire(p)
            if not valider(r, c, S):
                reps[c["id"]] = r
    J = {c["id"]: journal(d, c["id"]) for c in cartes}
    if not reps and not any(J.values()):
        raise Erreur("ni réponse ni journal : lance d'abord les testeurs")
    # Ce qu'ils ont fait.
    nav = {}
    premiers, explo = {}, {}
    impose = {c["id"]: set(c.get("a_voir") or []) for c in cartes}
    for pid, L in J.items():
        vus, debut_tache = set(), False
        prec = None
        for x in L:
            if x.get("type") == "tache-debut":
                debut_tache = True
            if x.get("type") == "vue" and x.get("section"):
                s = x["section"]
                n = nav.setdefault(s, {"testeurs": set(), "ecrans": 0, "sans_effet": 0, "explo": set()})
                n["testeurs"].add(pid)
                n["ecrans"] += 1
                # D'eux-mêmes : avant les tâches, hors des deux sections imposées par la consigne.
                if not debut_tache and s not in impose.get(pid, ()):
                    n["explo"].add(pid)
                    if s != "accueil" and pid not in premiers:
                        premiers[pid] = s
                prec = s
            if x.get("type") == "sans-effet" and prec and x.get("cmd") not in ("tache", "defiler") and "fichier" not in str(x.get("cible", "")).lower():
                nav.setdefault(prec, {"testeurs": set(), "ecrans": 0, "sans_effet": 0, "explo": set()})["sans_effet"] += 1
    taches = {}
    for c in cartes:
        for x in J[c["id"]]:
            if x.get("type") == "tache-fin":
                t = taches.setdefault(x["id"], [])
                t.append({"testeur": c["id"], "segment": c["segment"], "appareil": c["appareil"], "ok": x.get("ok"),
                          "gestes": x.get("gestes"), "duree": x.get("duree"), "reponse": x.get("reponse"),
                          "detail": x.get("detail"), "attendu": x.get("attendu"), "sections": x.get("sections") or [],
                          "facile": ((reps.get(c["id"]) or {}).get("taches") or {}).get(x["id"], {}).get("facile"),
                          "commentaire": ((reps.get(c["id"]) or {}).get("taches") or {}).get(x["id"], {}).get("commentaire")})
    # Ce qu'ils en disent.
    avis = {}
    for pid, r in reps.items():
        for k, x in r["sections"].items():
            a = avis.setdefault(k, [])
            a.append(dict(x, testeur=pid))
    top, moins, flous = {}, {}, {}
    for r in reps.values():
        for k in (r.get("top3") or [])[:3]:
            top[k] = top.get(k, 0) + 1
        m = r.get("moins_utile")
        if m:
            moins[m] = moins.get(m, 0) + 1
        for w in r.get("mots_flous") or []:
            w = str(w).strip().strip("«»\"' ").lower()
            if w:
                flous[w] = flous.get(w, 0) + 1
    notes = [r["recommande"] for r in reps.values()]
    nps = round(100 * (sum(1 for x in notes if x >= 9) - sum(1 for x in notes if x <= 6)) / len(notes)) if notes else None
    sections = []
    for k in sorted(set(nav) | set(avis), key=lambda k: list(S).index(k) if k in S else 99):
        a = avis.get(k, [])
        n = nav.get(k, {"testeurs": set(), "ecrans": 0, "sans_effet": 0, "explo": set()})
        f = {q: sum(1 for x in a if x.get("frequence") == q) for q in FREQ}
        sections.append({"id": k, "nom": S[k]["nom"] if k in S else k,
                         "visiteurs": len(n["testeurs"]), "spontanes": len(n["explo"]), "ecrans": n["ecrans"], "sans_effet": n["sans_effet"],
                         "avis": len(a), "clarte": _moy([x["clarte"] for x in a]), "utilite": _moy([x["utilite"] for x in a]),
                         "frequence": f, "regulier": round(100 * (f["jour"] + f["semaine"]) / len(a)) if a else None,
                         "top3": top.get(k, 0), "moins_utile": moins.get(k, 0),
                         "perdu": [(x["testeur"], x.get("perdu")) for x in a if x.get("perdu")],
                         "manque": [(x["testeur"], x.get("manque")) for x in a if x.get("manque")],
                         "comprend": [(x["testeur"], x.get("comprend")) for x in a if x.get("comprend")]})
    res_t = []
    for i in [t["id"] for t in cat["taches"]]:
        L = taches.get(i, [])
        res_t.append({"id": i, "nom": T[i]["nom"], "n": len(L), "ok": sum(1 for x in L if x["ok"] is True),
                      "partiel": sum(1 for x in L if x["ok"] == "partiel"), "rate": sum(1 for x in L if x["ok"] is False),
                      "gestes": _med([x["gestes"] for x in L if isinstance(x["gestes"], int)]),
                      "facile": _moy([x["facile"] for x in L if isinstance(x["facile"], int)]), "essais": L})
    groupes = {}
    for cle in ("appareil", "segment"):
        G = {}
        for c in cartes:
            g = G.setdefault(c[cle], {"testeurs": 0, "essais": 0, "reussies": 0, "clarte": [], "recommande": []})
            g["testeurs"] += 1
            for t in taches.values():
                for e in t:
                    if e["testeur"] == c["id"]:
                        g["essais"] += 1
                        g["reussies"] += 1 if e["ok"] is True else 0
            r = reps.get(c["id"])
            if r:
                g["clarte"] += [x["clarte"] for x in r["sections"].values()]
                g["recommande"].append(r["recommande"])
        groupes[cle] = {k: {"testeurs": v["testeurs"], "essais": v["essais"], "reussies": v["reussies"],
                            "clarte": _moy(v["clarte"]), "recommande": _moy(v["recommande"])} for k, v in G.items()}
    return {"testeurs": len(cartes), "reponses": len(reps), "journaux": sum(1 for L in J.values() if L), "groupes": groupes,
            "premiers": premiers, "sections": sections, "taches": res_t, "nps": nps, "recommande": _moy(notes),
            "mots_flous": sorted(flous.items(), key=lambda x: -x[1]),
            "global": {pid: {k: r.get(k) for k in ("premiere_impression", "remplace", "frein", "manque", "pas_ouvertes", "mot_de_la_fin", "recommande")}
                       for pid, r in reps.items()},
            "cartes": {c["id"]: {k: c[k] for k in ("prenom", "segment", "appareil", "outil")} for c in cartes}}


def _f(x, suf=""):
    return "–" if x is None else ("%s%s" % (str(x).replace(".", ","), suf))


def rapport_md(R):
    L = ["# Le panel de testeurs : les résultats", "",
         "%d testeurs simulés, %d journaux de la salle, %d questionnaires rendus. Recommandation moyenne : %s / 10 (NPS %s)."
         % (R["testeurs"], R["journaux"], R["reponses"], _f(R["recommande"]), _f(R["nps"])), "",
         "Des traders simulés : ils trouvent vite ce qui est flou ou difficile à trouver, ils ne remplacent pas de vrais traders.", "",
         "## Les tâches (ce qu'ils arrivent à faire)", "",
         "| Tâche | Essais | Réussies | À moitié | Ratées | Gestes (médiane) | Facile (1-5) |", "|---|---|---|---|---|---|---|"]
    for t in R["taches"]:
        L.append("| %s · %s | %d | %d | %d | %d | %s | %s |" % (t["id"], t["nom"], t["n"], t["ok"], t["partiel"], t["rate"], _f(t["gestes"]), _f(t["facile"])))
    L += ["", "## Les sections (où ils vont, ce qu'ils en pensent)", "",
          "| Section | Visiteurs | Spontanés | Écrans vus | Clics sans effet | Avis | Clarté | Utilité | Jour ou semaine | Top 3 | La moins utile |",
          "|---|---|---|---|---|---|---|---|---|---|---|"]
    for s in R["sections"]:
        L.append("| %s | %d | %d | %d | %d | %d | %s | %s | %s | %d | %d |" % (s["nom"], s["visiteurs"], s["spontanes"], s["ecrans"], s["sans_effet"],
                                                                         s["avis"], _f(s["clarte"]), _f(s["utilite"]), _f(s["regulier"], " %"), s["top3"], s["moins_utile"]))
    L += ["", "« Spontanés » : ceux qui y sont allés d'eux-mêmes, pendant la découverte, hors des deux sections imposées. Les clics sans effet ne comptent ni le choix d'un fichier (sa fenêtre est celle du système) ni le défilement."]
    for cle, titre in (("appareil", "Par appareil"), ("segment", "Par profil")):
        G = R.get("groupes", {}).get(cle) or {}
        if G:
            L += ["", "**%s** : " % titre + " · ".join("%s (%d) : tâches %d/%d, clarté %s, recommandation %s"
                                                      % (k, v["testeurs"], v["reussies"], v["essais"], _f(v["clarte"]), _f(v["recommande"])) for k, v in G.items())]
    if R["premiers"]:
        p = {}
        for v in R["premiers"].values():
            p[v] = p.get(v, 0) + 1
        L += ["", "Première section ouverte en découverte : " + ", ".join("%s (%d)" % (k, n) for k, n in sorted(p.items(), key=lambda x: -x[1])) + "."]
    if R["mots_flous"]:
        L += ["", "## Les mots qu'ils n'ont pas compris", "", ", ".join("« %s » (%d)" % (w, n) for w, n in R["mots_flous"][:30])]
    L += ["", "## Ce qu'ils en disent, section par section", ""]
    for s in R["sections"]:
        if not (s["perdu"] or s["manque"] or s["comprend"]):
            continue
        L.append("### " + s["nom"])
        for pid, x in s["comprend"]:
            L.append("- %s comprend : « %s »" % (pid, x))
        for pid, x in s["perdu"]:
            L.append("- %s, perdu : « %s »" % (pid, x))
        for pid, x in s["manque"]:
            L.append("- %s, manque : « %s »" % (pid, x))
        L.append("")
    L += ["## Les tâches, essai par essai", ""]
    for t in R["taches"]:
        if not t["essais"]:
            continue
        L.append("### %s · %s" % (t["id"], t["nom"]))
        for e in t["essais"]:
            L.append("- %s (%s, %s) : %s, %s gestes, en passant par %s. Réponse : « %s ». Attendu : %s.%s"
                     % (e["testeur"], e["segment"], e["appareil"], {True: "réussie", False: "ratée", "partiel": "à moitié"}.get(e["ok"], "non vérifiée"),
                        _f(e["gestes"]), " → ".join(e["sections"]) or "–", e["reponse"] or "", e["attendu"] or "–",
                        (" Il dit : « %s »." % e["commentaire"]) if e.get("commentaire") else ""))
        L.append("")
    L += ["## Leur avis global", ""]
    for pid, g in R["global"].items():
        c = R["cartes"].get(pid, {})
        L.append("- **%s** (%s, %s, %s, %s) : %s/10. « %s » Frein : « %s ». Manque : « %s »."
                 % (pid, c.get("prenom", ""), c.get("segment", ""), c.get("appareil", ""), c.get("outil", ""), _f(g.get("recommande")),
                    g.get("mot_de_la_fin") or "", g.get("frein") or "", g.get("manque") or ""))
    return "\n".join(L) + "\n"


# ── la ligne de commande ────────────────────────────────────────────────────────────────────────────────────────
def main(argv=None):
    ap = argparse.ArgumentParser(description="Le panel de testeurs de Minotor Trading.")
    ap.add_argument("--dir", default=os.path.join("founder", "testeurs"))
    sub = ap.add_subparsers(dest="cmd", required=True)
    i = sub.add_parser("init")
    i.add_argument("--traders", default=_chemin(HERE, "traders.json"))
    i.add_argument("--n", type=int, default=12)
    i.add_argument("--seed", type=int, default=7)
    b = sub.add_parser("briefs")
    b.add_argument("--vague", type=int, default=VAGUE)
    sub.add_parser("check")
    s = sub.add_parser("save")
    s.add_argument("id")
    t = sub.add_parser("tally")
    t.add_argument("--out")
    sub.add_parser("status")
    a = ap.parse_args(argv)
    d = a.dir
    try:
        if a.cmd == "init":
            cartes = distribuer(_lire(a.traders), a.n, a.seed)
            _ecrire(_chemin(d, "personas.json"), cartes)
            _ecrire(_chemin(d, "panel.json"), {"n": a.n, "seed": a.seed})
            print("%d testeurs distribués (graine %d) dans %s. Ensuite : lance la salle de test, puis testeurs.py briefs" % (a.n, a.seed, d))
            return 0
        cartes = _lire(_chemin(d, "personas.json"))
        cat = catalogue()
        S = {x["id"] for x in cat["sections"]}
        fait = {c["id"] for c in cartes if os.path.exists(_chemin(d, "reponses", c["id"] + ".json"))
                and not valider(_lire(_chemin(d, "reponses", c["id"] + ".json")), c, S)}
        if a.cmd == "briefs":
            reste = [c for c in cartes if c["id"] not in fait]
            for c in reste:
                p = _chemin(d, "briefs", c["id"] + ".md")
                os.makedirs(os.path.dirname(p), exist_ok=True)
                with open(p, "w", encoding="utf-8") as fh:
                    fh.write(brief(c, cat))
            print("%d consignes en %d vagues de %d au plus :" % (len(reste), -(-len(reste) // a.vague) if reste else 0, a.vague))
            for k in range(0, len(reste), a.vague):
                print("vague %d : %s" % (k // a.vague + 1, " ".join("%s=%s" % (c["id"], _chemin(d, "briefs", c["id"] + ".md")) for c in reste[k:k + a.vague])))
            return 0
        if a.cmd == "check":
            pb = 0
            for c in cartes:
                p = _chemin(d, "reponses", c["id"] + ".json")
                if not os.path.exists(p):
                    print("%s : pas de réponse" % c["id"])
                    pb += 1
                    continue
                v = valider(_lire(p), c, S)
                if v:
                    print("%s : %s" % (c["id"], " ; ".join(v)))
                    pb += 1
                if not journal(d, c["id"]):
                    print("%s : pas de journal de la salle" % c["id"])
            print("toutes les réponses sont là et bien formées" if not pb else "%d réponse(s) à reprendre" % pb)
            return 0 if not pb else 1
        if a.cmd == "save":
            c = next((x for x in cartes if x["id"] == a.id), None)
            if not c:
                raise Erreur("testeur inconnu : %s" % a.id)
            r = extraire(sys.stdin.read())
            v = valider(r, c, S)
            if v:
                raise Erreur("réponse refusée : " + " ; ".join(v))
            _ecrire(_chemin(d, "reponses", a.id + ".json"), r)
            print("réponse de %s rangée" % a.id)
            return 0
        if a.cmd == "tally":
            R = depouiller(d)
            out = a.out or _chemin(d, "resultats.md")
            with open(out, "w", encoding="utf-8") as fh:
                fh.write(rapport_md(R))
            _ecrire(_chemin(d, "resultats.json"), R)
            print("%s écrit (%d questionnaires, %d journaux)" % (out, R["reponses"], R["journaux"]))
            return 0
        if a.cmd == "status":
            print("%d testeurs, %d réponses rangées, %d journaux" % (len(cartes), len(fait), sum(1 for c in cartes if journal(d, c["id"]))))
            return 0
    except Erreur as e:
        print("✗ " + str(e), file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
