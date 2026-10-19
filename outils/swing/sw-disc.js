/* ═══ MINOTOR — LA DISCIPLINE EN MODE SWING (outils/swing/sw-disc.js) ═══
   Demande de l'utilisateur (18 octobre 2026) : « finaliser toutes les sections pour le swing » ; le swing vit à la semaine.
   En mode Swing, la page Discipline (vue « risk », hôte #dsc) devient la semaine : renderRisk et dscRendre sont enveloppés
   (swd2Rendre) ; le mode Scalping ne voit rien de tout cela (sans jd-swing, l'ancienne page, telle quelle).
   - La semaine plutôt que le jour : « Cette semaine, as-tu tenu parole ? », ‹ › d'une semaine à l'autre (« Semaine du 12 au
     16 oct. », « Cette semaine »), le mot géant est la semaine (« S42 »). Les cases restent rangées jour par jour dans
     risk.days[iso].checks (rien ne change dans les données) : la page montre la semaine en grille — une ligne par règle,
     une colonne par jour de bourse (lundi → vendredi ; un samedi ou un dimanche seulement s'il a été coché), chaque case le
     rond plein des Rappels. Les règles de la semaine (« Plan de la semaine posé », « Revue du week-end faite ») n'ont qu'une
     case, rangée sur le lundi ; « Exposition du week-end choisie » n'en a qu'une, rangée sur le vendredi.
   - L'anneau de la semaine et le score (cases tenues / cases dues jusqu'à aujourd'hui) ; « Tout est respecté » coche ce qui
     reste de la semaine jusqu'à aujourd'hui ; le mot de la semaine (risk.days[dernier jour de bourse].motSemaine : pas la
     conclusion du soir, que le mode Scalping compte comme un bilan) ; l'historique en semaines (12 semaines).
   - Les règles montrées : celles du swing (mode:'swing') et celles sans mode, sauf les règles du jour qui n'ont de sens
     qu'en scalping (les fenêtres horaires d'un compte, « Trader uniquement de … à … », les sessions, « Équation du risque
     remplie ») et les règles des comptes du scalping : elles restent dans les données, repliées sous « N règles du
     scalping · elles se cochent en mode Scalping ». Une carte par compte du swing (jdCompteDuMode(k,'swing')).
   - Vérifié par Minotor : ce que disent les positions du carnet swing se coche tout seul (risk.days[iso].auto = {clé:true}),
     avec une marque « Vérifié » et sa bulle ; le trader peut toujours changer la case (risk.days[iso].man = {clé:true} :
     Minotor n'y touche plus). « Plan de la semaine posé » (data.swing.plans[semaine].posee), « Stop posé à l'entrée »,
     « Plan écrit avant d'entrer », « Risque par position limité » (le risque au stop de départ face à la part du drawdown
     restant que permet le plan de la semaine, swRisqueMax), « À plat selon les règles de ma firme » (swFirme, swFlatMs :
     une position gardée au-delà de l'heure de flat d'un compte qui ne l'autorise pas), « Exposition du week-end choisie »
     (le vendredi : chaque position gardée sur le week-end a son stop). Reconnues par leur libellé, sans accents ni casse.
     Le verdict d'un jour (risk.days[iso].verdict) n'est jamais écrit en mode Swing : celui du Scalping reste le sien.
   Au style d'Apple, comme la page du Scalping (ses classes dsc-*, son verre, ses couleurs) : le vert pour ce qui est tenu,
   le rouge pour ce qui ne l'a pas été, l'orange pour ce que Minotor voit autrement, l'or pour « Configurer ». */

var SWD2={lundi:null,vu:null,entree:false,scOuv:false,rr:false,vient:null,tNote:null};
var SWD2_JL=['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'];
var SWD2_JC=['L','M','M','J','V','S','D'];
var SWD2_SF={croix:'xmark'};
function swd2Actif(){return typeof jdMode==='function'&&jdMode()==='swing'}
function swd2E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function swd2SF(n,c){return typeof jdSF==='function'&&typeof JD_SF!=='undefined'&&JD_SF[n]?jdSF(n,c):''}
function swd2Ico(k){return typeof dscIco==='function'?dscIco(k):''}
function swd2Norm(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’‘`´]/g,"'").toLowerCase().replace(/\s+/g,' ').trim()}
function swd2Plur(n,s,p){return n+' '+(n>1?(p||s+'s'):s)}
function swd2Auj(){return typeof todayISO==='function'?todayISO():swAuj()}
function swd2Maj(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1)}
// « 12 oct. » ; le premier du mois : « 1er oct. »
function swd2Q(iso){var j=+iso.slice(8,10);return j===1?'1er':String(j)}
function swd2JourL(iso){return SW_JOURS_L[swWd(iso)]+' '+swd2Q(iso)+' '+SW_MOIS_L[+iso.slice(5,7)-1]}
// La semaine du lundi au vendredi : « du 12 au 16 oct. » (lg) et « 12 – 16 oct. » (ct).
function swd2Plage(lundi){
  var v=swPlus(lundi,4),m1=+lundi.slice(5,7),m2=+v.slice(5,7),y1=lundi.slice(0,4),y2=v.slice(0,4),an=y2!==swd2Auj().slice(0,4)?' '+y2:'';
  if(m1===m2)return {lg:'du '+swd2Q(lundi)+' au '+swd2Q(v)+' '+SW_MOIS[m2-1]+an,ct:swd2Q(lundi)+' – '+swd2Q(v)+' '+SW_MOIS[m2-1]};
  return {lg:'du '+swd2Q(lundi)+' '+SW_MOIS[m1-1]+(y1!==y2?' '+y1:'')+' au '+swd2Q(v)+' '+SW_MOIS[m2-1]+an,ct:swd2Q(lundi)+' '+SW_MOIS[m1-1]+' – '+swd2Q(v)+' '+SW_MOIS[m2-1]};
}
function swd2PosNom(p){var I=swInst(p);return I.court+' '+(p.sens==='short'?'short':'long')}
function swd2Liste(L){L=L.filter(function(x,i,a){return a.indexOf(x)===i});return L.length<=1?L.join(''):L.slice(0,-1).join(', ')+' et '+L[L.length-1]}

/* ══════════ 1. Les règles : celles du swing, celles du scalping, celles que Minotor vérifie ══════════ */
// Reconnues par leur libellé (sans accents ni casse). hebdo : la case unique de la semaine, rangée sur ce jour-là.
var SWD2_REC=[
  {id:'plan',re:/plan de la semaine/,hebdo:'lundi',verif:true},
  {id:'revue',re:/revue du week-?end/,hebdo:'lundi'},
  {id:'we',re:/exposition du week-?end/,hebdo:'vendredi',verif:true},
  {id:'stop',re:/stop pose a l'?entree/,verif:true},
  {id:'these',re:/plan ecrit avant d'?entrer/,verif:true},
  {id:'risque',re:/risque par position/,verif:true},
  {id:'flat',re:/a plat selon les regles/,verif:true}
];
function swd2Rec(label){var n=swd2Norm(label);for(var i=0;i<SWD2_REC.length;i++)if(SWD2_REC[i].re.test(n))return SWD2_REC[i];return null}
// Les règles qui n'ont de sens qu'en scalping : les fenêtres horaires (d'un compte, ou « Trader uniquement … »), l'équation.
var SWD2_SCALP=[/^equation du risque/,/^trader uniquement (en session|de \d)/];
function swd2EstScalp(x,ix){
  if(x.group==='Horaires')return true;
  var r=x.regle&&ix[x.regle];
  if(r&&r.mode==='scalping')return true;
  if(r&&r.mode==='swing')return false;
  var n=swd2Norm(x.label);
  return SWD2_SCALP.some(function(re){return re.test(n)});
}
function swd2Index(){var ix={};try{(dscRegles()||[]).forEach(function(r){if(r&&r.id)ix[r.id]=r})}catch(_){}return ix}
// Aucune règle du swing (ni règle commune, ni taille d'un compte du swing) : la page montre comment commencer.
function swd2Aucune(){
  var ix=swd2Index(), R=riskData(), d=getUserData()||{};
  var regle=Object.keys(ix).some(function(id){var r=ix[id];if(!String(r.label||'').trim())return false;
    if(swd2EstScalp({label:r.label,regle:r.id,group:'Règles'},ix))return false;
    var cps=(r.accounts||[]).filter(function(k){return (d.accounts||{})[k]});
    return !cps.length||cps.some(function(k){return jdCompteDuMode(k,'swing',d)})});
  if(regle)return false;
  return !Object.keys(R.comptes||{}).some(function(k){var F=R.comptes[k];return (d.accounts||{})[k]&&jdCompteDuMode(k,'swing',d)&&(Number(F&&F.clip)>0||Object.keys((F&&F.parJour)||{}).some(function(j){return Number(F.parJour[j].clip)>0}))});
}

/* ══════════ 2. Ce que Minotor vérifie dans les positions ══════════
   Chaque vérification rend {e:'ok'|'ko', txt} (txt : pourquoi, en une phrase), ou null quand il n'y a rien à vérifier. */
// Les positions ouvertes ce jour-là (leur date d'entrée), d'un compte ou de tous.
function swd2Entrees(iso,k){
  return swS().positions.filter(function(p){return p&&String(p.date||'').slice(0,10)===iso&&(!k||(p.comptes||[]).indexOf(k)>=0)});
}
// Le stop était-il posé dès l'entrée ? Le stop de départ (stop0), sauf quand l'historique du stop dit qu'il est venu plus
// tard que la position (plus de 5 minutes après sa création).
function swd2StopEntree(p){
  var s0=swNum(+p.stop0)?+p.stop0:null, st=swNum(+p.stop)?+p.stop:null, H=Array.isArray(p.stops)?p.stops:[];
  if(s0==null&&st==null)return false;
  if(H.length&&swNum(+p.cree)){
    var m=/^(\d{4}-\d{2}-\d{2})\s+(\d{1,2}):(\d{2})/.exec(String(H[0]&&H[0].t||''));
    if(m&&swTzMs(m[1],(+m[2])*60+(+m[3]),'Europe/Paris')-(+p.cree)>5*60000)return false;
  }
  return true;
}
function swd2VStop(iso,k){
  var L=swd2Entrees(iso,k);if(!L.length)return null;
  var sans=L.filter(function(p){return !swd2StopEntree(p)});
  if(sans.length)return {e:'ko',txt:'sans stop à l’entrée : '+swd2Liste(sans.map(swd2PosNom))};
  return {e:'ok',txt:L.length>1?'chaque position ouverte ce jour-là avait son stop dès l’entrée ('+swd2Liste(L.map(swd2PosNom))+')':'ta position '+swd2PosNom(L[0])+' avait son stop dès l’entrée'};
}
function swd2VThese(iso,k){
  var L=swd2Entrees(iso,k);if(!L.length)return null;
  var manque=L.filter(function(p){return !String(p.these||'').trim()||!String(p.invalid||'').trim()});
  if(manque.length)return {e:'ko',txt:'sans thèse ou sans invalidation écrite : '+swd2Liste(manque.map(swd2PosNom))};
  return {e:'ok',txt:L.length>1?'la thèse et l’invalidation écrites pour chaque position ouverte ce jour-là':'la thèse et l’invalidation de '+swd2PosNom(L[0])+' écrites'};
}
// Le drawdown restant d'un compte à l'ouverture d'un jour (ses séances et ses payouts d'avant ce jour-là).
function swd2Room(a,iso){
  if(!a)return null;
  var ph=(a.phase||'challenge')==='funded'?'funded':'challenge', pd=a[ph]||{days:[]}, c=Object.assign({},a);
  c[ph]=Object.assign({},pd,{days:(pd.days||[]).filter(function(x){return String(x&&x.date||'').slice(0,10)<iso}),
    retraits:(Array.isArray(pd.retraits)?pd.retraits:[]).filter(function(r){return String(r&&r.date||'').slice(0,10)<iso})});
  try{return typeof ddEtat==='function'?ddEtat(c,ph):null}catch(_){return null}
}
// La part du drawdown restant que permet le plan de la semaine (swRisqueMax : 20 % par défaut, la moitié en prudence, rien
// au stop) ; sans plan posé, la part de base.
function swd2PartPlan(iso){
  var P=swS().plans[swCleSem(iso)]||null, feu=P&&P.posee&&P.feu?P.feu:null;
  return {feu:feu,pct:swRisqueMax(feu||'vert')};
}
function swd2VRisque(iso,k){
  var d=getUserData()||{}, A=d.accounts||{}, L=swd2Entrees(iso,k), part=swd2PartPlan(iso), me=[], ko=[];
  L.forEach(function(p){
    (p.comptes||[]).forEach(function(c){
      if(k&&c!==k)return;var a=A[c];if(!a)return;
      var E=swd2Room(a,iso);if(!E||!(E.room>0))return;
      var s0=swNum(+p.stop0)?+p.stop0:swNum(+p.stop)?+p.stop:null;
      var r=s0==null?Infinity:Math.max(0,(+p.entree-s0)*swDir(p)*swInst(p).pv*(+p.qty||1)), max=E.room*part.pct/100;
      var x={p:p,c:c,r:r,max:max};me.push(x);if(r>max+.005)ko.push(x);
    });
  });
  if(!me.length)return null;
  var regle=part.feu==='rouge'?'ton plan de la semaine disait « aucune nouvelle position »'
    :(part.feu?'les '+part.pct+' % du drawdown restant que permet ton plan ('+SW_FEUX[part.feu].l.toLowerCase()+')':'les '+part.pct+' % du drawdown restant (sans plan posé, la part de base)');
  if(ko.length)return {e:'ko',txt:ko.slice(0,3).map(function(x){return swd2PosNom(x.p)+' sur '+swNom(x.c)+' : '+(x.r===Infinity?'sans stop':swUsd(x.r)+' au stop')+(part.feu==='rouge'?'':', au plus '+swUsd(x.max))}).join(' ; ')+' — '+regle};
  return {e:'ok',txt:'le risque au stop de chaque position ouverte ce jour-là tient dans '+regle+' ('+me.slice(0,2).map(function(x){return swd2PosNom(x.p)+' : '+swUsd(x.r)+' sur '+swNom(x.c)}).join(' ; ')+')'};
}
function swd2FinMs(p){
  var f=p.ferme;if(!f)return null;var iso=String(f.date||'').slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))return null;
  var m=/^(\d{1,2}):(\d{2})/.exec(String(f.heure||''));return swTzMs(iso,m?(+m[1])*60+(+m[2]):17*60,'Europe/Paris');
}
// À plat selon les règles de la firme : les positions sur un compte qui demande d'être à plat chaque soir (et qui ne l'autorise
// pas), vivantes ce jour-là ; tenue si aucune n'a passé l'heure de flat du jour. Le soir pas encore venu : rien à dire. La
// nuit d'un compte est celle de sa formule (swNuitDe) : la nuit et le week-end, rien à vérifier ; la nuit seule, le vendredi.
function swd2VFlat(iso,k){
  var w=swWd(iso);if(w===0||w===6)return null;
  var d=getUserData()||{}, A=d.accounts||{}, S=swS(d), now=Date.now(), debut=swTzMs(iso,0,'Europe/Paris'), vus=[], hors=[];
  S.positions.forEach(function(p){
    var ouv=swOuvMs(p);if(ouv==null)return;
    (p.comptes||[]).forEach(function(c){
      if(k&&c!==k)return;var a=A[c];if(!a||S.overnight[c])return;
      var N=swNuitDe(a),F=N.F,fl=N.flat;if(!F||!fl)return;
      var flat=swFlatMs(F,swNyMs(iso,12*60),N.sw);if(!flat)return;
      var fin=swd2FinMs(p);
      if(ouv>=flat||fin!=null&&fin<=debut)return;
      vus.push({p:p,c:c,F:F,fl:fl,flat:flat});
      if(flat<=now&&(fin==null||fin>flat))hors.push({p:p,c:c,F:F,fl:fl});
    });
  });
  if(!vus.length)return null;
  if(hors.length)return {e:'ko',txt:hors.slice(0,3).map(function(x){return swd2PosNom(x.p)+' gardée la nuit sur '+swNom(x.c)+' ('+(x.F.nom||'sa firme')+' demande d’être à plat à '+x.fl+')'}).join(' ; ')};
  if(vus.some(function(x){return x.flat>now}))return null;
  return {e:'ok',txt:'à plat à l’heure de la firme sur chaque compte qui le demande'};
}
// L'exposition du week-end (le vendredi) : les positions gardées sur le week-end ont chacune leur stop.
function swd2VWe(ven,k){
  var L=swS().positions.filter(function(p){
    if(!p||String(p.date||'').slice(0,10)>ven)return false;
    if(p.ferme&&String(p.ferme.date||'').slice(0,10)<=ven)return false;
    return !k||(p.comptes||[]).indexOf(k)>=0;
  });
  if(!L.length)return null;
  var sans=L.filter(function(p){return !swNum(+p.stop)});
  if(sans.length)return {e:'ko',txt:'gardée sur le week-end sans stop : '+swd2Liste(sans.map(swd2PosNom))};
  return {e:'ok',txt:(L.length>1?'chaque position gardée sur le week-end a son stop (':'ta position gardée sur le week-end a son stop (')+swd2Liste(L.map(swd2PosNom))+')'};
}
function swd2VPlan(lundi,dim,auj){
  var P=swS().plans[swCleSem(lundi)]||null;
  if(P&&P.posee)return {e:'ok',txt:'ton plan de la semaine est posé'+(P.feu&&SW_FEUX[P.feu]?' ('+SW_FEUX[P.feu].l.toLowerCase()+')':'')};
  if(dim<auj)return {e:'ko',txt:'aucun plan posé cette semaine-là'};
  return null;
}
function swd2Verif(r,iso,W){
  var rec=r.rec;if(!rec||!rec.verif)return null;
  try{
    if(rec.id==='plan')return swd2VPlan(W.lundi,W.dim,W.auj);
    if(rec.id==='we')return swd2VWe(iso,r.compte);
    if(rec.id==='stop')return swd2VStop(iso,r.compte);
    if(rec.id==='these')return swd2VThese(iso,r.compte);
    if(rec.id==='risque')return swd2VRisque(iso,r.compte);
    if(rec.id==='flat')return swd2VFlat(iso,r.compte);
  }catch(e){console.warn('discipline swing :',e)}
  return null;
}

/* ══════════ 3. La semaine : ses règles, ses colonnes, ses cases ══════════ */
function swd2Semaine(lundi,o){
  o=o||{};
  var d=getUserData()||{}, R=riskData(), auj=swd2Auj(), ix=swd2Index(), po=null;
  try{po=typeof swcPortes==='function'?swcPortes(d):null}catch(_){po=null}
  var jours=[];for(var i=0;i<7;i++)jours.push(swPlus(lundi,i));
  var ven=jours[4], dernier=ven, g=0;
  while(g<4&&!swOuvre(dernier)){dernier=swPlus(dernier,-1);g++}
  if(!swOuvre(dernier))dernier=ven;
  var W={lundi:lundi,ven:ven,dernier:dernier,dim:jours[6],jours:jours,auj:auj,num:swSemaine(lundi).n,cle:swCleSem(lundi),
    futur:lundi>auj,courante:lundi<=auj&&auj<=jours[6],passee:jours[6]<auj,rows:[],scal:[],cases:[]};
  var jour=function(iso){return R.days[iso]||{}};
  var rows={}, ordre=[], scal={}, scalO=[];
  jours.forEach(function(iso){
    var L;try{L=riskItems(iso)}catch(_){L=[]}
    L.forEach(function(x){
      var horsSw=!!x.compte&&typeof jdCompteDuMode==='function'&&!jdCompteDuMode(x.compte,'swing',d,po||undefined);
      if(horsSw||swd2EstScalp(x,ix)){
        var ks=x.regle?'r:'+x.regle+'@'+(x.compte||''):x.key;
        if(!scal[ks]){scal[ks]={label:x.label,desc:x.group==='Horaires'?x.desc:String(x.desc||''),compte:x.compte||''};scalO.push(ks)}
        return;
      }
      var r=rows[x.key];
      if(!r){r=rows[x.key]={key:x.key,label:x.label,desc:String(x.desc||''),compte:x.compte||'',regle:x.regle||'',group:x.group,
        rec:x.regle?swd2Rec(x.label):null,jours:{}};ordre.push(x.key)}
      r.jours[iso]=1;
    });
  });
  W.scal=scalO.map(function(k){return scal[k]});
  // Les colonnes : lundi → vendredi ; le samedi ou le dimanche seulement s'il a été coché.
  var cols=jours.slice(0,5);
  [5,6].forEach(function(i){var iso=jours[i],ch=jour(iso).checks||{};
    if(ordre.some(function(k){var r=rows[k];return r.jours[iso]&&!(r.rec&&r.rec.hebdo)&&ch[k]}))cols.push(iso)});
  W.cols=cols;
  // L'ordre d'une carte : les règles de la semaine d'abord.
  var poids=function(r){return r.rec&&r.rec.hebdo==='lundi'?0:r.rec&&r.rec.hebdo==='vendredi'?1:2};
  ordre.sort(function(a,b){return poids(rows[a])-poids(rows[b])});
  ordre.forEach(function(k,ri){
    var r=rows[k], heb=r.rec&&r.rec.hebdo;r.i=ri;r.cases=[];
    var cas=function(iso,hebdo){
      var D=jour(iso), c={r:r,key:k,iso:iso,hebdo:hebdo,due:iso<=auj,
        stock:!!(D.checks||{})[k],auto:!!(D.auto||{})[k],man:!!(D.man||{})[k]};
      if(hebdo){
        c.on=jours.some(function(j){return !!(jour(j).checks||{})[k]});
        c.onMan=jours.some(function(j){var X=jour(j);return !!(X.checks||{})[k]&&!(X.auto||{})[k]});
        c.man=c.man||jours.some(function(j){return !!(jour(j).man||{})[k]});
      }else{c.on=c.stock;c.onMan=c.stock&&!c.auto}
      if(o.verif&&c.due&&r.rec&&r.rec.verif)c.v=swd2Verif(r,iso,W);
      c.id=k+'|'+iso;
      return c;
    };
    if(heb)r.cases.push(cas(heb==='vendredi'?ven:lundi,true));
    else cols.forEach(function(iso){if(r.jours[iso])r.cases.push(cas(iso,false))});
    W.rows.push(r);W.cases=W.cases.concat(r.cases);
  });
  W.mot=String(jour(dernier).motSemaine||'');
  var dues=W.cases.filter(function(c){return c.due});
  W.due=dues.length;W.done=dues.filter(function(c){return c.on}).length;W.avenir=W.cases.length-W.due;
  W.pct=W.due?Math.round(W.done/W.due*100):0;
  // Un bilan : une case touchée par le trader (cochée à la main, ou décochée après Minotor), ou le mot de la semaine écrit.
  W.tenue=W.cases.some(function(c){return c.onMan||c.man})||!!W.mot.trim();
  W.parfait=W.due>0&&W.done===W.due;
  W.mode=W.futur?'futur':W.courante?'cours':W.tenue?'passe':'sans';
  W.e=W.futur?'futur':!W.tenue||!W.due?'vide':W.parfait?'ok':W.courante?'cours':W.pct>=60?'mi':'ko';
  W.v=W.tenue&&W.due?(W.parfait?'ok':W.pct>=60?'partial':'ko'):'';
  W.nVerif=W.cases.filter(function(c){return c.v}).length;
  return W;
}
// L'état d'une case, qui donne sa couleur : tenue (vert), pas tenue (rouge : une semaine passée qui a son bilan), à cocher,
// à venir.
function swd2Etat(c,W){return c.on?'on':!c.due?'futur':W.mode==='passe'?'ko':''}

/* Minotor coche ce que les positions disent (et le décoche quand elles ne le disent plus), sans toucher à une case que le
   trader a changée lui-même. Renvoie vrai si quelque chose a changé. */
function swd2Synchro(W){
  var R=riskData(), ch=false;
  W.cases.forEach(function(c){
    if(!c.v||!c.due||c.man)return;
    var D=R.days[c.iso];
    // Cochée par Minotor puis décochée ailleurs (en mode Scalping, par exemple) : c'est le choix du trader.
    if(c.auto&&!c.stock){D.man=D.man||{};D.man[c.key]=true;delete D.auto[c.key];ch=true;return}
    if(c.v.e==='ok'&&!c.on){
      D=riskDay(c.iso);D.checks=D.checks||{};D.checks[c.key]=true;D.auto=D.auto||{};D.auto[c.key]=true;ch=true;
    }else if(c.v.e!=='ok'&&c.auto&&c.stock){delete D.checks[c.key];delete D.auto[c.key];ch=true}
  });
  return ch;
}
function swd2SauverMuet(){
  var d=typeof getUserData==='function'?getUserData():null;if(!d)return;
  window.jdSauverMuet=1;try{saveUserData(d)}catch(e){console.error('discipline swing :',e)}finally{window.jdSauverMuet=0}
}

/* ══════════ 4. L'historique : les 12 dernières semaines ══════════ */
function swd2Histo(){
  var cur=swLundi(swd2Auj()), H=[];
  for(var i=11;i>=0;i--){var W=swd2Semaine(swPlus(cur,-7*i));H.push(W)}
  return H;
}
// Les semaines parfaites d'affilée (la plus récente d'abord) : une semaine sans bilan ne casse pas la série ; la semaine en
// cours n'y entre que parfaite.
function swd2Serie(H){
  var n=0;
  for(var i=H.length-1;i>=0;i--){var W=H[i];
    if(W.e==='vide'||W.e==='futur')continue;
    if(W.e==='ok')n++;else if(W.courante)continue;else break}
  return n;
}
function swd2Stats(H){
  var B=H.filter(function(W){return W.e!=='vide'&&W.e!=='futur'}), regles={};
  B.forEach(function(W){W.cases.forEach(function(c){if(!c.due)return;
    var cle=c.r.regle?'r:'+swd2Norm(c.r.label):c.key.split(':')[0];
    var o=regles[cle]=regles[cle]||{label:c.r.regle?c.r.label:'Contrats maximum',ok:0,n:0};
    o.n++;if(c.on)o.ok++})});
  var l=Object.keys(regles).map(function(k){var o=regles[k];o.pct=Math.round(o.ok/o.n*100);return o});
  l.sort(function(a,b){return a.pct-b.pct||b.n-a.n});
  return {n:B.length,moy:B.length?Math.round(B.reduce(function(s,W){return s+W.pct},0)/B.length):null,
    parfaits:B.filter(function(W){return W.e==='ok'}).length,regles:l};
}

/* ══════════ 5. La page ══════════ */
function swd2Rendre(){
  var h=document.getElementById('dsc');if(!h)return;
  var auj=swd2Auj(), cur=swLundi(auj), lun=SWD2.lundi||cur;SWD2.lundi=lun;
  // Minotor vérifie d'abord ce que disent les positions (la semaine affichée et celle en cours).
  var ch=false;
  [lun,cur].filter(function(x,i,a){return a.indexOf(x)===i&&x<=auj}).forEach(function(l){if(swd2Synchro(swd2Semaine(l,{verif:true})))ch=true});
  if(ch)swd2SauverMuet();
  var W=swd2Semaine(lun,{verif:true}), H=swd2Histo(), st=swd2Stats(H);
  var O={W:W,H:H,st:st,serie:swd2Serie(H),aucune:swd2Aucune(),cartes:swd2Cartes(W)};
  O.ton=!W.due||W.futur?'nul':W.parfait?'ok':W.courante?'nul':W.v==='partial'?'mi':W.v==='ko'?'ko':'nul';
  var dir=SWD2.vu&&SWD2.vu!==lun?(lun>SWD2.vu?1:-1):0, deja=h.classList.contains('swd2')&&!!h.firstChild;
  var avant=!dir&&SWD2.vu===lun&&deja?dscAvant(h):null;
  var entree=DSC.entree||SWD2.entree||!deja, arrivee=entree||!!dir;DSC.entree=false;SWD2.entree=false;SWD2.vu=lun;
  if(arrivee)DSC.vus={};
  var foc=swd2FocusAvant(h);
  h.classList.add('swd2');
  h.innerHTML=swd2TeteHTML(W,O)+swd2SalleHTML(W,O)
    +(W.rows.length?swd2ListeHTML(W,O):O.aucune?swd2PremiersPasHTML():'')
    +swd2ScalpHTML(W)
    +(W.rows.length&&!W.futur?swd2MotHTML(W):'')
    +'<section class="dsc-bas">'+swd2SemainesHTML(O)+swd2RrHTML(O)+'</section>';
  swd2Lier(h);
  if(typeof dscRv==='function')dscRv(h);
  if(arrivee&&!dscCalme())dscAnimer(h,entree?0:dir);
  else{dscFinAnim(h);if(avant&&!dscCalme())dscTween(h,avant)}
  swd2Vient(h);
  swd2FocusApres(h,foc);
  swd2MajNav(W);
}
function swd2MajNav(W){
  var nb=document.getElementById('nav-risk');if(!nb)return;
  try{W=W&&W.courante?W:swd2Semaine(swLundi(swd2Auj()))}catch(_){return}
  nb.textContent=W.due?W.done+'/'+W.due:'—';
}
function swd2Decaler(n){SWD2.lundi=swPlus(SWD2.lundi||swLundi(swd2Auj()),7*n);swd2Rendre()}
function swd2Aller(lundi){SWD2.lundi=lundi||swLundi(swd2Auj());if(typeof currentView!=='undefined'&&currentView==='risk')swd2Rendre();else switchView('risk')}

/* ── L'en-tête : la semaine (‹ ›, « Cette semaine ») et « Configurer » ── */
function swd2TeteHTML(W,O){
  var P=swd2Plage(W.lundi);
  return '<header class="dsc-tete">'
    +'<div class="dsc-tete-t"><span class="dsc-sur">Ma semaine</span><h1 data-tip="Tes engagements de swing, tenus semaine après semaine : coche ce que tu as respecté, Minotor vérifie ce que disent tes positions.">Discipline</h1>'
      +'<p class="dsc-sr">Tes engagements de swing, tenus semaine après semaine : coche ce que tu as respecté, Minotor vérifie ce que disent tes positions.</p></div>'
    +'<div class="dsc-tete-a">'
      +'<div class="dsc-nav" role="group" aria-label="La semaine du bilan">'
        +'<button type="button" class="dsc-nb" onclick="swd2Decaler(-1)" aria-label="Semaine précédente" data-tip="Semaine précédente">'+swd2Ico('gauche')+'</button>'
        +'<time datetime="'+W.lundi+'"><span class="lg">Semaine '+swd2E(P.lg)+'</span><span class="ct">'+swd2E(P.ct)+'</span></time>'
        +'<button type="button" class="dsc-nb" onclick="swd2Decaler(1)" aria-label="Semaine suivante" data-tip="Semaine suivante">'+swd2Ico('droite')+'</button></div>'
      +'<button type="button" class="dsc-auj'+(W.courante?' on':'')+'" aria-pressed="'+W.courante+'" onclick="swd2Aller()">Cette semaine</button>'
      +'<button type="button" class="dsc-btn'+(O.aucune?'':' dore')+'" id="dsc-cfg-b" onclick="dscCfgOuvrir()">'+swd2Ico('reglage')+'Configurer</button>'
    +'</div></header>';
}

/* ── Le pupitre : la question, le score, l'anneau de la semaine, les 12 semaines, cinq instruments ── */
function swd2SalleHTML(W,O){
  var P=swd2Plage(W.lundi), proch=W.lundi===swPlus(swLundi(W.auj),7), rien=!W.cases.length&&!O.aucune;
  var titre=O.aucune?'Ta discipline de la semaine commence ici.'
    :rien?(W.futur?'Rien à tenir cette semaine-là.':'Rien à cocher cette semaine.')
    :W.futur?'Ce qui t’attend '+(proch?'la semaine prochaine':'la semaine '+P.lg)
    :W.courante?(W.parfait?'Semaine parfaite. Tu as tenu parole.':'Cette semaine, as-tu tenu parole ?')
    :'Le bilan de la semaine '+P.lg;
  var lab=O.aucune?'Ta semaine de swing':W.mode==='cours'?'En direct · le bilan de la semaine':W.mode==='futur'?'À venir · à cocher la semaine venue'
    :W.mode==='passe'?'Le bilan enregistré':'Pas de bilan cette semaine-là';
  var sc;
  if(O.aucune)sc='<p class="dsc-s-p">Écris ce que tu t’engages à respecter sur tes positions — pour tous tes comptes ou compte par compte. Chaque semaine, tu coches ce que tu as tenu ; Minotor vérifie ce que disent tes positions.</p>';
  else if(rien)sc='<p class="dsc-s-p">Aucune de tes règles du swing ne vaut cette semaine-là. Ajoutes-en une.</p>';
  else if(W.futur)sc='<div class="dsc-sc"><b data-v="'+W.cases.length+'">'+W.cases.length+'</b><em>'+(W.cases.length>1?'cases à tenir':'case à tenir')+'</em></div>';
  else sc='<div class="dsc-sc"><b data-v="'+W.done+'" data-avant="sc" data-val="'+W.done+'">'+W.done+'</b><span>/ '+W.due+'</span><em>'+(W.done>1?'engagements tenus':'engagement tenu')
    +(W.avenir&&!W.passee?' · '+W.avenir+' à venir':'')+'</em></div>';
  var act='';
  if(O.aucune)act='<button type="button" class="dsc-btn dore" onclick="dscCfgOuvrir()">'+swd2Ico('reglage')+'Configurer mes règles</button>'
    +'<button type="button" class="dsc-btn" onclick="dscCfgOuvrir(\'tous\',null,\'biblio\')">'+swd2Ico('livre')+'Partir des règles toutes prêtes</button>';
  else if(rien)act='<button type="button" class="dsc-btn" onclick="dscCfgOuvrir()">'+swd2Ico('plus')+'Ajouter une règle</button>';
  else if(!W.futur&&W.due&&!W.parfait)act='<button type="button" class="dsc-btn" id="swd2-tout" onclick="swd2Tout()">'+swd2Ico('faire')+'Tout est respecté</button>';
  else if(!W.futur&&W.due)act='<span class="dsc-bravo ap-badge ap-t-pos">Toutes tes règles sont tenues</span>';
  var pill=!W.cases.length?'':W.futur?'<em class="dsc-v ap-badge nul">À venir</em>'
    :W.v?'<em class="dsc-v ap-badge '+W.v+' ap-t-'+({ok:'pos',partial:'ora',ko:'neg'}[W.v])+'">'+({ok:'Respecté',partial:'Partiel',ko:'Non respecté'}[W.v])+'</em>'
    :'<em class="dsc-v ap-badge nul">'+(W.mode==='cours'?'Bilan à faire<span class="swd2-pl"> cette semaine</span>':'Pas de bilan')+'</em>';
  return '<section class="dsc-salle swd2-salle t-'+O.ton+' m-'+W.mode+(O.aucune?' vide':'')+'" id="dsc-salle" data-carre data-avant="ton" data-val="'+O.ton+'">'
    +'<i class="dsc-s-mot" aria-hidden="true">S'+W.num+'</i>'
    +'<div class="dsc-s-haut">'
      +'<div class="dsc-s-g"><div class="dsc-lab dsc-sr"><span>'+lab+'</span></div><h2 class="dsc-titre" id="swd2-titre">'+swd2E(titre)+'</h2>'+sc
        +(W.cases.length?'<p class="dsc-sous dsc-sr">'+swd2E(swd2Plur(W.rows.length,'règle')+' · '+swd2Plur(W.cases.length,'case')+' cette semaine')+'</p>':'')
        +(act?'<div class="dsc-act">'+act+'</div>':'')+'</div>'
      +'<div class="dsc-s-c">'+swd2CadranHTML(W,O)+pill+'</div>'
      +swd2FriseHTML(O.H,W)
    +'</div>'+swd2KsHTML(W,O)+'</section>';
}
/* L'anneau de la semaine : une case par case de la semaine (la grille, carte après carte), de midi dans le sens des
   aiguilles — tenue en vert, pas tenue (une semaine passée qui a son bilan) en rouge, à cocher en gris, à venir plus sombre.
   La géométrie de l'anneau du jour (dscCasesHTML), une couleur par case. */
function swd2CasesHTML(L,W,ep,gap,tips){
  var N=L.length, r=50-ep/2;
  if(!N)return '<circle class="sg vide" cx="50" cy="50" r="'+r+'" stroke-width="'+ep+'"/>';
  var C,per,d,rond=true;
  for(;;){r=50-ep/2;C=2*Math.PI*r;per=C/N;d=per-gap-ep;if(N===1||d>=ep*.4||ep<=5)break;ep=Math.max(5,ep-.5)}
  if(N>1&&d<ep*.4){rond=false;gap=Math.min(gap,per*.3);d=per-gap}
  var k=100/C;
  return L.map(function(c,i){
    var e=swd2Etat(c,W), cls='sg'+(e==='on'?' on':e==='ko'?' ko':e==='futur'?' futur':'')+(rond?'':' droit');
    var tip=tips?' data-tip="'+swd2E(c.r.label+(c.r.compte?' · '+swNom(c.r.compte):'')+' — '+(c.hebdo?'cette semaine':swd2JourL(c.iso))+' — '+(e==='on'?'tenue':e==='ko'?'pas tenue':e==='futur'?'à venir':'à cocher'))+'"':'';
    var trait=N===1?' pathLength="100" stroke-dasharray="100 0"'
      :' pathLength="100" stroke-dasharray="'+(d*k).toFixed(3)+' 100" stroke-dashoffset="'+(-(i*per+gap/2+(rond?ep/2:0))*k).toFixed(3)+'"';
    return '<circle class="'+cls+'" cx="50" cy="50" r="'+r.toFixed(2)+'" stroke-width="'+ep.toFixed(2)+'"'+trait+' data-c="'+swd2E(c.id)+'"'+tip+' style="--k:'+i+'"/>';
  }).join('');
}
function swd2Ordre(O){var L=[];O.cartes.forEach(function(c){c.rows.forEach(function(r){L=L.concat(r.cases)})});return L}
function swd2CadranHTML(W,O){
  var s='<svg class="dsc-cad-s" viewBox="0 0 100 100" aria-hidden="true" focusable="false">'+swd2CasesHTML(swd2Ordre(O),W,11,3.4,true)+'</svg>';
  var centre=!W.cases.length?'<b>—</b><span>'+(O.aucune?'à configurer':'rien cette semaine')+'</span>'
    :W.futur?'<b>'+W.cases.length+'</b><span>'+(W.cases.length>1?'cases à tenir':'case à tenir')+'</span>'
    :'<b><span data-v="'+W.pct+'" data-avant="pc" data-val="'+W.pct+'">'+W.pct+'</span><i>%</i></b><span>de parole tenue</span>';
  return '<div class="dsc-cad">'+s+'<div class="dsc-cad-c">'+centre+'</div></div>';
}
/* À droite du pupitre : les 12 dernières semaines — la courbe de la part tenue de chaque bilan, et une barre pleine par
   semaine (parfaite en vert, partielle en orange, non tenue en rouge, sans bilan : un petit trait gris). Un survol allume la
   même semaine sur la courbe, les barres et les tuiles du bas ; un clic l'ouvre. */
function swd2FriseHTML(H,W){
  var n=H.length, pts=[];H.forEach(function(x,i){if(x.e!=='vide'&&x.e!=='futur')pts.push({i:i,x:x})});
  var X=function(i){return (i+.5)/n*600}, Y=function(p){return 10+(100-p)/100*118};
  var moy=pts.length?Math.round(pts.reduce(function(a,q){return a+q.x.pct},0)/pts.length):null;
  var meta=pts.length?swd2Plur(pts.length,'bilan')+' · '+moy+' % en moyenne':'aucun bilan pour l’instant';
  var tete='<div class="dsc-lab" data-tip="'+swd2E(swd2Maj(meta))+'"><span>Tes 12 dernières semaines</span><em class="dsc-sr">'+meta+'</em></div>';
  var courbe;
  if(pts.length>=2){
    var lig=pts.map(function(q,j){return (j?'L':'M')+X(q.i).toFixed(1)+' '+Y(q.x.pct).toFixed(1)}).join(' ');
    var pt=function(q,cls){return '<path class="'+cls+'" d="M'+X(q.i).toFixed(1)+' '+Y(q.x.pct).toFixed(1)+'h0" data-lundi="'+q.x.lundi+'" style="--q:'+pts.indexOf(q)+'"/>'};
    courbe='<div class="dsc-cb swd2-cb"><svg viewBox="0 0 600 138" preserveAspectRatio="none" aria-hidden="true">'
      +'<line class="cent" x1="0" x2="600" y1="10" y2="10"/><line class="z" x1="0" x2="600" y1="128" y2="128"/>'
      +'<path class="ligne" d="'+lig+'" pathLength="1"/>'
      +pts.map(function(q){return pt(q,'pt-f')}).join('')
      +pts.map(function(q){var x=q.x;return pt(q,'pt '+x.e+(x.lundi===W.lundi?' sel':''))}).join('')+'</svg>'
      +'<span class="dsc-cb-g" aria-hidden="true">100 %</span><i class="dsc-cb-x" aria-hidden="true"></i><span class="dsc-cb-tip" aria-hidden="true"></span>'
      +pts.map(function(q,j){var x=q.x;return '<i class="dsc-cb-pt '+x.e+'" data-lundi="'+x.lundi+'" style="left:'+(X(q.i)/6).toFixed(2)+'%;top:'+(Y(x.pct)/1.38).toFixed(2)+'%;--q:'+j+'"></i>'}).join('')
    +'</div>';
  }else courbe='<div class="dsc-cb vide"><span>'+(pts.length?'Encore une semaine, et ta courbe se dessine.':'Tes bilans de la semaine dessineront ici ta courbe.')+'</span></div>';
  var code='<div class="dsc-code swd2-code" aria-hidden="true">'+H.map(function(x,i){
    var hh=x.e==='vide'||x.e==='futur'?0:Math.max(6,x.pct);
    return '<i class="'+x.e+(x.lundi===W.lundi?' sel':'')+'" data-lundi="'+x.lundi+'" style="--q:'+i+'"><b'+(hh?' style="height:'+hh+'%"':'')
      +(x.courante&&hh?' data-avant="bar" data-val="'+hh+'"':'')+'></b></i>'}).join('')+'</div>';
  var pied='<div class="dsc-axe"><span>S'+H[0].num+'</span>'+swd2LegendeHTML()+'<span>S'+H[H.length-1].num+'</span></div>';
  return '<div class="dsc-s-d">'+tete+courbe+code+pied+'</div>';
}
function swd2LegendeHTML(){return '<span class="dsc-legende"><i class="ok"></i>Parfaite<i class="mi"></i>Partielle<i class="ko"></i>Non tenue<i class="vide"></i>Sans bilan</span>'}
function swd2TipHTML(W){
  var P=swd2Plage(W.lundi);
  return '<small>Semaine '+W.num+' · '+swd2E(P.ct)+'</small>'
    +(W.e==='vide'?'<b>—</b><em>pas de bilan</em>':'<b class="'+W.e+'">'+W.pct+' %</b><em>'+W.done+' / '+W.due+' tenues · '+({ok:'parfaite',mi:'partielle',ko:'non tenue',cours:'bilan en cours'}[W.e]||'')+'</em>');
}
/* Les cinq instruments : la série de semaines parfaites, la moyenne, les semaines parfaites, ce que Minotor a vérifié cette
   semaine, les comptes du swing qui ont leurs propres règles. */
function swd2KsHTML(W,O){
  var st=O.st, se=O.serie, cl=function(p){return p==null?'':p>=90?'ok':p>=60?'mi':'ko'}, ton={ok:'pos',mi:'ora',ko:'neg'};
  var cm=cl(st.moy), tp=st.n?st.parfaits/st.n:0, A=(getUserData()||{}).accounts||{}, cps=O.cartes.filter(function(c){return c.cle!=='*'});
  var P=O.H.filter(function(x){return x.e!=='vide'&&x.e!=='futur'&&(!x.courante||x.e==='ok')}).slice(-10);
  var k=function(cls,ico,lab,corps,sous,tip){var b=swd2Maj(sous)+(tip?'. '+tip:'');
    return '<div class="dsc-k '+cls+'" data-tip="'+swd2E(b)+'"><span class="dsc-k-h">'+ico+lab+'</span>'+corps+'<em class="dsc-sr">'+swd2E(sous)+'</em></div>'};
  var piste=st.moy==null||typeof apProg!=='function'?'':apProg(st.moy/100,{t:ton[cm]||'neu',h:6,cls:'dsc-jg'});
  var anneau=typeof apAnneau==='function'?apAnneau(tp,{t:'pos',w:42,ep:14,cls:'dsc-an',lib:st.parfaits+' semaines parfaites sur '+st.n}):'';
  var V=W.cases.filter(function(c){return c.v}), vOk=V.filter(function(c){return c.v.e==='ok'}).length;
  return '<div class="dsc-ks" data-carre>'
    +k('serie'+(se?' vive':''),swd2Ico('flamme'),'Série','<b><span data-v="'+se+'" data-avant="k:se" data-val="'+se+'">'+se+'</span> <small>'+(se>1?'semaines':'semaine')+'</small></b>'
        +'<span class="dsc-pips" aria-hidden="true">'+P.map(function(x,i){return '<i class="'+x.e+'" style="--p:'+i+'"></i>'}).join('')+'</span>',
      se?'semaines parfaites d’affilée':'une semaine sans case vide l’allume','Une semaine sans bilan ne casse pas la série')
    +k('moy '+cm,swd2Ico('cible'),'Moyenne',st.moy==null?'<b>—</b>':'<b><span data-v="'+st.moy+'" data-avant="k:moy" data-val="'+st.moy+'">'+st.moy+'</span> <small>%</small></b>'+piste,
      st.n?'sur '+swd2Plur(st.n,'bilan')+' · 12 semaines':'pas encore de bilan')
    +k('parf'+(st.parfaits?' ok':''),swd2Ico('etoile'),'Semaines parfaites','<div class="dsc-k-an">'+anneau
        +'<b><span data-v="'+st.parfaits+'" data-avant="k:pa" data-val="'+st.parfaits+'">'+st.parfaits+'</span>'+(st.n?' <small>/ '+st.n+'</small>':'')+'</b></div>',
      'sur les 12 dernières semaines')
    +k('verif',swd2SF('checkmark_seal'),'Vérifié par Minotor','<b><span data-v="'+V.length+'">'+V.length+'</span> <small>'+(V.length>1?'cases':'case')+'</small></b>',
      V.length?vOk+' tenue'+(vOk>1?'s':'')+' · '+(V.length-vOk)+' pas tenue'+(V.length-vOk>1?'s':'')+' d’après tes positions':'rien à lire dans tes positions cette semaine',
      'Minotor coche ce que disent tes positions ; tu peux toujours changer la case')
    +k('comptes',swd2Ico('compte'),'Comptes suivis','<div class="dsc-k-lg">'+(cps.length?'<span class="dsc-lgs" aria-hidden="true">'+cps.slice(0,4).map(function(c){return dscLogo((A[c.cle]||{}).propFirm)}).join('')+'</span>':'')
        +'<b><span data-v="'+cps.length+'">'+cps.length+'</span></b></div>',
      cps.length?'des comptes du swing avec leurs propres règles':'tes règles valent pour tous tes comptes du swing')
  +'</div>';
}

/* ── La grille : une carte « Pour tous les comptes », puis une par compte du swing ── */
function swd2Cartes(W){
  var A=(getUserData()||{}).accounts||{}, cartes=[], gen=W.rows.filter(function(r){return !r.compte}), parC={};
  if(gen.length)cartes.push({cle:'*',rows:gen});
  W.rows.forEach(function(r){if(r.compte)(parC[r.compte]=parC[r.compte]||[]).push(r)});
  // Les comptes démo après les comptes réels (outils/demo/ : dscSectDe).
  var rang={challenge:0,funded:1,live:2,demo:3},sect=typeof dscSectDe==='function'?dscSectDe:dscPhaseDe;
  Object.keys(parC).sort(function(x,y){var a=A[x]||{},b=A[y]||{};
    return (rang[sect(a)]-rang[sect(b)])||swNom(x).localeCompare(swNom(y),'fr',{numeric:true})})
    .forEach(function(k){cartes.push({cle:k,rows:parC[k]})});
  return cartes;
}
function swd2ListeHTML(W,O){
  var sous=W.futur?'À cocher la semaine venue · '+swd2Plur(O.cartes.length,'carte')
    :W.mode==='cours'?W.done+' sur '+W.due+' cochées · un clic sur une case la coche'
    :W.mode==='passe'?'Le bilan de cette semaine-là · tu peux encore le corriger':'Aucune case touchée cette semaine-là · tu peux encore faire son bilan';
  return '<section class="dsc-liste swd2-liste"><header class="dsc-st"><span class="dsc-pl-i" data-tip="'+swd2E(sous)+'">'+swd2Ico('bouclier')+'</span>'
    +'<div class="dsc-pl-t"><h2>Ta semaine, règle par règle</h2><em class="dsc-sr">'+swd2E(sous)+'</em></div></header>'
    +'<div class="swd2-grille">'+O.cartes.map(function(c,i){return swd2CarteHTML(c,W,i)}).join('')+'</div></section>';
}
function swd2CarteHTML(c,W,i){
  var A=(getUserData()||{}).accounts||{}, gen=c.cle==='*', a=gen?null:(A[c.cle]||{}), cases=[];
  c.rows.forEach(function(r){cases=cases.concat(r.cases)});
  var dues=cases.filter(function(x){return x.due}), ok=dues.filter(function(x){return x.on}).length, plein=dues.length>0&&ok===dues.length;
  var ph=gen?'':dscPhaseDe(a),dm=!gen&&typeof estDemo==='function'&&estDemo(a);
  var tete=gen
    ?'<span class="dsc-c-logo gen">'+swd2Ico('pile')+'</span><div class="dsc-c-t"><b>Pour tous les comptes</b><small class="dsc-sr">Tes règles de swing</small></div>'
    :'<span class="dsc-c-logo">'+dscLogo(a.propFirm)+'</span><div class="dsc-c-t"><b>'+swd2E(swNom(c.cle))+'</b><small>'+(dm&&typeof jdDemoPil==='function'?jdDemoPil():'<span class="dsc-ph '+ph+'">'+DSC_PH[ph]+'</span>')
      +swd2E(a.propFirm&&a.propFirm!=='—'?a.propFirm:'')+'</small></div>';
  var mini='<span class="dsc-md'+(plein&&!W.futur?' plein':'')+'" data-tip="'+ok+' sur '+dues.length+' tenues"><svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">'
    +swd2CasesHTML(cases,W,13,7,false)+'</svg><em>'+ok+'/'+dues.length+'</em></span>';
  // L'en-tête des jours : la lettre et la date ; aujourd'hui sur le pouce gris, un jour férié dit dans sa bulle.
  var cols=W.cols, tj='<div class="swd2-m-h" aria-hidden="true"><span></span>'+cols.map(function(iso){
    var f=SW_FERIES[iso];
    return '<em class="'+(iso===W.auj?'auj':'')+(f?' ferie':'')+'"'+(f?' data-tip="'+swd2E('Jour férié américain : '+f)+'"':'')+'>'+SWD2_JC[(swWd(iso)+6)%7]+'<b>'+(+iso.slice(8,10))+'</b></em>'}).join('')+'</div>';
  var lignes=c.rows.map(function(r){return swd2LigneHTML(r,W)}).join('');
  var n=cases.filter(function(x){return x.due}).length;
  return '<article class="dsc-carte swd2-carte dsc-rv'+(plein?' plein':'')+'" data-c="'+swd2E(c.cle)+'" data-rv="sw:'+swd2E(c.cle)+'" style="--i:'+i+';--n:'+cols.length+'">'
    +'<button type="button" class="dsc-c-x" data-c="'+swd2E(c.cle)+'" onclick="dscEffacerCarte(this.dataset.c)" data-tip="Effacer '+(gen?'les règles pour tous les comptes':'les règles de ce compte')+'" aria-label="Effacer les règles de cette carte">'+swd2Ico('croix')+'</button>'
    +'<header class="dsc-c-h">'+tete+mini+'</header>'
    +'<div class="swd2-m" role="group" aria-label="'+swd2E((gen?'Pour tous les comptes':swNom(c.cle))+' : la semaine '+swd2Plage(W.lundi).lg)+'">'+tj+lignes+'</div>'
    +'<footer class="dsc-c-p">'+(n>1&&!W.futur?'<button type="button" class="dsc-lien" data-c="'+swd2E(c.cle)+'" onclick="swd2ToutCarte(this.dataset.c)">'+swd2Ico(plein?'moins':'faire')+(plein?'Tout décocher':'Tout cocher')+'</button>':'<span></span>')
      +'<button type="button" class="dsc-lien" data-c="'+swd2E(c.cle)+'" onclick="dscCfgOuvrir(this.dataset.c===\'*\'?\'tous\':\'compte\',this.dataset.c===\'*\'?null:[this.dataset.c])">'+swd2Ico('reglage')+'Régler</button></footer>'
  +'</article>';
}
// Une règle : son nom (sa précision dans la bulle), la marque « Vérifié » quand Minotor la lit dans tes positions, puis ses
// cases, une par jour (une seule pour une règle de la semaine).
function swd2LigneHTML(r,W){
  var heb=r.rec&&r.rec.hebdo, clip=r.group==='Clip size';
  var t='<div class="swd2-r-t"'+(r.desc&&!clip?' data-tip="'+swd2E(r.desc)+'"':'')+'><b>'+swd2E(r.label)+'</b>'
    +(r.desc&&!clip?'<small class="dsc-sr">'+swd2E(r.desc)+'</small>':'')
    +(clip?'<em class="dsc-tag">'+swd2Ico('pile')+'Taille</em>':'')
    +(heb?'<em class="dsc-tag swd2-heb">'+swd2SF('calendar')+(heb==='vendredi'?'Le vendredi':'Une fois la semaine')+'</em>':'')
    +(r.rec&&r.rec.verif?'<em class="ap-badge swd2-vb" data-tip="Minotor la lit dans tes positions et la coche toute seule ; tu peux toujours changer la case">'+swd2SF('checkmark_seal')+'Vérifié par Minotor</em>':'')
    +'</div>';
  var cells;
  if(heb){var c=r.cases[0];cells='<div class="swd2-r-c heb">'+swd2CaseHTML(c,W,0,true)+'</div>'}
  else cells='<div class="swd2-r-c">'+W.cols.map(function(iso,j){
    var c=r.cases.filter(function(x){return x.iso===iso})[0];
    return c?swd2CaseHTML(c,W,j,false):'<span class="swd2-c rien" aria-hidden="true"><i></i></span>'}).join('')+'</div>';
  return '<div class="swd2-r" data-r="'+r.i+'">'+t+cells+'</div>';
}
function swd2CaseHTML(c,W,j,heb){
  var e=swd2Etat(c,W), quand=heb?(c.r.rec.hebdo==='vendredi'?'le vendredi '+swd2Q(c.iso)+' '+SW_MOIS_L[+c.iso.slice(5,7)-1]:'la semaine '+swd2Plage(W.lundi).lg):swd2JourL(c.iso);
  var mot=e==='on'?'tenue':e==='ko'?'pas tenue':e==='futur'?'à venir':'à cocher';
  var v=c.v, vTxt='';
  if(v)vTxt=(c.man||c.onMan)&&(v.e==='ok')!==c.on?'Minotor la voit '+(v.e==='ok'?'tenue':'pas tenue')+' ('+v.txt+') ; tu l’as '+(c.on?'cochée':'décochée')+'.'
    :'Vérifié par Minotor : '+(v.e==='ok'?'tenue':'pas tenue')+' — '+v.txt+'.';
  var lib=c.r.label+' · '+quand+' : '+mot+(vTxt?'. '+vTxt:'');
  return '<button type="button" class="swd2-c'+(heb?' heb':'')+(e?' '+e:'')+(v?' vf':'')+'" role="checkbox" aria-checked="'+c.on+'" data-c="'+swd2E(c.id)+'" data-j="'+j+'"'
    +' aria-label="'+swd2E(lib)+'" data-tip="'+swd2E(swd2Maj(quand)+' · '+mot+(vTxt?' · '+vTxt:''))+'"'+(c.due?'':' disabled')+'>'
    +'<span class="dsc-co dsc-ck" aria-hidden="true">'+swd2Ico('ok')+'</span>'
    +(heb?'<span class="swd2-c-l">'+(c.r.rec.hebdo==='vendredi'?'Ce vendredi':'Cette semaine')+'</span>':'')
    +(v?'<i class="swd2-v '+v.e+'" aria-hidden="true">'+swd2SF('checkmark_seal')+'</i>':'')
  +'</button>';
}
/* Les règles du scalping (et celles des comptes du scalping) : repliées, elles se cochent en mode Scalping. */
function swd2ScalpHTML(W){
  if(!W.scal.length)return '';
  var n=W.scal.length, ouv=!!SWD2.scOuv;
  return '<section class="dsc-pl swd2-sc">'
    +'<button type="button" class="swd2-sc-b" aria-expanded="'+ouv+'" aria-controls="swd2-sc-l" onclick="swd2ScBasculer()">'
      +'<span class="dsc-pl-i">'+swd2SF('bolt')+'</span><span class="swd2-sc-t"><b>'+swd2Plur(n,'règle')+' du scalping</b><em>elles se cochent en mode Scalping</em></span>'
      +'<span class="swd2-sc-ch" aria-hidden="true">'+swd2SF('chevron_down')+'</span></button>'
    +'<div class="swd2-sc-l" id="swd2-sc-l"'+(ouv?'':' hidden')+'><ul>'+W.scal.map(function(x){
        return '<li><span class="swd2-sc-o" aria-hidden="true"></span><span><b>'+swd2E(x.label)+'</b>'+(x.desc||x.compte?'<small>'+swd2E([x.desc,x.compte?swNom(x.compte):''].filter(Boolean).join(' · '))+'</small>':'')+'</span></li>'}).join('')+'</ul>'
      +'<button type="button" class="dsc-lien" onclick="swd2VersScalping()">'+swd2SF('bolt')+'Passer en mode Scalping</button></div>'
  +'</section>';
}
function swd2ScBasculer(){SWD2.scOuv=!SWD2.scOuv;var b=document.querySelector('#dsc .swd2-sc-b'), l=document.getElementById('swd2-sc-l');
  if(b)b.setAttribute('aria-expanded',SWD2.scOuv);if(l){if(SWD2.scOuv)l.removeAttribute('hidden');else l.setAttribute('hidden','')}}
function swd2VersScalping(){if(typeof jdModeChoisir==='function')jdModeChoisir('scalping',{sans:1});if(typeof currentView!=='undefined'&&currentView==='risk')renderRisk()}
/* Sans aucune règle du swing : comment la page vit, en trois gestes. */
function swd2PremiersPasHTML(){
  var pas=[['reglage','Pose tes règles de swing','Le plan de la semaine, le stop à l’entrée, le risque par position, les nuits et les week-ends.'],
    ['ok','Coche ta semaine','Chaque semaine, ce que tu as tenu, jour par jour. Le verdict suit tes cases.'],
    ['bouclier','Minotor vérifie','Ce que disent tes positions se coche tout seul : un stop, une thèse, une nuit gardée.']];
  return '<section class="dsc-pl dsc-rv dsc-pas" data-rv="swpas">'
    +'<header class="dsc-pl-h"><span class="dsc-pl-i">'+swd2Ico('bouclier')+'</span><div class="dsc-pl-t"><h2>Comment ça marche</h2><em>Trois gestes, une fois par semaine.</em></div></header>'
    +'<div class="dsc-pas-l">'+pas.map(function(x,i){return '<div class="dsc-pa" style="--n:'+i+'"><span class="dsc-pl-i">'+swd2Ico(x[0])+'</span><b>'+x[1]+'</b><em>'+x[2]+'</em></div>'}).join('')+'</div></section>';
}
/* ── Le mot de la semaine (gardé sur le dernier jour de bourse de la semaine, risk.days[iso].motSemaine) ── */
function swd2MotHTML(W){
  var reste=W.mode==='passe'&&W.done<W.due?W.cases.filter(function(c){return c.due&&!c.on}):[];
  var noms=[];reste.forEach(function(c){var t=c.r.label+(c.r.compte?' · '+swNom(c.r.compte):'');if(noms.indexOf(t)<0)noms.push(t)});
  return '<section class="dsc-pl dsc-rv dsc-soir swd2-mot" id="swd2-mot" data-rv="swmot">'
    +'<header class="dsc-pl-h"><span class="dsc-pl-i">'+swd2Ico('plume')+'</span><div class="dsc-pl-t"><h2>Le mot de la semaine</h2><em class="dsc-sr">À froid : ce que tu as tenu, ce que tu as laissé filer, et pourquoi.</em></div>'
      +'<span class="dsc-saved" id="swd2-saved" role="status">'+swd2Ico('ok')+'Enregistré</span></header>'
    +(noms.length?'<div class="dsc-filer"><span>Laissé filer</span>'+noms.slice(0,6).map(function(x){return '<em>'+swd2E(x)+'</em>'}).join('')+(noms.length>6?'<em>+ '+(noms.length-6)+'</em>':'')+'</div>':'')
    +'<textarea id="swd2-note" rows="3" placeholder="Ma semaine : ce que j’ai respecté, ce que j’ai laissé filer, et pourquoi." oninput="swd2Note(this.value)" aria-label="Le mot de la semaine">'+swd2E(W.mot)+'</textarea>'
  +'</section>';
}
function swd2Note(v){
  var W=swd2Semaine(SWD2.lundi||swLundi(swd2Auj())), D=riskDay(W.dernier);
  D.motSemaine=v;
  clearTimeout(SWD2.tNote);
  SWD2.tNote=setTimeout(function(){Promise.resolve(riskSave()).then(function(){
    var s=document.getElementById('swd2-saved');if(s){s.classList.add('on');setTimeout(function(){s.classList.remove('on')},1400)}
  })},500);
}
/* ── Le bas : les 12 dernières semaines (un clic ouvre la semaine) et la règle par règle ── */
function swd2SemainesHTML(O){
  var H=O.H, W=O.W;
  var tuiles=H.map(function(x,i){
    var P=swd2Plage(x.lundi), e=x.e, tip='Semaine '+x.num+' · '+P.ct+(e==='vide'?' · pas de bilan':e==='futur'?'':' · '+x.pct+' % ('+x.done+'/'+x.due+')');
    var piste=e==='vide'||typeof apProg!=='function'?'<span class="swd2-w-p"></span>':apProg(x.pct/100,{t:{ok:'pos',mi:'ora',ko:'neg'}[e]||'neu',h:4,cls:'swd2-w-p'});
    return '<button type="button" class="swd2-w '+e+(x.lundi===W.lundi?' sel':'')+(x.courante?' auj':'')+'" data-lundi="'+x.lundi+'" style="--n:'+i+'" aria-label="'+swd2E(tip)+'" data-tip="'+swd2E(tip)+'" onclick="swd2Aller(this.dataset.lundi)">'
      +'<span class="swd2-w-n">S'+x.num+'</span><em>'+swd2E(P.ct)+'</em><b>'+(e==='vide'?'—':x.pct+' %')+'</b>'+piste+'</button>';
  }).join('');
  return '<div class="dsc-pl dsc-rv swd2-12" id="swd2-12" data-rv="sw12">'
    +'<header class="dsc-pl-h"><span class="dsc-pl-i" data-tip="Un clic ouvre la semaine">'+swd2Ico('calendrier')+'</span><div class="dsc-pl-t"><h2>Tes 12 dernières semaines</h2><em class="dsc-sr">Un clic ouvre la semaine</em></div>'
      +swd2LegendeHTML()+'</header>'
    +'<div class="swd2-ws" data-carre>'+tuiles+'</div></div>';
}
function swd2RrHTML(O){
  var L=O.st.regles, tout=SWD2.rr, vus=tout?L:L.slice(0,8), ton={ok:'pos',mi:'ora',ko:'neg'};
  var corps=L.length?'<ol class="dsc-rr">'+vus.map(function(o,i){
      var c=o.pct>=90?'ok':o.pct>=60?'mi':'ko';
      var piste=typeof apProg==='function'?apProg(o.pct/100,{t:ton[c],h:6,cls:'br'}):'<span class="br"></span>';
      return '<li class="'+c+'" style="--n:'+i+'"><span class="nm"><span>'+swd2E(o.label)+'</span>'+(i===0&&c!=='ok'&&L.length>1?'<em>La plus difficile</em>':'')+'</span>'
        +piste+'<b>'+o.pct+' %</b><small>'+o.ok+'/'+o.n+'</small></li>'}).join('')+'</ol>'
      +(L.length>8?'<div class="dsc-pl-pied"><button type="button" class="dsc-lien" id="swd2-rr-plus" onclick="SWD2.rr=!SWD2.rr;swd2Rendre()">'+(tout?'Replier':'Voir les '+L.length+' règles')+'</button></div>':'')
    :'<p class="dsc-rien">Tes premiers bilans de la semaine dessineront ici les règles que tu tiens… et celles qui te coûtent.</p>';
  return '<div class="dsc-pl dsc-rv dsc-rr-p" id="swd2-rr" data-rv="swrr">'
    +'<header class="dsc-pl-h"><span class="dsc-pl-i" data-tip="12 dernières semaines · de la plus difficile à la mieux tenue">'+swd2Ico('cible')+'</span><div class="dsc-pl-t"><h2>Règle par règle</h2><em class="dsc-sr">12 dernières semaines · de la plus difficile à la mieux tenue</em></div></header>'
    +corps+'</div>';
}

/* ══════════ 6. Cocher ══════════ */
// Une case : cochée ou décochée par le trader (man : Minotor n'y touche plus). Une case de la semaine se range sur son jour
// (le lundi, ou le vendredi) ; la décocher l'enlève de tous les jours de la semaine.
function swd2Poser(L,val){
  var R=riskData(), auj=swd2Auj(), bouge=[];
  L.forEach(function(c){
    if(!c.due||c.iso>auj)return;
    var avant=!!c.on;
    if(c.hebdo&&!val){
      var W0=swPlus(c.iso,-((swWd(c.iso)+6)%7));
      for(var i=0;i<7;i++){var j=swPlus(W0,i),D=R.days[j];if(D&&D.checks&&D.checks[c.key]){delete D.checks[c.key];if(D.auto)delete D.auto[c.key]}}
    }
    var D2=riskDay(c.iso);D2.checks=D2.checks||{};
    if(val)D2.checks[c.key]=true;else delete D2.checks[c.key];
    if(D2.auto)delete D2.auto[c.key];
    D2.man=D2.man||{};D2.man[c.key]=true;
    if(avant!==!!val)bouge.push(c.id);
  });
  SWD2.vient=bouge;
  swd2Rendre();riskSave();
}
function swd2Trouve(id){
  var W=swd2Semaine(SWD2.lundi||swLundi(swd2Auj()));
  return {W:W,c:W.cases.filter(function(c){return c.id===id})[0]||null};
}
function swd2Cocher(id){var T=swd2Trouve(id);if(!T.c||!T.c.due)return;swd2Poser([T.c],!T.c.on)}
function swd2Tout(){var W=swd2Semaine(SWD2.lundi||swLundi(swd2Auj()));swd2Poser(W.cases.filter(function(c){return c.due&&!c.on}),true)}
function swd2ToutCarte(cle){
  var W=swd2Semaine(SWD2.lundi||swLundi(swd2Auj()));
  var L=W.cases.filter(function(c){return c.due&&(cle==='*'?!c.r.compte:c.r.compte===cle)});
  swd2Poser(L,!L.every(function(c){return c.on}));
}

/* ══════════ 7. Les gestes : survol, clic, clavier ══════════ */
function swd2Lier(h){
  var S=h.querySelector('.dsc-salle');
  // Les cases : un clic coche ; au clavier, les flèches passent d'une case à l'autre dans la carte.
  h.querySelectorAll('.swd2-c[data-c]').forEach(function(b){b.onclick=function(){swd2Cocher(b.getAttribute('data-c'))}});
  h.querySelectorAll('.swd2-m').forEach(function(m){m.addEventListener('keydown',function(e){swd2Touche(e,m)})});
  if(!S)return;
  var C=S.querySelector('.dsc-cb:not(.vide)'), pts=C?[].slice.call(C.querySelectorAll('.dsc-cb-pt')):[], X=C&&C.querySelector('.dsc-cb-x'), T=C&&C.querySelector('.dsc-cb-tip');
  var cour=null, code=S.querySelector('.dsc-code'), ws=h.querySelector('.swd2-ws');
  var H=null, semaine=function(l){if(!H)H=swd2Histo();return H.filter(function(x){return x.lundi===l})[0]};
  var allume=function(l){if(cour===l)return;
    if(cour)h.querySelectorAll('[data-lundi="'+cour+'"]').forEach(function(e){e.classList.remove('lie')});
    cour=l;if(l)h.querySelectorAll('[data-lundi="'+l+'"]').forEach(function(e){e.classList.add('lie')});
    if(code)code.classList.toggle('vise',!!l);if(ws)ws.classList.toggle('vise',!!l)};
  var montre=function(l){
    allume(l);if(!C)return;
    var p=l&&pts.find(function(x){return x.getAttribute('data-lundi')===l});
    if(!p){C.classList.remove('vise');return}
    var Wk=semaine(l);if(!Wk){C.classList.remove('vise');return}
    C.classList.add('vise');X.style.left=p.style.left;T.style.left=p.style.left;T.style.top=p.style.top;
    T.classList.toggle('g',parseFloat(p.style.left)>64);T.classList.toggle('b',parseFloat(p.style.top)<40);T.innerHTML=swd2TipHTML(Wk);
  };
  var eteint=function(){if(C)C.classList.remove('vise');allume(null)};
  if(C){
    C.onpointermove=function(e){var q=C.getBoundingClientRect(), r=(e.clientX-q.left)/q.width*100, best=null, bd=1e9;
      pts.forEach(function(p){var dd=Math.abs(parseFloat(p.style.left)-r);if(dd<bd){bd=dd;best=p}});if(best)montre(best.getAttribute('data-lundi'))};
    C.onpointerleave=eteint;
    C.onclick=function(){if(cour)swd2Aller(cour)};
  }
  S.querySelectorAll('.dsc-code i[data-lundi]').forEach(function(b){
    b.onpointerenter=function(){montre(b.getAttribute('data-lundi'))};
    b.onpointerleave=eteint;
    b.onclick=function(){swd2Aller(b.getAttribute('data-lundi'))};
  });
  h.querySelectorAll('.swd2-w[data-lundi]').forEach(function(m){
    m.addEventListener('pointerenter',function(){allume(m.getAttribute('data-lundi'))});
    m.addEventListener('pointerleave',function(){allume(null)});
  });
  // Une case de l'anneau et sa case de la grille s'allument ensemble ; un clic sur l'anneau va à la case.
  var lie=function(id,on){if(!id)return;h.querySelectorAll('[data-c="'+CSS.escape(id)+'"]').forEach(function(e){e.classList.toggle('lie',on);
    var sv=e.ownerSVGElement;if(sv)sv.classList.toggle('vise',on)})};
  h.querySelectorAll('.dsc-cad-s .sg[data-c]').forEach(function(g){
    g.onpointerenter=function(){lie(g.getAttribute('data-c'),true)};
    g.onpointerleave=function(){lie(g.getAttribute('data-c'),false)};
    g.onclick=function(){var r=h.querySelector('.swd2-c[data-c="'+CSS.escape(g.getAttribute('data-c'))+'"]');
      if(r){r.scrollIntoView({block:'center',behavior:dscCalme()?'auto':'smooth'});r.focus({preventScroll:true})}};
  });
  h.querySelectorAll('.swd2-c[data-c]').forEach(function(r){
    r.addEventListener('pointerenter',function(){lie(r.getAttribute('data-c'),true)});
    r.addEventListener('pointerleave',function(){lie(r.getAttribute('data-c'),false)});
  });
}
// Les flèches dans une carte : ← → d'un jour à l'autre, ↑ ↓ d'une règle à l'autre (le même jour, ou la case de la semaine),
// Début et Fin au bout de la règle.
function swd2Touche(e,m){
  var b=e.target.closest&&e.target.closest('.swd2-c');if(!b||!m.contains(b))return;
  var k=e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].indexOf(k)<0)return;
  var rows=[].slice.call(m.querySelectorAll('.swd2-r')), ri=rows.indexOf(b.closest('.swd2-r'));if(ri<0)return;
  var cells=function(r){return [].slice.call(rows[r].querySelectorAll('button.swd2-c'))};
  var L=cells(ri), i=L.indexOf(b), cible=null;
  if(k==='ArrowLeft')cible=L[i-1];
  else if(k==='ArrowRight')cible=L[i+1];
  else if(k==='Home')cible=L[0];
  else if(k==='End')cible=L[L.length-1];
  else{
    var j=+b.getAttribute('data-j'), pas=k==='ArrowUp'?-1:1;
    for(var r=ri+pas;r>=0&&r<rows.length&&!cible;r+=pas){
      var M=cells(r);if(!M.length)continue;
      cible=M.filter(function(x){return x.classList.contains('heb')||+x.getAttribute('data-j')===j})[0]
        ||M.reduce(function(best,x){return !best||Math.abs(+x.getAttribute('data-j')-j)<Math.abs(+best.getAttribute('data-j')-j)?x:best},null);
    }
  }
  if(!cible)return;
  e.preventDefault();cible.focus();
}
// La case qu'on vient de cocher (ou toutes celles d'un « Tout cocher ») : sa coche et sa case de l'anneau s'allument.
function swd2Vient(h){
  var V=SWD2.vient;SWD2.vient=null;
  if(!V||!V.length||dscCalme())return;
  V.forEach(function(id,i){h.querySelectorAll('[data-c="'+CSS.escape(id)+'"]').forEach(function(e){e.style.setProperty('--v',Math.min(i,14));e.classList.add('vient')})});
  clearTimeout(SWD2.tVient);SWD2.tVient=setTimeout(function(){h.querySelectorAll('.vient').forEach(function(e){e.classList.remove('vient')})},1800);
}
// Le focus clavier survit au nouveau dessin : on le rend à la même case, au même bouton.
function swd2FocusAvant(h){
  var a=document.activeElement;if(!a||a===document.body||!h.contains(a))return null;
  return {c:a.classList.contains('swd2-c')?a.getAttribute('data-c'):null,id:a.id,l:a.getAttribute('data-lundi'),lab:a.getAttribute('aria-label'),
    cls:typeof a.className==='string'?a.className.split(' ')[0]:'',dc:a.getAttribute('data-c'),t:(a.textContent||'').trim().slice(0,40),sel:a.tagName==='TEXTAREA'?[a.selectionStart,a.selectionEnd]:null};
}
function swd2FocusApres(h,f){
  if(!f)return;
  var e=null;
  if(f.c)e=h.querySelector('.swd2-c[data-c="'+CSS.escape(f.c)+'"]');
  else if(f.id)e=document.getElementById(f.id);
  else if(f.l)e=h.querySelector('.swd2-w[data-lundi="'+CSS.escape(f.l)+'"]');
  else if(f.cls){var l=[].slice.call(h.querySelectorAll('.'+CSS.escape(f.cls)));
    e=l.find(function(x){return x.getAttribute('data-c')===f.dc&&x.getAttribute('aria-label')===f.lab&&(x.textContent||'').trim().slice(0,40)===f.t})
      ||l.find(function(x){return x.getAttribute('data-c')===f.dc&&x.getAttribute('aria-label')===f.lab})||null}
  if(!e||!e.focus)return;
  e.focus({preventScroll:true});
  if(f.sel&&e.setSelectionRange)try{e.setSelectionRange(f.sel[0],f.sel[1])}catch(_){}
}

/* ══════════ 8. Le branchement ══════════
   renderRisk, dscRendre et dscMajNav passent à la semaine en mode Swing ; openRiskDay (dscOuvrirJour) ouvre la semaine du
   jour demandé. Revenir au Scalping vide l'hôte : l'ancienne page se dessine comme à l'arrivée, telle quelle. Le plan posé
   depuis le cockpit (swCocherDiscipline) coche sa règle comme Minotor (auto) et ne touche plus au verdict du jour. */
(function(){
  var scalp=function(){var h=document.getElementById('dsc');if(h&&h.classList.contains('swd2')){h.classList.remove('swd2');h.innerHTML='';DSC.entree=true;DSC.vu=null}};
  if(typeof renderRisk==='function'){var oR=renderRisk;
    window.renderRisk=function(){
      if(swd2Actif()){try{return swd2Rendre()}catch(e){console.error('discipline swing :',e)}}
      scalp();return oR.apply(this,arguments);
    };
  }
  if(typeof dscRendre==='function'){var oD=dscRendre;
    window.dscRendre=function(){
      if(swd2Actif()){try{return swd2Rendre()}catch(e){console.error('discipline swing :',e)}}
      scalp();return oD.apply(this,arguments);
    };
  }
  if(typeof dscMajNav==='function'){var oN=dscMajNav;
    window.dscMajNav=function(){if(swd2Actif()){try{return swd2MajNav()}catch(_){}}return oN.apply(this,arguments)};
  }
  // La bascule Scalping · Swing : le compte de la Discipline dans le menu (#nav-risk) suit le mode — la semaine, ou le jour.
  if(typeof jdModeChoisir==='function'){var oMC=jdModeChoisir;
    window.jdModeChoisir=function(){var r=oMC.apply(this,arguments);try{if(typeof dscMajNav==='function')dscMajNav()}catch(_){}return r};
  }
  if(typeof dscOuvrirJour==='function'){var oO=dscOuvrirJour;
    window.dscOuvrirJour=function(k){
      if(swd2Actif()){SWD2.lundi=swLundi(k||swd2Auj());if(typeof currentView!=='undefined'&&currentView==='risk')swd2Rendre();else switchView('risk');return}
      return oO.apply(this,arguments);
    };
  }
  if(typeof swCocherDiscipline==='function'){var oC=swCocherDiscipline;
    window.swCocherDiscipline=function(k){
      var R=null;try{R=riskData()}catch(_){}
      var D0=R&&R.days[k], av=D0?{v:D0.verdict,a:D0.vAuto,ch:Object.assign({},D0.checks||{})}:null;
      var n=oC.apply(this,arguments);
      var D=R&&R.days[k];
      if(D){
        Object.keys(D.checks||{}).forEach(function(c){if(D.checks[c]&&!(av&&av.ch[c])){D.auto=D.auto||{};D.auto[c]=true}});
        // le verdict du jour reste celui du Scalping
        if(av&&av.v!==undefined)D.verdict=av.v;else delete D.verdict;
        if(av&&av.a!==undefined)D.vAuto=av.a;else delete D.vAuto;
      }
      return n;
    };
  }
})();
