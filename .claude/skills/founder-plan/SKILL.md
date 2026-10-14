---
name: founder-plan
description: >-
  Your business planner. Compiles everything the other founder skills wrote (the
  board's verdict, the competitors, the buyer panel, pricing, the offer, the CFO's
  numbers, marketing, brand, operations and the launch plan) into one business
  plan with a verdict at the top that is computed from the numbers, never written
  by hand: Profitable, Not yet (with the failing numbers) or Incomplete. Adds an
  executive summary and a one-page version for a partner, lender or investor. Use
  when the user says "write my business plan", "put it all together", "is it
  profitable", "give me the plan", or at the end of the founder pack.
argument-hint: "[--min-buy-rate 0.25]"
---

# founder-plan

The last step. One document a founder can act on, or hand to a partner or a
lender, built only from what the pack found.

Tool in this folder:

```bash
python3 "${CLAUDE_SKILL_DIR}/compile.py" --dir founder
```

## Step 1: see what is there

```bash
python3 "${CLAUDE_SKILL_DIR}/compile.py" --dir founder --check
```

prints the verdict and each check. The checks, all computed:

1. Each unit earns money before fixed costs (`founder/numbers.json`).
2. Year 1 makes an operating profit.
3. The break-even fits inside capacity, if a capacity was given.
4. Enough simulated buyers buy (`founder/panel/results.json`; default bar 25%,
   change it with `--min-buy-rate` and say why).

If there are no numbers, the verdict is Incomplete: offer to run `/founder-cfo`.
List the other missing sections with the skill that fills each. Do not fill a
missing section yourself from guesses.

## Step 2: the summary

Write `founder/summary.md`, half a page, plain words:

- What the business is and who it is for, in two sentences.
- The verdict and the three numbers behind it (margin, break-even, year 1).
- What the buyer panel and the board agreed on, and where they disagreed.
- The biggest risk and what will be done about it.
- What the founder needs to start (cash from the CFO, the first test from launch).
- The one thing to do this week.

If the verdict is Not yet, the summary leads with what has to change and which skill
changes it. Never soften a failing check.

## Step 3: compile

```bash
python3 "${CLAUDE_SKILL_DIR}/compile.py" --dir founder
```

writes `founder/business-plan.md`: title, the verdict and its checks, the key numbers
table, the idea, then every section the pack produced (summary, board, competition,
panel, pricing, offer, numbers, marketing, brand, operations, launch), and what is
not done yet.

## Step 4: the one-pager

Write `founder/one-pager.md` for someone deciding in two minutes: the problem, the
customer, the offer and price, the numbers table, the evidence (panel result,
competitor gap, any real test), what the money is for, and the ask. Same numbers as
the plan, word for word.

## Rules

- The verdict comes from `compile.py`. Never write Profitable by hand, and never
  round a failing number into a passing one.
- Say once, clearly: the panel is simulated buyers and the numbers are projections;
  real customers and real quotes confirm them. Not financial, legal or tax advice.
- If the user wants a PDF or a deck, offer to export the plan, but keep the
  markdown as the source of truth.

## Output

`founder/summary.md`, `founder/business-plan.md`, `founder/one-pager.md`. Then give
the user the verdict in one line and the one thing to do this week.

## Règles propres à ce projet (seventrading)

Source : [Jakeschincariol/founder-skill](https://github.com/Jakeschincariol/founder-skill) (licence MIT, voir `LICENSE`), commit fd9385b du 06/10/2026, recopié tel quel : seule cette section est ajoutée. Quand elle s'écarte de ce qui précède, elle l'emporte.

- **Le français** : réponds en français et rédige en français les documents de `founder/`, en gardant le jargon du métier (prop firm, payout, drawdown, CAC, LTV, churn…). Les sous-agents que lance ce pack reçoivent la même consigne. Restent en anglais : les clés des fichiers JSON (`numbers.json`, `customer.json`, les réponses du panel) et les colonnes des CSV, que lisent les outils Python, et les briefs des acheteurs, écrits par `panel.py`.
- **Le dossier `founder/`**, à la racine du dépôt : Vercel ne le sert jamais (`.vercelignore`) et git le suit (le dépôt est privé). Le committer et le pousser comme le reste, sinon tout disparaît avec la session.
- **Rien d'autre** : le pack n'écrit que dans `founder/`, jamais dans `index.html`, `api/`, `outils/`, `before30/` ni `3d/`.
- **Si l'idée étudiée est Minotor Trading** : `CLAUDE.md` décrit le produit (le cockpit des traders de prop firms). Son prix, son budget et ses chiffres (membres, revenus, coûts) se demandent à l'utilisateur, jamais devinés. Sa marque existe déjà (le taureau, MINOTOR TRADING : « Le logo et le nom » dans `CLAUDE.md`), son adresse est minotortrading.com (jamais l'adresse vercel.app), et aucun texte de vente ne promet un gain ni ne conseille d'acheter ou de vendre : Minotor lit des données, il ne conseille pas.
- **Les montants** : les outils écrivent des dollars, la monnaie des prop firms. Un montant en euros se convertit au taux de Minotor (1 € = 1,13345 $US, `B30_TAUX_DEFAUT`), et la conversion se dit.
- **Le verdict** : `compile.py` garde ses titres et son verdict en anglais dans `business-plan.md` (Profitable, Not yet, Incomplete) ; ne pas le modifier. À l'utilisateur, le verdict se dit en français (rentable, pas encore, incomplet) ; `summary.md` et `one-pager.md` s'écrivent en français.
