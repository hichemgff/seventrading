/* ══════════════════════════════════════════════════════════════════
   LES NEWS EXPLIQUÉES DU MODE TRADING (news.js, injecté après assistant.js)
   Demande de l'utilisateur : « expliquer les news importantes quand elles sortent, qu'on puisse cliquer dessus et
   avoir une explication et également savoir si c'est positif ou négatif pour le Nasdaq, et les news importantes
   également mais pas urgentes ».
   · Deux niveaux d'importance dans le fil : « Urgent » (le rouge de la source, inchangé) et « Important » —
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
   Le moteur v2 (demande de l'utilisateur, 31 octobre 2026 : « améliorer CONSIDÉRABLEMENT les explications concernant les
   news, beaucoup d'erreurs ») : le ton se lit sur le titre original anglais seulement (la traduction ne sert qu'à
   l'affichage), avec ses négations (« difficult to support another rate cut » = faucon), ses doubles négations (« not
   opposed to a cut » = colombe), son « mais » et ses conditions ; la décision de la Fed « comme prévu » (déjà dans les
   prix) ; celui qui parle (« Fed's Logan: » → Logan) ; les droits de douane annulés par un tribunal ; les résultats
   « vs. Est. » ; un chiffre lu dans ses unités et en écarts habituels (I.sd), selon son type (prix, activité, Fed, taux,
   neutre) et, pour l'activité (emploi, croissance), selon le contexte de la Fed lu dans les contrats fed funds
   (mtNxRegime : une Fed qui penche vers une hausse, une baisse attendue, un statu quo). Les textes sont cohérents par
   construction (mtNxLecture) : la réaction habituelle suit le verdict, le mécanisme en capsules finit sur « Nasdaq »
   dans le sens du verdict, la fiabilité de la lecture est dite, « Ce qui peut changer la donne » en trois lignes.
   Le moteur (mtNxLire, mtNxLireEvt, mtNxLecture) n'a besoin d'aucun élément de la page : outils/tests/mtnews.mjs le fait
   tourner sur une batterie écrite à la main (mt-news-cas.json) et sur de vrais titres (mt-news.json).
   ══════════════════════════════════════════════════════════════════ */
var MTNX={ouvert:false,src:null,A:null,M:null,retour:null,ia:{},iaKo:false,tr:{enCours:false,t:0},cache:{},liste:[],maj:0,rx:{}};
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
   la fin d'un mot (lettres accentuées comprises), « \\d » = un chiffre, « ~ » = un caractère hors négation et ponctuation. */
function mtNxNorme(s){return String(s==null?'':s).replace(/[\u2018\u2019\u02bc\u2032]/g,"'").replace(/[\u201c\u201d\u00ab\u00bb]/g,'"').replace(/[\u00a0\u202f\u2009]/g,' ').replace(/[\u2010-\u2013]/g,'-').replace(/\s+/g,' ').trim()}
function mtNxRe(src){return new RegExp('(?<![\\p{L}\\p{N}])(?:'+String(src).replace(/@/g,'[\\p{L}\\p{N}]*').replace(/~/g,"(?:(?!n't|\\b(?:not|no|never|nowhere)\\b)[^.;:,])")+')(?![\\p{L}\\p{N}])','iu')}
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
var MT_NX_REPRISE='(?:resum|restor|reopen|restart|extend|renew|unblock)@ (?:[\\w-]+ ){0,3}(?:talks|negotiations?|dialogue|ceasefire|truce|deal|agreement|trade|shipping|shipments?|flights?|supplies|supply|exports?|imports?|purchases?|sales|deliveries|flows?|traffic|transits?|sailings?|navigation|passage|access|corridor|pipeline|operations|production)|reopen@ (?:the )?(?:strait|hormuz|border|port|airspace|embassy|pipeline)';
var MT_NX_AVANT_RES="(?:ahead of|before|awaiting|into) (?:the )?(?:[\\w&$]+ ){0,3}(?:nvidia|apple|microsoft|amazon|meta|alphabet|google|broadcom|tesla|netflix|big tech|megacap|magnificent seven|mag 7)(?:'s)? (?:\\w+ )?(?:earnings|results|report)";
// Les deux mandats de la Fed : l'emploi (sa faiblesse inquiète = colombe) et les prix (faucon) ; ce qui dit qu'un souci passe devant.
var MT_NX_EMP="(?:(?:the )?(?:labou?r|job|jobs|employment) market|employment|jobs|hiring|unemployment|the economy|growth)",
  MT_NX_PRIX="(?:inflation|price stability|prices|price pressures?|the inflation fight)",
  MT_NX_SOUCI="(?:bigger|biggest|greater|larger|main|primary|key|major|top|real|chief|overriding|more pressing|most pressing) (?:risks?|concerns?|threats?|worry|worries|problems?|focus|priority|danger)",
  MT_NX_DEVANT=" (?:risks?|concerns?|worries|weakness) (?:now )?(?:dominate|outweigh|take precedence|matter more|loom larger)",
  MT_NX_DEVANT2="(?:risks?|concerns?|worries|threats?) (?:to|about|over|around|for) ",MT_NX_DEVANT3=" (?:now )?(?:dominate|outweigh|take precedence over|matter more than|loom larger than)";
var MT_NX_LIQ="(?:buy@|purchas@|bought) (?:(?:short-term|more|of) )*(?:t-?bills|treasury bills|bills|treasur(?:y|ies)|securities|bonds|mbs)|reserve management purchases|(?:inject@|add@|provid@|boost@|pump@) (?:\\w+ ){0,2}liquidity|liquidity injections?|standing repo|repo (?:operations?|facility)|expand@ (?:its |the )?balance sheet|balance sheet expansion";
var MT_NX_THEMES=[
  {k:'fed',n:'La Fed',i:'banque',b:'fed',mode:'max',def:'neutre',amp:'moyenne',ff:'fomc|fed|federal funds|powell|warsh',
   m:[["powell|warsh|fomc|federal reserve|r[ée]serve f[ée]d[ée]rale|fed chair@|pr[ée]sident@? de la fed|banque centrale am[ée]ricaine|fed(?:'s)? (?:interest )?rate decision",3],
      ["(?<=^|: )(?:the )?(?:us )?fed (?:cuts|holds|raises|keeps|leaves|lowers|hikes)|(?:fomc|fed)(?:'s)? (?:dot plot|projections)|dot plot (?:shows|signals|sees)|fed cut bets|quantitative tightening|balance sheet runoff",3],
      ["^(?:traders|markets?|investors|money markets) (?:raise|boost|increase|pare|trim|scale back|cut) (?:their )?bets",2],
      ["(?:wants?|calls? for|demands?|urges?|asks? for|pushes for) (?:much |far |a lot |significantly )?lower (?:interest )?rates|rates? should be (?:much |far |a lot )?lower",2],
      ["fed'?s [a-z]+|[a-z]+ de la fed|fed (?:governor|president|official|member|vice chair)s?|(?:gouverneur|membre|responsable|vice-pr[ée]sident)e?s? de la fed|fed independence|ind[ée]pendance de la fed",2],
      ['fed',1]],
   contre:[['(?:ahead of|before|awaiting|in the run-up to|avant|en amont d[eu]|dans l\'attente d[eu]) (?:the |le |la |les |l\')?(?:us |am[ée]ricains? )?(?:fomc|fed(?: decision| meeting)?|r[ée]union de la fed|d[ée]cision de la fed)',-2]],
   bonus:[['rates?|rate[- ]?(?:cut|hike)s?|interest|hikes?|hiking|cuts?|cutting|easing|tighten@|inflation|disinflation@|policy|balance sheet|independence|overheating|prices?|labou?r market|economy|growth|gdp|taux|hausses?|baisses?|assouplissement|resserrement|politique mon[ée]taire|ind[ée]pendance|surchauffe|d[ée]sinflation@|prix|march[ée] du travail|[ée]conomie|croissance|pib',1]],
   plus:['rate[- ]?cuts?|cut@ (?:interest )?rates|cutting rates|lower (?:interest )?rates|rates? should be (?:much |far |a lot )?lower|bigger cut|larger cut|(?:50|75) ?(?:bp|bps|basis[- ]points?) cut|in favou?r of (?:a )?(?:\\d+ ?(?:bp|bps) )?cut|easing|ease policy|dovish|disinflation@|not (?:an economy that is )?overheating|not seeing (?:broad )?(?:price pressure|inflation)|no sign@? (?:that )?(?:the )?labou?r market is (?:contributing|adding) to inflation|inflation (?:is )?(?:cooling|easing|moderating|slowing|falling)|2% inflation (?:is )?not (?:some )?(?:a )?unicorn|baisses? des taux|baisser (?:les|ses) taux|assouplissement|accommodant@|d[ée]sinflation@|pas (?:d\'une |d\'|une )?[ée]conomie en surchauffe|ne surchauffe pas|aucun signe|ne constate pas de pression|forces d[ée]sinflationnistes|pas une licorne',
     "justif(?:y|ies|ied) (?:a |another )?(?:\\w+ )?(?:rate )?cut","labou?r market (?:is )?(?:weak|weakening|soft|softening|cooling|fragile)",
     "downside risks? to (?:employment|the labou?r market|jobs|growth)","room for (?:a |an )?(?:further |another )?(?:adjustment|cut|easing|reduction)",
     "(?:raise|boost|increase)[sd]? (?:their )?bets on (?:a )?(?:\\w+ )?(?:fed )?(?:rate )?cuts?","more (?:rate )?cuts|act decisively|up from (?:one|two|1|2)","front-?load@",
     "(?:a|another|further|one more|the) (?:(?:december|january|march|april|june|july|september|october|november|\\d+ ?(?:bp|bps|basis[- ]points?)) )?(?:rate )?cut(?!s? bets)",
     "(?:rate )?hikes? (?:are |is )?(?:off the table|not on the table|ruled out)",
     "favou?red (?:further |more |additional )?(?:rate )?cuts?|(?:further|additional) (?:rate )?cuts|signals? (?:two|three|\\d|more|additional|further) (?:more )?(?:rate )?cuts",
     "support(?:s|ed|ing)? (?:the |today'?s |this |a |another )?(?:rate )?cut","should (?:cut|lower)|(?:fed|we) (?:should|must|need to) (?:cut|ease)|cut (?:rates )?(?:again|further|once more)",
     "(?:appropriate|time|right|reasonable|prudent|ready) to (?:cut|lower|ease)|lowering (?:interest )?rates|neutral (?:rate|level|policy rate) (?:is |may be |could be )?(?:much |a lot |far )?lower|(?:made|making|continued|continue to make) progress (?:on|toward|towards) (?:inflation|(?:our |the )?2%)",
     "risks? to (?:employment|the labou?r market|jobs|growth)~{0,20}(?:rising|risen|increased|increasing|grown|growing|higher)|risks?~{0,25}shifted (?:more )?(?:toward|towards|to) (?:employment|the labou?r market|jobs|growth)",
     "(?:move|moving|get|return)@? (?:policy )?(?:closer )?(?:to|toward|towards) neutral|\\d+ ?(?:bp|bps|basis[- ]points?) (?:rate )?cuts?|case for (?:a |more |further |another )?(?:rate )?cuts?|(?:worried|concerned) about (?:the )?(?:labou?r market|jobs|employment|growth|unemployment)",
     "inflation (?:to )?(?:fall|come down|decline|ease|move|return)@? (?:back )?(?:to|toward|towards) (?:the |our )?(?:2%|target|goal)|inflation (?:has )?(?:come|came|coming) down|(?:progress (?:on inflation )?|disinflation )(?:has )?resumed",
     "room (?:left |remaining )?for (?:a |an )?(?:further |another |more |additional )?(?:rate )?(?:adjustments?|cuts?|easing|reductions?)|(?:another|further|a|one more) (?:rate )?(?:reduction|decrease)s?|(?:sees?|projects?|expects?|pencils? in|signals?) (?:two|three|four|several|more|further|additional|[2-9]) (?:more )?(?:rate )?cuts?",
     "(?:no longer|not) (?:a )?(?:significant |major |big )?(?:source|driver) of inflation|(?:policy|rates?) (?:is |are |remains? )?(?:\\w+ )?(?:too|overly|excessively|unduly) (?:tight|restrictive|high)|(?:hurt|damag|weigh@ on|chok)@ (?:the )?(?:economy|growth|labou?r market|jobs)|(?:inflation|prices)~{0,30}(?:close to|near|around|approaching|back to|nearing|on track (?:to|for)) (?:our |the )?(?:2%|target|goal)|(?:\\d+ ?(?:bp|bps|basis[- ]points?)|quarter[- ]point|half[- ]point|jumbo|big|large) (?:rate )?(?:reduction|decrease)s?|(?:a|another|further|one more|any) (?:[\\w-]+ ){0,2}(?:rate )?(?:reduction|decrease)s?(?! in (?:the )?(?:balance sheet|holdings|staff|workforce))|(?:cut|easing) (?:is |remains )?(?:a live option|on the table|in play)",
     "time to act (?:to support|on (?:the )?(?:labou?r market|jobs|employment|growth))|act (?:now )?to support (?:the )?(?:labou?r market|jobs|employment|growth|economy)|risks? of (?:higher|rising) unemployment|(?:meaningfully|modestly|moderately|still|somewhat|clearly) restrictive","labou?r market downside risks?|downside risks? (?:have |has )?(?:risen|increased|grown)",
     "risks? to (?:employment|the labou?r market|jobs|growth|the economy)~{0,30}(?:shifted|tilted|skewed|moved|turned) (?:more )?(?:to(?:wards?)? )?(?:the )?downside",
     "(?:interest )?rates? (?:can|could|will|should|would|may|might) (?:fall|decline|drop|ease)|signals? (?:(?:more|further|additional|two|three|several|\\d) )?(?:rate )?cuts(?! bets)",
     "(?:not|isn'?t|aren'?t|won'?t be) (?:very |that |particularly |going to be )?inflationary|one-?(?:time|off) (?:price )?(?:increase|rise|bump|shift|effect)|transitory|not (?:too |very |overly |particularly )?(?:worried|concerned) about (?:inflation|price pressures)|(?:interest )?rates? (?:can|could|will|should|would|may|might) (?:come|go|move|head) (?:down|lower)|rates? (?:coming|going|moving) down",
     // Les baisses en verbes et en noms (« trims rates », « ease further », « to cut », « cut twice », « cuts are possible »).
     "(?:cut|lower|reduc|eas|trim|slash)@ (?:(?:interest|policy|benchmark|key|borrowing|the|its|our) )*rates?|(?:cut|lower|reduc|eas|trim)@ (?:(?:interest |policy )?rates? |policy )?(?:further|again|more|once more|twice|(?:two|three|several|\\d) (?:more )?times)|(?:to|could|may|might|will|would|should|must|can|we|fed|fomc) (?:\\w+ )?(?:cut|ease|lower)(?! (?:bets|jobs|staff|workforce|costs?|spending|forecasts?|outlook|projections?|estimates?|inflation|prices|growth|taxes))|reductions? in (?:the )?(?:interest |policy |fed funds |benchmark )?(?:rates?|target range)|(?:quarter|half)[- ]point (?:rate )?(?:cut|reduction)s?|(?:january|march|april|june|july|september|october|november|december|next) (?:rate )?(?:cut|reduction|decrease)s?|(?<!(?:job|tax|spending|budget|output|production|price|cost|staff|payroll|rate) )cuts?(?= (?:are|is|remain|could|may|might|will|would|seem|look|still|likely|possible|coming|ahead))|(?<=\\b(?:no|delay@|postpon@|paus@|halt@|stop@|slow@|skip@|resum@|continu@|start@|begin@|deliver@|support@|back@|oppos@|favou?r@|justif@|need@|want@|expect@|consider@) (?:(?:the|its|rate|any|more|further|additional|two|three|several|\\d+) )*)cuts?(?! bets)|(?:remov|reduc|eas|dial@ back|withdr[ae]w)@ (?:(?:some|more|further|the|policy|monetary) )*(?:restraint|restrictiveness|tightness)",
     "(?:cutting|cuts?|easing|lowering)~{0,40}(?:could|would|might|may|will|should)(?: not|n't) (?:be )?(?:caus@|fuel@|lead@ to|reignit@|re-ignit@|stok@|add@ to|feed@|push@ up|boost@|spur@|worsen@|inflationary|a mistake|premature)|(?:labou?r market|jobs?|employment|unemployment|growth) (?:is |remains )?(?:the |a )?(?:bigger|biggest|greater|main|primary|key|major|top|real) (?:risk|concern|threat|worry|problem)|behind the curve on (?:jobs|employment|the labou?r market|growth|unemployment)|(?:made|making|make|makes|seen|seeing) (?:\\w+ )?progress (?:on|toward|towards|in) (?:inflation|(?:our |the |its )?(?:2%|goal|target|objective))|(?:rate|interest[- ]rate) (?:reductions?|decreases?)|continued (?:rate )?(?:cuts|reductions|easing)|labou?r market (?:fragility|weakness|softness|slack)|(?:labou?r market|economy|growth|jobs) (?:needs?|requires?|could use) (?:more |further |additional )?(?:support|help|easing)|(?:fight|battle|job|war) (?:against |on )?(?:inflation )?(?:is |has been )?(?:largely |mostly )?(?:over|done|finished|won)|(?:price|inflation|tariff)[\\w-]*~{0,40}(?:temporary|short-lived|transitory|one-?(?:time|off))|neutral (?:rate|level|policy rate) (?:is |may be |could be )?(?:much |a lot |far |well |significantly )?below|(?:inflation|price pressures?|prices)~{0,12}?(?:cool(?:s|ed|ing)|eas(?:e|es|ed|ing)|slow(?:s|ed|ing)|moderat@|fall(?:s|ing)?|fell|declin@|retreat@|reced@|subsid@|(?:come|comes|coming|came) down|head(?:s|ing)? (?:lower|down))|labou?r market~{0,10}?(?:crack@|deteriorat@|weaken@|soften@|loosen@)",
     // Le souci qui passe devant (« the bigger worry now is the job market », « labor market risks now dominate », « the job market is my
     // main concern ») ; le marché de l'emploi sous tous ses noms ; trop peu de baisses, un rythme plus rapide ; un effet qui s'efface.
     MT_NX_SOUCI+"(?: (?:now|right now|at this point|for now|for me|at the moment))? (?:is|are|remains?|lies with|has become|has shifted to) (?:now )?"+MT_NX_EMP,
     MT_NX_EMP+"(?: risks?| concerns?| worries| weakness)?(?: (?:is|are|has become|have become|remains?))? (?:now )?(?:the |my |our |a )?(?:"+MT_NX_SOUCI+"|(?:top )?(?:priority|focus))",MT_NX_EMP+MT_NX_DEVANT,MT_NX_DEVANT2+MT_NX_EMP+MT_NX_DEVANT3,
     "focus(?:ed|ing)? (?:is |has )?(?:now )?(?:shifted |shifting |turned |turning |moving |moved )?(?:on|to|toward|towards) "+MT_NX_EMP,
     "(?:job|jobs|employment) market (?:is )?(?:weak|weakening|soft|softening|cooling|fragile|deteriorating|cracking)|(?:job|employment) market~{0,10}?(?:crack@|deteriorat@|weaken@|soften@|loosen@)",
     "too (?:few|little) (?:\\w+ ){0,2}(?:rate )?(?:cuts?|easing)|(?:cut|eas|lower)@ (?:rates |policy )?too (?:slowly|late|little)|(?:faster|quicker|more aggressive|more rapid|accelerated|rapid|quick|swift|fast) (?:pace|path|series|string|succession) of (?:rate )?(?:cuts|easing|reductions)|(?:cut|eas|lower)@ (?:rates )?(?:at|by) a (?:faster|quicker|more aggressive|more rapid) (?:pace|clip)|accelerat@ (?:the pace of )?(?:rate )?(?:cuts|easing)",
     "(?:effects?|impact|boost|bump|pass-?through) (?:on (?:prices|inflation) |from tariffs )?(?:should|will|would|is likely to|are likely to|to|could|may|might|is expected to) (?:\\w+ )?(?:fade|dissipate|wane|diminish|prove (?:temporary|transitory|short-lived)|be (?:temporary|transitory|short-lived|limited|modest))",
     "(?:lean@|tilt@|inclined) (?:toward|towards|to) (?:a |an |another |further |more )?(?:(?:december|january|march|april|june|july|september|october|november|rate) )*(?:cuts?|easing|reductions?)",
     MT_NX_PRIX+" (?:is |are )?no longer (?:the |a |my |our )?(?:(?:main|biggest|bigger|key|primary|top|chief) )?(?:risk|concern|worry|problem|priority|focus)|(?:interest )?rates? (?:(?:are|is) (?:likely|set|expected|going|poised|bound) to|need to) (?:\\w+ )?(?:come down|go down|move lower|head lower|drift lower|fall|decline|ease|drop)|risks? (?:are )?(?:tilted|skewed|shifting|shifted) (?:toward|towards|to) (?:higher|rising) unemployment|weaker (?:labou?r|job) market",
     MT_NX_LIQ],
   moins:['(?:a )?(?:(?:december|january|march|april|june|july|september|october|november|further) )?(?:rate )?(?:cuts?|reductions?) (?:in \\w+ )?(?:is )?(?:not|far from) a foregone conclusion|not a foregone conclusion|far from (?:a )?foregone|dissent@ (?:against|in favou?r of (?:no|holding))|oppos@ (?:the|a|another) (?:rate )?cut|against (?:the|a|another) (?:rate )?cut|n\'est pas (?:acquise?|jou[ée]e? d\'avance)|pas (?:encore )?acquise?|contre (?:la|une) baisse|rate[- ]?hikes?|interest[- ]?rate hike|hike@? (?:interest )?rates|raise@? (?:interest )?rates|raising rates|more hikes|further hikes|(?:september|october|december|another|one more) hike|tighten@|qt|(?:balance sheet )?runoff|hawkish|higher for longer|(?:no rush|no urgency|no hurry|not (?:ready|in a hurry|in a rush)|premature|too early|too soon|no need) to (?:cut|lower|ease|adjust|move|act)(?: (?:interest )?rates)?(?: (?:further|again|any further))?|inflation (?:is |remains |stays )?(?:still )?too high|inflation (?:is )?(?:enduring|sticky|persistent|stubborn)|inflation problem|push(?:es|ing)? up prices|impact of ai investment on (?:us )?inflation|upside risks? to inflation|acting makes sense|doing something about inflation|hausses? des taux|hausse en septembre|relever (?:les|ses) taux|resserrement|politique (?:mon[ée]taire )?restrictive|pas press[ée]e? de baisser(?: (?:les|ses) taux)?|trop t[ôo]t pour baisser(?: (?:les|ses) taux)?|inflation (?:reste |est )?(?:trop [ée]lev[ée]e|durable|tenace|persistante)|faire monter les prix|probl[èe]me d\'inflation|impact des investissements dans l\'ia sur l\'inflation|logique d\'agir|contre l\'inflation est logique',
     "(?:cutting|cuts?|easing|lowering)~{0,40}(?:could|would|might|may|will|risks?) (?:caus@|fuel@|lead@ to|reignit@|re-ignit@|stok@|add@ to|feed@|entrench@|embed@|push@ up|boost@|spur@|worsen@|prolong@)","persistent inflation",
     "not (?:yet )?(?:time to )?declare victory","signals? (?:a )?pause|pause ahead|on hold for|proceed (?:slowly|carefully|cautiously)",
     "fewer (?:rate )?cuts|(?:rate )?(?:cuts?|reductions?)[^.;]{0,40}\\bdown from","fire (?:fed )?(?:chair )?powell|fire (?:the )?fed\\b|remove (?:fed )?(?:chair|governor)|oust@",
     "(?:pare|trim|scale back|reduce|slash)(?:s|d|es)? (?:(?:fed|rate)[- ])?(?:rate[- ])?cut bets|(?:pare|trim|scale back|cut)s? (?:their )?bets on (?:a )?(?:\\w+ )?(?:fed )?(?:rate )?cuts?",
     "policy (?:should|must|needs? to) (?:stay|remain) (?:\\w+ )?restrictive","(?:remains?|still|stays?) (?:\\w+ )?elevated",
     "(?:remain@?|stay@?|run(?:ning)?|persist@?) above (?:the |our )?(?:2%|target|goal)|push(?:es|ing)? up inflation|(?:still |remains? |is )?(?:running )?above (?:the |our )?(?:2% )?(?:target|goal)|(?:(?:further|more|additional|another) )?(?:rate )?(?:cuts?|easing|cutting)~{0,30}(?:would|could|will) be (?:a )?(?:mistake|error|premature|unwise)|(?:err|lean) on the side of caution|cautious (?:about|on|over|with) (?:further |more |additional )?(?:easing|cuts|rate cuts|cutting)|case for (?:holding|keeping|leaving|pausing|a pause)",
     "labou?r market (?:is )?(?:cooling|softening|slowing) (?:only )?(?:gradually|modestly|slowly|in an orderly (?:way|fashion|manner))",
     "(?:not|isn'?t|aren'?t|no longer|barely|hardly) (?:very |that |particularly |all that |sufficiently |overly |too )?restrictive|(?:doesn'?t|does not|don'?t|do not) (?:think|believe|see)[^.;:]{0,25}restrictive|(?:close to|near|around|at) neutral",
     "stop(?:s|ped|ping)? (?:cutting|lowering|easing)(?: (?:interest )?rates)?|(?:tread|proceed|move|go)(?:ing)? (?:slowly|carefully|cautiously|with caution)[^.;:]{0,25}(?:easing|cuts?|cutting)",
     "(?:prefer(?:s|red)?|appropriate|better|wise|prudent) to (?:hold|keep|leave) (?:interest |policy )?(?:rates?|policy)|(?:good|right) place to wait|(?:a|another) (?:pause|skip)(?! in (?:rate )?hik)",
     "progress (?:on inflation |in inflation )?(?:has )?(?:stalled|slowed)|disinflation (?:has )?(?:stalled|slowed)|not (?:yet )?convinced (?:that )?inflation|only (?:see|expect)s? one (?:more )?(?:rate )?cut|cuts?[^.;:]{0,15}(?:as )?not appropriate|not (?:deteriorating|weakening|collapsing|cracking)",
     "paus(?:e|es|ed|ing) (?:the |its |their |further )?(?:rate[- ]?)?cuts|pause in (?:rate[- ]?)?cuts|skip(?:s|ping)? (?:a |the )?(?:december |january |march |rate )?cut",
     "inflation risks? (?:are |is |remain |remains |still )*(?:tilted |skewed )?(?:to(?:wards?)? the )?upside|risks? to inflation (?:are |is |remain |remains |still )*(?:tilted |skewed )?to(?:wards?)? the upside",
     "(?:only|just|merely) (?:(?:modestly|mildly|slightly|somewhat|moderately) )?restrictive|add(?:s|ing)? to (?:inflation|price)(?: pressures?)?|prefer(?:s|red)? to wait|wait for more data|wait(?:s|ed|ing)? (?:for|until)|(?:pausing|skipping) (?:in|at) (?:december|january|march|april|june|july|september|october|november|the next)",
     "(?:rate )?(?:cuts?|easing|reductions?)[^.;:]{0,30}(?:won'?t|will not|wouldn'?t|would not|can'?t|cannot|do(?:es)?n'?t|do(?:es)? not|is not|isn'?t|are not|aren'?t) (?:be )?(?:fix|help|solve|address|cure|boost|appropriate|warranted|justified|needed|necessary|wise|helpful|the answer|on the table)",
     "(?:worried|concerned) about (?:inflation|price pressures)|positioned to wait|can afford to (?:be patient|wait)|(?:keep|keeps|kept|keeping|push|pushes|pushing) inflation (?:elevated|high|higher|up|sticky)|inflation (?:could|may|might|will|to) (?:stay|remain) (?:elevated|high|sticky)",
     "(?:(?:a|another|further|one more) )*(?:rate )?(?:cut|reduction|easing)[^.;:]{0,40}(?:far from (?:assured|certain|guaranteed|a given|a done deal)|not (?:assured|guaranteed|a given|a done deal))",
     "(?:only|just) (?:one|1|a single) (?:more )?(?:rate )?cut|(?:see|expect|anticipate|pencil)(?:s|ed)? (?:in )?(?:only|just) (?:one|1|a single) (?:more |additional )?(?:rate )?cut",
     "(?:too (?:soon|early)|premature) to declare victory|(?:higher|rising|hotter) inflation|neutral (?:rate|level) (?:is |may be |could be )?(?:much |a lot |far )?higher|(?:rate )?cuts? (?:are |is )?(?:not on a preset course|on no preset course)",
     "(?:remov@|drop@|delet@|scrap@) (?:the )?(?:language|reference|guidance) (?:on|to|about) (?:further |additional |more )?(?:easing|cuts|rate cuts|adjustments)",
     "(?:favou?r(?:s|ed)?|support(?:s|ed|ive of)?|prefer(?:s|red)?|back(?:s|ed)?|argued for|in favou?r of) (?:holding|keeping|leaving) (?:interest |policy )?(?:rates? )?(?:steady|unchanged|on hold)",
     // Les hausses en verbes et en noms (« rate increase », « increase in rates », « hike again », « 25bp hike ») ; l'inflation qui
     // repart (« keeps rising », « heating up », « isn't coming down », « a source of inflationary pressure ») ; garder les taux.
     "(?:hik|rais|lift|increas|tighten)@ (?:(?:interest|policy|benchmark|key|borrowing|the|its|our|fed funds) )*(?:rates?|policy|target range)|(?:hik|rais|tighten)@ (?:(?:interest |policy )?rates? |policy )?(?:further|again|more|once more)|hik(?:e|es|ed|ing)|(?:rate|interest[- ]rate) (?:increase|rise)s?|(?:increase|rise)s? in (?:the )?(?:fed funds |interest |policy |benchmark )?(?:rates?|target range)|(?:another|further|more|additional|one more) (?:rate )?(?:increase|rise|tightening)s?|(?:quarter|half)[- ]point (?:rate )?(?:hike|increase)s?|\\d+ ?(?:bp|bps|basis[- ]points?) (?:rate )?(?:hike|increase)s?|higher (?:interest |policy )?rates|rates? (?:may|might|could|will|would|have to|need to|must|to) (?:go |move |head )?(?:higher|up|rise)|fewer (?:rate )?(?:reductions|decreases)|less (?:easing|cutting)",
     "(?:inflation|price pressures?|prices|core (?:pce|cpi|inflation)|wages?|wage growth)~{0,15}?(?:keeps?|kept|continues?|continued|is|are) (?:to )?(?:ris(?:e|es|ing)|rose|climb@|accelerat@|going up|heat@ up|pick@ up)|(?:inflation|price pressures?)~{0,10}?(?:re-?accelerat@|accelerat@|pick(?:s|ed|ing)? up|heat(?:s|ed|ing)? up|firm(?:s|ed|ing)|edg(?:e|es|ed|ing) (?:up|higher)|(?:stay|remain)(?:s|ed|ing)? (?:high|elevated|sticky|hot|stubborn))|(?:inflation|prices|price pressures?) (?:is |are |has |have )?(?:not|n't|isn'?t|aren'?t|hasn'?t|haven'?t|no longer) (?:yet )?(?:been )?(?:coming|come|came|cooling|cooled|easing|eased|falling|fallen|moderating|moderated|slowing|slowed|declining|declined|improving|improved)",
     "(?:source|driver|cause)s? of (?:significant |major |big |meaningful |much |more |higher )?(?:inflation|inflationary pressures?|price pressures?)|(?:real |big |major |significant |key |serious )?risks? to inflation|behind the curve on inflation|(?:inflation|prices)~{0,20}(?:not|nowhere|n't|far from) (?:yet )?(?:close to|near|at|back to|around) (?:our |the )?(?:2%|target|goal)|(?:less|fewer) than (?:one|two|three|four|a|\\d+) (?:full )?(?:\\w+ )?(?:rate )?cuts?|(?:fight|battle|job|war) (?:against |on )?(?:inflation )?(?:is |has )?(?:not|n't|isn'?t|far from|hasn'?t been) (?:yet )?(?:over|done|finished|won)|neutral (?:rate|level) (?:is |may be |could be )?(?:much |a lot |far |well |significantly )?above|(?:keep|maintain|hold)@ (?:policy|rates) (?:\\w+ )?(?:restrictive|tight)|(?:tariffs?|prices|wages?|oil|energy|spending)~{0,20}?(?:cause|fuel|feed|drive|push|lead to|stoke|spur|add to|keep)@? (?:\\w+ ){0,2}(?:lasting |persistent |higher |more |sustained |second-round )?(?:inflation|price pressures?)|inflation (?:is |remains )?(?:the |a )?(?:bigger|biggest|greater|main|primary|key|major|top|real) (?:risk|concern|threat|worry|problem)|(?:bigger|biggest|greater|main|primary|key) (?:risk|concern|threat|worry) is inflation|inflationary pressures? (?:building|mounting|rising|intensifying|persist@)|(?:careful|cautio|wary|gradual|measured|deliberate)@ (?:about|on|over|with|in) [^.;:,]{0,30}(?:cuts|cutting|easing|lowering rates|reductions)|(?:hold|keep|leav|maintain)@ (?:(?:interest|policy|the) )*rates? (?:steady|unchanged|on hold|where they are|at (?:this|current|these) levels?|for (?:longer|a while|some time|now)|higher for longer)",
     // Le souci des prix qui passe devant (« I remain focused on inflation », « price stability is still the priority ») ; l'inflation
     // tenace ; des droits de douane qui font monter les prix ; la fin du cycle de baisses (« close to done cutting », « insurance cuts,
     // not the start of an easing cycle ») ; « don't need to [cut] right now » ; trop de baisses, un rythme plus lent ; une pause.
     MT_NX_SOUCI+"(?: (?:now|right now|at this point|for now|for me))? (?:is|are|remains?|lies with) (?:still )?"+MT_NX_PRIX,
     MT_NX_PRIX+"(?: risks?| concerns?| pressures?)?(?: (?:is|are|remains?|has been))? (?:still )?(?:the |my |our |a )?(?:"+MT_NX_SOUCI+"|(?:top )?(?:priority|focus))",MT_NX_PRIX+MT_NX_DEVANT,MT_NX_DEVANT2+MT_NX_PRIX+MT_NX_DEVANT3,
     "(?:remain@?|stay@?|still|firmly|squarely|very much) focus(?:ed|ing)? (?:squarely |firmly |closely |intently )?on (?:bringing down |lowering |fighting |containing )?"+MT_NX_PRIX+"|focus (?:remains|is|stays) (?:squarely |firmly |still )?on "+MT_NX_PRIX,
     "(?:inflation|price pressures?|prices) (?:is |are |has been |have been |remains? |stays? )?(?:still )?(?:enduring|sticky|persistent|stubborn|persist(?:s|ing)?|linger(?:s|ing)?)",
     "(?:tariffs?|duties|levies) (?:are |will |could |may |might |would )?(?:lift(?:ing|s)?|rais(?:e|es|ing)|push(?:es|ing)? up|boost(?:s|ing)?|add(?:s|ing)? to|driv(?:e|es|ing) up|feed(?:s|ing)? into) (?:consumer |goods )?(?:prices|inflation)",
     "(?:done|finished|through) (?:with )?(?:cutting|easing|lowering(?: rates)?)|(?:near|close to|approaching|nearing|at|reached) (?:the )?end of (?:the |its |our |this )?(?:easing|cutting|rate[- ]cut(?:ting)?) (?:cycle|campaign|process)|(?:easing|cutting|rate[- ]cut(?:ting)?) (?:cycle|campaign) (?:is |may be |could be )?(?:over|done|ending|nearly (?:over|done)|near(?:ing)? (?:its |an )?end|winding down)",
     "insurance (?:cuts?|easing)|(?:cuts?|easing|moves?)(?: so far)? (?:were|are|was|is|as) (?:an? )?(?:\\w+ )?insurance|not the (?:start|beginning|first step) of (?:an? |the )?(?:\\w+ ){0,2}(?:easing|cutting) (?:cycle|campaign|series|process)",
     "(?:don'?t|do not|doesn'?t|does not) need to(?= (?:right now|now|yet|at (?:this|the) (?:point|moment|time|juncture)|for now|immediately|just yet|this year)\\b)",
     "too (?:many|much) (?:\\w+ ){0,2}(?:rate )?(?:cuts?|easing)|priced in too (?:many|much)|(?:cut|eas|lower)@ (?:rates |policy )?too (?:quickly|fast|soon|early|much|aggressively|far)|(?:slow|slows|slowing|slower|moderat@|gradual|measured|cautious) (?:the )?(?:pace|speed|path) (?:of|for) (?:rate )?(?:cuts|easing|reductions)",
     "(?:prefer@|favou?r@|wanting|seeking|vot@ for|calling for|argu@ for|push@ for) (?:a |an )?(?:no change|no move|unchanged|steady|a hold|hold|pause)|no change (?:in|to) (?:interest |policy )?rates|(?:sound@|strik@|struck|strik(?:e|es)) (?:a )?(?:cautious|guarded|wary)(?: note| tone)?",
     // L'emploi n'est plus le souci (« the labor market is no longer the main risk; inflation is ») ; une politique restrictive plus longtemps.
     MT_NX_EMP+" (?:is |are )?no longer (?:the |a |my |our )?(?:(?:main|biggest|bigger|key|primary|top|chief) )?(?:risk|concern|worry|problem|priority|focus)|policy (?:(?:should|must|may|might|will|could|would) )?(?:(?:needs?|have|has) to |need to )?(?:stay|remain|be kept|be held) (?:\\w+ )?restrictive|restrictive for longer|risks? (?:are )?(?:tilted|skewed|shifting|shifted) (?:toward|towards|to) (?:higher|rising|hotter) inflation",
     "(?:a|an|another|the) (?:(?:december|january|march|april|june|july|september|october|november|brief|temporary|extended|prolonged|long|longer|policy|rate|year-end) )+(?:pause|skip)(?! in (?:rate )?hik)|(?:lean@|tilt@|inclined) (?:toward|towards|to) (?:a |an )?(?:\\w+ )?(?:pause|skip|hold)"]},
  {k:'taux',n:'Taux et obligations',i:'obligation',b:'oblig',def:'neutre',amp:'moyenne',ff:'auction|bond|treasury|cpi|ppi',
   m:[['bond (?:market )?(?:sell[- ]?off|rout|crash)|krach obligataire|yields? (?:surge|spike|soar|jump)@|rendements? (?:s\'envolent|bondissent|flambent)|flamb[ée]e des rendements',3],
      ['surge in (?:bond )?yields|rising yields|higher yields|hausse des rendements|treasury yields?|us yields?|(?:2|5|10|30)-year (?:yield|treasury|treasuries|note|bond)s?|rendements? (?:des )?(?:bons du tr[ée]sor|am[ée]ricains?|(?:à|a) (?:2|5|10|30) ans)|taux (?:à|a) (?:2|10|30) ans|(?:10|20|30)-?(?:year|y|yr) (?:note|bond) auction|(?:2|3|5|7|10|20|30)-year (?:note |bond )?auction|adjudication@? (?:de |d\')?(?:obligations?|bons?) (?:à|a) (?:10|20|30) ans',2],
      ['yields?|rendements?|treasur(?:y|ies)|bons du tr[ée]sor|obligataire@|bonds?',1]],
   contre:[['bunds?|bobl|schatz|gilts?|jgbs?|oats?|btps?|german@|allemand@|japonais@|britanni@',-2]],
   plus:['yields? (?:hits?|reach(?:es)?|touch(?:es)?|falls? to|drops? to|slides? to|at) (?:a |its |the )?(?:lowest|fresh low|multi-year low|\\d+-year low)|yields? (?:fall|fell|drop|slide|slid|decline|ease|eased|retreat|dip|tumble)@|lower yields|falling yields|bond rally|treasur(?:y|ies) rall(?:y|ies)|strong demand|stops? through|stopped through|rendements? (?:en )?(?:baisse|recul)@|rendements? (?:baissent|reculent|refluent)|forte demande'],
   moins:['yields? (?:tops?|exceeds?|breaks? (?:above|through)|cross(?:es)? (?:above )?|climbs? (?:above|past)|hits?) \\d|yields? (?:hits?|reach(?:es)?|touch(?:es)?|climbs? to|rises? to|jumps? to|at) (?:a |its |the )?(?:highest|fresh high|multi-year high|\\d+-year high)|yields? (?:rise|rose|jump|climb|surge|spike|soar)@|higher yields|rising yields|bond (?:sell[- ]?off|rout)|surge in (?:bond )?yields|tail(?:s|ed)?|weak demand|not yet seen (?:the )?peak in (?:us )?(?:treasury )?yields|peak in (?:treasury )?yields|rendements? (?:en )?hausse|hausse des rendements|rendements? (?:montent|grimpent|bondissent|s\'envolent)|flamb[ée]e des rendements|faible demande|pas encore atteint (?:son|le) pic']},
  {k:'inflation',n:'Inflation',i:'flamme',b:'chrono',def:'neutre',amp:'moyenne',ampF:'cpi|pce|consumer price',ff:'cpi|ppi|pce|inflation|price',
   m:[['cpi|ppi|pce|consumer price index|producer price index|(?:producer|consumer|import) prices|indice des prix',3],
      ['inflation|prices? paid|wage growth|hausse des prix|prix pay[ée]s|croissance des salaires',2],
      ['prices|prix|wages?|salaires?|cost of living|co[uû]t de la vie',1]],
   // « avant le CPI » : l'annonce n'est pas encore tombée, le titre n'en dit rien.
   contre:[['(?:ahead of|before|awaiting|in the run-up to|avant|en amont d[eu]|dans l\'attente d[eu]) (?:the |le |la |les |l\')?(?:us |am[ée]ricains? )?(?:cpi|ppi|pce|inflation|indice des prix)',-2]],
   plus:['unexpectedly (?:fall@|fell|drop@|declin@|eas@|slow@|cool@)|(?:fall@|fell|drop@|declin@|eas@|cool@|slow@)[^.;:]{0,20}(?:more|faster) than (?:expected|forecast)|(?:ris@|rose|increas@)[^.;:]{0,20}(?:less|slower) than (?:expected|forecast)',
     'cool(?:er|ing|s|ed)?|soft(?:er|ening)?|slow(?:s|ed|ing|er)|eas(?:e|es|ed|ing)|lower than expected|below (?:the )?(?:[\\d.,]+%? )?(?:forecasts?|expectations?|estimates?|consensus)|disinflation@|moderat@|refroidi@|ralenti@|plus faible@? que pr[ée]vu|en dessous des attentes|d[ée]sinflation@|mod[ée]r@'],
   moins:['unexpectedly (?:ris@|rose|jump@|climb@|accelerat@|increas@)|(?:ris@|rose|climb@|jump@|increas@|accelerat@)[^.;:]{0,20}(?:more|faster) than (?:expected|forecast)',
     'hot(?:ter)?|heat@ up|heating up|accelerat@|re-?accelerat@|sticky|persistent|enduring|higher than expected|above (?:the )?(?:[\\d.,]+%? )?(?:forecasts?|expectations?|estimates?|consensus)|surg@|jump@|spik@|soar@|too high|push(?:es|ing)? up prices|plus (?:fort|[ée]lev[ée])e?s? que pr[ée]vu|au-dessus des attentes|acc[ée]l[èée]r@|tenace|persistant@|durable|trop [ée]lev[ée]e|faire monter les prix']},
  {k:'emploi',n:'Emploi',i:'personnes',b:'chrono',def:'double',amp:'moyenne',ampF:'non[- ]?farm|payrolls?|nfp',ff:'claims|non-farm|employment|unemployment|jolts|adp|payroll',
   m:[['non[- ]?farm|payrolls?|nfp|emplois non agricoles',3],
      ['jobless claims|jobless rate|unemployment (?:claims|rate)|initial claims|layoffs|job cuts|mass layoffs|inscriptions? au ch[ôo]mage|taux de ch[ôo]mage|licenciements?|suppressions? d\'emplois',2],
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
  {k:'douane',n:'Droits de douane',i:'douane',b:'lourds',def:'neutre',amp:'moyenne',ampF:'\\d{2,3} ?%|reciprocal|semiconductors?|chips?|china|chinese|all imports',ff:'trump|tariff|trade',
   contre:[['(?:ai|momentum|carry|crowded|reflation|basis|pairs|meme) trade(?!\\s+(?:deal|talks|war|agreement|truce|negotiations?|tensions?))',-2]],
   m:[['tariffs?|droits? de douane|trade war|guerre commerciale|section (?:232|301)|reciprocal (?:tariffs?|duties)|surtaxes?',3],
      ['trade (?:deal|talks|agreement|truce|negotiations?|tensions?)|accord commercial|n[ée]gociations? commerciales?|tr[êe]ve commerciale|tensions? commerciales?|import (?:duties|taxes?|levies)|duties|levies|\\d+ ?% (?:duty|levy)|customs|taxes? (?:douani[èe]res?|(?:à|a) l\'importation)|douanes?',2],
      ['trade|commerce|exports?|imports?|exportations?|importations?',1]],
   plus:['deal|agreement|truce|pause@|paus(?:es|ed)|exempt@|exclusions?|delay@|postpon@|lower@? tariffs|cut@? tariffs|reduc@ tariffs|roll(?:s|ed)? back|rollback|extend@ (?:the )?truce|progress|breakthrough|accords?|tr[êe]ve|suspen@|exon[ée]r@|report@|reporter|baisse@? des droits|r[ée]duction@? des droits|progr[èe]s|avanc[ée]e|d[ée]tente',
     'strikes? down|struck down|rules? against|invalidat@|unlawful|illegal|overst[ea]pp?@ (?:his |its |their |presidential )?(?:authority|powers?|bounds)|exceed@ (?:his |its |their |presidential )?(?:authority|powers?)|(?:lacked|lacks|without) (?:the )?(?:legal )?authority|beyond (?:his|its|presidential) (?:authority|powers?)|court (?:blocks|halts)|tariffs?[^.]{0,40}(?:come|coming|go|going) down|(?:lower|reduce|cut|slash)@? (?:the )?(?:\\w+ )?tariffs(?: on (?:[\\w-]+ ){0,2}[\\w-]+)?|(?:tariff|trade|duty) relief|relief from (?:tariffs?|duties)|(?:trade|tariff) talks|talks (?:on|over) (?:trade|tariffs)',
     '(?:spar(?:e|es|ed|ing)|exempt(?:s|ed|ing)?|shield(?:s|ed|ing)?|escap(?:e|es|ed|ing)|insulat(?:e|es|ed|ing)|immune|(?:carve-?outs?|exceptions?|waivers?|reprieve)(?: (?:for|on|from) [\\w.$%\'-]+(?: [\\w.$%\'-]+)?)?|(?:gets?|getting|got|given|granted|wins?|won|no|a) (?:a )?pass)(?: (?:from|of|for|on|to|against))?(?: [\\w.$%\'-]+){0,4}? (?:tariffs?|duties|levies)',
     '(?:lift@|scrap@|remov@|rescind@|suspend@|halt@|eas@|end(?:s|ed|ing)?|withdr[ae]w@|drop@|cancel@|eliminat@|abolish@|halv@|waiv@) (?:the |all |some |its |new |reciprocal |retaliatory |\\d+ ?% )?(?:\\w+ )?(?:tariffs?|duties|levies)(?!\\s+(?:exempt\\w*|exclusions?|waivers?|relief|truce|pause|deadline|talks|negotiations?|deal|agreement))(?![^.;:]{0,30}\\bto \\d)|(?:tariffs?|duties|levies)(?!\\s+(?:exempt\\w*|exclusions?|waivers?|relief|truce|pause|deadline|talks|negotiations?|deal|agreement))~{0,30}\\b(?:lifted|scrapped|removed|rescinded|withdrawn|eased|dropped|lowered|reduced|cut|slashed|eliminated|abolished|halved|waived)\\b|(?:court|judges?|tribunal|justices)(?: of [\\w ]{3,25}?)? (?:blocks|halts|freezes|vacates|overturns|pauses)'],
   moins:['tariffs?(?: [\\w-]+){0,4} (?:won\'t|won’t|will not|wouldn\'t|would not|aren\'t|are not|not) (?:be )?(?:com@ down|lower@|reduc@|cut|remov@|lift@|eas@)|(?:uphold|reinstat|restor|keep|maintain|affirm)@ (?:\\w+\'s )?(?:\\w+ ){0,2}(?:tariffs?|duties)|tariffs?[^.;:]{0,30}\\b(?:will|would|is|are|to)?\\s*(?:not|n\'t|never|no longer)\\s+(?:be\\s+)?(?:lifted|lowered|reduced|cut|removed|scrapped|eased|dropped|rolled back|going away|coming down)|tariffs?[^.;:]{0,20}\\bwill be \\d+ ?%|no plans? to (?:extend|delay|postpone|pause)|no (?:further )?extension|reinstat@ [^.;:]{0,20}tariffs?|tariffs?[^.;:]{0,20}(?:to )?(?:remain|stay) in (?:place|effect)|here to stay|tariffs?[^.;:]{0,30}\\b(?:go|goes|going) up|lift@ (?:\\w+ ){0,2}tariffs?[^.;:]{0,30}\\bto \\d+|tariffs? (?:will |would |are set to |to )?(?:start|begin|take effect|kick in)|impos@|new tariffs|higher tariffs|raise@? tariffs|hike@? tariffs|increase@? tariffs|\\d+ ?% (?:tariffs?|duty|duties|levy|levies)|tariffs? of \\d+|higher (?:duties|levies)|(?:tariffs?|duties|levies)(?! (?:revenues?|income|collections?|receipts|refunds?|dividends?|checks?))(?: (?:on|for) (?:[\\w\'-]+ ){0,3})?(?:\\w+ )?(?:doubl(?:e|es|ed|ing)|tripl(?:e|es|ed|ing)|quadrupl\\w*|set to (?:rise|climb|jump|double))|(?:tariffs?|duties|levies)[^.]{0,30}\\b(?:go|goes|going|rise|rises|rising|jump|jumps|climb|climbs|increase|increases|raised|hiked|increased|lifted) to \\d+|retaliat@|countermeasures?|contre-mesures?|threat@|escalat@|trade war|ban|bans|banned|banning|nouveaux droits|droits suppl[ée]mentaires|hausse@? des droits|repr[ée]sailles|menac@|escalade|guerre commerciale|interdi@|entre(?:ront|nt)? en vigueur',
     '(?:chip|semiconductor|auto|car|steel|alumin(?:i)?um|pharma(?:ceutical)?|drug|lumber|copper|furniture|truck)s? tariffs?|tariffs? on (?:imported |foreign )?(?:chips?|semiconductors?|autos?|cars?|steel|alumin(?:i)?um|pharma(?:ceutical)?s?|drugs|lumber|copper|trucks?)|executive order on [^.]{0,30}tariffs?',
     '(?:section (?:232|301)|trade|tariff|national[- ]security|anti-?dumping|countervailing) (?:investigation|probe|review|inquiry|case)s?|(?:investigation|probe|inquiry) (?:into|of|on) [^.;:]{0,30}(?:imports|trade practices)']},
  {k:'chine',n:'Chine',i:'globe',b:'carte',def:'neutre',amp:'moyenne',ff:'china|cny',
   m:[['china|chinese|chine|chinois@|xi jinping|rare[- ]earths?|terres rares|pboc|people\'s bank of china|banque populaire de chine|reserve requirement ratio|rrr|loan prime rates?|lpr',2],
      ['beijing|p[ée]kin|yuan|renminbi|huawei|alibaba|byd|tencent',1]],
   bonus:[['deal|agreement|talks|truce|stimulus|export (?:controls?|curbs|ban|restrictions)|restrict@|sanctions?|tariffs?|rate cut|cuts? (?:interest )?rates|accord|n[ée]gociations?|tr[êe]ve|plan de relance|restrictions?|droits de douane|baisse@? des taux',1]],
   plus:['stimulus|support measures|rate cut|cuts? (?:interest )?rates|deal|agreement|talks|truce|plan de relance|mesures? de soutien|relance|baisse@? des taux|accord|tr[êe]ve|n[ée]gociations?',
     '(?:cut@|lower@|reduc@|slash@|trim@) (?:the |its )?(?:[\\w-]+ )?(?:reserve requirement(?: ratio)?s?|rrr|loan prime rates?|lpr|(?:benchmark |policy |interest )?rates?)|(?:purchases?|imports?|orders?|buying) of (?:us |u\\.s\\. |american )?(?:soybeans?|farm goods|agricultural (?:goods|products)|boeing (?:jets|planes)|jets|chips?|energy|lng|oil|goods|products)',MT_NX_REPRISE],
   moins:['licen[cs]ing (?:rules?|regime|requirements?|system|curbs)|(?:export )?licen[cs]e requirements?|(?:curbs|controls|restrictions|bans?) on (?:rare[- ]earths?|gallium|germanium|graphite|critical minerals)|rare[- ]earths? (?:curbs|controls|restrictions|export (?:curbs|controls|bans?|restrictions))',
     'ban|bans|banned|banning|export (?:curbs|controls|restrictions|ban)|restrict@|retaliat@|sanction@|block(?:s|ed|ing)?|tensions?|taiwan|probe|investigation|blacklist@|entity list|interdi@|restriction@|repr[ée]sailles|ta[ïi]wan|enqu[êe]te|liste noire']},
  {k:'geo',n:'Géopolitique',i:'globe',b:'carte',def:'neutre',amp:'moyenne',ampF:'hormuz|ormuz|aramco|oil facilit@|tanker|p[ée]trolier',ff:'trump|oil|crude',
   m:[['war|wars|warfare|invasion|invad@|guerre|envahi@',2],
      ['attack@|strikes?(?! down)|struck(?! down)|airstrikes?|missiles?|drones?|explosions?|blasts?|booms?|projectiles?|warplanes?|bombing|shelling|intercept@|military operation|op[ée]ration militaire|(?<!s\')attaqu@|frappes?|bombardement@|tirs?|avions? de guerre|heurt[ée]@',2],
      ['hormuz|ormuz|aramco|oil (?:facilit(?:y|ies)|tankers?|infrastructure|port)|tankers?|p[ée]troliers?|installations? p[ée]troli[èe]res?|port p[ée]trolier|red sea|mer rouge|bab al-mandeb|strait|d[ée]troit|(?:container |cargo |merchant )?ships|container ship|vessels?|navires?|porte-conteneurs',2],
      ['ceasefire|truce|peace (?:talks|deal|plan)|cessez-le-feu|tr[êe]ve|accord de paix|pourparlers de paix',2],
      ['iran@|irgc|cgri|israel@|isra[ëe]l@|gaza|hezbollah|houthi@|yemen@|y[ée]men@|saudi@|saoudien@|arabie saoudite|riyadh|riyad|nato|otan|north korea|cor[ée]e du nord|pyongyang|taiwan|ta[ïi]wan|black sea',1],
      ['sanctions?|nuclear|nucl[ée]aire|troops|troupes|military|militaire@|threat@|menac@|incident',1]],
   plus:['ceasefire|truce|peace|de[- ]?escalat@|danger has passed|all clear|shipping is safe|safe passage|la navigation est s[ûu]re|talks (?:resume|progress)|negotiations? (?:resume|progress)|end (?:the )?war|ending the war|war[^.;:]{0,40}\\b(?:is|are) over|tensions? (?:eas@|cool@|subsid@|abat@)|openness to (?:talks|negotiat@|dialogue)|open to (?:talks|negotiat@|dialogue)|(?:reach@|sign(?:s|ed|ing)?|strike|struck|clinch@) (?:a |the )?(?:\\w+ )?(?:deal|agreement|accord)|resum@ [^.;:]{0,20}talks|agree@ to (?:resume )?(?:a )?(?:talks|negotiat@|ceasefire|truce|deal)|cessez-le-feu|tr[êe]ve|paix|d[ée]sescalade|le danger est pass[ée]|fin de la guerre|mettre fin (?:à|a) la guerre|reprise des n[ée]gociations',
     MT_NX_REPRISE],
   moins:['(?:talks|negotiations|ceasefire talks|truce talks|peace talks)(?: [\\w-]+){0,4} (?:collaps@|break@ down|broke down|fail@|stall@|end@ without)|(?:delegation|negotiators?) walk@ out|walk@ out of (?:the )?(?:talks|negotiations)|shut@ (?:down )?(?:the )?(?:strait|hormuz|border|port|airspace|pipeline)|ultimatums?|attack@|strikes?(?! down)|struck(?! down)|airstrikes?|missiles?|explosions?|blasts?|booms?|projectiles?|war|invasion|threat@|escalat@|retaliat@|closed|clos(?:ing|ure)|blockade|seiz@|caught fire|on fire|evacuat@|killed|targeting|risk of drone|incident|broken (?:the )?ceasefire|violat@ (?:the )?ceasefire|exchang@ (?:of )?fire|open@ fire|gunfire|clash@|fighting|hostilities|launch@ (?:drones?|missiles?|rockets?|attacks?|strikes?)|clos(?:e|es) (?:the )?(?:strait|airspace|border|port)|(?<!s\')attaqu@|boums?|d[ée]tonations?|cibl@|frappes?|heurt[ée]@|explosions?|guerre|menac@|escalade|repr[ée]sailles|ferm[ée]e?|blocus|saisi@|pris feu|[ée]vacu@|tu[ée]s|morts?|rompu le cessez-le-feu']},
  {k:'lourds',n:'Les poids lourds du Nasdaq',i:'lourds',b:'lourds',def:'neutre',amp:'moyenne',ff:'',contre:[[MT_NX_AVANT_RES,-4]],
   m:[['nvidia|apple|microsoft|amazon|aws|meta platforms|meta|facebook|instagram|whatsapp|alphabet|google|youtube|broadcom|tesla|netflix|costco|\\$(?:nvda|aapl|msft|amzn|meta|googl?|avgo|tsla|nflx|cost)',2]],
   bonus:[['earnings|results|eps|revenue|guidance|outlook|forecast|beats?|miss(?:es|ed)?|r[ée]sultats?|chiffre d\'affaires|b[ée]n[ée]fices?|pr[ée]visions?|perspectives?|d[ée]passe@|manque@',2],
          ['antitrust|doj|ftc|lawsuit|sued|fine[sd]?|probe|investigation|recall|ban|bans|banned|banning|downgrade@|upgrade@|buyback|acquisition|acquire@|merger|takeover|layoffs?|job cuts|cut@ [\\d,.]+ (?:corporate )?(?:jobs|roles|positions)|to cut (?:about |some )?(?:\\d+% of )?(?:its )?(?:staff|workforce)|stock split|price target|amende@|enqu[êe]te|proc[èe]s|rappel|rachat@|fusion|licenciements?|suppressions? (?:de|d\'environ) [\\d  ]+ (?:postes|emplois)',1]],
   mv:[1.5,3],
   plus:['rais@ (?:its |full[- ]year |annual |fy\\d* |q\\d |fiscal[- ]year |\\d{4} )?(?:revenue |sales |profit |earnings )?(?:guidance|outlook|forecast)|wins? (?:an |the |its )?(?:\\w+ )?(?:appeal|case|ruling|lawsuit|trial)|(?:drop@|end(?:s|ed|ing)?|clos@|scrap@|settl@|withdr[ae]w@) (?:its |the |an? )?(?:\\w+ )?(?:probe|investigation|lawsuit|case|charges|suit)',
     'beat@|tops? (?:estimates|expectations)|record|raises? (?:guidance|outlook|forecast|dividend)|strong|surg@|jump@|soar@|rall@|ris(?:e|es|ing)|gain@|higher|upgrade@|buyback|invest(?:s|ed|ing|ments?)?|stakes? in|partnership|deal|approv@|wins? (?:an |the |its )?(?:appeal|case|ruling|lawsuit|trial)|won (?:an |the |its )?(?:appeal|case|ruling|lawsuit|trial)|remporte|d[ée]pass@|rel[èe]ve|bondi@|grimp@|progress@|hausse|rel[èe]vement|rachat@|investi(?:t|r|e|es|s|ssent|ssements?)?|partenariat|accord|autoris@|s\'envol@|entre au capital'],
   moins:['(?:cut@|lower@) (?:its |full[- ]year |annual |fy\\d* |q\\d |fiscal[- ]year |\\d{4} )?(?:revenue |sales |profit |earnings )?(?:guidance|outlook|forecast)|slump@|slip@|sues|monopoly|warn@ (?:of|about|on) (?:higher|rising|bigger|heavier) (?:costs?|expenses?|spending|capex)|warn@',
     'miss|misses|missed|below (?:estimates|expectations)|cut@ (?:guidance|outlook|forecast)|lower@ (?:guidance|outlook|forecast)|weak@|fall@|fell|drop@|slid@|plung@|tumbl@|sink@|lower|downgrade@|antitrust|lawsuit|sued|fine[sd]?|probe|investigation|recall|delay@|degraded|outage|manqu@|abaiss@|faible@|chut@|recul@|plong@|d[ée]gringol@|baisse|d[ée]grad@|proc[èe]s|amende@|enqu[êe]te|rappel@|retard@|panne']},
  {k:'semis',n:'Semi-conducteurs',i:'puce',b:'lourds',def:'neutre',amp:'moyenne',ff:'',contre:[[MT_NX_AVANT_RES,-4]],
   m:[['export controls?|export (?:curbs|restrictions|ban|licen[cs]es?)|contr[ôo]les? (?:des|aux|(?:à|a) l\')exportations?|restrictions? (?:(?:à|a) l\')?exportations?',3],
      ['semiconductors?|chipmakers?|chips?|semi-?conducteurs?|puces?|fondeurs?|gpus?|nvidia|broadcom|amd|tsmc|asml|micron|sk hynix',2],
      ['licen[cs]es? for [^.]{0,30}(?:chip|semiconductor|gpu)s? exports?|(?:chip|semiconductor|gpu)s? (?:exports?|sales) to china|sell [^.;:]{0,20}(?:chips?|gpus?) to china|(?:ai )?chip export rules?|export rules? for [^.;:]{0,15}(?:chips?|gpus?|semiconductors?)|(?:ai )?diffusion rule',3],
      ['intel corp@|intel\'?s (?:ceo|shares|stock|earnings|results|chips?|foundry)|\\$intc|qualcomm|arm holdings|marvell|lam research|applied materials|texas instruments',1]],
   bonus:[['earnings|results|revenue|guidance|beats?|miss(?:es|ed)?|r[ée]sultats?|chiffre d\'affaires|pr[ée]visions?',1],
          ['multi-?billion@?|plusieurs milliards',1]],
   mv:[2,4],
   plus:['(?<!executive |court |in )orders?(?! (?:[\\w-]+ ){0,3}to (?!date\\b)[a-z])|demand|beat@|tops?|record|raises? (?:guidance|outlook|forecast)|invest(?:s|ed|ing|ments?)?|stakes? in|partnership|deal|approv@|licen[cs]e@? (?:granted|approved)|allowed to (?:sell|ship)|grant@ [^.;:]{0,20}licen[cs]es?|allow@ [^.;:]{0,25}(?:to (?:sell|ship|export)|sales of|exports? of|shipments? of)[^.;:]{0,20}(?:chips?|gpus?|semiconductors?)|commandes?|demande|d[ée]pass@|rel[èe]ve|investi(?:t|r|e|es|s|ssent|ssements?)?|partenariat|accord|autoris@'],
   moins:['export (?:controls?|curbs|restrictions|ban)|ban|bans|banned|banning|curb@|restrict@|(?:ai )?chip export rules?|export rules?(?: for [^.;:]{0,15}(?:chips?|gpus?|semiconductors?))?|(?:ai )?diffusion rule|revok@ [^.;:]{0,30}licen[cs]es?|require@ (?:a )?licen[cs]es?|licen[cs]e requirements?|probe|antitrust|shortage@|miss|misses|missed|cut@ (?:guidance|outlook|forecast)|delay@|tariffs?|sell[- ]?off|selloff|slump@|plung@|tumbl@|contr[ôo]les? (?:des|aux|(?:à|a) l\')exportations?|interdi@|restriction@|enqu[êe]te|p[ée]nurie@|abaiss@|retard@|droits de douane|chut@|d[ée]gringol@|vente massive']},
  {k:'resultats',n:'Résultats d’entreprises',i:'barres',b:'lourds',def:'neutre',amp:'faible',ff:'',contre:[[MT_NX_AVANT_RES,-4]],
   m:[['earnings|q[1-4] (?:\\d{4} )?(?:results|earnings|revenue|sales)|eps|guidance|r[ée]sultats? (?:trimestriels|du t\\d|annuels)|b[ée]n[ée]fice par action',1],
      ['beats? (?:estimates|expectations)|miss(?:es|ed)? (?:estimates|expectations)|raises? (?:guidance|outlook)|cuts? (?:guidance|outlook)',1]],
   mv:[3,6],
   plus:['rais@ (?:its |full[- ]year |annual |\\d{4} )?(?:revenue |sales )?(?:guidance|outlook|forecast)','beat@|tops? (?:estimates|expectations)|record|raises? (?:guidance|outlook|forecast|dividend)|strong|d[ée]pass@|rel[èe]ve|record'],
   moins:['(?:cut@|lower@) (?:its |full[- ]year |annual |\\d{4} )?(?:revenue |sales )?(?:guidance|outlook|forecast)','miss|misses|missed|below (?:estimates|expectations)|cut@ (?:guidance|outlook|forecast)|lower@ (?:guidance|outlook|forecast)|weak@|manqu@|abaiss@|faible@']},
  {k:'petrole',n:'Pétrole et énergie',i:'baril',b:'chrono',def:'neutre',amp:'faible',ampF:'opec|opep|supply (?:disruption|shock)|hormuz|ormuz',ff:'crude|oil|opec',
   m:[['opec\\+? (?:agrees|decides|cuts|raises|hikes|boosts|to (?:cut|raise|increase|boost))|opep\\+? (?:d[ée]cide|r[ée]duit|augmente|rel[èe]ve)|output cuts?|production cuts?|supply (?:disruption|shock|outage)|r[ée]duction de (?:la )?production|choc d\'offre',3],
      ['(?:sanction@|ban|bans|banned|banning|embargo@|blacklist@) (?:[\\w\'-]+ ){0,3}(?:oil|crude|energy|gas) (?:majors?|exports?|companies|producers?|firms|giants|tankers|shipments|sector)|oil (?:price|prices|supply|output|production|exports?)|crude (?:oil )?(?:price|prices|output|supply|exports?|production)|prix du (?:p[ée]trole|brut)|production de (?:p[ée]trole|brut)|offre de p[ée]trole|output (?:recover@|rose|rises|jump@|fell|falls|drop@|plung@|slump@)|(?:la )?production (?:s\'est r[ée]tablie|a rebondi|a chut[ée]|s\'est effondr[ée]e)',2],
      ['opec\\+?|opep\\+?',1],
      ['oil|crude|brent|wti|p[ée]trole|brut|barils?|barrels?|bpd|refiner(?:y|ies)|raffinerie@|diesel|gasoline|essence',1]],
   mv:[2,4],
   plus:['(?:coordinated |emergency )?(?:release|releases|released|releasing|tap@|draw@ on) (?:of )?(?:[\\d.,]+ (?:million|m|mln) )?(?:barrels|oil)? ?(?:from )?(?:the )?(?:emergency (?:oil )?stocks|strategic (?:petroleum )?reserves?|spr)|(?:iea|spr) (?:release|stock release)|(?:oil|crude|brent|wti|prices?) (?:fall@|fell|drop@|slid@|slump@|tumbl@|plung@|declin@|lower)|lower (?:oil|crude) prices|(?:oil|crude|brent|wti) (?:futures )?(?:down|lower) \\d|(?:output|production|supply) (?:rises|rose|recover@|increase@|up)|(?:increas|rais|boost|hik|lift|restor)@ (?:\\w+ ){0,2}(?:output|production|supply|supplies|exports)|ramp@ up (?:\\w+ )?(?:output|production)|inventor(?:y|ies) build|baisse (?:du|des) (?:prix|cours|p[ée]trole|brut)|(?:p[ée]trole|brut|prix) (?:recule|baisse|chute|plonge)|hausse de (?:la|sa) production|augment@ (?:la|sa) production|production (?:s\'est )?(?:r[ée]tablie|redress[ée]e|en hausse|a rebondi)'],
   moins:['(?:oil|crude|brent|wti|gasoline|diesel|fuel|natural gas|lng|prices?)(?: futures| prices)? (?:surg@|jump@|spik@|soar@|climb@|ris(?:e|es|ing)|rall@|higher)|(?:sanction@|ban|bans|banned|banning|embargo@|blacklist@) (?:[\\w\'-]+ ){0,3}(?:oil|crude|energy|gas) (?:majors?|exports?|companies|producers?|firms|giants|tankers|shipments|sector)|higher (?:oil|crude) prices|(?:oil|crude|brent|wti) (?:futures )?(?:up|higher) \\d|oil prices? exceed@|(?:cut|curb|reduc|slash|lower)@ (?:\\w+ ){0,2}(?:output|production|exports)|output cuts?|production cuts?|supply (?:disruption|shock|outage)|disrupt@|shortage@|struck(?! down)|attack@|hormuz|hausse (?:du|des) (?:prix|cours|p[ée]trole|brut)|(?:p[ée]trole|brut|prix) (?:bondit|flambe|s\'envole|grimpe|monte)|flamb[ée]e du p[ée]trole|r[ée]duction de (?:la )?production|baisse de (?:la )?production|perturbation@|p[ée]nurie@|ormuz|d[ée]passe@ les niveaux']},
  {k:'dollar',n:'Dollar et devises',i:'devise',b:'briefing',def:'neutre',amp:'faible',ampF:"carry trade|intervention|d[ée]bouclage|(?:boj|bank of japan)(?:'s)?[^.]{0,30}(?:hike@|rais@|tighten@)",ff:'boj|bank of japan',
   m:[['carry trade|d[ée]bouclage|yen intervention|intervention (?:on|in) (?:the )?(?:yen|currency|fx)|intervention sur le yen|boj (?:hike|raise@|rate)|bank of japan (?:hike|raise@|rate)|banque du japon (?:rel[èe]ve|rel[eè]vement)',3],
      ["dollar|dxy|greenback|billet vert|(?:boj|bank of japan)(?:'s)? (?:governor |gov\\.? )?[a-z]+: (?:will |would |could |may |might |ready to |prepared to )?(?:continue to |keep )?(?:hike@|rais@|tighten@)",2],
      ['yen|boj|bank of japan|banque du japon|currency|devises?',1]],
   mv:[0.8,1.5],
   plus:['(?:dollar|dxy)(?: index)? (?:fall@|drop@|slid@|weak@|declin@|slump@|tumbl@)|weaker dollar|dollar weakness|recul du dollar|baisse du dollar|dollar (?:recule|baisse|faiblit)'],
   moins:['(?:dollar|dxy)(?: index)? (?:surg@|jump@|ris@|strength@|rall@|soar@|climb@)|stronger dollar|dollar strength|carry trade|intervention|boj (?:hike@|rais@)|hausse du dollar|dollar (?:bondit|grimpe|monte|s\'envole)|d[ée]bouclage',
     "(?:boj|bank of japan)(?:'s)?(?: (?:governor|gov\\.?))?(?: [a-z]+)?:? (?:will |would |could |may |might |to |ready to |prepared to )?(?:continue to |keep )?(?:hike@|rais@|tighten@)(?: (?:interest )?rates?)?|yen (?:surg@|jump@|soar@|rall@|strength@|climb@)"]},
  {k:'marche',n:'Le marché',i:'vague',b:'niveaux',def:'neutre',amp:'moyenne',ff:'',
   m:[['nasdaq|ndx|nq futures|tech stocks|valeurs technologiques|actions technologiques',3],
      ['vix (?:jumps|spikes|surges|soars|climbs|rises) (?:above|to|past) \\d+',3],
      ['s&p 500|s&p|spx|es futures|wall street|dow jones|dow|russell|stock market|global stocks|equities|bourses?|march[ée]s? (?:des )?actions',2],
      ['stocks|shares|futures|vix|sell[- ]?off|selloff|rally|crash|record high|plus haut historique|actions|contrats (?:à|a) terme|vente massive|krach|rebond',1]],
   contre:[['gold|silver|bitcoin|btc|crypto|ether(?:eum)?|copper|crude|oil|brent|wti|gasoline|diesel|natural gas|heating oil|jet fuel|lng|yen|euro|l\'or|argent m[ée]tal',-2]],
   mv:[0.8,1.5],
   plus:['(?:vix|volatility index|fear gauge)[^.;:]{0,15}(?:fall@|drop@|slid@|eas@|declin@|retreat@|sink@|sank|tumbl@|lower|below|lowest|cool@|calm@|fad@|subsid@|plung@)|(?:yields?|oil|crude|dollar) (?:fall@|fell|drop@|slid@|declin@|eas@|retreat@|lower)',
     'pare@ (?:early |some |most |all )?losses|eras@ (?:early |all |its )?losses|recover@ losses|trim@ losses|(?:edg|inch|tick)@ (?:higher|up)',
     'ris@|rall@|jump@|gain@|surg@|soar@|climb@|higher|record high|rebound@|up \\d|hausse|progress@|grimp@|bondi@|rebond@|record|s\'envol@',
     'best (?:[\\w-]+ ){0,2}(?:day|week|month|quarter|year|session|start|run|stretch|performance)|(?:biggest|strongest|largest) (?:[\\w-]+ ){0,2}(?:gain|rally|jump|rise|advance|surge|rebound)s?|win(?:ning)? streak'],
   moins:['(?:rall(?:y|ies)|gains|advance|rebound|recovery|bounce) (?:fizzl@|fad(?:e|es|ed)|falter@|stall@|evaporat@|petere?d? out|peters out|run@ out of (?:steam|gas)|los(?:e|es|t) (?:steam|momentum)|unravel@)|(?:vix|volatility index|fear gauge)[^.;:]{0,15}(?:ris@|climb@|soar@|rall@|higher|above|highest|up \\d|rebound@|bounc@|recover@|regain@|jump@|spik@|surg@|pop@)|(?:yields?|oil|crude|dollar) (?:ris@|rose|climb@|jump@|surg@|soar@|spik@|higher)',
     'eras@ (?:early |all |its )?gains|gives? back (?:early |all |its )?gains|pare@ (?:early |some |most |all )?gains|trim@ gains|slip@|dip@|(?:edg|inch|tick)@ (?:lower|down)',
     'drop@|fall@|fell|slid@|tumbl@|plung@|sink@|sank|lower|sell[- ]?off|selloff|crash@|down \\d|vix (?:spike@|jump@|surg@)|baisse|recul@|chut@|plong@|d[ée]gringol@|vente massive|krach',
     'worst (?:[\\w-]+ ){0,2}(?:day|week|month|quarter|year|session|start|run|stretch|performance)|(?:steepest|sharpest|biggest|largest|deepest|worst) (?:[\\w-]+ ){0,2}(?:drop|decline|fall|loss|selloff|sell-off|slide|rout|plunge|retreat|slump|tumble)s?|(?:daily|weekly|monthly|straight|consecutive) (?:loss|decline|drop)(?:es|s)?|losing streak|correction territory|bear market']},
  {k:'budget',n:'Budget américain',i:'capitole',b:'oblig',def:'neutre',amp:'moyenne',ff:'',
   m:[['extraordinary measures|x-?date|government shutdown|shutdown|debt (?:ceiling|limit)|default on (?:us )?debt|(?:us|u\\.s\\.|america\'?s|united states\'?) (?:credit |sovereign |aaa )?rating (?:is |was |has been )?(?:cut|lowered|downgraded|slashed)|(?:us|u\\.s\\.|america|united states) los(?:es|t) (?:its )?(?:top|aaa|triple-a) (?:credit )?rating|us (?:credit )?(?:rating )?downgrade|downgrade@? (?:the )?us|(?:cut@|lower@) (?:the )?(?:us|u\\.s\\.) (?:credit |sovereign )?rating|fermeture (?:du gouvernement|des administrations)|plafond de la dette|d[ée]faut de paiement|d[ée]gradation de la note (?:des [ée]tats-unis|am[ée]ricaine)',3],
      ['treasury secretary|secr[ée]taire (?:am[ée]ricain )?au tr[ée]sor|bessent|deficit|d[ée]ficit|federal budget|budget f[ée]d[ée]ral|spending bill|stopgap|continuing resolution|appropriations|tax cuts?|baisses? d\'imp[ôo]ts|refunding',1]],
   plus:['deal|agreement|avert@|passes|passed|signs?|signed|ends?|reopen@|clear(?:s|ed)? (?:the )?(?:senate|house|congress)|sail(?:s|ed)? through|approv(?:e|es|ed)|advanc(?:e|es|ed)|wins? (?:passage|approval)|(?:ending|ended) (?:the |a )?(?:[\\w-]+ ){0,2}shutdown|accord|[ée]vit@|adopt[ée]@|sign[ée]@|fin d[ue]|r[ée]ouverture'],
   moins:['exhaust@|run(?:s|ning)? out of (?:cash|money|room)|breach@|rating (?:is |was |has been )?(?:cut|lowered|downgraded|slashed)|los(?:es|t) (?:its )?(?:top|aaa|triple-a) (?:credit )?rating|shutdown (?:begins|starts|looms)|government shuts|default@|downgrade@|(?:cut@|lower@) (?:the )?(?:us|u\\.s\\.) (?:credit |sovereign )?rating|fails?|failed|deficit (?:widens|soars|balloons)|d[ée]faut|d[ée]gradation|[ée]chec|creus@']},
  {k:'credit',n:'Banques et crédit',i:'banque',b:'oblig',def:'defavorable',amp:'moyenne',ff:'',
   m:[['bank (?:failure|collapse|run)|banking crisis|deposit (?:outflows?|flight)|credit (?:event|crunch|crisis)|contagion|faillite bancaire|crise bancaire|ru[ée]e bancaire',3],
      ['regional banks? (?:stocks|shares)? ?(?:tumble|slump|plunge|sink|fall|drop)@?|loan losses|credit losses|pertes sur pr[êe]ts',3],
      ['regional banks?|private credit|credit (?:stress|spreads?|terms)|bankruptcy|chapter 11|insolvency|banques r[ée]gionales|cr[ée]dit priv[ée]|faillite|conditions de cr[ée]dit',2]],
   plus:['rescue|backstop|support|sauvetage|soutien','(?:fears?|concerns?|worries|stress|jitters) (?:eas(?:e|es|ed|ing)|fad(?:e|es|ed|ing)|reced(?:e|es|ed|ing)|abat(?:e|es|ed|ing)|subsid(?:e|es|ed|ing))|rall(?:y|ies|ied)|rebound@|recover@'],
   moins:['failure|collapse|run|crisis|outflows?|contagion|bankruptcy|insolvency|faillite|crise|fuite|effondrement','(?:fears?|concerns?|worries|jitters) (?:grow@|mount@|ris(?:e|es|ing)|deepen@|spread@)|tumbl@|slump@|plung@|sink@|slid(?:e|es|ing)']},
  {k:'ia',n:'Intelligence artificielle',i:'ia',b:'lourds',def:'neutre',amp:'faible',ff:'',
   m:[['ai (?:bubble|capex|spending|investments?|boom|selloff|sell-off)|bulle de l\'ia|d[ée]penses (?:dans|en) (?:l\')?ia|investissements? (?:dans|en) (?:l\')?ia|capex|data cent(?:er|re)s?|centres? de donn[ée]es|hyperscalers?|deepseek',2],
      ['artificial intelligence|intelligence artificielle|ai|ia|openai|anthropic|chatgpt|gpt-?\\d@|gemini|llms?',1]],
   plus:['invest(?:s|ed|ing|ments?)?|spending (?:boost|increase@|rise@)|capex (?:rais@|increase@|rise@|boost@)|(?<!executive |court |in )orders?(?! (?:[\\w-]+ ){0,3}to (?!date\\b)[a-z])|demand|deal|partnership|investi(?:t|r|e|es|s|ssent|ssements?)?|hausse des d[ée]penses|commandes?|demande|accord|partenariat'],
   moins:['bubble|fraction of (?:the )?cost|(?:cut@|scal@|pull@) back (?:on )?(?:ai |data cent(?:er|re)s? |capex|spending|investments?)|(?:cheaper|low-cost) (?:ai )?models?|spending cut@|capex cut@|cut@ (?:ai )?(?:spending|capex)|slowdown|ai fears?|selloff|sell[- ]?off|degraded|outage|bulle|r[ée]duction des d[ée]penses|ralentissement|vente massive|panne']},
  {k:'immobilier',n:'Immobilier',i:'maison',b:'chrono',def:'double',amp:'faible',ff:'home|housing|building',
   m:[['housing|home sales|mortgage@?|immobilier|logements?|hypoth[ée]caire@',1]],plus:[],moins:[]},
  {k:'autre',n:'Actualité',i:'fil',b:'fil',def:'neutre',amp:'faible',ff:'',m:[],plus:[],moins:[]}
];
// Ce que disent les trois thèmes d'entreprises (« above estimates », « Azure growth slows », « AWS growth reaccelerates »).
var MT_NX_ENT=["above (?:[\\w'-]+ ){0,2}(?:estimates|expectations|consensus|forecasts)|ahead of (?:estimates|expectations)|better than expected|exceed@ (?:estimates|expectations|forecasts)|(?:growth|demand|sales|revenue|orders|adoption)~{0,20}(?:re-?)?accelerat@|(?:re-?)?accelerat@ (?:\\w+ )?(?:growth|demand|sales)",
  "below (?:[\\w'-]+ ){0,2}(?:estimates|expectations|consensus|forecasts)|(?:halt|suspend|stop|pause|cut)@ (?:[\\w-]+ ){0,2}(?:production|shipments|sales|deliveries)|short of (?:estimates|expectations|forecasts)|worse than expected|disappoint@|decelerat@|(?:growth|sales|revenue|demand)~{0,20}slow(?:s|ed|ing)"];
['lourds','semis','resultats'].forEach(function(k){var T=MT_NX_THEMES.filter(function(x){return x.k===k})[0];T.plus=T.plus.concat(MT_NX_ENT[0]);T.moins=T.moins.concat(MT_NX_ENT[1])});
var MT_NX_PEUR="(?:fears?|worries|concerns?|jitters|anxiety|angst|nerves|panic)",MT_NX_PEUR_DE="(?: (?:over|about|on|around|regarding|surrounding|of) (?:[\\w$&'-]+ ){0,4}?)?",
  MT_NX_GEN=["(?:(?!not\\b|no\\b|never\\b)[\\w$&'-]+ ){0,3}"+MT_NX_PEUR+MT_NX_PEUR_DE+" (?:(?:have|has|had|are|is|were|was|seem to|appear to|begin to|started to|continue to|continued to) )?(?:eas(?:e|es|ed|ing)|fad(?:e|es|ed|ing)|subsid(?:e|es|ed|ing)|abat(?:e|es|ed|ing)|reced(?:e|es|ed|ing)|dissipat(?:e|es|ed|ing)|wan(?:e|es|ed|ing)|cool(?:s|ed|ing)?|calm(?:s|ed)?|evaporat(?:e|es|ed|ing)|lessen(?:s|ed)?|diminish(?:es|ed)?)|(?:calm|sooth|allay|quell|dispel|assuag|eas)(?:e|es|ed|s|ing)? (?:[\\w$&'-]+ ){0,3}"+MT_NX_PEUR,
    "(?:(?!not\\b|no\\b|never\\b)[\\w$&'-]+ ){0,2}"+MT_NX_PEUR+MT_NX_PEUR_DE+" (?:(?:have|has|are|is|were|was|continue to|continued to) )?(?:grow(?:s|ing|n)?|grew|mount(?:s|ed|ing)?|deepen(?:s|ed|ing)?|intensif(?:y|ies|ied|ying)|resurfac(?:e|es|ed|ing)|flare(?:s|d)? up|escalat(?:e|es|ed|ing))|(?:stok|fuel|spark|reignit|reviv|rekindl|trigger|deepen|stir|heighten)(?:e|es|ed|ing|s)? (?:[\\w$&'-]+ ){0,3}"+MT_NX_PEUR],
  MT_NX_PUCE="(?:chips?|gpus?|semiconductors?|processors?|accelerators?|h\\d+[a-z]?|b\\d+[a-z]?|rtx|blackwell|hopper|iphones?|servers?)",MT_NX_DE3="(?:(?:[\\w-]+(?:'s)?|its|their|the|new|advanced|us|american) ){0,3}",
  MT_NX_REBOND="bounc(?:e|es|ed|ing)(?: back)?|recover(?:s|ed|ing)?|recoup(?:s|ed|ing)?|claw(?:s|ed|ing)? back|regain(?:s|ed|ing)?|snap(?:s|ped|ping)? back|turn(?:s|ed)? (?:higher|positive)|revers(?:e|es|ed|ing) (?:early )?losses";
MT_NX_THEMES.forEach(function(T){if(T.k==='autre')return;T.plus=T.plus.concat(MT_NX_GEN[0]);if(T.k!=='fed')T.moins=T.moins.concat(MT_NX_GEN[1]);
  if(/^(?:marche|lourds|semis|ia|resultats|credit)$/.test(T.k))T.plus=T.plus.concat(MT_NX_REBOND);
  // (Pas après un verbe qui restreint, lui-même signal : « restrict Nvidia chip sales », « revokes export licenses for chip sales ».)
  if(/^(?:semis|lourds)$/.test(T.k))T.plus=T.plus.concat("(?<!\\b(?:restrict@|curb@|limit@|ban|bans|banned|banning|block@|bar|bars|barred|barring|cap|caps|capped|capping|prohibit@|revok@) (?:[\\w'-]+ ){0,4})(?:(?:purchases?|orders?|buying|purchasing|sales|shipments?|deliveries) (?:of|for) "+MT_NX_DE3+MT_NX_PUCE+"|(?:buy(?:s|ing)?|purchas(?:e|es|ing)|order(?:s|ed|ing)?) (?:up to )?(?:[\\d,.]+[kmb]? )?"+MT_NX_DE3+MT_NX_PUCE+"|(?:nvidia|amd|micron|intel|apple|broadcom|h\\d+[a-z]?|b\\d+[a-z]?|rtx|chips?|gpus?) (?:(?:chip|gpu|server|ai|h\\d+[a-z]?|b\\d+[a-z]?) )?(?:purchases?|orders?|sales|shipments?|deliveries)|imports? of (?:(?:us|u\\.s\\.|american) )?(?:nvidia|amd|micron|intel|apple|broadcom)\\b)")});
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
var MT_NX_US=mtNxRe("us|u\\.s\\.|usa|united states|america|american@|washington|white house|trump|fed|federal reserve|treasur(?:y|ies)|nasdaq|wall street|s&p|dollar|[ée]tats-unis|am[ée]ricain@|maison blanche|r[ée]serve f[ée]d[ée]rale"
  +"|powell|bessent|lutnick|greer|navarro|hassett|leavitt|vance|rubio|miran|ustr|congress|senate|congr[èe]s|s[ée]nat"
  // Les agences et les politiques américaines (« CBP notice », « Commerce Dept. », « Section 232 », « reciprocal duties »).
  +"|fomc|cbp|customs and border protection|trade representative|commerce (?:dep(?:t|artment)|secretary|sec)|department of commerce|(?<=^|: )commerce|bis|bureau of industry|entity list|ofac|section (?:232|301)|reciprocal (?:tariffs?|duties)|pentagon|doj|justice department|ftc|federal trade commission|house (?:speaker|republicans|democrats|passes|passed|votes?|fails?|approves?)|stopgap|debt (?:ceiling|limit)");
// Les gros mouvements chiffrés : « up 2.4% », « chute de 5 % ».
var MT_NX_MV=mtNxRe('(?:up|down|ris(?:e|es|ing)|rose|fall(?:s|ing)?|fell|jump(?:s|ed)?|drop(?:s|ped)?|gain(?:s|ed)?|los(?:e|es|ing)|lost|surg(?:e|es|ed)|plung(?:e|es|ed)|tumbl(?:e|es|ed)|slid(?:e|es)?|sink(?:s)?|sank|soar(?:s|ed)?|climb(?:s|ed)?|higher|lower|hausse|baisse|bondi@|chut@|recul@|grimp@|progress@|plong@|perd@|gagn@)[^%\\d]{0,24}(\\d+(?:[.,]\\d+)?) ?%');
// Les poids lourds (poids approximatifs dans le Nasdaq 100, les mêmes que l'équation du risque) et les lieux des tensions.
var MT_NX_SOC=[['nvidia|\\$nvda','Nvidia',9],['apple|\\$aapl','Apple',8],['microsoft|\\$msft','Microsoft',8],['amazon|aws|\\$amzn','Amazon',5],
  ['meta platforms|meta|facebook|instagram|whatsapp|\\$meta','Meta',4],['alphabet|google|youtube|\\$googl?','Alphabet (Google)',4],['broadcom|\\$avgo','Broadcom',4],['tesla|\\$tsla','Tesla',3],
  ['netflix|\\$nflx','Netflix',0],['costco|\\$cost','Costco',0],['amd','AMD',0],['tsmc','TSMC',0],['asml','ASML',0],['micron','Micron',0],['intel corp@|intel\'?s (?:ceo|shares|stock|earnings|results|chips?|foundry)|\\$intc','Intel',0],['qualcomm','Qualcomm',0],['openai','OpenAI',0],['anthropic','Anthropic',0]]
  .map(function(x){return {re:mtNxRe(x[0]),n:x[1],p:x[2]}});
var MT_NX_LIEUX=[['hormuz|ormuz|qeshm|geshm|bandar abbas|jask|larak|hormozgan','le détroit d’Ormuz'],['gulf of oman|sea of oman|golfe d’oman|golfe d\'oman|khor fakkan|fujairah','le golfe d’Oman'],['iran@|irgc|cgri|t[ée]h[ée]ran','l’Iran'],['saudi@|saoudien@|arabie saoudite|riyadh|riyad|aramco|dhahran','l’Arabie saoudite'],
  ['houthi@|yemen@|y[ée]men@|sanaa','le Yémen'],['israel@|isra[ëe]l@|netanyahu|gaza','Israël'],['red sea|mer rouge|bab al-mandeb','la mer Rouge'],['russia@|russie|kremlin|putin|poutine|moscow|moscou','la Russie'],
  ['ukrain@|zelensk@|kyiv|kiev','l’Ukraine'],['taiwan|ta[ïi]wan','Taïwan'],['north korea|cor[ée]e du nord|pyongyang','la Corée du Nord'],['venezuela','le Venezuela'],['china|chine|beijing|p[ée]kin','la Chine']]
  .map(function(x){return {re:mtNxRe(x[0]),n:x[1]}});

/* ══════════ Les indicateurs (chiffres publiés et annonces du calendrier) ══════════
   k, n, fam, quoi, pq, haut, bas, tH, tB, amp : les champs que lit aussi Learning (outils/apprendre/learning.js).
   haut / bas = le sens habituel pour le Nasdaq d'un chiffre au-dessus / en dessous des attentes (« double » : à double
   tranchant, l'emploi et la croissance, que le contexte de la Fed départage) ; amp = l'ampleur habituelle ; type = ce que
   dit le chiffre (prix : l'inflation ; activite : l'économie ; fed : la décision de taux ; fed_evt : la Fed parle ; taux :
   une adjudication ; neutre : un chiffre que le marché regarde à peine) ; sd = l'écart habituel entre le chiffre et sa
   prévision, dans son unité (points pour un %, valeur pour un nombre ; rel = en part de la prévision ; sdp = en points
   quand le chiffre est un %) : la surprise se compte en écarts habituels ; inv = un chiffre qui monte quand l'économie
   faiblit (chômage, inscriptions) ; nc = son nom dans une phrase ; piege = ce qui peut tromper ; tN = sa réaction
   habituelle quand il ne compte pas. L'ordre compte : le plus précis d'abord (« Core CPI » avant « CPI »). */
var MT_NX_PG={cpi:'Le marché regarde d’abord le CPI sous-jacent sur un mois ; un écart de 0,1 point compte.',
  ppi:'Le PPI est volatil ; ses composantes qui entrent dans le PCE comptent plus que le total.',
  pce:'Le PCE est souvent deviné à l’avance grâce au CPI et au PPI : une surprise y est rare, donc remarquée.',
  ism:'Le seuil de 50 sépare croissance et contraction ; les prix payés et l’emploi de l’enquête comptent aussi.'};
var MT_NX_IND=[
  {k:'cpi_core',re:/core cpi|core consumer price|cpi ex(?:cl\.?|cluding)? food/i,n:'Inflation sous-jacente (Core CPI)',nc:'L’inflation sous-jacente (Core CPI)',fam:'inflation',type:'prix',piege:MT_NX_PG.cpi,haut:'defavorable',bas:'favorable',amp:'forte',sd:.1,
   quoi:'La hausse des prix à la consommation sans l’énergie ni l’alimentation, qui varient beaucoup : la mesure de fond de l’inflation.',
   pq:'C’est le chiffre d’inflation que la Fed et le marché regardent en premier : il décide souvent de la direction des taux pour les semaines suivantes.',
   tH:'D’habitude, une inflation sous-jacente plus forte que prévu fait monter les rendements, et le Nasdaq recule, souvent nettement.',
   tB:'D’habitude, une inflation sous-jacente plus faible que prévu fait espérer des baisses de taux : le Nasdaq monte.'},
  {k:'cpi',re:/\bcpi\b|consumer price/i,n:'Inflation (CPI)',nc:'L’inflation (CPI)',fam:'inflation',type:'prix',piege:MT_NX_PG.cpi,haut:'defavorable',bas:'favorable',amp:'forte',sd:.1,
   quoi:'La hausse des prix payés par les ménages américains, sur un mois (m/m) ou sur un an (y/y).',
   pq:'Le chiffre d’inflation le plus suivi : il fait bouger les attentes sur la Fed, donc les rendements, donc le Nasdaq.',
   tH:'D’habitude, une inflation plus forte que prévu fait monter les rendements, et le Nasdaq recule, souvent nettement.',
   tB:'D’habitude, une inflation plus faible que prévu fait espérer des baisses de taux : le Nasdaq monte.'},
  {k:'ppi_core',re:/core ppi/i,n:'Prix à la production, hors énergie (Core PPI)',nc:'Les prix à la production hors énergie',fam:'inflation',type:'prix',piege:MT_NX_PG.ppi,haut:'defavorable',bas:'favorable',amp:'moyenne',sd:.2,
   quoi:'Les prix que les entreprises reçoivent pour ce qu’elles vendent, sans l’énergie ni l’alimentation : un signal en amont de l’inflation.',
   pq:'Il annonce parfois l’inflation des mois suivants et entre dans le calcul du PCE, la mesure que vise la Fed.',
   tH:'D’habitude, des prix à la production plus forts que prévu poussent les rendements vers le haut : plutôt défavorable au Nasdaq.',
   tB:'D’habitude, des prix à la production plus faibles que prévu détendent les rendements : plutôt favorable au Nasdaq.'},
  {k:'ppi',re:/\bppi\b|producer price/i,n:'Prix à la production (PPI)',nc:'Les prix à la production (PPI)',fam:'inflation',type:'prix',piege:MT_NX_PG.ppi,haut:'defavorable',bas:'favorable',amp:'moyenne',sd:.25,
   quoi:'Les prix que les entreprises reçoivent pour ce qu’elles vendent : un signal en amont de l’inflation.',
   pq:'Il annonce parfois l’inflation des mois suivants et entre dans le calcul du PCE, la mesure que vise la Fed.',
   tH:'D’habitude, des prix à la production plus forts que prévu poussent les rendements vers le haut : plutôt défavorable au Nasdaq.',
   tB:'D’habitude, des prix à la production plus faibles que prévu détendent les rendements : plutôt favorable au Nasdaq.'},
  {k:'pce_core',re:/core pce/i,n:'Inflation PCE, hors énergie et alimentation',nc:'L’inflation PCE sous-jacente',fam:'inflation',type:'prix',piege:MT_NX_PG.pce,haut:'defavorable',bas:'favorable',amp:'moyenne',sd:.08,
   quoi:'L’inflation mesurée sur les dépenses de consommation, sans l’énergie ni l’alimentation : la mesure que vise la Fed (2 %).',
   pq:'C’est la cible officielle de la Fed ; elle est souvent devinée à l’avance grâce au CPI et au PPI, d’où des surprises plus rares.',
   tH:'D’habitude, un PCE plus fort que prévu conforte une Fed ferme : plutôt défavorable au Nasdaq.',
   tB:'D’habitude, un PCE plus faible que prévu rapproche les baisses de taux : plutôt favorable au Nasdaq.'},
  {k:'pce',re:/\bpce\b|personal consumption expenditures? price/i,n:'Inflation PCE',nc:'L’inflation PCE',fam:'inflation',type:'prix',piege:MT_NX_PG.pce,haut:'defavorable',bas:'favorable',amp:'moyenne',sd:.08,
   quoi:'L’inflation mesurée sur les dépenses de consommation : la mesure que vise la Fed (2 %).',
   pq:'C’est la cible officielle de la Fed ; elle est souvent devinée à l’avance grâce au CPI et au PPI, d’où des surprises plus rares.',
   tH:'D’habitude, un PCE plus fort que prévu conforte une Fed ferme : plutôt défavorable au Nasdaq.',
   tB:'D’habitude, un PCE plus faible que prévu rapproche les baisses de taux : plutôt favorable au Nasdaq.'},
  {k:'salaires',re:/average hourly earnings|hourly earnings/i,n:'Salaire horaire moyen',nc:'Le salaire horaire moyen',fam:'inflation',type:'prix',piege:'0,1 point de plus que prévu suffit à faire bouger les taux.',haut:'defavorable',bas:'favorable',amp:'moyenne',sd:.1,
   quoi:'L’évolution du salaire horaire moyen, publiée avec le rapport sur l’emploi.',pq:'Des salaires qui accélèrent entretiennent l’inflation des services, celle que la Fed a le plus de mal à faire baisser.',
   tH:'D’habitude, des salaires plus forts que prévu font craindre l’inflation : plutôt défavorable au Nasdaq.',tB:'D’habitude, des salaires plus sages que prévu rassurent sur l’inflation : plutôt favorable.'},
  {k:'eci',re:/employment cost/i,n:'Coût de l’emploi (ECI)',fam:'inflation',type:'prix',haut:'defavorable',bas:'favorable',amp:'moyenne',sd:.1,
   quoi:'L’évolution du coût du travail (salaires et avantages) sur un trimestre.',pq:'La Fed le regarde pour juger la pression des salaires sur l’inflation.',
   tH:'D’habitude, un coût de l’emploi plus fort que prévu fait craindre l’inflation : plutôt défavorable.',tB:'D’habitude, un coût plus sage que prévu rassure : plutôt favorable.'},
  {k:'gdp_prix',re:/gdp (?:price|deflator)/i,n:'Prix du PIB',fam:'inflation',type:'prix',haut:'defavorable',bas:'favorable',amp:'faible',sd:.3,
   quoi:'L’inflation mesurée sur toute la production du pays, publiée avec le PIB.',pq:'Un complément aux mesures d’inflation habituelles.',
   tH:'D’habitude, un effet limité : nettement plus fort que prévu, il dit une inflation plus tenace, ce qui pèse un peu.',tB:'D’habitude, un effet limité : nettement plus faible que prévu, il rassure un peu sur l’inflation.'},
  {k:'adp_h',re:/adp.*(?:wkly|weekly)/i,n:'Emplois privés ADP (semaine)',fam:'emploi',type:'activite',haut:'double',bas:'double',amp:'faible',sd:15e3,
   quoi:'Une estimation hebdomadaire des créations d’emplois dans le privé, selon ADP.',pq:'Un indice rapide, mais partiel : le marché y réagit peu.',
   tH:'D’habitude, peu d’effet ; plus d’emplois que prévu éloigne un peu les baisses de taux.',tB:'D’habitude, peu d’effet ; moins d’emplois que prévu rapproche un peu les baisses de taux.'},
  {k:'adp',re:/\badp\b/i,n:'Emplois privés ADP',nc:'Les emplois privés ADP',fam:'emploi',type:'activite',piege:'L’ADP annonce mal le rapport officiel du vendredi.',haut:'double',bas:'double',amp:'moyenne',sd:45e3,
   quoi:'Les créations d’emplois dans le privé selon ADP, deux jours avant le rapport officiel.',pq:'Un avant-goût du rapport sur l’emploi, mais il le prédit mal : le marché y réagit moins.',
   tH:'Plus d’emplois que prévu : l’économie tient, mais les baisses de taux s’éloignent.',tB:'Moins d’emplois que prévu : les baisses de taux se rapprochent, mais la croissance inquiète.'},
  {k:'nfp',re:/non[- ]?farm(?![- ]?productivity)|\bnfp\b|payrolls/i,n:'Emplois non agricoles (NFP)',nc:'Les créations d’emplois (NFP)',fam:'emploi',type:'activite',piege:'Le taux de chômage et les salaires sortent à la même minute, et les mois d’avant sont révisés : le marché lit l’ensemble.',haut:'double',bas:'double',amp:'forte',sd:60e3,
   quoi:'Le nombre d’emplois créés le mois dernier aux États-Unis, hors agriculture : le chiffre le plus suivi du marché du travail.',
   pq:'Il dit si l’économie tient, et si la Fed a de la marge pour baisser ses taux. Le rapport donne en même temps le taux de chômage et les salaires.',
   tH:'Plus d’emplois que prévu : l’économie tient, mais les baisses de taux s’éloignent.',tB:'Moins d’emplois que prévu : les baisses de taux se rapprochent, mais la croissance inquiète.'},
  {k:'chomage',re:/unemployment rate/i,n:'Taux de chômage',nc:'Le taux de chômage',fam:'emploi',type:'activite',piege:'Une hausse rapide du chômage fait parler de récession (la « règle de Sahm » : +0,5 point en moyenne sur trois mois au-dessus du plus bas de l’année).',haut:'double',bas:'double',amp:'forte',sd:.1,inv:true,
   quoi:'La part des actifs qui cherchent un emploi sans en trouver.',pq:'Une hausse rapide du chômage annonce souvent une récession ; la Fed le surveille de près.',
   tH:'Un chômage plus haut que prévu rapproche les baisses de taux, mais fait craindre un ralentissement.',tB:'Un chômage plus bas que prévu : l’économie tient, mais la Fed a moins de raisons de baisser ses taux.'},
  {k:'claims',re:/(?:initial )?jobless claims|unemployment claims|initial claims/i,n:'Inscriptions au chômage',nc:'Les inscriptions au chômage',fam:'emploi',type:'activite',piege:'Une seule semaine : un pic peut venir d’un jour férié, d’une tempête ou d’une grève — la moyenne sur quatre semaines dit la tendance.',haut:'double',bas:'double',amp:'faible',sd:12e3,inv:true,
   quoi:'Le nombre de nouvelles inscriptions au chômage de la semaine, publié chaque jeudi.',pq:'Le signal le plus rapide sur l’emploi : une hausse durable montre un marché du travail qui se détend.',
   tH:'Plus d’inscriptions que prévu : le marché du travail se détend ; une hausse modérée détend les taux, une forte hausse fait craindre un ralentissement.',
   tB:'Moins d’inscriptions que prévu : l’emploi tient, ce qui peut retarder les baisses de taux.'},
  {k:'jolts',re:/jolts|job openings/i,n:'Offres d’emploi (JOLTS)',nc:'Les offres d’emploi (JOLTS)',fam:'emploi',type:'activite',piege:'Les offres d’emploi décrivent l’avant-dernier mois : le marché y réagit moins qu’au rapport sur l’emploi.',haut:'double',bas:'double',amp:'moyenne',sd:4e5,
   quoi:'Le nombre de postes à pourvoir dans le pays.',pq:'Beaucoup d’offres = un marché du travail tendu, donc une pression sur les salaires et l’inflation.',
   tH:'Plus d’offres que prévu : le marché du travail reste tendu ; l’économie tient, mais les baisses de taux s’éloignent.',tB:'Moins d’offres que prévu : le marché du travail se détend ; les baisses de taux se rapprochent, mais la croissance peut inquiéter.'},
  {k:'challenger',re:/challenger/i,n:'Annonces de licenciements (Challenger)',fam:'emploi',type:'activite',haut:'double',bas:'double',amp:'faible',rel:.15,inv:true,
   quoi:'Les suppressions de postes annoncées par les entreprises.',pq:'Un signal sur les intentions des entreprises, souvent noyé par les autres chiffres de l’emploi.',
   tH:'Plus de licenciements annoncés : la croissance inquiète, mais les baisses de taux se rapprochent.',tB:'Moins de licenciements : l’emploi tient.'},
  {k:'retail',re:/retail sales/i,n:'Ventes au détail',nc:'Les ventes au détail',fam:'croissance',type:'activite',piege:'Le « groupe de contrôle » (hors automobiles, essence, matériaux de construction et restaurants) compte plus que le total.',haut:'double',bas:'double',amp:'moyenne',sd:.5,
   quoi:'Ce que les ménages ont dépensé dans les magasins et en ligne le mois dernier.',pq:'La consommation fait près de 70 % de l’économie américaine.',
   tH:'Des ventes plus fortes que prévu : la croissance tient, mais les taux peuvent monter.',tB:'Des ventes plus faibles que prévu : les taux peuvent baisser, mais la croissance inquiète.'},
  {k:'gdp',re:/\bgdp\b|gross domestic product/i,n:'Croissance (PIB)',nc:'La croissance (PIB)',fam:'croissance',type:'activite',piege:'La première estimation est révisée deux fois ; la consommation des ménages compte plus que les stocks et le commerce extérieur.',haut:'double',bas:'double',amp:'moyenne',sd:.6,
   quoi:'La croissance de l’économie américaine sur un trimestre, en rythme annuel.',pq:'La photo d’ensemble de l’économie ; la première estimation (« advance ») fait le plus réagir.',
   tH:'Une croissance plus forte que prévu : bon pour les profits, mais les taux peuvent monter.',tB:'Une croissance plus faible que prévu : les taux peuvent baisser, mais la récession inquiète.'},
  {k:'ism_prix',re:/ism.*prices|prices paid/i,n:'Prix payés (ISM)',fam:'inflation',type:'prix',haut:'defavorable',bas:'favorable',amp:'moyenne',sd:2.5,
   quoi:'Les prix que paient les entreprises pour leurs achats, selon l’enquête ISM.',pq:'Un signal avancé de l’inflation.',
   tH:'D’habitude, des prix payés plus hauts que prévu font craindre l’inflation : plutôt défavorable.',tB:'D’habitude, des prix payés plus bas que prévu rassurent : plutôt favorable.'},
  {k:'ism_serv',re:/ism (?:services|non-manufacturing)/i,n:'Services (ISM)',nc:'L’indice ISM des services',fam:'croissance',type:'activite',piege:MT_NX_PG.ism,haut:'double',bas:'double',amp:'moyenne',sd:2,
   quoi:'Le moral des directeurs d’achat des services, la plus grosse part de l’économie : au-dessus de 50, l’activité progresse.',pq:'Un des premiers chiffres du mois sur l’activité ; ses prix payés comptent aussi pour l’inflation.',
   tH:'Une activité plus forte que prévu : la croissance tient, mais les taux peuvent monter.',tB:'Une activité plus faible que prévu : les taux peuvent baisser, mais la croissance inquiète.'},
  {k:'ism_manu',re:/\bism\b/i,n:'Industrie (ISM manufacturier)',nc:'L’indice ISM manufacturier',fam:'croissance',type:'activite',piege:MT_NX_PG.ism,haut:'double',bas:'double',amp:'moyenne',sd:1.5,
   quoi:'Le moral des directeurs d’achat de l’industrie : au-dessus de 50, l’activité progresse ; en dessous, elle recule.',pq:'Un des premiers chiffres du mois sur l’activité ; ses composantes « prix » et « emploi » comptent aussi.',
   tH:'Une industrie plus forte que prévu : la croissance tient, mais les taux peuvent monter.',tB:'Une industrie plus faible que prévu : les taux peuvent baisser, mais la croissance inquiète.'},
  {k:'pmi',re:/\bpmi\b/i,n:'Indice des directeurs d’achat (PMI)',fam:'croissance',type:'activite',haut:'double',bas:'double',amp:'faible',sd:1,
   quoi:'Le moral des directeurs d’achat (enquête S&P Global) : au-dessus de 50, l’activité progresse.',pq:'Une première lecture de l’activité du mois, moins suivie que l’ISM.',
   tH:'Une activité plus forte que prévu : la croissance tient, mais les taux peuvent monter.',tB:'Une activité plus faible que prévu : les taux peuvent baisser, mais la croissance inquiète.'},
  {k:'umich_inf',re:/(?:uom|michigan).*(?:inflation|expectations)/i,n:'Inflation anticipée (Michigan)',nc:'L’inflation anticipée par les ménages',fam:'inflation',type:'prix',haut:'defavorable',bas:'favorable',amp:'moyenne',sd:.2,
   quoi:'L’inflation que les ménages attendent pour l’année, ou les cinq ans, à venir.',pq:'La Fed surveille ces attentes : si elles s’emballent, elle reste ferme.',
   tH:'D’habitude, des attentes d’inflation plus hautes que prévu pèsent : plutôt défavorable.',tB:'D’habitude, des attentes plus basses que prévu rassurent : plutôt favorable.'},
  {k:'umich',re:/uom|michigan|consumer sentiment/i,n:'Moral des ménages (Michigan)',nc:'Le moral des ménages (Michigan)',fam:'croissance',type:'activite',piege:'Le chiffre préliminaire est souvent révisé en fin de mois.',haut:'double',bas:'double',amp:'faible',sd:2.5,
   quoi:'Le moral des ménages américains, selon l’université du Michigan.',pq:'Un indice de la consommation à venir, souvent influencé par les prix de l’essence et la Bourse.',
   tH:'Un moral meilleur que prévu : la consommation devrait tenir, mais les taux aussi ; un chiffre que le marché regarde peu.',tB:'Un moral plus bas que prévu : la consommation peut faiblir ; un chiffre que le marché regarde peu, sauf s’il signale un ralentissement.'},
  {k:'conf',re:/consumer confidence|conference board/i,n:'Confiance des ménages (Conference Board)',fam:'croissance',type:'activite',haut:'double',bas:'double',amp:'faible',sd:4,
   quoi:'La confiance des ménages américains, selon le Conference Board.',pq:'Un indice de la consommation à venir.',
   tH:'Une confiance meilleure que prévu : la consommation devrait tenir, mais les taux aussi ; un chiffre que le marché regarde peu.',tB:'Une confiance plus basse que prévu : la consommation peut faiblir ; un chiffre que le marché regarde peu, sauf s’il signale un ralentissement.'},
  {k:'durables',re:/durable goods/i,n:'Commandes de biens durables',fam:'croissance',type:'activite',haut:'double',bas:'double',amp:'faible',sd:2,
   quoi:'Les commandes d’objets faits pour durer (machines, avions, voitures).',pq:'Un indice de l’investissement des entreprises, très volatil à cause des avions.',
   tH:'Des commandes plus fortes que prévu : l’investissement des entreprises tient ; un chiffre très volatil, que le marché regarde peu.',tB:'Des commandes plus faibles que prévu : l’investissement ralentit ; un chiffre très volatil, que le marché regarde peu.'},
  {k:'indus',re:/industrial production|capacity utilization/i,n:'Production industrielle',fam:'croissance',type:'activite',haut:'double',bas:'double',amp:'faible',sd:.3,
   quoi:'La production des usines, des mines et de l’énergie.',pq:'Un chiffre de l’industrie, une petite part de l’économie américaine.',
   tH:'Une production plus forte que prévu : l’industrie tient ; un chiffre que le marché regarde peu.',tB:'Une production plus faible que prévu : l’industrie ralentit ; un chiffre que le marché regarde peu.'},
  {k:'empire',re:/empire state|ny empire/i,n:'Industrie de New York (Empire State)',fam:'croissance',type:'activite',haut:'double',bas:'double',amp:'faible',sd:7,
   quoi:'Le moral des industriels de la région de New York.',pq:'Un des premiers chiffres régionaux du mois, très volatil.',tH:'Une industrie new-yorkaise plus forte que prévu : la croissance tient ; un chiffre régional, que le marché regarde peu.',tB:'Une industrie new-yorkaise plus faible que prévu : un signe de ralentissement ; un chiffre régional, que le marché regarde peu.'},
  {k:'philly',re:/philly|philadelphia/i,n:'Industrie de Philadelphie (Philly Fed)',fam:'croissance',type:'activite',haut:'double',bas:'double',amp:'faible',sd:8,
   quoi:'Le moral des industriels de la région de Philadelphie.',pq:'Un chiffre régional, très volatil.',tH:'Une industrie de Philadelphie plus forte que prévu : la croissance tient ; un chiffre régional, que le marché regarde peu.',tB:'Une industrie de Philadelphie plus faible que prévu : un signe de ralentissement ; un chiffre régional, que le marché regarde peu.'},
  {k:'nfib',re:/nfib|small business/i,n:'Moral des petites entreprises (NFIB)',fam:'croissance',type:'activite',haut:'double',bas:'double',amp:'faible',sd:2,
   quoi:'Le moral des petites entreprises américaines.',pq:'Un indice de l’économie réelle, que le marché regarde peu.',tH:'Des petites entreprises plus confiantes que prévu : l’économie réelle tient ; un chiffre que le marché regarde peu.',tB:'Des petites entreprises moins confiantes que prévu : un signe de ralentissement ; un chiffre que le marché regarde peu.'},
  {k:'redbook',re:/redbook/i,n:'Ventes des grandes enseignes (Redbook)',fam:'croissance',type:'activite',haut:'double',bas:'double',amp:'faible',sd:1.5,
   quoi:'Les ventes de la semaine dans les grandes chaînes de magasins.',pq:'Un signal rapide de la consommation, que le marché regarde peu.',tH:'Des ventes plus fortes que prévu dans les grandes enseignes : la consommation tient ; un chiffre que le marché regarde peu.',tB:'Des ventes plus faibles que prévu : la consommation ralentit ; un chiffre que le marché regarde peu.'},
  {k:'logement',re:/housing|home sales|building permits|home prices?|house price|case-shiller|s&p\/cs|\bhpi\b|nahb|pending home|new home|existing home|mortgage/i,n:'Immobilier',fam:'immobilier',type:'activite',haut:'double',bas:'double',amp:'faible',rel:.04,sdp:1,
   quoi:'L’activité du logement : mises en chantier, permis de construire, ventes et prix des maisons.',pq:'Le logement est très sensible aux taux : il montre comment l’économie encaisse des taux hauts.',
   tH:'Un logement qui tient mieux que prévu : l’économie encaisse les taux hauts ; un chiffre que le marché regarde peu.',tB:'Un logement qui cale : le poids des taux se voit ; un chiffre que le marché regarde peu, sauf s’il signale un ralentissement.'},
  {k:'fed_taux',re:/federal funds|fed (?:funds|interest) rate|interest rate decision|rate decision/i,n:'Décision de taux de la Fed',nc:'Le taux de la Fed',fam:'fed',type:'fed',piege:'La décision est souvent connue d’avance : le communiqué, les projections et la conférence de presse font le mouvement.',haut:'defavorable',bas:'favorable',amp:'forte',sd:.25,
   quoi:'Le taux directeur fixé par la Fed (sa fourchette).',pq:'C’est le prix de l’argent pour toute l’économie américaine ; la décision est souvent connue d’avance, le communiqué et la conférence de presse font alors la différence.',
   tH:'Un taux plus haut que prévu (une hausse surprise) fait reculer le Nasdaq, souvent fortement.',tB:'Une baisse plus forte que prévu fait monter le Nasdaq… sauf si elle signale une urgence économique.'},
  {k:'fomc',re:/fomc (?:statement|press|meeting minutes|minutes|economic projections)|monetary policy statement/i,n:'La Fed s’exprime',fam:'fed',type:'fed_evt',haut:'neutre',bas:'neutre',amp:'forte',
   quoi:'Ce que la Fed dit de l’économie et de la suite de ses taux (communiqué, conférence de presse ou compte rendu).',pq:'Le ton compte autant que la décision : un mot de trop sur l’inflation ou sur l’emploi déplace les attentes.',
   tH:'Un ton « faucon » (taux plus hauts, plus longtemps) pèse d’habitude sur le Nasdaq.',tB:'Un ton « colombe » (des baisses de taux en vue) le soutient d’habitude.'},
  {k:'fed_discours',re:/fed chair|fomc member|fed governor|fed vice|powell|warsh/i,n:'Un membre de la Fed s’exprime',fam:'fed',type:'fed_evt',haut:'neutre',bas:'neutre',amp:'moyenne',
   quoi:'Un discours d’un responsable de la Fed.',pq:'Entre deux réunions, ces discours font bouger les attentes sur les taux ; le président de la Fed pèse le plus.',
   tH:'Un ton « faucon » (taux plus hauts, plus longtemps) pèse d’habitude sur le Nasdaq.',tB:'Un ton « colombe » (des baisses de taux en vue) le soutient d’habitude.'},
  {k:'beige',re:/beige book/i,n:'Livre beige de la Fed',fam:'fed',type:'neutre',haut:'neutre',bas:'neutre',amp:'faible',
   quoi:'Le tour d’horizon de l’économie dressé par les douze antennes régionales de la Fed.',pq:'Il prépare les réunions de la Fed, mais surprend rarement.',tH:'Peu d’effet d’habitude.',tB:'Peu d’effet d’habitude.'},
  {k:'petrole_stocks',re:/crude oil inventories|crude (?:inventories|stocks)|eia crude|api weekly/i,n:'Stocks de pétrole',nc:'Les stocks de pétrole',fam:'petrole',type:'neutre',piege:'L’effet sur le Nasdaq passe par le prix du baril, et seulement s’il bouge fort.',haut:'neutre',bas:'neutre',amp:'faible',sd:3.5e6,rel:.5,
   quoi:'L’évolution des stocks de brut aux États-Unis sur la semaine (le mercredi).',pq:'Ils font bouger le pétrole ; l’effet sur le Nasdaq est indirect.',
   tH:'Des stocks plus hauts que prévu font plutôt baisser le pétrole : à peine un soutien pour le Nasdaq.',tB:'Des stocks plus bas que prévu font plutôt monter le pétrole : à peine un frein pour le Nasdaq.',
   tN:'D’habitude, l’effet sur le Nasdaq passe par le prix du baril, et seulement s’il bouge fort : ce chiffre seul compte peu.'},
  {k:'adjudication',re:/auction|bid-to-cover|high yield/i,n:'Adjudication de titres du Trésor',fam:'taux',type:'taux',piege:'Un rendement plus haut que celui du marché juste avant (une « queue ») montre une demande faible et fait monter les taux.',haut:'defavorable',bas:'favorable',amp:'faible',
   quoi:'Le Trésor américain vend de la dette ; la demande se lit dans le rendement obtenu et le taux de couverture.',pq:'Une adjudication boudée (rendement plus haut que prévu) fait monter les taux ; celles à 10 et 30 ans comptent le plus.',
   tH:'Un rendement plus haut que prévu montre une demande faible : plutôt défavorable.',tB:'Un rendement plus bas que prévu montre une demande solide : plutôt favorable.'},
  {k:'prix_import',re:/import prices|export prices/i,n:'Prix à l’importation',fam:'inflation',type:'prix',haut:'defavorable',bas:'favorable',amp:'faible',sd:.3,
   quoi:'L’évolution des prix des produits importés.',pq:'Un petit signal sur l’inflation venue de l’étranger.',
   tH:'D’habitude, un effet limité : des prix à l’importation nettement plus forts que prévu font craindre l’inflation, ce qui pèse un peu.',tB:'D’habitude, un effet limité : nettement plus faibles que prévu, ils rassurent un peu sur l’inflation.'},
  {k:'productivite',re:/unit labor costs|productivity/i,n:'Productivité et coûts salariaux',fam:'inflation',type:'neutre',haut:'neutre',bas:'neutre',amp:'faible',sd:1,
   quoi:'Ce que produit une heure de travail, et ce qu’elle coûte.',pq:'Des coûts salariaux qui montent sans gains de productivité nourrissent l’inflation.',tH:'Peu d’effet d’habitude.',tB:'Peu d’effet d’habitude.'},
  {k:'balance',re:/trade balance|current account|goods trade/i,n:'Balance commerciale',fam:'croissance',type:'neutre',haut:'neutre',bas:'neutre',amp:'faible',
   quoi:'La différence entre ce que le pays exporte et ce qu’il importe.',pq:'Un chiffre qui bouge peu le marché, sauf en pleine guerre commerciale.',tH:'Peu d’effet d’habitude.',tB:'Peu d’effet d’habitude.'},
  {k:'stocks_ent',re:/business inventories|wholesale inventories/i,n:'Stocks des entreprises',fam:'croissance',type:'neutre',haut:'neutre',bas:'neutre',amp:'faible',
   quoi:'Ce que les entreprises ont en stock.',pq:'Un chiffre que le marché regarde à peine.',tH:'Peu d’effet d’habitude.',tB:'Peu d’effet d’habitude.'},
  {k:'budget_fed',re:/federal budget|budget balance|treasury statement/i,n:'Solde budgétaire fédéral',fam:'budget',type:'neutre',haut:'neutre',bas:'neutre',amp:'faible',
   quoi:'Le déficit ou l’excédent de l’État fédéral sur le mois.',pq:'Un chiffre que le marché regarde à peine, sauf en période de bras de fer sur la dette.',tH:'Peu d’effet d’habitude.',tB:'Peu d’effet d’habitude.'},
  {k:'tic',re:/\btic\b/i,n:'Achats de titres américains par l’étranger (TIC)',fam:'taux',type:'neutre',haut:'neutre',bas:'neutre',amp:'faible',
   quoi:'Ce que les investisseurs étrangers achètent ou vendent de titres américains.',pq:'Un chiffre que le marché regarde à peine.',tH:'Peu d’effet d’habitude.',tB:'Peu d’effet d’habitude.'}
];
/* Les nouveaux indicateurs (31 octobre 2026), à part : Learning ne lit que MT_NX_IND (pas de fiche sans accord) ;
   mtNxInd les parcourt d'abord (les coûts salariaux avant la productivité, les inscriptions continues avant les
   inscriptions, les emplois d'un secteur avant le NFP, les dépenses avant le PCE). */
var MT_NX_IND2=[
  {k:'ulc',re:/unit labou?r costs?/i,n:'Coûts salariaux unitaires',fam:'inflation',type:'prix',haut:'defavorable',bas:'favorable',amp:'faible',sd:1,
   quoi:'Le coût du travail pour produire une unité, publié avec la productivité.',pq:'Des coûts salariaux qui montent sans gains de productivité nourrissent l’inflation ; le marché y réagit peu.',
   tH:'D’habitude, un effet limité : des coûts salariaux nettement plus forts que prévu font craindre une inflation des salaires, ce qui pèse un peu.',tB:'D’habitude, un effet limité : nettement plus faibles que prévu, ils rassurent un peu sur l’inflation.'},
  {k:'claims_cont',re:/continuing (?:jobless )?claims/i,n:'Inscriptions continues au chômage',nc:'Les inscriptions continues au chômage',fam:'emploi',type:'activite',haut:'double',bas:'double',amp:'faible',sd:3e4,inv:true,
   piege:'Elles disent si les chômeurs retrouvent vite un emploi : une hausse durable compte plus qu’une semaine.',
   quoi:'Le nombre de personnes toujours inscrites au chômage, publié chaque jeudi avec les nouvelles inscriptions.',pq:'Elles disent si les chômeurs retrouvent vite un emploi : une hausse qui dure montre un marché du travail qui se détend.',
   tH:'Plus d’inscrits que prévu : les chômeurs retrouvent moins vite un emploi ; les taux peuvent se détendre, mais la croissance inquiète.',tB:'Moins d’inscrits que prévu : l’emploi tient, ce qui peut retarder les baisses de taux.'},
  {k:'nfp_comp',re:/(?:manufacturing|government|private|construction|retail)(?: sector)? payrolls|(?:manufacturing|government) (?:jobs|employment)/i,n:'Emplois d’un secteur',nc:'Les emplois du secteur',fam:'emploi',type:'activite',haut:'double',bas:'double',amp:'faible',sd:2e4,
   quoi:'Une composante du rapport sur l’emploi : l’industrie, le secteur public ou le privé.',pq:'Le marché regarde d’abord le total des créations d’emplois (NFP), publié à la même minute.',
   tH:'Plus d’emplois que prévu dans ce secteur : un détail du rapport ; c’est son total qui fait le mouvement.',tB:'Moins d’emplois que prévu dans ce secteur : un détail du rapport ; c’est son total qui fait le mouvement.'},
  {k:'depenses',re:/personal spending|consumer spending/i,n:'Dépenses des ménages',nc:'Les dépenses des ménages',fam:'croissance',type:'activite',haut:'double',bas:'double',amp:'faible',sd:.3,
   quoi:'Ce que les ménages ont dépensé le mois dernier, publié avec l’inflation PCE.',pq:'La consommation fait près de 70 % de l’économie américaine ; le marché regarde surtout le PCE, publié à la même minute.',
   tH:'Des dépenses plus fortes que prévu : la croissance tient, mais les taux peuvent rester hauts.',tB:'Des dépenses plus faibles que prévu : les taux peuvent baisser, mais la croissance inquiète.'},
  {k:'revenus',re:/personal income/i,n:'Revenus des ménages',nc:'Les revenus des ménages',fam:'croissance',type:'activite',haut:'double',bas:'double',amp:'faible',sd:.3,
   quoi:'Les revenus des ménages sur le mois, publiés avec l’inflation PCE.',pq:'Ils financent la consommation à venir ; le marché regarde surtout le PCE, publié à la même minute.',
   tH:'Des revenus plus forts que prévu : la consommation a de quoi tenir ; un chiffre que le marché regarde peu.',tB:'Des revenus plus faibles que prévu : la consommation peut ralentir ; un chiffre que le marché regarde peu.'},
  {k:'commandes',re:/factory orders/i,n:'Commandes à l’industrie',nc:'Les commandes à l’industrie',fam:'croissance',type:'activite',haut:'double',bas:'double',amp:'faible',sd:1,
   quoi:'Les commandes passées aux usines le mois dernier.',pq:'Un chiffre de l’industrie, en grande partie connu d’avance par les biens durables.',
   tH:'Des commandes plus fortes que prévu : l’industrie tient ; un chiffre que le marché regarde peu.',tB:'Des commandes plus faibles que prévu : l’industrie ralentit ; un chiffre que le marché regarde peu.'},
  {k:'construction',re:/construction spending/i,n:'Dépenses de construction',nc:'Les dépenses de construction',fam:'croissance',type:'activite',haut:'double',bas:'double',amp:'faible',sd:.5,
   quoi:'Ce qui a été dépensé en construction le mois dernier (logements, bureaux, ouvrages publics).',pq:'Un chiffre que le marché regarde à peine.',
   tH:'Des dépenses plus fortes que prévu : l’activité tient ; un chiffre que le marché regarde peu.',tB:'Des dépenses plus faibles que prévu : l’activité ralentit ; un chiffre que le marché regarde peu.'},
  {k:'regionales',re:/richmond|kansas city|kc fed|dallas fed|chicago pmi|chicago fed national/i,n:'Enquête régionale de la Fed',nc:'L’enquête régionale',fam:'croissance',type:'activite',haut:'double',bas:'double',amp:'faible',sd:6,
   quoi:'Le moral des industriels d’une région (Richmond, Kansas City, Dallas, Chicago).',pq:'Un chiffre régional, très volatil, que le marché regarde peu.',
   tH:'Une industrie régionale plus forte que prévu : la croissance tient ; un chiffre que le marché regarde peu.',tB:'Une industrie régionale plus faible que prévu : un signe de ralentissement ; un chiffre que le marché regarde peu.'}
];
var MT_NX_INDS=MT_NX_IND2.concat(MT_NX_IND);
var MT_NX_PAYS={USD:'les États-Unis',EUR:'la zone euro',GBP:'le Royaume-Uni',JPY:'le Japon',CNY:'la Chine',CAD:'le Canada',AUD:'l’Australie',NZD:'la Nouvelle-Zélande',CHF:'la Suisse',All:'plusieurs pays'};
// Le pays d'un chiffre publié dans le fil (« US CPI… », « German CPI… »).
function mtNxPaysDe(nom){
  var t=String(nom||'');if(/^US\b/.test(t))return 'USD';
  var P=typeof MT_PAYS!=='undefined'?MT_PAYS:{};
  for(var k in P)if(k!=='USD'&&P[k].test(t))return k;
  return /^(Dutch|Belgian|Austrian|Irish|Finnish|Greek|Portuguese)\b/i.test(t)?'EUR':'';
}
function mtNxInd(titre){var t=String(titre||'');for(var i=0;i<MT_NX_INDS.length;i++)if(MT_NX_INDS[i].re.test(t))return MT_NX_INDS[i];return null}

/* ══════════ Les nombres : unités, surprise en écarts habituels, écriture à la française ══════════ */
var MT_NX_MULT={K:1e3,M:1e6,B:1e9,T:1e12};
// Un nombre publié : « 0.4% », « 228K », « 1.97M », « -1.2B » → {v (dans l'unité du chiffre), u (%, K, M, B, T ou ''),
// abs (la valeur : 228K → 228 000), dec (ses décimales), s (le texte)}.
function mtNxNombre(s){
  s=String(s||'').trim();var m=/^([+\-−]?)\$?(\d+(?:[.,]\d+)?)\s*([%KMBT]?)/i.exec(s.replace(/,(?=\d{3}\b)/g,''));
  if(!m)return null;var v=parseFloat(m[2].replace(',','.'));if(!isFinite(v))return null;
  if(m[1]==='-'||m[1]==='−')v=-v;var u=m[3].toUpperCase();
  return {v:v,u:u,s:s,abs:v*(MT_NX_MULT[u]||1),dec:(m[2].split(/[.,]/)[1]||'').length};
}
function mtNxN(v,d){return v.toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d})}
// Écrit à la française : 275K → 275 000 ; 1.97M → 1,97 M ; 0.4% → 0,4 % ; -0.1% → −0,1 % ; 57.01B → 57,01 Md ; 47.9 → 47,9.
function mtNxFr(s){
  var N=mtNxNombre(s);if(!N)return String(s==null?'':s);
  var g=N.v<0?'−':'',a=Math.abs(N.v);
  if(N.u==='%')return g+mtNxN(a,N.dec)+' %';
  if(N.u==='K')return g+mtNxN(a*1e3,Math.max(0,N.dec-3));
  if(N.u==='M')return g+mtNxN(a,N.dec)+' M';
  if(N.u==='B')return g+mtNxN(a,N.dec)+' Md';
  if(N.u==='T')return g+mtNxN(a*1e3,Math.max(0,N.dec-3))+' Md';
  return g+mtNxN(a,N.dec);
}
// Un nombre seul (« 0.4% », « 228K ») écrit à la française ; le reste (« 4.03|2.5 ») tel quel.
function mtNxFrT(s){s=String(s==null?'':s).trim();return /^[+\-−]?\$?\d[\d,]*(?:\.\d+)?\s*[%KMBT]?$/i.test(s)?mtNxFr(s):s}
// L'écart dans l'unité du chiffre : « +0,1 pt », « +40 000 », « −4,3 M », « −1,1 ».
function mtNxEcartTxt(d,pct,u){
  var g=d>0?'+':d<0?'−':'',x=Math.abs(d),f=function(v,n){return v.toLocaleString('fr-FR',{maximumFractionDigits:n})};
  if(pct)return g+f(x,2)+' pt';
  if(x>=1e9)return g+f(x/1e9,2)+' Md';
  if(x>=1e6)return g+f(x/1e6,2)+' M';
  if(u)return g+f(x,0);
  return g+f(x,x<10?2:1);
}
// « US CPI MoM Actual 0.4% (Forecast 0.3%, Previous 0.4%, Revision 0.3%) » → {nom, actuel, prevu, prec, rev, pays}.
function mtNxChiffre(t){
  var m=/^(.*?)\s+actual\s+([^\s(]+)\s*(?:\(\s*forecast\s+([^,)]*?)\s*,\s*previous\s+([^,)]*?)\s*(?:,\s*revis(?:ion|ed)\s+([^)]*?)\s*)?\))?/i.exec(String(t||''));
  if(!m)return null;
  var f=function(x){x=(x||'').trim();return x==='-'?'':x};
  return {nom:m[1].trim(),actuel:m[2].trim(),prevu:f(m[3]),prec:f(m[4]),rev:f(m[5]),pays:mtNxPaysDe(m[1])};
}
/* La surprise d'un chiffre face à sa prévision, comptée en écarts habituels de l'indicateur (I.sd ; sinon I.rel × la
   prévision ; sinon 8 % d'un pourcentage, 5 % d'une valeur) : sous 0,3 écart habituel, conforme aux attentes (« dans le
   bruit ») ; légère sous 0,8 ; nette sous 1,5 ; forte au-delà. Les % se comparent en points, les nombres en valeurs
   (1.97M contre 1.93M = +40 000). → {ecart:'haut'|'bas'|'egal', sens, force:''|'légère'|'nette'|'forte', conforme, z,
   dv, diff (le texte), reel (la valeur publiée), pct}. Sans prévision, null. */
function mtNxSurprise(I,actuel,prevu){
  var a=mtNxNombre(actuel),f=mtNxNombre(prevu);if(!a||!f)return null;
  var pct=a.u==='%'||f.u==='%',d=Math.round((pct?a.v-f.v:a.abs-f.abs)*1e6)/1e6;
  var sd=pct&&I&&I.sdp?I.sdp:I&&I.sd?I.sd:I&&I.rel&&f.abs?Math.abs(f.abs*I.rel):pct?Math.max(Math.abs(f.v)*.08,.1):Math.max(Math.abs(f.abs)*.05,1e-9);
  var z=Math.abs(d)/sd,force=z<.3?'':z<.8?'légère':z<1.5?'nette':'forte',c=!force;
  return {ecart:c?'egal':d>0?'haut':'bas',sens:d>0?'haut':d<0?'bas':'egal',force:force,conforme:c,z:Math.round(z*100)/100,dv:d,diff:mtNxEcartTxt(d,pct,a.u||f.u),reel:pct?a.v:a.abs,pct:pct};
}
function mtNxAmpPlus(a,n){var i=MT_NX_AMP.indexOf(a);if(i<0)i=0;return MT_NX_AMP[Math.max(0,Math.min(2,i+n))]}

/* ══════════ Le contexte de la Fed (les contrats fed funds, bloc de la Fed) ══════════
   Il départage un chiffre à double tranchant (l'emploi, la croissance) : une Fed qui penche vers une hausse (≥ 30 % et
   plus probable qu'une baisse) → le marché craint l'inflation ; une baisse attendue (≥ 50 %) → il craint un ralentissement ;
   sinon un statu quo. Sans données de la Fed (la Communauté, le test sans page) : inconnu, et le chiffre reste « à double
   tranchant ». → {k:'inflation'|'croissance'|'equilibre'|'', txt, cle, p}. */
function mtNxRegime(){
  var V={k:'',txt:'',cle:'',p:0};
  try{
    if(typeof mtFedReunions!=='function'||typeof MT==='undefined'||!MT.fed||!MT.fed.d)return V;
    var r=mtFedReunions(Date.now())[0];if(!r)return V;
    var d=typeof mtDateC==='function'?mtDateC(r.date):r.date,P=function(x){return typeof mtProba==='function'?mtProba(x):Math.round(x*100)+' %'};
    var h=r.hausse||0,b=r.baisse||0,s=r.statu||0,src=' d’après les contrats fed funds)';
    if(h>=.3&&h>b)return {k:'inflation',p:h,cle:'inflation|'+r.date,txt:'La Fed penche vers une hausse de taux ('+P(h)+' le '+d+src+' : le marché craint surtout l’inflation — un chiffre fort pèse d’habitude, un chiffre faible rassure tant qu’il ne s’effondre pas.'};
    if(b>=.5)return {k:'croissance',p:b,cle:'croissance|'+r.date,txt:'Le marché attend une baisse de taux ('+P(b)+' le '+d+src+' : il craint surtout un ralentissement — un chiffre solide rassure, un chiffre très faible inquiète.'};
    return {k:'equilibre',p:s,cle:'equilibre|'+r.date,txt:'Le marché attend un statu quo de la Fed ('+P(s)+' le '+d+src+' : un chiffre à double tranchant peut partir dans les deux sens.'};
  }catch(_){return V}
}
// La probabilité, la veille, de l'issue d'une décision de la Fed qui vient de tomber (−1 si la Fed n'est pas lue).
function mtNxVeille(issue){
  try{
    if(typeof mtFedReunions!=='function'||typeof MT==='undefined'||!MT.fed||!MT.fed.d)return -1;
    var r=mtFedReunions(Date.now())[0],p=r&&String(r.date).split('-');if(!r||!r.veille||p.length<3)return -1;
    if(Math.abs(Date.UTC(+p[0],p[1]-1,+p[2],12)-Date.now())>36*36e5)return -1;
    var v=r.veille[issue];return typeof v==='number'?v:-1;
  }catch(_){return -1}
}
// De quel côté penche un chiffre d'activité selon le contexte : fort = l'économie plus forte que prévu (après inv).
function mtNxPenche(R,fort,force){
  var k=R&&R.k||'';
  if(k==='inflation')return fort?'defavorable':force==='forte'?'double':'favorable';
  if(k==='croissance')return fort?'favorable':force==='forte'?'defavorable':'double';
  if(k==='equilibre')return fort&&force==='forte'?'defavorable':'double';
  return 'double';
}
// Les seuils qui font une surprise forte quel que soit l'écart (du côté d'une économie qui faiblit) : un PIB ou des
// créations d'emplois négatifs, un chômage en hausse de 0,2 point ou plus sur le mois d'avant, 300 000 inscriptions ou plus.
function mtNxCritique(I,S,prec){
  if(!I||!S||S.conforme)return false;
  var p=mtNxNombre(prec);
  return (I.k==='gdp'||I.k==='nfp')&&S.ecart==='bas'&&S.reel<0||I.k==='chomage'&&S.ecart==='haut'&&!!p&&S.reel-p.v>=.2-1e-9||I.k==='claims'&&S.ecart==='haut'&&S.reel>=3e5;
}
/* Le verdict d'un chiffre : prix, Fed, taux → plus haut = plutôt défavorable ; activité → le contexte de la Fed (à double
   tranchant sans lui) ; neutre → neutre. Conforme = neutre ; une surprise légère baisse l'ampleur d'un cran, une forte la
   monte ; un indicateur d'ampleur faible reste neutre sur une surprise légère (et, sauf l'activité, tant qu'elle n'est pas
   forte). → {v, amp, conf (haute | moyenne | basse), pen (le contexte de la Fed a décidé), fort}. */
function mtNxVerdictChiffre(I,S,R,prec){
  if(!I)return {v:'neutre',amp:'faible',conf:'basse'};
  if(!S)return {v:'neutre',amp:I.amp,conf:'basse'};
  if(S.conforme)return {v:'neutre',amp:mtNxAmpPlus(I.amp,-1),conf:'haute'};
  if(mtNxCritique(I,S,prec))S.force='forte';
  var f=S.force,haut=S.ecart==='haut',fort=haut!==!!I.inv,amp=mtNxAmpPlus(I.amp,f==='légère'?-1:f==='forte'?1:0);
  if(I.type==='neutre'||I.type==='fed_evt')return {v:'neutre',amp:I.amp,conf:'haute',fort:fort};
  if(I.amp==='faible'&&f==='légère')return {v:'neutre',amp:'faible',conf:'haute',fort:fort};
  if(I.type==='activite'){var v=mtNxPenche(R,fort,f);return {v:v,amp:amp,conf:'moyenne',pen:!!(R&&R.k)&&v!=='double',fort:fort}}
  return {v:I.amp==='faible'&&f!=='forte'?'neutre':haut?'defavorable':'favorable',amp:amp,conf:'haute',fort:fort};
}
// Ce qu'un chiffre d'activité fait d'habitude quand le contexte de la Fed a tranché (sa clé : contexte, fort / faible, verdict).
var MT_NX_PEN={
  'inflation+d':'D’habitude, quand la Fed penche vers une hausse de taux, un chiffre fort fait craindre des taux plus hauts : les rendements montent et le Nasdaq recule.',
  'inflation-f':'D’habitude, quand la Fed penche vers une hausse de taux, un chiffre faible éloigne cette hausse : les rendements baissent et le Nasdaq monte, tant que le chiffre ne s’effondre pas.',
  'croissance+f':'D’habitude, quand le marché attend une baisse de taux, un chiffre solide rassure sur la croissance sans la remettre en cause : plutôt un soutien pour le Nasdaq.',
  'croissance-d':'D’habitude, quand le marché attend déjà une baisse de taux, un chiffre très faible fait craindre un ralentissement : le Nasdaq recule même si les rendements baissent.',
  'equilibre+d':'D’habitude, quand le marché attend un statu quo, un chiffre bien plus fort que prévu fait craindre une Fed ferme plus longtemps : les rendements montent et le Nasdaq recule.'};
// Le texte de la réaction habituelle d'un chiffre, du côté où il sort (haut / bas), d'accord avec son verdict.
function mtNxTexteChiffre(I,sens,v,R){
  var base=sens==='haut'?I.tH:I.tB;
  if(I.type!=='activite'||v==='double'||v==='neutre'||!R||!R.k)return base;
  return MT_NX_PEN[R.k+((sens==='haut')!==!!I.inv?'+':'-')+(v==='defavorable'?'d':'f')]||base;
}
// Avant le chiffre : les deux scénarios (au-dessus / en dessous des attentes), selon le type et le contexte de la Fed.
function mtNxScenarios(I,R){
  if(!I||I.type==='neutre'||I.type==='fed_evt'||(I.amp==='faible'&&I.type!=='activite'))return null;
  var act=I.type==='activite',vh=act?mtNxPenche(R,!I.inv,'nette'):'defavorable',vb=act?mtNxPenche(R,!!I.inv,'nette'):'favorable',sel=act&&R&&R.k?' · selon le contexte de la Fed':'';
  return [{t:(I.inv?'S’il sort plus haut que prévu':'S’il sort au-dessus des attentes')+sel,v:vh,x:mtNxTexteChiffre(I,'haut',vh,R)},
    {t:(I.inv?'S’il sort plus bas que prévu':'S’il sort en dessous des attentes')+sel,v:vb,x:mtNxTexteChiffre(I,'bas',vb,R)}];
}

/* ══════════ Le ton : l'anglais seul, ses négations, son « mais », ses conditions ══════════
   Portée d'une négation (mtNxPortee) : la proposition avant le signal (12 mots), coupée à la ponctuation, aux conjonctions et aux
   verbes qui présupposent le fait (« warned of »). Les négations s'y comptent (mtNxNegs) : impair, le sens change (« haven't seen
   enough progress to back another cut ») ; pair, il reste (« no reason not to cut », « can't rule out a hike »). Après le signal
   quand il est sujet (« hikes are off the table » : mtNxNegsApres). « lack of », « insufficient » : jusqu'à un « to ». Après un
   « mais », poids double ; un frein sans signal (« but the bar is high ») renverse ce qui précède. */
var MT_NX_NEG_S="not|no|never|nowhere|nor|neither|none|nobody|nothing|without|(?:do|does|did|wo|would|should|ca|could|must|is|are|was|were|have|has|had|need)n'?t|cannot|hardly|barely|scarcely|against|den(?:y|ies|ied|ying)|reject(?:s|ed|ing)?|refus(?:e|es|ed|ing)|declin(?:e|es|ed|ing) to|fail(?:s|ed|ing)? to|too (?!(?:long|slow|slowly|late)\\b)\\w+ to|oppos(?:e|es|ed|ing)|difficult|hard(?! landing| data)|reluctant|hesitan(?:t|cy)|hesitat(?:e|es|ed|ing|ion)|uneasy|uncomfortable|premature|limited|bar (?:for|to)|skeptical|sceptical|wary|resist(?:s|ed|ing)?|unlikely|unwise|unnecessary|unwarranted|unjustified|unreasonable|inappropriate|impossible|doubt(?:s|ed|ful|ing)?|objections?|rul(?:e|es|ed|ing) out|exclud(?:e|es|ed|ing)|object(?:s|ed|ing)? to|discourag(?:e|es|ed|ing)|balk(?:s|ed|ing)? at|push(?:es|ed|ing)? back (?:on|against)|frown(?:s|ed)? on|dismiss(?:es|ed|ing)?|off the table|out of the question|far from|rather than|instead of|less (?:likely|inclined|willing|keen|eager|convinced)"
  // Ce qui rabaisse son objet (« pours cold water on », « dampens », « plays down »), le dit excessif (« overstates », « overdone »,
  // « getting ahead of themselves »), le repousse (« take time », « take longer ») ou l'a évité (« averting default » ; pas « to avoid »).
  +"|(?:pour(?:s|ed|ing)?|throw(?:s|n|ing)?|threw) cold water on|dous(?:e|es|ed|ing)|dampen(?:s|ed|ing)?|downplay(?:s|ed|ing)?|(?:play|talk|tamp)(?:s|ed|ing)? down|temper(?:s|ed|ing)?|rein(?:s|ed|ing)? in|dash(?:es|ed|ing)?|deflat(?:e|es|ed|ing)|squash(?:es|ed|ing)?|shoot(?:s|ing)? down|shot down|cast(?:s|ing)? doubt (?:on|over)"
  +"|overestimat(?:e|es|ed|ing)|overstat(?:e|es|ed|ing)|exaggerat(?:e|es|ed|ing)|overplay(?:s|ed|ing)?|overdone|overblown|overhyped|over-?priced|over-?optimistic|(?:too|overly|excessively|unduly) (?:optimistic|aggressive|hopeful|eager|bullish|complacent|sanguine)|misplaced|unrealistic|unfounded|wishful|elusive|slim|a long shot|far[- ]off|jump(?:s|ed|ing)? the gun|carried away"
  +"|(?:get|gets|getting|got|gotten|run|runs|running|ran|race|races|racing|raced|move|moves|moving|moved|went|go|goes|going|gone|is|are|was|were|be|been) (?:too far |well |way )?ahead of (?:themselves|itself|ourselves|the data|the fed|fundamentals)"
  +"|(?:caution|warn)(?:s|ed|ing)? against|take (?:some |more )?time|tak(?:es|ing) (?:some |more )?time|took (?:some |more )?time|tak(?:e|es|ing) longer|took longer|(?:some|a long) (?:time|way|ways) (?:off|away)|a ways off"
  +"|(?<!\\b(?:to|must|should|would|could|will|can|may|might)\\s)(?:avert|avoid|dodge|sidestep|forestall)|avert(?:s|ed|ing)|avoid(?:s|ed|ing)|dodg(?:es|ed|ing)|sidestep(?:s|ped|ping)|forestall(?:s|ed|ing)|(?:staves|staved|staving|heads|headed|heading|wards|warded|warding) off|(?:bounc(?:e|es|ed|ing)|rebound(?:s|ed|ing)?|recover(?:s|ed|ing)?|recoup(?:s|ed|ing)?|emerg(?:e|es|ed|ing)|snap(?:s|ped|ping)? back|claw(?:s|ed|ing)? back)(?: back)? from";
var MT_NX_NEG=new RegExp('\\b(?:'+MT_NX_NEG_S+')\\b','i'),MT_NX_NEG_G=new RegExp(MT_NX_NEG.source,'gi'),MT_NX_NEG_P=new RegExp(MT_NX_NEG.source+'\\s','gi'),MT_NX_NEG1=new RegExp('^(?:'+MT_NX_NEG_S+')$','i');
// Ce qui ne nie rien (« wouldn't be surprised » = je m'y attends) ; ce qui nie un nom seulement.
var MT_NX_NEG0=/\b(?:not only|not just|not merely|whether or not|if not|no matter|not least|no surprise|no wonder|(?:(?:would|will|should|could|do|does|did|wo|is|are|was|were)n'?t|(?:would |will |am |is |are |'m |'d )?not|never) (?:be )?surprised)\b/gi;
var MT_NX_NEGNP=/\b(?:lack(?:s|ed|ing)? of|absence of|insufficient|little|scant)\b/gi;
var MT_NX_CONTRASTE=/\b(?:but|however|although|though|even as)\b|,\s*(?:while|yet)\b/i;
var MT_NX_COND=/\b(?:if|unless)\b(?! at all\b| any\b)/i;
var MT_NX_BORNE=/[:;,!?]|\s[-–—]\s|\b(?:but|however|although|though|while|whereas|because|if|unless|when|whenever|once|after|before|until|amid|despite|following|and|so|which|who|as(?! (?:a|an|the|expected|anticipated|forecast|planned|scheduled|well|soon|long|much|many|far|fast|quickly|high|low|early|late|part|such|of|to|for|per|usual|likely|needed|appropriate|necessary|warranted)\b)|warn(?:s|ed|ing)? (?:of|about)|comment(?:s|ed|ing)? on|(?:say|says|said|saying) (?:about|on)|confirm(?:s|ed|ing)?|respond(?:s|ed|ing)? to|react(?:s|ed|ing)? to|blam(?:e|es|ed|ing)|condemn(?:s|ed|ing)?|involvement in|responsibility for|role in)\b/gi;
// La proposition avant le signal (« neither … nor » : la portée repart du « nor »).
function mtNxPortee(s,i){var a=String(s||'').slice(0,i),m,j=0;MT_NX_BORNE.lastIndex=0;while((m=MT_NX_BORNE.exec(a)))j=m.index+m[0].length;a=a.slice(j);
  var k=a.search(/\bnor\b/i);if(k>0)a=a.slice(k);return a.split(/\s+/).filter(Boolean).slice(-12).join(' ')}
// Le dernier bord avant i (« before » : ce qui suit est repoussé).
function mtNxBorneAv(s,i){var a=String(s||'').slice(0,i),m,k=null;MT_NX_BORNE.lastIndex=0;while((m=MT_NX_BORNE.exec(a)))k={0:m[0],index:m.index};return k}
/* Un signal repoussé : après « before », quand la proposition d'avant attend ou exige (« Patience is warranted before any further
   easing », « want to see more progress before backing another cut ») ; une condition exigeante qui le suit (« would support
   easing only if inflation shows a decisive turn lower ») est une barre, pas une ouverture ; revenir sur des propos (« walks
   back remarks that had fueled bets on a December cut ») renverse ce que disait la relative ; rejeter une menace (« dismisses
   Trump's ultimatum ») ne l'écarte pas. */
var MT_NX_DIFFERE=/\b(?:wait\w*|patien\w*|paus\w*|hold\w*|time|more (?:data|evidence|progress|confidence|information|clarity)|further (?:data|evidence|progress)|need\w*|want\w*|requir\w*|must|should|prefer\w*|cautio\w*|careful\w*|confiden\w*|warrant\w*|prudent|sensible|wise|appropriate)\b/i,
  MT_NX_BARRE=/^[^.;:]{0,25}?\b(?:only (?:if|when|once|after|in the event)|not unless|unless and until)\b[^.;:,]*/i,
  MT_NX_RETRAIT=/\b(?:walk(?:s|ed|ing)? back|retract(?:s|ed|ing)?|backtrack(?:s|ed|ing)?(?: on| from)?|disavow(?:s|ed|ing)?|distanc(?:e|es|ed|ing) (?:\w+ )?from|row(?:s|ed|ing)? back(?: on)?|ton(?:e|es|ed|ing) down|soften(?:s|ed|ing)?|clarif(?:y|ies|ied|ying))\s+(?:(?:his|her|their|its|the|earlier|recent|previous|prior|some|those|these|a|an|own)\s+)*(?:remarks?|comments?|statements?|views?|claims?|reports?|signals?|guidance|words|stance|position|message|suggestions?|speculation|talk)\s+(?:that|which)\b[^.;:]*$/i,
  MT_NX_REJET=/\b(?:reject\w*|dismiss\w*|def(?:y|ies|ied|ying)|shrug\w* off|brush\w* (?:off|aside)|scoff\w* at|ignor\w*|snub\w*|rebuff\w*|spurn\w*)\b/gi,MT_NX_MENACE=/^(?:threat|ultimatum|warning|demand)/i;
function mtNxNegs(f){f=String(f||'').replace(MT_NX_NEG0,' ');var n=0,m;MT_NX_NEG_G.lastIndex=0;while(MT_NX_NEG_G.exec(f))n++;
  MT_NX_NEGNP.lastIndex=0;while((m=MT_NX_NEGNP.exec(f))){var r=f.slice(m.index+m[0].length);if(/\bto\b/i.test(r)||r.split(/\s+/).filter(Boolean).length<=2||/^\s*(?:more\s+)?(?:room|scope|space|need|appetite|urgency|reason|justification|case|chance|hope|evidence|sign)\b/i.test(r))n++}
  return n}
// Après le signal, quand il est le sujet (« … are off the table », « … isn't needed ») ; « not enough » n'y nie rien.
var MT_NX_AUX=/^(?:(?:in|at|for|of|this|next|by|on|until|so|over|from|to|during)\s+(?:(?!(?:is|are|was|were|will|would|could|may|might|should|can|not)\b)\S+\s+){0,4}?)*(?:unlikely|inappropriate|unwarranted|unnecessary|unjustified|premature|(?:is|are|was|were|wo|would|could|should|ca|has|have|do|does|did)n'?t|is|are|was|were|be|been|will|would|could|may|might|should|can|cannot|not|no longer|never|remains?|seems?|looks?|appears?|stays?|has|have|do|does|did)\b/i;
// « … has weakened », « hopes fade » : la chance d'une chose qui recule (avec un nom de probabilité avant ou juste après le signal).
var MT_NX_PROBA=/\b(?:case|odds|chances?|hopes?|bets?|expectations?|likelihood|probability|prospects?|pricing|momentum|support|calls?)\b/i,
  MT_NX_DECLIN=/^(?:(?:hopes?|bets?|odds|chances?|expectations?|prospects?|case|calls?|momentum|pricing|support)\s+)?(?:(?:has|have|had|is|are|was|were)\s+(?:been\s+)?)?(?:further\s+)?(?:weaken\w*|fad(?:e|es|ed|ing)|diminish\w*|reced\w*|erod\w*|evaporat\w*|dwindl\w*|dimm?(?:s|ed|ing)?|wan(?:e|es|ed|ing)|shr[iau]nk\w*|fall(?:s|en|ing)?|fell|drop(?:s|ped|ping)?|declin\w*|slip(?:s|ped)?|cool(?:s|ed|ing)|tumbl\w*|slump\w*|collaps\w*)\b/i;
function mtNxNegsApres(ap){ap=String(ap||'').replace(/^(?:(?:expectations?|hopes?|bets?|pricing|odds|chances?|optimism|speculation|talk|talks|calls?|forecasts?|projections?|wagers?|deals?|negotiations?|agreements?|accords?|plans?|process|summit|treaty|pact|framework|bill|package|truce|ceasefire)\s+)+/i,'');
  // « take a December rate cut off the table » : retiré de la table, juste après le signal (8 novembre 2026).
  if(/^\s*(?:off the table|off the agenda)\b/i.test(ap))return 1;var m=MT_NX_AUX.exec(ap);return m?mtNxNegs(ap.slice(m.index).replace(/\b(?:not|n't)\s+(?:\w+\s+)?enough\b/gi,' '))+(/\b(?:temporary|short-lived|time-limited)\b/i.test(ap.slice(m.index))?1:0):0}
/* Les verbes qui renversent le sens : lever ou reculer (« lifts ban », « backs away from threat of tariffs »), comptés en remontant
   depuis le signal à travers les mots transparents (« pledge to », « threat of ») — deux reculs s'annulent (« backs away from pledge
   to halt strikes ») ; un passif après (« tariffs won't be lifted ») ; un échec (« talks collapse »). Seuls les signaux de
   MT_NX_LEVE_OBJ ; LEVE_STOP coupe la remontée. Négations et renversements se comptent ensemble. */
var MT_NX_LEVE_S="refrain(?:s|ed|ing)? from|block(?:s|ed|ing)?|(?:bar(?:s|red|ring)?|ban(?:s|ned|ning)?|prohibit(?:s|ed|ing)?|forbid(?:s|ding)?|forbade) (?:[\\w-]+ ){1,3}from|stop(?:s|ped|ping)?|halt(?:s|ed|ing)?|end(?:s|ed|ing)?|lift(?:s|ed|ing)?|eas(?:e|es|ed|ing)|loosen(?:s|ed|ing)?|relax(?:es|ed|ing)?|scrap(?:s|ped|ping)?|remov(?:e|es|ed|ing)|suspend(?:s|ed|ing)?|rescind(?:s|ed|ing)?|roll(?:s|ed|ing)? back|withdr(?:aw|aws|awn|awing|ew)|cancel(?:s|led|ed|ling)?|slow(?:s|ed|ing)?|taper(?:s|ed|ing)?|hold(?:s|ing)? off(?: on)?|put(?:s|ting)? off(?: on)?|delay(?:s|ed|ing)?|postpon(?:e|es|ed|ing)|paus(?:e|es|ed|ing)|drop(?:s|ped|ping)?|collaps(?:e|es|ed)|breakdown|failure|failed"
  +"|(?:reprieve|relief|exemptions?|exclusions?|waivers?|suspension|rollback|reduction|removal|lifting|easing|halt|pause|delay)s? (?:on|from|of|in)|revers(?:e|es|ed|ing) course on|backtrack(?:s|ed|ing)? on|pull(?:s|ed|ing)? out(?: of)?|walk(?:s|ed|ing)? (?:away|out)(?: (?:from|of|on))?|quit(?:s|ting)?|break(?:s|ing)? off|broke off|call(?:s|ed|ing)? off|terminat(?:e|es|ed|ing)|back(?:s|ed|ing)? (?:away|off|down)(?: (?:from|on))?|walk(?:s|ed|ing)? back(?: (?:from|on))?|soften(?:s|ed|ing)?|tone(?:s|d)? down|abandon(?:s|ed|ing)?|shelv(?:e|es|ed|ing)|retract(?:s|ed|ing)?|revers(?:e|es|ed|ing)|climb(?:s|ed|ing)? down(?: (?:from|on))?|step(?:s|ped|ping)? back(?: from)?|pull(?:s|ed|ing)? back(?: (?:from|on))?|retreat(?:s|ed|ing)? (?:from|on)|reneg(?:e|es|ed|ing) on|u-turn(?:s|ed)? on|ditch(?:es|ed|ing)?|revok(?:e|es|ed|ing)|overturn(?:s|ed|ing)?|(?:dial|scale)(?:s|d)? back|unwind(?:s|ing)?|unwound|wind(?:s|ing)? down|wound down|exit(?:s|ed|ing)?";
var MT_NX_LEVE=new RegExp('\\b(?:'+MT_NX_LEVE_S+')\\b','i'),MT_NX_LEVE_FIN=new RegExp('(?:^|\\s)(?:'+MT_NX_LEVE_S+')$','i');
var MT_NX_LEVE_STOP=/^(?:as|after|amid|on|despite|following|ahead|while|allow\w*|let|lets|letting|means?|meant|make|makes|making|made|give\w*|open\w*|pave\w*|leaves?|leaving|keep\w*|kept|require\w*|need\w*|prompt\w*|spur\w*|fuel\w*|spark\w*|trigger\w*|support\w*|justif\w*|warrant\w*|bring\w*|brought|boost\w*|rais\w*|push\w*|driv\w*|drove|add|adds|added|adding|see|sees|seen|seeing|saw|expect\w*|signal\w*|suggest\w*|point\w*|argu\w*|call\w*|clear\w*|may|might|could|would|will|should|can|must|is|are|was|were|be|been|being)$/i;
var MT_NX_LEVE_OBJ=/\b(?:strikes?|attacks?|airstrikes?|missiles?|bombing|shelling|offensive|war|fighting|restrict\w*|curbs?|controls?|bans?|embargo(?:es)?|blockade|sanctions?|tariffs?|duties|levies|rules?|tighten\w*|qt|runoff|hikes?|hiking|cuts?|cutting|easing|ceasefire|truce|talks|negotiations?|deal|agreement|peace|pause|stimulus|retaliat\w*|antitrust|probes?|investigations?|lawsuits?|charges|fines?|exempt\w*|exclusions?|waivers?|relief|output|production|threat(?:s|en|ens|ened|ening)?|warnings?|ultimatums?|closures?|licen[cs]ing|requirements?|purchases?|purchasing|buying|imports?|exports?|shipments?|sales|orders|deliveries|supplies|flows?|transits?|traffic|operations)\b/i;
var MT_NX_TRANSP=/^(?:a|an|the|its|their|his|her|our|this|these|those|all|some|any|new|fresh|further|additional|more|existing|current|planned|proposed|latest|recent|earlier|threatened|announced|sweeping|retaliatory|reciprocal|to|of|pledges?|promises?|plans?|threats?|vows?|commitments?|offers?|proposals?|decisions?|moves?|bids?|efforts?|attempts?|demands?|requests?|reports?|claims?|orders?|\$?[\d.,]+%?[kmbt]?|\d+-\w+)$/i;
function mtNxLeves(f){var w=String(f||'').split(/\s+/).filter(Boolean),n=0,inc=0,i=w.length,m;
  while(i>0){if((m=MT_NX_LEVE_FIN.exec(w.slice(0,i).join(' ')))){n++;inc=0;i-=m[0].trim().split(/\s+/).length;continue}
    var x=w[i-1];if(MT_NX_LEVE_STOP.test(x)||MT_NX_NEG1.test(x)||!MT_NX_TRANSP.test(x)&&++inc>(n?1:2))break;i--}
  return n}
var MT_NX_APAIS=/\b(?:talks|negotiations?|truce|ceasefire|deal|agreement|accord|peace|pause)\b/i;
var MT_NX_ECHEC=/^(?:[\w'’%-]+\s+){0,5}?(?:collaps\w*|break(?:s|ing)? down|broke(?:n)? down|fail(?:s|ed|ing)?|stall(?:s|ed|ing)?|fall(?:s|ing)? apart|fell apart|falter\w*|crumbl\w*|expir(?:e|es|ed|ing)|unravel\w*|derail\w*|(?:is|are|was|were) (?:over|off|dead)|(?:(?:is|are|was|were|been|remains?|stays?|now|left|put|puts|putting|placed)\s+)?(?:on hold|on ice|in limbo|in jeopardy|in doubt|in tatters|in disarray|deadlocked|at an impasse|at a standstill|on the brink(?: of collapse)?|at risk|frozen|stalled|suspended|shelved|off the table)|hit(?:s|ting)? (?:an? )?(?:impasse|snag|roadblock|wall|stalemate|deadlock|dead end)|reach(?:es|ed)? (?:an? )?(?:impasse|stalemate|deadlock|dead end)|grind(?:s|ing)? to a halt|ground to a halt|go(?:es|ing)? nowhere|went nowhere|end(?:s|ed)?$|end(?:s|ed)? (?:without|with no|in) (?:a |an )?(?:deal|agreement|accord|breakthrough|progress|stalemate|deadlock|failure))(?![\w'’])/i;
var MT_NX_PASSIF=/^(?:[\w'’%-]+\s+){0,3}?(?:(?:is|are|was|were|has been|have been|had been|to be|will be|would be|being|be|been|(?:(?:is|are|was|were|has|have|had|wo|would)n'?t|(?:will|would|is|are|has|have|had) not)(?: be| been)?)\s+)?(?:lifted|eased|scrapped|removed|suspended|halted|ended|rescinded|rolled back|withdrawn|cancell?ed|paused|loosened|relaxed|dropped|delayed|postponed|revoked|reversed|abandoned|shelved|softened|retracted|overturned)(?=$|\s+(?:for|until|by|indefinitely|pending|temporarily|in|on|over|following|from)\b)/i;
// Le frein qui suit un « mais » sans signal du lexique : « but the bar is high », « but it's too early to commit ».
var MT_NX_FREIN=/\b(?:(?:the )?bar\b[^.;:,]{0,25}?\b(?:high|higher|elevated|raised)|high bar|not (?:there|ready) yet|not yet (?:there|ready)|(?:too|very|still) (?:early|soon) to (?:commit|say|tell|know|call|judge|decide|declare)|premature|early days|not (?:a )?(?:done deal|given|certainty|certain|guaranteed|assured|imminent|foregone conclusion)|need (?:to see )?(?:more|further) (?:data|evidence|progress|information|confidence)|wants? to see more|depends? on (?:the )?data|data[- ]dependent|(?:remain|stay|be|being) (?:cautious|patient|vigilant|careful)|wait and see|remains? to be seen|no (?:rush|hurry)|not in a (?:rush|hurry)|in no (?:rush|hurry)|unlikely|uncertain|hard to say|we(?:'ll| will) see|not (?:yet )?convinced)\b/i;
// Un signal faible (garder les taux, attendre) cède devant un signal net sur les taux ; l'axe (hausse, baisse) choisit le texte.
var MT_NX_FAIBLE=/\b(?:no change|patien(?:t|ce)|wait(?:s|ed|ing)?|cautio(?:us|n)|careful(?:ly)?|hold(?:s|ing)?|held|keep(?:s|ing)?|kept|leav(?:e|es|ing)|left|paus(?:e|es|ed|ing)|skip(?:s|ped|ping)?|steady|unchanged|stand(?:s|ing)? pat|wait-and-see)\b/i;
var MT_NX_AXE_H=/\b(?:hik(?:e|es|ed|ing)|tighten\w*|(?:rate|rates) (?:increase|rise)s?|(?:increase|rise)s? in (?:the )?(?:fed funds |interest |policy |benchmark )?(?:rates?|target range)|(?:rais|lift|increas)\w* (?:the )?(?:(?:fed funds|interest|policy|benchmark|key) )?(?:rates?|target range)|higher (?:interest |policy )?rates|(?:another|further|more|additional|one more) (?:rate )?(?:increase|rise)s?|rates? (?:higher|up))\b/i;
var MT_NX_AXE_B=/\b(?:cuts?|cutting|easing|eas(?:e|es|ed)|reductions?|decreases?|(?:lower\w*|reduc\w*|trim\w*|slash\w*) (?:the )?(?:(?:fed funds|interest|policy|benchmark|key) )?(?:rates?|target range)|lower (?:interest |policy )?rates|accommodat\w*|dovish)\b/i;
// Les correspondances d'une liste de motifs dans un texte : [{i, n (longueur)}], une par motif.
function mtNxCorr(L,txt){var o=[];if(!txt)return o;L.forEach(function(re){var m=re.exec(txt);if(m)o.push({i:m.index,n:m[0].length})});return o}
// Les mots juste après un signal (six au plus), coupés à la ponctuation et à la proposition suivante (« after », « as »…).
function mtNxApres(txt,j,n){var a=txt.slice(j),c=a.search(/[.,;:!?]|\s(?:after|as|but|while|despite|amid|before|when|since|because|though|although|even|if|unless|so|until)\b/i);if(c>=0)a=a.slice(0,c);return a.split(/\s+/).filter(Boolean).slice(0,n||6).join(' ')}
/* Le ton d'un thème : {p, n (pondérés), neg, inv (renversement), leve, echec, renie (deux reculs), frein, faible, debat, axe,
   contraste, cond, zones (ce qui a été lu)}. De deux signaux qui se chevauchent, le plus long l'emporte. */
// Un mouvement de prix (le marché, un poids lourd) se lit dans la proposition principale quand elle a un signal : « Meta shares
// slump as spending forecast jumps », « Tech stocks rebound after sell-off » (sauf un « mais », qui garde sa lecture).
var MT_NX_SUB=/\s(?:as|after|amid|following|despite|on|ahead of)\s/i;
function mtNxTon(T,txt){var s=String(txt||''),k;
  if(T&&/^(?:marche|lourds|petrole|dollar|taux)$/.test(T.k)&&!MT_NX_CONTRASTE.test(s)&&(k=MT_NX_SUB.exec(s))&&k.index>8){var c=mtNxTon1(T,s.slice(0,k.index));if(c.p!==c.n)return c}
  return mtNxTon1(T,s)}
// Ce qui empêche une lecture « sûre » quand le moteur ne l'a pas lu (« less than one cut », « could », une question).
var MT_NX_RISQUE=/\?|\b(?:less|fewer|than|only|just|merely|enough|rather|instead|unless|whether|could|may|might|risks?|threat\w*|warn\w*|fears?|concern\w*|worr\w*|weaken\w*|fad(?:e|es|ed|ing)|diminish\w*|reced\w*|erod\w*|evaporat\w*|dwindl\w*|wan(?:e|es|ed|ing)|case for|odds|hopes?|bets?|chances?)\b/i;
// « I'd be surprised if we cut » nie la proposition. Un signal dans une condition (« … until inflation cools ») ne compte que s'il
// est seul ; un signal débattu (« divided over a December cut ») compte des deux côtés.
var MT_NX_SURPRIS=/\b(?:be|been) (?:surprised|shocked|astonished) (?:if|to see|that)\b[^,;:]*$|\b(?:would|will) be a surprise (?:if|to see)\b[^,;:]*$/i;
var MT_NX_SI=/\b(?:if|unless|until|once|provided|as long as|in case|wait(?:s|ed|ing)? for)\b/i,MT_NX_DEBAT=/\b(?:divided|split|at odds|disagree\w*|debat\w*|differ(?:ed|ing)?|torn) (?:over|on|about|whether|as to)\b/i;
function mtNxTon1(T,txt){
  var R={p:0,n:0,neg:'',inv:'',leve:false,echec:false,renie:'',frein:'',barre:'',faible:false,debat:false,axe:'',contraste:false,cond:false,zones:[]};txt=String(txt||'');if(!txt||!T)return R;
  var k=MT_NX_CONTRASTE.exec(txt),parts=k&&k.index>8?[txt.slice(0,k.index),txt.slice(k.index)]:[txt],S=[0,0,0,0,0,0],X=[0,0],net=[],cnt=[];
  R.contraste=parts.length>1;R.cond=MT_NX_COND.test(txt);
  // Deux signaux qui se chevauchent : le plus long l'emporte (de l'autre sens : « cut as not appropriate » sur « December cut » ;
  // du même sens, il ne compte qu'une fois).
  var garde=function(L,A){return L.filter(function(x){return !L.concat(A).some(function(y){return y!==x&&y.i<x.i+x.n&&x.i<y.i+y.n&&(y.n>x.n||y.n===x.n&&L.indexOf(y)>=0&&(y.i<x.i||y.i===x.i&&L.indexOf(y)<L.indexOf(x)))})})};
  parts.forEach(function(seg,si){
    var w=si?2:1,o0=si?k.index:0,P0=mtNxCorr(T.pR,seg),N0=mtNxCorr(T.nR,seg),P=garde(P0,N0),N=garde(N0,P0),d=0,c=0;
    var lire=function(L,signe){L.forEach(function(x){
      // « should not wait too long to cut », « far too slow in lowering rates » : la baisse est voulue ; une négation qui porte sur
      // le retard (« not … too long ») ne la renverse pas.
      var m=seg.substr(x.i,x.n),f=mtNxPortee(seg,x.i).replace(/^.*?\b(?=too (?:long|slow|slowly|late)\b)/i,''),ap=mtNxApres(seg,x.i+x.n),z=P0.concat(N0).filter(function(y){return y.i>=x.i+x.n}).sort(function(a,b){return a.i-b.i})[0],av0=seg.slice(0,x.i),phx='',
        nN=mtNxNegs(T.k==='geo'&&MT_NX_MENACE.test(m)?f.replace(MT_NX_REJET,' '):f)+(/\b(?:that|which|who)\s+$/i.test(av0)?0:mtNxNegsApres(mtNxApres(seg.slice(0,z?z.i:seg.length),x.i+x.n,12))),nL=0,e=null,ec=false;
      if(/\btoo (?!(?:long|slow|slowly|late)$)\w+$/i.test(f)&&/^to\b/i.test(m))nN++;
      if(/^(?:too (?:many|much|few|little)|priced in too)\b|\btoo (?:quickly|fast|soon|early|much|aggressively|far|slowly|late|little)$/i.test(m))nN=0;
      // « urges firms to avoid purchases », « to prevent a recession » : hors de la Fed, éviter nie ce qui suit.
      if(T.k!=='fed'&&/\b(?:to|must|should)\s+(?:avoid|avert|prevent|stave off|head off|ward off)\b/i.test(f))nN++;
      if(MT_NX_DECLIN.test(ap)&&(MT_NX_PROBA.test(f)||/^(?:hopes?|bets?|odds|chances?|expectations?|prospects?)\b/i.test(ap)))nN++;
      if(MT_NX_SURPRIS.test(seg.slice(0,x.i))&&!/(?:n't|not|never) be (?:surprised|shocked|astonished)[^,;:]*$/i.test(seg.slice(0,x.i)))nN++;
      // Une négation qui gouverne un signal plus proche, suivi d'une préposition (« avoid default with a deal », « no deal on tariffs ») :
      // elle est à lui, pas au signal qui suit.
      var st=seg.slice(0,x.i).lastIndexOf(f),q,re=MT_NX_NEG_P;re.lastIndex=0;
      while(st>=0&&(q=re.exec(f)))if(P0.concat(N0).some(function(y){var a=st+q.index+q[0].length;return y!==x&&y.i>=a&&y.i<=a+12&&y.i+y.n<x.i&&/\b(?:on|about|over|regarding|at|from|in|for|with|between)\b/i.test(seg.slice(y.i+y.n,x.i))}))nN--;
      if(MT_NX_LEVE_OBJ.test(m)){
        if(!/\bto \d/.test(ap))nL=mtNxLeves(f);
        if(!nL&&(e=MT_NX_PASSIF.exec(ap)))nL=1;else e=null;
        var e2=!e&&(MT_NX_APAIS.test(m)||nL)?MT_NX_ECHEC.exec(ap):null;if(e2){ec=true;e=e2;R.echec=true}
        else if(MT_NX_APAIS.test(m)&&/\b(?:stalled|stalling|frozen|deadlocked|faltering|collapsed|collapsing|failed|failing|derailed|doomed|suspended|shelved|troubled)\s+(?:[\w-]+\s+){0,2}$/i.test(f)){ec=true;R.echec=true}}
      if(z&&N0.indexOf(z)>=0===(signe>0)&&z.i<=x.i+x.n+1+mtNxApres(seg,x.i+x.n,12).length&&MT_NX_AUX.test(seg.slice(x.i+x.n,z.i).trim()+' '))return;
      var bA=mtNxBorneAv(seg,x.i),cB=bA&&/^before$/i.test(bA[0])?mtNxPortee(seg,bA.index):'';if(cB&&MT_NX_DIFFERE.test(cB)&&mtNxNegs(cB)%2===0){nN++;phx=cB+' before '+f+' '+m}
      var bo=MT_NX_BARRE.exec(seg.slice(x.i+x.n)),nB=bo?1:0;if(bo){if(!R.barre)R.barre=(m+' '+bo[0].trim()).trim();R.cond=true}
      if(!nL&&MT_NX_RETRAIT.test(av0)){nN++;phx=(MT_NX_RETRAIT.exec(av0)||[''])[0]+' '+m}
      var inv=(nN+nB+nL+(ec?1:0))%2===1,s=inv?-signe:signe,ph=(phx||(f+' '+m+(e?' '+e[0]:''))).replace(/\s+/g,' ').trim(),h=MT_NX_AXE_H.test(m),b=MT_NX_AXE_B.test(m),av=seg.slice(0,x.i),cl=av.slice(Math.max(av.lastIndexOf(','),av.lastIndexOf(';'),av.lastIndexOf(':'))+1);
      if(inv){if(nN%2){if(!R.neg)R.neg=ph}else if(!nB&&!R.inv){R.inv=ph;R.leve=nL>0}if(signe>0)R.negP=true}
      else if(nL>1&&!R.renie)R.renie=ph;
      c++;R.zones.push([o0+x.i,x.n]);
      if(MT_NX_DEBAT.test(f)){R.debat=true;S[0]+=w;S[1]+=w;return}
      if(MT_NX_SI.test(cl)){S[s>0?4:5]+=w;return}
      if(MT_NX_FAIBLE.test(m)&&!h&&!b){S[s>0?2:3]+=w;return}
      S[s>0?0:1]+=w;d+=s*w;if(h!==b)X[h?0:1]+=w})};
    lire(P,1);lire(N,-1);net.push(d);cnt.push(c);
  });
  // Un frein sans signal après le « mais » (« … but the bar is high ») : ce qui précède se renverse.
  var fr=parts.length>1&&!cnt[1]&&net[0]?MT_NX_FREIN.exec(parts[1]):null;
  if(fr){R.frein=fr[0];S[net[0]>0?1:0]+=Math.abs(net[0])+1}
  // Ce qui suit le « mais » n'est pas lu (« Inflation remains elevated, but [ce que le lexique ignore] ») : un « mais » annonce d'ordinaire
  // l'inverse ; plutôt qu'un verdict peut-être à l'envers, le titre est dit à double tranchant et la lecture incertaine.
  else if(parts.length>1&&!cnt[1]&&net[0]&&parts[1].split(/\s+/).filter(Boolean).length>=4){R.inconnu=true;S[net[0]>0?1:0]+=Math.abs(net[0])}
  // Les signaux faibles cèdent devant un signal net sur les taux ; une condition ne compte que seule.
  var p=S[0],n=S[1];if(!X[0]&&!X[1]){p+=S[2];n+=S[3]}if(!p&&!n){p=S[4];n=S[5]}
  R.p=p;R.n=n;R.faible=!S[0]&&!S[1]&&!S[4]&&!S[5]&&!!(S[2]||S[3]);
  R.axe=X[0]>X[1]?'hausse':X[1]>X[0]?'baisse':'';
  return R;
}
// Les mots de contenu qu'aucun signal n'a lus (sans celui qui parle, son titre, les mots outils, les dates) : plus d'un, et le titre
// dit peut-être autre chose que ce que le moteur a lu.
var MT_NX_OUTIL=/^(?:the|a|an|of|for|to|in|on|at|by|with|from|as|is|are|was|were|be|been|being|will|would|could|should|can|may|might|must|has|have|had|do|does|did|this|that|these|those|it|its|we|i|our|us|he|she|they|their|his|her|me|my|and|or|so|than|then|there|here|very|also|just|now|today|tonight|years?|months?|weeks?|meetings?|next|last|soon|again|further|still|more|some|any|all|says?|said|sees?|seen|expects?|expected|thinks?|believes?|told|tells|adds?|added|notes?|noted|according|fed|fed's|fomc|chair|chairman|governor|president|vice|officials?|policymakers?|members?|rates?|interest|policy|monetary|bps|bp|basis|points?|quarter-point|half-point|january|february|march|april|june|july|august|september|october|november|december|sources?|reports?|cnbc|bloomberg|reuters|wsj|ft)$/i;
function mtNxReste(rs,A){rs=String(rs||'');var i=rs.indexOf(':');if(i>0&&i<60)rs=rs.slice(i+1);
  rs=rs.replace(/^\s*(?:the\s+)?(?:fed'?s|fed governor|fed president|fed chair(?:man)?|fomc member|ecb'?s|boe'?s|boj'?s)\s+[A-Z][\w'’-]+/,' ');
  var q=(A.qui||'').toLowerCase(),so=(A.soc||'').toLowerCase();
  return rs.split(/[^A-Za-z'’-]+/).map(function(x){return x.replace(/^['’-]+|['’-]+$/g,'')}).filter(function(x){var l=x.toLowerCase();return x.length>=3&&!MT_NX_OUTIL.test(x)&&l!==q&&!(so&&so.indexOf(l)>=0)}).length}
// Le début d'un titre, là où la source nomme qui parle : avant les deux-points, sinon les deux premiers mots.
function mtNxSource(t){t=String(t||'');var i=t.indexOf(':');return i>0&&i<90?t.slice(0,i):t.split(' ').slice(0,2).join(' ')}
var MT_NX_AILLEURS=mtNxRe('china|chinese|beijing|eu|european|europe|canad@|mexic@|japan@|india@|brazil@|uk|britain|british|german@|france|french|korea@|vietnam@|taiwan@|australi@|swiss|switzerland|turkey|turkish|russia@|indonesia@|south africa@|argentin@|ukrain@|israel@|iran@|saudi@|uae|emirat@|qatar@|thai@|thailand|malaysi@|philippin@|singapor@|ital@|spain|spanish|netherlands|dutch|swed@|norw@|denmark|danish|finland|finnish|poland|polish|belgi@|austria@|ireland|irish|new zealand|pakistan@|bangladesh@|cambodia@|egypt@|nigeria@|colombia@|chile@|peru@|venezuela@|eurozone|euro zone|euro area|ecb|boe|boj|pboc|snb|rba|rbnz|bundesbank|bank of (?:england|japan|canada|korea)|tokyo|delhi|ottawa|brussels|seoul|kyiv|moscow|kremlin|riyadh|chine|chinois@|japon@|allemagne|allemand@|britanni@|royaume-uni|europ[ée]en@|zone euro|canadien@|mexicain@|indien@|br[ée]sil@|russe@|russie');
var MT_NX_GRANDES=mtNxRe('china|chinese|beijing|eu|european|europe|euro ?zone|euro area|german@|germany|japan@|uk|britain|british|france|french|ital@|canad@|chine|chinois@|japon@|allemagne|allemand@|europ[ée]en@|zone euro|royaume-uni|britanni@');
var MT_NX_AVIS=mtNxRe("sees|expects?|forecasts?|predicts?|projects?|says|said|estimates?|on fed|fms|survey|anticipe@?|pr[ée]voit|s\'attend@?|estime@?|selon");
/* Qui impose les droits de douane : un pays étranger en tête du titre, sujet d'un verbe actif (« EU slaps tariffs on Chinese EVs »,
   « Mexico raises tariffs on Chinese imports »). Sinon (« Tariffs on Indian goods doubled to 50% », « Brazilian goods hit with 50%
   tariff », « Canadian imports to face 35% duty ») l'acteur est sous-entendu : sur un fil américain, ce sont les États-Unis. */
function mtNxActeurEtr(t){
  t=String(t||'').replace(/^(?:(?:breaking|report|reports|exclusive|sources?|update|urgent|alert|flash|ft|wsj|bloomberg|reuters|cnbc|axios|politico|nikkei)\s*:\s*)+/i,'');
  var i=t.indexOf(':');if(i>0&&i<60&&MT_NX_AILLEURS.test(t.slice(0,i)))return true;
  var w=t.split(/\s+/),k=-1;for(var j=0;j<Math.min(4,w.length);j++)if(MT_NX_AILLEURS.test(w[j]))k=j;
  if(k<0||k>0&&/^(?:on|for|from|against|of|to|with|into)$/i.test(w[k-1]))return false;var x=w.slice(k+1,k+5).join(' ');
  return !/^(?:goods|imports?|exports?|products|steel|alumin(?:i)?um|cars?|autos?|vehicles|evs?|tariffs?|duties|levies|shipments|companies|firms|makers?|producers?|exporters?|manufacturers?|semiconductors?|chips?|pharma\w*|lumber|copper|wine|farm|agricultur\w*)\b/i.test(x)
    &&!/^(?:[\w'’-]+\s+){0,2}(?:hit|hits|faces?|facing|face|slapped|subject|targeted|spared|exempted|gets?|got|granted|receives?|received|wins?|won|secures?|secured|avoids?|avoided|escapes?|escaped|dodges?|dodged)\b/i.test(x);
}
function mtNxGrosMv(txt){var m=MT_NX_MV.exec(txt||'');return m?parseFloat(m[1].replace(',','.')):0}
/* Celui qui parle : le début du titre avant les deux-points (moins de 60 caractères), sans son titre (« Fed's Logan: » →
   Logan, « Fed Chair Powell: » → Powell et le président de la Fed, « Trump: » → Trump), ou « X says … ». */
var MT_NX_PREFIXE=/^(?:the\s+)?(?:(?:us|u\.s\.)\s+)?(?:fed'?s|fed chair(?:man|woman)?|fed vice chair(?: for supervision)?|fed governor|fed president|fomc member|wh sr\.? adviser|white house(?: press secretary)?|treasury sec(?:retary)?\.?|commerce sec(?:retary)?\.?|ecb'?s|boe'?s|boj'?s|snb'?s|boc'?s)\s+/i;
// Une institution plutôt qu'une personne (« FOMC Minutes: », « Fed Statement: ») : elle est nommée en français.
var MT_NX_INST=[[/^(?:the )?(?:fomc|fed|federal reserve)(?:'s)? minutes$/i,'Le compte rendu de la Fed'],[/^(?:the )?(?:fomc|fed|federal reserve)(?:'s)? statement$/i,'Le communiqué de la Fed'],
  [/^(?:the )?(?:fed(?:'s)? )?beige book$/i,'Le Livre beige de la Fed'],[/^(?:the )?(?:fomc|fed|federal reserve)(?:'s)? (?:dot plot|projections|sep)$/i,'Les projections de la Fed'],[/^(?:the )?(?:fomc|fed|federal reserve)$/i,'La Fed']];
function mtNxQui(t){
  t=String(t||'');var i=t.indexOf(':'),src='',pre='',m;
  if(i>0&&i<60){src=t.slice(0,i).trim();
    for(var j=0;j<MT_NX_INST.length;j++)if(MT_NX_INST[j][0].test(src))return {nom:MT_NX_INST[j][1],chair:false,fed:true};
    m=MT_NX_PREFIXE.exec(src);if(m){pre=m[0].trim();src=src.slice(m[0].length).trim()}}
  else if((m=MT_NX_PREFIXE.exec(t))&&/^[A-Z][\w'’-]+\s/.test(t.slice(m[0].length))){pre=m[0].trim();src=t.slice(m[0].length).split(/\s+/)[0]}
  else if((m=/^([A-Z][\w'’-]+(?: [A-Z][\w'’-]+)?) (?:says|said|warns|tells|sees|expects)\b/.exec(t)))src=m[1];
  if(!src||!/^[A-Z][\w.'’-]+(?: [A-Z][\w.'’-]+){0,2}$/.test(src))return null;
  return {nom:src,chair:/^fed chair/i.test(pre),fed:/^(?:fed|fomc)/i.test(pre)};
}
/* Les résultats d'entreprises lus dans le titre : « Nvidia Q3 Revenue $57.01B vs. Est. $54.92B », « EPS $2.87 v. Exp. $2.33 »,
   « AWS revenue $33.0B (est. $32.4B) », « Azure Growth 39% vs. Est. 37% », « revenue growth of 10-12%, below Est. of 14% »
   (une fourchette : son milieu). L'écart en % : sous la moitié du seuil (1 % pour le chiffre d'affaires, 2 % pour le bénéfice
   par action), en ligne ; légère sous le seuil, nette sous trois fois le seuil, forte au-delà ; une métrique en % (croissance,
   marge) se compte en points (en ligne sous 0,25, légère sous 1, nette sous 3). Avec plusieurs métriques, la prévision
   (guidance) l'emporte, puis le chiffre d'affaires ; deux sens opposés → à double tranchant. */
// Une prévision (« Sees Q4 Revenue $65.00B, Plus or Minus 2%, Est. $61.98B », « Guides FY EPS … ») compte comme la guidance.
var MT_NX_RES_M='((?:total )?(?:costs? and expenses|operating (?:expenses|costs)|opex|cost of (?:revenues?|sales|goods sold)|(?:total )?expenses|(?:net |operating )?loss(?:es)?(?: per share)?)|(?:sees?|guides?|forecasts?|expects?|projects?)[^$;:]{0,24}?(?:revenue|sales|eps|growth|margin|income)|(?:(?:gross|operating|net|ebitda) )?margins?(?: ex-credits| excl(?:uding|\\.)? credits)?|(?:revenue|sales)(?: growth| guidance)?|adj(?:usted)?\\.? eps|eps|deliveries|guidance|(?:operating|net) income|free cash flow|capex|bookings|backlog|subscribers|(?:paid )?(?:net )?(?:subscriber )?(?:adds|additions)|(?:daily |monthly )?active users|shipments|growth)',
  MT_NX_RES_N='(\\$?)(-?[\\d.,]+)\\s*([BMK%]?)(?:\\s*(?:-|–|to)\\s*\\$?([\\d.,]+)\\s*([BMK%]?))?',MT_NX_RES_E='\\$?(-?[\\d.,]+)\\s*([BMK%]?)(?:\\s*(?:-|–|to)\\s*\\$?([\\d.,]+)\\s*([BMK%]?))?',
  MT_NX_RES_X="(?:est\\.?|exp\\.?|expected|consensus|estimates?|expectations?|forecasts?|analysts'? (?:estimates?|forecasts?))";
var MT_NX_RES=[new RegExp(MT_NX_RES_M+'[^$\\d\\-;]{0,24}'+MT_NX_RES_N+'[^;$\\d]{0,14}?\\b(?:vs\\.?|versus|v\\.|below|under|short of|missing|misses|above|ahead of|beating|beats|topping|tops|exceeding|exceeds|compared (?:with|to))\\s*(?:the\\s+)?'+MT_NX_RES_X+'(?:\\s+of)?\\s*'+MT_NX_RES_E,'gi'),
  new RegExp(MT_NX_RES_M+'[^$\\d\\-;]{0,24}'+MT_NX_RES_N+'\\s*(?:vs\\.?|versus|v\\.)\\s*'+MT_NX_RES_E+'\\s*'+MT_NX_RES_X,'gi'),
  new RegExp(MT_NX_RES_M+'[^$\\d\\-;]{0,24}'+MT_NX_RES_N+'\\s*\\(\\s*'+MT_NX_RES_X+'\\s*'+MT_NX_RES_E+'\\s*\\)','gi'),
  new RegExp(MT_NX_RES_M+'[^$\\d\\-;]{0,24}'+MT_NX_RES_N+'\\b(?:[^;$]{0,30}?)[,;]\\s*'+MT_NX_RES_X+'\\s*'+MT_NX_RES_E,'gi')];
// Le nom d'une métrique devant sa tête (« Azure », « Data Center », « Automotive ») : les mots juste avant, sans le trimestre,
// l'entreprise ni son symbole.
var MT_NX_RES_PAS=/^(?:q[1-4]|fy\d*|h[12]|\d{4}|\$\w+|adj\.?|adjusted|total|its|the|and|reports?|posts?|says|full|year|fiscal|quarter(?:ly)?|annual|first|second|third|fourth)$/i;
function mtNxResultats(t){
  var L=[],vus={};t=String(t||'');
  var nb=function(x,u,y,v){var a=parseFloat(String(x).replace(/,/g,'')),b=y?parseFloat(String(y).replace(/,/g,'')):NaN,k=MT_NX_MULT[(u||v||'').toUpperCase()]||1;return (isFinite(b)?(a+b)/2:a)*k};
  MT_NX_RES.forEach(function(re){re.lastIndex=0;var m;while((m=re.exec(t))){
    if(vus[m.index])continue;vus[m.index]=1;
    var a=nb(m[3],m[4],m[5],m[6]),e=nb(m[7],m[8],m[9],m[10]),pc=/%/.test((m[4]||'')+(m[6]||'')+(m[8]||'')+(m[10]||''));
    if(!isFinite(a)||!isFinite(e)||!e&&!pc)continue;
    var q=t.slice(0,m.index).split(/\s+/).filter(Boolean).slice(-2).filter(function(w){return !MT_NX_RES_PAS.test(w)&&!MT_NX_SOC.some(function(x){return x.re.test(w)})}).join(' ');
    var met=m[1].toLowerCase().replace(/\./g,'').replace('adjusted','adj').replace('centre','center'),g=/^(?:sees?|guides?|forecasts?|expects?|projects?)\b/.test(met);
    if(g)met=/eps/.test(met)?'eps guidance':/growth/.test(m[0])&&pc?(/revenue|sales/.test(m[0])?'revenue growth guidance':'growth guidance'):/sales/.test(met)?'sales guidance':/margin/.test(met)?'margin guidance':'revenue guidance';
    var p=pc?a-e:(a-e)/Math.abs(e)*100,sz=pc?1:/eps/.test(met)?2:1,x=Math.abs(p),cout=/cost|expens|opex|\bloss/.test(met);
    L.push({met:met,q:g?'':q,a:m[3]+(m[5]?'–'+m[5]:'')+(m[4]||m[6]||''),e:m[7]+(m[9]?'–'+m[9]:'')+(m[8]||m[10]||''),usd:!!m[2],pct:p,pts:pc,cout:cout,
      v:x<(pc?.25:sz*.5)?'neutre':/capex/.test(met)?'double':(p>0)!==cout?'favorable':'defavorable',force:x<sz?'légère':x<sz*3?'nette':'forte',guid:g||/guidance/.test(met),ca:/revenue|sales/.test(met)&&!cout})
  }});
  // Des résultats dits en mots, sans chiffres (« Q3 Revenue Beats », « 2027 Expense Outlook Well Above Estimates », « Q4 Operating
  // Income Guidance Below Estimates ») : une métrique de plus, avec son sens (8 novembre 2026).
  var RM=/\b((?:q[1-4]|fy\s?\d{2,4}|full[- ]year|\d{4}|next[- ]quarter|current[- ]quarter)\s+)?((?:revenue|sales|eps|earnings|profit|operating income|operating margin|gross margin|margin|expenses?|expense|costs?|capex|cloud revenue|ad revenue|subscriber(?:s| growth)?)\s+)?(guidance|outlook|forecast|beats?|tops?|misses|missed|falls? short|exceeds?)\b(?:\s+(?:is|was|came in|comes in))?(?:\s+(well|far|slightly|just))?(?:\s+(below|above|ahead of|short of|under|over|beats?|misses|missed|tops?|light|weak|strong|soft|disappoint\w*|in line with|falls? short|fell short|lags?))?(?:\s+(?:estimates|expectations|consensus|the street|forecasts))?/gi,mm;
  RM.lastIndex=0;
  // (seulement dans un titre de résultats : un trimestre, des résultats, une entreprise du lexique, une action — « Germany's growth
  // forecast below expectations » n'en est pas un)
  var ctxR=/\b(?:q[1-4]|fy\s?\d{2,4}|quarter(?:ly)?|earnings|results|eps|shares?|stock)\b|\$[A-Z]{1,5}\b/i.test(t)||MT_NX_SOC.some(function(x){return x.re.test(t)});
  while(ctxR&&(mm=RM.exec(t))){
    if(L.some(function(x){return Math.abs((x.i||0)-mm.index)<3}))continue;
    var mot=(mm[3]||'').toLowerCase(),dir=(mm[5]||'').toLowerCase(),met2=(mm[2]||'').trim().toLowerCase(),gd=/guidance|outlook|forecast/.test(mot);
    if(gd&&!dir)continue;if(!gd&&!met2)continue;
    var pos=gd?/^(?:above|ahead of|over|beats?|tops?|strong)$/.test(dir):/^(?:beats?|tops?|exceeds?)$/.test(mot),neg=gd?/^(?:below|short of|under|misses|missed|light|weak|soft|disappoint|falls? short|fell short|lags?)/.test(dir):/^(?:misses|missed|falls? short)$/.test(mot);
    if(!pos&&!neg)continue;
    var cout2=/expense|cost|capex/.test(met2),fav=pos!==cout2;
    L.push({i:mm.index,met:(gd?(met2?met2+' guidance':'guidance'):met2||'revenue'),q:'',a:'',e:'',usd:false,pct:0,pts:false,cout:cout2,txt:mm[0].trim(),
      v:fav?'favorable':'defavorable',force:/well|far/i.test(mm[4]||'')?'nette':'légère',guid:gd,ca:/revenue|sales/.test(met2)&&!cout2});
  }
  if(!L.length)return null;
  // La prévision l'emporte, puis le chiffre d'affaires ; une métrique en ligne laisse parler les autres (« EPS beat, revenue in
  // line » : favorable) ; deux sens opposés → à double tranchant.
  var R=L.filter(function(x){return x.guid&&x.v!=='neutre'})[0]||L.filter(function(x){return x.ca&&x.v!=='neutre'})[0]||L.filter(function(x){return x.v!=='neutre'})[0]||L.filter(function(x){return x.guid})[0]||L.filter(function(x){return x.ca})[0]||L[0];
  var opp=R.v!=='neutre'&&L.some(function(x){return x.v!=='neutre'&&x.v!==R.v});
  // Deux écarts légers et opposés (« Revenue $12.1B vs. Est. $12.2B ; Operating Margin 31.5% vs. Est. 31.0% ») : un trimestre en ligne.
  var v=opp?(L.every(function(x){return x.v==='neutre'||(x.force==='légère'&&!x.guid)})?'neutre':'double'):R.v;
  // La réaction de l'action écrite dans le titre (« Shares Down 8% After Hours ») : c'est le marché qui a tranché.
  var rx=/\bshares?\b(?:\s+(?:are|were|is))?\s+(down|fall\w*|fell|drop\w*|slid\w*|slide|sink\w*|sank|tumbl\w*|plung\w*|lower|slump\w*|sliding|up|ris(?:e|es|ing)|rose|jump\w*|surg\w*|soar\w*|rall\w*|higher|climb\w*|gain\w*)\b(?:[^.;:]{0,8}?(\d+(?:\.\d+)?)\s?%)?/i.exec(t),RX=null;
  if(rx&&(!rx[2]||parseFloat(rx[2])>=2)&&(rx[2]||!/^(?:up|down|lower|higher|gain\w*|ris(?:e|es|ing)|rose)$/i.test(rx[1]))){RX={s:/^(?:down|fall|fell|drop|slid|sink|sank|tumbl|plung|lower|slump|sliding)/i.test(rx[1])?-1:1,p:rx[2]?parseFloat(rx[2]):0,ah:/after[- ]hours|after the bell|extended trading|premarket|pre-market/i.test(t)};v=RX.s>0?'favorable':'defavorable'}
  return Object.assign({},R,{v:v,n:L.length,rx:RX,tous:L});
}
// Les formules lues en entier (sur l'anglais) : la décision de la Fed, « comme prévu », un récapitulatif de séance, les paris
// du marché sur la Fed, l'indépendance de la Fed, les investissements d'un géant.
var MT_NX_DECISION=/(?:^|:\s*)(?:the\s+)?(?:us\s+)?(?:fed|fomc|federal reserve)\s+(?:unexpectedly\s+|surprisingly\s+)?(?:(?:votes?|opts?|decides?|moves?|chooses?|elects?)\s+to\s+)?(cuts?|holds?|raises?|keeps?|leaves?|lowers?|hikes?|trims?|slash(?:es)?|reduces?|lifts?|increases?|tightens?|eases?|delivers?|announces?|stands? pat|pauses?|maintains?|held|raised|kept|left|lowered|hiked|trimmed|slashed|reduced|lifted|increased|tightened|eased|delivered|announced|maintained|paused|stood pat)\b[^.]{0,45}?\b(?:rates?|steady|unchanged|bps?|basis points?|points?|cut|hike|reduction|increase|on hold|target range)\b(?:\s+(?:rate\s+)?(?:cut|hike|reduction|increase)s?\b)?/i;
var MT_NX_ATTENDU=/\b(?:as expected|in line with (?:expectations|forecasts)|widely expected|as anticipated|expected (?:[\w-]+ )?(?:rate )?(?:cut|hike|reduction|increase|move|decision))\b/i;
// Garder les taux, une pause, attendre (MT_NX_FAIBLE seul) : « faucon » quand le marché attend des baisses (ou ne sait pas),
// sans surprise quand il attend un statu quo, « colombe » quand la Fed penche vers une hausse (règle k de mtNxLire).
var MT_NX_SURPRISE=/\b(?:unexpected(?:ly)?|surprise[sd]?|surprisingly|(?:more|bigger|larger|deeper) than expected)\b/i;
var MT_NX_AGENDA=/\b(?:to (?:speak|testify|(?:deliver|give) (?:\w+ )?(?:remarks|speech|testimony)|(?:deliver|give) a (?:\w+ )?speech|hold (?:a )?(?:press conference|presser))|will (?:speak|testify)|(?:due|scheduled|set) to (?:speak|testify|report|release|publish|announce)|(?:earnings|results) (?:are |is )?(?:due|expected)|due (?:after|before) the (?:bell|close|open))\b|\b\d{1,2}:\d{2} ?(?:et|gmt|cet|bst|est|edt)\b/i,
  MT_NX_ENTETE=/^(?:\$[a-z]+ )?[\w.&' -]{2,30}? (?:q[1-4] |fy |full[- ]year )?(?:\d{4} )?(?:earnings|results)(?: \$[a-z]+)?$/i;
var MT_NX_RECAP=/\b(?:steady|flat|mixed|little changed|subdued|quiet|drift\w*|edg(?:e|es|ed|ing) (?:higher|lower|up|down))\b[^.]{0,30}\b(?:ahead of|as (?:investors|traders|markets) (?:await|eye|look to|brace for))\b|\bahead of\b[^.]{0,30}(?:speech|remarks|testimony|decision|meeting|data|report|cpi|payrolls)/i;
var MT_NX_PARIS=/^(?:traders|markets?|investors|money markets|fed funds futures|swaps?)\s+(?:now\s+)?(?:(?:raise|boost|increase|pare|trim|scale back|cut)\s+(?:their\s+)?bets|price[sd]? in|pricing in|see|bet on)\b/i;
var MT_NX_INDEP=/\b(?:fire[sd]?|firing|remove[sd]?|removing|oust(?:s|ed|ing)?) (?:fed |federal reserve )?(?:chair(?:man)? )?powell\b|\b(?:fire[sd]?|firing|remove[sd]?|removing|oust(?:s|ed|ing)?) (?:a |the )?(?:fed |federal reserve )?(?:chair(?:man)?|governor|vice chair)\b|\b(?:fire|firing) (?:the )?fed\b|\boust\w*\b[^.]{0,30}\b(?:powell|fed)\b|\bpowell (?:should|must|will|needs? to|ought to) be (?:fired|removed|ousted)\b/i;
var MT_NX_BLOQUE=/\b(?:blocks?|blocked|blocking|bars?|barred|barring|rejects?|rejected|halts?|halted|stops?|stopped|prevents?|prevented|overturn(?:s|ed)?|rules? against|ruled against)\b/i;
var MT_NX_SEULE=/^([A-Z][\w.&'’-]*(?: [A-Z][\w.&'’-]*)?)(?:'s)? (?:shares?|stock)\b/,MT_NX_PAS_SEULE=/^(?:nasdaq|s&p|dow|tech|us|u\.s\.|global|world|european|asian|chinese|china|japanese|japan|hong kong|bank|banks|regional|chip|chips|semiconductor|ai|the|stock|stocks|market|markets|wall|small|big|mega|defense|energy|oil)\b/i;
var MT_NX_CAPEX=/(?:raises?|boosts?|increases?|lifts?|hikes?)\s+(?:its\s+|their\s+)?(?:\d{4}\s+)?(?:capex|capital expenditures?|capital spending|ai spending)/i,
  MT_NX_CAPEX_BAS=/\b(?:cut|cuts|cutting|trim(?:s|med|ming)?|slash(?:es|ed|ing)?|reduc(?:e|es|ed|ing)|lower(?:s|ed|ing)?|scal(?:e|es|ed|ing) back|pull(?:s|ed|ing)? (?:back(?: on)?|out of|the plug on)|rein(?:s|ed)? in|slow(?:s|ed|ing)?|paus(?:e|es|ed|ing)|halt(?:s|ed|ing)?|delay(?:s|ed|ing)?|cancel(?:s|led|ed|ling)?|abandon(?:s|ed|ing)?|shelv(?:e|es|ed|ing)|freez(?:e|es|ing)|froze|scrap(?:s|ped|ping)?|ditch(?:es|ed|ing)?|terminat(?:e|es|ed|ing)|mothball(?:s|ed|ing)?|walk(?:s|ed|ing)? (?:away from|back(?: on)?)|back(?:s|ed|ing)? (?:out of|away from)|drop(?:s|ped|ping)? (?=(?:its |their |the )?plans?\b)|stop(?:s|ped|ping)? (?=(?:work|construction|building)\b))(?: or \w+)?(?: (?:its|their|some|the|a|an|all|new|planned|proposed|early-stage|\d{4}|plans? (?:for|to build)|work on|construction (?:of|on)|\$[\d.,]+\s?(?:[bm]|bn|billion|million)?))*(?: [\w$.-]+){0,4}? (?:capex|capital (?:expenditures?|spending)|ai (?:spending|investments?|infrastructure|capex|campus|hub)|data cent(?:er|re)s?|(?:spending|investment|capex) (?:plans?|forecasts?|guidance|outlook))\b|\bput(?:s|ting)? (?:some |its |their |the |all )?(?:[\w$.-]+ ){0,3}?(?:data cent(?:er|re)s?|ai (?:projects?|campus|infrastructure)|capex|construction)(?: [\w-]+){0,2} on (?:hold|ice)\b/i;

/* Les mots qui ne veulent pas dire ce que le lexique y lit, masqués avant la lecture (même longueur : les positions restent) :
   une grève, la foudre ou une tempête qui « frappe », un accord conclu (« strikes a deal ») ne sont pas des frappes ; une
   guerre qui date (« since the war began », « killed in the war ») n'est pas une escalade ; « ease strains in money markets »,
   « ease capital rules » ne sont pas des baisses de taux. */
var MT_NX_MASQUE=[
  /\b(?:strik(?:e|es|ing)|struck)\b(?=\s+(?:(?:a|an|the|its|their|his|her|new|tentative|landmark|major|preliminary|initial|historic|final|last-minute|bipartisan|interim|long-awaited|multi-?\w+|\$?[\d.,]+\s?(?:bn|billion|million|[bmk])?|[\w-]+-(?:year|day|month|billion|million))\s+){0,3}(?:[\w-]+\s+){0,2}?(?:deals?|agreements?|accords?|pacts?|partnerships?|bargains?|compromises?|settlements?|alliances?|contracts?|tie-?ups?|truce|balance|tone|chord|note)\b)/gi,
  /(?<=\b(?:workers?|unions?|employees|staff|teachers'?|nurses'?|doctors|pilots'?|machinists'?|dockworkers|dockers|longshoremen|drivers|miners|controllers|attendants|autoworkers|crews?|uaw|teamsters|writers'?|actors'?|walkout|strikers|labou?r|general|national|nationwide|wildcat|\d+-day|(?:weeks?|days?|months?)-long|port|dock|rail(?:way)?|transit|transport|hollywood|airline|airport|factory|plant)\s+(?:[\w'-]+\s+){0,2}?)strik(?:e|es|ing)\b/gi,
  /\bstrikes?\b(?=\s+(?:action|vote|ballot|pay|deadline|fund|notice|prices?)\b)|(?<=\b(?:on|end|ends|ended|ending|avert|averts|averted|averting|(?:call|calls|called) off|(?:vote|votes|voted) to (?:end )?)\s+(?:(?:a|the|their|its|\d+-day|(?:weeks?|months?)-long|long-running|crippling|nationwide|national|general)\s+)*)strike\b(?!s)/gi,
  /(?<=\b(?:storms?|lightning|earthquakes?|quakes?|tornado(?:es)?|hurricanes?|typhoons?|cyclones?|floods?|flooding|disasters?|traged(?:y|ies)|wildfires?|blizzards?|heat ?waves?|droughts?|pandemics?|virus|outbreaks?|tsunamis?|avalanches?|landslides?|disease|recession|inflation|deflation|crisis)\s+(?:[\w'-]+\s+)?)(?:strik(?:e|es|ing)|struck)\b/gi,
  /(?<=\b(?:since|during|throughout)\s+(?:the\s+)?(?:(?:start|beginning|outbreak|onset|height)\s+of\s+(?:the\s+)?)?(?:[\w'-]+\s+)?)wars?\b(?!\s+(?:on|against|with|over)\b)/gi,
  /\b(?:killed|died|dead|lost|fallen|wounded|injured|taken|abducted|deported|displaced|kidnapped|missing|captured|orphaned)(?=\s+(?:in|during)\s+(?:the\s+)?(?:[\w'-]+\s+)?wars?\b)|(?<=\b(?:killed|died|dead|lost|fallen|wounded|injured|taken|abducted|deported|displaced|kidnapped|missing|captured|orphaned)\s+(?:in|during)\s+(?:the\s+)?(?:[\w'-]+\s+)?)wars?\b/gi,
  /(?<=\b(?:price|pricing|bidding|talent|turf|culture|streaming|console|subsidy|fare|smartphone|ev|post|pre)[\s-])wars?\b|\bwar(?=\s+(?:crimes?|chests?|rooms?)\b)/gi,
  /(?<=\b(?:protesters|families|supporters|crowds?|thousands|hundreds|demonstrators|voters|activists|veterans|students|farmers|residents|citizens|opposition)\b[^.;:]{0,40}\s)rall(?:y|ies|ied|ying)\b/gi,
  /\beas(?:e|es|ed|ing)\b(?=\s+(?:[\w-]+\s+){0,2}?(?:strains?|stress|funding|liquidity|money[- ]markets?|repo|plumbing|leverage|slr|oversight|supervision|(?:capital|bank|banking|leverage|liquidity) (?:rules|requirements?|regulations?|standards?))\b)/gi];
function mtNxMasque(t){t=String(t||'');MT_NX_MASQUE.forEach(function(re){re.lastIndex=0;t=t.replace(re,function(m){return m.replace(/[^\s]/g,'_')})});return t}

function mtNxAdj(t){
  t=String(t||'');if(!/\bauction\b/i.test(t))return null;var m,pb=null,c=null,f=function(x){return parseFloat(String(x).replace(',','.'))};
  if((m=/high yield\s*:?\s*([\d.]+)\s*%?\s*(?:vs\.?|versus|v\.|against|compared (?:with|to))\s*(?:the\s+)?(?:wi|when[- ]issued)(?:\s+yield)?\s*:?\s*([\d.]+)/i.exec(t)))pb=Math.round((f(m[1])-f(m[2]))*1000)/10;
  else if((m=/\btail(?:s|ed|ing)?\s+(?:by\s+|of\s+)?([\d.]+)\s*(?:bps?|basis points?)/i.exec(t)))pb=f(m[1]);
  else if((m=/\bstop(?:s|ped|ping)?[- ]through\s+(?:by\s+|of\s+)?([\d.]+)\s*(?:bps?|basis points?)/i.exec(t)))pb=-f(m[1]);
  if((m=/bid[- ]to[- ]cover(?: ratio)?\s*:?\s*([\d.]+)\s*(?:vs\.?|versus|v\.|against)\s*(?:the\s+)?(?:prev(?:ious)?\.?|avg\.?|average|(?:six|6|prior)[- ]auction (?:avg\.?|average)|last)?\s*:?\s*([\d.]+)/i.exec(t)))c=[f(m[1]),f(m[2])];
  if(pb===null&&!c)return null;
  var d=c?c[0]-c[1]:0,s=pb!==null&&Math.abs(pb)>=1?(pb>0?-1:1):Math.abs(d)>=.15?(d>0?1:-1):0,e=/(\d+)[- ](?:year|yr)/i.exec(t);
  return {pb:pb,btc:c,s:s,fort:pb!==null&&Math.abs(pb)>=2,ech:e?e[1]:''};
}

/* ══════════ Lire un titre ══════════
   en / fr = le titre et sa traduction. o.rouge = rouge à la source (urgent). Le ton se lit sur l'anglais seul (la
   traduction ne sert qu'à trouver un thème quand l'anglais n'en donne aucun) ; jamais la traduction pour un chiffre.
   → {niv: 'urgent' | 'important' | 'donnee' | '', theme, score, verdict, ampleur, themes, chiffre, ind, surprise, qui (celui
      qui parle), soc (l'entreprise), poids, lieux, excl, res (des résultats lus), R (le contexte de la Fed),
      lec: {type, conf, deja, neg, contraste, cond, pen, …} (ce que la plaque dit de la lecture)} */
function mtNxLireTheme(txt,o){
  var A={niv:'',theme:'autre',score:0,verdict:'neutre',ampleur:'faible',themes:[],soc:'',poids:0,lieux:[],excl:false,ton:'',tonD:null,amorti:'',mv:0,txt:txt||''};
  if(!txt)return A;
  var tx=mtNxMasque(txt),mv=mtNxGrosMv(txt),ex=MT_NX_EXCL.some(function(x){return x.re.test(txt)&&!(x.mv&&mv>=3)});A.mv=mv;
  var S=MT_NX_THEMES.filter(function(T){return T.mR.length}).map(function(T){
    var w=[];T.mR.forEach(function(x){if(x[0].test(tx))w.push(x[1])});
    if(!w.length)return null;
    var s=T.mode==='max'?Math.max.apply(null,w):Math.min(6,w.reduce(function(a,b){return a+b},0)),fort=Math.max.apply(null,w);
    T.bR.forEach(function(x){if(x[0].test(tx))s+=x[1]});
    T.cR.forEach(function(x){if(x[0].test(tx))s+=x[1]});
    if(T.mv&&mv)s+=mv>=T.mv[1]?2:mv>=T.mv[0]?1:0;
    return {T:T,s:s,fort:fort};
  }).filter(function(x){return x&&x.s>0}).sort(function(a,b){return b.s-a.s||MT_NX_THEMES.indexOf(a.T)-MT_NX_THEMES.indexOf(b.T)});
  // La géopolitique a besoin d'un ancrage (un pays, un acteur, un mot militaire) : « investigate Democrats threatening many people »
  // n'est pas une menace militaire (8 novembre 2026).
  S=S.filter(function(x){return x.T.k!=='geo'||x.fort>=2||MT_NX_GEO_ANCRE.test(tx)});
  A.themes=S.map(function(x){return x.T.k});
  MT_NX_SOC.some(function(x){if(x.re.test(txt)){A.soc=x.n;A.poids=x.p;return true}return false});
  A.lieux=MT_NX_LIEUX.filter(function(x){return x.re.test(txt)}).map(function(x){return x.n}).slice(0,3);
  if(!S.length){A.excl=ex;if(o.rouge){A.niv='urgent';A.ampleur='moyenne'}return A}
  var top=S[0],score=top.s;
  // Les avis de banques et les sources étrangères comptent moins, sauf un signal fort.
  var pre=mtNxSource(txt),parle=/:/.test(txt.slice(0,90))||MT_NX_AVIS.test(txt);
  MT_NX_AMORTIS.forEach(function(x){if((x.tj?parle:top.fort<3)&&x.re.test(pre)){score-=x.us&&!MT_NX_US.test(txt)?2:1;if(!A.amorti)A.amorti=x.tj?'avis':x.us?'etranger':'note'}});
  A.theme=top.T.k;A.score=Math.max(0,score);A.excl=ex;
  A.niv=o.rouge?'urgent':!ex&&score>=3?'important':'';
  // Le verdict : le ton du thème principal, sinon d'un thème secondaire assez présent de la même famille, sinon le verdict par défaut.
  var v='',g=MT_NX_GR[top.T.k]||'';
  // (À égalité, le thème principal sans ton : celui qui a le ton décrit le titre, même de score 1 — « Oil falls as Saudi Arabia signals
  // output increase », « Apple shares slip after report of weak iPhone demand in China » ; sauf la Fed et la géopolitique, causes que
  // leur marché commente.)
  S.some(function(x,i){var egal=i&&x.s===S[0].s,faibles=egal&&S[0].s<=1;if(i&&(x.s<(faibles?1:2)||!(MT_NX_GR[x.T.k]||'').split('').some(function(c){return g.indexOf(c)>=0})))return false;
    var c=mtNxTon(x.T,tx);
    if(c.p>c.n)v='favorable';else if(c.n>c.p)v='defavorable';else if(c.p&&c.n)v='double';
    if(v){A.tonD=c;if(faibles||egal&&!/^(?:fed|geo)$/.test(S[0].T.k)){top=x;A.theme=x.T.k}else if(i)A.themeTon=x.T.k}
    return !!v});
  A.verdict=v||top.T.def;A.ton=v;
  // L'ampleur habituelle : celle du thème, plus forte pour ses cas lourds (Ormuz, CPI, OPEP…) et pour un titre très marqué.
  var amp=top.T.amp;if(top.T.aR&&top.T.aR.test(txt))amp=mtNxAmpPlus(amp,1);if(score>=6)amp=mtNxAmpPlus(amp,1);
  if(o.rouge&&amp==='faible')amp='moyenne';
  A.ampleur=amp;
  return A;
}
/* ══════════ La géopolitique, événement par événement (8 novembre 2026) ══════════
   Demande de l'utilisateur : « il faut vraiment améliorer tes analyses sur le fil Minotor, beaucoup d'erreurs, que ce soit quand tu
   mets favorable ou défavorable, mais également les explications : il faut être plus précis et surtout plus juste ». Le fil réel
   du 7 et du 8 novembre (la confrontation entre les États-Unis et l'Iran, les Houthis contre l'Arabie saoudite, la guerre en
   Ukraine) lu par le moteur d'avant : une enquête du ministère de la Justice lue comme une menace militaire, une fin d'alerte
   favorable à Dammam et neutre à Al-Ahsa, une attaque revendiquée contre des sites pétroliers d'Aramco ou un pétrolier en feu
   dans le détroit d'Ormuz laissés « neutres », un appel du Qatar à éviter l'escalade lu comme une escalade, un démenti lu comme
   l'explosion qu'il dément ; et partout la même phrase, « Une tension géopolitique : attaque, menace ou escalade ».
   mtNxGeoEvt lit l'événement : sa sorte (k), ce qu'il vise (cible), qui agit ou parle (acteur), d'où vient l'information (src),
   s'il est revendiqué par une partie au conflit (rev, partie) et s'il n'est pas confirmé (nc). L'ordre compte : un démenti, une
   fin d'alerte, un appel au calme passent avant les mots d'attaque qu'ils citent. */
var MT_NX_GEO_ANCRE=mtNxRe('iran@|irgc|cgri|t[ée]h[ée]ran|israel@|isra[ëe]l@|idf|gaza|hamas|hezbollah|lebanon|liban|houthi@|yemen@|y[ée]men@|saudi@|saoudien@|arabie saoudite|riyadh|riyad|aramco|qatar@|uae|emirat@|[ée]mirats|oman@|iraq@|irak@|syria@|syrie@|jordan@|gulf of oman|persian gulf|golfe|strait|hormuz|ormuz|red sea|mer rouge|black sea|mer noire|russia@|russie|kremlin|putin|poutine|moscow|moscou|ukrain@|kyiv|kiev|zelensk@|nato|otan|north korea|cor[ée]e du nord|pyongyang|taiwan|ta[ïi]wan|venezuela|centcom|central command|pentagon|ukmto|navy|naval|militar@|army|arm[ée]e|troops|troupes|warships?|missiles?|drones?|war|guerre|ceasefire|cessez-le-feu|truce|tr[êe]ve|nuclear|nucl[ée]aire');
var MT_NX_GEO_DEMENTI=/(?:\b(?:no role in|not (?:involved|responsible) (?:in|for)|['‘’"]?baseless['‘’"]?|erroneous|incorrect|inaccurate|no attack (?:occurred|took place|happened)|did not (?:occur|happen)|technical fault|not an attack|no foul play|not (?:linked|related|connected) to|unrelated to|no (?:link|connection) (?:to|with)|(?:are|is|were|was) (?:baseless|false|untrue|fake|unfounded|groundless)|den(?:y|ies|ied|ying)|no truth|rejects? (?:reports?|claims?)|dismiss(?:es|ed)? (?:reports?|claims?))\b)|(?:\b(?:d[ée]ment(?:i|ent|ait)?|a d[ée]menti|d[ée]menti|nie(?:nt)? (?:toute|avoir|que)|sans fondement|infond[ée]e?s?|aucun r[ôo]le|pas li[ée]e?s? [àa]|erron[ée]e?s?|panne technique|pas une attaque))/i;
var MT_NX_GEO_FIN=/(?:\b(?:no (?:immediate )?threat|false alarm|part of (?:a )?(?:scheduled |planned |routine )?(?:drill|exercise)|(?:drills|exercises|maneuvers|manoeuvres|war games) (?:have |has )?(?:ended|end|concluded|wrapped up)|returning to (?:port|base)|(?:danger|risk|threat)s?(?: (?:in|at|for|over) [\w'’ ,-]{2,40}?)? (?:has |have |had )?(?:now )?passed|all[- ]clear|(?:alerts?|warnings?|sirens?) (?:(?:has|have) been |(?:is|are|was|were) )?(?:lifted|ended|cancel+ed|called off)|(?:alerts?|warnings?|sirens?) (?:is|are|was|were) over\b|(?:lift(?:s|ed)?|end(?:s|ed)?|cancel+(?:s|ed)?) (?:the )?(?:alert|warning)s?|le danger est pass[ée]|fin de l'alerte|fin d’alerte)\b)|(?:\b(?:le danger est (?:pass[ée]|[ée]cart[ée])|danger (?:est )?pass[ée]|fin de l['’]alerte|alerte (?:lev[ée]e|termin[ée]e)|aucune menace|fausse alerte|exercices? (?:pr[ée]vus?|programm[ée]s?)|(?:exercices|manœuvres) (?:sont )?termin[ée]s?|retour(?:nent)? au port))/i;
var MT_NX_GEO_APPEL=/(?:\b(?:must be (?:settled|resolved|solved|addressed) (?:diplomatically|through (?:dialogue|diplomacy|talks))|(?:should|must) be (?:settled|resolved) (?:peacefully|diplomatically)|call(?:s|ed|ing)? (?:for )?(?:calm|restraint|de-?escalation|an end to|dialogue)|urg(?:e|es|ed|ing) (?:calm|restraint|de-?escalation|both sides|all sides|dialogue)|(?:another |further |any )?escalation[^.;:]{0,20}\b(?:unaffordable|must be avoided|would be (?:catastrophic|disastrous|dangerous))|(?:to )?prevent (?:the )?(?:situation|escalation|conflict|war|crisis)[^.;:]{0,30}|(?:hopes?|hoping) (?:that )?(?:the )?(?:diplomatic|peace|mediation|talks|efforts)|mediation efforts?|efforts? to (?:mediate|de-?escalate|calm|end the war)|persist in (?:peace|mediation) efforts|peace efforts)\b)|(?:\b(?:appel(?:le|lent|ait)? (?:au calme|[àa] la retenue|[àa] la d[ée]sescalade|au dialogue)|doi(?:t|vent) [êe]tre r[ée]gl[ée]e?s? (?:par la )?diplomati\w*|par la voie diplomatique|efforts? de m[ée]diation|[ée]viter (?:une |l['’])?escalade|escalade[^.;:]{0,25}\b(?:inabordable|insupportable)|esp[èe]re que les efforts))/i;
var MT_NX_GEO_NEGO=/(?:\b(?:negotiat(?:ing|ions?|e|es)|talks|settlement|peace (?:deal|plan|process)|(?:a |the )?solution|deal|meet|summit|ceasefire|truce)\b)|(?:\b(?:n[ée]gociations?|pourparlers|r[èe]glement|accord|sommet|cessez-le-feu|tr[êe]ve|solution))/i;
var MT_NX_GEO_NEGO_PLUS=/(?:\b(?:open to (?:finding |a |reaching )?(?:a )?(?:solution|settlement|deal|agreement)|prepare (?:a )?summit|summit on|(?:to|will) hold (?:\w+ ){0,2}talks|agree\w* to meet|to meet (?:next|on|in)|agree\w* to (?:continue|resume|hold|restart)(?: \w+){0,2} (?:talks|negotiations)|openness to (?:talks|negotiat\w*|dialogue)|open to (?:talks|negotiat\w*|dialogue)|resum\w* (?:\w+ ){0,2}(?:talks|negotiations)|negotiating with|seek(?:s|ing)? to reach|settlement is possible|(?:is|are|remain|remains|still) open to|achieved a lot|progress|close to (?:a )?(?:deal|agreement)|agree(?:s|d)? to (?:continue|resume|hold) (?:talks|negotiations)|continue talks|talks (?:will )?continue|will see how (?:that|it) plays out|trilateral meeting|meeting with)\b)|(?:\b(?:ouvert(?:e|s)? [àa] (?:une |des |trouver )?(?:solution|n[ée]gociations?|pourparlers|dialogue)|reprendre (?:les )?(?:n[ée]gociations|pourparlers)|tiendront des (?:n[ée]gociations|pourparlers)|n[ée]gocie(?:nt)? avec|r[èe]glement est possible|pr[ée]parer un sommet))/i;
var MT_NX_GEO_POLIT=/(?:\b(?:form (?:a |the )?(?:next )?government|coalition (?:talks|government)|general election|elections?|polls? (?:close|open|show)|votes? counted|parliament|electoral|press secretary|cabinet|justice department|democrats?|republicans?|impeach\w*|lawmakers?|senate|congress(?:ional)?|legislative council|court ruling)\b)|(?:\b(?:[ée]lections?|gouvernement|parlement\w*|coalition|scrutin|d[ée]mocrates?|r[ée]publicains?|minist[èe]re de la justice))/i;
var MT_NX_GEO_DIPLO=/(?:\b(?:cooperation|coop[ée]ration|training|state visit|visit(?:s|ed)?|phone call|holds? (?:talks|a call|a video call)|talks with|discuss(?:es|ed)?|delegation|summit|envoy|ambassador)\b)|(?:\b(?:coop[ée]ration|formation|visite|entretien t[ée]l[ée]phonique|d[ée]l[ée]gation|sommet|envoy[ée] sp[ée]cial))/i;
var MT_NX_GEO_MANOEUVRES=/\b(?:(?:launch\w*|begin\w*|start\w*|stag\w*|hold\w*|conduct\w*|kick\w* off) (?:[\w-]+ ){0,4}(?:drills|exercises|war games|maneuvers|manoeuvres)|(?:drills|exercises|war games) (?:around|near|off|encircling) (?:taiwan|the island))\b/i;
var MT_NX_GEO_ROUTINE=/\b(?:detected|spotted|tracked|monitored|observed) (?:around|near|in|off)\b/i;
var MT_NX_GEO_INTERC=/(?:\b(?:intercept(?:ed|s|ing|ions?)?|shot down|shoots? down|downed|destroy(?:ed|s)? (?:a |an |the |two |three |\d+ )?(?:incoming |hostile |houthi |iranian )?(?:ballistic |cruise )?(?:missiles?|drones?|rockets?|projectiles?))\b)|(?:\b(?:intercept[ée]e?s?|interception|abattu|abattus|abattue|d[ée]truit (?:un|deux|le|les) (?:missiles?|drones?)))/i;
var MT_NX_GEO_US_ACTIF=/\b(?:(?:u\.?s\.?|us|american|united states)(?:'s)? (?:[\w-]+ ){0,2}(?:drone|jet|aircraft|warship|destroyer|ship|vessel|base|troops|forces?)s? (?:(?:was|were|has been|had been) )?(?:downed|shot down|hit|struck|attacked|targeted|damaged|seized)(?=\s+(?:over|near|in|by|off|at|during|while)\b|\s*[,;:.\-–—]|\s*$)|(?:downed|shot down|hit|struck|attacked) (?:a |an |the )?(?:u\.?s\.?|us|american) (?:[\w-]+ ){0,2}(?:drone|jet|aircraft|warship|destroyer|ship|vessel|base))\b/i;
var MT_NX_GEO_ATTAQUE=/(?:\b(?:attack(?:s|ed|ing)?|strike(?:s)?|struck|hit(?:s|ting)?|target(?:ed|ing)|bomb(?:s|ed|ing)?|shell(?:s|ed|ing)?|airstrikes?|drone strikes?|missile strikes?|mines?|ignit(?:e|es|ed|ing)|(?:caught|catches) fire|on fire|ablaze|fire erupts|explod(?:e|es|ed)|explosions?|blasts?|disabl(?:e|es|ed|ing)|seiz(?:e|es|ed|ing)|sabotag\w*|destroy(?:s|ed)?|launch(?:ed|es)? (?:\w+ ){0,3}(?:missiles?|drones?|rockets?)|deployed (?:\d+ )?(?:drones|missiles))\b)|(?:\b(?:attaques?\b|attaqu[ée]e?s?|frapp[ée]e?s?|frappes?|heurt[ée]e?s?|touch[ée]e?s?|cibl[ée]e?s?|bombard\w*|mines?|incendie|en feu|explosions?|d[ée]tonations?|saisi(?:e|s)?|neutralis[ée]e?s?|endommag[ée]e?s?|tir(?:s|[ée]s?)? (?:de )?(?:missiles?|drones?|roquettes?)))/i;
var MT_NX_GEO_HOSTILE=/(?:\b(?:attack(?:s|ed|ing)?|strike(?:s)?|struck|hit(?:s|ting)?|target(?:ed|ing)|bomb(?:s|ed|ing)?|shell(?:s|ed|ing)?|airstrikes?|mines?|missiles?|drones?|rockets?|disabl(?:e|es|ed|ing)|seiz(?:e|es|ed|ing)|sabotag\w*|military forces|warships?|navy|naval)\b)|(?:\b(?:attaque\w*|frapp[ée]e?s?|frappes?|cibl[ée]e?s?|bombard\w*|mines?|missiles?|drones?|roquettes?|projectiles?|saisi(?:e|s)?|neutralis[ée]e?s?|marine|forces militaires))/i;
var MT_NX_GEO_PETROLE=/(?:\b(?:aramco|abqaiq|khurais|ras tanura|kharg|oil (?:sites?|facilit\w*|fields?|refiner\w*|terminals?|infrastructure|installations?|tankers?|platforms?|pipelines?|ports?|depots?|storage)|refiner(?:y|ies)|tankers?|pipelines?|lng|gas (?:fields?|facilit\w*)|p[ée]troli\w*|raffinerie\w*)\b)|(?:\b(?:p[ée]troliers?|installations? p[ée]troli[èe]res?|sites? p[ée]troliers?|raffinerie\w*|ol[ée]oducs?|terminal p[ée]trolier|champs? p[ée]troliers?))/i;
var MT_NX_GEO_NAVIRE=/(?:\b(?:ships?|vessels?|bulk carrier|cargo|merchant|container ship|freighter|shipping|navires?|porte-conteneurs|cargos?)\b)|(?:\b(?:navires?|porte-conteneurs|cargos?|vraquier|bateau|transport maritime))/i;
var MT_NX_GEO_ENERGIE=/\b(?:energy (?:facilit\w*|infrastructure|sites?)|power (?:plants?|grid|stations?)|naftogaz|gas (?:facilit\w*|infrastructure)|refiner\w*)\b/i;
var MT_NX_GEO_ALERTE=/(?:\b(?:warn(?:s|ing|ings|ed)?|alerts?|sirens?|potential (?:threat|hazard|attack)|possible (?:threat|attack|hazard)|suspected (?:hostile|infiltration|incursion|drone|attack)|take shelter|shelters?)\b)|(?:\b(?:alertes?|avertissement|sir[èe]nes?|menace (?:possible|potentielle)|danger potentiel|intrusion|infiltration))/i;
var MT_NX_GEO_EXPLO=/(?:\b(?:explosions?|blasts?|booms?|detonations?)\b[^.;:]{0,30}\b(?:heard|reported|rocked|rock)\b|\b(?:reports? of|heard) (?:\w+ )?(?:explosions?|blasts?)\b|^(?:[\w'’-]+\s+){0,4}(?:explosions?|blasts?)\b)|(?:\b(?:explosions? (?:entendues?|signal[ée]es?)|entendu (?:plusieurs |des |deux )?explosions))/i;
var MT_NX_GEO_BLOCUS=/(?:\b(?:blockade|naval blockade|task force|interdict\w*|restrict(?:ing|s|ed)? iran|quarantine|embargo)\b|\b(?:strait|hormuz|ormuz|bab al-mandeb|red sea|shipping lanes?|port)\b[^.;:]{0,30}\b(?:closed|closing|closure|shut|blocked|blockaded)\b|\b(?:close[sd]?|closing|shut(?:s|ting)?(?: down)?|block(?:s|ed|ing)?) (?:the )?(?:strait|hormuz|bab al-mandeb|red sea)\b)|(?:\b(?:blocus|embargo|d[ée]troit[^.;:]{0,25}\bferm[ée]|fermeture du d[ée]troit|ferme(?:r|nt)? le d[ée]troit))/i;
var MT_NX_GEO_MENACE_X=/\b(?:legitimate targets?|valid targets?|will be (?:met|answered) with|harsh (?:response|retaliation)|(?:warn|threaten)\w* (?:of |that )?(?:retaliation|a response|strikes|attacks|consequences)|(?:will |would )?face (?:['‘’"]?consequences|retaliation)|evacuate (?:areas|the area|employees)|cibles? l[ée]gitimes?|r[ée]ponse (?:« |")?dure|riposte|subiront des (?:« )?cons[ée]quences|[ée]vacuer les zones)/i;
var MT_NX_GEO_ENVISAGE=/\b(?:weigh(?:s|ing)?|consider(?:s|ing)?|mull(?:s|ing)?|plan(?:s|ning)? to|prepar(?:es|ing) to|ready to|threaten(?:s|ed|ing)? to|could|may|might|options? (?:for|to))\b/i;
var MT_NX_GEO_RASSURE=/\b(?:(?:exports?|operations?|production|output|supply|supplies|flows?) (?:\w+ ){0,2}(?:unaffected|normal|not affected|continu\w* normally|uninterrupted|resum\w*)|fire (?:contained|extinguished|under control|put out)|no (?:impact|effect) on (?:exports|production|supply|operations)|(?:crew|vessel|ship)s?(?: and (?:crew|vessel)s?)? (?:are |is |were |was )?(?:all )?safe|proceeding to (?:its |the )?next port)\b/i;
var MT_NX_GEO_NC=/\b(?:no (?:prompt |immediate |official |independent )?(?:[\w-]+ )?confirmation|unconfirmed|not (?:yet )?(?:been )?confirmed|could be|may be|might be|initial reports?|reportedly|suspected|unclear|details (?:under ?way|to follow|awaited)|investigation (?:is )?ongoing|no official confirmation|cannot be (?:independently )?verified)\b/i;
var MT_NX_GEO_REV=/\b(?:say|says|said|claim(?:s|ed)?)\b[^.;:]{0,25}\b(?:they|it|we|its forces)?\s*(?:hit|struck|attack\w*|target\w*|downed|shot down|launched|carried out)\b|\bclaim(?:s|ed|ing)? (?:responsibility for )?(?:a |an |the )?(?:[\w-]+ ){0,2}(?:strikes?|attacks?)\b/i;
// Qui agit ou parle (le début du titre, ou son sujet) : le nom en français ; « partie » = une partie au conflit (sa version).
var MT_NX_GEO_ACT=[[/\bhouthi/i,'les Houthis du Yémen',2],[/\b(?:irgc|revolutionary guards?)\b/i,'les Gardiens de la révolution iraniens',2],
  [/\biran(?:'s|ian)? (?:navy|military|army|armed forces)\b/i,'l’armée iranienne',2],[/\b(?:israeli military|idf|israel defense forces|israeli army)\b/i,'l’armée israélienne',2],
  [/\bsaudi-led coalition\b/i,'la coalition menée par l’Arabie saoudite',1],[/\bsaudi civil defen[cs]e\b/i,'la défense civile saoudienne',0],
  [/\buae (?:national guard|ministry of defen[cs]e)\b/i,'les autorités des Émirats',0],[/\b(?:us central command|centcom)\b/i,'le commandement militaire américain (Centcom)',1],
  [/\bukmto\b/i,'l’agence maritime britannique UKMTO',0],[/\bzelensk\w*/i,'le président ukrainien Zelensky',1],[/\brussia(?:n)? (?:forces|military|army|defen[cs]e ministry)\b/i,'l’armée russe',2],
  [/\b(?:kremlin|peskov)\b/i,'le Kremlin',1],[/\bhezbollah\b/i,'le Hezbollah',2],[/\bhamas\b/i,'le Hamas',2],[/\bqatar(?:'s|i)? (?:pm|prime minister)\b/i,'le Premier ministre du Qatar',0],
  [/\berdogan\b/i,'le président turc Erdogan',0],[/^trump\b/i,'Donald Trump',2],[/\b(?:pentagon|us military|u\.s\. military|us forces|u\.s\. forces)\b/i,'l’armée américaine',2]];
var MT_NX_GEO_SRC=[[/\btasnim\b/i,'l’agence semi-officielle iranienne Tasnim'],[/\bfars\b/i,'l’agence semi-officielle iranienne Fars'],
  [/\b(?:irna|isna|irib|press tv|iran(?:ian)? state (?:tv|media|broadcaster)|iranian media)\b/i,'les médias d’État iraniens'],[/\bstate (?:tv|media|broadcaster)\b/i,'la télévision d’État'],
  [/\bxinhua\b/i,'l’agence officielle chinoise Xinhua'],[/\bsana\b/i,'l’agence officielle syrienne SANA'],[/\bal jazeera\b/i,'Al Jazeera'],[/\breuters\b/i,'Reuters'],
  [/\bbloomberg\b/i,'Bloomberg'],[/\bcnn\b/i,'CNN'],[/\b(?:wsj|wall street journal)\b/i,'le Wall Street Journal'],[/\bft\b/i,'le Financial Times'],[/\baxios\b/i,'Axios'],
  [/\b(?:ifx|interfax)\b/i,'Interfax'],[/\btass\b/i,'TASS'],[/\bisraeli media\b/i,'les médias israéliens'],[/\bpost on x\b/i,'un message publié sur X']];
var MT_NX_GEO_CIBLE=[[/\baramco\b[^.;:]{0,25}\b(?:sites?|facilit\w*|refiner\w*|fields?|plants?)|\b(?:abqaiq|khurais|ras tanura)\b/i,'des sites pétroliers d’Aramco'],
  [/\boil tankers\b|\btwo (?:oil )?tankers\b|\btankers\b/i,'des pétroliers'],[/\b(?:oil )?tanker\b/i,'un pétrolier'],[/\brefiner(?:y|ies)\b/i,'une raffinerie'],
  [/\boil (?:sites?|facilit\w*|fields?|infrastructure|installations?|terminals?|platforms?|depots?)\b/i,'des installations pétrolières'],[/\bpipelines?\b/i,'un oléoduc'],
  [/\bairport\b/i,'un aéroport'],[/\b(?:military |national guard |army |air )?(?:base|camp)\b/i,'une base militaire'],
  [/\b(?:energy (?:facilit\w*|infrastructure|sites?)|power (?:plants?|grid|stations?)|naftogaz)\b/i,'des installations énergétiques'],
  [/\b(?:bulk carrier|cargo ship|commercial ship|merchant ship|container ship|freighter|vessel|ship)s?\b/i,'un navire'],[/\bmq-9|\bdrone\b/i,'un drone']];
var MT_NX_GEO_PAYS={saudi:'l’Arabie saoudite',israeli:'Israël',iranian:'l’Iran',us:'les États-Unis','u.s.':'les États-Unis',american:'les États-Unis',russian:'la Russie',ukrainian:'l’Ukraine',official:''};
var MT_NX_GEO_HUB=/\b(?:aramco|abqaiq|khurais|ras tanura|dhahran|kharg|hormuz|ormuz|qeshm|geshm|bandar abbas|jask|fujairah)\b/i;
function mtNxGeoEvt(en,A){
  var t=String(en||''),k='',G={},q=mtNxSource(t),fin=/\s[-–—]\s([^-–—]{2,60})$/.exec(t),dp=/:\s*([^:]{2,60})$/.exec(t);
  // Ce que dit le titre, sans sa source en tête ni en queue (« Iran's IRGC navy: … - Iranian state TV ») ; masqué comme pour le
  // thème (« strikes a deal », une grève, une guerre qui date ne sont pas des frappes).
  var c=mtNxMasque(t);if(fin)c=c.slice(0,fin.index);var i=c.indexOf(':');
  if(i>0&&i<70){var apres=c.slice(i+1),avant=c.slice(0,i);c=apres.trim().split(/\s+/).length<=6&&MT_NX_GEO_SRC.some(function(x){return x[0].test(apres)})?avant:apres}
  c=c.trim();
  if(MT_NX_GEO_DEMENTI.test(t))k='dementi';
  else if(MT_NX_GEO_FIN.test(t))k='fin';
  else if(MT_NX_GEO_APPEL.test(t))k='appel';
  else if(MT_NX_GEO_MENACE_X.test(t))k='menace';
  else if(MT_NX_GEO_MANOEUVRES.test(c))k='manoeuvres';
  else if(MT_NX_GEO_ROUTINE.test(c)&&!MT_NX_GEO_ATTAQUE.test(c))k='routine';
  else if(MT_NX_GEO_US_ACTIF.test(t))k='frappe';
  else if(MT_NX_GEO_INTERC.test(c)&&!/\b(?:we|us|u\.s\.|american) (?:destroyed|struck)\b|\band we destroyed\b/i.test(t))k='intercepte';
  else if(MT_NX_GEO_BLOCUS.test(t))k='blocus';
  else if(MT_NX_GEO_ATTAQUE.test(c)&&MT_NX_GEO_PETROLE.test(c))k='petrole';
  else if(MT_NX_GEO_EXPLO.test(c)&&!/\b(?:airstrikes?|air strikes?|strikes? by|missile strikes?|drone strikes?|frappes? a[ée]riennes?|warplanes?|avions (?:de guerre|militaires))\b/i.test(c))k='explosions';
  else if(MT_NX_GEO_ATTAQUE.test(c)&&MT_NX_GEO_NAVIRE.test(c))k='navire';
  else if(/\b(?:incident|damage|crew)\b/i.test(c)&&(MT_NX_GEO_NAVIRE.test(c)||/\bukmto\b/i.test(t)))k='navire';
  else if(MT_NX_GEO_POLIT.test(t)&&!MT_NX_GEO_ATTAQUE.test(c)&&!/\bwars?\b/i.test(c)&&!(MT_NX_GEO_NEGO.test(t)&&MT_NX_GEO_NEGO_PLUS.test(t)))k='politique';
  else if(MT_NX_GEO_ATTAQUE.test(c)&&!MT_NX_GEO_ALERTE.test(c))k='frappe';
  else if(MT_NX_GEO_ALERTE.test(c))k='alerte';
  else if(MT_NX_GEO_NEGO.test(t)&&MT_NX_GEO_NEGO_PLUS.test(t))k='nego';
  else if(MT_NX_GEO_POLIT.test(t)&&!/\bwars?\b/i.test(c))k='politique';
  else if(MT_NX_GEO_DIPLO.test(t))k='diplo';
  if(!k)return null;
  // Un refus ou une négation lus par le moteur (« Iran rejects US offer to resume nuclear negotiations ») : des négociations, un
  // appel, une rencontre gardent la lecture du moteur.
  if(/^(?:nego|appel|diplo|politique)$/.test(k)&&((A&&A.lec&&A.lec.neg)||/\b(?:reject\w*|refus\w*|declin(?:e|es|ed|ing) to|rules? out|ruled out|dismiss\w*|walk(?:s|ed)? (?:away|out)|pull(?:s|ed)? out of|suspend\w*|halt\w*|break(?:s)? off|call(?:s|ed)? off|collaps\w*|stall\w*|fail\w*)\b/i.test(t)))return null;
  if((k==='diplo'||k==='politique')&&A&&A.ton==='favorable'&&MT_NX_GEO_NEGO.test(t))k='nego';
  // Une menace niée (« Iran says it will not close the Strait of Hormuz ») : la lecture du moteur, qui compte la négation.
  if(/^(?:blocus|frappe|petrole|navire|explosions|alerte|manoeuvres)$/.test(k)&&A&&A.lec&&A.lec.neg)return null;
  G.k=k;
  G.sansDegat=/\bno (?:[\w-]+ ){0,2}(?:damage|damaged|casualties|injuries|injured)\b/i.test(t);
  G.rassure=MT_NX_GEO_RASSURE.test(t);
  G.envisage=/^(?:petrole|frappe|navire|blocus)$/.test(k)&&MT_NX_GEO_ENVISAGE.test(c);
  var acte=function(z){return MT_NX_GEO_ACT.some(function(x){if(x[0].test(z)){G.acteur=x[1];G.partie=!!x[2];G.attaquant=x[2]===2;return true}return false})};
  if(!acte(q)&&!(dp&&acte(dp[1]))&&!(fin&&acte(fin[1])))acte(t.slice(0,60));
  MT_NX_GEO_SRC.some(function(x){if((fin&&x[0].test(fin[1]))||(dp&&x[0].test(dp[1]))||x[0].test(q)){G.src=x[1];return true}return false});
  MT_NX_GEO_CIBLE.some(function(x){if(x[0].test(c)){G.cible=x[1];return true}return false});
  G.nc=MT_NX_GEO_NC.test(t);var np=/\bno (?:prompt |immediate |official )?([\w.-]+) confirmation\b/i.exec(t);if(np&&MT_NX_GEO_PAYS[np[1].toLowerCase()])G.ncPar=MT_NX_GEO_PAYS[np[1].toLowerCase()];
  G.incident=/^(?:petrole|navire)$/.test(k)&&(!MT_NX_GEO_HOSTILE.test(c)||(k==='navire'&&MT_NX_GEO_RASSURE.test(t)));
  G.revX=!G.incident&&/^(?:petrole|frappe|navire)$/.test(k)&&MT_NX_GEO_REV.test(t);
  G.rev=G.revX||(!G.incident&&/^(?:petrole|frappe|navire)$/.test(k)&&G.attaquant&&/:/.test(t.slice(0,70)));
  G.usVise=MT_NX_GEO_US_ACTIF.test(t);if(G.usVise&&/drone/i.test(c))G.cible='un drone américain';
  G.hub=MT_NX_GEO_HUB.test(t);
  G.ukr=A&&A.lieux&&A.lieux.length&&A.lieux.every(function(l){return l==='la Russie'||l==='l’Ukraine'});
  G.energie=MT_NX_GEO_ENERGIE.test(c);
  return G;
}
// Le verdict, l'ampleur et le niveau d'un événement lu (sauf quand le moteur a lu un renversement : « halts strikes », « talks collapse »).
function mtNxGeoApplique(A,L,G,o){
  var imp=function(){if(!A.excl&&!A.niv)A.niv='important'},pasImp=function(){if(A.niv==='important')A.niv=''};
  var v,amp,conf='moyenne';
  switch(G.k){
    case 'politique':case 'diplo':case 'dementi':case 'fin':case 'appel':v='neutre';amp='faible';pasImp();if(G.k==='fin'||G.k==='dementi')conf='moyenne';break;
    case 'nego':v='favorable';amp='faible';pasImp();break;
    case 'intercepte':v=G.sansDegat||G.rassure?'neutre':'defavorable';amp='faible';pasImp();break;
    case 'routine':v='neutre';amp='faible';pasImp();break;
    case 'manoeuvres':v='defavorable';amp=/taiwan/i.test(A.t||'')?'moyenne':'faible';if(amp==='moyenne')imp();else pasImp();break;
    case 'alerte':v='defavorable';amp='faible';pasImp();break;
    case 'explosions':v='defavorable';amp=G.hub?'moyenne':'faible';if(G.hub)imp();else pasImp();conf='basse';break;
    case 'petrole':v='defavorable';amp=G.ukr?'faible':G.incident?(G.hub?'moyenne':'faible'):G.hub||/aramco/i.test(G.cible||'')?'forte':'moyenne';if(G.ukr||amp==='faible')pasImp();else imp();break;
    case 'navire':if(G.incident){v='neutre';amp='faible';pasImp();break}v='defavorable';amp=G.hub||/gulf|hormuz|oman|red sea|bab/i.test(A.t||'')?'moyenne':'faible';if(amp==='moyenne')imp();else pasImp();break;
    case 'blocus':v='defavorable';amp='moyenne';imp();break;
    case 'menace':v='defavorable';amp=G.ukr?'faible':G.hub||/aramco/i.test(G.cible||'')?'forte':'moyenne';if(G.ukr)pasImp();else imp();break;
    case 'frappe':v='defavorable';amp=G.ukr&&!G.energie?'faible':G.ukr?'faible':'moyenne';if(G.ukr)pasImp();else imp();break;
  }
  if(G.nc&&conf==='moyenne'&&v!=='neutre')conf='basse';
  // Une attaque dont les exportations sortent intactes (« fire contained, exports unaffected ») : l'effet reste faible.
  if(G.rassure&&/^(?:petrole|frappe)$/.test(G.k)){amp='faible';pasImp()}
  // Une attaque, une explosion, un blocus : jamais une ampleur moindre que celle du lexique (Ormuz, Aramco, des installations
  // pétrolières l'y montent déjà).
  if(/^(?:petrole|frappe|navire|blocus|explosions)$/.test(G.k)&&!G.ukr&&!G.incident&&!G.rassure&&MT_NX_AMP.indexOf(A.ampleur)>MT_NX_AMP.indexOf(amp))amp=A.ampleur;
  A.verdict=v;A.ton=v==='neutre'?'':v;A.ampleur=amp;A.theme='geo';L.conf=conf;L.geo=G;L.type='geo';
  if(o&&o.rouge){A.niv='urgent';if(A.ampleur==='faible')A.ampleur='moyenne'}
}
// Les réserves d'une banque centrale, dites en français (« La Chine publie ses réserves d'or : 78,30 millions d'onces fin octobre »).
function mtNxReservesSens(A){var t=A.t||'',p=/\bchin/i.test(t)?'La Chine':/\bjapan/i.test(t)?'Le Japon':/\bswiss|switzerland|snb/i.test(t)?'La Suisse':/\bindia/i.test(t)?'L’Inde':'Une banque centrale';
  var quoi=/\bgold\b/i.test(t)?'ses réserves d’or':'ses réserves de change';
  return p+' publie '+quoi+' à la fin du mois : un chiffre suivi par le marché des devises et de l’or, sans effet direct sur le Nasdaq.'}
// Ce qui s'est passé, dit précisément (sans ton : la plaque d'un titre non tranché le reprend).
function mtNxGeoSens(A){
  var G=(A.lec||{}).geo;if(!G)return '';
  var l=A.lieux&&A.lieux.length?' ('+mtNxEt(A.lieux)+')':'',src=G.src?', selon '+G.src:'',par=G.acteur?' par '+G.acteur:'';
  var nc=G.ncPar?' ; '+(G.ncPar==='les États-Unis'?'les États-Unis ne l’ont':G.ncPar+' ne l’a')+' pas confirmée à ce stade':G.nc?' ; information non confirmée à ce stade':'';
  var de=!G.acteur?'':/^le /.test(G.acteur)?'du '+G.acteur.slice(3):/^les /.test(G.acteur)?'des '+G.acteur.slice(4):/^(?:la |l’)/.test(G.acteur)?'de '+G.acteur:(/^[aeiouyhéèêâîôû]/i.test(G.acteur)?'d’':'de ')+G.acteur;
  if(!G.src&&G.acteur&&!G.rev)src=', selon '+G.acteur;
  switch(G.k){
    case 'petrole':if(G.envisage)return 'Frappe envisagée contre '+(G.cible||'des installations pétrolières')+l+src+' : rien n’a encore eu lieu.';
      return G.incident?'Incendie ou explosion signalé sur '+(G.cible||'une installation pétrolière')+l+src+' ; la cause n’est pas dite dans le titre.'
      :(G.rev?(G.revX?'Attaque revendiquée':'Attaque annoncée')+par:'Attaque signalée')+' contre '+(G.cible||'des installations pétrolières')+l+(G.rev?'':src)+nc+'.';
    case 'navire':return G.incident?'Incident à bord d’'+(G.cible||'un navire').replace(/^un /,'un ')+l+src+' ; rien n’indique une attaque dans le titre.':'Incident visant '+(G.cible||'un navire')+l+src+nc+'.';
    case 'frappe':if(G.envisage&&!G.usVise)return 'Frappe envisagée'+(G.cible?' contre '+G.cible:'')+l+src+' : rien n’a encore eu lieu.';
      if(G.usVise)return 'Escalade avec les États-Unis : '+(G.cible||'une cible américaine')+' abattu ou visé'+l+(G.acteur?', selon '+G.acteur:src)+nc+'.';
      return (G.rev?(G.revX?'Frappe revendiquée':'Frappe annoncée')+par:'Frappe ou attaque signalée')+(G.cible?' contre '+G.cible:'')+l+(G.rev?'':src)+nc+'.';
    case 'intercepte':return 'Missile ou drone intercepté'+l+(G.acteur?', selon '+G.acteur:src)+' : l’attaque a été déjouée, aucun dégât n’est signalé dans le titre.';
    case 'alerte':return 'Alerte à une menace possible'+l+(G.acteur?', lancée par '+G.acteur:src)+' : rien n’indique encore une frappe.';
    case 'fin':return 'Fin d’alerte'+l+(G.acteur?', annoncée par '+G.acteur:src)+' : le danger est écarté.';
    case 'explosions':return 'Explosions signalées'+l+src+' ; leur origine n’est pas confirmée.';
    case 'dementi':return 'Démenti'+(G.acteur?' '+de:'')+(G.src?', relayé par '+G.src:'')+' : une information qui inquiétait est contestée ou relativisée.';
    case 'appel':return 'Appel'+(G.acteur?' '+de:'')+' à régler la crise par la diplomatie'+l+' : une prise de position, pas un accord.';
    case 'nego':return 'Des négociations ou un règlement sont évoqués'+l+(G.acteur?', par '+G.acteur:'')+' : rien n’est encore signé.';
    case 'blocus':if(/\b(?:closed|closing|closure|shut|blocked|blockaded|close[sd]?)\b/i.test(A.t||'')&&/\b(?:strait|hormuz|ormuz|bab al-mandeb|red sea)\b/i.test(A.t||''))return 'Fermeture d’un passage maritime'+l+src+' : les pétroliers ne passent plus, ou plus librement.';
      return 'Pression militaire accrue'+l+' : blocus, patrouilles ou restrictions renforcées.';
    case 'manoeuvres':return 'Exercices militaires'+l+src+' : une démonstration de force, sans combat.';
    case 'menace':return 'Menace de frappes ou de représailles'+(G.acteur?', brandie par '+G.acteur:'')+(G.cible&&!/drone/.test(G.cible)?', visant '+G.cible:'')+l+' : rien n’a encore eu lieu.';
    case 'routine':return 'Activité militaire repérée'+l+src+' : un relevé régulier, sans incident.';
    case 'diplo':return 'Une nouvelle diplomatique ou militaire'+l+', sans incident.';
    case 'politique':return 'Une nouvelle de politique intérieure'+l+', sans lien direct avec les marchés.';
  }
  return '';
}
function mtNxGeoPq(A){
  var G=(A.lec||{}).geo;if(!G)return '';
  var lieu=(A.lieux||[]).filter(function(x){return !(x==='l’Iran'&&A.lieux.indexOf('le détroit d’Ormuz')>=0)}).map(function(x){return MT_NX_LIEU_TX[x]}).filter(Boolean)[0]||'';
  var huile=/aramco/i.test(G.cible||'')||/\b(?:abqaiq|khurais)\b/i.test(A.t||'');
  switch(G.k){
    case 'petrole':return huile?'L’Arabie saoudite est le premier exportateur de pétrole : une attaque sur les sites d’Aramco fait craindre une baisse de l’offre. En septembre 2019, l’attaque d’Abqaiq et de Khurais avait fait bondir le Brent de près de 15 % en une séance.'
      :G.ukr?'Une frappe sur l’énergie ukrainienne pèse surtout sur le gaz et l’électricité en Europe ; le Nasdaq y réagit rarement.'
      :(lieu?lieu+' ':'')+'Une attaque sur des installations ou des pétroliers fait craindre pour l’offre de pétrole : un baril plus cher nourrit l’inflation et éloigne les baisses de taux.';
    case 'navire':return (lieu?lieu+' ':'')+'Un incident maritime dans la zone fait monter la prime de risque sur le pétrole et le coût du fret.';
    case 'frappe':return G.ukr?'La guerre en Ukraine dure depuis 2022 : ses frappes, même massives, bougent rarement le Nasdaq ; elles comptent surtout pour l’énergie européenne.'
      :(lieu?lieu+' ':'')+'Une escalade militaire fait monter le pétrole et les valeurs refuges (or, obligations) et pousse à alléger les actifs risqués comme les actions technologiques.';
    case 'intercepte':return 'Un missile intercepté ne fait pas de dégâts : le marché réagit surtout quand des installations pétrolières sont touchées. La répétition des attaques entretient toutefois une prime de risque sur le baril.';
    case 'alerte':return 'Une alerte signale une menace en cours (missile ou drone). Elle compte surtout si elle vise des sites pétroliers'+(G.hub||/dhahran|abqaiq/i.test(A.t||'')?' : Dhahran et Abqaiq abritent des installations clés d’Aramco':'')+'.';
    case 'fin':return 'La fin d’une alerte dit qu’aucune attaque n’a abouti à cet endroit : d’habitude, sans effet sur les marchés.';
    case 'explosions':return (lieu?lieu+' ':'')+'Des explosions inexpliquées près de zones sensibles font craindre une escalade ; tant que leur origine n’est pas connue, le marché attend une confirmation.';
    case 'dementi':return 'Un démenti retire une partie de l’inquiétude née d’un titre précédent ; il pèse peu si l’autre camp maintient sa version.';
    case 'appel':return 'Une prise de position d’un pays tiers n’engage pas les belligérants : rien ne change tant que les faits sur le terrain ne bougent pas.';
    case 'nego':return 'Un accord ferait reculer le pétrole et la prime de risque, ce qui soutiendrait les actions ; tant qu’il n’est pas conclu, l’effet reste faible.';
    case 'blocus':return (lieu?lieu+' ':'')+'Un blocus ou des restrictions renforcées réduisent l’offre de pétrole de la région et font monter la tension : le baril y est sensible.';
    case 'diplo':case 'politique':return 'Rien qui touche l’offre de pétrole, l’économie américaine ou la Fed : d’habitude, sans effet sur le Nasdaq.';
    case 'routine':return 'Ce genre de relevé est publié régulièrement : il ne compte que s’il change nettement d’échelle.';
    case 'menace':return /aramco/i.test(G.cible||'')||/\b(?:aramco|abqaiq|khurais|oil)\b/i.test(A.t||'')?'Une menace sur les installations pétrolières fait monter la prime de risque sur le baril, même avant tout passage à l’acte : l’Arabie saoudite est le premier exportateur de pétrole.'
      :'Une menace de représailles fait craindre une escalade : le marché ajoute une prime de risque au pétrole, puis attend de voir si elle est mise à exécution.';
    case 'manoeuvres':return /taiwan/i.test(A.t||'')?'Taïwan fabrique l’essentiel des puces les plus avancées du monde (TSMC) : des exercices chinois autour de l’île font craindre pour l’offre de puces, et pèsent sur les semi-conducteurs.':'Des exercices militaires montrent les muscles sans combat : le marché réagit surtout s’ils débordent sur un incident.';
  }
  return '';
}
function mtNxGeoNq(A){
  var G=(A.lec||{}).geo;if(!G)return '';
  switch(G.k){
    case 'petrole':case 'navire':case 'blocus':return G.ukr?'D’habitude, peu d’effet sur le Nasdaq ; le gaz européen réagit davantage.':'D’habitude, le baril monte, le Nasdaq recule et l’or et les obligations montent ; l’effet s’efface si l’offre de pétrole n’est pas touchée durablement.';
    case 'frappe':return G.ukr?'D’habitude, peu d’effet sur le Nasdaq : le marché s’est habitué à cette guerre.':'D’habitude, une escalade fait reculer le Nasdaq et monter le pétrole, l’or et les obligations.';
    case 'explosions':return 'D’habitude, un léger recul du Nasdaq et une hausse du pétrole, qui s’effacent si l’incident reste isolé.';
    case 'intercepte':case 'alerte':return 'D’habitude, peu d’effet : le marché attend de savoir si des installations sont touchées.';
    case 'manoeuvres':return 'D’habitude, un léger recul des semi-conducteurs et du Nasdaq, qui s’efface quand les exercices prennent fin.';
    case 'menace':return 'D’habitude, une menace fait monter un peu le baril et peser un peu sur le Nasdaq ; le vrai mouvement vient si elle est mise à exécution.';
    case 'nego':return 'D’habitude, l’espoir d’un accord fait reculer un peu le pétrole et soutient les actions ; l’effet reste faible tant que rien n’est signé.';
    default:return 'D’habitude, sans effet sur le Nasdaq.';
  }
}
function mtNxLire(en,fr,o){
  o=o||{};en=mtNxNorme(en);fr=mtNxNorme(fr);
  var R=mtNxRegime(),L={type:'theme',conf:'basse',nuances:[]};
  var A={niv:'',theme:'autre',score:0,verdict:'neutre',ampleur:'faible',themes:[],chiffre:null,ind:null,surprise:null,qui:'',soc:'',poids:0,lieux:[],excl:false,pays:'',R:R,lec:L,t:en,fr:fr};
  // 1. Un chiffre publié (jamais lu dans sa traduction) : la table des indicateurs pour un chiffre américain ; ailleurs, discret.
  var ch=mtNxChiffre(en);
  if(ch){
    A.chiffre=ch;A.pays=ch.pays;L.type='chiffre';
    if(ch.pays==='USD'){
      var I=mtNxInd(ch.nom),S=mtNxSurprise(I,ch.actuel,ch.prevu),V=mtNxVerdictChiffre(I,S,R,ch.prec);
      A.ind=I;A.surprise=S;A.theme=I?I.fam:'autre';A.verdict=V.v;A.ampleur=V.amp;L.conf=V.conf;L.pen=!!V.pen;L.fort=V.fort;
      A.niv=I&&I.type!=='neutre'&&(I.amp!=='faible'||!!S&&S.force==='forte')?'important':'donnee';A.score=I?(I.amp==='forte'?6:I.amp==='moyenne'?4:2):1;
    }else{A.theme='autre';A.verdict='neutre';A.ampleur='faible';L.conf='haute'}
    if(o.rouge){A.niv='urgent';if(A.ampleur==='faible'&&ch.pays==='USD')A.ampleur='moyenne'}
    return A;
  }
  // 2. Les autres titres : le lexique, sur l'anglais d'abord ; la traduction seulement si l'anglais ne donne aucun thème.
  var B=mtNxLireTheme(en,o);
  // (Pas quand l'anglais a été compris en masquant un mot : « since the war began » ne redevient pas une guerre en français.)
  if(!B.themes.length&&fr&&mtNxMasque(en)===en){var C=mtNxLireTheme(fr,o);if(C.themes.length)B=C}
  ['niv','theme','score','verdict','ampleur','themes','soc','poids','lieux','excl','ton','themeTon','amorti','mv'].forEach(function(k){if(B[k]!==undefined)A[k]=B[k]});
  var t=B.txt||en||fr,D=B.tonD;
  var Qf=/^([A-Z][\w-]+)(?:, | \()[^:]{0,40}\bfed\b/i.exec(fr),Q=mtNxQui(en)||mtNxQui(fr)||(Qf?{nom:Qf[1],chair:/pr[ée]sident/i.test(fr.slice(0,40)),fed:true}:null);
  if(Q){A.qui=Q.nom;L.chair=Q.chair;L.fedPre=Q.fed}
  if((L.fedPre||/^(?:the\s+)?(?:us\s+)?(?:fed|fomc|federal reserve)\b(?!'s\s+(?:balance sheet|independence))/i.test(en))&&A.theme!=='fed'&&A.themes.indexOf('fed')>=0&&!mtNxChiffre(en)){var cF=mtNxTon(MT_NX_TH.fed,mtNxMasque(en));
    if(cF.p!==cF.n){A.theme='fed';A.verdict=cF.p>cF.n?'favorable':'defavorable';A.ton=A.verdict;A.ampleur=MT_NX_TH.fed.amp;A.themeTon='';D=cF}}
  if(D)['neg','inv','leve','echec','renie','frein','barre','inconnu','negP','debat','axe','contraste','cond'].forEach(function(k){L[k]=D[k]});
  // Hors des États-Unis : un pays étranger nommé, aucun repère américain ; pour des droits de douane, un pays étranger qui les impose.
  // Une dépêche sans pays (« Consumer prices rose less than forecast ») parle des États-Unis : le fil est américain.
  L.horsUS=!MT_NX_US.test(t)&&!A.poids&&MT_NX_AILLEURS.test(t)&&(A.theme!=='douane'||mtNxActeurEtr(t));
  if(L.horsUS&&!A.ton&&A.verdict==='double')A.verdict='neutre';
  if(L.horsUS&&/^(?:inflation|emploi|croissance|immobilier)$/.test(A.theme)){A.ampleur='faible';if(A.ton&&!MT_NX_GRANDES.test(t)){A.verdict='neutre';A.ton='';L.etr=true;if(A.niv==='important')A.niv=''}}
  // Un rendez-vous annoncé (« Powell to speak at 12:30 ET », « Nvidia earnings due after the bell ») : rien n'est encore dit ;
  // l'en-tête de résultats sans chiffre (« $AAPL Apple Q4 Earnings ») : rien n'est encore lu.
  if(!A.ton&&((MT_NX_AGENDA.test(en)&&!/\b(?:elections?|polls?|votes?|ballots?|referendum|parliament(?:ary)?)\b/i.test(en))||(L.entete=MT_NX_ENTETE.test(en)))){L.agenda=!L.entete;L.type='agenda';L.conf='haute';A.verdict='neutre';if(A.niv==='important')A.niv='';if(L.agenda&&!o.rouge)A.ampleur='faible';return A}
  // a bis) Une adjudication du Trésor chiffrée : une queue (rendement au-dessus du marché gris) = une demande faible, les rendements montent.
  var Ad=mtNxAdj(en);
  if(Ad){L.adj=Ad;L.type='adj';L.conf='moyenne';A.theme='taux';A.verdict=Ad.s>0?'favorable':Ad.s<0?'defavorable':'neutre';A.ton=Ad.s?A.verdict:'';
    A.ampleur=Ad.fort?'moyenne':'faible';if(o.rouge&&A.ampleur==='faible')A.ampleur='moyenne';A.niv=o.rouge?'urgent':Ad.fort&&!A.excl?'important':'';return A}
  // a) Des résultats d'entreprise chiffrés.
  var Rs=mtNxResultats(en);
  if(Rs){
    A.res=Rs;A.verdict=Rs.v;L.type='resultats';L.res=true;L.conf=L.contraste||L.neg||L.inv||Rs.tous&&Rs.tous.some(function(x){return x.txt})?'moyenne':'haute';
    A.theme=A.themes.indexOf('lourds')>=0||A.poids>0?'lourds':A.themes.indexOf('semis')>=0?'semis':'resultats';
    if(A.niv!=='urgent'&&(A.poids>=4||(Rs.v!=='neutre'&&Rs.force!=='légère')))A.niv='important';
    A.ampleur=A.poids>=5?(Rs.force==='forte'&&Rs.v!=='neutre'?'forte':'moyenne'):'faible';
    if(o.rouge&&A.ampleur==='faible')A.ampleur='moyenne';
    return A;
  }
  // b) Un géant qui relève ses investissements (capex) : bon pour les fournisseurs de puces, pèse sur ses marges.
  if(MT_NX_CAPEX.test(en)&&A.themes.some(function(k){return k==='lourds'||k==='ia'})){A.verdict='double';L.type='capex';L.capex=true;L.conf='moyenne';return A}
  if(MT_NX_CAPEX_BAS.test(en)&&(A.poids||A.themes.some(function(k){return k==='lourds'||k==='ia'||k==='semis'}))){A.verdict='defavorable';A.ton='defavorable';L.type='capex';L.capexBas=true;L.conf='moyenne';
    if(A.theme!=='lourds'&&A.theme!=='semis')A.theme='ia';if(A.ampleur==='faible')A.ampleur='moyenne';if(!A.niv&&!A.excl)A.niv='important';return A}
  // c) Une décision de la Fed : « comme prévu » (ou à plus de 70 % la veille d'après les contrats), elle est déjà dans les prix.
  var dec=MT_NX_DECISION.exec(en);
  if(dec){
    A.theme='fed';L.type='decision';var dv=dec[1].toLowerCase(),dph=en.slice(dec.index,dec.index+dec[0].length+20);L.dec=/^(?:cut|lower|trim|slash|reduc|eas)/.test(dv)?'baisse':/^(?:rais|hike|lift|increas|tighten)/.test(dv)?'hausse':/^(?:hold|held|keep|kept|leav|left|stand|stood|paus|maintain)/.test(dv)?'statu':/\b(?:cut|reduction)/i.test(dph)?'baisse':/\b(?:hike|increase)/i.test(dph)?'hausse':'statu';
    L.surp=MT_NX_SURPRISE.test(en);
    // Le message qui suit la décision (« Fed cuts rates by 25 bps, Powell says December cut not a foregone conclusion ») : son
    // ton l'emporte sur la décision elle-même, même sans « mais ».
    var j0=dec.index+dec[0].length,cD=mtNxTon(MT_NX_TH.fed,mtNxMasque(en).slice(j0)),vD=cD.p>cD.n?'favorable':cD.n>cD.p?'defavorable':'';
    if(!vD&&(MT_NX_ATTENDU.test(en)||mtNxVeille(L.dec)>=.7)&&!MT_NX_CONTRASTE.test(en)&&!L.surp){A.verdict='neutre';L.deja=true;L.conf='haute';A.ampleur='forte';A.niv=o.rouge?'urgent':'important';return A}
    if(vD){A.verdict=vD;A.ton=vD;D=cD;L.msg=true;cD.zones=cD.zones.map(function(z){return [z[0]+j0,z[1]]});['neg','inv','leve','echec','renie','frein','barre','inconnu','negP','debat','axe','contraste','cond'].forEach(function(k){L[k]=cD[k]})}
    // Sans signal de ton, une surprise se lit dans le sens de la décision (une baisse soutient, une hausse pèse).
    else if(L.surp&&!A.ton&&L.dec!=='statu'){A.verdict=L.dec==='baisse'?'favorable':'defavorable';A.ton=A.verdict}
    A.ampleur='forte';
    if(A.niv!=='urgent')A.niv='important';
  }
  // d) L'indépendance de la Fed mise en cause : défavorable, d'une ampleur moyenne.
  // Une menace écartée (« no plans to fire Powell », « won't fire Powell ») rassure : plutôt favorable. « Don't rule out » la garde.
  var mI=MT_NX_INDEP.exec(en);
  if(mI){A.theme='fed';L.type='discours';var fI=mtNxPortee(en,mI.index),nI=mtNxNegs(fI)%2===1,bI=MT_NX_BLOQUE.test(fI);
    if(nI!==bI){L.indepNon=true;L.indepBloc=bI;A.verdict='favorable';A.ton='favorable';if(nI&&!L.neg)L.neg=(fI+' '+mI[0]).trim();if(bI&&!L.inv)L.inv=(fI+' '+mI[0]).trim()}else{A.verdict='defavorable';L.indep=true}
    if(A.ampleur==='faible')A.ampleur='moyenne';if(!A.niv&&!A.excl)A.niv='important'}
  // e) Les paris du marché sur la Fed (« traders raise bets on a December cut »).
  if(MT_NX_PARIS.test(en)){A.theme='fed';L.paris=true;L.type='marche';if(!A.niv&&!A.excl)A.niv='important'}
  // e bis) Un responsable politique (pas la Fed) qui parle des taux ou de la Fed (« Trump: Powell should cut rates ») : une
  // pression, pas une décision — neutre, d'ampleur faible ; jamais lu comme le ton d'un membre de la Fed. Une nomination à
  // la Fed garde sa lecture.
  var pol=A.theme==='fed'&&!L.fedPre&&!L.indep&&!L.indepNon&&!L.dec&&!L.paris?MT_NX_POL.exec(en):null;
  if(pol&&MT_NX_NOMME.test(en))L.nomme=true;
  else if(pol&&/\b(?:fed|powell|warsh|fomc|rates?|cuts?|hikes?|interest|monetary)\b/i.test(en)){
    L.pression=true;L.pTon=A.ton||'';L.type='pression';L.conf='moyenne';
    A.qui=mtNxPolNom({t:en});
    A.verdict='neutre';A.ton='';A.ampleur='faible';if(A.niv==='important')A.niv='';
    return A;
  }
  // e ter) Pékin qui s'oppose à une mesure américaine (« China's MOFCOM: firmly opposes US chip export curbs, will take necessary
  // measures ») : ce n'est pas la mesure levée, c'est une riposte qui s'annonce (8 novembre 2026).
  if(/^(?:china|chinese|beijing|mofcom|china's|chinese (?:commerce|foreign) ministry)\b|^[^:]{0,40}\b(?:china|chinese|beijing|mofcom)\b[^:]{0,30}:/i.test(en)&&/\b(?:firmly |strongly |resolutely )?(?:oppos\w*|condemn\w*|slams?|criticiz\w*|protests?|deplores?|voices? (?:concerns?|opposition))\b/i.test(en)&&/\b(?:curbs?|controls?|restrictions?|tariffs?|sanctions?|ban|bans|blacklist\w*|entity list|export)\b/i.test(en)){
    var riposte=/\b(?:(?:take|taking) (?:necessary|resolute|firm|all necessary|countermeasures)|countermeasures?|retaliat\w*|respond (?:firmly|resolutely)|fight (?:back|to the end))\b/i.test(en);
    L.oppose=true;A.verdict=riposte?'defavorable':'neutre';A.ton=riposte?'defavorable':'';L.conf='moyenne';L.neg='';L.inv='';if(!riposte&&A.niv==='important')A.niv=''}
  // « constructive, but no agreement yet » : des pourparlers qui continuent, sans accord ni rupture.
  if(/^(?:douane|chine|geo)$/.test(A.theme)&&/\bno (?:agreement|deal|breakthrough|decision)(?: has been reached)? yet\b/i.test(en)&&/\b(?:constructive|productive|positive|good|progress|candid)\b/i.test(en)&&!/\b(?:collaps\w*|fail\w*|walk\w* out|break\w* down)\b/i.test(en)){A.verdict='neutre';A.ton='';L.frein='';L.attente=true}
  // f) Des droits de douane entre deux autres pays : les États-Unis ne sont pas concernés (lecture probable quand un autre pays est
  // nommé, incertaine sinon : une agence américaine inconnue du lexique peut s'y cacher).
  if(A.theme==='douane'&&L.horsUS){A.ampleur='faible';A.verdict='neutre';A.ton='';L.horsDouane=MT_NX_AILLEURS.test(en)?'moyenne':'basse';if(A.niv==='important')A.niv=''}
  if(A.theme==='chine'&&A.verdict==='favorable'&&/stimulus|support measures|reserve requirement|\brrr\b|loan prime|\blpr\b|pboc|people's bank|rate cuts?|cuts? (?:interest )?rates|\blower|relance/i.test(en)&&!/talks|deal|truce|agreement|tariff|trade|\bban|curb|export|restrict|licen|sanction/i.test(en)){L.relance=true;A.ampleur='faible'}
  // f bis) Une valeur seule, hors des poids lourds (« Oracle shares surge 30% ») : ce n'est pas le marché, l'indice bouge peu.
  var vs=A.theme==='marche'&&!A.soc?MT_NX_SEULE.exec(en):null;
  if(vs&&!MT_NX_PAS_SEULE.test(vs[1])){L.seule=vs[1];A.ampleur='faible';if(A.niv==='important')A.niv=''}
  // f bis 1) Un rapport de positions (CFTC, « net long ») : il dit ce que les gérants détiennent, pas ce qui arrive (8 novembre 2026).
  if(/\b(?:cftc|cot report|commitments of traders|net (?:long|short)s?(?: position(?:ing)?s?)?|positioning)\b/i.test(en)&&!/\b(?:fed|cut|hike|tariff|attack)\b/i.test(en)){L.positions=true;L.type='theme';L.conf='moyenne';A.theme='marche';A.verdict='neutre';A.ton='';A.ampleur='faible';if(A.niv==='important')A.niv='';return A}
  // f bis 2) Les réserves de change ou d'or d'une banque centrale (« China's gold reserves $306.41 billion at end-October vs … ») :
  // un chiffre suivi, jamais une tension commerciale (8 novembre 2026).
  if(/\b(?:foreign exchange|forex|fx|gold|currency) (?:reserves|holdings)\b|\bgold holdings\b/i.test(en)&&/\bvs\.?\b|\bversus\b|\bat end-\w+/i.test(en)){L.reserves=true;L.type='theme';L.conf='moyenne';A.verdict='neutre';A.ton='';A.ampleur='faible';if(A.niv==='important')A.niv='';return A}
  // f ter) La géopolitique, événement par événement (mtNxGeoEvt) — sauf un renversement que le moteur a lu (« halts strikes »,
  // « talks collapse »…), qui garde sa lecture.
  if((A.theme==='geo'||(A.theme==='autre'&&(A.themes.indexOf('geo')>=0||MT_NX_GEO_ANCRE.test(en))))&&!L.leve&&!L.inv&&!L.echec&&!L.renie){var Gv=mtNxGeoEvt(en,A);if(Gv){mtNxGeoApplique(A,L,Gv,o);return A}}
  // g) Les récapitulatifs de séance ne sont jamais importants.
  if(MT_NX_RECAP.test(t)&&A.niv==='important')A.niv='';
  if(MT_NX_RECAP.test(t)&&A.verdict==='neutre'&&A.theme!=='marche'&&A.themes.indexOf('marche')>=0)A.theme='marche';
  // h) Un responsable de la Fed qui prend nettement position est important ; le président de la Fed pèse plus.
  if(A.theme==='fed'&&L.fedPre){if(A.ton&&A.ton!=='double'&&!A.niv&&!A.excl)A.niv='important';if(L.chair)A.ampleur=mtNxAmpPlus(A.ampleur,1)}
  // i) Un titre d'inflation américaine au signal net est important.
  if(A.theme==='inflation'&&A.ton&&A.ton!=='double'&&!A.niv&&!A.excl&&!A.amorti&&!L.horsUS)A.niv='important';
  // j) Une condition (« if », « unless ») : l'effet reste limité tant qu'elle n'est pas remplie.
  if(L.cond&&A.ton)A.ampleur=mtNxAmpPlus(A.ampleur,-1);
  // k) Garder les taux, une pause, attendre (et rien d'autre de « faucon ») : selon le contexte de la Fed.
  if(A.theme==='fed'&&L.type!=='decision'&&!L.pression&&(R.k==='inflation'||R.k==='equilibre')&&A.verdict==='defavorable'&&D&&D.faible&&!D.contraste
    &&!/\b(?:cuts?|cutting|easing|reductions?)\b/i.test(en)){L.tient=R.k;L.pen=true;A.verdict=R.k==='inflation'?'favorable':'neutre';A.ton=A.verdict==='neutre'?'':A.verdict}
  // La fiabilité : sûre (une formule nette, sans négation ni « mais »), probable, incertaine (aucun signal, un titre exclu).
  if(L.type==='theme'||L.type==='decision'||L.type==='discours'||L.type==='marche'){
    var nS=D?D.p+D.n:0;
    var rs=t===en?mtNxMasque(en):t;if(D&&D.zones&&t===en)D.zones.slice().sort(function(a,b){return b[0]-a[0]}).forEach(function(z){rs=rs.slice(0,z[0])+' '+rs.slice(z[0]+z[1])});
    var risque=MT_NX_NEG.test(rs)||MT_NX_LEVE.test(rs)||MT_NX_RISQUE.test(rs)||!nS&&!L.indep&&!L.indepNon||nS<2&&t.split(' ').length>14||mtNxReste(rs,A)>=2;
    L.conf=!A.ton||A.excl?'basse':L.neg||L.inv||L.renie||L.frein||L.debat||L.contraste||L.cond||A.themeTon||(D&&(D.p&&D.n||D.faible))||risque?'moyenne':(A.theme==='fed'||nS>=2)?'haute':'moyenne';
    if((L.indep&&L.conf==='basse')||(L.type==='decision'&&L.conf==='haute'))L.conf='moyenne';
    if(L.type==='decision'&&L.surp&&A.ton&&!L.contraste)L.conf='haute';
    if(L.tient)L.conf='moyenne';
    if(L.horsDouane)L.conf=L.horsDouane;
    if(L.inconnu)L.conf='basse';
    if(L.etr)L.conf='moyenne';
    if(/\?\s*$/.test(t))L.conf='basse';
    if(L.type==='theme'&&A.theme==='fed'&&A.qui)L.type='discours';
  }
  return A;
}
/* Une annonce du calendrier (api/agenda) : l'indicateur, sa glose, et, une fois tombé, le chiffre lu dans le fil.
   Une annonce de la Fed (communiqué, projections, conférence, compte rendu, discours) se lit « selon le ton » (verdict
   neutre : la Communauté garde ses quatre valeurs) ; hors des États-Unis, l'ampleur est faible (sauf la Banque du Japon). */
function mtNxLireEvt(e,r){
  var A={kind:'cal',e:e,niv:'annonce',theme:'autre',verdict:'neutre',ampleur:'faible',ind:null,surprise:null,res:r||null,pays:e&&e.pays||'',lec:{type:'annonce',conf:'moyenne',nuances:[]}};
  if(!e)return A;
  var us=e.pays==='USD',I=us?mtNxInd(e.titre):null,R=mtNxRegime(),L=A.lec;A.R=R;
  if(!I&&us&&/speaks?|testif|remarks/i.test(e.titre)&&/fed|fomc|powell|warsh/i.test(e.titre))I=MT_NX_IND.filter(function(x){return x.k==='fed_discours'})[0];
  A.ind=I;A.theme=I?I.fam:'autre';
  A.ampleur=I?I.amp:e.impact==='High'?'moyenne':'faible';
  if(!us)A.ampleur=e.pays==='JPY'&&/rate|monetary|boj|bank of japan/i.test(e.titre)&&e.impact==='High'?'moyenne':'faible';
  if(e.impact==='Holiday'){L.conf='haute';A.avant=!r;return A}
  if(I&&I.type==='fed_evt'){
    A.selonTon=true;A.verdict='neutre';A.theme='fed';L.type='fed_evt';A.avant=!r;
    A.ampleur=/statement|press conf|projections|(?<!vice )chair|powell|warsh/i.test(e.titre)?'forte':/minutes|member|governor|vice|speaks?|testif/i.test(e.titre)?'moyenne':'faible';
    return A;
  }
  if(!I&&us&&/\b(?:trump|president)\b/i.test(e.titre)){A.politique='president';A.ampleur='moyenne'}
  else if(!I&&us&&/treasury sec|bessent/i.test(e.titre)){A.politique='tresor';A.ampleur='faible'}
  if(r){
    var S=mtNxSurprise(I,r.actuel,r.prevu||e.prevu);A.surprise=S;L.type='chiffre';
    if(I){var V=mtNxVerdictChiffre(I,S,R,r.prec||e.prec);A.verdict=V.v;A.ampleur=V.amp;L.conf=V.conf;L.pen=!!V.pen;L.fort=V.fort}
    else L.conf='haute';
  }
  // Avant le chiffre : les deux scénarios ; un indicateur à sens unique attend l'écart (« selon le chiffre »).
  else{A.avant=true;var sc=mtNxScenarios(I,R);A.scen=sc;A.verdict=sc?(sc[0].v===sc[1].v?sc[0].v:'neutre'):I&&I.haut===I.bas?I.haut:'neutre';
    L.pen=!!(sc&&R.k&&I.type==='activite'&&sc[0].v!==sc[1].v);L.conf=sc&&I.type!=='activite'?'haute':'moyenne'}
  return A;
}

/* ══════════ Les textes : ce qui s'est passé, pourquoi ça compte, la réaction habituelle ══════════
   Chaque thème : sens(A) (le titre en mots simples, son sujet nommé), pq (pourquoi ça compte), nq[verdict] (la réaction
   habituelle du Nasdaq, « d'habitude… », choisie par le verdict : elle ne peut pas le contredire), deux (une nouvelle à
   double tranchant : les deux scénarios). Ce sont des lectures des réactions habituelles du marché, jamais un conseil. */
function mtNxDe(n){return (/^[aeiouyhéèêâîôûAEIOUYHÉÈÊÂÎÔÛ]/.test(n)?'d’':'de ')+n}
function mtNxSelon(A,o){var k=A&&(A.ton||(A.verdict!=='neutre'?A.verdict:''));return (k&&o[k])||o.neutre||''}
var MT_NX_LIEU_TX={'le détroit d’Ormuz':'Par le détroit d’Ormuz passe environ un cinquième du pétrole consommé dans le monde.',
  'l’Iran':'L’Iran borde le détroit d’Ormuz, par où passe environ un cinquième du pétrole consommé dans le monde.',
  'l’Arabie saoudite':'L’Arabie saoudite est le premier exportateur de pétrole au monde.',
  'la mer Rouge':'La mer Rouge et le détroit de Bab el-Mandeb voient passer une grande part du commerce entre l’Asie et l’Europe.',
  'Taïwan':'Taïwan fabrique l’essentiel des puces les plus avancées du monde (TSMC), dont celles de Nvidia et d’Apple.',
  'la Russie':'La Russie est l’un des plus grands exportateurs de pétrole et de gaz.'};
var MT_NX_SYM={Nvidia:'NVDA',Apple:'AAPL',Microsoft:'MSFT',Amazon:'AMZN',Meta:'META','Alphabet (Google)':'GOOGL',Broadcom:'AVGO',Tesla:'TSLA'};
// Les résultats lus dans le titre, en une phrase : « Nvidia publie un chiffre d’affaires de 57,01 Md $ contre 54,92 Md $ attendus (+3,8 %). »
var MT_NX_MET={'revenue':'un chiffre d’affaires','revenue guidance':'une prévision de chiffre d’affaires','adj eps':'un bénéfice par action ajusté','eps':'un bénéfice par action',
  'sales':'des ventes','deliveries':'des livraisons','guidance':'une prévision','operating income':'un résultat d’exploitation','net income':'un bénéfice net',
  'eps guidance':'une prévision de bénéfice par action','sales guidance':'une prévision de ventes','growth guidance':'une prévision de croissance','revenue growth guidance':'une prévision de croissance du chiffre d’affaires','margin guidance':'une prévision de marge',
  'growth':'une croissance','revenue growth':'une croissance du chiffre d’affaires','sales growth':'une croissance des ventes','gross margin':'une marge brute','operating margin':'une marge d’exploitation',
  'net margin':'une marge nette','free cash flow':'un flux de trésorerie disponible','capex':'des investissements',
  'costs and expenses':'des coûts et dépenses','total costs and expenses':'des coûts et dépenses','cost and expenses':'des coûts et dépenses','operating expenses':'des charges d’exploitation','total operating expenses':'des charges d’exploitation',
  'operating costs':'des coûts d’exploitation','opex':'des charges d’exploitation','cost of revenue':'un coût des ventes','cost of revenues':'un coût des ventes','cost of sales':'un coût des ventes','cost of goods sold':'un coût des ventes',
  'expenses':'des dépenses','total expenses':'des dépenses','net loss':'une perte nette','operating loss':'une perte d’exploitation','loss per share':'une perte par action','net loss per share':'une perte par action','bookings':'des réservations','backlog':'un carnet de commandes','subscribers':'des abonnés','shipments':'des livraisons'};
// Ce qui est mesuré (« Azure », « Data Center ») : « une croissance d’Azure », « un chiffre d’affaires des centres de données ».
var MT_NX_QUAL={'data center':'des centres de données','automotive':'de l’automobile','auto':'de l’automobile','services':'des services','cloud':'du cloud','advertising':'de la publicité','gaming':'du jeu vidéo','iphone':'de l’iPhone','mac':'du Mac','ipad':'de l’iPad','search':'de la recherche'};
function mtNxResPhrase(A){var R=A.res;
  if(R&&(R.txt||!R.a)){var en=A.soc||A.qui||(/^([A-Z][\w.&'’-]*(?: [A-Z][\w.&'’-]*)?)\s+(?:Q[1-4]|FY\d*|H[12]|\d{4})\b/.exec(A.t||'')||[])[1]||'L’entreprise';
    var mots=(R.tous||[R]).map(function(x){return mtNxResMots(x)}).filter(Boolean);
    return en+' publie ses résultats : '+mots.join(' ; ')+'.'+mtNxResRx(R)}
  return mtNxResPhrase0(A)+mtNxResRx(R)}
// Une métrique en mots : « un chiffre d'affaires au-dessus des attentes », « une prévision de dépenses bien au-dessus des attentes ».
function mtNxResMots(x){
  if(!x)return '';
  if(!x.txt&&x.a)return (MT_NX_MET[x.met]||'un résultat')+' de '+String(x.a).split('–').map(mtNxFr).join('–')+(x.usd?' $':'')+' contre '+String(x.e).split('–').map(mtNxFr).join('–')+(x.usd?' $':'')+' attendus';
  var m=x.met.replace(/ guidance$/,''),nom=/expense|cost/.test(m)?'des dépenses':/capex/.test(m)?'des investissements':/operating income/.test(m)?'du résultat d’exploitation':/margin/.test(m)?'de la marge':/eps|earnings|profit/.test(m)?'du bénéfice':/revenue|sales/.test(m)?'du chiffre d’affaires':'';
  var haut=x.cout?x.v==='defavorable':x.v==='favorable',fort=x.force==='nette'?'bien ':'';
  return (x.guid?'une prévision'+(nom?' '+nom.replace(/^(?:du|des|de la) /,'de ').replace(/^de (?=[aeiouéè])/,'d’'):''):(nom?nom.replace(/^du /,'un ').replace(/^de la /,'une ').replace(/^des /,'des ').replace(/^un chiffre/,'un chiffre'):'un résultat'))+' '+fort+(haut?'au-dessus':'en dessous')+' des attentes';
}
function mtNxResRx(R){if(!R||!R.rx)return '';return ' L’action '+(R.rx.s<0?'recule':'monte')+(R.rx.p?' de '+mtNxN(R.rx.p,R.rx.p%1?1:0)+' %':'')+(R.rx.ah?' hors séance':'')+' : le marché a tranché.'}
function mtNxResPhrase0(A){var R=A.res,f=function(x){return String(x).split('–').map(mtNxFr).join('–')+(R.usd?' $':'')},ent=A.soc||A.qui||(/^([A-Z][\w.&'’-]*(?: [A-Z][\w.&'’-]*)?)\s+(?:Q[1-4]|FY\d*|H[12]|\d{4})\b/.exec(A.t||'')||[])[1]||'',q=(R.q||'').trim(),q=ent&&q.toLowerCase()===ent.toLowerCase()?'':q,
    nom=(MT_NX_MET[R.met.replace(/ ex-credits| excl\w* credits/,'')]||(/adds|additions/.test(R.met)?'des nouveaux abonnés':/users/.test(R.met)?'des utilisateurs':/margin/.test(R.met)?'une marge':'un résultat'))+(q?' '+(MT_NX_QUAL[q.toLowerCase()]||mtNxDe(q)):''),x=Math.abs(R.pct);
  var cpt=/^des /.test(nom),dd=R.pts&&Math.abs(Math.round(x*10)-Math.round(x)*10)<1e-9?0:1;
  return (ent||'L’entreprise')+(R.guid?' annonce ':' publie ')+(cpt?nom.replace(/^des /,'ses ')+' : '+f(R.a)+', contre ':nom+' de '+f(R.a)+' contre ')+f(R.e)+' attendus ('+(R.pct>=0?'+':'−')+mtNxN(x,dd)+(R.pts?' point'+(x>=2?'s':''):' %')+').'
    +(R.n>1&&R.v==='double'?' Les chiffres du titre vont dans les deux sens.':'')}
var MT_NX_DEC={baisse:'baisse',statu:'maintient',hausse:'relève'};
// Les membres du gouvernement américain qu'un titre fait parler des droits de douane (le président, ses ministres et conseillers).
var MT_NX_GOUV=/^(?:Trump|Bessent|Lutnick|Greer|Navarro|Hassett|Leavitt|Vance|Rubio)$/;
// Un responsable politique américain en tête d'un titre (« Trump: … », « US President Trump says … », « WH Sr. Adviser
// Hassett: … », « White House: … ») : ce n'est pas la Fed qui parle. Une nomination à la Fed (MT_NX_NOMME) garde sa lecture.
var MT_NX_POL=/^(?:the\s+)?(?:(?:us|u\.s\.)\s+)?(?:(?:president|vice president|vp|treasury sec(?:retary)?\.?|commerce sec(?:retary)?\.?|wh sr\.? adviser|white house(?:'s)?(?: press secretary| adviser)?)\s+)?(?:donald\s+|scott\s+|howard\s+|kevin\s+|jd\s+)?(trump|bessent|lutnick|greer|navarro|hassett|leavitt|vance|rubio|white house)\b/i;
function mtNxPolNom(A){if(A.qui&&MT_NX_GOUV.test(A.qui))return A.qui;var m=MT_NX_POL.exec(A.t||'');
  return m?(/^white house$/i.test(m[1])?'La Maison-Blanche':m[1].charAt(0).toUpperCase()+m[1].slice(1).toLowerCase()):''}
var MT_NX_NOMME=/\b(?:nominat\w*|picks?|picked|choos\w*|chose|appoint\w*|names?|named|successor|next fed chair|front-?runner|candidates?|shortlist\w*|contenders?|in the running)\b/i;
// L'axe des taux d'une lecture de la Fed : celui des signaux lus, sinon une hausse quand la Fed penche vers une hausse.
function mtNxAxe(A){var L=A.lec||{};return L.axe||(A.R&&A.R.k==='inflation'?'hausse':'')}
var MT_NX_MONDE=/\b(?:global|world(?:wide)?|international)\b/i,MT_NX_LIQ_R=mtNxRe(MT_NX_LIQ),MT_NX_QT=/quantitative tightening|\bqt\b|balance sheet|runoff/i,MT_NX_VIX=/\bvix\b|volatility index|fear gauge/i,MT_NX_FRAPPE=/strike|attack|missile|bomb|shell|offensive|war\b|fighting/i;
var MT_NX_CAPEX_NQ='D’habitude, un coup de frein sur les dépenses d’IA pèse sur les fabricants de puces (Nvidia, Broadcom) et sur tout le Nasdaq, comme en avril 2025.';
var MT_NX_TX={
  fed:{sens:function(A){var L=A.lec||{},q=A.qui?A.qui+(L.chair?' (président de la Fed)':''):'';
      var J=/\b(?:supreme court|court|judges?)\b/i.test(A.t||'');
      if(L.indepNon)return L.indepBloc?'Le renvoi d’un membre de la Fed est bloqué'+(J?' par la justice':'')+' : la menace sur son indépendance s’éloigne.':(mtNxPolNom(A)||'La Maison-Blanche')+' écarte un renvoi à la Fed : la menace sur son indépendance s’éloigne.';
      if(L.pression)return A.qui+(L.pTon==='favorable'?' presse la Fed de baisser ses taux':L.pTon==='defavorable'?' s’en prend à la politique de la Fed':' parle de la Fed')+' : ce n’est pas la Fed qui parle, et c’est elle qui décide.';
      if(L.nomme)return mtNxSelon(A,{favorable:'Une nomination à la Fed jugée plutôt « colombe » : des baisses de taux plus probables.',defavorable:'Une nomination à la Fed jugée plutôt « faucon » : moins de baisses de taux.',
        neutre:'Une nomination à la Fed : le marché la lit selon le profil du candidat, plutôt « colombe » ou plutôt « faucon ».'});
      if(L.tient)return (q?q+' : ':'')+(L.tient==='inflation'?'garder les taux inchangés plutôt que de les monter — un signal plutôt « colombe » quand la Fed penche vers une hausse.':'garder les taux inchangés — ce que le marché attend déjà.');
      if(L.dec&&L.surp)return 'La Fed '+MT_NX_DEC[L.dec]+' ses taux'+(/(?:more|bigger|larger|deeper) than expected/i.test(A.t||'')?' plus que prévu':', contre toute attente')
        +mtNxSelon(A,{favorable:' : une surprise « colombe ».',defavorable:' : une surprise « faucon ».',neutre:'.'});
      if(L.dec)return 'La Fed '+MT_NX_DEC[L.dec]+' ses taux'+(L.deja?', comme prévu.':'.')+(L.deja?'':L.msg?mtNxSelon(A,{favorable:' Le message penche vers d’autres baisses.',defavorable:' Le message penche vers une pause, voire un tour de vis.',double:' Le message part dans les deux sens.',neutre:''})
        :mtNxSelon(A,{favorable:' Une baisse soutient d’habitude le Nasdaq, d’autant plus si elle n’était pas tout à fait attendue.',defavorable:' Une hausse pèse d’habitude sur le Nasdaq, d’autant plus si elle n’était pas attendue.',neutre:''}));
      if(L.indep)return L.fedPre?(q||'Un responsable de la Fed')+' met en garde : l’indépendance de la Fed est en cause.':J&&!mtNxPolNom(A)?'La justice ouvre la voie au renvoi d’un membre de la Fed : son indépendance est remise en cause.':(mtNxPolNom(A)||(q&&!/powell/i.test(q)?q:'La Maison-Blanche'))+' s’en prend à la Fed : son indépendance est remise en cause.';
      if(A.verdict==='favorable'&&MT_NX_LIQ_R.test(A.t||''))return (q?q+' : l':'L')+'a Fed ajoute des liquidités (achats de titres du Trésor, opérations de pension) : un soutien pour les marchés, sans baisser ses taux.';
      if(MT_NX_QT.test(A.t||'')&&(A.verdict==='favorable'||A.verdict==='defavorable'))return (q?q+' : l':'L')+'a réduction du bilan de la Fed (le « QT »)'+(A.verdict==='favorable'?' s’arrête : plus de liquidités, un signal plutôt « colombe ».':' continue : moins de liquidités, un signal plutôt « faucon ».');
      // Le verdict lu dans le mouvement du marché (« Nasdaq erases gains after Powell remarks ») : c'est le marché qui juge le message.
      if(A.themeTon==='marche'&&(A.verdict==='favorable'||A.verdict==='defavorable'))return 'Le marché '+(A.verdict==='favorable'?'monte':'recule')+' après '+(q||(/\bpowell\b/i.test(A.t||'')?'Powell':'la Fed'))+' : il lit le message comme plutôt '+(A.verdict==='favorable'?'« colombe ».':'« faucon ».');
      if(L.paris)return mtNxSelon(A,{favorable:'Le marché parie davantage sur une baisse de taux de la Fed.',defavorable:'Le marché parie moins sur une baisse de taux de la Fed.',neutre:'Le marché revoit ses paris sur la Fed.'});
      if(/dot plot|projections/i.test(A.t||'')&&(!q||/(?:dot plot|projections) (?:shows?|signals?|sees?|points?|indicates?)|median/i.test(A.t||'')))return 'Les projections de la Fed (le « dot plot »)'+mtNxSelon(A,{defavorable:' annoncent moins de baisses de taux qu’avant : un signal plutôt « faucon ».',favorable:' annoncent davantage de baisses de taux : un signal plutôt « colombe ».',neutre:' ne changent pas vraiment la trajectoire attendue.'});
      var ax=mtNxAxe(A);
      if(L.debat)return (q||'La Fed')+' : le comité est partagé, le message part dans les deux sens.';
      return (q||'La Fed')+mtNxSelon(A,{defavorable:ax==='hausse'?' se montre plutôt « faucon » : une hausse de taux devient possible.':ax==='baisse'?' se montre plutôt « faucon » : les baisses de taux s’éloignent.':' se montre plutôt « faucon » : la porte se ferme à de nouvelles baisses de taux, voire s’ouvre à une hausse.',
        favorable:ax==='hausse'?' se montre plutôt « colombe » : une hausse de taux s’éloigne.':' se montre plutôt « colombe » : la porte s’ouvre à des baisses de taux.',
        double:' envoie des signaux dans les deux sens.',neutre:' s’exprime sans pencher clairement d’un côté.'})},
    pq:'Les taux de la Fed fixent le prix de l’argent pour toute l’économie. Le Nasdaq, plein de valeurs de croissance dont les profits sont attendus loin dans le futur, est l’indice le plus sensible aux taux : chaque mot sur leur suite fait bouger les rendements, puis les cours.',
    nq:{favorable:function(A){return MT_NX_LIQ_R.test(A.t||'')?MT_NX_TX.fed.nq.liq:A.lec&&A.lec.indepNon?'D’habitude, quand la menace sur l’indépendance de la Fed s’éloigne, le dollar se reprend, les taux longs se détendent et le Nasdaq en profite.'
        :A.lec&&A.lec.paris?'D’habitude, des paris plus forts sur une baisse de taux font reculer les rendements et soutiennent le Nasdaq.':'D’habitude, un ton plus accommodant fait baisser les rendements et soutient le Nasdaq.'},
      liq:'D’habitude, des liquidités en plus soutiennent les actifs risqués, le Nasdaq en tête, même sans baisse de taux.',
      defavorable:function(A){var L=A.lec||{};return L.indep?'D’habitude, une attaque contre l’indépendance de la Fed fait reculer le dollar et monter les taux longs : le marché craint une Fed sous pression, ce qui pèse sur le Nasdaq.'
        :L.paris?'D’habitude, des paris moins forts sur une baisse de taux font monter les rendements et pèsent sur le Nasdaq.':'D’habitude, un ton plus ferme fait monter les rendements et pèse sur le Nasdaq, d’abord sur les valeurs les plus chères.'},
      neutre:function(A){return A.lec&&A.lec.nomme?'D’habitude, le marché lit une nomination à la Fed selon le profil du candidat : un président jugé « colombe » fait baisser les rendements et soutient le Nasdaq, un « faucon » fait l’inverse.'
        :A.lec&&A.lec.pression?'D’habitude, un appel politique à baisser les taux bouge peu le marché : la Fed décide seule, et le marché écoute ses membres. Il pèse davantage s’il met en cause son indépendance (le dollar recule, les taux longs montent).'
        :A.lec&&A.lec.deja?'D’habitude, la décision elle-même est déjà dans les prix : ce sont le communiqué, les projections et la conférence de presse qui font bouger le marché, souvent fortement.'
        :'D’habitude, un discours sans surprise bouge peu le marché : c’est l’écart avec ce qui était attendu qui compte, et le président de la Fed pèse le plus.'},
      double:'D’habitude, le marché retient la partie du message qui surprend le plus : le rendement à 2 ans dit vite laquelle.'}},
  taux:{sens:function(A){var J=A.lec&&A.lec.adj;if(J){var x=J.pb!==null?mtNxN(Math.abs(J.pb),Math.abs(J.pb)%1?1:0)+' pb':'',c=J.btc?'couverture '+mtNxN(J.btc[0],2)+' contre '+mtNxN(J.btc[1],2):'';
      return 'Adjudication de dette américaine'+(J.ech?' à '+J.ech+' ans':'')+' : '+(J.pb===null?'':J.pb>=.5?'rendement '+x+' au-dessus du marché avant l’adjudication (une « queue »)':J.pb<=-.5?'rendement '+x+' sous le marché avant l’adjudication':'rendement conforme au marché')
        +(c?(J.pb===null?'':', ')+c:'')+mtNxSelon(A,{defavorable:' : la demande est faible, les rendements montent.',favorable:' : la demande est forte, les rendements reculent.',neutre:' : rien de notable.'})}
      return 'Les rendements des obligations du Trésor américain'+mtNxSelon(A,{defavorable:' montent : emprunter coûte plus cher.',favorable:' baissent : l’argent coûte moins cher.',neutre:' (le taux auquel les États-Unis empruntent) sont au cœur de ce titre.'})},
    pq:'Le rendement à 10 ans sert de référence pour valoriser les actions : plus il monte, moins les profits futurs des valeurs de croissance valent aujourd’hui. Le Nasdaq y est le plus sensible des grands indices.',
    nq:{favorable:'D’habitude, des rendements qui baissent soutiennent le Nasdaq, surtout les valeurs technologiques les plus chères.',
      defavorable:'D’habitude, des rendements qui montent vite pèsent sur le Nasdaq, davantage que sur le Dow Jones.',
      neutre:'D’habitude, tant que les rendements restent stables, l’effet sur le Nasdaq est faible.',
      double:'D’habitude, c’est le sens que prennent les rendements à 2 et 10 ans qui tranche.'}},
  inflation:{sens:function(A){var t=mtNxSelon(A,{favorable:'un signe que l’inflation ralentit.',defavorable:'un signe que l’inflation résiste, ou repart.',neutre:'une nouvelle sur les prix, sans signal net.'});
      return A.lec&&A.lec.horsUS?'Hors des États-Unis : '+t:t.charAt(0).toUpperCase()+t.slice(1)},
    pq:'L’inflation décide de la suite des taux de la Fed : plus elle résiste, plus les taux restent hauts longtemps, et plus les valeurs de croissance en souffrent.',
    nq:{favorable:'D’habitude, une inflation qui ralentit fait baisser les rendements et soutient le Nasdaq.',
      defavorable:'D’habitude, une inflation plus forte que prévu fait monter les rendements, et le Nasdaq recule, souvent nettement.',
      neutre:'D’habitude, l’effet dépend de l’écart avec ce qui était attendu ; sans surprise, il reste faible.',
      double:'D’habitude, le marché retient d’abord le chiffre d’inflation le plus suivi (le CPI sous-jacent).'}},
  emploi:{sens:function(A){return 'Une nouvelle sur le marché du travail '+(A.lec&&A.lec.horsUS?'hors des États-Unis':'américain')+mtNxSelon(A,{defavorable:' : des suppressions de postes, ou une récession, qui inquiètent.',favorable:' : un emploi qui tient sans surchauffer.',double:' : un signal à double tranchant.',neutre:'.'})},
    pq:'L’emploi dit si l’économie tient, et si la Fed a de la marge pour baisser ses taux : c’est l’autre moitié de sa mission, avec l’inflation.',
    nq:{double:'À double tranchant : un emploi solide rassure sur la croissance mais éloigne les baisses de taux ; un emploi qui faiblit rapproche les baisses de taux mais fait craindre un ralentissement.',
      defavorable:'D’habitude, des licenciements en masse font craindre une récession : les actions reculent, même quand les taux baissent.',
      favorable:'D’habitude, un emploi qui se détend sans casser rapproche les baisses de taux : plutôt un soutien.',
      neutre:function(A){return A.lec&&A.lec.horsUS?'D’habitude, peu d’effet direct sur le Nasdaq : ce n’est pas l’économie américaine.':'D’habitude, peu d’effet sans chiffre officiel.'}},
    deux:[{t:'Si l’emploi tient bien',x:'La croissance rassure, mais les baisses de taux s’éloignent : les rendements montent.'},
      {t:'S’il faiblit',x:'Les baisses de taux se rapprochent, mais la peur d’un ralentissement peut l’emporter.'}]},
  croissance:{sens:function(A){return 'Une nouvelle sur l’activité ou la consommation '+(A.lec&&A.lec.horsUS?'hors des États-Unis':MT_NX_MONDE.test(A.t||'')&&!MT_NX_US.test(A.t||'')?'dans le monde':'aux États-Unis')+mtNxSelon(A,{favorable:' : l’économie tient bien.',defavorable:' : des signes de ralentissement.',double:' : un signal à double tranchant.',neutre:'.'})},
    pq:'La croissance porte les profits des entreprises, mais une économie trop forte retarde les baisses de taux : le marché pèse les deux à chaque chiffre.',
    nq:{double:'À double tranchant : une économie forte soutient les profits mais garde les taux hauts ; une économie qui ralentit rapproche les baisses de taux mais fait craindre une récession.',
      favorable:'D’habitude, une économie qui tient sans surchauffer soutient le Nasdaq.',
      defavorable:'D’habitude, la peur d’une récession fait reculer les actions, même quand les taux baissent.',
      neutre:function(A){return A.lec&&A.lec.horsUS?'D’habitude, peu d’effet direct sur le Nasdaq : ce n’est pas l’économie américaine.':'D’habitude, peu d’effet sans chiffre officiel.'}},
    deux:[{t:'Si l’activité est forte',x:'Bon pour les profits, mais les taux peuvent rester hauts plus longtemps.'},
      {t:'Si elle ralentit',x:'Les taux peuvent baisser plus vite, mais la peur d’une récession monte.'}]},
  douane:{sens:function(A){var t=A.t||'';
      if(A.lec&&A.lec.horsUS)return 'Des droits de douane entre deux autres pays : les États-Unis ne sont pas directement concernés.';
      if(A.verdict==='favorable'&&/strikes? down|struck down|rules? against|invalidat|unlawful|illegal|court/i.test(t))return 'Un tribunal annule des droits de douane américains.';
      if(A.verdict==='favorable'&&/come down|coming down|go down|going down|lower|reduc|slash|halv|\bcut/i.test(t))return 'Une baisse des droits de douane est annoncée ou envisagée.';
      if(A.verdict==='favorable'&&(A.lec&&A.lec.leve||/\b(?:lift|scrap|remov|rescind|suspend|halt|withdr|drop|eliminat|abolish|waiv)\w*|\broll\w* back/i.test(t)))return 'Des droits de douane levés, suspendus ou annulés : une détente.';
      if(A.verdict==='defavorable'&&A.lec&&A.lec.echec)return 'Des négociations commerciales échouent : la menace de nouveaux droits de douane revient.';
      if(A.verdict==='defavorable'&&A.lec&&A.lec.renie)return 'Une détente promise sur les droits de douane est abandonnée : la menace revient.';
      if(A.verdict==='defavorable'&&/\b(?:investigation|probe|inquiry)\b/i.test(t))return 'Une enquête commerciale américaine'+(/section (?:232|301)/i.test(t)?' (Section '+/section (232|301)/i.exec(t)[1]+')':'')+', qui précède souvent de nouveaux droits de douane.';
      // Celui qui parle, quand c'est un membre du gouvernement américain (« Trump says … », « Bessent: … ») ; jamais une agence de presse.
      var q=A.qui&&MT_NX_GOUV.test(A.qui)?A.qui:'';
      if(A.verdict==='defavorable'&&A.lec&&A.lec.negP&&A.lec.neg)return (q?q+' écarte une détente sur les droits de douane':'Une détente sur les droits de douane est écartée ou limitée')+' (exemption, baisse ou pause) : la menace demeure.';
      if(q)return mtNxSelon(A,{defavorable:q+' évoque de nouveaux droits de douane, ou la menace d’en imposer.',favorable:q+' évoque une détente sur les droits de douane : un accord, une pause ou des exemptions.',
        double:q+' parle de droits de douane, avec des signaux dans les deux sens.',neutre:q+' parle de droits de douane et de commerce, sans décision.'});
      return mtNxSelon(A,{defavorable:'De nouveaux droits de douane, ou la menace d’en imposer.',favorable:'Une détente sur les droits de douane : un accord, une pause ou des exemptions.',
        double:'Des droits de douane, avec des signaux dans les deux sens.',neutre:'Une nouvelle sur les droits de douane et le commerce, sans décision.'})},
    pq:'Les droits de douane renchérissent ce que les États-Unis importent : ils rognent les marges des entreprises (Apple, les fabricants de puces, l’automobile), peuvent relancer l’inflation et attirer des représailles.',
    nq:{defavorable:'D’habitude, une escalade sur les droits de douane fait reculer le Nasdaq, parfois très fort, comme en avril 2025.',
      favorable:'D’habitude, une détente commerciale fait rebondir le Nasdaq, d’abord les valeurs exposées à la Chine et aux puces.',
      neutre:function(A){return A.lec&&A.lec.horsUS?'D’habitude, peu d’effet sur le Nasdaq : les États-Unis ne sont pas directement concernés.':'D’habitude, tant que rien n’est décidé, l’effet reste limité : c’est la décision, et son ampleur, qui comptent.'},
      double:'D’habitude, le marché réagit d’abord à la mesure la plus spectaculaire, puis attend de voir ce qui sera vraiment appliqué.'}},
  chine:{sens:function(A){var L=A.lec||{};if(L.relance)return 'La Chine soutient son économie (banque centrale ou plan de relance) : un léger soutien pour l’appétit pour le risque, surtout pour les valeurs exposées à la Chine.';
      if(L.renie&&A.verdict==='defavorable')return 'Pékin ou Washington revient sur un apaisement promis : les tensions reviennent.';
      if(L.leve&&A.verdict==='favorable')return 'Une restriction levée ou assouplie entre Washington et Pékin : un apaisement.';
      if(L.echec&&A.verdict==='defavorable')return 'Des négociations avec la Chine échouent : les tensions reviennent.';
      return mtNxSelon(A,{favorable:'Une nouvelle plutôt rassurante sur la Chine : un soutien à son économie, ou un apaisement avec Washington.',
      defavorable:'Des tensions avec la Chine : restrictions, sanctions ou représailles.',neutre:'Une nouvelle sur l’économie chinoise ou ses échanges avec Washington, sans mesure concrète.'})},
    pq:'La Chine est à la fois un grand marché et un fournisseur clé de la tech américaine (Apple, Nvidia, les puces, les terres rares) : ses relations avec Washington pèsent sur les poids lourds du Nasdaq.',
    nq:{favorable:function(A){return A.lec&&A.lec.relance?'D’habitude, un soutien de Pékin à son économie aide un peu l’appétit pour le risque ; l’effet sur le Nasdaq reste limité.':'D’habitude, un apaisement avec la Chine soutient les valeurs les plus exposées (Apple, Nvidia, les puces).'},
      defavorable:'D’habitude, des restrictions ou des représailles pèsent sur les fabricants de puces et sur Apple.',
      neutre:'D’habitude, peu d’effet sans mesure concrète.',double:'D’habitude, le marché attend la mesure concrète avant de trancher.'}},
  geo:{sens:function(A){var l=A.lieux&&A.lieux.length?' ('+mtNxEt(A.lieux)+')':'',L=A.lec||{};
      if(L.leve&&A.verdict==='favorable'&&MT_NX_FRAPPE.test(L.inv||''))return 'Des frappes ou des attaques s’arrêtent'+l+' : la tension retombe.';
      if(L.renie&&A.verdict==='defavorable')return 'Un apaisement promis est abandonné'+l+' : la tension peut remonter.';
      if((L.echec||L.leve||MT_NX_APAIS.test(L.neg||''))&&A.verdict==='defavorable')return 'Une trêve ou des négociations échouent'+l+' : la tension remonte.';
      return mtNxSelon(A,{favorable:'Une tension géopolitique qui s’apaise'+l+' : trêve, accord ou fin d’une alerte.',defavorable:'Une tension géopolitique'+l+' : attaque, menace ou escalade.',
        double:'Une tension géopolitique'+l+', avec des signaux dans les deux sens.',neutre:'Une nouvelle géopolitique'+l+'.'})},
    pq:function(A){var L=(A.lieux||[]).filter(function(l){return !(l==='l’Iran'&&A.lieux.indexOf('le détroit d’Ormuz')>=0)}).map(function(l){return MT_NX_LIEU_TX[l]}).filter(Boolean);
      return 'Le marché déteste l’incertitude : une escalade fait monter le pétrole et les valeurs refuges (or, obligations), et pousse à vendre les actifs risqués comme les actions technologiques.'+(L.length?' '+L.slice(0,2).join(' '):'')},
    nq:{defavorable:'D’habitude, une escalade fait reculer le Nasdaq et monter le pétrole, l’or et les obligations : les valeurs refuges.',
      favorable:'D’habitude, une détente fait reculer le pétrole et soutient les actions.',
      neutre:'D’habitude, peu d’effet tant que rien ne se passe sur le terrain ou sur le pétrole.',
      double:'D’habitude, c’est le pétrole qui transmet le choc au Nasdaq : regarde son prix.'}},
  lourds:{sens:function(A){if(A.lec&&A.lec.res)return mtNxResPhrase(A);
      if(A.lec&&A.lec.capex)return (A.soc||'Un géant de la tech')+' relève ses investissements : bon pour les fournisseurs de puces, mais cela pèse sur ses marges.';
      if(A.lec&&A.lec.capexBas)return MT_NX_TX.ia.sens(A);
      var n=A.soc||'l’un des poids lourds du Nasdaq';
      return 'Une nouvelle '+mtNxDe(n)+(A.poids?', qui pèse environ '+A.poids+' % du Nasdaq 100':'')+mtNxSelon(A,{favorable:' : plutôt une bonne nouvelle pour l’action.',defavorable:' : plutôt une mauvaise nouvelle pour l’action.',neutre:'.'})},
    pq:'Les huit plus grosses valeurs font près de la moitié du Nasdaq 100 : ce qui arrive à l’une d’elles fait bouger tout l’indice.',
    nq:{favorable:function(A){return 'D’habitude, une bonne nouvelle pour '+(A.soc||'un poids lourd')+' tire le Nasdaq vers le haut'+(A.poids>=5?', d’autant plus qu’il pèse lourd dans l’indice':'')+'.'},
      defavorable:function(A){return A.lec&&A.lec.capexBas?MT_NX_CAPEX_NQ:'D’habitude, une mauvaise nouvelle pour '+(A.soc||'un poids lourd')+' tire le Nasdaq vers le bas'+(A.poids>=5?', d’autant plus qu’il pèse lourd dans l’indice':'')+'.'},
      neutre:'D’habitude, sans chiffre ni décision, l’effet sur l’indice reste limité.',
      double:function(A){return A.lec&&A.lec.capex?'D’habitude, des investissements plus lourds font monter les fournisseurs de puces, mais peuvent peser sur l’action de l’entreprise qui dépense : l’effet sur l’indice dépend de qui pèse le plus.'
        :'D’habitude, l’action réagit d’abord à la partie la plus chiffrée de la nouvelle.'}}},
  semis:{sens:function(A){if(A.lec&&A.lec.res)return mtNxResPhrase(A);
      if(A.verdict==='defavorable'&&/licen[cs]|export control|export curb|export ban|restrict/i.test(A.t||''))return 'Washington restreint les ventes de puces (licences ou contrôles à l’exportation).';
      if(A.verdict==='favorable'&&A.lec&&A.lec.leve)return 'Une restriction sur les puces est levée ou assouplie : les ventes peuvent reprendre.';
      return mtNxSelon(A,{defavorable:'Une mauvaise nouvelle pour les semi-conducteurs (résultats, prévisions, restrictions ou enquête).',
      favorable:'Une bonne nouvelle pour les semi-conducteurs (résultats, commandes, contrats ou autorisations).',neutre:'Une nouvelle sur les semi-conducteurs, sans chiffre ni décision.'})},
    pq:'Les puces sont au cœur du boom de l’IA : Nvidia, Broadcom, AMD et les autres fabricants pèsent de plus en plus lourd dans le Nasdaq 100, et bougent fort.',
    nq:{favorable:'D’habitude, les semi-conducteurs montent ensemble et entraînent le Nasdaq.',defavorable:'D’habitude, les semi-conducteurs baissent ensemble et pèsent sur tout le Nasdaq.',
      neutre:'D’habitude, peu d’effet sans chiffre ni décision.',double:'D’habitude, le secteur réagit d’abord à la partie la plus chiffrée de la nouvelle.'}},
  resultats:{sens:function(A){return A.lec&&A.lec.res?mtNxResPhrase(A):'Des résultats trimestriels'+(A.soc?' : '+A.soc:'')+mtNxSelon(A,{favorable:', meilleurs que prévu.',defavorable:', décevants.',neutre:'.'})},
    pq:'Les résultats, et surtout les prévisions pour la suite (la « guidance »), font bouger l’action ; ceux d’un poids lourd font bouger tout l’indice.',
    nq:{favorable:'D’habitude, de bons résultats d’un grand nom soutiennent tout son secteur.',defavorable:'D’habitude, une déception d’un grand nom pèse sur tout son secteur.',
      neutre:'D’habitude, l’effet dépend de l’écart avec ce qui était attendu, et des prévisions.',double:'D’habitude, les prévisions comptent plus que le trimestre écoulé.'}},
  petrole:{sens:function(A){return mtNxSelon(A,{favorable:'Le pétrole recule, ou l’offre augmente.',defavorable:'Le pétrole monte, ou l’offre se réduit.',neutre:'Une nouvelle sur le pétrole, sans mouvement net.'})},
    pq:'Un pétrole cher relance l’inflation (essence, transport) et pèse sur la consommation : la Fed a alors moins de marge pour baisser ses taux.',
    nq:{favorable:'D’habitude, un pétrole qui reflue soulage l’inflation : plutôt un soutien pour le Nasdaq.',defavorable:'D’habitude, une flambée du pétrole pèse sur le Nasdaq, surtout si elle dure.',
      neutre:'D’habitude, peu d’effet sur le Nasdaq tant que le prix ne bouge pas fort.',double:'D’habitude, c’est le prix du baril qui tranche.'}},
  dollar:{sens:function(A){return /carry|yen|boj|bank of japan|japon/i.test((A.t||'')+' '+(A.fr||''))?'Le yen ou la Banque du Japon bougent : le « carry trade » (emprunter en yens pour acheter des actifs plus risqués) peut se dénouer.'
      :mtNxSelon(A,{defavorable:'Le dollar se renforce.',favorable:'Le dollar recule.',neutre:'Une nouvelle sur le dollar et les devises.'})},
    pq:'Un dollar fort réduit ce que les géants américains gagnent à l’étranger ; un yen qui remonte brutalement peut forcer des ventes en chaîne, comme en août 2024.',
    nq:{favorable:'D’habitude, un dollar plus faible soutient les multinationales américaines.',
      defavorable:function(A){return /carry|yen|boj|bank of japan|japon/i.test((A.t||'')+' '+(A.fr||''))?'D’habitude, un yen qui remonte vite force à dénouer le carry trade : les actifs les plus risqués, Nasdaq en tête, reculent.':'D’habitude, un dollar qui grimpe vite pèse sur les actions.'},
      neutre:'D’habitude, peu d’effet sur le Nasdaq.',double:'D’habitude, c’est l’ampleur du mouvement qui compte.'}},
  marche:{sens:function(A){var L=A.lec||{};if(!L.seule&&MT_NX_VIX.test(A.t||''))return 'Le VIX, l’indice de la peur'+mtNxSelon(A,{favorable:', recule : le marché se rassure.',defavorable:', monte : le marché se couvre contre une baisse.',neutre:', bouge peu.',double:', hésite.'});
      if(L.seule)return 'L’action '+L.seule+mtNxSelon(A,{favorable:' monte',defavorable:' recule',neutre:' bouge'})+(A.mv?' de '+String(A.mv).replace('.',',')+' %':'')+' : une valeur seule, hors des poids lourds du Nasdaq 100.';
      if(MT_NX_RECAP.test(A.t||'')&&A.verdict==='neutre')return 'Un point de séance avant un rendez-vous : le marché attend, sans nouvelle.';
      return 'Un mouvement du marché lui-même'+(A.mv?' ('+String(A.mv).replace('.',',')+' %)':'')+'.'},
    pq:'Le titre décrit ce que fait le marché, sans toujours dire pourquoi : les titres juste avant, dans le fil, le disent souvent.',
    nq:{favorable:function(A){return A.lec&&A.lec.seule?'D’habitude, l’indice bouge peu pour une valeur seule, sauf si elle entraîne tout son secteur (les puces, l’IA, le cloud).':MT_NX_VIX.test(A.t||'')?'D’habitude, un VIX qui recule va avec un Nasdaq qui monte : les vendeurs se calment.':'Le marché monte : d’habitude, un mouvement de cette taille fait aussi monter la volatilité de la séance.'},
      defavorable:function(A){return A.lec&&A.lec.seule?'D’habitude, l’indice bouge peu pour une valeur seule, sauf si elle entraîne tout son secteur (les puces, l’IA, le cloud).':MT_NX_VIX.test(A.t||'')?'La volatilité monte : le marché se couvre, d’habitude le Nasdaq recule.':'Le marché baisse : d’habitude, un mouvement de cette taille fait aussi monter la volatilité de la séance.'},
      neutre:'D’habitude, un simple point de marché ne change pas la tendance.',double:'D’habitude, un marché qui hésite bouge dans les deux sens.'}},
  budget:{sens:function(A){return mtNxSelon(A,{favorable:'Un accord budgétaire aux États-Unis, qui écarte un risque.',defavorable:'Un risque budgétaire aux États-Unis : fermeture de l’État fédéral, plafond de la dette ou note dégradée.',neutre:'Une nouvelle sur le budget américain, sans décision.'})},
    pq:'Une fermeture de l’État fédéral retarde les chiffres officiels (emploi, inflation) ; un bras de fer sur la dette, ou une note dégradée, peut faire monter les rendements.',
    nq:{favorable:'D’habitude, un risque écarté soulage un peu le marché.',defavorable:'D’habitude, un risque budgétaire fait monter les taux longs et pèse sur le Nasdaq, surtout si les rendements s’envolent.',
      neutre:'D’habitude, peu d’effet tant que rien n’est décidé.',double:'D’habitude, peu d’effet tant que rien n’est décidé.'}},
  credit:{sens:function(A){return A.verdict==='favorable'?(/rescue|backstop|support|sauvetage|soutien/i.test(A.t||'')?'Un soutien aux banques ou au crédit (un sauvetage, une garantie).':'Les craintes sur les banques ou le crédit retombent.'):'Des tensions dans les banques ou dans le crédit.'},
    pq:'Une crise bancaire se propage vite : les investisseurs fuient les actifs risqués, et la Fed peut devoir intervenir, comme en mars 2023 avec la Silicon Valley Bank.',
    nq:{defavorable:'D’habitude, un stress bancaire pèse sur l’ensemble des actions ; il fait aussi baisser les rendements, ce qui a parfois soutenu le Nasdaq, comme en mars 2023.',
      favorable:'D’habitude, un sauvetage, un soutien ou des craintes qui retombent rassurent le marché.',neutre:'D’habitude, peu d’effet tant que la tension reste locale.',double:'D’habitude, tout dépend de la contagion.'}},
  ia:{sens:function(A){if(A.lec&&A.lec.capexBas)return (A.soc||'Un géant de la tech')+' réduit, ralentit ou suspend des investissements dans l’IA (centres de données) : moins de commandes pour les fabricants de puces.';
      if(A.lec&&A.lec.capex)return (A.soc||'Un géant de la tech')+' relève ses investissements dans l’IA : bon pour les fournisseurs de puces, mais cela pèse sur ses marges.';
      return mtNxSelon(A,{favorable:'Une nouvelle sur l’IA qui va dans le sens d’investissements plus forts.',defavorable:'Un doute sur l’IA : des dépenses qui ralentissent, une bulle, une panne.',neutre:'Une nouvelle sur l’intelligence artificielle, sans montant ni décision.'})},
    pq:'Les dépenses d’IA (centres de données, puces) portent une grande partie de la hausse du Nasdaq de ces dernières années : tout signe qu’elles accélèrent ou ralentissent fait bouger Nvidia, Microsoft, Broadcom et les autres.',
    nq:{favorable:'D’habitude, des investissements d’IA en hausse soutiennent les fabricants de puces et les géants du cloud.',defavorable:function(A){return A.lec&&A.lec.capexBas?MT_NX_CAPEX_NQ:'D’habitude, un doute sur les dépenses d’IA pèse sur les poids lourds du Nasdaq.'},
      neutre:'D’habitude, peu d’effet sans montant ni décision.',double:function(A){return A.lec&&A.lec.capex?'D’habitude, des investissements plus lourds font monter les fournisseurs de puces, mais peuvent peser sur l’action de l’entreprise qui dépense : l’effet sur l’indice dépend de qui pèse le plus.':'D’habitude, le marché retient le montant en jeu.'}}},
  immobilier:{sens:function(){return 'Une nouvelle sur le logement américain.'},
    pq:'Le logement est très sensible aux taux : il montre comment l’économie encaisse des taux hauts.',
    nq:{double:'D’habitude, peu d’effet : un logement qui tient dit que l’économie encaisse les taux ; un logement qui cale montre leur poids.',
      favorable:'D’habitude, peu d’effet.',defavorable:'D’habitude, peu d’effet, sauf si le logement s’effondre.',neutre:'D’habitude, peu d’effet.'}},
  autre:{sens:function(A){if(A.qui&&MT_NX_GOUV.test(A.qui))return A.qui+' s’exprime : rien de direct sur la Fed, les taux, les droits de douane ou les grandes valeurs.';
      return (A.qui?A.qui+' s’exprime : ':'')+(A.qui?'un':'Un')+' titre sans lien direct avec les marchés américains.'},pq:'Minotor n’y voit pas de lien direct avec le Nasdaq : ni la Fed, ni les taux, ni les poids lourds, ni le pétrole.',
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

/* ══════════ Le mécanisme habituel, en capsules (« Inflation ▲ › Fed plus ferme › Rendements ▲ › Nasdaq ▼ ») ══════════
   2 à 4 étapes [texte, sens : 1 en hausse, −1 en baisse, 0 stable ou incertain, rien : une étape sans flèche] ; la dernière
   est toujours « Nasdaq », dans le sens du verdict. Aucun mécanisme pour un verdict neutre (sauf une décision attendue). */
var MT_NX_CH={
  'fed-faucon':[['Baisses de taux moins probables'],['Rendement à 2 ans',1]],'fed-hausse':[['Hausse de taux plus probable'],['Rendement à 2 ans',1]],'chine-relance':[['Économie chinoise',1],['Appétit pour le risque',1]],'fed-colombe':[['Baisses de taux plus proches'],['Rendement à 2 ans',-1]],
  'fed-deja':[['Décision attendue'],['Ton du communiqué']],'fed-indep':[['Indépendance de la Fed contestée'],['Dollar',-1],['Taux longs',1]],'fed-indep-non':[['Menace sur la Fed écartée'],['Taux longs',-1]],'fed-tient':[['Hausse de taux moins probable'],['Rendement à 2 ans',-1]],'fed-bilan+':[['Réduction du bilan',1],['Liquidités',-1]],'fed-liq':[['Liquidités',1],['Appétit pour le risque',1]],'fed-bilan-':[['Réduction du bilan',-1],['Liquidités',1]],
  'prix+':[['Inflation',1],['Fed plus ferme'],['Rendements',1]],'prix-':[['Inflation',-1],['Baisses de taux plus proches'],['Rendements',-1]],
  'act+d':[['Économie',1],['Fed plus ferme'],['Rendements',1]],'act+f':[['Économie',1],['Profits',1]],'act+b':[['Économie',1],['Profits',1],['Rendements',1]],
  'act-f':[['Économie',-1],['Rendements',-1]],'act-d':[['Économie',-1],['Peur du ralentissement',1]],'act-b':[['Économie',-1],['Rendements',-1],['Peur du ralentissement',1]],
  'taux+':[['Rendements',1],['Valeurs de croissance',-1]],'taux-':[['Rendements',-1],['Valeurs de croissance',1]],
  'adj+':[['Demande pour la dette',-1],['Rendements',1]],'adj-':[['Demande pour la dette',1],['Rendements',-1]],
  'petrole+':[['Pétrole',1],['Inflation',1],['Rendements',1]],'petrole-':[['Pétrole',-1],['Inflation',-1],['Rendements',-1]],
  'geo+':[['Tension',1],['Pétrole',1],['Appétit pour le risque',-1]],'geo-':[['Tension',-1],['Pétrole',-1],['Appétit pour le risque',1]],
  'douane+':[['Droits de douane',1],['Marges des entreprises',-1],['Inflation',1]],'douane-':[['Droits de douane',-1],['Marges des entreprises',1],['Inflation',-1]],
  'semis-':[['Ventes de puces limitées'],['Semi-conducteurs',-1]],'semis+':[['Commandes de puces',1],['Semi-conducteurs',1]],'semis-leve':[['Restrictions levées'],['Semi-conducteurs',1]],
  'res+':[['{S} bat les attentes'],['Action {S}',1]],'res-':[['{S} déçoit'],['Action {S}',-1]],'res=':[['Des résultats contrastés'],['Action {S}',0]],
  'capex':[['Dépenses d’IA',1],['Fournisseurs de puces',1],['Marges de {S}',-1]],'capex-':[['Dépenses d’IA',-1],['Fournisseurs de puces',-1]],'lourds+':[['Action {S}',1]],'lourds-':[['Action {S}',-1]],
  'dollar+':[['Dollar',1],['Profits à l’étranger',-1]],'dollar-':[['Dollar',-1],['Profits à l’étranger',1]],
  'yen':[['Banque du Japon plus ferme'],['Yen',1],['Carry trade dénoué']],
  'credit+':[['Stress du crédit',1],['Appétit pour le risque',-1]],'credit-':[['Stress du crédit',-1],['Appétit pour le risque',1]],
  'budget+':[['Risque budgétaire',1],['Taux longs',1]],'budget-':[['Risque budgétaire',-1]],
  'ia+':[['Dépenses d’IA',1],['Puces et cloud',1]],'ia-':[['Doutes sur l’IA',1],['Puces et cloud',-1]],
  'chine+':[['Tensions avec la Chine',1],['Puces et Apple',-1]],'chine-':[['Tensions avec la Chine',-1],['Puces et Apple',1]]};
function mtNxChaineK(A){
  var v=A.verdict,L=A.lec||{},I=A.ind,S=A.surprise,f=v==='favorable',d=v==='defavorable',k=function(a,b){return d?a:f?b:''};
  if(A.selonTon||A.avant||(A.kind==='cal'&&!A.res))return '';
  if(L.deja)return 'fed-deja';
  if(v==='neutre')return '';
  if(L.indep)return 'fed-indep';
  if(L.indepNon)return 'fed-indep-non';
  if(L.tient)return 'fed-tient';
  // Des résultats d'entreprise lus dans un titre (L.res) ; le A.res d'une annonce du calendrier est son chiffre publié.
  if(L.res)return v==='double'?'res=':f?'res+':'res-';
  if(L.capex)return 'capex';
  if(L.capexBas)return 'capex-';
  if(I){if(!S||S.conforme)return '';
    if(I.type==='prix')return S.ecart==='haut'?'prix+':'prix-';
    if(I.type==='fed')return k('fed-faucon','fed-colombe');
    if(I.type==='taux')return k('adj+','adj-');
    if(I.type==='activite')return 'act'+(L.fort?'+':'-')+(v==='double'?'b':f?'f':'d');
    return ''}
  switch(A.theme){
    case 'fed':return f&&MT_NX_LIQ_R.test(A.t||'')?'fed-liq':MT_NX_QT.test(A.t||'')?k('fed-bilan+','fed-bilan-'):mtNxAxe(A)==='hausse'?k('fed-hausse','fed-tient'):k('fed-faucon','fed-colombe');case 'inflation':return k('prix+','prix-');case 'taux':return L.adj?k('adj+','adj-'):k('taux+','taux-');
    case 'petrole':return k('petrole+','petrole-');case 'geo':return k('geo+','geo-');case 'douane':return L.horsUS?'':k('douane+','douane-');
    case 'semis':return f&&L.leve?'semis-leve':k('semis-','semis+');case 'lourds':return A.soc?k('lourds-','lourds+'):'';
    case 'dollar':return d&&/carry|yen|boj|bank of japan/i.test(A.t||'')?'yen':k('dollar+','dollar-');
    case 'credit':return k('credit+','credit-');case 'budget':return k('budget+','budget-');case 'ia':return k('ia-','ia+');case 'chine':return L.relance&&f?'chine-relance':k('chine+','chine-');
    case 'emploi':case 'croissance':return L.horsUS?'':k('act-d','act+f');
  }
  return '';
}
function mtNxChaine(A){
  var K=mtNxChaineK(A),C=K&&MT_NX_CH[K];if(!C)return null;
  var s=A.soc||A.qui||'',v=A.verdict;
  return C.map(function(x){var t=x[0].replace('de {S}',s?mtNxDe(s):'de ').replace(/\{S\}/g,s);if(!s)t=t.replace(/^Action $/,'L’action').replace(/^Marges de $/,'Ses marges').replace(/^ bat les attentes$/,'Résultats meilleurs que prévu').replace(/^ déçoit$/,'Résultats décevants');
    return {t:t.trim(),d:x.length>1?x[1]:null}}).concat([{t:'Nasdaq',d:v==='favorable'?1:v==='defavorable'?-1:0}]);
}

/* ══════════ La lecture, en mots : ce que la plaque dit (sans rien de la page) ══════════ */
// Ce qu'un chiffre dit, du côté où il sort, par famille : « le marché du travail se détend plus vite que prévu ».
var MT_NX_DIT={inflation:['la pression sur les prix est plus forte que prévu','la pression sur les prix retombe plus que prévu','rien de neuf sur les prix'],
  emploi:['le marché du travail résiste mieux que prévu','le marché du travail se détend plus vite que prévu','rien de neuf sur le marché du travail'],
  croissance:['l’activité tient mieux que prévu','l’activité ralentit plus que prévu','rien de neuf sur l’activité'],
  immobilier:['le logement tient mieux que prévu','le logement cale plus que prévu','rien de neuf sur le logement'],
  fed:['la Fed est plus ferme que prévu','la Fed assouplit plus que prévu','la décision attendue'],
  taux:['la demande pour la dette américaine est plus faible que prévu','la demande pour la dette américaine est solide','une demande dans la norme'],
  petrole:['les stocks de brut montent plus que prévu','les stocks de brut baissent plus que prévu','des stocks dans la norme']};
function mtNxDit(I,S){
  var D=MT_NX_DIT[I.type==='prix'?'inflation':I.type==='fed'?'fed':I.type==='taux'?'taux':I.type==='activite'?I.fam:I.k==='petrole_stocks'?'petrole':''];
  if(!D)return S.conforme?'rien de neuf':'un écart avec la prévision, sur un chiffre que le marché regarde peu';
  if(S.conforme)return D[2];
  var h=S.ecart==='haut';return D[I.type==='activite'?(h!==!!I.inv?0:1):(h?0:1)];
}
// La position d'un chiffre face à sa prévision : « bien au-dessus des attentes », « conforme aux attentes »…
function mtNxPos(S){if(S.conforme)return 'conforme aux attentes';var h=S.ecart==='haut'?'au-dessus des attentes':'en dessous des attentes';return S.force==='légère'?'un peu '+h:S.force==='forte'?'bien '+h:h}
// Le chiffre d'une lecture : celui du fil, ou celui de l'annonce une fois tombé.
function mtNxCh(A){if(A.chiffre)return A.chiffre;if(A.kind==='cal'&&A.res)return {actuel:A.res.actuel,prevu:A.res.prevu||A.e.prevu,prec:A.res.prec||A.e.prec,rev:''};return null}
// Le nom précis d'une série que l'indicateur regroupe (l'immobilier, la production…), sinon le sien : [motif, nom, nom dans une phrase].
var MT_NX_SERIE=[[/existing home sales/i,'Ventes de logements anciens','Les ventes de logements anciens'],[/new home sales/i,'Ventes de logements neufs','Les ventes de logements neufs'],
  [/pending home/i,'Promesses de vente de logements','Les promesses de vente'],[/housing starts/i,'Mises en chantier','Les mises en chantier'],[/building permits/i,'Permis de construire','Les permis de construire'],
  [/case-shiller|s&p\/cs|home prices?|house price|\bhpi\b/i,'Prix des logements','Les prix des logements'],[/nahb/i,'Moral des promoteurs (NAHB)','Le moral des promoteurs'],
  [/mortgage/i,'Demandes de prêts immobiliers','Les demandes de prêts immobiliers'],[/capacity utilization/i,'Taux d’utilisation des capacités','Le taux d’utilisation des capacités'],
  [/control group/i,'Ventes au détail (groupe de contrôle)','Les ventes au détail du groupe de contrôle'],[/retail sales ex/i,'Ventes au détail hors automobiles','Les ventes au détail hors automobiles']];
function mtNxNoms(A){var I=A.ind,t=A.chiffre?A.chiffre.nom:A.e?A.e.titre:'',s=MT_NX_SERIE.filter(function(x){return x[0].test(t)})[0];
  return s&&(I.fam==='immobilier'||I.k==='indus'||I.k==='retail')?{n:s[1],nc:s[2]}:{n:I.n,nc:I.nc||I.n}}
// La période d'un chiffre : « sur un mois », « sur un an », « sur un trimestre » (le marché ne lit pas les deux de la même façon).
function mtNxPeriode(t){t=String(t||'');return /\b(?:yoy|y\/y)\b/i.test(t)?' sur un an':/\b(?:mom|m\/m)\b/i.test(t)?' sur un mois':/\b(?:qoq|q\/q)\b/i.test(t)?' sur un trimestre':''}
// Le titre d'un chiffre en français : « Inscriptions au chômage : 275 000, bien au-dessus des attentes (225 000) ».
function mtNxTitreChiffre(A){
  var I=A.ind,c=mtNxCh(A),S=A.surprise;if(!I||!c)return '';
  return mtNxNoms(A).n+' : '+mtNxFr(c.actuel)+mtNxPeriode(A.chiffre?A.chiffre.nom:A.e&&A.e.titre)+(S?', '+mtNxPos(S)+' ('+mtNxFr(c.prevu)+')':c.prec?' (précédent : '+mtNxFr(c.prec)+')':'');
}
// Ce qui s'est passé : « Les inscriptions au chômage à 275 000 (bien au-dessus des attentes) : le marché du travail se détend plus vite que prévu. »
function mtNxPasse(A){
  var I=A.ind,c=mtNxCh(A),S=A.surprise;if(!I||!c)return '';var nc=mtNxNoms(A).nc;
  if(!S)return nc+' à '+mtNxFr(c.actuel)+(c.prec?', contre '+mtNxFr(c.prec)+' la fois précédente':'')+' : sans prévision, la surprise ne se mesure pas.';
  return nc+' à '+mtNxFr(c.actuel)+' ('+mtNxPos(S)+') : '+mtNxDit(I,S)+'.';
}
// Un chiffre publié hors des États-Unis : son pays et son nom en français quand la table le connaît (« Allemagne · Inflation (CPI) »).
var MT_NX_PAYS_FR=[[/^german/i,'Allemagne'],[/^(?:french|france)/i,'France'],[/^(?:italian|italy)/i,'Italie'],[/^(?:spanish|spain)/i,'Espagne'],[/^(?:ez|eu|euro)/i,'Zone euro'],
  [/^(?:uk|british)/i,'Royaume-Uni'],[/^japan/i,'Japon'],[/^(?:china|chinese)/i,'Chine'],[/^canad/i,'Canada'],[/^australi/i,'Australie'],[/^(?:new zealand|nz)\b/i,'Nouvelle-Zélande'],[/^(?:swiss|switzerland)/i,'Suisse']];
function mtNxTitreEtranger(ch){
  var I=mtNxInd(ch.nom),S=I?mtNxSurprise(I,ch.actuel,ch.prevu):null,P=MT_NX_PAYS_FR.filter(function(x){return x[0].test(ch.nom)})[0];
  if(!I)return null;
  return (P?P[1]+' · ':'')+I.n+' : '+mtNxFr(ch.actuel)+mtNxPeriode(ch.nom)+(S?', '+mtNxPos(S)+' ('+mtNxFr(ch.prevu)+')':'');
}
function mtNxSurTxt(S){if(!S)return '';return S.conforme?'Conforme aux attentes · '+S.diff+', dans le bruit habituel':(S.ecart==='haut'?'Au-dessus des attentes':'En dessous des attentes')+' · '+S.diff+' · surprise '+S.force}
// La réaction habituelle d'un chiffre, d'accord avec son verdict.
function mtNxNqChiffre(A){
  var I=A.ind,S=A.surprise;
  if(!S)return 'Sans prévision, la surprise ne se mesure pas : d’habitude, c’est l’écart avec ce qui était attendu qui fait bouger le marché.';
  if(S.conforme)return 'Conforme aux attentes : d’habitude, un chiffre sans surprise bouge peu le marché ; ses détails et les révisions peuvent compter.';
  if(A.verdict==='neutre')return I.tN||'D’habitude, peu d’effet sur le Nasdaq : '+(I.type==='neutre'||I.amp==='faible'?'ce chiffre compte peu pour le marché, sauf une très grosse surprise.':'une surprise aussi légère passe souvent inaperçue.');
  return mtNxTexteChiffre(I,S.ecart,A.verdict,A.R);
}
// La fiabilité de la lecture : « Lecture sûre », « Lecture probable · selon le contexte de la Fed »…
function mtNxFiab(A){
  var L=A.lec||{},k=L.conf==='haute'||L.conf==='moyenne'?L.conf:'basse',t=k==='haute'?'Lecture sûre':k==='moyenne'?'Lecture probable':'Lecture incertaine — lis le titre en entier';
  if(A.kind==='cal'&&k==='basse')t='Lecture incertaine';
  if(L.pen)t+=' · selon le contexte de la Fed';
  if(L.neg)t+=' · tournure négative lue';else if(L.inv)t+=' · tournure lue';
  if(L.res)t+=' · résultats lus dans le titre';
  return {k:k,t:t};
}
// Ce qui peut changer la donne, par thème (en dernier, quand rien de plus précis ne s'applique).
var MT_NX_TH_PG={fed:'Le marché retient l’écart avec ce qu’il attendait : le rendement à 2 ans dit vite si le message surprend.',
  taux:'C’est la vitesse du mouvement qui compte : une hausse lente pèse moins qu’un bond en une séance.',
  inflation:'Le marché attend le chiffre officiel : une estimation ou un avis compte moins que le CPI lui-même.',
  emploi:'Un chiffre de l’emploi se lit avec le chômage et les salaires : un seul chiffre ne fait pas la tendance.',
  croissance:'Un chiffre se lit avec les autres du mois : un seul ne fait pas la tendance.',
  douane:'Une annonce de droits de douane est souvent suivie de négociations, de reports ou d’exemptions : c’est ce qui sera vraiment appliqué qui compte.',
  chine:'Une mesure annoncée par Pékin ou Washington est souvent négociée ensuite : le marché attend les détails.',
  geo:'Le choc s’efface souvent vite s’il ne touche pas l’offre de pétrole : regarde le baril.',
  lourds:'L’action réagit d’abord, puis l’indice : une nouvelle sur un poids lourd pèse selon sa part dans le Nasdaq 100.',
  semis:'Les semi-conducteurs bougent ensemble : une nouvelle sur l’un fait souvent bouger les autres.',
  resultats:'La prévision du trimestre suivant et la réaction de l’action après la clôture comptent plus que le chiffre lui-même.',
  petrole:'L’effet sur le Nasdaq passe par l’inflation : il faut un mouvement fort et durable du baril.',
  dollar:'C’est la vitesse du mouvement qui compte : un dollar ou un yen qui bondit en une séance secoue les actions.',
  marche:'Un mouvement du marché dit ce que font les traders, pas pourquoi : les titres d’avant, dans le fil, le disent souvent.',
  budget:'Le bras de fer se règle souvent à la dernière minute : le marché réagit surtout à un échec.',
  credit:'Tout dépend de la contagion : une banque isolée pèse moins qu’une série.',
  ia:'Le marché retient le montant en jeu et qui le dépense : les fournisseurs de puces en profitent d’abord.',
  immobilier:'Le logement bouge peu le Nasdaq, sauf s’il signale un ralentissement de toute l’économie.'};
/* Ce qui peut changer la donne : trois lignes au plus, par ordre de priorité (déjà dans les prix, la tournure négative, le
   « mais », la condition, le contexte de la Fed, une surprise légère, les chiffres de la même minute, une révision, une
   source amortie, le piège de l'indicateur, les résultats, le thème). o.voisins = {n, top} ; o.inverse = le marché réagit
   à l'inverse de l'habitude (la réaction observée). */
function mtNxNuances(A,o){
  o=o||{};var N=[],L=A.lec||{},I=A.ind,S=A.surprise,R=A.R||{},c=mtNxCh(A),add=function(t){if(t&&N.indexOf(t)<0)N.push(t)};
  if(o.inverse)add('Le marché réagit à l’inverse de l’habitude : d’autres nouvelles comptent peut-être davantage.');
  if(L.deja)add('La décision était attendue : elle est déjà dans les prix ; le marché bouge sur le communiqué, les projections et la conférence de presse.');
  if(L.pression)add('Ce n’est pas la Fed qui parle : seuls ses membres et ses décisions font vraiment bouger les paris sur les taux.');
  if(L.neg||L.inv)add('La tournure compte : « '+(L.neg||L.inv)+' » dit l’inverse de ce que ses mots-clés laissent penser.');
  else if(L.renie)add('La tournure compte : « '+L.renie+' » — un recul sur un apaisement promis, la tension peut revenir.');
  if(L.geo){var Gn=L.geo;
    if(Gn.nc)add('Information non confirmée : attends une confirmation de source indépendante avant d’en tirer une conclusion.');
    if(Gn.partie&&(Gn.rev||/^(?:petrole|frappe|navire|explosions)$/.test(Gn.k)))add('C’est la version d’une partie au conflit : elle peut exagérer ou minimiser ce qui s’est passé.');
    if(/^(?:petrole|navire|blocus)$/.test(Gn.k)&&!Gn.ukr)add('Regarde le baril : c’est lui qui transmet le choc au Nasdaq.');
    if(Gn.rassure)add('Le titre rassure sur l’essentiel (exportations, installations ou équipage intacts) : c’est ce qui limite la réaction du baril.');
    if(Gn.envisage)add('Une frappe envisagée n’est pas une frappe : le marché attend une décision, mais la menace suffit parfois à faire monter le baril.');
    if(Gn.ukr&&/^(?:frappe|petrole)$/.test(Gn.k))add('Le marché s’est habitué à cette guerre : seule une frappe majeure sur l’énergie ou une escalade avec l’OTAN le fait vraiment réagir.')}
  if(L.agenda||L.entete)add(L.entete?'Les chiffres arrivent dans les titres suivants : le chiffre d’affaires, le bénéfice par action et surtout la prévision.':'Rien n’est encore dit ni publié : le titre qui comptera arrive au moment annoncé.');
  if(L.barre)add('La condition est exigeante (« '+L.barre+' ») : c’est une barre à franchir, pas une ouverture.');
  if(L.frein)add('Le frein après le « mais » (« '+L.frein+' ») compte davantage que ce qui précède.');
  else if(L.inconnu)add('Le titre dit deux choses et Minotor ne lit pas ce qui suit le « mais » : c’est souvent la partie qui compte, lis le titre en entier.');
  else if(L.contraste)add('Le titre dit deux choses : le marché retient d’habitude ce qui vient après le « mais ».');
  if(L.cond&&!L.barre)add('C’est conditionnel : l’effet reste limité tant que la condition n’est pas remplie.');
  if(L.tient)add(L.tient==='inflation'?'La Fed penche vers une hausse de taux d’après les contrats fed funds : garder les taux inchangés, c’est ne pas les monter — plutôt « colombe » aujourd’hui.'
    :'Le marché attend déjà un statu quo d’après les contrats fed funds : garder les taux inchangés ne le surprend pas.');
  if(R.k&&I&&I.type==='activite'&&(L.pen||A.verdict==='double'||A.avant))add(R.txt);
  if(S&&S.force==='légère')add('Une surprise légère : le marché peut l’ignorer, surtout si d’autres chiffres sortent à la même minute.');
  if(o.voisins&&o.voisins.n)add(o.voisins.n>1?o.voisins.n+' autres chiffres sont sortis à la même minute : '+(o.voisins.top?'le marché regarde d’abord '+o.voisins.top+'.':'celui-ci est le plus suivi.')
    :'Un autre chiffre est sorti à la même minute : '+(o.voisins.top?'le marché regarde d’abord '+o.voisins.top+'.':'celui-ci est le plus suivi.'));
  if(c&&c.rev&&c.prec&&c.rev!==c.prec)add('Le chiffre précédent est révisé ('+mtNxFr(c.prec)+' → '+mtNxFr(c.rev)+') : le marché en tient compte.');
  if(A.amorti==='avis')add('C’est l’avis d’une banque ou d’un analyste, pas une décision : il pèse moins sur le marché.');
  else if(A.amorti==='etranger')add('Une source étrangère qui parle de chez elle : l’effet sur le Nasdaq reste limité.');
  else if(A.amorti==='note')add('Une agence de notation : son avis compte surtout s’il change la note des États-Unis.');
  if(A.selonTon)add('Le marché compare chaque mot au message précédent : un changement de formulation suffit à faire bouger les taux.');
  if(I&&I.piege)add(I.piege);
  if(L.res)add(MT_NX_TH_PG.resultats);
  // (pas après un événement géopolitique lu : ses nuances à lui disent déjà ce qui compte, sans redire « regarde le baril »)
  if(!I&&!A.chiffre&&A.kind!=='cal'&&!L.geo)add(MT_NX_TH_PG[A.theme]);
  return N.slice(0,3);
}
// Une annonce de la Fed, avant ou après : ce qu'elle fait d'habitude au marché (les heures du communiqué et de la conférence).
function mtNxFedEvtNq(A){
  var e=A.e,t=e.titre,hm=function(ts){return typeof mtHM==='function'?mtHM(ts):''};
  if(/minutes/i.test(t))return 'D’habitude, le compte rendu de la réunion d’il y a trois semaines fait bouger le marché quand il montre un comité plus divisé ou plus ferme que prévu.';
  if(/statement|press conf|projections|rate decision/i.test(t)){
    var j=typeof mtParts==='function'?mtParts(e.ts,'Europe/Paris').iso:'',L=[];
    try{L=(typeof mtCalEvts==='function'?mtCalEvts():[]).concat(typeof mtEvts==='function'?mtEvts():[])}catch(_){L=[]}
    var du=function(re){return L.filter(function(x){return re.test(x.titre)&&(!j||mtParts(x.ts,'Europe/Paris').iso===j)})[0]},st=/statement/i.test(t)?e:du(/fomc statement/i),pc=/press conf/i.test(t)?e:du(/press conference/i);
    return 'D’habitude, la décision elle-même est connue d’avance : le premier mouvement suit le communiqué'+(st&&hm(st.ts)?' ('+hm(st.ts)+')':'')+', un second, parfois inverse, suit la conférence de presse'+(pc&&hm(pc.ts)?' ('+hm(pc.ts)+')':'')+'.';
  }
  if(/(?<!vice )chair|powell|warsh/i.test(t))return 'D’habitude, chaque mot du président de la Fed sur la suite des taux fait bouger les rendements, puis le Nasdaq : c’est l’écart avec ce qui était attendu qui compte.';
  return 'D’habitude, un discours bouge le marché seulement s’il change ce qu’on attend de la prochaine réunion ; le président de la Fed pèse le plus.';
}
// Pourquoi une annonce étrangère compte (ou pas) pour le Nasdaq, selon sa devise.
function mtNxPqDev(e){
  if(e.pays==='JPY')return /rate|monetary|boj|bank of japan/i.test(e.titre)?'Une décision de la Banque du Japon fait bouger le yen ; une hausse surprise peut dénouer le « carry trade » et secouer les actions, comme en août 2024.'
    :'Les chiffres japonais font bouger le yen et les attentes sur la Banque du Japon ; l’effet sur le Nasdaq reste d’habitude faible, sauf un yen qui s’emballe.';
  return {EUR:'La BCE et les chiffres de la zone euro font bouger l’euro, donc un peu le dollar ; l’effet sur le Nasdaq reste d’habitude faible.',GBP:'La livre et les taux britanniques ; peu d’effet sur le Nasdaq.',
    CNY:'La Chine pèse sur l’appétit pour le risque ; un gros écart peut toucher Apple, Nvidia et les puces.'}[e.pays]||'Peu d’effet direct sur le Nasdaq.';
}
/* La lecture en mots, sans rien de la page (le test la fait tourner) : {titre, lang, vo, voLang, lieuS, sens, quoi, pq, nq,
   scen, forces, sur (la surprise), mc (le mécanisme), nu (ce qui peut changer la donne), cf (la fiabilité), survIA}.
   o = ce que la page sait en plus (voisins, inverse). */
// Une phrase reprise après « : » commence par une minuscule (« Ce que c’est : la hausse des prix… »), sauf un sigle.
function mtNxMin(s){s=String(s||'');return /^[A-ZÀ-Ý][a-zà-ÿ’']/.test(s)?s.charAt(0).toLowerCase()+s.slice(1):s}
function mtNxLecture(A,o){
  o=o||{};var X=MT_NX_TX[A.theme]||MT_NX_TX.autre,I=A.ind,S=A.surprise,L=A.lec||{},fx=function(v){return typeof v==='function'?v(A):v},O={voLang:'en',lieuS:'Ce qui s’est passé'};
  if(A.kind==='cal'){
    var e=A.e,gl=typeof mtGlose==='function'?mtGlose(e.titre):'',us=e.pays==='USD';
    // Une annonce de la Fed garde son nom précis (« Communiqué de la Fed », « Compte rendu de la Fed »…), pas « La Fed s’exprime ».
    O.titre=I&&I.type==='fed_evt'?(gl||(/projections/i.test(e.titre)?'Projections économiques de la Fed':I.n)):I?I.n:gl||e.titre;O.lang=I||gl?'fr':'en';O.vo=e.titre+(e.pays&&e.pays!=='All'?' · '+e.pays:'');
    if(!A.res)O.lieuS='Ce que c’est';
    if(e.impact==='Holiday'){O.sens='Jour férié'+(us?' aux États-Unis : Wall Street est fermée, ou ferme plus tôt ; les futures tournent au ralenti, avec peu de volume.':' pour '+(MT_NX_PAYS[e.pays]||e.pays)+' : ses marchés sont fermés.');
      O.pq='Moins de volume, c’est souvent des mouvements plus erratiques.';O.nq='D’habitude, peu d’effet sur la direction du Nasdaq.'}
    else if(A.selonTon){O.sens=I.quoi;O.pq=I.pq;O.nq=mtNxFedEvtNq(A);
      O.scen=[{t:'Ton ferme (faucon)',v:'defavorable',x:'D’habitude, le rendement à 2 ans et le dollar montent, le Nasdaq recule.'},{t:'Ton accommodant (colombe)',v:'favorable',x:'D’habitude, les rendements reculent et le Nasdaq monte.'}]}
    else if(I&&A.res){O.titre=mtNxTitreChiffre(A)||O.titre;O.sens=mtNxPasse(A);O.quoi='Ce que c’est : '+mtNxMin(I.quoi);O.pq=I.pq;O.nq=mtNxNqChiffre(A)}
    else if(I){O.sens=I.quoi;O.pq=I.pq;O.scen=A.scen;
      O.nq=!A.scen?'D’habitude, peu d’effet sur le Nasdaq, sauf une très grosse surprise.':A.scen[0].v===A.scen[1].v&&A.scen[0].v==='double'?'À double tranchant : le marché pèse la croissance contre les taux ; c’est l’écart avec la prévision qui fait le mouvement.'
        :'C’est l’écart avec la prévision qui fait le mouvement, pas le chiffre lui-même.'}
    else if(A.politique==='president'){O.sens='Un discours du président américain.';
      O.pq='Ses déclarations font bouger le marché par les droits de douane, ses critiques de la Fed ou ses nominations, et la géopolitique ; le titre qui compte arrive dans le fil Minotor pendant qu’il parle.';
      O.nq='D’habitude, rien ne bouge tant qu’il ne dit rien de neuf sur ces sujets ; une annonce de droits de douane peut faire reculer le Nasdaq fortement.'}
    else if(A.politique==='tresor'){O.sens='Un discours du secrétaire au Trésor américain.';
      O.pq='Le secrétaire au Trésor gère la dette des États-Unis (émissions, adjudications), parle du dollar et mène des négociations commerciales.';O.nq='D’habitude, peu d’effet, sauf un mot sur les droits de douane, la dette ou la Fed.'}
    else if(us){O.sens=(gl||e.titre)+' : une annonce américaine'+(e.impact==='High'?' à fort impact':'')+'.';O.pq='Elle compte surtout si elle change ce que le marché attend de l’économie ou de la Fed.';O.nq='D’habitude, peu d’effet sur le Nasdaq, sauf une forte surprise.'}
    else{O.sens=(gl||e.titre)+' : une annonce pour '+(MT_NX_PAYS[e.pays]||e.pays)+'.';O.pq=mtNxPqDev(e);O.nq='D’habitude, peu d’effet direct sur le Nasdaq.'}
  }else{
    var frT=(A.ia&&A.ia.titre_fr)||A.fr||'';
    O.titre=frT||A.t||'';O.lang=frT?'fr':'en';O.vo=frT?A.t:'';
    if(A.chiffre&&I){O.titre=mtNxTitreChiffre(A);O.lang='fr';O.vo=A.t;O.sens=mtNxPasse(A);O.quoi='Ce que c’est : '+mtNxMin(I.quoi);O.pq=I.pq;O.nq=mtNxNqChiffre(A)}
    else if(A.chiffre){var te=mtNxTitreEtranger(A.chiffre);if(te){O.titre=te;O.lang='fr';O.vo=A.t}
      O.sens='Un chiffre publié pour '+(MT_NX_PAYS[A.chiffre.pays]||'un autre pays')+(te?'':' : '+A.chiffre.nom)+'.';O.pq='Les chiffres hors des États-Unis bougent peu le Nasdaq, sauf une forte surprise d’une grande économie (la zone euro, la Chine, le Japon).';O.nq='D’habitude, peu d’effet direct sur le Nasdaq.'}
    else if(L.agenda||L.entete){var n0=A.soc||A.qui||(/\b([A-Z][a-z]+) (?:to|will|is (?:due|scheduled|set))\b/.exec(A.t||'')||[])[1]||(A.theme==='fed'?'La Fed':''),res=L.entete||/earnings|results/i.test(A.t||'');O.pq=fx(X.pq);
      O.sens=L.entete?'Les résultats '+(n0?mtNxDe(n0):'de l’entreprise')+' tombent : le titre n’a pas encore les chiffres.':res?'Les résultats '+(n0?mtNxDe(n0):'de l’entreprise')+' sont attendus : rien n’est encore publié.'
        :(n0?n0+' doit s’exprimer':'Un rendez-vous annoncé')+' : rien n’est encore dit, le titre qui comptera arrive au moment annoncé.';
      O.nq=L.entete?'D’habitude, ce sont les chiffres, et surtout la prévision, qui font bouger l’action, souvent fortement après la clôture.':'D’habitude, rien ne bouge avant : c’est ce qui sera dit ou publié, comparé à ce que le marché attend, qui fera le mouvement.'}
    else{O.sens=fx(X.sens);O.pq=fx(X.pq);O.nq=fx(X.nq[A.verdict]||X.nq.neutre);
      if(L.geo){O.sens=mtNxGeoSens(A)||O.sens;O.pq=mtNxGeoPq(A)||O.pq;O.nq=mtNxGeoNq(A)||O.nq}
      if(L.reserves){var pR=/\bchin/i.test(A.t||'')?'la Chine':/\bjapan/i.test(A.t||'')?'le Japon':'';O.sens=mtNxReservesSens(A);
        O.pq='Les réserves d’une banque centrale montrent ses interventions pour défendre sa monnaie'+(pR==='la Chine'?' ; la hausse du stock d’or de la banque centrale chinoise soutient le cours de l’or':'')+'. Un chiffre suivi par le marché des devises et de l’or, pas par le Nasdaq.';
        O.nq='D’habitude, sans effet sur le Nasdaq.'}
      if(L.res&&A.verdict==='neutre')O.nq='D’habitude, des résultats en ligne avec les attentes bougent peu l’action : la prévision (la « guidance ») et les commentaires de la direction comptent davantage.';
      else if(L.res&&A.verdict==='double')O.nq='D’habitude, quand les chiffres partent dans les deux sens, c’est la prévision (la « guidance ») qui décide de la réaction de l’action.';
      if(A.verdict==='double'&&X.deux&&!L.capex&&!A.res)O.scen=X.deux.map(function(d){return {t:d.t,v:'double',x:d.x}})}
  }
  if(I&&S&&!S.conforme&&A.verdict==='double'&&(A.chiffre||A.res)){var D=MT_NX_FORCES[I.fam];if(D)O.forces=D[L.fort?'fort':'faible']}
  if(I&&(A.chiffre||A.res))O.sur=mtNxSurTxt(S);
  // Jamais « peu d'effet » avec une ampleur forte : le titre pèse, son sens dépend de la suite.
  if(A.ampleur==='forte'&&/peu d’effet/i.test(O.nq||''))O.nq='D’habitude, un titre de ce poids fait bouger le marché dès qu’il penche d’un côté : son sens dépend de la suite.';
  O.cf=mtNxFiab(A);O.mc=mtNxChaine(A);O.nu=mtNxNuances(A,o);
  // L'IA, quand elle a répondu, remplace les textes, le mécanisme et sa nuance en tête (les chiffres restent ceux du fil).
  if(A.ia){var Q=A.ia;O.sens=Q.en_bref||O.sens;O.pq=Q.pourquoi||O.pq;O.nq=Q.reaction||O.nq;O.survIA=Q.surveiller||'';
    var nu=O.nu.slice();if(Q.deja_dans_les_prix==='oui')nu.unshift('Déjà dans les prix : le marché l’attendait, l’effet peut rester limité.');if(Q.nuance)nu.unshift(Q.nuance);
    O.nu=nu.filter(function(x,i){return nu.indexOf(x)===i}).slice(0,3);
    if(Q.mecanisme&&Q.mecanisme.length>=2){var M=Q.mecanisme.slice(0,4);O.mc=M.map(function(m,i){var z=i===M.length-1;return {t:z?'Nasdaq':m.etape,d:z?(A.verdict==='favorable'?1:A.verdict==='defavorable'?-1:0):m.sens==='hausse'?1:m.sens==='baisse'?-1:null}})}
    if(!A.chiffre){O.scen=null;O.forces=null}}
  return O;
}

/* ══════════ L'analyse d'un titre du fil (gardée ; refaite quand la traduction, le rouge, l'IA ou le contexte de la Fed changent) ══════════ */
function mtNxAnalyse(t){
  if(!t||!t.id)return null;
  var fr=(MT.fil.fr&&MT.fil.fr[t.id])||'',rouge=!!(t.r||(MT.fil.rouges&&MT.fil.rouges[t.id])),ia=MTNX.ia[t.id],R=mtNxRegime();
  var sig=(fr?1:0)+'|'+(rouge?1:0)+'|'+(ia&&typeof ia==='object'?1:0)+'|'+R.cle;
  var c=MTNX.cache[t.id];if(c&&c.sig===sig)return c.A;
  var A=mtNxLire(t.t,fr,{rouge:rouge});
  A.kind='fil';A.id=t.id;A.d=t.d;A.l=t.l;A.t=t.t;A.fr=fr;A.src='regles';
  // L'IA (au clic) remplace le verdict, l'ampleur, le thème et la fiabilité ; le niveau reste celui du lexique.
  if(ia&&typeof ia==='object'&&ia.e){var e=ia.e;A.ia=e;A.src='ia';
    if(MT_NX_V[e.verdict])A.verdict=e.verdict;if(MT_NX_AMP.indexOf(e.ampleur)>=0)A.ampleur=e.ampleur;if(MT_NX_TH[e.theme]&&e.theme!=='autre')A.theme=e.theme;
    if(/^(?:haute|moyenne|basse)$/.test(e.confiance||''))A.lec=Object.assign({},A.lec,{conf:e.confiance,neg:'',inv:'',pen:false,res:false})}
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
// « Ce qu'en dit le fil » sous une annonce : un titre lié ouvre son explication, ‹ › passent de l'un à l'autre.
function mtNxLie(id){var L=(MTNX.lies||[]).map(function(t){return t.id});mtNxOuvrir({k:'fil',id:id},{liste:L.indexOf(id)>=0?L:[id]});
  var A=MTNX.A;if(A&&A.kind==='fil'){mtNxTraduire(A);mtNxIA(A)}}
// L'analyse de ce que montre la plaque.
function mtNxCourant(){
  var s=MTNX.src;if(!s)return null;
  if(s.k==='fil'){var t=mtNxTitre(s.id)||s.snap;if(!t)return null;if(!s.snap)s.snap={id:t.id,t:t.t,d:t.d,l:t.l,r:t.r};return mtNxAnalyse(t)}
  var e=s.k==='cal'?mtNxEvt(s.id)||s.e:s.e;if(!e)return null;s.e=e;
  var r=s.k==='cine'?s.r:(e.ts<=Date.now()+60000&&typeof mtResultat==='function'?mtResultat(e):null);
  return mtNxLireEvt(e,r);
}
// Ce que dit, en une phrase, la lecture qui s'ouvre (pour un lecteur d'écran).
function mtNxDire(A){
  var V=MT_NX_V[A.verdict]||MT_NX_V.neutre,f=mtNxFiab(A).t;
  return 'Explication : '+(A.selonTon?'selon le ton de la Fed':A.avant&&A.scen&&A.scen[0].v!==A.scen[1].v?'selon le chiffre':V.n.toLowerCase())+' pour le Nasdaq, '+f.charAt(0).toLowerCase()+f.slice(1)+'.';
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
  if(typeof mtVif==='function'&&A)mtVif(mtNxDire(A));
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
  var sym=A.soc&&MT_NX_SYM[A.soc];
  if(sym){var R=(MT.resultats.r||[]).filter(function(x){return x.sym===sym})[0];cote(sym,A.soc,'lourds','lourds',R&&typeof mtResTxt==='function'?'résultats '+esc(mtResTxt(R)):'')}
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
// Les deux scénarios d'une annonce (au-dessus / en dessous des attentes, ou le ton de la Fed), ou d'une nouvelle à double tranchant.
function mtNxScenHTML(S){
  return '<div class="mt-nx-sc2">'+S.map(function(s){var V=MT_NX_V[s.v]||null;
    return '<div class="mt-nx-sc'+(V?' '+V.cls:' dbl')+(s.on?' on':'')+'"><em>'+esc(s.t)+(s.on?'<span class="mt-nx-ici">C’est le cas</span>':'')+'</em>'
      +(V?'<b>'+mtNxGlyphe(s.v)+esc(V.n)+'</b>':'')+'<p>'+esc(s.x)+'</p></div>'}).join('')+'</div>';
}
function mtNxForcesHTML(F){
  return '<div class="mt-nx-sc2 forces"><div class="mt-nx-sc fav"><em>'+mtNxGlyphe('favorable')+'Ce qui soutient le Nasdaq</em><p>'+esc(F[0])+'</p></div>'
    +'<div class="mt-nx-sc def"><em>'+mtNxGlyphe('defavorable')+'Ce qui pèse dessus</em><p>'+esc(F[1])+'</p></div></div>';
}
/* Le mécanisme habituel en capsules : <ol> lu « Le mécanisme habituel », une étape par capsule, un chevron entre deux
   (caché aux lecteurs d'écran), ▲ ▼ ◆ gris pour les étapes (un taux qui monte n'est ni un gain ni une perte), la dernière
   « Nasdaq » à la couleur du verdict. */
// Les glyphes du mécanisme, ceux des verdicts : ▲ hausse, ▼ baisse, ● stable (neutre), ◆ dans les deux sens (à double tranchant).
var MT_NX_DG={1:'<path d="M5 1.4l4 7.2H1z"/>','-1':'<path d="M5 8.6L1 1.4h8z"/>',0:'<circle cx="5" cy="5" r="3.1"/>',2:'<path d="M5 .9L9.1 5 5 9.1.9 5z"/>'};
function mtNxMecaHTML(M,v){
  if(!M||M.length<2)return '';
  var V=MT_NX_V[v]||MT_NX_V.neutre;
  return '<ol class="mt-nx-mc" aria-label="Le mécanisme habituel">'+M.map(function(s,i){var z=i===M.length-1,d=s.d,deux=d===0&&z&&v==='double';
    var g=d==null?'':'<svg class="d" viewBox="0 0 10 10" aria-hidden="true">'+MT_NX_DG[deux?2:d]+'</svg><span class="mt-sr">'+(d>0?' en hausse':d<0?' en baisse':deux?' : dans les deux sens':' : stable')+'</span>';
    return (i?'<li class="fl" aria-hidden="true"><svg viewBox="0 0 10 10"><path d="M3.6 1.6L7 5 3.6 8.4"/></svg></li>':'')
      +'<li'+(z?' class="nq '+V.cls+'"':'')+'><span>'+esc(s.t)+'</span>'+g+'</li>'}).join('')+'</ol>';
}
// « Ce qu'en dit le fil » : les titres du fil liés à une annonce passée (de 1 min avant à 1 h 30 après, de la même famille).
function mtNxLies(A){
  if(A.kind!=='cal'||!A.e||!A.e.ts||A.e.ts>Date.now())return [];
  var e=A.e,fam=A.selonTon?'fed':A.ind?A.ind.fam:'',rid=A.res&&A.res.id;if(!fam)return [];
  return (MT.fil.titres||[]).filter(function(t){return t.d>=e.ts-60000&&t.d<=e.ts+90*60000&&t.id!==rid}).filter(function(t){
    var B=mtNxAnalyse(t);return !!B&&(B.theme===fam||(B.themes||[]).indexOf(fam)>=0)}).sort(function(a,b){return a.d-b.d}).slice(0,4);
}
function mtNxLiesHTML(L){
  return '<ul class="mt-nx-sv mt-nx-li">'+L.map(function(t,i){var B=mtNxAnalyse(t);
    return '<li><button type="button" data-nx="rl'+i+'" data-id="'+esc(t.id)+'" onclick="mtNxLie(this.dataset.id)" aria-haspopup="dialog"><span class="mt-nx-li-h">'+mtHM(t.d)+'</span>'
      +'<span class="mt-nx-sv-t"'+(mtPref().filFr&&MT.fil.fr[t.id]?' lang="fr"':' lang="en"')+'>'+esc(mtFilTexte(t))+(B?'<small>'+mtNxPilHTML(B,{sansTip:true})+'</small>':'')+'</span>'+mtIco('droite')+'</button></li>'}).join('')+'</ul>';
}
// Les chiffres sortis à la même minute qu'un chiffre (à 90 s près) : combien, et lequel le marché regarde d'abord.
var MT_NX_ORDRE=['cpi_core','cpi','nfp','chomage','salaires','pce_core','retail','ism_manu','ism_serv'];
function mtNxVoisins(A){
  var t0=A.kind==='cal'?A.res&&A.res.t:A.d,me=A.kind==='cal'?A.res&&A.res.id:A.id;if(!t0||!(A.chiffre||A.res)||!A.ind)return null;
  var V=(MT.fil.titres||[]).filter(function(t){return t.id!==me&&Math.abs(t.d-t0)<=90000&&/^US\b.*\bactual\b/i.test(t.t)});if(!V.length)return null;
  var rang=function(I){var i=I?MT_NX_ORDRE.indexOf(I.k):-1;return i<0?99:i},moi=rang(A.ind),best=null;
  V.forEach(function(t){var c=mtNxChiffre(t.t),I=c&&mtNxInd(c.nom);if(I&&rang(I)<moi&&(!best||rang(I)<rang(best)))best=I});
  return {n:V.length,top:best?(best.nc||best.n).replace(/^./,function(c){return c.toLowerCase()}):''};
}
/* La réaction observée depuis le titre (ou l'annonce), de moins de 6 h : le Nasdaq 100 pendant la séance de Wall Street,
   sinon le NQ (api/serie, bougies de 5 min, gardées 60 s), et le 10 ans (le bloc des obligations). L'écart se mesure de la
   bougie qui contient l'instant jusqu'au dernier cours. Trop tôt : « pas encore mesurable » ; source muette : rien. */
function mtNxRxCharger(sym){
  var c=MTNX.rx[sym]||(MTNX.rx[sym]={t:0,d:null,enCours:false});if(c.enCours||Date.now()-c.t<60000)return;
  c.enCours=true;
  mtGet('/api/serie?s='+encodeURIComponent(sym)+'&i=5m').then(function(j){c.d=j&&Array.isArray(j.b)&&j.b.length?j:null}).catch(function(){c.d=null})
    .then(function(){c.enCours=false;c.t=Date.now();mtNxMaj()});
}
function mtNxReaction(A){
  var t0=A.kind==='cal'?A.e&&A.e.ts:A.d,now=Date.now();
  if(!t0||t0>now||now-t0>6*3600e3||typeof mtGet!=='function')return null;
  var M=typeof mtMarche==='function'?mtMarche(now):null,us=!!M&&M.etat==='us',sym=us?'^NDX':'NQ=F',c=MTNX.rx[sym];
  if(!c||now-c.t>=60000)mtNxRxCharger(sym);
  if(!c||!c.d)return null;
  var B=c.d.b,i=-1;for(var j=0;j<B.length;j++)if(B[j][0]<=t0&&t0<B[j][0]+3e5){i=j;break}
  var lien=A.kind==='cal'?'Depuis l’annonce':'Depuis le titre';
  // Trop tôt : la bougie de l'instant n'est pas encore là, ou c'est la dernière (marché fermé : rien).
  if(i<0)return B.length&&t0>=B[B.length-1][0]&&!(M&&(M.etat==='ferme'||M.etat==='pause'))?{trop:true,lien:lien,t0:t0}:null;
  if(i>=B.length-1)return {trop:true,lien:lien,t0:t0};
  var o0=B[i][1],der=isFinite(c.d.p)?c.d.p:B[B.length-1][4],pct=(der-o0)/o0*100,at=c.d.maj||B[B.length-1][0],pb=null;
  var O=MT.oblig&&MT.oblig.d&&MT.oblig.d.taux&&MT.oblig.d.taux['10'];
  if(O&&O.s&&O.s.length){var av=O.s.filter(function(x){return x[0]<=t0}).pop(),z=O.s[O.s.length-1];if(av&&z&&z[0]>av[0])pb=(z[1]-av[1])*100}
  return {lien:lien,t0:t0,nom:us?'Nasdaq 100':'NQ',pct:pct,pb:pb,at:at};
}
function mtNxRxHTML(X){
  if(X.trop)return '<p class="mt-nx-rx">'+mtIco('horloge')+'<span>Réaction pas encore mesurable : reviens dans quelques minutes.</span></p>';
  var cl=X.pct>0?'hausse':X.pct<0?'baisse':'';
  return '<p class="mt-nx-rx">'+mtIco('horloge')+'<span>'+esc(X.lien)+' ('+mtHM(X.t0)+') : '+esc(X.nom)+' <em class="'+cl+'">'+mtPct(X.pct)+'</em>'
    +(X.pb!=null?' · 10 ans <b class="mt-nx-rx-t">'+(X.pb>0?'▲ ':X.pb<0?'▼ ':'')+mtPb(X.pb,0)+'</b>':'')+' · à '+mtHM(X.at)+'</span></p>';
}
/* Le contenu de la plaque : la lecture en mots (mtNxLecture, sans la page) et ce que la page sait en plus — l'heure, le
   chiffre, les titres liés, la réaction observée, ce qu'il faut surveiller ensuite. */
function mtNxContenu(A){
  var rx=mtNxReaction(A),o={voisins:mtNxVoisins(A)};
  if(rx&&rx.pct!=null&&Math.abs(rx.pct)>.3&&((A.verdict==='favorable'&&rx.pct<0)||(A.verdict==='defavorable'&&rx.pct>0)))o.inverse=true;
  var O=mtNxLecture(A,o);
  O.rx=rx;O.quand=A.kind==='cal'?mtNxQuand(A.e.ts):mtHM(A.d)+' · '+mtIl(A.d);
  if(A.kind==='cal'){var e=A.e,r=A.res,pv=r&&r.prevu||e.prevu,pc=r&&r.prec||e.prec;
    if(e.impact!=='Holiday'&&(r||pv||pc))O.chiffre={reel:r?r.actuel:'',prevu:pv,prec:pc,attente:!r&&e.ts<=Date.now()?'en attente du chiffre':!r?'à '+mtHM(e.ts):''}}
  else if(A.chiffre)O.chiffre={reel:A.chiffre.actuel,prevu:A.chiffre.prevu,prec:A.chiffre.prec};
  O.lies=mtNxLies(A);MTNX.lies=O.lies;
  O.surv=mtNxSurv(A);
  return O;
}
// La surprise sous le chiffre : « Au-dessus des attentes · +0,1 pt · surprise nette », l'écart en gras.
function mtNxSurHTML(S){return S.conforme?'Conforme aux attentes · <b>'+esc(S.diff)+'</b>, dans le bruit habituel':(S.ecart==='haut'?'Au-dessus des attentes':'En dessous des attentes')+' · <b>'+esc(S.diff)+'</b> · surprise '+esc(S.force)}
function mtNxHTML(A){
  var T=MT_NX_TH[A.theme]||MT_NX_TH.autre,V=MT_NX_V[A.verdict]||MT_NX_V.neutre,O=mtNxContenu(A),cal=A.kind==='cal';
  var L=MTNX.liste||[],i=MTNX.src?L.indexOf(MTNX.src.id):-1;
  // Le niveau d'importance de l'annonce : les barres rouge / orange / jaune du calendrier (trading.js), sinon le point d'avant.
  var imp=cal?(typeof mtImpGlyphe==='function'?mtImpGlyphe(typeof mtImpK==='function'?mtImpK(A.e):mtImpact(A.e)):'<i aria-hidden="true"></i>'):'';
  var niv=cal?'<span class="mt-nx-nv cal '+mtImpact(A.e)+'">'+imp+(A.e.impact==='Holiday'?'Jour férié':'Annonce · impact '+({High:'fort',Medium:'moyen'}[A.e.impact]||'faible'))+'</span>'
    :A.niv==='urgent'?'<span class="mt-nx-nv urg">Urgent</span>':A.niv==='important'?'<span class="mt-nx-nv imp">Important</span>':A.niv==='donnee'?'<span class="mt-nx-nv don">Donnée US</span>':'<span class="mt-nx-nv">Le fil</span>';
  // Avant le chiffre (annonce à venir) : la lecture dépend de l'écart avec la prévision ; une annonce de la Fed, de son ton.
  var sel=A.selonTon?{b:'Selon le ton',s:'Ferme (faucon) : plutôt défavorable · accommodant (colombe) : plutôt favorable'}
    :cal&&A.avant&&A.scen&&A.scen[0].v!==A.scen[1].v?{b:'Selon le chiffre',s:'Au-dessus des attentes : '+(MT_NX_V[A.scen[0].v]||MT_NX_V.neutre).n.toLowerCase()+' · en dessous : '+(MT_NX_V[A.scen[1].v]||MT_NX_V.neutre).n.toLowerCase()}:null;
  var cf='<span class="mt-nx-cf">'+esc(O.cf.t)+'</span>',amp='<div class="mt-nx-va"><em>Ampleur habituelle</em>'+mtNxAmpHTML(A.ampleur)+'</div>';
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
      +(O.vo?'<p class="mt-nx-vo" lang="'+O.voLang+'"><em>VO</em>'+esc(O.vo)+'</p>':'')
      // Le verdict, en grand, et la fiabilité de la lecture.
      +(sel?'<div class="mt-nx-vd sel" id="mt-nx-vd"><span class="mt-nx-vg" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M6 1.4l3.2 3.9H2.8zM6 10.6L2.8 6.7h6.4z"/></svg></span>'
          +'<div class="mt-nx-vt"><em>Pour le Nasdaq</em><b>'+sel.b+'</b><span>'+esc(sel.s)+'</span>'+cf+'</div>'+amp+'</div>'
        :'<div class="mt-nx-vd '+V.cls+'" id="mt-nx-vd"><span class="mt-nx-vg" aria-hidden="true">'+mtNxGlyphe(A.verdict)+'</span>'
          +'<div class="mt-nx-vt"><em>Pour le Nasdaq</em><b>'+esc(V.n)+'</b>'+cf+'</div>'+amp+'</div>')
      // Le mécanisme habituel, en capsules.
      +mtNxMecaHTML(O.mc,A.verdict)
      // Le chiffre : réel, prévu, précédent, et la surprise dans ses unités.
      +(O.chiffre?'<div class="mt-nx-ch" role="group" aria-label="Le chiffre"><div class="r"><em>Réel</em><b>'+(O.chiffre.reel?esc(mtNxFrT(O.chiffre.reel)):'<small>'+esc(O.chiffre.attente||'—')+'</small>')+'</b></div>'
          +'<div><em>Prévu</em><b>'+esc(mtNxFrT(O.chiffre.prevu)||'—')+'</b></div><div><em>Précédent</em><b>'+esc(mtNxFrT(O.chiffre.prec)||'—')+'</b></div>'
          +(O.sur&&A.surprise?'<p class="mt-nx-sur '+A.surprise.ecart+'">'+mtNxSurHTML(A.surprise)+'</p>':'')+'</div>':'')
      +'<section class="mt-nx-s"><h3>'+mtIco('info')+esc(O.lieuS)+'</h3><p>'+esc(O.sens||'')+'</p>'+(O.quoi?'<p class="mt-nx-qc">'+esc(O.quoi)+'</p>':'')+'</section>'
      +(O.pq?'<section class="mt-nx-s"><h3>'+mtIco('cible')+'Pourquoi ça compte</h3><p>'+esc(O.pq)+'</p></section>':'')
      +'<section class="mt-nx-s"><h3>'+mtIco('boussole')+'La réaction habituelle</h3><p>'+esc(O.nq||'')+'</p>'
        +(O.scen?mtNxScenHTML(O.scen):'')+(O.forces?mtNxForcesHTML(O.forces):'')+'</section>'
      +(O.nu&&O.nu.length?'<section class="mt-nx-s"><h3>'+mtIco('balance')+'Ce qui peut changer la donne</h3><ul class="mt-nx-nu">'+O.nu.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></section>':'')
      +(O.lies&&O.lies.length?'<section class="mt-nx-s"><h3>'+mtIco('fil')+'Ce qu’en dit le fil</h3>'+mtNxLiesHTML(O.lies)+'</section>':'')
      +(O.rx||O.survIA||O.surv.length?'<section class="mt-nx-s"><h3>'+mtIco('oeilv')+'À surveiller ensuite</h3>'+(O.rx?mtNxRxHTML(O.rx):'')+(O.survIA?'<p>'+esc(O.survIA)+'</p>':'')+(O.surv.length?mtNxSurvHTML(O.surv):'')+'</section>':'')
    +'</div>'
    +'<footer class="mt-nx-f">'
      +'<span class="mt-nx-o'+(A.src==='ia'?' ia':'')+'"'+(A.src==='ia'?' data-tip="Explication rédigée par Claude (Anthropic) à partir du titre, du contexte de la Fed et des titres juste avant : une lecture, qui peut se tromper."':' data-tip="Le moteur de Minotor lit le titre original (thèmes, négations, chiffres, résultats) avec la table des indicateurs et le contexte de la Fed : une lecture rapide, qui peut se tromper sur un titre ambigu."')+'>'
        +mtIco(A.src==='ia'?'ia':'boussole')+'<span>'+(A.src==='ia'?'Lecture enrichie par l’IA (Claude)':MTNX.ia[A.id]==='att'?'Lecture Minotor · l’IA affine…':'Lecture Minotor (règles)')+'</span></span>'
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
// Le compte à rebours : ce que l'annonce fait d'habitude au Nasdaq, avant le chiffre (selon le contexte de la Fed pour
// l'emploi et la croissance ; selon le ton pour une annonce de la Fed).
function mtNxCineNqHTML(N){
  var e=N&&N.evts&&N.evts[0];if(!e||e.pays!=='USD')return '';
  var A=mtNxLireEvt(e,null),p=function(v){return mtNxPilHTML({verdict:v},{sansTip:true,long:true,sansSr:true})};
  if(A.selonTon)return '<p class="mtc-nq"><span class="mtc-nq-t">Pour le Nasdaq</span><span>ton ferme</span>'+p('defavorable')+'<span>ton accommodant</span>'+p('favorable')+'</p>';
  var S=A.scen;if(!A.ind||!S)return '';
  return '<p class="mtc-nq"><span class="mtc-nq-t">Pour le Nasdaq</span>'+(S[0].v===S[1].v?p(S[0].v):'<span>au-dessus des attentes</span>'+p(S[0].v)+'<span>en dessous</span>'+p(S[1].v))
    +(A.lec&&A.lec.pen?'<span>aujourd’hui</span>':'')+'</p>';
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
// La réponse de l'IA, ancienne (v1 : sens, raisonnement) ou nouvelle (v2 : en_bref, reaction, mécanisme, confiance…),
// ramenée à la forme v2 ; null si elle ne convient pas.
function mtNxIANorme(e){
  if(!e||typeof e!=='object'||!MT_NX_V[e.verdict])return null;
  var s=function(x){return typeof x==='string'?x:''},M=Array.isArray(e.mecanisme)?e.mecanisme.filter(function(m){return m&&typeof m.etape==='string'&&m.etape}).slice(0,4):[];
  return {titre_fr:s(e.titre_fr),theme:s(e.theme),verdict:e.verdict,ampleur:s(e.ampleur),confiance:s(e.confiance),en_bref:s(e.en_bref)||s(e.sens),pourquoi:s(e.pourquoi),
    reaction:s(e.reaction)||s(e.raisonnement),nuance:s(e.nuance),surveiller:s(e.surveiller),deja_dans_les_prix:s(e.deja_dans_les_prix)||'inconnu',
    mecanisme:M.map(function(m){return {etape:m.etape,sens:/^(?:hausse|baisse|neutre)$/.test(m.sens)?m.sens:'neutre'}})};
}
/* L'explication enrichie par l'IA (api/explique.js) : demandée au clic, pour un titre du fil qui n'est pas un chiffre, avec le
   contexte de la Fed (reg) ; gardée pour la séance. Sans clé sur le serveur (ia:false, raison « cle »), plus rien n'est
   demandé. Abandonnée au bout de 28 s (la fonction en a 30). */
function mtNxIA(A){
  if(!A||A.kind!=='fil'||A.chiffre||MTNX.iaKo||MTNX.ia[A.id]||!/^[A-Za-z0-9_-]{1,40}$/.test(String(A.id)))return;
  var id=A.id,reg=mtNxRegime().k;MTNX.ia[id]='att';
  var ctl=typeof AbortController==='function'?new AbortController():null,to=setTimeout(function(){if(ctl)ctl.abort()},28000);
  fetch('/api/explique?id='+encodeURIComponent(id)+(reg?'&reg='+reg:''),ctl?{signal:ctl.signal}:{}).then(function(r){
    return r.text().then(function(s){var j=null;try{j=JSON.parse(s)}catch(_){j=null}return {st:r.status,j:j}});
  }).then(function(o){
    var j=o.j;
    if(!j){MTNX.ia[id]='ko';if(o.st===404||o.st===405)MTNX.iaKo=true;return}   // pas de fonction derrière (essai local)
    if(j.ia===false&&j.raison==='cle'){MTNX.iaKo=true;MTNX.ia[id]='ko';return}
    var e=j.ia?mtNxIANorme(j.e):null;
    if(!e){MTNX.ia[id]='ko';return}
    MTNX.ia[id]={e:e,modele:String(j.modele||'')};
  }).catch(function(){MTNX.ia[id]='ko'}).then(function(){
    clearTimeout(to);delete MTNX.cache[id];
    if(MT.ouvert){mtNxMaj();mtRendreBloc('fil')}
  });
}
