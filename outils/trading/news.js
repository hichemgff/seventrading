/* ══════════════════════════════════════════════════════════════════
   LES NEWS EXPLIQUÉES DU MODE TRADING (news.js, injecté après assistant.js)
   Demande de l'utilisateur : « expliquer les news importantes quand elles sortent, qu'on puisse cliquer dessus et
   avoir une explication et également savoir si c'est positif ou négatif pour le Nasdaq, et les news importantes
   également mais pas urgentes ».
   · Deux niveaux d'importance dans le fil : « Urgent » (le rouge de FinancialJuice, inchangé) et « Important » —
     les titres qui comptent pour le Nasdaq sans être en rouge. Un lexique maison les lit (MT_NX_THEMES : thèmes,
     mots anglais ET français — le fil peut être traduit —, poids, signaux de ton ; MT_NX_EXCL : ce qui n'est jamais
     important ; MT_NX_AMORTIS : les avis de banques et les sources étrangères comptent moins) ; un chiffre américain
     publié passe par la table des indicateurs (MT_NX_IND : la surprise et le sens habituel pour le Nasdaq).
   · Le verdict pour le Nasdaq — plutôt favorable / plutôt défavorable / neutre / à double tranchant — en pastille
     dans la ligne du fil (titres urgents et importants), avec sa bulle.
   · Un clic sur un titre, sur une annonce du calendrier, sur « Comprendre » d'un titre en grand ou sur « Comprendre
     ce chiffre » du compte à rebours ouvre l'explication (#mt-nx) : ce que ça veut dire, pourquoi ça compte, la
     lecture pour le Nasdaq (« d'habitude… »), l'ampleur habituelle, ce qu'il faut surveiller ensuite (l'agenda, la
     Fed, les résultats, les cours de ta salle), le thème, l'heure, la source. Une lecture, jamais un conseil.
   · L'enrichissement par l'IA est optionnel (api/explique.js, seulement si ANTHROPIC_API_KEY est posée sur Vercel) :
     demandé au clic, gardé pour la séance ; sans clé ou en cas d'échec, l'explication à règles reste, sans rien
     casser, et la plaque dit d'où vient la lecture.
   Le moteur (mtNxLire, mtNxLireEvt) n'a besoin d'aucun élément de la page : le test le fait tourner sur de vrais
   titres (outils/tests/mt-news.json).
   ══════════════════════════════════════════════════════════════════ */
var MTNX={ouvert:false,src:null,A:null,M:null,retour:null,ia:{},iaKo:false,tr:{enCours:false,t:0},cache:{},liste:[],maj:0};
Object.assign(MT_ICO,{
  douane:'<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  ia:'<path d="M12 3l1.8 4.7L18.5 9.5 13.8 11.3 12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  capitole:'<path d="M12 3v3M8 9a4 4 0 0 1 8 0"/><path d="M5 11h14M6 11v7M10 11v7M14 11v7M18 11v7M3 21h18M4.5 18h15"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  externe:'<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  comprendre:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5v.6M12 16.6v.4"/>',
  boussole:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  oeilv:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
});

/* ══════════ Le lexique ══════════
   Un motif = des mots entiers, anglais et français, sans tenir compte de la casse ni des accents écrits : « @ » =
   la fin d'un mot (lettres accentuées comprises), « \\d » = un chiffre. */
function mtNxNorme(s){return String(s==null?'':s).replace(/[\u2018\u2019\u02bc\u2032]/g,"'").replace(/[\u201c\u201d\u00ab\u00bb]/g,'"').replace(/[\u00a0\u202f\u2009]/g,' ').replace(/[\u2010-\u2013]/g,'-').replace(/\s+/g,' ').trim()}
function mtNxRe(src){return new RegExp('(?<![\\p{L}\\p{N}])(?:'+String(src).replace(/@/g,'[\\p{L}\\p{N}]*')+')(?![\\p{L}\\p{N}])','iu')}
var MT_NX_V={
  favorable:{n:'Plutôt favorable',c:'Favorable',cls:'fav',g:'<path d="M6 1.6l4.8 8.6H1.2z"/>'},
  defavorable:{n:'Plutôt défavorable',c:'Défavorable',cls:'def',g:'<path d="M6 10.4L1.2 1.8h9.6z"/>'},
  neutre:{n:'Neutre',c:'Neutre',cls:'neu',g:'<circle cx="6" cy="6" r="3.4"/>'},
  double:{n:'À double tranchant',c:'Double tranchant',cls:'dbl',g:'<path d="M6 1.2L10.8 6 6 10.8 1.2 6z"/>'}
};
var MT_NX_AMP=['faible','moyenne','forte'];
/* Les thèmes. m = repères d'importance [motif, poids] (mode « max » : le plus fort compte ; sinon la somme, plafonnée
   à 6) ; bonus = ce qui s'ajoute quand le thème est là ; contre = ce qui l'affaiblit (une obligation allemande…) ;
   plus / moins = les signaux plutôt favorables / défavorables pour le Nasdaq ; mv = les seuils d'un « gros
   mouvement » chiffré en % ; def = le verdict sans signal ; amp = l'ampleur habituelle (forte : ce qui la monte) ;
   b = le bloc de la salle dont il prend la couleur ; ff = les annonces liées de l'agenda. Les textes viennent plus bas
   (MT_NX_TX). L'ordre départage deux thèmes à égalité. */
var MT_NX_THEMES=[
  {k:'fed',n:'La Fed',i:'banque',b:'fed',mode:'max',def:'neutre',amp:'moyenne',ff:'fomc|fed|federal funds|powell|warsh',
   m:[["powell|warsh|fomc|federal reserve|r[ée]serve f[ée]d[ée]rale|fed chair@|pr[ée]sident@? de la fed|banque centrale am[ée]ricaine|fed(?:'s)? (?:interest )?rate decision",3],
      ["fed'?s [a-z]+|[a-z]+ de la fed|fed (?:governor|president|official|member|vice chair)s?|(?:gouverneur|membre|responsable|vice-pr[ée]sident)e?s? de la fed|hassett|fed independence|ind[ée]pendance de la fed",2],
      ['fed',1]],
   contre:[['(?:ahead of|before|awaiting|in the run-up to|avant|en amont d[eu]|dans l\'attente d[eu]) (?:the |le |la |les |l\')?(?:us |am[ée]ricains? )?(?:fomc|fed(?: decision| meeting)?|r[ée]union de la fed|d[ée]cision de la fed)',-2]],
   bonus:[['rates?|rate[- ]?(?:cut|hike)s?|interest|hikes?|hiking|cuts?|cutting|easing|tighten@|inflation|disinflation@|policy|balance sheet|independence|overheating|prices?|labou?r market|economy|growth|gdp|taux|hausses?|baisses?|assouplissement|resserrement|politique mon[ée]taire|ind[ée]pendance|surchauffe|d[ée]sinflation@|prix|march[ée] du travail|[ée]conomie|croissance|pib',1]],
   plus:['rate[- ]?cuts?|cut@ (?:interest )?rates|cutting rates|lower rates|bigger cut|larger cut|(?:50|75) ?(?:bp|bps|basis[- ]points?) cut|in favou?r of (?:a )?(?:\\d+ ?(?:bp|bps) )?cut|easing|ease policy|dovish|disinflation@|not (?:an economy that is )?overheating|not seeing (?:broad )?(?:price pressure|inflation)|no sign@? (?:that )?(?:the )?labou?r market is (?:contributing|adding) to inflation|inflation (?:is )?(?:cooling|easing|moderating|slowing|falling)|2% inflation (?:is )?not (?:some )?(?:a )?unicorn|baisses? des taux|baisser (?:les|ses) taux|assouplissement|accommodant@|d[ée]sinflation@|pas (?:d\'une |d\'|une )?[ée]conomie en surchauffe|ne surchauffe pas|aucun signe|ne constate pas de pression|forces d[ée]sinflationnistes|pas une licorne'],
   moins:['(?:a )?(?:december |rate )?cuts? (?:in \\w+ )?(?:is )?(?:not|far from) a foregone conclusion|not a foregone conclusion|far from (?:a )?foregone|dissent@ (?:against|in favou?r of (?:no|holding))|oppos@ (?:the|a|another) (?:rate )?cut|against (?:the|a|another) (?:rate )?cut|n\'est pas (?:acquise?|jou[ée]e? d\'avance)|pas (?:encore )?acquise?|contre (?:la|une) baisse|rate[- ]?hikes?|interest[- ]?rate hike|hike@? (?:interest )?rates|raise@? (?:interest )?rates|raising rates|more hikes|further hikes|(?:september|october|december|another|one more) hike|tighten@|hawkish|higher for longer|restrictive|(?:no rush|not (?:ready|in a hurry|in a rush)|premature|too early|no need) to (?:cut|lower)(?: (?:interest )?rates)?(?: (?:further|again|any further))?|inflation (?:is )?(?:still )?too high|inflation (?:is )?(?:enduring|sticky|persistent|stubborn)|inflation problem|push(?:es|ing)? up prices|impact of ai investment on (?:us )?inflation|upside risks? to inflation|acting makes sense|doing something about inflation|hausses? des taux|hausse en septembre|relever (?:les|ses) taux|resserrement|restrictive?|pas press[ée]e? de baisser(?: (?:les|ses) taux)?|trop t[ôo]t pour baisser(?: (?:les|ses) taux)?|inflation (?:reste |est )?(?:trop [ée]lev[ée]e|durable|tenace|persistante)|faire monter les prix|probl[èe]me d\'inflation|impact des investissements dans l\'ia sur l\'inflation|logique d\'agir|contre l\'inflation est logique']},
  {k:'taux',n:'Taux et obligations',i:'obligation',b:'oblig',def:'neutre',amp:'moyenne',ff:'auction|bond|treasury|cpi|ppi',
   m:[['bond (?:market )?(?:sell[- ]?off|rout|crash)|krach obligataire|yields? (?:surge|spike|soar|jump)@|rendements? (?:s\'envolent|bondissent|flambent)|flamb[ée]e des rendements',3],
      ['surge in (?:bond )?yields|rising yields|higher yields|hausse des rendements|treasury yields?|us yields?|(?:2|5|10|30)-year (?:yield|treasury|treasuries|note|bond)s?|rendements? (?:des )?(?:bons du tr[ée]sor|am[ée]ricains?|(?:à|a) (?:2|5|10|30) ans)|taux (?:à|a) (?:2|10|30) ans|(?:10|20|30)-?(?:year|y|yr) (?:note|bond) auction|adjudication@? (?:de |d\')?(?:obligations?|bons?) (?:à|a) (?:10|20|30) ans',2],
      ['yields?|rendements?|treasur(?:y|ies)|bons du tr[ée]sor|obligataire@|bonds?',1]],
   contre:[['bunds?|bobl|schatz|gilts?|jgbs?|oats?|btps?|german@|allemand@|japonais@|britanni@',-2]],
   plus:['yields? (?:fall|fell|drop|slide|slid|decline|ease|eased|retreat|dip|tumble)@|lower yields|falling yields|bond rally|treasur(?:y|ies) rall(?:y|ies)|strong demand|rendements? (?:en )?(?:baisse|recul)@|rendements? (?:baissent|reculent|refluent)|forte demande'],
   moins:['yields? (?:rise|rose|jump|climb|surge|spike|soar)@|higher yields|rising yields|bond (?:sell[- ]?off|rout)|surge in (?:bond )?yields|tail(?:s|ed)?|weak demand|not yet seen (?:the )?peak in (?:us )?(?:treasury )?yields|peak in (?:treasury )?yields|rendements? (?:en )?hausse|hausse des rendements|rendements? (?:montent|grimpent|bondissent|s\'envolent)|flamb[ée]e des rendements|faible demande|pas encore atteint (?:son|le) pic']},
  {k:'inflation',n:'Inflation',i:'flamme',b:'chrono',def:'neutre',amp:'moyenne',ampF:'cpi|pce|consumer price',ff:'cpi|ppi|pce|inflation|price',
   m:[['cpi|ppi|pce|consumer price index|producer price index|indice des prix',3],
      ['inflation|prices? paid|wage growth|hausse des prix|prix pay[ée]s|croissance des salaires',2],
      ['prices|prix|wages?|salaires?|cost of living|co[uû]t de la vie',1]],
   // « avant le CPI » : l'annonce n'est pas encore tombée, le titre n'en dit rien.
   contre:[['(?:ahead of|before|awaiting|in the run-up to|avant|en amont d[eu]|dans l\'attente d[eu]) (?:the |le |la |les |l\')?(?:us |am[ée]ricains? )?(?:cpi|ppi|pce|inflation|indice des prix)',-2]],
   plus:['cool(?:er|ing|s|ed)?|soft(?:er|ening)?|slow(?:s|ed|ing|er)|eas(?:e|es|ed|ing)|lower than expected|below (?:expectations|forecasts?|estimates)|disinflation@|moderat@|refroidi@|ralenti@|plus faible@? que pr[ée]vu|en dessous des attentes|d[ée]sinflation@|mod[ée]r@'],
   moins:['hot(?:ter)?|accelerat@|re-?accelerat@|sticky|persistent|enduring|higher than expected|above (?:expectations|forecasts?|estimates)|surg@|jump@|spik@|soar@|too high|push(?:es|ing)? up prices|plus (?:fort|[ée]lev[ée])e?s? que pr[ée]vu|au-dessus des attentes|acc[ée]l[èée]r@|tenace|persistant@|durable|trop [ée]lev[ée]e|faire monter les prix']},
  {k:'emploi',n:'Emploi',i:'personnes',b:'chrono',def:'double',amp:'moyenne',ampF:'non[- ]?farm|payrolls?|nfp',ff:'claims|non-farm|employment|unemployment|jolts|adp|payroll',
   m:[['non[- ]?farm|payrolls?|nfp|emplois non agricoles',3],
      ['jobless claims|unemployment (?:claims|rate)|initial claims|layoffs|job cuts|mass layoffs|inscriptions? au ch[ôo]mage|taux de ch[ôo]mage|licenciements?|suppressions? d\'emplois',2],
      ['jobs?|employment|hiring|labou?r market|unemployment|emplois?|embauches?|march[ée] du travail|ch[ôo]mage',1]],
   contre:[['(?:ahead of|before|awaiting|in the run-up to|avant|en amont d[eu]|dans l\'attente d[eu]) (?:the |le |la |les |l\')?(?:us |am[ée]ricains? )?(?:nfp|non[- ]?farm|payrolls|jobs (?:report|data)|employment report|rapport sur l\'emploi|chiffres de l\'emploi)',-2]],
   plus:[],
   moins:['mass layoffs|recession|r[ée]cession|licenciements massifs|vague de licenciements']},
  {k:'croissance',n:'Croissance et consommation',i:'usine',b:'chrono',def:'double',amp:'moyenne',ff:'gdp|retail|ism|pmi|confidence|sentiment|durable|industrial',
   m:[['recession|r[ée]cession|stagflation|gdp|pib|gross domestic product|produit int[ée]rieur brut',3],
      ['retail sales|ventes au d[ée]tail|ism|consumer (?:spending|confidence|sentiment)|d[ée]penses de consommation|confiance des m[ée]nages|moral des m[ée]nages|durable goods|biens durables|soft landing|hard landing|atterrissage (?:en douceur|brutal)',2],
      ['economy|economic growth|growth outlook|growth|[ée]conomie|croissance|pmi|industrial production|production industrielle',1]],
   plus:['soft landing|atterrissage en douceur|resilient|robust|rebound@|stronger than expected|expan(?:ds|sion)|meilleur@? que pr[ée]vu|plus fort@? que pr[ée]vu|rebond@|r[ée]sist@'],
   moins:['recession|r[ée]cession|stagflation|contract(?:s|ion|ed)|slowdown|shrink@|weaker than expected|hard landing|downturn|ralentissement|contraction|se contracte|plus faible@? que pr[ée]vu|atterrissage brutal|repli de l\'activit[ée]']},
  {k:'douane',n:'Droits de douane',i:'douane',b:'lourds',def:'neutre',amp:'forte',ff:'trump|tariff|trade',
   m:[['tariffs?|droits? de douane|trade war|guerre commerciale|section (?:232|301)|reciprocal (?:tariffs?|duties)|surtaxes?',3],
      ['trade (?:deal|talks|agreement|truce|negotiations?|tensions?)|accord commercial|n[ée]gociations? commerciales?|tr[êe]ve commerciale|tensions? commerciales?|import (?:duties|taxes?|levies)|duties|levies|customs|taxes? (?:douani[èe]res?|(?:à|a) l\'importation)|douanes?',2],
      ['trade|commerce|exports?|imports?|exportations?|importations?',1]],
   plus:['deal|agreement|truce|pause@|paus(?:es|ed)|exempt@|exclusions?|delay@|postpon@|lower@? tariffs|cut@? tariffs|reduc@ tariffs|roll(?:s|ed)? back|rollback|extend@ (?:the )?truce|progress|breakthrough|accords?|tr[êe]ve|suspen@|exon[ée]r@|report@|reporter|baisse@? des droits|r[ée]duction@? des droits|progr[èe]s|avanc[ée]e|d[ée]tente'],
   moins:['tariffs? (?:will |would |are set to |to )?(?:start|begin|take effect|kick in)|impos@|new tariffs|higher tariffs|raise@? tariffs|hike@? tariffs|increase@? tariffs|\\d+ ?% (?:tariffs?|duties)|tariffs? of \\d+|retaliat@|threat@|escalat@|trade war|ban@|nouveaux droits|droits suppl[ée]mentaires|hausse@? des droits|repr[ée]sailles|menac@|escalade|guerre commerciale|interdi@|entre(?:ront|nt)? en vigueur']},
  {k:'chine',n:'Chine',i:'globe',b:'carte',def:'neutre',amp:'moyenne',ff:'china|cny',
   m:[['china|chinese|chine|chinois@|xi jinping|rare earths?|terres rares',2],
      ['beijing|p[ée]kin|pboc|people\'s bank of china|banque populaire de chine|yuan|renminbi|huawei|alibaba|byd|tencent',1]],
   bonus:[['deal|agreement|talks|truce|stimulus|export (?:controls?|curbs|ban|restrictions)|restrict@|sanctions?|tariffs?|rate cut|cuts? (?:interest )?rates|accord|n[ée]gociations?|tr[êe]ve|plan de relance|restrictions?|droits de douane|baisse@? des taux',1]],
   plus:['stimulus|support measures|rate cut|cuts? (?:interest )?rates|deal|agreement|talks|truce|plan de relance|mesures? de soutien|relance|baisse@? des taux|accord|tr[êe]ve|n[ée]gociations?'],
   moins:['ban@|export (?:curbs|controls|restrictions|ban)|restrict@|retaliat@|sanction@|tensions?|taiwan|probe|investigation|blacklist@|entity list|interdi@|restriction@|repr[ée]sailles|ta[ïi]wan|enqu[êe]te|liste noire']},
  {k:'geo',n:'Géopolitique',i:'globe',b:'carte',def:'neutre',amp:'moyenne',ampF:'hormuz|ormuz|aramco|oil facilit@|tanker|p[ée]trolier',ff:'trump|oil|crude',
   m:[['war|wars|warfare|invasion|invad@|guerre|envahi@',2],
      ['attack@|strikes?|struck|airstrikes?|missiles?|drones?|explosions?|blasts?|booms?|projectiles?|warplanes?|bombing|shelling|intercept@|military operation|op[ée]ration militaire|(?<!s\')attaqu@|frappes?|bombardement@|tirs?|avions? de guerre|heurt[ée]@',2],
      ['hormuz|ormuz|aramco|oil (?:facilit(?:y|ies)|tankers?|infrastructure|port)|tankers?|p[ée]troliers?|installations? p[ée]troli[èe]res?|port p[ée]trolier|red sea|mer rouge|bab al-mandeb|strait|d[ée]troit|(?:container |cargo |merchant )?ships|container ship|vessels?|navires?|porte-conteneurs',2],
      ['ceasefire|truce|peace (?:talks|deal|plan)|cessez-le-feu|tr[êe]ve|accord de paix|pourparlers de paix',2],
      ['iran@|irgc|cgri|israel@|isra[ëe]l@|gaza|hezbollah|houthi@|yemen@|y[ée]men@|saudi@|saoudien@|arabie saoudite|riyadh|riyad|nato|otan|north korea|cor[ée]e du nord|pyongyang|taiwan|ta[ïi]wan',1],
      ['sanctions?|nuclear|nucl[ée]aire|troops|troupes|military|militaire@|threat@|menac@|incident',1]],
   plus:['ceasefire|truce|peace|de[- ]?escalat@|danger has passed|all clear|shipping is safe|safe passage|la navigation est s[ûu]re|talks (?:resume|progress)|negotiations? (?:resume|progress)|end (?:the )?war|ending the war|cessez-le-feu|tr[êe]ve|paix|d[ée]sescalade|le danger est pass[ée]|fin de la guerre|mettre fin (?:à|a) la guerre|reprise des n[ée]gociations'],
   moins:['attack@|strikes?|struck|airstrikes?|missiles?|explosions?|blasts?|booms?|projectiles?|war|invasion|threat@|escalat@|retaliat@|closed|clos(?:ing|ure)|blockade|seiz@|caught fire|on fire|evacuat@|killed|targeting|risk of drone|incident|broken (?:the )?ceasefire|violat@ (?:the )?ceasefire|(?<!s\')attaqu@|boums?|d[ée]tonations?|cibl@|frappes?|heurt[ée]@|explosions?|guerre|menac@|escalade|repr[ée]sailles|ferm[ée]e?|blocus|saisi@|pris feu|[ée]vacu@|tu[ée]s|morts?|rompu le cessez-le-feu']},
  {k:'lourds',n:'Les poids lourds du Nasdaq',i:'lourds',b:'lourds',def:'neutre',amp:'moyenne',ff:'',
   m:[['nvidia|apple|microsoft|amazon|aws|meta platforms|meta|facebook|instagram|whatsapp|alphabet|google|youtube|broadcom|tesla|netflix|costco|\\$(?:nvda|aapl|msft|amzn|meta|googl?|avgo|tsla|nflx|cost)',2]],
   bonus:[['earnings|results|eps|revenue|guidance|outlook|forecast|beats?|miss(?:es|ed)?|r[ée]sultats?|chiffre d\'affaires|b[ée]n[ée]fices?|pr[ée]visions?|perspectives?|d[ée]passe@|manque@',2],
          ['antitrust|doj|ftc|lawsuit|sued|fine[sd]?|probe|investigation|recall|ban@|downgrade@|upgrade@|buyback|acquisition|acquire@|merger|takeover|layoffs?|job cuts|cut@ [\\d,.]+ (?:corporate )?(?:jobs|roles|positions)|to cut (?:about |some )?(?:\\d+% of )?(?:its )?(?:staff|workforce)|stock split|price target|amende@|enqu[êe]te|proc[èe]s|rappel|rachat@|fusion|licenciements?|suppressions? (?:de|d\'environ) [\\d  ]+ (?:postes|emplois)',1]],
   mv:[1.5,3],
   plus:['beat@|tops? (?:estimates|expectations)|record|raises? (?:guidance|outlook|forecast|dividend)|strong|surg@|jump@|soar@|rall@|ris(?:e|es|ing)|gain@|higher|upgrade@|buyback|invest@|stakes? in|partnership|deal|approv@|wins? (?:an |the |its )?(?:appeal|case|ruling|lawsuit|trial)|won (?:an |the |its )?(?:appeal|case|ruling|lawsuit|trial)|remporte|d[ée]pass@|rel[èe]ve|bondi@|grimp@|progress@|hausse|rel[èe]vement|rachat@|investi@|partenariat|accord|autoris@|s\'envol@|entre au capital'],
   moins:['miss@|below (?:estimates|expectations)|cut@ (?:guidance|outlook|forecast)|lower@ (?:guidance|outlook|forecast)|weak@|fall@|fell|drop@|slid@|plung@|tumbl@|sink@|lower|downgrade@|antitrust|lawsuit|sued|fine[sd]?|probe|investigation|recall|delay@|degraded|outage|manqu@|abaiss@|faible@|chut@|recul@|plong@|d[ée]gringol@|baisse|d[ée]grad@|proc[èe]s|amende@|enqu[êe]te|rappel@|retard@|panne']},
  {k:'semis',n:'Semi-conducteurs',i:'puce',b:'lourds',def:'neutre',amp:'moyenne',ff:'',
   m:[['export controls?|export (?:curbs|restrictions|ban|licen[cs]es?)|contr[ôo]les? (?:des|aux|(?:à|a) l\')exportations?|restrictions? (?:(?:à|a) l\')?exportations?',3],
      ['semiconductors?|chipmakers?|chips?|semi-?conducteurs?|puces?|fondeurs?|gpus?|nvidia|broadcom|amd|tsmc|asml|micron|sk hynix',2],
      ['intel corp@|intel\'?s (?:ceo|shares|stock|earnings|results|chips?|foundry)|\\$intc|qualcomm|arm holdings|marvell|lam research|applied materials|texas instruments',1]],
   bonus:[['earnings|results|revenue|guidance|beats?|miss(?:es|ed)?|r[ée]sultats?|chiffre d\'affaires|pr[ée]visions?',1],
          ['multi-?billion@?|plusieurs milliards',1]],
   mv:[2,4],
   plus:['orders?|demand|beat@|tops?|record|raises? (?:guidance|outlook|forecast)|invest@|stakes? in|partnership|deal|approv@|licen[cs]e@? (?:granted|approved)|allowed to (?:sell|ship)|commandes?|demande|d[ée]pass@|rel[èe]ve|investi@|partenariat|accord|autoris@'],
   moins:['export (?:controls?|curbs|restrictions|ban)|ban@|curb@|restrict@|probe|antitrust|shortage@|miss@|cut@ (?:guidance|outlook|forecast)|delay@|tariffs?|sell[- ]?off|selloff|slump@|plung@|tumbl@|contr[ôo]les? (?:des|aux|(?:à|a) l\')exportations?|interdi@|restriction@|enqu[êe]te|p[ée]nurie@|abaiss@|retard@|droits de douane|chut@|d[ée]gringol@|vente massive']},
  {k:'resultats',n:'Résultats d’entreprises',i:'barres',b:'lourds',def:'neutre',amp:'faible',ff:'',
   m:[['earnings|q[1-4] (?:\\d{4} )?(?:results|earnings|revenue|sales)|eps|guidance|r[ée]sultats? (?:trimestriels|du t\\d|annuels)|b[ée]n[ée]fice par action',1],
      ['beats? (?:estimates|expectations)|miss(?:es|ed)? (?:estimates|expectations)|raises? (?:guidance|outlook)|cuts? (?:guidance|outlook)',1]],
   mv:[3,6],
   plus:['beat@|tops? (?:estimates|expectations)|record|raises? (?:guidance|outlook|forecast|dividend)|strong|d[ée]pass@|rel[èe]ve|record'],
   moins:['miss@|below (?:estimates|expectations)|cut@ (?:guidance|outlook|forecast)|lower@ (?:guidance|outlook|forecast)|weak@|manqu@|abaiss@|faible@']},
  {k:'petrole',n:'Pétrole et énergie',i:'baril',b:'chrono',def:'neutre',amp:'faible',ampF:'opec|opep|supply (?:disruption|shock)|hormuz|ormuz',ff:'crude|oil|opec',
   m:[['opec\\+? (?:agrees|decides|cuts|raises|hikes|boosts|to (?:cut|raise|increase|boost))|opep\\+? (?:d[ée]cide|r[ée]duit|augmente|rel[èe]ve)|output cuts?|production cuts?|supply (?:disruption|shock|outage)|r[ée]duction de (?:la )?production|choc d\'offre',3],
      ['oil (?:price|prices|supply|output|production|exports?)|crude (?:oil )?(?:price|prices|output|supply|exports?|production)|prix du (?:p[ée]trole|brut)|production de (?:p[ée]trole|brut)|offre de p[ée]trole|output (?:recover@|rose|rises|jump@|fell|falls|drop@|plung@|slump@)|(?:la )?production (?:s\'est r[ée]tablie|a rebondi|a chut[ée]|s\'est effondr[ée]e)',2],
      ['opec\\+?|opep\\+?',1],
      ['oil|crude|brent|wti|p[ée]trole|brut|barils?|barrels?|bpd|refiner(?:y|ies)|raffinerie@|diesel|gasoline|essence',1]],
   mv:[2,4],
   plus:['(?:oil|crude|brent|wti|prices?) (?:fall@|fell|drop@|slid@|slump@|tumbl@|plung@|declin@|lower)|lower (?:oil|crude) prices|(?:oil|crude|brent|wti) (?:futures )?(?:down|lower) \\d|(?:output|production|supply) (?:rises|rose|recover@|increase@|up)|increase@ (?:output|production)|rais@ (?:output|production)|boost@ (?:output|production)|inventor(?:y|ies) build|baisse (?:du|des) (?:prix|cours|p[ée]trole|brut)|(?:p[ée]trole|brut|prix) (?:recule|baisse|chute|plonge)|hausse de (?:la|sa) production|augment@ (?:la|sa) production|production (?:s\'est )?(?:r[ée]tablie|redress[ée]e|en hausse|a rebondi)'],
   moins:['(?:oil|crude|brent|wti|prices?) (?:surg@|jump@|spik@|soar@|climb@|ris(?:e|es|ing)|rall@|higher)|higher (?:oil|crude) prices|(?:oil|crude|brent|wti) (?:futures )?(?:up|higher) \\d|oil prices? exceed@|cut@ (?:output|production)|output cuts?|production cuts?|supply (?:disruption|shock|outage)|disrupt@|shortage@|struck|attack@|hormuz|hausse (?:du|des) (?:prix|cours|p[ée]trole|brut)|(?:p[ée]trole|brut|prix) (?:bondit|flambe|s\'envole|grimpe|monte)|flamb[ée]e du p[ée]trole|r[ée]duction de (?:la )?production|baisse de (?:la )?production|perturbation@|p[ée]nurie@|ormuz|d[ée]passe@ les niveaux']},
  {k:'dollar',n:'Dollar et devises',i:'devise',b:'briefing',def:'neutre',amp:'faible',ampF:'carry trade|intervention|d[ée]bouclage',ff:'boj|bank of japan',
   m:[['carry trade|d[ée]bouclage|yen intervention|intervention (?:on|in) (?:the )?(?:yen|currency|fx)|intervention sur le yen|boj (?:hike|raise@|rate)|bank of japan (?:hike|raise@|rate)|banque du japon (?:rel[èe]ve|rel[eè]vement)',3],
      ['dollar|dxy|greenback|billet vert',2],
      ['yen|boj|bank of japan|banque du japon|currency|devises?',1]],
   mv:[0.8,1.5],
   plus:['(?:dollar|dxy)(?: index)? (?:fall@|drop@|slid@|weak@|declin@|slump@|tumbl@)|weaker dollar|dollar weakness|recul du dollar|baisse du dollar|dollar (?:recule|baisse|faiblit)'],
   moins:['(?:dollar|dxy)(?: index)? (?:surg@|jump@|ris@|strength@|rall@|soar@|climb@)|stronger dollar|dollar strength|carry trade|intervention|boj (?:hike@|rais@)|hausse du dollar|dollar (?:bondit|grimpe|monte|s\'envole)|d[ée]bouclage']},
  {k:'marche',n:'Le marché',i:'vague',b:'niveaux',def:'neutre',amp:'moyenne',ff:'',
   m:[['nasdaq|ndx|nq futures|tech stocks|valeurs technologiques|actions technologiques',3],
      ['s&p 500|s&p|spx|es futures|wall street|dow jones|dow|russell|stock market|global stocks|equities|bourses?|march[ée]s? (?:des )?actions',2],
      ['stocks|shares|futures|vix|sell[- ]?off|selloff|rally|crash|record high|plus haut historique|actions|contrats (?:à|a) terme|vente massive|krach|rebond',1]],
   mv:[0.8,1.5],
   plus:['ris@|rall@|jump@|gain@|surg@|soar@|climb@|higher|record high|rebound@|up \\d|hausse|progress@|grimp@|bondi@|rebond@|record|s\'envol@'],
   moins:['drop@|fall@|fell|slid@|tumbl@|plung@|sink@|sank|lower|sell[- ]?off|selloff|crash@|down \\d|vix (?:spike@|jump@|surg@)|baisse|recul@|chut@|plong@|d[ée]gringol@|vente massive|krach']},
  {k:'budget',n:'Budget américain',i:'capitole',b:'oblig',def:'neutre',amp:'moyenne',ff:'',
   m:[['government shutdown|shutdown|debt (?:ceiling|limit)|default on (?:us )?debt|us (?:credit )?(?:rating )?downgrade|downgrade@? (?:the )?us|fermeture (?:du gouvernement|des administrations)|plafond de la dette|d[ée]faut de paiement|d[ée]gradation de la note (?:des [ée]tats-unis|am[ée]ricaine)',3],
      ['treasury secretary|secr[ée]taire (?:am[ée]ricain )?au tr[ée]sor|bessent|deficit|d[ée]ficit|federal budget|budget f[ée]d[ée]ral|spending bill|stopgap|continuing resolution|appropriations|tax cuts?|baisses? d\'imp[ôo]ts|refunding',1]],
   plus:['deal|agreement|avert@|passes|passed|signs?|signed|ends?|reopen@|accord|[ée]vit@|adopt[ée]@|sign[ée]@|fin d[ue]|r[ée]ouverture'],
   moins:['shutdown (?:begins|starts|looms)|government shuts|default@|downgrade@|fails?|failed|deficit (?:widens|soars|balloons)|d[ée]faut|d[ée]gradation|[ée]chec|creus@']},
  {k:'credit',n:'Banques et crédit',i:'banque',b:'oblig',def:'defavorable',amp:'moyenne',ff:'',
   m:[['bank (?:failure|collapse|run)|banking crisis|deposit (?:outflows?|flight)|credit (?:event|crunch|crisis)|contagion|faillite bancaire|crise bancaire|ru[ée]e bancaire',3],
      ['regional banks?|private credit|credit (?:stress|spreads?|terms)|bankruptcy|chapter 11|insolvency|banques r[ée]gionales|cr[ée]dit priv[ée]|faillite|conditions de cr[ée]dit',2]],
   plus:['rescue|backstop|support|sauvetage|soutien'],
   moins:['failure|collapse|run|crisis|outflows?|contagion|bankruptcy|insolvency|faillite|crise|fuite|effondrement']},
  {k:'ia',n:'Intelligence artificielle',i:'ia',b:'lourds',def:'neutre',amp:'faible',ff:'',
   m:[['ai (?:bubble|capex|spending|investments?|boom|selloff|sell-off)|bulle de l\'ia|d[ée]penses (?:dans|en) (?:l\')?ia|investissements? (?:dans|en) (?:l\')?ia|capex|data cent(?:er|re)s?|centres? de donn[ée]es|hyperscalers?',2],
      ['artificial intelligence|intelligence artificielle|ai|ia|openai|anthropic|chatgpt|gpt-?\\d@|gemini|llms?',1]],
   plus:['invest@|spending (?:boost|increase@|rise@)|capex (?:rais@|increase@|rise@|boost@)|orders?|demand|deal|partnership|investi@|hausse des d[ée]penses|commandes?|demande|accord|partenariat'],
   moins:['bubble|spending cut@|capex cut@|cut@ (?:ai )?(?:spending|capex)|slowdown|ai fears?|selloff|sell[- ]?off|degraded|outage|bulle|r[ée]duction des d[ée]penses|ralentissement|vente massive|panne']},
  {k:'immobilier',n:'Immobilier',i:'maison',b:'chrono',def:'double',amp:'faible',ff:'home|housing|building',
   m:[['housing|home sales|mortgage@?|immobilier|logements?|hypoth[ée]caire@',1]],plus:[],moins:[]},
  {k:'autre',n:'Actualité',i:'fil',b:'fil',def:'neutre',amp:'faible',ff:'',m:[],plus:[],moins:[]}
];
var MT_NX_TH={};
// Les familles de thèmes : A la macro, B les entreprises, C le monde (un thème secondaire ne donne son ton qu'à sa famille).
var MT_NX_GR={fed:'A',taux:'A',inflation:'A',emploi:'A',croissance:'A',budget:'A',credit:'A',immobilier:'A',dollar:'AC',
  lourds:'B',semis:'BC',resultats:'B',ia:'B',marche:'ABC',geo:'C',petrole:'C',douane:'BC',chine:'BC',autre:''};
MT_NX_THEMES.forEach(function(T){
  T.mR=(T.m||[]).map(function(x){return [mtNxRe(x[0]),x[1]]});
  T.bR=(T.bonus||[]).map(function(x){return [mtNxRe(x[0]),x[1]]});
  T.cR=(T.contre||[]).map(function(x){return [mtNxRe(x[0]),x[1]]});
  T.pR=(T.plus||[]).map(mtNxRe);T.nR=(T.moins||[]).map(mtNxRe);
  T.aR=T.ampF?mtNxRe(T.ampF):null;T.ffR=T.ff?new RegExp(T.ff,'i'):null;
  MT_NX_TH[T.k]=T;
});
/* Jamais importants : ce qui ne dit rien de neuf (expirations d'options, indices de peur et d'avidité, débuts et fins
   de discours, adjudications de bons à court terme, résumés de séance, cours de clôture du pétrole…). [motif, sauf
   gros mouvement chiffré] — un cours de clôture qui bouge de plus de 3 % redevient une nouvelle. */
var MT_NX_EXCL=[
  ['option expir@|expiration@? des options|fx options? expir@'],
  ['fear (?:&|and) greed|peur et (?:de )?(?:la )?cupidit[ée]|indice de peur'],
  ['concludes (?:his|her|their|its|the|remarks|speech|event|testimony)@?|conclut (?:son|sa|l\'[ée]v[ée]nement|le discours)|ends (?:his |her |their )?(?:remarks|speech|testimony|press conference)|ends remarks|termine son (?:discours|intervention)|begins? (?:his |her )?(?:remarks|speech|speaking)|commence son discours|due to speak|scheduled to speak|to speak (?:at|on)|doit s\'exprimer|prendra la parole|live:|en direct ?:'],
  ['\\d+-(?:week|month) bills?|bill auction|(?:3|6)-month bill|bons? (?:du tr[ée]sor )?(?:à|a) \\d+ (?:semaines|mois)|billets? (?:à|a) \\d+ mois'],
  ['fed bids for|offres de la fed pour'],
  ['fjelite'],
  ['cftc|commitments of traders|rig count|baker hughes'],
  ['market wrap|session prep|morning juice|week ahead|currency strength chart|moo imbalance|moc imbalance|imf forecasts|monthly report|rapport mensuel|tableau de la force des devises|r[ée]sum[ée] du march[ée]|pr[ée]paration de (?:la )?s[ée]ance'],
  ['futures settle@?|settle at|contrats? (?:à|a) terme .{0,80}s\'[ée]tabli@ (?:à|a)',1],
  ['yuan (?:midpoint|fixing)|sets (?:the )?(?:usd/cny|yuan)|taux pivot du yuan|fixe le (?:taux du )?yuan'],
  ['earnings call|conference call|press briefing|point de presse|conf[ée]rence de presse de la maison']
].map(function(x){return {re:mtNxRe(x[0]),mv:!!x[1]}});
/* Ce qui compte moins (−1) : l'avis d'une banque, d'un gérant, d'un sondage (toujours) ; une agence de notation, une
   source étrangère (banque centrale, gouvernement) qui parle de chez elle (sauf un signal fort, de poids 3). Lu dans le
   début du titre : avant les deux-points, sinon ses deux premiers mots. Une source étrangère qui ne parle pas des
   États-Unis compte deux fois moins (−2). */
var MT_NX_AMORTIS=[
  {re:mtNxRe("pimco|goldman(?: sachs)?|jpmorgan|jpm|morgan stanley|bofa|bank of america|citi(?:group)?|ubs|barclays|deutsche bank|nomura|mufg|ing|blackrock|wells fargo|hsbc|bnp(?: paribas)?|soci[ée]t[ée] g[ée]n[ée]rale|natixis|rbc|macquarie|analysts?|strategists?|economists?|fms|fund manager survey|sondage|selon des analystes|analystes?|strat[èe]ges?|[ée]conomistes?"),tj:true},
  {re:mtNxRe("fitch(?: ratings)?|moody'?s|s&p global(?: ratings)?|dbrs|scope ratings"),tj:false},
  {re:mtNxRe("ecb|boe|boj|bok|snb|rba|rbnz|boc|riksbank|norges bank|bce|banque d'angleterre|banque de cor[ée]e|banque du canada|german@|germany|allemand@|french|france|fran[çc]ais@|uk|british|britanni@|eu|european|europ[ée]en@|italy|italian|itali@|spain|spanish|espagnol@|japan@|japonais@|canad@|australi@|dutch|n[ée]erlandais@|swiss|suisse|kazakh@|irish|irlandais@|india@|indien@|brazil@|br[ée]sil@|mexic@|korea@|cor[ée]en@|von der leyen|merz|healey|lagarde|lane|kazakhstan|royaume-uni|mi5|mi6"),tj:false,us:true}
];
var MT_NX_US=mtNxRe("us|u\\.s\\.|usa|united states|america|american@|washington|white house|trump|fed|federal reserve|treasur(?:y|ies)|nasdaq|wall street|s&p|dollar|[ée]tats-unis|am[ée]ricain@|maison blanche|r[ée]serve f[ée]d[ée]rale");
// Les gros mouvements chiffrés : « up 2.4% », « chute de 5 % ».
var MT_NX_MV=mtNxRe('(?:up|down|ris(?:e|es|ing)|rose|fall(?:s|ing)?|fell|jump(?:s|ed)?|drop(?:s|ped)?|gain(?:s|ed)?|los(?:e|es|ing)|lost|surg(?:e|es|ed)|plung(?:e|es|ed)|tumbl(?:e|es|ed)|slid(?:e|es)?|sink(?:s)?|sank|soar(?:s|ed)?|climb(?:s|ed)?|higher|lower|hausse|baisse|bondi@|chut@|recul@|grimp@|progress@|plong@|perd@|gagn@)[^%\\d]{0,24}(\\d+(?:[.,]\\d+)?) ?%');
// Les poids lourds (poids approximatifs dans le Nasdaq 100, les mêmes que l'équation du risque) et les lieux des tensions.
var MT_NX_SOC=[['nvidia|\\$nvda','Nvidia',9],['apple|\\$aapl','Apple',8],['microsoft|\\$msft','Microsoft',8],['amazon|aws|\\$amzn','Amazon',5],
  ['meta platforms|meta|facebook|instagram|whatsapp|\\$meta','Meta',4],['alphabet|google|youtube|\\$googl?','Alphabet (Google)',4],['broadcom|\\$avgo','Broadcom',4],['tesla|\\$tsla','Tesla',3],
  ['netflix|\\$nflx','Netflix',0],['costco|\\$cost','Costco',0],['amd','AMD',0],['tsmc','TSMC',0],['asml','ASML',0],['micron','Micron',0],['intel corp@|intel\'?s (?:ceo|shares|stock|earnings|results|chips?|foundry)|\\$intc','Intel',0],['qualcomm','Qualcomm',0],['openai','OpenAI',0],['anthropic','Anthropic',0]]
  .map(function(x){return {re:mtNxRe(x[0]),n:x[1],p:x[2]}});
var MT_NX_LIEUX=[['hormuz|ormuz','le détroit d’Ormuz'],['iran@|irgc|cgri|t[ée]h[ée]ran','l’Iran'],['saudi@|saoudien@|arabie saoudite|riyadh|riyad|aramco|dhahran','l’Arabie saoudite'],
  ['houthi@|yemen@|y[ée]men@|sanaa','le Yémen'],['israel@|isra[ëe]l@|netanyahu|gaza','Israël'],['red sea|mer rouge|bab al-mandeb','la mer Rouge'],['russia@|russie|kremlin|putin|poutine|moscow|moscou','la Russie'],
  ['ukrain@|zelensk@|kyiv|kiev','l’Ukraine'],['taiwan|ta[ïi]wan','Taïwan'],['north korea|cor[ée]e du nord|pyongyang','la Corée du Nord'],['venezuela','le Venezuela'],['china|chine|beijing|p[ée]kin','la Chine']]
  .map(function(x){return {re:mtNxRe(x[0]),n:x[1]}});

/* ══════════ Les indicateurs (chiffres publiés et annonces du calendrier) ══════════
   haut / bas = le verdict pour le Nasdaq quand le chiffre sort au-dessus / en dessous des attentes ; amp = l'ampleur
   habituelle ; pas = l'écart qui fait une surprise nette (rel = la même chose en part du chiffre attendu) ; fam = le
   thème. L'ordre compte : le plus précis d'abord (« Core CPI » avant « CPI », les prix de l'ISM avant l'ISM). */
var MT_NX_IND=[
  {k:'cpi_core',re:/core cpi|core consumer price|cpi ex(?:cl\.?|cluding)? food/i,n:'Inflation sous-jacente (Core CPI)',fam:'inflation',haut:'defavorable',bas:'favorable',amp:'forte',pas:.1,
   quoi:'La hausse des prix à la consommation sans l’énergie ni l’alimentation, qui varient beaucoup : la mesure de fond de l’inflation.',
   pq:'C’est le chiffre d’inflation que la Fed et le marché regardent en premier : il décide souvent de la direction des taux pour les semaines suivantes.',
   tH:'D’habitude, une inflation sous-jacente plus forte que prévu fait monter les rendements, et le Nasdaq recule, souvent nettement.',
   tB:'D’habitude, une inflation sous-jacente plus faible que prévu fait espérer des baisses de taux : le Nasdaq monte.'},
  {k:'cpi',re:/\bcpi\b|consumer price/i,n:'Inflation (CPI)',fam:'inflation',haut:'defavorable',bas:'favorable',amp:'forte',pas:.1,
   quoi:'La hausse des prix payés par les ménages américains, sur un mois (m/m) ou sur un an (y/y).',
   pq:'Le chiffre d’inflation le plus suivi : il fait bouger les attentes sur la Fed, donc les rendements, donc le Nasdaq.',
   tH:'D’habitude, une inflation plus forte que prévu fait monter les rendements, et le Nasdaq recule, souvent nettement.',
   tB:'D’habitude, une inflation plus faible que prévu fait espérer des baisses de taux : le Nasdaq monte.'},
  {k:'ppi_core',re:/core ppi/i,n:'Prix à la production, hors énergie (Core PPI)',fam:'inflation',haut:'defavorable',bas:'favorable',amp:'moyenne',pas:.1,
   quoi:'Les prix que les entreprises reçoivent pour ce qu’elles vendent, sans l’énergie ni l’alimentation : un signal en amont de l’inflation.',
   pq:'Il annonce parfois l’inflation des mois suivants et entre dans le calcul du PCE, la mesure que vise la Fed.',
   tH:'D’habitude, des prix à la production plus forts que prévu poussent les rendements vers le haut : plutôt défavorable au Nasdaq.',
   tB:'D’habitude, des prix à la production plus faibles que prévu détendent les rendements : plutôt favorable au Nasdaq.'},
  {k:'ppi',re:/\bppi\b|producer price/i,n:'Prix à la production (PPI)',fam:'inflation',haut:'defavorable',bas:'favorable',amp:'moyenne',pas:.2,
   quoi:'Les prix que les entreprises reçoivent pour ce qu’elles vendent : un signal en amont de l’inflation.',
   pq:'Il annonce parfois l’inflation des mois suivants et entre dans le calcul du PCE, la mesure que vise la Fed.',
   tH:'D’habitude, des prix à la production plus forts que prévu poussent les rendements vers le haut : plutôt défavorable au Nasdaq.',
   tB:'D’habitude, des prix à la production plus faibles que prévu détendent les rendements : plutôt favorable au Nasdaq.'},
  {k:'pce_core',re:/core pce/i,n:'Inflation PCE, hors énergie et alimentation',fam:'inflation',haut:'defavorable',bas:'favorable',amp:'moyenne',pas:.1,
   quoi:'L’inflation mesurée sur les dépenses de consommation, sans l’énergie ni l’alimentation : la mesure que vise la Fed (2 %).',
   pq:'C’est la cible officielle de la Fed ; elle est souvent devinée à l’avance grâce au CPI et au PPI, d’où des surprises plus rares.',
   tH:'D’habitude, un PCE plus fort que prévu conforte une Fed ferme : plutôt défavorable au Nasdaq.',
   tB:'D’habitude, un PCE plus faible que prévu rapproche les baisses de taux : plutôt favorable au Nasdaq.'},
  {k:'pce',re:/\bpce\b|personal consumption expenditures? price/i,n:'Inflation PCE',fam:'inflation',haut:'defavorable',bas:'favorable',amp:'moyenne',pas:.1,
   quoi:'L’inflation mesurée sur les dépenses de consommation : la mesure que vise la Fed (2 %).',
   pq:'C’est la cible officielle de la Fed ; elle est souvent devinée à l’avance grâce au CPI et au PPI, d’où des surprises plus rares.',
   tH:'D’habitude, un PCE plus fort que prévu conforte une Fed ferme : plutôt défavorable au Nasdaq.',
   tB:'D’habitude, un PCE plus faible que prévu rapproche les baisses de taux : plutôt favorable au Nasdaq.'},
  {k:'salaires',re:/average hourly earnings|hourly earnings/i,n:'Salaire horaire moyen',fam:'inflation',haut:'defavorable',bas:'favorable',amp:'moyenne',pas:.1,
   quoi:'L’évolution du salaire horaire moyen, publiée avec le rapport sur l’emploi.',pq:'Des salaires qui accélèrent entretiennent l’inflation des services, celle que la Fed a le plus de mal à faire baisser.',
   tH:'D’habitude, des salaires plus forts que prévu font craindre l’inflation : plutôt défavorable au Nasdaq.',tB:'D’habitude, des salaires plus sages que prévu rassurent sur l’inflation : plutôt favorable.'},
  {k:'eci',re:/employment cost/i,n:'Coût de l’emploi (ECI)',fam:'inflation',haut:'defavorable',bas:'favorable',amp:'moyenne',pas:.1,
   quoi:'L’évolution du coût du travail (salaires et avantages) sur un trimestre.',pq:'La Fed le regarde pour juger la pression des salaires sur l’inflation.',
   tH:'D’habitude, un coût de l’emploi plus fort que prévu fait craindre l’inflation : plutôt défavorable.',tB:'D’habitude, un coût plus sage que prévu rassure : plutôt favorable.'},
  {k:'gdp_prix',re:/gdp (?:price|deflator)/i,n:'Prix du PIB',fam:'inflation',haut:'defavorable',bas:'favorable',amp:'faible',pas:.3,
   quoi:'L’inflation mesurée sur toute la production du pays, publiée avec le PIB.',pq:'Un complément aux mesures d’inflation habituelles.',
   tH:'D’habitude, un effet limité ; plus fort que prévu, il pèse un peu.',tB:'D’habitude, un effet limité ; plus faible que prévu, il soutient un peu.'},
  {k:'adp_h',re:/adp.*(?:wkly|weekly)/i,n:'Emplois privés ADP (semaine)',fam:'emploi',haut:'double',bas:'double',amp:'faible',pas:15,
   quoi:'Une estimation hebdomadaire des créations d’emplois dans le privé, selon ADP.',pq:'Un indice rapide, mais partiel : le marché y réagit peu.',
   tH:'D’habitude, peu d’effet ; plus d’emplois que prévu éloigne un peu les baisses de taux.',tB:'D’habitude, peu d’effet ; moins d’emplois que prévu rapproche un peu les baisses de taux.'},
  {k:'adp',re:/\badp\b/i,n:'Emplois privés ADP',fam:'emploi',haut:'double',bas:'double',amp:'moyenne',pas:40,
   quoi:'Les créations d’emplois dans le privé selon ADP, deux jours avant le rapport officiel.',pq:'Un avant-goût du rapport sur l’emploi, mais il le prédit mal : le marché y réagit moins.',
   tH:'Plus d’emplois que prévu : l’économie tient, mais les baisses de taux s’éloignent.',tB:'Moins d’emplois que prévu : les baisses de taux se rapprochent, mais la croissance inquiète.'},
  {k:'nfp',re:/non[- ]?farm|\bnfp\b|payrolls/i,n:'Emplois non agricoles (NFP)',fam:'emploi',haut:'double',bas:'double',amp:'forte',pas:50,
   quoi:'Le nombre d’emplois créés le mois dernier aux États-Unis, hors agriculture : le chiffre le plus suivi du marché du travail.',
   pq:'Il dit si l’économie tient, et si la Fed a de la marge pour baisser ses taux. Le rapport donne en même temps le taux de chômage et les salaires.',
   tH:'Plus d’emplois que prévu : l’économie tient, mais les baisses de taux s’éloignent.',tB:'Moins d’emplois que prévu : les baisses de taux se rapprochent, mais la croissance inquiète.'},
  {k:'chomage',re:/unemployment rate/i,n:'Taux de chômage',fam:'emploi',haut:'double',bas:'double',amp:'forte',pas:.1,inv:true,
   quoi:'La part des actifs qui cherchent un emploi sans en trouver.',pq:'Une hausse rapide du chômage annonce souvent une récession ; la Fed le surveille de près.',
   tH:'Un chômage plus haut que prévu rapproche les baisses de taux, mais fait craindre un ralentissement.',tB:'Un chômage plus bas que prévu : l’économie tient, mais la Fed a moins de raisons de baisser ses taux.'},
  {k:'claims',re:/jobless claims|unemployment claims|initial claims|continuing claims/i,n:'Inscriptions au chômage',fam:'emploi',haut:'favorable',bas:'defavorable',amp:'faible',pas:15,inv:true,
   quoi:'Le nombre de nouvelles inscriptions au chômage de la semaine, publié chaque jeudi.',pq:'Le signal le plus rapide sur l’emploi : une hausse durable montre un marché du travail qui se détend.',
   tH:'D’habitude, plus d’inscriptions que prévu détendent les taux : plutôt un soutien, tant qu’elles ne s’envolent pas (sinon c’est la peur de la récession qui l’emporte).',
   tB:'D’habitude, moins d’inscriptions que prévu montrent un emploi solide : les rendements montent un peu, plutôt défavorable.'},
  {k:'jolts',re:/jolts|job openings/i,n:'Offres d’emploi (JOLTS)',fam:'emploi',haut:'defavorable',bas:'favorable',amp:'moyenne',rel:.04,
   quoi:'Le nombre de postes à pourvoir dans le pays.',pq:'Beaucoup d’offres = un marché du travail tendu, donc une pression sur les salaires et l’inflation.',
   tH:'D’habitude, plus d’offres que prévu éloignent les baisses de taux : plutôt défavorable.',tB:'D’habitude, moins d’offres que prévu montrent un emploi qui se détend : plutôt favorable.'},
  {k:'challenger',re:/challenger/i,n:'Annonces de licenciements (Challenger)',fam:'emploi',haut:'double',bas:'double',amp:'faible',rel:.15,inv:true,
   quoi:'Les suppressions de postes annoncées par les entreprises.',pq:'Un signal sur les intentions des entreprises, souvent noyé par les autres chiffres de l’emploi.',
   tH:'Plus de licenciements annoncés : la croissance inquiète, mais les baisses de taux se rapprochent.',tB:'Moins de licenciements : l’emploi tient.'},
  {k:'retail',re:/retail sales/i,n:'Ventes au détail',fam:'croissance',haut:'double',bas:'double',amp:'moyenne',pas:.3,
   quoi:'Ce que les ménages ont dépensé dans les magasins et en ligne le mois dernier.',pq:'La consommation fait près de 70 % de l’économie américaine.',
   tH:'Des ventes plus fortes que prévu : la croissance tient, mais les taux peuvent monter.',tB:'Des ventes plus faibles que prévu : les taux peuvent baisser, mais la croissance inquiète.'},
  {k:'gdp',re:/\bgdp\b|gross domestic product/i,n:'Croissance (PIB)',fam:'croissance',haut:'double',bas:'double',amp:'moyenne',pas:.5,
   quoi:'La croissance de l’économie américaine sur un trimestre, en rythme annuel.',pq:'La photo d’ensemble de l’économie ; la première estimation (« advance ») fait le plus réagir.',
   tH:'Une croissance plus forte que prévu : bon pour les profits, mais les taux peuvent monter.',tB:'Une croissance plus faible que prévu : les taux peuvent baisser, mais la récession inquiète.'},
  {k:'ism_prix',re:/ism.*prices|prices paid/i,n:'Prix payés (ISM)',fam:'inflation',haut:'defavorable',bas:'favorable',amp:'moyenne',pas:2,
   quoi:'Les prix que paient les entreprises pour leurs achats, selon l’enquête ISM.',pq:'Un signal avancé de l’inflation.',
   tH:'D’habitude, des prix payés plus hauts que prévu font craindre l’inflation : plutôt défavorable.',tB:'D’habitude, des prix payés plus bas que prévu rassurent : plutôt favorable.'},
  {k:'ism_serv',re:/ism (?:services|non-manufacturing)/i,n:'Services (ISM)',fam:'croissance',haut:'double',bas:'double',amp:'moyenne',pas:1.5,
   quoi:'Le moral des directeurs d’achat des services, la plus grosse part de l’économie : au-dessus de 50, l’activité progresse.',pq:'Un des premiers chiffres du mois sur l’activité ; ses prix payés comptent aussi pour l’inflation.',
   tH:'Une activité plus forte que prévu : la croissance tient, mais les taux peuvent monter.',tB:'Une activité plus faible que prévu : les taux peuvent baisser, mais la croissance inquiète.'},
  {k:'ism_manu',re:/\bism\b/i,n:'Industrie (ISM manufacturier)',fam:'croissance',haut:'double',bas:'double',amp:'moyenne',pas:1.5,
   quoi:'Le moral des directeurs d’achat de l’industrie : au-dessus de 50, l’activité progresse ; en dessous, elle recule.',pq:'Un des premiers chiffres du mois sur l’activité ; ses composantes « prix » et « emploi » comptent aussi.',
   tH:'Une industrie plus forte que prévu : la croissance tient, mais les taux peuvent monter.',tB:'Une industrie plus faible que prévu : les taux peuvent baisser, mais la croissance inquiète.'},
  {k:'pmi',re:/\bpmi\b/i,n:'Indice des directeurs d’achat (PMI)',fam:'croissance',haut:'double',bas:'double',amp:'faible',pas:1,
   quoi:'Le moral des directeurs d’achat (enquête S&P Global) : au-dessus de 50, l’activité progresse.',pq:'Une première lecture de l’activité du mois, moins suivie que l’ISM.',
   tH:'Une activité plus forte que prévu : la croissance tient, mais les taux peuvent monter.',tB:'Une activité plus faible que prévu : les taux peuvent baisser, mais la croissance inquiète.'},
  {k:'umich_inf',re:/(?:uom|michigan).*(?:inflation|expectations)/i,n:'Inflation anticipée (Michigan)',fam:'inflation',haut:'defavorable',bas:'favorable',amp:'moyenne',pas:.2,
   quoi:'L’inflation que les ménages attendent pour l’année, ou les cinq ans, à venir.',pq:'La Fed surveille ces attentes : si elles s’emballent, elle reste ferme.',
   tH:'D’habitude, des attentes d’inflation plus hautes que prévu pèsent : plutôt défavorable.',tB:'D’habitude, des attentes plus basses que prévu rassurent : plutôt favorable.'},
  {k:'umich',re:/uom|michigan|consumer sentiment/i,n:'Moral des ménages (Michigan)',fam:'croissance',haut:'double',bas:'double',amp:'faible',pas:2,
   quoi:'Le moral des ménages américains, selon l’université du Michigan.',pq:'Un indice de la consommation à venir, souvent influencé par les prix de l’essence et la Bourse.',
   tH:'Un moral meilleur que prévu : peu d’effet, la croissance tient.',tB:'Un moral plus bas que prévu : peu d’effet, sauf s’il signale un ralentissement.'},
  {k:'conf',re:/consumer confidence|conference board/i,n:'Confiance des ménages (Conference Board)',fam:'croissance',haut:'double',bas:'double',amp:'faible',pas:3,
   quoi:'La confiance des ménages américains, selon le Conference Board.',pq:'Un indice de la consommation à venir.',
   tH:'Une confiance meilleure que prévu : peu d’effet, la croissance tient.',tB:'Une confiance plus basse que prévu : peu d’effet, sauf s’il signale un ralentissement.'},
  {k:'durables',re:/durable goods/i,n:'Commandes de biens durables',fam:'croissance',haut:'double',bas:'double',amp:'faible',pas:1,
   quoi:'Les commandes d’objets faits pour durer (machines, avions, voitures).',pq:'Un indice de l’investissement des entreprises, très volatil à cause des avions.',
   tH:'Peu d’effet d’habitude ; des commandes fortes disent que l’investissement tient.',tB:'Peu d’effet d’habitude ; des commandes faibles disent que l’investissement ralentit.'},
  {k:'indus',re:/industrial production|capacity utilization/i,n:'Production industrielle',fam:'croissance',haut:'double',bas:'double',amp:'faible',pas:.3,
   quoi:'La production des usines, des mines et de l’énergie.',pq:'Un chiffre de l’industrie, une petite part de l’économie américaine.',
   tH:'Peu d’effet d’habitude.',tB:'Peu d’effet d’habitude.'},
  {k:'empire',re:/empire state|ny empire/i,n:'Industrie de New York (Empire State)',fam:'croissance',haut:'double',bas:'double',amp:'faible',pas:5,
   quoi:'Le moral des industriels de la région de New York.',pq:'Un des premiers chiffres régionaux du mois, très volatil.',tH:'Peu d’effet d’habitude.',tB:'Peu d’effet d’habitude.'},
  {k:'philly',re:/philly|philadelphia/i,n:'Industrie de Philadelphie (Philly Fed)',fam:'croissance',haut:'double',bas:'double',amp:'faible',pas:5,
   quoi:'Le moral des industriels de la région de Philadelphie.',pq:'Un chiffre régional, très volatil.',tH:'Peu d’effet d’habitude.',tB:'Peu d’effet d’habitude.'},
  {k:'nfib',re:/nfib|small business/i,n:'Moral des petites entreprises (NFIB)',fam:'croissance',haut:'double',bas:'double',amp:'faible',pas:2,
   quoi:'Le moral des petites entreprises américaines.',pq:'Un indice de l’économie réelle, que le marché regarde peu.',tH:'Peu d’effet d’habitude.',tB:'Peu d’effet d’habitude.'},
  {k:'redbook',re:/redbook/i,n:'Ventes des grandes enseignes (Redbook)',fam:'croissance',haut:'double',bas:'double',amp:'faible',pas:2,
   quoi:'Les ventes de la semaine dans les grandes chaînes de magasins.',pq:'Un signal rapide de la consommation, que le marché regarde peu.',tH:'Peu d’effet d’habitude.',tB:'Peu d’effet d’habitude.'},
  {k:'logement',re:/housing|home sales|building permits|home prices|case-shiller|nahb|pending home|new home|existing home|mortgage/i,n:'Immobilier',fam:'immobilier',haut:'double',bas:'double',amp:'faible',rel:.04,
   quoi:'L’activité du logement : mises en chantier, permis de construire, ventes et prix des maisons.',pq:'Le logement est très sensible aux taux : il montre comment l’économie encaisse des taux hauts.',
   tH:'Peu d’effet d’habitude ; un logement qui tient dit que l’économie encaisse les taux.',tB:'Peu d’effet d’habitude ; un logement qui cale montre le poids des taux.'},
  {k:'fed_taux',re:/federal funds|fed (?:funds|interest) rate|interest rate decision|rate decision/i,n:'Décision de taux de la Fed',fam:'fed',haut:'defavorable',bas:'favorable',amp:'forte',pas:.25,
   quoi:'Le taux directeur fixé par la Fed (sa fourchette).',pq:'C’est le prix de l’argent pour toute l’économie américaine ; la décision est souvent connue d’avance, le communiqué et la conférence de presse font alors la différence.',
   tH:'Un taux plus haut que prévu (une hausse surprise) fait reculer le Nasdaq, souvent fortement.',tB:'Une baisse plus forte que prévu fait monter le Nasdaq… sauf si elle signale une urgence économique.'},
  {k:'fomc',re:/fomc (?:statement|press|meeting minutes|minutes|economic projections)|monetary policy statement/i,n:'La Fed s’exprime',fam:'fed',haut:'neutre',bas:'neutre',amp:'forte',
   quoi:'Ce que la Fed dit de l’économie et de la suite de ses taux (communiqué, conférence de presse ou compte rendu).',pq:'Le ton compte autant que la décision : un mot de trop sur l’inflation ou sur l’emploi déplace les attentes.',
   tH:'Un ton « faucon » (taux plus hauts, plus longtemps) pèse d’habitude sur le Nasdaq.',tB:'Un ton « colombe » (des baisses de taux en vue) le soutient d’habitude.'},
  {k:'fed_discours',re:/fed chair|fomc member|fed governor|fed vice|powell|warsh/i,n:'Un membre de la Fed s’exprime',fam:'fed',haut:'neutre',bas:'neutre',amp:'moyenne',
   quoi:'Un discours d’un responsable de la Fed.',pq:'Entre deux réunions, ces discours font bouger les attentes sur les taux ; le président de la Fed pèse le plus.',
   tH:'Un ton « faucon » (taux plus hauts, plus longtemps) pèse d’habitude sur le Nasdaq.',tB:'Un ton « colombe » (des baisses de taux en vue) le soutient d’habitude.'},
  {k:'beige',re:/beige book/i,n:'Livre beige de la Fed',fam:'fed',haut:'neutre',bas:'neutre',amp:'faible',
   quoi:'Le tour d’horizon de l’économie dressé par les douze antennes régionales de la Fed.',pq:'Il prépare les réunions de la Fed, mais surprend rarement.',tH:'Peu d’effet d’habitude.',tB:'Peu d’effet d’habitude.'},
  {k:'petrole_stocks',re:/crude oil inventories|crude (?:inventories|stocks)|eia crude|api weekly/i,n:'Stocks de pétrole',fam:'petrole',haut:'neutre',bas:'neutre',amp:'faible',rel:.5,
   quoi:'L’évolution des stocks de brut aux États-Unis sur la semaine (le mercredi).',pq:'Ils font bouger le pétrole ; l’effet sur le Nasdaq est indirect.',
   tH:'Des stocks plus hauts que prévu font plutôt baisser le pétrole : à peine un soutien pour le Nasdaq.',tB:'Des stocks plus bas que prévu font plutôt monter le pétrole : à peine un frein pour le Nasdaq.'},
  {k:'adjudication',re:/auction|bid-to-cover|high yield/i,n:'Adjudication de titres du Trésor',fam:'taux',haut:'neutre',bas:'neutre',amp:'faible',
   quoi:'Le Trésor américain vend de la dette ; la demande se lit dans le rendement obtenu et le taux de couverture.',pq:'Une adjudication boudée (rendement plus haut que prévu) fait monter les taux ; celles à 10 et 30 ans comptent le plus.',
   tH:'Un rendement plus haut que prévu montre une demande faible : plutôt défavorable.',tB:'Un rendement plus bas que prévu montre une demande solide : plutôt favorable.'},
  {k:'prix_import',re:/import prices|export prices/i,n:'Prix à l’importation',fam:'inflation',haut:'defavorable',bas:'favorable',amp:'faible',pas:.3,
   quoi:'L’évolution des prix des produits importés.',pq:'Un petit signal sur l’inflation venue de l’étranger.',tH:'Peu d’effet d’habitude.',tB:'Peu d’effet d’habitude.'},
  {k:'productivite',re:/unit labor costs|productivity/i,n:'Productivité et coûts salariaux',fam:'inflation',haut:'neutre',bas:'neutre',amp:'faible',
   quoi:'Ce que produit une heure de travail, et ce qu’elle coûte.',pq:'Des coûts salariaux qui montent sans gains de productivité nourrissent l’inflation.',tH:'Peu d’effet d’habitude.',tB:'Peu d’effet d’habitude.'},
  {k:'balance',re:/trade balance|current account|goods trade/i,n:'Balance commerciale',fam:'croissance',haut:'neutre',bas:'neutre',amp:'faible',
   quoi:'La différence entre ce que le pays exporte et ce qu’il importe.',pq:'Un chiffre qui bouge peu le marché, sauf en pleine guerre commerciale.',tH:'Peu d’effet d’habitude.',tB:'Peu d’effet d’habitude.'},
  {k:'stocks_ent',re:/business inventories|wholesale inventories/i,n:'Stocks des entreprises',fam:'croissance',haut:'neutre',bas:'neutre',amp:'faible',
   quoi:'Ce que les entreprises ont en stock.',pq:'Un chiffre que le marché regarde à peine.',tH:'Peu d’effet d’habitude.',tB:'Peu d’effet d’habitude.'},
  {k:'budget_fed',re:/federal budget|budget balance|treasury statement/i,n:'Solde budgétaire fédéral',fam:'budget',haut:'neutre',bas:'neutre',amp:'faible',
   quoi:'Le déficit ou l’excédent de l’État fédéral sur le mois.',pq:'Un chiffre que le marché regarde à peine, sauf en période de bras de fer sur la dette.',tH:'Peu d’effet d’habitude.',tB:'Peu d’effet d’habitude.'},
  {k:'tic',re:/\btic\b/i,n:'Achats de titres américains par l’étranger (TIC)',fam:'taux',haut:'neutre',bas:'neutre',amp:'faible',
   quoi:'Ce que les investisseurs étrangers achètent ou vendent de titres américains.',pq:'Un chiffre que le marché regarde à peine.',tH:'Peu d’effet d’habitude.',tB:'Peu d’effet d’habitude.'}
];
var MT_NX_PAYS={USD:'les États-Unis',EUR:'la zone euro',GBP:'le Royaume-Uni',JPY:'le Japon',CNY:'la Chine',CAD:'le Canada',AUD:'l’Australie',NZD:'la Nouvelle-Zélande',CHF:'la Suisse',All:'plusieurs pays'};
// Le pays d'un chiffre publié dans le fil (« US CPI… », « German CPI… »).
function mtNxPaysDe(nom){
  var t=String(nom||'');if(/^US\b/.test(t))return 'USD';
  var P=typeof MT_PAYS!=='undefined'?MT_PAYS:{};
  for(var k in P)if(k!=='USD'&&P[k].test(t))return k;
  return /^(Dutch|Belgian|Austrian|Irish|Finnish|Greek|Portuguese)\b/i.test(t)?'EUR':'';
}
function mtNxInd(titre){var t=String(titre||'');for(var i=0;i<MT_NX_IND.length;i++)if(MT_NX_IND[i].re.test(t))return MT_NX_IND[i];return null}
// Un nombre publié : « 0.4% », « 228K », « 3.99M », « -1.2B » → {v (dans l'unité du chiffre), u (%, K, M, B, T ou ''), s (le texte)}.
function mtNxNombre(s){
  s=String(s||'').trim();var m=/^([+\-−]?)\$?(\d+(?:[.,]\d+)?)\s*([%KMBT]?)/i.exec(s.replace(/,(?=\d{3}\b)/g,''));
  if(!m)return null;var v=parseFloat(m[2].replace(',','.'));if(!isFinite(v))return null;
  return {v:(m[1]==='-'||m[1]==='−'?-v:v),u:m[3].toUpperCase(),s:s};
}
// « US CPI MoM Actual 0.4% (Forecast 0.3%, Previous 0.4%) » → {nom, actuel, prevu, prec, pays}.
function mtNxChiffre(t){
  var m=/^(.*?)\s+actual\s+([^\s(]+)\s*(?:\(\s*forecast\s+([^,)]*?)\s*,\s*previous\s+([^,)]*?)\s*(?:,\s*revision\s+[^)]*)?\))?/i.exec(String(t||''));
  if(!m)return null;
  var prevu=(m[3]||'').trim(),prec=(m[4]||'').trim();
  return {nom:m[1].trim(),actuel:m[2].trim(),prevu:prevu==='-'?'':prevu,prec:prec==='-'?'':prec,pays:mtNxPaysDe(m[1])};
}
/* La surprise d'un chiffre face à ce qui était attendu : {ecart:'haut'|'bas'|'egal', force:'légère'|'nette'|'forte',
   diff (texte : « +0,1 pt », « +12K »)}. Sans prévision, null. */
function mtNxSurprise(I,actuel,prevu){
  var a=mtNxNombre(actuel),f=mtNxNombre(prevu);if(!a||!f)return null;
  var d=Math.round((a.v-f.v)*1e6)/1e6;
  if(!d)return {ecart:'egal',force:'',diff:'0',dv:0};
  var x=I&&I.pas?Math.abs(d)/I.pas:I&&I.rel&&f.v?Math.abs(d)/Math.abs(f.v*I.rel):Math.abs(d)/Math.max(Math.abs(f.v)*.05,1e-9);
  var dec=Math.abs(d)<1?(Math.abs(d)<.1?2:1):Math.abs(d)<10?1:0;
  var txt=(d>0?'+':'−')+Math.abs(d).toLocaleString('fr-FR',{maximumFractionDigits:dec})+(a.u==='%'||f.u==='%'?' pt':a.u||f.u?' '+(a.u||f.u):'');
  return {ecart:d>0?'haut':'bas',force:x<1?'légère':x<2?'nette':'forte',diff:txt,dv:d};
}
function mtNxAmpPlus(a,n){var i=MT_NX_AMP.indexOf(a);if(i<0)i=0;return MT_NX_AMP[Math.max(0,Math.min(2,i+n))]}
/* Le verdict d'un chiffre : le sens habituel de l'indicateur pour une surprise vers le haut / le bas ; conforme =
   neutre ; une surprise légère baisse l'ampleur d'un cran, une forte la monte. */
function mtNxVerdictChiffre(I,S){
  if(!I)return {v:'neutre',amp:'faible'};
  if(!S)return {v:'neutre',amp:I.amp};
  if(S.ecart==='egal')return {v:'neutre',amp:mtNxAmpPlus(I.amp,-1)};
  return {v:S.ecart==='haut'?I.haut:I.bas,amp:mtNxAmpPlus(I.amp,S.force==='légère'?-1:S.force==='forte'?1:0)};
}
// Les correspondances d'une liste de motifs dans un texte : [{i, n (longueur)}], une par motif.
function mtNxCorr(L,txt){var o=[];if(!txt)return o;L.forEach(function(re){var m=re.exec(txt);if(m)o.push({i:m.index,n:m[0].length})});return o}
/* Le ton d'un thème dans un texte : combien de signaux favorables et défavorables. Un signal contenu dans un signal
   plus long de l'autre sens ne compte pas (« end the war » l'emporte sur « war », « broken the ceasefire » sur
   « ceasefire »). L'anglais et le français se lisent chacun de leur côté. */
function mtNxTon(T,en,fr){
  var p=0,n=0;
  [en,fr].forEach(function(txt){if(!txt)return;
    var P=mtNxCorr(T.pR,txt),N=mtNxCorr(T.nR,txt),dans=function(a,b){return b.n>a.n&&b.i<=a.i&&b.i+b.n>=a.i+a.n};
    p+=P.filter(function(x){return !N.some(function(y){return dans(x,y)})}).length;
    n+=N.filter(function(x){return !P.some(function(y){return dans(x,y)})}).length;
  });
  return {p:p,n:n};
}
// Le début d'un titre, là où FinancialJuice nomme qui parle : avant les deux-points, sinon les deux premiers mots.
function mtNxSource(t){t=String(t||'');var i=t.indexOf(':');return i>0&&i<90?t.slice(0,i):t.split(' ').slice(0,2).join(' ')}
var MT_NX_AVIS=mtNxRe("sees|expects?|forecasts?|predicts?|projects?|says|said|estimates?|on fed|fms|survey|anticipe@?|pr[ée]voit|s\'attend@?|estime@?|selon");
function mtNxGrosMv(txt){var m=MT_NX_MV.exec(txt||'');return m?parseFloat(m[1].replace(',','.')):0}
/* ══════════ Lire un titre ══════════
   en / fr = le titre et sa traduction (le fil peut être lu en français). o.rouge = rouge chez FinancialJuice (urgent).
   → {niv: 'urgent' | 'important' | 'donnee' | '', theme, score, verdict, ampleur, themes, chiffre, ind, surprise,
      qui, poids, lieux, excl} */
function mtNxLire(en,fr,o){
  o=o||{};en=mtNxNorme(en);fr=mtNxNorme(fr);
  var A={niv:'',theme:'autre',score:0,verdict:'neutre',ampleur:'faible',themes:[],chiffre:null,ind:null,surprise:null,qui:'',poids:0,lieux:[],excl:false,pays:''};
  // 1. Un chiffre publié : la table des indicateurs (un chiffre américain) ; un chiffre d'ailleurs reste discret.
  var ch=mtNxChiffre(en);
  if(ch){
    A.chiffre=ch;A.pays=ch.pays;
    if(ch.pays==='USD'){
      var I=mtNxInd(ch.nom),S=mtNxSurprise(I,ch.actuel,ch.prevu),V=mtNxVerdictChiffre(I,S);
      A.ind=I;A.surprise=S;A.theme=I?I.fam:'autre';A.verdict=V.v;A.ampleur=V.amp;
      A.niv=I&&(I.amp!=='faible'||S&&S.force==='forte'&&I.haut!==I.bas)?'important':'donnee';A.score=I?(I.amp==='forte'?6:I.amp==='moyenne'?4:2):1;
    }else{A.theme='autre';A.verdict='neutre';A.ampleur='faible';A.ind=null}
    if(o.rouge){A.niv='urgent';if(A.ampleur==='faible'&&ch.pays==='USD')A.ampleur='moyenne'}
    return A;
  }
  // 2. Les autres titres : le lexique, sur l'anglais et le français.
  var txt=en+(fr?' ¦ '+fr:''),mv=mtNxGrosMv(en)||mtNxGrosMv(fr);
  var ex=MT_NX_EXCL.some(function(x){return x.re.test(txt)&&!(x.mv&&mv>=3)});
  var S=MT_NX_THEMES.filter(function(T){return T.mR.length}).map(function(T){
    var w=[];T.mR.forEach(function(x){if(x[0].test(txt))w.push(x[1])});
    if(!w.length)return null;
    var s=T.mode==='max'?Math.max.apply(null,w):Math.min(6,w.reduce(function(a,b){return a+b},0)),fort=Math.max.apply(null,w);
    T.bR.forEach(function(x){if(x[0].test(txt))s+=x[1]});
    T.cR.forEach(function(x){if(x[0].test(txt))s+=x[1]});
    if(T.mv&&mv)s+=mv>=T.mv[1]?2:mv>=T.mv[0]?1:0;
    return {T:T,s:s,fort:fort};
  }).filter(function(x){return x&&x.s>0}).sort(function(a,b){return b.s-a.s||MT_NX_THEMES.indexOf(a.T)-MT_NX_THEMES.indexOf(b.T)});
  A.themes=S.map(function(x){return x.T.k});
  if(!S.length){A.excl=ex;if(o.rouge){A.niv='urgent';A.ampleur='moyenne'}return A}
  var top=S[0],score=top.s;
  // Les avis de banques et les sources étrangères comptent moins, sauf un signal fort.
  var pre=[en,fr].map(mtNxSource).join(' ¦ '),parle=/:/.test(en.slice(0,90))||MT_NX_AVIS.test(txt);
  MT_NX_AMORTIS.forEach(function(x){if((x.tj?parle:top.fort<3)&&x.re.test(pre))score-=x.us&&!MT_NX_US.test(txt)?2:1});
  A.theme=top.T.k;A.score=Math.max(0,score);A.excl=ex;
  A.niv=o.rouge?'urgent':!ex&&score>=3?'important':'';
  // Le verdict : le ton du thème principal, sinon d'un thème secondaire assez présent, sinon le verdict par défaut.
  var v='',g=MT_NX_GR[top.T.k]||'';
  S.some(function(x,i){if(i&&(x.s<2||!(MT_NX_GR[x.T.k]||'').split('').some(function(c){return g.indexOf(c)>=0})))return false;var c=mtNxTon(x.T,en,fr);
    if(c.p>c.n)v='favorable';else if(c.n>c.p)v='defavorable';else if(c.p&&c.n)v='double';
    if(v&&i)A.themeTon=x.T.k;
    return !!v});
  A.verdict=v||top.T.def;A.ton=v;
  // L'ampleur habituelle : celle du thème, plus forte pour ses cas lourds (Ormuz, CPI, OPEP…) et pour un titre très marqué.
  var amp=top.T.amp;if(top.T.aR&&top.T.aR.test(txt))amp=mtNxAmpPlus(amp,1);if(score>=6)amp=mtNxAmpPlus(amp,1);
  if(o.rouge&&amp==='faible')amp='moyenne';
  A.ampleur=amp;
  // Qui et où : un responsable de la Fed, une entreprise (et son poids), les lieux d'une tension.
  var q=/(?:fed'?s|fed chair|fed governor|fed president|fed vice chair)\s+([A-Z][a-zA-Z\-]+)/.exec(en)||/^([A-Z][a-zA-Z\-]+)\s+de la Fed/.exec(fr)||/\b(Powell|Warsh|Hassett)\b/.exec(en);
  if(q&&(A.theme==='fed'||A.themes.indexOf('fed')>=0))A.qui=q[1];
  else MT_NX_SOC.some(function(x){if(x.re.test(txt)){A.qui=x.n;A.poids=x.p;return true}return false});
  A.lieux=MT_NX_LIEUX.filter(function(x){return x.re.test(txt)}).map(function(x){return x.n}).slice(0,3);
  A.mv=mv;
  return A;
}
// Une annonce du calendrier (Forex Factory) : l'indicateur, sa glose, et, une fois tombé, le chiffre lu dans le fil.
function mtNxLireEvt(e,r){
  var A={kind:'cal',e:e,niv:'annonce',theme:'autre',verdict:'neutre',ampleur:'faible',ind:null,surprise:null,res:r||null,pays:e&&e.pays||''};
  if(!e)return A;
  var us=e.pays==='USD',I=us?mtNxInd(e.titre):null;
  if(!I&&us&&/speaks?|testifies|remarks/i.test(e.titre)&&/fed|fomc|powell|warsh/i.test(e.titre))I=MT_NX_IND.filter(function(x){return x.k==='fed_discours'})[0];
  A.ind=I;A.theme=I?I.fam:e.impact==='Holiday'?'autre':us?'autre':'autre';
  A.ampleur=I?I.amp:e.impact==='High'?'moyenne':'faible';
  if(!us&&e.impact==='High'&&/rate|monetary policy|boj|bank of japan/i.test(e.titre))A.ampleur=e.pays==='JPY'?'moyenne':'faible';
  if(r){var S=mtNxSurprise(I,r.actuel,r.prevu||e.prevu);A.surprise=S;var V=mtNxVerdictChiffre(I,S);if(I){A.verdict=V.v;A.ampleur=V.amp}}
  // Avant le chiffre : un indicateur à sens unique (au-dessus = défavorable…) attend l'écart ; un double tranchant le reste.
  else{A.avant=true;A.verdict=I&&I.haut===I.bas?I.haut:'neutre'}
  return A;
}

/* ══════════ Les textes : ce que ça veut dire, pourquoi ça compte, la lecture pour le Nasdaq ══════════
   Chaque thème : sens(A) (le titre en mots simples, selon son ton), pq (pourquoi ça compte), nq[verdict] (la lecture
   habituelle pour le Nasdaq, « d'habitude… »), deux (une nouvelle à double tranchant : les deux scénarios). Ce sont des
   lectures des réactions habituelles du marché, jamais un conseil. */
function mtNxDe(n){return (/^[aeiouyhéèêâîôûAEIOUYHÉÈÊÂÎÔÛ]/.test(n)?'d’':'de ')+n}
function mtNxSelon(A,o){return (A&&o[A.ton])||o.neutre||''}
var MT_NX_LIEU_TX={'le détroit d’Ormuz':'Par le détroit d’Ormuz passe environ un cinquième du pétrole consommé dans le monde.',
  'l’Iran':'L’Iran borde le détroit d’Ormuz, par où passe environ un cinquième du pétrole consommé dans le monde.',
  'l’Arabie saoudite':'L’Arabie saoudite est le premier exportateur de pétrole au monde.',
  'la mer Rouge':'La mer Rouge et le détroit de Bab el-Mandeb voient passer une grande part du commerce entre l’Asie et l’Europe.',
  'Taïwan':'Taïwan fabrique l’essentiel des puces les plus avancées du monde (TSMC), dont celles de Nvidia et d’Apple.',
  'la Russie':'La Russie est l’un des plus grands exportateurs de pétrole et de gaz.'};
var MT_NX_SYM={Nvidia:'NVDA',Apple:'AAPL',Microsoft:'MSFT',Amazon:'AMZN',Meta:'META','Alphabet (Google)':'GOOGL',Broadcom:'AVGO',Tesla:'TSLA'};
var MT_NX_TX={
  fed:{sens:function(A){return (A.qui?A.qui+' s’exprime':'La Fed s’exprime')+' sur la politique monétaire : les taux, l’inflation, l’emploi. '
      +mtNxSelon(A,{favorable:'Le ton est plutôt « colombe » : des taux plus bas, ou pas de hausse, en vue.',defavorable:'Le ton est plutôt « faucon » : des taux hauts plus longtemps, voire une hausse.',
        double:'Le message part dans les deux sens.',neutre:'Le message ne penche pas clairement d’un côté.'})},
    pq:'Les taux de la Fed fixent le prix de l’argent pour toute l’économie. Le Nasdaq, plein de valeurs de croissance dont les profits sont attendus loin dans le futur, est l’indice le plus sensible aux taux : chaque mot sur leur suite fait bouger les rendements, puis les cours.',
    nq:{favorable:'D’habitude, un ton plus accommodant fait baisser les rendements et soutient le Nasdaq.',
      defavorable:'D’habitude, un ton plus ferme fait monter les rendements et pèse sur le Nasdaq, d’abord sur les valeurs les plus chères.',
      neutre:'D’habitude, un discours sans surprise bouge peu le marché : c’est l’écart avec ce qui était attendu qui compte, et le président de la Fed pèse le plus.',
      double:'D’habitude, le marché retient la partie du message qui surprend le plus : le rendement à 2 ans dit vite laquelle.'}},
  taux:{sens:function(A){return 'Les rendements des obligations du Trésor américain'+mtNxSelon(A,{defavorable:' montent : emprunter coûte plus cher.',favorable:' baissent : l’argent coûte moins cher.',neutre:' (le taux auquel les États-Unis empruntent) sont au cœur de ce titre.'})},
    pq:'Le rendement à 10 ans sert de référence pour valoriser les actions : plus il monte, moins les profits futurs des valeurs de croissance valent aujourd’hui. Le Nasdaq y est le plus sensible des grands indices.',
    nq:{favorable:'D’habitude, des rendements qui baissent soutiennent le Nasdaq, surtout les valeurs technologiques les plus chères.',
      defavorable:'D’habitude, des rendements qui montent vite pèsent sur le Nasdaq, davantage que sur le Dow Jones.',
      neutre:'D’habitude, tant que les rendements restent stables, l’effet sur le Nasdaq est faible.',
      double:'D’habitude, c’est le sens que prennent les rendements à 2 et 10 ans qui tranche.'}},
  inflation:{sens:function(A){return 'Une nouvelle sur les prix'+mtNxSelon(A,{favorable:' : l’inflation semble ralentir.',defavorable:' : l’inflation semble tenace, ou repartir.',neutre:'.'})},
    pq:'L’inflation décide de la suite des taux de la Fed : plus elle résiste, plus les taux restent hauts longtemps, et plus les valeurs de croissance en souffrent.',
    nq:{favorable:'D’habitude, une inflation qui ralentit fait baisser les rendements et soutient le Nasdaq.',
      defavorable:'D’habitude, une inflation plus forte que prévu fait monter les rendements, et le Nasdaq recule, souvent nettement.',
      neutre:'D’habitude, l’effet dépend de l’écart avec ce qui était attendu ; sans surprise, il reste faible.',
      double:'D’habitude, le marché retient d’abord le chiffre d’inflation le plus suivi (le CPI sous-jacent).'}},
  emploi:{sens:function(A){return 'Une nouvelle sur le marché du travail américain'+mtNxSelon(A,{defavorable:' : des suppressions de postes qui inquiètent.',neutre:'.'})},
    pq:'L’emploi dit si l’économie tient, et si la Fed a de la marge pour baisser ses taux : c’est l’autre moitié de sa mission, avec l’inflation.',
    nq:{double:'À double tranchant : un emploi solide rassure sur la croissance mais éloigne les baisses de taux ; un emploi qui faiblit rapproche les baisses de taux mais fait craindre un ralentissement.',
      defavorable:'D’habitude, des licenciements en masse font craindre une récession : les actions reculent, même quand les taux baissent.',
      favorable:'D’habitude, un emploi qui se détend sans casser rapproche les baisses de taux : plutôt un soutien.',
      neutre:'D’habitude, peu d’effet sans chiffre officiel.'},
    deux:[{t:'Si l’emploi tient bien',x:'La croissance rassure, mais les baisses de taux s’éloignent : les rendements montent.'},
      {t:'S’il faiblit',x:'Les baisses de taux se rapprochent, mais la peur d’un ralentissement peut l’emporter.'}]},
  croissance:{sens:function(A){return 'Une nouvelle sur l’activité ou la consommation aux États-Unis'+mtNxSelon(A,{favorable:' : l’économie tient bien.',defavorable:' : des signes de ralentissement.',neutre:'.'})},
    pq:'La croissance porte les profits des entreprises, mais une économie trop forte retarde les baisses de taux : le marché pèse les deux à chaque chiffre.',
    nq:{double:'À double tranchant : une économie forte soutient les profits mais garde les taux hauts ; une économie qui ralentit rapproche les baisses de taux mais fait craindre une récession.',
      favorable:'D’habitude, une économie qui tient sans surchauffer soutient le Nasdaq.',
      defavorable:'D’habitude, la peur d’une récession fait reculer les actions, même quand les taux baissent.',
      neutre:'D’habitude, peu d’effet sans chiffre officiel.'},
    deux:[{t:'Si l’activité est forte',x:'Bon pour les profits, mais les taux peuvent rester hauts plus longtemps.'},
      {t:'Si elle ralentit',x:'Les taux peuvent baisser plus vite, mais la peur d’une récession monte.'}]},
  douane:{sens:function(A){return mtNxSelon(A,{defavorable:'De nouveaux droits de douane, ou la menace d’en imposer.',favorable:'Une détente sur les droits de douane : un accord, une pause ou des exemptions.',
      double:'Des droits de douane, avec des signaux dans les deux sens.',neutre:'Une nouvelle sur les droits de douane et le commerce.'})},
    pq:'Les droits de douane renchérissent ce que les États-Unis importent : ils rognent les marges des entreprises (Apple, les fabricants de puces, l’automobile), peuvent relancer l’inflation et attirer des représailles.',
    nq:{defavorable:'D’habitude, une escalade sur les droits de douane fait reculer le Nasdaq, parfois très fort, comme en avril 2025.',
      favorable:'D’habitude, une détente commerciale fait rebondir le Nasdaq, d’abord les valeurs exposées à la Chine et aux puces.',
      neutre:'D’habitude, tant que rien n’est décidé, l’effet reste limité : c’est la décision, et son ampleur, qui comptent.',
      double:'D’habitude, le marché réagit d’abord à la mesure la plus spectaculaire, puis attend de voir ce qui sera vraiment appliqué.'}},
  chine:{sens:function(A){return mtNxSelon(A,{favorable:'Une nouvelle plutôt rassurante sur la Chine : un soutien à son économie, ou un apaisement avec Washington.',
      defavorable:'Des tensions avec la Chine : restrictions, sanctions ou représailles.',neutre:'Une nouvelle sur la Chine.'})},
    pq:'La Chine est à la fois un grand marché et un fournisseur clé de la tech américaine (Apple, Nvidia, les puces, les terres rares) : ses relations avec Washington pèsent sur les poids lourds du Nasdaq.',
    nq:{favorable:'D’habitude, un apaisement avec la Chine soutient les valeurs les plus exposées (Apple, Nvidia, les puces).',
      defavorable:'D’habitude, des restrictions ou des représailles pèsent sur les fabricants de puces et sur Apple.',
      neutre:'D’habitude, peu d’effet sans mesure concrète.',double:'D’habitude, le marché attend la mesure concrète avant de trancher.'}},
  geo:{sens:function(A){var l=A.lieux&&A.lieux.length?' ('+mtNxEt(A.lieux)+')':'';
      return mtNxSelon(A,{favorable:'Une tension géopolitique qui s’apaise'+l+' : trêve, accord ou fin d’une alerte.',defavorable:'Une tension géopolitique'+l+' : attaque, menace ou escalade.',
        double:'Une tension géopolitique'+l+', avec des signaux dans les deux sens.',neutre:'Une nouvelle géopolitique'+l+'.'})},
    pq:function(A){var L=(A.lieux||[]).filter(function(l){return !(l==='l’Iran'&&A.lieux.indexOf('le détroit d’Ormuz')>=0)}).map(function(l){return MT_NX_LIEU_TX[l]}).filter(Boolean);
      return 'Le marché déteste l’incertitude : une escalade fait monter le pétrole et les valeurs refuges (or, obligations), et pousse à vendre les actifs risqués comme les actions technologiques.'+(L.length?' '+L.slice(0,2).join(' '):'')},
    nq:{defavorable:'D’habitude, une escalade fait reculer le Nasdaq et monter le pétrole ; le choc s’efface souvent vite s’il ne touche pas l’offre de pétrole.',
      favorable:'D’habitude, une détente fait reculer le pétrole et soutient les actions.',
      neutre:'D’habitude, peu d’effet tant que rien ne se passe sur le terrain ou sur le pétrole.',
      double:'D’habitude, c’est le pétrole qui transmet le choc au Nasdaq : regarde son prix.'}},
  lourds:{sens:function(A){var n=A.qui||'l’un des poids lourds du Nasdaq';
      return 'Une nouvelle '+mtNxDe(n)+(A.poids?', qui pèse environ '+A.poids+' % du Nasdaq 100':'')+mtNxSelon(A,{favorable:' : plutôt une bonne nouvelle pour l’action.',defavorable:' : plutôt une mauvaise nouvelle pour l’action.',neutre:'.'})},
    pq:'Les huit plus grosses valeurs font près de la moitié du Nasdaq 100 : ce qui arrive à l’une d’elles fait bouger tout l’indice.',
    nq:{favorable:function(A){return 'D’habitude, une bonne nouvelle pour '+(A.qui||'un poids lourd')+' tire le Nasdaq vers le haut'+(A.poids>=5?', d’autant plus qu’il pèse lourd dans l’indice':'')+'.'},
      defavorable:function(A){return 'D’habitude, une mauvaise nouvelle pour '+(A.qui||'un poids lourd')+' tire le Nasdaq vers le bas'+(A.poids>=5?', d’autant plus qu’il pèse lourd dans l’indice':'')+'.'},
      neutre:'D’habitude, sans chiffre ni décision, l’effet sur l’indice reste limité.',double:'D’habitude, l’action réagit d’abord à la partie la plus chiffrée de la nouvelle.'}},
  semis:{sens:function(A){return mtNxSelon(A,{defavorable:'Une mauvaise nouvelle pour les semi-conducteurs : restrictions d’exportation, enquête ou ventes en chaîne.',
      favorable:'Une bonne nouvelle pour les semi-conducteurs : commandes, contrats ou autorisations.',neutre:'Une nouvelle sur les semi-conducteurs.'})},
    pq:'Les puces sont au cœur du boom de l’IA : Nvidia, Broadcom, AMD et les autres fabricants pèsent de plus en plus lourd dans le Nasdaq 100, et bougent fort.',
    nq:{favorable:'D’habitude, les semi-conducteurs montent ensemble et entraînent le Nasdaq.',defavorable:'D’habitude, les semi-conducteurs baissent ensemble et pèsent sur tout le Nasdaq.',
      neutre:'D’habitude, peu d’effet sans chiffre ni décision.',double:'D’habitude, le secteur réagit d’abord à la partie la plus chiffrée de la nouvelle.'}},
  resultats:{sens:function(A){return 'Des résultats trimestriels'+(A.qui?' : '+A.qui:'')+mtNxSelon(A,{favorable:', meilleurs que prévu.',defavorable:', décevants.',neutre:'.'})},
    pq:'Les résultats, et surtout les prévisions pour la suite (la « guidance »), font bouger l’action ; ceux d’un poids lourd font bouger tout l’indice.',
    nq:{favorable:'D’habitude, de bons résultats d’un grand nom soutiennent tout son secteur.',defavorable:'D’habitude, une déception d’un grand nom pèse sur tout son secteur.',
      neutre:'D’habitude, l’effet dépend de l’écart avec ce qui était attendu, et des prévisions.',double:'D’habitude, les prévisions comptent plus que le trimestre écoulé.'}},
  petrole:{sens:function(A){return mtNxSelon(A,{favorable:'Le pétrole recule, ou l’offre augmente.',defavorable:'Le pétrole monte, ou l’offre se réduit.',neutre:'Une nouvelle sur le pétrole.'})},
    pq:'Un pétrole cher relance l’inflation (essence, transport) et pèse sur la consommation : la Fed a alors moins de marge pour baisser ses taux.',
    nq:{favorable:'D’habitude, un pétrole qui reflue soulage l’inflation : plutôt un soutien pour le Nasdaq.',defavorable:'D’habitude, une flambée du pétrole pèse sur le Nasdaq, surtout si elle dure.',
      neutre:'D’habitude, peu d’effet sur le Nasdaq tant que le prix ne bouge pas fort.',double:'D’habitude, c’est le prix du baril qui tranche.'}},
  dollar:{sens:function(A){return /carry|yen|boj|bank of japan|japon/i.test((A.t||'')+' '+(A.fr||''))?'Le yen ou la Banque du Japon bougent : le « carry trade » (emprunter en yens pour acheter des actifs plus risqués) peut se dénouer.'
      :mtNxSelon(A,{defavorable:'Le dollar se renforce.',favorable:'Le dollar recule.',neutre:'Une nouvelle sur le dollar et les devises.'})},
    pq:'Un dollar fort réduit ce que les géants américains gagnent à l’étranger ; un yen qui remonte brutalement peut forcer des ventes en chaîne, comme en août 2024.',
    nq:{favorable:'D’habitude, un dollar plus faible soutient les multinationales américaines.',defavorable:'D’habitude, un dollar qui grimpe vite, ou un carry trade qui se dénoue, pèse sur les actions.',
      neutre:'D’habitude, peu d’effet sur le Nasdaq.',double:'D’habitude, c’est l’ampleur du mouvement qui compte.'}},
  marche:{sens:function(A){return 'Un mouvement du marché lui-même'+(A.mv?' ('+String(A.mv).replace('.',',')+' %)':'')+'.'},
    pq:'Le titre décrit ce que fait le marché, sans toujours dire pourquoi : les titres juste avant, dans le fil, le disent souvent.',
    nq:{favorable:'Le marché monte : d’habitude, un mouvement de cette taille fait aussi monter la volatilité de la séance.',
      defavorable:'Le marché baisse : d’habitude, un mouvement de cette taille fait aussi monter la volatilité de la séance.',
      neutre:'D’habitude, un simple point de marché ne change pas la tendance.',double:'D’habitude, un marché qui hésite bouge dans les deux sens.'}},
  budget:{sens:function(A){return mtNxSelon(A,{favorable:'Un accord budgétaire aux États-Unis, qui écarte un risque.',defavorable:'Un risque budgétaire aux États-Unis : fermeture de l’État fédéral, plafond de la dette ou note dégradée.',neutre:'Une nouvelle sur le budget américain.'})},
    pq:'Une fermeture de l’État fédéral retarde les chiffres officiels (emploi, inflation) ; un bras de fer sur la dette, ou une note dégradée, peut faire monter les rendements.',
    nq:{favorable:'D’habitude, un risque écarté soulage un peu le marché.',defavorable:'D’habitude, l’effet sur le Nasdaq reste limité, sauf si les rendements s’envolent.',
      neutre:'D’habitude, peu d’effet tant que rien n’est décidé.',double:'D’habitude, peu d’effet tant que rien n’est décidé.'}},
  credit:{sens:function(){return 'Des tensions dans les banques ou dans le crédit.'},
    pq:'Une crise bancaire se propage vite : les investisseurs fuient les actifs risqués, et la Fed peut devoir intervenir, comme en mars 2023 avec la Silicon Valley Bank.',
    nq:{defavorable:'D’habitude, un stress bancaire pèse sur l’ensemble des actions ; il fait aussi baisser les rendements, ce qui a parfois soutenu le Nasdaq, comme en mars 2023.',
      favorable:'D’habitude, un sauvetage ou un soutien rassure le marché.',neutre:'D’habitude, peu d’effet tant que la tension reste locale.',double:'D’habitude, tout dépend de la contagion.'}},
  ia:{sens:function(A){return mtNxSelon(A,{favorable:'Une nouvelle sur l’IA qui va dans le sens d’investissements plus forts.',defavorable:'Un doute sur l’IA : des dépenses qui ralentissent, une bulle, une panne.',neutre:'Une nouvelle sur l’intelligence artificielle.'})},
    pq:'Les dépenses d’IA (centres de données, puces) portent une grande partie de la hausse du Nasdaq de ces dernières années : tout signe qu’elles accélèrent ou ralentissent fait bouger Nvidia, Microsoft, Broadcom et les autres.',
    nq:{favorable:'D’habitude, des investissements d’IA en hausse soutiennent les fabricants de puces et les géants du cloud.',defavorable:'D’habitude, un doute sur les dépenses d’IA pèse sur les poids lourds du Nasdaq.',
      neutre:'D’habitude, peu d’effet sans montant ni décision.',double:'D’habitude, le marché retient le montant en jeu.'}},
  immobilier:{sens:function(){return 'Une nouvelle sur le logement américain.'},
    pq:'Le logement est très sensible aux taux : il montre comment l’économie encaisse des taux hauts.',
    nq:{double:'D’habitude, peu d’effet : un logement qui tient dit que l’économie encaisse les taux ; un logement qui cale montre leur poids.',
      favorable:'D’habitude, peu d’effet.',defavorable:'D’habitude, peu d’effet, sauf si le logement s’effondre.',neutre:'D’habitude, peu d’effet.'}},
  autre:{sens:function(){return 'Un titre d’actualité.'},pq:'Minotor n’y voit pas de lien direct avec le Nasdaq.',
    nq:{favorable:'D’habitude, peu d’effet sur le Nasdaq.',defavorable:'D’habitude, peu d’effet sur le Nasdaq.',neutre:'D’habitude, peu d’effet sur le Nasdaq.',double:'D’habitude, peu d’effet sur le Nasdaq.'}}
};
// Un chiffre à double tranchant, une fois tombé : ce qui soutient le Nasdaq et ce qui pèse dessus, selon le sens de la surprise.
var MT_NX_FORCES={
  emploi:{fort:['L’économie tient : les entreprises embauchent, les profits suivent.','Les baisses de taux s’éloignent : les rendements montent.'],
    faible:['Les baisses de taux se rapprochent : les rendements baissent.','La croissance inquiète : la peur d’un ralentissement monte.']},
  croissance:{fort:['La croissance tient : bon pour les profits.','Les taux peuvent rester hauts plus longtemps.'],
    faible:['Les taux peuvent baisser plus vite.','La peur d’un ralentissement, voire d’une récession.']},
  immobilier:{fort:['L’économie encaisse les taux hauts.','Rien ne presse la Fed de baisser ses taux.'],
    faible:['Le poids des taux se voit : une raison de plus de les baisser.','Un logement qui cale freine toute l’économie.']}
};
function mtNxEt(L){return typeof mtEt==='function'?mtEt(L):L.join(', ')}
/* Ce que le marché attend de la Fed en ce moment (les contrats fed funds) : il dit de quel côté penche d'habitude un
   chiffre à double tranchant. */
function mtNxRegime(){
  try{
    if(typeof mtFedReunions!=='function')return '';
    var r=mtFedReunions(Date.now())[0];if(!r)return '';
    var d=typeof mtDateC==='function'?mtDateC(r.date):r.date;
    if((r.hausse||0)>=.15&&(r.hausse||0)>(r.baisse||0))return 'En ce moment, les contrats fed funds donnent '+mtProba(r.hausse)+' de chances à une hausse de taux le '+d+' : le marché craint surtout l’inflation, et un chiffre fort pèse d’habitude davantage qu’il ne rassure.';
    if((r.baisse||0)>=.5)return 'En ce moment, le marché attend une baisse de taux le '+d+' ('+mtProba(r.baisse)+') : un chiffre faible la conforte, un chiffre fort la remet en question.';
    return 'En ce moment, les contrats fed funds donnent '+mtProba(r.statu)+' au statu quo le '+d+'.';
  }catch(_){return ''}
}

/* ══════════ L'analyse d'un titre du fil (gardée ; refaite quand la traduction, le rouge ou l'IA changent) ══════════ */
function mtNxAnalyse(t){
  if(!t||!t.id)return null;
  var fr=(MT.fil.fr&&MT.fil.fr[t.id])||'',rouge=!!(t.r||(MT.fil.rouges&&MT.fil.rouges[t.id])),ia=MTNX.ia[t.id],sig=(fr?1:0)+'|'+(rouge?1:0)+'|'+(ia&&typeof ia==='object'?1:0);
  var c=MTNX.cache[t.id];if(c&&c.sig===sig)return c.A;
  var A=mtNxLire(t.t,fr,{rouge:rouge});
  A.kind='fil';A.id=t.id;A.d=t.d;A.l=t.l;A.t=t.t;A.fr=fr;A.src='regles';
  // L'IA (au clic) affine le verdict, l'ampleur et le thème ; le niveau reste celui du lexique.
  if(ia&&typeof ia==='object'&&ia.e){var e=ia.e;A.ia=e;A.src='ia';
    if(MT_NX_V[e.verdict])A.verdict=e.verdict;if(MT_NX_AMP.indexOf(e.ampleur)>=0)A.ampleur=e.ampleur;if(MT_NX_TH[e.theme]&&e.theme!=='autre')A.theme=e.theme}
  if(Object.keys(MTNX.cache).length>800)MTNX.cache={};
  MTNX.cache[t.id]={sig:sig,A:A};
  return A;
}
function mtNxNiveau(t){var A=mtNxAnalyse(t);return A?A.niv:''}
function mtNxTitre(id){return (MT.fil.titres||[]).filter(function(x){return x.id===id})[0]||null}

/* ══════════ Les pastilles : le verdict pour le Nasdaq (fil, briefing, titre en grand, compte à rebours, plaque) ══════════
   Une capsule sombre, liseré et symbole à la couleur du verdict (vert, rouge, gris, orange), texte blanc : jamais de
   texte sur un aplat vert ou rouge. ▲ favorable, ▼ défavorable, ● neutre, ◆ à double tranchant. */
function mtNxGlyphe(v,cls){var V=MT_NX_V[v]||MT_NX_V.neutre;return '<svg class="'+(cls||'')+'" viewBox="0 0 12 12" aria-hidden="true">'+V.g+'</svg>'}
function mtNxPilHTML(A,o){
  o=o||{};var V=MT_NX_V[A.verdict]||MT_NX_V.neutre,T=MT_NX_TH[A.theme];
  var tip='Pour le Nasdaq : '+V.n.toLowerCase()+(A.ampleur?' · ampleur habituelle '+A.ampleur:'')+(T&&A.theme!=='autre'?' · '+T.n:'')+(o.clic?' · un clic sur le titre pour comprendre':'');
  return '<span class="mt-nx-v '+V.cls+'"'+(o.sansTip?'':' data-tip="'+esc(tip)+'"')+'>'+mtNxGlyphe(A.verdict)+(o.sansSr?'':'<span class="mt-sr">Pour le Nasdaq : </span>')+'<span>'+(o.long?V.n:V.c)+'</span></span>';
}
// Sous un titre du fil : « Important », le verdict, le thème, « Donnée US ».
function mtNxMetaHTML(A){
  if(!A)return '';
  var L=[],fort=A.niv==='urgent'||A.niv==='important';
  if(A.niv==='important')L.push('<span class="mt-nx-imp">Important</span>');
  if(fort){L.push(mtNxPilHTML(A,{clic:true}));var T=MT_NX_TH[A.theme];if(T&&A.theme!=='autre')L.push('<span class="mt-nx-th">'+esc(T.n)+'</span>')}
  if(A.chiffre&&A.pays==='USD')L.push('<em class="mt-tag-d">Donnée US</em>');
  return L.length?'<span class="mt-nx-m">'+L.join('')+'</span>':'';
}
// Une ligne du fil (trading.js, mtB_fil) : l'heure, le titre (un bouton qui ouvre l'explication), puis ses pastilles.
function mtNxLigneFil(t,P,mots,now,cls,attr){
  var A=mtNxAnalyse(t),fr=P.filFr&&MT.fil.fr[t.id];
  return '<li data-id="'+esc(t.id)+'" class="'+cls+'"'+attr+'><time datetime="'+new Date(t.d).toISOString()+'">'+mtHM(t.d)+'</time>'
    +'<button type="button" class="mt-fil-t" data-id="'+esc(t.id)+'" data-mf="nx-'+esc(t.id)+'" aria-haspopup="dialog" onclick="mtNxFil(this.dataset.id)"'
      +(fr?' lang="fr" data-tip="'+esc('VO : '+t.t)+'"':' lang="en"')+'>'+mtSurligne(mtFilTexte(t),mots)+'</button>'
    +mtNxMetaHTML(A)+'</li>';
}

/* ══════════ La plaque d'explication (#mt-nx) ══════════
   Au-dessus de la salle (sous les bulles et les alertes de l'assistant), comme la bibliothèque : la salle derrière est
   inerte, le focus reste dans la plaque, Échap la ferme et rend le focus au titre ; au téléphone, une feuille en bas
   d'écran. ‹ › (et les flèches du clavier) passent au titre voisin. Le compte à rebours et la pause passent par-dessus. */
function mtNxEvt(id){
  var L=(typeof mtCalEvts==='function'?mtCalEvts():[]).concat(typeof mtEvts==='function'?mtEvts():[]);
  for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];
  return null;
}
function mtNxFil(id){
  var L=[].map.call(document.querySelectorAll('#mt-b-fil .mt-fil-t'),function(b){return b.getAttribute('data-id')});
  mtNxOuvrir({k:'fil',id:id},{liste:L.indexOf(id)>=0?L:[id],mf:'nx-'+id});
}
function mtNxCal(id,ids){
  if(!mtNxEvt(id))return;
  // ‹ › : les annonces du groupe (le chrono), sinon celles du jour montrées par le calendrier.
  var L=ids&&ids.length?ids:[].map.call(document.querySelectorAll('#mt-b-chrono .mt-cal-t[data-id]'),function(b){return b.getAttribute('data-id')});
  if(L.indexOf(id)<0)L=[id];
  mtNxOuvrir({k:'cal',id:id},{liste:L,mf:document.activeElement&&document.activeElement.getAttribute&&document.activeElement.getAttribute('data-mf')||''});
}
// Le chrono : « Comprendre » l'annonce qui vient (ou celle qui vient de tomber), avec celles de la même minute.
function mtNxChrono(){var N=typeof mtProchaine==='function'?mtProchaine(Date.now()):null;if(N)mtNxCal(N.evts[0].id,N.evts.map(function(e){return e.id}))}
// L'analyse de ce que montre la plaque.
function mtNxCourant(){
  var s=MTNX.src;if(!s)return null;
  if(s.k==='fil'){var t=mtNxTitre(s.id)||s.snap;if(!t)return null;if(!s.snap)s.snap={id:t.id,t:t.t,d:t.d,l:t.l,r:t.r};return mtNxAnalyse(t)}
  var e=s.k==='cal'?mtNxEvt(s.id)||s.e:s.e;if(!e)return null;s.e=e;
  var r=s.k==='cine'?s.r:(e.ts<=Date.now()+60000&&typeof mtResultat==='function'?mtResultat(e):null);
  return mtNxLireEvt(e,r);
}
function mtNxOuvrir(src,o){
  if(!MT.ouvert||!src)return;
  o=o||{};
  var m=document.getElementById('mt');if(!m)return;
  var ov=document.getElementById('mt-nx');
  if(!ov){ov=document.createElement('div');ov.id='mt-nx';ov.className='mt-nx-ov';ov.hidden=true;m.appendChild(ov)}
  var deja=MTNX.ouvert;
  if(!deja){var r=o.retour||document.activeElement;MTNX.retour=r&&r!==document.body?r:null;MTNX.retourMf=o.mf||(r&&r.getAttribute&&r.getAttribute('data-mf'))||''}
  MTNX.ouvert=true;MTNX.src=src;MTNX.liste=o.liste||[];MTNX.sig='';MTNX.ouvT=Date.now();
  if(typeof mtSalleInerte==='function')mtSalleInerte();
  if(!deja){ov.innerHTML='';ov.hidden=false;ov.classList.remove('sort');void ov.offsetWidth;ov.classList.add('on')}
  document.documentElement.classList.add('mt-nx-on');
  mtNxRendre(true);
  setTimeout(function(){var p=ov.querySelector('.mt-nx-p');if(p&&MTNX.ouvert)try{p.focus({preventScroll:true})}catch(_){}},30);
  var A=MTNX.A;
  if(A&&A.kind==='fil'){mtNxTraduire(A);mtNxIA(A)}
  if(typeof mtVif==='function'&&A)mtVif('Explication : '+(MT_NX_V[A.verdict]||MT_NX_V.neutre).n+' pour le Nasdaq.');
}
function mtNxFermer(sansFocus){
  if(!MTNX.ouvert)return;
  MTNX.ouvert=false;
  var ov=document.getElementById('mt-nx');
  document.documentElement.classList.remove('mt-nx-on');
  if(typeof mtSalleInerte==='function')mtSalleInerte();
  if(ov){var calme=typeof mtCalme==='function'&&mtCalme();ov.classList.remove('on');
    if(calme){ov.hidden=true;ov.innerHTML=''}else{ov.classList.add('sort');setTimeout(function(){if(!MTNX.ouvert){ov.hidden=true;ov.innerHTML='';ov.classList.remove('sort')}},200)}}
  if(!sansFocus){
    var f=MTNX.retour;
    if(!(f&&document.contains(f)&&!f.closest('[inert]'))&&MTNX.retourMf){var mf=MTNX.retourMf;f=[].find.call(document.querySelectorAll('#mt [data-mf]'),function(x){return x.getAttribute('data-mf')===mf})||null}
    if(f&&document.contains(f))try{f.focus({preventScroll:true})}catch(_){}
    else{var q=document.querySelector('#mt .mt-quitter');if(q)try{q.focus({preventScroll:true})}catch(_){}}
  }
  MTNX.retour=null;
  // Ce qui attendait (un titre en grand, des bulles) passe maintenant.
  setTimeout(function(){if(!MT.ouvert)return;var n=Date.now();if(typeof mtFlashVeille==='function')mtFlashVeille(n,mtPref().as);if(typeof mtBullesVeille==='function')mtBullesVeille(n)},250);
}
// Le focus reste dans la plaque ; ← → passent au titre voisin.
function mtNxClavier(e){
  if(e.key==='Tab'){
    var F=[].filter.call(e.currentTarget.querySelectorAll('button:not([disabled]),a[href],[tabindex="0"]'),function(n){return n.offsetParent!==null&&!n.closest('[hidden]')});
    if(!F.length){e.preventDefault();return}var a=F[0],z=F[F.length-1];
    if(e.shiftKey&&(document.activeElement===a||document.activeElement===e.currentTarget)){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
    return;
  }
  if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();mtNxNaviguer(e.key==='ArrowLeft'?-1:1)}
}
function mtNxNaviguer(n){
  var L=MTNX.liste||[],s=MTNX.src;if(!s||L.length<2)return;
  var i=L.indexOf(s.id),j=i+n;if(i<0||j<0||j>=L.length)return;
  MTNX.src={k:s.k==='cine'?'cal':s.k,id:L[j]};
  mtNxRendre(true);
  var A=MTNX.A;if(A&&A.kind==='fil'){mtNxTraduire(A);mtNxIA(A)}
  if(typeof mtVif==='function'&&A)mtVif((j+1)+' sur '+L.length+'.');
}
// Une ligne « À surveiller » mène à son bloc (le calendrier ouvert au bon jour).
function mtNxAller(b,jour){
  mtNxFermer(true);
  if(b==='chrono'&&jour){MT.cal.jour=jour;mtRendreBloc('chrono')}
  setTimeout(function(){mtAller(b)},30);
}
// Redessiner la plaque quand ses données changent (fil relu, traduction, IA, cours) — sans toucher au focus ni au défilement.
function mtNxMaj(){if(MTNX.ouvert)mtNxRendre(false)}
/* Le voile et la plaque sont posés une fois, à l'ouverture (leur entrée ne rejoue pas) ; ensuite seul le contenu de la
   plaque change (titre voisin, traduction, IA, cours), le défilement et le focus restent où ils étaient. */
function mtNxRendre(neuf){
  var ov=document.getElementById('mt-nx');if(!ov||!MTNX.ouvert)return;
  var pl=ov.querySelector('.mt-nx-p'),cree=!pl;
  if(cree){ov.innerHTML='<div class="mt-nx-voile" onclick="mtNxFermer()" aria-hidden="true"></div>'
    +'<div class="mt-nx-p entre" role="dialog" aria-modal="true" aria-labelledby="mt-nx-titre" aria-describedby="mt-nx-vd" tabindex="-1" onkeydown="mtNxClavier(event)"></div>';pl=ov.querySelector('.mt-nx-p');
    // Le symbole du verdict surgit à l'ouverture seulement (pas quand le contenu change ensuite).
    setTimeout(function(){pl.classList.remove('entre')},900)}
  var A=mtNxCourant();MTNX.A=A;
  var T=A?MT_NX_TH[A.theme]||MT_NX_TH.autre:MT_NX_TH.autre,st=mtCouleur(T.b);
  var h=A?mtNxHTML(A):'<header class="mt-nx-h"><div class="mt-nx-hk"><b id="mt-nx-titre">Ce titre n’est plus dans le fil.</b></div>'
    +'<button type="button" class="mt-bt rond mt-nx-x" data-nx="x" onclick="mtNxFermer()" aria-label="Fermer l’explication (Échap)">'+mtIco('x')+'</button></header>';
  if(!neuf&&!cree&&h+st===MTNX.sig)return;
  var c=pl.querySelector('.mt-nx-c'),top=c&&!neuf?c.scrollTop:0,ae=document.activeElement,dedans=!!ae&&pl.contains(ae)&&ae!==pl,ax=dedans?ae.getAttribute('data-nx'):null;
  MTNX.sig=h+st;
  pl.setAttribute('style',st);pl.innerHTML=h;
  // Un autre titre (‹ ›) : le contenu se renouvelle d'un fondu, la plaque ne bouge pas.
  if(neuf&&!cree&&!(typeof mtCalme==='function'&&mtCalme())){pl.classList.remove('change');void pl.offsetWidth;pl.classList.add('change')}
  var c2=pl.querySelector('.mt-nx-c');if(c2&&top)c2.scrollTop=top;
  // Le focus reste où il était (le même bouton, sinon la plaque).
  if(dedans){var n=ax?pl.querySelector('[data-nx="'+ax+'"]'):null,cb=n&&!n.disabled?n:pl;try{cb.focus({preventScroll:true})}catch(_){}}
}
// Quand : « aujourd'hui à 14:30 », « demain à 16:00 », « jeu. 15 oct. à 14:30 » (heure de Paris).
function mtNxQuand(ts){
  var now=Date.now(),a=mtParts(now,'Europe/Paris').iso,d=mtParts(ts,'Europe/Paris').iso;
  return (d===a?'aujourd’hui':d===mtIsoPlus(a,1)?'demain':d===mtIsoPlus(a,-1)?'hier':mtJourTxt(ts,{weekday:'short',day:'numeric',month:'short'}))+' à '+mtHM(ts);
}
// L'ampleur habituelle en trois barres.
function mtNxAmpHTML(a){var n=Math.max(0,MT_NX_AMP.indexOf(a))+1;
  return '<span class="mt-nx-amp" role="img" aria-label="Ampleur habituelle : '+esc(a)+'"><span class="mt-nx-ampb n'+n+'" aria-hidden="true"><i></i><i></i><i></i></span><b>'+esc(a.charAt(0).toUpperCase()+a.slice(1))+'</b></span>'}
/* Ce qu'il faut surveiller ensuite : les annonces liées de l'agenda, la Fed, les rendements, les cours de la salle.
   Une ligne mène à son bloc quand il est dans la salle. */
function mtNxSurv(A){
  var now=Date.now(),L=[],k=A.theme,T=MT_NX_TH[k]||MT_NX_TH.autre,t0=A.e?A.e.ts:now;
  var dans=function(L){return L.indexOf(k)>=0};
  try{
    var re=T.ffR,E=(typeof mtEvts==='function'?mtEvts():[]).filter(function(e){
      return e.impact!=='Holiday'&&e.ts>Math.max(now,t0)&&e.ts-now<7*864e5&&(!A.e||e.id!==A.e.id)&&(re?re.test(e.titre):e.impact==='High')});
    var vus={};E.filter(function(e){var c=e.ts+'|'+mtNomCourt(e);if(vus[c])return false;vus[c]=1;return true}).slice(0,2).forEach(function(e){var gl=mtGlose(e.titre);
      L.push({b:'chrono',ico:'agenda',jour:mtParts(e.ts,'Europe/Paris').iso,h:'<b>'+esc(e.titre)+'</b>'+(gl?' · '+esc(gl):'')+'<small>'+esc(mtNxQuand(e.ts))+(e.prevu?' · prévu '+esc(e.prevu):'')+'</small>'})});
  }catch(_){}
  if(dans(['fed','taux','inflation','emploi','croissance','credit','budget','immobilier','dollar'])&&typeof mtFedReunions==='function'&&MT.fed.d){
    var r=mtFedReunions(now)[0];if(r){var top=mtFedTop(r);L.push({b:'fed',ico:'banque',h:'<b>La Fed</b> · sa réunion '+esc(mtNxQuand(mtNyMs(r.date,840)))+'<small>'+esc(top[1])+' '+mtProba(r[top[0]])+' d’après les contrats fed funds</small>'})}}
  var O=MT.oblig.d&&MT.oblig.d.taux;
  if(O&&dans(['fed','taux','inflation','emploi','croissance','budget','credit'])){
    var ks=(k==='fed'||k==='emploi')?['2','10']:['10'],hs=ks.filter(function(x){return O[x]}).map(function(x){var q=O[x],d=q.pc!=null?(q.p-q.pc)*100:null;return x+' ans <b>'+mtTx(q.p,3)+'</b>'+(d!=null?' ('+mtPb(d)+')':'')});
    if(hs.length)L.push({b:'oblig',ico:'obligation',h:'<b>Les rendements</b><small>'+hs.join(' · ')+'</small>'})}
  var C=MT.cotes.c||{},cote=function(sym,nom,b,ico,plus){var q=C[sym];if(!q||!isFinite(q.p))return;
    L.push({b:b,ico:ico,h:'<b>'+esc(nom)+'</b> '+mtPx(q.p)+' <em class="'+(q.pct>0?'hausse':q.pct<0?'baisse':'')+'">'+mtPct(q.pct)+'</em>'+(plus?'<small>'+plus+'</small>':'')})};
  var sym=A.qui&&MT_NX_SYM[A.qui];
  if(sym){var R=(MT.resultats.r||[]).filter(function(x){return x.sym===sym})[0];cote(sym,A.qui,'lourds','lourds',R&&typeof mtResTxt==='function'?'résultats '+esc(mtResTxt(R)):'')}
  if(dans(['petrole','geo']))cote('CL','Pétrole (WTI)','','baril');
  if(dans(['dollar']))cote('DXY','Dollar (DXY)','','devise');
  if(dans(['geo','marche','credit','douane','chine','budget']))cote('VIX','VIX, la peur du marché','mouvement','vague');
  if(dans(['marche','lourds','semis','ia','resultats','douane','chine']))cote('NQ','NQ','niveaux','niveaux');
  return L.slice(0,5);
}
function mtNxSurvHTML(L){
  return '<ul class="mt-nx-sv">'+L.map(function(x,i){
    var B=x.b&&MT_BLOCS[x.b],vers=B&&typeof mtBlocVu==='function'&&mtBlocVu(x.b),c='<span class="mt-nx-sv-i">'+mtIco(x.ico||(B?B.i:'info'))+'</span><span class="mt-nx-sv-t">'+x.h+'</span>';
    return '<li'+(B?' style="'+mtCouleur(x.b)+'"':'')+'>'+(vers?'<button type="button" data-nx="sv'+i+'" onclick="mtNxAller(\''+x.b+'\''+(x.jour?',\''+x.jour+'\'':'')+')" data-tip="Aller à « '+esc(B.t)+' »">'+c+mtIco('droite')+'</button>':'<div>'+c+'</div>')+'</li>';
  }).join('')+'</ul>';
}
// Les deux scénarios d'une annonce (au-dessus / en dessous des attentes), ou d'une nouvelle à double tranchant.
function mtNxScenHTML(S){
  return '<div class="mt-nx-sc2">'+S.map(function(s){var V=MT_NX_V[s.v]||null;
    return '<div class="mt-nx-sc'+(V?' '+V.cls:' dbl')+(s.on?' on':'')+'"><em>'+esc(s.t)+(s.on?'<span class="mt-nx-ici">C’est le cas</span>':'')+'</em>'
      +(V?'<b>'+mtNxGlyphe(s.v)+esc(V.n)+'</b>':'')+'<p>'+esc(s.x)+'</p></div>'}).join('')+'</div>';
}
function mtNxForcesHTML(F){
  return '<div class="mt-nx-sc2 forces"><div class="mt-nx-sc fav"><em>'+mtNxGlyphe('favorable')+'Ce qui soutient le Nasdaq</em><p>'+esc(F[0])+'</p></div>'
    +'<div class="mt-nx-sc def"><em>'+mtNxGlyphe('defavorable')+'Ce qui pèse dessus</em><p>'+esc(F[1])+'</p></div></div>';
}
/* Le contenu de la plaque : {titre, vo, lang, niv (étiquette), quand, sens, pq, nq, scen, forces, regime, chiffre, surv}. */
function mtNxContenu(A){
  var X=MT_NX_TX[A.theme]||MT_NX_TX.autre,o={},I=A.ind,S=A.surprise,fx=function(v){return typeof v==='function'?v(A):v};
  if(A.kind==='cal'){
    var e=A.e,gl=mtGlose(e.titre),us=e.pays==='USD';
    o.titre=I?I.n:gl||e.titre;o.lang='fr';o.vo=e.titre+(e.pays&&e.pays!=='All'?' · '+e.pays:'');o.voLang='en';
    o.quand=mtNxQuand(e.ts);o.lieuS='Ce que c’est';
    if(e.impact==='Holiday'){o.sens='Jour férié'+(us?' aux États-Unis : Wall Street est fermée, ou ferme plus tôt ; les futures tournent au ralenti, avec peu de volume.':' pour '+(MT_NX_PAYS[e.pays]||e.pays)+' : ses marchés sont fermés.');
      o.pq='Moins de volume, c’est souvent des mouvements plus erratiques.';o.nq='D’habitude, peu d’effet sur la direction du Nasdaq.';}
    else if(I){o.sens=I.quoi;o.pq=I.pq;}
    else if(us){o.sens=(gl||e.titre)+' : une annonce américaine'+(e.impact==='High'?' à fort impact':'')+'.';o.pq='Ses effets sur le Nasdaq passent d’habitude par les taux et le dollar.';}
    else{var pays=MT_NX_PAYS[e.pays]||e.pays;o.sens=(gl||e.titre)+' : une annonce pour '+pays+'.';
      o.pq=e.pays==='JPY'&&/rate|monetary|boj/i.test(e.titre)?'Une décision de la Banque du Japon fait bouger le yen ; une hausse surprise peut dénouer le « carry trade » et secouer les actions, comme en août 2024.':'Les annonces hors des États-Unis bougent peu le Nasdaq, sauf une forte surprise d’une grande économie (la zone euro, la Chine, le Japon).';
      o.nq='D’habitude, peu d’effet direct sur le Nasdaq.';}
    var r=A.res,pv=r&&r.prevu||e.prevu,pc=r&&r.prec||e.prec;
    if(e.impact!=='Holiday'&&(r||pv||pc))o.chiffre={reel:r?r.actuel:'',prevu:pv,prec:pc,attente:!r&&e.ts<=Date.now()?'en attente du chiffre':!r?'à '+mtHM(e.ts):''};
  }else{
    var frT=(A.ia&&A.ia.titre_fr)||A.fr||'';
    o.titre=frT||A.t;o.lang=frT?'fr':'en';o.vo=frT?A.t:'';o.voLang='en';o.quand=mtHM(A.d)+' · '+mtIl(A.d);o.lieuS='Ce que ça veut dire';
    if(A.chiffre){var ch=A.chiffre;
      o.chiffre={reel:ch.actuel,prevu:ch.prevu,prec:ch.prec};
      if(I){o.sens=I.quoi;o.pq=I.pq;o.lieuS='Ce que c’est'}
      else{o.sens='Un chiffre publié pour '+(MT_NX_PAYS[ch.pays]||'un autre pays')+' : '+ch.nom+'.';o.pq='Les chiffres hors des États-Unis bougent peu le Nasdaq, sauf une forte surprise d’une grande économie (la zone euro, la Chine, le Japon).';o.nq='D’habitude, peu d’effet direct sur le Nasdaq.'}
    }
  }
  if(I&&!(A.kind==='cal'&&A.e.impact==='Holiday')){
    if(S){
      o.surprise=S;
      if(S.ecart==='egal')o.nq='Conforme aux attentes : d’habitude, un chiffre sans surprise bouge peu le marché ; ses détails et les révisions peuvent compter.';
      else{o.nq=S.ecart==='haut'?I.tH:I.tB;
        if(A.verdict==='double'){var dir=(S.ecart==='haut')!==!!I.inv?'fort':'faible',D=MT_NX_FORCES[I.fam];if(D)o.forces=D[dir]}}
    }else if(A.kind==='cal'||!o.chiffre||!o.chiffre.prevu){
      if(I.haut==='neutre'&&I.bas==='neutre')o.nq='D’habitude, peu d’effet sur le Nasdaq, sauf une très grosse surprise.';
      else{o.scen=[{t:I.inv?'S’il sort plus haut que prévu':'S’il sort au-dessus des attentes',v:I.haut,x:I.tH},{t:I.inv?'S’il sort plus bas que prévu':'S’il sort en dessous des attentes',v:I.bas,x:I.tB}];
        o.nq=I.haut===I.bas?'À double tranchant : le marché pèse la croissance contre les taux.':'C’est l’écart avec la prévision qui fait le mouvement, pas le chiffre lui-même.'}
    }
  }else if(!o.nq){
    o.sens=o.sens||fx(X.sens);o.pq=o.pq||fx(X.pq);o.nq=fx(X.nq[A.verdict]||X.nq.neutre);
    if(A.verdict==='double'&&X.deux)o.scen=X.deux.map(function(d){return {t:d.t,v:'double',x:d.x}});
  }
  if(A.verdict==='double'&&/^(emploi|croissance|immobilier)$/.test(A.theme)||o.scen&&I&&/^(emploi|croissance)$/.test(I.fam))o.regime=mtNxRegime();
  // L'IA, quand elle a répondu, remplace les textes du lexique (les chiffres, eux, restent ceux du fil).
  if(A.ia){var Q=A.ia;o.sens=Q.sens||o.sens;o.pq=Q.pourquoi||o.pq;o.nq=Q.raisonnement||o.nq;o.survIA=Q.surveiller||'';if(!A.chiffre){o.scen=null;o.forces=null}}
  o.surv=mtNxSurv(A);
  return o;
}
function mtNxHTML(A){
  var T=MT_NX_TH[A.theme]||MT_NX_TH.autre,V=MT_NX_V[A.verdict]||MT_NX_V.neutre,O=mtNxContenu(A),cal=A.kind==='cal';
  var L=MTNX.liste||[],i=MTNX.src?L.indexOf(MTNX.src.id):-1;
  var niv=cal?'<span class="mt-nx-nv cal '+mtImpact(A.e)+'"><i aria-hidden="true"></i>'+(A.e.impact==='Holiday'?'Jour férié':'Annonce · impact '+({High:'fort',Medium:'moyen'}[A.e.impact]||'faible'))+'</span>'
    :A.niv==='urgent'?'<span class="mt-nx-nv urg">Urgent</span>':A.niv==='important'?'<span class="mt-nx-nv imp">Important</span>':A.niv==='donnee'?'<span class="mt-nx-nv don">Donnée US</span>':'<span class="mt-nx-nv">Le fil</span>';
  // Avant le chiffre (annonce à venir) : la lecture dépend de l'écart avec la prévision.
  var avant=cal&&!A.res&&A.ind&&A.ind.haut!==A.ind.bas&&A.e.impact!=='Holiday';
  var h='<header class="mt-nx-h"><span class="mt-nx-i" aria-hidden="true">'+mtIco(T.i)+'</span>'
      +'<div class="mt-nx-hk">'+niv+'<span class="mt-nx-thm">'+esc(cal&&!A.ind?(A.e.pays==='USD'?'Annonce américaine':'Annonce · '+(A.e.pays==='All'?'toutes devises':A.e.pays)):T.n)+'</span><time>'+esc(O.quand)+'</time></div>'
      +(L.length>1?'<div class="mt-nx-nav" role="group" aria-label="Passer au titre voisin">'
        +'<button type="button" class="mt-bt rond" data-nx="prec" onclick="mtNxNaviguer(-1)" aria-label="'+(cal?'Annonce précédente':'Titre précédent')+'"'+(i<=0?' disabled':'')+'>'+mtIco('gauche')+'</button>'
        +'<span class="mt-nx-pos">'+(i+1)+' / '+L.length+'</span>'
        +'<button type="button" class="mt-bt rond" data-nx="suiv" onclick="mtNxNaviguer(1)" aria-label="'+(cal?'Annonce suivante':'Titre suivant')+'"'+(i<0||i>=L.length-1?' disabled':'')+'>'+mtIco('droite')+'</button></div>':'')
      +'<button type="button" class="mt-bt rond mt-nx-x" data-nx="x" onclick="mtNxFermer()" aria-label="Fermer l’explication (Échap)" data-tip="Fermer (Échap)">'+mtIco('x')+'</button>'
    +'</header>'
    +'<div class="mt-nx-c">'
      +'<h2 id="mt-nx-titre" lang="'+O.lang+'">'+esc(O.titre)+'</h2>'
      +(O.vo?'<p class="mt-nx-vo" lang="'+O.voLang+'"><em>'+(cal?'Forex Factory':'VO')+'</em>'+esc(O.vo)+'</p>':'')
      // Le verdict, en grand.
      +(avant?'<div class="mt-nx-vd sel" id="mt-nx-vd"><span class="mt-nx-vg" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M6 1.4l3.2 3.9H2.8zM6 10.6L2.8 6.7h6.4z"/></svg></span>'
          +'<div class="mt-nx-vt"><em>Pour le Nasdaq</em><b>Selon le chiffre</b><span>Au-dessus des attentes : '+esc((MT_NX_V[A.ind.haut]||MT_NX_V.neutre).n.toLowerCase())+' · en dessous : '+esc((MT_NX_V[A.ind.bas]||MT_NX_V.neutre).n.toLowerCase())+'</span></div>'
          +'<div class="mt-nx-va"><em>Ampleur habituelle</em>'+mtNxAmpHTML(A.ampleur)+'</div></div>'
        :'<div class="mt-nx-vd '+V.cls+'" id="mt-nx-vd"><span class="mt-nx-vg" aria-hidden="true">'+mtNxGlyphe(A.verdict)+'</span>'
          +'<div class="mt-nx-vt"><em>Pour le Nasdaq</em><b>'+esc(V.n)+'</b>'+(A.src==='ia'?'<span>Lecture de l’IA</span>':A.themeTon?'<span>Lu dans le ton '+(MT_NX_TH[A.themeTon]?'« '+esc(MT_NX_TH[A.themeTon].n.toLowerCase())+' »':'')+'</span>':'')+'</div>'
          +'<div class="mt-nx-va"><em>Ampleur habituelle</em>'+mtNxAmpHTML(A.ampleur)+'</div></div>')
      // Le chiffre : réel, prévu, précédent, et la surprise.
      +(O.chiffre?'<div class="mt-nx-ch" role="group" aria-label="Le chiffre"><div class="r"><em>Réel</em><b>'+(O.chiffre.reel?esc(O.chiffre.reel):'<small>'+esc(O.chiffre.attente||'—')+'</small>')+'</b></div>'
          +'<div><em>Prévu</em><b>'+esc(O.chiffre.prevu||'—')+'</b></div><div><em>Précédent</em><b>'+esc(O.chiffre.prec||'—')+'</b></div>'
          +(O.surprise?'<p class="mt-nx-sur '+O.surprise.ecart+'">'+({haut:'Au-dessus des attentes',bas:'En dessous des attentes',egal:'Conforme aux attentes'}[O.surprise.ecart])
            +(O.surprise.ecart!=='egal'?' · <b>'+esc(O.surprise.diff)+'</b> · surprise '+O.surprise.force:'')+'</p>':'')+'</div>':'')
      +'<section class="mt-nx-s"><h3>'+mtIco('info')+esc(O.lieuS)+'</h3><p>'+esc(O.sens||'')+'</p></section>'
      +(O.pq?'<section class="mt-nx-s"><h3>'+mtIco('cible')+'Pourquoi ça compte</h3><p>'+esc(O.pq)+'</p></section>':'')
      +'<section class="mt-nx-s"><h3>'+mtIco('boussole')+'Pour le Nasdaq</h3><p>'+esc(O.nq||'')+'</p>'
        +(O.scen?mtNxScenHTML(O.scen):'')+(O.forces?mtNxForcesHTML(O.forces):'')
        +(O.regime?'<p class="mt-nx-rg">'+mtIco('banque')+'<span>'+esc(O.regime)+'</span></p>':'')+'</section>'
      +(O.survIA||O.surv.length?'<section class="mt-nx-s"><h3>'+mtIco('oeilv')+'À surveiller ensuite</h3>'+(O.survIA?'<p>'+esc(O.survIA)+'</p>':'')+(O.surv.length?mtNxSurvHTML(O.surv):'')+'</section>':'')
    +'</div>'
    +'<footer class="mt-nx-f">'
      +'<span class="mt-nx-o'+(A.src==='ia'?' ia':'')+'"'+(A.src==='ia'?' data-tip="Explication rédigée par Claude (Anthropic) à partir du titre : une lecture, qui peut se tromper."':' data-tip="Le moteur de Minotor lit le titre avec un lexique (thèmes, mots anglais et français) et la table des indicateurs : une lecture rapide, qui peut se tromper sur un titre ambigu."')+'>'
        +mtIco(A.src==='ia'?'ia':'boussole')+'<span>'+(A.src==='ia'?'Lecture enrichie par l’IA (Claude)':MTNX.ia[A.id]==='att'?'Lecture Minotor · l’IA affine…':'Lecture Minotor (règles)')+'</span></span>'
      +(cal?'<a class="mt-nx-a" data-nx="src" href="https://www.forexfactory.com/calendar" target="_blank" rel="noopener noreferrer">'+mtIco('externe')+'Forex Factory</a>'
        :A.l?'<a class="mt-nx-a" data-nx="src" href="'+esc(A.l)+'" target="_blank" rel="noopener noreferrer">'+mtIco('externe')+'Lire sur FinancialJuice</a>':'')
      +'<p class="mt-nx-av">Une lecture des réactions habituelles du marché, pas une prévision ni un conseil d’achat ou de vente.</p>'
    +'</footer>';
  return h;
}

/* ══════════ Les entrées : le titre en grand, le compte à rebours ══════════ */
// « Comprendre » sur un titre en grand : il rejoint le fil et la plaque s'ouvre.
function mtFlashComprendre(){
  var F=MTA.flash,it=F.cur;if(!it||it.essai)return;
  F.cur=null;MT.fil.flashes[it.id]=Date.now();F.sortie=Date.now();
  var el=document.getElementById('mt-flash');if(el){el.hidden=true;el.innerHTML='';el.className=''}
  mtRendreBloc('fil');
  var esc2=window.CSS&&CSS.escape?CSS.escape(it.id):it.id,b=document.querySelector('#mt-b-fil [data-mf="nx-'+esc2+'"]');
  mtNxOuvrir({k:'fil',id:it.id,snap:mtNxTitre(it.id)?null:{id:it.id,t:it.t,d:it.d,l:it.l}},{retour:b||document.querySelector('#mt .mt-quitter'),mf:'nx-'+it.id,liste:[it.id]});
}
// Le compte à rebours : ce que l'annonce fait d'habitude au Nasdaq, avant le chiffre.
function mtNxCineNqHTML(N){
  var e=N&&N.evts&&N.evts[0];if(!e||e.pays!=='USD')return '';
  var I=mtNxInd(e.titre);if(!I||(I.haut==='neutre'&&I.bas==='neutre'))return '';
  var p=function(v){return mtNxPilHTML({verdict:v},{sansTip:true,long:true,sansSr:true})};
  return '<p class="mtc-nq"><span class="mtc-nq-t">Pour le Nasdaq</span>'+(I.haut===I.bas?p(I.haut):'<span>au-dessus des attentes</span>'+p(I.haut)+'<span>en dessous</span>'+p(I.bas))+'</p>';
}
// Le chiffre tombé, en grand : son verdict pour le Nasdaq.
function mtNxCineVerdictHTML(e,r){
  if(!e||!r)return '';var A=mtNxLireEvt(e,r);if(!A.ind)return '';
  return '<span class="mtc-nqv">Pour le Nasdaq '+mtNxPilHTML(A,{sansTip:true,long:true,sansSr:true})+'</span>';
}
// « Comprendre ce chiffre » : la salle revient et la plaque s'ouvre sur l'annonce.
function mtCineComprendre(){
  var C=MTA.cine;if(!C.on||!C.res)return;
  var m=C.res.filter(function(x){return x.r})[0];if(!m)return;
  mtCineFermer('bouton');
  mtNxOuvrir({k:'cine',id:m.e.id,e:m.e,r:m.r},{liste:[]});
}

/* ══════════ La traduction et l'IA, à la demande ══════════ */
// Une plaque ouverte sur un titre pas encore traduit : le fil est relu en français une fois (le fil, lui, reste dans sa langue).
function mtNxTraduire(A){
  if(!A||A.kind!=='fil'||(MT.fil.fr&&MT.fil.fr[A.id])||MTNX.tr.enCours||Date.now()-MTNX.tr.t<20000)return;
  MTNX.tr.enCours=true;MTNX.tr.t=Date.now();
  mtGet('/api/fil?fr=1').then(function(j){((j&&j.titres)||[]).forEach(function(x){if(x&&x.id&&x.f)MT.fil.fr[x.id]=x.f})})
    .catch(function(){}).then(function(){MTNX.tr.enCours=false;mtNxMaj()});
}
/* L'explication enrichie par l'IA (api/explique.js) : demandée au clic, pour un titre du fil qui n'est pas un chiffre ;
   gardée pour la séance. Sans clé sur le serveur (ia:false, raison « cle »), plus rien n'est demandé. */
function mtNxIA(A){
  if(!A||A.kind!=='fil'||A.chiffre||MTNX.iaKo||MTNX.ia[A.id]||!/^[A-Za-z0-9_-]{1,40}$/.test(String(A.id)))return;
  var id=A.id;MTNX.ia[id]='att';
  var ctl=typeof AbortController==='function'?new AbortController():null,to=setTimeout(function(){if(ctl)ctl.abort()},25000);
  fetch('/api/explique?id='+encodeURIComponent(id),ctl?{signal:ctl.signal}:{}).then(function(r){
    return r.text().then(function(s){var j=null;try{j=JSON.parse(s)}catch(_){j=null}return {st:r.status,j:j}});
  }).then(function(o){
    var j=o.j;
    if(!j){MTNX.ia[id]='ko';if(o.st===404||o.st===405)MTNX.iaKo=true;return}   // pas de fonction derrière (essai local)
    if(j.ia===false&&j.raison==='cle'){MTNX.iaKo=true;MTNX.ia[id]='ko';return}
    if(!j.ia||!j.e||!MT_NX_V[j.e.verdict]){MTNX.ia[id]='ko';return}
    MTNX.ia[id]={e:j.e,modele:String(j.modele||'')};
  }).catch(function(){MTNX.ia[id]='ko'}).then(function(){
    clearTimeout(to);delete MTNX.cache[id];
    if(MT.ouvert){mtNxMaj();mtRendreBloc('fil')}
  });
}
