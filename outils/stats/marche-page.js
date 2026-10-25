/* ═══ MINOTOR — LES STATISTIQUES DE MARCHÉ : LA PAGE (outils/stats/marche-page.js) ═══
   Demande de l'utilisateur (25 octobre 2026) : dans les Statistiques, « une partie statistiques de marché sur le Nasdaq,
   le S&P 500, le Dow Jones, l'or… dans le temps, depuis 1 an, 2 ans, 5 ans, 10 ans, 20 ans : comment il s'est comporté,
   les mois compliqués ou pas, les jours qui sont directionnels ou qui ont du retracement et bien d'autres choses ; fais-moi
   quelque chose d'exceptionnel ».
   En tête des Statistiques, le sélecteur segmenté « Mes trades · Le marché » (« Mes positions » en mode Swing,
   stmVueSegHTML : stats.js et sw-stats.js le posent à côté du titre). « Le marché » remplace la page (l'hôte #stm, posé
   après #st2 et #sws, qui se cachent) : une seule page qui défile, comme « Mes trades », son sommaire collé qui suit la
   lecture. Les calculs : marche-moteur.js. Les séances : api/serie.js (?h=1, tout l'historique ; ?hh=1, les heures des deux
   dernières années), lues à la demande et gardées le temps de la visite. Au style d'Apple : le vert d'un gain, le rouge d'une
   perte, l'orange de l'équilibre (une séance de retracement revient près de son ouverture), le reste en gris ; des
   graphiques pleins. Une lecture du passé, jamais une prévision ni un conseil. */

var STM={vue:'trades',k:'nq',per:'10',src:{},hh:{},hf:{},calc:{},res:{},hcalc:{},tips:[],cour:'bilan',vus:{},ansTout:false,
  kAtt:null,comp:0,tri:{k:'cagr',s:-1},lock:0,kc:0};
(function(){try{var o=JSON.parse(localStorage.getItem('jd-stm')||'{}');
  if(o.vue==='marche')STM.vue='marche';
  if(o.k&&STM_INSTR.some(function(I){return I.k===o.k}))STM.k=o.k;
  if(o.per&&STM_PER.some(function(p){return p[0]===o.per}))STM.per=o.per;
  // Un marché choisi par le trader (kc) ; sinon la page ouvre celui de sa stratégie (marche-strategie.js).
  if(o.kc)STM.kc=1;
}catch(e){}})();
function stmSauver(){try{localStorage.setItem('jd-stm',JSON.stringify({vue:STM.vue,k:STM.k,per:STM.per,kc:STM.kc?1:0}))}catch(e){}}
// Les groupes de marchés (la liste du sélecteur et les tuiles du pupitre).
var STM_GROUPES=[['Indices américains',['nq','es','ym','rty']],['Europe',['dax','cac']],['Matières premières',['gc','cl']],['Devises et crypto',['eur','btc']]];
var STM_SOMM=[
  {id:'bilan',lib:'Le bilan',court:'Bilan',ico:'speedometer'},
  {id:'strat',lib:'Pour ta stratégie',court:'Stratégie',ico:'scope'},
  {id:'mois',lib:'Les mois',court:'Mois',ico:'calendar'},
  {id:'jours',lib:'Les jours',court:'Jours',ico:'calendar_today'},
  {id:'nature',lib:'La nature des séances',court:'Nature',ico:'chart_bar_alt_fill'},
  {id:'ampl',lib:'L’amplitude',court:'Amplitude',ico:'arrow_up_arrow_down'},
  {id:'gaps',lib:'Les gaps',court:'Gaps',ico:'arrow_right_arrow_left'},
  {id:'heures',lib:'Les heures',court:'Heures',ico:'clock'},
  {id:'suites',lib:'Séries et réactions',court:'Séries',ico:'flame'},
  {id:'records',lib:'Les records',court:'Records',ico:'rosette'},
  {id:'comparer',lib:'Comparer les marchés',court:'Comparer',ico:'square_grid_2x2'}];

/* ══════════ 1. Les formats ══════════ */
function stmE(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function stmFr(v,d){if(v==null||!isFinite(v))return '—';return Number(v).toLocaleString('fr-FR',{minimumFractionDigits:d||0,maximumFractionDigits:d||0}).replace(/^-/,'−')}
// Un pourcentage (v en fraction) : « +1,2 % » ; d décimales ; signe = le + devant un gain.
function stmPc(v,d,signe){if(v==null||!isFinite(v))return '—';var x=v*100,dd=d==null?1:d;
  var t=stmFr(Math.abs(x)<Math.pow(10,-dd)/2?0:x,dd);return (signe&&x>0&&t!=='0'?'+':'')+t+' %'}
// Une part (0 → 1) sans signe, arrondie : « 56 % ».
function stmPart0(v){return v==null||!isFinite(v)?'—':Math.round(v*100)+' %'}
function stmCls(v){return v==null?'':v>0.00005?'stm-up':v<-0.00005?'stm-dn':'stm-eq'}
function stmB(v,d,signe){return '<b class="'+stmCls(v)+'">'+stmPc(v,d,signe!==false)+'</b>'}
function stmPx(v,I){
  if(v==null||!isFinite(v))return '—';
  if(I.k==='eur')return stmFr(v,4);
  if(I.k==='btc')return '$'+Math.round(v).toLocaleString('en-US');
  if(I.u==='usd')return '$'+v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  return stmFr(v,2);
}
// Un mouvement (une fraction du cours) en unités du marché : « 425 pts », « $55 », « 65 pips ».
function stmMv(a,I,cours){
  if(a==null||!isFinite(a)||!(cours>0))return '—';var x=a*cours;
  if(I.k==='eur')return stmFr(x/0.0001,0)+' pips';
  if(I.u==='usd')return '$'+(x>=100?Math.round(x).toLocaleString('en-US'):x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}));
  return stmFr(x,x>=100?0:1)+' pts';
}
function stmDate(iso,long){if(!iso)return '—';var y=+iso.slice(0,4),m=+iso.slice(5,7)-1,d=+iso.slice(8,10);
  return (d===1?'1er':d)+' '+(long?STM_MOIS[m]:STM_MOIS_C[m])+' '+y}
function stmMoisAn(m,y){return STM_MOIS[m]+' '+y}
function stmPlur(n,m,p){return stmFr(n,0)+' '+(n>1?(p||m+'s'):m)}
function stmCap(s){return s?s.charAt(0).toUpperCase()+s.slice(1):s}
function stmListe(L){return L.length<2?L.join(''):L.slice(0,-1).join(', ')+' et '+L[L.length-1]}
function stmPerLib(P,I){
  if(P.per==='tout')return 'depuis '+(P.deb?P.deb.slice(0,4):'le début');
  var n=+P.per;return P.court?'depuis '+P.deb.slice(0,4):'sur '+(n===1?'1 an':n+' ans');
}
// Les articles : « le Nasdaq 100 », « l’or », « du pétrole », « de l’euro ».
var STM_LE={gc:'l’or',cl:'le pétrole',btc:'le bitcoin',eur:'l’euro face au dollar'};
function stmLe(I){return STM_LE[I.k]||'le '+I.nom}
function stmDu(I){var l=stmLe(I);return /^le /.test(l)?'du '+l.slice(3):'de '+l}
function stmIco(n,c){return typeof jdSF==='function'?jdSF(n,'stm-ic'+(c?' '+c:'')):''}

/* ══════════ 2. Les bulles ══════════
   stmTip(html) rend l'attribut d'un élément qui a sa bulle (une seule bulle #stm-tt, la matière .a2-tt du site) : au
   survol, au focus du clavier (sous l'élément), au doigt (au-dessus, 3,2 s). */
function stmTip(html){STM.tips.push(html);return ' data-sm="'+(STM.tips.length-1)+'"'}
function stmTipBulle(){
  var t=document.getElementById('stm-tt');
  if(!t){t=document.createElement('div');t.id='stm-tt';t.className='a2-tt';t.setAttribute('role','tooltip');t.setAttribute('data-casse','non');document.body.appendChild(t)}
  return t;
}

/* ══════════ 3. Les données ══════════
   L'historique d'un marché : STM.src[k] = {att} pendant la lecture, {R, D} une fois là, {err} si la source se tait. Les
   heures : STM.hh[k] de même. Les calculs gardés par marché et par période (STM.calc), les résumés de « Comparer »
   (STM.res). */
function stmCharger(k,apres){
  var I=stmInstr(k),S=STM.src[k];
  if(S&&(S.D||S.att))return;
  STM.src[k]={att:1};
  fetch('/api/serie?s='+encodeURIComponent(I.s)+'&h=1').then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(function(R){
    var D=stmPrep(R,I);if(!D)throw new Error('vide');
    STM.src[k]={R:R,D:D,t:Date.now()};
  }).catch(function(e){STM.src[k]={err:String(e&&e.message||e)}}).then(function(){if(apres)apres(k);else stmArrive(k)});
}
function stmChargerHH(k){
  var I=stmInstr(k),S=STM.hh[k];
  if(S&&(S.HH||S.att||S.err))return;
  STM.hh[k]={att:1};
  fetch('/api/serie?s='+encodeURIComponent(I.s)+'&hh=1').then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(function(HH){
    STM.hh[k]={HH:HH};
  }).catch(function(e){STM.hh[k]={err:String(e&&e.message||e)}}).then(function(){
    if(k!==STM.k)return;
    var el=document.getElementById('stm-heures');if(el&&STM.vue==='marche')stmSectionMaj('heures');
    if(STM.vue==='marche'&&document.getElementById('stm-strat'))stmSectionMaj('strat');
  });
}
// Le marché demandé est arrivé : la page se redessine (le marché choisi, ou un marché qu'on attendait).
function stmArrive(k){
  if(STM.vue!=='marche')return;
  if(STM.kAtt===k){STM.kAtt=null;var S=STM.src[k];
    if(S&&S.D){STM.k=k;stmSauver()}
    else{stmAnnonce('L’historique '+stmDu(stmInstr(k))+' n’arrive pas. Réessaie dans un instant.');var h0=document.getElementById('stm');if(h0)stmBarreMaj(h0);return}
    stmRendre({garder:true});return}
  if(k===STM.k)stmRendre({garder:true});
}
function stmCalc(k,per){
  var c=STM.calc[k+'|'+per];if(c)return c;
  var S=STM.src[k];if(!S||!S.D)return null;
  c=STM.calc[k+'|'+per]=stmCalcul(S.D,stmPerEff(k,per),stmInstr(k),null);
  return c;
}
// Les années d'historique d'un marché, et la période qu'on lit vraiment (une période plus longue que l'historique = tout).
function stmAnsDe(k){var S=STM.src[k];if(!S||!S.D)return null;var B=S.D.B;return (B[B.length-1].jn-B[0].jn)/365.25}
function stmPerOk(k,per){if(per==='tout')return true;var a=stmAnsDe(k);return a==null||+per<=a+.25}
function stmPerEff(k,per){return stmPerOk(k,per)?per:'tout'}
function stmResumeDe(k){
  var per=stmPerEff(k,STM.per),c=STM.res[k+'|'+per];if(c)return c;
  var S=STM.src[k];if(!S||!S.D)return null;
  return STM.res[k+'|'+per]=stmResume(S.D,per,stmInstr(k));
}

/* ══════════ 4. Le sélecteur « Mes trades · Le marché » ══════════ */
function stmVueSegHTML(){
  var sw=typeof jdMode==='function'&&jdMode()==='swing',m=STM.vue==='marche';
  var b=function(v,lib,ic){var on=(v==='marche')===m;
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" data-stm-vue="'+v+'"'+(on?' class="on"':'')+'>'+stmIco(ic)+'<span>'+lib+'</span></button>'};
  return '<div class="stm-vue" role="radiogroup" aria-label="Les statistiques de">'+b('trades',sw?'Mes positions':'Mes trades','person_crop_circle')+b('marche','Le marché','globe')+'</div>';
}
function stmVue(v,focus){
  if(v!=='marche')v='trades';
  if(STM.vue===v)return;
  STM.vue=v;stmSauver();stmPopFermer();stmTipCache();
  window.stEntree=1;
  try{renderStats()}catch(e){console.error('stats:',e)}
  window.scrollTo(0,0);
  if(focus){var vis=document.querySelector('#stm:not([hidden]) [data-stm-vue="'+v+'"],#sws:not([hidden]) [data-stm-vue="'+v+'"],#st2:not([hidden]) [data-stm-vue="'+v+'"]');if(vis)vis.focus({preventScroll:true})}
}
(function(){
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-stm-vue]');if(!b)return;e.preventDefault();stmVue(b.getAttribute('data-stm-vue'),true)});
  document.addEventListener('keydown',function(e){
    var b=e.target.closest&&e.target.closest('[data-stm-vue]');if(!b)return;
    var pas={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
    if(e.key==='Home'||e.key==='End')pas=e.key==='Home'?-9:9;
    if(!pas)return;e.preventDefault();
    stmVue(pas>0?'marche':'trades',true);
  });
})();

/* ══════════ 5. L'hôte et le rendu ══════════ */
function stmHote(){
  var st=document.getElementById('st2');if(!st||!st.parentNode)return null;
  var h=document.getElementById('stm');
  if(!h){h=document.createElement('div');h.id='stm';h.className='stm';h.setAttribute('data-casse','non');h.setAttribute('data-carre','');h.hidden=true;
    var sw=document.getElementById('sws'),ap=sw&&sw.parentNode===st.parentNode?sw:st;ap.parentNode.insertBefore(h,ap.nextSibling)}
  return h;
}
function stmMontrer(on){
  var h=stmHote();if(h)h.hidden=!on;
  if(on){var st=document.getElementById('st2'),sw=document.getElementById('sws');if(st)st.hidden=true;if(sw)sw.hidden=true}
  else{stmPopFermer();stmTipCache()}
}
function stmMobile(){return typeof st2Mobile==='function'?st2Mobile():!!(window.matchMedia&&matchMedia('(max-width:640px)').matches)}
function stmCalme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
// La page entière. o.garder : la partie lue reste à la même place à l'écran (un autre marché, une autre période).
function stmRendre(o){
  o=o||{};
  var h=stmHote();if(!h)return;
  stmMontrer(true);stmBrancher(h);
  var entree=+window.stEntree===1;window.stEntree=0;
  if(entree)STM.vus={};
  var ancre=o.garder?stmAncre():null;
  if(typeof stsMarcheDefaut==='function')stsMarcheDefaut();
  var k=STM.k,I=stmInstr(k),S=STM.src[k];
  if(!S||(!S.D&&!S.err&&!S.att))stmCharger(k);
  S=STM.src[k];
  STM.tips=[];
  var C=S&&S.D?stmCalc(k,STM.per):null;
  var html=stmBarreHTML(C,I);
  if(C)html+=stmSalleHTML(C)+(typeof stsHTML==='function'?stsHTML(C):'')+stmMoisHTML(C)+stmJoursHTML(C)+stmNatureHTML(C)+stmAmplHTML(C)+(C.gaps?stmGapsHTML(C):'')+stmHeuresHTML(C)
    +stmSuitesHTML(C)+stmRecordsHTML(C)+stmComparerHTML(C)+stmPiedHTML(C);
  else if(S&&S.err)html+=stmErreurHTML(I);
  else html+=stmAttenteHTML(I);
  h.classList.toggle('stm-entree',entree&&!stmCalme());
  h.innerHTML=html;
  h.classList.toggle('stm-pret',!!C);
  if(entree)setTimeout(function(){h.classList.remove('stm-entree')},2600);
  stmApres(h);
  if(ancre)stmAncreRendre(ancre);
}
// La partie lue et sa place à l'écran (pour la garder quand la page se redessine).
function stmAncre(){
  var l=[].slice.call(document.querySelectorAll('#stm section[data-stm-sec]')),y=stmDockBas()+8,a=null;
  l.forEach(function(s){var r=s.getBoundingClientRect();if(r.top<=y+40)a={id:s.id,dy:r.top}});
  return a||{id:null,sy:window.scrollY};
}
function stmAncreRendre(a){
  if(!a)return;
  if(!a.id){window.scrollTo(0,a.sy||0);return}
  var s=document.getElementById(a.id);if(!s)return;
  var r=s.getBoundingClientRect();window.scrollTo(0,window.scrollY+r.top-a.dy);
}
function stmSectionMaj(id){
  var C=stmCalc(STM.k,STM.per);if(!C)return;
  var f={heures:stmHeuresHTML,comparer:stmComparerHTML,bilan:stmSalleHTML,strat:typeof stsHTML==='function'?stsHTML:null}[id];if(!f)return;
  var el=document.getElementById('stm-'+id);if(!el)return;
  var t=document.createElement('div');t.innerHTML=f(C);
  var n=t.firstElementChild;if(!n)return;
  if(STM.vus[id])n.classList.add('vu','fini');
  el.replaceWith(n);
  stmApres(document.getElementById('stm'),true);
}
function stmErreurHTML(I){
  return '<section class="stm-pl stm-vide" data-stm-sec id="stm-bilan"><div class="stm-vide-i">'+stmIco('exclamationmark_triangle')+'</div><h2>L’historique '+stmE(stmDu(I))+' n’arrive pas</h2>'
    +'<p>La source des cours ne répond pas pour l’instant. Tes trades, eux, sont dans « Mes trades ».</p><button type="button" class="stm-btn" data-stm-act="reessayer">Réessayer</button></section>';
}
function stmAttenteHTML(I){
  return '<section class="stm-pl stm-att" data-stm-sec id="stm-bilan" aria-busy="true"><div class="stm-att-t"><span class="stm-att-i">'+stmIco('globe')+'</span><div><b>Lecture de l’historique '+stmE(stmDu(I))+'</b>'
    +'<span>Toutes ses séances, depuis le début de la source.</span></div></div><div class="stm-sq"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="stm-sq2"></div></section>';
}

/* ══════════ 6. La barre ══════════
   Le titre et « Mes trades · Le marché », le marché (un bouton : la liste des dix), la période (1 an → Tout), puis le
   sommaire collé qui suit la lecture. Au téléphone, le titre reste dans l'en-tête ; la barre collée garde le marché, la
   période et le sommaire. */
function stmBarreHTML(C,I){
  var mob=stmMobile();
  var tete='<div class="stm-b-t"><h1 class="stm-t">Statistiques</h1>'+stmVueSegHTML()+'</div>';
  var mk='<button type="button" class="stm-ib'+(STM.kAtt?' att':'')+'" aria-haspopup="listbox" aria-expanded="false" data-stm-act="marches" aria-label="Marché : '+stmE(I.nom)+'. Changer de marché">'
    +'<span class="stm-sig">'+stmE(I.sigle)+'</span><span class="stm-ib-n">'+stmE(I.court)+'</span>'+stmIco('chevron_down','stm-ib-ch')+'</button>';
  var per='<div class="stm-per" role="radiogroup" aria-label="Période" data-stm-rail>'+STM_PER.map(function(p){
    var eff=stmPerEff(STM.k,STM.per),on=eff===p[0],ok=stmPerOk(STM.k,p[0]),a=stmAnsDe(STM.k);
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" data-stm-per="'+p[0]+'"'+(on?' class="on"':'')+(ok?'':' aria-disabled="true"')
      +(ok?'':stmTip('<div class="a2-tt-h"><b>'+p[1]+'</b></div><div>L’historique '+stmE(stmDu(I))+' commence en '+(a!=null?STM_MOIS[STM.src[STM.k].D.B[0].m]+' '+STM.src[STM.k].D.B[0].y:'—')+' : « Tout » le lit en entier.</div>'))+'>'+p[1]+'</button>';
  }).join('')+'</div>';
  var nav='<nav class="stm-nav" aria-label="Sommaire du marché" data-carre><div class="stm-nav-in" data-carre data-stm-rail><i class="stm-nav-pil" aria-hidden="true"></i>'
    +STM_SOMM.filter(function(s){return (s.id!=='gaps'||!C||C.gaps)&&(s.id!=='strat'||typeof stsHTML==='function')}).map(function(s){var on=s.id===STM.cour;
      return '<button type="button" data-stm-nav="'+s.id+'"'+(on?' class="on" aria-current="true"':'')+' aria-label="'+stmE(s.lib)+'">'+stmIco(s.ico)+'<span class="stm-nav-l">'+s.lib+'</span><span class="stm-nav-c" aria-hidden="true">'+s.court+'</span></button>';
    }).join('')+'</div></nav>';
  var droite='<div class="stm-b-r">'+mk+'<div class="stm-per-w" data-carre>'+per+'</div></div>';
  if(mob)return '<header class="stm-tete">'+tete+'</header><div class="stm-dock"><div class="stm-barre" data-carre>'+droite+nav+'</div></div>';
  return '<div class="stm-dock"><div class="stm-barre" data-carre><div class="stm-b1">'+tete+droite+'</div>'+nav+'</div></div>';
}
// La barre seule (un marché qu'on attend : son bouton se met en attente).
function stmBarreMaj(h){var b=h.querySelector('.stm-ib');if(b)b.classList.toggle('att',!!STM.kAtt)}
function stmDockBas(){var d=document.querySelector('#stm .stm-dock');if(!d)return 150;return (parseFloat(getComputedStyle(d).top)||0)+d.offsetHeight}

/* ══════════ 7. Le bilan : le pupitre ══════════
   Les dix marchés en tuiles (leur performance sur la période, quand on les a lus), puis le marché choisi : son dernier
   cours, ce qu'il a fait sur la période et par an, sa courbe (en échelle logarithmique quand le cours a été multiplié par
   plus de quatre) et, dessous, la courbe sous l'eau (son recul depuis son plus haut) ; six chiffres. */
function stmTuilesHTML(){
  return '<div class="stm-mk" role="radiogroup" aria-label="Le marché" data-stm-rail>'+STM_INSTR.map(function(I){
    var on=I.k===STM.k,R=stmResumeDe(I.k),att=STM.kAtt===I.k;
    var v=R?R.perf:null;
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" data-stm-k="'+I.k+'" class="stm-tu'+(on?' on':'')+(att?' att':'')+'"'
      +stmTip('<div class="a2-tt-h"><b>'+stmE(I.nom)+'</b></div><div>'+stmE(I.tip)+'</div>'+(R?'<em>'+stmCap(stmPerLib(R.P,I))+' : '+stmPc(R.perf,1,true)+(R.cagr!=null?' · '+stmPc(R.cagr,1,true)+' par an':'')+'</em>':''))+'>'
      +'<span class="stm-tu-s">'+stmE(I.sigle)+'</span><span class="stm-tu-n">'+stmE(I.court)+'</span>'
      +'<span class="stm-tu-v '+(v==null?'':stmCls(v))+'">'+(att?'<i class="stm-roue" aria-hidden="true"></i>':v==null?'':stmPc(v,0,true))+'</span></button>';
  }).join('')+'</div>';
}
function stmSalleHTML(C){
  var I=C.I,Bi=C.bilan,P=C.P,z=Bi.z;
  var nb=Bi.nSeances,perl=stmPerLib(P,I);
  var ans=C.mois.ans.filter(function(a){return a.ret!=null&&!a.partiel});
  var best=null,pire=null;ans.forEach(function(a){if(!best||a.ret>best.ret)best=a;if(!pire||a.ret<pire.ret)pire=a});
  var dd=Bi.dd;
  var dirl=I.sess==='us'?'Indice · Wall Street':I.sess==='eu'?'Indice · '+(I.k==='dax'?'Francfort':'Paris'):I.sess==='7j'?'Crypto · 7 jours sur 7':I.k==='eur'?'Devise · future du CME':'Future · '+(I.k==='gc'?'COMEX':'NYMEX');
  var tete='<div class="stm-s-g">'
    +'<p class="stm-k">'+stmIco('globe')+'<span>Le marché · '+stmE(dirl)+'</span></p>'
    +'<h2 class="stm-s-n">'+stmE(I.nom)+'</h2>'
    +'<p class="stm-s-px"><b>'+stmPx(z.c,I)+'</b><span>clôture du '+stmDate(z.iso)+(z.r!=null?' · '+stmB(z.r,2):'')+'</span></p>'
    +'<div class="stm-s-perf"><span class="stm-s-l">'+stmCap(perl)+'</span><b class="stm-big '+stmCls(Bi.perf)+'" data-stm-n="'+(Bi.perf||0)+'">'+stmPc(Bi.perf,Math.abs(Bi.perf)>=10?0:1,true)+'</b>'
    +(Bi.cagr!=null?'<span class="stm-s-cagr">soit '+stmB(Bi.cagr,1)+' par an</span>':'')+'</div>'
    +'<p class="stm-s-d">Du '+stmDate((P.base||{}).iso||P.deb)+' au '+stmDate(z.iso)+' · '+stmPlur(nb,'séance')+'</p>'
    +(P.court?'<p class="stm-note">L’historique '+stmE(stmDu(I))+' commence le '+stmDate(C.D.B[0].iso,true)+' : la période le lit en entier.</p>':'')
    +'</div>';
  var graphe='<div class="stm-s-c">'+stmCourbeHTML(C)+'</div>';
  var ks=[
    {i:'waveform',t:'Volatilité',v:'<b>'+stmPc(Bi.vol,1)+'</b>',s:'par an',tip:'<div class="a2-tt-h"><b>Volatilité</b></div><div>L’écart-type des variations d’une séance à l’autre, ramené à une année ('+(I.sess==='7j'?'365':'252')+' séances). Plus il est haut, plus le marché bouge.</div>'},
    {i:'arrow_down_right',t:'Plus forte baisse',v:dd?stmB(dd.dd,1):'<b>—</b>',s:dd?'du '+stmDate(dd.pic.iso)+' au '+stmDate(dd.creux.iso):'aucune',
      tip:dd?'<div class="a2-tt-h"><b>Plus forte baisse</b></div><div>Du plus haut ('+stmPx(dd.pic.c,I)+', le '+stmDate(dd.pic.iso,true)+') au plus bas ('+stmPx(dd.creux.c,I)+', le '+stmDate(dd.creux.iso,true)+'), en '+stmPlur(dd.jours,'jour')+'.</div><em>'+(dd.fin?'Plus haut repris le '+stmDate(dd.fin.iso,true)+', '+stmPlur(dd.rep,'jour')+' plus tard.':'Plus haut pas encore repris sur la période.')+'</em>':''},
    {i:'chart_pie',t:'Séances en hausse',v:'<b>'+stmPart0(Bi.taux)+'</b>',an:typeof apAnneau==='function'?apAnneau([{v:Bi.up,t:'pos'},{v:Bi.n-Bi.up,t:'neg'}],{w:34,ep:16,cls:'stm-an'}):'',s:stmFr(Bi.up,0)+' sur '+stmFr(Bi.n,0),
      tip:'<div class="a2-tt-h"><b>Séances en hausse</b></div><div>Les séances qui clôturent au-dessus de la clôture de la veille.</div>'},
    {i:'arrow_up_arrow_down',t:'Amplitude d’une séance',v:'<b>'+stmPc(Bi.ampl,2,false)+'</b>',s:'≈ '+stmMv(Bi.ampl,I,z.c)+' au cours d’aujourd’hui',
      tip:'<div class="a2-tt-h"><b>Amplitude d’une séance</b></div><div>Du plus bas au plus haut de la séance, en moyenne, rapportée à la clôture de la veille.</div>'+(C.D.okDe&&C.D.okDe>P.deb?'<em>Lue à partir du '+stmDate(C.D.okDe,true)+' (la source n’a pas les vrais extrêmes avant).</em>':'')},
    {i:'flag',t:'Du plus haut historique',v:Bi.dAth!=null&&Bi.dAth>-0.0005?'<b class="stm-up">Au sommet</b>':stmB(Bi.dAth,1),s:'plus haut le '+stmDate(Bi.ath.iso),
      tip:'<div class="a2-tt-h"><b>Plus haut historique</b></div><div>'+stmPx(Bi.ath.c,I)+' à la clôture du '+stmDate(Bi.ath.iso,true)+' (tout l’historique de la source).</div>'},
    {i:'calendar_badge_plus',t:'Meilleure · pire année',v:best?stmB(best.ret,0)+'<span class="stm-sep">·</span>'+stmB(pire.ret,0):'<b>—</b>',s:best?best.y+' · '+pire.y:'pas d’année entière',
      tip:'<div class="a2-tt-h"><b>Les années entières</b></div><div>'+(best?'La meilleure : '+best.y+' ('+stmPc(best.ret,1,true)+'). La pire : '+pire.y+' ('+stmPc(pire.ret,1,true)+').':'Aucune année entière sur la période.')+'</div>'}];
  var ksh='<div class="stm-ks">'+ks.map(function(x){
    return '<div class="stm-kc"'+(x.tip?stmTip(x.tip)+' tabindex="0"':'')+'><span class="stm-kc-t">'+stmIco(x.i,'stm-kc-i')+x.t+'</span><span class="stm-kc-v">'+(x.an||'')+x.v+'</span><span class="stm-kc-s">'+x.s+'</span></div>';
  }).join('')+'</div>';
  return '<section class="stm-pl stm-salle stm-rv" id="stm-bilan" data-stm-sec aria-label="Le bilan '+stmE(stmDu(I))+'">'
    +stmTuilesHTML()+'<div class="stm-s-cc"><span class="stm-s-mot" aria-hidden="true">'+stmE(I.sigle)+'</span>'+tete+graphe+'</div>'+ksh+'</section>';
}
/* La courbe du cours et, dessous, son recul depuis son plus haut. Un point tous les ~600 (le plus haut et le plus bas de
   chaque tranche gardés : la forme reste juste). Au survol (souris ou doigt), le jour, la clôture et le recul. */
function stmCourbeHTML(C){
  var B=C.D.B,P=C.P,I=C.I,i0=P.base?P.base.i:P.i0,i1=P.i1,n=i1-i0+1;
  if(n<2)return '';
  var c0=B[i0].c,mx=-Infinity,mn=Infinity,k;
  for(k=i0;k<=i1;k++){if(B[k].c>mx)mx=B[k].c;if(B[k].c<mn)mn=B[k].c}
  var log=mn>0&&mx/mn>4,f=function(v){return log?Math.log(v):v},fmx=f(mx),fmn=f(mn),sp=(fmx-fmn)||1;
  var W=1000,H=260,HD=70,pas=Math.max(1,Math.ceil(n/600)),pts=[],dd=[],pic=-Infinity,ddmin=0;
  for(k=i0;k<=i1;k++){var c=B[k].c;if(c>pic)pic=c;var d=c/pic-1;if(d<ddmin)ddmin=d}
  // Le recul se lit depuis le début de la période (la base comprise).
  pic=-Infinity;
  for(k=i0;k<=i1;k+=pas){
    var hi=null,lo=null,dlo=0,j;
    for(j=k;j<Math.min(i1+1,k+pas);j++){var b=B[j];if(!hi||b.c>hi.c)hi=b;if(!lo||b.c<lo.c)lo=b;if(b.c>pic)pic=b.c;var dj=b.c/pic-1;if(dj<dlo)dlo=dj}
    var L=hi.i<lo.i?[hi,lo]:[lo,hi];if(hi===lo)L=[hi];
    L.forEach(function(b){pts.push([(b.i-i0)/(n-1)*W,H-(f(b.c)-fmn)/sp*(H-12)-6])});
    dd.push([(Math.min(i1,k+pas-1)-i0)/(n-1)*W,dlo]);
  }
  var ligne='M'+pts.map(function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1)}).join('L');
  var dmin=Math.min(-0.01,ddmin),zone='M0 0'+dd.map(function(p){return 'L'+p[0].toFixed(1)+' '+(p[1]/dmin*(HD-4)).toFixed(1)}).join('')+'L'+W+' 0Z';
  // Les repères : les années (au plus 8), les prix (4 lignes, sur l'échelle choisie).
  var ys=[],y0=B[i0].y,y1=B[i1].y,st=Math.max(1,Math.ceil((y1-y0+1)/8));
  if(y1-y0<1){var m0=B[i0].y*12+B[i0].m,m1=B[i1].y*12+B[i1].m,pm=Math.max(1,Math.ceil((m1-m0+1)/7));
    for(var mm=m0+1;mm<=m1;mm+=pm){var ii=stmIdxMois(B,i0,i1,mm);if(ii!=null)ys.push({x:(ii-i0)/(n-1)*100,t:STM_MOIS_C[mm%12]})}}
  else for(var y=y0+1;y<=y1;y+=st){var iy=stmIdxAn(B,i0,i1,y);if(iy!=null)ys.push({x:(iy-i0)/(n-1)*100,t:String(y)})}
  var px=[];for(var q=0;q<4;q++){var fv=fmn+sp*(q+.5)/4,v=log?Math.exp(fv):fv;px.push({y:(H-(fv-fmn)/sp*(H-12)-6)/H*100,t:stmPxCourt(v,I)})}
  var t=C.bilan.perf;
  return '<figure class="stm-cb" role="img" aria-label="'+stmE('La clôture '+stmDu(I)+' '+stmPerLib(P,I)+' : de '+stmPx(c0,I)+' à '+stmPx(B[i1].c,I)+(log?' (échelle logarithmique)':'')+'. Dessous, son recul depuis son plus haut, au plus '+stmPc(ddmin,1)+'.')+'"'
    +' data-i0="'+i0+'" data-i1="'+i1+'" data-log="'+(log?1:0)+'" data-fmn="'+fmn+'" data-sp="'+sp+'">'
    +'<div class="stm-cb-h"><span>Le cours'+(log?' <em data-tip="Chaque palier vertical est une multiplication : une hausse de 10 % a la même hauteur à 100 qu’à 10 000.">· échelle log</em>':'')+'</span><span class="stm-cb-v" aria-hidden="true"></span></div>'
    +'<div class="stm-cb-g">'+px.map(function(p){return '<span class="stm-cb-px" style="top:'+p.y.toFixed(2)+'%">'+p.t+'</span>'}).join('')
    +'<div class="stm-cb-p"><svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true" focusable="false">'
    +px.map(function(p){return '<line class="stm-cb-q" x1="0" x2="'+W+'" y1="'+(p.y*H/100).toFixed(1)+'" y2="'+(p.y*H/100).toFixed(1)+'"/>'}).join('')
    +'<path class="stm-cb-l '+(t>=0?'up':'dn')+'" d="'+ligne+'"/></svg>'
    +'<i class="stm-cb-x" aria-hidden="true"></i><i class="stm-cb-pt" aria-hidden="true"></i></div></div>'
    +'<div class="stm-cb-dd"><span class="stm-cb-ddl">Sous l’eau <em>'+stmPc(ddmin,0)+' au plus</em></span><div class="stm-cb-p"><svg viewBox="0 0 '+W+' '+HD+'" preserveAspectRatio="none" aria-hidden="true" focusable="false">'
    +'<line class="stm-cb-z" x1="0" x2="'+W+'" y1="0.5" y2="0.5"/><path class="stm-cb-a" d="'+zone+'"/></svg><i class="stm-cb-x" aria-hidden="true"></i></div></div>'
    +'<div class="stm-cb-ax" aria-hidden="true">'+ys.map(function(y){return '<span style="left:'+y.x.toFixed(2)+'%">'+y.t+'</span>'}).join('')+'</div>'
    +'</figure>';
}
// Une année sous une colonne : « 2016 », ou « ’16 » quand les colonnes sont serrées (beaucoup d'années, un écran étroit).
function stmAnLib(y,n){var c='’'+String(y).slice(2);return n>16?c:'<span class="stm-lg">'+y+'</span><span class="stm-ct2" aria-hidden="true">'+c+'</span>'}
function stmIdxAn(B,i0,i1,y){for(var i=i0;i<=i1;i++)if(B[i].y>=y)return B[i].y===y?i:null;return null}
function stmIdxMois(B,i0,i1,cle){for(var i=i0;i<=i1;i++){var c=B[i].y*12+B[i].m;if(c>=cle)return c===cle?i:null}return null}
function stmPxCourt(v,I){
  if(I.k==='eur')return stmFr(v,3);
  if(v>=10000)return (I.u==='usd'?'$':'')+stmFr(Math.round(v/100)/10,1)+'k';
  if(v>=1000)return (I.u==='usd'?'$':'')+stmFr(v,0);
  return (I.u==='usd'?'$':'')+stmFr(v,v>=100?0:1);
}
// Le survol de la courbe : la position, le jour, la clôture, le recul depuis le plus haut de la période.
function stmCourbeSuivre(fig,cx){
  var C=stmCalc(STM.k,STM.per);if(!C)return;
  var B=C.D.B,I=C.I,i0=+fig.getAttribute('data-i0'),i1=+fig.getAttribute('data-i1'),g=fig.querySelector('.stm-cb-g .stm-cb-p'),r=g.getBoundingClientRect();
  var x=Math.max(0,Math.min(1,(cx-r.left)/r.width)),i=Math.round(i0+x*(i1-i0)),b=B[i];if(!b)return;
  var pic=-Infinity;for(var k=i0;k<=i;k++)if(B[k].c>pic)pic=B[k].c;
  var log=fig.getAttribute('data-log')==='1',fmn=+fig.getAttribute('data-fmn'),sp=+fig.getAttribute('data-sp'),fy=log?Math.log(b.c):b.c;
  var X=(i-i0)/((i1-i0)||1)*100,Y=(260-(fy-fmn)/sp*(260-12)-6)/260*100;
  fig.classList.add('vise');
  fig.querySelectorAll('.stm-cb-x').forEach(function(e){e.style.left=X.toFixed(2)+'%'});
  var pt=fig.querySelector('.stm-cb-pt');pt.style.left=X.toFixed(2)+'%';pt.style.top=Y.toFixed(2)+'%';
  var c0=B[i0].c;
  fig.querySelector('.stm-cb-v').innerHTML='<b>'+stmDate(b.iso)+'</b> · '+stmPx(b.c,I)+' · '+stmB(b.c/c0-1,1)+' depuis le début · <span class="'+(b.c/pic-1<-0.0005?'stm-dn':'')+'">'+(b.c/pic-1<-0.0005?stmPc(b.c/pic-1,1)+' du plus haut':'au plus haut')+'</span>';
}
function stmCourbeQuitter(fig){fig.classList.remove('vise');var v=fig.querySelector('.stm-cb-v');if(v)v.innerHTML=''}

/* ══════════ 8. Les mois ══════════ */
function stmNiv(v,ech){if(v==null)return 'vide';if(Math.abs(v)<5e-5)return 'z';var a=Math.abs(v)/(ech||.05),n=a<.15?1:a<.4?2:a<.75?3:4;return (v>0?'g':'p')+n}
function stmMoisHTML(C){
  var I=C.I,Mo=C.mois,cp=C.compliques,P=C.P,perl=stmPerLib(P,I);
  var dur=cp.slice(0,3).filter(function(x){return x.note>0.6}),tags={baisse:'souvent en baisse',neg:'en baisse en moyenne',agite:'plus agité',calme:'plus calme',retr:'plus de retracements'};
  var porteurs=Mo.parM.filter(function(x){return x.n>=2&&x.moy!=null&&dur.indexOf(x)<0}).sort(function(a,b){return b.moy-a.moy}).slice(0,3);
  var rep=Mo.n<12?'Pas assez de mois entiers '+perl+' : choisis une période plus longue.'
    :(dur.length?stmCap(perl)+', <b>'+stmListe(dur.map(function(x){return STM_MOIS[x.m]}))+'</b> '+(dur.length>1?'ont été les mois les plus compliqués':'a été le mois le plus compliqué'):stmCap(perl)+', aucun mois ne sort du lot')
      +(porteurs.length?' ; <b>'+stmListe(porteurs.map(function(x){return STM_MOIS[x.m]}))+'</b> les plus porteurs.':'.');
  // La carte des mois : une ligne par année (la plus récente en haut), un mois par case, l'année au bout.
  var echY=stmQ(Mo.ans.filter(function(a){return a.ret!=null}).map(function(a){return Math.abs(a.ret)}),.9)||.2;
  var ansL=Mo.ans,cache=0;
  if(ansL.length>30&&!STM.ansTout){cache=ansL.length-30;ansL=ansL.slice(0,30)}
  var g='<div class="stm-mg" role="grid" aria-label="La carte des mois '+stmE(stmDu(I))+', en pourcentage" style="--n:'+(ansL.length+2)+'">'
    +'<div class="stm-mg-r stm-mg-th" role="row"><span role="columnheader" class="stm-mg-y"><span class="stm-sr">Année</span></span>'
    +STM_MOIS_C.map(function(m,i){return '<span role="columnheader" class="stm-mg-m"><span class="stm-mg-ml">'+m+'</span><span class="stm-mg-mc" aria-hidden="true">'+STM_MOIS_1[i]+'</span></span>'}).join('')
    +'<span role="columnheader" class="stm-mg-a">Année</span></div>';
  ansL.forEach(function(a,r){
    g+='<div class="stm-mg-r" role="row"><span role="rowheader" class="stm-mg-y">'+a.y+'</span>';
    for(var m=0;m<12;m++){
      var x=a.mois[m];
      if(!x){g+='<span role="gridcell" class="stm-mc vide" aria-hidden="true"></span>';continue}
      var v=x.ret,lib=stmCap(stmMoisAn(m,a.y))+' : '+(v==null?'pas de mois d’avant dans la période':stmPc(v,1,true))+(x.enCours?' (en cours)':'');
      g+='<button type="button" role="gridcell" class="stm-mc '+stmNiv(v,Mo.echelle)+(x.enCours?' cours':'')+'" data-r="'+r+'" data-c="'+m+'" tabindex="'+(r===0&&m===(ansL[0].mois.findIndex?Math.max(0,ansL[0].mois.findIndex(function(z){return !!z})):0)?0:-1)+'" aria-label="'+stmE(lib)+'"'
        +stmTip('<div class="a2-tt-h"><b>'+stmCap(stmMoisAn(m,a.y))+(x.enCours?' · en cours':'')+'</b></div><div>'+(v==null?'Le premier mois de la période : pas de clôture d’avant.':'Du dernier cours du mois d’avant au sien : '+stmB(v,1)+'.')+'</div>'
          +'<em>'+(x.ampl!=null?'Amplitude d’une séance : '+stmPc(x.ampl,2,false):'')+(x.dir!=null?' · '+stmPart0(x.dir)+' directionnelles, '+stmPart0(x.retr)+' de retracement':'')+' · '+stmPlur(x.n,'séance')+'</em>')+'>'
        +(v==null?'':'<span>'+stmFr(v*100,Math.abs(v)<0.1?1:0).replace(/^(?=\d)/,v>0?'+':'')+'</span>')+'</button>';
    }
    g+='<span role="gridcell" class="stm-mc an '+stmNiv(a.ret,echY)+(a.partiel?' part':'')+'" tabindex="-1" data-r="'+r+'" data-c="12"'
      +stmTip('<div class="a2-tt-h"><b>'+a.y+(a.partiel?' · année incomplète':'')+'</b></div><div>'+(a.ret==null?'Pas de clôture d’avant dans la période.':stmB(a.ret,1)+' sur l’année'+(a.partiel?' (jusqu’au '+stmDate(C.D.B[a.der.i1].iso)+')':'')+'.')+'</div>')+'>'
      +(a.ret==null?'':'<span>'+stmPc(a.ret,Math.abs(a.ret)<0.1?1:0,true)+'</span>')+'</span></div>';
  });
  // La moyenne et la part des années en hausse, mois par mois.
  g+='<div class="stm-mg-r stm-mg-moy" role="row"><span role="rowheader" class="stm-mg-y"><span class="stm-lg">Moyenne</span><span class="stm-ct2" aria-hidden="true">Moy.</span></span>'+Mo.parM.map(function(x){
    return '<span role="gridcell" class="stm-mc moy '+(x.moy==null?'vide':stmNiv(x.moy,Mo.echelle))+'" tabindex="-1"'+(x.moy==null?'':stmTip('<div class="a2-tt-h"><b>'+stmCap(STM_MOIS[x.m])+', en moyenne</b></div><div>'+stmB(x.moy,2)+' (médiane '+stmPc(x.med,2,true)+') sur '+stmPlur(x.n,'année')+'.</div>'))+'>'+(x.moy==null?'':'<span>'+stmFr(x.moy*100,1).replace(/^(?=\d)/,x.moy>0?'+':'')+'</span>')+'</span>';
  }).join('')+'<span role="gridcell" class="stm-mc moy an '+stmNiv(Mo.moy,Mo.echelle)+'"><span>'+stmPc(Mo.moy,1,true)+'</span></span></div>';
  g+='<div class="stm-mg-r stm-mg-tx" role="row"><span role="rowheader" class="stm-mg-y">En hausse</span>'+Mo.parM.map(function(x){
    return '<span role="gridcell" class="stm-mg-h">'+(x.n?x.hausse+'/'+x.n:'—')+'</span>';
  }).join('')+'<span role="gridcell" class="stm-mg-h an">'+stmPart0(Mo.taux)+'</span></div></div>';
  var ech=Mo.echelle,leg='<div class="stm-leg"><span>Baisse</span>'+['p4','p3','p2','p1','z','g1','g2','g3','g4'].map(function(c){return '<i class="stm-mc '+c+'"></i>'}).join('')+'<span>Hausse</span>'
    +'<em'+stmTip('<div class="a2-tt-h"><b>Les teintes</b></div><div>Chaque case : la variation du mois, du dernier cours du mois d’avant au sien. Plus la teinte est forte, plus le mois a bougé, face aux mois de la période.</div>')+' tabindex="0">paliers à '+[.15,.4,.75].map(function(f){return stmPc(ech*f,1,false)}).join(' · ')+'</em></div>';
  var plus=cache?'<button type="button" class="stm-btn stm-plus" data-stm-act="ans">Voir les '+cache+' années d’avant</button>':(Mo.ans.length>30?'<button type="button" class="stm-btn stm-plus" data-stm-act="ans">Garder les 30 dernières années</button>':'');
  var carte='<div class="stm-bl" id="stm-b-carte"><div class="stm-bl-h"><h3>La carte des mois</h3><p class="stm-lec">Une ligne par année, un mois par case : sa variation, en %.</p></div>'
    +'<div class="stm-mg-w" data-carre>'+g+'</div>'+leg+plus+'</div>';
  // Chaque mois en moyenne : une colonne par mois, la moyenne en barre pleine (vert, rouge), la part des années en hausse dessous.
  var mxM=Math.max(0.001,Math.max.apply(null,Mo.parM.map(function(x){return Math.abs(x.moy||0)})));
  var cols='<div class="stm-mo" role="list">'+Mo.parM.map(function(x){
    var h=x.moy==null?0:Math.abs(x.moy)/mxM*100;
    return '<div class="stm-mo-c" role="listitem" tabindex="0" aria-label="'+stmE(stmCap(STM_MOIS[x.m])+' : '+(x.moy==null?'aucune année':stmPc(x.moy,2,true)+' en moyenne, en hausse '+x.hausse+' ans sur '+x.n))+'"'
      +stmTip('<div class="a2-tt-h"><b>'+stmCap(STM_MOIS[x.m])+'</b></div>'+(x.n?'<div>'+stmB(x.moy,2)+' en moyenne · médiane '+stmPc(x.med,2,true)+' · en hausse '+x.hausse+' ans sur '+x.n+'.</div>'
        +'<em>Le meilleur : '+x.best.y+' ('+stmPc(x.best.ret,1,true)+'). Le pire : '+x.pire.y+' ('+stmPc(x.pire.ret,1,true)+').'+(x.ampl!=null?' Amplitude d’une séance : '+stmPc(x.ampl,2,false)+'.':'')+'</em>':'<div>Aucun mois entier.</div>'))+'>'
      +'<span class="stm-mo-v '+stmCls(x.moy)+'">'+(x.moy==null?'—':stmFr(x.moy*100,1).replace(/^(?=\d)/,x.moy>0?'+':''))+'</span>'
      +'<span class="stm-mo-b"><i class="'+(x.moy>0?'up':x.moy<0?'dn':'eq')+'" style="--h:'+h.toFixed(1)+'%"></i></span>'
      +'<span class="stm-mo-m"><span class="stm-lg">'+STM_MOIS_C[x.m]+'</span><span class="stm-ct2" aria-hidden="true">'+STM_MOIS_1[x.m]+'</span></span><span class="stm-mo-t">'+(x.n?x.hausse+'/'+x.n:'—')+'</span></div>';
  }).join('')+'</div>';
  var moy='<div class="stm-bl"><div class="stm-bl-h"><h3>Chaque mois, en moyenne</h3><p class="stm-lec">La variation moyenne de chaque mois, en %, et ses années en hausse.</p></div>'+cols+'</div>';
  // Les mois compliqués et les plus porteurs.
  var ligne=function(x,rang,dur){
    return '<li class="stm-li"><span class="stm-rg">'+rang+'</span><span class="stm-li-t"><b>'+stmCap(STM_MOIS[x.m])+'</b><span class="stm-li-s">En hausse '+x.hausse+' ans sur '+x.n+' · '+stmB(x.moy,1)+' en moyenne'
      +(x.ampl!=null&&Mo.ampl?' · séances '+(x.ampl>=Mo.ampl?stmFr((x.ampl/Mo.ampl-1)*100,0)+' % plus agitées':stmFr((1-x.ampl/Mo.ampl)*100,0)+' % plus calmes'):'')+'</span></span>'
      +'<span class="stm-tags">'+(x.tags||[]).filter(function(t){return dur?t!=='calme':t==='calme'}).map(function(t){return '<span class="ap-badge stm-tag">'+tags[t]+'</span>'}).join('')+'</span></li>';
  };
  var comp='<div class="stm-bl stm-duo"><div><div class="stm-bl-h"><h3>Les mois compliqués</h3><p class="stm-lec">Souvent en baisse, en baisse en moyenne, plus agités que les autres.</p></div>'
    +(dur.length?'<ol class="stm-ul">'+dur.map(function(x,i){return ligne(x,i+1,true)}).join('')+'</ol>':'<p class="stm-vide-t">Aucun mois ne sort du lot '+perl+'.</p>')+'</div>'
    +'<div><div class="stm-bl-h"><h3>Les plus porteurs</h3><p class="stm-lec">La meilleure variation moyenne.</p></div>'
    +(porteurs.length?'<ol class="stm-ul">'+porteurs.map(function(x,i){return ligne(x,i+1,false)}).join('')+'</ol>':'')+'</div></div>';
  // Novembre → avril, mai → octobre (« Sell in May »).
  var Se=C.semestres,semB=function(o,lib,dates){
    var mx=Math.max(0.001,Math.max.apply(null,o.L.map(function(x){return Math.abs(x.r)})));
    return '<div class="stm-sem"><span class="stm-sem-t">'+lib+'</span><span class="stm-sem-d">'+dates+'</span><b class="stm-sem-v '+stmCls(o.moy)+'">'+stmPc(o.moy,1,true)+'</b><span class="stm-sem-s">en moyenne · en hausse '+(o.n?Math.round(o.taux*o.n)+' ans sur '+o.n:'—')+'</span>'
      +'<span class="stm-sem-b" aria-hidden="true">'+o.L.slice(-30).map(function(x){return '<span><i class="'+(x.r>0?'up':'dn')+'" style="--h:'+(Math.abs(x.r)/mx*100).toFixed(1)+'%"></i></span>'}).join('')+'</span></div>';
  };
  var sim=Se.hiv.n>=2&&Se.ete.n>=2?'<div class="stm-bl"><div class="stm-bl-h"><h3>Novembre → avril, ou mai → octobre ?</h3><p class="stm-lec">L’adage « Sell in May » : les six mois d’hiver face aux six mois d’été, année par année.</p></div>'
    +'<div class="stm-sems">'+semB(Se.hiv,'L’hiver','fin octobre → fin avril')+semB(Se.ete,'L’été','fin avril → fin octobre')+'</div></div>':'';
  return stmSecHTML('mois','Les mois','calendar','Quels mois sont compliqués ?',rep,carte+moy+comp+sim);
}

/* ══════════ 9. Les jours ══════════ */
function stmJoursHTML(C){
  var I=C.I,J=C.jours,P=C.P,perl=stmPerLib(P,I);
  if(!J.length)return '';
  var best=null,pire=null,ag=null;J.forEach(function(j){if(!best||j.moy>best.moy)best=j;if(!pire||j.moy<pire.moy)pire=j;if(j.ampl!=null&&(!ag||j.ampl>ag.ampl))ag=j});
  var rep=stmCap(perl)+', le <b>'+STM_JOURS[best.w]+'</b> a été le plus porteur ('+stmB(best.moy,2)+' en moyenne, en hausse '+stmPart0(best.taux)+' du temps)'
    +(pire!==best?' ; le <b>'+STM_JOURS[pire.w]+'</b> le moins ('+stmB(pire.moy,2)+')':'')+(ag?'. Le plus agité : le <b>'+STM_JOURS[ag.w]+'</b> ('+stmPc(ag.ampl,2,false)+').':'.');
  var mxA=Math.max.apply(null,J.map(function(j){return j.ampl||0}))||1,mxM=Math.max.apply(null,J.map(function(j){return Math.abs(j.moy||0)}))||1;
  var sensJ=J.every(function(j){return (j.moy||0)>=0})?' pos':J.every(function(j){return (j.moy||0)<=0})?' neg':'';
  var cols='<div class="stm-jr'+sensJ+'" style="--n:'+J.length+'">'+J.map(function(j){
    return '<div class="stm-jc" tabindex="0" aria-label="'+stmE(stmCap(STM_JOURS[j.w])+' : '+stmPc(j.moy,2,true)+' en moyenne, en hausse '+stmPart0(j.taux)+', amplitude '+stmPc(j.ampl,2,false))+'"'
      +stmTip('<div class="a2-tt-h"><b>Le '+STM_JOURS[j.w]+'</b></div><div>'+stmB(j.moy,2)+' en moyenne (médiane '+stmPc(j.med,2,true)+') sur '+stmPlur(j.n,'séance')+'.</div><em>'+(j.dir!=null?stmPart0(j.dir)+' de séances directionnelles, '+stmPart0(j.retr)+' de retracement.':'')+'</em>')+'>'
      +'<span class="stm-jc-n">'+stmCap(STM_JOURS[j.w])+'</span>'
      +'<span class="stm-jc-bar"><i class="'+(j.moy>0?'up':j.moy<0?'dn':'eq')+'" style="--h:'+(Math.abs(j.moy||0)/mxM*100).toFixed(1)+'%"></i></span>'
      +'<b class="stm-jc-v '+stmCls(j.moy)+'">'+stmPc(j.moy,2,true)+'</b>'
      +'<span class="stm-jc-l"><em>En hausse</em><b>'+stmPart0(j.taux)+'</b></span>'+(typeof apProg==='function'?apProg(j.taux,{t:'neu',cls:'stm-pg'}):'')
      +'<span class="stm-jc-l"><em>Amplitude</em><b>'+stmPc(j.ampl,2,false)+'</b></span>'+(typeof apProg==='function'?apProg((j.ampl||0)/mxA,{t:'neu',cls:'stm-pg'}):'')
      +'<span class="stm-jc-l"><em>Directionnelles</em><b>'+stmPart0(j.dir)+'</b></span>'
      +'<span class="stm-jc-l"><em>Retracement</em><b>'+stmPart0(j.retr)+'</b></span>'
      +'</div>';
  }).join('')+'</div>';
  var Sp=C.speciaux,base=Sp.tous;
  var L=[['tous','Tous les jours','Chaque séance de la période : le repère.'],['prem','Premier jour du mois','La première séance de chaque mois.'],['der','Dernier jour du mois','La dernière séance de chaque mois.']];
  if(I.sess==='us'||I.sess==='eu')L.push(['opex','Échéance des options','Le troisième vendredi du mois, quand les options mensuelles expirent.'],['sorc','Quatre sorcières','Le troisième vendredi de mars, juin, septembre et décembre : options et futures expirent ensemble.']);
  if(I.sess!=='7j')L.push(['veille','Veille d’un jour férié','La séance juste avant un jour de semaine sans bourse.'],['lend','Lendemain d’un jour férié','La séance juste après.']);
  var mxS=Math.max.apply(null,L.map(function(l){return Math.abs((Sp[l[0]]||{}).moy||0)}))||1;
  var spec='<div class="stm-bl"><div class="stm-bl-h"><h3>Les jours particuliers</h3><p class="stm-lec">Face à une séance ordinaire de la période.</p></div><ul class="stm-sp">'+L.map(function(l){
    var o=Sp[l[0]];if(!o||!o.n)return '';var ec=o.moy-base.moy;
    return '<li class="stm-sp-l'+(l[0]==='tous'?' base':'')+'" tabindex="0"'+stmTip('<div class="a2-tt-h"><b>'+l[1]+'</b></div><div>'+l[2]+'</div><em>'+stmPlur(o.n,'séance')+' · amplitude '+stmPc(o.ampl,2,false)+'</em>')+'>'
      +'<span class="stm-sp-n">'+l[1]+'<em>'+stmPlur(o.n,'séance')+'</em></span>'
      +'<span class="stm-dv"><span class="stm-dv-g">'+(o.moy<0?'<i style="--w:'+(Math.abs(o.moy)/mxS*100).toFixed(1)+'%"></i>':'')+'</span><span class="stm-dv-d">'+(o.moy>0?'<i style="--w:'+(o.moy/mxS*100).toFixed(1)+'%"></i>':'')+'</span></span>'
      +'<b class="stm-sp-v '+stmCls(o.moy)+'">'+stmPc(o.moy,2,true)+'</b><span class="stm-sp-t">en hausse <b>'+stmPart0(o.taux)+'</b></span>'
      +(l[0]==='tous'?'<span class="stm-sp-e"></span>':'<span class="stm-sp-e">'+(Math.abs(ec)<0.0002?'comme d’habitude':(ec>0?'mieux':'moins bien')+' que d’habitude')+'</span>')+'</li>';
  }).join('')+'</ul></div>';
  return stmSecHTML('jours','Les jours','calendar_today','Quel jour de la semaine ?',rep,'<div class="stm-bl"><div class="stm-bl-h"><h3>Les jours de la semaine</h3><p class="stm-lec">La variation moyenne d’une séance, de la clôture de la veille à la sienne.</p></div>'+cols+'</div>'+spec);
}

/* ══════════ 10. La nature des séances ══════════
   Directionnelle (le corps fait au moins 60 % du chemin de la séance), de retracement (au plus 30 % : le marché est allé
   loin, puis revenu près de son ouverture), mixte entre les deux. Une directionnelle haussière en vert, baissière en
   rouge, une mixte en gris, une séance de retracement en orange (elle finit près de l'équilibre). */
var STM_NAT={dirH:['Directionnelle haussière','up'],dirB:['Directionnelle baissière','dn'],mix:['Mixte','mx'],ret:['De retracement','re']};
function stmBougie(t){
  // Trois petites bougies d'Apple : le corps plein, la mèche fine.
  var b={dir:[34,12,34,62,6,70],mix:[34,22,34,50,10,62],ret:[34,40,34,46,8,78]}[t];
  return '<svg class="stm-bg stm-bg-'+t+'" viewBox="0 0 68 84" aria-hidden="true" focusable="false"><line class="stm-bg-m" x1="34" x2="34" y1="'+b[4]+'" y2="'+b[5]+'"/><rect class="stm-bg-c" x="'+(t==='ret'?28:24)+'" y="'+b[1]+'" width="'+(t==='ret'?12:20)+'" height="'+(b[3]-b[1])+'" rx="3"/></svg>';
}
function stmNatureHTML(C){
  var I=C.I,N=C.nature,P=C.P,perl=stmPerLib(P,I);
  if(!N.n)return stmSecHTML('nature','La nature des séances','chart_bar_alt_fill','Le marché va-t-il au bout, ou revient-il ?','La source n’a pas les vraies ouvertures '+stmE(stmDu(I))+' sur cette période.','');
  var p=N.part,deb=C.D.okODe&&C.D.okODe>P.deb?'<p class="stm-note">Lue à partir du '+stmDate(C.D.okODe,true)+' : la source n’a pas les vraies ouvertures avant.</p>':'';
  var rep=stmCap(perl)+', <b>'+stmPart0(p.dir)+'</b> des séances sont directionnelles (le corps fait au moins 60 % du chemin de la séance) et <b>'+stmPart0(p.ret)+'</b> de retracement (au plus 30 %).'
    +(typeof stsNatureMot==='function'?stsNatureMot(C):'');
  var parts=[['dirH',p.dirH],['dirB',p.dirB],['mix',p.mix],['ret',p.ret]];
  var barre='<div class="stm-nat-b" role="img" aria-label="'+stmE(parts.map(function(x){return STM_NAT[x[0]][0]+' '+stmPart0(x[1])}).join(', '))+'">'+parts.map(function(x){
    return '<i class="'+STM_NAT[x[0]][1]+'" style="--w:'+((x[1]||0)*100).toFixed(2)+'%"'+stmTip('<div class="a2-tt-h"><b>'+STM_NAT[x[0]][0]+'</b></div><div>'+stmPart0(x[1])+' des séances ('+stmFr(Math.round((x[1]||0)*N.n),0)+' sur '+stmFr(N.n,0)+').</div>')+'></i>';
  }).join('')+'</div>';
  var types='<div class="stm-nat-t">'
    +'<div class="stm-nat-c">'+stmBougie('dir')+'<span><b>Directionnelle</b><em>Elle va au bout : le corps fait au moins 60 % du chemin.</em><span class="stm-nat-v"><span><i class="up"></i>'+stmPart0(p.dirH)+' haussières</span><span><i class="dn"></i>'+stmPart0(p.dirB)+' baissières</span></span></span></div>'
    +'<div class="stm-nat-c">'+stmBougie('mix')+'<span><b>Mixte</b><em>Entre les deux : un corps de 30 à 60 % du chemin.</em><span class="stm-nat-v"><span><i class="mx"></i>'+stmPart0(p.mix)+'</span></span></span></div>'
    +'<div class="stm-nat-c">'+stmBougie('ret')+'<span><b>De retracement</b><em>Allée loin, revenue près de son ouverture : au plus 30 %.</em><span class="stm-nat-v"><span><i class="re"></i>'+stmPart0(p.ret)+'</span></span></span></div></div>';
  var b1='<div class="stm-bl"><div class="stm-bl-h"><h3>Directionnelle, mixte ou de retracement</h3><p class="stm-lec">Sur '+stmPlur(N.n,'séance')+'.</p></div>'+types+barre+deb+'</div>';
  // Où se pose la clôture.
  var mxC=Math.max.apply(null,N.clv.map(function(v){return v||0}))||1,libC=['Tout en bas','Bas','Au milieu','Haut','Tout en haut'];
  var clv='<div class="stm-clv">'+N.clv.map(function(v,i){return '<div class="stm-clv-c" tabindex="0"'+stmTip('<div class="a2-tt-h"><b>'+libC[i]+' de la séance</b></div><div>La clôture se pose dans le cinquième '+['le plus bas','bas','du milieu','haut','le plus haut'][i]+' de son amplitude '+stmPart0(v)+' du temps.</div>')+'>'
    +'<b>'+stmPart0(v)+'</b><span class="stm-clv-b"><i style="--h:'+((v||0)/mxC*100).toFixed(1)+'%"></i></span><span class="stm-clv-l">'+libC[i]+'</span></div>'}).join('')+'</div>';
  var b2='<div class="stm-bl"><div class="stm-bl-h"><h3>Où se pose la clôture</h3><p class="stm-lec">Dans l’amplitude de la séance, de son plus bas à son plus haut.</p></div>'+clv+'</div>';
  // Ce qu'une séance rend avant la clôture.
  var rend='<div class="stm-rend"><div class="stm-rend-c"><span>Une séance haussière rend</span><b>'+stmPart0(N.rendH)+'</b><em>de sa montée avant la clôture (de son plus haut à sa clôture)</em>'+(typeof apProg==='function'?apProg(N.rendH,{t:'neu',cls:'stm-pg'}):'')+'</div>'
    +'<div class="stm-rend-c"><span>Une séance baissière reprend</span><b>'+stmPart0(N.rendB)+'</b><em>de sa descente avant la clôture (de son plus bas à sa clôture)</em>'+(typeof apProg==='function'?apProg(N.rendB,{t:'neu',cls:'stm-pg'}):'')+'</div></div>';
  var b3='<div class="stm-bl"><div class="stm-bl-h"><h3>Ce qu’une séance rend</h3><p class="stm-lec">La part du chemin perdue avant la clôture, en moyenne.</p></div>'+rend+'</div>';
  // Et le lendemain : la matrice.
  var T=N.trans,ty=['dir','mix','ret'],tyL={dir:'Directionnelle',mix:'Mixte',ret:'De retracement'},base={dir:p.dir,mix:p.mix,ret:p.ret};
  var mat='<div class="stm-tr" role="table" aria-label="Le lendemain d’une séance de chaque sorte"><div class="stm-tr-r" role="row"><span role="columnheader" class="stm-tr-h">Aujourd’hui ↓ · demain →</span>'
    +ty.map(function(t){return '<span role="columnheader" class="stm-tr-h">'+tyL[t]+'</span>'}).join('')+'</div>'
    +ty.map(function(a){var o=T[a];return '<div class="stm-tr-r" role="row"><span role="rowheader" class="stm-tr-y">'+tyL[a]+'</span>'+ty.map(function(b){
      var v=o.n?o[b]/o.n:null,ec=v!=null&&base[b]!=null?v-base[b]:0;
      return '<span role="cell" class="stm-tr-c" style="--o:'+(v==null?0:Math.min(1,v/.6)).toFixed(3)+'" tabindex="0"'+stmTip('<div class="a2-tt-h"><b>Après une séance '+tyL[a].toLowerCase()+'</b></div><div>La suivante est '+tyL[b].toLowerCase()+' '+stmPart0(v)+' du temps (d’habitude '+stmPart0(base[b])+').</div><em>Sur '+stmPlur(o.n,'séance')+'.</em>')+'>'
        +'<b>'+stmPart0(v)+'</b><em class="'+(Math.abs(ec)<0.015?'':ec>0?'plus':'moins')+'">'+(Math.abs(ec)<0.015?'comme d’habitude':(ec>0?'+':'−')+Math.round(Math.abs(ec)*100)+' pts')+'</em></span>'}).join('')+'</div>'}).join('')+'</div>';
  var b4='<div class="stm-bl"><div class="stm-bl-h"><h3>Et le lendemain ?</h3><p class="stm-lec">La sorte de la séance suivante, face à d’habitude.</p></div>'+mat+'</div>';
  // Incluses, englobantes, NR7.
  var nr=N.nr7;
  var b5='<div class="stm-bl"><div class="stm-bl-h"><h3>Les séances qui se resserrent</h3><p class="stm-lec">Une séance incluse tient dans l’amplitude de la veille ; une englobante la déborde des deux côtés.</p></div><div class="stm-ks3">'
    +'<div class="stm-kc" tabindex="0"'+stmTip('<div class="a2-tt-h"><b>Séance incluse</b></div><div>Son plus haut sous celui de la veille, son plus bas au-dessus du sien.</div>')+'><span class="stm-kc-t">Incluses</span><span class="stm-kc-v"><b>'+stmPart0(N.inc)+'</b></span><span class="stm-kc-s">des séances</span></div>'
    +'<div class="stm-kc" tabindex="0"'+stmTip('<div class="a2-tt-h"><b>Séance englobante</b></div><div>Un plus haut au-dessus de celui de la veille et un plus bas en dessous du sien.</div>')+'><span class="stm-kc-t">Englobantes</span><span class="stm-kc-v"><b>'+stmPart0(N.eng)+'</b></span><span class="stm-kc-s">des séances</span></div>'
    +'<div class="stm-kc" tabindex="0"'+stmTip('<div class="a2-tt-h"><b>NR7</b></div><div>La séance la plus étroite des sept dernières (« narrow range 7 »). Le lendemain, l’amplitude face à la moyenne des 20 séances d’avant.</div><em>Sur '+stmPlur(nr.n,'séance NR7')+'.</em>')+'><span class="stm-kc-t">Après une NR7</span><span class="stm-kc-v"><b>'+(nr.lend!=null?stmFr(nr.lend,2)+' ×':'—')+'</b></span><span class="stm-kc-s">l’amplitude habituelle le lendemain (d’ordinaire '+(nr.base!=null?stmFr(nr.base,2)+' ×':'—')+')</span></div></div></div>';
  // Année par année.
  var Y=N.parY.slice(-30);
  var ans='<div class="stm-ny" style="--n:'+Y.length+'">'+Y.map(function(y){
    var t=y.n||1,dh=(y.dir||0)/t,mi=(y.mix||0)/t,re=(y.ret||0)/t;
    return '<div class="stm-ny-c" tabindex="0"'+stmTip('<div class="a2-tt-h"><b>'+y.y+'</b></div><div>'+stmPart0(dh)+' directionnelles, '+stmPart0(mi)+' mixtes, '+stmPart0(re)+' de retracement.</div><em>'+stmPlur(y.n,'séance')+'</em>')+'>'
      +'<span class="stm-ny-b"><i class="re" style="--h:'+(re*100).toFixed(1)+'%"></i><i class="mx" style="--h:'+(mi*100).toFixed(1)+'%"></i><i class="di" style="--h:'+(dh*100).toFixed(1)+'%"></i></span>'
      +'<span class="stm-ny-y">'+stmAnLib(y.y,Y.length)+'</span></div>';
  }).join('')+'</div>';
  var b6=Y.length>1?'<div class="stm-bl"><div class="stm-bl-h"><h3>Année par année</h3><p class="stm-lec"><i class="stm-pt di"></i>directionnelles <i class="stm-pt mx"></i>mixtes <i class="stm-pt re"></i>de retracement</p></div>'+ans+'</div>':'';
  return stmSecHTML('nature','La nature des séances','chart_bar_alt_fill','Le marché va-t-il au bout, ou revient-il ?',rep,b1+'<div class="stm-duo">'+b2+b3+'</div>'+b4+b5+b6);
}

/* ══════════ 11. L'amplitude ══════════ */
function stmAmplHTML(C){
  var I=C.I,A=C.ampl,P=C.P,perl=stmPerLib(P,I);
  if(!A.n)return '';
  var rep=stmCap(perl)+', une séance a bougé de <b>'+stmPc(A.moy,2,false)+'</b> en moyenne (≈ '+stmMv(A.moy,I,A.cours)+' au cours d’aujourd’hui) ; une sur deux, moins de '+stmPc(A.med,2,false)+'.';
  var k4='<div class="stm-ks4">'
    +'<div class="stm-kc"><span class="stm-kc-t">Moyenne</span><span class="stm-kc-v"><b>'+stmPc(A.moy,2,false)+'</b></span><span class="stm-kc-s">≈ '+stmMv(A.moy,I,A.cours)+'</span></div>'
    +'<div class="stm-kc"><span class="stm-kc-t">Médiane</span><span class="stm-kc-v"><b>'+stmPc(A.med,2,false)+'</b></span><span class="stm-kc-s">≈ '+stmMv(A.med,I,A.cours)+'</span></div>'
    +'<div class="stm-kc"><span class="stm-kc-t">Les 10 % les plus calmes</span><span class="stm-kc-v"><b>'+stmPc(A.p10,2,false)+'</b></span><span class="stm-kc-s">ou moins · ≈ '+stmMv(A.p10,I,A.cours)+'</span></div>'
    +'<div class="stm-kc"><span class="stm-kc-t">Les 10 % les plus agitées</span><span class="stm-kc-v"><b>'+stmPc(A.p90,2,false)+'</b></span><span class="stm-kc-s">ou plus · ≈ '+stmMv(A.p90,I,A.cours)+'</span></div></div>';
  // La répartition.
  var mxB=Math.max.apply(null,A.bins.map(function(b){return b.n}))||1,kd=A.der20!=null?Math.min(A.bins.length-1,Math.floor(A.der20/A.pas)):-1;
  var hist='<div class="stm-hi" style="--n:'+A.bins.length+'">'+A.bins.map(function(b,i){
    var lib=b.a==null?'Plus de '+stmPc(b.de,1,false):stmPc(b.de,1,false).replace(' %','')+' à '+stmPc(b.a,1,false);
    return '<div class="stm-hi-c'+(i===kd?' auj':'')+'" tabindex="0"'+stmTip('<div class="a2-tt-h"><b>'+lib+'</b></div><div>'+stmPlur(b.n,'séance')+' ('+stmPart0(b.n/A.n)+').</div>'+(i===kd?'<em>Les 20 dernières séances, en moyenne, tombent ici.</em>':''))+'>'
      +'<span class="stm-hi-b"><i style="--h:'+(b.n/mxB*100).toFixed(1)+'%"></i></span><span class="stm-hi-l">'+(b.a==null?'>'+stmFr(b.de*100,1):stmFr(b.de*100,1))+'</span></div>';
  }).join('')+'</div>';
  var b1='<div class="stm-bl"><div class="stm-bl-h"><h3>La répartition des séances</h3><p class="stm-lec">Combien de séances par amplitude, en %.'+(kd>=0?' En clair, celle des 20 dernières séances.':'')+'</p></div>'+k4+hist+'</div>';
  // Les 20 dernières séances face à la période.
  var b2=A.der20!=null?'<div class="stm-bl"><div class="stm-bl-h"><h3>Aujourd’hui, face au passé</h3></div><div class="stm-auj"><b>'+stmPc(A.der20,2,false)+'</b><span>d’amplitude en moyenne sur les 20 dernières séances (≈ '+stmMv(A.der20,I,A.cours)+') : plus agité que <b>'+stmPart0(A.rang)+'</b> des périodes de 20 séances '+perl+'.</span>'
    +(typeof apProg==='function'?apProg(A.rang,{t:'neu',cls:'stm-pg stm-pg-l'}):'')+'<span class="stm-auj-l"><em>Plus calme</em><em>Plus agité</em></span></div></div>':'';
  // Les séances qui bougent.
  var b3='<div class="stm-bl"><div class="stm-bl-h"><h3>Les séances qui bougent</h3><p class="stm-lec">De la clôture de la veille à la sienne, dans un sens ou dans l’autre.</p></div><div class="stm-bouge">'+A.bouge.map(function(b){
    return '<div class="stm-bouge-l"><span>Au moins '+stmFr(b.e,b.e<1?1:0)+' %</span>'+(typeof apProg==='function'?apProg(b.part,{t:'neu',cls:'stm-pg'}):'')+'<b>'+stmPart0(b.part)+'</b><em>soit une séance sur '+(b.part?stmFr(Math.max(1,Math.round(1/b.part)),0):'—')+'</em></div>';
  }).join('')+'</div></div>';
  // Année par année.
  var Y=A.parY.slice(-30),mxY=Math.max.apply(null,Y.map(function(y){return y.moy||0}))||1;
  var b4=Y.length>1?'<div class="stm-bl"><div class="stm-bl-h"><h3>Année par année</h3><p class="stm-lec">L’amplitude moyenne d’une séance, en %.</p></div><div class="stm-ay" style="--n:'+Y.length+'">'+Y.map(function(y,i){
    return '<div class="stm-ay-c'+(i===Y.length-1?' der':'')+'" tabindex="0"'+stmTip('<div class="a2-tt-h"><b>'+y.y+'</b></div><div>'+stmPc(y.moy,2,false)+' d’amplitude en moyenne sur '+stmPlur(y.n,'séance')+'.</div>')+'>'
      +'<span class="stm-ay-v">'+stmFr(y.moy*100,1)+'</span><span class="stm-ay-b"><i style="--h:'+(y.moy/mxY*100).toFixed(1)+'%"></i></span><span class="stm-ay-y">'+stmAnLib(y.y,Y.length)+'</span></div>';
  }).join('')+'</div></div>':'';
  return stmSecHTML('ampl','L’amplitude','arrow_up_arrow_down','Combien bouge une séance ?',rep,b1+'<div class="stm-duo">'+b2+b3+'</div>'+b4);
}

/* ══════════ 12. Les gaps ══════════ */
function stmGapsHTML(C){
  var I=C.I,G=C.gaps,P=C.P,perl=stmPerLib(P,I);
  if(!G||!G.n)return '';
  var gros=G.par[G.par.length-1],pet=G.par[1],tx=function(o){return o.n?o.comble/o.n:null};
  var nb=G.T.h.n+G.T.b.n;
  var rep=stmCap(perl)+', <b>'+stmPart0(G.partGap)+'</b> des séances ouvrent avec un gap d’au moins 0,1 % ; <b>'+stmPart0(G.comble)+'</b> se comblent dans la séance'
    +(pet.h.n+pet.b.n&&gros.h.n+gros.b.n?' — les petits ('+stmPart0((pet.h.comble+pet.b.comble)/(pet.h.n+pet.b.n))+') bien plus que les gros ('+stmPart0((gros.h.comble+gros.b.comble)/(gros.h.n+gros.b.n))+' au-delà de 1 %).':'.');
  var k3='<div class="stm-ks4">'
    +'<div class="stm-kc"><span class="stm-kc-t">Séances avec un gap</span><span class="stm-kc-v"><b>'+stmPart0(G.partGap)+'</b></span><span class="stm-kc-s">'+stmFr(nb,0)+' sur '+stmFr(G.n,0)+'</span></div>'
    +'<div class="stm-kc"><span class="stm-kc-t">Taille moyenne</span><span class="stm-kc-v"><b>'+stmPc(G.taille,2,false)+'</b></span><span class="stm-kc-s">≈ '+stmMv(G.taille,I,C.ampl.cours)+'</span></div>'
    +'<div class="stm-kc"><span class="stm-kc-t">Gaps haussiers comblés</span><span class="stm-kc-v"><b>'+stmPart0(G.combleH)+'</b></span><span class="stm-kc-s">sur '+stmFr(G.T.h.n,0)+' · tiennent à la clôture '+stmPart0(G.tientH)+'</span></div>'
    +'<div class="stm-kc"><span class="stm-kc-t">Gaps baissiers comblés</span><span class="stm-kc-v"><b>'+stmPart0(G.combleB)+'</b></span><span class="stm-kc-s">sur '+stmFr(G.T.b.n,0)+' · tiennent à la clôture '+stmPart0(G.tientB)+'</span></div></div>';
  var lignes=G.par.slice(1).map(function(g){
    var c=function(o,s){return '<span class="stm-gp-c"><span class="stm-gp-n">'+stmFr(o.n,0)+' '+s+'</span>'+(typeof apProg==='function'?apProg(tx(o)||0,{t:'neu',cls:'stm-pg'}):'')+'<b>'+stmPart0(tx(o))+'</b></span>'};
    return '<li class="stm-gp-l"><span class="stm-gp-t">'+g.lib+'</span>'+c(g.h,'haussiers')+c(g.b,'baissiers')+'</li>';
  }).join('');
  var b2='<div class="stm-bl"><div class="stm-bl-h"><h3>Comblés, selon leur taille</h3><p class="stm-lec">Un gap se comble quand la séance revient à la clôture de la veille.</p></div><ul class="stm-gp"><li class="stm-gp-l stm-gp-h" aria-hidden="true"><span class="stm-gp-t">Taille du gap</span><span class="stm-gp-c">Haussiers · comblés</span><span class="stm-gp-c">Baissiers · comblés</span></li>'+lignes+'</ul>'
    +(C.D.okODe&&C.D.okODe>P.deb?'<p class="stm-note">Lus à partir du '+stmDate(C.D.okODe,true)+' : la source n’a pas les vraies ouvertures avant.</p>':'')+'</div>';
  return stmSecHTML('gaps','Les gaps','arrow_right_arrow_left','Les gaps d’ouverture se comblent-ils ?',rep,'<div class="stm-bl">'+k3+'</div>'+b2);
}

/* ══════════ 13. Les heures (les deux dernières années) ══════════ */
function stmHeuresHTML(C){
  var I=C.I,k=STM.k,S=STM.hh[k],H=null;
  if(S&&S.HH){H=STM.hcalc[k]||(STM.hcalc[k]=stmHeures(S.HH,I))}
  var titre='À quelle heure se fait la séance ?';
  if(!H){
    var corps=S&&S.err?'<div class="stm-bl"><p class="stm-vide-t">Les heures '+stmE(stmDu(I))+' n’arrivent pas pour l’instant. <button type="button" class="stm-btn" data-stm-act="hh">Réessayer</button></p></div>'
      :'<div class="stm-bl stm-hh-att" aria-busy="true"><div class="stm-sq stm-sq-h"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><p class="stm-vide-t">Lecture des bougies d’une heure des deux dernières années…</p></div>';
    return stmSecHTML('heures','Les heures','clock',titre,'Les bougies d’une heure des deux dernières années, heure de Paris.',corps);
  }
  var cr=H.cr.filter(function(t){return t.n>=5}),eu=I.sess==='us'||I.sess==='eu';
  var deb=cr.length?cr[0].lib:'',rep;
  if(eu&&H.premiere!=null)rep='La première heure ('+deb+' → '+(cr[1]?cr[1].lib:'')+' à Paris) fait <b>'+stmPart0(H.premiere)+'</b> de l’amplitude de la séance ; le plus haut ou le plus bas du jour s’y forme <b>'+stmPart0(H.extreme1)+'</b> du temps.';
  else rep=H.plusAgitee?'L’heure la plus agitée : <b>'+H.plusAgitee.lib+'</b> à Paris ('+stmPc(H.plusAgitee.rgMoy,2,false)+' en moyenne) ; la plus calme : <b>'+H.plusCalme.lib+'</b>.':'Pas assez de bougies.';
  var mxR=Math.max.apply(null,cr.map(function(t){return t.rgMoy||0}))||1,mxE=Math.max.apply(null,cr.map(function(t){return Math.max(t.haut||0,t.bas||0)}))||1;
  // Les heures de ta fenêtre (Ma stratégie), sur le marché de ta stratégie.
  var fen=function(t){return typeof stsHeureFen==='function'&&stsHeureFen(k,t,H)},aFen=cr.some(fen);
  var col=function(t){
    return '<div class="stm-hr-c'+(t===H.plusAgitee?' max':'')+(fen(t)?' fen':'')+'" tabindex="0"'+stmTip('<div class="a2-tt-h"><b>'+t.lib+(eu?' → '+(+t.lib.split(':')[0]+1)+':'+t.lib.split(':')[1]:'')+' à Paris</b></div><div>Amplitude moyenne : '+stmPc(t.rgMoy,2,false)+' (≈ '+stmMv(t.rgMoy,I,C.ampl.cours)+'). En hausse '+stmPart0(t.taux)+' du temps, '+stmB(t.mvMoy,3)+' en moyenne.</div>'
      +'<em>Le plus haut du jour s’y forme '+stmPart0(t.haut)+' du temps, le plus bas '+stmPart0(t.bas)+'.'+(fen(t)?' Dans ta fenêtre (Ma stratégie).':'')+'</em>')+'>'
      +'<span class="stm-hr-v">'+stmFr(t.rgMoy*100,2)+'</span><span class="stm-hr-b"><i style="--h:'+((t.rgMoy||0)/mxR*100).toFixed(1)+'%"></i></span>'
      +'<span class="stm-hr-e"><i class="h" style="--h:'+((t.haut||0)/mxE*100).toFixed(1)+'%"></i></span><span class="stm-hr-e bas"><i class="b" style="--h:'+((t.bas||0)/mxE*100).toFixed(1)+'%"></i></span>'
      +'<span class="stm-hr-l">'+t.lib+'</span></div>';
  };
  var g='<div class="stm-hr'+(cr.length>12?' dense':'')+'" style="--n:'+cr.length+'"><div class="stm-hr-leg" aria-hidden="true"><span>Amplitude</span><span>Plus haut du jour</span><span>Plus bas du jour</span>'+(aFen?'<span class="fen">Ta fenêtre</span>':'')+'</div>'+cr.map(col).join('')+'</div>';
  var b1='<div class="stm-bl"><div class="stm-bl-h"><h3>Heure par heure</h3><p class="stm-lec">L’amplitude d’une bougie d’une heure, en %, et où se forment le plus haut et le plus bas du jour. Heure de Paris.</p></div>'+g+'</div>';
  var b2=eu&&H.premiere!=null?'<div class="stm-bl"><div class="stm-bl-h"><h3>La première heure</h3></div><div class="stm-rend"><div class="stm-rend-c"><span>Elle fait</span><b>'+stmPart0(H.premiere)+'</b><em>de l’amplitude de toute la séance, en moyenne</em>'+(typeof apProg==='function'?apProg(H.premiere,{t:'neu',cls:'stm-pg'}):'')+'</div>'
    +'<div class="stm-rend-c"><span>Le plus haut ou le plus bas du jour s’y forme</span><b>'+stmPart0(H.extreme1)+'</b><em>des séances</em>'+(typeof apProg==='function'?apProg(H.extreme1,{t:'neu',cls:'stm-pg'}):'')+'</div></div></div>':'';
  var note='<p class="stm-note">Du '+stmDate(H.deb)+' au '+stmDate(H.fin)+' · '+stmPlur(H.nJ,'séance')+' assez complète'+(H.nJ>1?'s':'')+' · la même fenêtre quelle que soit la période choisie.</p>';
  return stmSecHTML('heures','Les heures','clock',titre,rep,b1+b2+note);
}

/* ══════════ 14. Séries et réactions ══════════ */
function stmSuitesHTML(C){
  var I=C.I,Se=C.series,P=C.P,perl=stmPerLib(P,I);
  var a3=Se.apresB[2],bb=Se.baisse,base=Se.base,seuil=stmPc(Se.seuil,1,false);
  var rep=(a3&&a3.n>=10?'Après 3 baisses d’affilée, la séance suivante a monté <b>'+stmPart0(a3.taux)+'</b> du temps (d’habitude '+stmPart0(Se.tauxBase)+').':'')
    +(bb.n>=5&&bb.j20.n?' Après une baisse d’au moins '+seuil+', le marché était plus haut 20 séances plus tard <b>'+stmPart0(bb.j20.taux)+'</b> du temps.':'');
  if(!rep)rep='Les séries de la période et ce qui les a suivies.';
  var ec=Se.enCours;
  var k3='<div class="stm-ks3">'
    +(Se.maxH?'<div class="stm-kc"><span class="stm-kc-t">'+stmIco('arrow_up_right','stm-kc-i')+'Plus longue série de hausses</span><span class="stm-kc-v"><b>'+stmPlur(Se.maxH.n,'séance')+'</b></span><span class="stm-kc-s">du '+stmDate(Se.maxH.de)+' au '+stmDate(Se.maxH.a)+'</span></div>':'')
    +(Se.maxB?'<div class="stm-kc"><span class="stm-kc-t">'+stmIco('arrow_down_right','stm-kc-i')+'Plus longue série de baisses</span><span class="stm-kc-v"><b>'+stmPlur(Se.maxB.n,'séance')+'</b></span><span class="stm-kc-s">du '+stmDate(Se.maxB.de)+' au '+stmDate(Se.maxB.a)+'</span></div>':'')
    +(ec&&ec.s?'<div class="stm-kc"><span class="stm-kc-t">'+stmIco('flame','stm-kc-i')+'Série en cours</span><span class="stm-kc-v"><b class="'+(ec.s>0?'stm-up':'stm-dn')+'">'+stmPlur(ec.n,ec.s>0?'hausse':'baisse')+'</b></span><span class="stm-kc-s">d’affilée, jusqu’au '+stmDate(C.bilan.z.iso)+'</span></div>':'')+'</div>';
  var col=function(L,sens){
    return '<div class="stm-ap"><span class="stm-ap-t">Après '+(sens<0?'des baisses':'des hausses')+' d’affilée</span><div class="stm-ap-g" style="--b:'+((Se.tauxBase||0)*100).toFixed(1)+'%">'+L.map(function(o){
      return '<div class="stm-ap-c" tabindex="0"'+stmTip('<div class="a2-tt-h"><b>Après '+(o.k>=5?'5 '+(sens<0?'baisses':'hausses')+' ou plus':stmPlur(o.k,sens<0?'baisse':'hausse'))+' d’affilée</b></div><div>La séance suivante a monté '+stmPart0(o.taux)+' du temps ('+stmB(o.moy,2)+' en moyenne). D’habitude : '+stmPart0(Se.tauxBase)+'.</div><em>Sur '+stmPlur(o.n,'fois','fois')+(o.n<20?' : un petit échantillon.':'.')+'</em>')+'>'
        +'<span class="stm-ap-v'+(o.n<20?' peu':'')+'">'+stmPart0(o.taux)+'</span><span class="stm-ap-b"><i style="--h:'+((o.taux||0)*100).toFixed(1)+'%"></i></span><span class="stm-ap-l">'+(o.k>=5?'5+':o.k)+'</span></div>';
    }).join('')+'</div><span class="stm-ap-leg"><i aria-hidden="true"></i>d’habitude '+stmPart0(Se.tauxBase)+'</span></div>';
  };
  var b2='<div class="stm-bl"><div class="stm-bl-h"><h3>Après une série</h3><p class="stm-lec">La part des séances suivantes en hausse, selon la série qui précède.</p></div><div class="stm-duo stm-duo-s">'+col(Se.apresB,-1)+col(Se.apresH,1)+'</div></div>';
  var cel=function(o){return o&&o.n?'<span class="stm-rx-c">'+stmB(o.moy,2)+'<em>en hausse '+stmPart0(o.taux)+'</em></span>':'<span class="stm-rx-c">—</span>'};
  var b3='<div class="stm-bl"><div class="stm-bl-h"><h3>Après une grosse séance (±'+seuil+')</h3><p class="stm-lec">Ce qu’a fait le marché ensuite, en moyenne, face à n’importe quel jour.</p></div>'
    +'<div class="stm-rx" role="table"><div class="stm-rx-r stm-rx-h" role="row"><span role="columnheader"></span><span role="columnheader">Le lendemain</span><span role="columnheader">5 séances plus tard</span><span role="columnheader">20 séances plus tard</span></div>'
    +[['Après une baisse d’au moins '+seuil,bb],['Après une hausse d’au moins '+seuil,Se.hausse],['N’importe quel jour',base]].map(function(r,i){
      return '<div class="stm-rx-r'+(i===2?' base':'')+'" role="row"><span role="rowheader" class="stm-rx-t">'+r[0]+(r[1].n!=null?'<em>'+stmPlur(r[1].n,'fois','fois')+(r[1].der?' · la dernière le '+stmDate(r[1].der):'')+'</em>':'')+'</span>'+cel(r[1].j1)+cel(r[1].j5)+cel(r[1].j20)+'</div>';
    }).join('')+'</div></div>';
  return stmSecHTML('suites','Séries et réactions','flame','Que se passe-t-il après une série, ou une grosse séance ?',rep,'<div class="stm-bl">'+k3+'</div>'+b2+b3);
}

/* ══════════ 15. Les records ══════════ */
function stmRecordsHTML(C){
  var I=C.I,R=C.records,P=C.P;
  var h=R.joursH[0],b=R.joursB[0];
  var rep=h&&b?'Meilleure séance : '+stmB(h.r,1)+' le '+stmDate(h.iso,true)+' ; pire : '+stmB(b.r,1)+' le '+stmDate(b.iso,true)+'.':'';
  var liste=function(L,f){return '<ol class="stm-rc">'+L.map(function(x,i){return '<li><span class="stm-rg">'+(i+1)+'</span>'+f(x)+'</li>'}).join('')+'</ol>'};
  var j=function(x){return '<span class="stm-rc-d">'+stmDate(x.iso)+'</span>'+stmB(x.r,2)};
  var s=function(x){return '<span class="stm-rc-d">'+stmDate(x.l)+'</span>'+stmB(x.r,1)};
  var m=function(x){return '<span class="stm-rc-d">'+stmCap(stmMoisAn(x.m,x.y))+'</span>'+stmB(x.ret,1)};
  var a=function(x){return '<span class="stm-rc-d">'+x.y+(x.partiel?' (en partie)':'')+'</span>'+stmB(x.ret,1)};
  var bloc=function(t,H,B,f){return '<div class="stm-bl stm-rcb"><div class="stm-bl-h"><h3>'+t+'</h3></div><div class="stm-rc2"><div><span class="stm-rc-t up">Les meilleures</span>'+liste(H,f)+'</div><div><span class="stm-rc-t dn">Les pires</span>'+liste(B,f)+'</div></div></div>'};
  var g='<div class="stm-rcg">'+bloc('Les séances',R.joursH,R.joursB,j)+bloc('Les semaines <em>(du lundi)</em>',R.semH,R.semB,s)+bloc('Les mois',R.moisH,R.moisB,m)+(R.anH.length>1?bloc('Les années',R.anH,R.anB,a):'')+'</div>';
  var dd='<div class="stm-bl"><div class="stm-bl-h"><h3>Les plus fortes baisses</h3><p class="stm-lec">Du plus haut au plus bas, et le temps pour reprendre le plus haut.</p></div><ul class="stm-dd">'+R.baisses.map(function(x,i){
    return '<li class="stm-dd-l"><span class="stm-rg">'+(i+1)+'</span><b class="stm-dn">'+stmPc(x.dd,1)+'</b>'+(typeof apProg==='function'?apProg(Math.min(1,Math.abs(x.dd)/Math.abs(R.baisses[0].dd||1)),{t:'neg',cls:'stm-pg'}):'')
      +'<span class="stm-dd-t">du '+stmDate(x.pic.iso)+' au '+stmDate(x.creux.iso)+' · '+stmPlur(x.jours,'jour')+'<em>'+(x.fin?'Repris le '+stmDate(x.fin.iso)+', '+stmPlur(x.rep,'jour')+' après le plus bas':'Plus haut pas encore repris')+'</em></span></li>';
  }).join('')+'</ul></div>';
  return stmSecHTML('records','Les records','rosette','Les extrêmes',rep,g+dd);
}

/* ══════════ 16. Comparer les marchés ══════════
   Les dix marchés côte à côte sur la même période (lus quand la partie paraît), triables ; puis la corrélation de leurs
   variations quotidiennes (en gris : une corrélation n'est ni un gain ni une perte). */
var STM_COLS=[['perf','Performance'],['cagr','Par an'],['vol','Volatilité'],['dd','Plus forte baisse'],['taux','En hausse'],['ampl','Amplitude'],['dir','Directionnelles'],['retr','Retracement']];
function stmComparerHTML(C){
  var I=C.I,P=C.P,charges=STM_INSTR.filter(function(x){var s=STM.src[x.k];return s&&s.D}),enCours=STM_INSTR.some(function(x){var s=STM.src[x.k];return s&&s.att});
  var perl=stmPerLib(P,I);
  if(charges.length<STM_INSTR.length&&!STM.comp){
    return stmSecHTML('comparer','Comparer les marchés','square_grid_2x2','Comment se comparent les marchés ?','Les dix marchés côte à côte, sur la même période.',
      '<div class="stm-bl stm-cmp-att"><p class="stm-vide-t">'+(enCours?'Lecture des historiques… '+charges.length+' sur '+STM_INSTR.length:'Les historiques se lisent quand tu arrives ici.')+'</p><div class="stm-sq"><i></i><i></i><i></i><i></i><i></i><i></i></div>'
      +'<button type="button" class="stm-btn" data-stm-act="comparer">Comparer les '+STM_INSTR.length+' marchés</button></div>');
  }
  var L=charges.map(function(x){return stmResumeDe(x.k)}).filter(Boolean);
  var t=STM.tri,val=function(r,k){return k==='dd'?(r.dd==null?null:-r.dd):k==='retr'?r.retr:r[k]};
  L.sort(function(a,b){var va=val(a,t.k),vb=val(b,t.k);if(va==null)return 1;if(vb==null)return -1;return (va-vb)*t.s});
  var best=L.slice().filter(function(r){return r.cagr!=null}).sort(function(a,b){return b.cagr-a.cagr})[0],ag=L.slice().sort(function(a,b){return (b.ampl||0)-(a.ampl||0)})[0];
  var nomB=function(I){var l=stmLe(I),m=/^(le |l’)(.*)$/.exec(l);return m?m[1]+'<b>'+stmE(m[2])+'</b>':'<b>'+stmE(l)+'</b>'};
  var rep=best?stmCap(perl)+', '+nomB(best.I)+' a le plus progressé ('+stmB(best.cagr,1)+' par an)'+(ag===best?', et c’est aussi le plus agité ('+stmPc(ag.ampl,2,false)+' par séance).':' ; '+nomB(ag.I)+' est le plus agité ('+stmPc(ag.ampl,2,false)+' par séance).'):'Les dix marchés côte à côte.';
  var cel=function(r,k){var v=r[k];
    if(k==='perf'||k==='cagr')return stmB(v,k==='perf'&&Math.abs(v||0)>=10?0:1);
    if(k==='dd')return v==null?'—':'<b class="stm-dn">'+stmPc(v,1)+'</b>';
    if(k==='ampl')return stmPc(v,2,false);
    return stmPart0(v);
  };
  var tab='<div class="stm-ct-w" data-carre><table class="stm-ct"><thead><tr><th scope="col" class="stm-ct-m">Marché</th>'+STM_COLS.map(function(c){
    var on=t.k===c[0];return '<th scope="col"'+(on?' aria-sort="'+(t.s<0?'descending':'ascending')+'"':'')+'><button type="button" data-stm-tri="'+c[0]+'">'+c[1]+(on?'<span aria-hidden="true">'+(t.s<0?' ↓':' ↑')+'</span>':'')+'</button></th>';
  }).join('')+'<th scope="col">Meilleur · pire mois</th></tr></thead><tbody>'+L.map(function(r){
    var on=r.I.k===STM.k;
    return '<tr class="'+(on?'on':'')+'"><th scope="row" class="stm-ct-m"><button type="button" data-stm-k="'+r.I.k+'"><span class="stm-sig">'+stmE(r.I.sigle)+'</span>'+stmE(r.I.court)+'</button>'+(r.P.court?'<em>depuis '+r.deb.slice(0,4)+'</em>':'')+'</th>'
      +STM_COLS.map(function(c){return '<td>'+cel(r,c[0])+'</td>'}).join('')
      +'<td class="stm-ct-mm">'+(r.best?stmCap(STM_MOIS_C[r.best.m])+' '+stmB(r.best.moy,1)+' · '+stmCap(STM_MOIS_C[r.pire.m])+' '+stmB(r.pire.moy,1):'—')+'</td></tr>';
  }).join('')+'</tbody></table></div>';
  var b1='<div class="stm-bl"><div class="stm-bl-h"><h3>Les dix marchés</h3><p class="stm-lec">Un clic sur un titre trie le tableau ; sur un marché, l’ouvre.</p></div>'+tab+'</div>';
  // Les corrélations.
  var M=STM_INSTR.filter(function(x){var s=STM.src[x.k];return s&&s.D});
  var cor='<div class="stm-co" role="table" aria-label="Les corrélations des variations quotidiennes" style="--n:'+M.length+'"><div class="stm-co-r" role="row"><span role="columnheader"></span>'+M.map(function(x){return '<span role="columnheader" class="stm-co-h">'+stmE(x.sigle)+'</span>'}).join('')+'</div>'
    +M.map(function(a,i){return '<div class="stm-co-r" role="row"><span role="rowheader" class="stm-co-y">'+stmE(a.court)+'</span>'+M.map(function(b,j){
      if(i===j)return '<span role="cell" class="stm-co-c moi" aria-label="'+stmE(a.court)+'"></span>';
      var key=a.k<b.k?a.k+'|'+b.k:b.k+'|'+a.k,per=stmPerEff(STM.k,STM.per);
      STM.cor=STM.cor||{};var ck=key+'|'+per+'|'+P.deb,c=STM.cor[ck];
      if(c===undefined)c=STM.cor[ck]=stmCorr(STM.src[a.k].D,STM.src[b.k].D,P);
      var r=c?c.r:null;
      return '<span role="cell" class="stm-co-c" style="--o:'+(r==null?0:Math.abs(r)).toFixed(3)+'" tabindex="-1"'+(r==null?'':stmTip('<div class="a2-tt-h"><b>'+stmE(a.court)+' et '+stmE(b.court)+'</b></div><div>Corrélation de '+stmFr(r,2)+' : '+(Math.abs(r)>=.7?'ils bougent très souvent ensemble':Math.abs(r)>=.4?'ils bougent souvent ensemble':Math.abs(r)>=.15?'un lien faible':'presque indépendants')+(r<-0.15?', en sens contraire':'')+'.</div><em>Sur '+stmPlur(c.n,'séance commune','séances communes')+'.</em>'))+'>'+(r==null?'—':stmFr(r,2))+'</span>';
    }).join('')+'</div>'}).join('')+'</div>';
  var b2='<div class="stm-bl"><div class="stm-bl-h"><h3>Qui bouge avec qui</h3><p class="stm-lec">La corrélation de leurs variations d’une séance à l’autre : 1, ils bougent ensemble ; 0, aucun lien ; −1, en sens contraire.</p></div><div class="stm-co-w" data-carre>'+cor+'</div></div>';
  return stmSecHTML('comparer','Comparer les marchés','square_grid_2x2','Comment se comparent les marchés ?',rep,b1+b2);
}
// Lire tous les marchés (trois à la fois).
function stmComparerCharger(){
  if(STM.comp)return;STM.comp=1;
  var file=STM_INSTR.map(function(x){return x.k}).filter(function(k){var s=STM.src[k];return !(s&&s.D)}),vol=0;
  var suite=function(){
    while(vol<3&&file.length){var k=file.shift();var s=STM.src[k];if(s&&s.att)continue;vol++;
      stmCharger(k,function(){vol--;stmSectionMaj('comparer');stmTuilesMaj();if(file.length)suite();else if(!vol){STM.comp=2;stmSectionMaj('comparer');stmTuilesMaj()}})}
    if(!vol&&!file.length){STM.comp=2;stmSectionMaj('comparer');stmTuilesMaj()}
  };
  stmSectionMaj('comparer');suite();
}
function stmTuilesMaj(){
  var r=document.querySelector('#stm .stm-mk');if(!r)return;var sl=r.scrollLeft,f=document.activeElement&&r.contains(document.activeElement)?document.activeElement.getAttribute('data-stm-k'):null;
  var t=document.createElement('div');t.innerHTML=stmTuilesHTML();var n=t.firstElementChild;r.replaceWith(n);n.scrollLeft=sl;
  if(f){var b=n.querySelector('[data-stm-k="'+f+'"]');if(b)b.focus({preventScroll:true})}
}

/* ══════════ 17. Une partie, le pied ══════════ */
function stmSecHTML(id,kick,ico,titre,rep,corps){
  return '<section class="stm-pl stm-rv'+(STM.vus[id]?' vu fini':'')+'" id="stm-'+id+'" data-stm-sec aria-labelledby="stm-'+id+'-t">'
    +'<div class="stm-pl-h"><span class="stm-pl-i" aria-hidden="true">'+stmIco(ico)+'</span><div class="stm-pl-hh"><p class="stm-pl-k">'+kick+'</p><h2 class="stm-pl-t" id="stm-'+id+'-t">'+titre+'</h2><p class="stm-rep">'+rep+'</p></div></div>'
    +corps+'</section>';
}
function stmPiedHTML(C){
  return '<p class="stm-pied">'+stmIco('info_circle')+'<span>Les séances de clôture, différées, depuis le début de l’historique de la source. Une lecture du passé, jamais une prévision ni un conseil d’achat ou de vente.</span></p>';
}

/* ══════════ 18. Les gestes ══════════ */
function stmChoisir(k,focus){
  if(!STM_INSTR.some(function(I){return I.k===k}))return;
  stmPopFermer();
  STM.kc=1;
  if(k===STM.k&&!STM.kAtt)return;
  var S=STM.src[k];
  if(S&&S.D){STM.kAtt=null;STM.k=k;stmSauver();stmRendre({garder:true})}
  else{STM.kAtt=k;if(S&&S.err)delete STM.src[k];stmCharger(k);var h=document.getElementById('stm');if(h){stmBarreMaj(h);stmTuilesMaj()}}
  stmAnnonce(STM.kAtt?'Lecture de l’historique '+stmDu(stmInstr(k))+'…':stmInstr(k).nom);
  if(focus){var b=document.querySelector('#stm [data-stm-k="'+k+'"].stm-tu')||document.querySelector('#stm .stm-ib');if(b)b.focus({preventScroll:true})}
}
function stmPer(p,focus){
  if(!STM_PER.some(function(x){return x[0]===p}))return;
  if(!stmPerOk(STM.k,p))return;
  STM.per=p;stmSauver();stmRendre({garder:true});
  if(focus){var b=document.querySelector('#stm [data-stm-per="'+p+'"]');if(b)b.focus({preventScroll:true})}
}
function stmAnnonce(t){var v=document.getElementById('stm-vif');if(!v){v=document.createElement('div');v.id='stm-vif';v.className='stm-sr';v.setAttribute('aria-live','polite');document.body.appendChild(v)}v.textContent='';setTimeout(function(){v.textContent=t},30)}
// La liste des marchés (le bouton de la barre).
function stmPopFermer(){var p=document.getElementById('stm-pop');if(p){var b=p._btn;p.remove();if(b)b.setAttribute('aria-expanded','false');document.removeEventListener('keydown',stmPopTouche,true)}}
function stmPopOuvrir(btn){
  if(document.getElementById('stm-pop')){stmPopFermer();return}
  var p=document.createElement('div');p.id='stm-pop';p.className='jd-cf-pop stm-pop';p.setAttribute('role','listbox');p.setAttribute('aria-label','Le marché');p.setAttribute('data-casse','non');
  p.innerHTML=STM_GROUPES.map(function(g){return '<div class="stm-pop-g" role="group" aria-label="'+g[0]+'"><span class="stm-pop-gt" aria-hidden="true">'+g[0]+'</span>'+g[1].map(function(k){
    var I=stmInstr(k),R=stmResumeDe(k),on=k===STM.k;
    return '<div role="option" tabindex="-1" aria-selected="'+on+'" data-stm-k="'+k+'" class="stm-pop-o'+(on?' on':'')+'"><span class="stm-sig">'+stmE(I.sigle)+'</span><span class="stm-pop-n">'+stmE(I.nom)+'</span>'
      +(R?'<span class="stm-pop-v '+stmCls(R.perf)+'">'+stmPc(R.perf,0,true)+'</span>':'')+(on?stmIco('checkmark','stm-pop-ok'):'')+'</div>';
  }).join('')+'</div>'}).join('');
  document.body.appendChild(p);p._btn=btn;btn.setAttribute('aria-expanded','true');
  var r=btn.getBoundingClientRect();
  if(stmMobile()){p.classList.add('bas')}
  else{p.style.left=Math.max(8,Math.min(innerWidth-p.offsetWidth-8,r.left))+'px';p.style.top=(r.bottom+8)+'px'}
  p.addEventListener('click',function(e){var o=e.target.closest('[data-stm-k]');if(o)stmChoisir(o.getAttribute('data-stm-k'),false),btn.focus({preventScroll:true})});
  document.addEventListener('keydown',stmPopTouche,true);
  var on=p.querySelector('.on')||p.querySelector('[role=option]');if(on)on.focus({preventScroll:true});
  setTimeout(function(){document.addEventListener('pointerdown',function f(e){var q=document.getElementById('stm-pop');if(!q){document.removeEventListener('pointerdown',f,true);return}if(!q.contains(e.target)&&e.target!==btn&&!btn.contains(e.target)){stmPopFermer();document.removeEventListener('pointerdown',f,true)}},true)},0);
}
function stmPopTouche(e){
  var p=document.getElementById('stm-pop');if(!p)return;
  var l=[].slice.call(p.querySelectorAll('[role=option]')),i=l.indexOf(document.activeElement);
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();var b=p._btn;stmPopFermer();if(b)b.focus({preventScroll:true});return}
  if(e.key==='Tab'){stmPopFermer();return}
  var pas={ArrowDown:1,ArrowUp:-1}[e.key];
  if(pas){e.preventDefault();l[(i+pas+l.length)%l.length].focus();return}
  if(e.key==='Home'||e.key==='End'){e.preventDefault();l[e.key==='Home'?0:l.length-1].focus();return}
  if((e.key==='Enter'||e.key===' ')&&i>=0){e.preventDefault();var b2=p._btn;stmChoisir(l[i].getAttribute('data-stm-k'),false);if(b2&&b2.isConnected)b2.focus({preventScroll:true});else{var nb=document.querySelector('#stm .stm-ib');if(nb)nb.focus({preventScroll:true})}}
}
// Aller à une partie (le sommaire).
function stmAller(id){
  var s=document.getElementById('stm-'+id);if(!s)return;
  STM.cour=id;STM.lock=performance.now();stmNavMarquer();setTimeout(stmSuivre,950);
  // (la place de la section dans la mise en page, sans le glissement de son entrée)
  var y=0,e=s;while(e){y+=e.offsetTop||0;e=e.offsetParent}y-=stmDockBas()+12;
  window.scrollTo({top:Math.max(0,y),behavior:stmCalme()?'auto':'smooth'});
  var t=s.querySelector('.stm-pl-t')||s;t.setAttribute('tabindex','-1');t.focus({preventScroll:true});
}
function stmNavMarquer(){
  var nav=document.querySelector('#stm .stm-nav-in');if(!nav)return;
  var on=null;nav.querySelectorAll('[data-stm-nav]').forEach(function(b){var o=b.getAttribute('data-stm-nav')===STM.cour;b.classList.toggle('on',o);if(o){b.setAttribute('aria-current','true');on=b}else b.removeAttribute('aria-current')});
  var pil=nav.querySelector('.stm-nav-pil');
  if(pil&&on){pil.style.width=on.offsetWidth+'px';pil.style.transform='translateX('+on.offsetLeft+'px)';pil.style.opacity='1';
    if(!pil.classList.contains('pret'))requestAnimationFrame(function(){pil.classList.add('pret')});
    if(nav.scrollWidth>nav.clientWidth+1){var c=on.offsetLeft-(nav.clientWidth-on.offsetWidth)/2;if(Math.abs(nav.scrollLeft-c)>4)nav.scrollTo({left:Math.max(0,c),behavior:stmCalme()?'auto':'smooth'})}}
}
// La partie qu'on lit, au défilement.
function stmSuivre(){
  if(performance.now()-STM.lock<900)return;
  var l=document.querySelectorAll('#stm section[data-stm-sec]');if(!l.length)return;
  var y=stmDockBas()+60,cur=l[0].id.slice(4);
  for(var i=0;i<l.length;i++){if(l[i].getBoundingClientRect().top<=y)cur=l[i].id.slice(4)}
  if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-4)cur=l[l.length-1].id.slice(4);
  if(cur!==STM.cour){STM.cour=cur;stmNavMarquer()}
}
// Une grille au clavier : les flèches d'une case à l'autre (data-r, data-c).
function stmGrilleTouche(e,c){
  var g=c.closest('[role=grid]');if(!g)return;
  var r=+c.getAttribute('data-r'),k=+c.getAttribute('data-c'),dr=0,dc=0;
  if(e.key==='ArrowRight')dc=1;else if(e.key==='ArrowLeft')dc=-1;else if(e.key==='ArrowDown')dr=1;else if(e.key==='ArrowUp')dr=-1;else return;
  e.preventDefault();
  for(var n=0;n<14;n++){r+=dr;k+=dc;var x=g.querySelector('[data-r="'+r+'"][data-c="'+k+'"]');if(x){c.setAttribute('tabindex','-1');x.setAttribute('tabindex','0');x.focus();return}if(r<0||k<0||k>12)return}
}
// Un groupe de boutons radio au clavier (le marché, la période).
function stmRadioTouche(e,b,attr,f){
  var g=b.parentNode,l=[].slice.call(g.querySelectorAll('['+attr+']')).filter(function(x){return x.getAttribute('aria-disabled')!=='true'}),i=l.indexOf(b);
  var pas={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
  if(e.key==='Home')i=0,pas=0;else if(e.key==='End')i=l.length-1,pas=0;else if(!pas)return;
  e.preventDefault();var n=l[Math.max(0,Math.min(l.length-1,i+pas))];if(n)f(n.getAttribute(attr),true);
}

/* ══════════ 19. Les branchements de l'hôte ══════════ */
function stmTipCache(){var t=document.getElementById('stm-tt');if(t)t.classList.remove('on')}
function stmBrancher(h){
  if(h._stmb)return;h._stmb=1;
  var tip=stmTipBulle(),cur=null,minuteur=0,clav=0;
  function place(e){var r=tip.getBoundingClientRect(),x=e.clientX+14,y=e.clientY-r.height-12;if(x+r.width>innerWidth-8)x=e.clientX-r.width-14;if(y<8)y=e.clientY+18;tip.style.transform='translate('+Math.max(8,x)+'px,'+y+'px)'}
  function sous(el){var r=el.getBoundingClientRect(),tr=tip.getBoundingClientRect(),x=Math.min(innerWidth-tr.width-8,Math.max(8,r.left+r.width/2-tr.width/2)),y=r.bottom+8;if(y+tr.height>innerHeight-8)y=Math.max(8,r.top-tr.height-8);tip.style.transform='translate('+x+'px,'+y+'px)'}
  function montre(el){cur=el;tip.innerHTML=STM.tips[+el.getAttribute('data-sm')]||'';tip.classList.add('on')}
  function cache(){cur=null;tip.classList.remove('on')}
  h.addEventListener('mousemove',function(e){
    var fig=e.target.closest&&e.target.closest('.stm-cb');
    if(fig){stmCourbeSuivre(fig,e.clientX);if(cur)cache();return}
    var el=e.target.closest&&e.target.closest('[data-sm]');
    if(!el||!h.contains(el)){if(cur)cache();return}
    if(el!==cur)montre(el);place(e);
  });
  h.addEventListener('mouseleave',function(){cache();h.querySelectorAll('.stm-cb.vise').forEach(stmCourbeQuitter)});
  h.addEventListener('mouseout',function(e){var fig=e.target.closest&&e.target.closest('.stm-cb');if(fig&&!fig.contains(e.relatedTarget))stmCourbeQuitter(fig)});
  h.addEventListener('pointerdown',function(e){
    if(e.pointerType==='mouse')return;
    var fig=e.target.closest&&e.target.closest('.stm-cb');
    if(fig){stmCourbeSuivre(fig,e.clientX);return}
    var el=e.target.closest&&e.target.closest('[data-sm]');
    if(!el||!h.contains(el)||el.matches('button,[role=radio]')&&!el.matches('.stm-mc')){cache();return}
    montre(el);var r=el.getBoundingClientRect(),tr=tip.getBoundingClientRect(),x=Math.min(innerWidth-tr.width-8,Math.max(8,r.left+r.width/2-tr.width/2)),y=r.top-tr.height-10;
    if(y<8)y=Math.min(innerHeight-tr.height-8,r.bottom+10);tip.style.transform='translate('+x+'px,'+y+'px)';
    clearTimeout(minuteur);minuteur=setTimeout(function(){if(cur===el)cache()},3200);
  });
  h.addEventListener('pointermove',function(e){if(e.pointerType==='mouse')return;var fig=e.target.closest&&e.target.closest('.stm-cb');if(fig)stmCourbeSuivre(fig,e.clientX)});
  h.addEventListener('focusin',function(e){if(!clav)return;var el=e.target.closest&&e.target.closest('[data-sm]');if(!el)return;montre(el);sous(el)});
  h.addEventListener('focusout',function(e){if(cur&&e.target.closest&&e.target.closest('[data-sm]')===cur)cache()});
  document.addEventListener('keydown',function(){clav=1},true);
  document.addEventListener('pointerdown',function(){clav=0},true);
  document.addEventListener('scroll',function(e){var t=e.target;if(!cur)return;if(t===document||t===document.documentElement||(t.contains&&t.contains(cur)))cache()},true);
  h.addEventListener('click',function(e){
    var b;
    if((b=e.target.closest('[data-stm-k]'))&&!b.closest('#stm-pop')){stmChoisir(b.getAttribute('data-stm-k'),b.classList.contains('stm-tu'));return}
    if((b=e.target.closest('[data-stm-per]'))){if(b.getAttribute('aria-disabled')!=='true')stmPer(b.getAttribute('data-stm-per'),true);return}
    if((b=e.target.closest('[data-stm-nav]'))){stmAller(b.getAttribute('data-stm-nav'));return}
    if((b=e.target.closest('[data-stm-tri]'))){var k=b.getAttribute('data-stm-tri');STM.tri={k:k,s:STM.tri.k===k?-STM.tri.s:-1};stmSectionMaj('comparer');var nb=document.querySelector('#stm [data-stm-tri="'+k+'"]');if(nb)nb.focus({preventScroll:true});return}
    if((b=e.target.closest('[data-stm-act]'))){var a=b.getAttribute('data-stm-act');
      if(a==='marches')stmPopOuvrir(b);
      else if(a==='ans'){STM.ansTout=!STM.ansTout;stmRendre({garder:true});var nb2=document.querySelector('#stm [data-stm-act="ans"]');if(nb2)nb2.focus({preventScroll:true})}
      else if(a==='reessayer'){delete STM.src[STM.k];stmRendre()}
      else if(a==='hh'){delete STM.hh[STM.k];stmChargerHH(STM.k);stmSectionMaj('heures')}
      else if(a==='strat'){if(typeof ouvrirRituel==='function')ouvrirRituel()}
      else if(a==='strat-hh'){var sh=STM.hh[STM.k];if(sh&&sh.err)delete STM.hh[STM.k];Object.keys(STM.hf).forEach(function(q){if(STM.hf[q]&&STM.hf[q].err)delete STM.hf[q]});if(typeof stsCharger==='function')stsCharger();stmSectionMaj('strat')}
      else if(a==='comparer'){STM.comp=0;STM_INSTR.forEach(function(x){var s=STM.src[x.k];if(s&&s.err)delete STM.src[x.k]});stmComparerCharger()}
      return}
  });
  h.addEventListener('keydown',function(e){
    var b;
    if((b=e.target.closest('.stm-mc[data-r]')))return stmGrilleTouche(e,b);
    if((b=e.target.closest('.stm-tu[data-stm-k]')))return stmRadioTouche(e,b,'data-stm-k',stmChoisir);
    if((b=e.target.closest('[data-stm-per]')))return stmRadioTouche(e,b,'data-stm-per',stmPer);
    if(e.key==='ArrowDown'&&(b=e.target.closest('.stm-ib'))){e.preventDefault();stmPopOuvrir(b)}
  });
  var rq=0;
  window.addEventListener('scroll',function(){if(rq)return;rq=requestAnimationFrame(function(){rq=0;var x=document.getElementById('stm');if(!x||x.hidden||!x.offsetParent)return;
    x.classList.toggle('stm-colle',window.scrollY>10);stmSuivre()})},{passive:true});
  window.addEventListener('resize',function(){var x=document.getElementById('stm');if(x&&!x.hidden)stmNavMarquer()},{passive:true});
}
// Après chaque rendu : la partie lue, l'apparition au défilement, les heures et « Comparer » qui se lisent quand on s'en approche.
function stmApres(h,partiel){
  if(!h)return;
  requestAnimationFrame(function(){stmNavMarquer();if(!partiel)stmSuivre()});
  var io=STM.io;if(io)io.disconnect();
  if(!('IntersectionObserver' in window)){h.querySelectorAll('.stm-rv').forEach(function(s){s.classList.add('vu','fini')});return}
  io=STM.io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var s=e.target,id=s.id.slice(4);
    if(s.classList.contains('stm-rv')&&!s.classList.contains('vu')){s.classList.add('vu');STM.vus[id]=1;setTimeout(function(){s.classList.add('fini')},1200)}
  })},{rootMargin:'0px 0px -8% 0px'});
  h.querySelectorAll('.stm-rv').forEach(function(s){if(stmCalme()){s.classList.add('vu','fini');STM.vus[s.id.slice(4)]=1}else io.observe(s)});
  // Les lectures à la demande : plus tôt (le rail de la page avant).
  var io2=STM.io2;if(io2)io2.disconnect();
  io2=STM.io2=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;
    if(e.target.id==='stm-heures')stmChargerHH(STM.k);
    if(e.target.id==='stm-strat'&&typeof stsCharger==='function')stsCharger();
    if(e.target.id==='stm-comparer')stmComparerCharger();
  })},{rootMargin:'900px 0px 900px 0px'});
  ['stm-heures','stm-comparer','stm-strat'].forEach(function(id){var s=document.getElementById(id);if(s)io2.observe(s)});
  // Les chiffres du pupitre comptent à l'arrivée.
  if(h.classList.contains('stm-entree'))h.querySelectorAll('.stm-big[data-stm-n]').forEach(function(el){
    var fin=el.textContent,v=+el.getAttribute('data-stm-n'),t0=0;if(!isFinite(v))return;
    var pas=function(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/900),e2=1-Math.pow(1-p,3);el.textContent=stmPc(v*e2,Math.abs(v)>=10?0:1,true);if(p<1)requestAnimationFrame(pas);else el.textContent=fin};
    requestAnimationFrame(pas);
  });
}

/* ══════════ 20. Le branchement de la page ══════════
   renderStats (index.html, enveloppé par sw-stats.js) : « Le marché » choisi → #stm se dessine, #st2 et #sws se cachent ;
   sinon #stm se cache et la page d'avant se dessine telle quelle. Chargé après tous les modules (il enveloppe en dernier). */
(function(){
  if(typeof renderStats!=='function')return;
  var rs=renderStats;
  renderStats=function(){
    if(STM.vue==='marche'&&document.getElementById('st2')){try{stmRendre()}catch(e){console.error('marché:',e)}return}
    stmMontrer(false);
    return rs.apply(this,arguments);
  };
  if(typeof switchView==='function'){var sv=switchView;switchView=function(v){if(v!=='stats'){stmPopFermer();stmTipCache()}return sv.apply(this,arguments)}}
})();
