/* ══════════════════════════════════════════════════════════════════
   LA DISCIPLINE QUI SE COCHE TOUTE SEULE (outils/discipline/verif.js)
   Une idée de la synchro Tradovate, choisie par l'utilisateur (18 octobre 2026) :
   les règles qui se mesurent sont lues sur les vraies exécutions du jour (les
   carnets : relevé CSV ou synchro Tradovate) et se cochent seules, avec leur
   preuve (« Vérifiée · 7 trades, 2 contrats au plus ») :
   - la taille : la fiche d'un compte (clip:…) et « N contrats au maximum » — la
     taille d'une position, entrées ajoutées comprises (une entrée sortie en
     plusieurs fois ne fait qu'une position, un trade) ;
   - les horaires : les fenêtres d'un compte (hor:…), « Trader uniquement de … à … »
     et les sessions — l'heure d'entrée de chaque trade, en heure de Paris ;
   - le nombre de trades : « N trades au maximum par séance » ;
   - la perte max du jour : le pire point réalisé de la séance (trades clôturés,
     frais déduits) face à la perte max du compte ;
   - les annonces : « À plat 2 min avant et après les annonces fortes » (l'agenda,
     sinon le calendrier de Minotor) ;
   - la routine : « Équation du risque remplie » (posée avant le premier trade) et
     « Journal de trading rempli » (note sur 10 et notes, ou un vocal, sur chaque
     séance du jour).
   Le mental reste à la main. Une case que le trader a touchée est à lui (d.man) :
   la lecture ne la change plus, elle s'affiche à côté (« Ta saisie · Minotor lit… »).
   Une journée pré-remplie n'est un bilan que si le trader y a touché, ou si toutes
   ses règles ont été lues (dscTenu, discipline.js). Rien n'est écrit avant le
   premier jour vérifié (R.verifDepuis, la veille de la première lecture) : un jour
   plus ancien montre la lecture sans rien changer. Rien en mode Swing (les
   positions n'ont pas de carnet), rien un jour sans séance.
   Données : data.risk.days[iso].auto = {clé: 'ok'|'ko'} (ce que la lecture a
   posé), .man = {clé: true} (les cases du trader).
   ══════════════════════════════════════════════════════════════════ */
var DSV={cur:null,lec:{},ag:0,tAg:null};
var DSV_CLIP=[/^\s*(\d+)\s*contrats?\s*(?:au\s*)?max(?:imum)?\b/i,/\bmax(?:imum)?\s*(?:de\s*)?(\d+)\s*contrats?\b/i,/\bpas plus de (\d+)\s*contrats?\b/i];
var DSV_NBT=[/^\s*(\d+)\s*trades?\s*(?:au\s*)?max(?:imum)?\b/i,/\bmax(?:imum)?\s*(?:de\s*)?(\d+)\s*trades?\b/i,/\bpas plus de (\d+)\s*trades?\b/i];
var DSV_HM=[/^Trader uniquement de (\d{2}:\d{2}) à (\d{2}:\d{2})$/,/^Trader uniquement en .*\((\d{2}:\d{2}) → (\d{2}:\d{2})\)$/];
var DSV_NEWS_MIN=2;
var DSV_NEWS_LAB='À plat 2 min avant et après les annonces fortes';

function dsvSwing(){return typeof jdMode==='function'&&jdMode()==='swing'}
function dsvNorm(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[’`]/g,"'").replace(/\s+/g,' ').trim()}
function dsvDec(iso,n){var p=String(iso).slice(0,10).split('-');return new Date(Date.UTC(+p[0],+p[1]-1,+p[2]+n)).toISOString().slice(0,10)}
function dsvHM(s){s=((Math.round(s)%86400)+86400)%86400;var h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h<10?'0':'')+h+':'+(m<10?'0':'')+m}
function dsvMn(hm){var p=String(hm).split(':');return (+p[0])*3600+(+p[1]||0)*60}
function dsvPl(n,s,p){return n+' '+(n>1?(p||s+'s'):s)}
function dsvUsd(v){var n=Math.round(Number(v)||0);return (n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US')}
function dsvNom(k){try{return typeof nomDe==='function'?nomDe(k):(typeof compteNom==='function'?compteNom(k):k)}catch(_){return k}}
// L'heure de Paris d'un horodatage du relevé (le fuseau du relevé, data.tvFuseau) : {d: le jour de Paris, s: les secondes}.
function dsvParis(date,hms){
  if(typeof st2Paris==='function')return st2Paris(date,hms);
  return {d:date,s:typeof coachSec==='function'?coachSec(hms):0};
}
// Un instant (ms) en heure de Paris.
function dsvParisMs(ms){
  var off=0;try{off=typeof sgDecalage==='function'?sgDecalage(ms,'Europe/Paris'):0}catch(_){off=0}
  var l=new Date(ms+off*1000);return {d:l.toISOString().slice(0,10),s:l.getUTCHours()*3600+l.getUTCMinutes()*60+l.getUTCSeconds()};
}
function dsvDans(s,w){return w.de<=w.a?(s>=w.de&&s<w.a):(s>=w.de||s<w.a)}

/* ── Ce qu'il s'est passé ce jour-là ── */
// Les trades d'un jour de Paris, compte par compte (les carnets des deux phases, un trade une fois).
function dsvTrades(iso){
  var A=(getUserData()||{}).accounts||{},av=dsvDec(iso,-1),ap=dsvDec(iso,1),out={};
  Object.keys(A).forEach(function(k){
    var a=A[k];if(!a)return;var vus={};
    ['challenge','funded'].forEach(function(ph){
      var L=a[ph]&&a[ph].tv&&a[ph].tv.trades;if(!Array.isArray(L))return;
      for(var i=0;i<L.length;i++){
        var t=L[i];if(!t)continue;var dt=String(t.date||'');if(dt<av||dt>ap)continue;
        var P=dsvParis(dt,t.t0);if(!P||P.d!==iso)continue;
        if(t.id){if(vus[t.id])continue;vus[t.id]=1}
        var s=P.s;
        (out[k]=out[k]||[]).push({t:t,s:s,e:s+Math.max(0,Math.round(Number(t.sec)||0)),q:Math.abs(Number(t.qty)||0),ph:ph});
      }
    });
  });
  Object.keys(out).forEach(function(k){out[k].sort(function(x,y){return x.s-y.s})});
  return out;
}
// Les séances d'un jour (hors séances swing), compte par compte.
function dsvSeances(iso){
  var A=(getUserData()||{}).accounts||{},out={};
  Object.keys(A).forEach(function(k){
    var a=A[k];if(!a)return;
    ['challenge','funded'].forEach(function(ph){
      var D=a[ph]&&a[ph].days;if(!Array.isArray(D))return;
      D.forEach(function(d){
        if(!d||d.sw||String(d.date||'').slice(0,10)!==iso)return;
        if(!(parseFloat(d.pl)||0)&&!d.status&&!d.notes&&!(Number(d.score)>0))return;
        (out[k]=out[k]||[]).push({d:d,ph:ph});
      });
    });
  });
  return out;
}
/* Les positions d'un compte : une position va du premier contrat ouvert au retour à plat. Les sorties d'une seconde passent
   avant les entrées de la même seconde (un retournement, une nouvelle entrée : deux positions) ; une entrée sortie en
   plusieurs fois, des contrats ajoutés en route, restent une seule position — un seul trade. */
function dsvPositions(L){
  var ev=[];
  L.forEach(function(x,i){var e=x.e>x.s?x.e:x.s+.5;ev.push({t:x.s,d:x.q,i:i});ev.push({t:e,d:-x.q,i:i})});
  ev.sort(function(a,b){return a.t-b.t||a.d-b.d});
  var P=[],cur=null,taille=0;
  ev.forEach(function(v){
    taille=Math.round((taille+v.d)*1000)/1000;
    if(v.d>0){
      if(!cur){cur={s:v.t,e:v.t,max:0,tmax:v.t,ent:[]};P.push(cur)}
      cur.ent.push(L[v.i]);
      if(taille>cur.max){cur.max=taille;cur.tmax=v.t}
    }else if(cur){cur.e=Math.max(cur.e,Math.floor(v.t));if(taille<=0){taille=0;cur=null}}
  });
  return P;
}
// Les annonces américaines à fort impact d'un jour de Paris (celles de la cloche, outils/barre/barre.js) ; null tant que
// l'agenda n'a pas répondu (il est alors demandé, et la page se redessine quand il arrive).
function dsvAnnonces(iso){
  if(typeof ntfFortes!=='function')return [];
  var L=null;try{L=ntfFortes(iso)}catch(_){L=null}
  if(L==null){dsvAgenda();return null}
  return L.map(function(e){var P=dsvParisMs(e.ts);return {titre:String(e.titre||''),s:P.s,d:P.d}}).filter(function(e){return e.d===iso});
}
function dsvAgenda(){
  if(DSV.ag>3)return;DSV.ag++;
  try{if(typeof ntfAgenda==='function')ntfAgenda()}catch(_){}
  clearTimeout(DSV.tAg);DSV.tAg=setTimeout(function(){
    try{if(typeof currentView!=='undefined'&&currentView==='risk'&&typeof dscRendre==='function')dscRendre()}catch(_){}
  },2500);
}
function dsvCtx(iso){
  var d=getUserData()||{},T=dsvTrades(iso),S=dsvSeances(iso),P={},C;
  C={iso:iso,auj:iso===todayISO(),dow:typeof dowDe==='function'?dowDe(iso):new Date(iso+'T12:00:00').getDay(),
    A:d.accounts||{},R:riskData(),d:d,T:T,S:S,ag:undefined,
    jour:Object.keys(T).length>0||Object.keys(S).length>0,
    pos:function(k){return P[k]||(P[k]=dsvPositions(T[k]||[]))},
    annonces:function(){if(C.ag===undefined)C.ag=dsvAnnonces(iso);return C.ag},
    // ce qu'un compte a fait ce jour-là : des trades au carnet, une séance saisie sans relevé, ou rien
    etat:function(k){return T[k]&&T[k].length?'trades':S[k]?'seance':'rien'},
    fiche:function(k){var F=(C.R.comptes||{})[k];return F&&typeof ficheJourEff==='function'?ficheJourEff(F,C.dow):null}};
  return C;
}
// Les comptes qui ont tradé ou ont une séance ce jour-là.
function dsvActifs(C){var o={};Object.keys(C.T).forEach(function(k){o[k]=1});Object.keys(C.S).forEach(function(k){o[k]=1});return Object.keys(o)}

/* ── Les règles qui se mesurent ── */
function dsvRegle(id){var L=typeof dscRegles==='function'?dscRegles():[];for(var i=0;i<L.length;i++)if(L[i]&&L[i].id===id)return L[i];return null}
function dsvNombre(lab,RE){for(var i=0;i<RE.length;i++){var m=RE[i].exec(lab);if(m)return Number(m[1])}return 0}
// Ce que dit une règle de la checklist : {t: le type, …} ; null si elle ne se mesure pas.
function dsvType(x){
  var k=String(x.key||'');
  if(k.indexOf('clip:')===0)return {t:'clip',fiche:true};
  if(k.indexOf('hor:')===0)return {t:'hor',fiche:true};
  if(!x.regle)return null;
  var r=dsvRegle(x.regle);if(!r)return null;
  var lab=String(r.label||'').trim(),n=dsvNorm(lab);
  for(var i=0;i<DSV_HM.length;i++){var m=DSV_HM[i].exec(lab);if(m)return {t:'hor'}}
  var c=dsvNombre(n,DSV_CLIP);if(c>0)return {t:'clip',L:c};
  var b=dsvNombre(n,DSV_NBT);if(b>0)return {t:'nbt',N:b};
  if(/annonce|news/.test(n)&&/(a plat|flat|pas de trade|aucun trade|aucune position|pas de position)/.test(n)){
    var mm=/(\d+)\s*min/.exec(n);return {t:'news',M:mm?Math.min(60,Number(mm[1])):DSV_NEWS_MIN};
  }
  if(/daily\s*loss|perte max(imum)? (du |de la |par )?(jour|journee)|perte journaliere|limite (de perte )?journaliere/.test(n))return {t:'dll'};
  if(n.indexOf('equation du risque')>=0)return {t:'eq'};
  if(/\bjournal\b/.test(n))return {t:'jr'};
  return null;
}
// Les fenêtres horaires que tes règles « Trader uniquement … » donnent à un compte ce jour-là (toutes ensemble).
function dsvFenRegles(C,k){
  var W=[],vus={};
  (typeof dscRegles==='function'?dscRegles():[]).forEach(function(r){
    if(!r||r.mode==='swing')return;
    if(Array.isArray(r.jours)&&r.jours.length&&r.jours.indexOf(C.dow)<0)return;
    var cp=Array.isArray(r.accounts)?r.accounts:[];if(cp.length&&cp.indexOf(k)<0)return;
    var lab=String(r.label||'').trim();
    for(var i=0;i<DSV_HM.length;i++){var m=DSV_HM[i].exec(lab);if(m&&!vus[m[1]+m[2]]){vus[m[1]+m[2]]=1;W.push({de:dsvMn(m[1]),a:dsvMn(m[2]),t:m[1]+' → '+m[2]});break}}
  });
  return W;
}
function dsvFenFiche(C,k){
  var F=C.fiche(k),h=F&&typeof ficheHoraires==='function'?ficheHoraires(F):[];
  return h.map(function(w){return {de:dsvMn(w.de),a:dsvMn(w.a),t:w.de+' → '+w.a}});
}
function dsvClipFiche(C,k){var F=C.fiche(k);return F?Number(F.clip)||0:0}

/* Une règle lue sur un compte : {e:'ok'|'ko'|'na', …}. 'na' = rien à lire (une séance saisie sans relevé, une perte max
   que le compte n'a pas…) ; un compte qui n'a rien fait ce jour-là ne le lit pas (vide). */
function dsvCompte(C,k,T,regle){
  var st=C.etat(k);
  if(st==='rien')return {e:'vide',k:k};
  if(T.t==='dll'){
    var dll=Number((C.A[k]||{}).dailyLoss)||0;
    if(!(dll>0))return {e:'sans',k:k,pq:'pas de perte max du jour réglée sur ce compte'};
    if(st==='seance'){
      var pl=C.S[k].reduce(function(s,x){return s+(parseFloat(x.d.pl)||0)},0);
      return pl<=-dll?{e:'ko',k:k,bas:pl,dll:dll,man:true}:{e:'na',k:k,pq:'séance saisie sans relevé'};
    }
    var L=C.T[k].slice().sort(function(x,y){return x.e-y.e}),a=C.A[k],cum=0,bas=0,tb=null,taux={};
    L.forEach(function(x){
      var tx=taux[x.ph];if(!tx)tx=taux[x.ph]=typeof tvTauxFn==='function'?tvTauxFn(a[x.ph],a):function(){return 0};
      cum+=typeof tvNet==='function'?tvNet(x.t,tx):(Number(x.t.brut)||0);
      if(cum<bas){bas=cum;tb=x.e}
    });
    return {e:bas<=-dll?'ko':'ok',k:k,bas:bas,tb:tb,dll:dll,n:C.pos(k).length};
  }
  if(st==='seance')return {e:'na',k:k,pq:'séance saisie sans relevé'};
  var P=C.pos(k);
  if(T.t==='clip'){
    var Lc=T.L,mx=0,br=[];
    P.forEach(function(p){if(p.max>mx)mx=p.max;if(p.max>Lc)br.push(p)});
    return {e:br.length?'ko':'ok',k:k,n:P.length,mx:mx,br:br,L:Lc};
  }
  if(T.t==='hor'){
    var W=T.W,hors=[];
    P.forEach(function(p){
      var x=p.ent.filter(function(z){return !W.some(function(w){return dsvDans(z.s,w)})});
      if(x.length)hors.push({p:p,s:x[0].s});
    });
    return {e:hors.length?'ko':'ok',k:k,n:P.length,hors:hors,W:W,de:P.length?P[0].s:null,a:P.length?P[P.length-1].ent[P[P.length-1].ent.length-1].s:null};
  }
  if(T.t==='nbt')return {e:P.length>T.N?'ko':'ok',k:k,n:P.length,N:T.N};
  if(T.t==='news'){
    var ag=C.annonces();
    if(ag==null)return {e:'na',k:k,pq:'l’agenda des annonces se charge'};
    var M=T.M*60,pend=[];
    ag.forEach(function(nw){
      P.forEach(function(p){if(p.s<=nw.s+M&&p.e>=nw.s-M)pend.push({nw:nw,p:p})});
    });
    return {e:pend.length?'ko':'ok',k:k,n:P.length,ag:ag,pend:pend,M:T.M};
  }
  return null;
}

/* Une ligne de la checklist, lue : {e:'ok'|'ko'|'att'|'na', txt (la preuve, courte), tip (le détail)} ; null : rien à dire. */
function dsvEvaluer(x,C){
  if(!C.jour)return null;
  var T=dsvType(x);if(!T)return null;
  var prov=C.auj?' Pour l’instant : la séance n’est peut-être pas finie.':'';
  if(T.t==='eq')return dsvEquation(x,C,prov);
  if(T.t==='jr')return dsvJournal(x,C);
  // Les comptes que la règle regarde : le sien (fiche, règle d'un compte), sinon tous ceux qui ont tradé — sauf, pour une
  // règle générale de taille ou d'horaires, ceux dont la fiche règle déjà la leur ce jour-là (leur ligne le dit).
  var K=x.compte?[x.compte]:dsvActifs(C);
  if(!x.compte&&T.t==='clip')K=K.filter(function(k){return !(dsvClipFiche(C,k)>0)});
  if(!x.compte&&T.t==='hor')K=K.filter(function(k){return !dsvFenFiche(C,k).length});
  var res=K.map(function(k){
    var Tk=T;
    if(T.t==='clip'&&T.fiche)Tk={t:'clip',L:dsvClipFiche(C,k)};
    if(T.t==='hor')Tk={t:'hor',W:T.fiche?dsvFenFiche(C,k):dsvFenRegles(C,k)};
    if(Tk.t==='clip'&&!(Tk.L>0))return null;
    if(Tk.t==='hor'&&!Tk.W.length)return null;
    return dsvCompte(C,k,Tk);
  }).filter(Boolean);
  // La perte max du jour : un compte qui n'en a pas ne compte pas pour une règle générale (elle ne se lit que s'il n'y en a aucun).
  var sans=res.filter(function(r){return r.e==='sans'});
  if(sans.length){
    if(x.compte||sans.length===res.filter(function(r){return r.e!=='vide'}).length)return {e:'na',txt:sans[0].pq,tip:'Rien à lire : '+(x.compte?'ce compte n’a':'tes comptes n’ont')+' pas de perte max du jour. Règle-la sur la fiche du compte, ou coche cette règle toi-même.'};
    res=res.filter(function(r){return r.e!=='sans'});
  }
  var lus=res.filter(function(r){return r.e==='ok'||r.e==='ko'}),ko=res.filter(function(r){return r.e==='ko'}),na=res.filter(function(r){return r.e==='na'});
  var un=!!x.compte,nom=function(r){return un?'':' sur '+dsvNom(r.k)};
  if(!res.length||res.every(function(r){return r.e==='vide'})){
    // Rien de ce compte ce jour-là : la règle tient (il n'a pas tradé) ; une règle générale sans compte concerné aussi.
    return {e:'ok',txt:un?'pas de trade sur ce compte':'aucun trade concerné',tip:un?'Ce compte n’a pas tradé ce jour-là : rien n’a pu enfreindre la règle.'+prov:'Les comptes qui ont tradé ce jour-là ont leur propre réglage.',vide:true};
  }
  if(ko.length)return dsvTexteKo(T,ko,lus,nom,prov,C);
  if(na.length)return {e:'na',txt:na[0].pq+(un?'':' · '+dsvNom(na[0].k)),tip:'Rien à lire'+(un?'':' sur '+dsvNom(na[0].k))+' : '+na[0].pq+'. Coche cette règle toi-même.'};
  return dsvTexteOk(T,lus,un,prov,C);
}
function dsvTot(lus){return lus.reduce(function(s,r){return s+(r.n||0)},0)}
function dsvSur(lus,un){return un||lus.length<2?'':' sur '+lus.length+' comptes'}
function dsvTexteOk(T,lus,un,prov,C){
  var n=dsvTot(lus),sur=dsvSur(lus,un),tr=dsvPl(n,'trade');
  var detail=lus.length>1?' — '+lus.map(function(r){return dsvNom(r.k)+' : '+dsvPl(r.n||0,'trade')}).join(', ')+'.':'.';
  if(T.t==='clip'){var mx=Math.max.apply(null,lus.map(function(r){return r.mx||0}));
    return {e:'ok',txt:tr+sur+', '+dsvPl(mx,'contrat')+' au plus',n:n,tip:'Ta plus grosse position : '+dsvPl(mx,'contrat')+' (entrées ajoutées comprises)'+detail+prov}}
  if(T.t==='hor'){var de=Math.min.apply(null,lus.map(function(r){return r.de==null?1e9:r.de})),a=Math.max.apply(null,lus.map(function(r){return r.a==null?-1:r.a}));
    var W=lus[0].W.map(function(w){return w.t}).join(' · ');
    return {e:'ok',txt:tr+sur+', de '+dsvHM(de)+' à '+dsvHM(a),n:n,tip:'Toutes tes entrées sont dans '+(lus[0].W.length>1?'tes fenêtres':'ta fenêtre')+' ('+W+', heure de Paris)'+detail+prov}}
  if(T.t==='nbt'){var mxn=Math.max.apply(null,lus.map(function(r){return r.n||0}));
    return {e:'ok',txt:(lus.length>1?'jusqu’à '+dsvPl(mxn,'trade')+' par compte':tr)+', '+T.N+' au plus',n:n,tip:'Une position compte pour un trade, même sortie en plusieurs fois'+detail+prov}}
  if(T.t==='dll'){var b=lus.reduce(function(m,r){return r.bas<m.bas?r:m},lus[0]);
    return {e:'ok',txt:(b.bas<0?'au plus bas '+dsvUsd(b.bas)+(lus.length>1?' ('+dsvNom(b.k)+')':''):'jamais sous zéro')+', perte max '+dsvUsd(b.dll),n:n,
      tip:'Le pire point de ta séance, trades clôturés et frais déduits (le latent d’une position n’est pas connu)'+(lus.length>1?' — '+lus.map(function(r){return dsvNom(r.k)+' : '+dsvUsd(r.bas)+' sur '+dsvUsd(r.dll)}).join(', ')+'.':'.')+prov}}
  if(T.t==='news'){var ag=lus[0].ag||[];
    if(!ag.length)return {e:'ok',txt:'aucune annonce forte ce jour-là',n:n,tip:'Aucune annonce américaine à fort impact ce jour-là.'+prov};
    var nm=ag.length===1?ag[0].titre+' ('+dsvHM(ag[0].s)+')':dsvPl(ag.length,'annonce forte','annonces fortes');
    return {e:'ok',txt:'à plat pendant '+nm,n:n,tip:'Aucune position ouverte de '+T.M+' min avant à '+T.M+' min après : '+ag.map(function(e){return e.titre+' à '+dsvHM(e.s)}).join(', ')+' (heure de Paris).'+prov}}
  return null;
}
function dsvTexteKo(T,ko,lus,nom,prov,C){
  var r=ko[0];
  if(T.t==='clip'){
    var autres=ko.reduce(function(s,q){return s+q.br.length},0)-1,p=r.br[0];
    return {e:'ko',txt:dsvPl(p.max,'contrat')+' à '+dsvHM(p.tmax)+nom(r)+(autres>0?' · et '+dsvPl(autres,'autre fois','autres fois'):''),
      tip:'Au-delà de '+dsvPl(r.L,'contrat')+' : '+ko.map(function(q){return q.br.map(function(b){return dsvPl(b.max,'contrat')+' à '+dsvHM(b.tmax)}).join(', ')+nom(q)}).join(' ; ')+' (heure de Paris).'}}
  if(T.t==='hor'){
    var n=ko.reduce(function(s,q){return s+q.hors.length},0),h=r.hors[0],W=r.W.map(function(w){return w.t}).join(' · ');
    return {e:'ko',txt:(n>1?n+' trades hors de ta fenêtre, le premier à '+dsvHM(h.s):'un trade à '+dsvHM(h.s)+', hors de '+W)+nom(r),
      tip:'Hors de '+W+' (heure de Paris) : '+ko.map(function(q){return q.hors.map(function(z){return dsvHM(z.s)}).join(', ')+nom(q)}).join(' ; ')+'.'}}
  if(T.t==='nbt')return {e:'ko',txt:dsvPl(r.n,'trade')+' ('+T.N+' au plus)'+nom(r),tip:'Une position compte pour un trade, même sortie en plusieurs fois : '+ko.map(function(q){return dsvPl(q.n,'trade')+nom(q)}).join(', ')+'.'};
  if(T.t==='dll'){
    if(r.man)return {e:'ko',txt:'séance à '+dsvUsd(r.bas)+' (perte max '+dsvUsd(r.dll)+')'+nom(r),tip:'Le résultat de la séance saisie dépasse la perte max du jour du compte.'};
    return {e:'ko',txt:dsvUsd(r.bas)+' au plus bas, à '+dsvHM(r.tb)+' (perte max '+dsvUsd(r.dll)+')'+nom(r),tip:'Le pire point de ta séance, trades clôturés et frais déduits, a atteint la perte max du jour du compte.'};
  }
  if(T.t==='news'){
    var z=r.pend[0];
    return {e:'ko',txt:'position ouverte pendant '+z.nw.titre+' ('+dsvHM(z.nw.s)+') : '+dsvHM(z.p.s)+' → '+dsvHM(z.p.e)+nom(r),
      tip:'De '+T.M+' min avant à '+T.M+' min après l’annonce, aucune position ne devait être ouverte : '+ko.map(function(q){return q.pend.map(function(y){return y.nw.titre+' ('+dsvHM(y.nw.s)+') : '+dsvHM(y.p.s)+' → '+dsvHM(y.p.e)}).join(', ')+nom(q)}).join(' ; ')+'.'}}
  return null;
}
// L'équation du risque : posée avant le premier trade.
function dsvEquation(x,C,prov){
  var f=(C.d.rituals||{})[C.iso]||null,accs=f&&Array.isArray(f.accs)?f.accs:[];
  var K=x.compte?[x.compte]:Object.keys(C.T),prem=null;
  K.forEach(function(k){var L=C.T[k];if(L&&L.length&&(prem==null||L[0].s<prem))prem=L[0].s});
  if(x.compte&&prem==null)return C.etat(x.compte)==='rien'?{e:'ok',txt:'pas de trade sur ce compte',tip:'Ce compte n’a pas tradé ce jour-là.'+prov,vide:true}:null;
  var pose=f&&Number(f.posee)>0&&(!x.compte||!accs.length||accs.indexOf(x.compte)>=0);
  if(pose){
    var P=dsvParisMs(Number(f.posee));
    if(P.d<C.iso)return {e:'ok',txt:'posée la veille',tip:'Ton équation de ce jour a été posée la veille.'};
    if(P.d>C.iso)return {e:'ko',txt:'posée le lendemain',tip:'Elle a été posée après la séance.'};
    if(prem==null)return {e:'ok',txt:'posée à '+dsvHM(P.s),tip:'Posée à '+dsvHM(P.s)+' (heure de Paris).'+prov};
    if(P.s<=prem)return {e:'ok',txt:'posée à '+dsvHM(P.s)+', avant ton premier trade ('+dsvHM(prem)+')',tip:'Posée à '+dsvHM(P.s)+', ton premier trade à '+dsvHM(prem)+' (heure de Paris).'};
    return {e:'ko',txt:'posée à '+dsvHM(P.s)+', après ton premier trade ('+dsvHM(prem)+')',tip:'Elle se pose avant d’entrer en séance : ton premier trade est parti à '+dsvHM(prem)+' (heure de Paris).'};
  }
  if(prem!=null)return {e:'ko',txt:'pas posée · premier trade à '+dsvHM(prem),tip:'Tu as tradé sans poser ton équation du jour.'};
  // une séance saisie sans relevé : elle a été tradée, sans équation
  if(x.compte?!!C.S[x.compte]:Object.keys(C.S).length>0)return {e:'ko',txt:'pas posée',tip:'Tu as tradé ce jour-là sans poser ton équation.'};
  return null;
}
// Le journal : une note sur 10, et des notes (ou un vocal), sur chaque séance du jour.
function dsvJournal(x,C){
  var K=x.compte?[x.compte]:Object.keys(C.S),L=[];
  K.forEach(function(k){(C.S[k]||[]).forEach(function(s){L.push({k:k,d:s.d})})});
  if(!L.length)return x.compte&&C.etat(x.compte)==='rien'?{e:'ok',txt:'pas de séance sur ce compte',tip:'Ce compte n’a pas tradé ce jour-là.',vide:true}:null;
  var manque=L.filter(function(s){var d=s.d,notes=String(d.notes||'').trim()||(Array.isArray(d.vocaux)&&d.vocaux.length);return !(Number(d.score)>0&&notes)});
  if(!manque.length)return {e:'ok',txt:dsvPl(L.length,'séance notée','séances notées'),tip:'Une note sur 10 et des notes sur '+(L.length>1?'chacune de tes '+L.length+' séances':'ta séance')+'.'};
  var quoi=function(s){var d=s.d,sn=!(Number(d.score)>0),sx=!(String(d.notes||'').trim()||(Array.isArray(d.vocaux)&&d.vocaux.length));return sn&&sx?'ni note ni notes':sn?'pas de note sur 10':'pas de notes'};
  var txt=manque.length===1?(x.compte?'':dsvNom(manque[0].k)+' : ')+quoi(manque[0]):dsvPl(manque.length,'séance')+' à compléter';
  var tip=manque.map(function(s){return dsvNom(s.k)+' : '+quoi(s)}).join(' ; ')+'.';
  return C.auj?{e:'att',txt:txt,tip:tip+' À faire ce soir.'}:{e:'ko',txt:txt,tip:tip};
}

/* ── Lire et cocher ── */
function dsvDepuis(R){
  if(!R.verifDepuis){R.verifDepuis=dsvDec(todayISO(),-1);DSV.neufDepuis=true}
  return R.verifDepuis;
}
function dsvLire(iso,it){
  var V={};if(dsvSwing()||!iso||iso>todayISO())return V;
  var C=dsvCtx(iso);
  (it||riskItems(iso)).forEach(function(x){var r=null;try{r=dsvEvaluer(x,C)}catch(e){r=null}if(r)V[x.key]=r});
  return V;
}
// Ce que la lecture a dit d'une case ce jour-là ('ok', 'ko', 'att', 'na'), d'après la dernière lecture.
function dsvLu(key,iso){var c=DSV.cur;if(!c||c.iso!==(iso||c.iso))return null;var v=c.V[key];return v?v.e:null}
/* Lit le jour et coche ce qui se mesure (pas une case du trader). Un jour d'avant le premier jour vérifié se lit sans
   rien écrire. Rend la lecture ; ecrit = des cases ont changé. */
function dsvAppliquer(iso,o){
  o=o||{};
  var R=riskData(),it=riskItems(iso),V=dsvLire(iso,it);
  DSV.cur={iso:iso,V:V,lu:iso<dsvDepuis(R),t:Date.now()};DSV.lec[iso]={V:V,t:DSV.cur.t};
  if(dsvSwing()||iso>todayISO()||DSV.cur.lu)return {V:V,ecrit:false};
  var d=R.days[iso],change=false;
  it.forEach(function(x){
    var v=V[x.key],man=d&&d.man&&d.man[x.key];
    if(man)return;
    if(!v||(v.e!=='ok'&&v.e!=='ko')){
      // La lecture d'hier ne tient plus (un relevé effacé) : la case qu'elle avait cochée se décoche.
      if(d&&d.auto&&d.auto[x.key]){if(d.auto[x.key]==='ok'&&d.checks)delete d.checks[x.key];delete d.auto[x.key];change=true}
      return;
    }
    var on=v.e==='ok';
    // La journée naît de sa première lecture, même « pas tenue » : une journée dont toutes les règles sont lues est un bilan.
    if(!d)d=riskDay(iso);
    d.checks=d.checks||{};d.auto=d.auto||{};
    if(!!d.checks[x.key]!==on){if(on)d.checks[x.key]=true;else delete d.checks[x.key];change=true}
    if(d.auto[x.key]!==v.e){d.auto[x.key]=v.e;change=true}
  });
  if(d&&change)dsvVerdict(iso,d,it);
  if((change||DSV.neufDepuis)&&!o.sansEcrire){DSV.neufDepuis=false;dsvSauver()}
  return {V:V,ecrit:change};
}
// Le verdict suit les cases, seulement d'un vrai bilan (dscTenu) : une journée seulement pré-remplie n'en a pas.
function dsvVerdict(iso,d,it){
  var done=it.filter(function(x){return d.checks&&d.checks[x.key]}).length,s={done:done,total:it.length,pct:it.length?Math.round(done/it.length*100):0,d:d,it:it};
  var tenu=typeof dscTenu==='function'?dscTenu(s):done>0;
  if(tenu&&it.length){d.verdict=done?dscVerdictAuto(s.pct):'ko';d.vAuto=true}
  else if(d.vAuto){d.verdict='';delete d.vAuto}
}
function dsvSauver(){var d=getUserData();if(!d||typeof saveUserData!=='function')return;window.jdSauverMuet=1;try{saveUserData(d)}catch(_){}finally{window.jdSauverMuet=0}}
// Une case touchée par le trader devient la sienne (dscCocher, dscPoser, le Mode Trading).
function dsvMain(d,keys){if(!d)return;d.man=d.man||{};keys.forEach(function(k){d.man[k]=true})}
// Après des trades (un relevé, la synchro Tradovate) : aujourd'hui et hier se relisent ; la page et le Mode Trading suivent.
function dsvApres(){
  if(dsvSwing()||typeof riskItems!=='function'||!getUserData())return;
  var auj=todayISO(),ecrit=false;
  [dsvDec(auj,-1),auj].forEach(function(iso){try{if(dsvAppliquer(iso,{sansEcrire:true}).ecrit)ecrit=true}catch(_){}});
  if(ecrit)dsvSauver();
  try{if(typeof currentView!=='undefined'&&currentView==='risk'&&typeof dscRendre==='function')dscRendre();else if(typeof dscMajNav==='function')dscMajNav()}catch(_){}
  try{if(document.documentElement.classList.contains('mt-actif')&&typeof mtRendreBloc==='function'){mtRendreBloc('discipline');mtRendreBloc('briefing')}}catch(_){}
}

/* ── À l'écran ── */
var DSV_IC={ok:'checkmark_seal',ko:'xmark_circle',att:'clock',na:'info_circle',man:'pencil'};
var DSV_IC2={ok:'<path d="M12 3l2.2 1.6 2.7-.1.9 2.6 2.2 1.6-.8 2.6.8 2.6-2.2 1.6-.9 2.6-2.7-.1L12 21l-2.2-1.6-2.7.1-.9-2.6-2.2-1.6.8-2.6-.8-2.6 2.2-1.6.9-2.6 2.7.1z"/><path d="M8.6 12.2l2.3 2.3 4.6-4.8"/>',
  ko:'<circle cx="12" cy="12" r="8.5"/><path d="M9 9l6 6M15 9l-6 6"/>',att:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  na:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',man:'<path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 013 3L8 18.5z"/><path d="M13.5 7l3 3"/>'};
function dsvIco(e){
  var n=DSV_IC[e];
  if(typeof jdSF==='function'&&typeof JD_SF!=='undefined'&&JD_SF[n])return jdSF(n,'dsv-i');
  return '<svg class="dsv-i" viewBox="0 0 24 24" aria-hidden="true">'+(DSV_IC2[e]||'')+'</svg>';
}
var DSV_MOT={ok:'Vérifiée',ko:'Pas tenue',att:'À faire ce soir',na:'À cocher toi-même'};
/* La preuve d'une case, sous son libellé : « Vérifiée · 7 trades, 2 contrats au plus », « Pas tenue · 3 contrats à 15:42 ».
   Une case du trader qui dit autre chose que ses trades : « Ta saisie · Minotor lit : … ». Un jour d'avant le premier jour
   vérifié : la lecture seule (« D'après tes trades »). */
function dsvPreuveHTML(key,on,mode){
  var c=DSV.cur;if(!c||mode==='futur')return '';
  var v=c.V[key];if(!v)return '';
  var R=riskData(),d=R.days[c.iso],man=!!(d&&d.man&&d.man[key]);
  var e=v.e,mot=DSV_MOT[e],cls=e;
  if(c.lu){if(e!=='ok'&&e!=='ko')return '';cls='lu '+e;mot='D’après tes trades : '+(e==='ok'?'tenue':'pas tenue')}
  else if(man&&(e==='ok'||e==='ko')&&on!==(e==='ok')){cls='man';mot='Ta saisie';v={txt:'Minotor lit : '+(e==='ok'?'tenue · ':'pas tenue · ')+v.txt,tip:v.tip}}
  else if(man&&(e==='ok'||e==='ko'))cls=e+' main';
  return '<span class="dsv-p '+cls+'" data-tip="'+esc(v.tip||'')+'">'+dsvIco(cls.indexOf('man')===0?'man':e)+'<b>'+esc(mot)+'</b><span>'+esc(v.txt?' · '+v.txt:'')+'</span></span>';
}
// Combien de cases la lecture a cochées ce jour-là (la pastille de « Ta checklist du soir »).
function dsvResume(){
  var c=DSV.cur;if(!c||c.lu)return null;
  var R=riskData(),d=R.days[c.iso]||{},ok=0,ko=0,n=0;
  Object.keys(c.V).forEach(function(k){var e=c.V[k].e;if(d.man&&d.man[k])return;if(e==='ok'){ok++;n++}else if(e==='ko'){ko++;n++}});
  return n?{ok:ok,ko:ko,n:n}:null;
}
// Dans le Mode Trading (bloc « Ta discipline ») : la preuve courte d'une case lue, en direct pendant la séance.
function dsvMtTag(keys){
  try{
    if(dsvSwing())return '';
    var auj=todayISO(),c=DSV.lec[auj];
    if(!c||Date.now()-c.t>4000){c=DSV.lec[auj]={V:dsvLire(auj),t:Date.now()}}
    if(auj<dsvDepuis(riskData()))return '';
    var V=keys.map(function(k){return c.V[k]}).filter(Boolean);if(!V.length)return '';
    var ko=V.filter(function(v){return v.e==='ko'})[0],ok=V.filter(function(v){return v.e==='ok'});
    if(ko)return '<em class="mt-dsc-tag ambre dsv-mt" data-tip="'+esc(ko.tip||'')+'">Pas tenue · '+esc(ko.txt)+'</em>';
    if(ok.length===V.length)return '<em class="mt-dsc-tag vert dsv-mt" data-tip="'+esc(ok[0].tip||'')+'">Vérifiée · '+esc(ok[0].txt)+'</em>';
  }catch(_){}
  return '';
}

/* ── Les réglages de « Configurer » : le nombre de trades par séance, d'après tes carnets ── */
// La répartition de tes séances par nombre de trades (une position = un trade), sur les comptes visés.
function dsvNbtStats(cible){
  var A=(getUserData()||{}).accounts||{},par={},n=0,tot=0,mx=0,somme=0;
  (cible||Object.keys(A)).forEach(function(k){
    var a=A[k];if(!a)return;var jours={};
    ['challenge','funded'].forEach(function(ph){
      var L=a[ph]&&a[ph].tv&&a[ph].tv.trades;if(!Array.isArray(L))return;
      L.forEach(function(t){
        if(!t||!t.date)return;var P=dsvParis(String(t.date),t.t0);if(!P||!P.d)return;
        var s=P.s;(jours[P.d]=jours[P.d]||[]).push({t:t,s:s,e:s+Math.max(0,Math.round(Number(t.sec)||0)),q:Math.abs(Number(t.qty)||0)});
      });
    });
    Object.keys(jours).forEach(function(j){
      var c=dsvPositions(jours[j].sort(function(x,y){return x.s-y.s})).length;if(!c)return;
      par[c]=(par[c]||0)+1;n++;somme+=c;if(c>mx)mx=c;
    });
  });
  var cl=Object.keys(par).map(Number).sort(function(a,b){return par[b]-par[a]||a-b});
  var tri=[];Object.keys(par).map(Number).sort(function(a,b){return a-b}).forEach(function(c){for(var i=0;i<par[c];i++)tri.push(c)});
  return {par:par,n:n,mx:mx,moy:n?somme/n:0,med:tri.length?tri[Math.floor((tri.length-1)/2)]:0,cl:cl};
}

/* ── Les branchements ── */
(function(){
  // Après chaque écriture d'un relevé (import CSV, synchro Tradovate) : la Discipline se relit.
  var oA=window.tvAppliquer;
  if(typeof oA==='function')window.tvAppliquer=async function(){
    var r=await oA.apply(this,arguments);
    clearTimeout(DSV.tApres);DSV.tApres=setTimeout(function(){try{dsvApres()}catch(_){}},60);
    return r;
  };
  // Une case cochée depuis le Mode Trading est celle du trader.
  var oM=window.mtCocher;
  if(typeof oM==='function')window.mtCocher=function(key){
    try{dsvMain(riskDay(todayISO()),Array.isArray(key)?key:[key])}catch(_){}
    return oM.apply(this,arguments);
  };
  // La case « Équation du risque », cochée en posant l'équation, se relit avec les trades (posée avant le premier ?).
  var oE=window.eqCocherDiscipline;
  if(typeof oE==='function')window.eqCocherDiscipline=function(){
    var r=oE.apply(this,arguments);
    clearTimeout(DSV.tApres);DSV.tApres=setTimeout(function(){try{dsvApres()}catch(_){}},60);
    return r;
  };
  // À l'arrivée : aujourd'hui et hier se lisent.
  var oX=window.enterApp;
  if(typeof oX==='function')window.enterApp=async function(){
    var r=await oX.apply(this,arguments);
    setTimeout(function(){try{dsvApres()}catch(_){}},1800);
    return r;
  };
})();
