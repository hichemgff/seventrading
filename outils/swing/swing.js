/* ═══ MINOTOR — LE COCKPIT SWING (outils/swing/swing.js) ═══
   Le tableau de bord du mode Swing (outils/swing/mode.js) : #sw, dessiné par swRendre à la place du bandeau « Bonjour » et
   de #acc2. Le scalping vit à la minute ; le swing vit à la semaine : des positions gardées plusieurs jours, la nuit et le
   week-end, avec ce que cela change — le gap qui saute un stop, les annonces qui tombent pendant qu'on dort, l'échéance du
   contrat, et les règles des prop firms (le comparateur dit, formule par formule, celles qui gardent la nuit et le week-end ;
   les autres demandent d'être à plat chaque soir).
   Au style d'Apple, comme le reste du site : le verre sombre, les tuiles grises au symbole blanc, le vert pour un gain, le
   rouge pour une perte, l'orange pour ce qui demande l'attention, l'or pour la seule action principale (« Ouvrir une
   position »). Aucun décor qui tourne, respire ou balaie ; rien ne bouge en mouvement réduit.
   Les blocs :
   1. La semaine (#sw-salle) : le salut, la semaine, l'exposition (latent, risque au stop, réalisé), le feu de la semaine en
      bref, puis la semaine en bougies (les vraies bougies daily du marché, lundi → vendredi, ses annonces, aujourd'hui) et
      la porte du week-end (la fermeture, la réouverture, le gap d'un week-end sur dix).
   2. Ton plan de la semaine (#sw-plan) : le feu (feu vert, prudence, stop) des cinq prochaines séances, lu sur six voyants
      (volatilité, calendrier, week-end, tes comptes, règles des firmes ; la tendance de fond, une indication) et ta forme,
      qui passe avant ; « Poser mon plan » (data.swing.plans) coche la règle « Plan de la semaine posé » de la Discipline.
   3. Tes positions (#sw-pos) : le carnet (data.swing.positions), chaque position sur son échelle de prix (stop, entrée,
      cibles, le cours), le latent, le multiple de R, la tenue, le risque au stop face au drawdown restant, et ce qui
      l'attend (une annonce, le rollover, la règle d'une firme). Les feuilles : outils/swing/positions.js.
   4. Le stress test (#sw-stress) : « et si le marché bougeait de… » — un curseur, les repères du passé (pire week-end, un
      week-end sur dix, un jour sur dix, une semaine sur dix), en gap (le stop est sauté : la sortie au prix d'ouverture) ou
      en continu (le stop tient) ; chaque compte et son drawdown restant, « Cramé » quand il ne tient pas.
   5. Les 30 prochains jours (#sw-cal) : Fed, inflation, emploi, résultats des poids lourds, OPEX, échéances et rollover des
      contrats, jours fériés américains, fins de mois.
   6. Le marché en daily (#sw-mk) : six mois de bougies daily et les moyennes 20, 50, 200 jours ; ce que dit le daily (ATR,
      range de la semaine, niveaux de la semaine et du mois, plus haut sur un an, tendance).
   7. Les week-ends (#sw-we) et la saison (#sw-sais) : les gaps du week-end sur cinq ans (les lundis qui suivent une échéance
      trimestrielle écartés : la série continue y change de contrat) face à tes stops ; le mois par mois de l'indice sur dix
      ans — une lecture du passé, jamais une prévision.
   8. Où swinguer (#sw-regles) : tes comptes, ce que leur formule dit de la nuit (le comparateur : elle la garde, avec ou
      sans le week-end) ou l'heure à laquelle leur firme demande d'être à plat ; une position gardée la nuit sur un tel compte
      est signalée ; « Ce compte l'autorise » le dit pour un compte.
   9. Ton journal swing (#sw-jr) : les positions clôturées sur une frise du temps (entrée → sortie) et leurs chiffres.
   Les comptes démo (outils/demo/) : pour un membre qui en a, le sélecteur « Réel · Démo » du pupitre, sous le titre (la page
   « accueil », comme le tableau de bord du Scalping) ; le cockpit lit alors les positions du monde affiché (swMonde,
   swPosM, swNbM) : la semaine, le plan et ses voyants, les positions, le stress test, les 30 jours, les week-ends, « Où
   swinguer » (un compte démo libre sous « Compte libre », sans règle de firme), le journal et le réalisé. Sans compte démo,
   rien ne change.
   Données : api/serie (1A daily, 5A weekly, 10A monthly), api/marche (cotes, direct, resultats), api/agenda, api/taux (Fed) ;
   MACRO_CAL et les dates de la Fed en secours. Une source muette ne casse jamais un bloc. Jamais un conseil d'achat ou de
   vente : des faits, des lectures du passé et la gestion du risque. */

var SW={src:{},ui:{mk:'',sc:null,scMode:'gap',jrTout:false},iv:null,tic:0,chart:null,chartSig:'',sig:{},entree:0};

/* ══════════ 1. Les contrats, les marchés, le calendrier fixe ══════════ */
// La valeur d'un point (pv, en $ par contrat) et le pas de cotation (tick) — CME.
var SW_CT={
  NQ:{n:'E-mini Nasdaq 100',c:'NQ',pv:20,tick:.25,mini:1},
  MNQ:{n:'Micro Nasdaq 100',c:'NQ',pv:2,tick:.25},
  ES:{n:'E-mini S&P 500',c:'ES',pv:50,tick:.25,mini:1},
  MES:{n:'Micro S&P 500',c:'ES',pv:5,tick:.25},
  YM:{n:'E-mini Dow',c:'YM',pv:5,tick:1,mini:1},
  MYM:{n:'Micro Dow',c:'YM',pv:.5,tick:1},
  RTY:{n:'E-mini Russell 2000',c:'RTY',pv:50,tick:.1,mini:1},
  M2K:{n:'Micro Russell 2000',c:'RTY',pv:5,tick:.1},
  CL:{n:'Pétrole WTI',c:'CL',pv:1000,tick:.01,mini:1},
  MCL:{n:'Micro pétrole WTI',c:'CL',pv:100,tick:.01},
  GC:{n:'Or',c:'GC',pv:100,tick:.1,mini:1},
  MGC:{n:'Micro or',c:'GC',pv:10,tick:.1}
};
var SW_CT_ORDRE=['NQ','MNQ','ES','MES','YM','MYM','RTY','M2K','CL','MCL','GC','MGC'];
// Les marchés : la série du future (Yahoo), l'indice au comptant (la saison), l'indice de volatilité et ses seuils.
var SW_MK={
  NQ:{n:'Nasdaq 100',y:'NQ=F',idx:'^NDX',idxN:'Nasdaq 100',vx:'VXN',vxH:30,vxM:22,vxB:16,trim:1},
  ES:{n:'S&P 500',y:'ES=F',idx:'^GSPC',idxN:'S&P 500',vx:'VIX',vxH:26,vxM:19,vxB:13,trim:1},
  YM:{n:'Dow Jones',y:'YM=F',idx:'^DJI',idxN:'Dow Jones',vx:'VIX',vxH:26,vxM:19,vxB:13,trim:1},
  RTY:{n:'Russell 2000',y:'RTY=F',idx:'^RUT',idxN:'Russell 2000',vx:'VIX',vxH:26,vxM:19,vxB:13,trim:1},
  CL:{n:'Pétrole WTI',y:'CL=F',idx:'CL=F',idxN:'pétrole WTI',vx:null},
  GC:{n:'Or',y:'GC=F',idx:'GC=F',idxN:'or',vx:null}
};
var SW_MK_ORDRE=['NQ','ES','YM','RTY','CL','GC'];
// Les jours fériés de la bourse américaine (marché fermé ; les futures du CME s'arrêtent tôt ou ne cotent pas).
var SW_FERIES={
  '2026-01-01':'Jour de l’an','2026-01-19':'Martin Luther King Day','2026-02-16':'Presidents’ Day','2026-04-03':'Vendredi saint',
  '2026-05-25':'Memorial Day','2026-06-19':'Juneteenth','2026-07-03':'Fête de l’indépendance','2026-09-07':'Labor Day',
  '2026-11-26':'Thanksgiving','2026-12-25':'Noël',
  '2027-01-01':'Jour de l’an','2027-01-18':'Martin Luther King Day','2027-02-15':'Presidents’ Day','2027-03-26':'Vendredi saint',
  '2027-05-31':'Memorial Day','2027-06-18':'Juneteenth','2027-07-05':'Fête de l’indépendance','2027-09-06':'Labor Day',
  '2027-11-25':'Thanksgiving','2027-12-24':'Noël'
};
var SW_DEMI={'2026-11-27':'Lendemain de Thanksgiving','2026-12-24':'Veille de Noël','2027-11-26':'Lendemain de Thanksgiving'};
// Les décisions de la Fed (le secours d'api/taux, relu le 12 octobre 2026 ; * = avec projections).
var SW_FOMC=['2026-01-28','2026-03-18','2026-04-29','2026-06-17','2026-07-29','2026-09-16','2026-10-28','2026-12-09',
  '2027-01-27','2027-03-17','2027-04-28','2027-06-09','2027-07-28','2027-09-15','2027-10-27','2027-12-08','2028-01-26'];
var SW_MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
var SW_MOIS_L=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
var SW_JOURS=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];
var SW_JOURS_L=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
var SW_CODES='FGHJKMNQUVXZ';
var SW_POIDS=['NVDA','MSFT','AAPL','AMZN','META','GOOGL','AVGO','TSLA'];

/* ══════════ 2. Petits outils ══════════ */
function swE(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function swPad(n){return (n<10?'0':'')+n}
function swNum(v){return typeof v==='number'&&isFinite(v)}
function swSF(n,c){return typeof jdSF==='function'&&typeof JD_SF!=='undefined'&&JD_SF[n]?jdSF(n,c):''}
// $1,234 ; des centimes seulement sous 1 000 $ quand il y en a ; le signe devant le dollar.
function swUsd(v,signe){
  v=+v||0;var a=Math.abs(v),c=a<1000&&Math.round(a*100)%100!==0;
  var s='$'+a.toLocaleString('en-US',{minimumFractionDigits:c?2:0,maximumFractionDigits:c?2:0});
  return (v<0?'−':signe&&v>0?'+':'')+s;
}
function swPct(v,d,signe){
  if(!swNum(v))return '—';
  var r=Math.abs(v).toLocaleString('fr-FR',{minimumFractionDigits:d==null?1:d,maximumFractionDigits:d==null?1:d});
  return (v<0?'−':signe!==false&&v>0?'+':'')+r+' %';
}
function swDec(sym){var C=SW_CT[sym]||SW_CT[(SW_MK[sym]&&sym)||''];var t=C?C.tick:0;return t>=1?0:t===.1?1:2}
function swPx(v,sym,d){
  if(!swNum(v))return '—';
  var k=d!=null?d:SW_CT[sym]?swDec(sym):SW_MK[sym]?swDec(sym==='CL'?'CL':sym==='GC'?'GC':sym==='YM'?'YM':sym==='RTY'?'RTY':'NQ'):Math.abs(v)>=1000?2:Math.abs(v)>=1?2:4;
  return Number(v).toLocaleString('en-US',{minimumFractionDigits:k,maximumFractionDigits:k});
}
function swPts(v,sym){
  if(!swNum(v))return '—';
  var C=SW_CT[sym],a=Math.abs(v);
  if(C&&(C.c==='CL'||C.c==='GC'))return (v<0?'−':v>0?'+':'')+'$'+a.toLocaleString('en-US',{minimumFractionDigits:C.c==='CL'?2:1,maximumFractionDigits:C.c==='CL'?2:1});
  if(!C)return (v<0?'−':v>0?'+':'')+a.toLocaleString('en-US',{maximumFractionDigits:a>=100?0:2});
  return (v<0?'−':v>0?'+':'')+a.toLocaleString('en-US',{maximumFractionDigits:a>=100?0:2})+' pts';
}
function swPlur(n,m,p){return n+' '+(n>1?(p||m+'s'):m)}
// Les dates : ISO (AAAA-MM-JJ), jamais passées telles quelles à new Date() hors de midi UTC.
function swIso(y,m,j){return y+'-'+swPad(m)+'-'+swPad(j)}
function swPlus(iso,n){var d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function swWd(iso){return new Date(iso+'T12:00:00Z').getUTCDay()}
function swLundi(iso){return swPlus(iso,-((swWd(iso)+6)%7))}
function swEcart(a,b){return Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/864e5)}
function swSemaine(iso){
  var d=new Date(iso+'T12:00:00Z'),w=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-w+3);
  var y=d.getUTCFullYear(),j4=new Date(Date.UTC(y,0,4));
  return {y:y,n:1+Math.round(((d-j4)/864e5-3+((j4.getUTCDay()+6)%7))/7)};
}
function swCleSem(iso){var s=swSemaine(iso);return s.y+'-S'+swPad(s.n)}
function swOuvre(iso){var w=swWd(iso);return w>0&&w<6&&!SW_FERIES[iso]}
function swJourC(iso){return SW_JOURS[swWd(iso)]+' '+(+iso.slice(8,10))+' '+SW_MOIS[+iso.slice(5,7)-1]}
function swJourL(iso){return SW_JOURS_L[swWd(iso)]+' '+(+iso.slice(8,10))+' '+SW_MOIS_L[+iso.slice(5,7)-1]}
function swDateC(iso){return (+iso.slice(8,10))+' '+SW_MOIS[+iso.slice(5,7)-1]+(iso.slice(0,4)!==swAuj().slice(0,4)?' '+iso.slice(0,4):'')}
function swAuj(){return typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10)}
var SW_FMT={};
function swParts(ms,tz){
  if(!SW_FMT[tz])SW_FMT[tz]=new Intl.DateTimeFormat('en-GB',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  var p={};SW_FMT[tz].formatToParts(new Date(ms)).forEach(function(x){p[x.type]=x.value});
  return {iso:p.year+'-'+p.month+'-'+p.day,h:(+p.hour)%24,mi:+p.minute,s:+p.second};
}
function swNyIso(ms){return swParts(ms,'America/New_York').iso}
function swHM(ms){var p=swParts(ms,'Europe/Paris');return swPad(p.h)+':'+swPad(p.mi)}
// Le jour de la semaine d'un instant, à Paris (la réouverture du dimanche 18 h à New York tombe le lundi à 00:00 à Paris).
function swJourParis(ms){return SW_JOURS_L[swWd(swParts(ms,'Europe/Paris').iso)]}
function swDecal(ms,tz){var p=swParts(ms,tz);return Math.round((Date.UTC(+p.iso.slice(0,4),+p.iso.slice(5,7)-1,+p.iso.slice(8,10),p.h,p.mi,p.s)-Math.floor(ms/1000)*1000)/60000)}
// L'instant d'une heure d'un fuseau (minutes depuis minuit) un jour donné.
function swTzMs(iso,min,tz){
  var g=Date.UTC(+iso.slice(0,4),+iso.slice(5,7)-1,+iso.slice(8,10),Math.floor(min/60),min%60);
  var ms=g-swDecal(g,tz)*60000;return g-swDecal(ms,tz)*60000;
}
function swNyMs(iso,min){return swTzMs(iso,min,'America/New_York')}
function swDuree(ms){
  ms=Math.max(0,ms);var m=Math.floor(ms/60000),j=Math.floor(m/1440),h=Math.floor(m%1440/60),mi=m%60;
  return j?j+' j '+h+' h':h?h+' h '+swPad(mi):mi+' min';
}
function swQ(a,p){if(!a.length)return null;var i=(a.length-1)*p,lo=Math.floor(i),hi=Math.min(lo+1,a.length-1);return a[lo]+(a[hi]-a[lo])*(i-lo)}
function swMoy(a){return a.length?a.reduce(function(s,x){return s+x},0)/a.length:null}
function swMed(a){var b=a.slice().sort(function(x,y){return x-y});return swQ(b,.5)}

/* ══════════ 3. Les échéances : rollover, OPEX, contrats ══════════ */
function swTroisiemeVendredi(y,m){var w=new Date(Date.UTC(y,m-1,1)).getUTCDay();return swIso(y,m,1+((5-w+7)%7)+14)}
// Un jour ouvré de plus ou de moins (les fériés du CME sautés).
function swOuvrePlus(iso,n){var k=iso,s=n<0?-1:1,r=Math.abs(n);while(r>0){k=swPlus(k,s);if(swOuvre(k))r--}return k}
/* Les contrats trimestriels des indices (NQ, ES, YM, RTY) : l'échéance le troisième vendredi de mars, juin, septembre et
   décembre (la veille quand c'est un jour férié), le rollover huit jours plus tôt (le jeudi de la semaine d'avant, la date
   de roulement du CME). Le lundi qui suit l'échéance, la série continue de Yahoo passe au contrat suivant. */
function swTrimestres(de,a){
  var out=[],y0=+de.slice(0,4)-1,y1=+a.slice(0,4)+1;
  for(var y=y0;y<=y1;y++)[3,6,9,12].forEach(function(m){
    var ex=swTroisiemeVendredi(y,m);if(SW_FERIES[ex])ex=swOuvrePlus(ex,-1);
    var q=[3,6,9,12].indexOf(m),nm=m===12?3:m+3,ny=m===12?y+1:y;
    out.push({ex:ex,roll:swPlus(swTroisiemeVendredi(y,m),-8),code:SW_CODES[m-1]+(y%10),suiv:SW_CODES[nm-1]+(ny%10),lundi:swPlus(swTroisiemeVendredi(y,m),3),q:q});
  });
  return out;
}
function swLundiRoll(lundi){return swTrimestres(lundi,lundi).some(function(t){return t.lundi===lundi})}
/* Le pétrole (CL) : la fin du contrat du mois M, trois jours ouvrés avant le 25 du mois d'avant (quatre si le 25 n'est pas
   un jour ouvré). L'or (GC) : le premier avis, le dernier jour ouvré du mois qui précède un mois actif (fév., avr., juin,
   août, oct., déc.). Règles du CME ; chaque firme fixe sa propre date de roulement. */
function swEcheancesCL(de,a){
  var out=[],y0=+de.slice(0,4),y1=+a.slice(0,4)+1;
  for(var y=y0;y<=y1;y++)for(var m=1;m<=12;m++){
    var pm=m===1?12:m-1,py=m===1?y-1:y,j25=swIso(py,pm,25),k=swOuvre(j25)?3:4,d=j25,n=0;
    while(n<k){d=swPlus(d,-1);if(swOuvre(d))n++}
    if(d>=de&&d<=a)out.push({iso:d,code:'CL'+SW_CODES[m-1]+(y%10)});
  }
  return out;
}
function swEcheancesGC(de,a){
  var out=[],y0=+de.slice(0,4),y1=+a.slice(0,4)+1;
  for(var y=y0;y<=y1;y++)[2,4,6,8,10,12].forEach(function(m){
    var pm=m-1,d=swPlus(swIso(m===1?y-1:y,m,1),-1);while(!swOuvre(d))d=swPlus(d,-1);
    if(d>=de&&d<=a)out.push({iso:d,code:'GC'+SW_CODES[m-1]+(y%10)});
  });
  return out;
}
function swFinMois(iso){var y=+iso.slice(0,4),m=+iso.slice(5,7),d=swPlus(swIso(m===12?y+1:y,m===12?1:m+1,1),-1);while(!swOuvre(d))d=swPlus(d,-1);return d}

/* ══════════ 4. Le carnet de positions (data.swing) ══════════ */
// Lu sans rien écrire : un compte qui n'a jamais ouvert le mode Swing n'a pas de champ swing.
function swS(d){
  d=d||(typeof getUserData==='function'?getUserData():null)||{};
  var S=d.swing&&typeof d.swing==='object'?d.swing:{};
  return {positions:Array.isArray(S.positions)?S.positions:[],plans:S.plans&&typeof S.plans==='object'?S.plans:{},
    pref:S.pref&&typeof S.pref==='object'?S.pref:{},overnight:S.overnight&&typeof S.overnight==='object'?S.overnight:{}};
}
// Écrire : la forme est posée sur les données elles-mêmes, puis saveUserData. fnD (facultatif) touche le reste des données
// (un compte qui passe dans les deux modes) ; les positions clôturées se reportent sur le solde de leurs comptes (swcSync).
function swEcrire(fn,fnD){
  var d=typeof getUserData==='function'?getUserData():null;if(!d)return;
  if(!d.swing||typeof d.swing!=='object')d.swing={};
  var S=d.swing;
  if(!Array.isArray(S.positions))S.positions=[];
  if(!S.plans||typeof S.plans!=='object')S.plans={};
  if(!S.pref||typeof S.pref!=='object')S.pref={};
  if(!S.overnight||typeof S.overnight!=='object')S.overnight={};
  S.v=1;
  fn(S,d);
  if(typeof fnD==='function')try{fnD(d)}catch(e){console.error('swing:',e)}
  try{if(typeof swcSync==='function')swcSync(d)}catch(e){console.error('swing, soldes :',e)}
  try{saveUserData(d)}catch(e){console.error('swing:',e)}
}
function swOuvertes(d){return swS(d).positions.filter(function(p){return p&&!p.ferme})}
function swFermees(d){return swS(d).positions.filter(function(p){return p&&p.ferme}).sort(function(a,b){return String(b.ferme.date||'').localeCompare(String(a.ferme.date||''))})}
function swInst(p){
  var C=SW_CT[p&&p.sym];
  if(C)return {sym:p.sym,c:C.c,pv:C.pv,tick:C.tick,nom:C.n,court:p.sym,fut:true};
  var y=String(p&&(p.y||p.sym)||'').toUpperCase();
  return {sym:y,c:null,y:y,pv:+p.pv>0?+p.pv:1,tick:0,nom:String(p&&p.nom||'')||y,court:String(p&&p.nom||'')||y,fut:false};
}
function swDir(p){return p&&p.sens==='short'?-1:1}
function swNbC(p){return Math.max(1,((p&&p.comptes)||[]).length)}
// Ce que coûte le stop, par compte (positif : une perte possible ; négatif : un gain déjà verrouillé).
function swRisque1(p){if(!p||!swNum(+p.stop)||!swNum(+p.entree))return null;return (p.entree-p.stop)*swDir(p)*swInst(p).pv*(+p.qty||1)}
function swR0(p){var s0=swNum(+p.stop0)?+p.stop0:+p.stop;return swNum(s0)&&swNum(+p.entree)&&s0!==+p.entree?Math.abs(p.entree-s0):null}
function swPL1(p,prix){return (prix-p.entree)*swDir(p)*swInst(p).pv*(+p.qty||1)}
function swRmult(p,prix){var r=swR0(p);return r?(prix-p.entree)*swDir(p)/r:null}
function swOuvMs(p){
  var iso=String(p&&p.date||'').slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))return null;
  var m=/^(\d{1,2}):(\d{2})/.exec(String(p.heure||''));return swTzMs(iso,m?(+m[1])*60+(+m[2]):9*60,'Europe/Paris');
}
/* Le monde du cockpit (outils/demo/) : le sélecteur « Réel · Démo » du pupitre — la page « accueil », le même choix que le
   tableau de bord du Scalping. En Réel, les positions qui ont au moins un compte réel (ou aucun compte Minotor) ; en Démo,
   celles qui ont au moins un compte démo ; leur latent, leur risque et leur résultat ne comptent que les comptes de ce monde
   (un compte retiré compte dans le réel). Sans compte démo, swMonde() = null : rien ne change, toutes les positions et tous
   les comptes. Les autres modules (la fiche d'un compte, le Mode Trading, la barre du haut) appellent ces fonctions sans
   monde : comme avant. */
function swMonde(){return typeof jdADemo==='function'&&typeof jdMondeVue==='function'&&jdADemo()?jdMondeVue('accueil'):null}
function swCptM(k,m,A){if(!m)return true;var a=A&&A[k];return a?jdMondeOk(a,m):m==='reel'}
// La part d'une position dans le monde m : le nombre de ses comptes de ce monde (sans monde : tous, swNbC).
function swNbM(p,m,A){
  if(!m)return swNbC(p);
  A=A||((getUserData()||{}).accounts||{});
  var L=(p&&p.comptes)||[];
  if(!L.length)return m==='reel'?1:0;
  return L.filter(function(k){return swCptM(k,m,A)}).length;
}
function swPosM(P,m){if(!m)return P;var A=(getUserData()||{}).accounts||{};return P.filter(function(p){return swNbM(p,m,A)>0})}

/* ══════════ 5. Les sources ══════════ */
function swGet(u){
  var c=typeof AbortController!=='undefined'?new AbortController():null,t=setTimeout(function(){if(c)c.abort()},12000);
  return fetch(u,{cache:'no-store',signal:c?c.signal:undefined}).then(function(r){clearTimeout(t);if(!r.ok)throw new Error('statut '+r.status);return r.json()})
    .catch(function(e){clearTimeout(t);throw e});
}
// La source k : {d, t, err, att}. ttl en ms ; dep = les blocs qui la lisent.
var SW_SRCS={
  cotes:{ttl:30e3,u:function(){return '/api/marche?q=cotes'},ok:function(j){return j&&j.cotes&&Object.keys(j.cotes).length?j.cotes:null}},
  direct:{ttl:10e3,u:function(){return '/api/marche?q=direct'},ok:function(j){return j&&j.direct||null}},
  agenda:{ttl:30*60e3,u:function(){return '/api/agenda'},ok:function(j){return j&&Array.isArray(j.evts)?j:null}},
  res:{ttl:6*3600e3,u:function(){return '/api/marche?q=resultats'},ok:function(j){return j&&Array.isArray(j.resultats)?j.resultats:null}},
  fed:{ttl:30*60e3,u:function(){return '/api/taux?q=fed'},ok:function(j){return j&&Array.isArray(j.reunions)?j:null}},
  j:{ttl:30*60e3,u:function(mk){return '/api/serie?s='+encodeURIComponent(SW_MK[mk].y)+'&p=1A'},ok:function(j){return j&&Array.isArray(j.b)&&j.b.length>30?j:null}},
  w:{ttl:6*3600e3,u:function(mk){return '/api/serie?s='+encodeURIComponent(SW_MK[mk].y)+'&p=5A'},ok:function(j){return j&&Array.isArray(j.b)&&j.b.length>20?j:null}},
  m:{ttl:6*3600e3,u:function(mk){return '/api/serie?s='+encodeURIComponent(SW_MK[mk].idx)+'&p=10A'},ok:function(j){return j&&Array.isArray(j.b)&&j.b.length>24?j:null}},
  spark:{ttl:60e3,u:function(l){return '/api/serie?l='+encodeURIComponent(l)+'&p=1J'},ok:function(j){return j&&j.series||null}}
};
function swSrc(k){return SW.src[k]||(SW.src[k]={d:null,t:0,ok:0,err:false,att:null})}
function swCharger(k,arg,force){
  var cle=arg?k+':'+arg:k,S=swSrc(cle),D=SW_SRCS[k],now=Date.now();
  if(S.att)return S.att;
  if(!force&&S.t&&now-S.t<(S.err?Math.min(D.ttl,60e3):D.ttl))return Promise.resolve(S.d);
  S.att=swGet(D.u(arg)).then(function(j){var v=D.ok(j);if(!v)throw new Error('vide');S.d=v;S.err=false;S.t=S.ok=Date.now();S.att=null;swArrive(k);return v})
    .catch(function(){S.err=true;S.t=Date.now();S.att=null;swArrive(k);return S.d});
  return S.att;
}
function swD(k,arg){var S=SW.src[arg?k+':'+arg:k];return S&&S.d||null}
function swErr(k,arg){var S=SW.src[arg?k+':'+arg:k];return !!(S&&S.err&&!S.d)}
// Le marché de référence : celui choisi dans « Le marché en daily », sinon celui des positions, de ta stratégie, de l'onboarding.
function swMarche(){
  if(SW.ui.mk&&SW_MK[SW.ui.mk])return SW.ui.mk;
  var d=typeof getUserData==='function'?getUserData()||{}:{};
  var P=swOuvertes(d);for(var i=0;i<P.length;i++){var I=swInst(P[i]);if(I.c&&SW_MK[I.c])return I.c}
  var e=d.eqProfil&&d.eqProfil.marche;if(e&&SW_MK[e])return e;
  var L=(d.setup&&d.setup.instruments)||[];for(var j=0;j<L.length;j++){var m=String(L[j]).toUpperCase().replace(/^M(?=NQ|ES|YM)/,'');if(SW_MK[m])return m}
  return 'NQ';
}
// Les marchés que lit le cockpit : le marché de référence et ceux des positions ouvertes.
function swMarches(){
  var L=[swMarche()];swOuvertes().forEach(function(p){var I=swInst(p);if(I.c&&SW_MK[I.c]&&L.indexOf(I.c)<0)L.push(I.c)});return L;
}
function swChargerTout(force){
  var mk=swMarche();
  swCharger('cotes',null,force);swCharger('agenda');swCharger('res');swCharger('fed');
  swMarches().forEach(function(m){swCharger('j',m);swCharger('w',m)});
  swCharger('m',mk);
  var autres=swOuvertes().map(swInst).filter(function(I){return !I.c&&I.y}).map(function(I){return I.y}).filter(function(x,i,a){return a.indexOf(x)===i}).slice(0,20);
  if(autres.length)swCharger('spark',autres.join(','),force);
  if(swDirectUtile())swCharger('direct',null,force);
}
// Le direct estimé (le future d'après son indice, en séance de Wall Street) : seulement si une position le lit.
function swDirectUtile(){
  var now=Date.now(),p=swParts(now,'America/New_York'),w=swWd(p.iso),m=p.h*60+p.mi;
  if(w===0||w===6||SW_FERIES[p.iso]||m<570||m>=960)return false;
  return swOuvertes().some(function(x){var I=swInst(x);return I.c==='NQ'||I.c==='ES'||I.c==='YM'});
}
function swCotes(){var c=swD('cotes');if(!c&&typeof MT!=='undefined'&&MT.cotes&&MT.cotes.c&&!MT.cotes.err&&Date.now()-MT.cotes.t<120e3)c=MT.cotes.c;return c||{}}
// Le cours d'un contrat : l'estimé en direct s'il est frais (lu il y a moins de 30 s : une relecture qui échoue ne le
// rajeunit pas, S.ok), sinon le cours (différé d'une dizaine de minutes).
function swCoursCt(k){
  var D=swD('direct'),S=SW.src.direct;
  var x=D&&D[k];if(x&&x.est&&swNum(x.p)&&S&&Date.now()-(S.ok||0)<30e3)return {p:x.p,pc:x.pc,est:true};
  var c=swCotes()[k];return c&&swNum(c.p)?{p:c.p,pc:c.pc,est:false}:null;
}
function swCours(p){
  var I=swInst(p);if(I.c)return swCoursCt(I.c);
  var S=null;Object.keys(SW.src).forEach(function(k){if(/^spark:/.test(k)&&SW.src[k].d&&SW.src[k].d[I.y])S=SW.src[k].d[I.y]});
  return S&&swNum(S.p)?{p:S.p,pc:S.pc,est:false}:null;
}

/* ══════════ 6. Le daily, les semaines, les mois : les calculs ══════════ */
// Les bougies de Yahoo ([ms, o, h, l, c]) rangées par jour, semaine ou mois de New York ; la dernière, en cours, peut doubler la précédente.
function swBougies(b,u){
  var out=[];(b||[]).forEach(function(x){
    if(!x||!swNum(x[4]))return;
    var iso=swNyIso(x[0]),k=u==='s'?swLundi(iso):u==='m'?iso.slice(0,7):iso,p=out[out.length-1];
    var o=swNum(x[1])?x[1]:x[4],h=swNum(x[2])?x[2]:x[4],l=swNum(x[3])?x[3]:x[4];
    if(p&&p.k===k){p.h=Math.max(p.h,h);p.l=Math.min(p.l,l);p.c=x[4];return}
    out.push({k:k,iso:iso,ms:x[0],o:o,h:h,l:l,c:x[4]});
  });
  return out;
}
function swSma(C,n){return C.length>=n?swMoy(C.slice(-n)):null}
// Les calculs d'un relevé sont gardés avec lui (WeakMap) : chaque bloc les relit sans refaire les bougies (l'heure de New
// York de chaque bougie passe par Intl, c'est le plus cher). Un relevé neuf est un objet neuf : rien n'est jamais périmé.
var SW_MEMO=typeof WeakMap==='function'?new WeakMap():null;
function swMemo(o,k,f){
  if(!o||typeof o!=='object'||!SW_MEMO)return f();
  var m=SW_MEMO.get(o);if(!m){m={};SW_MEMO.set(o,m)}
  if(!Object.prototype.hasOwnProperty.call(m,k))m[k]=f();
  return m[k];
}
/* Le daily (un an de bougies) : ATR 14 jours et sa moyenne sur 50, moyennes 20 / 50 / 200 jours, la semaine et la semaine
   d'avant, le mois et le mois d'avant, le plus haut et le plus bas sur 52 semaines, les mouvements d'un jour (les lundis
   de rollover écartés). */
function swDaily(J,trim){return swMemo(J,'j'+(trim?1:0),function(){return swDailyCalc(J,trim)})}
function swDailyCalc(J,trim){
  var D=swBougies(J&&J.b,'j');if(D.length<30)return null;
  var C=D.map(function(x){return x.c}),TR=[];
  for(var i=1;i<D.length;i++){var a=D[i],pc=D[i-1].c;TR.push(Math.max(a.h-a.l,Math.abs(a.h-pc),Math.abs(a.l-pc)))}
  var der=D[D.length-1],lun=swLundi(der.iso),lunP=swPlus(lun,-7);
  var hl=function(L){return L.length?{o:L[0].o,h:Math.max.apply(null,L.map(function(x){return x.h})),l:Math.min.apply(null,L.map(function(x){return x.l})),c:L[L.length-1].c,n:L.length}:null};
  var mo=der.iso.slice(0,7),ym=+mo.slice(0,4),mm=+mo.slice(5,7),moP=mm===1?(ym-1)+'-12':ym+'-'+swPad(mm-1);
  var R=[];for(var r=1;r<D.length;r++){if(trim&&swLundiRoll(D[r].iso))continue;R.push({iso:D[r].iso,v:(D[r].c/D[r-1].c-1)*100})}
  var ab=R.map(function(x){return Math.abs(x.v)}).sort(function(a,b){return a-b});
  var pire=R.reduce(function(m,x){return !m||x.v<m.v?x:m},null),meil=R.reduce(function(m,x){return !m||x.v>m.v?x:m},null);
  var an=D.slice(-252);
  return {D:D,der:der,prix:der.c,atr:swMoy(TR.slice(-14)),atr50:swMoy(TR.slice(-50)),sma20:swSma(C,20),sma50:swSma(C,50),sma200:swSma(C,200),
    sem:hl(D.filter(function(x){return x.iso>=lun})),semP:hl(D.filter(function(x){return x.iso>=lunP&&x.iso<lun})),
    mois:hl(D.filter(function(x){return x.iso.slice(0,7)===mo})),moisP:hl(D.filter(function(x){return x.iso.slice(0,7)===moP})),
    an:hl(an),jours:{n:R.length,p90:swQ(ab,.9),p50:swQ(ab,.5),pire:pire,meil:meil},lundi:lun};
}
/* Les semaines (cinq ans) : le gap du week-end (l'ouverture du dimanche soir face à la clôture du vendredi), le mouvement
   d'une semaine, l'ATR hebdo. Les lundis qui suivent une échéance trimestrielle sont écartés (la série continue y passe au
   contrat suivant : un faux gap de 1 à 3 %), une semaine manquante aussi. */
function swHebdo(Wj,trim,aujNy){aujNy=aujNy||swNyIso(Date.now());return swMemo(Wj,'h'+(trim?1:0)+aujNy,function(){return swHebdoCalc(Wj,trim,aujNy)})}
function swHebdoCalc(Wj,trim,aujNy){
  var W=swBougies(Wj&&Wj.b,'s');if(W.length<10)return null;
  var G=[],R=[],TR=[],lunAuj=swLundi(aujNy||swNyIso(Date.now()));
  for(var i=1;i<W.length;i++){
    var a=W[i-1],b=W[i];
    TR.push(Math.max(b.h-b.l,Math.abs(b.h-a.c),Math.abs(b.l-a.c)));
    if(swPlus(a.k,7)!==b.k)continue;
    if(trim&&swLundiRoll(b.k))continue;
    G.push({k:b.k,v:(b.o/a.c-1)*100});
    if(b.k<lunAuj)R.push({k:b.k,v:(b.c/a.c-1)*100});
  }
  var abG=G.map(function(x){return Math.abs(x.v)}).sort(function(a,b){return a-b}),abR=R.map(function(x){return Math.abs(x.v)}).sort(function(a,b){return a-b});
  var mn=function(L){return L.reduce(function(m,x){return !m||x.v<m.v?x:m},null)},mx=function(L){return L.reduce(function(m,x){return !m||x.v>m.v?x:m},null)};
  return {W:W,gaps:G,n:G.length,p50:swQ(abG,.5),p90:swQ(abG,.9),p97:swQ(abG,.97),pire:mn(G),meil:mx(G),
    sem:{n:R.length,p90:swQ(abR,.9),pire:mn(R),meil:mx(R)},atr:swMoy(TR.slice(-14)),de:G.length?G[0].k:null};
}
/* La saison (dix ans de mois de l'indice) : pour chaque mois de l'année, ses rendements, leur médiane et la part des années
   en hausse. Le mois en cours n'est pas compté (il n'est pas fini). */
function swSaison(Mj,aujNy){aujNy=aujNy||swNyIso(Date.now());return swMemo(Mj,'s'+aujNy.slice(0,7),function(){return swSaisonCalc(Mj,aujNy)})}
function swSaisonCalc(Mj,aujNy){
  var M=swBougies(Mj&&Mj.b,'m');if(M.length<24)return null;
  var cur=(aujNy||swNyIso(Date.now())).slice(0,7),par=[];for(var m=0;m<12;m++)par.push([]);
  for(var i=1;i<M.length;i++){if(M[i].k>=cur)continue;par[+M[i].k.slice(5,7)-1].push({y:+M[i].k.slice(0,4),v:(M[i].c/M[i-1].c-1)*100})}
  return par.map(function(L,i){var v=L.map(function(x){return x.v});return {m:i,n:L.length,med:v.length?swMed(v):null,moy:swMoy(v),hausse:v.filter(function(x){return x>0}).length,L:L}});
}

/* ══════════ 7. Les annonces et les échéances, jour par jour ══════════ */
var SW_EV_SF={fed:'building_columns',infl:'percent',emploi:'person_2',macro:'chart_bar',res:'chart_bar_square',opex:'hourglass',roll:'arrow_2_circlepath',
  ech:'hourglass',ferie:'lock',demi:'clock',mois:'calendar_today'};
function swFomc(){var F=swD('fed');var L=F&&F.reunions?F.reunions.map(function(r){return r.date}):[];return SW_FOMC.concat(L).filter(function(x,i,a){return a.indexOf(x)===i}).sort()}
function swFedDe(iso){var F=swD('fed');return F&&F.reunions?F.reunions.filter(function(r){return r.date===iso})[0]||null:null}
// Le titre court d'une annonce de l'agenda, en français quand on sait le dire.
function swTitre(t){
  var s=String(t||'');
  var R=[[/^Core CPI/i,'CPI sous-jacent'],[/^CPI/i,'CPI'],[/^Core PPI/i,'PPI sous-jacent'],[/^PPI/i,'PPI'],[/Non-Farm|NFP/i,'NFP'],[/^Unemployment Rate/i,'Chômage'],
    [/^Unemployment Claims/i,'Inscriptions au chômage'],[/^Core PCE/i,'PCE sous-jacent'],[/^PCE/i,'PCE'],[/^Advance GDP|^GDP|^Prelim GDP|^Final GDP/i,'PIB'],
    [/^Core Retail Sales/i,'Ventes au détail sous-jacentes'],[/^Retail Sales/i,'Ventes au détail'],[/^ISM Manufacturing/i,'ISM manufacturier'],[/^ISM Services/i,'ISM services'],
    [/^FOMC Statement|^Federal Funds Rate/i,'Décision de la Fed'],[/^FOMC Press Conference/i,'Conférence de la Fed'],[/^FOMC Meeting Minutes/i,'Minutes de la Fed'],
    [/^Fed Chair\w* (\w+ )?Speaks/i,'Discours du président de la Fed'],[/^JOLTS/i,'JOLTS'],[/^ADP/i,'ADP'],[/Consumer Sentiment/i,'Confiance (Michigan)'],[/^Durable Goods/i,'Biens durables'],
    [/^Philly Fed/i,'Philly Fed'],[/^Empire State/i,'Empire State'],[/^Average Hourly/i,'Salaires horaires']];
  for(var i=0;i<R.length;i++)if(R[i][0].test(s))return R[i][1];
  return s.replace(/\s+[mqy]\/[mqy]$/i,'');
}
function swTypeTitre(t){
  var s=String(t||'');
  if(/FOMC|Federal Funds|Fed Chair|Powell|Warsh/i.test(s))return 'fed';
  if(/CPI|PPI|PCE|Inflation/i.test(s))return 'infl';
  if(/Non-Farm|Unemployment|Payroll|ADP|JOLTS|Hourly/i.test(s))return 'emploi';
  return 'macro';
}
/* Les événements de [de, a] (dates de Paris) : {iso, h (HH:MM de Paris ou ''), t, lib, det, fort, ms}.
   Les annonces américaines fortes de l'agenda pour les semaines qu'il couvre (réunies par minute), sinon MACRO_CAL
   (CPI, PPI, NFP à 8 h 30 et la Fed à 14 h de New York) ; les résultats des huit poids lourds ; les décisions de la Fed ;
   OPEX et échéances trimestrielles, rollover ; CL et GC si on les trade ; fériés et demi-séances ; fins de mois. */
function swEvenements(de,a,o){
  o=o||{};var out=[],A=swD('agenda'),sem=A&&A.sem||[];
  var couvert=function(iso){var ny=iso;return sem.some(function(s){return ny>=s.de&&ny<=s.a})};
  // L'agenda : les annonces américaines fortes, réunies par minute.
  if(A){
    var G={};
    (A.evts||[]).forEach(function(e){
      if(e.pays!=='USD'||e.impact!=='High')return;
      var p=swParts(e.ts,'Europe/Paris'),iso=p.iso;if(iso<de||iso>a)return;
      var k=iso+' '+swPad(p.h)+':'+swPad(p.mi);
      (G[k]||(G[k]={iso:iso,h:swPad(p.h)+':'+swPad(p.mi),ms:e.ts,L:[]})).L.push(e);
    });
    Object.keys(G).forEach(function(k){
      var g=G[k],noms=g.L.map(function(e){return swTitre(e.titre)}).filter(function(x,i,t){return t.indexOf(x)===i});
      var t=g.L.map(function(e){return swTypeTitre(e.titre)}).sort(function(x,y){return ['fed','infl','emploi','macro'].indexOf(x)-['fed','infl','emploi','macro'].indexOf(y)})[0];
      out.push({iso:g.iso,h:g.h,ms:g.ms,t:t,lib:noms[0]+(noms.length>1?' +'+(noms.length-1):''),det:noms.join(', ')+' · '+g.h+' (heure de Paris)',fort:true,src:'ff'});
    });
  }
  // MACRO_CAL pour les jours que l'agenda ne couvre pas.
  var fomc=swFomc();
  for(var d=de;d<=a;d=swPlus(d,1)){
    if(!A||!couvert(d)){
      var L=typeof macroDe==='function'?macroDe(d)||[]:[];
      L.forEach(function(x){
        if(x==='FOMC'&&fomc.indexOf(d)<0){out.push({iso:d,h:swHM(swNyMs(d,14*60)),t:'fed',lib:'Minutes de la Fed',det:'Le compte rendu de la dernière réunion · '+swHM(swNyMs(d,14*60)),fort:false});return}
        if(x==='FOMC')return;
        var h=swHM(swNyMs(d,8*60+30));
        out.push({iso:d,h:h,ms:swNyMs(d,8*60+30),t:x==='NFP'?'emploi':'infl',lib:x,det:(x==='CPI'?'Inflation à la consommation':x==='PPI'?'Prix à la production':'Emploi américain')+' · '+h+' (heure de Paris)',fort:true});
      });
    }
    if(fomc.indexOf(d)>=0&&!out.some(function(e){return e.iso===d&&e.t==='fed'&&/Décision/.test(e.lib)})){
      var hf=swHM(swNyMs(d,14*60)),F=swFedDe(d),bas=((swD('fed')||{}).fed||{}).bas;
      var pr=F&&F.plus&&swNum(bas)?' · les contrats fed funds attendent '+(F.plus[0]===bas?'le statu quo':F.plus[0]>bas?'une hausse':'une baisse')+' à '+Math.round(F.plus[1]*100)+' %':'';
      out.push({iso:d,h:hf,ms:swNyMs(d,14*60),t:'fed',lib:'Décision de la Fed',det:'Décision de taux de la Fed · '+hf+' (heure de Paris)'+pr,fort:true});
    }
    if(SW_FERIES[d]&&swWd(d)>0&&swWd(d)<6)out.push({iso:d,h:'',t:'ferie',lib:'Fermé',det:'Bourse américaine fermée · '+SW_FERIES[d],fort:false,ferme:true});
    if(SW_DEMI[d])out.push({iso:d,h:'',t:'demi',lib:'Demi-séance',det:'Clôture anticipée · '+SW_DEMI[d],fort:false});
    if(d===swFinMois(d)&&swOuvre(d))out.push({iso:d,h:'',t:'mois',lib:'Fin de mois',det:'Dernière séance du mois : rééquilibrages de fin de mois',fort:false});
  }
  // Les résultats des poids lourds du Nasdaq.
  (swD('res')||[]).forEach(function(r){
    if(!r||r.date<de||r.date>a||SW_POIDS.indexOf(r.sym)<0)return;
    out.push({iso:r.date,h:'',t:'res',lib:r.sym,det:'Résultats de '+r.sym+(r.quand==='apres'?' · après la clôture':r.quand==='avant'?' · avant l’ouverture':''),fort:false,quand:r.quand});
  });
  // OPEX (le troisième vendredi), échéances trimestrielles et rollover.
  var y0=+de.slice(0,4),y1=+a.slice(0,4);
  for(var y=y0;y<=y1;y++)for(var m=1;m<=12;m++){
    var v=swTroisiemeVendredi(y,m);if(SW_FERIES[v])v=swOuvrePlus(v,-1);
    if(v<de||v>a)continue;
    var trim=m%3===0;
    out.push({iso:v,h:'',t:'opex',lib:trim?'4 sorcières':'OPEX',det:trim?'Échéance trimestrielle : options et futures sur indices (les « quatre sorcières »)':'Échéance mensuelle des options',fort:false});
  }
  var idx=o.indices!==false;
  if(idx)swTrimestres(de,a).forEach(function(t){
    if(t.roll>=de&&t.roll<=a)out.push({iso:t.roll,h:'',t:'roll',lib:'Rollover '+t.code+' → '+t.suiv,det:'Date de roulement du CME pour NQ, ES, YM, RTY : passe tes positions de '+t.code+' à '+t.suiv,fort:false});
    if(t.ex>=de&&t.ex<=a)out.push({iso:t.ex,h:'',t:'ech',lib:'Échéance '+t.code,det:'Le contrat '+t.code+' des indices expire à l’ouverture',fort:false});
  });
  if(o.cl)swEcheancesCL(de,a).forEach(function(x){out.push({iso:x.iso,h:'',t:'ech',lib:'Fin '+x.code,det:'Dernier jour de cotation de '+x.code+' (CME) : chaque firme fixe sa date de roulement',fort:false})});
  if(o.gc)swEcheancesGC(de,a).forEach(function(x){out.push({iso:x.iso,h:'',t:'ech',lib:'1er avis '+x.code,det:'Premier jour d’avis de '+x.code+' (CME) : roule avant',fort:false})});
  var rang={fed:0,infl:1,emploi:2,macro:3,res:4,roll:5,ech:6,opex:7,ferie:8,demi:9,mois:10};
  return out.sort(function(x,y){return x.iso.localeCompare(y.iso)||(x.fort===y.fort?0:x.fort?-1:1)||(x.h||'99').localeCompare(y.h||'99')||rang[x.t]-rang[y.t]});
}
// Ce que le carnet trade : les échéances de CL et de GC n'apparaissent que pour qui les trade.
function swTrade(c){
  var d=typeof getUserData==='function'?getUserData()||{}:{};
  if(swOuvertes(d).some(function(p){return swInst(p).c===c}))return true;
  return ((d.setup&&d.setup.instruments)||[]).some(function(x){return String(x).toUpperCase().replace(/^M/,'')===c})||swMarche()===c;
}

/* ══════════ 8. Les comptes : drawdown, règles des firmes ══════════ */
function swComptes(d){
  d=d||getUserData()||{};var A=d.accounts||{};
  return Object.keys(A).filter(function(k){var a=A[k];return a&&a.state!=='passed'&&a.state!=='blown'&&a.state!=='archived'}).map(function(k){return {k:k,a:A[k]}});
}
function swPhase(a){return (a.phase||'challenge')==='funded'?(a.live?'Live':'Financé'):'Challenge'}
function swDD(a){try{return typeof ddEtat==='function'?ddEtat(a,(a.phase||'challenge')==='funded'?'funded':'challenge'):null}catch(_){return null}}
function swNom(k){var d=getUserData()||{},a=(d.accounts||{})[k];return a?(typeof nomCompte==='function'?nomCompte(a):String(a.displayName||k)):'Compte retiré'}
function swLogo(f,c){return typeof fLogo==='function'&&f?fLogo(f,c||'sw-lg'):''}
// La firme du comparateur d'un compte et son heure de flat (en heure de Paris, telle que le comparateur l'écrit).
function swFirme(a){
  var F=null;
  try{if(typeof mtRegles==='function')F=mtRegles(a).F}catch(_){F=null}
  if(!F)try{if(a.cpf&&a.cpf.f&&typeof cpfFirme==='function')F=cpfFirme(a.cpf.f);if(!F&&typeof cpfPfTrouver==='function')F=cpfPfTrouver(a.propFirm)}catch(_){F=null}
  return F||null;
}
function swFlatTxt(F){var m=/^(\d{1,2})\s*h\s*(\d{2})?/.exec(String(F&&F.flat||''));return m?swPad(+m[1])+':'+(m[2]||'00'):''}
/* La nuit d'un compte d'après le comparateur (cpfSwingCompte : sa formule, sinon ce que disent toutes celles de sa firme) :
   F la firme ; sw la règle de sa formule ({nuit, weekend, limite…}, null : tout se ferme chaque soir) ; flat l'heure à
   laquelle être à plat (« 22:50 le vendredi » pour une formule qui garde la nuit mais pas le week-end ; vide pour celle qui
   garde les deux) ; ven : à plat le vendredi seulement ; formule : son nom. */
function swNuitDe(a){
  var F=swFirme(a),R=null,sw=null;
  try{R=typeof mtRegles==='function'?mtRegles(a):null}catch(_){R=null}
  try{sw=R&&R.sw!==undefined?R.sw:(typeof cpfSwingCompte==='function'?cpfSwingCompte(F,null,a):null)}catch(_){sw=null}
  sw=sw&&sw.nuit?sw:null;
  var h=swFlatTxt(F),ven=!!(sw&&!sw.weekend&&h);
  return {F:F,sw:sw,ven:ven,flat:sw&&sw.weekend?'':(ven?h+' le vendredi':h),formule:R&&R.P&&R.P.nom?String(R.P.nom).replace(/\s*·.*$/,''):''};
}
// Le prochain flat d'une firme (un instant) : son heure de Paris ramenée à New York (comme le Mode Trading), un jour de bourse ;
// sw : la règle de nuit de la formule (aucun flat si elle garde la nuit et le week-end ; le vendredi seulement sinon).
function swFlatMs(F,now,sw){
  sw=sw&&sw.nuit?sw:null;
  if(sw&&sw.weekend)return null;
  if(typeof mtFlat==='function'){try{return mtFlat(F,now,sw)}catch(_){}}
  var m=/^(\d{1,2})\s*h\s*(\d{2})?/.exec(String(F&&F.flat||''));if(!m)return null;
  var ny=((+m[1])*60+(+m[2]||0)-360+1440)%1440,p=swParts(now,'America/New_York'),iso=p.iso;
  if(p.h*60+p.mi>=1080&&ny<1080)iso=swPlus(iso,1);
  var w=swWd(iso);if(w===6)iso=swPlus(iso,2);else if(w===0)iso=swPlus(iso,1);
  if(sw&&swWd(iso)!==5)return null;
  return swNyMs(iso,ny);
}
// Les flats du vendredi d'une formule qui garde la nuit mais pas le week-end : le dernier passé et le prochain.
function swFlatsVen(F,now,sw){
  var der=null,pro=null;
  for(var i=-8;i<=8;i++){var f=swFlatMs(F,now+i*864e5,sw);if(f==null)continue;if(f<=now){if(der==null||f>der)der=f}else if(pro==null||f<pro)pro=f}
  return {dernier:der,prochain:pro};
}
/* La règle d'une position face à ses comptes : une firme qui demande d'être à plat chaque soir et une position gardée au-delà
   (ouverte avant le dernier flat passé) = hors règle ; ouverte aujourd'hui, avant le flat = à plat avant l'heure. Une formule
   qui garde la nuit et le week-end (le comparateur) : rien à signaler ; la nuit sans le week-end : le flat du vendredi. */
function swRegle(p,now){
  var d=getUserData()||{},A=d.accounts||{},S=swS(d),out=[];
  (p.comptes||[]).forEach(function(k){
    var a=A[k];if(!a)return;
    var N=swNuitDe(a),F=N.F,flat=N.flat;
    if(!F)return;
    if(N.sw&&N.sw.weekend)return out.push({k:k,F:F,etat:'ok',flat:'',formule:N.formule||'sa formule'});
    if(!flat)return;
    if(S.overnight[k])return out.push({k:k,F:F,etat:'ok',flat:flat,ven:N.ven});
    var prochain=null,ouv=swOuvMs(p),dernier=null;
    if(N.ven){var V=swFlatsVen(F,now,N.sw);prochain=V.prochain;dernier=V.dernier}
    else{
      prochain=swFlatMs(F,now);
      // Le dernier flat passé : le flat du jour s'il est déjà passé (avant la reprise de 18 h), sinon la veille ouvrée du prochain.
      if(prochain&&prochain<=now)dernier=prochain;
      else if(prochain){var it=0,x=prochain-864e5;while(it<4&&(swWd(swNyIso(x))===0||swWd(swNyIso(x))===6)){x-=864e5;it++}dernier=x}
    }
    var hors=ouv!=null&&dernier!=null&&ouv<dernier&&now>dernier;
    if(prochain&&prochain<=now)prochain=null;
    // La nuit sans le week-end : une position du jour n'est « à fermer avant ce soir » que le vendredi.
    var etat=hors?'hors':(N.ven&&!(prochain&&prochain-now<864e5)?'ok':'avant');
    out.push({k:k,F:F,flat:flat,etat:etat,ms:prochain,ven:N.ven});
  });
  return out;
}

/* ══════════ 9. Le stress test ══════════ */
/* m : le mouvement en % du cours ; mode 'gap' (le stop est sauté : la sortie au prix d'ouverture) ou 'continu' (le stop
   tient ; la dernière cible est prise). Chaque actif bouge du même pourcentage, dans le même sens. */
function swScenario(P,m,mode,mo){
  return P.map(function(p){
    var c=swCours(p);if(!c||!swNum(+p.entree))return {p:p,ok:false};
    var d=swDir(p),x=c.p*(1+m/100),sortie=x,motif='',st=swNum(+p.stop)?+p.stop:null;
    var cib=(p.cibles||[]).map(Number).filter(swNum);
    if(st!=null&&(d>0?x<=st:x>=st)){if(mode==='continu')sortie=st;motif=mode==='continu'?'stop':'saute'}
    else if(cib.length){var der=d>0?Math.max.apply(null,cib):Math.min.apply(null,cib);if(d>0?x>=der:x<=der){if(mode==='continu')sortie=der;motif='cible'}}
    var pl1=swPL1(p,sortie),now1=swPL1(p,c.p);
    return {p:p,ok:true,x:x,sortie:sortie,motif:motif,pl1:pl1,pl:pl1*swNbM(p,mo),d1:pl1-now1,glisse:motif==='saute'?Math.abs(st-x):0};
  });
}
/* Chaque compte sous le scénario : son drawdown restant (ddEtat, sur ce qui est réalisé) plus ce que ses positions font, et
   la perte max du jour (dailyLoss) face à ce que le scénario coûte d'ici là. Sans compte Minotor : « Hors compte ». */
function swComptesSous(R,mo){
  var d=getUserData()||{},A=d.accounts||{},C={};
  R.forEach(function(r){
    if(!r.ok)return;
    var ex=(r.p.comptes||[]).filter(function(k){return A[k]}),ks=ex.filter(function(k){return swCptM(k,mo,A)});if(!ex.length)ks=['_hors'];
    ks.forEach(function(k){var c=C[k]||(C[k]={k:k,pl:0,d1:0,latent:0,n:0});c.pl+=r.pl1*(k==='_hors'?swNbC(r.p):1);c.d1+=r.d1*(k==='_hors'?swNbC(r.p):1);c.n++});
  });
  return Object.keys(C).map(function(k){
    var c=C[k];if(k==='_hors')return Object.assign(c,{hors:true});
    var a=A[k],E=swDD(a),dll=Number(a.dailyLoss)>0?Number(a.dailyLoss):null;
    c.a=a;c.E=E;c.dll=dll;
    if(E&&E.base>0){c.avant=E.room;c.apres=E.room+c.pl;c.crame=c.apres<=0;c.part=Math.max(0,Math.min(1,c.apres/E.base))}
    c.dllAtteinte=dll!=null&&-c.d1>=dll;
    return c;
  });
}
// Les repères du passé pour le curseur (du marché de référence) : chacun dans les deux sens (bas : la baisse, haut : la
// hausse) ; le stress test prend celui qui coûte à tes positions.
function swReperes(mk){
  var W=swHebdo(swD('w',mk),SW_MK[mk]&&SW_MK[mk].trim),J=swDaily(swD('j',mk),SW_MK[mk]&&SW_MK[mk].trim),L=[];
  if(W&&W.n>20){
    var dep=' depuis '+swDateC(W.de);
    if(W.pire&&W.meil)L.push({k:'we-pire',lib:'Pire week-end',bas:W.pire.v,haut:W.meil.v,
      dB:'Le pire gap du week-end'+dep+' : '+swPct(W.pire.v,2)+' ('+swDateC(W.pire.k)+')',dH:'Le plus fort gap du week-end à la hausse'+dep+' : '+swPct(W.meil.v,2)+' ('+swDateC(W.meil.k)+')'});
    L.push({k:'we-p90',lib:'1 week-end sur 10',bas:-W.p90,haut:W.p90,dB:'Un week-end sur dix, le gap a dépassé '+swPct(W.p90,2,false)+' (dans un sens ou dans l’autre)'});
    if(W.sem&&W.sem.p90)L.push({k:'sem-p90',lib:'1 semaine sur 10',bas:-W.sem.p90,haut:W.sem.p90,dB:'Une semaine sur dix, le marché a bougé de plus de '+swPct(W.sem.p90,1,false)});
    if(W.sem&&W.sem.pire&&W.sem.meil)L.push({k:'sem-pire',lib:'Pire semaine',bas:W.sem.pire.v,haut:W.sem.meil.v,
      dB:'La pire semaine'+dep+' : '+swPct(W.sem.pire.v,1)+' (semaine du '+swDateC(W.sem.pire.k)+')',dH:'La plus forte semaine à la hausse'+dep+' : '+swPct(W.sem.meil.v,1)+' (semaine du '+swDateC(W.sem.meil.k)+')'});
  }
  if(J&&J.jours.n>30){
    L.push({k:'j-p90',lib:'1 jour sur 10',bas:-J.jours.p90,haut:J.jours.p90,dB:'Un jour sur dix, le marché a bougé de plus de '+swPct(J.jours.p90,1,false)+' (sur un an)'});
    if(J.jours.pire&&J.jours.meil)L.push({k:'j-pire',lib:'Pire jour (1 an)',bas:J.jours.pire.v,haut:J.jours.meil.v,
      dB:'Le pire jour de l’année : '+swPct(J.jours.pire.v,1)+' ('+swDateC(J.jours.pire.iso)+')',dH:'Le plus fort jour de l’année : '+swPct(J.jours.meil.v,1)+' ('+swDateC(J.jours.meil.iso)+')'});
  }
  return L.filter(function(x){return swNum(x.bas)&&swNum(x.haut)});
}
// Le côté qui coûte : -1 = la baisse (tes positions sont acheteuses), 1 = la hausse.
function swRepere(r,sens){var v=sens<0?r.bas:r.haut;return {v:+v.toFixed(2),det:(sens<0?r.dB:r.dH)||r.dB}}

/* ══════════ 10. Le feu de la semaine ══════════ */
var SW_FORME=[
  {n:0,mot:'Pas en état',dit:'Malade, épuisé, contrarié : aucune nouvelle position cette semaine.'},
  {n:1,mot:'Pas au top',dit:'Fatigué, stressé, mal dormi : la prudence au mieux, demi-taille.'},
  {n:2,mot:'En forme',dit:'Reposé, concentré : le feu ne change pas.'}
];
var SW_FEUX={vert:{l:'Feu vert',t:'Taille normale',c:'vert'},ambre:{l:'Prudence',t:'Demi-taille',c:'ambre'},rouge:{l:'Stop',t:'Aucune nouvelle position',c:'rouge'}};
/* Les voyants : {id, nom, sf, niv (0 contre toi, 1 à surveiller, 2 pour toi, null une indication), mot, det, tip}.
   Lus sur le marché de référence et les cinq prochaines séances. */
function swLectures(now,mo){
  now=now||Date.now();
  var d=getUserData()||{},mk=swMarche(),M=SW_MK[mk],J=swDaily(swD('j',mk),M.trim),W=swHebdo(swD('w',mk),M.trim),c=swCotes(),L=[];
  // mo : le monde du cockpit (outils/demo/) ; sans lui, toutes les positions (la feuille d'une position, le Mode Trading).
  var P=swPosM(swOuvertes(d),mo);
  // 1. La volatilité : l'indice de volatilité du marché et l'ATR face à sa moyenne.
  var vx=M.vx&&c[M.vx]&&swNum(c[M.vx].p)?c[M.vx].p:null,ra=J&&J.atr&&J.atr50?J.atr/J.atr50:null;
  if(vx!=null||ra!=null){
    var n=(vx!=null&&vx>=M.vxH)||(ra!=null&&ra>=1.6)?0:(vx!=null&&vx>=M.vxM)||(ra!=null&&ra>=1.2)?1:2;
    var calme=n===2&&(vx==null||vx<M.vxB)&&(ra==null||ra<.9);
    L.push({id:'vol',nom:'Volatilité',sf:'waveform_path_ecg',niv:n,mot:n===0?'Extrême':n===1?'Agitée':calme?'Calme':'Normale',
      det:[vx!=null?M.vx+' '+vx.toFixed(1).replace('.',','):'',ra!=null?'ATR ×'+ra.toFixed(2).replace('.',','):''].filter(Boolean).join(' · '),
      tip:'Un marché agité demande des stops plus larges, donc une taille plus petite. '+(vx!=null?M.vx+' à '+vx.toFixed(1).replace('.',',')+' (agité dès '+M.vxM+', extrême dès '+M.vxH+')':'')+(ra!=null?(vx!=null?' ; ':'')+'l’ATR 14 jours vaut '+ra.toFixed(2).replace('.',',')+' fois sa moyenne sur 50 jours':'')+'.'});
  }else L.push({id:'vol',nom:'Volatilité',sf:'waveform_path_ecg',niv:null,mot:'—',det:'Données indisponibles',tip:'Le cours et l’indice de volatilité ne sont pas encore arrivés.',vide:true});
  // 2. Le calendrier des cinq prochaines séances.
  var de=swAuj(),a=de,k=0;while(k<5){a=swPlus(a,1);if(swOuvre(a))k++}
  var E=swEvenements(de,a).filter(function(e){return (e.fort||e.t==='res')&&(!e.ms||e.ms>now)});
  var fed=E.filter(function(e){return e.t==='fed'&&/Décision/.test(e.lib)}).length,forts=E.filter(function(e){return e.fort&&!(e.t==='fed'&&/Décision/.test(e.lib))}).length,res=E.filter(function(e){return e.t==='res'}).length;
  var poids=fed*2+forts+(res>=2?1:0),nc=poids>=3?0:poids>=1?1:2;
  var noms=E.filter(function(e){return e.fort}).map(function(e){return e.lib}).filter(function(x,i,t){return t.indexOf(x)===i}).slice(0,4);
  L.push({id:'cal',nom:'Calendrier',sf:'calendar',niv:nc,mot:nc===0?'Semaine chargée':nc===1?'Quelques annonces':'Semaine calme',
    det:noms.length?noms.join(', ')+(res?' · '+swPlur(res,'résultat'):''):res?swPlur(res,'résultat')+' de poids lourds':'Rien de fort',
    tip:'Les cinq prochaines séances (jusqu’au '+swJourC(a)+') : '+(E.length?E.map(function(e){return e.lib+' ('+swJourC(e.iso)+(e.h?' '+e.h:'')+')'}).join(', '):'aucune annonce forte ni résultat de poids lourd')+'. Une position gardée plusieurs jours les traverse toutes.'});
  // 3. Le week-end : le gap d'un week-end sur dix face au stop de chaque position.
  if(!P.length)L.push({id:'gap',nom:'Le week-end',sf:'moon',niv:null,mot:'Rien d’ouvert',det:W?'1 sur 10 > '+swPct(W.p90,2,false):'',tip:'Sans position ouverte, aucun gap ne peut sauter ton stop.'+(W?' Un week-end sur dix, le '+mk+' a ouvert à plus de '+swPct(W.p90,2,false)+' de sa clôture du vendredi.':'')});
  else{
    // Chaque position face aux week-ends de son propre marché (les indices : les séries du pétrole et de l'or changent de
    // contrat chaque mois, leurs gaps ne se lisent pas).
    var sans=P.filter(function(p){return !swNum(+p.stop)}),pire=null;
    P.forEach(function(p){
      var I=swInst(p),cc=swCours(p);if(!cc||!swNum(+p.stop)||!I.c||!SW_MK[I.c]||!SW_MK[I.c].trim)return;
      var Wp=swHebdo(swD('w',I.c),true);if(!Wp||Wp.n<20)return;
      var dist=Math.abs(cc.p-p.stop)/cc.p*100*(swDir(p)*(cc.p-p.stop)>0?1:-1),q=dist<Wp.p90?0:dist<Wp.p97?1:2;
      if(!pire||q<pire.q||q===pire.q&&dist<pire.dist)pire={p:p,dist:dist,I:I,W:Wp,q:q};
    });
    var ng=sans.length?0:pire?pire.q:null;
    L.push({id:'gap',nom:'Le week-end',sf:'moon',niv:ng,mot:sans.length?'Sans stop':ng==null?'—':ng===0?'Stop exposé':ng===1?'À surveiller':'Stops loin',
      det:sans.length?swPlur(sans.length,'position')+' sans stop':pire?'Stop '+pire.I.court+' à '+swPct(pire.dist,2,false)+' · 1 sur 10 > '+swPct(pire.W.p90,2,false):'Pas de relevé pour ces marchés',
      tip:sans.length?'Une position sans stop n’a pas de perte maximale : un gap la prend en entier.':pire?'Le stop le plus exposé ('+pire.I.court+') est à '+swPct(pire.dist,2,false)+' du cours. Un week-end sur dix, le '+pire.I.c+' a ouvert à plus de '+swPct(pire.W.p90,2,false)+' de sa clôture du vendredi ; un sur trente-trois, à plus de '+swPct(pire.W.p97,2,false)+'. Au gap, le stop est exécuté au prix d’ouverture, pas à son niveau.':'Les gaps du week-end se lisent sur les indices (NQ, ES, YM, RTY).'});
  }
  // 4. Tes comptes : le risque au stop face au drawdown restant de chaque compte.
  var R=swScenario(P,0,'gap'),Cp={},Ad=d.accounts||{};
  P.forEach(function(p){(p.comptes||[]).forEach(function(k){if(!Ad[k]||!swCptM(k,mo,Ad))return;var c=Cp[k]||(Cp[k]={k:k,r:0,sans:false});var r=swRisque1(p);if(r==null)c.sans=true;else c.r+=Math.max(0,r)})});
  var pireC=null;Object.keys(Cp).forEach(function(k){var E2=swDD(Ad[k]);if(!E2||!(E2.room>0))return;var c=Cp[k],q=c.sans?Infinity:c.r/E2.room;if(!pireC||q>pireC.q)pireC={k:k,q:q,r:c.r,room:E2.room}});
  if(!P.length)L.push({id:'cpt',nom:'Tes comptes',sf:'creditcard',niv:2,mot:'Aucun risque ouvert',det:'Aucune position',tip:'Aucune position ouverte : ton drawdown n’est pas exposé.'});
  else if(!pireC)L.push({id:'cpt',nom:'Tes comptes',sf:'creditcard',niv:null,mot:'Hors compte',det:Object.keys(Cp).length?'Drawdown non renseigné':'Sans compte Minotor',tip:'Tes positions ne sont reliées à aucun compte dont le drawdown est connu : renseigne-le sur la fiche du compte pour que Minotor le compare à ton risque.'});
  else{var nq=pireC.q>=.5?0:pireC.q>=.25?1:2;
    L.push({id:'cpt',nom:'Tes comptes',sf:'creditcard',niv:nq,mot:pireC.q===Infinity?'Sans stop':Math.round(pireC.q*100)+' % du DD',det:swNom(pireC.k),
      tip:pireC.q===Infinity?'Une position de '+swNom(pireC.k)+' n’a pas de stop : son risque n’est pas borné.':'Si tous les stops de '+swNom(pireC.k)+' sautaient : −'+swUsd(pireC.r).replace('−','')+', soit '+Math.round(pireC.q*100)+' % de son drawdown restant ('+swUsd(pireC.room)+'). Pour toi sous 25 %, à surveiller jusqu’à 50 %.'});}
  // 5. Les règles des firmes : une position gardée la nuit sur un compte qui demande d'être à plat chaque soir.
  var hors=[],avant=[];P.forEach(function(p){swRegle(p,now).forEach(function(x){if(!swCptM(x.k,mo,Ad))return;if(x.etat==='hors')hors.push({p:p,x:x});else if(x.etat==='avant')avant.push({p:p,x:x})})});
  var lies=P.some(function(p){return (p.comptes||[]).some(function(k){return Ad[k]&&swCptM(k,mo,Ad)})});
  if(!lies)L.push({id:'regles',nom:'Règles des firmes',sf:'checkmark_shield',niv:null,mot:P.length?'Hors compte':'Rien d’ouvert',det:P.length?'Positions sans compte de firme':'',tip:'La plupart des prop firms demandent d’être à plat chaque soir : une position swing se tient sur un compte qui l’autorise (le comparateur, en mode Swing, montre les formules qui gardent la nuit).'});
  else{var nr=hors.length?0:avant.length?1:2;
    L.push({id:'regles',nom:'Règles des firmes',sf:'checkmark_shield',niv:nr,mot:hors.length?'Hors règle':avant.length?'À plat ce soir':'Respectées',
      det:hors.length?(hors[0].x.F.nom||'')+' · à plat à '+hors[0].x.flat:avant.length?(avant[0].x.F.nom||'')+' · à plat à '+avant[0].x.flat:'',
      tip:hors.length?hors.map(function(h){return swNom(h.x.k)+' ('+(h.x.F.nom||'')+') demande d’être à plat à '+h.x.flat+' : ta position '+swInst(h.p).court+' y est gardée la nuit'}).join(' ; ')+'. D’après le comparateur : vérifie la règle chez la firme.'
        :avant.length?'Ouvertes aujourd’hui sur un compte qui demande d’être à plat à '+avant[0].x.flat+' : à fermer avant ce soir.':'Tes positions ne sont gardées la nuit que sur des comptes qui l’autorisent.'});}
  // 6. La tendance de fond (une indication) : le cours face aux moyennes 20, 50 et 200 jours.
  if(J&&J.sma50){
    var px=(swCoursCt(mk)||{}).p||J.prix,au=[J.sma20,J.sma50,J.sma200].filter(swNum).filter(function(s){return px>s}).length,nb=[J.sma20,J.sma50,J.sma200].filter(swNum).length;
    var mot=au===nb?'Haussière':au===0?'Baissière':'Indécise',ord=J.sma200&&J.sma20>J.sma50&&J.sma50>J.sma200?'20 > 50 > 200':J.sma200&&J.sma20<J.sma50&&J.sma50<J.sma200?'20 < 50 < 200':'';
    L.push({id:'tend',nom:'Tendance de fond',sf:'arrow_up_right',niv:null,indic:true,mot:mot,det:(J.sma200?'200 j '+swPct((px/J.sma200-1)*100,1):'')+(ord?' · '+ord:''),
      tip:'Le '+mk+' face à ses moyennes : '+[['20',J.sma20],['50',J.sma50],['200',J.sma200]].filter(function(x){return swNum(x[1])}).map(function(x){return x[0]+' jours '+swPct((px/x[1]-1)*100,1)}).join(', ')+'. Une indication, hors de la note : la direction est la tienne.'});
  }
  return L;
}
function swFeu(L,forme){
  var N=L.filter(function(x){return x.niv!=null&&!x.indic});
  var tot=N.reduce(function(s,x){return s+x.niv},0),max=N.length*2,z=N.filter(function(x){return x.niv===0}).length;
  var s=max?tot/max*10:0,brut=!max?'ambre':s>=8&&!z?'vert':s<4||z>=2?'rouge':'ambre';
  var feu=brut;
  if(forme===1&&feu==='vert')feu='ambre';
  if(forme===0)feu='rouge';
  return {feu:forme==null?null:feu,brut:brut,s:s,tot:tot,max:max,z:z,parForme:forme!=null&&feu!==brut};
}
function swPlan(d){var S=swS(d);return S.plans[swCleSem(swAuj())]||null}
// La part du drawdown restant que peut coûter une position, selon le feu (les préférences du carnet, 20 % par défaut).
function swRisqueMax(feu,d){var b=+swS(d).pref.risque>0?+swS(d).pref.risque:20;return feu==='rouge'?0:feu==='ambre'?b/2:b}

/* ══════════ 11. Le rendu : les blocs ══════════
   Chaque bloc a ses sources (dep) : quand l'une arrive, seuls les blocs qui la lisent se redessinent, et seulement si leur
   HTML a changé (le focus revient à l'élément qui l'avait, data-f). « Le marché en daily » garde son graphique tant que le
   marché et ses bougies ne changent pas. */
var SW_BLOCS=[
  {id:'sw-salle',f:'swSalleHTML',dep:['cotes','direct','spark','j','w','agenda','fed','res','pos','forme']},
  {id:'sw-plan',f:'swPlanHTML',dep:['cotes','direct','spark','j','w','agenda','fed','res','pos','forme','cpf']},
  {id:'sw-pos',f:'swPosHTML',dep:['cotes','direct','spark','j','agenda','fed','res','pos','cpf']},
  {id:'sw-stress',f:'swStressHTML',dep:['cotes','direct','spark','w','j','pos','stress']},
  {id:'sw-cal',f:'swCalHTML',dep:['agenda','fed','res','pos']},
  {id:'sw-mk',f:'swMkHTML',dep:['j','w','cotes','mk']},
  {id:'sw-we',f:'swWeHTML',dep:['w','pos','cotes','direct','spark','mk']},
  {id:'sw-sais',f:'swSaisHTML',dep:['m','mk']},
  {id:'sw-regles',f:'swReglesHTML',dep:['pos','cpf']},
  {id:'sw-jr',f:'swJrHTML',dep:['pos','jr']}
];
function swCalme(){return document.documentElement.classList.contains('v2-calme')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function swActif(){var h=document.getElementById('sw');return !!(h&&h.isConnected&&document.documentElement.classList.contains('jd-swing')&&(typeof currentView==='undefined'||currentView==='home'))}
function swRendre(){
  var h=document.getElementById('sw');if(!h)return;
  var entree=window.swEntree;window.swEntree=0;
  if(!h.querySelector('.sw-c')){
    h.innerHTML='<div class="sw-c">'
      +'<section class="sw-b sw-salle" id="sw-salle" aria-label="Ta semaine"></section>'
      +'<section class="sw-b sw-pl" id="sw-plan" aria-labelledby="sw-plan-t"></section>'
      +'<section class="sw-b sw-pl" id="sw-pos" aria-labelledby="sw-pos-t"></section>'
      +'<section class="sw-b sw-pl" id="sw-stress" aria-labelledby="sw-stress-t"></section>'
      +'<section class="sw-b sw-pl" id="sw-cal" aria-labelledby="sw-cal-t"></section>'
      +'<section class="sw-b sw-pl" id="sw-mk" aria-labelledby="sw-mk-t"></section>'
      +'<div class="sw-duo"><section class="sw-b sw-pl" id="sw-we" aria-labelledby="sw-we-t"></section><section class="sw-b sw-pl" id="sw-sais" aria-labelledby="sw-sais-t"></section></div>'
      +'<section class="sw-b sw-pl" id="sw-regles" aria-labelledby="sw-regles-t"></section>'
      +'<section class="sw-b sw-pl" id="sw-jr" aria-labelledby="sw-jr-t"></section>'
      +'</div>';
    swLier(h);
  }
  SW.sig={};
  SW_BLOCS.forEach(function(b){swBloc(b.id)});
  swChargerTout();
  swMinuterie(true);
  if(entree&&!swCalme()){
    h.classList.remove('sw-entree');void h.offsetWidth;h.classList.add('sw-entree');
    clearTimeout(SW.tEnt);SW.tEnt=setTimeout(function(){h.classList.remove('sw-entree')},2600);
    swCompterTout(h);
  }
}
function swArrive(k){if(swActif())swMaj([k])}
function swMaj(K){SW_BLOCS.forEach(function(b){if(b.dep.some(function(x){return K.indexOf(x)>=0}))swBloc(b.id)})}
function swBloc(id){
  var el=document.getElementById(id);if(!el)return;
  var B=SW_BLOCS.filter(function(b){return b.id===id})[0];if(!B)return;
  var html='';
  try{html=window[B.f]()}catch(e){console.error('swing, '+id+' :',e);html='<p class="sw-vide">Ce bloc n’a pas pu se dessiner.</p>'}
  if(id==='sw-mk')return swMkPoser(el,html);
  if(SW.sig[id]===html)return;
  SW.sig[id]=html;
  var a=document.activeElement,f=a&&el.contains(a)&&a.getAttribute('data-f');
  el.innerHTML=html;
  if(f){var n=el.querySelector('[data-f="'+f+'"]');if(n)n.focus({preventScroll:true})}
}
function swMinuterie(on){
  clearInterval(SW.iv);SW.iv=null;
  if(!on)return;
  SW.iv=setInterval(swTic,1000);
}
function swQuitter(){swMinuterie(false);if(SW.chart){try{SW.chart.remove()}catch(_){}SW.chart=null;SW.chartSig=''}}
function swTic(){
  if(!swActif()){swMinuterie(false);return}
  SW.tic++;
  var now=Date.now();
  document.querySelectorAll('#sw [data-cd]').forEach(function(x){
    var t=+x.getAttribute('data-cd'),r=t-now;x.textContent=r>0?swDuree(r):'maintenant';
  });
  if(document.hidden)return;
  if(SW.tic%30===0){swCharger('cotes');var sp=Object.keys(SW.src).filter(function(k){return /^spark:/.test(k)})[0];if(sp)swCharger('spark',sp.slice(6))}
  if(SW.tic%10===0&&swDirectUtile())swCharger('direct');
  if(SW.tic%600===0)swChargerTout();
  // Le jour change (minuit à Paris) : tout se redessine.
  var j=swAuj();if(SW.jour&&SW.jour!==j){SW.jour=j;SW.sig={};SW_BLOCS.forEach(function(b){swBloc(b.id)})}SW.jour=j;
}

/* ─── Les pièces communes ─── */
function swTete(id,sf,titre,sous,actions,tip){
  return '<header class="sw-h"><span class="sw-tu" aria-hidden="true">'+swSF(sf)+'</span>'
    +'<div class="sw-h-t"><h2 id="'+id+'-t"'+(tip?' data-tip="'+swE(tip)+'" class="sw-tt"':'')+'>'+titre+'</h2>'+(sous?'<p class="sw-h-p">'+sous+'</p>':'')+'</div>'
    +(actions?'<div class="sw-h-a">'+actions+'</div>':'')+'</header>';
}
function swTon(v){return v>0?'t-pos':v<0?'t-neg':'t-nul'}
function swNb(v,txt){return '<span class="sw-nb" data-v="'+(swNum(v)?v:0)+'">'+txt+'</span>'}
function swCompterTout(h){
  if(swCalme())return;
  h.querySelectorAll('.sw-nb[data-v]').forEach(function(n){
    var v=+n.getAttribute('data-v'),fin=n.textContent;if(!v||!/\$/.test(fin))return;
    var t0=performance.now(),D=900;
    var pas=function(t){var k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);n.textContent=swUsd(v*e,/^\+/.test(fin));if(k<1)requestAnimationFrame(pas);else n.textContent=fin};
    requestAnimationFrame(pas);
  });
}
// Les trois lampes du feu (rouge, ambre, vert), celle du feu allumée.
function swFeu3(feu,cls){
  return '<span class="sw-feu3'+(cls?' '+cls:'')+'" aria-hidden="true">'+['rouge','ambre','vert'].map(function(c){return '<i class="l-'+c+(feu===c?' on':'')+'"></i>'}).join('')+'</span>';
}
function swRealise(d,de,a,mo){
  return swPosM(swFermees(d),mo).filter(function(p){var x=String(p.ferme.date||'');return x>=de&&x<=a}).reduce(function(s,p){return s+swPL1(p,+p.ferme.prix)*swNbM(p,mo)},0);
}
function swExposition(d,mo){
  var P=swPosM(swOuvertes(d),mo),lat=0,n=0,risque=0,sans=0,est=false;
  P.forEach(function(p){var c=swCours(p),nb=swNbM(p,mo);if(c){lat+=swPL1(p,c.p)*nb;n++;if(c.est)est=true}var r=swRisque1(p);if(r==null)sans++;else risque+=Math.max(0,r)*nb});
  return {P:P,lat:lat,n:n,risque:risque,sans:sans,est:est};
}

/* ─── 1. La semaine ─── */
function swSalleHTML(){
  var d=getUserData()||{},now=Date.now(),auj=swAuj(),lun=swLundi(auj),S=swSemaine(auj),mk=swMarche();
  var moi=typeof profilDonnees==='function'?profilDonnees():{},appel=moi.pseudo||moi.prenom||'';
  var hP=swParts(now,'Europe/Paris').h,salut=(hP<5||hP>=18?'Bonsoir':'Bonjour')+(appel?', '+swE(appel):'');
  var mo=swMonde(),X=swExposition(d,mo),realS=swRealise(d,lun,swPlus(lun,6),mo),realM=swRealise(d,auj.slice(0,7)+'-01',auj,mo);
  var L=swLectures(now,mo),pl=swPlan(d),forme=pl&&swNum(pl.forme)?pl.forme:null,F=swFeu(L,forme),FE=F.feu?SW_FEUX[F.feu]:null;
  // Réel · Démo (outils/demo/) : seulement pour un membre qui a un compte démo.
  var seg=typeof jdMondeSegHTML==='function'?jdMondeSegHTML('accueil',{cls:'sw-monde'}):'';
  var g='<div class="sw-s-mot" aria-hidden="true">S'+S.n+'</div>'
    +'<div class="sw-s-haut"><div class="sw-s-g">'
      +'<p class="sw-s-lab"><span>'+salut+'</span><em>'+swJourL(auj)+' · semaine '+S.n+'</em></p>'
      +'<h1 class="sw-s-titre" data-lx="non">Ta semaine en swing</h1>'
      +(seg?'<div class="sw-s-monde">'+seg+'</div>':'')
      +'<button type="button" class="sw-s-feu" data-sw="aller" data-b="plan" data-f="s-feu" aria-label="'+swE(FE?'Ton feu de la semaine : '+FE.l+', '+FE.t+'. Ouvrir ton plan':'Ton feu de la semaine attend ta forme. Ouvrir ton plan')+'">'
        +swFeu3(F.feu||'')+'<span class="sw-s-feu-t"><b>'+(FE?FE.l:'Ta forme d’abord')+'</b><em>'+(FE?FE.t+(pl&&pl.posee?' · plan posé':''):'Dis comment tu te sens pour allumer ton feu')+'</em></span>'+swSF('chevron_right','sw-chev')+'</button>'
      +'<div class="sw-s-act"><button type="button" class="sw-btn dore" data-sw="pos-ouvrir" data-f="s-ouvrir">'+swSF('plus')+'Ouvrir une position</button>'
        +'<button type="button" class="sw-btn" data-sw="aller" data-b="stress" data-f="s-stress">'+swSF('exclamationmark_triangle')+'Stress test</button></div>'
    +'</div>'
    +'<div class="sw-s-d">'
      +(X.P.length?'<span class="sw-s-k">Latent · '+swPlur(X.P.length,'position ouverte','positions ouvertes')+(X.est?' · cours estimé en direct':'')+'</span>'
        +'<b class="sw-s-n '+swTon(X.lat)+'">'+(X.n?swNb(X.lat,swUsd(X.lat,true)):'—')+'</b>'
        :'<span class="sw-s-k">Aucune position ouverte</span><b class="sw-s-n t-vide">'+swUsd(0)+'</b>')
      +'<div class="sw-s-ks">'
        +'<div class="sw-k"><span>Risque au stop</span><b>'+(X.sans?'<span class="t-neg">Sans stop</span>':swUsd(X.risque))+'</b><em>'+(X.sans?swPlur(X.sans,'position')+' sans stop':X.P.length?'si tous tes stops sautaient':'rien d’exposé')+'</em></div>'
        +'<div class="sw-k"><span>Réalisé · semaine</span><b class="'+swTon(realS)+'">'+swUsd(realS,true)+'</b><em>positions clôturées</em></div>'
        +'<div class="sw-k"><span>Réalisé · '+SW_MOIS_L[+auj.slice(5,7)-1]+'</span><b class="'+swTon(realM)+'">'+swUsd(realM,true)+'</b><em>depuis le 1er</em></div>'
      +'</div>'
    +'</div></div>';
  return g+swSemaineHTML(mk,now,mo);
}
/* La semaine en bougies : les vraies bougies daily du marché de référence, à la même échelle, la clôture de la semaine d'avant
   en filet ; aujourd'hui éclairé et son cours ; les annonces fortes, les résultats, les échéances ; le réalisé du jour.
   Puis la porte du week-end. */
function swSemaineHTML(mk,now,mo){
  var auj=swAuj(),wd=swWd(auj),we=wd===0||wd===6,lun=swLundi(auj),J=swDaily(swD('j',mk),SW_MK[mk].trim),c=swCoursCt(mk);
  var jours=[0,1,2,3,4].map(function(i){return swPlus(lun,i)});
  var bar={};if(J)J.D.forEach(function(b){if(b.iso>=lun&&b.iso<=jours[4])bar[b.iso]=b});
  var pc=J&&J.semP?J.semP.c:null;
  // Aujourd'hui : la bougie du jour suit le cours (s'il est plus récent).
  if(c&&bar[auj]){bar[auj]=Object.assign({},bar[auj],{c:c.p,h:Math.max(bar[auj].h,c.p),l:Math.min(bar[auj].l,c.p)})}
  var V=[];Object.keys(bar).forEach(function(k){V.push(bar[k].h,bar[k].l)});if(pc)V.push(pc);
  var lo=V.length?Math.min.apply(null,V):0,hi=V.length?Math.max.apply(null,V):1,pad=(hi-lo)*.04||1;lo-=pad;hi+=pad;
  var y=function(v){return (140-(v-lo)/(hi-lo)*140).toFixed(2)};
  var E=swEvenements(lun,jours[4],{indices:true,cl:swTrade('CL'),gc:swTrade('GC')}),d=getUserData()||{};
  var prev=function(iso){if(!J)return null;var i=-1;J.D.forEach(function(b,k){if(b.iso===iso)i=k});return i>0?J.D[i-1].c:null};
  var col=jours.map(function(iso){
    var b=bar[iso],ferie=SW_FERIES[iso],etat=iso<auj?'passe':iso===auj?'auj':'futur';
    var svg='';
    if(b){
      var up=b.c>=b.o,x0=18,x1=42,yo=+y(b.o),yc=+y(b.c),top=Math.min(yo,yc),hh=Math.max(1.5,Math.abs(yo-yc));
      svg='<svg class="sw-j-c" viewBox="0 0 60 140" preserveAspectRatio="none" aria-hidden="true">'
        +(pc?'<line class="pc" x1="0" x2="60" y1="'+y(pc)+'" y2="'+y(pc)+'" vector-effect="non-scaling-stroke"/>':'')
        +'<line class="mch '+(up?'h':'b')+'" x1="30" x2="30" y1="'+y(b.h)+'" y2="'+y(b.l)+'" vector-effect="non-scaling-stroke"/>'
        +'<rect class="cor '+(up?'h':'b')+'" x="'+x0+'" width="'+(x1-x0)+'" y="'+top.toFixed(2)+'" height="'+hh.toFixed(2)+'" rx="2"/>'
        +'</svg>';
    }else svg='<svg class="sw-j-c vide" viewBox="0 0 60 140" preserveAspectRatio="none" aria-hidden="true">'+(pc?'<line class="pc" x1="0" x2="60" y1="'+y(pc)+'" y2="'+y(pc)+'" vector-effect="non-scaling-stroke"/>':'')+'</svg>';
    var p0=prev(iso),var_=b&&p0?(b.c/p0-1)*100:null;
    var ev=E.filter(function(e){return e.iso===iso&&e.t!=='mois'}),fort=ev.filter(function(e){return e.fort||e.t==='res'||e.t==='roll'||e.t==='ech'||e.t==='ferie'});
    var real=swRealise(d,iso,iso,mo);
    var tip=swJourL(iso)+(b?' · ouverture '+swPx(b.o,mk)+', plus haut '+swPx(b.h,mk)+', plus bas '+swPx(b.l,mk)+', '+(iso===auj?'cours ':'clôture ')+swPx(b.c,mk)+(var_!=null?' ('+swPct(var_,2)+')':''):'')
      +(ev.length?' · '+ev.map(function(e){return e.lib+(e.h?' '+e.h:'')}).join(', '):'');
    return '<div class="sw-j '+etat+(ferie?' ferie':'')+'" role="listitem" data-tip="'+swE(tip)+'">'
      +'<div class="sw-j-h"><b>'+SW_JOURS[swWd(iso)].replace('.','')+'</b><span>'+(+iso.slice(8,10))+'</span>'+(etat==='auj'?'<em>Aujourd’hui</em>':'')+'</div>'
      +svg
      +'<div class="sw-j-v '+(var_==null?'t-vide':swTon(var_))+'">'+(ferie?'Fermé':var_!=null?swPct(var_,1):etat==='futur'?'—':'')+'</div>'
      +'<div class="sw-j-e">'+fort.slice(0,2).map(function(e){return '<span class="sw-ev t-'+e.t+'" data-lx="non">'+swSF(SW_EV_SF[e.t]||'calendar')+'<b>'+swE(e.lib)+'</b>'+(e.h?'<em>'+e.h+'</em>':'')+'</span>'}).join('')
        +(fort.length>2?'<span class="sw-ev plus">+'+(fort.length-2)+'</span>':'')+'</div>'
      +(real?'<div class="sw-j-r '+swTon(real)+'">'+swUsd(real,true)+'</div>':'')
      +'</div>';
  }).join('');
  // La porte du week-end : la fermeture du vendredi (17 h à New York), la réouverture du dimanche (18 h à New York).
  var ven=jours[4];if(SW_FERIES[ven])ven=swOuvrePlus(ven,-1);
  var ferme=swNyMs(ven,17*60),rouvre=swNyMs(swPlus(lun,6),18*60),W=swHebdo(swD('w',mk),SW_MK[mk].trim),X=swExposition(d,mo);
  var ouvert=now<ferme,txt=ouvert?'Fermeture dans':now<rouvre?'Réouverture dans':'Rouvert';
  var cible=ouvert?ferme:rouvre;
  var porte='<div class="sw-j sw-porte'+(!ouvert&&now<rouvre?' on':'')+'" role="listitem" data-tip="'+swE('Le marché ferme '+swJourParis(ferme)+' à '+swHM(ferme)+' et rouvre '+swJourParis(rouvre)+' à '+swHM(rouvre)+' (heure de Paris).'+(W?' Depuis '+swDateC(W.de)+', un week-end sur dix, le '+mk+' a rouvert à plus de '+swPct(W.p90,2,false)+' de sa clôture ; le pire : '+swPct(W.pire.v,2)+' ('+swDateC(W.pire.k)+').':''))+'">'
    +'<div class="sw-j-h"><b>Week-end</b></div>'
    +'<span class="sw-porte-i" aria-hidden="true">'+swSF('moon')+'</span>'
    +'<div class="sw-porte-t"><span>'+txt+'</span>'+(now<rouvre?'<b data-cd="'+cible+'">'+swDuree(cible-now)+'</b>':'<b>—</b>')+'</div>'
    +(W?'<div class="sw-porte-s">1 sur 10 &gt; '+swPct(W.p90,2,false)+'</div>':'')
    +(X.P.length?'<div class="sw-porte-p">'+swPlur(X.P.length,'position exposée','positions exposées')+'</div>':'')
    +'</div>';
  var pied=J?'<p class="sw-sem-p"><span>'+SW_MK[mk].n+' ('+mk+') · bougies daily'+(c&&c.est?' · cours estimé en direct':' · cours différé d’environ 10 min')+'</span>'+(pc?'<span><i class="pc"></i>clôture de la semaine d’avant '+swPx(pc,mk)+'</span>':'')+'</p>'
    :'<p class="sw-sem-p"><span>'+(swErr('j',mk)?'Les bougies du '+mk+' ne sont pas arrivées : source indisponible.':'Les bougies du '+mk+' arrivent…')+'</span></p>';
  return '<div class="sw-sem'+(we?' fini':'')+'" role="list" aria-label="La semaine en bougies du '+mk+'">'+col+porte+'</div>'+pied;
}

/* ─── 2. Ton plan de la semaine ─── */
function swForme3(n){
  return '<span class="sw-pile n'+n+'" aria-hidden="true"><i></i><i></i><i></i></span>';
}
function swPlanHTML(){
  var d=getUserData()||{},now=Date.now(),L=swLectures(now,swMonde()),pl=swPlan(d),forme=pl&&swNum(pl.forme)?pl.forme:null,F=swFeu(L,forme),FE=F.feu?SW_FEUX[F.feu]:null;
  var rm=F.feu?swRisqueMax(F.feu,d):null;
  var act=pl&&pl.posee?'<span class="sw-pose">'+swSF('checkmark_circle_fill')+'Posé '+(pl.jour&&pl.jour!==swAuj()?swJourC(pl.jour)+' ':'')+(pl.posee||'')+'</span>'
    :'<button type="button" class="sw-btn" data-sw="plan-poser" data-f="plan-poser"'+(F.feu?'':' disabled')+'>'+swSF('checkmark')+'Poser mon plan</button>';
  var formeQ='<div class="sw-forme'+(forme!=null?' dite':'')+'"><p class="sw-forme-q">'+(forme==null?'Comment tu te sens cette semaine ?':'Ta forme')+'</p>'
    +'<div class="sw-forme-c" role="radiogroup" aria-label="Ta forme cette semaine">'+SW_FORME.slice().reverse().map(function(x){var on=forme===x.n;
      return '<button type="button" role="radio" class="sw-fo'+(on?' on':'')+' n'+x.n+'" aria-checked="'+on+'" tabindex="'+(on||forme==null&&x.n===2?0:-1)+'" data-sw="forme" data-n="'+x.n+'" data-f="forme-'+x.n+'" data-tip="'+swE(x.dit)+'">'+swForme3(x.n)+'<b>'+x.mot+'</b></button>'}).join('')+'</div></div>';
  var feu='<div class="sw-feu">'
    +'<div class="sw-feu-h">'+swFeu3(F.feu||'','grand')
      +'<div class="sw-feu-t"><span>Ton feu de la semaine</span><b>'+(FE?FE.l:'Ta forme d’abord')+'</b><em>'+(FE?FE.t+(rm?' · '+rm+' % du drawdown restant par position au plus':' · ne rouvre rien'):'Le feu s’allume quand tu as dit ta forme')+'</em>'
        +(F.parForme?'<em class="sw-feu-f">Ta forme le limite cette semaine</em>':'')+'</div>'
      +(typeof apAnneau==='function'?apAnneau(F.max?F.tot/F.max:0,{t:F.feu==='vert'?'pos':F.feu==='rouge'?'neg':F.feu==='ambre'?'ora':'neu',w:76,ep:13,c:'<b>'+(F.max?Math.round(F.s):'—')+'</b><em>/10</em>',lib:'Score des voyants : '+(F.max?Math.round(F.s):0)+' sur 10',cls:'sw-feu-an'}):'')
    +'</div>'+formeQ+'</div>';
  var vos='<div class="sw-vos" role="list">'+L.map(function(x){
    var e=x.vide?'e-x':x.niv==null?'e-i':'e-n'+x.niv,sym=x.niv==null?'i':x.niv===2?'✓':x.niv===1?'!':'×';
    return '<div class="sw-vo '+e+'" role="listitem" tabindex="0" data-f="vo-'+x.id+'" data-tip="'+swE(x.tip)+'" aria-label="'+swE(x.nom+' : '+x.mot+(x.det?' ('+x.det+')':'')+'. '+x.tip)+'">'
      +'<span class="sw-vo-i" aria-hidden="true">'+swSF(x.sf)+'<i class="sw-vo-e"><b>'+sym+'</b></i></span>'
      +'<span class="sw-vo-n">'+x.nom+(x.indic?' <em>indication</em>':'')+'</span><b class="sw-vo-m">'+swE(x.mot)+'</b>'+(x.det?'<span class="sw-vo-d">'+swE(x.det)+'</span>':'')+'</div>';
  }).join('')+'</div>';
  return swTete('sw-plan','calendar','Ton plan de la semaine','Les cinq prochaines séances, lues pour tes positions',act,
      'Comme l’équation du risque, mais pour la semaine : la volatilité, le calendrier, le week-end, tes comptes et les règles des firmes allument ton feu ; ta forme passe avant. Une lecture des données, jamais un conseil d’achat ou de vente.')
    +'<div class="sw-plan-g">'+feu+vos+'</div>';
}

/* ─── 3. Tes positions ─── */
// L'échelle de prix d'une position : stop, entrée, cibles et le cours sur une piste ; la part entre l'entrée et le cours, en
// vert ou en rouge ; les crans de R (le risque de départ) ; les étiquettes qui se chevaucheraient s'effacent (le stop,
// l'entrée et le cours d'abord).
function swEchelleHTML(p,c){
  var I=swInst(p),px=c?c.p:null,st=swNum(+p.stop)?+p.stop:null,cib=(p.cibles||[]).map(Number).filter(swNum),r0=swR0(p);
  var V=[+p.entree].concat(px!=null?[px]:[]).concat(st!=null?[st]:[]).concat(cib);
  var lo=Math.min.apply(null,V),hi=Math.max.apply(null,V),pad=(hi-lo)*.09||Math.abs(hi)*.002||1;lo-=pad;hi+=pad;
  var x=function(v){return Math.max(0,Math.min(100,(v-lo)/(hi-lo)*100))};
  var dir=swDir(p),pl=px!=null?swPL1(p,px):0;
  var h='<div class="sw-ld" role="img" aria-label="'+swE('Entrée '+swPx(+p.entree,p.sym)+(st!=null?', stop '+swPx(st,p.sym):', sans stop')+(cib.length?', cibles '+cib.map(function(v){return swPx(v,p.sym)}).join(', '):'')+(px!=null?', cours '+swPx(px,p.sym):''))+'">'
    +'<div class="sw-ld-t">';
  if(r0)for(var k=-3;k<=8;k++){if(!k)continue;var v=+p.entree+k*r0*dir;if(v>lo&&v<hi)h+='<i class="sw-ld-r" style="left:'+x(v).toFixed(2)+'%"></i>'}
  if(px!=null){var a=x(+p.entree),b=x(px);h+='<i class="sw-ld-f '+(pl>0?'pos':pl<0?'neg':'nul')+'" style="left:'+Math.min(a,b).toFixed(2)+'%;width:'+Math.abs(b-a).toFixed(2)+'%"></i>'}
  h+='</div>';
  var M=[];
  if(st!=null)M.push({v:st,c:'stop',l:'Stop',d:swPx(st,p.sym)+(r0?' · '+((st-p.entree)*dir/r0).toFixed(1).replace('.',',').replace('-','−')+' R':''),pr:3});
  M.push({v:+p.entree,c:'ent',l:'Entrée',d:swPx(+p.entree,p.sym),pr:2});
  cib.forEach(function(v,i){M.push({v:v,c:'cib',l:'C'+(i+1),d:swPx(v,p.sym)+(r0?' · +'+((v-p.entree)*dir/r0).toFixed(1).replace('.',',')+' R':''),pr:1})});
  var pris=[];M.sort(function(a,b){return b.pr-a.pr}).forEach(function(m){var xm=x(m.v);if(pris.some(function(q){return Math.abs(q-xm)<15}))m.cache=true;else pris.push(xm)});
  M.forEach(function(m){
    h+='<i class="sw-ld-m '+m.c+'" style="left:'+x(m.v).toFixed(2)+'%" aria-hidden="true"></i>'
      +(m.cache?'':'<span class="sw-ld-l '+m.c+'" style="left:'+x(m.v).toFixed(2)+'%" data-tip="'+swE(m.l+' · '+m.d)+'"><b>'+m.l+'</b><em>'+swE(m.d.split(' · ')[0])+'</em></span>');
  });
  if(px!=null)h+='<span class="sw-ld-p '+(pl>0?'pos':pl<0?'neg':'nul')+'" style="left:'+x(px).toFixed(2)+'%" aria-hidden="true"><b>'+swPx(px,p.sym)+'</b><i></i></span>';
  return h+'</div>';
}
// Ce qui attend une position : la règle d'une firme, une annonce forte, le rollover, l'échéance, un stop absent.
function swAlertes(p,c,now,mo){
  var A=[],I=swInst(p),auj=swAuj(),fin=swPlus(auj,14),Ad=mo?((getUserData()||{}).accounts||{}):null;
  if(!swNum(+p.stop))A.push({t:'neg',sf:'exclamationmark_triangle',l:'Sans stop',d:'Sans stop, la perte n’a pas de limite : un gap la prend en entier.'});
  var RG={};
  swRegle(p,now).forEach(function(x){if(x.etat==='ok'||mo&&!swCptM(x.k,mo,Ad))return;var k=x.etat+'|'+(x.F.id||x.F.nom);(RG[k]||(RG[k]={x:x,L:[]})).L.push(swNom(x.k))});
  Object.keys(RG).forEach(function(k){
    var g=RG[k],x=g.x,qui=g.L.length>1?' ('+g.L.length+' comptes)':'',noms=g.L.join(', ');
    if(x.etat==='hors')A.push({t:'ora',sf:'checkmark_shield',l:'Hors règle · '+(x.F.nom||'')+qui,d:noms+' : '+(x.F.nom||'la firme')+' demande d’être à plat à '+x.flat+' (heure de Paris), d’après le comparateur. Une position gardée la nuit y enfreint la règle.'});
    else if(x.ms)A.push({t:'ora',sf:'clock',l:'À plat à '+x.flat+qui,d:noms+' : '+(x.F.nom||'la firme')+' demande d’être à plat à '+x.flat+' (heure de Paris).',cd:x.ms});
  });
  var E=swEvenements(auj,fin,{indices:!!(I.c&&SW_MK[I.c]&&SW_MK[I.c].trim),cl:I.c==='CL',gc:I.c==='GC'}).filter(function(e){return (!e.ms||e.ms>now)});
  var fort=E.filter(function(e){return e.fort})[0];
  if(fort)A.push({t:'ora',sf:SW_EV_SF[fort.t]||'calendar',l:fort.lib+' · '+swJourC(fort.iso)+(fort.h?' '+fort.h:''),d:fort.det+' : ta position la traversera si elle est encore ouverte.'});
  var roll=E.filter(function(e){return e.t==='roll'||e.t==='ech'})[0];
  if(roll&&I.fut)A.push({t:'neu',sf:SW_EV_SF[roll.t],l:roll.lib.replace(/ → .*/,'')+' · '+swJourC(roll.iso),d:roll.det});
  if(I.c&&SW_POIDS.length&&I.c==='NQ'){var res=E.filter(function(e){return e.t==='res'});if(res.length)A.push({t:'neu',sf:'chart_bar_square',l:res.slice(0,3).map(function(e){return e.lib}).join(', ')+(res.length>3?' +'+(res.length-3):'')+' · résultats',d:res.map(function(e){return e.det+' ('+swJourC(e.iso)+')'}).join(' ; ')})}
  return A;
}
// k (la fiche d'un compte, outils/swing/sw-fiche.js) : le latent et le risque au stop de ce compte seul, le total dessous.
// mo (le cockpit, outils/demo/) : les comptes du monde affiché seulement, et la part de la position sur eux.
function swPosCarteHTML(p,now,k,mo){
  var I=swInst(p),c=swCours(p),pl1=c?swPL1(p,c.p):null,n=swNbM(p,mo),pl=pl1!=null?pl1*n:null,R=c?swRmult(p,c.p):null,r1=swRisque1(p);
  var d=getUserData()||{},A=d.accounts||{},cs=(p.comptes||[]).filter(function(x){return A[x]&&swCptM(x,mo,A)});
  var un=!!(k&&n>1&&cs.indexOf(k)>=0), Ek=un?swDD(A[k]):null;
  var ouv=swOuvMs(p),tenue=ouv?now-ouv:null;
  // Le compte le plus exposé : le risque au stop face à son drawdown restant.
  var pire=null;cs.forEach(function(k){var E=swDD(A[k]);if(E&&E.room>0&&r1!=null){var q=r1/E.room;if(!pire||q>pire.q)pire={k:k,q:q}}});
  var mk=I.c&&SW_MK[I.c]?I.c:null,J=mk?swDaily(swD('j',mk),SW_MK[mk].trim):null,atr=J&&J.atr&&c&&swNum(+p.stop)?Math.abs(c.p-p.stop)/J.atr:null;
  var al=swAlertes(p,c,now,mo);
  return '<article class="sw-p" id="'+(k?'swd-p-':'sw-p-')+swE(p.id)+'" aria-label="'+swE((p.sens==='short'?'Short':'Long')+' '+I.court)+'">'
    +'<div class="sw-p-h"><span class="sw-p-ic" aria-hidden="true">'+swE((I.fut?I.court:I.y).slice(0,5))+'</span>'
      +'<div class="sw-p-t"><b>'+swE(I.nom)+'</b><span><em class="sw-sens" data-lx="non">'+(p.sens==='short'?'Short':'Long')+'</em>'+swPlur(+p.qty||1,I.fut?'contrat':'unité')+(n>1?' × '+n+' comptes':'')+(tenue!=null?' · tenue '+swDuree(tenue):'')+'</span></div>'
      +'<button type="button" class="sw-rond" data-sw="pos-menu" data-id="'+swE(p.id)+'" data-f="pm-'+swE(p.id)+'" aria-label="Plus d’actions sur cette position" aria-haspopup="menu">'+swSF('ellipsis')+'</button></div>'
    +(cs.length?'<div class="sw-p-cpt">'+cs.map(function(k){
        // un compte démo porte sa pastille « Démo » (sans prop firm : le symbole de la démo à la place du logo)
        var dm=typeof estDemo==='function'&&estDemo(A[k]), f=A[k].propFirm, sansF=!f||f==='—';
        return '<span class="sw-cpt'+(dm?' dmo':'')+'">'+(dm&&sansF?swSF('play_circle'):swLogo(f,'sw-lg'))+'<b>'+swE(swNom(k))+'</b>'+(dm?'<i class="sw-cpt-dm">Démo</i>':'')+'</span>'}).join('')+'</div>'
      :'<div class="sw-p-cpt"><span class="sw-cpt hors">'+swSF('briefcase')+'<b>Hors compte Minotor</b></span></div>')
    +swEchelleHTML(p,c)
    +'<div class="sw-p-ks">'
      +(un
        // Dans la fiche d'un compte : sa part (le même nombre de contrats sur chaque compte), et le total de la position dessous.
        ?'<div class="sw-k"><span>Latent<span class="sw-kc"> · ce compte</span></span><b class="'+(pl1==null?'t-vide':swTon(pl1))+'">'+(pl1==null?'—':swUsd(pl1,true))+'</b><em>'+(R!=null?(R>0?'+':R<0?'−':'')+Math.abs(R).toFixed(1).replace('.',',')+' R':'R inconnu')+(pl!=null?' · <span class="sw-nw">'+swUsd(pl,true)+'</span> en tout':'')+'</em></div>'
        :'<div class="sw-k"><span>Latent</span><b class="'+(pl==null?'t-vide':swTon(pl))+'">'+(pl==null?'—':swUsd(pl,true))+'</b><em>'+(R!=null?(R>0?'+':R<0?'−':'')+Math.abs(R).toFixed(1).replace('.',',')+' R':'R inconnu')+'</em></div>')
      +'<div class="sw-k"><span>Cours</span><b>'+(c?swPx(c.p,p.sym):'—')+'</b><em>'+(c?(c.est?'estimé en direct':I.fut?'différé ~10 min':'différé'):swErr('cotes')?'source indisponible':'arrive…')+'</em></div>'
      +(un
        ?'<div class="sw-k"><span>'+(r1!=null&&r1<0?'Verrouillé':'Risque')+'<span class="sw-kc"> · ce compte</span></span><b class="'+(r1==null?'t-neg':r1<0?'t-pos':'')+'">'+(r1==null?'Sans stop':swUsd(Math.abs(r1)))+'</b><em>'+(r1==null?'perte non bornée':r1>0&&Ek&&Ek.room>0?Math.round(r1/Ek.room*100)+' % de son DD · <span class="sw-nw">'+swUsd(r1*n)+'</span> en tout':'<span class="sw-nw">'+swUsd(Math.abs(r1)*n)+'</span> sur '+n+' comptes')+'</em></div>'
        :'<div class="sw-k"><span>'+(r1!=null&&r1<0?'Verrouillé au stop':'Risque au stop')+'</span><b class="'+(r1==null?'t-neg':r1<0?'t-pos':'')+'">'+(r1==null?'Sans stop':swUsd(Math.abs(r1)*n))+'</b><em>'+(r1==null?'perte non bornée':pire&&r1>0?Math.round(pire.q*100)+' % du DD · '+swE(swNom(pire.k)):atr!=null?'stop à '+atr.toFixed(1).replace('.',',')+' ATR':n>1?swUsd(Math.abs(r1))+' par compte':'')+'</em></div>')
    +'</div>'
    +(al.length?'<div class="sw-p-al">'+al.map(function(x){return '<span class="sw-al t-'+x.t+'" data-tip="'+swE(x.d)+'">'+swSF(x.sf)+'<b>'+swE(x.l)+'</b>'+(x.cd?'<em data-cd="'+x.cd+'">'+swDuree(x.cd-now)+'</em>':'')+'</span>'}).join('')+'</div>':'')
    +(p.these?'<p class="sw-p-th"><span>Ta thèse</span>'+swE(p.these)+(p.invalid?'<em> · invalidée si '+swE(p.invalid)+'</em>':'')+'</p>':'')
    +'<div class="sw-p-a"><button type="button" class="sw-btn" data-sw="pos-stop" data-id="'+swE(p.id)+'" data-f="ps-'+swE(p.id)+'">'+swSF('slider_horizontal_3')+'Déplacer le stop</button>'
      +'<button type="button" class="sw-btn" data-sw="pos-fermer" data-id="'+swE(p.id)+'" data-f="pf-'+swE(p.id)+'">'+swSF('checkmark_circle')+'Clôturer</button></div>'
    +'</article>';
}
function swPosHTML(){
  var d=getUserData()||{},now=Date.now(),mo=swMonde(),P=swPosM(swOuvertes(d),mo);
  var tete=swTete('sw-pos','layers','Tes positions',P.length?swPlur(P.length,'position ouverte','positions ouvertes'):'Ton carnet de positions swing',
    '<button type="button" class="sw-btn" data-sw="pos-ouvrir" data-f="pos-ouvrir">'+swSF('plus')+'Ouvrir une position</button>',
    'Le carnet de tes positions swing : chacune sur son échelle de prix, avec son risque, ce qui l’attend et les règles de tes comptes. Une position clôturée entre dans le solde de ses comptes ; ta comptabilité ne bouge pas.');
  if(!P.length)return tete+'<div class="sw-vide-g"><span class="sw-vide-i" aria-hidden="true">'+swSF('layers')+'</span><div><b>Aucune position ouverte</b>'
    +'<p>Note ici tes positions : entrée, stop, cibles. Minotor suit leur risque face à ton drawdown, les annonces et le week-end qui les attendent, et les règles de tes comptes.</p>'
    +'<button type="button" class="sw-btn" data-sw="pos-ouvrir" data-f="pos-ouvrir2">'+swSF('plus')+'Ouvrir ma première position</button></div></div>';
  return tete+'<div class="sw-ps">'+P.map(function(p){return swPosCarteHTML(p,now,null,mo)}).join('')+'</div>';
}

/* ─── 4. Le stress test ─── */
// Le sens qui te coûte : le delta de tes positions (en $ par % de mouvement), son signe dit où le marché te fait mal.
function swDelta(P,mo){return P.reduce(function(s,p){var c=swCours(p);return c?s+swDir(p)*swInst(p).pv*(+p.qty||1)*swNbM(p,mo)*c.p/100:s},0)}
function swStressHTML(){
  var d=getUserData()||{},mo=swMonde(),P=swPosM(swOuvertes(d),mo),mk=swMarche(),Rp=swReperes(mk),dl=swDelta(P,mo),sens=dl<0?1:-1;
  var mode=SW.ui.scMode==='continu'?'continu':'gap';
  var defaut=Rp.filter(function(x){return x.k==='we-p90'})[0];
  var m=SW.ui.sc!=null?SW.ui.sc:defaut?swRepere(defaut,sens).v:sens*1;
  var MAX=10;m=Math.max(-MAX,Math.min(MAX,m));
  var seg='<div class="sw-seg" role="radiogroup" aria-label="Type de mouvement">'+[['gap','Gap','Le marché rouvre plus loin : ton stop est sauté, la sortie se fait au prix d’ouverture.'],['continu','Continu','Le marché glisse sans trou : ton stop tient, la dernière cible est prise.']].map(function(x){var on=x[0]===mode;
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-sw="sc-mode" data-m="'+x[0]+'" data-f="sc-'+x[0]+'" data-tip="'+swE(x[2])+'">'+x[1]+'</button>'}).join('')+'</div>';
  var tete=swTete('sw-stress','exclamationmark_triangle','Le stress test','Et si le marché bougeait d’un coup ?',seg,
    'Chaque actif bouge du même pourcentage, dans le même sens, d’un coup. En gap, un stop est sauté : la sortie se fait au prix d’ouverture. Tes comptes gardent leur drawdown restant (ce qui est réalisé) et ce que tes positions y font.');
  var c0=swCoursCt(mk),x=c0?c0.p*(1+m/100):null;
  var cur='<div class="sw-sl" role="slider" tabindex="0" data-f="sc-sl" aria-label="Mouvement du marché" aria-valuemin="-'+MAX+'" aria-valuemax="'+MAX+'" aria-valuenow="'+m.toFixed(2)+'" aria-valuetext="'+swE(swPct(m,1))+'" style="--v:'+((m+MAX)/(2*MAX)*100).toFixed(2)+'%">'
    +'<div class="sw-sl-t"><i class="sw-sl-z"></i><i class="sw-sl-f '+(m<0?'neg':'pos')+'" style="left:'+Math.min(50,(m+MAX)/(2*MAX)*100).toFixed(2)+'%;width:'+Math.abs(m/(2*MAX)*100).toFixed(2)+'%"></i>'
    +Rp.map(function(r){var v=swRepere(r,sens).v;return '<i class="sw-sl-r" style="left:'+((Math.max(-MAX,Math.min(MAX,v))+MAX)/(2*MAX)*100).toFixed(2)+'%"></i>'}).join('')
    +'</div><i class="sw-sl-p" aria-hidden="true"></i></div>'
    +'<div class="sw-sl-e" aria-hidden="true"><span>−'+MAX+' %</span><span>0</span><span>+'+MAX+' %</span></div>';
  var pres='<div class="sw-pre" role="group" aria-label="Les repères du passé">'+Rp.map(function(r){return {r:r,x:swRepere(r,sens)}}).sort(function(a,b){return Math.abs(a.x.v)-Math.abs(b.x.v)}).map(function(o){
      var v=o.x.v;
      return '<button type="button" class="sw-pr'+(Math.abs(v-m)<.005?' on':'')+'" data-sw="sc-preset" data-v="'+v+'" data-f="pr-'+o.r.k+'" data-tip="'+swE(o.x.det)+'"><b>'+o.r.lib+'</b><em>'+swPct(v,1)+'</em></button>'}).join('')
    +'<button type="button" class="sw-pr'+(Math.abs(m)<.005?' on':'')+'" data-sw="sc-preset" data-v="0" data-f="pr-0"><b>Aucun mouvement</b><em>0 %</em></button></div>';
  if(!P.length)return tete+'<div class="sw-st-g vide"><div class="sw-st-l">'
      +'<div class="sw-st-m"><span>Le '+mk+' bouge de</span><b class="'+swTon(m)+'">'+swPct(m,1)+'</b><em>'+(x!=null?'il irait à '+swPx(x,mk):'')+'</em></div>'+cur+pres+'</div>'
      +'<div class="sw-vide-g"><span class="sw-vide-i" aria-hidden="true">'+swSF('exclamationmark_triangle')+'</span><div><b>Rien à tester pour l’instant</b><p>Ouvre une position : le stress test la passera au pire week-end, au pire jour et à la pire semaine du '+mk+', compte par compte.</p>'
      +'<button type="button" class="sw-btn" data-sw="pos-ouvrir" data-f="st-ouvrir">'+swSF('plus')+'Ouvrir une position</button></div></div></div>';
  var R=swScenario(P,m,mode,mo),tot=R.reduce(function(s,r){return s+(r.ok?r.pl:0)},0),C=swComptesSous(R,mo);
  var cr=C.filter(function(c){return c.crame}).length,dll=C.filter(function(c){return c.dllAtteinte&&!c.crame}).length;
  var verdict=[cr?'<span class="t-neg">'+swPlur(cr,'compte cramé','comptes cramés')+'</span>':'',dll?'<span class="t-ora">'+swPlur(dll,'perte max du jour atteinte','pertes max du jour atteintes')+'</span>':''].filter(Boolean).join(' · ')||(tot<0?'Tes comptes tiennent':tot>0?'Le mouvement te sert':'Rien ne bouge');
  var cpt=C.map(function(c){
    if(c.hors)return '<li class="sw-sc-c"><span class="sw-sc-n">'+swSF('briefcase')+'<b>Hors compte Minotor</b></span><span class="sw-sc-v '+swTon(c.pl)+'">'+swUsd(c.pl,true)+'</span></li>';
    var E=c.E,base=E&&E.base,av=E?Math.max(0,Math.min(1,c.avant/base)):0,ap=E?Math.max(0,Math.min(1,c.apres/base)):0,t=!E?'':c.crame?'neg':ap<.25?'neg':ap<.5?'ora':'pos';
    return '<li class="sw-sc-c'+(c.crame?' crame':'')+'"><span class="sw-sc-n">'+swLogo(c.a.propFirm,'sw-lg')+'<b>'+swE(swNom(c.k))+'</b>'
        +(c.crame?'<em class="sw-tag neg">Cramé</em>':c.dllAtteinte?'<em class="sw-tag ora">Perte max du jour</em>':E&&base&&c.apres<base*.1?'<em class="sw-tag ora">Au bord</em>':'')+'</span>'
      +'<span class="sw-sc-v '+swTon(c.pl)+'">'+swUsd(c.pl,true)+'</span>'
      +(E?'<span class="sw-sc-b" role="img" aria-label="'+swE('Drawdown restant : '+swUsd(c.avant)+' avant, '+swUsd(c.apres)+' après')+'"><i class="av" style="width:'+(av*100).toFixed(1)+'%"></i><i class="ap '+t+'" style="width:'+(ap*100).toFixed(1)+'%"></i></span>'
        +'<span class="sw-sc-d">'+swUsd(Math.max(0,c.avant))+' → <b class="'+(c.crame?'t-neg':'')+'">'+(c.crame?'cramé':swUsd(c.apres))+'</b></span>'
        :'<span class="sw-sc-d">drawdown non renseigné</span>')
      +'</li>';
  }).join('');
  var pos=R.map(function(r){
    if(!r.ok)return '';
    var I=swInst(r.p),motif=r.motif==='saute'?'stop sauté : sortie à '+swPx(r.sortie,r.p.sym)+' ('+swPts(r.glisse,r.p.sym).replace(/^[+−]/,'')+' au-delà)':r.motif==='stop'?'stop exécuté à '+swPx(r.sortie,r.p.sym):r.motif==='cible'?'cible prise à '+swPx(r.sortie,r.p.sym):'à '+swPx(r.x,r.p.sym);
    return '<li class="sw-sc-p"><span class="sw-sc-n"><b class="sw-tk">'+swE(I.court.slice(0,4))+'</b><span>'+(r.p.sens==='short'?'Short':'Long')+' · '+motif+'</span></span><span class="sw-sc-v '+swTon(r.pl)+'">'+swUsd(r.pl,true)+'</span></li>';
  }).join('');
  return tete+'<div class="sw-st-g"><div class="sw-st-l">'
      +'<div class="sw-st-m"><span>Le '+mk+' bouge de</span><b class="'+swTon(m)+'">'+swPct(m,1)+'</b><em>'+(x!=null?'il irait à '+swPx(x,mk):'')+'</em></div>'
      +'<div class="sw-st-tot"><span>Tes positions</span><b class="'+swTon(tot)+'">'+swUsd(tot,true)+'</b><em>'+verdict+'</em></div>'
      +cur+pres
    +'</div><div class="sw-st-d"><p class="sw-st-st">Tes comptes</p><ul class="sw-sc">'+cpt+'</ul><p class="sw-st-st">Tes positions</p><ul class="sw-sc">'+pos+'</ul></div></div>';
}

/* ─── 5. Les 30 prochains jours ─── */
function swCalHTML(){
  var auj=swAuj(),lun=swLundi(auj),fin=swPlus(auj,30),finS=swPlus(swLundi(fin),4);
  var E=swEvenements(lun,finS,{indices:true,cl:swTrade('CL'),gc:swTrade('GC')}),d=getUserData()||{},P=swPosM(swOuvertes(d),swMonde());
  var tete=swTete('sw-cal','calendar_today','Les 30 prochains jours','Ce que tes positions traverseront',
    '<span class="sw-cal-lg" aria-hidden="true">'+[['fed','Fed'],['infl','Inflation'],['emploi','Emploi'],['res','Résultats'],['roll','Rollover'],['opex','Échéances']].map(function(x){return '<span>'+swSF(SW_EV_SF[x[0]])+x[1]+'</span>'}).join('')+'</span>',
    'Les annonces américaines fortes (le calendrier Minotor), les décisions de la Fed, les résultats des huit poids lourds du Nasdaq, les échéances des options (OPEX) et des contrats, le rollover des indices, les jours fériés américains et les fins de mois. Heure de Paris.');
  var sem=[];for(var w=lun;w<=finS;w=swPlus(w,7))sem.push(w);
  var corps='<div class="sw-cal-g" role="grid" aria-label="Les 30 prochains jours"><div class="sw-cal-r tete" role="row">'+['Lundi','Mardi','Mercredi','Jeudi','Vendredi'].map(function(x){return '<span role="columnheader">'+x+'</span>'}).join('')+'</div>'
    +sem.map(function(w){
      return '<div class="sw-cal-r" role="row">'+[0,1,2,3,4].map(function(i){
        var iso=swPlus(w,i),ev=E.filter(function(e){return e.iso===iso}),ferme=ev.some(function(e){return e.ferme}),etat=iso<auj?' passe':iso===auj?' auj':iso>fin?' loin':'';
        var vis=ev.filter(function(e){return !e.ferme}).slice(0,3),reste=ev.length-vis.length-(ferme?1:0);
        var tip=swJourL(iso)+(ev.length?' · '+ev.map(function(e){return e.det||e.lib}).join(' ; '):' · rien de prévu');
        return '<div class="sw-cd'+etat+(ferme?' ferme':'')+'" role="gridcell" tabindex="'+(iso===auj?0:-1)+'" data-f="cd-'+iso+'" data-tip="'+swE(tip)+'">'
          +'<span class="sw-cd-n"><b>'+(+iso.slice(8,10))+'</b>'+(iso.slice(8,10)==='01'||iso===w&&w===lun?'<em>'+SW_MOIS[+iso.slice(5,7)-1]+'</em>':'')+(iso===auj?'<em class="auj">aujourd’hui</em>':'')+'</span>'
          +(ferme?'<span class="sw-ev t-ferie">'+swSF('lock')+'<b>Fermé</b></span>':'')
          +vis.map(function(e){return '<span class="sw-ev t-'+e.t+(e.fort?' fort':'')+'" data-lx="non">'+swSF(SW_EV_SF[e.t]||'calendar')+'<b>'+swE(e.lib)+'</b>'+(e.h?'<em>'+e.h+'</em>':'')+'</span>'}).join('')
          +(reste>0?'<span class="sw-ev plus">+'+reste+'</span>':'')
          +'</div>';
      }).join('')+'</div>';
    }).join('')+'</div>';
  var A=swD('agenda'),src='<p class="sw-pied">'+(A?'Calendrier Minotor':swErr('agenda')?'Calendrier complet indisponible : les grandes dates du calendrier Minotor (CPI, PPI, NFP, Fed)':'Le calendrier arrive…')+' · heure de Paris'+(P.length?' · '+swPlur(P.length,'position ouverte','positions ouvertes')+' les traverseront':'')+'</p>';
  return tete+corps+src;
}

/* ─── 6. Le marché en daily ─── */
function swMkHTML(){
  var mk=swMarche(),M=SW_MK[mk],Jj=swD('j',mk),J=swDaily(Jj,M.trim),W=swHebdo(swD('w',mk),M.trim),c=swCoursCt(mk);
  var seg='<div class="sw-seg" role="radiogroup" aria-label="Le marché">'+SW_MK_ORDRE.map(function(k){var on=k===mk;
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-sw="mk" data-mk="'+k+'" data-f="mk-'+k+'" data-tip="'+swE(SW_MK[k].n)+'">'+k+'</button>'}).join('')+'</div>';
  var tete=swTete('sw-mk','chart_bar','Le marché en daily',M.n+' · six mois de bougies daily, moyennes 20, 50 et 200 jours',seg,
    'Les bougies daily du contrat continu (Yahoo, différé d’environ 10 minutes) et ce qu’elles disent : l’ATR, la semaine, le mois, l’année, les moyennes. Des faits, jamais un conseil.');
  var sig=mk+'|'+(J?J.D.length+':'+J.der.iso+':'+J.der.c:'')+'|'+(swErr('j',mk)?'e':'');
  var faits='';
  if(J){
    var px=c?c.p:J.prix,pc=J.D.length>1?J.D[J.D.length-2].c:null,vj=pc?(px/pc-1)*100:null;
    var rg=J.sem?J.sem.h-J.sem.l:null,pW=W&&W.atr&&rg!=null?rg/W.atr*100:null;
    var ligne=function(sf,l,v,e,cls,tip){return '<li class="sw-fa"'+(tip?' data-tip="'+swE(tip)+'"':'')+'><span class="sw-tu p" aria-hidden="true">'+swSF(sf)+'</span><span class="sw-fa-l">'+l+(e?'<em>'+e+'</em>':'')+'</span><b class="sw-fa-v'+(cls?' '+cls:'')+'">'+v+'</b></li>'};
    var mm=function(s){return s?swPct((px/s-1)*100,1):'—'};
    var ord=J.sma200&&J.sma20>J.sma50&&J.sma50>J.sma200?'haussière ordonnée (20 > 50 > 200)':J.sma200&&J.sma20<J.sma50&&J.sma50<J.sma200?'baissière ordonnée (20 < 50 < 200)':'sans ordre net';
    faits='<ul class="sw-fas">'
      +ligne('chart_bar',mk+' maintenant',swPx(px,mk),vj!=null?'aujourd’hui '+swPct(vj,2):'',vj!=null?swTon(vj):'',c&&c.est?'Cours estimé en direct d’après l’indice':'Cours différé d’environ 10 minutes')
      +ligne('waveform_path_ecg','ATR 14 jours',swPts(J.atr,mk).replace(/^\+/,''),swPct(J.atr/px*100,2,false)+' du cours'+(J.atr50?' · ×'+(J.atr/J.atr50).toFixed(2).replace('.',',')+' la moyenne 50 j':''),'','L’amplitude moyenne d’une séance sur 14 jours (le vrai range, gaps compris)')
      +(J.sem?ligne('calendar','Range de la semaine',swPts(rg,mk).replace(/^\+/,''),pW!=null?Math.round(pW)+' % de l’ATR hebdo':'de '+swPx(J.sem.l,mk)+' à '+swPx(J.sem.h,mk),'','Plus haut '+swPx(J.sem.h,mk)+', plus bas '+swPx(J.sem.l,mk)+(W&&W.atr?' ; l’ATR hebdo (14 semaines) vaut '+swPts(W.atr,mk).replace(/^\+/,''):'')):'')
      +(J.semP?ligne('arrow_up_arrow_down','Semaine d’avant',swPx(J.semP.l,mk)+' – '+swPx(J.semP.h,mk),'clôture '+swPx(J.semP.c,mk),'','Le plus bas, le plus haut et la clôture de la semaine précédente : des niveaux que le marché regarde'):'')
      +(J.moisP?ligne('calendar_today','Mois d’avant',swPx(J.moisP.l,mk)+' – '+swPx(J.moisP.h,mk),'ouverture du mois '+swPx(J.mois?J.mois.o:null,mk),'','Le plus bas et le plus haut du mois précédent, et l’ouverture de ce mois'):'')
      +ligne('flag','Plus haut sur un an',swPx(J.an.h,mk),swPct((px/J.an.h-1)*100,1)+' du sommet','','Le plus haut des 52 dernières semaines ; le plus bas : '+swPx(J.an.l,mk))
      +ligne('arrow_up_right','Moyennes 20 · 50 · 200 j',mm(J.sma20)+' · '+mm(J.sma50)+' · '+mm(J.sma200),'tendance '+ord,'','L’écart du cours à ses moyennes mobiles de 20, 50 et 200 séances : '+swPx(J.sma20,mk)+', '+swPx(J.sma50,mk)+', '+(J.sma200?swPx(J.sma200,mk):'—'))
      +'</ul>';
  }
  var graphe='<div class="sw-mk-gw"><div class="sw-mk-leg" id="sw-mk-leg" aria-hidden="true"></div><div class="sw-mk-c" id="sw-mk-c" role="img" aria-label="'+swE('Les bougies daily du '+mk+' sur six mois, avec les moyennes 20, 50 et 200 jours')+'">'
    +(J?'':'<p class="sw-vide">'+(swErr('j',mk)?'Les bougies du '+mk+' ne sont pas arrivées : source indisponible.':'Les bougies du '+mk+' arrivent…')+'</p>')+'</div>'
    +'<p class="sw-mk-cl" aria-hidden="true"><span><i class="m20"></i>20 jours</span><span><i class="m50"></i>50 jours</span><span><i class="m200"></i>200 jours</span></p></div>';
  return {sig:sig,tete:tete,graphe:graphe,faits:faits,J:J,mk:mk};
}
// Le graphique garde sa place : seuls l'en-tête et les faits se redessinent tant que le marché et ses bougies ne changent pas.
function swMkPoser(el,o){
  if(typeof o==='string'){el.innerHTML=o;return}
  var cle=o.sig,a=document.activeElement,foc=a&&el.contains(a)&&a.getAttribute('data-f');
  if(!el.querySelector('.sw-mk-g')||SW.chartSig!==cle){
    SW.chartSig=cle;
    if(SW.chart){try{SW.chart.remove()}catch(_){}SW.chart=null}
    el.innerHTML='<div class="sw-mk-tete"></div><div class="sw-mk-g">'+o.graphe+'<div class="sw-mk-f"></div></div>';
    if(o.J)swGraphe(document.getElementById('sw-mk-c'),o.J,o.mk);
  }
  var t=el.querySelector('.sw-mk-tete'),f=el.querySelector('.sw-mk-f');
  if(t&&t.innerHTML!==o.tete)t.innerHTML=o.tete;
  if(f&&f.innerHTML!==o.faits)f.innerHTML=o.faits;
  if(foc){var n=el.querySelector('[data-f="'+foc+'"]');if(n&&n!==document.activeElement)n.focus({preventScroll:true})}
}
function swGraphe(hote,J,mk){
  if(!hote)return;
  var D=J.D.slice(-130),C=J.D.map(function(x){return x.c}),off=J.D.length-D.length;
  var sma=function(n){var out=[];for(var i=off;i<J.D.length;i++){if(i+1<n)continue;var s=0;for(var k=i-n+1;k<=i;k++)s+=C[k];out.push({time:J.D[i].iso,value:s/n})}return out};
  var dessiner=function(){
    if(!hote.isConnected)return;
    var LC=window.LightweightCharts;if(!LC||!LC.createChart)throw new Error('lib');
    hote.innerHTML='';
    var ch=LC.createChart(hote,{autoSize:true,
      layout:{background:{type:'solid',color:'transparent'},textColor:'rgba(235,235,245,.55)',fontFamily:"-apple-system,BlinkMacSystemFont,'SF Pro Text',Inter,'Segoe UI',sans-serif",fontSize:11,attributionLogo:false},
      grid:{vertLines:{visible:false},horzLines:{color:'rgba(255,255,255,.05)'}},
      rightPriceScale:{borderVisible:false,scaleMargins:{top:.1,bottom:.06}},
      timeScale:{borderVisible:false,rightOffset:3,fixLeftEdge:true,fixRightEdge:true,lockVisibleTimeRangeOnResize:true},
      crosshair:{mode:0,vertLine:{color:'#5A5A61',width:1,style:0,labelBackgroundColor:'#2C2C2E'},horzLine:{color:'#5A5A61',width:1,style:0,labelBackgroundColor:'#2C2C2E'}},
      handleScroll:{mouseWheel:false,pressedMouseMove:true,horzTouchDrag:false,vertTouchDrag:false},handleScale:{mouseWheel:false,pinch:true,axisPressedMouseMove:false,axisDoubleClickReset:true},
      localization:{locale:'fr-FR',priceFormatter:function(v){return swPx(v,mk).replace(/\.0+$/,'')}}});
    var bg=ch.addCandlestickSeries({upColor:'#30D158',downColor:'#FF453A',borderVisible:false,wickUpColor:'#30D158',wickDownColor:'#FF453A',priceLineVisible:false,lastValueVisible:true});
    bg.setData(D.map(function(b){return {time:b.iso,open:b.o,high:b.h,low:b.l,close:b.c}}));
    var L=[[20,'#F2F2F4',1.5],[50,'#AEAEB2',1.5],[200,'#636366',2]].map(function(x){var s=ch.addLineSeries({color:x[1],lineWidth:x[2],priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false});s.setData(sma(x[0]));return s});
    if(J.semP){[[J.semP.h,'Haut sem. préc.'],[J.semP.l,'Bas sem. préc.']].forEach(function(z){bg.createPriceLine({price:z[0],color:'#48484A',lineWidth:1,lineStyle:0,axisLabelVisible:true,title:z[1]})})}
    ch.timeScale().fitContent();
    var leg=document.getElementById('sw-mk-leg');
    var ecrire=function(b){if(!leg||!b)return;var p0=null;J.D.forEach(function(x,i){if(x.iso===b.iso&&i>0)p0=J.D[i-1].c});var v=p0?(b.c/p0-1)*100:null;
      leg.innerHTML='<time>'+swJourC(b.iso)+'</time><span>O <b>'+swPx(b.o,mk)+'</b></span><span>H <b>'+swPx(b.h,mk)+'</b></span><span>B <b>'+swPx(b.l,mk)+'</b></span><span>C <b>'+swPx(b.c,mk)+'</b></span>'+(v!=null?'<span class="'+swTon(v)+'">'+swPct(v,2)+'</span>':'')};
    ecrire(D[D.length-1]);
    ch.subscribeCrosshairMove(function(p){if(!p||!p.time){ecrire(D[D.length-1]);return}var t=typeof p.time==='string'?p.time:p.time.year+'-'+swPad(p.time.month)+'-'+swPad(p.time.day);var b=D.filter(function(x){return x.iso===t})[0];ecrire(b||D[D.length-1])});
    SW.chart=ch;
  };
  var lib=typeof sgLib==='function'?sgLib():Promise.reject(new Error('lib'));
  lib.then(dessiner).catch(function(){
    if(!hote.isConnected)return;
    hote.innerHTML=typeof apSpark==='function'?apSpark(D.map(function(b){return b.c}),{w:600,h:220,base:D[0].c,cls:'sw-mk-sp'}):'';
  });
}

/* ─── 7. Les week-ends et la saison ─── */
function swWeHTML(){
  var mk=swMarche(),M=SW_MK[mk],W=swHebdo(swD('w',mk),M.trim),d=getUserData()||{},P=swPosM(swOuvertes(d),swMonde());
  var tete=swTete('sw-we','moon','Les week-ends',W?swPlur(W.n,'week-end')+' du '+mk+' depuis '+swDateC(W.de):'Le gap du dimanche soir face à la clôture du vendredi','',
    'L’ouverture du dimanche soir face à la clôture du vendredi, semaine après semaine (bougies hebdo du contrat continu). Les lundis qui suivent une échéance trimestrielle sont écartés : la série y change de contrat et montrerait un faux gap. Une lecture du passé, jamais une prévision.');
  if(!M.trim)return tete+'<p class="sw-vide">Les gaps du week-end se lisent sur les indices (NQ, ES, YM, RTY) : les séries du pétrole et de l’or changent de contrat chaque mois.</p>';
  if(!W||W.n<20)return tete+'<p class="sw-vide">'+(swErr('w',mk)?'Les semaines du '+mk+' ne sont pas arrivées : source indisponible.':'Les semaines du '+mk+' arrivent…')+'</p>';
  var B=[],pas=.25,lim=2.5;for(var v=-lim;v<lim-1e-9;v+=pas)B.push({de:v,a:v+pas,n:0});
  W.gaps.forEach(function(g){var x=Math.max(-lim,Math.min(lim-1e-9,g.v)),i=Math.floor((x+lim)/pas);if(B[i])B[i].n++});
  var mx=Math.max.apply(null,B.map(function(b){return b.n}))||1,Wd=100/B.length;
  // Tes stops : la distance au cours, du côté qui te coûte.
  var S=[];P.forEach(function(p){var I=swInst(p),c=swCours(p);if(!c||!swNum(+p.stop)||I.c!==mk&&!(SW_CT[p.sym]&&SW_CT[p.sym].c===mk))return;var dist=(p.stop/c.p-1)*100;S.push({p:p,v:dist,I:I})});
  var x=function(v){return Math.max(0,Math.min(100,(v+lim)/(2*lim)*100))};
  var svg='<div class="sw-hi" role="img" aria-label="'+swE('Répartition des gaps du week-end du '+mk+' : la moitié sous '+swPct(W.p50,2,false)+', un sur dix au-delà de '+swPct(W.p90,2,false)+', le pire '+swPct(W.pire.v,2))+'">'
    +'<div class="sw-hi-b">'+B.map(function(b){var h=b.n/mx*100,t=b.de+pas/2;return '<i class="'+(t>0?'pos':'neg')+'" style="left:'+((b.de+lim)/(2*lim)*100+Wd*.2).toFixed(2)+'%;width:'+(Wd*.6).toFixed(2)+'%;--h:'+(b.n?Math.max(2,h):0).toFixed(1)+'%" data-tip="'+swE(swPct(b.de,2)+' à '+swPct(b.a,2)+' : '+swPlur(b.n,'week-end'))+'"></i>'}).join('')+'</div>'
    +'<i class="sw-hi-q" style="left:'+x(-W.p90).toFixed(2)+'%"></i><i class="sw-hi-q" style="left:'+x(W.p90).toFixed(2)+'%"></i>'
    +S.map(function(s){return '<span class="sw-hi-s" style="left:'+x(s.v).toFixed(2)+'%" data-tip="'+swE('Ton stop '+s.I.court+' ('+(s.p.sens==='short'?'short':'long')+') est à '+swPct(s.v,2)+' du cours : '+swPlur(W.gaps.filter(function(g){return s.v<0?g.v<=s.v:g.v>=s.v}).length,'week-end')+' sur '+W.n+' l’auraient sauté')+'"><i></i><b>'+swE(s.I.court)+'</b></span>'}).join('')
    +'<div class="sw-hi-a" aria-hidden="true"><span>−2,5 %</span><span>0</span><span>+2,5 %</span></div></div>';
  var faits='<div class="sw-ks4">'
    +'<div class="sw-k"><span>La moitié</span><b>&lt; '+swPct(W.p50,2,false)+'</b><em>un week-end ordinaire</em></div>'
    +'<div class="sw-k"><span>1 sur 10</span><b>&gt; '+swPct(W.p90,2,false)+'</b><em>dans un sens ou l’autre</em></div>'
    +'<div class="sw-k"><span>Le pire</span><b class="t-neg">'+swPct(W.pire.v,2)+'</b><em>'+swDateC(W.pire.k)+'</em></div>'
    +'<div class="sw-k"><span>Le plus fort</span><b class="t-pos">'+swPct(W.meil.v,2)+'</b><em>'+swDateC(W.meil.k)+'</em></div>'
    +'</div>';
  return tete+svg+faits;
}
function swSaisHTML(){
  var mk=swMarche(),M=SW_MK[mk],S=swSaison(swD('m',mk)),auj=swAuj(),mo=+auj.slice(5,7)-1,suiv=(mo+1)%12;
  var tete=swTete('sw-sais','sun_max','La saison',M.idxN.charAt(0).toUpperCase()+M.idxN.slice(1)+', mois par mois sur dix ans','',
    'La médiane du rendement de chaque mois de l’année et le nombre d’années en hausse, sur dix ans ('+(M.idx===M.y?'contrat continu':'indice au comptant')+'). Le mois en cours n’est pas compté. Une lecture du passé, jamais une prévision.');
  if(!S)return tete+'<p class="sw-vide">'+(swErr('m',mk)?'L’historique mensuel n’est pas arrivé : source indisponible.':'L’historique mensuel arrive…')+'</p>';
  var mx=Math.max.apply(null,S.map(function(x){return Math.abs(x.med||0)}))||1;
  var cols='<div class="sw-sa" role="list">'+S.map(function(x){
    var h=x.med==null?0:Math.abs(x.med)/mx*50,on=x.m===mo?' auj':x.m===suiv?' suiv':'';
    return '<div class="sw-sa-c'+on+'" role="listitem" tabindex="'+(x.m===mo?0:-1)+'" data-f="sa-'+x.m+'" data-tip="'+swE(SW_MOIS_L[x.m]+' : '+(x.n?'en hausse '+x.hausse+' années sur '+x.n+', médiane '+swPct(x.med,1)+', moyenne '+swPct(x.moy,1):'pas assez d’années'))+'" aria-label="'+swE(SW_MOIS_L[x.m]+' : médiane '+swPct(x.med,1)+', '+x.hausse+' années sur '+x.n+' en hausse')+'">'
      +'<span class="sw-sa-v '+(x.med==null?'':swTon(x.med))+'">'+(x.med==null?'—':swPct(x.med,1))+'</span>'
      +'<span class="sw-sa-b"><i class="'+(x.med>0?'pos':x.med<0?'neg':'nul')+'" style="'+(x.med>=0?'bottom:50%':'top:50%')+';height:'+Math.max(1.5,h).toFixed(1)+'%"></i></span>'
      +'<span class="sw-sa-m">'+SW_MOIS[x.m].replace('.','')+'</span><span class="sw-sa-h">'+x.hausse+'/'+x.n+'</span></div>';
  }).join('')+'</div>';
  var C=S[mo],N=S[suiv];
  var phrase='<p class="sw-sa-p">'+(C&&C.n?'<b>'+SW_MOIS_L[mo].charAt(0).toUpperCase()+SW_MOIS_L[mo].slice(1)+'</b> : en hausse '+C.hausse+' années sur '+C.n+' (médiane '+swPct(C.med,1)+')':'')
    +(N&&N.n?' · <b>'+SW_MOIS_L[suiv]+'</b> : '+N.hausse+' sur '+N.n+' (médiane '+swPct(N.med,1)+')':'')+'</p>';
  return tete+cols+phrase;
}

/* ─── 8. Où swinguer ─── */
function swReglesHTML(){
  // Les comptes du monde affiché (Réel ou Démo, outils/demo/) ; la nuit de chaque compte d'après sa formule dans le
  // comparateur (swNuitDe : la nuit et le week-end, la nuit seule, sinon le flat de la firme).
  var d=getUserData()||{},now=Date.now(),mo=swMonde(),S=swS(d),P=swPosM(swOuvertes(d),mo);
  var C=swComptes(d).filter(function(x){return swCptM(x.k,mo,d.accounts||{})});
  var tete=swTete('sw-regles','checkmark_shield','Où swinguer','Ce que ta firme dit de la nuit, compte par compte','',
    'D’après le comparateur de Minotor : les formules qui gardent la nuit (et le week-end), et pour les autres l’heure à laquelle la firme demande d’être à plat (heure de Paris). Une position gardée la nuit sur un tel compte enfreint sa règle. Si ta firme ou ton offre l’autorise, dis-le pour ce compte. Vérifie toujours la règle chez la firme.');
  if(!C.length)return tete+'<p class="sw-vide">'+(mo==='demo'?'Aucun compte démo actif : un compte démo s’ajoute dans Mes comptes, section Démo, aux règles d’une prop firm ou libre.'
    :'Aucun compte de prop firm actif. Une position swing se tient sur un compte qui l’autorise : un compte personnel chez un courtier, ou une offre de firme qui garde les positions la nuit.')+'</p>'+(mo==='demo'?'':swReglesCpfHTML());
  var G={};
  // Un compte démo libre (son simulateur, sans prop firm, outils/demo/) : « Compte libre », sans règle de firme.
  var libre=function(a){return typeof estDemo==='function'&&estDemo(a)&&(!a.propFirm||String(a.propFirm).trim()==='—')};
  C.forEach(function(x){var Li=libre(x.a),N=Li?{F:null}:swNuitDe(x.a),F=N.F,k=Li?'demo-libre':F&&F.id?F.id:'n:'+String(x.a.propFirm||'').toLowerCase();
    var g=G[k]||(G[k]={F:F,libre:Li,nom:Li?'Compte libre':F&&F.nom?F.nom:(x.a.propFirm||'Autre prop firm'),L:[]});x.N=N;g.L.push(x)});
  var lignes=Object.keys(G).map(function(k){
    var g=G[k],flat=swFlatTxt(g.F),pf=g.L[0].a.propFirm;
    // La firme : ce que disent les formules de ses comptes (toutes gardent la nuit, ou la nuit sans le week-end), sinon son flat.
    var tousN=g.L.every(function(x){return x.N.sw}),tousWe=tousN&&g.L.every(function(x){return x.N.sw.weekend});
    var dit=g.libre?'Ton simulateur : pas de règle de firme':tousWe?'Garde la nuit et le week-end':tousN?'Garde la nuit · à plat le vendredi à '+flat:flat?'À plat chaque soir à '+flat:'Règle de nuit inconnue';
    return '<div class="sw-rg"><div class="sw-rg-h">'+(g.libre?'<span class="sw-tu p">'+swSF('play_circle')+'</span>':swLogo(pf,'sw-lg')||'<span class="sw-tu p">'+swSF('building_2')+'</span>')+'<span class="sw-rg-t"><b>'+swE(g.nom)+'</b><em>'+swE(dit)+'</em></span>'
        +'<span class="sw-rg-n">'+swPlur(g.L.length,'compte')+'</span></div>'
      +'<ul class="sw-rg-l">'+g.L.map(function(x){
        var N=x.N,ok=!!S.overnight[x.k],pos=P.filter(function(p){return (p.comptes||[]).indexOf(x.k)>=0}),hors=pos.some(function(p){return swRegle(p,now).some(function(r){return r.k===x.k&&r.etat==='hors'})});
        var form=N.formule?N.formule+' : ':'';
        // Sa formule garde la nuit (le comparateur) : rien à régler ; sinon « Ce compte l'autorise ».
        var droite=N.sw&&N.sw.weekend?'<span class="sw-rg-sw"><span class="sw-rg-sl">'+swE(form+'nuit et week-end')+'</span></span>'
          :N.sw?'<span class="sw-rg-sw"><span class="sw-rg-sl">'+swE(form+'la nuit')+'</span></span>'
          :(flat?'<span class="sw-rg-sw"><span class="sw-rg-sl">'+(ok?'L’autorise':'Interdit la nuit')+'</span><button type="button" class="sw-sw'+(ok?' on':'')+'" role="switch" aria-checked="'+ok+'" data-sw="nuit" data-k="'+swE(x.k)+'" data-f="nuit-'+swE(x.k)+'" aria-label="'+swE('Ce compte autorise les positions gardées la nuit : '+swNom(x.k))+'"><i></i></button></span>':'');
        return '<li class="sw-rg-c'+(hors?' hors':'')+'"><span class="sw-rg-cn"><b>'+swE(swNom(x.k))+'</b><em>'+swPhase(x.a)+(pos.length?' · '+swPlur(pos.length,'position'):'')+(hors?' · <span class="t-ora">'+(N.ven?'gardée le week-end':'gardée la nuit')+'</span>':'')+'</em></span>'
          +droite+'</li>'}).join('')+'</ul></div>';
  }).join('');
  var aucune=C.every(function(x){return !x.N.sw})&&Object.keys(G).every(function(k){return swFlatTxt(G[k].F)});
  return tete+'<div class="sw-rgs">'+lignes+'</div>'+(aucune?'<p class="sw-pied">Ces firmes demandent d’être à plat chaque soir : le swing se tient sur un compte qui l’autorise (un compte personnel chez un courtier, ou une formule qui garde les positions la nuit).</p>'+swReglesCpfHTML():'');
}
// Le comparateur en mode Swing : les prop firms dont une formule garde la nuit (cpfSwingFirme), un clic pour les voir.
function swReglesCpfHTML(){
  var L=[];try{L=typeof cpfFirmes==='function'&&typeof cpfSwingFirme==='function'?cpfFirmes().filter(cpfSwingFirme):[]}catch(_){L=[]}
  if(!L.length)return '';
  // les futures par leur nom, le forex et les CFD, puis la crypto, en nombre (le comparateur Swing les montre toutes)
  var fu=L.filter(function(f){return !f.marche||f.marche==='futures'}), fx=L.filter(function(f){return f.marche==='forex'}).length, cx=L.filter(function(f){return f.marche==='crypto'}).length;
  var autres=[fx?fx+' de forex et de CFD':'',cx?cx+' de crypto':''].filter(Boolean).join(' · ');
  return '<button type="button" class="sw-rg-cpf" onclick="swVoirCpf()">'+swSF('moon')+'<span><b>Les prop firms qui gardent la nuit</b><em>'+swE(fu.map(function(f){return f.nom}).join(' · ')+(autres?(fu.length?' · ':'')+autres:''))+'</em></span>'+swSF('chevron_right')+'</button>';
}
function swVoirCpf(){if(typeof cpf!=='undefined'){cpf.vue='liste';cpf.marche=''}if(typeof switchView==='function')switchView('comparateur');window.scrollTo(0,0)}

/* ─── 9. Ton journal swing ─── */
function swJrHTML(){
  var d=getUserData()||{},mo=swMonde(),F=swPosM(swFermees(d),mo),O=swPosM(swOuvertes(d),mo),auj=swAuj();
  var tete=swTete('sw-jr','book','Ton journal swing',F.length?swPlur(F.length,'position clôturée','positions clôturées'):'Tes positions clôturées','',
    'Chaque position clôturée, de son entrée à sa sortie, et ce qu’elle a rapporté en dollars et en R (son risque de départ).');
  if(!F.length&&!O.length)return tete+'<p class="sw-vide">Ton journal se remplit quand tu clôtures une position : sa frise, sa réussite, son R moyen, sa tenue.</p>';
  var all=F.concat(O),deb=all.reduce(function(m,p){var x=String(p.date||'');return !m||x<m?x:m},''),de=swPlus(auj,-83);if(deb>de)de=deb;de=swLundi(de);
  var tot=swEcart(de,auj)+1,x=function(iso){return Math.max(0,Math.min(100,swEcart(de,iso)/tot*100))};
  var vus=all.filter(function(p){return (p.ferme?String(p.ferme.date):auj)>=de}).sort(function(a,b){return String(a.date).localeCompare(String(b.date))}).slice(-14);
  var plR=function(p){var r=swR0(p);return r?(+p.ferme.prix-p.entree)*swDir(p)/r:null};
  var frise='<div class="sw-gt" role="list" aria-label="La frise de tes positions">'
    +'<div class="sw-gt-ax" aria-hidden="true">'+(function(){var o='';for(var w=de;w<=auj;w=swPlus(w,14))o+='<span style="left:'+x(w).toFixed(2)+'%">'+swDateC(w)+'</span>';return o})()+'</div>'
    +vus.map(function(p){
      var I=swInst(p),a=x(String(p.date)),b=x(p.ferme?String(p.ferme.date):auj),pl=p.ferme?swPL1(p,+p.ferme.prix)*swNbM(p,mo):null,R=p.ferme?plR(p):null;
      var tip=I.court+' '+(p.sens==='short'?'short':'long')+' · '+swJourC(String(p.date))+(p.ferme?' → '+swJourC(String(p.ferme.date))+' · '+swUsd(pl,true)+(R!=null?' ('+(R>0?'+':'')+R.toFixed(1).replace('.',',')+' R)':''):' · ouverte');
      return '<div class="sw-gt-r" role="listitem" data-tip="'+swE(tip)+'"><span class="sw-gt-n"><b>'+swE(I.court)+'</b><em>'+(p.sens==='short'?'Short':'Long')+'</em></span>'
        +'<span class="sw-gt-t"><i class="'+(pl==null?'ouv':pl>0?'pos':pl<0?'neg':'nul')+'" style="left:'+a.toFixed(2)+'%;width:'+Math.max(1.2,b-a).toFixed(2)+'%"></i></span>'
        +'<span class="sw-gt-v '+(pl==null?'t-vide':swTon(pl))+'">'+(pl==null?'ouverte':swUsd(pl,true))+'</span></div>';
    }).join('')+'</div>';
  if(!F.length)return tete+frise;
  var pls=F.map(function(p){return swPL1(p,+p.ferme.prix)*swNbM(p,mo)}),Rs=F.map(plR).filter(swNum),g=pls.filter(function(v){return v>0}).length;
  var ten=F.map(function(p){var a=swOuvMs(p),m=/^(\d{1,2}):(\d{2})/.exec(String(p.ferme.heure||''));var b=swTzMs(String(p.ferme.date),m?(+m[1])*60+(+m[2]):17*60,'Europe/Paris');return a?(b-a)/864e5:null}).filter(swNum);
  var tot$=pls.reduce(function(s,v){return s+v},0),mR=swMoy(Rs);
  var ks='<div class="sw-ks4">'
    +'<div class="sw-k"><span>Réussite</span><b>'+Math.round(g/F.length*100)+' %</b><em>'+g+' sur '+F.length+'</em></div>'
    +'<div class="sw-k"><span>R moyen</span><b class="'+(mR==null?'':swTon(mR))+'">'+(mR==null?'—':(mR>0?'+':mR<0?'−':'')+Math.abs(mR).toFixed(2).replace('.',',')+' R')+'</b><em>par position</em></div>'
    +'<div class="sw-k"><span>Au total</span><b class="'+swTon(tot$)+'">'+swUsd(tot$,true)+'</b><em>'+swUsd(tot$/F.length,true)+' par position</em></div>'
    +'<div class="sw-k"><span>Tenue moyenne</span><b>'+(ten.length?swMoy(ten).toFixed(1).replace('.',',')+' j':'—')+'</b><em>de l’entrée à la sortie</em></div>'
    +'</div>';
  var tout=SW.ui.jrTout,L=tout?F:F.slice(0,6);
  var liste='<ul class="sw-jl">'+L.map(function(p){
    var I=swInst(p),pl=swPL1(p,+p.ferme.prix)*swNbM(p,mo),R=plR(p);
    return '<li><span class="ap-date sw-jd" aria-hidden="true"><b>'+SW_JOURS[swWd(String(p.ferme.date))].replace('.','')+'</b><i>'+(+String(p.ferme.date).slice(8,10))+'</i><em>'+SW_MOIS[+String(p.ferme.date).slice(5,7)-1]+'</em></span>'
      +'<span class="sw-jl-t"><b>'+swE(I.court)+' · '+(p.sens==='short'?'Short':'Long')+'</b><em>'+swPx(+p.entree,p.sym)+' → '+swPx(+p.ferme.prix,p.sym)+(p.ferme.motif?' · '+swE(SW_MOTIFS[p.ferme.motif]||p.ferme.motif):'')+'</em></span>'
      +'<span class="sw-jl-v"><b class="'+swTon(pl)+'">'+swUsd(pl,true)+'</b><em>'+(R!=null?(R>0?'+':R<0?'−':'')+Math.abs(R).toFixed(1).replace('.',',')+' R':'')+'</em></span>'
      +'<button type="button" class="sw-rond" data-sw="jr-menu" data-id="'+swE(p.id)+'" data-f="jm-'+swE(p.id)+'" aria-label="Plus d’actions sur cette position clôturée" aria-haspopup="menu">'+swSF('ellipsis')+'</button></li>';
  }).join('')+'</ul>'+(F.length>6?'<button type="button" class="sw-lien" data-sw="jr-tout" data-f="jr-tout" aria-expanded="'+!!tout+'">'+(tout?'Réduire':'Voir les '+F.length+' positions')+'</button>':'');
  return tete+frise+ks+liste;
}
var SW_MOTIFS={cible:'cible atteinte',stop:'stop touché',invalid:'thèse invalidée',main:'à la main'};

/* ══════════ 12. Les gestes ══════════ */
function swLier(h){
  h.addEventListener('click',function(e){
    var b=e.target.closest('[data-sw]');if(!b||!h.contains(b)||b.disabled)return;
    var a=b.getAttribute('data-sw');
    if(a==='pos-ouvrir'){if(typeof swPosOuvrir==='function')swPosOuvrir()}
    else if(a==='pos-fermer'){if(typeof swPosFermer==='function')swPosFermer(b.getAttribute('data-id'))}
    else if(a==='pos-stop'){if(typeof swPosStop==='function')swPosStop(b.getAttribute('data-id'))}
    else if(a==='pos-menu'){if(typeof swPosMenu==='function')swPosMenu(b,b.getAttribute('data-id'))}
    else if(a==='jr-menu'){if(typeof swPosMenu==='function')swPosMenu(b,b.getAttribute('data-id'),true)}
    else if(a==='aller')swAller(b.getAttribute('data-b'));
    else if(a==='forme')swForme(+b.getAttribute('data-n'));
    else if(a==='plan-poser')swPlanPoser();
    else if(a==='mk')swChoisirMarche(b.getAttribute('data-mk'));
    else if(a==='sc-mode'){SW.ui.scMode=b.getAttribute('data-m');swBloc('sw-stress')}
    else if(a==='sc-preset'){SW.ui.sc=+b.getAttribute('data-v');swBloc('sw-stress')}
    else if(a==='nuit')swNuit(b.getAttribute('data-k'));
    else if(a==='jr-tout'){SW.ui.jrTout=!SW.ui.jrTout;swBloc('sw-jr')}
  });
  h.addEventListener('keydown',function(e){
    var t=e.target;
    // Les groupes de boutons radio : ← → Début Fin.
    var rg=t.closest&&t.closest('[role="radiogroup"]');
    if(rg&&!rg.classList.contains('jd-monde')&&t.getAttribute('role')==='radio'&&/^(ArrowLeft|ArrowRight|ArrowUp|ArrowDown|Home|End)$/.test(e.key)){
      var L=[].slice.call(rg.querySelectorAll('[role="radio"]')),i=L.indexOf(t),j=e.key==='Home'?0:e.key==='End'?L.length-1:/Right|Down/.test(e.key)?Math.min(L.length-1,i+1):Math.max(0,i-1);
      e.preventDefault();if(j!==i){L[j].focus();L[j].click()}
      return;
    }
    if(t.classList&&t.classList.contains('sw-sl'))return swCurseurTouche(e,t);
    // La grille des 30 jours : les flèches d'un jour à l'autre.
    if(t.classList&&t.classList.contains('sw-cd')&&/^Arrow/.test(e.key)){
      var C=[].slice.call(h.querySelectorAll('.sw-cd')),k=C.indexOf(t),n=e.key==='ArrowRight'?k+1:e.key==='ArrowLeft'?k-1:e.key==='ArrowDown'?k+5:k-5;
      if(C[n]){e.preventDefault();t.tabIndex=-1;C[n].tabIndex=0;C[n].focus()}
    }
  });
  h.addEventListener('pointerdown',function(e){
    var s=e.target.closest('.sw-sl');if(!s)return;
    e.preventDefault();s.focus({preventScroll:true});
    var poser=function(ev){var r=s.querySelector('.sw-sl-t').getBoundingClientRect(),k=Math.max(0,Math.min(1,(ev.clientX-r.left)/r.width));swCurseur(Math.round((k*20-10)*10)/10)};
    poser(e);
    var bouge=function(ev){poser(ev)},fin=function(){document.removeEventListener('pointermove',bouge);document.removeEventListener('pointerup',fin);document.removeEventListener('pointercancel',fin)};
    document.addEventListener('pointermove',bouge);document.addEventListener('pointerup',fin);document.addEventListener('pointercancel',fin);
  });
}
function swCurseur(v){
  v=Math.max(-10,Math.min(10,Math.round(v*100)/100));
  if(SW.ui.sc===v)return;
  SW.ui.sc=v;swBloc('sw-stress');
}
function swCurseurTouche(e,s){
  var v=+s.getAttribute('aria-valuenow')||0,p=e.shiftKey?1:.1,n=null;
  if(e.key==='ArrowRight'||e.key==='ArrowUp')n=v+p;else if(e.key==='ArrowLeft'||e.key==='ArrowDown')n=v-p;
  else if(e.key==='PageUp')n=v+1;else if(e.key==='PageDown')n=v-1;else if(e.key==='Home')n=-10;else if(e.key==='End')n=10;
  if(n==null)return;
  e.preventDefault();swCurseur(Math.round(n*10)/10);
}
function swChoisirMarche(mk){
  if(!SW_MK[mk]||SW.ui.mk===mk)return;
  SW.ui.mk=mk;
  swCharger('j',mk);swCharger('w',mk);swCharger('m',mk);
  swMaj(['mk']);swMaj(['j','w','m']);
}
// Une destination du cockpit (le menu « Ma semaine », la palette) : l'accueil en mode Swing, puis le bloc.
function swAller(b){
  var id={plan:'sw-plan',pos:'sw-pos',stress:'sw-stress',cal:'sw-cal',mk:'sw-mk',we:'sw-we',regles:'sw-regles',jr:'sw-jr'}[b]||'sw-salle';
  var go=function(){
    var el=document.getElementById(id);if(!el)return;
    var y=el.getBoundingClientRect().top+window.scrollY-110;
    window.scrollTo({top:Math.max(0,y),behavior:swCalme()?'auto':'smooth'});
    el.classList.remove('sw-eclaire');void el.offsetWidth;el.classList.add('sw-eclaire');setTimeout(function(){el.classList.remove('sw-eclaire')},1600);
    var t=el.querySelector('h2');if(t){t.setAttribute('tabindex','-1');t.focus({preventScroll:true})}
  };
  if(typeof jdMode==='function'&&jdMode()!=='swing'){if(typeof jdModeChoisir==='function')jdModeChoisir('swing',{sans:1})}
  if(typeof currentView!=='undefined'&&currentView!=='home'){switchView('home');setTimeout(go,120)}
  else setTimeout(go,30);
}
// Ta forme de la semaine : elle passe avant le feu (data.swing.plans[semaine].forme).
function swForme(n){
  if(!(n===0||n===1||n===2))return;
  var k=swCleSem(swAuj());
  swEcrire(function(S){var p=S.plans[k]||(S.plans[k]={});p.forme=n;p.maj=Date.now()});
  swMaj(['forme']);
}
// Poser le plan : le feu et ses voyants gardés pour la semaine ; la règle « Plan de la semaine posé » de la Discipline cochée.
function swPlanPoser(){
  var now=Date.now(),L=swLectures(now,swMonde()),k=swCleSem(swAuj()),pl=swPlan()||{},F=swFeu(L,swNum(pl.forme)?pl.forme:null);
  if(!F.feu)return;
  var coche=0;
  swEcrire(function(S,d){
    var p=S.plans[k]||(S.plans[k]={});
    p.feu=F.feu;p.s=Math.round(F.s*10)/10;p.posee=swHM(now);p.jour=swAuj();p.lect={};
    L.forEach(function(x){p.lect[x.id]=x.niv==null?-1:x.niv});
    coche=swCocherDiscipline(swAuj());
  });
  swMaj(['forme']);
  if(typeof jdAlerte==='function'&&coche)jdAlerte({titre:'Plan posé',texte:'Ton feu de la semaine est gardé, et la règle « Plan de la semaine posé » de ta Discipline est cochée.',type:'ok'});
}
function swCocherDiscipline(k){
  if(typeof riskItems!=='function'||typeof riskDay!=='function')return 0;
  var norm=function(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()};
  var it=riskItems(k).filter(function(x){return norm(x.label).indexOf('plan de la semaine')>=0});
  if(!it.length)return 0;
  var d=riskDay(k);d.checks=d.checks||{};
  it.forEach(function(x){d.checks[x.key]=true});
  var tous=riskItems(k),fait=tous.filter(function(x){return d.checks[x.key]}).length;
  if(tous.length&&typeof dscVerdictAuto==='function'){d.verdict=dscVerdictAuto(Math.round(fait/tous.length*100));d.vAuto=true}
  return it.length;
}
// « Ce compte autorise la nuit » : la règle de la firme ne le signale plus.
function swNuit(k){
  swEcrire(function(S){if(S.overnight[k])delete S.overnight[k];else S.overnight[k]=true});
  swMaj(['pos']);
}
// Le comparateur lu (les heures de flat des firmes) : les blocs qui en dépendent se redessinent.
document.addEventListener('jd-cpf-charge',function(){if(swActif())swMaj(['cpf'])});
