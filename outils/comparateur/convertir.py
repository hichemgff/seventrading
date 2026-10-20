#!/usr/bin/env python3
"""Construit outils/comparateur/firmes.json, les données de départ du comparateur.

Sources (téléchargées à la main dans un dossier, passé en argument) :
  eval.csv, funded.csv      les deux CSV publics de mapropfirm.fr
  sans_promo.json           les prix sans promo (table SANS_PROMO de leur index.min.js)
  guides.json               les faits relevés dans leurs guides (guides_extract.py)
  logos/                    les logos PNG (dépôt Tradegrape)

On ne reprend que des faits : prix, règles, plateformes, commissions, pays.
Ni leurs textes, ni leurs notes, ni leur code d'affiliation « ANT » (le prix
remisé est gardé, le code non : codeCache), ni leurs liens d'affiliation.

  python3 outils/comparateur/convertir.py DOSSIER_SOURCES
"""
import base64, csv, io, json, re, sys
from pathlib import Path
from PIL import Image

SRC = Path(sys.argv[1])
ICI = Path(__file__).resolve().parent
RELEVE = '2026-10-10'
# Les codes des relevés précédents : à l'application d'un nouveau relevé dans
# l'admin, ils sont remplacés (un code absent de cette liste est un code saisi
# dans l'admin, et sa promo est gardée).
ANCIENS_CODES = {'mff': ['RAPID', 'RAPID25K']}

FIRMES = {
  # nom CSV : (id, guide, site officiel, logo, codes officiels [préfixe, code, code25k])
  'Alpha Futures': ('alpha', 'alpha', 'https://alpha-futures.com/', 'Alpha Futures', [('Alpha Futures', 'ALPHA40', '')]),
  'Apex Trader Funding': ('apex', 'apex', 'https://apextraderfunding.com/', 'Apex Trading', [('Apex', 'SAVENOW', '')]),
  'Bulenox': ('bulenox', 'bulenox', 'https://bulenox.com/', 'Bulenox', [('Bulenox', 'BULENOX', '')]),
  'Funded Futures Network': ('ffn', 'ffn', 'https://www.fundedfuturesnetwork.com/', 'Funded Future Network', [('Funded Futures Network', 'KSWART', ''), ('FFN', 'KSWART', '')]),
  'Funded Next': ('fundednext', 'fn', 'https://fundednext.com/futures', 'FundedNext',
                  [('Funded Next Flex', 'FNFLEX', ''), ('Funded Next Direct', 'FNDIRECT', ''), ('Funded Next Rapid', 'RAPID', '')]),
  'Lucid Trading': ('lucid', 'lucid', 'https://lucidtrading.com/', 'Lucid Trading', [('Lucid', 'VAULT', '')]),
  'My Funded Futures': ('mff', 'mff', 'https://myfundedfutures.com/', 'MyFundedFutures',
                        [('My Funded Futures', 'CLUB', '')]),
  'Phidias': ('phidias', 'phidias', 'https://phidiaspropfirm.com/', 'Phidias Propfirm', [('Phidias', 'Q4PUSH', '')]),
  'Take Profit Trader': ('tpt', 'tpt', 'https://takeprofittrader.com/', 'TakeProfitTrader', [('Take Profit Trader', 'NOFEE40', '')]),
  'Topstep': ('topstep', 'topstep', 'https://www.topstep.com/', 'TopStep', []),
  'TradeDay': ('tradeday', 'tradeday', 'https://www.tradeday.com/', 'Tradeday', [('TradeDay', 'FLASH', '')]),
  'Tradeify': ('tradeify', 'tradeify', 'https://tradeify.co/', 'Tradeify', [('Tradeify', 'GEMS', '')]),
}
PLATEFORMES = {
  'Rithmic': ('rithmic', 'Rithmic', True, 'Rithmic'),
  'Tradovate/NT': ('tradovate', 'Tradovate / NinjaTrader', True, 'Tradovate'),
  'DxFeed': ('dxfeed', 'dxFeed', True, None),
  'Wealthcharts': ('wealthcharts', 'WealthCharts', True, 'WealthCharts'),
  'ProjectX': ('projectx', 'ProjectX', True, None),
}
PAYS = {'us': 'États-Unis', 'gb': 'Royaume-Uni', 'gi': 'Gibraltar', 'ae': 'Émirats arabes unis'}
# Les 3 libellés de mapropfirm ramenés à 4 états.
ETATS = {'allowed': 'ok', 'partial': 'surveille', 'warning': 'condition', 'forbidden': 'interdit'}
# L'inactivité varie trop d'une firme à l'autre pour un seul nombre : une phrase courte.
INACTIVITE = {
  'Alpha Futures': '10 jours de trading sans activité : compte considéré comme abandonné',
  'Apex Trader Funding': 'Financé : 2 jours à +50 $ minimum sur chaque période de 30 jours, compte dormant après 15 jours',
  'Bulenox': 'Financé : au moins un trade tous les 5 jours de bourse, sinon suspension',
  'Funded Futures Network': 'Au moins 3 jours de trading qualifiants par période glissante de 29 jours',
  'Funded Next': '30 jours calendaires sans trade, en évaluation comme en financé : compte désactivé',
  'Lucid Trading': '30 jours sans activité : compte supprimé',
  'My Funded Futures': 'Financé : 7 jours calendaires sans activité, compte perdu',
  'Phidias': "Aucune règle d'inactivité",
  'Topstep': '30 jours sans trade sur un compte financé : compte fermé',
  'Take Profit Trader': 'Au moins un trade par semaine, en éval comme en PRO',
  'TradeDay': '30 jours sans activité : compte fermé',
  'Tradeify': 'Financé : au moins un trade par semaine',
}
# L'heure de clôture relue dans les règles officielles (18 octobre 2026), là où mapropfirm se trompe :
# Take Profit Trader ferme tout d'office à 16:55 à New York, Tradeify à 16:45.
FLAT = {'Take Profit Trader': '22h55', 'Tradeify': '22h45'}
SCALP = {
  'Lucid Trading': 'Max 50 % des profits sur des trades de moins de 5 s',
  'Funded Futures Network': 'Max 30 % des trades de moins de 5 s',
  'Take Profit Trader': 'Tout type autorisé', 'Topstep': 'Tout type autorisé', 'Bulenox': 'Tout type autorisé',
  'Phidias': 'Tout type autorisé', 'My Funded Futures': 'Tout type autorisé',
  'TradeDay': 'Autorisé, cadre flou', 'Tradeify': 'Max 50 % des trades ou profits de moins de 10 s',
  'Alpha Futures': 'Pas de trades de moins de 10 ticks et de 2 min', 'Funded Next': 'Max 40 % des profits de moins de 10 s',
  'Apex Trader Funding': 'Tout type autorisé',
}


def argent(s):
  """« $1,250 » → 1250 ; « - » ou vide → None."""
  s = (s or '').strip()
  if not s or s in ('-', '—'): return None
  m = re.search(r'-?[\d,]+(?:\.\d+)?', s.replace(' ', ''))
  return float(m.group(0).replace(',', '')) if m else None


def entier(x):
  return int(x) if x is not None and float(x).is_integer() else x


def taille(s):
  return int(float(s.lower().replace('k', '')) * 1000)


def logo(nom, px=72):
  f = SRC / 'logos' / f'{nom} Logo.png'
  if not nom or not f.exists(): return ''
  im = Image.open(f).convert('RGBA')
  im = im.crop(im.getbbox())
  c = max(im.size); pad = int(c * .06)
  fond = Image.new('RGBA', (c + 2 * pad, c + 2 * pad), (0, 0, 0, 0))
  fond.paste(im, ((c - im.size[0]) // 2 + pad, (c - im.size[1]) // 2 + pad), im)
  fond = fond.resize((px, px), Image.LANCZOS)
  b = io.BytesIO(); fond.save(b, 'PNG', optimize=True)
  return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()


def code_officiel(codes, nom, t):
  for pre, code, c25 in codes:
    if nom.startswith(pre): return c25 if (t == 25000 and c25) else code
  return ''


def court(nom, firme):
  """« TradeDay QuickPay EOD » → « QuickPay EOD » (le nom de la firme est déjà affiché à côté)."""
  for pre in sorted({firme, firme.split()[0], 'Funded Next', 'My Funded Futures', 'FFN', 'MFF', 'TPT', 'Alpha'}, key=len, reverse=True):
    if nom.startswith(pre + ' '): return nom[len(pre) + 1:]
  return nom


def plat_ids(s):
  return [PLATEFORMES[p.strip()][0] for p in s.split(',') if p.strip() in PLATEFORMES]


ev = list(csv.DictReader(open(SRC / 'eval.csv', encoding='utf-8')))
fu = list(csv.DictReader(open(SRC / 'funded.csv', encoding='utf-8')))
sans = json.load(open(SRC / 'sans_promo.json'))
guides = json.load(open(SRC / 'guides.json'))

firmes = []
for ordre, (nomF, (fid, g, site, lg, codes)) in enumerate(FIRMES.items()):
  G = guides.get(g, {})
  lignes = [r for r in ev if r['propfirm'] == nomF]
  r0 = lignes[0]
  evals = {}
  for r in lignes:
    t = taille(r['accountsize'])
    prixCsv = argent(r['price'])
    d = argent(r['discount_percent']) if r['discount_percent'] not in ('-', '') else None
    base = argent(sans.get(f"{r['name']}|{r['accountsize']}"))
    promo = code = remise = fin = None
    cache = False
    if not d:
      prix = base or prixCsv
    else:
      prix = base or (round(prixCsv / (1 - d / 100), 2) if prixCsv else None)
      promo = prixCsv
      remise = r['discount_percent'].strip()
      fin = '' if r['promo_end_date'] in ('-', 'pas connue') else r['promo_end_date']
      code = code_officiel(codes, r['name'], t)
      if r['code'] == 'ANT' and not code:
        # Le prix remisé de mapropfirm passe par leur code d'affiliation : on
        # garde le prix, jamais le code (« code à venir » à l'écran) tant
        # qu'on n'a pas de code officiel pour cette firme.
        cache = True
    dd = r['drawdown'].split(' - ')
    ddType = dd[0].strip().upper()
    cons = r['days'].strip()
    m = re.match(r'(\d+)%(?:\s*-\s*(\d+))?', cons)
    ligne = {
      't': t, 'prix': entier(prix), 'promo': entier(promo), 'code': code or '', 'remise': remise or '', 'fin': fin or '',
      'codeCache': cache,
      'activation': None if r['activation'].strip() == '-' else entier(float(r['activation'])),
      'ddType': ddType, 'dd': entier(argent(dd[1]) if len(dd) > 1 else None),
      'objectif': entier(argent(r['target'])),
      'constance': (int(m.group(1)) if m else None), 'jours': (int(m.group(2)) if m and m.group(2) else None),
      'dll': entier(argent(r['dll'])), 'sizing': r['sizing'].strip(),
      'licence': re.sub(r'^Licence fournie\s*:\s*', '', r['free'].strip()),
      'plateformes': plat_ids(r['platform']), 'comptesMax': int(r['maxaccounts'] or 0) or None,
      'bonds': r['bonds'].strip().lower() == 'yes',
      'note': float(r['rating']) if r['rating'].strip() else None,
    }
    p = evals.setdefault(r['name'], {'id': re.sub(r'[^a-z0-9]+', '-', court(r['name'], nomF).lower()).strip('-'),
                                       'nom': court(r['name'], nomF),
                                       'type': 'direct' if r['accounttype'].strip().lower() == 'direct' else 'eval',
                                       'note': None, 'avis': '', 'tailles': []})
    if any(x['t'] == t for x in p['tailles']):
      ligne['variante'] = 'bis'
    p['tailles'].append(ligne)

  # Notes de mapropfirm, point de départ à revoir dans l'admin : la plus
  # fréquente devient celle de la formule, une taille ne garde la sienne que si
  # elle diffère.
  for p in evals.values():
    ns = [x['note'] for x in p['tailles'] if x['note'] is not None]
    p['note'] = entier(max(set(ns), key=ns.count)) if ns else None
    for x in p['tailles']:
      x['note'] = entier(x['note']) if x['note'] is not None and x['note'] != p['note'] else None
  fin_ = {}
  for r in (x for x in fu if x['propfirm'] == nomF):
    dd = r['drawdown_funded'].split(' - ')
    p = fin_.setdefault(r['account_type'], {'id': re.sub(r'[^a-z0-9]+', '-', court(r['account_type'], nomF).lower()).strip('-'),
                                             'nom': court(r['account_type'], nomF), 'tailles': []})
    p['tailles'].append({
      't': taille(r['account_size']), 'coherence': r['coherence_funded'], 'buffer': r['buffer'],
      'dll': r['dll_funded'], 'sizing': r['sizing_funded_different'], 'frequence': r['days_between_payouts'],
      'ddType': {'TRAILING': 'TRAIL'}.get(dd[0].strip().upper(), dd[0].strip().upper()),
      'dd': entier(argent(dd[1]) if len(dd) > 1 else None),
      'split': r['profit_split'], 'modele': r['payout_model'], 'cap': r['payout_cap'],
      'news': r['news_funded_restricted'],
    })

  # Commissions : la première grille de la section (Apex en a une par plateforme).
  comm, vus = [], set()
  CLASSES = re.compile(r'Indices|Énergie|Métaux|Obligations|Devises|Agricoles|Crypto|EUREX|NKD|Taux|Contrats|Z[FNB] |UB ', re.I)
  for lab, val, sub in G.get('cards', []):
    if CLASSES.search(lab) and val.startswith('$'):
      if lab in vus: break
      vus.add(lab); comm.append({'c': lab, 'p': argent(val), 's': sub})
  styles = []
  for lab, etat, txt in G.get('styles', []):
    styles.append({'l': lab, 's': ETATS.get(etat, 'surveille'), 't': txt})
  def num(rx, s):
    m = re.search(rx, s or ''); return int(m.group(1)) if m else None
  hor = re.search(r'flat avant (\d{1,2}h\d{2})', G.get('horaires', ''))
  multi = re.search(r'Comptes (?:financés )?simultanés (.*?) Chez', G.get('multi', ''))
  support = []
  for lab, u in G.get('support', []):
    if re.search(r'via=|ref=|/ref/|a_aid=|/aff/', u): u = site
    lab = re.split(r' (?=Sur le|Serveur|Base de|Centre|Questions|Seul canal|bulenox\.com)', lab)[0]
    if not any(s['u'] == u and s['l'] == lab for s in support): support.append({'l': lab, 'u': u})
  meta = G.get('meta', ['us', ''])
  tp = G.get('tp') or {}
  firmes.append({
    'id': fid, 'nom': nomF, 'publie': True, 'ordre': ordre, 'logo': logo(lg),
    'pays': meta[0].upper(), 'paysNom': PAYS.get(meta[0], meta[1].split('·')[0].strip()),
    'annee': int(r0['year']) if r0['year'].isdigit() else None,
    'site': site, 'lien': '', 'faq': r0['faq'].strip(), 'support': support,
    'trust': {'note': tp.get('note'), 'avis': tp.get('avis'), 'url': tp.get('url', '')},
    'scalping': SCALP.get(nomF, ''), 'styles': styles,
    'comptesMax': (multi.group(1).strip() if multi else '') or next((v for l, v, _ in G.get('cards', []) if l == 'Comptes max'), ''),
    'inactivite': INACTIVITE.get(nomF, ''),
    'flat': FLAT.get(nomF) or (hor.group(1) if hor else ''),
    'commissions': comm, 'paysInterdits': G.get('pays', []),
    'guide': {'intro': '', 'pour': [], 'contre': [], 'pourQui': '', 'majs': [], 'faq': []},
    'codesReleve': sorted({l['code'] for p in evals.values() for l in p['tailles'] if l['code']} | set(ANCIENS_CODES.get(fid, []))),
    'majLe': RELEVE, 'source': 'Données relevées le 10 octobre 2026 (source : mapropfirm.fr).',
    'evals': list(evals.values()), 'finances': list(fin_.values()),
  })

plat = {pid: {'nom': nom, 'flux': flux, 'logo': logo(lg, 48) if lg else ''} for _, (pid, nom, flux, lg) in PLATEFORMES.items()}
# Nom de pays → code ISO, pour les drapeaux des pays exclus.
drapeaux = {}
for G in guides.values(): drapeaux.update(G.get('paysCodes', {}))
out = {'version': 1, 'releve': RELEVE, 'releveV': 7, 'plateformes': plat, 'drapeaux': dict(sorted(drapeaux.items())), 'firmes': firmes}
# Ce que mapropfirm ne donne pas, ajouté à la main dans firmes.json, survit à un nouveau relevé : le swing des formules
# (swing : la nuit, le week-end), ce que chaque firme en dit (swingNote, swingSrc), les firmes absentes de mapropfirm
# (DayTraders.com, The5ers Futures, Elite Trader Funding, relevées sur propfirmmatch.com et leurs sites ; les prop firms de
# forex et de CFD du comparateur Swing, relevées sur leurs sites le 19 octobre 2026) et leurs drapeaux, les programmes du
# swing seul (swingSeul, sur la firme ou la formule), le nombre d'étapes d'une évaluation (etapes) et les plateformes ajoutées
# (celles du forex : MetaTrader, cTrader…) et le compte live d'une firme (live : le PRO+ de Take Profit Trader, 20 octobre 2026).
try:
  avant = json.loads((ICI / 'firmes.json').read_text(encoding='utf-8'))
except (OSError, ValueError):
  avant = {}
ids = {f['id'] for f in firmes}
for fa in avant.get('firmes', []):
  if fa['id'] not in ids:
    firmes.append(fa); continue
  fn = next(f for f in firmes if f['id'] == fa['id'])
  for k in ('swingNote', 'swingSrc', 'swingSeul', 'marche', 'live'):
    if fa.get(k): fn[k] = fa[k]
  for t in ('evals', 'finances'):
    for pa in fa.get(t, []):
      pn = next((p for p in fn[t] if p['id'] == pa['id']), None)
      if pn is None: continue
      for k in ('swing', 'swingSeul', 'etapes'):
        if pa.get(k): pn[k] = pa[k]
for k, v in (avant.get('plateformes') or {}).items():
  out['plateformes'].setdefault(k, v)
for k, v in (avant.get('drapeaux') or {}).items():
  out['drapeaux'].setdefault(k, v)
out['drapeaux'] = dict(sorted(out['drapeaux'].items()))
(ICI / 'firmes.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
n_e = sum(len(p['tailles']) for f in firmes for p in f['evals'])
n_f = sum(len(p['tailles']) for f in firmes for p in f['finances'])
print(f'{len(firmes)} firmes · {n_e} comptes en éval · {n_f} en financé · {(ICI / "firmes.json").stat().st_size // 1024} Ko')
