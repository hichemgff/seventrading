"""Tests de l'outil du panel de testeurs (.claude/skills/minotor-testeurs/testeurs.py) : distribution des profils,
consignes, réponses rangées ou refusées, dépouillement des journaux de la salle et des questionnaires.

    python3 -I outils/tests/testeurs_outil_test.py
"""

import importlib.util
import io
import json
import os
import shutil
import sys
import tempfile
import unittest
from contextlib import redirect_stdout, redirect_stderr

ICI = os.path.dirname(os.path.abspath(__file__))
OUTIL = os.path.join(ICI, "..", "..", ".claude", "skills", "minotor-testeurs", "testeurs.py")
spec = importlib.util.spec_from_file_location("testeurs_outil", OUTIL)
T = importlib.util.module_from_spec(spec)
spec.loader.exec_module(T)
TRADERS = os.path.join(os.path.dirname(OUTIL), "traders.json")


def lire(p):
    with open(p, encoding="utf-8") as fh:
        return fh.read() if not p.endswith(".json") else json.load(fh)


def lancer(*a, entree=None):
    out, err = io.StringIO(), io.StringIO()
    vieux = sys.stdin
    if entree is not None:
        sys.stdin = io.StringIO(entree)
    try:
        with redirect_stdout(out), redirect_stderr(err):
            code = T.main(list(a))
    finally:
        sys.stdin = vieux
    return code, out.getvalue() + err.getvalue()


def reponse(c, **plus):
    r = {"id": c["id"], "premiere_impression": "Beaucoup de choses.", "taches": {t: {"facile": 4, "commentaire": "ok"} for t in c["taches"]},
         "sections": {"accueil": {"comprend": "le résumé", "clarte": 4, "utilite": 5, "frequence": "jour", "perdu": "", "manque": ""},
                      "stats": {"comprend": "mes chiffres", "clarte": 2, "utilite": 4, "frequence": "semaine", "perdu": "profit factor", "manque": ""}},
         "pas_ouvertes": "", "mots_flous": ["Buffer", "profit factor"], "top3": ["accueil", "stats"], "moins_utile": "stats",
         "remplace": "Excel", "frein": "le temps", "manque": "rien", "recommande": 8, "mot_de_la_fin": "Utile."}
    r.update(plus)
    return r


class Distribution(unittest.TestCase):
    def setUp(self):
        self.d = tempfile.mkdtemp()

    def tearDown(self):
        shutil.rmtree(self.d)

    def test_quotas_exacts_et_taches_equilibrees(self):
        tr = lire(TRADERS)
        C = T.distribuer(tr, 12, 7)
        self.assertEqual(len(C), 12)
        self.assertEqual(len({c["id"] for c in C}), 12)
        self.assertEqual(sum(1 for c in C if c["appareil"] == "telephone"), round(12 * 35 / 100))
        n = {}
        for c in C:
            self.assertEqual(len(c["taches"]), 4)
            self.assertEqual(len(set(c["taches"])), 4)
            self.assertEqual(len(c["a_voir"]), 2)
            for t in c["taches"]:
                n[t] = n.get(t, 0) + 1
        self.assertLessEqual(max(n.values()) - min(n.values()), 1)
        self.assertEqual(set(s for c in C for s in c["a_voir"]), set(T.A_VOIR))

    def test_meme_graine_memes_profils(self):
        tr = lire(TRADERS)
        self.assertEqual(T.distribuer(tr, 6, 3), T.distribuer(tr, 6, 3))
        self.assertNotEqual(T.distribuer(tr, 6, 3), T.distribuer(tr, 6, 4))

    def test_consigne(self):
        self.assertEqual(lancer("--dir", self.d, "init", "--n", "4")[0], 0)
        self.assertEqual(lancer("--dir", self.d, "briefs")[0], 0)
        C = lire(os.path.join(self.d, "personas.json"))
        b = lire(os.path.join(self.d, "briefs", "P001.md"))
        self.assertIn("testeurs-nav.mjs P001", b)
        self.assertIn("ouvrir " + C[0]["appareil"], b)
        for t in C[0]["taches"]:
            self.assertIn("**" + t + " · ", b)
        self.assertNotIn("{", b.split("## 4.")[0])            # aucun champ oublié avant le gabarit
        self.assertIn("Interdit", b)


class Reponses(unittest.TestCase):
    def setUp(self):
        self.d = tempfile.mkdtemp()
        lancer("--dir", self.d, "init", "--n", "3")
        self.C = lire(os.path.join(self.d, "personas.json"))

    def tearDown(self):
        shutil.rmtree(self.d)

    def test_save_range_une_reponse_meme_dans_un_bloc_de_code(self):
        c = self.C[0]
        code, out = lancer("--dir", self.d, "save", c["id"], entree="Voici :\n```json\n" + json.dumps(reponse(c), ensure_ascii=False) + "\n```")
        self.assertEqual(code, 0, out)
        self.assertTrue(os.path.exists(os.path.join(self.d, "reponses", c["id"] + ".json")))

    def test_save_refuse_une_reponse_incomplete(self):
        c = self.C[0]
        r = reponse(c, recommande=12)
        r["sections"]["stats"]["frequence"] = "souvent"
        r["sections"]["inconnue"] = {"clarte": 3, "utilite": 3, "frequence": "jour"}
        del r["taches"][c["taches"][0]]
        code, out = lancer("--dir", self.d, "save", c["id"], entree=json.dumps(r))
        self.assertEqual(code, 2)
        for mot in ("recommande", "frequence", "inconnue", c["taches"][0]):
            self.assertIn(mot, out)
        self.assertFalse(os.path.exists(os.path.join(self.d, "reponses", c["id"] + ".json")))
        self.assertEqual(lancer("--dir", self.d, "save", c["id"], entree="pas de json")[0], 2)

    def test_check(self):
        self.assertEqual(lancer("--dir", self.d, "check")[0], 1)
        for c in self.C:
            lancer("--dir", self.d, "save", c["id"], entree=json.dumps(reponse(c)))
        code, out = lancer("--dir", self.d, "check")
        self.assertEqual(code, 0, out)


class Depouillement(unittest.TestCase):
    def setUp(self):
        self.d = tempfile.mkdtemp()
        lancer("--dir", self.d, "init", "--n", "3")
        self.C = lire(os.path.join(self.d, "personas.json"))
        # Les sections imposées ne comptent pas comme visites spontanées : on les fixe hors de « stats ».
        for c in self.C:
            c["a_voir"] = ["cycles", "dico"]
        with open(os.path.join(self.d, "personas.json"), "w", encoding="utf-8") as fh:
            json.dump(self.C, fh)
        os.makedirs(os.path.join(self.d, "journaux"))
        for i, c in enumerate(self.C):
            L = [{"type": "ouvrir"}, {"type": "vue", "section": "accueil", "change": True},
                 {"type": "geste", "cmd": "clic"}, {"type": "vue", "section": "stats", "change": True},
                 {"type": "geste", "cmd": "clic"}, {"type": "vue", "section": "stats", "change": False}, {"type": "sans-effet"}]
            t = c["taches"][0]
            L += [{"type": "tache-debut", "id": t}, {"type": "vue", "section": "compta"},
                  {"type": "tache-fin", "id": t, "ok": [True, "partiel", False][i], "gestes": 5 + i, "duree": 9000, "reponse": "x",
                   "detail": "d", "attendu": "a", "sections": ["accueil", "compta"]}]
            with open(os.path.join(self.d, "journaux", c["id"] + ".jsonl"), "w", encoding="utf-8") as fh:
                fh.write("\n".join(json.dumps(x) for x in L) + "\n")
            lancer("--dir", self.d, "save", c["id"], entree=json.dumps(reponse(c, recommande=[10, 9, 3][i])))

    def tearDown(self):
        shutil.rmtree(self.d)

    def test_tally(self):
        code, out = lancer("--dir", self.d, "tally")
        self.assertEqual(code, 0, out)
        R = lire(os.path.join(self.d, "resultats.json"))
        st = next(s for s in R["sections"] if s["id"] == "stats")
        self.assertEqual((st["visiteurs"], st["spontanes"], st["ecrans"], st["sans_effet"]), (3, 3, 6, 3))
        self.assertEqual((st["avis"], st["clarte"], st["utilite"], st["regulier"]), (3, 2, 4, 100))
        self.assertEqual(R["premiers"], {c["id"]: "stats" for c in self.C})
        self.assertEqual(R["nps"], round(100 * (2 - 1) / 3))
        G = R["groupes"]["appareil"]
        self.assertEqual(sum(v["testeurs"] for v in G.values()), 3)
        self.assertEqual(sum(v["reussies"] for v in G.values()), 1)
        essais = sum(t["n"] for t in R["taches"])
        self.assertEqual(essais, 3)
        self.assertEqual(sum(t["ok"] for t in R["taches"]), 1)
        self.assertEqual(dict(R["mots_flous"])["buffer"], 3)
        md = lire(os.path.join(self.d, "resultats.md"))
        self.assertIn("| Statistiques | 3 | 3 | 6 | 3 | 3 | 2 | 4 | 100 % |", md)
        self.assertIn("NPS 33", md)

    def test_tally_sans_rien(self):
        d = tempfile.mkdtemp()
        try:
            lancer("--dir", d, "init", "--n", "2")
            self.assertEqual(lancer("--dir", d, "tally")[0], 2)
        finally:
            shutil.rmtree(d)


if __name__ == "__main__":
    unittest.main()
