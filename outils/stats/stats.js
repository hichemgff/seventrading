/* ─── Les statistiques : « le cockpit », en salle de contrôle (choix de l'utilisateur : « comme les autres ») ───
   Un seul hôte, #st2, dessiné par st2Rendre (appelé par renderStats) :
     0. La barre de pilotage (collante) : la période, « Un mois », le sommaire à pastille glissante.
     1. Le pupitre (#st2-verdict.st2-salle) : le mot géant de la période, le sol, le halo qui suit la
        souris ; le net qui compte, la phrase qui le juge face à la période jumelle ; la courbe du cumul
        (la jumelle en fantôme) et le code-barres des journées ; cinq instruments à filets.
     2 à 10. Des plaques de verre (st2SecHTML) : liseré du haut, titre à icône, mot géant en contour ;
        elles paraissent au défilement et leur contenu s'anime alors (barres, anneaux, chiffres).
        Coach, courbe, edge, semaine, horaires, manière, profil, trades, comptes.
   La période pilote toute la page et se compare toujours à sa jumelle
   (les 30 jours d'avant, le mois d'avant à la même date…).
   Les montants d'argent se lisent sur toutes les copies des trades (D.Tc) ;
   les comportements sur les décisions (D.T) : une copie par groupe linké.
   Couleurs : le vert pâle (#4BE08A) seulement pour les chiffres et le texte ; les éléments (anneaux,
   barres, traits, points) au vert profond du certificat ; le rouge des pertes ; l'orange du zéro ;
   jamais de blanc en accent, pas d'or plein (un seul repère d'or : la meilleure colonne).
   Rien n'est prédit : aucun Monte Carlo, aucune chance de passer. */

var ST2_TIPS=[];
function st2Tip(html){ST2_TIPS.push(html);return ' data-st="'+(ST2_TIPS.length-1)+'"'}

/* ─── L'état d'affichage, gardé dans localStorage['jd-st2'] ─── */
var ST2={per:'',pas:'cumul',edge:'',horl:'15',firmes:0,cts:0};
var ST2_LU=false;
(function(){
  try{
    var s=localStorage.getItem('jd-st2');
    if(s){var o=JSON.parse(s);if(o&&typeof o==='object'){Object.keys(ST2).forEach(function(k){if(o[k]!=null)ST2[k]=o[k]});ST2_LU=true}}
  }catch(e){}
  if(!ST2_LU){
    // Premier passage : le mois qu'on regardait sur l'ancienne page, s'il y en avait un.
    try{var m=localStorage.getItem('jd-stats-mois')||'';if(/^\d{4}-\d{2}$/.test(m))ST2.per=m}catch(e){}
  }
})();
function st2Garder(){
  ST2_LU=true;
  try{localStorage.setItem('jd-st2',JSON.stringify({per:ST2.per,pas:ST2.pas,edge:ST2.edge,horl:ST2.horl,firmes:ST2.firmes,cts:ST2.cts}))}catch(e){}
}
function st2Calme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function st2Mobile(){return !!(window.matchMedia&&matchMedia('(max-width:640px)').matches)}

/* ─── Les formats ─── */
function st2Nb(v,d){return Number(v).toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d}).replace(/^[-\u2212]/,'−')}
function st2Pct(v){return v==null||!isFinite(v)?'—':Math.round(v)+' %'}
/* Un montant de phrase ou de tuile : au dollar près dès 100 $, les centimes en dessous
   (a2M, lui, garde les centimes jusqu'à 1 000 $). */
function st2R(v){v=Number(v)||0;return Math.abs(v)>=99.995?Math.round(v):Math.round(v*100)/100}
function st2M(v,signe){return a2M(st2R(v),signe)}
/* Une durée en typographie française : « 4 min 53 s », « 45 s », « 1 h 05 min ». */
function st2Duree(sec){
  var s=Math.max(0,Math.round(Number(sec)||0)), n='\u00a0';
  if(s<60)return s+n+'s';
  var m=Math.floor(s/60), r=s%60;
  if(m<60)return m+n+'min'+(r?' '+r+n+'s':'');
  var h=Math.floor(m/60), mm=m%60;
  return h+n+'h'+(mm?' '+String(mm).padStart(2,'0')+n+'min':'');
}
function st2X(v){if(v===Infinity)return '×∞';if(v==null||!isFinite(v))return '—';return '×'+st2Nb(v,v<10?2:1)}
function st2Pf(v){if(v===Infinity)return '∞';if(v==null||!isFinite(v))return '—';return st2Nb(v,2)}
function st2H(sec){sec=((Math.round(sec)%86400)+86400)%86400;return String(Math.floor(sec/3600)).padStart(2,'0')+':'+String(Math.floor(sec%3600/60)).padStart(2,'0')}
function st2Dec(iso,n){var p=String(iso).slice(0,10).split('-');return new Date(Date.UTC(+p[0],+p[1]-1,+p[2]+n)).toISOString().slice(0,10)}
function st2Num(iso){var p=String(iso).slice(0,10).split('-');return Date.UTC(+p[0],+p[1]-1,+p[2])/864e5}
function st2Cap(s){s=String(s||'');return s.charAt(0).toUpperCase()+s.slice(1)}
function st2Med(l){if(!l.length)return null;var s=l.slice().sort(function(a,b){return a-b}),m=Math.floor(s.length/2);return s.length%2?s[m]:(s[m-1]+s[m])/2}
function st2Sum(l,f){var s=0;for(var i=0;i<l.length;i++)s+=f?f(l[i]):l[i];return s}
function st2Jj(d){return d.getDate()===1?'1er':String(d.getDate())}
function st2JourCourt(iso){var d=new Date(String(iso).slice(0,10)+'T12:00:00');return isNaN(d)?'':st2Jj(d)+' '+A2_MOIS[d.getMonth()]}
/* Comme a2Jour (avec l'année), mais « le 1er oct. ». */
function st2Jour(iso){var d=new Date(String(iso).slice(0,10)+'T12:00:00');return isNaN(d)?'':st2Jj(d)+' '+A2_MOIS[d.getMonth()]+' '+d.getFullYear()}
var ST2_JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
var ST2_ICO={
  cal:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  pile:'<path d="M4 8l8-4 8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/>',
  trade:'<path d="M4 17l5-5 4 4 7-8"/><path d="M15 8h5v5"/>',
  lien:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  horloge:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  courbe:'<path d="M3 17l5-6 4 3 8-9"/><path d="M3 21h18"/>',
  bilan:'<path d="M4.6 16.6a7.6 7.6 0 1114.8 0"/><path d="M12 16.6l3.4-4.8"/><circle cx="12" cy="16.6" r="1.2"/><path d="M7.3 12.3l-.9-.5M12 8.9V7.9M16.7 12.3l.9-.5"/>',
  coach:'<path d="M5.5 18.5v-10A2.5 2.5 0 018 6h8a2.5 2.5 0 012.5 2.5v6A2.5 2.5 0 0116 17H9z"/><path d="M9 10.3h6M9 13.1h3.6"/>',
  maniere:'<path d="M4.5 7h9.2M18.3 7h1.2M4.5 12h2.7M11.3 12h8.2M4.5 17h10M18.6 17h.9"/><circle cx="16" cy="7" r="2.1"/><circle cx="9.2" cy="12" r="2.1"/><circle cx="16.6" cy="17" r="2.1"/>',
  cascade:'<rect x="3.5" y="5" width="4.6" height="6.2" rx="1.2"/><rect x="9.7" y="9.2" width="4.6" height="5" rx="1.2"/><rect x="15.9" y="13" width="4.6" height="6.2" rx="1.2"/>',
  fuite:'<path d="M4.5 7.5l5.5 5.5 3-3 6 6"/><path d="M19 11.5V16h-4.5"/>',
  force:'<path d="M4.5 16.5l5.5-5.5 3 3 6-6"/><path d="M14.5 8H19v4.5"/>',
  faire:'<rect x="5" y="3.5" width="14" height="17" rx="2.6"/><path d="M8.8 9.4l1.7 1.7 3.6-3.6M8.8 15h6.4"/>',
  piste:'<path d="M9.2 17.6h5.6M10.2 20.6h3.6"/><path d="M12 3.4a5.8 5.8 0 00-3.4 10.5c.6.5 1 1.2 1 2v1.7h4.8v-1.7c0-.8.4-1.5 1-2A5.8 5.8 0 0012 3.4z"/>',
  recul:'<path d="M3.5 6.5h3l4.5 7 3-3.5 3.8 6.5h2.7"/>',
  balance:'<path d="M12 4.5v15M7.5 19.5h9M5 8h14"/><path d="M5 8l-2.3 5.2a2.4 2.4 0 004.6 0zM19 8l-2.3 5.2a2.4 2.4 0 004.6 0z"/>'
};
function st2Ico(n){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(ST2_ICO[n]||A2_ICO[n]||'')+'</svg>'}
function st2Pts(v){return (v<0?'−':'+')+st2Nb(Math.abs(v),1)}
function st2Sgn(v){return v>0?'st2-up':v<0?'st2-dn':''}
/* Un nom de compte lisible, jamais l'identifiant interne. */
function st2Nom(data,k){var A=(data&&data.accounts)||{};if(A[k]&&typeof nomCompte==='function')return nomCompte(A[k]);return String(k||'')}

/* ─── 2.1 La période ─── */
function st2Bornes(code){
  var auj=typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10);
  var Y=+auj.slice(0,4), M=+auj.slice(5,7), Dq=+auj.slice(8,10);
  var finMois=function(y,m){return new Date(Date.UTC(y,m,0)).getUTCDate()};
  var iso=function(y,m,d){return y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0')};
  // Les formes déjà accordées : « sur les 30 derniers jours », « en octobre 2026 »,
  // « aux 30 jours d'avant », « d'octobre »… Jamais « sur depuis le début » ni « à les ».
  var de_=function(m){return (/^[aeiouyàâéèêîôû]/i.test(m)?'d’':'de ')+m};
  var B;
  if(code==='tout')B={code:'tout',de:null,a:null,lib:'depuis le début',titre:'depuis le début',court:'Depuis le début',coeur:'Depuis le début',
    sur:'sur toute ton histoire',dela:'de toute ton histoire',pl:false,prec:null};
  else if(code==='mois'){
    var pm=M===1?12:M-1, py=M===1?Y-1:Y;
    B={code:code,de:iso(Y,M,1),a:auj,lib:A2_MOIS_L[M-1]+' (au '+Dq+')',titre:'ce mois',court:'Ce mois',coeur:'Ce mois',
      sur:'en '+A2_MOIS_L[M-1]+' (au '+Dq+')',dela:de_(A2_MOIS_L[M-1])+' (au '+Dq+')',pl:false,
      prec:{de:iso(py,pm,1),a:iso(py,pm,Math.min(Dq,finMois(py,pm))),lib:A2_MOIS_L[pm-1]+' à la même date',aux:'à '+A2_MOIS_L[pm-1]+' à la même date'}};
  }
  else if(code==='3m')B={code:code,de:st2Dec(auj,-89),a:auj,lib:'les 3 derniers mois',titre:'3 derniers mois',court:'3 mois',coeur:'3 mois',
    sur:'sur les 3 derniers mois',dela:'des 3 derniers mois',pl:true,
    prec:{de:st2Dec(auj,-179),a:st2Dec(auj,-90),lib:'les 3 mois d’avant',aux:'aux 3 mois d’avant'}};
  else if(code==='an'){
    var q=auj.slice(5)==='02-29'?'02-28':auj.slice(5);
    B={code:code,de:Y+'-01-01',a:auj,lib:String(Y),titre:'cette année',court:'Cette année',coeur:String(Y),
      sur:'en '+Y,dela:'de '+Y,pl:false,
      prec:{de:(Y-1)+'-01-01',a:(Y-1)+'-'+q,lib:(Y-1)+' à la même date',aux:'à '+(Y-1)+' à la même date'}};
  }
  else if(/^\d{4}-\d{2}$/.test(String(code))){
    var y=+code.slice(0,4), m=+code.slice(5,7), fin=iso(y,m,finMois(y,m));
    var y0=m===1?y-1:y, m0=m===1?12:m-1, ml=A2_MOIS_L[m-1]+' '+y, ml0=A2_MOIS_L[m0-1]+' '+y0;
    // Le mois en cours se compare au mois d'avant à la même date, comme « Ce mois ».
    var enCours=fin>auj;
    B={code:code,de:iso(y,m,1),a:enCours?auj:fin,lib:ml,titre:ml,court:A2_MOIS[m-1]+' '+y,coeur:A2_MOIS[m-1]+' '+y,
      sur:'en '+ml,dela:de_(ml),pl:false,
      prec:enCours?{de:iso(y0,m0,1),a:iso(y0,m0,Math.min(Dq,finMois(y0,m0))),lib:A2_MOIS_L[m0-1]+' à la même date',aux:'à '+A2_MOIS_L[m0-1]+' à la même date'}
        :{de:iso(y0,m0,1),a:iso(y0,m0,finMois(y0,m0)),lib:ml0,aux:'à '+ml0}};
  }
  else B={code:'30j',de:st2Dec(auj,-29),a:auj,lib:'les 30 derniers jours',titre:'30 derniers jours',court:'30 jours',coeur:'30 jours',
    sur:'sur les 30 derniers jours',dela:'des 30 derniers jours',pl:true,
    prec:{de:st2Dec(auj,-59),a:st2Dec(auj,-30),lib:'les 30 jours d’avant',aux:'aux 30 jours d’avant'}};
  return B;
}
/* La période en vigueur. Sans choix enregistré : 30 jours, ou toute l'histoire
   si rien n'est tombé dans les 30 derniers jours alors qu'il y a des séances ailleurs. */
function st2PerEff(Sall){
  if(ST2.per)return ST2.per;
  try{
    var S=Sall||statsCalc(), auj=todayISO(), de=st2Dec(auj,-29);
    var isos=Object.keys(S.parJour||{}).filter(function(k){return k<=auj});
    if(isos.length&&!isos.some(function(k){return k>=de}))return 'tout';
  }catch(e){}
  return '30j';
}

/* ─── 2.4 L'heure de Paris ───
   Le décalage entre le fuseau du relevé et Paris ne change qu'aux passages à
   l'heure d'été. On le lit une fois par semaine (deux appels Intl à chaque
   bout) ; une semaine qui contient un passage se lit heure par heure.
   Jamais d'Intl par trade : le cache ST2_OFF est gardé d'un rendu à l'autre. */
var ST2_OFF={};
function st2Ecart(tz,date,hms){var u=sgUtc(date,hms,tz);return sgDecalage(u*1000,'Europe/Paris')-sgDecalage(u*1000,tz)}
function st2Paris(date,hms){
  var tz=typeof sgFuseau==='function'?sgFuseau():'Europe/Paris', s=coachSec(hms);
  if(tz==='Europe/Paris'||!date)return {s:s,d:date};
  var n=st2Num(date), lun=st2Dec(date,-((new Date(n*864e5).getUTCDay()+6)%7)), cw=tz+'|'+lun, delta=ST2_OFF[cw];
  if(delta==null){
    var a=st2Ecart(tz,lun,'00:00:00'), b=st2Ecart(tz,st2Dec(lun,6),'23:59:00');
    delta=ST2_OFF[cw]=a===b?a:'x';
  }
  if(delta==='x'){
    var hh=String(Math.floor(s/3600)).padStart(2,'0'), ch=tz+'|'+date+'|'+hh;
    delta=ST2_OFF[ch];
    if(delta==null)delta=ST2_OFF[ch]=st2Ecart(tz,date,hh+':00:00');
  }
  var r=s+delta, d=date;
  if(r>=86400){r-=86400;d=st2Dec(date,1)}
  else if(r<0){r+=86400;d=st2Dec(date,-1)}
  return {s:r,d:d};
}

/* ─── 2.3 Les trades : toutes les copies, et les décisions ───
   Un CSV importé depuis la page d'un groupe linké est copié, avec les mêmes
   identifiants, dans chaque compte du groupe : c'est une seule décision.
   Des comptes non linkés ne sont jamais réunis. */
function st2Trades(data){
  var A=data.accounts||{}, liens=typeof lkListe==='function'?lkListe(data):[];
  var cle=[], nT=0;
  Object.keys(A).forEach(function(k){var a=A[k];if(!a)return;['challenge','funded'].forEach(function(ph){
    var tv=a[ph]&&a[ph].tv, L=tv&&tv.trades;if(!L||!L.length)return;
    // L'empreinte du carnet : un trade remplacé, des frais corrigés, un compte
    // renommé changent la clé (saveUserData vide aussi la mémoire, voir index.html).
    var em=0;for(var i=0;i<L.length;i++){var t=L[i];if(!t)continue;em=(em*31+(Number(t.brut)||0)*100+(Number(t.qty)||0)*7+(Number(t.sec)||0)+String(t.id||'').length+String(t.date||'').charCodeAt(9)+String(t.t0||'').charCodeAt(7))%2147483647}
    nT+=L.length;cle.push(k+':'+ph+':'+L.length+':'+(L[0]&&L[0].id||'')+':'+(L[L.length-1]&&L[L.length-1].id||'')+':'+em+':'+(tv.frais||'')+':'+JSON.stringify(tv.fraisJour||{})+':'+(a.propFirm||'')+':'+(a.phase||'')+(a.live?'L':'')+':'+st2Nom(data,k));
  })});
  var memo=nT+'|'+(data.tvFuseau||'')+'|'+cle.join(',')+'|'+JSON.stringify(liens.map(function(g){return g.comptes}));
  if(window._st2T&&window._st2T.cle===memo)return window._st2T.tous;
  var G={};liens.forEach(function(g){g.comptes.forEach(function(k){G[k]=g.id})});
  var Tc=[], T=[], vus={};
  Object.keys(A).forEach(function(k){
    var acc=A[k];if(!acc)return;
    var ph0=typeof dscPhaseDe==='function'?dscPhaseDe(acc):(acc.phase||'challenge'), nom=st2Nom(data,k);
    ['challenge','funded'].forEach(function(ph){
      var pd=acc[ph], L=pd&&pd.tv&&pd.tv.trades;
      if(!L||!L.length)return;
      var taux=tvTauxFn(pd,acc);
      L.forEach(function(t){
        if(!t||!t.date)return;
        var tx=taux(t), net=tvNet(t,tx), frais=tvFrais(t,tx), P=st2Paris(t.date,t.t0);
        var c=Object.assign({},t,{taux:tx,net:net,frais:frais,cle:k,ph:ph0,nom:nom,firme:acc.propFirm||'',rac:sgRacine(t.sym),
          s0:coachSec(t.t0),s1:coachSec(t.t1),pSec:P.s,pDate:P.d});
        Tc.push(c);
        var dk=(G[k]||k)+'|'+(t.id||[t.date,t.t0,t.t1,c.rac,t.sens,t.ent,t.sor,t.qty].join('|'));
        var dec=vus[dk];
        // La première copie est la décision elle-même (pas de seconde copie d'objet).
        if(dec){dec.copies++;dec.netTot+=net}
        else{c.copies=1;c.netTot=net;vus[dk]=c;T.push(c)}
      });
    });
  });
  var tous={Tc:tvTrier(Tc),T:tvTrier(T)};
  window._st2T={cle:memo,tous:tous};
  return tous;
}

/* ─── 2.2 Les journées : tous comptes additionnés à une date ─── */
function st2Journees(S,T,auj){
  if(!S)return [];
  var nT={};(T||[]).forEach(function(t){nT[t.date]=(nT[t.date]||0)+1});
  return Object.keys(S.parJour||{}).filter(function(iso){return iso<=auj}).sort().map(function(iso){
    var J=S.parJour[iso];return {iso:iso,v:J.net,n:Object.keys(J.cpt||{}).length||1,t:nT[iso]||0};
  });
}

/* ─── 2.5 L'edge d'une suite de valeurs (chronologique) ─── */
function st2Edge(vals){
  var n=vals.length, g=0, p=0, SG=0, SP=0, net=0, pic=0, cum=0, dd=0, sG=0, sP=0, serieG=0, serieP=0, best=null, pire=null;
  vals.forEach(function(v){
    net+=v;cum+=v;if(cum>pic)pic=cum;if(pic-cum>dd)dd=pic-cum;
    if(v>0){g++;SG+=v;sG++;sP=0}else if(v<0){p++;SP-=v;sP++;sG=0}else{sG=0;sP=0}
    if(sG>serieG)serieG=sG;if(sP>serieP)serieP=sP;
    if(best===null||v>best)best=v;if(pire===null||v<pire)pire=v;
  });
  var serieCours=0;
  for(var i=n-1;i>=0;i--){var v=vals[i];if(v>0&&serieCours>=0)serieCours++;else if(v<0&&serieCours<=0)serieCours--;else break}
  var moyG=g?SG/g:0, moyP=p?SP/p:0;
  var ratio=(g&&p)?moyG/moyP:(g?Infinity:null);
  var taux=n?g/n*100:null;
  var seuil=ratio!=null&&isFinite(ratio)?100/(1+ratio):(ratio===Infinity?0:null);
  var tri=vals.filter(function(v){return v>0}).sort(function(a,b){return b-a});
  var top3=SG>0?st2Sum(tri.slice(0,3))/SG*100:null, c80=0, n80=0;
  while(SG>0&&n80<tri.length&&c80<SG*0.8){c80+=tri[n80];n80++}
  return {n:n,g:g,p:p,SG:SG,SP:SP,net:net,taux:taux,
    pf:SP>0?SG/SP:(SG>0?Infinity:null),moyG:moyG,moyP:moyP,ratio:ratio,esper:n?net/n:null,
    seuil:seuil,marge:taux!=null&&seuil!=null?taux-seuil:null,ratioEq:taux>0?(100-taux)/taux:null,
    top3:top3,n80:SG>0?n80:null,dd:dd,serieG:serieG,serieP:serieP,serieCours:serieCours,best:best,pire:pire};
}

/* ─── 2.6 Les deltas : la couleur suit le « mieux », pas le signe ─── */
function st2Delta(cur,prev,sens,plancher){
  sens=sens||1;
  // Rien sur la période : pas d'écart (jamais compté comme un « mieux »). Rien avant : « nouveau ».
  if(cur==null)return {d:null,etat:'vide'};
  if(prev==null)return {d:null,etat:'nouveau'};
  if(cur===Infinity||prev===Infinity){
    if(cur===prev)return {d:0,etat:'egal'};
    var dI=cur===Infinity?Infinity:-Infinity;
    return {d:dI,etat:dI*sens>0?'mieux':'moins'};
  }
  var d=cur-prev;
  if(Math.abs(d)<Math.max(plancher||0,0.05*Math.abs(prev)))return {d:d,etat:'egal'};
  return {d:d,etat:d*sens>0?'mieux':'moins'};
}
function st2DeltaHTML(Dl,fmt){
  if(Dl&&Dl.etat==='vide')return '<i class="st2-eg">—</i>';
  if(Dl&&Dl.etat==='court')return '<i class="st2-nv">trop court</i>';
  if(!Dl||Dl.etat==='nouveau')return '<i class="st2-nv">nouveau</i>';
  if(Dl.etat==='egal')return '<i class="st2-eg">= stable</i>';
  var fl=Dl.d>0?'▲':'▼', v=Math.abs(Dl.d)===Infinity?'∞':(fmt?fmt(Dl.d):String(Dl.d));
  return '<i class="'+(Dl.etat==='mieux'?'st2-up':'st2-dn')+'">'+fl+' '+v+'</i>';
}
var ST2_F={
  usd:function(d){return st2M(d,true)},
  pct:function(d){return (d>0?'+':'−')+Math.abs(Math.round(d))+' pts'},
  nb:function(d){return (d>0?'+':'−')+st2Nb(Math.abs(d),2)},
  x:function(d){return (d>0?'+':'−')+st2Nb(Math.abs(d),2)}
};

/* ─── Les séances-comptes, le rang, les revanches, la règle d'arrêt ───
   (aides partagées par le coach, les horaires et la manière) */
function st2ParSeance(T){
  var par={};
  T.forEach(function(t){var k=t.cle+'|'+t.date;(par[k]=par[k]||[]).push(t)});
  Object.keys(par).forEach(function(k){par[k].sort(function(a,b){return a.s0-b.s0})});
  return par;
}
/* Chaque décision reçoit son rang dans la séance (1, 2, 3…) et sait si c'est
   une revanche : ouverte moins de 2 minutes après la sortie d'un perdant. */
function st2Marquer(T){
  var par=st2ParSeance(T), rev=[];
  Object.keys(par).forEach(function(k){
    var l=par[k];
    l.forEach(function(t,i){
      t.rang=i+1;t.rev=false;
      if(i){var pr=l[i-1], gap=t.s0-pr.s1;if(pr.net<0&&gap>=0&&gap<120){t.rev=true;rev.push(t)}}
    });
  });
  return {par:par,rev:rev};
}
/* La règle d'arrêt : l'heure (de Paris) après laquelle ne plus ouvrir aurait le plus rapporté.
   null : aucune heure ne fait mieux que le total. Sinon un objet ; ok = une règle tenable
   (résultat positif et au moins la moitié des trades pris avant), sinon raison :
   'rouge' (l'arrêt réduit la perte sans passer dans le vert) ou 'tot' (il laisse de côté
   plus de la moitié des trades). */
function st2Arret(T,Q){
  Q=Q||900;if(!T.length)return null;
  var total=st2Sum(T,function(t){return t.net}), bornes={};
  T.forEach(function(t){bornes[Math.floor(t.pSec/Q)*Q]=1});
  var ks=Object.keys(bornes).map(Number).sort(function(a,b){return a-b});
  ks.push(ks[ks.length-1]+Q);
  var best=null;
  // La première borne voudrait dire « ne pas trader du tout » : on part de la deuxième.
  ks.slice(1).forEach(function(k){
    var v=0;T.forEach(function(t){if(t.pSec<k)v+=t.net});
    if(!best||v>best.v)best={k:k,v:v};
  });
  if(!best||!(best.v>total+0.005))return null;
  // Une règle tenable : un résultat positif à l'heure d'arrêt, et au moins la moitié
  // des trades pris avant (sinon elle revient à « ne trade pas »).
  var avant=T.filter(function(t){return t.pSec<best.k}).length;
  var apres=T.filter(function(t){return t.pSec>=best.k});
  var raison=!(best.v>0)?'rouge':avant<T.length/2?'tot':'';
  return {k:best.k,v:best.v,total:total,gain:best.v-total,avant:avant,apres:apres.length,netApres:st2Sum(apres,function(t){return t.net}),ok:!raison,raison:raison};
}
/* La signature des meilleures séances (une séance = un compte à une date). */
function st2Signature(T){
  var par={};
  T.forEach(function(t){var k=t.cle+'|'+t.date;(par[k]=par[k]||[]).push(t)});
  // Une copie réduite aux champs utiles (fusion des fills, mesures) : pas de copie des 27 clés.
  var cp=function(t){return {id:t.id,uid:t.uid,date:t.date,t0:t.t0,t1:t.t1,sens:t.sens,sym:t.sym,qty:t.qty,ent:t.ent,sor:t.sor,sec:t.sec,brut:t.net,frais:0}};
  var J=Object.keys(par).map(function(k){
    var l=typeof tvFusionner==='function'?tvFusionner(par[k].map(cp)):par[k].map(cp);
    l.sort(function(a,b){return coachSec(a.t0)-coachSec(b.t0)});
    var ps=par[k].map(function(t){return t.pSec});
    return {k:k,n:l.length,debut:Math.min.apply(null,ps),clip:st2Sum(l,function(t){return t.qty})/l.length,
      duree:st2Sum(l,function(t){return t.sec||0})/l.length,apres16:par[k].filter(function(t){return t.pSec>=16*3600}).length,
      net:st2Sum(l,function(t){return t.brut})};
  });
  var N=J.length;if(N<4)return {N:N,k:0,vide:true};
  var k=Math.min(10,Math.floor(N/2)), tri=J.slice().sort(function(a,b){return b.net-a.net});
  var B=tri.slice(0,k), W=tri.slice(-k);
  var moy=function(l,f){return st2Sum(l,function(x){return x[f]})/l.length};
  var g={};['n','debut','clip','duree','apres16','net'].forEach(function(f){g[f]={b:moy(B,f),w:moy(W,f)}});
  return {N:N,k:k,g:g,regles:{n:Math.max(1,Math.ceil(g.n.b)),debut:Math.ceil(g.debut.b/300)*300,clip:Math.max(1,Math.round(g.clip.b)),apres16:Math.round(g.apres16.b)}};
}

/* La signature, calculée une fois par rendu (le coach et le profil la lisent). */
function st2Sig(D){if(D._sig===undefined){try{D._sig=st2Signature(D.T)}catch(e){D._sig=null}}return D._sig}

/* ─── 2. Les données, calculées une fois par rendu ─── */
/* firmGroupOf relit tout le catalogue à chaque appel : le temps d'un rendu, une
   même firme n'est cherchée qu'une fois (statsCalc l'appelle par compte et par ligne). */
function st2AvecCache(fn){
  var o=window.firmGroupOf;if(typeof o!=='function'||o._st2)return fn();
  var c={}, f=function(v){var k=String(v);return Object.prototype.hasOwnProperty.call(c,k)?c[k]:(c[k]=o(v))};f._st2=1;
  window.firmGroupOf=f;
  try{return fn()}finally{window.firmGroupOf=o}
}
function st2Donnees(data){return st2AvecCache(function(){return st2Donnees0(data)})}
function st2Donnees0(data){
  data=data||getUserData()||{};
  // statsCalc tourne au plus trois fois : toute l'histoire, la période, la période d'avant.
  var auj=todayISO(), Sall=statsCalc(), B=st2Bornes(st2PerEff(Sall)), D={B:B,auj:auj,data:data};
  D.tz=typeof sgFuseau==='function'?sgFuseau():'Europe/Paris';
  D.Sall=Sall;
  D.S=B.de?statsCalc({de:B.de,a:B.a}):Sall;
  D.S0=B.prec?statsCalc(B.prec):null;
  var tous=st2Trades(data);
  var dans=function(t,de,a){return t.date<=auj&&(!de||(t.date>=de&&t.date<=a))};
  D.Tc=tous.Tc.filter(function(t){return dans(t,B.de,B.a)});
  D.T=tous.T.filter(function(t){return dans(t,B.de,B.a)});
  D.T0=B.prec?tous.T.filter(function(t){return dans(t,B.prec.de,B.prec.a)}):[];
  D.Tall=tous.T;
  st2Marquer(D.T);st2Marquer(D.T0);
  D.J=st2Journees(D.S,D.T,auj);
  D.J0=D.S0?st2Journees(D.S0,D.T0,auj):[];
  D.EJ=st2Edge(D.J.map(function(j){return j.v}));
  D.EJ0=D.S0?st2Edge(D.J0.map(function(j){return j.v})):null;
  D.ET=st2Edge(D.T.map(function(t){return t.net}));
  D.ET0=B.prec?st2Edge(D.T0.map(function(t){return t.net})):null;
  if(B.code==='tout'){
    var d30=st2Dec(auj,-29), d60=st2Dec(auj,-59);
    var j30=D.J.filter(function(j){return j.iso>=d30}), j60=D.J.filter(function(j){return j.iso>=d60&&j.iso<d30});
    D.tend={EJ:st2Edge(j30.map(function(j){return j.v})),EJ0:j60.length?st2Edge(j60.map(function(j){return j.v})):null,n:j30.length};
  }
  // La période d'avant est-elle trop courte pour qu'un écart veuille dire quelque chose ?
  // (moins de 5 journées : aucun écart n'est calculé, ni dans le verdict ni dans l'edge)
  var J0n=B.code==='tout'?(D.tend.EJ.n&&D.tend.EJ0?D.tend.EJ0.n:0):(D.EJ.n&&D.EJ0?D.EJ0.n:0);
  D.court0=J0n>0&&J0n<5;
  D.R=D.Tc.length?tvStats(D.Tc,tvTauxDeChacun):null;
  D.RT=D.T.length?tvStats(D.T,tvTauxDeChacun):null;
  var sr={};D.Tc.forEach(function(t){sr[t.cle+'|'+t.date]=1});
  D.cov={journees:D.J.length,seances:D.S.seances,comptes:D.S.comptes,jReleve:D.J.filter(function(j){return j.t>0}).length,
    nT:D.T.length,copies:D.Tc.length-D.T.length,seancesReleve:Object.keys(sr).length};
  D.I=typeof cpIndexComptes==='function'?cpIndexComptes(data):{};
  D.F=st2Firmes(data,B,D.S,D.I);
  D.vierge=!Object.keys(data.accounts||{}).length||(D.Sall.seances===0&&tous.T.length===0);
  D.periodeVide=!D.vierge&&D.J.length===0&&D.T.length===0;
  D.cts=st2Coach(D);
  return D;
}

/* ─── 3. Le moteur des constats ───
   Chaque détecteur renvoie null ou un constat chiffré ; rien n'est écrit
   sans un chiffre calculé derrière, et rien n'est prédit. */
function st2Coach(D){
  var out={fuites:[],forces:[],pistes:[],tous:[]};
  if(D.vierge||D.periodeVide)return out;
  var T=D.T, lib=D.B.sur, C=[];
  var tx=function(l){return l.length?Math.round(l.filter(function(t){return t.net>0}).length/l.length*100):0};
  var net=function(l){return st2Sum(l,function(t){return t.net})};
  var mk=function(o){o.fiable=o.n>=30;C.push(o)};
  var seancesDe=function(l){var s={};l.forEach(function(t){s[t.cle+'|'+t.date]=1});return Object.keys(s).length};
  var sens=function(s){return s==='L'?'longs':'shorts'};
  try{
    if(T.length){
      // La règle d'arrêt
      var A=st2Arret(T,900);
      if(A&&A.ok&&A.gain>=Math.max(50,0.05*Math.abs(A.total))&&A.apres>=10)
        mk({id:'arret',type:'fuite',titre:'Après '+st2H(A.k)+', tu rends '+st2M(A.gain),impact:A.gain,
          preuve:a2Plur(A.apres,'trade')+' après '+st2H(A.k)+' · '+st2M(A.netApres,true)+' · '+lib,
          action:'Ne plus ouvrir de position après '+st2H(A.k)+'.',regle:'Pas de nouvelle position après '+st2H(A.k),sec:'st2-horaires',n:A.apres,seuil:10,
          fig:{v:st2M(-A.gain),u:'rendus après '+st2H(A.k)},sous:'Avant '+st2H(A.k)+', ton net : '+st2M(A.v,true),ech:a2Plur(A.apres,'trade')+' après '+st2H(A.k)});
      // Les revanches
      var rev=T.filter(function(t){return t.rev}), nRev=net(rev);
      if(rev.length>=5&&nRev<0)
        mk({id:'revanche',type:'fuite',titre:'Tes trades de revanche : '+st2M(nRev),impact:-nRev,
          preuve:a2Plur(rev.length,'trade')+' pris moins de 2 min après un perdant · '+tx(rev)+' % gagnés · '+lib,
          action:'Après un trade perdant, lâche l’écran deux minutes.',regle:'Après un trade perdant, 2 minutes sans trader',sec:'st2-maniere',n:rev.length,seuil:5,
          fig:{v:st2M(nRev),u:'en '+a2Plur(rev.length,'revanche')},sous:'Tes autres trades : '+st2M(net(T)-nRev,true),ech:a2Plur(rev.length,'trade')+' de revanche'});
      if(!rev.length&&T.length>=30)
        mk({id:'revanche0',type:'force',titre:'Aucun trade de revanche sur '+a2Plur(T.length,'trade'),impact:0,
          preuve:'Jamais d’entrée moins de 2 min après un perdant · '+lib,action:'',regle:null,sec:'st2-maniere',n:T.length,seuil:30,
          fig:{v:'0',cls:'st2-up',u:'revanche sur '+a2Plur(T.length,'trade')},ech:a2Plur(T.length,'trade')});
      // Le rang dans la séance
      var bestK=null;
      for(var k=1;k<=8;k++){
        var l=T.filter(function(t){return t.rang>k});if(!l.length)break;
        var v=net(l);if(!bestK||v<bestK.v)bestK={k:k,v:v,l:l};
      }
      if(bestK&&bestK.v<0&&bestK.l.length>=15&&seancesDe(bestK.l)>=5)
        mk({id:'rang',type:'fuite',k:bestK.k+1,titre:'À partir du '+(bestK.k+1)+'e trade, tu perds '+st2M(-bestK.v),impact:-bestK.v,
          preuve:a2Plur(bestK.l.length,'trade')+' au-delà du '+(bestK.k===1?'1er':bestK.k+'e')+' · '+tx(bestK.l)+' % gagnés · '+a2Plur(seancesDe(bestK.l),'séance')+' · '+lib,
          action:'Arrête-toi à '+a2Plur(bestK.k,'trade')+' par séance.',regle:bestK.k+' trade'+(bestK.k>1?'s':'')+' maximum par séance',sec:'st2-maniere',n:bestK.l.length,seuil:15,
          fig:{v:st2M(bestK.v),u:'au-delà du '+st2Rangs(bestK.k)+' trade'},sous:(bestK.k===1?'Ton 1er trade de chaque séance : ':'Tes '+bestK.k+' premiers trades de chaque séance : ')+st2M(net(T)-bestK.v,true),ech:a2Plur(bestK.l.length,'trade')+' et '+a2Plur(seancesDe(bestK.l),'séance')});
      // La taille
      var med=st2Med(T.map(function(t){return Number(t.qty)||0}));
      if(med!=null){
        var gros=T.filter(function(t){return t.qty>med}), petits=T.filter(function(t){return t.qty<=med}), ng=net(gros);
        if(gros.length>=10&&ng<0&&tx(gros)<=tx(petits)-5)
          mk({id:'taille',type:'fuite',titre:'Au-delà de '+st2Nb(med,med%1?1:0)+' contrat'+(med>1?'s':'')+', tu perds '+st2M(-ng),impact:-ng,
            preuve:a2Plur(gros.length,'trade')+' · '+tx(gros)+' % gagnés contre '+tx(petits)+' % · '+lib,
            action:'Reste à '+st2Nb(med,med%1?1:0)+' contrat'+(med>1?'s':'')+' par trade.',regle:st2Nb(med,med%1?1:0)+' contrat'+(med>1?'s':'')+' maximum par trade',sec:'st2-maniere',n:gros.length,seuil:10,
            fig:{v:st2M(ng),u:'au-delà de '+st2Nb(med,med%1?1:0)+' contrat'+(med>1?'s':'')},sous:'Jusqu’à '+st2Nb(med,med%1?1:0)+' contrat'+(med>1?'s':'')+' : '+st2M(net(petits),true),ech:a2Plur(gros.length,'trade')});
      }
      // Le sens
      var parS={L:T.filter(function(t){return t.sens==='L'}),S:T.filter(function(t){return t.sens!=='L'})};
      ['L','S'].forEach(function(s){
        var o=s==='L'?'S':'L', ns=net(parS[s]), no=net(parS[o]);
        if(parS[s].length>=15&&ns<0&&no>0)
          mk({id:'sens',type:'fuite',titre:'Tes '+sens(s)+' te coûtent '+st2M(-ns),impact:-ns,
            preuve:a2Plur(parS[s].length,'trade')+' · '+tx(parS[s])+' % gagnés · contre '+st2M(no,true)+' en '+sens(o)+' · '+lib,
            action:s==='S'?'Revois ton plan à la vente.':'Revois ton plan à l’achat.',regle:null,sec:'st2-maniere',n:parS[s].length,seuil:15,
            fig:{v:st2M(ns),u:'en '+sens(s)},ech:a2Plur(parS[s].length,'trade')});
        var E=st2Edge(parS[s].map(function(t){return t.net}));
        if(parS[s].length>=15&&ns>0&&E.pf>=1.5)
          C.push({id:'sens+',type:'force',titre:'Tes '+sens(s)+' te rapportent '+st2M(ns),impact:ns,cand:1,
            preuve:a2Plur(parS[s].length,'trade')+' · '+tx(parS[s])+' % gagnés · profit factor '+st2Pf(E.pf)+' · '+lib,
            action:'',regle:null,sec:'st2-maniere',n:parS[s].length,seuil:15,fiable:parS[s].length>=30,
            fig:{v:st2M(ns,true),u:'en '+sens(s)},ech:a2Plur(parS[s].length,'trade')});
      });
      // Le contrat
      var parR={};T.forEach(function(t){(parR[t.rac]=parR[t.rac]||[]).push(t)});
      var racs=Object.keys(parR);
      if(racs.length>=2){
        var pire=null, mieux=null;
        racs.forEach(function(r){var v=net(parR[r]);if(parR[r].length>=15&&v<0&&(!pire||v<pire.v))pire={r:r,v:v};if(v>0&&(!mieux||v>mieux.v))mieux={r:r,v:v}});
        if(pire)mk({id:'contrat',type:'fuite',titre:'Le '+pire.r+' te coûte '+st2M(-pire.v),impact:-pire.v,
          preuve:a2Plur(parR[pire.r].length,'trade')+' · '+tx(parR[pire.r])+' % gagnés · '+lib,
          action:mieux?'Concentre-toi sur le '+mieux.r+'.':'Revois ton plan sur le '+pire.r+'.',regle:null,sec:'st2-maniere',n:parR[pire.r].length,seuil:15,
          fig:{v:st2M(pire.v),u:'sur le '+pire.r},sous:mieux?'Le '+mieux.r+', lui : '+st2M(mieux.v,true):null,ech:a2Plur(parR[pire.r].length,'trade')});
      }
      // La durée
      var gs=T.filter(function(t){return t.net>0}).map(function(t){return Number(t.sec)||0}), ps=T.filter(function(t){return t.net<0}).map(function(t){return Number(t.sec)||0});
      var mg=st2Med(gs), mp=st2Med(ps);
      if(gs.length>=10&&ps.length>=10&&mg>0&&mp>=1.5*mg)
        mk({id:'duree',type:'piste',titre:'Tu gardes tes perdants '+st2Nb(mp/mg,1)+'× plus longtemps',impact:null,
          preuve:'Médiane '+st2Duree(Math.round(mp))+' pour un perdant, '+st2Duree(Math.round(mg))+' pour un gagnant · '+lib,
          action:'Pose ton stop dès l’entrée et ne le recule jamais.',regle:'Stop posé dès l’entrée, jamais reculé',sec:'st2-maniere',n:Math.min(gs.length,ps.length),seuil:10,
          fig:{v:'×'+st2Nb(mp/mg,1),cls:'st2-or-t',u:'plus longtemps pour un perdant'},ech:a2Plur(ps.length,'perdant')+', '+a2Plur(gs.length,'gagnant')});
      // La meilleure fenêtre d'une heure
      var fen=null, b15={};
      T.forEach(function(t){var q=Math.floor(t.pSec/900)*900;(b15[q]=b15[q]||[]).push(t)});
      Object.keys(b15).map(Number).forEach(function(q){
        var l2=[];for(var j=0;j<4;j++)if(b15[q+j*900])l2=l2.concat(b15[q+j*900]);
        if(l2.length<8)return;
        var E2=st2Edge(l2.map(function(t){return t.net}));
        if(E2.net>0&&E2.pf>=1.5&&(!fen||E2.net>fen.v))fen={q:q,v:E2.net,n:l2.length,t:E2.taux};
      });
      if(fen)C.push({id:'fenetre+',type:'force',titre:'Ta meilleure fenêtre : '+st2H(fen.q)+' – '+st2H(fen.q+3600),impact:fen.v,
        fig:{v:st2M(fen.v,true),u:'entre '+st2H(fen.q)+' et '+st2H(fen.q+3600)},ech:a2Plur(fen.n,'trade'),
        preuve:a2Plur(fen.n,'trade')+' · '+Math.round(fen.t)+' % gagnés · heure de Paris · '+lib,action:'',regle:null,sec:'st2-horaires',n:fen.n,seuil:8,fiable:fen.n>=30});
    }
    // Les frais
    if(D.R&&D.R.brut>0&&D.R.n>=30&&D.R.frais>=0.2*D.R.brut)
      mk({id:'frais',type:'piste',titre:'Les frais mangent '+Math.round(D.R.frais/D.R.brut*100)+' % de ton brut',impact:null,
        preuve:st2M(D.R.frais)+' de frais sur '+st2M(D.R.brut)+' de brut · '+a2Plur(D.R.n,'trade')+' · '+lib,
        action:'Moins de trades, ou des trades qui vont plus loin.',regle:null,sec:'st2-trades',n:D.R.n,seuil:30,
        fig:{v:Math.round(D.R.frais/D.R.brut*100)+' %',cls:'st2-or-t',u:'du brut part en frais'},sous:st2M(D.R.frais)+' de frais sur la période',ech:a2Plur(D.R.n,'trade')});
    // La concentration
    if(D.EJ.top3!=null&&D.EJ.top3>=50&&D.J.length>=10)
      mk({id:'concentration',type:'piste',titre:'3 journées font '+Math.round(D.EJ.top3)+' % de tes gains',impact:null,
        preuve:a2Plur(D.EJ.n80,'journée')+(D.EJ.n80>1?' font':' fait')+' 80 % des gains · '+a2Plur(D.J.length,'journée')+' · '+lib,
        action:'Tes jours ordinaires doivent rapporter, pas seulement les grands.',regle:null,sec:'st2-edge',n:D.J.length,seuil:10,
        fig:{v:Math.round(D.EJ.top3)+' %',cls:'st2-or-t',u:'de tes gains en 3 journées'},ech:a2Plur(D.J.length,'journée')});
    // Le jour de la semaine (le dimanche rangé au lundi)
    if(D.J.length){
      var moyG=D.EJ.esper, parJ={};
      D.J.forEach(function(j){var w=new Date(j.iso+'T12:00:00').getDay();if(w===0)w=1;(parJ[w]=parJ[w]||[]).push(j.v)});
      var pireJ=null, mieuxJ=null;
      Object.keys(parJ).forEach(function(w){
        var l3=parJ[w], s=st2Sum(l3), m=s/l3.length, E3=st2Edge(l3);
        if(l3.length>=4&&s<0&&m<moyG&&(!pireJ||s<pireJ.s))pireJ={w:+w,s:s,n:l3.length,t:E3.taux};
        if(l3.length>=4&&s>0&&E3.pf>=1.5&&(!mieuxJ||s>mieuxJ.s))mieuxJ={w:+w,s:s,n:l3.length,t:E3.taux};
      });
      if(pireJ)mk({id:'jour',type:'fuite',titre:'Le '+ST2_JOURS[pireJ.w]+' te coûte '+st2M(Math.round(-pireJ.s)),impact:-pireJ.s,
        preuve:a2Plur(pireJ.n,'journée')+' · '+Math.round(pireJ.t)+' % vertes · '+lib,
        action:'Le '+ST2_JOURS[pireJ.w]+', trade en demi-taille.',regle:'Le '+ST2_JOURS[pireJ.w]+' : demi-taille',sec:'st2-horaires',n:pireJ.n,seuil:4,
        fig:{v:st2M(-Math.round(-pireJ.s)),u:'sur '+a2Plur(pireJ.n,ST2_JOURS[pireJ.w])},sous:st2M(pireJ.s/pireJ.n,true)+' par '+ST2_JOURS[pireJ.w]+' en moyenne',ech:a2Plur(pireJ.n,'journée')});
      if(mieuxJ)C.push({id:'jour+',type:'force',titre:'Le '+ST2_JOURS[mieuxJ.w]+' te rapporte '+st2M(mieuxJ.s),impact:mieuxJ.s,
        preuve:a2Plur(mieuxJ.n,'journée')+' · '+Math.round(mieuxJ.t)+' % vertes · '+lib,action:'',regle:null,sec:'st2-horaires',n:mieuxJ.n,seuil:4,fiable:mieuxJ.n>=30,
        fig:{v:st2M(mieuxJ.s,true),u:'sur '+a2Plur(mieuxJ.n,ST2_JOURS[mieuxJ.w])},sous:st2M(mieuxJ.s/mieuxJ.n,true)+' par '+ST2_JOURS[mieuxJ.w]+' en moyenne',ech:a2Plur(mieuxJ.n,'journée')});
      // Les jours d'annonce
      if(typeof macroDe==='function'){
        var ann=[], calme=[];
        D.J.forEach(function(j){var m=macroDe(j.iso);if(m===null)return;(m.length?ann:calme).push(j.v)});
        var mA=ann.length?st2Sum(ann)/ann.length:0, mC=calme.length?st2Sum(calme)/calme.length:0;
        if(ann.length>=4&&mA<0&&mA<mC)
          mk({id:'annonce',type:'fuite',titre:'Les jours d’annonce te coûtent '+st2M(-st2Sum(ann)),impact:-st2Sum(ann),
            preuve:a2Plur(ann.length,'journée')+' d’annonce · '+st2M(mA,true)+' par journée contre '+st2M(mC,true)+' les jours calmes · '+lib,
            action:'Les jours d’annonce, trade en demi-taille.',regle:'Les jours d’annonce, demi-taille',sec:'st2-horaires',n:ann.length,seuil:4,
            fig:{v:st2M(st2Sum(ann)),u:'sur '+a2Plur(ann.length,'jour')+' d’annonce'},sous:st2M(mA,true)+' par journée d’annonce, '+st2M(mC,true)+' un jour calme',ech:a2Plur(ann.length,'journée')+' d’annonce'});
      }
      // Le lendemain d'une journée rouge
      var ap=D.S.chrono&&D.S.chrono.apres;
      if(ap&&ap.perte.n>=5){
        var mP=ap.perte.som/ap.perte.n, mG2=ap.gain.n?ap.gain.som/ap.gain.n:0;
        if(mP<0&&mP<mG2)
          mk({id:'lendemain',type:'fuite',titre:'Le lendemain d’une journée rouge : '+st2M(mP)+' en moyenne',impact:-ap.perte.som,
            preuve:a2Plur(ap.perte.n,'journée')+' après une rouge · contre '+st2M(mG2,true)+' après une verte · '+lib,
            action:'Le lendemain d’une journée rouge, trade en demi-taille.',regle:'Le lendemain d’une journée rouge, demi-taille',sec:'st2-maniere',n:ap.perte.n,seuil:5,
            fig:{v:st2M(mP),u:'par journée'},sous:'Soit '+st2M(ap.perte.som)+' sur '+a2Plur(ap.perte.n,'lendemain')+' de journée rouge',ech:a2Plur(ap.perte.n,'journée')});
      }
      // Quand tu tiens tes règles
      if(typeof dscScoreDe==='function'){
        var par=[], non=[], RD={};
        try{RD=(typeof riskData==='function'&&riskData().days)||{}}catch(e){}
        D.J.forEach(function(j){var s=null;if(RD[j.iso]){try{s=dscScoreDe(j.iso)}catch(e){}}(s&&dscParfait(s)?par:non).push(j.v)});
        if(par.length>=3&&non.length>=3){
          var mPa=st2Sum(par)/par.length, mNo=st2Sum(non)/non.length, ec=mPa-mNo;
          // Le verbe suit le signe : des journées qui perdent ne « rapportent » pas.
          if(ec>0)C.push({id:'parfait',type:'force',titre:'Tes journées parfaites '+st2Mieux(mPa,mNo),impact:ec*non.length,
            fig:{v:st2M(ec,true),u:'par journée'},sous:'L’écart moyen entre une journée parfaite et les autres',ech:a2Plur(par.length,'journée parfaite','journées parfaites')+' sur '+a2Plur(par.length+non.length,'journée'),
            preuve:a2Plur(par.length,'journée')+' parfaite'+(par.length>1?'s':'')+' : '+st2M(mPa,true)+' en moyenne, contre '+st2M(mNo,true)+' · '+lib,
            action:'',regle:null,sec:'st2-maniere',n:par.length,seuil:3,fiable:par.length>=30});
        }
      }
    }
  }catch(e){console.error('st2Coach:',e)}
  var poids=function(o){return (o.impact||0)*Math.min(1,o.n/30)};
  C.forEach(function(o){if(o.fiable==null)o.fiable=o.n>=30});
  out.fuites=C.filter(function(o){return o.type==='fuite'}).sort(function(a,b){return poids(b)-poids(a)});
  // Une seule force par famille (sens+, jour+…) : la plus forte.
  var vusF={};
  out.forces=C.filter(function(o){return o.type==='force'}).sort(function(a,b){return poids(b)-poids(a)}).filter(function(o){if(vusF[o.id])return false;vusF[o.id]=1;return true});
  out.pistes=C.filter(function(o){return o.type==='piste'});
  out.tous=out.fuites.concat(out.forces,out.pistes);
  return out;
}
/* « Tes journées parfaites … » : a fait mieux que b, dit avec le verbe qui va avec les signes
   (deux moyennes dans le rouge : elles ne « rapportent » pas, elles coûtent moins). */
function st2Mieux(a,b){
  if(a<0&&b<0)return 'te coûtent '+st2M(a-b)+' de moins';
  return 'rapportent '+st2M(a-b)+' de plus';
}
/* La règle est-elle déjà dans la Discipline ? */
function st2RegleDeja(label){
  if(!label)return false;
  try{var L=typeof dscRegles==='function'?dscRegles():[];var x=String(label).trim().toLowerCase();
    return (L||[]).some(function(r){return r&&String(r.label||'').trim().toLowerCase()===x})}catch(e){return false}
}
/* « Ajouter à ma Discipline » : une fenêtre maison, puis la règle rejoint le bilan du soir. */
async function st2Regle(i,btn){
  var D=window._st2D;if(!D)return;
  var c=D.cts.tous[i];if(!c||!c.regle)return;
  // Un double clic n'ouvre qu'une fenêtre, et la règle n'entre qu'une fois.
  if(window._st2RegleEnCours||(btn&&btn.disabled))return;
  if(st2RegleDeja(c.regle))return;
  window._st2RegleEnCours=1;if(btn)btn.disabled=true;
  var oui=false;
  try{oui=await jdConfirmer({titre:'Ajouter cette règle à ta Discipline ?',texte:'« '+c.regle+' » apparaîtra chaque soir dans ton bilan.',ok:'Ajouter'})}
  finally{window._st2RegleEnCours=0}
  if(!oui||st2RegleDeja(c.regle)){if(btn&&btn.isConnected)btn.disabled=false;return}
  var d=getUserData(), R=ensureRiskShape(d).risk, L=dscRegles();
  if(!Array.isArray(R.regles))R.regles=L;
  R.regles.push({id:dscId(),label:c.regle,desc:'Proposée par tes statistiques : '+c.preuve,accounts:[],jours:[]});
  await saveUserData(d);
  st2PlaqueMaj('st2-coach',st2CoachHTML);
  jdAlerte({titre:'Règle ajoutée',texte:'Tu la retrouveras dans Discipline, dans ton bilan du soir.',type:'ok'});
}

/* ─── 1.4 Le rendu ───
   ST2_MODE dit comment la page se dessine : 1 = l'arrivée (tout se joue), 2 = la période change (les
   tracés rejouent), 0 = une saisie ou une plaque redessinée seule (rien ne bouge). ST2_VU garde les
   plaques déjà parues pendant cette visite : elles ne rejouent pas leur entrée. */
var ST2_MODE=0, ST2_VU={}, ST2_TON='nul';
function st2Ton(v){return v>0.005?'pos':v<-0.005?'neg':'nul'}
function st2Sens(v){return v>0.005?'hausse':v<-0.005?'baisse':'nul'}
function st2Rendre(data){
  var h=document.getElementById('st2');if(!h)return;
  var fc=st2FocusCle(h);
  window._st2Larg=h.clientWidth||0;
  ST2_TIPS=[];window._st2Sc=null;window._st2Vis=null;
  ST2_MODE=+window.stEntree||0;
  if(ST2_MODE===1)ST2_VU={};
  var D=st2Donnees(data||getUserData()||{});
  window._st2D=D;
  ST2_TON=D.vierge||D.periodeVide?'nul':st2Ton(D.EJ.net);
  h.classList.remove('t-pos','t-neg','t-nul');h.classList.add('t-'+ST2_TON);
  if(D.vierge){
    h.innerHTML=st2ViergeHTML(D);
  }else{
    var mob=st2Mobile();
    h.innerHTML=st2BarreHTML(D,mob)+st2VerdictHTML(D)+st2CoachHTML(D)+st2CourbeHTML(D)
      +st2EdgeHTML(D)+st2SemaineHTML(D)+st2HorairesHTML(D)
      +(D.periodeVide?'':(D.T.length?st2ManiereHTML(D)+st2ProfilHTML(D)+st2TradesHTML(D):st2TradesVideHTML(D)))
      +st2ComptesHTML(D);
    st2NavRemplir(h);
    st2Viseurs(h);
  }
  st2Brancher(h);
  st2Lier(h);
  st2Reveler(h);
  // Le voile de la barre et le sommaire se relisent au prochain cadre (lire la mise en page ici forcerait un calcul).
  requestAnimationFrame(function(){st2Colle();ST2_NAV.cour='';st2NavSuivre(true)});
  // Recentrer les rails lit la mise en page : au prochain cadre, juste avant l'affichage.
  requestAnimationFrame(function(){st2RailCentrer(h);st2OmbresTout(h)});
  st2FocusRendre(h,fc);
  st2Arrivee(h);
  ST2_MODE=0;
}
/* Le focus clavier survit au rendu : on note l'élément actif (sa période, son action,
   sa place dans sa section), puis on le rend à son équivalent sans faire défiler. */
function st2FocusCle(h){
  var a=document.activeElement;if(!a||!h.contains(a)||a===h)return null;
  if(a.hasAttribute('data-per'))return {sel:'[data-per="'+a.getAttribute('data-per')+'"]'};
  if(a.classList.contains('st2-mpil'))return {sel:'.st2-mpil'};
  if(a.hasAttribute('onclick'))return {sel:'[onclick="'+a.getAttribute('onclick').replace(/"/g,'\\"')+'"]'};
  if(a.hasAttribute('data-aller')&&a.closest('.st2-nav'))return {sel:'.st2-nav [data-aller="'+a.getAttribute('data-aller')+'"]'};
  var sec=a.closest('section[id]');
  if(sec){var l=[].slice.call(sec.querySelectorAll('[tabindex="0"],button')), i=l.indexOf(a);if(i>=0)return {sec:sec.id,i:i}}
  return null;
}
function st2FocusRendre(h,c){
  if(!c)return;
  var el=null;
  try{
    if(c.sel)el=h.querySelector(c.sel);
    else{var sec=document.getElementById(c.sec);if(sec){var l=sec.querySelectorAll('[tabindex="0"],button');el=l[Math.min(c.i,l.length-1)]}}
  }catch(e){}
  if(el&&el.focus)el.focus({preventScroll:true});
}
/* Un rail qui défile s'estompe du côté où il reste des pastilles cachées (classes st2-fg / st2-fd). */
function st2Ombres(r){
  var x=r.scrollLeft, g=x>2, d=x+r.clientWidth<r.scrollWidth-2;
  r.classList.toggle('st2-fg',g);r.classList.toggle('st2-fd',d);
}
function st2OmbresTout(h){h.querySelectorAll('[data-st2-rail],.st2-nav-in').forEach(st2Ombres)}
/* Le rail de période (et les autres rails défilants) montre toujours sa pastille choisie. */
function st2RailCentrer(h){
  if(!st2Mobile())return;   // sur ordinateur, les rails tiennent sur la ligne
  h.querySelectorAll('[data-st2-rail]').forEach(function(r){
    if(r.scrollWidth<=r.clientWidth+1)return;
    var on=r.querySelector('.on');if(!on)return;
    var rr=r.getBoundingClientRect(), ro=on.getBoundingClientRect();
    r.scrollLeft=Math.max(0,r.scrollLeft+(ro.left-rr.left)-(r.clientWidth-ro.width)/2);
  });
}
/* Le sommaire : une pastille par section présente, une pastille de verre qui glisse sous celle qu'on lit
   (comme le sommaire de la fiche d'un compte). Flèches, Début, Fin au clavier. */
var ST2_SEC={verdict:['Bilan','bilan'],coach:['Coach','coach'],courbe:['Courbe','courbe'],edge:['Edge','cible'],semaine:['Semaine','cal'],
  horaires:['Horaires','horloge'],maniere:['Manière','maniere'],profil:['Profil','radar'],trades:['Trades','cascade'],comptes:['Comptes','compte']};
var ST2_NAV={lock:0,cour:''};
function st2NavRemplir(h){
  var secs=[].slice.call(h.querySelectorAll(':scope>section[id^="st2-"]'));
  var html='<i class="st2-nav-pil" aria-hidden="true"></i>'+secs.map(function(s){var k=s.id.slice(4), x=ST2_SEC[k]||[k,'courbe'];
    return '<button type="button" data-aller="'+s.id+'">'+st2Ico(x[1])+'<span>'+x[0]+'</span></button>'}).join('');
  h.querySelectorAll('.st2-nav-in').forEach(function(n){n.innerHTML=html});
  // Un lien « Voir le détail » vers une section absente disparaît.
  h.querySelectorAll('[data-aller]').forEach(function(b){if(!document.getElementById(b.getAttribute('data-aller')))b.hidden=true});
}
/* La hauteur que la barre collée prend en haut de l'écran (une section atteinte s'arrête dessous). */
function st2DockBas(){
  var d=document.querySelector('#st2 .st2-dock');if(!d)return 150;
  return (parseFloat(getComputedStyle(d).top)||0)+d.offsetHeight;
}
function st2Aller(id){
  var s=document.getElementById(id);if(!s)return;
  ST2_NAV.lock=Date.now();ST2_NAV.cour=id;st2NavMarquer(id);
  // Une plaque pas encore parue est encore décalée de son entrée : elle paraît d'emblée, à sa place.
  if(s.classList.contains('st2-rv')&&!s.classList.contains('vu')){s.classList.add('deja');st2Voir(s)}
  var y=s.getBoundingClientRect().top+window.scrollY-st2DockBas()-14;
  window.scrollTo({top:Math.max(0,y),behavior:st2Calme()?'auto':'smooth'});
}
function st2Flash(id){
  var s=document.getElementById(id);if(!s)return;
  st2Aller(id);s.classList.remove('st2-flash');void s.offsetWidth;s.classList.add('st2-flash');
  setTimeout(function(){s.classList.remove('st2-flash')},1300);
}
/* La pastille glisse sous la section lue ; le rail défile pour la garder en vue. */
function st2NavMarquer(id){
  document.querySelectorAll('#st2 .st2-nav').forEach(function(nav){
    var on=null;
    nav.querySelectorAll('button').forEach(function(b){var k=b.getAttribute('data-aller')===id;b.classList.toggle('on',k);
      if(k){on=b;b.setAttribute('aria-current','true')}else b.removeAttribute('aria-current')});
    var pil=nav.querySelector('.st2-nav-pil'), r=nav.querySelector('.st2-nav-in');
    if(!pil||!on)return;
    pil.style.width=on.offsetWidth+'px';pil.style.transform='translateX('+on.offsetLeft+'px)';pil.style.opacity='1';
    // La première pose est immédiate ; ensuite la pastille glisse.
    if(!pil.classList.contains('pret'))requestAnimationFrame(function(){pil.classList.add('pret')});
    if(r&&r.scrollWidth>r.clientWidth+1){var c=on.offsetLeft-(r.clientWidth-on.offsetWidth)/2;
      if(Math.abs(r.scrollLeft-c)>2)r.scrollTo({left:Math.max(0,c),behavior:st2Calme()||!pil.classList.contains('pret')?'auto':'smooth'})}
  });
}
/* La section lue : la dernière dont le haut a passé la barre collée (la dernière tout en bas de la page). */
function st2NavSuivre(force){
  var h=document.getElementById('st2');if(!h||!h.querySelector('.st2-nav'))return;
  if(!force&&Date.now()-ST2_NAV.lock<900)return;
  var secs=[].slice.call(h.querySelectorAll(':scope>section[id^="st2-"]'));if(!secs.length)return;
  var lim=st2DockBas()+70, cour=secs[0].id;
  secs.forEach(function(s){if(s.getBoundingClientRect().top<=lim)cour=s.id});
  if(window.scrollY>40&&window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-4)cour=secs[secs.length-1].id;
  if(force||cour!==ST2_NAV.cour){ST2_NAV.cour=cour;st2NavMarquer(cour)}
}
/* Une plaque redessinée seule (coach, semaine, firmes…) : les bulles s'ajoutent sans vider le jeu,
   elle reste à sa place, sans rejouer son entrée. */
function st2PlaqueMaj(id,fn){
  var s=document.getElementById(id), D=window._st2D;if(!s||!D)return;
  var h=document.getElementById('st2'), fc=h?st2FocusCle(h):null;
  ST2_MODE=0;
  var html=fn(D);
  if(!html){s.remove();return}
  s.outerHTML=html;
  if(h){st2NavRemplir(h);st2Lier(h);st2Reveler(h);
    requestAnimationFrame(function(){st2NavSuivre(true);st2RailCentrer(h);st2OmbresTout(h)});st2FocusRendre(h,fc)}
}
/* ─── L'entrée des plaques : chacune paraît quand on la voit (IntersectionObserver → .vu), puis ce
   qu'elle contient s'anime (barres, anneaux, chiffres) ; .fini arrête tout une fois l'entrée jouée. ─── */
function st2PlCls(id){
  if(st2Calme())return ' vu fini';
  if(ST2_VU['st2-'+id])return ST2_MODE===2?' vu':' vu fini';
  return ' st2-rv';
}
function st2Reveler(h){
  if(window._st2rv){try{window._st2rv.disconnect()}catch(e){}window._st2rv=null}
  // Une période qui change rejoue les tracés des plaques déjà vues, puis les arrête.
  h.querySelectorAll('.st2-pl.vu:not(.fini)').forEach(function(p){clearTimeout(p._st2f);p._st2f=setTimeout(function(){p.classList.add('fini')},1800)});
  var l=[].slice.call(h.querySelectorAll('.st2-pl.st2-rv:not(.vu)'));if(!l.length)return;
  if(st2Calme()||!('IntersectionObserver' in window)){l.forEach(function(p){ST2_VU[p.id]=1;p.classList.add('vu','fini')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(x){if(!x.isIntersecting)return;io.unobserve(x.target);st2Voir(x.target)})},{rootMargin:'0px 0px -6% 0px',threshold:.03});
  l.forEach(function(p){io.observe(p)});
  window._st2rv=io;
}
function st2Voir(p){
  if(!p||p.classList.contains('vu'))return;
  ST2_VU[p.id]=1;p.classList.add('vu');
  if(!st2Calme())st2Compter(p);
  clearTimeout(p._st2f);p._st2f=setTimeout(function(){p.classList.add('fini')},3200);
}
/* Les écritures rapprochées (saveUserData) : un seul rendu, sans animation, sans bouger la page. */
function st2Planifier(){
  if(window._st2rq)return;
  window._st2rq=requestAnimationFrame(function(){
    window._st2rq=0;
    if(typeof currentView!=='undefined'&&currentView!=='stats')return;
    var y=window.scrollY;
    st2MoisFermer(true);
    window.stEntree=0;
    renderStats();
    if(window.scrollY!==y)window.scrollTo(0,y);
  });
}
/* Changer de période, de pas, de mode : les tracés seulement. */
function st2Per(code){ST2.per=code;st2Garder();st2MoisFermer(true);window.stEntree=2;renderStats()}
function st2Pas(v){ST2.pas=v;st2Garder();window.stEntree=2;renderStats()}
function st2EdgeMode(v){ST2.edge=v;st2Garder();window.stEntree=2;renderStats()}
function st2CtsBascule(){ST2.cts=ST2.cts?0:1;st2Garder();st2PlaqueMaj('st2-coach',st2CoachHTML)}
/* Passer sous 640 px (ou en sortir) change la barre de place : on redessine, sans animation. */
(function(){
  if(!window.matchMedia)return;
  var mq=matchMedia('(max-width:640px)'), f=function(){if(typeof currentView!=='undefined'&&currentView==='stats'&&document.getElementById('st2'))st2Planifier()};
  if(mq.addEventListener)mq.addEventListener('change',f);else if(mq.addListener)mq.addListener(f);
})();

/* ─── 13. L'arrivée ───
   Le pupitre : le mot de la période se resserre, le sol se pose, la courbe se trace, le code-barres
   pousse, le net compte, les instruments arrivent en cascade. Changer de période ne rejoue que les
   tracés. Les plaques, elles, paraissent au défilement (st2Reveler). Rien en mouvement réduit. */
function st2Arrivee(h){
  var e=ST2_MODE;window.stEntree=0;
  if(st2Calme()){clearTimeout(h._st2e);h.classList.remove('st2-entree','st2-trace');return}
  var s=h.querySelector('.st2-salle');
  if(e===1){
    h.classList.remove('st2-trace');void h.offsetWidth;h.classList.add('st2-entree');
    clearTimeout(h._st2e);h._st2e=setTimeout(function(){h.classList.remove('st2-entree')},2800);
    if(s)st2Compter(s);
  }else if(e===2){
    h.classList.remove('st2-entree');void h.offsetWidth;h.classList.add('st2-trace');
    clearTimeout(h._st2e);h._st2e=setTimeout(function(){h.classList.remove('st2-trace')},1800);
    if(s)st2Compter(s);
  }else{h.classList.remove('st2-entree','st2-trace')}
}
/* Les chiffres qui montent : montants, pourcentages, rapports, nombres. */
function st2Fmt(v,f){
  if(f==='pct')return st2Pct(v);
  if(f==='x')return st2Pf(v);
  if(f==='n')return st2Nb(Math.round(v),0);
  if(f==='usds')return st2M(v,true);
  return st2M(v);
}
function st2Compter(h){
  if(st2Calme())return;
  h.querySelectorAll('.st2-compte[data-v]').forEach(function(el){
    var v=Number(el.getAttribute('data-v')), f=el.getAttribute('data-f')||'usd';if(!isFinite(v)||!v)return;
    var t0=performance.now(), d=1400;
    var pas=function(t){var k=Math.min(1,(t-t0)/d), e=1-Math.pow(1-k,4);
      el.textContent=st2Fmt(k<1?(f==='x'?v*e:Math.round(v*e)):v,f);if(k<1&&el.isConnected)requestAnimationFrame(pas)};
    el.textContent=st2Fmt(0,f);requestAnimationFrame(pas);
  });
}

/* La barre collée : son voile n'apparaît que lorsqu'elle tient sous la bande défilante. */
function st2Colle(){
  var h=document.getElementById('st2');if(!h)return;
  var d=h.querySelector('.st2-dock');if(!d){h.classList.remove('st2-colle');return}
  var t=parseFloat(getComputedStyle(d).top)||0;
  h.classList.toggle('st2-colle',window.scrollY>0&&d.getBoundingClientRect().top<=t+1);
  // Le pupitre sorti de l'écran : son sol, son faisceau et ses ondes s'arrêtent (rien ne tourne pour rien).
  var s=h.querySelector('.st2-salle');if(s)h.classList.toggle('st2-loin',s.getBoundingClientRect().bottom<0);
}
/* Les liens du pupitre et des plaques : le halo et le mot suivent la souris ; les cartes du coach
   s'inclinent vers elle sous un projecteur ; la courbe et le code-barres s'allument ensemble. */
function st2Lier(h){
  st2SalleViseur(h);
  if(st2Calme()||!(window.matchMedia&&matchMedia('(pointer:fine)').matches))return;
  var s=h.querySelector('.st2-salle');
  if(s)s.onpointermove=function(e){var q=s.getBoundingClientRect();
    s.style.setProperty('--mx',((e.clientX-q.left)/q.width).toFixed(3));s.style.setProperty('--my',((e.clientY-q.top)/q.height).toFixed(3))};
  h.querySelectorAll('.st2-ct-g>.st2-ct,.st2-ring,.st2-pf-r,.st2-mp').forEach(function(f){
    var incline=f.classList.contains('st2-ct');
    f.onpointermove=function(e){var q=f.getBoundingClientRect(), px=(e.clientX-q.left)/q.width, py=(e.clientY-q.top)/q.height;
      f.style.setProperty('--px',(px*100).toFixed(1)+'%');f.style.setProperty('--py',(py*100).toFixed(1)+'%');
      if(incline){f.style.setProperty('--rx',((.5-py)*5).toFixed(2)+'deg');f.style.setProperty('--ry',((px-.5)*7).toFixed(2)+'deg')}};
    f.onpointerleave=function(){f.style.removeProperty('--rx');f.style.removeProperty('--ry')};
  });
}
/* ─── 1.6 Les bulles, et la délégation des clics ─── */
function st2Brancher(h){
  if(h._st2b)return;h._st2b=1;
  var tip=document.getElementById('st2-tt');
  if(!tip){tip=document.createElement('div');tip.id='st2-tt';tip.className='a2-tt';tip.setAttribute('role','tooltip');tip.setAttribute('data-casse','non');document.body.appendChild(tip)}
  var cur=null;
  function place(e){
    var r=tip.getBoundingClientRect(), x=e.clientX+14, y=e.clientY-r.height-12;
    if(x+r.width>innerWidth-8)x=e.clientX-r.width-14;
    if(y<8)y=e.clientY+18;
    tip.style.transform='translate('+Math.max(8,x)+'px,'+y+'px)';
  }
  function montre(el){cur=el;tip.innerHTML=ST2_TIPS[+el.getAttribute('data-st')]||'';tip.classList.add('on')}
  function cache(){cur=null;tip.classList.remove('on')}
  h.addEventListener('mousemove',function(e){
    if(e.target.closest&&e.target.closest('.st2-co-gr:not(.st2-co-bars),.st2-sc'))return; // le viseur s'en occupe
    var el=e.target.closest&&e.target.closest('[data-st]');
    if(!el||!h.contains(el)){if(cur)cache();return}
    if(el!==cur)montre(el);
    place(e);
  });
  h.addEventListener('mouseleave',function(){cache()});
  var minuteur=0;
  // Au doigt : la bulle s'ouvre au-dessus de l'élément (pas sous la main). Le focus qui suit
  // le toucher ne la replace pas. Un premier toucher sur un jour montre sa bulle ; le second l'ouvre.
  h.addEventListener('pointerdown',function(e){
    h._st2Doigt=0;
    if(e.pointerType==='mouse')return;
    h._st2Doigt=Date.now();
    if(e.target.closest&&e.target.closest('.st2-co-gr:not(.st2-co-bars),.st2-sc'))return;
    var el=e.target.closest&&e.target.closest('[data-st]');
    h._st2Deja=!!(el&&cur===el&&tip.classList.contains('on'));
    if(!el||!h.contains(el)||(el.closest('button')&&!el.closest('button').disabled&&el.closest('button').hasAttribute('onclick'))){cache();return}
    montre(el);
    if(el.hasAttribute('data-kal')&&!h._st2Deja)tip.insertAdjacentHTML('beforeend','<em class="st2-tt-k">Touche encore pour ouvrir le jour</em>');
    var r=el.getBoundingClientRect(), tr=tip.getBoundingClientRect();
    var x=Math.min(innerWidth-tr.width-8,Math.max(8,r.left+r.width/2-tr.width/2)), y=r.top-tr.height-10;
    if(y<8)y=Math.min(innerHeight-tr.height-8,r.bottom+10);
    tip.style.transform='translate('+x+'px,'+y+'px)';
    clearTimeout(minuteur);minuteur=setTimeout(function(){if(cur===el)cache()},3200);
  });
  h.addEventListener('focusin',function(e){
    if(h._st2Doigt&&Date.now()-h._st2Doigt<800)return;
    var el=e.target.closest&&e.target.closest('[data-st]');if(!el)return;
    montre(el);var r=el.getBoundingClientRect(), tr=tip.getBoundingClientRect();
    var x=Math.min(innerWidth-tr.width-8,Math.max(8,r.left+r.width/2-tr.width/2)), y=r.bottom+8;
    if(y+tr.height>innerHeight-8)y=Math.max(8,r.top-tr.height-8);
    tip.style.transform='translate('+x+'px,'+y+'px)';
  });
  h.addEventListener('focusout',function(e){if(cur&&e.target.closest&&e.target.closest('[data-st]')===cur)cache()});
  // Un défilement qui emporte l'élément ferme la bulle ; celui du sommaire qui se recentre, non.
  document.addEventListener('scroll',function(e){var t=e.target;if(cur&&(t===document||t===document.documentElement||!t.contains||t.contains(cur)))cache()},true);
  // Les rails qui défilent mettent leurs fondus à jour.
  h.addEventListener('scroll',function(e){var t=e.target;if(t&&t.nodeType===1&&t.matches('[data-st2-rail],.st2-nav-in'))st2Ombres(t)},true);
  window.addEventListener('resize',function(){var x=document.getElementById('st2');if(x&&x.offsetParent){st2OmbresTout(x);st2NavSuivre(true)}},{passive:true});
  var colleRq=0;
  window.addEventListener('scroll',function(){if(colleRq)return;colleRq=requestAnimationFrame(function(){colleRq=0;
    var x=document.getElementById('st2');if(!x||!x.offsetParent)return;st2Colle();st2NavSuivre()})},{passive:true});
  // Le sommaire au clavier : flèches, Début, Fin.
  h.addEventListener('keydown',function(e){
    var b=e.target.closest&&e.target.closest('.st2-nav button');if(!b)return;
    var l=[].slice.call(b.parentNode.querySelectorAll('button')), i=l.indexOf(b);
    var j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?l.length-1:null;
    if(j==null)return;e.preventDefault();l[(j+l.length)%l.length].focus();
  });
  // Les clics : période, sommaire, jours du calendrier.
  h.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-aller],[data-kal],[data-per]');if(!b||!h.contains(b))return;
    if(b.hasAttribute('data-per')){st2Per(b.getAttribute('data-per'));return}
    if(b.hasAttribute('data-aller')){if(b.hasAttribute('data-flash'))st2Flash(b.getAttribute('data-aller'));else st2Aller(b.getAttribute('data-aller'));return}
    if(b.hasAttribute('data-kal')){
      // Au doigt, le premier toucher n'a montré que la bulle.
      if(h._st2Doigt&&Date.now()-h._st2Doigt<1500&&!h._st2Deja)return;
      cache();if(typeof kalDepuisAccueil==='function')kalDepuisAccueil(b.getAttribute('data-kal'));
    }
  });
  h.addEventListener('keydown',function(e){
    if(e.key!=='Enter'&&e.key!==' ')return;
    var b=e.target.closest&&e.target.closest('[role=button][data-kal]');if(!b)return;
    e.preventDefault();if(typeof kalDepuisAccueil==='function')kalDepuisAccueil(b.getAttribute('data-kal'));
  });
}

/* ─── 4. La barre de pilotage ─── */
function st2BarreHTML(D,mob){
  // La couverture de la période choisie (les mêmes chiffres que le verdict et la synthèse).
  var B=D.B, nJ=D.J.length, nT=D.T.length;
  var tete='<div class="st2-b-g"><div class="st2-b-t"><h1 class="st2-t">Statistiques</h1><span class="st2-ajour" data-tip="Recalculé à chaque saisie"><i aria-hidden="true"></i>à jour</span></div>'
    +'<p class="st2-cov0">'+(nJ?a2Plur(nJ,'journée'):'Aucune journée')+(nT?' · '+st2Nb(nT,0)+' trade'+(nT>1?'s':'')+' · heures de Paris':'')+'</p></div>';
  var pers=[['30j','30 jours'],['mois','Ce mois'],['3m','3 mois'],['an','Cette année'],['tout','Depuis le début']];
  var mois=/^\d{4}-\d{2}$/.test(B.code);
  var rail='<div class="a2-rail st2-per" role="tablist" aria-label="Période">'
    +pers.map(function(p){var on=B.code===p[0];return '<button type="button" role="tab" aria-selected="'+on+'"'+(on?' class="on"':'')+' data-per="'+p[0]+'">'+p[1]+'</button>'}).join('')
    +(mois?'<button type="button" role="tab" aria-selected="true" class="on st2-mpil">'+B.court+'</button><button type="button" class="st2-mx" aria-label="Revenir aux 30 derniers jours" data-per="30j">×</button>':'')
    +'<button type="button" class="st2-un" aria-haspopup="dialog" aria-expanded="false" onclick="st2MoisOuvrir(this)">Un mois <span aria-hidden="true">▾</span></button>'
    +'</div>';
  var nav='<nav class="st2-nav" aria-label="Sections de la page" data-carre><div class="st2-nav-in" data-carre></div></nav>';
  // Le dock colle exactement sous la bande défilante ; son voile (::before) couvre la bande, l'espace
  // de 8 px et les coins de la barre, puis s'efface en fondu sous elle (classe st2-colle, st2Colle).
  // Sur téléphone, le sommaire suit la barre collée, sur une seconde rangée : on saute d'une plaque à l'autre.
  if(mob)return '<header class="st2-tete">'+tete+'</header><div class="st2-dock"><div class="st2-barre" data-carre><div class="st2-b-r" data-carre data-st2-rail>'+rail+'</div>'+nav+'</div></div>';
  return '<div class="st2-dock"><div class="st2-barre" data-carre><div class="st2-b1">'+tete+'<div class="st2-b-r" data-carre data-st2-rail>'+rail+'</div></div>'+nav+'</div></div>';
}
/* La fenêtre « Un mois » : une grille par année, chaque mois teinté par son net de trading. */
function st2MoisOuvrir(btn){
  if(document.querySelector('.st2-pop')){st2MoisFermer();return}
  var D=window._st2D;if(!D)return;
  var dispo={};(typeof statsMoisDispos==='function'?statsMoisDispos():[]).forEach(function(k){dispo[k]=1});
  var M=(D.Sall&&D.Sall.mois)||{}, ks=Object.keys(dispo), mx=1;
  ks.forEach(function(k){var v=Math.abs((M[k]&&M[k].net)||0);if(v>mx)mx=v});
  var ans={};ks.forEach(function(k){ans[k.slice(0,4)]=1});ans[D.auj.slice(0,4)]=1;
  var cur=/^\d{4}-\d{2}$/.test(D.B.code)?D.B.code:'';
  var html=Object.keys(ans).sort().reverse().map(function(y){
    return '<div class="st2-an"><b>'+y+'</b><div class="st2-mos">'+A2_MOIS.map(function(m,i){
      var k=y+'-'+String(i+1).padStart(2,'0'), v=(M[k]&&M[k].net)||0, ok=!!dispo[k]&&k<=D.auj.slice(0,7);
      var st=ok?' style="--i:'+(Math.abs(v)/mx).toFixed(3)+'"':'';
      return '<button type="button" class="st2-mo'+(v>0?' g':v<0?' p':'')+(k===cur?' on':'')+'" data-k="'+k+'"'+(ok?'':' disabled')+st+' aria-label="'+A2_MOIS_L[i]+' '+y+(ok?' : '+st2M(v,true):' : rien')+'">'
        +'<span>'+m+'</span><em>'+(ok&&v?(v<0?'−':'+')+a2K(v):'—')+'</em></button>';
    }).join('')+'</div></div>';
  }).join('');
  var pop=document.createElement('div');
  pop.className='st2-pop jd-cf-pop';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Choisir un mois');pop.setAttribute('data-casse','non');
  pop.innerHTML='<div class="st2-pop-h">Choisir un mois</div>'+html;
  document.body.appendChild(pop);
  pop._btn=btn;btn.setAttribute('aria-expanded','true');
  if(!st2Mobile()){
    var r=btn.getBoundingClientRect(), w=pop.offsetWidth;
    pop.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';pop.style.top=(r.bottom+8)+'px';
  }
  pop.addEventListener('click',function(e){var b=e.target.closest('.st2-mo');if(!b||b.disabled)return;
    st2Per(b.getAttribute('data-k'));var pl=document.querySelector('#st2 .st2-mpil');if(pl)pl.focus({preventScroll:true})});
  // Le focus qui sort, Échap où que soit le focus, un défilement de la page (sur ordinateur) : la fenêtre se ferme.
  pop.addEventListener('focusout',function(e){var r=e.relatedTarget;if(r&&!pop.contains(r)&&r!==btn)st2MoisFermer(true)});
  var echap=function(e){if(e.key==='Escape'){e.preventDefault();st2MoisFermer()}};
  document.addEventListener('keydown',echap);pop._echap=echap;
  // La molette ferme aussi, dès le geste (sans attendre que la page ait bougé).
  if(!st2Mobile()){var defile=function(e){if(e.target&&e.target.nodeType===1&&pop.contains(e.target))return;st2MoisFermer(true)};
    setTimeout(function(){if(pop.isConnected){window.addEventListener('scroll',defile,true);window.addEventListener('wheel',defile,{capture:true,passive:true});pop._defile=defile}},0)}
  pop.addEventListener('keydown',function(e){
    var l=[].slice.call(pop.querySelectorAll('.st2-mo:not([disabled])')), i=l.indexOf(document.activeElement);
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();st2MoisFermer();return}
    var pas={ArrowRight:1,ArrowLeft:-1,ArrowDown:4,ArrowUp:-4}[e.key];
    if(pas&&l.length){e.preventDefault();
      // Les flèches haut / bas visent la case de la même colonne, ou la plus proche active.
      if(Math.abs(pas)===1){l[Math.max(0,Math.min(l.length-1,i+pas))].focus();return}
      var tous=[].slice.call(pop.querySelectorAll('.st2-mo')), j=tous.indexOf(document.activeElement), c=j+pas;
      while(c>=0&&c<tous.length&&tous[c].disabled)c+=pas;
      if(c>=0&&c<tous.length)tous[c].focus();
    }
  });
  var dehors=function(e){if(!pop.contains(e.target)&&e.target!==btn&&!btn.contains(e.target))st2MoisFermer()};
  setTimeout(function(){document.addEventListener('pointerdown',dehors,true)},0);
  pop._dehors=dehors;
  var f=pop.querySelector('.st2-mo.on:not([disabled])')||pop.querySelector('.st2-mo:not([disabled])');if(f)f.focus();
}
function st2MoisFermer(sansFocus){
  var pop=document.querySelector('.st2-pop');if(!pop)return;
  if(pop._dehors)document.removeEventListener('pointerdown',pop._dehors,true);
  if(pop._echap)document.removeEventListener('keydown',pop._echap);
  if(pop._defile){window.removeEventListener('scroll',pop._defile,true);window.removeEventListener('wheel',pop._defile,{capture:true})}
  var b=pop._btn;pop.remove();
  if(b){b.setAttribute('aria-expanded','false');if(!sansFocus&&b.isConnected)b.focus()}
}

/* ─── 5. Le pupitre : le bilan de la période ───
   Comme les pupitres de la comptabilité et du calendrier : le mot géant de la période en contour, le sol
   en perspective, le halo qui suit la souris, le point « en direct ». À gauche le net qui compte, son
   écart à la période jumelle et la phrase qui le juge ; à droite la courbe du cumul (la jumelle en
   fantôme, viseur et bulle) et le code-barres des journées ; dessous cinq instruments à filets. */
function st2Pastille(txt,tip,pied){return '<span class="st2-court"'+(tip?st2Tip('<div class="a2-tt-h"><b>'+txt+'</b></div><div>'+tip+'</div><em>'+(pied||'Les écarts se lisent avec prudence.')+'</em>'):'')+' tabindex="0">'+txt+'</span>'}
/* Un écart calculé sur les valeurs telles qu'elles s'affichent (deux montants arrondis au dollar
   donnent un écart au dollar qui tombe juste). Période d'avant trop courte : pas d'écart. */
function st2Rd(f,x){return x==null||!isFinite(x)?x:f(x)}
var ST2_RD={usd:st2R,pct:Math.round,x:function(v){return Math.round(v*100)/100}};
function st2DeltaR(cur,prev,sens,plancher,rd,court){
  if(court&&cur!=null&&prev!=null)return {d:null,etat:'court'};
  return st2Delta(st2Rd(rd,cur),st2Rd(rd,prev),sens,plancher);
}
/* Le mot géant du pupitre : la période en un mot (« 30 jours », « Octobre », « 2026 », « Tout »). */
function st2MotPer(B){
  if(B.code==='30j')return '30 jours';
  if(B.code==='3m')return '3 mois';
  if(B.code==='tout')return 'Tout';
  if(B.code==='an')return String(B.de||'').slice(0,4);
  var k=B.code==='mois'?String(B.de).slice(0,7):String(B.code), y=k.slice(0,4), m=+k.slice(5,7);
  return st2Cap(A2_MOIS_L[m-1]||'')+(y!==String(typeof todayISO==='function'?todayISO():'').slice(0,4)?' '+y:'');
}
/* Le lundi d'une date : les colonnes « semaine » du code-barres. */
function st2Lundi(iso){var w=new Date(st2Num(iso)*864e5).getUTCDay();return st2Dec(iso,-((w+6)%7))}
/* Les colonnes du pupitre : un jour par colonne (les jours sans séance aussi : le code-barres respire au
   rythme du calendrier), une semaine au-delà de 120 jours, un mois au-delà de 120 semaines. Chaque
   colonne porte son net, ses journées, ses trades et le cumul à sa fin. */
function st2Serie(J,de,a){
  var cols=[], idx={}, unite='jour';
  if(!de){if(!J.length)return {cols:cols,unite:unite,de:'',a:''};de=J[0].iso}
  if(!a)a=J.length?J[J.length-1].iso:de;
  if(a<de)a=de;
  var nj=st2Num(a)-st2Num(de)+1, cle=function(iso){return iso}, pas=function(k){return st2Dec(k,1)}, k0=de;
  if(nj>120){
    unite='semaine';cle=st2Lundi;pas=function(k){return st2Dec(k,7)};k0=st2Lundi(de);
    if(nj/7>120){unite='mois';cle=function(iso){return String(iso).slice(0,7)};k0=de.slice(0,7);
      pas=function(k){var y=+k.slice(0,4),m=+k.slice(5,7);return m===12?(y+1)+'-01':y+'-'+String(m+1).padStart(2,'0')}}
  }
  var fin=cle(a), k=k0, garde=0;
  while(k<=fin&&garde++<3000){idx[k]=cols.length;cols.push({k:k,iso:k,v:0,n:0,t:0,c:0,cum:0});k=pas(k)}
  J.forEach(function(j){var i=idx[cle(j.iso)];if(i==null)return;var o=cols[i];o.v+=j.v;o.n++;o.t+=j.t;o.c=Math.max(o.c,j.n||1)});
  var cum=0;cols.forEach(function(o){cum+=o.v;o.cum=cum});
  return {cols:cols,unite:unite,de:de,a:a};
}
/* Le libellé d'une colonne : le jour, la semaine ou le mois. */
function st2ColLib(o,u){
  if(u==='jour')return st2Jour(o.iso);
  if(u==='semaine')return 'Semaine du '+st2JourCourt(o.k);
  return st2Cap(A2_MOIS_L[+String(o.k).slice(5,7)-1]||'')+' '+String(o.k).slice(0,4);
}
function st2VerdictHTML(D){
  var B=D.B, J=D.J, E=D.EJ, E0=D.EJ0, tout=B.code==='tout', ton=ST2_TON;
  // La base de comparaison : la période et sa jumelle ; en « Depuis le début », tes 30 derniers jours
  // contre les 30 d'avant. Une période vide n'est jamais comparée (ni « mieux » ni « moins »).
  var c, c0;
  if(tout){c=D.tend&&D.tend.EJ.n?D.tend.EJ:null;c0=D.tend&&D.tend.EJ0&&D.tend.EJ0.n?D.tend.EJ0:null}
  else{c=E.n?E:null;c0=E0&&E0.n?E0:null}
  var court=!!D.court0;
  var past='';
  if(J.length&&J.length<5)past=st2Pastille('Échantillon court',a2Plur(J.length,'journée')+' seulement '+B.sur+'.');
  else if(court)past=st2Pastille('Période d’avant courte',st2Cap(tout?'tes 30 jours d’avant':B.prec.lib)+' ne compte'+(tout||B.pl?'nt':'')+' que '+a2Plur(c0.n,'journée')+' : pas de quoi trancher.','Aucun écart n’est calculé.');
  var fond='<span class="st2-s-fond" aria-hidden="true"><i class="sol"></i><i class="halo"></i><i class="rayon"></i></span>'
    +'<span class="st2-s-mot" aria-hidden="true">'+a2E(st2MotPer(B))+'</span>';
  var lab='<div class="st2-s-lab"><i class="st2-s-live" aria-hidden="true"></i><span>'+(tout?'Net total · depuis le début':'Net · '+a2E(B.coeur))+'</span>'+past+'</div>';
  // La couverture : les mêmes chiffres que la barre et la synthèse.
  var cv=D.cov;
  var cov='<p class="st2-cov"><span>'+st2Ico('cal')+a2Plur(cv.journees,'journée')+'</span><span>'+st2Ico('pile')+a2Plur(cv.seances,'séance')+' sur '+a2Plur(cv.comptes,'compte')+'</span>'
    +(cv.nT?'<span>'+st2Ico('trade')+a2Plur(cv.nT,'trade')+' sur '+a2Plur(cv.jReleve,'journée')+' avec relevé</span>':'')
    +(cv.copies>0?'<span class="st2-cop"'+st2Tip('<div class="a2-tt-h"><b>Comptes linkés</b></div><div>L’argent additionne chaque compte ; le comportement compte chaque décision une seule fois.</div>')+' tabindex="0">'+st2Ico('lien')+a2Plur(cv.copies,'copie')+' sur des comptes linkés comptée'+(cv.copies>1?'s':'')+' une fois</span>':'')
    +'</p>';
  if(D.periodeVide){
    return '<section class="st2-salle t-nul vide" id="st2-verdict" aria-labelledby="st2-verdict-t" data-carre>'+fond
      +'<div class="st2-s-c"><div class="st2-s-g">'+lab+'<div class="st2-net nul">$0</div>'
      +'<h2 id="st2-verdict-t" class="st2-ve-v premiere">Rien '+B.sur+'</h2>'
      +'<div class="a2-vide st2-vide-p"><span>Aucune séance ni aucun trade sur cette période.</span>'
      +'<div class="st2-vide-b"><button type="button" class="a2-btn" data-per="30j">Les 30 derniers jours</button><button type="button" class="a2-btn" data-per="tout">Depuis le début</button></div></div>'
      +cov+'</div>'
      +'<div class="st2-s-d"><div class="st2-sc vide"><span>'+st2Ico('courbe')+'Aucune journée '+B.sur+'</span></div><div class="st2-cb vide" aria-hidden="true"></div></div></div></section>';
  }
  // La phrase-verdict : cinq indicateurs en journées. La pire descente se compare
  // sur la valeur affichée (négative) : plus haut = mieux.
  var usd=function(x){return st2M(x,true)}, dd=function(x){return x?-x.dd:null};
  var dR=function(a,b,pl,rd){return st2DeltaR(a,b,1,pl,rd,court)};
  var ind=[
    {sujet:'ton net',v:c&&c.net,v0:c0&&c0.net,d:dR(c?c.net:null,c0?c0.net:null,50,ST2_RD.usd),f:usd},
    {sujet:'ton espérance',suff:' par journée',v:c&&c.esper,v0:c0&&c0.esper,d:dR(c?c.esper:null,c0?c0.esper:null,5,ST2_RD.usd),f:usd},
    {sujet:'ton profit factor',v:c&&c.pf,v0:c0&&c0.pf,d:dR(c?c.pf:null,c0?c0.pf:null,0.1,ST2_RD.x),f:st2Pf},
    {sujet:'tes journées vertes',pl:1,v:c&&c.taux,v0:c0&&c0.taux,d:dR(c?c.taux:null,c0?c0.taux:null,2,ST2_RD.pct),f:st2Pct},
    {sujet:'ta pire descente',v:dd(c),v0:dd(c0),d:dR(dd(c),dd(c0),50,ST2_RD.usd),f:function(x){return x?st2M(x):'$0'}}
  ];
  var nM=ind.filter(function(x){return x.d.etat==='mieux'}).length, nm=ind.filter(function(x){return x.d.etat==='moins'}).length;
  var cls, txt, phr='';
  var bilan=E.n?st2Cap(B.sur)+' : '+st2M(E.net,true)+' en '+a2Plur(E.n,'journée')+'.':'';
  if(tout&&!c){
    cls='tient';txt='Depuis le début : '+st2M(E.net,true)+' sur '+a2Plur(E.n,'journée')+'.';
    phr='Pas de séance ces 30 derniers jours : la tendance reprendra à ta prochaine séance'+(J.length?' ; ta dernière journée date du '+st2Jour(J[J.length-1].iso):'')+'.';
  }
  else if(!c0){cls='premiere';txt='Première période mesurée.';phr=tout?'':bilan}
  else if(court){cls='premiere';txt='Période d’avant trop courte pour comparer ('+a2Plur(c0.n,'journée')+').';phr=tout?'Sur tes 30 derniers jours : '+st2M(c.net,true)+' en '+a2Plur(c.n,'journée')+'.':bilan}
  else if(nM>=3&&nM>nm){cls='progresse';txt='Tu progresses.'}
  else if(nm>=3&&nm>nM){cls='recule';txt='Tu recules.'}
  else {cls='tient';txt='Tu tiens ton niveau.'}
  // Ce qui a le plus bougé (le net et son écart sont déjà dits en grand : la phrase dit le reste).
  if(c&&c0&&!court){
    var bouge=ind.filter(function(x){return (x.d.etat==='mieux'||x.d.etat==='moins')&&x.v!=null&&x.v0!=null&&isFinite(x.v)&&isFinite(x.v0)})
      .map(function(x){x.rel=Math.abs(x.v-x.v0)/Math.max(Math.abs(x.v0),1e-6);return x}).sort(function(a,b){return b.rel-a.rel}).slice(0,2);
    if(bouge.length){
      var a0=bouge[0], s0=(a0.pl?'passent':'passe')+' de '+a0.f(a0.v0)+' à '+a0.f(a0.v)+(a0.suff||'');
      phr=tout?'Sur tes 30 derniers jours, '+a0.sujet+' '+s0:st2Cap(a0.sujet)+' '+s0;
      if(bouge[1]){var a1=bouge[1];phr+=' et '+a1.sujet+' de '+a1.f(a1.v0)+' à '+a1.f(a1.v)+(a1.suff||'')}
      phr+='.';
    }else phr='Rien ne bouge de plus de 5 % par rapport '+(tout?'à tes 30 jours d’avant':B.prec.aux)+'.';
  }
  // La marge d'edge, sur toute la période affichée.
  var marge='';
  if(E.n){
    if(E.ratio===Infinity)marge=' Aucune journée rouge '+B.sur+' : ton edge n’a pas encore été mis à l’épreuve.';
    else if(!E.g)marge=' Aucune journée verte '+B.sur+'.';
    else if(E.seuil!=null){
      // La marge se lit sur les pourcentages affichés : 63 % − 33 % = 30 points.
      var mg=Math.round(E.taux)-Math.round(E.seuil);
      marge=' '+(tout?'Depuis le début, avec':'Avec')+' un ratio gain/perte de '+st2Nb(E.ratio,1)+', tu es à l’équilibre dès '+st2Pct(E.seuil)+' de journées vertes : tu es à '+st2Pct(E.taux)
        +(mg>=0?(mg?', soit '+mg+' point'+(mg>1?'s':'')+' de marge.':', pile à l’équilibre.')
          :', il te manque '+(-mg)+' point'+(-mg>1?'s':'')+(E.ratioEq!=null?', ou un ratio de '+st2Nb(E.ratioEq,1):'')+'.');
    }
  }
  if(E.n&&E.n<5)marge+=' Échantillon court : '+a2Plur(E.n,'journée')+'.';
  // Le net en grand et son écart à la jumelle (en « Depuis le début » : tes 30 derniers jours).
  var net='<div class="st2-net st2-compte '+st2Sens(E.net)+'" data-v="'+E.net.toFixed(2)+'" data-f="usds">'+st2M(E.net,true)+'</div>';
  var chip;
  if(tout)chip=D.tend&&D.tend.EJ.n?'<span class="st2-s-cmp neutre">30 derniers jours : <b class="'+st2Sgn(D.tend.EJ.net)+'">'+st2M(D.tend.EJ.net,true)+'</b></span>':'';
  else if(!(E0&&E0.n))chip='<span class="st2-s-cmp neutre">Rien sur '+B.prec.lib+'</span>';
  else if(court)chip='<span class="st2-s-cmp neutre">'+st2Cap(B.prec.lib)+' : '+a2Plur(E0.n,'journée')+' seulement</span>';
  else{var dN=st2DeltaR(E.net,E0.net,1,50,ST2_RD.usd);
    chip='<span class="st2-s-cmp '+(dN.etat==='mieux'||dN.etat==='moins'?dN.etat:'egal')+'"'+st2Tip('<div class="a2-tt-h"><b>Face '+B.prec.aux+'</b></div><div>'+st2Cap(B.prec.lib)+' : '+st2M(E0.net,true)+' en '+a2Plur(E0.n,'journée')+'.</div>')+' tabindex="0">'
      +st2DeltaHTML(dN,ST2_F.usd)+' <small>face '+B.prec.aux+'</small></span>'}
  // La courbe, le code-barres, l'axe.
  var de=tout?(J.length?J[0].iso:D.auj):B.de, a=tout?(J.length?J[J.length-1].iso:D.auj):B.a;
  var Sr=st2Serie(J,de,a), G=(!tout&&B.prec&&D.J0&&D.J0.length)?st2Serie(D.J0,B.prec.de,B.prec.a):null;
  D._sr=Sr;
  var anD=String(Sr.de).slice(0,4)!==String(Sr.a).slice(0,4), jd=anD?st2Jour:st2JourCourt;
  var axe='<div class="st2-s-ax" aria-hidden="true"><span>'+jd(Sr.de)+'</span>'+(Sr.unite!=='jour'?'<em>1 barre = 1 '+Sr.unite+'</em>':'')+'<span>'+jd(Sr.a)+'</span></div>';
  var leg='<div class="st2-sc-leg" aria-hidden="true"><span class="l '+ton+'"><i></i>Cumul '+a2E(tout?'de toute ton histoire':B.lib)+'</span>'
    +(G&&G.cols.some(function(o){return o.n})?'<span class="g"><i></i>'+st2Cap(B.prec.lib)+' · '+st2M(G.cols[G.cols.length-1].cum,true)+'</span>':'')+'</div>';
  var pts=((D.S.equity&&D.S.equity.courbe)||[]).filter(function(p){return p.d<=D.auj});
  var Q=st2Equity(pts);
  return '<section class="st2-salle t-'+ton+'" id="st2-verdict" aria-labelledby="st2-verdict-t" data-carre>'+fond
    +'<div class="st2-s-c"><div class="st2-s-g">'+lab+net+chip
      +'<h2 id="st2-verdict-t" class="st2-ve-v '+cls+'">'+txt+'</h2>'
      +((phr+marge).trim()?'<p class="st2-ve-p">'+st2Nw((phr+marge).trim())+'</p>':'')+cov+'</div>'
    +'<div class="st2-s-d">'+leg+st2SalleCourbeHTML(D,Sr,G)+st2CodeHTML(D,Sr)+axe+'</div></div>'
    +st2KsHTML(D,c,c0,court,tout,ind,Sr,Q)+'</section>';
}
/* La courbe du pupitre : le cumul, colonne après colonne, vert au-dessus de zéro, rouge en dessous ; la
   période jumelle en fantôme, ramenée à la même position relative ; viseur et bulle (st2SalleViseur). */
function st2SalleCourbeHTML(D,Sr,G){
  var C=Sr.cols, K=C.length, B=D.B, W=600, H=160;
  var pts=[];C.forEach(function(o,i){if(o.n>0)pts.push({i:i,o:o})});
  if(!pts.length)return '<div class="st2-sc vide"><span>'+st2Ico('courbe')+'Aucune journée '+B.sur+'</span></div>';
  var X=function(i){return (i+.5)/K*W};
  var gv=[];
  if(G&&G.cols.length){var K0=G.cols.length;G.cols.forEach(function(o,j){if(o.n>0)gv.push({r:(j+.5)/K0,v:o.cum})})}
  var vals=[0].concat(pts.map(function(x){return x.o.cum}),gv.map(function(g){return g.v}));
  var lo=Math.min.apply(null,vals), hi=Math.max.apply(null,vals), sp=(hi-lo)||1;lo-=sp*.1;hi+=sp*.14;sp=hi-lo;
  var Y=function(v){return (hi-v)/sp*H}, y0=Y(0);
  var d='M0 '+y0.toFixed(1)+pts.map(function(x){return ' L'+X(x.i).toFixed(1)+' '+Y(x.o.cum).toFixed(1)}).join('');
  var fin=pts[pts.length-1], aire=d+' L'+X(fin.i).toFixed(1)+' '+y0.toFixed(1)+' Z';
  var U='st2s'+(window.ST2_UID=(window.ST2_UID||0)+1);
  var gh='';
  if(gv.length)gh='<path class="gh" d="M0 '+y0.toFixed(1)+gv.map(function(g){return ' L'+(g.r*W).toFixed(1)+' '+Y(g.v).toFixed(1)}).join('')+'" vector-effect="non-scaling-stroke"/>';
  var svg='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true" data-carre>'
    +'<defs><clipPath id="'+U+'h"><rect x="-10" y="-40" width="'+(W+20)+'" height="'+(y0+40).toFixed(1)+'"/></clipPath>'
    +'<clipPath id="'+U+'b"><rect x="-10" y="'+y0.toFixed(1)+'" width="'+(W+20)+'" height="'+(H-y0+40).toFixed(1)+'"/></clipPath></defs>'
    +'<line class="z" x1="0" x2="'+W+'" y1="'+y0.toFixed(1)+'" y2="'+y0.toFixed(1)+'" vector-effect="non-scaling-stroke"/>'
    +'<g class="aires"><path class="aire g" d="'+aire+'" clip-path="url(#'+U+'h)"/><path class="aire p" d="'+aire+'" clip-path="url(#'+U+'b)"/></g>'+gh
    +'<path class="ligne g" d="'+d+'" clip-path="url(#'+U+'h)" pathLength="1" vector-effect="non-scaling-stroke"/>'
    +'<path class="ligne p" d="'+d+'" clip-path="url(#'+U+'b)" pathLength="1" vector-effect="non-scaling-stroke"/></svg>';
  // Les points du viseur : la colonne, son cumul, et la jumelle au même moment.
  var vis=pts.map(function(x){
    var r=(x.i+.5)/K, g=null;for(var j=0;j<gv.length;j++){if(gv[j].r<=r+1e-9)g=gv[j].v;else break}
    if(gv.length&&g==null)g=0;
    return {x:r,y:Y(x.o.cum)/H,k:x.o.k,lab:st2ColLib(x.o,Sr.unite),v:x.o.v,cum:x.o.cum,n:x.o.n,c:x.o.c,t:x.o.t,g:g};
  });
  window._st2Sc={pts:vis,unite:Sr.unite,prec:B.prec&&gv.length?B.prec.lib:''};
  var peu=pts.length<=46, dots='';
  pts.forEach(function(x,q){var last=q===pts.length-1;if(!peu&&!last)return;
    dots+='<i class="st2-sc-pt '+st2Sens(x.o.v)+(last?' fin':'')+'" data-iso="'+x.o.k+'" style="left:'+((x.i+.5)/K*100).toFixed(2)+'%;top:'+(Y(x.o.cum)/H*100).toFixed(2)+'%;--q:'+q+'"></i>'});
  var aria='Cumul de '+a2Plur(D.J.length,'journée')+', net '+st2M(D.EJ.net,true)+' : flèches pour passer d’une '+(Sr.unite==='jour'?'journée':Sr.unite)+' à l’autre';
  return '<div class="st2-sc" tabindex="0" role="img" aria-label="'+a2E(aria)+'" data-carre>'+svg+'<i class="st2-sc-x" aria-hidden="true"></i>'+dots+'<i class="st2-sc-v" aria-hidden="true"></i></div>';
}
/* Le code-barres des journées : une barre par colonne, au-dessus de zéro si elle gagne, en dessous si elle
   perd, un trait orange pour une journée à zéro, rien un jour sans séance. Un clic ouvre le jour. */
function st2CodeHTML(D,Sr){
  var C=Sr.cols, u=Sr.unite, mx=Math.max.apply(null,C.map(function(o){return Math.abs(o.v)}).concat([1e-9]));
  var html=C.map(function(o,i){
    if(!o.n)return '<i class="v" data-iso="'+o.k+'" style="--q:'+i+'"></i>';
    var cl=o.v>0.005?'g':o.v<-0.005?'p':'z', h=cl==='z'?0:Math.max(8,Math.abs(o.v)/mx*100);
    var titre=st2ColLib(o,u);
    var lignes=(u==='jour'?a2Plur(o.c||1,'compte'):a2Plur(o.n,'journée'))+(o.t?' · '+a2Plur(o.t,'trade'):'');
    var tip=st2Tip('<div class="a2-tt-h"><b class="'+st2Sgn(o.v)+'">'+st2M(o.v,true)+'</b></div><div>'+titre+'</div><em>'+lignes+' · cumul '+st2M(o.cum,true)+'</em>');
    return '<i class="'+cl+'" data-iso="'+o.k+'" style="--h:'+h.toFixed(1)+'%;--q:'+i+'" tabindex="0"'+tip+(u==='jour'?' role="button" data-kal="'+o.iso+'"':'')+' aria-label="'+a2E(titre+', '+st2M(o.v,true))+'"></i>';
  }).join('');
  return '<div class="st2-cb'+(C.length>70?' dense':'')+'" role="group" aria-label="'+a2E('Le code-barres : une barre par '+u+', au-dessus de zéro quand elle gagne, en dessous quand elle perd')+'" data-carre>'+html+'</div>';
}
/* Le recul sous l'eau : l'écart du cumul à son plus haut, colonne après colonne (une petite aire rouge). */
function st2UwHTML(Sr){
  var P=(Sr&&Sr.cols||[]).filter(function(o){return o.n>0});
  if(P.length<2)return '<svg class="st2-k-uw nul" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="100" y1="3" y2="3" class="z" vector-effect="non-scaling-stroke"/></svg>';
  var pic=0, uw=P.map(function(o){if(o.cum>pic)pic=o.cum;return o.cum-pic}), mn=Math.min.apply(null,uw);
  var n=P.length, X=function(i){return (i/(n-1)*100).toFixed(2)}, Y=function(v){return (3+(mn<0?v/mn:0)*23).toFixed(2)};
  var d=uw.map(function(v,i){return (i?'L':'M')+X(i)+' '+Y(v)}).join(' ');
  return '<svg class="st2-k-uw'+(mn<0?'':' nul')+'" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="100" y1="3" y2="3" class="z" vector-effect="non-scaling-stroke"/>'
    +(mn<0?'<path class="a" d="'+d+' L100 3 L0 3 Z"/><path class="l" d="'+d+'" vector-effect="non-scaling-stroke" pathLength="1"/>':'')+'</svg>';
}
/* Un instrument : son libellé à icône, sa valeur, l'écart avec la jumelle, ce qui l'explique et son petit
   dessin (anneau, balance, jauge, recul, série). Le même pour le pupitre et pour les plaques. */
function st2Cel(cls,ico,lab,val,dl,sub,viz,tip){
  return '<div class="st2-k'+(cls?' st2-kc-'+cls:'')+'"'+(tip?st2Tip(tip):'')+' tabindex="0"><dt>'+(ico?st2Ico(ico):'')+'<span>'+lab+'</span></dt><dd>'+val+'</dd>'
    +(dl?'<div class="st2-dl">'+dl+'</div>':'')+(sub?'<span class="st2-k-s">'+sub+'</span>':'')+(viz||'')+'</div>';
}
/* Les cinq instruments du pupitre : la valeur de la période, l'écart avec la jumelle et ce qui l'explique. */
function st2KsHTML(D,c,c0,court,tout,ind,Sr,Q){
  var B=D.B, E=D.EJ, E0=D.EJ0, J=D.J, cv=D.cov;
  // En « Depuis le début », la ligne de l'écart compare tes 30 derniers jours aux 30 d'avant.
  var ligne=function(d,fmt,f){
    if(!tout)return st2DeltaHTML(d,fmt)+'<span class="st2-av"> · avant '+(c0?f(c0):'—')+'</span>';
    return '<span class="st2-dl-p">30 derniers jours :</span> '+(c?'<b>'+f(c)+'</b> '+st2DeltaHTML(d,fmt):'aucune journée');
  };
  var noteT=tout?'<em>Depuis le début. La ligne du dessous : tes 30 derniers jours, comparés aux 30 d’avant.</em>':'';
  var avE=function(f){return E0&&E0.n?st2Cap(B.prec.lib)+' : '+f(E0):'Pas de période d’avant'};
  var cel=st2Cel;
  // 1. La réussite : l'anneau des journées vertes, le cran orange de l'équilibre.
  var tx=E.taux||0, sA=E.seuil, ok=E.marge!=null?E.marge>=0:tx>=50;
  var cran='';
  if(sA!=null&&isFinite(sA)){var ang=(sA/100*360-90)*Math.PI/180, p1=[32+19.5*Math.cos(ang),32+19.5*Math.sin(ang)], p2=[32+31.5*Math.cos(ang),32+31.5*Math.sin(ang)];
    cran='<line class="cr" x1="'+p1[0].toFixed(2)+'" y1="'+p1[1].toFixed(2)+'" x2="'+p2[0].toFixed(2)+'" y2="'+p2[1].toFixed(2)+'"/>'}
  var anneau='<span class="st2-k-an" aria-hidden="true"><svg viewBox="0 0 64 64"><circle class="f" cx="32" cy="32" r="25.5"/>'
    +(tx>0.2?'<circle class="v" cx="32" cy="32" r="25.5" pathLength="100" stroke-dasharray="'+Math.min(99.6,tx).toFixed(2)+' 100" transform="rotate(-90 32 32)"/>':'')+cran+'</svg></span>';
  var k1=cel('reu','cible','Journées vertes','<span class="st2-k-r">'+anneau+'<b class="st2-compte '+(ok?'st2-up':'st2-dn')+'" data-v="'+tx.toFixed(2)+'" data-f="pct">'+st2Pct(E.taux)+'</b></span>',
    ligne(ind[3].d,ST2_F.pct,function(x){return st2Pct(x.taux)}),
    E.seuil!=null?'équilibre à '+st2Pct(E.seuil)+' avec ton ratio':(E.ratio===Infinity?'aucune journée rouge':'aucune journée verte'),'',
    '<div class="a2-tt-h"><b>Journées vertes · '+st2Pct(E.taux)+'</b></div><div>'+E.g+' vertes sur '+a2Plur(E.n,'journée')+'.'+(E.seuil!=null?' Avec ton ratio de '+st2Nb(E.ratio,1)+', l’équilibre est à '+st2Pct(E.seuil)+' : le cran orange.':'')+'</div>'+(tout?noteT:'<em>'+avE(function(x){return st2Pct(x.taux)})+'</em>'));
  // 2. Le profit factor : la balance des gains et des pertes.
  var pf=E.pf, pfC=pf==null?'':pf===Infinity||pf>1.0001?'st2-up':pf<0.9999?'st2-dn':'st2-eq', mxB=Math.max(E.SG,E.SP,1e-9);
  var bal='<span class="st2-k-bal" aria-hidden="true"><span class="g"><i style="--l:'+(E.SP/mxB*100).toFixed(1)+'%"></i></span><span class="d"><i style="--l:'+(E.SG/mxB*100).toFixed(1)+'%"></i></span></span>'
    +'<span class="st2-k-bl"><em class="st2-dn">'+st2M(-E.SP)+'</em><em class="st2-up">'+st2M(E.SG,true)+'</em></span>';
  var k2=cel('pf','balance','Profit factor',pf!=null&&isFinite(pf)?'<b class="st2-compte '+pfC+'" data-v="'+pf.toFixed(3)+'" data-f="x">'+st2Pf(pf)+'</b>':'<b class="'+pfC+'">'+st2Pf(pf)+'</b>',
    ligne(ind[2].d,ST2_F.nb,function(x){return st2Pf(x.pf)}),'',bal,
    '<div class="a2-tt-h"><b>Profit factor par journée</b></div><div>Les gains des journées vertes divisés par les pertes des rouges : '+st2M(E.SG)+' / '+st2M(E.SP)+'. Au-dessus de 1, tu gagnes plus que tu ne perds.</div>'+(tout?noteT:'<em>'+avE(function(x){return st2Pf(x.pf)})+'</em>'));
  // 3. L'espérance par journée : une jauge centrée sur zéro.
  var es=E.esper||0, ech=Math.max(E.moyG||0,E.moyP||0,1e-9);
  var ctr='<span class="st2-k-ctr" aria-hidden="true"><i class="'+(es>=0?'g':'p')+'" style="--l:'+(Math.min(1,Math.abs(es)/ech)*50).toFixed(1)+'%"></i></span>';
  var k3=cel('esp','moy','Espérance par journée',E.esper==null?'<b>—</b>':'<b class="st2-compte '+st2Sgn(es)+'" data-v="'+es.toFixed(2)+'" data-f="usds">'+st2M(es,true)+'</b>',
    ligne(ind[1].d,ST2_F.usd,function(x){return st2M(x.esper,true)}),
    'gain moyen '+st2M(E.moyG)+' · perte moyenne '+st2M(E.moyP),ctr,
    '<div class="a2-tt-h"><b>Espérance par journée</b></div><div>Le net divisé par le nombre de journées : ce que vaut une journée en moyenne. La jauge va de −'+a2K(ech)+' à +'+a2K(ech)+'.</div>'+(tout?noteT:'<em>'+avE(function(x){return st2M(x.esper,true)})+'</em>'));
  // 4. Le plus gros recul : le cumul sous son plus haut.
  var qd=Q&&Q.dd, sub4=E.dd?(qd?'du '+st2JourCourt(qd.de)+' au '+st2JourCourt(qd.bas)+' · '+(qd.resorbe?'résorbé':'encore ouvert'):a2Plur(E.n,'journée')):'aucun recul '+B.sur;
  var k4=cel('rec','recul','Plus gros recul',E.dd?'<b class="st2-compte st2-dn" data-v="'+(-E.dd).toFixed(2)+'" data-f="usd">'+st2M(-E.dd)+'</b>':'<b>$0</b>',
    ligne(ind[4].d,ST2_F.usd,function(x){return x.dd?st2M(-x.dd):'$0'}),sub4,st2UwHTML(Sr),
    '<div class="a2-tt-h"><b>Plus gros recul</b></div><div>Le plus grand recul du cumul depuis un sommet, journée par journée, tous comptes additionnés.</div>'+(tout?noteT:'<em>'+avE(function(x){return x.dd?st2M(-x.dd):'$0'})+'</em>'));
  // 5. Les journées : combien, sur quoi, et la série des dix dernières.
  var der=J.slice(-10), sc=E.serieCours;
  var pips='<span class="st2-k-pips" aria-hidden="true">'+der.map(function(j){return '<i class="'+(j.v>0.005?'g':j.v<-0.005?'p':'z')+'"></i>'}).join('')+'</span>';
  var serie=sc>0?a2Plur(sc,'verte','vertes')+' d’affilée':sc<0?a2Plur(-sc,'rouge','rouges')+' d’affilée':'série neutre';
  var k5=cel('jrs','cal','Journées','<b class="st2-compte" data-v="'+J.length+'" data-f="n">'+J.length+'</b><small>'+(cv.nT?'· '+st2Nb(cv.nT,0)+' trade'+(cv.nT>1?'s':''):'')+'</small>',
    tout?'':'<span class="st2-av">avant '+(E0&&E0.n?a2Plur(E0.n,'journée'):'aucune journée')+'</span>',
    a2Plur(cv.seances,'séance')+' sur '+a2Plur(cv.comptes,'compte'),'<span class="st2-k-se">'+pips+'<em class="'+(sc>0?'st2-up':sc<0?'st2-dn':'')+'">'+serie+'</em></span>',
    '<div class="a2-tt-h"><b>'+a2Plur(J.length,'journée')+'</b></div><div>Une journée = toutes les séances d’une date, tous comptes additionnés ('+a2Plur(cv.seances,'séance')+' sur '+a2Plur(cv.comptes,'compte')+').</div><em>Les dix dernières : '+serie+'.</em>');
  return '<dl class="st2-ks">'+k1+k2+k3+k4+k5+'</dl>';
}
/* Le viseur du pupitre : la colonne la plus proche, son cumul et la jumelle au même moment ; survoler une
   barre du code-barres allume le même jour sur la courbe (et inversement). Flèches au clavier. */
function st2SalleViseur(h){
  var s=h.querySelector('.st2-salle'), c=s&&s.querySelector('.st2-sc:not(.vide):not(.fant)'), V=window._st2Sc;if(!c||!V||!V.pts.length)return;
  var P=V.pts, x=c.querySelector('.st2-sc-x'), pt=c.querySelector('.st2-sc-v'), cur=-1, lie='';
  var tip=function(){return document.getElementById('st2-tt')};
  var allume=function(k){if(lie===k)return;if(lie)s.querySelectorAll('[data-iso="'+lie+'"]').forEach(function(e){e.classList.remove('lie')});lie=k||'';
    if(k)s.querySelectorAll('[data-iso="'+k+'"]').forEach(function(e){e.classList.add('lie')});s.classList.toggle('lie-on',!!k)};
  var pose=function(i){var q=P[i];cur=i;c.classList.add('vise');x.style.left=(q.x*100)+'%';pt.style.left=(q.x*100)+'%';pt.style.top=(q.y*100)+'%';
    pt.className='st2-sc-v '+st2Sens(q.cum);allume(q.k)};
  var bulle=function(i,cx,cy){
    var q=P[i], t=tip();if(!t)return;var r=c.getBoundingClientRect();
    t.innerHTML='<div class="a2-tt-h"><b>'+a2E(q.lab)+'</b></div><div>Cumul <b class="'+st2Sgn(q.cum)+'">'+st2M(q.cum,true)+'</b></div>'
      +'<div>'+(V.unite==='jour'?'Ce jour ':'Cette '+V.unite+' ')+st2M(q.v,true)+(V.unite==='jour'&&q.c?' ('+a2Plur(q.c,'compte')+')':' ('+a2Plur(q.n,'journée')+')')+'</div>'
      +(q.g!=null&&V.prec?'<em>'+st2Cap(V.prec)+' au même moment : '+st2M(q.g,true)+'</em>':'');
    t.classList.add('on');
    var tr=t.getBoundingClientRect(), px=(cx!=null?cx:r.left+q.x*r.width), py=(cy!=null?cy:r.top+q.y*r.height), X=px+14, Y=py-tr.height-12;
    if(X+tr.width>innerWidth-8)X=px-tr.width-14;if(Y<8)Y=py+18;
    t.style.transform='translate('+Math.max(8,X)+'px,'+Y+'px)';
  };
  var montre=function(i,cx,cy){if(i<0||i>=P.length)return;pose(i);bulle(i,cx,cy)};
  var proche=function(cx){var r=c.getBoundingClientRect(), f=(cx-r.left)/r.width, b=0, bd=9;P.forEach(function(q,i){var d=Math.abs(q.x-f);if(d<bd){bd=d;b=i}});return b};
  var cache=function(){c.classList.remove('vise');allume('');var t=tip();if(t)t.classList.remove('on');cur=-1};
  c.onpointermove=function(e){montre(proche(e.clientX),e.clientX,e.clientY)};
  c.onpointerdown=function(e){montre(proche(e.clientX),e.clientX,e.clientY)};
  c.onpointerleave=function(e){if(e.pointerType==='mouse')cache()};
  c.onblur=cache;
  c.onfocus=function(){montre(cur<0?P.length-1:cur)};
  c.onkeydown=function(e){if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'&&e.key!=='Home'&&e.key!=='End')return;e.preventDefault();
    var i=e.key==='Home'?0:e.key==='End'?P.length-1:(cur<0?P.length-1:cur+(e.key==='ArrowRight'?1:-1));montre(Math.max(0,Math.min(P.length-1,i)))};
  // Le code-barres : la barre survolée allume son jour sur la courbe (sa bulle à elle s'ouvre seule).
  var idx={};P.forEach(function(q,i){idx[q.k]=i});
  s.querySelectorAll('.st2-cb i[data-iso]').forEach(function(b){
    var i=idx[b.getAttribute('data-iso')];if(i==null)return;
    b.onpointerenter=function(){pose(i)};
    b.onpointerleave=function(){c.classList.remove('vise');allume('')};
    b.onfocus=function(){pose(i)};
    b.onblur=function(){c.classList.remove('vise');allume('')};
  });
}

/* ─── 6. Le mot du coach ─── */
/* Le gros chiffre d'un constat dit la même chose que son titre (c.fig) ; la sous-ligne
   (c.sous) donne l'autre lecture utile, jamais une projection. */
function st2CtFig(c){
  var f=c.fig;
  if(!f){if(c.impact==null||(c.type!=='fuite'&&!(c.impact>0)))return '';
    f={v:c.type==='fuite'?st2M(-c.impact):st2M(c.impact,true)}}
  var cls=f.cls||(c.type==='fuite'?'st2-dn':c.type==='force'?'st2-up':'st2-or-t');
  return '<div class="st2-ct-m"><b class="'+cls+'">'+f.v+'</b>'+(f.u?'<span>'+a2E(f.u)+'</span>':'')+'</div>'
    +(c.sous?'<p class="st2-ct-s">'+st2Nw(a2E(c.sous))+'</p>':'');
}
function st2CtFiable(c){
  return '<span class="st2-fi'+(c.fiable?' ok':'')+'"'+st2Tip('<div class="a2-tt-h"><b>'+(c.fiable?'Solide':'À confirmer')+'</b></div><div>'+(c.fiable?'Lu sur '+c.n+' cas : assez pour s’y fier.':'Lu sur '+c.n+' cas : il en faut 30 pour s’y fier. À revoir avec plus de séances.')+'</div>')+' tabindex="0">'+(c.fiable?'Solide':'À confirmer ('+c.n+')')+'</span>';
}
function st2CtBouton(c,i,petit){
  if(!c.regle)return '';
  if(st2RegleDeja(c.regle))return '<button type="button" class="'+(petit?'a2-lien st2-deja st2-ct-mini':'a2-btn st2-deja')+'" disabled>✓ Dans tes règles</button>';
  return petit?'<button type="button" class="a2-lien st2-ct-mini" onclick="st2Regle('+i+',this)">'+a2Ico('plus')+'Ajouter cette règle</button>'
    :'<button type="button" class="a2-btn st2-or" onclick="st2Regle('+i+',this)">Ajouter à ma Discipline</button>';
}
function st2Min(t){t=String(t||'');return t.charAt(0).toLowerCase()+t.slice(1)}
function st2CarteCt(D,c,i,role,compact,sansAction){
  var ico=c.type==='fuite'?'fuite':c.type==='force'?'force':'piste';
  return '<article class="st2-ct '+c.type+(compact?' compact':'')+'">'
    +'<div class="st2-ct-t"><span class="st2-ct-i" aria-hidden="true">'+st2Ico(ico)+'</span><em>'+(role||(c.type==='fuite'?'Fuite':c.type==='force'?'Force':'Piste'))+'</em>'+st2CtFiable(c)+'</div>'
    +'<h3>'+st2Nw(a2E(c.titre))+'</h3>'+(compact?'':st2CtFig(c))
    +'<p class="st2-ct-p">'+st2Nw(a2E(c.preuve))+'</p>'
    +(c.action&&!sansAction?'<p class="st2-ct-a">À faire : '+st2Nw(a2E(st2Min(c.action.replace(/\.$/,''))))+'</p>':'')
    +'<div class="st2-ct-b">'+(sansAction?'':st2CtBouton(c,i))
      +'<button type="button" class="a2-lien" data-aller="'+c.sec+'" data-flash>Voir le détail'+a2Ico('fleche')+'</button>'
    +'</div></article>';
}
/* Une carte du coach sans constat (aucune fuite, aucune force) : son icône, son rôle, ce qui manque. */
function st2CarteVide(type,role,titre,txt){
  return '<article class="st2-ct '+type+' vide"><div class="st2-ct-t"><span class="st2-ct-i" aria-hidden="true">'+st2Ico(type==='fuite'?'fuite':'force')+'</span><em>'+role+'</em></div>'
    +'<h3>'+titre+'</h3><p class="st2-ct-p">'+txt+'</p></article>';
}
/* « À faire à ta prochaine séance » : le geste, la règle, d'où il vient (la fuite visée, son
   montant mesuré, l'échantillon), puis un second geste s'il existe. */
function st2FaireHTML(D,K,idx){
  var f=K.fuites[0], fo=K.forces[0], B=D.B, h='';
  if(f){
    h+='<div class="st2-ct-f"><b>'+st2Nw(a2E(f.action||f.titre))+'</b>'+(f.regle?'<span class="st2-ct-r">'+st2Ico('bouclier')+'<span>Règle : '+a2E(f.regle)+'</span></span>':'')+'</div>';
    h+='<p class="st2-ct-src"><span class="st2-ct-src-l">Elle vise ta fuite n°1</span>, mesurée sur '+a2E(f.ech||a2Plur(f.n,'cas'))+'.</p>';
    // Le second geste : la fuite suivante qui a une règle (sinon une action).
    var f2=null;K.fuites.slice(1).forEach(function(c){if(!f2&&c.regle&&c.regle!==f.regle)f2=c});
    if(!f2)K.fuites.slice(1).forEach(function(c){if(!f2&&c.action)f2=c});
    if(f2){var m2=f2.fig?f2.fig.v:st2M(-f2.impact);
      h+='<div class="st2-ct-2"><p><span class="st2-ct-src-l">Ensuite :</span> '+st2Nw(a2E(st2Min((f2.action||f2.titre).replace(/\.$/,''))))+' <i class="st2-dn st2-nw">('+m2+')</i></p>'+st2CtBouton(f2,idx(f2),true)+'</div>';
    }
  }else{
    var sg=st2Sig(D);
    if(sg&&sg.regles)h+='<div class="st2-ct-f"><b>Garde ta recette : '+a2Plur(sg.regles.n,'trade')+' max, premier trade avant '+st2H(sg.regles.debut)+'</b><span>Lu sur tes '+sg.k+' meilleures séances.</span></div>';
    else h+='<div class="st2-ct-f"><b>Rien ne fuit sur cette période.</b><span>Garde les mêmes réflexes à ta prochaine séance.</span></div>';
    if(fo)h+='<p class="st2-ct-src"><span class="st2-ct-src-l">À garder :</span> '+st2Nw(a2E(fo.titre.charAt(0).toLowerCase()+fo.titre.slice(1)))+' ('+a2E(fo.ech||a2Plur(fo.n,'cas'))+').</p>';
  }
  return h;
}
function st2CoachHTML(D){
  var K=D.cts;if(!K||!K.tous.length||D.periodeVide)return '';
  var f=K.fuites[0], fo=K.forces[0], B=D.B, idx=function(c){return K.tous.indexOf(c)};
  var corps='<div class="st2-ct-g">'
      +(f?st2CarteCt(D,f,idx(f),'Ta fuite n°1',false,true):st2CarteVide('fuite','Ta plus grosse fuite','Aucune fuite chiffrée','Aucun réflexe ne te coûte assez '+B.sur+' pour être signalé.'))
      +(fo?st2CarteCt(D,fo,idx(fo),'Ta plus grande force'):st2CarteVide('force','Ta plus grande force','Pas encore de force nette','Il faut un peu plus de séances pour en dégager une.'))
      +'<article class="st2-ct faire"><div class="st2-ct-t"><span class="st2-ct-i" aria-hidden="true">'+st2Ico('faire')+'</span><em>À faire à ta prochaine séance</em></div>'+st2FaireHTML(D,K,idx)
        +(f&&f.regle?'<div class="st2-ct-b">'+st2CtBouton(f,idx(f))+'</div>':'')
      +'</article>'
    +'</div>';
  if(K.tous.length>2){
    corps+='<div class="st2-ct-pied"><button type="button" class="a2-btn" aria-expanded="'+(ST2.cts?'true':'false')+'" onclick="st2CtsBascule()">'+(ST2.cts?'Replier les constats':'Tous les constats ('+K.tous.length+')')+a2Ico('fleche')+'</button></div>';
    if(ST2.cts)corps+='<div class="st2-cts">'+K.tous.map(function(c,i){return st2CarteCt(D,c,i,'',true)}).join('')+'</div>';
  }
  return st2SecHTML('coach','Le mot du coach <span class="a2-n">'+K.tous.length+'</span>','Ce qui fuit, ce qui marche, et quoi changer à ta prochaine séance. Rien n’est prédit : tout est lu '+B.sur+'.','',corps,'',{ico:'coach',mot:'Coach'});
}

/* ─── 7. La courbe ─── */
function st2CourbeHTML(D){
  if(D.periodeVide)return '';
  var B=D.B, J=D.J, S=D.S, auj=D.auj;
  var rail='<div class="a2-rail st2-pas" role="tablist" aria-label="Pas de la courbe" data-carre data-st2-rail>'+[['cumul','Cumul'],['jour','Journées'],['semaine','Semaines'],['mois','Mois']].map(function(x){
    var on=ST2.pas===x[0];return '<button type="button" role="tab" aria-selected="'+on+'"'+(on?' class="on"':'')+' onclick="st2Pas(\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div>';
  var o={ico:'courbe',mot:'Courbe'};
  if(J.length<2)return st2SecHTML('courbe','La courbe','Le P&amp;L cumulé de tes journées, avec la période d’avant en fantôme.',rail,
    '<div class="a2-vide st2-vide-c">'+st2Ico('courbe')+'<b>Il faut deux journées pour tracer une courbe</b><span>Chaque séance datée ajoute un point ; payouts, validations et comptes cramés s’y posent en jalons.</span></div>','',o);
  // Le sommet et la pire descente se relisent sur les seuls points datés jusqu'à aujourd'hui :
  // une séance datée dans le futur ou sans date n'y entre pas.
  var pts=((S.equity&&S.equity.courbe)||[]).filter(function(p){return p.d<=auj});
  var Q=D._eq=st2Equity(pts), dd=Q.dd, netP=D.EJ.net;
  var fin=pts.length?pts[pts.length-1].v:0;
  var p;
  // Le niveau atteint et l'écart au sommet, chacun nommé : le niveau est le net de la période.
  var enCours=!B.a||B.a>=auj;
  if(Q.sommet>0&&fin<Q.sommet-0.005)p='Sommet à '+st2M(Q.sommet,true)+' le '+st2Jour(Q.sommetD)+' ; '+(enCours?'tu es aujourd’hui à ':'tu finis la période à ')+st2M(fin,true)+', soit '+st2M(Q.sommet-fin)+' sous ce sommet.';
  else if(Q.sommet>0)p='Tu es à ton sommet.';
  else p='Le cumul n’a pas encore dépassé zéro '+B.sur+'.';
  if(dd&&!dd.resorbe)p+=' Une descente de '+st2M(-dd.mt)+' est encore ouverte depuis le '+st2Jour(dd.de)+'.';
  var corps=ST2.pas==='cumul'?st2CumulHTML(D,pts):st2BarresHTML(D,ST2.pas);
  // Les cinq instruments : le sommet, où tu en es, la pire descente, le temps sous le sommet, la récupération.
  var ddt=dd?'du '+st2JourCourt(dd.de)+' au '+st2JourCourt(dd.bas):'aucune';
  var sous=Q.sommet>0&&fin<Q.sommet-0.005;
  var cel=st2Cel;
  corps+='<dl class="st2-ks st2-co-k">'
    +cel('','force','Sommet',Q.sommet>0?'<b class="st2-compte st2-up" data-v="'+Q.sommet.toFixed(2)+'" data-f="usds">'+st2M(Q.sommet,true)+'</b>':'<b>$0</b>','',Q.sommet>0?'le '+st2Jour(Q.sommetD):'le cumul n’a pas dépassé zéro','',
      '<div class="a2-tt-h"><b>Sommet</b></div><div>Le plus haut du cumul '+B.sur+(Q.sommetD&&Q.sommet>0?', le '+st2Jour(Q.sommetD):'')+'.</div>')
    +cel('','cible',enCours?'Aujourd’hui':'Fin de période','<b class="'+st2Sgn(fin)+'">'+st2M(fin,true)+'</b>','',sous?st2M(Q.sommet-fin)+' sous le sommet':Q.sommet>0?'au sommet':'sous zéro depuis le début','',
      '<div class="a2-tt-h"><b>'+(enCours?'Aujourd’hui':'Fin de période')+'</b></div><div>Le cumul '+(enCours?'à ce jour':'au dernier jour de la période')+' : '+st2M(fin,true)+'.</div>'+(sous?'<em>'+st2M(Q.sommet-fin)+' sous ton sommet du '+st2JourCourt(Q.sommetD)+'</em>':''))
    +cel('','recul','Pire descente',dd?'<b class="st2-compte st2-dn" data-v="'+(-dd.mt).toFixed(2)+'" data-f="usd">'+st2M(-dd.mt)+'</b>':'<b>$0</b>','',dd?ddt+' · '+(dd.resorbe?'résorbée en '+a2Plur(dd.jours,'jour'):'encore ouverte'):'aucune descente','',
      '<div class="a2-tt-h"><b class="st2-dn">Pire descente</b></div><div>'+(dd?st2M(-dd.mt)+' '+ddt+(dd.resorbe?', résorbée en '+a2Plur(dd.jours,'jour'):', encore ouverte'):'Aucune descente sur la période.')+'</div>')
    +cel('','cal','Sous le sommet','<b>'+(Q.sousLeHaut||0)+'</b><small>journée'+((Q.sousLeHaut||0)>1?'s':'')+'</small>','','sur '+a2Plur(J.length,'journée'),'<span class="st2-k-jg p" aria-hidden="true"><i style="--l:'+(J.length?Math.min(100,(Q.sousLeHaut||0)/J.length*100):0).toFixed(1)+'%"></i></span>',
      '<div class="a2-tt-h"><b>Sous le sommet</b></div><div>Les journées où le cumul était sous son plus haut.</div>')
    +cel('','moy','Récupération','<b>'+(dd&&dd.mt>0&&netP>0?st2X(netP/dd.mt):'—')+'</b>','',dd&&dd.mt>0&&netP<=0?'pas de gain net':'net / pire descente','',
      '<div class="a2-tt-h"><b>Facteur de récupération</b></div><div>Ce que tu as gagné pour chaque dollar de descente encaissé.</div><em>'+st2M(netP,true)+' / '+(dd?st2M(dd.mt):'$0')+'</em>')
    +'</dl><em class="st2-note">Tous comptes additionnés : le drawdown qui compte pour une prop firm se lit compte par compte, sur le tableau de bord.</em>';
  return st2SecHTML('courbe','La courbe',p,rail,corps,'',o);
}
/* Le sommet, la pire descente et les journées sous le sommet d'une suite de cumuls (comme statsCalc). */
function st2Equity(pts){
  var pic=0, picD=pts.length?pts[0].d:'', ouvert=null, pire={mt:0}, sous=0;
  pts.forEach(function(q){
    if(q.v>=pic){pic=q.v;picD=q.d;if(ouvert){ouvert.fin=q.d;if(ouvert.mt>pire.mt)pire=ouvert;ouvert=null}}
    else{sous++;var b=pic-q.v;if(!ouvert)ouvert={mt:b,de:picD,bas:q.d,fin:'',pic:pic};else if(b>ouvert.mt){ouvert.mt=b;ouvert.bas=q.d}}
  });
  if(ouvert&&ouvert.mt>pire.mt)pire=ouvert;
  var der=pts.length?pts[pts.length-1].d:'';
  var jours=function(a,b){return a&&b?Math.max(0,Math.round(st2Num(b)-st2Num(a))):0};
  return {sommet:pic,sommetD:picD,sousLeHaut:sous,fin:pts.length?pts[pts.length-1].v:0,
    dd:pire.mt>0?{mt:pire.mt,de:pire.de,bas:pire.bas,fin:pire.fin,resorbe:!!pire.fin,picVal:pire.pic,jours:typeof ecartJours==='function'?ecartJours(pire.de,pire.fin||der):jours(pire.de,pire.fin||der)}:null};
}
/* Des graduations rondes entre deux valeurs (la gouttière des montants des graphiques). */
function st2Grad(mn,mx,n){
  var e=(mx-mn)||1, brut=e/(n||4), p=Math.pow(10,Math.floor(Math.log10(brut))), q=brut/p;
  var pas=(q<=1?1:q<=2?2:q<=2.5?2.5:q<=5?5:10)*p, l=[];
  for(var v=Math.ceil(mn/pas-1e-9)*pas;v<=mx+1e-9;v+=pas)l.push(Math.round(v*100)/100);
  return l;
}
/* La gouttière et la grille : un montant court par graduation, le zéro plus net. */
function st2GrilleHTML(ticks,Y,H,W){
  var gy='', gl='';
  ticks.forEach(function(v){var y=Y(v);if(y<-1||y>H+1)return;
    gy+='<span'+(Math.abs(v)<1e-9?' class="z"':'')+' style="top:'+(y/H*100).toFixed(2)+'%">'+st2Yk(v)+'</span>';
    if(Math.abs(v)>1e-9)gl+='<line class="st2-co-gl" x1="0" x2="'+W+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'" vector-effect="non-scaling-stroke"/>'});
  return {gy:'<div class="st2-co-gy" aria-hidden="true">'+gy+'</div>',gl:gl};
}
function st2CumulHTML(D,pts){
  var B=D.B, S=D.S, W=1000, H=300;
  if(!pts.length)return '';
  var de=B.de||st2Dec(pts[0].d,0), a=B.a||pts[pts.length-1].d;
  var x0=st2Num(de)-1, x1=Math.max(st2Num(a),x0+1);
  var P=[{d:st2Dec(de,-1),v:0}].concat(pts);
  // Le fantôme : la période d'avant, ramenée à la même position relative.
  var G=null;
  if(B.prec&&D.S0&&D.S0.equity){
    var gp=(D.S0.equity.courbe||[]).filter(function(q){return q.d>=B.prec.de&&q.d<=B.prec.a});
    if(gp.length){var g0=st2Num(B.prec.de)-1, g1=Math.max(st2Num(B.prec.a),g0+1);
      G=[{r:0,v:0,d:st2Dec(B.prec.de,-1)}].concat(gp.map(function(q){return {r:(st2Num(q.d)-g0)/(g1-g0),v:q.v,d:q.d}}))}
  }
  var vals=P.map(function(q){return q.v}).concat(G?G.map(function(q){return q.v}):[]).concat([0]);
  var mn=Math.min.apply(null,vals), mx=Math.max.apply(null,vals), pad=(mx-mn||1)*.1;mn-=pad;mx+=pad;
  var X=function(d){return (st2Num(d)-x0)/(x1-x0)*W}, Y=function(v){return H-(v-mn)/(mx-mn)*H};
  var y0=Y(0);
  var line=P.map(function(q,i){return (i?'L':'M')+X(q.d).toFixed(1)+' '+Y(q.v).toFixed(1)}).join(' ');
  var aire=line+' L'+X(P[P.length-1].d).toFixed(1)+' '+y0.toFixed(1)+' L'+X(P[0].d).toFixed(1)+' '+y0.toFixed(1)+' Z';
  var U='st2k'+(window.ST2_UID=(window.ST2_UID||0)+1);
  // Les creux sous le plus haut courant ; la pire descente plus marquée.
  var creux='', haut=P[0].v, run=null, runs=[];
  P.forEach(function(q,i){
    if(q.v>=haut-0.005){if(run){run.pts.push(q);runs.push(run);run=null}haut=Math.max(haut,q.v)}
    else{if(!run)run={h:haut,pts:[P[i-1]]};run.pts.push(q)}
  });
  if(run)runs.push(run);
  var dd=D._eq&&D._eq.dd;
  runs.forEach(function(r){
    var pire=dd&&r.pts.some(function(q){return q.d===dd.bas});
    var poly='M'+X(r.pts[0].d).toFixed(1)+' '+Y(r.h).toFixed(1)+' L'+X(r.pts[r.pts.length-1].d).toFixed(1)+' '+Y(r.h).toFixed(1)
      +r.pts.slice().reverse().map(function(q){return ' L'+X(q.d).toFixed(1)+' '+Y(q.v).toFixed(1)}).join('')+' Z';
    creux+='<path d="'+poly+'" class="st2-co-cx'+(pire?' pire':'')+'"/>';
  });
  var ghost='';
  if(G)ghost='<path class="st2-co-gh" d="'+G.map(function(q,i){return (i?'L':'M')+(q.r*W).toFixed(1)+' '+Y(q.v).toFixed(1)}).join(' ')+'" vector-effect="non-scaling-stroke"/>';
  var gr=st2GrilleHTML(st2Grad(mn,mx,st2Mobile()?3:4),Y,H,W);
  var svg='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true" data-carre>'
    +'<defs><clipPath id="'+U+'h"><rect x="-10" y="-20" width="'+(W+20)+'" height="'+Math.max(0,y0+20).toFixed(1)+'"/></clipPath>'
    +'<clipPath id="'+U+'b"><rect x="-10" y="'+y0.toFixed(1)+'" width="'+(W+20)+'" height="'+Math.max(0,H-y0+20).toFixed(1)+'"/></clipPath></defs>'
    +gr.gl+'<line x1="0" x2="'+W+'" y1="'+y0.toFixed(1)+'" y2="'+y0.toFixed(1)+'" class="st2-co-0" vector-effect="non-scaling-stroke"/>'
    +'<g class="st2-co-aire"><path class="g" d="'+aire+'" clip-path="url(#'+U+'h)"/><path class="p" d="'+aire+'" clip-path="url(#'+U+'b)"/></g>'
    +creux+ghost
    +'<path d="'+line+'" class="st2-co-l hausse" clip-path="url(#'+U+'h)" vector-effect="non-scaling-stroke" pathLength="1"/>'
    +'<path d="'+line+'" class="st2-co-l baisse" clip-path="url(#'+U+'b)" vector-effect="non-scaling-stroke" pathLength="1"/>'
    +'</svg>';
  // Les étiquettes en HTML : rien ne se déforme.
  var pc=function(v){return (v/W*100).toFixed(2)+'%'}, pcy=function(v){return (v/H*100).toFixed(2)+'%'};
  var lab='';
  var Q=D._eq;
  if(Q&&Q.sommet>0&&Q.sommetD){var xs=X(Q.sommetD);lab+='<span class="st2-co-som'+(xs>W*.85?' fin':xs<W*.15?' deb':'')+'" style="left:'+pc(xs)+';top:'+pcy(Y(Q.sommet))+'">Sommet '+st2M(Q.sommet)+'</span>'}
  if(dd&&dd.bas){var xb=X(dd.bas), yb=(Y(dd.picVal!=null?dd.picVal:0)+Y((dd.picVal||0)-dd.mt))/2;lab+='<span class="st2-co-acc'+(xb>W*.88?' fin':xb<W*.08?' deb':'')+'" style="left:'+pc(xb)+';top:'+pcy(yb)+'">'+st2M(-dd.mt)+'</span>'}
  // Le dernier point : il respire.
  var der=P[P.length-1];lab+='<i class="st2-co-fin '+st2Sens(der.v)+'" style="left:'+pc(X(der.d))+';top:'+pcy(Y(der.v))+'"></i>';
  // Les points du viseur
  var nJ={};D.J.forEach(function(j){nJ[j.iso]=j});
  var vis=pts.map(function(q){
    var r=(st2Num(q.d)-x0)/(x1-x0), gv=null;
    if(G){for(var i=0;i<G.length;i++){if(G[i].r<=r+1e-9)gv=G[i].v;else break}}
    var j=nJ[q.d];
    return {x:r,y:Y(q.v)/H,d:q.d,cum:q.v,v:j?j.v:0,n:j?j.n:0,g:gv};
  });
  window._st2Vis={pts:vis,prec:B.prec?B.prec.lib:''};
  // La piste des jalons : les jalons trop proches à l'écran (moins de 28 px) se réunissent
  // en une seule pastille « ×N » ; sa bulle les liste, une seule étape de tabulation par groupe.
  var mil=S.milJour||{}, jal='', TY=[['payout','$','Payout'],['valide','✓','Validé'],['crame','✕','Cramé']];
  var noms=function(l){return l.map(function(n){return a2E(st2Nom(D.data,n))}).join(', ')};
  var grp=[];
  Object.keys(mil).filter(function(iso){return iso<=D.auj&&(!B.de||(iso>=B.de&&iso<=B.a))}).sort().forEach(function(iso){
    var m=mil[iso], types=TY.filter(function(t){return m[t[0]]&&m[t[0]].length});
    if(!types.length)return;
    grp.push({x:X(iso)/W*100,n:st2Sum(types,function(t){return m[t[0]].length}),j:[{iso:iso,m:m,types:types}]});
  });
  // Une pastille « ×NN » fait près de 34 px : on les regroupe en dessous de cet écart, une fois
  // ramenées dans le cadre (la dernière ne chevauche plus sa voisine contre le bord).
  var pw=Math.max(200,st2Larg()-(st2Mobile()?28:48)-(st2Mobile()?54:76)), ecart=36/pw*100, bord=17/pw*100;
  grp.forEach(function(g){g.x=Math.max(bord,Math.min(100-bord,g.x))});
  for(var gi=1;gi<grp.length;gi++){
    if(grp[gi].x-grp[gi-1].x<ecart){
      var a1=grp[gi-1], b1=grp[gi];
      a1.x=(a1.x*a1.j.length+b1.x*b1.j.length)/(a1.j.length+b1.j.length);a1.n+=b1.n;a1.j=a1.j.concat(b1.j);
      grp.splice(gi,1);gi=Math.max(0,gi-2);
    }
  }
  grp.forEach(function(g){
    var ty={};g.j.forEach(function(e){e.types.forEach(function(t){ty[t[0]]=t})});
    var tl=Object.keys(ty), t0=ty[tl[0]], cl=tl.length>1?'mix':tl[0];
    var lignes=g.j.slice(0,8).map(function(e){return '<div><b>'+st2JourCourt(e.iso)+'</b> · '+e.types.map(function(t){return t[2]+(e.m[t[0]].length>1?'s':'')+' : '+noms(e.m[t[0]])}).join(' · ')+'</div>'}).join('');
    var tip='<div class="a2-tt-h"><b>'+(g.j.length>1?a2Plur(g.n,'jalon')+' · du '+st2JourCourt(g.j[0].iso)+' au '+st2JourCourt(g.j[g.j.length-1].iso):st2Jour(g.j[0].iso))+'</b></div>'+lignes
      +(g.j.length>8?'<em>et '+a2Plur(g.j.length-8,'autre journée','autres journées')+'</em>':'');
    var x=Math.max(bord,Math.min(100-bord,g.x));
    jal+='<span class="st2-jal '+cl+'" style="left:'+x.toFixed(2)+'%;--q:'+grp.indexOf(g)+'"'+st2Tip(tip)+' tabindex="0" aria-label="'+a2E(a2Plur(g.n,'jalon'))+'">'+(g.n>1?'×'+g.n:t0[1])+'</span>';
  });
  var aria='P&L cumulé de '+a2Plur(D.J.length,'journée')+', net '+st2M(D.EJ.net,true)+(Q&&Q.sommet>0?', sommet '+st2M(Q.sommet,true):'');
  var leg='<div class="st2-co-leg" aria-hidden="true"><span class="l '+st2Sens(D.EJ.net)+'"><i></i>'+st2Cap(B.code==='tout'?'toute ton histoire':B.lib)+'</span>'
    +(G?'<span class="g"><i></i>'+st2Cap(B.prec.lib)+' ('+st2M(G[G.length-1].v,true)+')</span>':'')
    +(dd?'<span class="r"><i></i>Sous le sommet</span>':'')
    +(jal?'<span class="j"><i></i>Payouts, validations et comptes cramés</span>':'')+'</div>';
  return '<div class="st2-co-gr" data-carre tabindex="0" role="img" aria-label="'+a2E(aria)+'">'+gr.gy
    +'<div class="st2-co-z">'+svg+'<div class="st2-co-lab">'+lab+'</div><div class="st2-vis" aria-hidden="true"><i class="l"></i><i class="p"></i></div></div></div>'
    +(jal?'<div class="st2-jals" data-carre>'+jal+'</div>':'')
    +'<div class="st2-ax">'+st2AxeDates(st2Dec(de,-1),a,de)+'</div>'+leg;
}
/* Les dates de l'axe. Le premier repère porte la date du début (le zéro est posé un pas avant) ;
   l'année s'ajoute quand l'axe chevauche deux années. */
function st2AxeDates(de,a,ancre){
  var n0=st2Num(de), n1=Math.max(st2Num(a),n0+1), N=st2Mobile()?3:5, out='', an=String(ancre||de).slice(0,4)!==String(a).slice(0,4);
  for(var i=0;i<N;i++){var d=i===0&&ancre?ancre:st2Dec(de,Math.round((n1-n0)*i/(N-1)));out+='<span>'+(an?st2Jour(d):st2JourCourt(d))+'</span>'}
  return out;
}
function st2BarresHTML(D,pas){
  var J=D.J, pan={}, ordre=[];
  J.forEach(function(j){
    var k=pas==='semaine'?(typeof semaineDe==='function'?semaineDe(j.iso):j.iso):pas==='mois'?j.iso.slice(0,7):j.iso;
    if(!pan[k]){pan[k]={k:k,v:0,n:0,c:0,t:0};ordre.push(k)}
    var o=pan[k];o.v+=j.v;o.n++;o.c=Math.max(o.c,j.n);o.t+=j.t;
  });
  var L=ordre.sort().map(function(k){return pan[k]}), W=1000, H=300;
  var hi=Math.max.apply(null,L.map(function(x){return Math.max(0,x.v)}).concat([0])), lo=Math.min.apply(null,L.map(function(x){return Math.min(0,x.v)}).concat([0]));
  if(hi-lo===0)hi=1;
  var pad=(hi-lo)*.08, mx=hi+(hi>0?pad:0), mn=lo-(lo<0?pad:0);
  var Y=function(v){return H-(v-mn)/(mx-mn)*H}, y0=Y(0), n=L.length, bw=W/n, w=Math.max(1.5,Math.min(bw*.62,56));
  var lib=function(x){return pas==='semaine'?(typeof libSemaine==='function'?libSemaine(x.k):'Semaine du '+st2JourCourt(x.k)):pas==='mois'?st2Cap(A2_MOIS_L[+x.k.slice(5,7)-1])+' '+x.k.slice(0,4):st2Jour(x.k)};
  var bars=L.map(function(x,i){
    var hh=Math.max(2,Math.abs(Y(x.v)-y0)), y=x.v>=0?y0-hh:y0, cx=i*bw+(bw-w)/2;
    var tip=st2Tip('<div class="a2-tt-h"><b class="'+st2Sgn(x.v)+'">'+st2M(x.v,true)+'</b></div><div>'+lib(x)+'</div><em>'+(pas==='jour'?a2Plur(x.c,'compte'):a2Plur(x.n,'journée'))+(x.t?' · '+a2Plur(x.t,'trade'):'')+'</em>');
    return '<rect class="'+(x.v>0?'p':x.v<0?'n':'z')+'" x="'+cx.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+hh.toFixed(1)+'" rx="2.5" style="--d:'+Math.min(600,i*12)+'ms"'+tip+' tabindex="0"'
      +(pas==='jour'?' role="button" data-kal="'+x.k+'"':'')+' aria-label="'+a2E(lib(x)+', '+st2M(x.v,true))+'" vector-effect="non-scaling-stroke"/>';
  }).join('');
  var best=L.reduce(function(b,x){return !b||x.v>b.v?x:b},null);
  var aria='P&L par '+(pas==='jour'?'journée':pas)+(best?', meilleur '+lib(best)+', '+st2M(best.v,true):'');
  var ax='', N=Math.min(st2Mobile()?3:6,n);
  for(var i=0;i<N;i++){var x=L[Math.round((n-1)*i/Math.max(1,N-1))];ax+='<span>'+(pas==='mois'?A2_MOIS[+x.k.slice(5,7)-1]+' '+x.k.slice(2,4):st2JourCourt(x.k))+'</span>'}
  var gr=st2GrilleHTML(st2Grad(mn,mx,st2Mobile()?3:4),Y,H,W);
  return '<div class="st2-co-gr st2-co-bars" data-carre role="img" aria-label="'+a2E(aria)+'">'+gr.gy+'<div class="st2-co-z"><svg class="st2-bars" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" data-carre>'
    +gr.gl+'<line x1="0" x2="'+W+'" y1="'+y0.toFixed(1)+'" y2="'+y0.toFixed(1)+'" class="st2-co-0" vector-effect="non-scaling-stroke"/>'+bars+'</svg></div></div>'
    +'<div class="st2-ax">'+ax+'</div>';
}
/* Le viseur de la courbe : la journée la plus proche, son cumul, et la période d'avant au même moment. */
function st2Viseurs(h){
  var g=h.querySelector('.st2-co-gr:not(.st2-co-bars)');if(!g||!window._st2Vis)return;
  var V=window._st2Vis, P=V.pts;if(!P.length)return;
  var vis=g.querySelector('.st2-vis'), l=vis.querySelector('.l'), pt=vis.querySelector('.p'), cur=-1;
  var tip=function(){return document.getElementById('st2-tt')};
  var zone=g.querySelector('.st2-co-z')||g;
  var montre=function(i,cx,cy){
    if(i<0||i>=P.length)return;cur=i;var q=P[i], r=zone.getBoundingClientRect();
    vis.classList.add('on');l.style.left=(q.x*100)+'%';pt.style.left=(q.x*100)+'%';pt.style.top=(q.y*100)+'%';pt.className='p '+st2Sens(q.cum);
    var t=tip();if(!t)return;
    t.innerHTML='<div class="a2-tt-h"><b>'+st2Jour(q.d)+'</b></div><div>Cumul <b class="'+st2Sgn(q.cum)+'">'+st2M(q.cum,true)+'</b></div>'
      +'<div>Ce jour '+st2M(q.v,true)+(q.n?' ('+a2Plur(q.n,'compte')+')':'')+'</div>'+(q.g!=null?'<em>'+st2Cap(V.prec)+' au même moment : '+st2M(q.g,true)+'</em>':'');
    t.classList.add('on');
    var tr=t.getBoundingClientRect(), x=(cx!=null?cx:r.left+q.x*r.width)+14, y=(cy!=null?cy:r.top+q.y*r.height)-tr.height-12;
    if(x+tr.width>innerWidth-8)x=x-tr.width-28;if(y<8)y=(cy!=null?cy:r.top+q.y*r.height)+18;
    t.style.transform='translate('+Math.max(8,x)+'px,'+y+'px)';
  };
  var proche=function(cx){var r=zone.getBoundingClientRect(), f=(cx-r.left)/r.width, b=0, bd=9;
    P.forEach(function(q,i){var d=Math.abs(q.x-f);if(d<bd){bd=d;b=i}});return b};
  var cache=function(){vis.classList.remove('on');var t=tip();if(t)t.classList.remove('on');cur=-1};
  g.addEventListener('pointermove',function(e){montre(proche(e.clientX),e.clientX,e.clientY)});
  g.addEventListener('pointerdown',function(e){montre(proche(e.clientX),e.clientX,e.clientY)});
  g.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')cache()});
  g.addEventListener('blur',cache);
  g.addEventListener('keydown',function(e){
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();
    var i=cur<0?P.length-1:cur+(e.key==='ArrowRight'?1:-1);montre(Math.max(0,Math.min(P.length-1,i)));
  });
  g.addEventListener('focus',function(){montre(cur<0?P.length-1:cur)});
}

/* ─── 8. Ton edge : six jauges ───
   Plus de demi-cercles (choix de l'utilisateur) : une jauge droite à crans — le chiffre en grand, une rangée de
   40 crans qui s'allument jusqu'à la valeur, du noir au vert plein (ou au rouge), comme la carte certificat ; les
   zones en filet dessous, le repère d'équilibre en orange ; une valeur autour de zéro part du milieu. */
var ST2_JA_N=40;
function st2JaMix(a,b,t){return 'rgb('+[0,1,2].map(function(k){return Math.round(a[k]+(b[k]-a[k])*t)}).join(',')+')'}
function st2JaugeHTML(o){
  // o : {lib, f (0..1), zones:[[a,b,coul]], cran, coul, val, sub, dl, tip, centre (−1..1)}
  var ton=o.coul==='#F2555A'?'dn':o.coul==='#FF9F43'?'eq':'up';
  var C={up:[[11,36,22],[30,142,80]],dn:[[46,16,18],[194,62,69]],eq:[[48,30,12],[255,159,67]]}[ton], N=ST2_JA_N;
  var lo=0,hi=-1;
  if(o.centre!=null){var q=Math.round(Math.min(1,Math.abs(o.centre))*N/2);if(q>0){if(o.centre>=0){lo=N/2;hi=N/2+q-1}else{lo=N/2-q;hi=N/2-1}}}
  else{var p=Math.round(Math.max(0,Math.min(1,o.f||0))*N);if(o.f>0&&p<1)p=1;lo=0;hi=p-1}
  var span=Math.max(1,hi-lo);
  var crans='';
  for(var k=0;k<N;k++){
    var on=k>=lo&&k<=hi, t=o.centre!=null&&o.centre<0?(hi-k)/span:(k-lo)/span;
    crans+='<i'+(on?' class="on" style="--k:'+(k-lo)+';background:'+st2JaMix(C[0],C[1],.25+.75*Math.max(0,Math.min(1,t)))+'"':'')+'></i>';
  }
  var zones=(o.zones||[]).map(function(z){return '<i style="left:'+(z[0]*100).toFixed(2)+'%;width:'+((z[1]-z[0])*100).toFixed(2)+'%;background:'+z[2]+'"></i>'}).join('');
  var cran=o.cran!=null&&isFinite(o.cran)?'<i class="st2-ja-cr" style="left:'+(Math.max(0,Math.min(1,o.cran))*100).toFixed(2)+'%"></i>':'';
  var mi=o.centre!=null?'<i class="st2-ja-mi"></i>':'';
  return '<div class="st2-ja t-'+ton+'"'+st2Tip(o.tip)+' tabindex="0"><span class="st2-ja-l">'+o.lib+'</span>'
    +'<b class="st2-ja-v">'+o.val+'</b><span class="st2-ja-s">'+o.sub+'</span>'
    +'<div class="st2-ja-g" data-carre aria-hidden="true"><div class="st2-ja-c">'+crans+'</div>'+cran+mi+(zones?'<div class="st2-ja-z">'+zones+'</div>':'')+'</div>'
    +(o.dl?'<div class="st2-dl">'+o.dl+'</div>':'')+'</div>';
}
function st2EdgeHTML(D){
  if(D.periodeVide)return '';
  var mode=ST2.edge||(D.T.length?'trade':'journee');if(mode==='trade'&&!D.T.length)mode='journee';
  var tr=mode==='trade', E=tr?D.ET:D.EJ, E0=tr?D.ET0:D.EJ0, B=D.B, u=tr?'trade':'journée';
  if(!E||!E.n)return '';
  var IN='rgba(47,203,110,.45)', OUT='#F2555A', OR='#FF9F43';
  var court=tr?E.n<20:E.n<5;
  var rail=D.T.length?'<div class="a2-rail st2-edm" role="tablist" aria-label="Unité de l’edge" data-carre data-st2-rail>'+[['trade','Par trade'],['journee','Par journée']].map(function(x){
    var on=mode===x[0];return '<button type="button" role="tab" aria-selected="'+on+'"'+(on?' class="on"':'')+' onclick="st2EdgeMode(\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div>':'';
  var droite=(court?st2Pastille('Échantillon court',a2Plur(E.n,u)+' '+B.sur+'.'):'')+rail, h='';
  var av=function(f){return E0&&E0.n?st2Cap(B.prec?B.prec.lib:'')+' : '+f(E0):'Pas de période d’avant'};
  // Les écarts, sur les valeurs affichées ; aucun quand la période d'avant est trop courte.
  var dJ=function(a,b,sens,pl,rd){return st2DeltaR(a,b,sens,pl,rd,D.court0)};
  var g=[];
  // Réussite
  var rCoul=E.marge!=null&&E.marge<0?OUT:IN;
  g.push(st2JaugeHTML({lib:'Réussite',f:(E.taux||0)/100,zones:E.seuil!=null?[[0,E.seuil/100,OUT],[E.seuil/100,1,IN]]:[],cran:E.seuil!=null?E.seuil/100:null,coul:rCoul,
    val:'<span class="st2-compte" data-v="'+(E.taux||0).toFixed(2)+'" data-f="pct">'+st2Pct(E.taux)+'</span>',
    sub:E.seuil!=null?'équilibre à '+st2Pct(E.seuil):'sans perte, pas d’équilibre à tenir',
    dl:st2DeltaHTML(dJ(E.taux,E0&&E0.taux,1,2,ST2_RD.pct),ST2_F.pct),
    tip:'<div class="a2-tt-h"><b>Réussite · '+st2Pct(E.taux)+'</b></div><div>'+(E.ratio!=null&&isFinite(E.ratio)?'Avec ton ratio de '+st2Nb(E.ratio,1)+', un '+u+' gagnant sur '+st2Nb(1+E.ratio,1)+' suffit à couvrir les pertes : équilibre à '+st2Pct(E.seuil)+'.':E.ratio===Infinity?'Aucune perte : tout taux de réussite est au-dessus de l’équilibre.':'Aucun gain : l’équilibre n’est pas atteignable.')+'</div><em>'+av(function(x){return st2Pct(x.taux)})+'</em>'}));
  // Profit factor
  var pf=E.pf, pfF=pf===Infinity?1:pf==null?0:Math.min(1,pf/3), pfC=pf==null?OUT:pf===Infinity||pf>=1.5?IN:pf>=1?OR:OUT;
  g.push(st2JaugeHTML({lib:'Profit factor',f:pfF,zones:[[0,1/3,OUT],[1/3,.5,OR],[.5,1,IN]],coul:pfC,
    val:pf!=null&&isFinite(pf)?'<span class="st2-compte" data-v="'+pf.toFixed(3)+'" data-f="x">'+st2Pf(pf)+'</span>':st2Pf(pf),
    sub:st2M(E.SG)+' gagnés / '+st2M(E.SP)+' perdus',dl:st2DeltaHTML(dJ(pf,E0&&E0.pf,1,0.1,ST2_RD.x),ST2_F.nb),
    tip:'<div class="a2-tt-h"><b>Profit factor par '+u+' · '+st2Pf(pf)+'</b></div><div>Les gains de tes '+u+'s '+(tr?'gagnants':'vertes')+' divisés par les pertes de tes '+u+'s '+(tr?'perdants':'rouges')+'. Sous 1, tu perds ; au-delà de 1,5, c’est solide.</div><em>'+av(function(x){return st2Pf(x.pf)})+'</em>'}));
  // Gain moyen / perte moyenne
  var ra=E.ratio, raF=ra===Infinity?1:ra==null?0:Math.min(1,ra/3), raC=ra!=null&&(ra===Infinity||(E.ratioEq!=null&&ra>=E.ratioEq))?IN:OUT;
  g.push(st2JaugeHTML({lib:'Gain / perte moyens',f:raF,cran:E.ratioEq!=null?Math.min(1,E.ratioEq/3):null,coul:raC,
    val:ra!=null&&isFinite(ra)?'<span class="st2-compte" data-v="'+ra.toFixed(3)+'" data-f="x">'+st2Pf(ra)+'</span>':st2Pf(ra),
    sub:st2M(E.moyG)+' / '+st2M(E.moyP),dl:st2DeltaHTML(dJ(ra,E0&&E0.ratio,1,0.1,ST2_RD.x),ST2_F.nb),
    tip:'<div class="a2-tt-h"><b>Ratio · '+st2Pf(ra)+'</b></div><div>Un '+u+' gagnant rapporte en moyenne '+st2M(E.moyG)+', un perdant coûte '+st2M(E.moyP)+'.'+(E.ratioEq!=null?' Avec ta réussite de '+st2Pct(E.taux)+', il faut un ratio de '+st2Nb(E.ratioEq,2)+' pour être à l’équilibre.':'')+'</div><em>'+av(function(x){return st2Pf(x.ratio)})+'</em>'}));
  // Espérance (centrée)
  var ech=Math.max(E.moyG||0,E.moyP||0,1), es=E.esper||0;
  g.push(st2JaugeHTML({lib:'Espérance',centre:es/ech,coul:es>=0?IN:OUT,
    val:'<span class="st2-compte" data-v="'+es.toFixed(2)+'" data-f="usds">'+st2M(es,true)+'</span>',sub:'par '+u,
    dl:st2DeltaHTML(dJ(es,E0&&E0.esper,1,5,ST2_RD.usd),ST2_F.usd),
    tip:'<div class="a2-tt-h"><b class="'+st2Sgn(es)+'">Espérance · '+st2M(es,true)+'</b></div><div>Le net divisé par le nombre de '+u+'s : ce que vaut un '+u+' en moyenne. L’échelle va de −'+a2K(ech)+' à +'+a2K(ech)+'.</div><em>'+av(function(x){return st2M(x.esper,true)})+'</em>'}));
  // Journées vertes (toujours sur les journées) ; par journée, la réussite les montre déjà :
  // la jauge devient celle des séries (record vert contre record rouge).
  var EJ=D.EJ, EJ0=D.EJ0;
  var enCours=EJ.serieCours>0?EJ.serieCours+' verte'+(EJ.serieCours>1?'s':'')+' d’affilée':EJ.serieCours<0?(-EJ.serieCours)+' rouge'+(EJ.serieCours<-1?'s':'')+' d’affilée':'série neutre';
  if(EJ.n&&!tr){
    var sT=EJ.serieG+EJ.serieP;
    g.push(st2JaugeHTML({lib:'Séries vertes / rouges',f:sT?EJ.serieG/sT:0,zones:[[0,.5,OUT],[.5,1,IN]],coul:EJ.serieG>=EJ.serieP?IN:OUT,
      val:'<span class="st2-up">'+EJ.serieG+'</span> / <span class="st2-dn">'+EJ.serieP+'</span>',
      sub:'en cours : '+enCours,dl:'',
      tip:'<div class="a2-tt-h"><b>Séries · '+EJ.serieG+' / '+EJ.serieP+'</b></div><div>Ta plus longue série de journées vertes ('+EJ.serieG+') face à ta plus longue série de rouges ('+EJ.serieP+'), tous comptes additionnés.</div><em>En cours : '+enCours+'.</em>'}));
  }
  else if(EJ.n)g.push(st2JaugeHTML({lib:'Journées vertes',f:(EJ.taux||0)/100,zones:[[0,.5,OUT],[.5,1,IN]],coul:(EJ.taux||0)>=50?IN:OUT,
    val:'<span class="st2-compte" data-v="'+(EJ.taux||0).toFixed(2)+'" data-f="pct">'+st2Pct(EJ.taux)+'</span>',
    sub:enCours+' · record vert : '+EJ.serieG,
    dl:st2DeltaHTML(dJ(EJ.taux,EJ0&&EJ0.taux,1,2,ST2_RD.pct),ST2_F.pct),
    tip:'<div class="a2-tt-h"><b>Journées vertes · '+st2Pct(EJ.taux)+'</b></div><div>'+EJ.g+' vertes sur '+a2Plur(EJ.n,'journée')+', tous comptes additionnés. Plus longue série verte : '+EJ.serieG+', rouge : '+EJ.serieP+'.</div><em>'+(EJ0&&EJ0.n?st2Cap(B.prec.lib)+' : '+st2Pct(EJ0.taux):'Pas de période d’avant')+'</em>'}));
  // Concentration (plus bas = mieux)
  if(E.top3!=null){
    var t3=E.top3, t3C=t3<40?IN:t3<=65?OR:OUT;
    g.push(st2JaugeHTML({lib:'Concentration',f:t3/100,zones:[[0,.4,IN],[.4,.65,OR],[.65,1,OUT]],coul:t3C,
      val:'<span class="st2-compte" data-v="'+t3.toFixed(2)+'" data-f="pct">'+st2Pct(t3)+'</span>',
      sub:(tr?'tes 3 meilleurs trades':'tes 3 meilleures journées')+' = '+st2Pct(t3)+' des gains',dl:st2DeltaHTML(dJ(t3,E0&&E0.top3,-1,2,ST2_RD.pct),ST2_F.pct),
      tip:'<div class="a2-tt-h"><b>Concentration · '+st2Pct(t3)+'</b></div><div>La part de tes 3 plus gros '+u+'s dans tes gains. Plus bas, c’est mieux : ton résultat ne tient pas à quelques coups.</div><div>'+a2Plur(E.n80,u)+(E.n80>1?' font':' fait')+' 80 % de tes gains.</div><em>'+av(function(x){return x.top3==null?'—':st2Pct(x.top3)})+'</em>'}));
  }
  // « Depuis le début » n'a pas de période jumelle : la ligne d'écart disparaît des jauges.
  if(B.code==='tout')g=g.map(function(x){return x.replace(/<div class="st2-dl">[\s\S]*?<\/div><\/div>$/,'</div>')});
  h+='<div class="st2-jas">'+g.join('')+'</div>';
  // Le bandeau
  var bd=[];
  if(E.marge!=null&&E.ratio!==Infinity)bd.push('Edge : '+(E.marge>=0?'+'+Math.round(E.marge)+' point'+(Math.round(E.marge)>1?'s':'')+' au-dessus de l’équilibre':Math.round(-E.marge)+' point'+(Math.round(-E.marge)>1?'s':'')+' sous l’équilibre'));
  else if(E.ratio===Infinity)bd.push('Edge : aucune perte '+B.sur);
  bd.push('espérance '+st2M(es,true)+' par '+u);
  h+='<p class="st2-ed-l '+(E.marge!=null&&E.ratio!==Infinity?(E.marge>=0?'hausse':'baisse'):E.ratio===Infinity?'hausse':'')+'">'+st2Ico('cible')+'<span>'+st2Nw(bd.join(' · '))+'</span></p>';
  return st2SecHTML('edge','Ton edge','Ce que vaut '+(tr?'un trade':'une journée')+' en moyenne, et ce qui le fait tenir.',droite,h,'',{ico:'cible',mot:'Edge',ton:st2Ton(es)});
}

/* ─── Aides des plaques 5 à 10 ─── */
ST2_ICO.radar='<path d="M12 3l8 5v8l-8 5-8-5V8z"/><path d="M12 8l4 2.5v3L12 16l-4-2.5v-3z"/>';
ST2_ICO.plume='<path d="M20 4c-6 0-11 4-12 11l-3 5"/><path d="M8 15c4 0 8-2 10-6"/>';
ST2_ICO.bouclier='<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>';
ST2_ICO.brut='<path d="M4 6h16M7 12h10M10 18h4"/>';
ST2_ICO.compte='<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M7 15h4"/>';
ST2_ICO.import='<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19h14"/>';
ST2_ICO.partage='<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/>';
/* Une plaque : le verre gris du site, le liseré du haut au ton de ce qu'elle mesure (vert, rouge, orange
   au zéro), le mot géant en contour, un sol discret ; l'en-tête à icône, le titre, la phrase, les réglages
   à droite. o : {ico, mot, ton}. Elle paraît au défilement (st2PlCls, st2Reveler). */
function st2SecHTML(id,titre,p,droite,corps,cls,o){
  o=o||{};
  return '<section class="st2-pl st2-s st2-'+id+(cls?' '+cls:'')+' t-'+(o.ton||ST2_TON)+st2PlCls(id)+'" id="st2-'+id+'" aria-labelledby="st2-'+id+'-t">'
    +'<span class="st2-pl-dec" aria-hidden="true">'+(o.mot?'<i class="mot">'+a2E(o.mot)+'</i>':'')+'<i class="sol"></i><i class="halo"></i></span>'
    +'<header class="st2-pl-h"><span class="st2-pl-i" aria-hidden="true">'+st2Ico(o.ico||'courbe')+'</span><div class="st2-pl-t"><h2 id="st2-'+id+'-t">'+titre+'</h2>'
    +(p?'<p>'+st2Nw(p)+'</p>':'')+'</div>'+(droite?'<div class="st2-pl-d">'+droite+'</div>':'')+'</header>'+corps+'</section>';
}
/* La largeur de l'hôte (pour régler ce qui dépend de la place : jalons, montants des cases). */
function st2Larg(){if(window._st2Larg)return window._st2Larg;var h=document.getElementById('st2');return (h&&h.clientWidth)||Math.min(1200,innerWidth)}
/* Un montant court, signé (cases étroites, mobile). */
function st2Ks(v){v=Number(v)||0;var a=Math.abs(v);return (v<0?'−':v>0?'+':'')+(a>0&&a<10?a2M(st2R(a)):a2K(v))}
function st2Mt(v){return st2Mobile()?st2Ks(v):st2M(v,true)}
/* Un lot de trades (ou de journées) : nombre, net, réussite, espérance. */
function st2Lot(l,f){
  f=f||function(t){return t.net};
  var n=l.length, net=0, g=0;l.forEach(function(x){var v=f(x);net+=v;if(v>0)g++});
  return {n:n,net:net,g:g,taux:n?g/n*100:null,esper:n?net/n:null};
}
function st2LotTip(titre,o,u){
  u=u||'trade';
  return '<div class="a2-tt-h"><b class="'+st2Sgn(o.net)+'">'+titre+'</b></div><div>'+a2Plur(o.n,u)+' · '+st2Pct(o.taux)+' '+(u==='trade'?'gagnés':'vertes')+'</div>'
    +'<div>Net '+st2M(o.net,true)+' · espérance '+st2M(o.esper||0,true)+' par '+u+'</div>';
}
/* Les lignes divergentes : zéro au milieu, la barre part à droite (gain) ou à gauche (perte). */
function st2DvHTML(L){
  var mx=Math.max.apply(null,L.map(function(x){return Math.abs(x.v||0)}).concat([1e-9]));
  return '<div class="st2-dvs">'+L.map(function(x,i){
    var v=x.v||0, w=Math.abs(v)/mx*50;
    return '<div class="st2-dv"'+(x.tip?st2Tip(x.tip)+' tabindex="0"':'')+'><span class="st2-dv-l"><span>'+x.lib+'</span>'+(x.em?'<em>'+x.em+'</em>':'')+'</span>'
      +'<span class="st2-dv-p" aria-hidden="true"><i class="'+(v>=0?'g':'p')+'" style="'+(v>=0?'left':'right')+':50%;width:'+w.toFixed(2)+'%;--d:'+(i*50)+'ms"></i></span>'
      +'<b class="'+st2Sgn(v)+'">'+(x.val!=null?x.val:st2Mt(v))+(x.u?'<small>'+x.u+'</small>':'')+'</b></div>';
  }).join('')+'</div>';
}
/* Un montant ne se coupe jamais après son signe. */
function st2Nw(h){return String(h).replace(/([−+]?\$[\d,.]+k?)/g,'<span class="st2-nw">$1</span>')}
function st2Rangs(n){return n===1?'1er':n+'e'}

/* ─── 9. Le rapport de la semaine (indépendant de la période) ─── */
function st2SemCalc(data,dec,Tall){
  var L=rapLundi(dec), jours=[], par={};
  for(var i=0;i<7;i++){var d=new Date(L);d.setDate(L.getDate()+i);var j={iso:rapIso(d),w:i,v:0,s:0,n:0,t:0,g:0,cpt:{}};jours.push(j);par[j.iso]=j}
  var de=jours[0].iso, a=jours[6].iso, A=data.accounts||{};
  Object.keys(A).forEach(function(k){var acc=A[k];if(!acc)return;['challenge','funded'].forEach(function(ph){
    ((acc[ph]&&acc[ph].days)||[]).forEach(function(x){var j=par[String(x.date||'').slice(0,10)];if(!j)return;j.v+=parseFloat(x.pl)||0;j.s++;j.cpt[k]=1});
  })});
  var T=(Tall||[]).filter(function(t){return t.date>=de&&t.date<=a});
  T.forEach(function(t){var j=par[t.date];if(j){j.t++;if(t.net>0)j.g++}});
  jours.forEach(function(j){j.n=Object.keys(j.cpt).length});
  var act=jours.filter(function(j){return j.s||j.t}), best=null, pire=null;
  act.forEach(function(j){if(!best||j.v>best.v)best=j;if(!pire||j.v<pire.v)pire=j});
  var b={};T.forEach(function(t){var k=Math.floor(t.pSec/900)*900, o=b[k]=b[k]||{k:k,net:0,n:0,g:0};o.net+=t.net;o.n++;if(t.net>0)o.g++});
  var tr=null;Object.keys(b).forEach(function(k){var o=b[k];if(o.net>0&&(!tr||o.net>tr.net))tr=o});
  var g=T.filter(function(t){return t.net>0}).length;
  return {de:de,a:a,jours:jours,pnl:st2Sum(jours,function(j){return j.v}),act:act.length,best:best,pire:pire,tranche:tr,
    trades:T.length,gagnes:g,taux:T.length?g/T.length*100:null};
}
function st2Sem(d){
  rapSem=Math.min(0,rapSem+d);
  st2PlaqueMaj('st2-semaine',st2SemaineHTML);
  var b=document.querySelector('#st2-semaine [aria-label="Semaine '+(d<0?'précédente':'suivante')+'"]');
  if(b&&!b.disabled)b.focus();else{b=document.querySelector('#st2-semaine [aria-label="Semaine précédente"]');if(b)b.focus()}
}
function st2SemaineHTML(D){
  var data=D.data, auj=D.auj, mob=st2Mobile();
  // La largeur d'une case : sous 90 px, le net s'écrit en court (+$1.2k).
  var lw=st2Larg()-(mob?28:52), se7=innerWidth>1180?(lw-18)*1.3/2.3:lw, etroit=mob||(se7-20-36)/7<90;
  var R=st2SemCalc(data,rapSem,D.Tall), P=st2SemCalc(data,rapSem-1,D.Tall), vide=!R.act;
  var d0=new Date(R.de+'T12:00:00'), d1=new Date(R.a+'T12:00:00');
  var per='Du lundi '+d0.getDate()+(d0.getMonth()!==d1.getMonth()?' '+A2_MOIS_L[d0.getMonth()]+(d0.getFullYear()!==d1.getFullYear()?' '+d0.getFullYear():''):'')
    +' au dimanche '+d1.getDate()+' '+A2_MOIS_L[d1.getMonth()]+(d1.getFullYear()!==+auj.slice(0,4)?' '+d1.getFullYear():'');
  var droite='<div class="st2-se-nav"><button type="button" class="a2-btn st2-rond" aria-label="Semaine précédente" onclick="st2Sem(-1)">‹</button>'
    +'<button type="button" class="a2-btn st2-rond" aria-label="Semaine suivante" onclick="st2Sem(1)"'+(rapSem>=0?' disabled':'')+'>›</button></div>'
    +(rapSem<0?'<button type="button" class="a2-lien st2-lien" onclick="st2Sem('+(-rapSem)+')">Cette semaine</button>':'')
    +(vide?'<span class="st2-part-w" data-tip="Rien à partager pour cette semaine"><button type="button" class="a2-btn st2-or st2-part" aria-label="Partager dans la Communauté" disabled>'+st2Ico('partage')+'<span>Partager</span></button></span>'
      :'<button type="button" class="a2-btn st2-or st2-part" aria-label="Partager dans la Communauté" data-tip="Partager le rapport dans la Communauté" onclick="rapPartager()">'+st2Ico('partage')+'<span>Partager</span></button>');
  // La bande des 7 jours : le même graphique divergent que l'horloge (zéro net, graduations).
  var cols=[], labs='';
  R.jours.forEach(function(j,i){
    var rien=!j.s&&!j.t, fut=j.iso>auj, dd=new Date(j.iso+'T12:00:00'), jl=ST2_JOURS[dd.getDay()];
    var tip='<div class="a2-tt-h"><b class="'+st2Sgn(j.v)+'">'+(rien?'Rien':st2M(j.v,true))+'</b></div><div>'+st2Cap(jl)+' '+st2Jour(j.iso)+'</div><em>'
      +(rien?(fut?'À venir':'Aucune séance'):a2Plur(j.n,'compte')+(j.t?' · '+a2Plur(j.t,'trade')+' · '+Math.round(j.g/j.t*100)+' % gagnés':' · pas de relevé'))+'</em>';
    var cl=(j.iso===auj?'auj':'')+(i>=5&&rien?' we':'');
    cols.push({v:j.v,n:rien?0:1,cls:cl.trim(),tip:tip,aria:st2Cap(jl)+' '+st2Jour(j.iso)+(rien?', rien':', '+st2M(j.v,true)),attrs:fut?'':' role="button" data-kal="'+j.iso+'"'});
    labs+='<div class="st2-jw'+(j.iso===auj?' auj':'')+(rien?' rien':'')+'"><span class="st2-jw-l">'+st2Cap(jl.slice(0,3))+'<i> '+dd.getDate()+'</i></span>'
      +'<b class="'+(rien?'':st2Sgn(j.v))+'">'+(rien?'—':(etroit?st2Ks(j.v):st2M(j.v,true)))+'</b></div>';
  });
  var cases=st2DivHTML(cols,{aria:'P&L des 7 jours de la semaine',cls:'st2-se-gr',pas:40})+'<div class="st2-dg-x st2-jws">'+labs+'</div>';
  var corps='<div class="st2-se-c'+(vide?' vide':'')+'"><div class="st2-se7">'+cases+'</div>';
  if(vide)corps+='<div class="a2-vide st2-vide-c">'+st2Ico('cal')+'<b>Aucune séance cette semaine</b><span>Les flèches parcourent les semaines d’avant.</span></div>';
  else{
    var dl=st2DeltaR(R.pnl,P.act?P.pnl:null,1,50,ST2_RD.usd);
    var bp=R.best&&R.pire&&R.best!==R.pire;
    var jc=function(j){var d=new Date(j.iso+'T12:00:00');return ST2_JOURS[d.getDay()].slice(0,3)+'. '+d.getDate()};
    var tr=R.tranche;
    var cel=st2Cel;
    corps+='<dl class="st2-ks st2-se-k">'
      +cel('se-p','cal','P&amp;L de la semaine','<b class="'+st2Sgn(R.pnl)+'">'+st2M(R.pnl,true)+'</b>',
        st2DeltaHTML(dl,ST2_F.usd)+'<span class="st2-av"> face à la semaine d’avant ('+(P.act?st2M(P.pnl,true):'rien')+')</span>',a2Plur(R.act,'journée')+' tradée'+(R.act>1?'s':''),'',
        '<div class="a2-tt-h"><b class="'+st2Sgn(R.pnl)+'">'+st2M(R.pnl,true)+'</b></div><div>'+a2Plur(R.act,'journée')+' cette semaine, tous comptes additionnés.</div><em>Semaine d’avant : '+(P.act?st2M(P.pnl,true):'rien')+'</em>')
      +cel('se-b','force','Meilleure / pire journée','<b class="'+st2Sgn(R.best.v)+'">'+st2M(R.best.v,true)+'</b>'+(bp?' <i class="st2-sep">/</i> <b class="'+st2Sgn(R.pire.v)+'">'+st2M(R.pire.v,true)+'</b>':''),
        '',jc(R.best)+(bp?' · '+jc(R.pire):''),'',
        '<div class="a2-tt-h"><b>Meilleure et pire journée</b></div><div>Meilleure : '+st2M(R.best.v,true)+' le '+st2Jour(R.best.iso)+'</div>'+(bp?'<div>Pire : '+st2M(R.pire.v,true)+' le '+st2Jour(R.pire.iso)+'</div>':''))
      +cel('se-t','horloge','La tranche qui a payé','<b class="st2-or-t">'+(tr?st2H(tr.k)+' – '+st2H(tr.k+900):'—')+'</b>','',
        tr?st2M(tr.net,true)+' sur ce quart d’heure · '+a2Plur(tr.n,'trade')+', '+st2Pct(tr.g/tr.n*100)+' gagnés':(R.trades?'aucune tranche gagnante':'aucun trade importé'),'',
        '<div class="a2-tt-h"><b>La tranche qui a payé</b></div><div>Le quart d’heure (heure de Paris) au meilleur net de la semaine.</div><em>La semaine : '+a2Plur(R.trades,'trade')+(R.taux!=null?', '+st2Pct(R.taux)+' gagnés':'')+(P.taux!=null?' ('+st2Pct(P.taux)+' la semaine d’avant)':'')+'</em>')
      +'</dl>';
  }
  corps+='</div>';
  return st2SecHTML('semaine','Le rapport de la semaine',per+' · quelle que soit la période choisie.',droite,corps,'',{ico:'cal',mot:'Semaine',ton:vide?'nul':st2Ton(R.pnl)});
}

/* ─── 10a. Quand tu gagnes : l'horloge (heure de Paris), les jours, les annonces ─── */
var ST2_TZ={'America/Chicago':'Chicago','America/New_York':'New York','UTC':'UTC'};
function st2Horl(v){ST2.horl=v;st2Garder();st2PlaqueMaj('st2-horaires',st2HorairesHTML)}
/* Le graphique divergent (horloge, jours de la semaine) : une échelle « ronde » qui garde
   toujours de l'air des deux côtés du zéro, des graduations discrètes avec leur montant court,
   une ligne du zéro nette, des barres à l'échelle (3 px au moins pour un montant non nul),
   arrondies du côté opposé au zéro. La meilleure colonne porte un liseré d'or, la pire un liseré rouge. */
function st2Echelle(mx,mn){
  var span=(mx+mn)||1, raw=span/5, mag=Math.pow(10,Math.floor(Math.log10(raw))), step=mag*10;
  [1,2,2.5,5,10].some(function(k){if(k*mag>=raw){step=k*mag;return true}return false});
  var hi=mx>0?Math.ceil(mx/step-1e-9)*step:step*.35, lo=mn>0?-Math.ceil(mn/step-1e-9)*step:-step*.35;
  var ticks=[];for(var v=Math.ceil(lo/step-1e-9)*step;v<=hi+1e-9;v+=step)ticks.push(Math.round(v*100)/100);
  return {hi:hi,lo:lo,step:step,ticks:ticks,P:function(x){return ((hi-x)/(hi-lo)*100)}};
}
function st2Yk(v){return v===0?'$0':(v>0?'+':'−')+a2K(v)}
function st2DivHTML(cols,o){
  var mx=0, mn=0;cols.forEach(function(c){if(c.v>mx)mx=c.v;if(-c.v>mn)mn=-c.v});
  var E=st2Echelle(mx,mn), z=E.P(0);
  var y='', g='';
  E.ticks.forEach(function(v){var t=E.P(v).toFixed(2);
    y+='<span'+(v===0?' class="z"':'')+' style="top:'+t+'%">'+st2Yk(v)+'</span>';
    if(v!==0)g+='<i class="st2-dg-g" style="top:'+t+'%"></i>'});
  var cs=cols.map(function(c,i){
    if(!c.n)return '<div class="st2-dg-c vide'+(c.cls?' '+c.cls:'')+'"'+(c.tip?st2Tip(c.tip)+' tabindex="0"':'')+(c.aria?' aria-label="'+a2E(c.aria)+'"':'')+(c.attrs||'')+'></div>';
    var h=Math.abs(c.v)/(E.hi-E.lo)*100, pos=c.v>=0;
    var bar=c.v?'<i class="'+(pos?'p':'n')+(c.cls?' '+c.cls:'')+'" style="'+(pos?'bottom:'+(100-z).toFixed(2)+'%':'top:'+z.toFixed(2)+'%')+';height:max(3px,'+h.toFixed(2)+'%);--d:'+Math.min(600,i*(o.pas||12))+'ms"></i>'
      :'<i class="zz'+(c.cls?' '+c.cls:'')+'"></i>';
    return '<div class="st2-dg-c'+(c.cls?' '+c.cls:'')+'"'+(c.tip?st2Tip(c.tip):'')+' tabindex="0"'+(c.aria?' aria-label="'+a2E(c.aria)+'"':'')+(c.attrs||'')+'>'+bar+'</div>';
  }).join('');
  return '<div class="st2-dg st2-puits'+(o.cls?' '+o.cls:'')+'" data-carre role="img" aria-label="'+a2E(o.aria||'')+'" style="--z:'+z.toFixed(2)+'%">'
    +'<div class="st2-dg-y" aria-hidden="true">'+y+'</div>'
    +'<div class="st2-dg-p">'+g+(o.fond||'')+'<i class="st2-dg-0" style="top:'+z.toFixed(2)+'%"></i><div class="st2-dg-cs">'+cs+'</div>'+(o.sur||'')+'</div></div>';
}
function st2HorlogeHTML(D){
  var T=D.T, mob=st2Mobile(), Q=(mob||ST2.horl==='60')?3600:900, q=Q===900?'15 minutes':'heure';
  var rail=mob?'':'<div class="a2-rail st2-horl" role="tablist" aria-label="Taille des tranches" data-carre data-st2-rail>'+[['15','15 min'],['60','1 h']].map(function(x){
    var on=(Q===900)===(x[0]==='15');return '<button type="button" role="tab" aria-selected="'+on+'"'+(on?' class="on"':'')+' onclick="st2Horl(\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div>';
  var tete='<div class="st2-ho-h"><h3>L’horloge de tes gains</h3>'+rail+'</div>';
  if(!T.length)return '<div class="st2-ho">'+tete+'<div class="a2-vide st2-vide-c">'+st2Ico('horloge')+'<b>L’horloge s’allume avec tes trades importés</b><span>Importe le CSV Tradovate d’une séance sur la fiche d’un compte.</span></div></div>';
  var b={};T.forEach(function(t){var k=Math.floor(t.pSec/Q)*Q, o=b[k]=b[k]||{k:k,net:0,n:0,g:0};o.net+=t.net;o.n++;if(t.net>0)o.g++});
  var ks=Object.keys(b).map(Number).sort(function(x,y){return x-y});
  // L'axe commence et finit sur une heure pleine : chaque heure a sa graduation.
  var k0=Math.floor(ks[0]/3600)*3600, fin=Math.ceil((ks[ks.length-1]+Q)/3600)*3600, L=[];
  if(fin<=k0)fin=k0+3600;
  for(var k=k0;k<fin;k+=Q)L.push(b[k]||{k:k,net:0,n:0,g:0});
  var pleins=L.filter(function(x){return x.n}), best=null, pire=null;
  pleins.forEach(function(x){if(!best||x.net>best.net)best=x;if(!pire||x.net<pire.net)pire=x});
  if(pire&&pire.net>=0)pire=null;
  if(best&&!(best.net>0))best=null;
  var lib=function(x){return st2H(x.k)+' – '+st2H(x.k+Q)};
  var X=function(sec){return ((sec-k0)/(fin-k0)*100).toFixed(2)+'%'};
  var cols=L.map(function(x){
    if(!x.n)return {n:0};
    return {v:x.net,n:x.n,cls:x===best?'top':x===pire?'pire':'',aria:lib(x)+', '+st2M(x.net,true),
      tip:'<div class="a2-tt-h"><b class="'+st2Sgn(x.net)+'">'+lib(x)+'</b></div><div>'+a2Plur(x.n,'trade')+' · '+Math.round(x.g/x.n*100)+' % gagnés · '+st2M(x.net,true)+'</div><em>Espérance '+st2M(x.net/x.n,true)+' par trade · heure de Paris</em>'};
  });
  // Les heures (et les demi-heures en 15 min, quand la place le permet)
  var pw=Math.max(200,st2Larg()-(mob?28:48)-2-72), nh=(fin-k0)/3600, pas=1;
  while(pw/(nh/pas)<34&&pas<4)pas++;
  var demi=Q===900&&pas===1&&pw/(nh*2)>=46;
  var ax='', fond='';
  for(var hh=k0;hh<=fin;hh+=1800){
    var plein=hh%3600===0, h=Math.round(hh/3600);
    if(plein&&(h%pas===0||hh===k0)){ax+='<span style="left:'+X(hh)+'">'+st2H(hh).replace(':00','h')+'</span>';fond+='<i class="st2-dg-v" style="left:'+X(hh)+'"></i>'}
    else if(!plein&&demi){ax+='<span class="mi" style="left:'+X(hh)+'">'+st2H(hh).replace(':','h')+'</span>';fond+='<i class="st2-dg-v mi" style="left:'+X(hh)+'"></i>'}
  }
  var A=st2Arret(T,900), stop='';
  if(A&&A.ok&&A.k>k0&&A.k<fin)stop='<i class="st2-ho-stop" style="left:'+X(A.k)+'"></i><span class="st2-ho-stp" style="left:'+X(A.k)+'">Stop à '+st2H(A.k)+'</span>';
  var aria='P&L par tranche '+(Q===900?'de 15 minutes':'d’une heure')+' (heure de Paris)'+(best?', meilleure '+lib(best)+', '+st2M(best.net,true):'');
  var gr=st2DivHTML(cols,{aria:aria,cls:'st2-ho-gr',fond:fond,sur:stop,pas:10})
    +'<div class="st2-dg-x st2-ho-ax" aria-hidden="true">'+ax+'</div>';
  // Le premier et le dernier trade de chaque séance-compte
  var par=st2ParSeance(T), prem=[], dern=[];
  Object.keys(par).forEach(function(k2){var l=par[k2];prem.push(l[0].pSec);var z=l[l.length-1];dern.push((z.pSec+(Number(z.sec)||0))%86400)});
  var mP=st2Med(prem), mD=st2Med(dern);
  var tl=function(x){return x?st2M(x.net,true)+' · '+a2Plur(x.n,'trade')+' · '+Math.round(x.g/x.n*100)+' % gagnés':'—'};
  var cel=st2Cel;
  var tipA='<div class="a2-tt-h"><b>La règle d’arrêt</b></div><div>L’heure (de Paris) après laquelle ne plus ouvrir de position aurait le plus rapporté, '+D.B.sur+'.'
      +(A&&A.raison==='rouge'?' Aucune heure d’arrêt ne te met dans le vert : au mieux '+st2M(A.v,true)+' en t’arrêtant à '+st2H(A.k)+', au lieu de '+st2M(A.total,true)+'.'
        :A&&A.raison==='tot'?' S’arrêter à '+st2H(A.k)+' laisserait de côté plus de la moitié de tes trades : ce n’est plus une règle d’arrêt.':'')+'</div>'
      +(A?'<em>'+a2Plur(A.apres,'trade')+' après '+st2H(A.k)+' : '+st2M(A.netApres,true)+'</em>':'');
  var tuiles='<dl class="st2-ks st2-ho-k">'
    +cel('','force','Ta meilleure tranche','<b class="st2-or-t">'+(best?lib(best):'—')+'</b>','',best?tl(best):'aucune tranche gagnante','',
      best?st2LotTip(lib(best),{n:best.n,net:best.net,taux:best.g/best.n*100,esper:best.net/best.n}):'')
    +cel('','fuite','Ta pire tranche','<b class="st2-dn">'+(pire?lib(pire):'—')+'</b>','',pire?tl(pire):'aucune tranche perdante','',
      pire?st2LotTip(lib(pire),{n:pire.n,net:pire.net,taux:pire.g/pire.n*100,esper:pire.net/pire.n}):'')
    +cel('','bouclier','La règle d’arrêt',!A?'<b>Aucune</b>':'<b'+(A.ok?' class="st2-or-t"':'')+'>Stop à '+st2H(A.k)+'</b>','',
      !A?'t’arrêter plus tôt ne t’aurait rien fait gagner'
        :A.ok?st2M(A.v,true)+' au lieu de '+st2M(A.total,true)
        :A.raison==='rouge'?st2M(A.v,true)+' au lieu de '+st2M(A.total,true)+' · encore dans le rouge'
        :st2M(A.v,true)+' au lieu de '+st2M(A.total,true)+', mais '+A.apres+' trades sur '+T.length+' viennent après','',tipA)
    +cel('','horloge','Ton premier trade','<b>'+(mP!=null?st2H(mP):'—')+'</b>','',mD!=null?'fini vers '+st2H(mD):'—','',
      '<div class="a2-tt-h"><b>Ton premier trade</b></div><div>L’heure médiane (de Paris) de ton premier trade, séance par séance ('+a2Plur(prem.length,'séance')+').</div>'+(mD!=null?'<em>Ton dernier trade se ferme vers '+st2H(mD)+'.</em>':''))
    +'</dl>';
  return '<div class="st2-ho">'+tete+gr+tuiles+'</div>';
}
function st2JoursSemHTML(D){
  var J=D.J, S=D.S, par={};
  J.forEach(function(j){var w=new Date(j.iso+'T12:00:00').getDay();if(w===0)w=1;(par[w]=par[w]||[]).push(j)});
  var ws=[1,2,3,4,5].concat(par[6]?[6]:[]);
  var col=ws.map(function(w){var l=par[w]||[], o=st2Lot(l,function(j){return j.v});o.w=w;o.l=l;return o});
  var best=null, pire=null;col.forEach(function(o){if(o.n&&o.net>0&&(!best||o.net>best.net))best=o;if(o.n&&o.net<0&&(!pire||o.net<pire.net))pire=o});
  var mob=st2Mobile();
  var cols=col.map(function(o){
    var jl=ST2_JOURS[o.w], jal=(S.jalJour&&S.jalJour[o.w])||{crame:0,valide:0,payout:0};
    var bj=null,pj=null;o.l.forEach(function(j){if(!bj||j.v>bj.v)bj=j;if(!pj||j.v<pj.v)pj=j});
    var tip='<div class="a2-tt-h"><b class="'+st2Sgn(o.net)+'">'+st2Cap(jl)+(o.w===1?' (et dimanche)':'')+'</b></div>'
      +(o.n?'<div>Espérance '+st2M(o.esper,true)+' par journée · '+a2Plur(o.n,'journée')+'</div><div>Meilleure '+st2M(bj.v,true)+' · pire '+st2M(pj.v,true)+'</div>':'<div>Aucune journée.</div>')
      +'<em>'+(jal.crame?a2Plur(jal.crame,'compte cramé','comptes cramés')+' · ':'')+(jal.valide?a2Plur(jal.valide,'validation')+' · ':'')+(jal.payout?a2Plur(jal.payout,'payout')+' · ':'')+(o.w===1?'Les séances du dimanche se rangent avec le lundi.':'Tous comptes additionnés.')+'</em>';
    return {v:o.net,n:o.n,cls:o===best?'top':o===pire?'pire':'',tip:tip,aria:st2Cap(jl)+', '+(o.n?st2M(o.net,true):'aucune journée')};
  });
  var labs=col.map(function(o){
    return '<div class="st2-jw'+(o===best?' best':'')+(o===pire?' pire':'')+'"><span class="st2-jw-l">'+st2Cap(ST2_JOURS[o.w].slice(0,3))+'</span>'
      +'<b class="'+st2Sgn(o.net)+'">'+(o.n?(mob?st2Ks(o.net):st2M(o.net,true)):'—')+'</b>'
      +'<em>'+(o.n?'<span>'+st2Pct(o.taux)+(mob?'':' vertes')+'</span><span>'+(mob?o.n+' j':a2Plur(o.n,'journée'))+'</span>':'<span>'+(mob?'—':'aucune journée')+'</span>')+'</em></div>';
  }).join('');
  var ph=best?'Ton meilleur jour : le '+ST2_JOURS[best.w]+' ('+st2M(best.net,true)+').':'Aucun jour de la semaine n’est dans le vert.';
  if(pire)ph+=' Le '+ST2_JOURS[pire.w]+' te coûte '+st2M(-pire.net)+'.';
  return '<div class="st2-enc st2-jws-b"><h3>Les jours de la semaine</h3><p class="st2-mp-c">'+st2Nw(ph)+'</p>'
    +st2DivHTML(cols,{aria:'Net par jour de la semaine',cls:'st2-jw-gr',pas:60})+'<div class="st2-dg-x st2-jws">'+labs+'</div></div>';
}
function st2AnnoncesHTML(D){
  if(typeof macroDe!=='function')return '';
  var ann=[], calme=[], parT={}, mil=D.S.milJour||{};
  D.J.forEach(function(j){var m=macroDe(j.iso);if(m===null)return;(m.length?ann:calme).push(j);m.forEach(function(t){(parT[t]=parT[t]||[]).push(j)})});
  if(!ann.length)return '';
  var bloc=function(l,titre,cls){
    var o=st2Lot(l,function(j){return j.v}), cr=l.filter(function(j){return mil[j.iso]&&mil[j.iso].crame&&mil[j.iso].crame.length}).length;
    return '<div class="st2-an-c '+cls+'"'+st2Tip(st2LotTip(titre,o,'journée'))+' tabindex="0"><em>'+titre+'</em><b class="'+st2Sgn(o.esper)+'">'+(l.length?st2M(o.esper,true):'—')+'</b><span>par journée · '+st2Pct(o.taux)+' vertes</span>'
      +'<span>'+(!l.length?'aucune journée':cr?cr+' journée'+(cr>1?'s':'')+' sur '+l.length+' avec un compte cramé':'aucun compte cramé')+'</span></div>';
  };
  var oA=st2Lot(ann,function(j){return j.v}), oC=st2Lot(calme,function(j){return j.v});
  // Le verbe suit les signes : une journée qui perd ne « réussit » pas.
  var a=oA.esper, c=oC.esper, ph;
  if(!calme.length)ph='Seules des journées d’annonce '+D.B.sur+'.';
  else if(a>=c)ph=a>=0?'Les jours d’annonce te réussissent : '+st2M(a,true)+' par journée, contre '+st2M(c,true)+' les jours calmes.'
    :'Les jours d’annonce te coûtent moins : '+st2M(-a)+' par journée, contre '+st2M(-c)+' les jours calmes.';
  else ph=a<0?'Les jours d’annonce te coûtent '+st2M(-a)+' par journée'+(c<0?', contre '+st2M(-c)+' les jours calmes.':', quand les jours calmes rapportent '+st2M(c,true)+'.')
    :'Les jours d’annonce rapportent moins : '+st2M(a,true)+' par journée, contre '+st2M(c,true)+' les jours calmes.';
  var pills=(typeof MACRO_TYPES!=='undefined'?MACRO_TYPES:[]).filter(function(t){return parT[t.id]}).map(function(t){
    var o=st2Lot(parT[t.id],function(j){return j.v});
    return '<span class="st2-mac"'+st2Tip(st2LotTip(t.l+' · '+t.sub,o,'journée'))+' tabindex="0" data-casse="non"><b>'+t.l+'</b><i class="'+st2Sgn(o.net)+'">'+st2M(o.net,true)+'</i><em>'+o.n+' j</em></span>';
  }).join('');
  return '<div class="st2-enc st2-ann"><h3>Les jours d’annonce</h3><p class="st2-mp-c">'+ph+'</p><div class="st2-an2">'+bloc(ann,'Jours d’annonce','a')+bloc(calme,'Jours calmes','c')+'</div>'
    +'<div class="st2-macs">'+pills+'</div><em class="st2-note">Calendrier des annonces (CPI, PPI, NFP, FOMC) tenu jusqu’au 31 décembre 2026 ; les journées hors calendrier ne comptent pas ici.</em></div>';
}
function st2HorairesHTML(D){
  if(D.periodeVide||!D.J.length)return '';
  var tz=D.tz!=='Europe/Paris'?'<span class="st2-court st2-tz"'+st2Tip('<div class="a2-tt-h"><b>Heure de Paris</b></div><div>Ton relevé Tradovate est en heure de '+(ST2_TZ[D.tz]||D.tz)+' : les heures sont converties à l’heure de Paris.</div>')+' tabindex="0">relevé en heure de '+(ST2_TZ[D.tz]||D.tz)+'</span>':'';
  var an=st2AnnoncesHTML(D);
  var corps=st2HorlogeHTML(D)+'<div class="st2-ho-bc'+(an?'':' seul')+'">'+st2JoursSemHTML(D)+an+'</div>';
  return st2SecHTML('horaires','Quand tu gagnes','L’heure (de Paris), le jour de la semaine, les jours d’annonce.',tz,corps,'',{ico:'horloge',mot:'Heures'});
}

/* ─── 10b. Ta manière ─── */
function st2DscJours(D){
  if(D._dsc)return D._dsc;
  var RD={}, o={};
  try{RD=(typeof riskData==='function'&&riskData().days)||{}}catch(e){}
  D.J.forEach(function(j){var s=null;if(RD[j.iso]&&typeof dscScoreDe==='function'){try{s=dscScoreDe(j.iso)}catch(e){}}
    o[j.iso]=s&&dscTenu(s)?(dscParfait(s)?'parfait':'tenu'):'sans'});
  D._dsc=o;return o;
}
function st2ManiereHTML(D){
  var T=D.T, S=D.S, P=[], mob=st2Mobile();
  var em=function(o){return a2Plur(o.n,'trade')+' · '+st2Pct(o.taux)};
  // unite : ce que mesurent les montants des lignes (« net total »), quand ils n'ont pas de suffixe.
  var pan=function(titre,ph,vis,cls,unite){return '<div class="st2-enc st2-mp'+(cls?' '+cls:'')+'">'+(unite?'<div class="st2-mp-t"><h3>'+titre+'</h3><span class="st2-mp-u">'+unite+'</span></div>':'<h3>'+titre+'</h3>')+(ph?'<p class="st2-mp-c">'+st2Nw(ph)+'</p>':'')+vis+'</div>'};
  // 1. Long ou short
  var lL=T.filter(function(t){return t.sens==='L'}), lS=T.filter(function(t){return t.sens!=='L'});
  var oL=st2Lot(lL), oS=st2Lot(lS), pcL=T.length?lL.length/T.length*100:0;
  var phLS=oL.net>0&&oS.net<=0?'Tu gagnes surtout à l’achat : '+st2M(oL.net,true)+' contre '+st2M(oS.net,true)+' à la vente.'
    :oS.net>0&&oL.net<=0?'Tu gagnes surtout à la vente : '+st2M(oS.net,true)+' contre '+st2M(oL.net,true)+' à l’achat.'
    :oL.net>0?'Tu gagnes des deux côtés : '+st2M(oL.net,true)+' à l’achat, '+st2M(oS.net,true)+' à la vente.'
    :'Tu perds des deux côtés : '+st2M(oL.net,true)+' à l’achat, '+st2M(oS.net,true)+' à la vente.';
  var colLS=function(o,l,cls){return '<div class="st2-ls-c '+cls+'"'+st2Tip(st2LotTip(l,o))+' tabindex="0"><em><i></i>'+l+'</em><b class="'+st2Sgn(o.net)+'">'+(o.n?st2M(o.net,true):'—')+'</b><span>'+(o.n?st2Pct(o.taux)+' gagnés · '+st2M(o.esper,true)+' par trade':'aucun trade')+'</span></div>'};
  P.push(pan('Long ou short',phLS,'<div class="st2-ls-b" role="img" aria-label="'+Math.round(pcL)+' % de longs"><i class="l" style="width:'+pcL.toFixed(1)+'%"></i><i class="s" style="width:'+(100-pcL).toFixed(1)+'%"></i></div>'
    +'<div class="st2-ls">'+colLS(oL,'Longs · '+lL.length,'l')+colLS(oS,'Shorts · '+lS.length,'s')+'</div>'));
  // 2. Par instrument
  var parR={};T.forEach(function(t){var r=t.rac||'?';(parR[r]=parR[r]||[]).push(t)});
  var racs=Object.keys(parR).sort(function(a,b){return parR[b].length-parR[a].length});
  if(racs.length>=2){
    var Lr=racs.slice(0,5).map(function(r){return {r:r,l:parR[r]}});
    if(racs.length>5){var au=[];racs.slice(5).forEach(function(r){au=au.concat(parR[r])});Lr.push({r:'Autres',l:au,autres:1})}
    var bestR=null;Lr.forEach(function(x){x.o=st2Lot(x.l);if(!x.autres&&(!bestR||x.o.net>bestR.o.net))bestR=x});
    P.push(pan('Par instrument',bestR&&bestR.o.net>0?'Ton meilleur terrain : le '+bestR.r+' ('+st2M(bestR.o.net,true)+').':'Aucun instrument n’est dans le vert '+D.B.sur+'.',
      st2DvHTML(Lr.map(function(x){
        var g=x.l.filter(function(t){return t.net>0}), p=x.l.filter(function(t){return t.net<0});
        var pts=x.autres?'':'<div>Points moyens : '+(g.length?st2Pts(st2Sum(g,tvPoints)/g.length):'—')+' gagnant / '+(p.length?st2Pts(st2Sum(p,tvPoints)/p.length):'—')+' perdant</div>';
        return {lib:x.autres?'Autres':'<span class="st2-rac" data-casse="non">'+a2E(x.r)+'</span>',em:em(x.o),v:x.o.net,tip:st2LotTip(x.autres?'Autres instruments':x.r,x.o)+pts};
      })),'','net total'));
  }
  // 3. Combien de temps tu tiens
  var bD=[['Moins d’1 min',0,60],['1 à 5 min',60,300],['5 à 15 min',300,900],['Plus de 15 min',900,1e12]].map(function(x){
    var l=T.filter(function(t){var s=Number(t.sec)||0;return s>=x[1]&&s<x[2]});return {lib:x[0],l:l,o:st2Lot(l)}}).filter(function(x){return x.l.length});
  var mg=st2Med(T.filter(function(t){return t.net>0}).map(function(t){return Number(t.sec)||0})), mpd=st2Med(T.filter(function(t){return t.net<0}).map(function(t){return Number(t.sec)||0}));
  P.push(pan('Combien de temps tu tiens',(mg!=null&&mpd!=null)?'Médiane : '+st2Duree(mg)+' pour un gagnant, '+st2Duree(mpd)+' pour un perdant.':'Pas assez de gagnants et de perdants pour comparer.',
    st2DvHTML(bD.map(function(x){return {lib:x.lib,em:em(x.o),v:x.o.esper,val:st2Mt(x.o.esper),u:'/trade',tip:st2LotTip(x.lib,x.o)+'<em>La barre montre l’espérance par trade.</em>'}}))));
  // 4. Le rang du trade dans la séance
  var bR=[1,2,3,4,5].map(function(r){var l=T.filter(function(t){return r<5?t.rang===r:t.rang>=5});return {r:r,l:l,o:st2Lot(l)}}).filter(function(x){return x.l.length});
  // La phrase reprend le constat du coach (« À partir du 3e trade… ») ; sans constat, elle décrit les lignes.
  var libR=function(x){return x.r<5?'ton '+st2Rangs(x.r)+' trade':'ton 5e trade et les suivants'};
  var cR=null;((D.cts&&D.cts.tous)||[]).forEach(function(c){if(c.id==='rang')cR=c});
  var posR=bR.filter(function(x){return x.o.esper>0}), phR;
  if(cR){var kR=cR.k, lR=T.filter(function(t){return t.rang>=kR});
    phR='À partir de ton '+st2Rangs(kR)+' trade, tu perds '+st2M(-st2Lot(lR).net)+' ('+st2M(st2Lot(lR).esper,true)+' par trade).'}
  else if(!bR.length)phR='';
  else if(posR.length===bR.length)phR='Ton espérance reste positive quel que soit le rang du trade.';
  else if(!posR.length)phR='Ton espérance est négative à chaque rang : '+bR.map(function(x){return st2M(x.o.esper,true)}).join(', ')+' par trade.';
  else if(posR.length===1)phR=st2Cap(libR(posR[0]))+' est le seul rentable ('+st2M(posR[0].o.esper,true)+' par trade).';
  else phR='Rentables : '+posR.map(libR).join(', ').replace(/^ton /,'').replace(/, ton /g,', ')+' ; les autres rangs perdent.';
  P.push(pan('Le rang du trade dans la séance',phR,st2DvHTML(bR.map(function(x){var lib=x.r<5?st2Rangs(x.r)+' trade':'5e et plus';
    return {lib:lib,em:em(x.o),v:x.o.esper,val:st2Mt(x.o.esper),u:'/trade',tip:st2LotTip(lib,x.o)+'<em>La barre montre l’espérance par trade.</em>'}}))));
  // 5. Après une perte
  var par=st2ParSeance(T), chaud=[], froid=[], apG=[];
  Object.keys(par).forEach(function(k){var l=par[k];l.forEach(function(t,i){if(!i)return;var pr=l[i-1];if(pr.net<0){(t.rev?chaud:froid).push(t)}else if(pr.net>0)apG.push(t)})});
  var bP=[['Juste après une perte',chaud,'moins de 2 min après un perdant'],['Après une perte, à froid',froid,'2 min ou plus après un perdant'],['Après un gain',apG,'le trade suivant un gagnant']]
    .filter(function(x){return x[1].length}).map(function(x){var o=st2Lot(x[1]);return {lib:x[0],em:em(o),v:o.esper,val:st2Mt(o.esper),u:'/trade',tip:st2LotTip(x[0],o)+'<em>'+x[2]+' · espérance par trade</em>'}});
  var ap=S.chrono&&S.chrono.apres, apr='';
  if(ap&&(ap.perte.n||ap.gain.n))apr='<p class="st2-mp-x">La journée après une journée perdante : <b class="'+st2Sgn(ap.perte.n?ap.perte.som:0)+'">'+(ap.perte.n?st2M(ap.perte.som/ap.perte.n,true):'—')+'</b> en moyenne ('+ap.perte.n+') · après une gagnante : <b class="'+st2Sgn(ap.gain.n?ap.gain.som:0)+'">'+(ap.gain.n?st2M(ap.gain.som/ap.gain.n,true):'—')+'</b> ('+ap.gain.n+')</p>';
  if(bP.length||apr){
    var oc=st2Lot(chaud);
    P.push(pan('Après une perte',chaud.length?a2Plur(chaud.length,'trade')+' de revanche : '+st2M(oc.net,true)+', '+st2Pct(oc.taux)+' gagnés.':'Aucun trade pris moins de 2 minutes après un perdant.',(bP.length?st2DvHTML(bP):'')+apr));
  }
  // 6. Quand tu tiens tes règles
  var DS=st2DscJours(D), pj={parfait:[],tenu:[],sans:[]};
  D.J.forEach(function(j){pj[DS[j.iso]||'sans'].push(j)});
  if(pj.parfait.length+pj.tenu.length>=3){
    var lj=[['Journées parfaites',pj.parfait,'toutes les cases cochées, ou « Respecté »'],['Bilan fait, pas parfaites',pj.tenu,'un bilan, mais des cases manquent'],['Sans bilan',pj.sans,'aucun bilan du soir']]
      .filter(function(x){return x[1].length}).map(function(x){var o=st2Lot(x[1],function(j){return j.v});
        return {lib:x[0],em:a2Plur(o.n,'journée')+' · '+st2Pct(o.taux)+' vertes',v:o.esper,val:st2Mt(o.esper),u:'/journée',tip:st2LotTip(x[0],o,'journée')+'<em>'+x[2]+'</em>'}});
    var oPa=st2Lot(pj.parfait,function(j){return j.v}), oNo=st2Lot(pj.tenu.concat(pj.sans),function(j){return j.v});
    var phD=pj.parfait.length&&oNo.n?(oPa.esper>oNo.esper?'Tes journées parfaites '+st2Mieux(oPa.esper,oNo.esper)+' en moyenne ('+st2M(oPa.esper,true)+' contre '+st2M(oNo.esper,true)+').':'Tes journées parfaites ne font pas mieux que les autres '+D.B.sur+'.'):'Ce que vaut une journée selon ton bilan du soir.';
    P.push(pan('Quand tu tiens tes règles',phD,st2DvHTML(lj)+'<div class="st2-mp-pied"><button type="button" class="a2-btn" onclick="switchView(\'risk\')">'+st2Ico('bouclier')+'Ouvrir la Discipline</button><em>La date de la séance est celle du relevé ; le bilan est daté à Paris.</em></div>','st2-mp-disc'));
  }
  // 7. Ta note dit-elle vrai ?
  if(S.noteN>=5&&S.notes){
    var tr=[[0,3,'Notées 1 à 3'],[3,6,'Notées 4 à 6'],[6,10,'Notées 7 à 10']].map(function(x){
      var l=S.notes.slice(x[0],x[1]), n=st2Sum(l,function(o){return o.n}), net=st2Sum(l,function(o){return o.net}), pos=st2Sum(l,function(o){return o.pos});
      return {lib:x[2],n:n,net:net,taux:n?pos/n*100:null,esper:n?net/n:0}}).filter(function(x){return x.n});
    var aN=(S.apresNote||[]).filter(function(x){return x.n}).map(function(x){return {lib:'Après '+x.l,em:a2Plur(x.n,'séance'),v:x.som/x.n,val:st2Mt(x.som/x.n),u:'/séance',
      tip:'<div class="a2-tt-h"><b class="'+st2Sgn(x.som)+'">La séance d’après</b></div><div>Après '+x.sub+' (note '+x.l+') : '+st2M(x.som/x.n,true)+' en moyenne.</div><em>'+a2Plur(x.n,'séance')+' · '+x.pos+' verte'+(x.pos>1?'s':'')+'</em>'}});
    var hi=tr[tr.length-1], lo=tr[0];
    var cmpN=' ('+st2M(hi.esper,true)+' par séance contre '+st2M(lo.esper,true)+').';
    var phN=tr.length>=2?(hi.esper>lo.esper?'Oui : tes séances bien notées '+(hi.esper>=0&&lo.esper>=0?'rapportent plus':hi.esper<0?'perdent moins':'sont dans le vert, les mal notées dans le rouge')+cmpN:'Pas vraiment : tes séances bien notées ne font pas mieux'+cmpN):'Ce que vaut une séance selon la note que tu lui donnes.';
    P.push(pan('Ta note dit-elle vrai ?',phN,st2DvHTML(tr.map(function(x){return {lib:x.lib,em:a2Plur(x.n,'séance')+' · '+st2Pct(x.taux)+' vertes',v:x.esper,val:st2Mt(x.esper),u:'/séance',
      tip:'<div class="a2-tt-h"><b class="'+st2Sgn(x.net)+'">'+x.lib+'</b></div><div>'+a2Plur(x.n,'séance')+' · net '+st2M(x.net,true)+'</div><em>Espérance '+st2M(x.esper,true)+' par séance</em>'}}))
      +(aN.length?'<p class="st2-mp-x">Et la séance d’après :</p>'+st2DvHTML(aN):'')));
  }
  // 8. Plusieurs comptes le même jour
  if(D.J.some(function(j){return j.n>=2})&&S.paral){
    P.push(pan('Plusieurs comptes le même jour','Ce que rapporte une journée selon le nombre de comptes menés.',st2DvHTML(S.paral.filter(function(x){return x.n}).map(function(x){
      return {lib:x.l,em:a2Plur(x.n,'journée')+' · '+Math.round(x.pos/x.n*100)+' % vertes',v:x.som/x.n,val:st2Mt(x.som/x.n),u:'/journée',
        tip:'<div class="a2-tt-h"><b class="'+st2Sgn(x.som)+'">'+x.l+'</b></div><div>'+a2Plur(x.n,'journée')+' · net '+st2M(x.som,true)+'</div><em>'+st2M(x.som/x.n,true)+' par journée · '+Math.round(x.pos/x.n*100)+' % vertes</em>'}}))));
  }
  return st2SecHTML('maniere','Ta manière','Ce que tes trades disent de ta façon de faire.','','<div class="st2-mps">'+P.join('')+'</div>','',{ico:'maniere',mot:'Manière'});
}

/* ─── 10b. Ton profil : le radar et la signature ─── */
var ST2_AXES=[['reg','Régularité'],['pertes','Gestion des pertes'],['pat','Patience'],['hor','Discipline horaire'],['reu','Réussite'],['rent','Rentabilité']];
function st2Radar(T){
  if(!T||T.length<20)return null;
  var c=function(v){return Math.max(0,Math.min(100,Math.round(v)))};
  var J={};T.forEach(function(t){if(t.date)J[t.date]=(J[t.date]||0)+t.net});
  var jv=Object.keys(J).map(function(k){return J[k]});
  var g=T.filter(function(t){return t.net>0}), p=T.filter(function(t){return t.net<0});
  var sg=st2Sum(g,function(t){return t.net}), sp=-st2Sum(p,function(t){return t.net});
  var rev=T.filter(function(t){return t.rev}), revNet=st2Sum(rev,function(t){return t.net});
  var ratio=(g.length&&p.length)?(sg/g.length)/(sp/p.length):(g.length?3:0);
  var pf=sp>0?sg/sp:(sg>0?Infinity:0), av16=T.filter(function(t){return t.pSec<16*3600}).length;
  var v={reg:c(jv.length?jv.filter(function(x){return x>0}).length/jv.length*100:0),pertes:c(ratio*50),pat:c(100*(1-rev.length/T.length)),
    hor:c(av16/T.length*100),reu:c(g.length/T.length*100),rent:pf===Infinity?100:c(pf/2.5*100)};
  var note=Math.round(st2Sum(ST2_AXES,function(a){return v[a[0]]})/6);
  var info={reg:jv.filter(function(x){return x>0}).length+' journées vertes sur '+jv.length,
    pertes:'ratio gain/perte '+(g.length&&p.length?st2Nb(ratio,2):g.length?'sans perte':'—')+' · 1,0 = 50/100',
    pat:a2Plur(rev.length,'revanche')+' sur '+a2Plur(T.length,'trade')+', '+st2M(revNet,true),
    hor:av16+' trades sur '+T.length+' avant 16:00 (Paris)',reu:g.length+' gagnants sur '+T.length,
    rent:'profit factor '+st2Pf(pf===0&&!sp?null:pf)+' · 2,5 = 100/100'};
  var sous={pat:'une revanche = un trade pris moins de 2 min après un perdant',hor:'Discipline horaire (avant 16:00)'};
  return {v:v,note:note,n:T.length,info:info,sous:sous};
}
function st2RadarSVG(R,R0,U,mob){
  // Sur téléphone, la vue s'élargit pour des libellés plus grands (environ 11 px à l'écran).
  var C=[210,190], RR=140, vb=mob?'-50 -12 520 408':'0 0 420 380', lh=mob?20:13, f=function(i,k){var a=(-90+i*60)*Math.PI/180;return [(C[0]+RR*k*Math.cos(a)).toFixed(1),(C[1]+RR*k*Math.sin(a)).toFixed(1)]};
  var poly=function(fn){return ST2_AXES.map(function(a,i){return f(i,fn(a)).join(',')}).join(' ')};
  var h='<svg class="st2-rd-svg'+(mob?' mob':'')+'" viewBox="'+vb+'" role="img" data-carre aria-label="'+a2E('Profil sur 6 axes, note '+R.note+'/100')+'">'
    ;
  [.25,.5,.75,1].forEach(function(k){h+='<polygon class="st2-rd-h'+(k===1?' x':'')+'" points="'+poly(function(){return k})+'"/>'});
  ST2_AXES.forEach(function(a,i){var e=f(i,1);h+='<line class="st2-rd-h" x1="'+C[0]+'" y1="'+C[1]+'" x2="'+e[0]+'" y2="'+e[1]+'"/>'});
  if(R0)h+='<polygon class="st2-rd-r" points="'+poly(function(a){return R0.v[a[0]]/100})+'"/>';
  h+='<polygon class="st2-rd-p" points="'+poly(function(a){return Math.max(.02,R.v[a[0]]/100)})+'"/>';
  ST2_AXES.forEach(function(a,i){
    var k=a[0], v=R.v[k], e=f(i,Math.max(.02,v/100)), d=R0?st2Delta(v,R0.v[k],1,3):null;
    var tip='<div class="a2-tt-h"><b>'+(R.sous[k]&&k==='hor'?R.sous[k]:a[1])+' '+v+'/100'+(d&&d.etat!=='nouveau'?' ('+(d.etat==='egal'?'stable':(d.d>0?'▲ +':'▼ −')+Math.abs(Math.round(d.d)))+')':'')+'</b></div><div>'+R.info[k]+'</div>'+(R.sous[k]&&k!=='hor'?'<em>'+R.sous[k]+'</em>':'');
    h+='<g class="st2-rd-s" tabindex="0"'+st2Tip(tip)+' aria-label="'+a2E(a[1]+' '+v+' sur 100')+'"><circle cx="'+e[0]+'" cy="'+e[1]+'" r="9" class="hl"/><circle cx="'+e[0]+'" cy="'+e[1]+'" r="4"/></g>';
    var L=f(i,1.18), x=+L[0], an=Math.abs(x-C[0])<5?'middle':x>C[0]?'start':'end', mots=a[1].split(' ');
    var l1=mots.length>1?mots[0]:a[1], l2=mots.length>1?mots.slice(1).join(' '):'';
    var y=+L[1]+(i===0?-4:i===3?(mob?12:8):0)-(l2?lh/2:0);
    h+='<text class="st2-rd-t" x="'+L[0]+'" y="'+y.toFixed(1)+'" text-anchor="'+an+'"><tspan x="'+L[0]+'">'+l1+'</tspan>'+(l2?'<tspan x="'+L[0]+'" dy="'+lh+'">'+l2+'</tspan>':'')+'</text>';
  });
  h+='<text class="st2-rd-n" x="'+C[0]+'" y="'+(C[1]+9)+'" text-anchor="middle">'+R.note+'</text>';
  return h+'</svg>';
}
function st2ProfilHTML(D){
  var B=D.B, T=D.T, tout=B.code==='tout', U='st2r'+(window.ST2_UID=(window.ST2_UID||0)+1);
  var R=st2Radar(T), R0=null, libR='';
  if(R){
    if(tout){var d30=st2Dec(D.auj,-29);R0=st2Radar(T.filter(function(t){return t.date>=d30}));libR='tes 30 derniers jours'}
    else{R0=st2Radar(D.T0);libR=B.prec?B.prec.lib:''}
  }
  var p='', droite='', gauche='';
  if(R){
    var ax=ST2_AXES.slice().sort(function(a,b){return R.v[b[0]]-R.v[a[0]]});
    p='Ton point fort : '+ax[0][1].toLowerCase()+' ('+R.v[ax[0][0]]+'). À travailler : '+ax[5][1].toLowerCase()+' ('+R.v[ax[5][0]]+').';
    var dN=R0?st2Delta(R.note,R0.note,1,3):null;
    droite='<span class="a2-taux"'+st2Tip('<div class="a2-tt-h"><b>Note '+R.note+'/100</b></div><div>La moyenne des six axes, sur '+a2Plur(R.n,'trade')+'.</div>'+(R0?'<em>'+(tout?'Tes 30 derniers jours':st2Cap(libR))+' : '+R0.note+'/100</em>':''))+' tabindex="0">Note <b>'+R.note+'/100</b>'+(dN?' '+st2DeltaHTML(dN,function(x){return (x>0?'+':'−')+Math.abs(Math.round(x))}):'')+'</span>';
    // Les six lignes, à côté du radar : barre de 0 à 100, encoche du repère, écart.
    var rx=ST2_AXES.map(function(a){
      var k=a[0], v=R.v[k], v0=R0?R0.v[k]:null, d=R0?st2Delta(v,v0,1,3):null;
      var ec=!d?'<i class="st2-eg">—</i>':d.etat==='egal'?'<i class="st2-eg">stable</i>':'<i class="'+(d.etat==='mieux'?'st2-up':'st2-dn')+'">'+(d.d>0?'▲ +':'▼ −')+Math.abs(Math.round(d.d))+'</i>';
      return '<div class="st2-rx"'+st2Tip('<div class="a2-tt-h"><b>'+(k==='hor'?R.sous.hor:a[1])+' · '+v+'/100</b></div><div>'+R.info[k]+'</div>'+(v0!=null?'<em>'+(tout?'Tes 30 derniers jours':st2Cap(libR))+' : '+v0+'/100'+(tout?' (forme 30 j − histoire)':'')+'</em>':''))+' tabindex="0">'
        +'<span class="st2-rx-l">'+(k==='hor'?'Discipline horaire':a[1])+'</span><span class="st2-rx-b"><i style="width:'+v+'%"></i>'+(v0!=null?'<u style="left:'+v0+'%"></u>':'')+'</span><b>'+v+'</b>'+ec+'</div>';
    }).join('');
    var leg='<div class="st2-rx-leg"><span class="p">● '+st2Cap(B.lib)+'</span>'+(R0?'<span class="r">┄ '+st2Cap(libR)+'</span>':'<span class="r">pas de repère : moins de 20 trades '+(tout?'sur 30 jours':'sur '+libR)+'</span>')+'</div>';
    gauche='<div class="st2-pr-g"><div class="st2-rd" data-carre>'+st2RadarSVG(R,R0,U,st2Mobile())+'</div><div class="st2-rxs">'+rx+leg+'</div></div>';
  }else{
    p='Six axes notés sur 100, lus sur tes trades '+B.dela+'.';
    gauche='<div class="st2-pr-g"><div class="st2-enc st2-pr-v">'+st2Ico('radar')+'<b>Ton profil s’allume à 20 trades ('+T.length+' / 20)</b><span class="st2-prog" role="img" aria-label="'+T.length+' trades sur 20"><i style="width:'+Math.min(100,T.length/20*100).toFixed(1)+'%"></i></span></div></div>';
  }
  return st2SecHTML('profil','Ton profil',p,droite,gauche+st2SignatureHTML(D),'',{ico:'radar',mot:'Profil'});
}
function st2SignatureHTML(D){
  var sg=st2Sig(D);
  var tete='<h3>'+st2Ico('plume')+'La signature de tes meilleures séances</h3>';
  if(!sg||sg.vide){var N=sg?sg.N:0;
    return '<div class="st2-enc st2-sig vide">'+tete+'<p class="st2-mp-c">Encore '+a2Plur(4-N,'séance')+' avec relevé pour dresser ta signature.</p><span class="st2-prog" role="img" aria-label="'+N+' séances sur 4"><i style="width:'+(N/4*100)+'%"></i></span></div>'}
  var g=sg.g, rg=sg.regles;
  var pts=['<span class="st2-pt">'+a2Plur(rg.n,'trade')+' max</span>','<span class="st2-pt">premier trade avant '+st2H(rg.debut)+'</span>','<span class="st2-pt">clip '+rg.clip+'</span>',
    '<span class="st2-pt">'+(rg.apres16?'au plus '+a2Plur(rg.apres16,'trade')+' après 16:00':'aucun trade après 16:00')+'</span>'];
  var M=[['n','Trades',function(v){return st2Nb(v,1)},['moins de trades quand ça va bien','plus de trades quand ça va bien']],
    ['debut','Premier trade',st2H,['tu commences plus tôt','tu commences plus tard']],
    ['clip','Clip moyen',function(v){return st2Nb(v,1)},['un clip plus léger','un clip plus lourd']],
    ['duree','Durée moyenne',function(v){return st2Duree(v)},['des trades plus courts','des trades plus longs']],
    ['apres16','Après 16:00',function(v){return st2Nb(v,1)},['moins de trades après 16:00','plus de trades après 16:00']],
    ['net','Net',function(v){return st2Ks(v)},null]];
  var hal=M.map(function(m){
    // Une échelle propre à la mesure, indépendante de l'écart : deux valeurs proches restent proches.
    var b=g[m[0]].b, w=g[m[0]].w, lo=Math.min(b,w), hi=Math.max(b,w), mn, mx;
    if(m[0]==='net'){var am=Math.max(Math.abs(b),Math.abs(w),1)*1.15;mn=-am;mx=am}
    else if(m[0]==='debut'){var mi=(lo+hi)/2, dm=Math.max(3600,(hi-lo)/2+1200);mn=mi-dm;mx=mi+dm}
    else{mn=0;mx=Math.max(hi,1e-9)*1.25||1}
    var X=function(v){return ((v-mn)/(mx-mn)*100).toFixed(1)};
    var eg=Math.abs(b-w)<.05*Math.max(Math.abs(b),Math.abs(w),1e-9);
    // Deux points proches : leurs valeurs s'écartent de part et d'autre au lieu de se chevaucher.
    var pres=function(u,v){return Math.abs(X(u)-X(v))>=18?'':(u<v||(u===v&&u===b)?' g':' d')};
    var cst=m[3]?(eg?'pareil des deux côtés':(b<w?m[3][0]:m[3][1])):'écart de '+st2M(b-w);
    return '<div class="st2-hal"'+st2Tip('<div class="a2-tt-h"><b>'+m[1]+'</b></div><div><b class="st2-up">'+m[2](b)+'</b> en moyenne sur tes meilleures, <b class="st2-dn">'+m[2](w)+'</b> sur tes pires.</div>')+' tabindex="0">'
      +'<span class="st2-hal-l">'+m[1]+'</span><span class="st2-hal-t" aria-hidden="true"><i class="tr'+(b>w?' inv':'')+'" style="left:'+X(lo)+'%;width:'+(X(hi)-X(lo)).toFixed(1)+'%"></i>'
      +'<i class="pb'+pres(b,w)+'" style="left:'+X(b)+'%"><em>'+m[2](b)+'</em></i><i class="pw'+pres(w,b)+'" style="left:'+X(w)+'%"><em>'+m[2](w)+'</em></i></span><span class="st2-hal-c">'+cst+'</span></div>';
  }).join('');
  return '<div class="st2-enc st2-sig">'+tete+'<p class="st2-sig-p">Tes grosses séances, c’est :</p><div class="st2-pts">'+pts.join('')+'</div>'
    +'<p class="st2-sig-l">Tes '+sg.k+' meilleures séances : <b class="'+st2Sgn(g.net.b)+'">'+st2M(g.net.b,true)+'</b> en moyenne · tes '+sg.k+' pires : <b class="'+st2Sgn(g.net.w)+'">'+st2M(g.net.w,true)+'</b></p>'
    +'<div class="st2-hals"><div class="st2-hal-leg"><span class="b">● meilleures</span><span class="w">● pires</span></div>'+hal+'</div>'
    +'<em class="st2-note">Sur tes '+sg.k+' meilleures et '+sg.k+' pires séances (sur '+sg.N+'), heure de Paris. La checklist du carnet de chaque séance est calculée sur toute ton histoire'+(D.tz!=='Europe/Paris'?' et à l’heure du relevé':'')+'.</em></div>';
}

/* ─── 10b. La synthèse des trades ─── */
function st2TradesHTML(D){
  var R=D.R, RT=D.RT, B=D.B, cv=D.cov;
  if(!R||!RT)return st2TradesVideHTML(D);
  // 1. La cascade : du brut au net, sur toutes les copies (l'argent réel).
  var cas='<div class="st2-cas"><div class="st2-cas-n">'
    +'<div'+st2Tip('<div class="a2-tt-h"><b>Brut</b></div><div>Le P&amp;L Tradovate avant frais, compte par compte.</div>')+' tabindex="0"><em>Brut</em><b class="'+st2Sgn(R.brut)+'">'+st2M(R.brut,true)+'</b></div><i aria-hidden="true">→</i>'
    +'<div'+st2Tip('<div class="a2-tt-h"><b class="st2-dn">Frais</b></div><div>Commissions au barème de chaque firme : '+st2M(R.frais)+' pour tes '+a2Plur(D.T.length,'trade')+(D.Tc.length>D.T.length?' (les '+D.Tc.length+' copies sur les comptes linkés comprises)':'')+'.</div>')+' tabindex="0"><em>Frais</em><b class="st2-dn">'+st2M(-R.frais)+'</b>'
      +'<span>'+(R.brut>0?Math.round(R.frais/R.brut*100)+' % du brut · ':'')+st2M(D.T.length?R.frais/D.T.length:0)+' par trade</span></div><i aria-hidden="true">→</i>'
    +'<div class="net"'+st2Tip('<div class="a2-tt-h"><b class="'+st2Sgn(R.net)+'">Net · '+st2M(R.net,true)+'</b></div><div>Ce qui reste sur les comptes, '+a2Plur(R.n,'trade')+' (copies comprises).</div>')+' tabindex="0"><em>Net</em><b class="'+st2Sgn(R.net)+'">'+st2M(R.net,true)+'</b></div></div>';
  if(R.brut>0){var fp=Math.min(100,R.frais/R.brut*100), np=Math.max(0,100-fp);
    cas+='<div class="st2-cas-b" role="img" aria-label="'+a2E('Net '+Math.round(np)+' % du brut, frais '+Math.round(fp)+' %')+'"><i class="n" style="width:'+np.toFixed(1)+'%"></i><i class="f" style="width:'+fp.toFixed(1)+'%"></i></div>'}
  cas+='</div>';
  // 2. Les neuf tuiles, sur les décisions.
  var tb=null, tp=null;D.T.forEach(function(t){if(!tb||t.net>tb.net)tb=t;if(!tp||t.net<tp.net)tp=t});
  var tipT=function(t,ti){return t?'<div class="a2-tt-h">'+a2Logo(t.firme)+'<b class="'+st2Sgn(t.net)+'">'+ti+' · '+st2M(t.net,true)+'</b></div><div>'+st2Jour(t.date)+' · '+a2E(t.nom)+'</div><em>'+st2H(t.pSec)+' (Paris) · '+(t.sens==='L'?'long':'short')+' '+t.qty+' '+a2E(t.rac||'')+' · '+st2Duree(t.sec||0)+'</em>':''};
  var cnt={};D.T.forEach(function(t){cnt[t.rac]=(cnt[t.rac]||0)+1});
  var rac=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]})[0], lr=D.T.filter(function(t){return t.rac===rac});
  var pg=lr.filter(function(t){return t.net>0}), pp=lr.filter(function(t){return t.net<0});
  var ptsG=pg.length?st2Sum(pg,tvPoints)/pg.length:null, ptsP=pp.length?st2Sum(pp,tvPoints)/pp.length:null;
  var tu=function(dt,dd,sp,tip,cls){return '<div'+(cls?' class="'+cls+'"':'')+st2Tip(tip)+' tabindex="0"><dt>'+dt+'</dt><dd>'+dd+'</dd><span>'+sp+'</span></div>'};
  var h9='<dl class="st2-ks st2-k9">'
    +tu('Journées tradées','<span class="st2-compte" data-v="'+RT.jours+'" data-f="n">'+RT.jours+'</span>','avec au moins un trade','<div class="a2-tt-h"><b>Journées tradées</b></div><div>Les dates distinctes de tes trades.</div>')
    +tu('Contrats',st2Nb(RT.contrats,0),'sur '+a2Plur(RT.n,'trade'),'<div class="a2-tt-h"><b>Contrats</b></div><div>La somme des tailles de chaque décision.</div>')
    +tu('Clip moyen',st2Nb(RT.moyClip,1),'contrats par trade','<div class="a2-tt-h"><b>Clip moyen</b></div><div>Contrats / trades : '+st2Nb(RT.contrats,0)+' / '+RT.n+'.</div>')
    +tu('Durée moyenne',st2Duree(RT.moySec),'par trade','<div class="a2-tt-h"><b>Durée moyenne</b></div><div>Le temps moyen en position, de l’entrée à la sortie.</div>')
    +tu('Meilleur trade','<b class="'+st2Sgn(RT.best)+'">'+st2M(RT.best,true)+'</b>',tb?st2Jour(tb.date):'—',tipT(tb,'Meilleur trade'))
    +tu('Pire trade','<b class="'+st2Sgn(RT.pire)+'">'+st2M(RT.pire,true)+'</b>',tp?st2Jour(tp.date):'—',tipT(tp,'Pire trade'))
    +tu('Points moyens · <span data-casse="non">'+a2E(rac||'')+'</span>','<span class="st2-nw">'+(ptsG!=null?st2Pts(ptsG):'—')+' / '+(ptsP!=null?st2Pts(ptsP):'—')+'</span>','pts gagnant / perdant','<div class="a2-tt-h"><b>Points moyens · '+a2E(rac||'')+'</b></div><div>Sur ton instrument le plus tradé ('+a2Plur(lr.length,'trade')+'), en points bruts.</div>')
    +tu('Séries',RT.serieG+' / '+RT.serieP,'gagnants / perdants d’affilée','<div class="a2-tt-h"><b>Séries</b></div><div>Ta plus longue série de trades gagnants, puis perdants.</div>')
    +tu('Long / short',st2Pct(RT.pcLong)+' longs','réussite '+st2Pct(RT.reussiteLong)+' / '+st2Pct(RT.reussiteShort),'<div class="a2-tt-h"><b>Long / short</b></div><div>'+RT.longs+' longs ('+st2Pct(RT.reussiteLong)+' gagnés), '+RT.shorts+' shorts ('+st2Pct(RT.reussiteShort)+' gagnés).</div>','k9-der')
    +'</dl>';
  var pied='<em class="st2-note">'+a2Plur(cv.nT,'trade')+' sur '+a2Plur(cv.jReleve,'journée')+' · relevés Tradovate.'+(cv.copies?' '+a2Plur(cv.copies,'copie')+' sur des comptes linkés ne compte'+(cv.copies>1?'nt':'')+' qu’une fois dans les mesures de comportement.':'')
    +' '+cv.seancesReleve+' séance'+(cv.seancesReleve>1?'s':'')+' sur '+cv.seances+' '+(cv.seancesReleve>1?'ont':'a')+' un relevé. Les montants se lisent sur l’argent réel de chaque compte ; les comportements, une fois par décision.</em>';
  return st2SecHTML('trades','La synthèse des trades <span class="a2-n">'+D.T.length+'</span>','Du brut au net, '+B.sur+'.','',cas+h9+pied,'',{ico:'cascade',mot:'Trades',ton:st2Ton(R.net)});
}
function st2TradesVideHTML(D){
  var hist=D.Tall&&D.Tall.length>0, B=D.B;
  var p=hist?'Aucun trade importé '+B.sur+'.':'Importe le CSV Tradovate d’une séance sur la fiche d’un compte (bouton « CSV de la séance » ou glisser-déposer) : quatre lectures s’allument.';
  var V=[['horloge','L’horloge de tes gains','Les heures de Paris où tu gagnes et celles où tu rends.'],['trade','Ta manière','Long ou short, durée, rang du trade, revanches.'],
    ['radar','Ton radar et ta signature','Six axes notés, et la recette de tes meilleures séances.'],['brut','Du brut au net','Ce que les frais prennent à ton trading.']];
  return st2SecHTML('trades','Tes trades n’ont pas encore parlé',p,'',
    '<div class="st2-tv">'+V.map(function(v){return '<div class="st2-tv-c"><span class="st2-tv-i">'+st2Ico(v[0])+'</span><b>'+v[1]+'</b><span>'+v[2]+'</span></div>'}).join('')+'</div>'
    +'<div class="st2-tv-b">'+(hist?'<button type="button" class="a2-btn st2-or" data-per="tout">Depuis le début'+a2Ico('fleche')+'</button>':'<button type="button" class="a2-btn st2-or" onclick="openPhase(\'challenge\')">Ouvrir mes comptes'+a2Ico('fleche')+'</button>')+'</div>','',{ico:'cascade',mot:'Trades',ton:'nul'});
}

/* ─── 11. Tes comptes ─── */
function st2Issues(data,B,I){
  var A=data.accounts||{}, out=[], auj=todayISO();
  var dans=function(iso){iso=String(iso||'').slice(0,10);return !!iso&&iso<=auj&&(!B.de||(iso>=B.de&&iso<=B.a))};
  Object.keys(A).forEach(function(k){
    var a=A[k];if(!a)return;
    var ph=typeof dscPhaseDe==='function'?dscPhaseDe(a):(a.phase||'challenge'), net=0, nS=0, conc=!B.de;
    ['challenge','funded'].forEach(function(p){var pd=a[p];if(!pd)return;
      (pd.days||[]).forEach(function(x){var iso=String(x.date||'').slice(0,10), pl=parseFloat(x.pl)||0;
        if(B.de?dans(iso):(iso||pl||x.status)){net+=pl;nS++}});
      if(!conc&&typeof payoutsListe==='function')payoutsListe(pd).forEach(function(x){if(dans(x.date))conc=true});
    });
    if(!conc&&(nS||dans(a.createdAt)||dans(a.passedAt)||dans(a.blownAt)||(a.payoutSorti&&dans(a.payoutAt))))conc=true;
    if(!conc)return;
    var nm=typeof nomCompte==='function'?nomCompte(a):k;
    var ix=I[String(k).toLowerCase()]||I[String(nm).toLowerCase()]||{};
    var o={cle:k,ph:ph,nom:nm,firme:a.propFirm&&a.propFirm!=='—'?a.propFirm:'',net:net,nS:nS,taille:Number(a.size)||0,val:false,cram:false,paye:false,cours:false,nPay:0,mPay:0};
    if(ph==='challenge'){o.val=!!(ix.val||a.state==='passed');o.cram=!!((ix.cram||a.state==='blown')&&!o.val)}
    else{var pl=typeof payoutsListe==='function'?payoutsListe(a.funded):[];o.paye=!!(ix.paye||pl.length>0);o.cram=!o.paye&&a.state==='blown';
      o.nPay=ix.nPay||pl.length;o.mPay=ix.mPay||st2Sum(pl,function(x){return x.montant});
      // Le registre peut nommer le compte par sa clé plutôt que par son nom : on le relit des deux façons.
      if(o.paye&&!o.nPay){var cles=[String(k).toLowerCase(),String(nm).toLowerCase()];
        ((data.accounting&&data.accounting.payouts)||[]).forEach(function(r){if(Number(r.amount)>0&&cles.indexOf(String(r.account||'').trim().toLowerCase())>=0){o.nPay++;o.mPay+=Number(r.brut)||Number(r.amount)||0}})}}
    o.cours=!o.val&&!o.cram&&!o.paye;
    out.push(o);
  });
  return out;
}
function st2Firmes(data,B,S,I){
  var C=st2Issues(data,B,I), G={};
  C.forEach(function(o){
    var g=o.firme?firmGroupOf(o.firme):'—';
    var f=G[g]=G[g]||{cle:g,nom:o.firme||'',n:0,val:0,cram:0,cramC:0,cramF:0,cours:0,paye:0,net:0,nS:0,comptes:[]};
    f.n++;f.net+=o.net;f.nS+=o.nS;f.comptes.push(o);
    if(o.val)f.val++;if(o.paye)f.paye++;if(o.cours)f.cours++;if(o.cram){f.cram++;if(o.ph==='challenge')f.cramC++;else f.cramF++}
  });
  ((S&&S.argent&&S.argent.firmes)||[]).forEach(function(r){
    var g=r.nom&&r.nom!=='Sans prop firm'?firmGroupOf(r.nom):'—', f=G[g];
    if(f){f.dep=(f.dep||0)+r.dep;f.pay=(f.pay||0)+r.pay;f.arg=true}
  });
  var L=Object.keys(G).map(function(k){return G[k]});
  L.forEach(function(f){f.reu=(f.val+f.cramC)?f.val/(f.val+f.cramC)*100:null;if(f.arg){f.netR=f.pay-f.dep;f.roi=f.dep>0?f.pay/f.dep:null}});
  L.sort(function(a,b){return b.net-a.net});
  return {comptes:C,firmes:L};
}
function st2FirmesPlus(){ST2.firmes=ST2.firmes?0:1;st2Garder();st2PlaqueMaj('st2-comptes',st2ComptesHTML)}
/* Un anneau d'issue. Trois états : un vrai pourcentage dès qu'un compte est terminé ; « en cours »
   (anneau en pointillé de la couleur de la phase, le nombre au centre) ; aucun compte de la phase
   (anneau en pointillé gris, estompé). */
function st2AnneauHTML(o){
  var p=o.den?o.num/o.den*100:null, etat=p!=null?'pct':o.cours?'cours':'aucun';
  var anneau, coeur, aria;
  if(etat==='pct'){
    anneau='<circle cx="60" cy="60" r="50" class="f"/>'+(p?'<circle cx="60" cy="60" r="50" class="v" pathLength="100" stroke-dasharray="'+p.toFixed(2)+' 100" transform="rotate(-90 60 60)"/>':'');
    coeur='<b><span class="st2-compte" data-v="'+p.toFixed(2)+'" data-f="pct">'+st2Pct(p)+'</span></b>';
    aria=st2Pct(p);
  }else if(etat==='cours'){
    anneau='<circle cx="60" cy="60" r="50" class="pt" pathLength="100"/>';
    coeur='<b class="st2-ring-n">'+o.cours+'<i>en cours</i></b>';
    aria='aucun terminé, '+o.cours+' en cours';
  }else{
    anneau='<circle cx="60" cy="60" r="50" class="pt0" pathLength="100"/>';
    coeur='<b class="st2-ring-0">'+o.aucun+'</b>';
    aria=o.aucun;
  }
  return '<div class="st2-ring '+o.cls+' '+etat+'"'+st2Tip(o.tip)+' tabindex="0" role="img" aria-label="'+a2E(o.lib+' : '+aria)+'"><div class="st2-ring-g"><svg viewBox="0 0 120 120" aria-hidden="true">'
    +anneau+'</svg>'+coeur+'</div><span class="st2-ring-l">'+o.lib+'</span><em>'+o.sub+'</em></div>';
}
function st2ComptesHTML(D){
  var B=D.B, S=D.S, F=D.F||{comptes:[],firmes:[]}, C=F.comptes, mob=st2Mobile();
  var droite='<button type="button" class="a2-btn" onclick="switchView(\'compta-global\')">Comptabilité'+a2Ico('fleche')+'</button>';
  if(!C.length){
    var aucun=!Object.keys(D.data.accounts||{}).length;
    return st2SecHTML('comptes','Tes comptes','Ce qu’ils deviennent, firme par firme.',droite,
      '<div class="a2-vide">'+st2Ico('compte')+'<b>'+(aucun?'Aucun compte suivi':'Aucun compte '+B.sur)+'</b><span>'+(aucun?'Ajoute ton premier challenge pour suivre ce qu’il devient.':'Aucun compte n’a été ouvert, tradé ou tranché sur cette période.')+'</span>'
      +(aucun?'<button type="button" class="a2-btn st2-or" onclick="openPhase(\'challenge\');setTimeout(addAccount,60)">'+a2Ico('plus')+'Ajouter un compte</button>':'<button type="button" class="a2-btn" data-per="tout">Depuis le début</button>')+'</div>','',{ico:'compte',mot:'Comptes',ton:'nul'});
  }
  // A. Les anneaux d'issue
  var ch=C.filter(function(o){return o.ph==='challenge'}), fi=C.filter(function(o){return o.ph==='funded'}), li=C.filter(function(o){return o.ph==='live'});
  var cnt=function(l,f){return l.filter(function(o){return o[f]}).length};
  var vC=cnt(ch,'val'), cC=cnt(ch,'cram'), oC=cnt(ch,'cours');
  var ann=[st2AnneauHTML({cls:'or',lib:'Challenges validés',num:vC,den:vC+cC,cours:oC,aucun:'Aucun challenge',
    sub:ch.length?(vC+cC?vC+' validé'+(vC>1?'s':'')+' · '+cC+' cramé'+(cC>1?'s':'')+(oC?' · '+oC+' en cours':''):'Aucun terminé · '+oC+' en cours'):'Aucun challenge'+(mob?'':' '+B.sur),
    tip:'<div class="a2-tt-h"><b>Challenges validés</b></div><div>'+(vC+cC?'Validés sur les challenges terminés (validés + cramés) : '+vC+' / '+(vC+cC)+'.':'Aucun challenge terminé '+B.sur+' : le taux viendra avec la première issue.')+'</div><em>'+a2Plur(oC,'challenge')+' en cours, hors du taux.</em>'})];
  // Un financé (ou un Live) est terminé dès qu'il a versé un payout, ou s'il a cramé sans en verser.
  var fin=function(l,lib,cls,u,aucun){var p=cnt(l,'paye'), cr=cnt(l,'cram'), co=cnt(l,'cours'), nP=st2Sum(l,function(o){return o.nPay||0}), mP=st2Sum(l,function(o){return o.mPay||0});
    return st2AnneauHTML({cls:cls,lib:lib,num:p,den:p+cr,cours:co,aucun:aucun,
      sub:l.length?(p+cr?a2Plur(nP,'payout')+' · '+st2M(mP)+' demandé'+(nP>1?'s':'')+(co?' · '+co+' en cours':''):'Aucun terminé · '+co+' en cours'):aucun+(mob?'':' '+B.sur),
      tip:'<div class="a2-tt-h"><b>'+lib+'</b></div><div>'+(p+cr?p+' '+u+' payé'+(p>1?'s':'')+' sur '+(p+cr)+' terminé'+(p+cr>1?'s':'')+' (payés ou cramés sans payout).':'Aucun '+u+' terminé '+B.sur+'.')+'</div>'+(nP?'<div>'+a2Plur(nP,'payout')+' : '+st2M(mP)+' demandé'+(nP>1?'s':'')+', retirés des comptes (avant la part de la firme).</div>':'')+'<em>'+cr+' cramé'+(cr>1?'s':'')+' sans payout · '+co+' en cours, hors du taux</em>'})};
  ann.push(fin(fi,'Financés payés','fi','financé','Aucun financé'));
  if(li.length)ann.push(fin(li,'Live payés','li','compte Live','Aucun Live'));
  var h='<div class="st2-rings">'+ann.join('')+'</div>';
  // B. Combien de temps tient un compte
  var cr=S.cramage||{}, dv=[['challenge','Challenge'],['funded','Financé']].map(function(x){var st=cr[x[0]]&&cr[x[0]].seances;return {ph:x[0],lib:x[1],st:st}});
  if(dv.some(function(x){return x.st})){
    var sans=dv.filter(function(x){return !x.st});
    h+='<div class="st2-vie'+(sans.length?' seul':'')+'">'+dv.filter(function(x){return x.st}).map(function(x){
      var s=x.st, mx=Math.max(s.max,1)*1.08, X=function(v){return (v/mx*100).toFixed(1)};
      var pos='';
      if(x.ph==='challenge'&&S.position&&S.position.n){var pc=Math.max(0,Math.min(100,S.position.pctMoy));
        pos='<p class="st2-vie-p">En moyenne, un challenge tombe à <b>'+Math.round(pc)+' %</b> de son objectif</p><span class="st2-prog"><i style="width:'+pc.toFixed(1)+'%"></i></span>'+(S.position.verdict?'<em class="st2-note">Le plus souvent '+S.position.verdict+'.</em>':'')}
      return '<div class="st2-enc st2-vie-c"'+st2Tip('<div class="a2-tt-h"><b>'+x.lib+' : durée de vie</b></div><div>Médiane '+st2Nb(s.med,s.med%1?1:0)+' · moyenne '+st2Nb(s.moy,1)+' séances, de '+s.min+' à '+s.max+'.</div><em>'+a2Plur(s.n,'compte tombé','comptes tombés')+' '+B.sur+'</em>')+' tabindex="0"><h3>'+x.lib+'</h3>'
        +'<p class="st2-mp-c">Médiane : <b>'+st2Nb(s.med,s.med%1?1:0)+' séance'+(s.med>1?'s':'')+'</b>'+(s.min!==s.max?' (de '+s.min+' à '+s.max+')':'')+' · '+a2Plur(s.n,'compte tombé','comptes tombés')+'</p>'
        +'<span class="st2-plage" aria-hidden="true"><i class="r" style="left:'+X(s.min)+'%;width:'+(X(s.max)-X(s.min))+'%"></i><i class="m" style="left:'+X(s.moy)+'%"></i><i class="d" style="left:'+X(s.med)+'%"></i></span>'
        +'<span class="st2-plage-ax"><span>0</span><span>'+Math.round(mx)+' séances</span></span>'+pos+'</div>';
    }).join('')+'</div>'+sans.map(function(x){return '<p class="st2-vie-0">'+st2Ico('compte')+'Aucun '+x.lib.toLowerCase()+' tombé '+B.sur+'.</p>'}).join('');
  }
  // C. Par prop firm
  var L=F.firmes, A=S.argent||{}, lim=ST2.firmes?L.length:8;
  var ligne=function(f){
    var nom=f.cle==='—'?'Sans prop firm':a2Firme(f.nom), seg=[['v',f.val],['pa',f.paye],['c',f.cram],['o',f.cours]], tot=f.n||1;
    var bar='<span class="st2-pf-bar" aria-hidden="true">'+seg.filter(function(s){return s[1]}).map(function(s){return '<i class="'+s[0]+'" style="width:'+(s[1]/tot*100).toFixed(1)+'%"></i>'}).join('')+'</span>';
    var det=[f.val?f.val+' ✓':'',f.cramC?f.cramC+' ✕ challenge':'',f.cramF?f.cramF+' ✕ financé':'',f.paye?f.paye+' payé'+(f.paye>1?'s':''):'',f.cours?f.cours+' en cours':''].filter(Boolean).join(' · ');
    var tip='<div class="a2-tt-h">'+a2Logo(f.nom)+'<b>'+(f.cle==='—'?'Sans prop firm':a2Firme(f.nom))+'</b></div><div>'+a2Plur(f.n,'compte')+' · '+det+'</div>'
      +'<div>Trading : '+st2M(f.net,true)+' sur '+a2Plur(f.nS,'séance')+(f.reu!=null?' · '+st2Pct(f.reu)+' des challenges terminés validés ('+f.val+' / '+(f.val+f.cramC)+')':'')+'</div>'
      +'<em>'+(f.arg?'Argent réel : '+st2M(f.pay)+' encaissés, '+st2M(f.dep)+' dépensés':'Aucune ligne de comptabilité')+'</em>';
    return '<div class="st2-pf-r"'+st2Tip(tip)+' tabindex="0">'+(f.cle==='—'?'<span class="jd-flogo st2-lg vide"></span>':(fLogo(f.nom,'st2-lg')||'<span class="jd-flogo st2-lg vide"></span>'))
      +'<span class="st2-pf-n"><b>'+nom+'</b><em>'+a2Plur(f.n,'compte')+(f.reu!=null?' · '+st2Pct(f.reu)+' validés':'')+'</em></span>'
      +'<span class="st2-pf-b">'+bar+'<em>'+det+'</em></span>'
      +'<span class="st2-pf-t"><b class="'+st2Sgn(f.net)+'">'+(mob?st2Ks(f.net):st2M(f.net,true))+'</b><em>trading</em></span>'
      +'<span class="st2-pf-a"><b class="'+(f.arg?st2Sgn(f.netR):'')+'">'+(f.arg?(mob?st2Ks(f.netR):st2M(f.netR,true)):'—')+'</b><em>'+(f.arg?'réel'+(!(f.pay>0)?' · rien encaissé':f.roi!=null?' · '+st2X(f.roi):''):'aucune dépense ni payout')+'</em></span></div>';
  };
  h+='<div class="st2-pfs"><div class="st2-pf-h"><h3>Par prop firm</h3><p>Argent réel : dépensé <b>'+st2M(A.dep||0)+'</b> · encaissé <b>'+st2M(A.pay||0)+'</b> · net <b class="'+st2Sgn(A.net||0)+'">'+st2M(A.net||0,true)+'</b></p></div>'
    +'<div class="st2-pf-leg" aria-hidden="true"><span class="v">validés</span><span class="c">cramés</span><span class="pa">payés</span><span class="o">en cours</span></div>'
    +L.slice(0,lim).map(ligne).join('')
    +(L.length>8?'<button type="button" class="a2-lien st2-lien st2-pf-plus" onclick="st2FirmesPlus()">'+(ST2.firmes?'Replier':'+ '+(L.length-8)+' autre'+(L.length-8>1?'s':''))+'</button>':'')+'</div>';
  // D. Par taille
  var TA={};C.forEach(function(o){if(!o.taille)return;var t=TA[o.taille]=TA[o.taille]||{taille:o.taille,n:0,val:0,cramC:0,cramF:0,paye:0,cours:0,nS:0,net:0};
    t.n++;t.nS+=o.nS;t.net+=o.net;if(o.val)t.val++;if(o.paye)t.paye++;if(o.cours)t.cours++;if(o.cram){if(o.ph==='challenge')t.cramC++;else t.cramF++}});
  var T=Object.keys(TA).map(function(k){return TA[k]}).sort(function(a,b){return a.taille-b.taille});
  if(T.length)h+='<div class="st2-tas"><h3>Par taille</h3><div class="st2-ta-l">'+T.map(function(t){
    var lb=t.taille>=1000?Math.round(t.taille/1000)+'K':String(t.taille), taux=t.val+t.cramC?t.val/(t.val+t.cramC)*100:null;
    var bits=[t.val?t.val+' ✓':'',t.cramC?t.cramC+' ✕':'',t.paye?t.paye+' payé'+(t.paye>1?'s':''):'',t.cours?t.cours+' en cours':''].filter(Boolean).join(' · ');
    var tip='<div class="a2-tt-h"><b>Comptes de '+lb+'</b></div><div>'+a2Plur(t.n,'compte')+' · '+[t.val?a2Plur(t.val,'challenge validé','challenges validés'):'',t.cramC?a2Plur(t.cramC,'challenge cramé','challenges cramés'):'',
      t.paye?a2Plur(t.paye,'financé payé','financés payés'):'',t.cramF?a2Plur(t.cramF,'financé cramé','financés cramés')+' sans payout':'',t.cours?t.cours+' en cours':''].filter(Boolean).join(' · ')+'</div>'
      +(taux!=null?'<div>'+st2Pct(taux)+' des challenges terminés validés.</div>':'')+'<em>'+a2Plur(t.nS,'séance')+' · trading '+st2M(t.net,true)+'</em>';
    return '<span class="st2-ta"'+st2Tip(tip)+' tabindex="0" data-casse="non">'
      +'<b>'+lb+'</b>'+(taux!=null?'<i>'+st2Pct(taux)+'</i>':'')+(bits?'<span>'+bits+'</span>':'')+'<em class="'+st2Sgn(t.net)+'">'+st2M(t.net,true)+'</em></span>';
  }).join('')+'</div></div>';
  return st2SecHTML('comptes','Tes comptes <span class="a2-n">'+C.length+'</span>','Ce qu’ils deviennent, firme par firme.',droite,h,'',{ico:'compte',mot:'Comptes',ton:st2Ton((S.argent&&S.argent.net)||0)});
}

/* ─── 12. La page vierge ───
   Un compte neuf : le pupitre attend ses journées (une courbe et un code-barres fantômes), les trois
   gestes qui l'allument, et les deux actions. */
function st2ViergeHTML(D){
  var et=[['compte','Ajoute un compte','Un challenge, un financé ou un compte Live.'],['import','Importe le relevé d’une séance','Le CSV Tradovate, sur la fiche du compte.'],['bouclier','Tiens ton bilan du soir','Tes règles cochées dans Discipline.']];
  // Le fantôme : une courbe et un code-barres en pointillé, rien de chiffré.
  var H=[18,-10,26,8,-16,30,12,-6,22,36,-12,16,28,-8,40,20,-14,34,46,26], cum=0, pts=H.map(function(v,i){cum+=v;return [(i+.5)/H.length*600,cum]});
  var mx=Math.max.apply(null,pts.map(function(p){return p[1]}).concat([0])), mn=Math.min.apply(null,pts.map(function(p){return p[1]}).concat([0]));
  var Y=function(v){return 150-(v-mn)/((mx-mn)||1)*130};
  var d='M0 '+Y(0).toFixed(1)+pts.map(function(p){return ' L'+p[0].toFixed(1)+' '+Y(p[1]).toFixed(1)}).join('');
  var fant='<div class="st2-sc fant" aria-hidden="true"><svg viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden="true"><line class="z" x1="0" x2="600" y1="'+Y(0).toFixed(1)+'" y2="'+Y(0).toFixed(1)+'" vector-effect="non-scaling-stroke"/>'
    +'<path class="gh" d="'+d+'" vector-effect="non-scaling-stroke"/></svg></div>'
    +'<div class="st2-cb fant" aria-hidden="true">'+H.map(function(v,i){return '<i class="'+(v>0?'g':'p')+'" style="--h:'+(Math.abs(v)/46*100).toFixed(0)+'%;--q:'+i+'"></i>'}).join('')+'</div>';
  return '<section class="st2-salle st2-vierge t-nul" id="st2-vierge" aria-labelledby="st2-vierge-t" data-carre>'
    +'<span class="st2-s-fond" aria-hidden="true"><i class="sol"></i><i class="halo"></i><i class="rayon"></i></span><span class="st2-s-mot" aria-hidden="true">Stats</span>'
    +'<div class="st2-s-c"><div class="st2-s-g st2-vi-d">'
      +'<div class="st2-s-lab"><i class="st2-s-live" aria-hidden="true"></i><h1 class="st2-t">Statistiques</h1></div>'
      +'<h2 id="st2-vierge-t">Tes statistiques naîtront de tes séances</h2>'
      +'<p>Ajoute une séance ou importe un CSV Tradovate sur la fiche d’un compte : ta courbe, tes heures et ton profil se dessineront ici.</p>'
      +'<ol class="st2-vi-e">'+et.map(function(e,i){return '<li style="--q:'+i+'"><span class="st2-tv-i">'+st2Ico(e[0])+'</span><div><b>'+(i+1)+'. '+e[1]+'</b><span>'+e[2]+'</span></div></li>'}).join('')+'</ol>'
      +'<div class="st2-vi-b"><button type="button" class="a2-btn st2-or" onclick="openPhase(\'challenge\');setTimeout(addAccount,60)">'+a2Ico('plus')+'Ajouter un compte</button>'
      +'<button type="button" class="a2-btn" onclick="switchView(\'risk\')">'+st2Ico('bouclier')+'Ouvrir la Discipline</button></div></div>'
    +'<div class="st2-s-d st2-vi-f">'+fant+'<p class="st2-vi-l">Ici, ta courbe et le code-barres de tes journées.</p></div></div></section>';
}
