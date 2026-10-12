/* ─── Les statistiques : « le cockpit » ───
   Un seul hôte, #st2, dessiné par st2Rendre (appelé par renderStats) :
     0. La barre de pilotage (collante) : la période, « Un mois », le sommaire.
     1. Le verdict : le cadran des journées, la phrase, quatre tuiles.
     2. Le mot du coach : la fuite, la force, la chose à faire.
     3. La courbe : le cumul (avec la période d'avant en fantôme) ou les barres.
     4. Ton edge : six jauges, par trade ou par journée.
     5 à 10. Semaine, horaires, manière, profil, trades, comptes.
   La période pilote toute la page et se compare toujours à sa jumelle
   (les 30 jours d'avant, le mois d'avant à la même date…).
   Les montants d'argent se lisent sur toutes les copies des trades (D.Tc) ;
   les comportements sur les décisions (D.T) : une copie par groupe linké.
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
  courbe:'<path d="M3 17l5-6 4 3 8-9"/><path d="M3 21h18"/>'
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
      if(pireJ)mk({id:'jour',type:'fuite',titre:'Le '+ST2_JOURS[pireJ.w]+' te coûte '+st2M(-pireJ.s),impact:-pireJ.s,
        preuve:a2Plur(pireJ.n,'journée')+' · '+Math.round(pireJ.t)+' % vertes · '+lib,
        action:'Le '+ST2_JOURS[pireJ.w]+', trade en demi-taille.',regle:'Le '+ST2_JOURS[pireJ.w]+' : demi-taille',sec:'st2-horaires',n:pireJ.n,seuil:4,
        fig:{v:st2M(pireJ.s),u:'sur '+a2Plur(pireJ.n,ST2_JOURS[pireJ.w])},sous:st2M(pireJ.s/pireJ.n,true)+' par '+ST2_JOURS[pireJ.w]+' en moyenne',ech:a2Plur(pireJ.n,'journée')});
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

/* ─── 1.4 Le rendu ─── */
function st2Rendre(data){
  var h=document.getElementById('st2');if(!h)return;
  var fc=st2FocusCle(h);
  window._st2Larg=h.clientWidth||0;
  ST2_TIPS=[];
  var D=st2Donnees(data||getUserData()||{});
  window._st2D=D;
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
    st2NavSuivre(h);
  }
  st2Brancher(h);
  // Le voile de la barre se relit au prochain cadre (lire la mise en page ici forcerait un calcul).
  requestAnimationFrame(st2Colle);
  // Recentrer les rails lit la mise en page : au prochain cadre, juste avant l'affichage.
  requestAnimationFrame(function(){st2RailCentrer(h);st2OmbresTout(h)});
  st2FocusRendre(h,fc);
  st2Arrivee(h);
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
function st2OmbresTout(h){h.querySelectorAll('[data-st2-rail],.st2-nav').forEach(st2Ombres)}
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
/* Le sommaire : une pastille par section présente. */
var ST2_SEC={verdict:'Verdict',coach:'Coach',courbe:'Courbe',edge:'Edge',semaine:'Semaine',horaires:'Horaires',maniere:'Manière',profil:'Profil',trades:'Trades',comptes:'Comptes'};
function st2NavRemplir(h){
  var secs=[].slice.call(h.querySelectorAll('section[id^="st2-"]'));
  var html=secs.map(function(s){var k=s.id.slice(4);return '<button type="button" data-aller="'+s.id+'">'+(ST2_SEC[k]||k)+'</button>'}).join('');
  h.querySelectorAll('.st2-nav').forEach(function(n){n.innerHTML=html});
  // Un lien « Voir le détail » vers une section absente disparaît.
  h.querySelectorAll('[data-aller]').forEach(function(b){if(!document.getElementById(b.getAttribute('data-aller')))b.hidden=true});
}
function st2Aller(id){
  var s=document.getElementById(id);if(!s)return;
  s.scrollIntoView({behavior:st2Calme()?'auto':'smooth',block:'start'});
}
function st2Flash(id){
  var s=document.getElementById(id);if(!s)return;
  st2Aller(id);s.classList.remove('st2-flash');void s.offsetWidth;s.classList.add('st2-flash');
  setTimeout(function(){s.classList.remove('st2-flash')},1300);
}
function st2NavSuivre(h){
  if(window._st2io){try{window._st2io.disconnect()}catch(e){}window._st2io=null}
  if(!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting)return;
      var id=e.target.id;
      document.querySelectorAll('#st2 .st2-nav').forEach(function(nav){
        nav.querySelectorAll('button').forEach(function(b){
          var on=b.getAttribute('data-aller')===id;b.classList.toggle('on',on);
          if(on){b.setAttribute('aria-current','true');
            var x=b.offsetLeft-(nav.clientWidth-b.offsetWidth)/2;if(nav.scrollWidth>nav.clientWidth)nav.scrollTo({left:Math.max(0,x),behavior:st2Calme()?'auto':'smooth'})}
          else b.removeAttribute('aria-current');
        });
      });
    });
  },{rootMargin:'-35% 0px -60% 0px'});
  h.querySelectorAll('section[id^="st2-"]').forEach(function(s){io.observe(s)});
  window._st2io=io;
}
/* Une plaque redessinée seule (coach, semaine, firmes…) : les bulles s'ajoutent sans vider le jeu. */
function st2PlaqueMaj(id,fn){
  var s=document.getElementById(id), D=window._st2D;if(!s||!D)return;
  var h=document.getElementById('st2'), fc=h?st2FocusCle(h):null;
  var html=fn(D);
  if(!html){s.remove();return}
  s.outerHTML=html;
  if(h){st2NavRemplir(h);st2NavSuivre(h);requestAnimationFrame(function(){st2RailCentrer(h);st2OmbresTout(h)});st2FocusRendre(h,fc)}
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

/* ─── 13. L'arrivée ─── */
function st2Arrivee(h){
  var e=window.stEntree;window.stEntree=0;
  // Mouvement réduit : rien ne se trace, tout est là d'emblée.
  if(st2Calme()){clearTimeout(h._st2e);h.classList.remove('st2-entree','st2-trace');return}
  if(e===1){
    h.classList.remove('st2-trace');h.classList.add('st2-entree');
    clearTimeout(h._st2e);h._st2e=setTimeout(function(){h.classList.remove('st2-entree')},2600);
    st2Compter(h);
  }else if(e===2){
    h.classList.remove('st2-entree');h.classList.add('st2-trace');
    clearTimeout(h._st2e);h._st2e=setTimeout(function(){h.classList.remove('st2-trace')},1400);
    var c=h.querySelector('.st2-cf-c');if(c)st2Compter(c);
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
    if(e.target.closest&&e.target.closest('.st2-co-gr:not(.st2-co-bars)'))return; // le viseur s'en occupe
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
    if(e.target.closest&&e.target.closest('.st2-co-gr:not(.st2-co-bars)'))return;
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
  h.addEventListener('scroll',function(e){var t=e.target;if(t&&t.nodeType===1&&t.matches('[data-st2-rail],.st2-nav'))st2Ombres(t)},true);
  window.addEventListener('resize',function(){var x=document.getElementById('st2');if(x)st2OmbresTout(x)},{passive:true});
  var colleRq=0;
  window.addEventListener('scroll',function(){if(colleRq)return;colleRq=requestAnimationFrame(function(){colleRq=0;st2Colle()})},{passive:true});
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
  var tete='<div class="st2-b-g"><div class="st2-b-t"><h1 class="st2-t">Statistiques</h1><span class="st2-live" data-tip="Recalculé à chaque saisie"><i aria-hidden="true"></i>à jour</span></div>'
    +'<p class="st2-cov0">'+(nJ?a2Plur(nJ,'journée'):'Aucune journée')+(nT?' · '+st2Nb(nT,0)+' trade'+(nT>1?'s':'')+' · heures de Paris':'')+'</p></div>';
  var pers=[['30j','30 jours'],['mois','Ce mois'],['3m','3 mois'],['an','Cette année'],['tout','Depuis le début']];
  var mois=/^\d{4}-\d{2}$/.test(B.code);
  var rail='<div class="a2-rail st2-per" role="tablist" aria-label="Période">'
    +pers.map(function(p){var on=B.code===p[0];return '<button type="button" role="tab" aria-selected="'+on+'"'+(on?' class="on"':'')+' data-per="'+p[0]+'">'+p[1]+'</button>'}).join('')
    +(mois?'<button type="button" role="tab" aria-selected="true" class="on st2-mpil">'+B.court+'</button><button type="button" class="st2-mx" aria-label="Revenir aux 30 derniers jours" data-per="30j">×</button>':'')
    +'<button type="button" class="st2-un" aria-haspopup="dialog" aria-expanded="false" onclick="st2MoisOuvrir(this)">Un mois <span aria-hidden="true">▾</span></button>'
    +'</div>';
  var nav='<nav class="st2-nav" aria-label="Sections de la page" data-carre></nav>';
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
  if(!st2Mobile()){var defile=function(e){if(e.target&&e.target.nodeType===1&&pop.contains(e.target))return;st2MoisFermer(true)};
    setTimeout(function(){if(pop.isConnected){window.addEventListener('scroll',defile,true);pop._defile=defile}},0)}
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
  if(pop._defile)window.removeEventListener('scroll',pop._defile,true);
  var b=pop._btn;pop.remove();
  if(b){b.setAttribute('aria-expanded','false');if(!sansFocus&&b.isConnected)b.focus()}
}

/* ─── 5. Le verdict ─── */
function st2Pastille(txt,tip,pied){return '<span class="st2-court"'+(tip?st2Tip('<div class="a2-tt-h"><b>'+txt+'</b></div><div>'+tip+'</div><em>'+(pied||'Les écarts se lisent avec prudence.')+'</em>'):'')+' tabindex="0">'+txt+'</span>'}
/* Un écart calculé sur les valeurs telles qu'elles s'affichent (deux montants arrondis au dollar
   donnent un écart au dollar qui tombe juste). Période d'avant trop courte : pas d'écart. */
function st2Rd(f,x){return x==null||!isFinite(x)?x:f(x)}
var ST2_RD={usd:st2R,pct:Math.round,x:function(v){return Math.round(v*100)/100}};
function st2DeltaR(cur,prev,sens,plancher,rd,court){
  if(court&&cur!=null&&prev!=null)return {d:null,etat:'court'};
  return st2Delta(st2Rd(rd,cur),st2Rd(rd,prev),sens,plancher);
}
function st2VerdictHTML(D){
  var B=D.B, J=D.J, E=D.EJ, E0=D.EJ0, tout=B.code==='tout';
  // La base de comparaison : la période et sa jumelle ; en « Depuis le début », tes 30 derniers jours
  // contre les 30 d'avant. Une période vide n'est jamais comparée (ni « mieux » ni « moins »).
  var c, c0;
  if(tout){c=D.tend&&D.tend.EJ.n?D.tend.EJ:null;c0=D.tend&&D.tend.EJ0&&D.tend.EJ0.n?D.tend.EJ0:null}
  else{c=E.n?E:null;c0=E0&&E0.n?E0:null}
  var court=!!D.court0;
  var p=tout?'Depuis le début. Tendance : tes 30 derniers jours contre les 30 d’avant.':st2Cap(B.lib)+', '+(B.pl?'comparés ':'comparé ')+B.prec.aux+'.';
  var past='';
  if(J.length&&J.length<5)past=st2Pastille('Échantillon court',a2Plur(J.length,'journée')+' seulement '+B.sur+'.');
  else if(court)past=st2Pastille('Période d’avant courte',st2Cap(tout?'tes 30 jours d’avant':B.prec.lib)+' ne compte'+(tout||B.pl?'nt':'')+' que '+a2Plur(c0.n,'journée')+' : pas de quoi trancher.','Aucun écart n’est calculé.');
  var h='<section class="a2-s st2-s st2-verdict" id="st2-verdict" aria-labelledby="st2-verdict-t">'
    +'<header class="a2-h"><div><h2 id="st2-verdict-t">Le verdict <span class="a2-n">'+J.length+'</span></h2><p>'+p+'</p></div>'
    +'<div class="a2-h-d">'+past+'</div></header>'
    +'<div class="st2-ve-c'+(D.periodeVide?' vide':'')+'">'+st2CadranHTML(D)+'<div class="st2-ve-d">';
  if(D.periodeVide){
    h+='<div class="a2-vide st2-vide-p">'+st2Ico('cal')+'<b>Rien '+B.sur+'</b><span>Aucune séance ni aucun trade sur cette période.</span>'
      +'<div class="st2-vide-b"><button type="button" class="a2-btn" data-per="30j">Les 30 derniers jours</button><button type="button" class="a2-btn" data-per="tout">Depuis le début</button></div></div>';
    return h+'</div></div></section>';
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
  if(c&&c0&&!court){
    var bouge=ind.filter(function(x){return (x.d.etat==='mieux'||x.d.etat==='moins')&&x.v!=null&&x.v0!=null&&isFinite(x.v)&&isFinite(x.v0)})
      .map(function(x){x.rel=Math.abs(x.v-x.v0)/Math.max(Math.abs(x.v0),1e-6);return x}).sort(function(a,b){return b.rel-a.rel}).slice(0,2);
    if(bouge.length){
      var a0=bouge[0], s0=(a0.pl?'passent':'passe')+' de '+a0.f(a0.v0)+' à '+a0.f(a0.v)+(a0.suff||'');
      phr=tout?'Sur tes 30 derniers jours, '+a0.sujet+' '+s0:st2Cap(a0.sujet)+' '+s0;
      if(bouge[1]){var a1=bouge[1];phr+=' et '+a1.sujet+' de '+a1.f(a1.v0)+' à '+a1.f(a1.v)+(a1.suff||'')}
      phr+='.';
    }else phr='Rien ne bouge de plus de 5 % par rapport '+(tout?'à tes 30 jours d’avant':B.prec.aux)+'.';
    if(!tout)phr=bilan+' '+phr;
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
  h+='<h3 class="st2-ve-v '+cls+'">'+txt+'</h3><p class="st2-ve-p">'+st2Nw((phr+marge).trim())+'</p>';
  // Les quatre tuiles : la valeur de la période ; dessous, l'écart avec la jumelle.
  // En « Depuis le début », la valeur couvre toute l'histoire et la ligne du dessous dit
  // clairement qu'elle compare tes 30 derniers jours aux 30 d'avant.
  var ligne=function(d,fmt,f,x){
    if(!tout)return {dl:st2DeltaHTML(d,fmt),sp:'avant : '+(c0?f(c0):'—')};
    return {dl:'<span class="st2-dl-p">30 derniers jours :</span> '+(c?'<b>'+f(c)+'</b> '+st2DeltaHTML(d,fmt):'aucune journée'),sp:'30 jours d’avant : '+(c0?f(c0):'aucune journée')};
  };
  var tuile=function(cl,dt,val,attrs,L,tip){return '<div'+(cl?' class="'+cl+'"':'')+st2Tip(tip)+' tabindex="0"><dt>'+dt+'</dt><dd'+attrs+'>'+val+'</dd><div class="st2-dl">'+L.dl+'</div><span>'+L.sp+'</span></div>'};
  var noteT=tout?'<em>Depuis le début. La ligne du dessous : tes 30 derniers jours, comparés aux 30 d’avant.</em>':'';
  var avE=function(f){return E0&&E0.n?st2Cap(B.prec.lib)+' : '+f(E0):'Pas de période d’avant'};
  h+='<dl class="st2-k">'
    +tuile('or','Espérance par journée',E.esper==null?'—':st2M(E.esper,true),E.esper==null?'':' class="st2-compte'+(E.esper<0?' st2-dn':'')+'" data-v="'+E.esper.toFixed(2)+'" data-f="usds"',
      ligne(ind[1].d,ST2_F.usd,function(x){return st2M(x.esper,true)}),
      '<div class="a2-tt-h"><b>Espérance par journée</b></div><div>Le net divisé par le nombre de journées : ce que vaut une journée en moyenne.</div>'+(tout?noteT:'<em>'+avE(function(x){return st2M(x.esper,true)})+'</em>'))
    +tuile('','Profit factor par journée',st2Pf(E.pf),isFinite(E.pf)&&E.pf!=null?' class="st2-compte" data-v="'+E.pf.toFixed(3)+'" data-f="x"':'',
      ligne(ind[2].d,ST2_F.nb,function(x){return st2Pf(x.pf)}),
      '<div class="a2-tt-h"><b>Profit factor par journée</b></div><div>Les gains des journées vertes divisés par les pertes des rouges : '+st2M(E.SG)+' / '+st2M(E.SP)+'. Au-dessus de 1, tu gagnes plus que tu ne perds.</div>'+(tout?noteT:'<em>'+avE(function(x){return st2Pf(x.pf)})+'</em>'))
    +tuile('','Journées vertes',st2Pct(E.taux),E.taux!=null?' class="st2-compte" data-v="'+E.taux.toFixed(2)+'" data-f="pct"':'',
      ligne(ind[3].d,ST2_F.pct,function(x){return st2Pct(x.taux)}),
      '<div class="a2-tt-h"><b>Journées vertes</b></div><div>'+E.g+' vertes sur '+a2Plur(E.n,'journée')+'.'+(E.seuil!=null?' Équilibre à '+st2Pct(E.seuil)+' avec ton ratio.':'')+'</div>'+(tout?noteT:'<em>'+avE(function(x){return st2Pct(x.taux)})+'</em>'))
    +tuile('','Pire descente',E.dd?st2M(-E.dd):'$0',E.dd?' class="st2-compte" data-v="'+(-E.dd).toFixed(2)+'" data-f="usd"':'',
      ligne(ind[4].d,ST2_F.usd,function(x){return x.dd?st2M(-x.dd):'$0'}),
      '<div class="a2-tt-h"><b>Pire descente</b></div><div>Le plus grand recul du cumul depuis un sommet, journée par journée, tous comptes additionnés.</div>'+(tout?noteT:'<em>'+avE(function(x){return x.dd?st2M(-x.dd):'$0'})+'</em>'))
    +'</dl>';
  // La couverture
  var cv=D.cov;
  h+='<p class="st2-cov"><span>'+st2Ico('cal')+a2Plur(cv.journees,'journée')+'</span><span>'+st2Ico('pile')+a2Plur(cv.seances,'séance')+' sur '+a2Plur(cv.comptes,'compte')+'</span>'
    +(cv.nT?'<span>'+st2Ico('trade')+a2Plur(cv.nT,'trade')+' sur '+a2Plur(cv.jReleve,'journée')+' avec relevé</span>':'')
    +(cv.copies>0?'<span class="st2-cop"'+st2Tip('<div class="a2-tt-h"><b>Comptes linkés</b></div><div>L’argent additionne chaque compte ; le comportement compte chaque décision une seule fois.</div>')+' tabindex="0">'+st2Ico('lien')+a2Plur(cv.copies,'copie')+' sur des comptes linkés comptée'+(cv.copies>1?'s':'')+' une fois</span>':'')
    +'</p>';
  return h+'</div></div></section>';
}
/* Le cadran des journées : un trait par journée, vers l'extérieur si elle gagne, vers l'intérieur si elle perd. */
function st2CadranHTML(D){
  var J=D.J, B=D.B, E=D.EJ, U='st2c'+(window.ST2_UID=(window.ST2_UID||0)+1), C=180, RB=122, deg=Math.PI/180;
  var pt=function(r,a){return [(C+r*Math.sin(a*deg)).toFixed(2),(C-r*Math.cos(a*deg)).toFixed(2)]};
  var arc=function(r,a0,a1){var p0=pt(r,a0),p1=pt(r,a1);return 'M'+p0[0]+' '+p0[1]+' A'+r+' '+r+' 0 '+(a1-a0>180?1:0)+' 1 '+p1[0]+' '+p1[1]};
  var vide=D.periodeVide||!J.length;
  // Au-delà de 60 journées, un trait par semaine ; au-delà de 60 semaines, un trait par mois.
  var unite='journée', items=J.map(function(j){return {k:j.iso,v:j.v,n:1,c:j.n,t:j.t,iso:j.iso}});
  if(items.length>60){
    var parS={};J.forEach(function(j){var k=typeof semaineDe==='function'?semaineDe(j.iso):j.iso;var o=parS[k]=parS[k]||{k:k,v:0,n:0,c:0,t:0};o.v+=j.v;o.n++;o.t+=j.t});
    items=Object.keys(parS).sort().map(function(k){return parS[k]});unite='semaine';
    if(items.length>60){
      var parM={};J.forEach(function(j){var k=j.iso.slice(0,7);var o=parM[k]=parM[k]||{k:k,v:0,n:0,c:0,t:0};o.v+=j.v;o.n++;o.t+=j.t});
      items=Object.keys(parM).sort().map(function(k){return parM[k]});unite='mois';
    }
  }
  var N=items.length, M=Math.max.apply(null,items.map(function(x){return Math.abs(x.v)}).concat([1]));
  var ep=Math.max(2,Math.min(9,(300/Math.max(N,1))*deg*RB*.55));
  var topI=-1, topV=0;items.forEach(function(x,i){if(x.v>topV){topV=x.v;topI=i}});
  var traits='';
  if(!vide)items.forEach(function(x,i){
    // Une perte rentre vers le centre, sans jamais atteindre l'arc de réussite (r ≥ 102).
    var a=-150+(i+.5)*300/N, r1=x.v>0?RB+8+38*x.v/M:x.v<0?RB-(5+15*Math.abs(x.v)/M):RB+3;
    var r0=x.v>=0?RB:RB, p0=pt(r0,a), p1=pt(r1,a), cl=x.v>0?'g':x.v<0?'p':'z';
    if(i===topI)cl+=' top';
    var titre, lignes;
    if(unite==='journée'){titre=st2Jour(x.iso);lignes=a2Plur(x.c,'compte')+(x.t?' · '+a2Plur(x.t,'trade'):'')}
    else if(unite==='semaine'){titre='Semaine du '+st2JourCourt(x.k);lignes=a2Plur(x.n,'journée')+(x.t?' · '+a2Plur(x.t,'trade'):'')}
    else {titre=A2_MOIS_L[+x.k.slice(5,7)-1]+' '+x.k.slice(0,4);lignes=a2Plur(x.n,'journée')}
    var tip=st2Tip('<div class="a2-tt-h"><b class="'+st2Sgn(x.v)+'">'+st2M(x.v,true)+'</b></div><div>'+titre+'</div><em>'+lignes+(i===topI?' · ta meilleure '+unite:'')+'</em>');
    var act=unite==='journée'?' role="button" data-kal="'+x.iso+'" aria-label="'+a2E(titre+', '+st2M(x.v,true))+'"':' aria-label="'+a2E(titre+', '+st2M(x.v,true))+'"';
    traits+='<g class="st2-trt '+cl+'" style="--i:'+i+'"><line class="v" x1="'+p0[0]+'" y1="'+p0[1]+'" x2="'+p1[0]+'" y2="'+p1[1]+'" stroke-width="'+ep.toFixed(2)+'" pathLength="1"'+(i===topI?' stroke="url(#'+U+'or)"':'')+'/>'
      +'<line class="zo" x1="'+pt(RB-22,a).join('" y1="')+'" x2="'+pt(RB+50,a).join('" y2="')+'" tabindex="0"'+tip+act+'/></g>';
  });
  // L'arc de réussite et le cran d'or de l'équilibre
  var reu='';
  if(!vide&&E.n){
    var tauxA=-150+(E.taux||0)/100*300;
    reu='<path d="'+arc(96,-150,150)+'" class="st2-cf-rf" pathLength="100"/>'
      +((E.taux||0)>0?'<path d="'+arc(96,-150,Math.max(-149.9,tauxA))+'" class="st2-cf-rv" pathLength="100"/>':'');
    if(E.seuil!=null){
      var sa=-150+E.seuil/100*300, c0=pt(91.5,sa), c1=pt(100.5,sa);
      reu+='<line class="st2-cf-seuil" x1="'+c0[0]+'" y1="'+c0[1]+'" x2="'+c1[0]+'" y2="'+c1[1]+'"/>'
        +'<line class="zo" x1="'+c0[0]+'" y1="'+c0[1]+'" x2="'+c1[0]+'" y2="'+c1[1]+'" tabindex="0"'
        +st2Tip('<div class="a2-tt-h"><b>Seuil d’équilibre · '+st2Pct(E.seuil)+'</b></div><div>'+(E.ratio===Infinity?'Aucune journée rouge : n’importe quel taux suffit.':'Avec ton ratio de '+st2Nb(E.ratio,1)+', '+st2Pct(E.seuil)+' de journées vertes suffisent.')+'</div><em>Tu es à '+st2Pct(E.taux)+'.</em>')+' aria-label="Seuil d’équilibre '+st2Pct(E.seuil)+'"/>';
    }
  }
  var svg='<svg viewBox="0 0 360 360" class="st2-cf-svg" role="img" data-carre aria-label="'+(vide?'Aucune journée':a2Plur(J.length,'journée')+', net '+st2M(E.net,true)+', '+st2Pct(E.taux)+' vertes')+'">'
    +'<defs><linearGradient id="'+U+'or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".45" stop-color="#E7C25A"/><stop offset="1" stop-color="#9C7419"/></linearGradient>'
    +'<linearGradient id="'+U+'ref" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'
    +'<circle cx="'+C+'" cy="'+C+'" r="168" class="st2-cf-crans"/>'
    +'<path d="'+arc(RB,-150,150)+'" class="st2-cf-base"/>'
    +(vide?'':'<g class="st2-cf-tour"><path d="'+arc(RB,-20,20)+'" stroke="url(#'+U+'ref)"/></g>')
    +reu+'<g class="st2-trs">'+traits+'</g></svg>';
  var coeur='';
  if(!vide){
    var dN=st2DeltaR(E.net,D.EJ0&&D.EJ0.net,1,50,ST2_RD.usd);
    var sous=B.code==='tout'?(D.tend&&D.tend.EJ.n?'30 derniers jours : '+st2M(D.tend.EJ.net,true):'')
      :!(D.EJ0&&D.EJ0.n)?'rien sur '+B.prec.lib
      :D.court0?st2Cap(B.prec.lib)+' : '+a2Plur(D.EJ0.n,'journée')+' seulement'
      :st2DeltaHTML(dN,ST2_F.usd)+' face '+B.prec.aux;
    coeur='<div class="st2-cf-c"><em>'+(B.code==='tout'?'Net total':'Net · '+B.coeur).toUpperCase()+'</em><b class="st2-compte'+(E.net<0?' neg':'')+'" data-v="'+E.net.toFixed(2)+'" data-f="usd">'+st2M(E.net)+'</b>'
      +'<span>'+sous+'</span><i class="st2-cf-p"><span>'+a2Plur(J.length,'journée')+'</span><span>'+st2Pct(E.taux)+' vertes</span></i></div>';
  }
  var anD=J.length&&J[0].iso.slice(0,4)!==J[J.length-1].iso.slice(0,4), jd=anD?st2Jour:st2JourCourt;
  var dates=!vide&&J.length?'<span class="st2-cf-d0">'+jd(J[0].iso)+'</span><span class="st2-cf-d1">'+jd(J[J.length-1].iso)+'</span>':'';
  // « 1 trait = 1 semaine » se lit sous le cadran, hors de la bague.
  return '<div class="st2-cf-w"><div class="st2-cf" data-carre>'+svg+coeur+dates+'</div>'+(unite!=='journée'&&!vide?'<span class="st2-cf-u">1 trait = 1 '+unite+'</span>':'')+'</div>';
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
  return '<article class="st2-ct '+c.type+(compact?' compact':'')+'">'
    +(role?'<em>'+role+'</em>':'<em>'+(c.type==='fuite'?'Fuite':c.type==='force'?'Force':'Piste')+'</em>')
    +'<h3>'+st2Nw(a2E(c.titre))+'</h3>'+(compact?'':st2CtFig(c))
    +'<p class="st2-ct-p">'+st2Nw(a2E(c.preuve))+'</p>'+st2CtFiable(c)
    +(c.action&&!sansAction?'<p class="st2-ct-a">À faire : '+st2Nw(a2E(st2Min(c.action.replace(/\.$/,''))))+'</p>':'')
    +'<div class="st2-ct-b">'+(sansAction?'':st2CtBouton(c,i))
      +'<button type="button" class="a2-lien" data-aller="'+c.sec+'" data-flash>Voir le détail'+a2Ico('fleche')+'</button>'
    +'</div></article>';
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
  var h='<section class="a2-s st2-s st2-coach" id="st2-coach" aria-labelledby="st2-coach-t">'
    +'<header class="a2-h"><div><h2 id="st2-coach-t">Le mot du coach <span class="a2-n">'+K.tous.length+'</span></h2><p>Ce qui fuit, ce qui marche, et quoi changer à ta prochaine séance. Rien n’est prédit : tout est lu '+B.sur+'.</p></div></header>'
    +'<div class="st2-ct-g">'
      +(f?st2CarteCt(D,f,idx(f),'Ta fuite n°1',false,true):'<article class="st2-ct fuite vide"><em>Ta plus grosse fuite</em><h3>Aucune fuite chiffrée</h3><p class="st2-ct-p">Aucun réflexe ne te coûte assez '+B.sur+' pour être signalé.</p></article>')
      +(fo?st2CarteCt(D,fo,idx(fo),'Ta plus grande force'):'<article class="st2-ct force vide"><em>Ta plus grande force</em><h3>Pas encore de force nette</h3><p class="st2-ct-p">Il faut un peu plus de séances pour en dégager une.</p></article>')
      +'<article class="st2-ct faire"><em>À faire à ta prochaine séance</em>'+st2FaireHTML(D,K,idx)
        +(f&&f.regle?'<div class="st2-ct-b">'+st2CtBouton(f,idx(f))+'</div>':'')
      +'</article>'
    +'</div>';
  if(K.tous.length>2){
    h+='<div class="st2-ct-pied"><button type="button" class="a2-btn" aria-expanded="'+(ST2.cts?'true':'false')+'" onclick="st2CtsBascule()">'+(ST2.cts?'Replier les constats':'Tous les constats ('+K.tous.length+')')+'</button></div>';
    if(ST2.cts)h+='<div class="st2-cts">'+K.tous.map(function(c,i){return st2CarteCt(D,c,i,'',true)}).join('')+'</div>';
  }
  return h+'</section>';
}

/* ─── 7. La courbe ─── */
function st2CourbeHTML(D){
  if(D.periodeVide)return '';
  var B=D.B, J=D.J, S=D.S, auj=D.auj;
  var rail='<div class="a2-rail st2-pas" role="tablist" aria-label="Pas de la courbe" data-carre data-st2-rail>'+[['cumul','Cumul'],['jour','Journées'],['semaine','Semaines'],['mois','Mois']].map(function(x){
    var on=ST2.pas===x[0];return '<button type="button" role="tab" aria-selected="'+on+'"'+(on?' class="on"':'')+' onclick="st2Pas(\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div>';
  var tete=function(p){return '<section class="a2-s st2-s st2-courbe" id="st2-courbe" aria-labelledby="st2-courbe-t"><header class="a2-h"><div><h2 id="st2-courbe-t">La courbe</h2><p>'+st2Nw(p)+'</p></div><div class="a2-h-d">'+rail+'</div></header>'};
  if(J.length<2)return tete('Le P&amp;L cumulé de tes journées, avec la période d’avant en fantôme.')
    +'<div class="a2-vide">'+a2Ico('fleche')+'<b>Il faut deux journées pour tracer une courbe</b><span>Chaque séance datée ajoute un point ; payouts, validations et comptes cramés s’y posent en jalons.</span></div></section>';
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
  var h=tete(p);
  var corps=ST2.pas==='cumul'?st2CumulHTML(D,pts):st2BarresHTML(D,ST2.pas);
  h+=corps;
  // Les quatre tuiles
  var ddt=dd?'du '+st2JourCourt(dd.de)+' au '+st2JourCourt(dd.bas):'aucune';
  h+='<dl class="st2-k st2-co-k">'
    +'<div'+st2Tip('<div class="a2-tt-h"><b>Sommet</b></div><div>Le plus haut du cumul '+B.sur+(Q.sommetD&&Q.sommet>0?', le '+st2Jour(Q.sommetD):'')+'.</div>')+' tabindex="0"><dt>Sommet</dt><dd'+(Q.sommet?' class="st2-compte" data-v="'+Q.sommet.toFixed(2)+'" data-f="usds"':'')+'>'+st2M(Q.sommet||0,true)+'</dd><span>'+(Q.sommet>0?st2Jour(Q.sommetD):'—')+'</span></div>'
    +'<div'+st2Tip('<div class="a2-tt-h"><b class="st2-dn">Pire descente</b></div><div>'+(dd?st2M(-dd.mt)+' '+ddt+(dd.resorbe?', résorbée en '+a2Plur(dd.jours,'jour'):', encore ouverte'):'Aucune descente sur la période.')+'</div>')+' tabindex="0"><dt>Pire descente</dt><dd'+(dd?' class="st2-compte st2-dn" data-v="'+(-dd.mt).toFixed(2)+'" data-f="usd"':'')+'>'+(dd?st2M(-dd.mt):'$0')+'</dd><span>'+(dd?ddt+' · '+(dd.resorbe?'résorbée en '+a2Plur(dd.jours,'jour'):'encore ouverte'):'—')+'</span></div>'
    +'<div'+st2Tip('<div class="a2-tt-h"><b>Sous le sommet</b></div><div>Les journées où le cumul était sous son plus haut.</div>')+' tabindex="0"><dt>Sous le sommet</dt><dd>'+(Q.sousLeHaut||0)+'</dd><span>journée'+((Q.sousLeHaut||0)>1?'s':'')+' sur '+J.length+'</span></div>'
    +'<div'+st2Tip('<div class="a2-tt-h"><b>Facteur de récupération</b></div><div>Ce que tu as gagné pour chaque dollar de descente encaissé.</div><em>'+st2M(netP,true)+' / '+(dd?st2M(dd.mt):'$0')+'</em>')+' tabindex="0"><dt>Facteur de récupération</dt><dd>'+(dd&&dd.mt>0&&netP>0?st2X(netP/dd.mt):'—')+'</dd><span>'+(dd&&dd.mt>0&&netP<=0?'pas de gain net':'net / pire descente')+'</span></div>'
    +'</dl><em class="st2-note">Tous comptes additionnés : le drawdown qui compte pour une prop firm se lit compte par compte, sur le tableau de bord.</em>';
  return h+'</section>';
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
  var mn=Math.min.apply(null,vals), mx=Math.max.apply(null,vals), pad=(mx-mn||1)*.08;mn-=pad;mx+=pad;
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
  var svg='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true" data-carre>'
    +'<defs><clipPath id="'+U+'h"><rect x="0" y="0" width="'+W+'" height="'+Math.max(0,y0).toFixed(1)+'"/></clipPath>'
    +'<clipPath id="'+U+'b"><rect x="0" y="'+y0.toFixed(1)+'" width="'+W+'" height="'+Math.max(0,H-y0).toFixed(1)+'"/></clipPath>'
    +'<linearGradient id="'+U+'gh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2FCB6E" stop-opacity=".26"/><stop offset="1" stop-color="#2FCB6E" stop-opacity="0"/></linearGradient>'
    +'<linearGradient id="'+U+'gb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E5484D" stop-opacity="0"/><stop offset="1" stop-color="#E5484D" stop-opacity=".26"/></linearGradient></defs>'
    +'<line x1="0" x2="'+W+'" y1="'+y0.toFixed(1)+'" y2="'+y0.toFixed(1)+'" class="st2-co-0" vector-effect="non-scaling-stroke"/>'
    +'<g class="st2-co-aire"><path d="'+aire+'" fill="url(#'+U+'gh)" clip-path="url(#'+U+'h)"/><path d="'+aire+'" fill="url(#'+U+'gb)" clip-path="url(#'+U+'b)"/></g>'
    +creux+ghost
    +'<path d="'+line+'" class="st2-co-l up" clip-path="url(#'+U+'h)" vector-effect="non-scaling-stroke" pathLength="1"/>'
    +'<path d="'+line+'" class="st2-co-l dn" clip-path="url(#'+U+'b)" vector-effect="non-scaling-stroke" pathLength="1"/>'
    +'</svg>';
  // Les étiquettes en HTML : rien ne se déforme.
  var pc=function(v){return (v/W*100).toFixed(2)+'%'}, pcy=function(v){return (v/H*100).toFixed(2)+'%'};
  var lab='';
  var Q=D._eq;
  if(Q&&Q.sommet>0&&Q.sommetD){var xs=X(Q.sommetD);lab+='<span class="st2-co-som'+(xs>W*.85?' fin':xs<W*.15?' deb':'')+'" style="left:'+pc(xs)+';top:'+pcy(Y(Q.sommet))+'">Sommet '+st2M(Q.sommet)+'</span>'}
  if(dd&&dd.bas){var xb=X(dd.bas), yb=(Y(dd.picVal!=null?dd.picVal:0)+Y((dd.picVal||0)-dd.mt))/2;lab+='<span class="st2-co-acc'+(xb>W*.88?' fin':xb<W*.08?' deb':'')+'" style="left:'+pc(xb)+';top:'+pcy(yb)+'">'+st2M(-dd.mt)+'</span>'}
  if(G){var gl=G[G.length-1];lab+='<span class="st2-co-ghl" style="left:'+pc(gl.r*W)+';top:'+pcy(Y(gl.v))+'">'+st2Cap(B.prec.lib)+' · '+st2M(gl.v,true)+'</span>'}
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
  var pw=Math.max(200,st2Larg()-(st2Mobile()?28:52)-24), ecart=36/pw*100, bord=17/pw*100;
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
    jal+='<span class="st2-jal '+cl+'" style="left:'+x.toFixed(2)+'%"'+st2Tip(tip)+' tabindex="0" aria-label="'+a2E(a2Plur(g.n,'jalon'))+'">'+(g.n>1?'×'+g.n:t0[1])+'</span>';
  });
  var aria='P&L cumulé de '+a2Plur(D.J.length,'journée')+', net '+st2M(D.EJ.net,true)+(Q&&Q.sommet>0?', sommet '+st2M(Q.sommet,true):'');
  // Les repères d'ordonnée (affichés sur téléphone, où les étiquettes du tracé se cachent) :
  // le zéro, et le point le plus bas (ou le plus haut s'il ne descend jamais sous zéro).
  var bas=Math.min.apply(null,P.map(function(q){return q.v})), hautV=Math.max.apply(null,P.map(function(q){return q.v}));
  var yr='<span class="z" style="top:'+pcy(y0)+'">$0</span>';
  var ex=bas<-0.005?bas:hautV>0.005?hautV:null;
  if(ex!=null&&Math.abs(Y(ex)-y0)>H*.12)yr+='<span style="top:'+pcy(Y(ex))+'">'+st2Ks(ex)+'</span>';
  var leg='<div class="st2-co-leg" aria-hidden="true"><span class="l'+(D.EJ.net<0?' dn':'')+'"><i></i>'+st2Cap(B.code==='tout'?'toute ton histoire':B.lib)+'</span>'
    +(G?'<span class="g"><i></i>'+st2Cap(B.prec.lib)+' ('+st2M(G[G.length-1].v,true)+')</span>':'')+'</div>';
  return '<div class="st2-co-gr st2-puits" data-carre tabindex="0" role="img" aria-label="'+a2E(aria)+'">'+svg+'<div class="st2-co-lab">'+lab+'</div><div class="st2-co-y" aria-hidden="true">'+yr+'</div>'
    +'<div class="st2-vis" aria-hidden="true"><i class="l"></i><i class="p"></i></div></div>'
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
  var mp=Math.max.apply(null,L.map(function(x){return Math.max(0,x.v)}).concat([0])), mn=Math.max.apply(null,L.map(function(x){return Math.max(0,-x.v)}).concat([0]));
  if(mp+mn===0)mp=1;
  var y0=10+(H-20)*mp/(mp+mn), sc=(H-20)/(mp+mn), n=L.length, bw=W/n, w=Math.max(1.5,Math.min(bw*.68,60));
  var lib=function(x){return pas==='semaine'?(typeof libSemaine==='function'?libSemaine(x.k):'Semaine du '+st2JourCourt(x.k)):pas==='mois'?st2Cap(A2_MOIS_L[+x.k.slice(5,7)-1])+' '+x.k.slice(0,4):st2Jour(x.k)};
  var bars=L.map(function(x,i){
    var hh=Math.max(1.5,Math.abs(x.v)*sc), y=x.v>=0?y0-hh:y0, cx=i*bw+(bw-w)/2;
    var tip=st2Tip('<div class="a2-tt-h"><b class="'+st2Sgn(x.v)+'">'+st2M(x.v,true)+'</b></div><div>'+lib(x)+'</div><em>'+(pas==='jour'?a2Plur(x.c,'compte'):a2Plur(x.n,'journée'))+(x.t?' · '+a2Plur(x.t,'trade'):'')+'</em>');
    return '<rect class="'+(x.v>=0?'p':'n')+'" x="'+cx.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+hh.toFixed(1)+'" rx="2.5" style="--d:'+Math.min(600,i*12)+'ms"'+tip+' tabindex="0"'
      +(pas==='jour'?' role="button" data-kal="'+x.k+'"':'')+' aria-label="'+a2E(lib(x)+', '+st2M(x.v,true))+'"/>';
  }).join('');
  var best=L.reduce(function(b,x){return !b||x.v>b.v?x:b},null);
  var aria='P&L par '+(pas==='jour'?'journée':pas)+(best?', meilleur '+lib(best)+', '+st2M(best.v,true):'');
  var ax='', N=Math.min(st2Mobile()?3:6,n);
  for(var i=0;i<N;i++){var x=L[Math.round((n-1)*i/Math.max(1,N-1))];ax+='<span>'+(pas==='mois'?A2_MOIS[+x.k.slice(5,7)-1]+' '+x.k.slice(2,4):st2JourCourt(x.k))+'</span>'}
  return '<div class="st2-co-gr st2-co-bars st2-puits" data-carre role="img" aria-label="'+a2E(aria)+'"><svg class="st2-bars" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" data-carre>'
    +'<line x1="0" x2="'+W+'" y1="'+y0.toFixed(1)+'" y2="'+y0.toFixed(1)+'" class="st2-co-0" vector-effect="non-scaling-stroke"/>'+bars+'</svg></div>'
    +'<div class="st2-ax">'+ax+'</div>';
}
/* Le viseur de la courbe : la journée la plus proche, son cumul, et la période d'avant au même moment. */
function st2Viseurs(h){
  var g=h.querySelector('.st2-co-gr:not(.st2-co-bars)');if(!g||!window._st2Vis)return;
  var V=window._st2Vis, P=V.pts;if(!P.length)return;
  var vis=g.querySelector('.st2-vis'), l=vis.querySelector('.l'), pt=vis.querySelector('.p'), cur=-1;
  var tip=function(){return document.getElementById('st2-tt')};
  var montre=function(i,cx,cy){
    if(i<0||i>=P.length)return;cur=i;var q=P[i], r=g.getBoundingClientRect();
    vis.classList.add('on');l.style.left=(q.x*100)+'%';pt.style.left=(q.x*100)+'%';pt.style.top=(q.y*100)+'%';
    var t=tip();if(!t)return;
    t.innerHTML='<div class="a2-tt-h"><b>'+st2Jour(q.d)+'</b></div><div>Cumul <b class="'+st2Sgn(q.cum)+'">'+st2M(q.cum,true)+'</b></div>'
      +'<div>Ce jour '+st2M(q.v,true)+(q.n?' ('+a2Plur(q.n,'compte')+')':'')+'</div>'+(q.g!=null?'<em>'+st2Cap(V.prec)+' au même moment : '+st2M(q.g,true)+'</em>':'');
    t.classList.add('on');
    var tr=t.getBoundingClientRect(), x=(cx!=null?cx:r.left+q.x*r.width)+14, y=(cy!=null?cy:r.top+q.y*r.height)-tr.height-12;
    if(x+tr.width>innerWidth-8)x=x-tr.width-28;if(y<8)y=(cy!=null?cy:r.top+q.y*r.height)+18;
    t.style.transform='translate('+Math.max(8,x)+'px,'+y+'px)';
  };
  var proche=function(cx){var r=g.getBoundingClientRect(), f=(cx-r.left)/r.width, b=0, bd=9;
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

/* ─── 8. Ton edge : six jauges ─── */
function st2JaugeHTML(o){
  // o : {lib, f (0..1), zones:[[a,b,coul]], cran, coul, val, sub, dl, tip, centre (−1..1)}
  var arc='M12 70 A58 58 0 0 1 128 70', zarc='M20 70 A50 50 0 0 1 120 70';
  var zones=(o.zones||[]).map(function(z){var a=z[0]*100,b=z[1]*100;return '<path d="'+zarc+'" pathLength="100" class="z" stroke="'+z[2]+'" stroke-dasharray="0 '+a.toFixed(2)+' '+(b-a).toFixed(2)+' 100"/>'}).join('');
  var v;
  if(o.centre!=null){var q=Math.min(1,Math.abs(o.centre))*100;
    // Du sommet (zéro) vers la droite pour un gain, vers la gauche pour une perte.
    v=q>0.4?'<path d="'+(o.centre>=0?'M70 12 A58 58 0 0 1 128 70':'M70 12 A58 58 0 0 0 12 70')+'" pathLength="100" class="v c" stroke="'+o.coul+'" stroke-dasharray="'+q.toFixed(2)+' 100" style="color:'+o.coul+'"/>':'';
  }else{var p=Math.max(0,Math.min(1,o.f||0))*100;v=p>0.2?'<path d="'+arc+'" pathLength="100" class="v" stroke="'+o.coul+'" stroke-dasharray="'+p.toFixed(2)+' 100" style="color:'+o.coul+'"/>':''}
  var cran='';
  if(o.cran!=null&&isFinite(o.cran)){var th=Math.PI*(1-Math.max(0,Math.min(1,o.cran))), c=function(r){return (70+r*Math.cos(th)).toFixed(2)+' '+(70-r*Math.sin(th)).toFixed(2)};
    cran='<path d="M'+c(51)+' L'+c(65)+'" class="cr"/>'}
  if(o.centre!=null)cran+='<path d="M70 9 L70 18" class="mi"/>';
  return '<div class="st2-ja"'+st2Tip(o.tip)+' tabindex="0"><span class="st2-ja-l">'+o.lib+'</span>'
    +'<div class="st2-ja-g"><svg viewBox="0 0 140 80" aria-hidden="true" data-carre><path d="'+arc+'" class="f"/>'+zones+v+cran+'</svg>'
    +'<b class="st2-ja-v">'+o.val+'</b></div><span class="st2-ja-s">'+o.sub+'</span>'+(o.dl?'<div class="st2-dl">'+o.dl+'</div>':'')+'</div>';
}
function st2EdgeHTML(D){
  if(D.periodeVide)return '';
  var mode=ST2.edge||(D.T.length?'trade':'journee');if(mode==='trade'&&!D.T.length)mode='journee';
  var tr=mode==='trade', E=tr?D.ET:D.EJ, E0=tr?D.ET0:D.EJ0, B=D.B, u=tr?'trade':'journée';
  if(!E||!E.n)return '';
  var IN='rgba(47,203,110,.68)', OUT='#F2555A', OR='#FF9F43';
  var court=tr?E.n<20:E.n<5;
  var rail=D.T.length?'<div class="a2-rail st2-edm" role="tablist" aria-label="Unité de l’edge" data-carre data-st2-rail>'+[['trade','Par trade'],['journee','Par journée']].map(function(x){
    var on=mode===x[0];return '<button type="button" role="tab" aria-selected="'+on+'"'+(on?' class="on"':'')+' onclick="st2EdgeMode(\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div>':'';
  var h='<section class="a2-s st2-s st2-edge" id="st2-edge" aria-labelledby="st2-edge-t"><header class="a2-h"><div><h2 id="st2-edge-t">Ton edge</h2>'
    +'<p>Ce que vaut '+(tr?'un trade':'une journée')+' en moyenne, et ce qui le fait tenir.</p></div><div class="a2-h-d">'
    +(court?st2Pastille('Échantillon court',a2Plur(E.n,u)+' '+B.sur+'.'):'')+rail+'</div></header>';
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
  h+='<p class="st2-ed-l">'+st2Ico('cible')+'<span>'+st2Nw(bd.join(' · '))+'</span></p>';
  return h+'</section>';
}

/* ─── Aides des plaques 5 à 10 ─── */
ST2_ICO.radar='<path d="M12 3l8 5v8l-8 5-8-5V8z"/><path d="M12 8l4 2.5v3L12 16l-4-2.5v-3z"/>';
ST2_ICO.plume='<path d="M20 4c-6 0-11 4-12 11l-3 5"/><path d="M8 15c4 0 8-2 10-6"/>';
ST2_ICO.bouclier='<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>';
ST2_ICO.brut='<path d="M4 6h16M7 12h10M10 18h4"/>';
ST2_ICO.compte='<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M7 15h4"/>';
ST2_ICO.import='<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19h14"/>';
ST2_ICO.partage='<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/>';
function st2SecHTML(id,titre,p,droite,corps,cls){
  return '<section class="a2-s st2-s st2-'+id+(cls?' '+cls:'')+'" id="st2-'+id+'" aria-labelledby="st2-'+id+'-t"><header class="a2-h"><div><h2 id="st2-'+id+'-t">'+titre+'</h2>'
    +(p?'<p>'+st2Nw(p)+'</p>':'')+'</div>'+(droite?'<div class="a2-h-d">'+droite+'</div>':'')+'</header>'+corps+'</section>';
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
    corps+='<dl class="st2-k st2-se-k">'
      +'<div'+st2Tip('<div class="a2-tt-h"><b class="'+st2Sgn(R.pnl)+'">'+st2M(R.pnl,true)+'</b></div><div>'+a2Plur(R.act,'journée')+' cette semaine, tous comptes additionnés.</div><em>Semaine d’avant : '+(P.act?st2M(P.pnl,true):'rien')+'</em>')+' tabindex="0"><dt>P&amp;L de la semaine</dt><dd class="'+st2Sgn(R.pnl)+'">'+st2M(R.pnl,true)+'</dd>'
        +'<div class="st2-dl">'+st2DeltaHTML(dl,ST2_F.usd)+' face à la semaine d’avant ('+(P.act?st2M(P.pnl,true):'rien')+')</div></div>'
      +'<div'+st2Tip('<div class="a2-tt-h"><b>Meilleure et pire journée</b></div><div>Meilleure : '+st2M(R.best.v,true)+' le '+st2Jour(R.best.iso)+'</div>'+(bp?'<div>Pire : '+st2M(R.pire.v,true)+' le '+st2Jour(R.pire.iso)+'</div>':''))+' tabindex="0"><dt>Meilleure / pire journée</dt>'
        +'<dd><b class="'+st2Sgn(R.best.v)+'">'+st2M(R.best.v,true)+'</b>'+(bp?' <i class="st2-sep">/</i> <b class="'+st2Sgn(R.pire.v)+'">'+st2M(R.pire.v,true)+'</b>':'')+'</dd>'
        +'<span>'+jc(R.best)+(bp?' · '+jc(R.pire):'')+'</span></div>'
      +'<div'+st2Tip('<div class="a2-tt-h"><b>La tranche qui a payé</b></div><div>Le quart d’heure (heure de Paris) au meilleur net de la semaine.</div><em>La semaine : '+a2Plur(R.trades,'trade')+(R.taux!=null?', '+st2Pct(R.taux)+' gagnés':'')+(P.taux!=null?' ('+st2Pct(P.taux)+' la semaine d’avant)':'')+'</em>')+' tabindex="0"><dt>La tranche qui a payé</dt>'
        +'<dd class="st2-or-t">'+(tr?st2H(tr.k)+' – '+st2H(tr.k+900):'—')+'</dd>'
        +'<span>'+(tr?st2M(tr.net,true)+' sur ce quart d’heure · '+a2Plur(tr.n,'trade')+', '+st2Pct(tr.g/tr.n*100)+' gagnés':(R.trades?'aucune tranche gagnante':'aucun trade importé'))+'</span></div>'
      +'</dl>';
  }
  corps+='</div>';
  return st2SecHTML('semaine','Le rapport de la semaine',per+' · quelle que soit la période choisie.',droite,corps);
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
  var tuiles='<dl class="st2-k st2-ho-k">'
    +'<div'+(best?st2Tip(st2LotTip(lib(best),{n:best.n,net:best.net,taux:best.g/best.n*100,esper:best.net/best.n})):'')+' tabindex="0"><dt>Ta meilleure tranche</dt><dd class="st2-or-t">'+(best?lib(best):'—')+'</dd><span>'+(best?tl(best):'aucune tranche gagnante')+'</span></div>'
    +'<div'+(pire?st2Tip(st2LotTip(lib(pire),{n:pire.n,net:pire.net,taux:pire.g/pire.n*100,esper:pire.net/pire.n})):'')+' tabindex="0"><dt>Ta pire tranche</dt><dd class="st2-dn">'+(pire?lib(pire):'—')+'</dd><span>'+(pire?tl(pire):'aucune tranche perdante')+'</span></div>'
    +'<div'+st2Tip('<div class="a2-tt-h"><b>La règle d’arrêt</b></div><div>L’heure (de Paris) après laquelle ne plus ouvrir de position aurait le plus rapporté, '+D.B.sur+'.'
      +(A&&A.raison==='rouge'?' Aucune heure d’arrêt ne te met dans le vert : au mieux '+st2M(A.v,true)+' en t’arrêtant à '+st2H(A.k)+', au lieu de '+st2M(A.total,true)+'.'
        :A&&A.raison==='tot'?' S’arrêter à '+st2H(A.k)+' laisserait de côté plus de la moitié de tes trades : ce n’est plus une règle d’arrêt.':'')+'</div>'
      +(A?'<em>'+a2Plur(A.apres,'trade')+' après '+st2H(A.k)+' : '+st2M(A.netApres,true)+'</em>':''))+' tabindex="0"><dt>La règle d’arrêt</dt>'
      +(!A?'<dd>Aucune</dd><span>t’arrêter plus tôt ne t’aurait rien fait gagner</span>'
        :A.ok?'<dd class="st2-or-t">Stop à '+st2H(A.k)+'</dd><span>'+st2M(A.v,true)+' au lieu de '+st2M(A.total,true)+'</span>'
        :A.raison==='rouge'?'<dd>Stop à '+st2H(A.k)+'</dd><span>'+st2M(A.v,true)+' au lieu de '+st2M(A.total,true)+' · encore dans le rouge</span>'
        :'<dd>Stop à '+st2H(A.k)+'</dd><span>'+st2M(A.v,true)+' au lieu de '+st2M(A.total,true)+', mais '+A.apres+' trades sur '+T.length+' viennent après</span>')+'</div>'
    +'<div'+st2Tip('<div class="a2-tt-h"><b>Ton premier trade</b></div><div>L’heure médiane (de Paris) de ton premier trade, séance par séance ('+a2Plur(prem.length,'séance')+').</div>'+(mD!=null?'<em>Ton dernier trade se ferme vers '+st2H(mD)+'.</em>':''))+' tabindex="0"><dt>Ton premier trade</dt><dd>'+(mP!=null?st2H(mP):'—')+'</dd><span>'+(mD!=null?'fini vers '+st2H(mD):'—')+'</span></div>'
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
  return st2SecHTML('horaires','Quand tu gagnes','L’heure (de Paris), le jour de la semaine, les jours d’annonce.',tz,corps);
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
  return st2SecHTML('maniere','Ta manière','Ce que tes trades disent de ta façon de faire.','','<div class="st2-mps">'+P.join('')+'</div>');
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
    +'<defs><radialGradient id="'+U+'rg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#D4AF37" stop-opacity=".24"/><stop offset="1" stop-color="#D4AF37" stop-opacity=".06"/></radialGradient>'
    +'<linearGradient id="'+U+'or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".5" stop-color="#E7C25A"/><stop offset="1" stop-color="#B38A22"/></linearGradient></defs>';
  [.25,.5,.75,1].forEach(function(k){h+='<polygon class="st2-rd-h'+(k===1?' x':'')+'" points="'+poly(function(){return k})+'"/>'});
  ST2_AXES.forEach(function(a,i){var e=f(i,1);h+='<line class="st2-rd-h" x1="'+C[0]+'" y1="'+C[1]+'" x2="'+e[0]+'" y2="'+e[1]+'"/>'});
  if(R0)h+='<polygon class="st2-rd-r" points="'+poly(function(a){return R0.v[a[0]]/100})+'"/>';
  h+='<polygon class="st2-rd-p" fill="url(#'+U+'rg)" points="'+poly(function(a){return Math.max(.02,R.v[a[0]]/100)})+'"/>';
  ST2_AXES.forEach(function(a,i){
    var k=a[0], v=R.v[k], e=f(i,Math.max(.02,v/100)), d=R0?st2Delta(v,R0.v[k],1,3):null;
    var tip='<div class="a2-tt-h"><b>'+(R.sous[k]&&k==='hor'?R.sous[k]:a[1])+' '+v+'/100'+(d&&d.etat!=='nouveau'?' ('+(d.etat==='egal'?'stable':(d.d>0?'▲ +':'▼ −')+Math.abs(Math.round(d.d)))+')':'')+'</b></div><div>'+R.info[k]+'</div>'+(R.sous[k]&&k!=='hor'?'<em>'+R.sous[k]+'</em>':'');
    h+='<g class="st2-rd-s" tabindex="0"'+st2Tip(tip)+' aria-label="'+a2E(a[1]+' '+v+' sur 100')+'"><circle cx="'+e[0]+'" cy="'+e[1]+'" r="9" class="hl"/><circle cx="'+e[0]+'" cy="'+e[1]+'" r="4"/></g>';
    var L=f(i,1.18), x=+L[0], an=Math.abs(x-C[0])<5?'middle':x>C[0]?'start':'end', mots=a[1].split(' ');
    var l1=mots.length>1?mots[0]:a[1], l2=mots.length>1?mots.slice(1).join(' '):'';
    var y=+L[1]+(i===0?-4:i===3?(mob?12:8):0)-(l2?lh/2:0);
    h+='<text class="st2-rd-t" x="'+L[0]+'" y="'+y.toFixed(1)+'" text-anchor="'+an+'"><tspan x="'+L[0]+'">'+l1+'</tspan>'+(l2?'<tspan x="'+L[0]+'" dy="'+lh+'">'+l2+'</tspan>':'')+'</text>';
  });
  h+='<text class="st2-rd-n" x="'+C[0]+'" y="'+(C[1]+9)+'" text-anchor="middle" fill="url(#'+U+'or)">'+R.note+'</text>';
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
  return st2SecHTML('profil','Ton profil',p,droite,gauche+st2SignatureHTML(D));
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
  var h9='<dl class="st2-k st2-k9">'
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
  return st2SecHTML('trades','La synthèse des trades <span class="a2-n">'+D.T.length+'</span>','Du brut au net, '+B.sur+'.','',cas+h9+pied);
}
function st2TradesVideHTML(D){
  var hist=D.Tall&&D.Tall.length>0, B=D.B;
  var p=hist?'Aucun trade importé '+B.sur+'.':'Importe le CSV Tradovate d’une séance sur la fiche d’un compte (bouton « CSV de la séance » ou glisser-déposer) : quatre lectures s’allument.';
  var V=[['horloge','L’horloge de tes gains','Les heures de Paris où tu gagnes et celles où tu rends.'],['trade','Ta manière','Long ou short, durée, rang du trade, revanches.'],
    ['radar','Ton radar et ta signature','Six axes notés, et la recette de tes meilleures séances.'],['brut','Du brut au net','Ce que les frais prennent à ton trading.']];
  return st2SecHTML('trades','Tes trades n’ont pas encore parlé',p,'',
    '<div class="st2-tv">'+V.map(function(v){return '<div class="st2-tv-c"><span class="st2-tv-i">'+st2Ico(v[0])+'</span><b>'+v[1]+'</b><span>'+v[2]+'</span></div>'}).join('')+'</div>'
    +'<div class="st2-tv-b">'+(hist?'<button type="button" class="a2-btn st2-or" data-per="tout">Depuis le début'+a2Ico('fleche')+'</button>':'<button type="button" class="a2-btn st2-or" onclick="openPhase(\'challenge\')">Ouvrir mes comptes'+a2Ico('fleche')+'</button>')+'</div>');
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
      +(aucun?'<button type="button" class="a2-btn st2-or" onclick="openPhase(\'challenge\');setTimeout(addAccount,60)">'+a2Ico('plus')+'Ajouter un compte</button>':'<button type="button" class="a2-btn" data-per="tout">Depuis le début</button>')+'</div>');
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
        pos='<p class="st2-vie-p">En moyenne, un challenge tombe à <b>'+Math.round(pc)+' %</b> de son objectif</p><span class="st2-prog or"><i style="width:'+pc.toFixed(1)+'%"></i></span>'+(S.position.verdict?'<em class="st2-note">Le plus souvent '+S.position.verdict+'.</em>':'')}
      return '<div class="st2-enc st2-vie-c"'+st2Tip('<div class="a2-tt-h"><b>'+x.lib+' : durée de vie</b></div><div>Médiane '+st2Nb(s.med,s.med%1?1:0)+' · moyenne '+st2Nb(s.moy,1)+' séances, de '+s.min+' à '+s.max+'.</div><em>'+a2Plur(s.n,'compte tombé','comptes tombés')+' '+B.sur+'</em>')+' tabindex="0"><h3>'+x.lib+'</h3>'
        +'<p class="st2-mp-c">Médiane : <b>'+st2Nb(s.med,s.med%1?1:0)+' séance'+(s.med>1?'s':'')+'</b>'+(s.min!==s.max?' (de '+s.min+' à '+s.max+')':'')+' · '+a2Plur(s.n,'compte tombé','comptes tombés')+'</p>'
        +'<span class="st2-plage" aria-hidden="true"><i class="r" style="left:'+X(s.min)+'%;width:'+(X(s.max)-X(s.min))+'%"></i><i class="m" style="left:'+X(s.moy)+'%"></i><i class="d" style="left:'+X(s.med)+'%"></i></span>'
        +'<span class="st2-plage-ax"><span>0</span><span>'+Math.round(mx)+' séances</span></span>'+pos+'</div>';
    }).join('')+'</div>'+sans.map(function(x){return '<p class="st2-vie-0">'+st2Ico('compte')+'Aucun '+x.lib.toLowerCase()+' tombé '+B.sur+'.</p>'}).join('');
  }
  // C. Par prop firm
  var L=F.firmes, A=S.argent||{}, lim=ST2.firmes?L.length:8;
  var ligne=function(f){
    var nom=f.cle==='—'?'Sans prop firm':a2Firme(f.nom), seg=[['v',f.val],['y',f.paye],['c',f.cram],['o',f.cours]], tot=f.n||1;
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
    +'<div class="st2-pf-leg" aria-hidden="true"><span class="v">validés</span><span class="c">cramés</span><span class="y">payés</span><span class="o">en cours</span></div>'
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
  return st2SecHTML('comptes','Tes comptes <span class="a2-n">'+C.length+'</span>','Ce qu’ils deviennent, firme par firme.',droite,h);
}

/* ─── 12. La page vierge ─── */
function st2ViergeHTML(D){
  var U='st2v'+(window.ST2_UID=(window.ST2_UID||0)+1), C=180, deg=Math.PI/180;
  var pt=function(r,a){return (C+r*Math.sin(a*deg)).toFixed(2)+' '+(C-r*Math.cos(a*deg)).toFixed(2)};
  var cadran='<div class="st2-cf st2-cf-fant" data-carre aria-hidden="true"><svg viewBox="0 0 360 360" class="st2-cf-svg" aria-hidden="true"><circle cx="180" cy="180" r="168" class="st2-cf-crans"/>'
    +'<path d="M'+pt(122,-150)+' A122 122 0 1 1 '+pt(122,150)+'" class="st2-cf-base"/><path d="M'+pt(96,-150)+' A96 96 0 1 1 '+pt(96,150)+'" class="st2-cf-base"/></svg></div>';
  var et=[['compte','Ajoute un compte','Un challenge, un financé ou un compte Live.'],['import','Importe le relevé d’une séance','Le CSV Tradovate, sur la fiche du compte.'],['bouclier','Tiens ton bilan du soir','Tes règles cochées dans Discipline.']];
  return '<section class="a2-s st2-s st2-vierge" id="st2-vierge" aria-labelledby="st2-vierge-t"><div class="st2-vi">'+cadran+'<div class="st2-vi-d">'
    +'<h1 class="st2-t">Statistiques</h1><h2 id="st2-vierge-t">Tes statistiques naîtront de tes séances</h2>'
    +'<p>Ajoute une séance ou importe un CSV Tradovate sur la fiche d’un compte : ta courbe, tes heures et ton profil se dessineront ici.</p>'
    +'<ol class="st2-vi-e">'+et.map(function(e,i){return '<li><span class="st2-tv-i">'+st2Ico(e[0])+'</span><div><b>'+(i+1)+'. '+e[1]+'</b><span>'+e[2]+'</span></div></li>'}).join('')+'</ol>'
    +'<div class="st2-vi-b"><button type="button" class="a2-btn st2-or" onclick="openPhase(\'challenge\');setTimeout(addAccount,60)">'+a2Ico('plus')+'Ajouter un compte</button>'
    +'<button type="button" class="a2-btn" onclick="switchView(\'risk\')">'+st2Ico('bouclier')+'Ouvrir la Discipline</button></div></div></div></section>';
}
