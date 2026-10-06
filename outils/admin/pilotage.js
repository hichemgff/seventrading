/* ═══ ADMIN : PILOTAGE ═══════════════════════════════════════════════
   Cinq onglets : Pilotage, Membres (renderAdmin, dans index.html), Prop firms
   (statistiques calculées sur les comptes des membres), Communauté
   (modération) et Comparateur (fiches des firmes, cpf-admin.js).

   Ce que l'application enregistre pour ce pilotage, et rien d'autre :
     presence/{uid}      inscription (date du compte Firebase), dernière
                         visite, jours de visite — écrit une fois par jour.
     evenements/{jour}   compteurs du comparateur : vues, guides ouverts,
                         codes promo copiés, clics vers les sites. Aucun nom.
     firmes/_stats       les statistiques des membres publiées par l'admin
                         pour le comparateur (seulement les firmes assez suivies).
   Les comptes des admins ne sont pas comptés dans les clics. */
var adm={d:null,charge:false,erreur:'',pfOuv:'',pfTri:'comptes',filtre:'tous',com:null,seuil:5};

/* ─── Le suivi ─── */
function admJour(d){return (typeof todayISO==='function'&&!d)?todayISO():new Date(d||Date.now()).toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'})}
async function admSuivreConnexion(user){
  try{
    if(!user||!window.fbFns||!window.fbDb)return;
    var j=admJour(), cle='mnt-pres-'+user.uid;
    try{if(localStorage.getItem(cle)===j)return}catch(_){}
    var F=window.fbFns, cree='';
    try{cree=new Date(user.metadata&&user.metadata.creationTime).toISOString().slice(0,10)}catch(_){}
    var jours={};jours[j]=true;
    await F.setDoc(F.doc(window.fbDb,'presence',user.uid),{email:String(user.email||'').toLowerCase(),creeLe:cree,vuLe:j,vuTs:Date.now(),jours:jours},{merge:true});
    try{localStorage.setItem(cle,j)}catch(_){}
  }catch(e){console.warn('présence non enregistrée',e&&e.code)}
}
var admVus={};
function cpfCompter(type,id){
  try{
    if(!window.fbFns||!window.fbDb||typeof currentUser==='undefined'||!currentUser)return;
    if(typeof adminAutorise==='function'&&adminAutorise())return;
    if(typeof adminVueActive==='function'&&adminVueActive())return;
    id=String(id||'_').replace(/[^a-z0-9_-]/gi,'').slice(0,40)||'_';
    var k=type+'.'+id; if(admVus[k])return; admVus[k]=1;
    var F=window.fbFns, o={}; o[type]={}; o[type][id]=F.increment(1);
    F.setDoc(F.doc(window.fbDb,'evenements',admJour()),o,{merge:true}).catch(function(e){console.warn('clic non compté',e&&e.code)});
  }catch(_){}
}

/* ─── Le chargement : tout ce que lit le pilotage, en une fois ─── */
async function admCharger(force){
  if(adm.charge&&!force)return;
  adm.charge=true; adm.erreur=''; admRender();
  var F=window.fbFns, db=window.fbDb;
  var lire=async function(nom,q){try{var s=await F.getDocs(q||F.collection(db,nom)),l=[];s.forEach(function(x){l.push(Object.assign({id:x.id},x.data()))});return {l:l}}catch(e){return {l:[],err:e&&e.code||String(e)}}};
  try{await adminCharger()}catch(_){}
  var r=await Promise.all([
    lire('presence'),
    lire('posts',(function(){try{return F.query(F.collection(db,'posts'),F.orderBy('cree','desc'),F.limit(300))}catch(_){return null}})()),
    lire('reports'),lire('evenements'),lire('firmesHisto')
  ]);
  adm.d={presence:{},posts:r[1].l,reports:r[2].l,evts:r[3].l,histo:r[4].l,
    refus:['presence','posts','reports','evenements','firmesHisto'].filter(function(n,i){return r[i].err})};
  r[0].l.forEach(function(p){adm.d.presence[p.id]=p});
  adm.d.lu=Date.now();
  admRender();
  if(typeof renderAdmin==='function')renderAdmin();
}

/* ─── Petits calculs ─── */
function admJ(iso){return String(iso||'').slice(0,10)}
function admIlYa(n){var d=new Date(Date.now()-n*864e5);return d.toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'})}
function admJoursDepuis(iso){if(!iso)return null;return Math.round((Date.parse(admJour())-Date.parse(admJ(iso)))/864e5)}
function admMembres(){return adminListe||[]}
function admPres(uid){return (adm.d&&adm.d.presence[uid])||null}
function admActif(uid,n){var p=admPres(uid);if(!p||!p.jours)return false;var lim=admIlYa(n);return Object.keys(p.jours).some(function(j){return j>lim})}
function admNbJours(uid,n){var p=admPres(uid);if(!p||!p.jours)return 0;var lim=admIlYa(n);return Object.keys(p.jours).filter(function(j){return j>lim}).length}
function admRelatif(iso){var n=admJoursDepuis(iso);if(n==null)return '—';return n<=0?'aujourd’hui':n===1?'hier':'il y a '+n+' j'}
function admDateCourte(iso){var d=new Date(admJ(iso)+'T12:00:00Z');return isNaN(d)?'—':d.toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'2-digit',timeZone:'Europe/Paris'})}
function admSemaine(iso){var d=new Date(admJ(iso)+'T12:00:00Z');var j=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-j);return d.toISOString().slice(0,10)}
function admMois(iso){return admJ(iso).slice(0,7)}
function admListeMois(n){var r=[],d=new Date(admJour()+'T12:00:00Z');d.setUTCDate(1);for(var i=n-1;i>=0;i--){var x=new Date(d);x.setUTCMonth(d.getUTCMonth()-i);r.push(x.toISOString().slice(0,7))}return r}
function admListeSemaines(n){var r=[],s=admSemaine(admJour());for(var i=n-1;i>=0;i--){var d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-7*i);r.push(d.toISOString().slice(0,10))}return r}
function admListeJours(n){var r=[];for(var i=n-1;i>=0;i--)r.push(admIlYa(i));return r}
function admNomMois(m){var d=new Date(m+'-15T12:00:00Z');return d.toLocaleDateString('fr-FR',{month:'short',timeZone:'UTC'}).replace('.','')}
function admNum(n){return Number(n||0).toLocaleString('fr-FR').replace(/\s/g,' ')}
function admPl(n,m){return admNum(n)+' '+m+(n>1?'s':'')}
function admPct(a,b){return b?Math.round(a/b*100):null}

/* Le nom d'une firme saisi par un membre (« Apex », « MyFundedFutures »…) → la fiche du comparateur. */
function admNorm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'')}
var admAlias={tpt:'tpt',takeprofit:'tpt',mff:'mff',ffn:'ffn',fn:'fundednext',fundednext:'fundednext',alpha:'alpha',apex:'apex',lucid:'lucid',topstep:'topstep',tradeify:'tradeify',tradeday:'tradeday',bulenox:'bulenox',phidias:'phidias'};
function admFirme(nom){
  var n=admNorm(nom); if(!n)return {id:'_',nom:'Sans firme'};
  var F=(cpfDonnees().firmes||[]);
  for(var i=0;i<F.length;i++){var f=F[i],fn=admNorm(f.nom);if(n===fn||n===f.id||fn.indexOf(n)===0||n.indexOf(fn)===0)return {id:f.id,nom:f.nom,f:f}}
  for(var k in admAlias)if(n.indexOf(k)===0){var g=F.find(function(x){return x.id===admAlias[k]});if(g)return {id:g.id,nom:g.nom,f:g}}
  return {id:'x-'+n,nom:String(nom).trim()};
}

/* ─── Les statistiques des prop firms, sur les comptes des membres ─── */
function admStatsFirmes(){
  var S={};
  var g=function(fm){return S[fm.id]=S[fm.id]||{id:fm.id,nom:fm.nom,f:fm.f||null,membres:{},comptes:0,ch:0,chPasse:0,chCrame:0,chActif:0,fi:0,fiCrame:0,fiActif:0,fiPaye:{},
    nPay:0,totPay:0,nDep:0,totDep:0,dureesPasse:[],dureesCrame:[],tailles:{}}};
  admMembres().forEach(function(u){
    var d=u.data||{}, A=d.accounts||{}, nomsF={};
    Object.keys(A).forEach(function(nom){
      var a=A[nom]||{}, fm=admFirme(a.propFirm), s=g(fm);
      nomsF[nom]=fm.id; s.membres[u.uid]=1; s.comptes++;
      if(a.size)s.tailles[a.size]=(s.tailles[a.size]||0)+1;
      var st=a.state||'active';
      if((a.phase||'challenge')==='challenge'){
        s.ch++; if(st==='passed')s.chPasse++; else if(st==='blown')s.chCrame++; else s.chActif++;
        var c=admJ(a.createdAt);
        if(st==='passed'&&a.passedAt&&c){var x=admJoursDepuis(c)-admJoursDepuis(a.passedAt);if(x>=0&&x<400)s.dureesPasse.push(x)}
        if(st==='blown'&&a.blownAt&&c){var y=admJoursDepuis(c)-admJoursDepuis(a.blownAt);if(y>=0&&y<400)s.dureesCrame.push(y)}
      }else{s.fi++; if(st==='blown')s.fiCrame++; else s.fiActif++}
    });
    var acc=d.accounting||{};
    (acc.payouts||[]).forEach(function(p){var fm=p.account&&nomsF[p.account]?{id:nomsF[p.account]}:admFirme(p.propfirm);var s=S[fm.id]||g(admFirme(p.propfirm));
      s.nPay++; s.totPay+=Number(p.amount)||0; if(p.account)s.fiPaye[u.uid+'|'+p.account]=1; s.membres[u.uid]=1});
    (acc.expenses||[]).forEach(function(e){var fm=e.account&&nomsF[e.account]?{id:nomsF[e.account]}:admFirme(e.propfirm);var s=S[fm.id]||g(admFirme(e.propfirm));
      s.nDep++; s.totDep+=Number(e.price)||0; s.membres[u.uid]=1});
  });
  var moy=function(a){return a.length?Math.round(a.reduce(function(x,y){return x+y},0)/a.length):null};
  return Object.keys(S).map(function(k){var s=S[k];
    s.nMembres=Object.keys(s.membres).length; s.reussite=admPct(s.chPasse,s.chPasse+s.chCrame); s.net=s.totPay-s.totDep;
    s.roi=s.totDep?Math.round(s.net/s.totDep*100):null; s.payMoy=s.nPay?s.totPay/s.nPay:null; s.fiAvecPay=Object.keys(s.fiPaye).length;
    s.jPasse=moy(s.dureesPasse); s.jCrame=moy(s.dureesCrame);
    s.taillePref=Object.keys(s.tailles).sort(function(a,b){return s.tailles[b]-s.tailles[a]})[0]||'';
    return s}).filter(function(s){return s.comptes||s.nPay||s.nDep});
}

/* ─── Les clics du comparateur ─── */
function admClics(n){
  var lim=admIlYa(n), T={vue:0,guide:{},code:{},site:{},cmp:0};
  ((adm.d&&adm.d.evts)||[]).forEach(function(e){
    if(e.id<=lim)return;
    ['guide','code','site'].forEach(function(t){var o=e[t]||{};Object.keys(o).forEach(function(k){T[t][k]=(T[t][k]||0)+(Number(o[k])||0)})});
    if(e.vue)Object.keys(e.vue).forEach(function(k){T.vue+=Number(e.vue[k])||0});
    if(e.cmp)Object.keys(e.cmp).forEach(function(k){T.cmp+=Number(e.cmp[k])||0});
  });
  return T;
}
function admSomme(o){return Object.keys(o||{}).reduce(function(s,k){return s+(Number(o[k])||0)},0)}

/* ─── Graphiques : une seule série, barres fines en or, bulle au survol ─── */
function admBarres(points,opt){
  opt=opt||{};
  var W=560,H=170,pg=34,pb=26,ph=12, n=points.length||1, max=Math.max.apply(null,points.map(function(p){return p.v}).concat([opt.min||1]));
  max=admRond(max);
  var pas=(W-pg-8)/n, l=Math.max(4,Math.min(26,pas*.62));
  var echelle=function(v){return H-pb-(v/max)*(H-pb-ph)};
  var grad=[0,.5,1].map(function(t){var v=max*t,y=echelle(v);return '<line x1="'+pg+'" x2="'+W+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'" class="g"/><text x="'+(pg-6)+'" y="'+(y+4).toFixed(1)+'" class="ax" text-anchor="end">'+(opt.argent?admCourt(v):Math.round(v))+'</text>'}).join('');
  var barres=points.map(function(p,i){
    var x=pg+i*pas+(pas-l)/2, y=echelle(p.v), h=Math.max(p.v?2:0,H-pb-y);
    var tip=p.lab+' : '+(opt.argent?money(p.v):admNum(p.v)+(opt.unite?' '+opt.unite:''));
    return '<g data-tip="'+esc(tip)+'"><rect x="'+(pg+i*pas).toFixed(1)+'" y="'+ph+'" width="'+pas.toFixed(1)+'" height="'+(H-pb-ph)+'" class="hit"/>'
      +(h?'<path d="M'+x.toFixed(1)+','+(H-pb)+' V'+(y+Math.min(4,h)).toFixed(1)+' q0,-4 4,-4 h'+(l-8).toFixed(1)+' q4,0 4,4 V'+(H-pb)+' Z" class="b'+(p.fort?' fort':'')+'"/>':'')
      +((p.court!=null?p.court!=='':(i%(opt.chaque||1)===0||i===n-1))?'<text x="'+(x+l/2).toFixed(1)+'" y="'+(H-8)+'" class="ax" text-anchor="middle">'+esc(p.court!=null?p.court:p.lab)+'</text>':'')+'</g>';
  }).join('');
  return '<svg class="adm-ch" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(opt.titre||'')+'">'+grad+'<line x1="'+pg+'" x2="'+W+'" y1="'+(H-pb)+'" y2="'+(H-pb)+'" class="base"/>'+barres+'</svg>';
}
function admRond(m){var p=Math.pow(10,Math.floor(Math.log10(m))),r=m/p;return (r<=1?1:r<=2?2:r<=4?4:r<=5?5:10)*p}
function admCourt(v){v=Number(v)||0;return v>=1e6?'$'+(v/1e6).toFixed(1).replace('.0','')+'M':v>=1000?'$'+(Math.round(v/100)/10).toString().replace('.',',')+'k':'$'+Math.round(v)}
function admCarteGraph(titre,total,sous,svg,tableau){
  return '<div class="adm-gc"><div class="adm-gc-h"><span>'+esc(titre)+'</span><b>'+total+'</b>'+(sous?'<small>'+esc(sous)+'</small>':'')+'</div>'+svg
    +(tableau?'<button type="button" class="adm-tab-b" onclick="this.nextElementSibling.classList.toggle(\'on\');this.textContent=this.nextElementSibling.classList.contains(\'on\')?\'Masquer le tableau\':\'Voir le tableau\'">Voir le tableau</button><div class="adm-tab">'+tableau+'</div>':'')+'</div>';
}
function admTableau(points,argent){return '<table><tbody>'+points.map(function(p){return '<tr><td>'+esc(p.lab)+'</td><td>'+(argent?money(p.v):admNum(p.v))+'</td></tr>'}).join('')+'</tbody></table>'}

/* ─── Rendu commun ─── */
function admKpi(l,v,sub,cls,tip){return '<div class="kpi"'+(tip?' data-tip="'+esc(tip)+'"':'')+'><div class="kpi-lbl">'+l+'</div><div class="kpi-val '+(cls||'')+'">'+v+'</div>'+(sub?'<div class="kpi-sub">'+sub+'</div>':'')+'</div>'}
function admSec(titre,corps,sous,droite){
  return '<section class="settings-section pf-sec adm-sec" data-casse="non"><div class="settings-section-title adm-st"><span>'+titre+'</span>'+(droite||'')+'</div>'+(sous?'<p class="cpf-adm-n">'+sous+'</p>':'')+corps+'</section>';
}
function admMembreLien(u,droite){
  var I=adminIdentite(u);
  return '<button type="button" class="adm-ml" onclick="admVoirMembre(\''+cpfJs(u.uid)+'\')">'+adminAvatar(I)+'<span><b>'+esc(I.nom)+'</b><small>'+esc(droite||'')+'</small></span></button>';
}
function admVoirMembre(uid){adminOuvert=uid;cpfAdmOnglet('comptes');setTimeout(function(){var f=document.getElementById('adm2-fiche');if(f)window.scrollTo({top:f.getBoundingClientRect().top+scrollY-84})},50)}
function admAvert(){
  var R=(adm.d&&adm.d.refus)||[], h='';
  if(R.length)h+='<div class="cpf-adm-alert warn"><b>Firestore refuse encore : '+esc(R.join(', '))+'.</b> Ajoute les nouvelles règles (presence, evenements) dans la console Firebase pour voir ces données. <button type="button" class="cpf-lien" onclick="cpfCopierTexte(ADM_REGLES)">Copier les règles à ajouter</button></div>';
  if(adm.d&&!Object.keys(adm.d.presence).length&&R.indexOf('presence')<0)h+='<div class="cpf-adm-alert info"><b>Le suivi des visites vient de démarrer.</b> Inscriptions, membres actifs et rétention se remplissent à mesure que les membres se connectent.</div>';
  return h;
}
var ADM_REGLES='match /presence/{uid} {\n  allow write: if connecte() && request.auth.uid == uid;\n  allow read: if admin();\n}\nmatch /evenements/{jour} {\n  allow read: if admin();\n  allow write: if connecte() && jour.matches(\'^[0-9]{4}-[0-9]{2}-[0-9]{2}$\');\n}';

function admRender(){
  var host=document.getElementById('adm-plus'); if(!host)return;
  var o=cpfAdm.onglet; if(o==='comptes'||o==='firmes'){host.innerHTML='';return}
  if(typeof adminAutorise==='function'&&!adminAutorise()){host.innerHTML='';return}
  if(!adm.charge){admCharger();}
  if(!adm.d||!adminListe){
    host.innerHTML=admSec('Chargement','<div class="adm-load"><i></i><i></i><i></i></div>','Lecture des membres, des visites, des posts et des clics…');
    if(adminErreur)host.innerHTML=admSec('Lecture impossible','<div class="cpf-adm-alert bad">'+esc(adminErreur==='permission-denied'?'Firestore refuse la lecture des comptes.':adminErreur)+'</div><div class="pf-pied"><button type="button" class="settings-btn settings-btn-primary" onclick="admCharger(true)">Réessayer</button></div>');
    return;
  }
  var y=window.scrollY;
  host.innerHTML='<div class="adm-plus" data-casse="non">'+({pilotage:admPilotage,pf:admPropFirms,com:admCommunaute}[o]||admPilotage)()+'</div>';
  if(Math.abs(window.scrollY-y)>2)window.scrollTo(0,y);
}
function admBarreHaut(){
  return '<div class="adm-haut"><span class="cpf-adm-n">Données lues '+(adm.d&&adm.d.lu?new Date(adm.d.lu).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'}):'')+'</span>'
    +'<button type="button" class="settings-btn" onclick="admCharger(true)">↻ Actualiser</button></div>';
}

/* ─── 1. PILOTAGE ─── */
function admPilotage(){
  var M=admMembres(), R=M.map(function(u){return adminResumeCompte(u.data)}), P=adm.d.presence;
  var pres=Object.keys(P).length, j7=admIlYa(7), j30=admIlYa(30);
  var nouveaux7=M.filter(function(u){var p=P[u.uid];return p&&p.creeLe>j7}).length, nouveaux30=M.filter(function(u){var p=P[u.uid];return p&&p.creeLe>j30}).length;
  var actifs7=M.filter(function(u){return admActif(u.uid,7)}).length, actifs30=M.filter(function(u){return admActif(u.uid,30)}).length;
  var avecComptes=R.filter(function(r){return r.n>0}).length, onb=M.filter(function(u){return u.data.onboarded}).length;
  var somme=function(k){return R.reduce(function(s,r){return s+r[k]},0)};
  // Les séries
  var comptes30=0,pay30=0,payN30=0,dep30=0, parMoisPay={},parMoisCpt={},parMoisDep={};
  M.forEach(function(u){var d=u.data||{};
    Object.values(d.accounts||{}).forEach(function(a){var c=admJ(a.createdAt);if(c){parMoisCpt[admMois(c)]=(parMoisCpt[admMois(c)]||0)+1;if(c>j30)comptes30++}});
    ((d.accounting||{}).payouts||[]).forEach(function(p){var m=admMois(p.date);parMoisPay[m]=(parMoisPay[m]||0)+(Number(p.amount)||0);if(admJ(p.date)>j30){pay30+=Number(p.amount)||0;payN30++}});
    ((d.accounting||{}).expenses||[]).forEach(function(e){var m=admMois(e.date);parMoisDep[m]=(parMoisDep[m]||0)+(Number(e.price)||0);if(admJ(e.date)>j30)dep30+=Number(e.price)||0});
  });
  var mois=admListeMois(12), sem=admListeSemaines(12), jours=admListeJours(30);
  var inscSem={};M.forEach(function(u){var p=P[u.uid];if(p&&p.creeLe){var s=admSemaine(p.creeLe);inscSem[s]=(inscSem[s]||0)+1}});
  var actJour={};Object.keys(P).forEach(function(uid){Object.keys(P[uid].jours||{}).forEach(function(j){actJour[j]=(actJour[j]||0)+1})});
  var pS=sem.map(function(s,i){return {lab:'Semaine du '+admDateCourte(s),court:i%3===0?admDateCourte(s).replace(/ \d+$/,''):'',v:inscSem[s]||0,fort:i===sem.length-1}});
  var pJ=jours.map(function(j,i){return {lab:admDateCourte(j),court:i%5===0?String(+j.slice(8)):'',v:actJour[j]||0,fort:i===jours.length-1}});
  var pM=mois.map(function(m,i){return {lab:admNomMois(m)+' '+m.slice(0,4),court:admNomMois(m),v:Math.round(parMoisPay[m]||0),fort:i===mois.length-1}});
  var pC=mois.map(function(m,i){return {lab:admNomMois(m)+' '+m.slice(0,4),court:admNomMois(m),v:parMoisCpt[m]||0,fort:i===mois.length-1}});
  var pD=mois.map(function(m,i){return {lab:admNomMois(m)+' '+m.slice(0,4),court:admNomMois(m),v:Math.round(parMoisDep[m]||0),fort:i===mois.length-1}});
  var posts30=(adm.d.posts||[]).filter(function(p){return p.cree>Date.now()-30*864e5}).length;
  var C=admClics(30), pub=M.filter(function(u){var p=adminPublic[u.uid];return p&&(p.visible||p.prive)}).length;
  // Les listes
  var aRelancer=M.filter(function(u){return !adminResumeCompte(u.data).n}).slice(0,8);
  var inactifs=M.filter(function(u){return adminResumeCompte(u.data).n&&P[u.uid]&&!admActif(u.uid,14)}).slice(0,8);
  var topPay=M.map(function(u){return {u:u,r:adminResumeCompte(u.data)}}).filter(function(x){return x.r.totPay>0}).sort(function(a,b){return b.r.totPay-a.r.totPay}).slice(0,6);
  var topAct=M.map(function(u){return {u:u,n:admNbJours(u.uid,30)}}).filter(function(x){return x.n}).sort(function(a,b){return b.n-a.n}).slice(0,6);
  var liste=function(L,vide){return L.length?'<div class="adm-ll">'+L.join('')+'</div>':'<p class="cpf-adm-n">'+vide+'</p>'};
  return admBarreHaut()+admAvert()
  +admSec('Membres','<div class="kpi-grid adm-k4">'
      +admKpi('Inscrits',admNum(M.length),nouveaux7+' cette semaine · '+nouveaux30+' sur 30 jours','',pres<M.length?'Inscriptions connues pour '+pres+' membres (depuis le début du suivi)':'')
      +admKpi('Actifs sur 7 jours',admNum(actifs7),actifs30+' sur 30 jours'+(M.length?' · '+admPct(actifs30,M.length)+' %':''),'green')
      +admKpi('Activation',(admPct(avecComptes,M.length)||0)+' %',avecComptes+' membres suivent au moins un compte')
      +admKpi('Onboarding terminé',(admPct(onb,M.length)||0)+' %',onb+' sur '+M.length)
    +'</div>')
  +admSec('Trading déclaré par les membres','<div class="kpi-grid adm-k4">'
      +admKpi('Comptes suivis',admNum(somme('n')),comptes30+' ouverts sur 30 jours · '+somme('actifs')+' actifs')
      +admKpi('Payouts déclarés',money(somme('totPay')),money(pay30)+' sur 30 jours ('+payN30+')','green')
      +admKpi('Dépenses déclarées',money(somme('totDep')),money(dep30)+' sur 30 jours','red')
      +admKpi('Net des membres',money(somme('net')),'Payouts moins dépenses',somme('net')>=0?'green':'red')
    +'</div>')
  +admSec('Communauté et comparateur','<div class="kpi-grid adm-k4">'
      +admKpi('Profils dans la Communauté',admNum(pub),M.length?admPct(pub,M.length)+' % des membres':'')
      +admKpi('Posts sur 30 jours',admNum(posts30),(adm.d.reports||[]).length+' signalement'+((adm.d.reports||[]).length>1?'s':'')+' en attente',(adm.d.reports||[]).length?'red':'')
      +admKpi('Guides ouverts (30 j)',admNum(admSomme(C.guide)),admNum(C.vue)+' visites du comparateur')
      +admKpi('Codes promo copiés (30 j)',admNum(admSomme(C.code)),admNum(admSomme(C.site))+' clics vers les sites des firmes','gold')
    +'</div>')
  +admSec('Évolution','<div class="adm-graphs">'
      +admCarteGraph('Inscriptions par semaine',admNum(pS.reduce(function(s,p){return s+p.v},0)),'12 dernières semaines',admBarres(pS,{titre:'Inscriptions par semaine',unite:'inscrits'}),admTableau(pS))
      +admCarteGraph('Membres actifs par jour',admNum(pJ[pJ.length-1].v),'aujourd’hui · 30 derniers jours',admBarres(pJ,{titre:'Membres actifs par jour',unite:'membres'}),admTableau(pJ))
      +admCarteGraph('Payouts déclarés par mois',money(pM[pM.length-1].v),'ce mois-ci · 12 derniers mois',admBarres(pM,{titre:'Payouts déclarés par mois',argent:true}),admTableau(pM,true))
      +admCarteGraph('Comptes ouverts par mois',admNum(pC[pC.length-1].v),'ce mois-ci · 12 derniers mois',admBarres(pC,{titre:'Comptes ouverts par mois',unite:'comptes'}),admTableau(pC))
      +admCarteGraph('Achats de comptes par mois',money(pD[pD.length-1].v),'dépenses déclarées · 12 derniers mois',admBarres(pD,{titre:'Achats de comptes par mois',argent:true}),admTableau(pD,true))
    +'</div>','Une barre par période ; survole-la pour la valeur exacte. La barre la plus vive est la période en cours.')
  +'<div class="adm-2col">'
    +admSec('À relancer',liste(aRelancer.map(function(u){var p=P[u.uid];return admMembreLien(u,'Aucun compte suivi'+(p?' · vu '+admRelatif(p.vuLe):''))}),'Tous les membres suivent au moins un compte.')
      +(inactifs.length?'<div class="settings-section-title adm-st2">Inactifs depuis 14 jours</div>'+liste(inactifs.map(function(u){return admMembreLien(u,'Vu '+admRelatif(P[u.uid].vuLe)+' · '+adminResumeCompte(u.data).n+' comptes')}),''):''),'Des membres inscrits qui n’ont encore rien suivi, ou qui ne reviennent plus.')
    +admSec('Les plus engagés',
      '<div class="settings-section-title adm-st2">Meilleurs payouts déclarés</div>'+liste(topPay.map(function(x){return admMembreLien(x.u,money(x.r.totPay)+' · '+x.r.payouts+' payouts')}),'Aucun payout déclaré.')
      +'<div class="settings-section-title adm-st2">Les plus présents (30 j)</div>'+liste(topAct.map(function(x){return admMembreLien(x.u,x.n+' jour'+(x.n>1?'s':'')+' de visite')}),'Le suivi des visites démarre.'))
  +'</div>'
  +admSec('Exports','<div class="pf-pied cpf-pied-g">'
      +'<button type="button" class="settings-btn" onclick="admCsvMembres()">Membres (CSV)</button>'
      +'<button type="button" class="settings-btn" onclick="admCsvFirmes()">Statistiques des prop firms (CSV)</button>'
      +'<button type="button" class="settings-btn" onclick="admCsvClics()">Clics du comparateur (CSV)</button></div>','Pour un tableur ou une analyse plus poussée.');
}

/* ─── 2. PROP FIRMS : ce que vivent les membres ─── */
function admPropFirms(){
  var S=admStatsFirmes(), tri=adm.pfTri;
  var cle={comptes:function(s){return -s.comptes},reussite:function(s){return -(s.reussite==null?-1:s.reussite)},payouts:function(s){return -s.totPay},net:function(s){return -s.net},nom:function(s){return s.nom.toLowerCase()}}[tri];
  S.sort(function(a,b){var x=cle(a),y=cle(b);return x<y?-1:x>y?1:0});
  var tot=S.reduce(function(t,s){t.c+=s.comptes;t.p+=s.chPasse;t.x+=s.chCrame;t.pay+=s.totPay;t.dep+=s.totDep;return t},{c:0,p:0,x:0,pay:0,dep:0});
  var C=admClics(30), pub=(cpfDonnees().stats)||null;
  var tris=[['comptes','Comptes'],['reussite','Réussite'],['payouts','Payouts'],['net','Net'],['nom','Nom']];
  var lignes=S.map(function(s){
    var ouv=adm.pfOuv===s.id, cl=s.f?{g:C.guide[s.id]||0,c:C.code[s.id]||0,s:C.site[s.id]||0}:null;
    var r=s.reussite;
    return '<button type="button" class="adm-pf'+(ouv?' on':'')+'" onclick="adm.pfOuv=adm.pfOuv===\''+cpfJs(s.id)+'\'?\'\':\''+cpfJs(s.id)+'\';admRender()">'
      +(s.f?cpfLogo(s.f,'sm'):'<span class="cpf-logo sm"><b>'+esc(s.nom.slice(0,2).toUpperCase())+'</b></span>')
      +'<span class="adm-pf-n"><b>'+esc(s.nom)+'</b><small>'+s.nMembres+' membre'+(s.nMembres>1?'s':'')+(s.f?'':' · hors comparateur')+'</small></span>'
      +'<span class="adm-pf-c" data-l="Comptes"><b>'+s.comptes+'</b><small>'+s.ch+' évals · '+s.fi+' financés</small></span>'
      +'<span class="adm-pf-r" data-l="Réussite des évals">'+(r==null?'<small>pas encore de résultat</small>':'<b>'+r+' %</b><i><em style="width:'+r+'%"></em></i><small>'+s.chPasse+' passées · '+s.chCrame+' cramées</small>')+'</span>'
      +'<span class="adm-pf-c" data-l="Payouts"><b>'+money(s.totPay)+'</b><small>'+s.nPay+' versement'+(s.nPay>1?'s':'')+'</small></span>'
      +'<span class="adm-pf-c" data-l="Net"><b class="'+(s.net>=0?'plus':'moins')+'">'+money(s.net)+'</b><small>'+(s.roi==null?'—':(s.roi>0?'+':'')+s.roi+' % des dépenses')+'</small></span>'
      +'<svg class="adm2-chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4l4 4-4 4"/></svg></button>'
      +(ouv?'<div class="adm-pf-det"><div class="kpi-grid adm-k4">'
        +admKpi('Évals en cours',s.chActif,s.ch+' évaluations au total')
        +admKpi('Temps pour passer',s.jPasse==null?'—':s.jPasse+' j','en moyenne, '+s.dureesPasse.length+' évals')
        +admKpi('Temps avant de cramer',s.jCrame==null?'—':s.jCrame+' j','en moyenne, '+s.dureesCrame.length+' évals')
        +admKpi('Financés avec payout',s.fiAvecPay+' / '+s.fi,s.fiCrame+' financés cramés')
        +admKpi('Payout moyen',s.payMoy==null?'—':money(s.payMoy),'par versement','green')
        +admKpi('Dépenses',money(s.totDep),s.nDep+' achat'+(s.nDep>1?'s':''),'red')
        +admKpi('Taille préférée',s.taillePref?(isNaN(+s.taillePref)?esc(String(s.taillePref)):cpfK(+s.taillePref)):'—','la plus suivie')
        +(cl?admKpi('Intérêt (30 j)',admNum(cl.g)+' guides',admNum(cl.c)+' codes copiés · '+admNum(cl.s)+' clics site'):'')
        +'</div></div>':'');
  }).join('');
  var publie=pub&&pub.firmes?Object.keys(pub.firmes).length:0;
  return admBarreHaut()+admAvert()
  +admSec('Ce que vivent les membres','<div class="kpi-grid adm-k4">'
      +admKpi('Firmes suivies',S.filter(function(s){return s.comptes}).length,S.filter(function(s){return !s.f}).length+' hors comparateur')
      +admKpi('Réussite moyenne des évals',(admPct(tot.p,tot.p+tot.x)==null?'—':admPct(tot.p,tot.p+tot.x)+' %'),tot.p+' passées · '+tot.x+' cramées','green')
      +admKpi('Payouts déclarés',money(tot.pay),'toutes firmes','green')
      +admKpi('Rentabilité',money(tot.pay-tot.dep),tot.dep?Math.round((tot.pay-tot.dep)/tot.dep*100)+' % des dépenses':'',tot.pay>=tot.dep?'green':'red')
    +'</div>','Calculé sur les comptes, payouts et dépenses que les membres suivent dans Minotor. La réussite compte les évaluations terminées : passées ÷ (passées + cramées).')
  +admSec('Par prop firm','<div class="adm-bar2"><div class="cpf-sort"><span>Trier par</span>'+tris.map(function(t){return '<button type="button" class="'+(tri===t[0]?'on':'')+'" onclick="adm.pfTri=\''+t[0]+'\';admRender()">'+t[1]+'</button>'}).join('')+'</div>'
      +'<button type="button" class="settings-btn" onclick="admCsvFirmes()">Exporter (CSV)</button></div>'
      +'<div class="adm-pf-th"><span></span><span>Firme</span><span>Comptes</span><span>Réussite des évals</span><span>Payouts</span><span>Net</span><span></span></div>'
      +(lignes||'<p class="cpf-adm-n">Aucun compte suivi pour l’instant.</p>'))
  +admSec('Dans le comparateur','<div class="adm-pubrow"><div><b>Seuil : '+adm.seuil+' évaluations terminées minimum</b><p class="cpf-adm-n">Seules les firmes assez suivies s’affichent, sans aucun nom de membre : taux de réussite, nombre de comptes suivis, payout moyen.'
        +(publie?' Publié pour '+publie+' firme'+(publie>1?'s':'')+(pub.le?' le '+esc(cpfDateFr(pub.le)):'')+'.':' Rien n’est publié pour l’instant.')+'</p></div>'
      +'<div class="adm-pubb">'+cpfChoixSeuil()+'<button type="button" class="settings-btn settings-btn-primary" onclick="admPublierStats()">Publier les statistiques</button>'
      +(publie?'<button type="button" class="settings-btn cpf-danger" onclick="admRetirerStats()">Retirer</button>':'')+'</div></div>',
      'Les guides et le comparateur affichent « Chez les membres Minotor » pour chaque firme publiée.');
}
function cpfChoixSeuil(){
  return '<div class="cpf-seg adm-seuil" role="radiogroup" aria-label="Seuil">'+[3,5,10,20].map(function(n){return '<button type="button" role="radio" aria-checked="'+(adm.seuil===n)+'" class="'+(adm.seuil===n?'on':'')+'" onclick="adm.seuil='+n+';admRender()">'+n+'</button>'}).join('')+'</div>';
}
async function admPublierStats(){
  var S=admStatsFirmes().filter(function(s){return s.f&&(s.chPasse+s.chCrame)>=adm.seuil}), o={};
  S.forEach(function(s){o[s.id]={reussite:s.reussite,evals:s.chPasse+s.chCrame,comptes:s.comptes,membres:s.nMembres,payMoy:s.payMoy==null?null:Math.round(s.payMoy),nPay:s.nPay,jPasse:s.jPasse}});
  if(!await cpfDialogue({titre:'Publier les statistiques ?',texte:S.length?S.length+' firme'+(S.length>1?'s':'')+' ont au moins '+adm.seuil+' évaluations terminées : '+S.map(function(s){return s.nom}).join(', ')+'. Les membres verront leur taux de réussite dans les guides.':'Aucune firme n’atteint le seuil de '+adm.seuil+' évaluations terminées : rien ne sera affiché.',ok:'Publier'}))return;
  try{var F=window.fbFns;await F.setDoc(F.doc(window.fbDb,'firmes','_stats'),{le:admJour(),seuil:adm.seuil,firmes:o});await cpfCharger(true);admRender();if(typeof sfToast==='function')sfToast('Statistiques publiées')}
  catch(e){cpfDialogue({titre:'Publication impossible',texte:e.code==='permission-denied'?'Firestore refuse l’écriture dans « firmes ».':(e.message||String(e)),ok:'Fermer',seul:true})}
}
async function admRetirerStats(){
  if(!await cpfDialogue({titre:'Retirer les statistiques ?',texte:'Le bloc « Chez les membres Minotor » disparaît des guides et du comparateur.',ok:'Retirer',danger:true}))return;
  try{var F=window.fbFns;await F.deleteDoc(F.doc(window.fbDb,'firmes','_stats'));await cpfCharger(true);admRender()}catch(e){}
}

/* ─── 3. COMMUNAUTÉ : modération ─── */
function admCommunaute(){
  var M=admMembres(), Pb=adminPublic, posts=adm.d.posts||[], rep=adm.d.reports||[];
  var pub=Object.keys(Pb).filter(function(k){return Pb[k].visible&&!Pb[k].prive}).length, priv=Object.keys(Pb).filter(function(k){return Pb[k].prive}).length;
  var auteurs={};posts.forEach(function(p){var a=auteurs[p.uid]=auteurs[p.uid]||{uid:p.uid,pseudo:p.pseudo,n:0,resp:0,com:0};a.n++;a.resp+=Object.keys(p.votes||{}).length;a.com+=p.nCom||0});
  var top=Object.keys(auteurs).map(function(k){return auteurs[k]}).sort(function(a,b){return b.n-a.n||b.resp-a.resp}).slice(0,6);
  var parSem={};posts.forEach(function(p){var s=admSemaine(new Date(p.cree).toISOString());parSem[s]=(parSem[s]||0)+1});
  var sem=admListeSemaines(12), pS=sem.map(function(s,i){return {lab:'Semaine du '+admDateCourte(s),court:i%3===0?admDateCourte(s).replace(/ \d+$/,''):'',v:parSem[s]||0,fort:i===sem.length-1}});
  var postHTML=function(p,signal){
    var d=new Date(p.cree||0);
    return '<div class="adm-post'+(signal?' sig':'')+'"><div class="adm-post-h"><b>'+esc(p.pseudo||'Anonyme')+'</b><small>'+d.toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Paris'})+' · '+Object.keys(p.votes||{}).length+' respects · '+(p.nCom||0)+' commentaires'+(p.img?' · image':'')+'</small></div>'
      +(signal?'<div class="adm-sig">Signalé : « '+esc(signal.raison||'sans raison')+' »</div>':'')
      +'<p>'+esc(String(p.texte||'').slice(0,320))+(String(p.texte||'').length>320?'…':'')+'</p>'
      +'<div class="pf-pied cpf-pied-g">'+(signal?'<button type="button" class="settings-btn" onclick="admIgnorer(\''+cpfJs(signal.id)+'\')">Ignorer le signalement</button>':'')
      +'<button type="button" class="settings-btn cpf-danger" onclick="admSupprimerPost(\''+cpfJs(p.id)+'\')">Supprimer le post</button></div></div>';
  };
  var sigs=rep.map(function(r){var p=posts.find(function(x){return x.id===r.pid});return p?postHTML(p,r):'<div class="adm-post sig"><div class="adm-sig">Signalement d’un post introuvable (déjà supprimé ?) : « '+esc(r.raison||'')+' »</div><div class="pf-pied cpf-pied-g"><button type="button" class="settings-btn" onclick="admIgnorer(\''+cpfJs(r.id)+'\')">Classer</button></div></div>'}).join('');
  return admBarreHaut()+admAvert()
  +admSec('La Communauté','<div class="kpi-grid adm-k4">'
      +admKpi('Profils publics',admNum(pub),priv+' profils privés')
      +admKpi('Posts',admNum(posts.length),posts.filter(function(p){return p.cree>Date.now()-7*864e5}).length+' cette semaine')
      +admKpi('Commentaires',admNum(posts.reduce(function(s,p){return s+(p.nCom||0)},0)),'sur ces posts')
      +admKpi('Signalements',admNum(rep.length),rep.length?'à traiter ci-dessous':'rien à traiter',rep.length?'red':'green')
    +'</div>'+'<div class="adm-graphs un">'+admCarteGraph('Posts par semaine',admNum(pS[pS.length-1].v),'cette semaine · 12 dernières semaines',admBarres(pS,{titre:'Posts par semaine',unite:'posts'}),admTableau(pS))+'</div>')
  +(rep.length?admSec('Signalements à traiter','<div class="adm-posts">'+sigs+'</div>'):'')
  +admSec('Auteurs les plus actifs',top.length?'<div class="adm-ll">'+top.map(function(a){var u=M.find(function(x){return x.uid===a.uid});
      return u?admMembreLien(u,admPl(a.n,'post')+' · '+admPl(a.resp,'respect')+' · '+admPl(a.com,'commentaire')):'<div class="adm-ml"><span><b>'+esc(a.pseudo||a.uid)+'</b><small>'+admPl(a.n,'post')+'</small></span></div>'}).join('')+'</div>':'<p class="cpf-adm-n">Pas encore de post.</p>')
  +admSec('Posts récents','<div class="adm-posts">'+(posts.slice(0,30).map(function(p){return postHTML(p,null)}).join('')||'<p class="cpf-adm-n">Pas encore de post.</p>')+'</div>','Les 30 derniers ; un post supprimé disparaît du fil pour tout le monde.');
}
async function admSupprimerPost(pid){
  var p=(adm.d.posts||[]).find(function(x){return x.id===pid}); if(!p)return;
  if(!await cpfDialogue({titre:'Supprimer ce post ?',texte:'Le post de '+(p.pseudo||'ce membre')+' disparaît du fil pour tout le monde, avec son image.',ok:'Supprimer',danger:true}))return;
  try{
    var F=window.fbFns;
    if(p.img)await F.deleteDoc(F.doc(window.fbDb,'postImg',pid)).catch(function(){});
    await F.deleteDoc(F.doc(window.fbDb,'posts',pid));
    for(var r of (adm.d.reports||[]).filter(function(s){return s.pid===pid}))await F.deleteDoc(F.doc(window.fbDb,'reports',r.id)).catch(function(){});
    adm.d.posts=adm.d.posts.filter(function(x){return x.id!==pid}); adm.d.reports=adm.d.reports.filter(function(s){return s.pid!==pid});
    if(typeof soc!=='undefined'){soc.posts=null;soc.signaux=null}
    admRender();
  }catch(e){cpfDialogue({titre:'Suppression impossible',texte:e.message||String(e),ok:'Fermer',seul:true})}
}
async function admIgnorer(rid){
  try{var F=window.fbFns;await F.deleteDoc(F.doc(window.fbDb,'reports',rid));adm.d.reports=adm.d.reports.filter(function(s){return s.id!==rid});if(typeof soc!=='undefined')soc.signaux=null;admRender()}
  catch(e){cpfDialogue({titre:'Action impossible',texte:e.message||String(e),ok:'Fermer',seul:true})}
}

/* ─── 4. COMPARATEUR : la santé des fiches (au-dessus de la liste des firmes) ─── */
function admSanteComparateur(){
  if(!adm.d){if(!adm.charge)admCharger();return ''}
  var F=cpfFirmes(true), auj=cpfAujourdhui(), C=admClics(30);
  var vieilles=F.filter(function(f){return !f.majLe||admJoursDepuis(f.majLe)>30});
  var promos=[];F.forEach(function(f){(f.evals||[]).forEach(function(p){(p.tailles||[]).forEach(function(l){if(cpfPromoActive(l)&&l.fin){var d=cpfFinDate(l.fin),n=Math.round((Date.parse(d)-Date.parse(auj))/864e5);if(n<=14&&!promos.some(function(x){return x.f===f&&x.d===d}))promos.push({f:f,d:d,n:n,code:l.code})}})})});
  promos.sort(function(a,b){return a.n-b.n});
  var clics=F.map(function(f){return {f:f,g:C.guide[f.id]||0,c:C.code[f.id]||0,s:C.site[f.id]||0}}).sort(function(a,b){return (b.g+b.c+b.s)-(a.g+a.c+a.s)});
  var maxc=Math.max.apply(null,clics.map(function(x){return x.g+x.c+x.s}).concat([1]));
  var H=(adm.d.histo||[]).slice().sort(function(a,b){return b.date-a.date}).slice(0,12);
  var nomF=function(id){var f=cpfFirme(id);return f?f.nom:id};
  return '<div class="adm-2col">'
    +admSec('À surveiller',
      '<div class="settings-section-title adm-st2">Fiches à revérifier (plus de 30 jours)</div>'
      +(vieilles.length?'<div class="adm-ll">'+vieilles.map(function(f){return '<button type="button" class="adm-ml" onclick="cpfAdmOuvrir(\''+cpfJs(f.id)+'\')">'+cpfLogo(f,'sm')+'<span><b>'+esc(f.nom)+'</b><small>Mise à jour '+(f.majLe?admRelatif(f.majLe):'inconnue')+'</small></span></button>'}).join('')+'</div>':'<p class="cpf-adm-n">Toutes les fiches ont moins de 30 jours.</p>')
      +'<div class="settings-section-title adm-st2">Promos qui se terminent (14 jours)</div>'
      +(promos.length?'<div class="adm-ll">'+promos.map(function(x){return '<button type="button" class="adm-ml" onclick="cpfAdmOuvrir(\''+cpfJs(x.f.id)+'\')">'+cpfLogo(x.f,'sm')+'<span><b>'+esc(x.f.nom)+(x.code?' · '+esc(x.code):'')+'</b><small>'+(x.n<0?'terminée':x.n===0?'dernier jour':'encore '+x.n+' j')+' · fin le '+esc(cpfDateCourte(x.d))+'</small></span></button>'}).join('')+'</div>':'<p class="cpf-adm-n">Aucune promo ne se termine dans les 14 jours.</p>'))
    +admSec('Intérêt des membres (30 jours)',
      '<div class="adm-clics">'+clics.map(function(x){var t=x.g+x.c+x.s;return '<div>'+cpfLogo(x.f,'xs')+'<span>'+esc(x.f.nom)+'</span><i data-tip="'+esc(x.g+' guides · '+x.c+' codes · '+x.s+' clics site')+'"><em style="width:'+(t/maxc*100).toFixed(0)+'%"></em></i><b>'+t+'</b></div>'}).join('')+'</div>'
      +'<p class="cpf-adm-n">'+admNum(C.vue)+' visites du comparateur · '+admNum(admSomme(C.guide))+' guides ouverts · '+admNum(admSomme(C.code))+' codes copiés · '+admNum(admSomme(C.site))+' clics vers les sites · '+admNum(C.cmp)+' comparaisons.</p>')
  +'</div>'
  +(H.length?admSec('Journal des modifications','<div class="adm-journal">'+H.map(function(h){return '<div><b>'+esc(nomF(h.id))+'</b><span>'+(h.supprime?'supprimée':'enregistrée')+' par '+esc(h.par||'?')+'</span><small>'+new Date(h.date).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Paris'})+'</small></div>'}).join('')+'</div>','Les 12 derniers enregistrements, toutes firmes confondues.'):'');
}

/* ─── Exports CSV ─── */
function admCsv(nom,lignes){
  var t=lignes.map(function(l){return l.map(function(v){v=v==null?'':String(v);return /[";\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(';')}).join('\n');
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+t],{type:'text/csv;charset=utf-8'}));a.download=nom+'-'+admJour()+'.csv';document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);
}
function admCsvMembres(){
  admCsv('membres',[['E-mail','Pseudo','Identifiant','Inscrit le','Vu le','Jours actifs (30 j)','Comptes','Actifs','Passés','Cramés','Payouts','Total payouts','Dépenses','Total dépenses','Net','Onboarding']].concat(admMembres().map(function(u){
    var R=adminResumeCompte(u.data),p=admPres(u.uid)||{},I=adminIdentite(u);
    return [u.data.__email||'',(u.data.social&&u.data.social.pseudo)||'',u.uid,p.creeLe||'',p.vuLe||'',admNbJours(u.uid,30),R.n,R.actifs,R.passes,R.crames,R.payouts,R.totPay.toFixed(2),R.depenses,R.totDep.toFixed(2),R.net.toFixed(2),u.data.onboarded?'oui':'non'];
  })));
}
function admCsvFirmes(){
  admCsv('prop-firms-membres',[['Firme','Membres','Comptes','Évals','Passées','Cramées','En cours','Réussite %','Financés','Financés cramés','Financés avec payout','Payouts','Total payouts','Dépenses','Total dépenses','Net','Rentabilité %','Jours pour passer','Jours avant de cramer']].concat(admStatsFirmes().map(function(s){
    return [s.nom,s.nMembres,s.comptes,s.ch,s.chPasse,s.chCrame,s.chActif,s.reussite,s.fi,s.fiCrame,s.fiAvecPay,s.nPay,s.totPay.toFixed(2),s.nDep,s.totDep.toFixed(2),s.net.toFixed(2),s.roi,s.jPasse,s.jCrame];
  })));
}
function admCsvClics(){
  var L=[['Jour','Type','Firme','Nombre']];
  ((adm.d&&adm.d.evts)||[]).slice().sort(function(a,b){return a.id<b.id?-1:1}).forEach(function(e){['vue','guide','code','site','cmp'].forEach(function(t){Object.keys(e[t]||{}).forEach(function(k){L.push([e.id,t,k,e[t][k]])})})});
  admCsv('clics-comparateur',L);
}
