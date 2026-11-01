/* ══════════════════════════════════════════════════════════════════════
   LES SALLES DE MARCHÉ (outils/communaute/salles.js, avec salles.css ; préfixe sl, état SL)
   Demande de l'utilisateur, 1er novembre 2026 : « les salles de marché en direct autour des annonces fortes (CPI, NFP,
   FOMC), avec le compte à rebours, le marché en direct et la discussion ».
   - Une salle par annonce américaine forte de l'agenda de Minotor (les annonces fortes à moins de 45 min l'une de l'autre
     n'en font qu'une : le communiqué de la Fed et sa conférence) ; elle s'ouvre 30 min avant la première et se ferme une
     heure après la dernière (une heure et demie pour la Fed) ; fermée, elle se relit.
   - On y entre par « Aujourd'hui » du rail du Fil, par le bandeau de la Communauté quand une salle est ouverte, par la
     notification d'un quart d'heure avant l'annonce, ou par son adresse (#communaute/salle/2026-11-06-1430).
   - Dedans : le compte à rebours à l'heure de Paris (en orange : ce qui attend), le marché en direct (le NQ ou l'ES minute
     par minute, et les cotes de la Communauté), le mouvement mesuré 1, 5 et 15 min après l'annonce — jamais attribué à
     l'annonce seule quand une autre tombe dans la fenêtre —, les chiffres (précédent, prévu, réel quand le fil le donne),
     la discussion en direct et le nombre de traders présents.
   - Les données, sans règle Firestore nouvelle : la salle est une publication d'identifiant fixe (posts/salle-AAAA-MM-JJ-HHMM),
     créée par le premier qui entre (une transaction : seulement si elle n'existe pas), SANS champ « cree » — Firestore écarte
     d'une requête triée un document qui n'a pas le champ du tri : elle n'apparaît dans aucun fil, aucune liste, aucun pouls ;
     les lectures par auteur (le mur, les notifications) l'écartent ici (slEstSalle). Les messages sont ses commentaires
     (onSnapshot trié par date) ; la présence, le vote du trader (votes.<uid> = {s: dernier signe de vie, p: pseudo}) — la
     règle qui laisse liker une publication la laisse passer.
   Jamais un conseil d'achat ou de vente, jamais de prévision du sens : Minotor mesure ce que le marché a fait, rien d'autre.
   ══════════════════════════════════════════════════════════════════════ */
var SL_AVANT=30*60e3, SL_APRES=60*60e3, SL_APRES_FED=90*60e3, SL_GROUPE=45*60e3, SL_PRES=90e3, SL_BATT=30e3, SL_MESURES=[1,5,15];
var SL_MAX=280, SL_MSG_N=120, SL_SYMS=[['NQ','Nasdaq 100'],['ES','S&P 500']];
var SL={id:'',avant:'fil',el:null,elId:'',doc:null,docVu:false,msgs:[],msgsVus:false,ko:'',msgKo:'',entre:'',stopD:null,stopM:null,
  tS:0,tB:0,tM:0,tBand:0,sym:'NQ',bg:{},bgCh:{},fil:null,filT:0,filCh:false,ag:null,agT:0,agCh:false,phase:'',dernier:0,bas:true,
  envoi:false,neufs:0,annonce:'',meta:{},cherche:'',mvN:-1};
// Les noms courts des annonces (le titre de la salle) ; le reste garde son titre de l'agenda.
var SL_NOMS=[[/pce/i,'PCE'],[/\bcpi\b/i,'CPI'],[/\bppi\b/i,'PPI'],[/non-?farm|\bnfp\b/i,'NFP'],[/unemployment rate/i,'Chômage'],
  [/average hourly/i,'Salaires'],[/fomc|federal funds|fed chair|powell|monetary policy|interest rate decision/i,'FOMC'],[/\bgdp\b/i,'PIB'],
  [/retail sales/i,'Ventes au détail'],[/\bism\b/i,'ISM'],[/jolts/i,'JOLTS'],[/unemployment claims|jobless/i,'Inscriptions au chômage'],
  [/consumer confidence/i,'Confiance des consommateurs'],[/michigan|umich/i,'Michigan'],[/\badp\b/i,'ADP']];

/* ═══ LES OUTILS ═══ */
function slMoi(){return typeof sfMoi==='function'?sfMoi():(typeof currentUser!=='undefined'&&currentUser?currentUser.uid:'')}
function slPseudo(){try{return String((typeof socProfil==='function'&&socProfil().pseudo)||'').slice(0,20)}catch(_){return ''}}
function slHM(ts){return typeof cmParisJH==='function'?cmParisJH(ts).h:''}
function slJour(ts){return typeof cmParisJH==='function'?cmParisJH(ts).j:''}
function slJourLong(ts){try{return new Date(ts).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Paris'})}catch(_){return slJour(ts)}}
function slIdDe(ts){return 'salle-'+slJour(ts)+'-'+slHM(ts).replace(':','')}
function slEstSalle(p){return !!(p&&(p.salle||/^salle-/.test(String(p.id||''))))}
function slSansSalles(L){return Array.isArray(L)?L.filter(function(p){return !slEstSalle(p)}):L}
function slCalme(){return typeof cmCalme==='function'&&cmCalme()}
function slRefus(e){return !!(e&&(e.code==='permission-denied'||/permission|insufficient/i.test(String(e.message||''))))}
// La transaction : celle du vrai SDK quand fbFns est le vrai, sinon celle de fbFns (la simulation des tests).
function slTx(){
  var F=window.fbFns||{}, X=window.fbTx;
  if(X&&X.runTransaction&&X.doc&&F.doc===X.doc)return {run:X.runTransaction,doc:X.doc};
  if(F.runTransaction&&F.doc)return {run:F.runTransaction,doc:F.doc};
  return null;
}
function slFed(e){return /fomc|federal funds|fed chair|powell|monetary policy/i.test(String(e&&e.titre||''))}
function slCourt(t){t=String(t||'');for(var i=0;i<SL_NOMS.length;i++)if(SL_NOMS[i][0].test(t))return SL_NOMS[i][1];return t}
function slImpK(e){return typeof mtImpK==='function'?mtImpK(e):(e&&e.impact)||'Low'}
function slImpGlyphe(e){return typeof mtImpGlyphe==='function'?mtImpGlyphe(slImpK(e)):''}
function slImpMot(e){return typeof mtImpMot==='function'?mtImpMot(slImpK(e)):''}
function slGlose(t){return typeof mtGlose==='function'?mtGlose(t||''):''}
// « dans 12 min », « dans 1 h 05 »
function slDans(ms){var m=Math.max(1,Math.ceil(ms/60000));if(m<60)return 'dans '+m+' min';var h=Math.floor(m/60),r=m%60;return 'dans '+h+' h'+(r?' '+String(r).padStart(2,'0'):'')}
function slIlYa(ms){var m=Math.floor(ms/60000);if(m<1)return 'à l’instant';if(m<60)return 'il y a '+m+' min';var h=Math.floor(m/60),r=m%60;return 'il y a '+h+' h'+(r?' '+String(r).padStart(2,'0'):'')}
// Le compte à rebours : « 18:00 », « 1:02:04 »
function slChrono(ms){var s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;
  return (h?h+':'+String(m).padStart(2,'0'):String(m))+':'+String(x).padStart(2,'0')}
function slChronoMots(ms){var s=Math.max(0,Math.ceil(ms/1000)),m=Math.floor(s/60),x=s%60;return (m?m+' minute'+(m>1?'s':''):'')+(m&&x?' et ':'')+(x||!m?x+' seconde'+(x>1?'s':''):'')}
function slPx(v,d){return Number(v).toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d})}
function slPts(d){var a=Math.abs(d);return (d>0?'+':d<0?'−':'')+a.toLocaleString('fr-FR',{minimumFractionDigits:a<100?2:1,maximumFractionDigits:a<100?2:1})+' pts'}
function slPct(p){return typeof cmkPct==='function'?cmkPct(p):(p>0?'+':'')+p.toFixed(2)+' %'}
function slTon(p){return typeof cmkTon==='function'?cmkTon(p):(p>0?'hausse':p<0?'baisse':'egal')}

/* ═══ L'AGENDA ET LES SALLES ═══ */
// L'agenda de Minotor : celui de la cloche, du compositeur ou du rail ; sinon on le lit (au plus toutes les 10 min).
function slAgenda(){
  var N=typeof NTF_AG!=='undefined'&&NTF_AG&&Array.isArray(NTF_AG.evts)&&NTF_AG.evts.length?NTF_AG.evts:null;
  if(N)return N;
  if(typeof CM!=='undefined'&&CM.mac&&Array.isArray(CM.mac.ag)&&CM.mac.ag.length)return CM.mac.ag;
  if(typeof CMK!=='undefined'&&Array.isArray(CMK.ag)&&CMK.ag.length)return CMK.ag;
  if(SL.ag&&SL.ag.length)return SL.ag;
  if(!SL.agCh&&Date.now()-SL.agT>10*60e3){
    SL.agCh=true;SL.agT=Date.now();
    fetch('/api/agenda').then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&Array.isArray(j.evts))SL.ag=j.evts})
      .catch(function(){}).then(function(){SL.agCh=false;if(SL.ag&&SL.ag.length)slToutMaj()});
  }
  return [];
}
// Les salles : une par annonce américaine forte (celles à moins de 45 min de la première de la salle la rejoignent).
function slSalles(){
  var A=slAgenda(), sig=A.length+':'+(A[0]&&A[0].ts)+':'+(A[A.length-1]&&A[A.length-1].ts);
  if(SL.meta.sig===sig&&SL.meta.L)return SL.meta.L;
  var F=A.filter(function(e){return e&&isFinite(e.ts)&&e.pays==='USD'&&e.impact==='High'}).sort(function(a,b){return a.ts-b.ts}), L=[], g=null;
  F.forEach(function(e){
    if(g&&e.ts-g.ts0<=SL_GROUPE){g.ev.push(e);return}
    g={ts0:e.ts,ev:[e]};L.push(g);
  });
  L.forEach(function(x){slCompleter(x,A)});
  SL.meta={sig:sig,L:L};
  return L;
}
// Ce qu'une salle sait d'elle : son identifiant, ses heures, son nom ; les annonces publiées en même temps qu'elle (qu'on ne
// sépare pas) et celles qui tombent dans la fenêtre de la mesure (qui empêchent de lui attribuer le mouvement).
function slCompleter(g,A){
  var der=g.ev[g.ev.length-1], fed=g.ev.some(slFed), ids={};
  g.ev.forEach(function(e){ids[String(e.id||e.titre+e.ts)]=1});
  g.id=slIdDe(g.ts0);g.ouv=g.ts0-SL_AVANT;g.fin=der.ts+(fed?SL_APRES_FED:SL_APRES);
  var noms=[];g.ev.forEach(function(e){var c=slCourt(e.titre);if(noms.indexOf(c)<0)noms.push(c)});
  g.nom=noms.slice(0,3).join(' · ');
  var autres=(A||[]).filter(function(e){return e&&isFinite(e.ts)&&!ids[String(e.id||e.titre+e.ts)]&&(e.impact==='High'||e.impact==='Medium')});
  g.avec=autres.filter(function(e){return Math.abs(e.ts-g.ts0)<60e3});
  g.dans=autres.filter(function(e){return e.ts>=g.ts0+60e3&&e.ts<=g.ts0+SL_MESURES[SL_MESURES.length-1]*60e3}).sort(function(a,b){return a.ts-b.ts});
  return g;
}
// Une salle d'après le document de Firestore (un lien vers une salle sortie de l'agenda : elle se relit).
function slDepuisDoc(id,d){
  var s=d&&d.salle;if(!s||!Array.isArray(s.ev)||!s.ev.length||!isFinite(s.ts))return null;
  var g={ts0:Number(s.ts),ev:s.ev.map(function(e){return {id:e.id,titre:e.titre,pays:e.pays||'USD',impact:e.impact||'High',ts:Number(e.ts),prevu:e.prevu||'',prec:e.prec||''}})};
  slCompleter(g,[]);g.id=id;if(isFinite(s.fin))g.fin=Number(s.fin);if(isFinite(s.ouvre))g.ouv=Number(s.ouvre);
  g.archive=true;
  return g;
}
function slSalle(id){
  var g=slSalles().filter(function(x){return x.id===id})[0];
  if(g)return g;
  if(SL.doc&&SL.id===id)return slDepuisDoc(id,SL.doc);
  return null;
}
function slPhase(g,now){now=now||Date.now();return now<g.ouv?'bientot':now<g.ts0?'avant':now<g.fin?'apres':'fermee'}
function slOuverte(g,now){var p=slPhase(g,now);return p==='avant'||p==='apres'}
// La salle ouverte en ce moment (la plus proche de son annonce), pour le bandeau.
function slOuverteMaintenant(){var now=Date.now();return slSalles().filter(function(g){return slOuverte(g,now)})[0]||null}
// La salle d'une annonce (une ligne d'« Aujourd'hui », une notification) : par son identifiant d'agenda ou son heure.
function slSalleDeEvt(id,ts){
  return slSalles().filter(function(g){return g.ev.some(function(e){return (id&&String(e.id||'')===String(id))||(ts&&Math.abs(e.ts-ts)<60e3)})})[0]||null;
}

/* ═══ ENTRER, SORTIR ═══ */
function slOuvrir(id){
  id=String(id||'');if(!id)return;
  if(!/^salle-/.test(id))id='salle-'+id;
  if(typeof CMX!=='undefined'&&CMX.ouvert&&typeof cmxPanneau==='function')cmxPanneau('');
  if(typeof notifFermer==='function')try{notifFermer()}catch(_){}
  if(SL.id&&SL.id!==id){slSortir();SL.doc=null;SL.docVu=false;SL.msgs=[];SL.msgsVus=false;SL.ko='';SL.msgKo='';SL.cherche='';SL.neufs=0}
  if(currentView==='commu'&&soc.onglet!=='salle')SL.avant=soc.onglet||'fil';
  else if(currentView!=='commu')SL.avant='fil';
  SL.id=id;
  if(currentView!=='commu'){soc.onglet='salle';switchView('commu');return}
  if(typeof socOnglet==='function')socOnglet('salle');else{soc.onglet='salle';renderCommu()}
  window.scrollTo(0,0);
}
function slOuvrirEvt(id,ts){var g=slSalleDeEvt(id,ts);slOuvrir(g?g.id:slIdDe(ts||Date.now()))}
// Revenir à la rubrique d'avant (le bouton ‹, Échap) : l'historique recule quand l'entrée d'avant est celle-là.
function slRetour(){
  slSortir();
  if(typeof ADR!=='undefined'&&!ADR.aller)ADR.retour='vue';
  var v=SL.avant&&SL.avant!=='salle'?SL.avant:'fil';
  if(typeof socOnglet==='function')socOnglet(v);else{soc.onglet=v;renderCommu()}
}
// Quitter la salle : l'écoute s'arrête, la présence s'efface.
function slSortir(){
  clearInterval(SL.tS);SL.tS=0;clearInterval(SL.tB);SL.tB=0;clearInterval(SL.tM);SL.tM=0;
  if(SL.stopD)try{SL.stopD()}catch(_){}SL.stopD=null;
  if(SL.stopM)try{SL.stopM()}catch(_){}SL.stopM=null;
  if(SL.entre){var id=SL.entre;SL.entre='';slPresence(id,false)}
}
// Entrer pour de bon dans une salle ouverte : la créer si personne ne l'a fait (une transaction), puis l'écouter.
async function slEntrer(g){
  if(!g||SL.entre===g.id)return;
  var F=window.fbFns, db=window.fbDb;if(!F||!db||!currentUser)return;
  SL.entre=g.id;SL.ko='';
  if(!g.archive&&slOuverte(g)){
    var data={uid:slMoi(),pseudo:slPseudo(),texte:'',img:false,votes:{},nCom:0,ouv:Date.now(),
      salle:{v:1,id:g.id,ts:g.ts0,ouvre:g.ouv,fin:g.fin,nom:g.nom,ev:g.ev.map(function(e){return {id:String(e.id||''),titre:String(e.titre||''),pays:e.pays||'USD',impact:e.impact||'High',ts:e.ts,prevu:String(e.prevu||''),prec:String(e.prec||'')}})}};
    try{
      var X=slTx();
      if(X)await X.run(db,async function(tx){var s=await tx.get(X.doc(db,'posts',g.id));if(!s.exists())tx.set(X.doc(db,'posts',g.id),data)});
      else{var s=await F.getDoc(F.doc(db,'posts',g.id));if(!s.exists())await F.setDoc(F.doc(db,'posts',g.id),data)}
    }catch(e){SL.ko=slRefus(e)?'regle':'reseau';console.error('salle de marché :',e)}
    if(SL.entre!==g.id)return;
  }
  slEcouter(g);
  if(!SL.ko&&slOuverte(g))slBattre();
  slMaj();
}
function slEcouter(g){
  var F=window.fbFns, db=window.fbDb;if(!F||!db)return;
  var id=g.id;
  if(typeof F.onSnapshot!=='function'){slRelire(id);SL.tM=setInterval(function(){slRelire(id)},8000);return}
  try{
    SL.stopD=F.onSnapshot(F.doc(db,'posts',id),function(s){
      if(SL.entre!==id)return;
      SL.doc=s&&s.exists&&s.exists()?s.data():null;SL.docVu=true;slPresMaj();slTeteMaj();
    },function(e){SL.ko=slRefus(e)?'regle':'reseau';slMaj()});
    SL.stopM=F.onSnapshot(F.query(F.collection(db,'posts',id,'comments'),F.orderBy('cree','desc'),F.limit(SL_MSG_N)),function(snap){
      if(SL.entre!==id)return;
      var L=[];snap.forEach(function(x){L.push(Object.assign({id:x.id},x.data()))});
      SL.msgs=L.reverse();SL.msgsVus=true;SL.msgKo='';slFluxMaj();
    },function(e){SL.msgKo=slRefus(e)?'regle':'reseau';slFluxMaj()});
  }catch(e){SL.ko='reseau'}
}
async function slRelire(id){
  var F=window.fbFns, db=window.fbDb;
  try{var s=await F.getDoc(F.doc(db,'posts',id));if(SL.entre!==id)return;SL.doc=s.exists()?s.data():null;SL.docVu=true;slPresMaj();slTeteMaj()}catch(_){}
  try{var q=await F.getDocs(F.query(F.collection(db,'posts',id,'comments'),F.orderBy('cree','desc'),F.limit(SL_MSG_N)));if(SL.entre!==id)return;
    var L=[];q.forEach(function(x){L.push(Object.assign({id:x.id},x.data()))});SL.msgs=L.reverse();SL.msgsVus=true;slFluxMaj()}catch(e){SL.msgKo=slRefus(e)?'regle':'reseau';slFluxMaj()}
}
// La présence : votes.<moi> = {s: maintenant, p: pseudo}, toutes les 30 s tant que la page est visible ; effacée en partant.
function slBattre(){
  clearInterval(SL.tB);
  var id=SL.entre;slPresence(id,true);
  SL.tB=setInterval(function(){if(SL.entre!==id){clearInterval(SL.tB);return}var g=slSalle(id);
    if(g&&!slOuverte(g)){clearInterval(SL.tB);SL.tB=0;slPresence(id,false);return}
    if(!document.hidden)slPresence(id,true)},SL_BATT);
}
function slPresence(id,on){
  var F=window.fbFns, db=window.fbDb, moi=slMoi();if(!F||!db||!moi||!id)return;
  var m={};m['votes.'+moi]=on?{s:Date.now(),p:slPseudo()}:(F.deleteField?F.deleteField():null);
  try{Promise.resolve(F.updateDoc(F.doc(db,'posts',id),m)).catch(function(){})}catch(_){}
}
function slPresents(){
  var V=(SL.doc&&SL.doc.votes)||{}, lim=Date.now()-SL_PRES, L=[];
  Object.keys(V).forEach(function(u){var v=V[u];if(v&&Number(v.s)>=lim)L.push({uid:u,p:v.p||'',s:Number(v.s)})});
  return L.sort(function(a,b){return b.s-a.s});
}

/* ═══ LE MARCHÉ ═══ */
// Les bougies d'une minute du contrat, de l'ouverture de la salle à maintenant (api/bougies), relues toutes les 30 s.
function slBougies(g,sym,force){
  var now=Date.now(), B=SL.bg[g.id+sym];
  if(SL.bgCh[sym]||now<g.ouv)return;
  if(B&&!force&&now-B.t<(slOuverte(g)?28000:10*60e3))return;
  if(B&&B.fini)return;
  var de=Math.floor(g.ouv/1000), a=Math.floor(Math.min(now,g.fin)/1000)+60;
  SL.bgCh[sym]=true;
  fetch('/api/bougies?sym='+sym+'&tf=1m&de='+de+'&a='+a).then(function(r){return r.ok?r.json():null}).then(function(j){
    var b=j&&Array.isArray(j.bougies)?j.bougies.filter(function(x){return Array.isArray(x)&&x.length>=5&&isFinite(x[4])}):null;
    SL.bg[g.id+sym]={t:Date.now(),tf:j&&j.tf||'',b:b||[],ko:!b,fini:!!b&&now>=g.fin+10*60e3};
  }).catch(function(){SL.bg[g.id+sym]={t:Date.now(),tf:'',b:[],ko:true}}).then(function(){SL.bgCh[sym]=false;if(SL.id===g.id){slMarcheMaj();slMesureMaj()}});
}
// Le prix à l'annonce (l'ouverture de sa minute, sinon la clôture de la minute d'avant) et h minutes après (la clôture de
// la minute qui finit à T0 + h). Seulement en bougies d'une minute : une unité plus grosse ne mesure pas une minute.
function slMesure(g,sym){
  var B=SL.bg[g.id+sym];if(!B||!B.b.length||B.tf&&B.tf!=='1m')return null;
  var t0=Math.floor(g.ts0/60000)*60, M={};B.b.forEach(function(x){M[x[0]]=x});
  var p0=M[t0]?M[t0][1]:M[t0-60]?M[t0-60][4]:null;if(p0==null)return null;
  var R={p0:p0,h:{}};
  SL_MESURES.forEach(function(h){var c=M[t0+(h-1)*60];
    if(c&&Date.now()>=g.ts0+h*60e3)R.h[h]={px:c[4],d:c[4]-p0,pct:(c[4]-p0)/p0*100};});
  return R;
}
// Ce qui tombe dans la fenêtre de la mesure, en plus des annonces de la salle : une autre annonce de l'agenda (forte ou
// moyenne, de n'importe quel pays) ou une nouvelle forte du fil Minotor. Le mouvement d'un horizon qu'elles touchent n'est
// pas attribué à la salle.
function slGenes(g,h){
  var fin=g.ts0+h*60e3, L=[];
  (g.dans||[]).forEach(function(e){if(e.ts<=fin)L.push({ts:e.ts,t:String(e.titre||'une autre annonce'),k:'ag'})});
  var res=slResultats(g), ids={};Object.keys(res).forEach(function(k){if(res[k]&&res[k].id)ids[res[k].id]=1});
  (SL.fil||[]).forEach(function(x){if(x&&Number(x.r)===1&&!ids[x.id]&&x.d>=g.ts0+60e3&&x.d<=fin)L.push({ts:x.d,t:'une nouvelle forte du fil Minotor',k:'fil'})});
  return L.sort(function(a,b){return a.ts-b.ts});
}
// Le fil (pour le chiffre réel et les nouvelles fortes de la fenêtre) : relu toutes les 30 s autour de l'annonce.
function slFil(g){
  var now=Date.now();if(SL.filCh||now<g.ts0-2*60e3||now>g.fin+30*60e3)return;
  if(SL.fil&&now-SL.filT<30000)return;
  if(SL.fil&&now>g.ts0+20*60e3&&now-SL.filT<5*60e3)return;
  SL.filCh=true;
  fetch('/api/fil').then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&Array.isArray(j.titres)){SL.fil=j.titres;SL.filT=Date.now()}})
    .catch(function(){}).then(function(){SL.filCh=false;SL.filT=SL.filT||Date.now();if(SL.id===g.id){slChiffresMaj();slMesureMaj()}});
}
// Le chiffre publié de chaque annonce de la salle : lu dans le fil comme le fait le Mode Trading (mtResultat).
function slResultats(g){
  var R={};if(typeof mtResultat!=='function'||typeof MT==='undefined'||!MT.fil)return R;
  var L=(SL.fil||[]).concat((MT.fil&&MT.fil.titres)||[]);if(!L.length)return R;
  var sv=MT.fil.titres;
  try{MT.fil.titres=L;g.ev.concat(g.avec||[]).forEach(function(e){if(e.ts<=Date.now()+60e3){var r=mtResultat(e);if(r)R[String(e.id||e.titre)]=r}})}
  catch(_){}finally{MT.fil.titres=sv}
  return R;
}

/* ═══ LA PAGE ═══ */
function slRendre(h2){
  var g=slSalle(SL.id), now=Date.now();
  // Une salle que l'agenda ne connaît pas (encore) : on lit son document (une salle passée se relit).
  if(!g&&!SL.docVu&&!SL.entre&&SL.id){slChercherDoc(SL.id)}
  if(!SL.el||SL.elId!==SL.id){SL.el=document.createElement('div');SL.el.className='sl-hote';SL.elId=SL.id;SL.el.innerHTML=slCharpente();SL.bas=true;SL.phase=''}
  var a=document.activeElement, dedans=a&&SL.el.contains(a);
  h2.innerHTML='';h2.appendChild(SL.el);
  if(dedans&&a.isConnected)try{a.focus({preventScroll:true})}catch(_){}
  var bar=document.getElementById('cmx-barre');
  SL.el.style.setProperty('--sl-haut',(bar&&bar.offsetHeight&&document.documentElement.classList.contains('cmx')?bar.offsetHeight+16:16)+'px');
  if(g&&slPhase(g,now)!=='bientot')slEntrer(g);
  if(!SL.tS)SL.tS=setInterval(slSeconde,1000);
  if(!SL.tM)SL.tM=setInterval(function(){var x=slSalle(SL.id);if(!x||document.hidden)return;if(typeof cmkCharger==='function')cmkCharger();slBougies(x,SL.sym);slBougies(x,SL.sym==='NQ'?'ES':'NQ');slFil(x)},15000);
  if(typeof cmkCharger==='function')cmkCharger();
  slMaj();
}
async function slChercherDoc(id){
  var F=window.fbFns, db=window.fbDb;if(!F||!db||SL.cherche===id)return;SL.cherche=id;
  try{var s=await F.getDoc(F.doc(db,'posts',id));if(SL.id!==id)return;SL.doc=s.exists()?s.data():null}catch(_){SL.doc=null}
  SL.docVu=true;
  if(SL.id===id&&currentView==='commu'&&soc.onglet==='salle'){var g=slSalle(id);if(g)slEntrer(g);slMaj()}
}
function slCharpente(){
  return '<section class="sl" id="sl" data-casse="non" aria-labelledby="sl-t">'
    +'<header class="sl-tete" id="sl-tete" data-lx="non"></header>'
    +'<p class="cm-sr" id="sl-annonce" role="status" aria-live="polite"></p>'
    +'<div class="sl-g">'
      +'<div class="sl-col">'
        +'<section class="sl-b sl-mk" id="sl-mk" aria-labelledby="sl-mk-t" data-lx="non"></section>'
        +'<section class="sl-b sl-mv" id="sl-mv" aria-labelledby="sl-mv-t"></section>'
        +'<section class="sl-b sl-ch" id="sl-ch" aria-labelledby="sl-ch-t"></section>'
      +'</div>'
      +'<section class="sl-b sl-disc" id="sl-disc" aria-labelledby="sl-disc-t">'
        +'<header class="sl-b-h"><h3 id="sl-disc-t">La discussion</h3><span class="sl-pres" id="sl-pres"></span></header>'
        +'<div class="sl-flux" id="sl-flux" role="log" aria-label="Les messages de la salle" tabindex="0" onscroll="slDefile()"></div>'
        +'<button type="button" class="sl-neufs" id="sl-neufs" hidden onclick="slEnBas(true)">'+cmI('haut')+'<span>Nouveaux messages</span></button>'
        +'<div class="sl-form" id="sl-form"></div>'
      +'</section>'
    +'</div>'
    +'<p class="sl-pied">Minotor ne donne ni conseil ni prévision : il mesure ce que le marché a fait. Les messages sont ceux des traders présents.</p>'
  +'</section>';
}
function slMaj(){
  if(!SL.el)return;
  var g=slSalle(SL.id);
  slTeteMaj();
  if(!g){
    var mk=document.getElementById('sl-mk');if(mk)mk.innerHTML=SL.docVu?'':'<div class="sl-sq" aria-hidden="true"><i></i><i></i><i></i></div>';
    ['sl-mv','sl-ch'].forEach(function(k){var z=document.getElementById(k);if(z)z.innerHTML=''});
    slFormMaj();slFluxMaj();return;
  }
  SL.phase=slPhase(g);
  if(SL.phase!=='bientot'){slBougies(g,SL.sym);slBougies(g,SL.sym==='NQ'?'ES':'NQ');slFil(g)}
  slMarcheMaj();slMesureMaj();slChiffresMaj();slPresMaj();slFormMaj();slFluxMaj();
}
function slToutMaj(){if(currentView==='commu'&&soc.onglet==='salle')slMaj();slBandeMaj()}
// Chaque seconde : le compte à rebours ; un changement de phase redessine la salle et le dit à un lecteur d'écran.
function slSeconde(){
  if(currentView!=='commu'||soc.onglet!=='salle'){clearInterval(SL.tS);SL.tS=0;return}
  var g=slSalle(SL.id);if(!g){slTeteMaj();return}
  var p=slPhase(g);
  if(p!==SL.phase){var av=SL.phase;SL.phase=p;
    var an=p==='avant'?'La salle est ouverte. L’annonce tombe à '+slHM(g.ts0)+'.':p==='apres'?'L’annonce est tombée à '+slHM(g.ts0)+'.':p==='fermee'?'La salle est fermée.':'';
    if(av&&an)slDire(an);
    if(p!=='bientot')slEntrer(g);
    if(p==='fermee'&&SL.entre){clearInterval(SL.tB);SL.tB=0;slPresence(SL.entre,false)}
    slMaj();return}
  var c=document.getElementById('sl-cr-v');if(c)slCompteMaj(g,c);
  // une mesure dont l'heure arrive : sa case passe de « à 14:31 » à son cours (ou à l'attente du cours)
  var n=SL_MESURES.filter(function(h){return Date.now()>=g.ts0+h*60e3}).length;if(n!==SL.mvN){SL.mvN=n;slMesureMaj()}
}
function slDire(t){var z=document.getElementById('sl-annonce');if(z){z.textContent='';setTimeout(function(){z.textContent=t},60)}}

/* ─── La tête : la salle, son annonce, le compte à rebours ─── */
function slTeteMaj(){
  var z=document.getElementById('sl-tete');if(!z)return;
  var g=slSalle(SL.id);
  var ret='<button type="button" class="cm-rond sl-ret" onclick="slRetour()" aria-label="Revenir à la Communauté" data-tip="Revenir">'+cmI('gauche')+'</button>';
  if(!g){
    z.innerHTML=ret+'<div class="sl-id"><span class="sl-sur">Salle de marché</span><h2 id="sl-t">'+(SL.docVu?'Cette salle n’est pas dans l’agenda':'La salle se charge…')+'</h2>'
      +(SL.docVu?'<p class="sl-glose">Elle n’existe pas, ou son annonce est trop ancienne pour l’agenda de Minotor. Les salles s’ouvrent 30 min avant chaque annonce américaine forte.</p>':'')+'</div>';
    return;
  }
  var p=slPhase(g), e0=g.ev[0], titre='Salle '+slDu(g);
  var sur=p==='bientot'?'Salle de marché · ouvre à '+slHM(g.ouv):p==='fermee'?'Salle de marché · fermée':'Salle de marché · ouverte';
  var gl=slGlose(e0.titre);
  var sig=JSON.stringify([g.id,p,g.nom,g.ev.length]);
  if(z.dataset.sig!==sig){
    z.dataset.sig=sig;
    z.innerHTML=ret
      +'<div class="sl-id"><span class="sl-sur'+(p==='avant'||p==='apres'?' on':'')+'">'+(p==='avant'||p==='apres'?'<i aria-hidden="true"></i>':'')+esc(sur)+'</span>'
        +'<h2 id="sl-t">'+esc(titre)+'</h2>'
        +'<p class="sl-glose">'+slImpGlyphe(e0)+'<span class="cm-sr">'+esc(slImpMot(e0))+' · </span>'
          +'<span>'+esc(slJourLong(g.ts0))+' · <b>'+esc(slHM(g.ts0))+'</b>, heure de Paris</span>'+(gl?'<span class="sl-gl">'+esc(gl)+'</span>':'')+'</p></div>'
      +'<div class="sl-cr" id="sl-cr"><b class="sl-cr-v" id="sl-cr-v" role="timer" aria-live="off"></b><span class="sl-cr-l" id="sl-cr-l"></span></div>';
  }
  var c=document.getElementById('sl-cr-v');if(c)slCompteMaj(g,c);
}
function slCompteMaj(g,c){
  var now=Date.now(), p=slPhase(g,now), l=document.getElementById('sl-cr-l'), v, lab, cls;
  if(p==='bientot'){var r=g.ouv-now;v=r<3600e3?slChrono(r):r<86400e3?slDans(r).replace(/^dans /,''):cmPl(Math.ceil(r/86400e3),'jour');
    lab=r<86400e3?'avant l’ouverture de la salle, à '+slHM(g.ouv):'la salle ouvre le '+slJourLong(g.ouv)+' à '+slHM(g.ouv);cls='att'}
  else if(p==='avant'){v=slChrono(g.ts0-now);lab='avant l’annonce de '+slHM(g.ts0);cls='att'}
  else if(p==='apres'){v='Tombée';lab='à '+slHM(g.ts0)+', '+slIlYa(now-g.ts0)+' · la salle ferme à '+slHM(g.fin);cls='tombee'}
  else{v='Fermée';lab='depuis '+slHM(g.fin)+' · la discussion se relit';cls='fermee'}
  if(c.textContent!==v)c.textContent=v;
  c.className='sl-cr-v '+cls;
  var aria=p==='avant'||(p==='bientot'&&g.ouv-now<3600e3)?slChronoMots((p==='bientot'?g.ouv:g.ts0)-now)+' '+lab:p==='bientot'?lab:v+' '+lab;
  if(c.getAttribute('aria-label')!==aria)c.setAttribute('aria-label',aria);
  if(l&&l.textContent!==lab)l.textContent=lab;
}

/* ─── Le marché en direct ─── */
function slMarcheMaj(){
  var z=document.getElementById('sl-mk');if(!z)return;
  var g=slSalle(SL.id);if(!g)return;
  var sym=SL.sym, B=SL.bg[g.id+sym], C=(typeof CMK!=='undefined'&&CMK.c)||{}, q=C[sym], p=slPhase(g);
  var seg='<div class="cm-seg sl-seg" role="radiogroup" aria-label="Le contrat du graphique" onkeydown="slSegTouche(event)">'
    +SL_SYMS.map(function(s){var on=s[0]===sym;return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-v="'+s[0]+'" onclick="slSym(\''+s[0]+'\')">'+s[0]+'</button>'}).join('')+'</div>';
  var der=B&&B.b.length?B.b[B.b.length-1]:null, px=der?der[4]:q&&q.p, d0=B&&B.b.length?B.b[0][1]:null;
  var m=slMesure(g,sym), ref=m?m.p0:(q&&q.pc), pct=px!=null&&ref?(px-ref)/ref*100:(q&&q.pct);
  var lu=der?slHM((der[0]+60)*1000):(typeof cmkLu==='function'?cmkLu():'');
  var tete='<header class="sl-b-h"><h3 id="sl-mk-t">Le marché en direct</h3>'+seg+'</header>'
    +'<div class="sl-px"><b>'+(px!=null?slPx(px,2):'—')+'</b>'+(pct!=null&&isFinite(pct)?'<i class="cmk-pct '+slTon(pct)+'">'+slPct(pct)+'</i>':'')
      +'<span>'+esc(SL_SYMS.filter(function(s){return s[0]===sym})[0][1])+(m?' · depuis l’annonce':q&&q.pc?' · sur la séance':'')+(lu?' · lu à '+esc(lu):'')+'</span></div>';
  var gr=p==='bientot'?'<p class="sl-vide">Le graphique de la salle commence à son ouverture, à '+esc(slHM(g.ouv))+'.</p>'
    :B&&B.b.length>1?slGraphe(g,B.b,m):B&&B.ko?(q&&q.s&&q.s.length>1&&typeof cmkSpark==='function'?'<div class="sl-gr-repli">'+cmkSpark(q,600,120,'grand')+'</div><p class="sl-vide">Les cours à la minute ne répondent pas : la séance en clôtures de 15 min.</p>':'<p class="sl-vide">Les cours à la minute ne répondent pas pour l’instant.</p>')
    :'<div class="sl-sq" aria-hidden="true"><i></i></div>';
  z.innerHTML=tete+gr+slCotesHTML(C);
}
function slSym(s){if(SL.sym===s)return;SL.sym=s;var g=slSalle(SL.id);if(g)slBougies(g,s);slMarcheMaj();var b=document.querySelector('#sl-mk .sl-seg button.on');if(b)try{b.focus({preventScroll:true})}catch(_){}}
function slSegTouche(e){
  var k=e.key,i=SL_SYMS.map(function(s){return s[0]}).indexOf(SL.sym),n=SL_SYMS.length;
  if(k==='ArrowRight'||k==='ArrowDown')i=(i+1)%n;else if(k==='ArrowLeft'||k==='ArrowUp')i=(i+n-1)%n;else if(k==='Home')i=0;else if(k==='End')i=n-1;else return;
  e.preventDefault();slSym(SL_SYMS[i][0]);
}
// La séance de la salle à la minute : grise avant l'annonce, puis verte ou rouge selon le prix face à celui de l'annonce ;
// l'heure de l'annonce en filet, les mesures en points. L'axe va de l'ouverture à la fermeture de la salle : la courbe avance.
function slGraphe(g,b,m){
  var W=640,H=180,x0=g.ouv/1000,x1=g.fin/1000, vals=b.map(function(x){return x[4]}), mn=Math.min.apply(null,vals), mx=Math.max.apply(null,vals);
  if(m){mn=Math.min(mn,m.p0);mx=Math.max(mx,m.p0)}
  var rg=mx-mn||1, X=function(t){return ((t-x0)/(x1-x0)*W).toFixed(1)}, Y=function(v){return (H-8-(v-mn)/rg*(H-16)).toFixed(1)};
  var t0=Math.floor(g.ts0/60000)*60, av=[], ap=[];
  b.forEach(function(x){var pt=X(x[0]+60)+' '+Y(x[4]);if(x[0]<t0)av.push(pt);else ap.push(pt)});
  if(av.length&&ap.length)ap.unshift(av[av.length-1]);
  var der=b[b.length-1][4], ton=m?slTon(der-m.p0):'egal';
  var path=function(L){return L.length>1?'M'+L.join(' L'):''};
  var lab=SL.sym+' à la minute, de '+slHM(g.ouv)+' à '+slHM(Math.min(Date.now(),g.fin))+(m&&m.h[1]?'. Une minute après l’annonce : '+slPct(m.h[1].pct):'');
  var pts=m?SL_MESURES.filter(function(h){return m.h[h]}).map(function(h){return '<circle class="sl-gr-m" cx="'+X(t0+h*60)+'" cy="'+Y(m.h[h].px)+'" r="3.5"/>'}).join(''):'';
  var tx=Math.max(0,Math.min(W,+X(t0)));
  return '<figure class="sl-gr" role="img" aria-label="'+esc(lab)+'">'
    +'<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true">'
      +(m?'<line class="sl-gr-0" x1="0" x2="'+W+'" y1="'+Y(m.p0)+'" y2="'+Y(m.p0)+'"/>':'')
      +'<line class="sl-gr-t0" x1="'+tx+'" x2="'+tx+'" y1="0" y2="'+H+'"/>'
      +'<path class="sl-gr-av" d="'+path(av)+'"/><path class="sl-gr-ap '+ton+'" d="'+path(ap)+'"/>'+pts+'</svg>'
    +'<figcaption class="sl-gr-ax" aria-hidden="true"><span>'+esc(slHM(g.ouv))+'</span><span class="sl-gr-ann" style="left:'+(tx/W*100).toFixed(2)+'%">'+esc(slHM(g.ts0))+'</span><span>'+esc(slHM(g.fin))+'</span></figcaption>'
  +'</figure>';
}
// Les autres cotes de la Communauté (« Le marché » du rail) : la volatilité et le taux à 10 ans en gris.
function slCotesHTML(C){
  if(typeof CMK_COTES==='undefined')return '';
  var L=CMK_COTES.filter(function(x){return x[0]!==SL.sym&&C[x[0]]&&C[x[0]].p!=null});
  if(!L.length)return '';
  return '<div class="sl-cotes" role="list" aria-label="Les autres marchés">'+L.map(function(x){var k=x[0],q=C[k],t=cmkTonK(k,q.pct);
    return '<div class="cmk-l sl-l" role="listitem" aria-label="'+esc(x[1]+' : '+cmkVal(k,q)+', '+cmkPct(q.pct))+'"><span class="cmk-l-t"><b>'+esc(k==='US10Y'?'10 ans':k)+'</b><em>'+esc(x[1])+'</em></span>'
      +cmkSpark(q,56,22,'',t)+'<span class="cmk-l-v"><b>'+cmkVal(k,q)+'</b><i class="cmk-pct '+t+'">'+cmkPct(q.pct)+'</i></span></div>'}).join('')+'</div>';
}

/* ─── Le mouvement mesuré ─── */
function slMesureMaj(){
  var z=document.getElementById('sl-mv');if(!z)return;
  var g=slSalle(SL.id);if(!g)return;
  var p=slPhase(g), now=Date.now();
  var h='<header class="sl-b-h"><h3 id="sl-mv-t">Le mouvement mesuré</h3><span class="sl-b-s">à '+esc(slHM(g.ts0))+' + 1, 5 et 15 min</span></header>';
  if(p==='bientot'||p==='avant'){
    z.innerHTML=h+'<p class="sl-vide">Mesuré à l’annonce : le prix de '+esc(slHM(g.ts0))+', puis 1, 5 et 15 minutes après. Minotor ne prévoit pas le sens : il mesure ce qui s’est passé.</p>'
      +slEnsembleHTML(g);
    return;
  }
  var lignes=SL_SYMS.map(function(s){
    var m=slMesure(g,s[0]), B=SL.bg[g.id+s[0]];
    var cases=SL_MESURES.map(function(hh){
      var r=m&&m.h[hh], du=now<g.ts0+hh*60e3;
      var c=r?'<i class="cmk-pct '+slTon(r.pct)+'">'+slPct(r.pct)+'</i><em>'+slPts(r.d)+'</em>'
        :du?'<span class="sl-att">à '+esc(slHM(g.ts0+hh*60e3))+'</span>':'<span class="sl-att">'+(B&&(B.ko||B.tf&&B.tf!=='1m')?'non mesurable':'en attente du cours')+'</span>';
      var gn=slGenes(g,hh);
      return '<td class="sl-mv-c'+(gn.length?' mele':'')+'">'+c+(r&&gn.length?'<span class="cm-sr"> (pas attribué à la salle seule)</span>':'')+'</td>';
    }).join('');
    return '<tr><th scope="row"><b>'+s[0]+'</b><span>'+esc(s[1])+'</span></th>'+cases+'</tr>';
  }).join('');
  var tab='<table class="sl-mv-tab"><caption class="cm-sr">Le mouvement du NQ et de l’ES après l’annonce de '+esc(slHM(g.ts0))+'</caption>'
    +'<thead><tr><td></td>'+SL_MESURES.map(function(hh){return '<th scope="col">+'+hh+' min<span>'+esc(slHM(g.ts0+hh*60e3))+'</span></th>'}).join('')+'</tr></thead><tbody>'+lignes+'</tbody></table>';
  // L'attribution, horizon par horizon : seule la salle dans la fenêtre, ou ce qui tombe avec elle.
  var attr=SL_MESURES.map(function(hh){
    var gn=slGenes(g,hh);
    return '<li class="'+(gn.length?'mele':'seule')+'"><b>+'+hh+' min</b><span>'+(gn.length
      ?'Pas attribué '+esc(slAQui(g))+' seul : '+esc(gn.map(function(x){return x.t+' à '+slHM(x.ts)}).filter(function(v,i,t){return t.indexOf(v)===i}).join(', '))+(gn.length>1?' tombent':' tombe')+' aussi dans la fenêtre.'
      :'Aucune autre annonce ni nouvelle forte dans la fenêtre.')+'</span></li>';
  }).join('');
  z.innerHTML=h+'<div class="sl-mv-d" data-lx="non">'+tab+'</div>'+slEnsembleHTML(g)+'<ul class="sl-attr" aria-label="L’attribution du mouvement">'+attr+'</ul>';
}
function slAQui(g){return /^[AEIOUÉ]/.test(g.nom)?'à l’'+g.nom:'au '+g.nom}
function slDu(g){return /^[AEIOUÉ]/.test(g.nom)?'de l’'+g.nom:'du '+g.nom}
// Les chiffres publiés à la même minute que la salle : leur effet ne se sépare pas.
function slEnsembleHTML(g){
  var L=g.ev.filter(function(e){return Math.abs(e.ts-g.ts0)<60e3}).concat(g.avec||[]);
  if(L.length<2)return '';
  var noms=L.map(function(e){return e.titre});
  return '<p class="sl-ens">'+cmI('eclair')+'<span>Publiés ensemble à '+esc(slHM(g.ts0))+' : '+esc(noms.join(', '))+'. Minotor ne sépare pas leur effet : le mouvement est celui de leur publication commune.</span></p>';
}

/* ─── Les chiffres ─── */
function slChiffresMaj(){
  var z=document.getElementById('sl-ch');if(!z)return;
  var g=slSalle(SL.id);if(!g)return;
  var R=slResultats(g), now=Date.now();
  var L=g.ev.concat((g.avec||[]).filter(function(e){return e.pays==='USD'}));
  var lignes=L.map(function(e){
    var r=R[String(e.id||e.titre)], reel=e.reel||e.actuel||e.actual||(r&&r.actuel)||'', pv=(r&&r.prevu)||e.prevu||'', pc=(r&&r.prec)||e.prec||'';
    var fr=function(v){return typeof mtNxFrT==='function'?mtNxFrT(v):v};
    var att=reel?'<b>'+esc(fr(reel))+'</b>':'<span class="sl-att">'+(e.ts>now?'à '+esc(slHM(e.ts)):'en attente du chiffre')+'</span>';
    var gl=slGlose(e.titre);
    return '<li class="sl-ch-l"><div class="sl-ch-n">'+slImpGlyphe(e)+'<span class="cm-sr">'+esc(slImpMot(e))+' · </span><span><b>'+esc(e.titre)+'</b><em>'+esc(slHM(e.ts)+(gl?' · '+gl:''))+'</em></span></div>'
      +'<dl class="sl-ch-v"><div><dt>Précédent</dt><dd>'+(pc?esc(fr(pc)):'—')+'</dd></div><div><dt>Prévu</dt><dd>'+(pv?esc(fr(pv)):'—')+'</dd></div><div class="r"><dt>Réel</dt><dd>'+att+'</dd></div></dl></li>';
  }).join('');
  z.innerHTML='<header class="sl-b-h"><h3 id="sl-ch-t">Les chiffres</h3><span class="sl-b-s">le calendrier Minotor</span></header><ul class="sl-ch-ls">'+lignes+'</ul>';
}

/* ─── Les présents ─── */
function slPresMaj(){
  var z=document.getElementById('sl-pres');if(!z)return;
  var g=slSalle(SL.id);
  if(!g||!slOuverte(g)){z.innerHTML='';return}
  var moi=slMoi(), V=(SL.doc&&SL.doc.votes)||{}, mv=V[moi];
  if(SL.doc&&SL.entre===g.id&&!SL.ko&&!document.hidden&&(!mv||Date.now()-Number(mv.s||0)>SL_BATT+5000)&&Date.now()-(SL.batT||0)>5000){SL.batT=Date.now();slPresence(g.id,true)}
  var L=slPresents(), n=L.length;
  var h='<span class="cm-pile" aria-hidden="true">'+L.slice(0,4).map(function(x){return '<span class="cm-pile-a">'+cmAv(x.uid,x.p||(sf.noms&&sf.noms[x.uid])||'?','xs',false)+'</span>'}).join('')+'</span>'
    +'<b id="sl-pres-n">'+(n?cmPl(n,'trader')+' présent'+(n>1?'s':''):'Personne pour l’instant')+'</b>';
  if(z.innerHTML!==h)z.innerHTML=h;
}

/* ─── La discussion ─── */
function slFormMaj(){
  var z=document.getElementById('sl-form');if(!z)return;
  var g=slSalle(SL.id), p=g?slPhase(g):'', moi=slPseudo(), etat;
  if(!g)etat='';
  else if(p==='bientot')etat='<p class="sl-form-n">La discussion s’ouvre avec la salle, à '+esc(slHM(g.ouv))+'.</p>';
  else if(p==='fermee')etat='<p class="sl-form-n">La salle est fermée : la discussion se relit, elle ne s’écrit plus.</p>';
  else if(SL.ko==='regle')etat='<p class="sl-form-n ko" role="alert">Firestore refuse d’ouvrir la salle à ton compte : la discussion se lit, elle ne s’écrit pas.</p>';
  else if(!moi)etat='<p class="sl-form-n">Choisis ton pseudo pour écrire dans la salle. <button type="button" class="cm-btn" onclick="slPseudoChoisir()">Choisir mon pseudo</button></p>';
  var sig=JSON.stringify([g&&g.id,p,SL.ko,!!moi]);
  if(z.dataset.sig===sig)return;
  z.dataset.sig=sig;
  if(etat!==undefined){z.innerHTML=etat;return}
  z.innerHTML='<form class="sl-champ" onsubmit="event.preventDefault();slEnvoyer()">'
    +'<label class="cm-sr" for="sl-ta">Ton message dans la salle</label>'
    +'<input id="sl-ta" type="text" maxlength="'+SL_MAX+'" autocomplete="off" enterkeyhint="send" placeholder="Écris à la salle…" oninput="slCompte()"/>'
    +'<span class="sl-cpt" id="sl-cpt" aria-hidden="true"></span>'
    +'<button type="submit" class="cm-btn cm-dore sl-env" id="sl-env" aria-label="Envoyer le message">'+cmI('envoyer')+'<span>Envoyer</span></button></form>'
    +'<p class="sl-form-n" id="sl-form-e" role="status" aria-live="polite"></p>';
}
function slPseudoChoisir(){if(typeof CM!=='undefined')CM.presOuv=true;if(typeof socOnglet==='function')socOnglet('classement')}
function slCompte(){var t=document.getElementById('sl-ta'),c=document.getElementById('sl-cpt');if(!t||!c)return;var r=SL_MAX-t.value.length;c.textContent=r<=40?String(r):''}
async function slEnvoyer(){
  var t=document.getElementById('sl-ta'), e=document.getElementById('sl-form-e'), g=slSalle(SL.id);if(!t||!g)return;
  var tx=t.value.replace(/\s+/g,' ').trim().slice(0,SL_MAX);if(!tx)return;
  if(!slOuverte(g)){slFormMaj();return}
  if(SL.envoi||Date.now()-SL.dernier<1500){if(e)e.textContent='Un instant entre deux messages.';return}
  var F=window.fbFns, db=window.fbDb;if(!F||!db)return;
  SL.envoi=true;SL.dernier=Date.now();t.value='';slCompte();if(e)e.textContent='';SL.bas=true;
  try{await F.addDoc(F.collection(db,'posts',g.id,'comments'),{uid:slMoi(),pseudo:slPseudo(),texte:tx,cree:Date.now()})}
  catch(err){t.value=tx;if(e)e.textContent=slRefus(err)?'Ton message n’est pas parti : Firestore l’a refusé.':'Ton message n’est pas parti : le réseau ne répond pas. Réessaie.'}
  SL.envoi=false;
  if(!window.matchMedia||!matchMedia('(pointer:coarse)').matches)try{t.focus({preventScroll:true})}catch(_){}
}
async function slRetirer(id){
  var g=slSalle(SL.id), F=window.fbFns, db=window.fbDb;if(!g||!F||!db)return;
  try{await F.deleteDoc(F.doc(db,'posts',g.id,'comments',id))}catch(e){if(typeof jdAlerte==='function')jdAlerte({titre:'Message non retiré',texte:slRefus(e)?'Firestore a refusé de le retirer.':'Le réseau ne répond pas.',type:'err'})}
}
function slDefile(){var f=document.getElementById('sl-flux');if(!f)return;SL.bas=f.scrollHeight-f.scrollTop-f.clientHeight<40;if(SL.bas){SL.neufs=0;var b=document.getElementById('sl-neufs');if(b)b.hidden=true}}
function slEnBas(focus){var f=document.getElementById('sl-flux');if(!f)return;f.scrollTop=f.scrollHeight;SL.bas=true;SL.neufs=0;var b=document.getElementById('sl-neufs');if(b)b.hidden=true;if(focus)try{f.focus({preventScroll:true})}catch(_){}}
function slFluxMaj(){
  var f=document.getElementById('sl-flux');if(!f)return;
  var g=slSalle(SL.id), moi=slMoi(), adm=typeof adminAutorise==='function'&&adminAutorise();
  var h;
  if(!g)h='';
  else if(slPhase(g)==='bientot')h='<p class="sl-flux-v">'+cmI('bulle')+'<span>Les traders se retrouvent ici dès '+esc(slHM(g.ouv))+', une demi-heure avant l’annonce.</span></p>';
  else if(SL.msgKo==='regle')h='<p class="sl-flux-v ko" role="alert">'+cmI('cadenas')+'<span>Les messages de la salle ne se lisent pas : Firestore refuse leur lecture.</span></p>';
  else if(!SL.msgsVus)h='<div class="sl-sq" aria-hidden="true"><i></i><i></i></div>';
  else if(!SL.msgs.length)h='<p class="sl-flux-v">'+cmI('bulle')+'<span>'+(slPhase(g)==='fermee'?'Personne n’a écrit dans cette salle.':'Personne n’a encore écrit. Dis bonjour à la salle.')+'</span></p>';
  else{
    var ligne=false, avant=0;
    h=SL.msgs.map(function(m){
      var x='', c=Number(m.cree)||0, mien=m.uid===moi;
      if(!ligne&&c>=g.ts0&&Date.now()>=g.ts0){ligne=true;x+='<div class="sl-t0" role="separator" aria-label="L’annonce de '+esc(slHM(g.ts0))+'"><span>'+esc(slHM(g.ts0))+' · l’annonce</span></div>'}
      var suite=avant&&avant===m.uid&&!x;avant=m.uid;
      var nom=mien?'Toi':(m.pseudo||(sf.noms&&sf.noms[m.uid])||'Un trader');
      return x+'<div class="sl-m'+(mien?' moi':'')+(suite?' suite':'')+'" data-id="'+esc(m.id)+'">'
        +'<span class="sl-m-a">'+(suite?'':cmAv(m.uid,m.pseudo||'?','xs',false))+'</span>'
        +'<div class="sl-m-c">'+(suite?'':'<span class="sl-m-h"><b>'+esc(nom)+'</b><time>'+esc(slHM(c))+'</time></span>')
          +'<p>'+esc(String(m.texte||'').slice(0,SL_MAX))+'</p></div>'
        +((mien||adm)&&slOuverte(g)?'<button type="button" class="sl-m-x" onclick="slRetirer(\''+esc(m.id)+'\')" aria-label="Retirer ce message">'+cmI('croix')+'</button>':'')
      +'</div>';
    }).join('');
  }
  if(f.dataset.h===h)return;
  var n=f.querySelectorAll('.sl-m').length, bas=SL.bas;
  f.dataset.h=h;f.innerHTML=h;
  if(bas)f.scrollTop=f.scrollHeight;
  else{var k=f.querySelectorAll('.sl-m').length-n;if(k>0){SL.neufs+=k;var b=document.getElementById('sl-neufs');if(b){b.hidden=false;b.querySelector('span').textContent=SL.neufs>1?SL.neufs+' nouveaux messages':'1 nouveau message'}}}
}

/* ═══ LE BANDEAU DE LA COMMUNAUTÉ, « AUJOURD'HUI » DU RAIL ═══ */
function slBandeHTML(){
  var g=slOuverteMaintenant();if(!g)return '';
  var now=Date.now(), p=slPhase(g,now), e0=g.ev[0];
  var q=p==='avant'?'<em class="att">'+esc(slDans(g.ts0-now))+'</em>':'<em>tombée '+esc(slIlYa(now-g.ts0))+'</em>';
  return '<div class="sl-band" role="region" aria-label="Salle de marché ouverte" data-lx="non">'
    +'<span class="sl-band-i" aria-hidden="true">'+cmI('direct')+'</span>'
    +'<span class="sl-band-t"><b>Salle de marché ouverte</b><span>'+slImpGlyphe(e0)+'<span class="cm-sr">'+esc(slImpMot(e0))+' · </span>'+esc(g.nom)+' à '+esc(slHM(g.ts0))+' · '+q+'</span></span>'
    +'<button type="button" class="cm-btn sl-band-b" onclick="slOuvrir(\''+esc(g.id)+'\')" aria-label="Entrer dans la salle '+esc(slDu(g))+'">Entrer'+cmI('droite')+'</button></div>';
}
function slBandeMaj(){
  var cm=document.getElementById('cm');if(!cm)return;
  var z=document.getElementById('sl-bande');
  if(!z){z=document.createElement('div');z.id='sl-bande';var s=document.getElementById('soc-signal');if(s)cm.insertBefore(z,s);else cm.appendChild(z)}
  var o=typeof soc!=='undefined'?soc.onglet:'';
  var h=currentView==='commu'&&o!=='salle'&&o!=='messages'?slBandeHTML():'';
  if(z.dataset.h!==h){var a=document.activeElement,f=a&&z.contains(a);z.dataset.h=h;z.innerHTML=h;if(f){var b=z.querySelector('button');if(b)try{b.focus({preventScroll:true})}catch(_){}}}
}
// Une ligne d'« Aujourd'hui » : le bouton de sa salle, à côté de « Commenter ».
function slAujBouton(g){
  var p=slPhase(g), on=p==='avant'||p==='apres';
  var lab=(on?'Entrer dans la salle ':p==='bientot'?'La salle ':'Relire la salle ')+slDu(g)+(p==='bientot'?', ouverte à '+slHM(g.ouv):'');
  return '<button type="button" class="sl-a-b'+(on?' on':'')+'" onclick="slOuvrir(\''+esc(g.id)+'\')" aria-label="'+esc(lab)+'" data-tip="'+esc(on?'La salle de marché est ouverte':p==='bientot'?'La salle de marché ouvre à '+slHM(g.ouv):'La salle de marché, fermée')+'">'
    +cmI('direct')+(on?'<span>Salle</span>':'')+'</button>';
}

/* ═══ LES ENVELOPPES ═══ */
(function(){
  // La rubrique « salle » (pas d'onglet dans la piste, comme les messages) : le reste de renderCommu passe comme pour une
  // autre rubrique (Ta présence, la piste, le pupitre…), sans dessiner le Classement que la rubrique inconnue prendrait.
  // Partout : une salle n'est jamais une publication (le fil, le pupitre, le mur).
  var bR=renderCommu;
  renderCommu=function(){
    if(typeof soc!=='undefined'){
      if(soc.posts)soc.posts=slSansSalles(soc.posts);
      if(typeof CM!=='undefined'){if(CM.posts)CM.posts=slSansSalles(CM.posts);if(CM.murs)Object.keys(CM.murs).forEach(function(u){if(CM.murs[u])CM.murs[u]=slSansSalles(CM.murs[u])})}
    }
    if(typeof soc==='undefined'||soc.onglet!=='salle'){
      if(SL.entre||SL.tS)slSortir();
      var r=bR.apply(this,arguments);try{slBandeMaj()}catch(e){console.error('salle de marché :',e)}slBandeTic();return r;
    }
    var cl=window.socClassementHTML;window.socClassementHTML=function(){return ''};
    var r2;try{r2=bR.apply(this,arguments)}finally{window.socClassementHTML=cl}
    var h2=document.getElementById('soc-host');
    if(h2&&currentUser&&soc.erreur!=='permission-denied')try{slRendre(h2)}catch(e){console.error('salle de marché :',e)}
    try{slBandeMaj()}catch(_){}
    return r2;
  };
  // Le pupitre des rubriques qui ne chargent pas le fil : sans les salles.
  if(typeof cmChargerPosts==='function'){var bP=cmChargerPosts;cmChargerPosts=async function(){var r=await bP.apply(this,arguments);if(typeof CM!=='undefined'&&CM.posts)CM.posts=slSansSalles(CM.posts);return r}}
  // Les notifications (les likes, les commentaires de ses publications) : une salle n'en est pas une.
  if(typeof notifLire==='function'){var bN=notifLire;notifLire=async function(){var r=await bN.apply(this,arguments);if(typeof notif!=='undefined'&&notif.posts)notif.posts=slSansSalles(notif.posts);return r}}
  // Le mur d'un trader (lu par auteur) : sans la salle qu'il a ouverte.
  if(typeof cmMurCharger==='function'){var bM=cmMurCharger;cmMurCharger=async function(uid){var r=await bM.apply(this,arguments);if(typeof CM!=='undefined'&&CM.murs&&CM.murs[uid])CM.murs[uid]=slSansSalles(CM.murs[uid]);return r}}
  // « Aujourd'hui » du rail : le bouton de la salle de chaque annonce forte.
  if(typeof cmkAnnoncesHTML==='function'){var bA=cmkAnnoncesHTML;cmkAnnoncesHTML=function(){
    var h=bA.apply(this,arguments);if(!h)return h;
    try{
      var t=document.createElement('template');t.innerHTML=h;
      t.content.querySelectorAll('.cmk-a').forEach(function(l){
        var b=l.querySelector('.cmk-a-b'), m=b&&/cmkCommenter\('([^']*)'\)/.exec(b.getAttribute('onclick')||'');if(!m)return;
        var g=slSalleDeEvt(m[1].replace(/&#39;/g,"'"));if(!g)return;
        var s=document.createElement('span');s.className='sl-a-bs';s.innerHTML=slAujBouton(g);b.parentNode.insertBefore(s,b);s.appendChild(b);
      });
      return t.innerHTML;
    }catch(e){return h}
  }}
  // La notification d'un quart d'heure avant l'annonce : un clic ouvre sa salle (le Mode Trading reste à la notification du
  // jour et à celle de la veille).
  if(typeof ntfContenu==='function'){var bC=ntfContenu;ntfContenu=function(x){
    var C=bC.apply(this,arguments);
    if(x&&x.t==='news-avant'&&x.ets){C.a=['salle',String(x.ets)];C.b=String(C.b||'')+' La salle de marché est ouverte.'}
    return C}}
  if(typeof notifAller==='function'){var bG=notifAller;notifAller=function(type,id){
    if(type==='salle'){if(typeof notifFermer==='function')try{notifFermer()}catch(_){}slOuvrirEvt(null,Number(id));return}
    return bG.apply(this,arguments)}}
  // Échap dans la salle : le champ se quitte d'abord, puis on revient à la rubrique d'avant (plein.js l'appelle).
  var bE=typeof cmmEchap==='function'?cmmEchap:null;
  cmmEchap=function(champ){
    if(currentView==='commu'&&typeof soc!=='undefined'&&soc.onglet==='salle'){
      if(champ){var a=document.activeElement;if(a&&a.closest&&a.closest('#sl')){a.blur();var f=document.getElementById('sl-flux');if(f)try{f.focus({preventScroll:true})}catch(_){}return true}return false}
      slRetour();return true;
    }
    return bE?bE.apply(this,arguments):false;
  };
  // Quitter la Communauté ou se déconnecter : la salle se tait.
  var bS=window.switchView;
  window.switchView=function(v){if(v!=='commu'){slSortir();slBandeTic(true)}return bS.apply(this,arguments)};
  if(typeof logout==='function'){var bL=logout;logout=function(){slSortir();return bL.apply(this,arguments)}}
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&SL.entre){var g=slSalle(SL.entre);if(g&&slOuverte(g))slPresence(SL.entre,true)}});
  window.addEventListener('pagehide',function(){if(SL.entre)slPresence(SL.entre,false)});
  // L'adresse de la salle : #communaute/salle/2026-11-06-1430 (adresses.js, enveloppé une fois toute la page lue).
  function adr(){
    if(typeof adrVue!=='function'||adrVue._sl)return;
    var bV=adrVue;adrVue=function(){
      if(typeof adrVueActive==='function'&&adrVueActive()==='commu'&&typeof soc!=='undefined'&&soc.onglet==='salle'&&SL.id)return 'communaute/salle/'+SL.id.replace(/^salle-/,'');
      return bV.apply(this,arguments)};adrVue._sl=1;
    if(typeof adrVers==='function'){var bW=adrVers;adrVers=function(r,s){
      if(r==='communaute'&&s&&s[1]==='salle'&&s[2]){slOuvrir('salle-'+s[2]);return}
      return bW.apply(this,arguments)}}
    if(typeof adrTitre==='function'){var bT=adrTitre;adrTitre=function(h){
      var r=bT.apply(this,arguments);
      if(/^communaute\/salle\//.test(String(h||''))&&!(typeof adrMT==='function'&&adrMT())){var g=slSalle('salle-'+String(h).split('/')[2]);
        document.title='Salle de marché'+(g?', '+g.nom+' à '+slHM(g.ts0):'')+' — '+(typeof ADR_MARQUE==='string'?ADR_MARQUE:'Minotor Trading')}
      return r}}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',adr);else setTimeout(adr,0);
})();
// Le bandeau suit l'heure (toutes les 20 s dans la Communauté) : il paraît à l'ouverture d'une salle, part à sa fermeture.
function slBandeTic(stop){
  if(stop||currentView!=='commu'){clearInterval(SL.tBand);SL.tBand=0;return}
  if(!SL.tBand)SL.tBand=setInterval(function(){if(currentView!=='commu'){clearInterval(SL.tBand);SL.tBand=0;return}if(!document.hidden)slBandeMaj()},20000);
}
