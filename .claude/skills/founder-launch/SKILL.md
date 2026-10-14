---
name: founder-launch
description: >-
  Your launch lead. Builds a dated, step-by-step launch plan: a cheap real-world
  test first (a waitlist, a pre-sale or a pop-up with a real price, so real buyers
  confirm what the simulated panel said), then the countdown to opening day with
  owners and deadlines, the launch-day run sheet, and the first 30 days of what to
  measure and what to change. Use when the user says "how do I launch", "launch
  plan", "when can I open", "launch checklist", "go live", or "soft open".
argument-hint: "[target launch date]"
---

# founder-launch

Launching is a project with a date. This skill turns everything else in the pack
into a dated plan, and starts with the cheapest way to find out if real people
will pay before the big money goes out.

## Step 1: test before you spend

Pick the cheapest real test that fits the business, and run it before signing the
big costs in `founder/numbers.json`:

| business | the test |
| --- | --- |
| physical shop or café | a pop-up, a market stall or a pre-order list with a price and a date |
| online product | a landing page with the price and a "pre-order" or "join the waitlist" button |
| service or agency | three paid pilot clients at the planned price |
| subscription | a founding-member offer, paid up front |

Write the success line before running it (for example: 50 pre-orders in two weeks
at $6.50), and compare the result with the panel's buy rate. If real buyers fall
well short of the panel, trust the real buyers and go back to `/founder-offer` or
`/founder-pricing`.

## Step 2: the countdown

From today to launch day, with real dates (ask for the target date; default to the
earliest realistic one given lead times in `founder/ops.md`). Weekly blocks, each
task with an owner and a deadline:

- Legal and money: registration, bank account, permits from `founder/ops.md`.
- Build: fit-out or website, suppliers ordered by their lead times.
- Brand: sign, packaging, profiles from `founder/brand.md`.
- Marketing: the calendar in `founder/marketing.md` from launch minus 14 days.
- Team: hiring and training on the SOPs.
- A soft open or friends-and-family day before the public launch.

Mark the critical path: the tasks that move the launch date if they slip.

## Step 3: launch day

An hour-by-hour run sheet: who is where, what goes out on which channel, the
opening offer, what to do if something breaks (from the risk register).

## Step 4: the first 30 days

The weekly numbers to track (from the CFO: units a day against break-even; from
marketing: the channel numbers), the level that triggers a change, and a review on
days 7, 14 and 30 with the questions to answer.

## Output

`founder/launch.md` with the test, the countdown, the run sheet and the 30-day
review. Next: `/founder-plan` compiles everything into the business plan.

## Règles propres à ce projet (seventrading)

Source : [Jakeschincariol/founder-skill](https://github.com/Jakeschincariol/founder-skill) (licence MIT, voir `LICENSE`), commit fd9385b du 06/10/2026, recopié tel quel : seule cette section est ajoutée. Quand elle s'écarte de ce qui précède, elle l'emporte.

- **Le français** : réponds en français et rédige en français les documents de `founder/`, en gardant le jargon du métier (prop firm, payout, drawdown, CAC, LTV, churn…). Les sous-agents que lance ce pack reçoivent la même consigne. Restent en anglais : les clés des fichiers JSON (`numbers.json`, `customer.json`, les réponses du panel) et les colonnes des CSV, que lisent les outils Python, et les briefs des acheteurs, écrits par `panel.py`.
- **Le dossier `founder/`**, à la racine du dépôt : Vercel ne le sert jamais (`.vercelignore`) et git le suit (le dépôt est privé). Le committer et le pousser comme le reste, sinon tout disparaît avec la session.
- **Rien d'autre** : le pack n'écrit que dans `founder/`, jamais dans `index.html`, `api/`, `outils/`, `before30/` ni `3d/`.
- **Si l'idée étudiée est Minotor Trading** : `CLAUDE.md` décrit le produit (le cockpit des traders de prop firms). Son prix, son budget et ses chiffres (membres, revenus, coûts) se demandent à l'utilisateur, jamais devinés. Sa marque existe déjà (le taureau, MINOTOR TRADING : « Le logo et le nom » dans `CLAUDE.md`), son adresse est minotortrading.com (jamais l'adresse vercel.app), et aucun texte de vente ne promet un gain ni ne conseille d'acheter ou de vendre : Minotor lit des données, il ne conseille pas.
- **Les montants** : les outils écrivent des dollars, la monnaie des prop firms. Un montant en euros se convertit au taux de Minotor (1 € = 1,13345 $US, `B30_TAUX_DEFAUT`), et la conversion se dit.
