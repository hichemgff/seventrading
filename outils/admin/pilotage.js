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
var adm={d:null,charge:false,erreur:'',pfOuv:'',pfTri:'comptes',filtre:'tous',com:null,seuil:5,per:30};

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
  var W=opt.W||560,H=opt.H||170,pg=34,pb=26,ph=12, n=points.length||1, max=Math.max.apply(null,points.map(function(p){return p.v}).concat([opt.min||1]));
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
  admEtatMaj();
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
/* L'état des données vit dans l'en-tête de l'admin (#adm-etat), plus dans chaque onglet. */
function admBarreHaut(){admEtatMaj();return ''}
function admEtatMaj(){
  var e=document.getElementById('adm-etat'); if(!e)return;
  var lu=adm.d&&adm.d.lu?new Date(adm.d.lu).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'}):'';
  e.innerHTML='<span class="adm-pt'+(adm.d?' ok':'')+'"></span><span>'+(adm.d?'Données lues à '+lu:'Lecture…')+'</span>'
    +'<button type="button" class="adm-rafr" onclick="admCharger(true)" aria-label="Actualiser" data-tip="Relire toutes les données">'+admIco('rafr')+'Actualiser</button>';
  admNbMaj();
}
var ADM_IC={
  rafr:'<path d="M20 11a8 8 0 10-2.3 5.7"/><path d="M20 4v7h-7"/>',
  drap:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  sig:'<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17h.01"/>',
  promo:'<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  fiche:'<path d="M6 2h8l5 5v13a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2z"/><path d="M14 2v5h5M8 13h8M8 17h5"/>',
  dodo:'<path d="M21 13A9 9 0 1111 3a7 7 0 0010 10z"/>',
  neuf:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7"/><path d="M19 4v4M17 6h4"/>',
  vide:'<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>',
  cle:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
  ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  compte:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18"/>',
  coupe:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z"/><path d="M17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3"/>',
  feu:'<path d="M12 3c1 4 5 5.5 5 10a5 5 0 01-10 0c0-2.5 1.5-3.5 2-5 1 1.5 1.5 2 3 2-1-2-1-4 0-7z"/>',
  dollar:'<path d="M12 3v18M16.5 7.5c-.8-1.4-2.6-2-4.5-2-2.5 0-4.5 1.2-4.5 3.2 0 4.6 9.5 2.4 9.5 7 0 2-2 3.3-5 3.3-2 0-3.8-.7-4.7-2.2"/>',
  bulle:'<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/>',
  csv:'<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>'
};
function admIco(n){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(ADM_IC[n]||'')+'</svg>'}

/* Ce qui demande une action, calculé une fois et partagé par la vue d'ensemble et les pastilles. */
function admATraiter(){
  if(!adm.d||!adminListe)return [];
  var M=admMembres(), P=adm.d.presence, j14=admIlYa(14), L=[];
  var rep=(adm.d.reports||[]).length;
  if(rep)L.push({k:'sig',grav:'r',n:rep,t:rep>1?'signalements à traiter':'signalement à traiter',s:'Posts signalés dans la Communauté',go:"cpfAdmOnglet('com')",b:'Modérer'});
  var promos=0,vieilles=0;
  try{var F=cpfFirmes(true),auj=cpfAujourdhui();
    vieilles=F.filter(function(f){return !f.majLe||admJoursDepuis(f.majLe)>30}).length;
    F.forEach(function(f){var vu=false;(f.evals||[]).forEach(function(p){(p.tailles||[]).forEach(function(l){if(!vu&&cpfPromoActive(l)&&l.fin){var n=Math.round((Date.parse(cpfFinDate(l.fin))-Date.parse(auj))/864e5);if(n<=7){promos++;vu=true}}})})});
  }catch(_){}
  if(promos)L.push({k:'promo',grav:'o',n:promos,t:promos>1?'promos finissent sous 7 jours':'promo finit sous 7 jours',s:'Code et prix à mettre à jour dans le comparateur',go:"cpfAdmOnglet('firmes')",b:'Voir'});
  var neufs=M.filter(function(u){var p=P[u.uid];return p&&p.creeLe>j14&&!adminResumeCompte(u.data).n}).length;
  if(neufs)L.push({k:'neuf',grav:'o',n:neufs,t:neufs>1?'nouveaux inscrits sans compte':'nouvel inscrit sans compte',s:'Inscrits depuis moins de 14 jours, aucun compte suivi',go:"adminFiltre='sans';cpfAdmOnglet('comptes')",b:'Relancer'});
  var dodo=M.filter(function(u){return adminResumeCompte(u.data).n&&P[u.uid]&&!admActif(u.uid,14)}).length;
  if(dodo)L.push({k:'dodo',grav:'b',n:dodo,t:dodo>1?'membres ne reviennent plus':'membre ne revient plus',s:'Des comptes suivis, mais pas de visite depuis 14 jours',go:"adminFiltre='inactifs';cpfAdmOnglet('comptes')",b:'Voir'});
  if(vieilles)L.push({k:'fiche',grav:'b',n:vieilles,t:vieilles>1?'fiches à revérifier':'fiche à revérifier',s:'Fiches du comparateur non mises à jour depuis 30 jours',go:"cpfAdmOnglet('firmes')",b:'Revoir'});
  var sans=typeof adminSansEmail==='function'?adminSansEmail().length:0;
  if(sans)L.push({k:'vide',grav:'b',n:sans,t:sans>1?'comptes sans e-mail':'compte sans e-mail',s:'Anciens documents à nettoyer',go:"adminFiltre='tous';cpfAdmOnglet('comptes')",b:'Nettoyer'});
  var R=(adm.d.refus||[]);
  if(R.length)L.push({k:'cle',grav:'r',n:R.length,t:'règles Firestore manquantes',s:'Lecture refusée : '+R.join(', '),go:'cpfCopierTexte(ADM_REGLES)',b:'Copier les règles'});
  return L;
}
/* Les pastilles des onglets. */
function admNbMaj(){
  var A=admATraiter(), par={pilotage:A.length,com:(adm.d&&adm.d.reports||[]).length,comptes:0,firmes:0};
  A.forEach(function(x){if(x.k==='neuf'||x.k==='dodo'||x.k==='vide')par.comptes+=x.n;if(x.k==='promo'||x.k==='fiche')par.firmes+=x.n});
  document.querySelectorAll('.adm-nav button').forEach(function(b){
    var i=b.querySelector('.adm-nb');if(!i)return;var n=par[b.dataset.o]||0;
    i.textContent=n>99?'99+':n||'';i.hidden=!n;i.classList.toggle('r',b.dataset.o==='com'&&n>0||b.dataset.o==='pilotage'&&A.some(function(x){return x.grav==='r'}));
  });
}

/* La période choisie et la précédente, pour les écarts. */
function admPer(){return adm.per||30}
function admEntre(iso,a,b){iso=admJ(iso);return !!iso&&iso>a&&iso<=b}
function admEcart(v,av){
  if(!av&&!v)return '<span class="adm-ec">=</span>';
  if(!av)return '<span class="adm-ec up">nouveau</span>';
  var p=Math.round((v-av)/Math.abs(av)*100);
  return '<span class="adm-ec '+(p>0?'up':p<0?'dn':'')+'">'+(p>0?'▲ +':p<0?'▼ ':'')+p+' %</span>';
}
/* Une petite série en barres pour chaque tuile. */
function admMini(vals){
  var mx=Math.max.apply(null,vals.concat([1]));
  return '<span class="adm-mini" aria-hidden="true">'+vals.map(function(v,i){return '<i style="height:'+(v?Math.max(8,v/mx*100):3).toFixed(0)+'%"'+(i===vals.length-1?' class="der"':'')+'></i>'}).join('')+'</span>';
}
function admSeries(n,fn){
  // n jours découpés en 12 tranches au plus
  var t=Math.min(n,14), pas=n/t, r=[];
  for(var i=t-1;i>=0;i--){var a=admIlYa(Math.round((i+1)*pas)),b=admIlYa(Math.round(i*pas));r.push(fn(a,b))}
  return r;
}

/* ─── 1. VUE D'ENSEMBLE ─── */
function admPilotage(){
  var M=admMembres(), P=adm.d.presence, n=admPer(), auj=admJour(), d0=admIlYa(n), d1=admIlYa(2*n);
  var R=M.map(function(u){return adminResumeCompte(u.data)});
  // Les dates de tout ce qui se passe, une fois
  var insc=[],pays=[],cpts=[],posts=(adm.d.posts||[]).map(function(p){return {d:new Date(p.cree||0).toISOString().slice(0,10),p:p}});
  M.forEach(function(u){var p=P[u.uid],d=u.data||{};if(p&&p.creeLe)insc.push({d:p.creeLe,u:u});
    Object.keys(d.accounts||{}).forEach(function(k){var a=d.accounts[k];if(a.createdAt)cpts.push({d:admJ(a.createdAt),u:u,a:a,nom:k})});
    ((d.accounting||{}).payouts||[]).forEach(function(x){if(x.date)pays.push({d:admJ(x.date),v:Number(x.amount)||0,f:x.propfirm||'',u:u})});
  });
  var compte=function(L,a,b){return L.filter(function(x){return admEntre(x.d,a,b)}).length};
  var somme=function(L,a,b){return L.filter(function(x){return admEntre(x.d,a,b)}).reduce(function(s,x){return s+x.v},0)};
  var actifsEntre=function(a,b){return M.filter(function(u){var p=P[u.uid];return p&&p.jours&&Object.keys(p.jours).some(function(j){return j>a&&j<=b})}).length};
  var per=[[7,'7 jours'],[30,'30 jours'],[90,'90 jours']];
  var tete='<div class="adm-ctrl"><div class="adm-seg" role="radiogroup" aria-label="Période">'+per.map(function(x){return '<button type="button" role="radio" aria-checked="'+(n===x[0])+'" class="'+(n===x[0]?'on':'')+'" onclick="adm.per='+x[0]+';admRender()">'+x[1]+'</button>'}).join('')+'</div>'
    +'<span class="adm-ctrl-s">comparé aux '+n+' jours d’avant</span>'
    +'<div class="adm-exp"><button type="button" class="adm-b" onclick="admCsvMembres()">'+admIco('csv')+'Membres</button><button type="button" class="adm-b" onclick="admCsvFirmes()">'+admIco('csv')+'Prop firms</button><button type="button" class="adm-b" onclick="admCsvClics()">'+admIco('csv')+'Clics</button></div></div>';
  // Les quatre tuiles
  var iN=compte(insc,d0,auj), iA=compte(insc,d1,d0), aN=actifsEntre(d0,auj), aA=actifsEntre(d1,d0);
  var pN=somme(pays,d0,auj), pA=somme(pays,d1,d0), poN=compte(posts,d0,auj), poA=compte(posts,d1,d0);
  var tuile=function(ic,l,v,ec,sub,mini,cls){return '<div class="adm-t'+(cls?' '+cls:'')+'"><div class="adm-t-h"><span class="adm-t-i">'+admIco(ic)+'</span><span>'+l+'</span>'+ec+'</div><b>'+v+'</b><small>'+sub+'</small>'+mini+'</div>'};
  var tuiles='<div class="adm-ts">'
    +tuile('neuf','Nouveaux membres','+'+admNum(iN),admEcart(iN,iA),admNum(M.length)+' membres au total',admMini(admSeries(n,function(a,b){return compte(insc,a,b)})))
    +tuile('feu','Membres actifs',admNum(aN),admEcart(aN,aA),(M.length?admPct(aN,M.length)+' % des membres':'')+' sont venus',admMini(admSeries(n,function(a,b){return actifsEntre(a,b)})))
    +tuile('dollar','Payouts déclarés',money(pN).replace(/\.00$/,''),admEcart(pN,pA),compte(pays,d0,auj)+' payout'+(compte(pays,d0,auj)>1?'s':'')+' sur la période',admMini(admSeries(n,function(a,b){return somme(pays,a,b)})),'or')
    +tuile('bulle','Posts publiés',admNum(poN),admEcart(poN,poA),(adm.d.reports||[]).length?(adm.d.reports||[]).length+' signalement(s) en attente':'aucun signalement',admMini(admSeries(n,function(a,b){return compte(posts,a,b)})))
  +'</div>';
  // À traiter
  var A=admATraiter();
  var traiter='<section class="adm-box adm-todo"><div class="adm-box-h"><h3>'+admIco('drap')+'À traiter</h3><span>'+(A.length?A.length+' point'+(A.length>1?'s':''):'tout est à jour')+'</span></div>'
    +(A.length?'<div class="adm-todo-l">'+A.map(function(x){return '<div class="adm-td '+x.grav+'"><span class="adm-td-i">'+admIco(x.k)+'</span><div><b><em>'+x.n+'</em> '+esc(x.t)+'</b><small>'+esc(x.s)+'</small></div><button type="button" class="adm-b" onclick="'+x.go+'">'+esc(x.b)+'</button></div>'}).join('')+'</div>'
      :'<div class="adm-todo-ok"><span>'+admIco('ok')+'</span><div><b>Rien à traiter</b><small>Pas de signalement, de promo qui se termine ni de membre à relancer.</small></div></div>')
  +'</section>';
  // L'activation : où en sont les membres
  var et=[
    ['Inscrits',M.length],
    ['Onboarding terminé',M.filter(function(u){return u.data.onboarded}).length],
    ['Un compte suivi',R.filter(function(r){return r.n>0}).length],
    ['Une séance enregistrée',M.filter(function(u){return Object.values(u.data.accounts||{}).some(function(a){return ['challenge','funded'].some(function(ph){return ((a[ph]||{}).days||[]).some(function(j){return j&&(String(j.date||'').trim()||parseFloat(j.pl))})})})}).length],
    ['Un challenge validé',R.filter(function(r){return r.passes>0}).length],
    ['Un payout déclaré',R.filter(function(r){return r.payouts>0}).length]
  ];
  var activ='<section class="adm-box adm-pipe-b"><div class="adm-box-h"><h3>'+admIco('coupe')+'Pipeline des membres</h3><span>jusqu’où ils vont</span></div><div class="adm-pipe">'
    +et.map(function(e,i){var pc=admPct(e[1],M.length)||0,pr=i?admPct(e[1],et[i-1][1]):null;
      return '<div class="adm-pipe-r'+(pc?'':' zero')+'" style="--p:'+pc+'"><span class="adm-pipe-n"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="f"/><circle cx="18" cy="18" r="15" class="v" pathLength="100" stroke-dasharray="'+pc+' 100" transform="rotate(-90 18 18)"/></svg><em>'+(i+1)+'</em></span>'
        +'<span class="adm-pipe-t"><b>'+e[0]+'</b><small>'+(!i?'le point de départ':pr!=null?pr+' % de l’étape d’avant':'—')+'</small></span>'
        +'<span class="adm-pipe-v"><b>'+admNum(e[1])+'</b><small>'+pc+' %</small></span></div>'}).join('')
  +'</div></section>';
  // Le fil de ce qui se passe
  var ev=[];
  insc.forEach(function(x){ev.push({d:x.d,u:x.u,ic:'neuf',t:'s’est inscrit'})});
  cpts.forEach(function(x){ev.push({d:x.d,u:x.u,ic:'compte',t:'a ouvert '+(typeof nomCompte==='function'?nomCompte(x.a):x.nom)})});
  M.forEach(function(u){Object.keys(u.data.accounts||{}).forEach(function(k){var a=u.data.accounts[k];
    if(a.passedAt)ev.push({d:admJ(a.passedAt),u:u,ic:'coupe',t:'a validé '+(typeof nomCompte==='function'?nomCompte(a):k),c:'ok'});
    if(a.blownAt)ev.push({d:admJ(a.blownAt),u:u,ic:'feu',t:'a cramé '+(typeof nomCompte==='function'?nomCompte(a):k),c:'ko'})})});
  pays.forEach(function(x){ev.push({d:x.d,u:x.u,ic:'dollar',t:'a déclaré un payout de '+money(x.v).replace(/\.00$/,'')+(x.f?' ('+x.f+')':''),c:'or'})});
  posts.forEach(function(x){var u=M.find(function(m){return m.uid===x.p.uid});if(u)ev.push({d:x.d,u:u,ic:'bulle',t:'a publié « '+String(x.p.texte||'').slice(0,48)+(String(x.p.texte||'').length>48?'…':'')+' »'})});
  ev=ev.filter(function(e){return e.d&&e.d<=auj}).sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:0}).slice(0,14);
  var fil='<section class="adm-box adm-fil"><div class="adm-box-h"><h3>'+admIco('bulle')+'Ce qui se passe</h3><span>les derniers événements</span></div>'
    +(ev.length?'<div class="adm-fil-l">'+ev.map(function(e){var I=adminIdentite(e.u);return '<button type="button" class="adm-ev" onclick="admVoirMembre(\''+cpfJs(e.u.uid)+'\')"><span class="adm-ev-i '+(e.c||'')+'">'+admIco(e.ic)+'</span>'+adminAvatar(I)+'<span class="adm-ev-t"><b>'+esc(I.nom.split('@')[0])+'</b> '+esc(e.t)+'</span><small>'+admRelatif(e.d)+'</small></button>'}).join('')+'</div>'
      :'<p class="cpf-adm-n">Rien encore.</p>')
  +'</section>';
  // Les graphiques
  var mois=admListeMois(12), sem=admListeSemaines(12), jours=admListeJours(30);
  var inscSem={};insc.forEach(function(x){var s=admSemaine(x.d);inscSem[s]=(inscSem[s]||0)+1});
  var actJour={};Object.keys(P).forEach(function(uid){Object.keys(P[uid].jours||{}).forEach(function(j){actJour[j]=(actJour[j]||0)+1})});
  var pmP={},pmC={},pmD={};pays.forEach(function(x){var m=admMois(x.d);pmP[m]=(pmP[m]||0)+x.v});cpts.forEach(function(x){var m=admMois(x.d);pmC[m]=(pmC[m]||0)+1});
  M.forEach(function(u){((u.data.accounting||{}).expenses||[]).forEach(function(e){var m=admMois(e.date);pmD[m]=(pmD[m]||0)+(Number(e.price)||0)})});
  var pS=sem.map(function(s,i){return {lab:'Semaine du '+admDateCourte(s),court:i%3===0?admDateCourte(s).replace(/ \d+$/,''):'',v:inscSem[s]||0,fort:i===sem.length-1}});
  var pJ=jours.map(function(j,i){return {lab:admDateCourte(j),court:i%5===0?String(+j.slice(8)):'',v:actJour[j]||0,fort:i===jours.length-1}});
  var pM=mois.map(function(m,i){return {lab:admNomMois(m)+' '+m.slice(0,4),court:admNomMois(m),v:Math.round(pmP[m]||0),fort:i===mois.length-1}});
  var pC=mois.map(function(m,i){return {lab:admNomMois(m)+' '+m.slice(0,4),court:admNomMois(m),v:pmC[m]||0,fort:i===mois.length-1}});
  var pD=mois.map(function(m,i){return {lab:admNomMois(m)+' '+m.slice(0,4),court:admNomMois(m),v:Math.round(pmD[m]||0),fort:i===mois.length-1}});
  var graphs='<div class="adm-graphs">'
    +admCarteGraph('Membres actifs par jour',admNum(pJ[pJ.length-1].v),'aujourd’hui · 30 derniers jours',admBarres(pJ,{titre:'Membres actifs par jour',unite:'membres'}),admTableau(pJ))
    +admCarteGraph('Inscriptions par semaine',admNum(pS.reduce(function(s,p){return s+p.v},0)),'12 dernières semaines',admBarres(pS,{W:340,H:190,chaque:3,titre:'Inscriptions par semaine',unite:'inscrits'}),admTableau(pS))
    +admCarteGraph('Payouts déclarés par mois',money(pM[pM.length-1].v).replace(/\.00$/,''),'ce mois-ci · 12 derniers mois',admBarres(pM,{W:340,H:190,chaque:3,titre:'Payouts déclarés par mois',argent:true}),admTableau(pM,true))
    +admCarteGraph('Comptes ouverts par mois',admNum(pC[pC.length-1].v),'ce mois-ci · 12 derniers mois',admBarres(pC,{W:340,H:190,chaque:3,titre:'Comptes ouverts par mois',unite:'comptes'}),admTableau(pC))
    +admCarteGraph('Achats de comptes par mois',money(pD[pD.length-1].v).replace(/\.00$/,''),'dépenses déclarées · 12 derniers mois',admBarres(pD,{W:340,H:190,chaque:3,titre:'Achats de comptes par mois',argent:true}),admTableau(pD,true))
  +'</div>';
  // Les meilleurs
  var topPay=M.map(function(u,i){return {u:u,r:R[i]}}).filter(function(x){return x.r.totPay>0}).sort(function(a,b){return b.r.totPay-a.r.totPay}).slice(0,5);
  var topAct=M.map(function(u){return {u:u,n:admNbJours(u.uid,30)}}).filter(function(x){return x.n}).sort(function(a,b){return b.n-a.n}).slice(0,5);
  var topF=admStatsFirmes().sort(function(a,b){return b.comptes-a.comptes}).slice(0,5);
  var rang=function(L,f){return L.length?'<ol class="adm-rang">'+L.map(function(x,i){return '<li><em>'+(i+1)+'</em>'+f(x)+'</li>'}).join('')+'</ol>':'<p class="cpf-adm-n">Rien encore.</p>'};
  var tops='<div class="adm-3col">'
    +'<section class="adm-box"><div class="adm-box-h"><h3>'+admIco('dollar')+'Meilleurs payouts</h3></div>'+rang(topPay,function(x){return admMembreLien(x.u,money(x.r.totPay).replace(/\.00$/,'')+' · '+admPl(x.r.payouts,'payout'))})+'</section>'
    +'<section class="adm-box"><div class="adm-box-h"><h3>'+admIco('feu')+'Les plus présents</h3><span>30 jours</span></div>'+rang(topAct,function(x){return admMembreLien(x.u,x.n+' jour'+(x.n>1?'s':'')+' de visite')})+'</section>'
    +'<section class="adm-box"><div class="adm-box-h"><h3>'+admIco('compte')+'Firmes les plus suivies</h3></div>'+rang(topF,function(s){return '<button type="button" class="adm-ml" onclick="adm.pfOuv=\''+cpfJs(s.id)+'\';cpfAdmOnglet(\'pf\')">'+(s.f?cpfLogo(s.f,'sm'):'<span class="cpf-logo sm"><b>'+esc(s.nom.slice(0,2).toUpperCase())+'</b></span>')+'<span><b>'+esc(s.nom)+'</b><small>'+admPl(s.comptes,'compte')+' · '+(s.reussite==null?'pas encore de résultat':s.reussite+' % de réussite')+'</small></span></button>'})+'</section>'
  +'</div>';
  // Le bandeau vivant
  var P0=typeof profilDonnees==='function'?profilDonnees():{}, h=+new Date().toLocaleString('en-GB',{hour:'2-digit',hour12:false,timeZone:'Europe/Paris'});
  var net=R.reduce(function(x,r){return x+r.net},0);
  var sN=admSeries(n,function(a,b){return compte(insc,a,b)}), sA=admSeries(n,function(a,b){return actifsEntre(a,b)}), sP=admSeries(n,function(a,b){return somme(pays,a,b)});
  var cumN=0, sNet=pM.map(function(x,i){cumN+=x.v-pD[i].v;return cumN});
  var gros=function(l,v,data,ec,sub,spark,cls){return '<div class="adm-hm'+(cls?' '+cls:'')+'"><span class="adm-hm-l">'+l+'</span><b class="adm-compte" data-v="'+v+'" data-f="'+(data||'')+'">'+(data==='$'?money(v).replace(/\.00$/,''):admNum(v))+'</b><div class="adm-hm-s">'+ec+'<small>'+sub+'</small></div>'+admSpark(spark,cls)+'</div>'};
  var defile=ev.slice(0,12).map(function(e){var I=adminIdentite(e.u);return '<span class="'+(e.c||'')+'"><i></i><b>'+esc(I.nom.split('@')[0])+'</b> '+esc(e.t)+' <em>'+admRelatif(e.d)+'</em></span>'}).join('');
  var hero='<section class="adm-hero" data-carre>'
    +'<div class="adm-hero-fond" aria-hidden="true"><i></i><i></i><i></i></div>'
    +'<div class="adm-hero-h"><span class="adm-live"><i></i>En direct</span><div><h2>'+(h<18&&h>=5?'Bonjour':'Bonsoir')+(P0.prenom||P0.pseudo?', '+esc(P0.prenom||P0.pseudo):'')+'</h2><p><span id="adm-horloge">'+admHorloge()+'</span> · '+admNum(M.length)+' membres suivis</p></div>'
      +'<div class="adm-hero-d">'+tete+'</div></div>'
    +'<div class="adm-hms">'
      +gros('Membres',M.length,'',admEcart(iN,iA),'+'+admNum(iN)+' sur '+n+' j',sN)
      +gros('Actifs',aN,'',admEcart(aN,aA),(M.length?admPct(aN,M.length):0)+' % des membres',sA,'in')
      +gros('Payouts déclarés',Math.round(pN),'$',admEcart(pN,pA),admPl(compte(pays,d0,auj),'payout'),sP,'or')
      +gros('Net des membres',Math.round(net),'$','<span class="adm-ec '+(net>=0?'up':'dn')+'">'+(net>=0?'▲ gagnants':'▼ perdants')+'</span>','payouts − dépenses',sNet,net>=0?'in':'out')
    +'</div>'
    +(defile?'<div class="adm-defile" aria-hidden="true"><div>'+defile+defile+'</div></div>':'')
  +'</section>';
  var neon='<section class="adm-box adm-neon"><div class="adm-box-h"><h3>'+admIco('feu')+'Activité</h3><span>membres actifs chaque jour · 30 jours</span><b class="adm-neon-v">'+admNum(pJ[pJ.length-1].v)+'<small> aujourd’hui</small></b></div>'+admAire(pJ,{unite:'membres'})+'</section>';
  var petits='<div class="adm-graphs adm-petits">'
    +admCarteGraph('Inscriptions par semaine',admNum(pS.reduce(function(x,p){return x+p.v},0)),'12 semaines',admBarres(pS,{W:340,H:170,titre:'Inscriptions par semaine',unite:'inscrits'}),admTableau(pS))
    +admCarteGraph('Payouts déclarés par mois',money(pM[pM.length-1].v).replace(/\.00$/,''),'ce mois-ci',admBarres(pM,{W:340,H:170,titre:'Payouts déclarés par mois',argent:true}),admTableau(pM,true))
    +admCarteGraph('Comptes ouverts par mois',admNum(pC[pC.length-1].v),'ce mois-ci',admBarres(pC,{W:340,H:170,titre:'Comptes ouverts par mois',unite:'comptes'}),admTableau(pC))
    +admCarteGraph('Achats de comptes par mois',money(pD[pD.length-1].v).replace(/\.00$/,''),'ce mois-ci',admBarres(pD,{W:340,H:170,titre:'Achats de comptes par mois',argent:true}),admTableau(pD,true))
  +'</div>';
  setTimeout(function(){admCompter();admHorlogeLancer()},0);
  return admBarreHaut()+admAvert()+hero
    +'<div class="adm-sc adm-sc-1">'+traiter+activ+'</div>'
    +'<div class="adm-sc adm-sc-2">'+neon+fil+'</div>'
    +petits
    +tops;
}
/* Une petite courbe néon (bandeau). */
var ADM_UID=0;
function admSpark(v,cls){
  if(!v||v.length<2)return '';
  var mx=Math.max.apply(null,v.concat([0])),mn=Math.min.apply(null,v.concat([0])),e=mx-mn||1,W=200,H=44,id='admsp'+(++ADM_UID);
  var pts=v.map(function(x,i){return [(i/(v.length-1)*W).toFixed(1),(H-3-(x-mn)/e*(H-8)).toFixed(1)]});
  var l='M'+pts.map(function(p){return p.join(' ')}).join(' L');
  return '<svg class="adm-sp '+(cls||'')+'" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".35"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>'
    +'<path d="'+l+' L'+W+' '+H+' L0 '+H+' Z" fill="url(#'+id+')"/><path d="'+l+'" class="ln" vector-effect="non-scaling-stroke"/></svg>';
}
/* Le graphique en aire néon de l'activité, avec une bulle par jour. */
function admAire(pts,opt){
  opt=opt||{};
  var W=760,H=220,pg=30,pb=24,ph=14,n=pts.length,mx=admRond(Math.max.apply(null,pts.map(function(p){return p.v}).concat([1]))),id='admai'+(++ADM_UID);
  var X=function(i){return pg+i*(W-pg-8)/(n-1)}, Y=function(v){return H-pb-(v/mx)*(H-pb-ph)};
  var l='M'+pts.map(function(p,i){return X(i).toFixed(1)+' '+Y(p.v).toFixed(1)}).join(' L');
  var grille=[0,.5,1].map(function(t){var y=Y(mx*t);return '<line x1="'+pg+'" x2="'+W+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'" class="g"/><text x="'+(pg-6)+'" y="'+(y+4).toFixed(1)+'" class="ax" text-anchor="end">'+Math.round(mx*t)+'</text>'}).join('');
  var zones=pts.map(function(p,i){var x=X(i),w=(W-pg-8)/(n-1);return '<g data-tip="'+esc(p.lab+' : '+admNum(p.v)+(opt.unite?' '+opt.unite:''))+'"><rect x="'+(x-w/2).toFixed(1)+'" y="'+ph+'" width="'+w.toFixed(1)+'" height="'+(H-pb-ph)+'" class="hit"/><circle cx="'+x.toFixed(1)+'" cy="'+Y(p.v).toFixed(1)+'" r="3.5" class="pt"/>'+(p.court?'<text x="'+x.toFixed(1)+'" y="'+(H-6)+'" class="ax" text-anchor="middle">'+esc(p.court)+'</text>':'')+'</g>'}).join('');
  var der=pts[n-1];
  return '<svg class="adm-aire" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Activité"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E7C25A" stop-opacity=".45"/><stop offset="1" stop-color="#E7C25A" stop-opacity="0"/></linearGradient></defs>'
    +grille+'<path d="'+l+' L'+X(n-1).toFixed(1)+' '+(H-pb)+' L'+pg+' '+(H-pb)+' Z" fill="url(#'+id+')" class="ar"/>'
    +'<path d="'+l+'" class="lu"/><path d="'+l+'" class="ln" pathLength="1"/>'+zones
    +'<circle cx="'+X(n-1).toFixed(1)+'" cy="'+Y(der.v).toFixed(1)+'" r="6" class="dern"/><circle cx="'+X(n-1).toFixed(1)+'" cy="'+Y(der.v).toFixed(1)+'" r="6" class="onde"/></svg>';
}
/* Les chiffres du bandeau montent de zéro ; l'horloge tourne. */
function admCompter(){
  if(document.documentElement.classList.contains('v2-calme'))return;
  document.querySelectorAll('#view-admin .adm-compte').forEach(function(el){
    var v=Number(el.getAttribute('data-v'))||0,f=el.getAttribute('data-f'),t0=performance.now();if(!v)return;
    var fmt=function(x){return f==='$'?(x<0?'-':'')+'$'+Math.abs(Math.round(x)).toLocaleString('en-US'):f==='%'?Math.round(x)+' %':admNum(Math.round(x))};
    var pas=function(t){var k=Math.min(1,(t-t0)/1300),e=1-Math.pow(1-k,4);el.textContent=fmt(v*e);if(k<1&&el.isConnected)requestAnimationFrame(pas)};
    requestAnimationFrame(pas);
  });
}
function admHorloge(){return new Date().toLocaleString('fr-FR',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Europe/Paris'})}
var ADM_H=0;
function admHorlogeLancer(){clearInterval(ADM_H);ADM_H=setInterval(function(){var e=document.getElementById('adm-horloge');if(!e||!e.offsetParent){clearInterval(ADM_H);return}e.textContent=admHorloge()},1000)}


/* ═══ Les bandeaux en direct des onglets (même dessin que celui de la vue d'ensemble) ═══
   o = {cle, titre, sous, live, chiffres:[{l,v,f,ec,sub,spark,cls}], defile:[{t,c}]} */
var ADM_VU={};
function admHero(o){
  var gros=function(c){return '<div class="adm-hm'+(c.cls?' '+c.cls:'')+'"><span class="adm-hm-l">'+c.l+'</span><b class="adm-compte" data-v="'+(Number(c.v)||0)+'" data-f="'+(c.f||'')+'">'+(c.aff!=null?c.aff:c.f==='$'?money(c.v).replace(/\.00$/,''):c.f==='%'?(c.v==null?'—':c.v+' %'):admNum(c.v))+'</b>'
    +'<div class="adm-hm-s">'+(c.ec||'')+'<small>'+(c.sub||'')+'</small></div>'+(c.spark?admSpark(c.spark,c.cls):c.jauge!=null?'<span class="adm-jg '+(c.cls||'')+'"><i><em style="width:'+Math.max(2,Math.min(100,c.jauge)).toFixed(1)+'%"></em></i><small>'+(c.jl||'')+'</small></span>':'<span class="adm-sp-vide"></span>')+'</div>'};
  var def=(o.defile||[]).map(function(d){return '<span class="'+(d.c||'')+'"><i></i>'+d.t+'</span>'}).join('');
  var maint=Date.now(), anim=maint-(ADM_VU[o.cle]||0)>4000; ADM_VU[o.cle]=maint;
  if(anim)setTimeout(admCompter,0);
  return '<section class="adm-hero adm-hero-o" data-carre data-casse="non">'
    +'<div class="adm-hero-fond" aria-hidden="true"><i></i><i></i><i></i></div>'
    +'<div class="adm-hero-h"><span class="adm-live"><i></i>'+(o.live||'En direct')+'</span><div><h2>'+o.titre+'</h2><p>'+(o.sous||'')+'</p></div>'+(o.droite?'<div class="adm-hero-d">'+o.droite+'</div>':'')+'</div>'
    +'<div class="adm-hms">'+o.chiffres.map(gros).join('')+'</div>'
    +(def?'<div class="adm-defile" aria-hidden="true"><div>'+def+def+'</div></div>':'')
  +'</section>';
}

/* Le dossier d'un membre (fiche de l'onglet Membres) : le même bandeau que les onglets. */
function admDossier(u,R,I){
  var d=u.data||{}, A=d.accounts||{}, acc=d.accounting||{}, P=admPres(u.uid)||{};
  var pays=(acc.payouts||[]).map(function(x){return {d:admJ(x.date),v:Number(x.amount)||0,f:x.propfirm||''}});
  var deps=(acc.expenses||[]).map(function(x){return {d:admJ(x.date),v:Number(x.price)||0}});
  var cpts=[],ev=[];
  Object.keys(A).forEach(function(k){var a=A[k],nm=typeof nomCompte==='function'?nomCompte(a):k;
    if(a.createdAt){cpts.push({d:admJ(a.createdAt)});ev.push({d:admJ(a.createdAt),t:'a ouvert <b>'+esc(nm)+'</b>'})}
    if(a.passedAt)ev.push({d:admJ(a.passedAt),t:'a validé <b>'+esc(nm)+'</b>',c:'ok'});
    if(a.blownAt)ev.push({d:admJ(a.blownAt),t:'a cramé <b>'+esc(nm)+'</b>',c:'ko'})});
  pays.forEach(function(x){ev.push({d:x.d,t:'payout de <b>'+money(x.v).replace(/\.00$/,'')+'</b>'+(x.f?' ('+esc(x.f)+')':''),c:'or'})});
  ev=ev.filter(function(e){return e.d}).sort(function(a,b){return a.d<b.d?1:-1}).slice(0,10).map(function(e){return {t:e.t+' <em>'+admRelatif(e.d)+'</em>',c:e.c}});
  var pm=admParMois(pays,function(x){return x.v}), dm=admParMois(deps,function(x){return x.v});
  var j30=0;if(P.jours)j30=admNbJours(u.uid,30);
  var droite='<div class="adm2-dos-a">'+adminAvatar(I,true)+'<button type="button" class="adm-b" onclick="adminFermer()">'+admIco('ok')+'Fermer le dossier</button></div>';
  return admHero({cle:'dos-'+u.uid,live:'Dossier membre',titre:esc(I.nom),sous:esc(I.sous),droite:droite,
    chiffres:[
      {l:'Comptes',v:R.n,ec:'<span class="adm-ec">'+R.actifs+' actifs</span>',sub:R.passes+' passés · '+R.crames+' cramés',spark:admParMois(cpts)},
      {l:'Payouts encaissés',v:Math.round(R.totPay),f:'$',ec:'<span class="adm-ec up">'+admPl(R.payouts,'versement')+'</span>',sub:'12 derniers mois',spark:pm,cls:'or'},
      {l:'Dépenses',v:Math.round(R.totDep),f:'$',ec:'<span class="adm-ec dn">'+admPl(R.depenses,'achat')+'</span>',sub:'comptes, resets, activations',spark:dm,cls:'out'},
      {l:'Net réel',v:Math.round(R.net),f:'$',ec:'<span class="adm-ec '+(R.net>=0?'up':'dn')+'">'+(P.vuLe?'vu '+admRelatif(P.vuLe):'pas de visite')+'</span>',sub:j30+' jour'+(j30>1?'s':'')+' de visite sur 30',spark:admCumul(pm.map(function(v,i){return v-dm[i]})),cls:R.net>=0?'in':'out'}
    ],defile:ev});
}
/* Petites séries communes */
function admParMois(L,val){var m=admListeMois(12),o={};L.forEach(function(x){var k=admMois(x.d);o[k]=(o[k]||0)+(val?val(x):1)});return m.map(function(k){return o[k]||0})}
function admCumul(v){var c=0;return v.map(function(x){c+=x;return c})}
function admNomCourt(u){return esc(adminIdentite(u).nom.split('@')[0])}

/* Membres */
function admHeroMembres(L,T){
  var P=(adm.d&&adm.d.presence)||{}, j30=admIlYa(30), j60=admIlYa(60), auj=admJour();
  var insc=L.filter(function(u){return P[u.uid]&&P[u.uid].creeLe}).map(function(u){return {d:P[u.uid].creeLe,u:u}});
  var n30=insc.filter(function(x){return x.d>j30}).length, n60=insc.filter(function(x){return x.d>j60&&x.d<=j30}).length;
  var act=function(a,b){return L.filter(function(u){var p=P[u.uid];return p&&p.jours&&Object.keys(p.jours).some(function(j){return j>a&&j<=b})}).length};
  var a7=act(admIlYa(7),auj), a7b=act(admIlYa(14),admIlYa(7));
  var sem=admListeSemaines(12), sI=sem.map(function(s){return insc.filter(function(x){return admSemaine(x.d)===s}).length});
  var sA=admListeJours(30).map(function(j){return L.filter(function(u){var p=P[u.uid];return p&&p.jours&&p.jours[j]}).length});
  var cpts=[],pays=[],deps=[];L.forEach(function(u){var d=u.data||{};Object.values(d.accounts||{}).forEach(function(a){if(a.createdAt)cpts.push({d:admJ(a.createdAt)})});
    ((d.accounting||{}).payouts||[]).forEach(function(x){pays.push({d:admJ(x.date),v:Number(x.amount)||0})});((d.accounting||{}).expenses||[]).forEach(function(x){deps.push({d:admJ(x.date),v:Number(x.price)||0})})});
  var sC=admParMois(cpts), pm=admParMois(pays,function(x){return x.v}), dm=admParMois(deps,function(x){return x.v});
  var sNet=admCumul(pm.map(function(v,i){return v-dm[i]}));
  var somme=function(k){return T.reduce(function(s,r){return s+r[k]},0)}, net=somme('net');
  var recents=insc.slice().sort(function(a,b){return a.d<b.d?1:-1}).slice(0,6).map(function(x){return {t:'<b>'+admNomCourt(x.u)+'</b> a rejoint Minotor <em>'+admRelatif(x.d)+'</em>',c:'ok'}});
  var venus=L.filter(function(u){return P[u.uid]&&P[u.uid].vuLe}).sort(function(a,b){return P[a.uid].vuLe<P[b.uid].vuLe?1:-1}).slice(0,6).map(function(u){return {t:'<b>'+admNomCourt(u)+'</b> est venu <em>'+admRelatif(P[u.uid].vuLe)+'</em>'}});
  return admHero({cle:'membres',titre:'Les membres',sous:admNum(L.length)+' comptes Minotor · lecture seule, sauf suppression confirmée',
    chiffres:[
      {l:'Inscrits',v:L.length,ec:admEcart(n30,n60),sub:'+'+n30+' sur 30 j',spark:sI},
      {l:'Actifs 7 jours',v:a7,ec:admEcart(a7,a7b),sub:(L.length?admPct(a7,L.length):0)+' % des membres',spark:sA,cls:'in'},
      {l:'Comptes de trading',v:somme('n'),ec:'<span class="adm-ec">'+somme('actifs')+' actifs</span>',sub:somme('passes')+' passés · '+somme('crames')+' cramés',spark:sC,cls:'or'},
      {l:'Net cumulé',v:Math.round(net),f:'$',ec:'<span class="adm-ec '+(net>=0?'up':'dn')+'">'+(net>=0?'▲':'▼')+' '+money(somme('totPay')).replace(/\.00$/,'')+' encaissés</span>',sub:'payouts − dépenses',spark:sNet,cls:net>=0?'in':'out'}
    ],defile:recents.concat(venus)});
}
/* Prop firms */
function admHeroFirmes(S){
  var tot=S.reduce(function(t,s){t.c+=s.comptes;t.p+=s.chPasse;t.x+=s.chCrame;t.pay+=s.totPay;t.dep+=s.totDep;return t},{c:0,p:0,x:0,pay:0,dep:0});
  var cpts=[],pas=[],cra=[],pays=[],deps=[];
  admMembres().forEach(function(u){var d=u.data||{};Object.values(d.accounts||{}).forEach(function(a){if(a.createdAt)cpts.push({d:admJ(a.createdAt)});if(a.passedAt)pas.push({d:admJ(a.passedAt)});if(a.blownAt)cra.push({d:admJ(a.blownAt)})});
    ((d.accounting||{}).payouts||[]).forEach(function(x){pays.push({d:admJ(x.date),v:Number(x.amount)||0})});((d.accounting||{}).expenses||[]).forEach(function(x){deps.push({d:admJ(x.date),v:Number(x.price)||0})})});
  var mp=admParMois(pas), mc=admParMois(cra), taux=mp.map(function(p,i){return p+mc[i]?Math.round(p/(p+mc[i])*100):null});
  var dern=50;taux=taux.map(function(t){if(t!=null)dern=t;return dern});
  var pm=admParMois(pays,function(x){return x.v}), dm=admParMois(deps,function(x){return x.v}), net=tot.pay-tot.dep, r=admPct(tot.p,tot.p+tot.x);
  var defile=S.slice().sort(function(a,b){return b.comptes-a.comptes}).slice(0,10).map(function(s){return {t:'<b>'+esc(s.nom)+'</b> '+admPl(s.comptes,'compte')+' · '+(s.reussite==null?'pas encore de résultat':s.reussite+' % de réussite')+' · '+money(s.totPay).replace(/\.00$/,'')+' de payouts',c:s.reussite>=60?'ok':s.reussite!=null&&s.reussite<40?'ko':'or'}});
  return admHero({cle:'firmes',titre:'Les prop firms des membres',sous:'Ce que vivent les membres, firme par firme, d’après leurs comptes suivis',
    chiffres:[
      {l:'Firmes suivies',v:S.filter(function(s){return s.comptes}).length,ec:'<span class="adm-ec">'+admPl(tot.c,'compte')+'</span>',sub:S.filter(function(s){return !s.f}).length+' hors comparateur',spark:admParMois(cpts)},
      {l:'Réussite des évals',v:r,f:'%',ec:'<span class="adm-ec '+(r>=50?'up':'dn')+'">'+tot.p+' passées</span>',sub:tot.x+' cramées',spark:taux,cls:'in'},
      {l:'Payouts déclarés',v:Math.round(tot.pay),f:'$',ec:'',sub:'toutes firmes',spark:pm,cls:'or'},
      {l:'Rentabilité',v:Math.round(net),f:'$',ec:'<span class="adm-ec '+(net>=0?'up':'dn')+'">'+(tot.dep?(net>=0?'+':'')+Math.round(net/tot.dep*100)+' %':'—')+'</span>',sub:'payouts − dépenses',spark:admCumul(pm.map(function(v,i){return v-dm[i]})),cls:net>=0?'in':'out'}
    ],defile:defile});
}
/* Communauté */
function admHeroCommu(){
  var Pb=adminPublic||{}, posts=adm.d.posts||[], rep=adm.d.reports||[];
  var pub=Object.keys(Pb).filter(function(k){return Pb[k].visible&&!Pb[k].prive}).length, priv=Object.keys(Pb).filter(function(k){return Pb[k].prive}).length;
  var sem=admListeSemaines(12), ps=posts.map(function(p){return {d:new Date(p.cree||0).toISOString().slice(0,10),p:p}});
  var sP=sem.map(function(s){return ps.filter(function(x){return admSemaine(x.d)===s}).length});
  var sC=sem.map(function(s){return ps.filter(function(x){return admSemaine(x.d)===s}).reduce(function(t,x){return t+(x.p.nCom||0)},0)});
  var sR=sem.map(function(s){return ps.filter(function(x){return admSemaine(x.d)===s}).reduce(function(t,x){return t+Object.keys(x.p.votes||{}).length},0)});
  var j7=Date.now()-7*864e5, j14=Date.now()-14*864e5, n7=posts.filter(function(p){return p.cree>j7}).length, n14=posts.filter(function(p){return p.cree>j14&&p.cree<=j7}).length;
  var com=posts.reduce(function(t,p){return t+(p.nCom||0)},0), resp=posts.reduce(function(t,p){return t+Object.keys(p.votes||{}).length},0);
  var defile=posts.slice(0,10).map(function(p){var sig=rep.some(function(r){return r.pid===p.id});return {t:'<b>'+esc(p.pseudo||'Anonyme')+'</b> « '+esc(String(p.texte||'').slice(0,50))+(String(p.texte||'').length>50?'…':'')+' » <em>'+Object.keys(p.votes||{}).length+' respects</em>',c:sig?'ko':''}});
  return admHero({cle:'commu',titre:'La Communauté',sous:'Le Fil, les profils et la modération',
    chiffres:[
      {l:'Profils publics',v:pub,ec:'<span class="adm-ec">'+priv+' privés</span>',sub:'visibles dans la Communauté',spark:null,jauge:admPct(pub+priv,admMembres().length)||0,jl:(admPct(pub+priv,admMembres().length)||0)+' % des membres ont un profil'},
      {l:'Posts',v:posts.length,ec:admEcart(n7,n14),sub:n7+' cette semaine',spark:sP,cls:'or'},
      {l:'Respects et commentaires',v:resp+com,ec:'<span class="adm-ec">'+com+' commentaires</span>',sub:resp+' respects',spark:sR.map(function(v,i){return v+sC[i]}),cls:'in'},
      {l:'Signalements',v:rep.length,ec:'<span class="adm-ec '+(rep.length?'dn':'up')+'">'+(rep.length?'à traiter':'tout est propre')+'</span>',sub:rep.length?'ci-dessous':'aucun en attente',spark:null,cls:rep.length?'out':'in',jauge:posts.length?(rep.length/posts.length*100):0,jl:posts.length?Math.round(rep.length/posts.length*100)+' % des posts signalés':'aucun post'}
    ],defile:defile});
}
/* Comparateur */
function admHeroComparateur(){
  var F=cpfFirmes(true), auj=cpfAujourdhui(), C=(adm.d?admClics(30):{vue:0,guide:{},code:{},site:{},cmp:0});
  var pub=F.filter(function(f){return f.publie!==false}).length, promos=F.filter(function(f){return cpfPromoFirme(f)});
  var finit=[];F.forEach(function(f){(f.evals||[]).forEach(function(p){(p.tailles||[]).forEach(function(l){if(cpfPromoActive(l)&&l.fin){var d=cpfFinDate(l.fin),n=Math.round((Date.parse(d)-Date.parse(auj))/864e5);if(n<=14&&!finit.some(function(x){return x.f===f&&x.d===d}))finit.push({f:f,d:d,n:n,code:l.code})}})})});
  var jours=admListeJours(30), E={};((adm.d&&adm.d.evts)||[]).forEach(function(e){E[e.id]=e});
  var tot=function(e,t){return e&&e[t]?admSomme(e[t]):0};
  var sI=jours.map(function(j){var e=E[j];return tot(e,'guide')+tot(e,'code')+tot(e,'site')});
  var sCo=jours.map(function(j){return tot(E[j],'code')});
  var sV=jours.map(function(j){return tot(E[j],'vue')});
  var inter=admSomme(C.guide)+admSomme(C.code)+admSomme(C.site);
  var defile=promos.map(function(f){var pr=cpfPromoFirme(f);return {t:'<b>'+esc(f.nom)+'</b> '+esc(pr.code||(pr.cache?'code à venir':'sans code'))+' '+esc(pr.remises[0]||''),c:'or'}})
    .concat(finit.sort(function(a,b){return a.n-b.n}).map(function(x){return {t:'<b>'+esc(x.f.nom)+'</b> promo '+(x.n<0?'terminée':x.n===0?'dernier jour':'finit dans '+x.n+' j'),c:x.n<=3?'ko':''}}));
  return admHero({cle:'cpf',titre:'Le comparateur',sous:F.length+' prop firms · '+(cpf.src==='firestore'?'données publiées':'données de départ intégrées'),
    chiffres:[
      {l:'Firmes publiées',v:pub,ec:'<span class="adm-ec">'+(F.length-pub)+' masquées</span>',sub:F.length+' fiches au total',spark:null,jauge:admPct(pub,F.length)||0,jl:(admPct(pub,F.length)||0)+' % du catalogue en ligne'},
      {l:'Promos actives',v:promos.length,ec:'<span class="adm-ec '+(finit.length?'dn':'')+'">'+finit.length+' finissent</span>',sub:'sous 14 jours',spark:null,cls:'or',jauge:admPct(promos.length,F.length)||0,jl:(admPct(promos.length,F.length)||0)+' % des firmes en promo'},
      {l:'Visites (30 j)',v:C.vue,ec:'',sub:C.cmp+' comparaisons',spark:sV,cls:'in'},
      {l:'Intérêt (30 j)',v:inter,ec:'<span class="adm-ec up">'+admSomme(C.code)+' codes copiés</span>',sub:admSomme(C.guide)+' guides · '+admSomme(C.site)+' clics site',spark:sI,cls:'or'}
    ],defile:defile});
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
  return admBarreHaut()+admAvert()+admHeroFirmes(S)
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
    var d=new Date(p.cree||0), u=M.find(function(x){return x.uid===p.uid}), I=u?adminIdentite(u):{initiales:String(p.pseudo||'?').slice(0,2).toUpperCase(),av:''};
    var nR=Object.keys(p.votes||{}).length, nC=p.nCom||0;
    return '<article class="adm-post'+(signal?' sig':'')+'">'
      +'<div class="adm-post-g">'+adminAvatar(I)+'</div>'
      +'<div class="adm-post-c"><div class="adm-post-h"><b>'+esc(p.pseudo||'Anonyme')+'</b><small>'+admRelatif(d.toISOString())+' · '+d.toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'})+'</small></div>'
        +(signal?'<div class="adm-sig">'+admIco('sig')+'Signalé : « '+esc(signal.raison||'sans raison')+' »</div>':'')
        +'<p>'+esc(String(p.texte||'').slice(0,320))+(String(p.texte||'').length>320?'…':'')+'</p>'
        +'<div class="adm-post-k"><span>'+admIco('feu')+nR+' respect'+(nR>1?'s':'')+'</span><span>'+admIco('bulle')+nC+' commentaire'+(nC>1?'s':'')+'</span>'+(p.img?'<span>'+admIco('fiche')+'image</span>':'')+'</div></div>'
      +'<div class="adm-post-a">'+(signal?'<button type="button" class="adm-b" onclick="admIgnorer(\''+cpfJs(signal.id)+'\')">'+admIco('ok')+'Ignorer</button>':'')
        +'<button type="button" class="adm-b ko" onclick="admSupprimerPost(\''+cpfJs(p.id)+'\')" aria-label="Supprimer le post">'+admIco('vide')+'Supprimer</button></div></article>';
  };
  var sigs=rep.map(function(r){var p=posts.find(function(x){return x.id===r.pid});return p?postHTML(p,r):'<div class="adm-post sig"><div class="adm-sig">Signalement d’un post introuvable (déjà supprimé ?) : « '+esc(r.raison||'')+' »</div><div class="pf-pied cpf-pied-g"><button type="button" class="settings-btn" onclick="admIgnorer(\''+cpfJs(r.id)+'\')">Classer</button></div></div>'}).join('');
  return admBarreHaut()+admAvert()+admHeroCommu()
  +'<div class="adm-graphs un adm-seul">'+admCarteGraph('Posts par semaine',admNum(pS[pS.length-1].v),'cette semaine · 12 dernières semaines',admBarres(pS,{W:1100,H:200,titre:'Posts par semaine',unite:'posts'}),admTableau(pS))+'</div>'
  +(rep.length?admSec('Signalements à traiter','<div class="adm-posts">'+sigs+'</div>'):'')
  +admSec('Auteurs les plus actifs',top.length?'<ol class="adm-rang">'+top.map(function(a,i){var u=M.find(function(x){return x.uid===a.uid});
      return '<li><em>'+(i+1)+'</em>'+(u?admMembreLien(u,admPl(a.n,'post')+' · '+admPl(a.resp,'respect')+' · '+admPl(a.com,'commentaire')):'<div class="adm-ml"><span><b>'+esc(a.pseudo||a.uid)+'</b><small>'+admPl(a.n,'post')+'</small></span></div>')+'</li>'}).join('')+'</ol>':'<p class="cpf-adm-n">Pas encore de post.</p>')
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
  var promos=[];F.forEach(function(f){(f.evals||[]).forEach(function(p){(p.tailles||[]).forEach(function(l){if(cpfPromoActive(l)&&l.fin){var d=cpfFinDate(l.fin),n=Math.round((Date.parse(d)-Date.parse(auj))/864e5);if(n>14)return;
    var x=promos.find(function(y){return y.f===f&&y.code===l.code});
    if(!x)promos.push({f:f,d:d,n:n,code:l.code,nb:1,fins:[d]});
    else{if(x.fins.indexOf(d)<0){x.fins.push(d);x.nb++}if(n<x.n){x.n=n;x.d=d}}}})})});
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
      +(promos.length?'<div class="adm-ll">'+promos.map(function(x){return '<button type="button" class="adm-ml" onclick="cpfAdmOuvrir(\''+cpfJs(x.f.id)+'\')">'+cpfLogo(x.f,'sm')+'<span><b>'+esc(x.f.nom)+(x.code?' · '+esc(x.code):'')+'</b><small>'+(x.n<0?'terminée':x.n===0?'dernier jour':'encore '+x.n+' j')+' · fin le '+esc(cpfDateCourte(x.d))+(x.nb>1?' · '+x.nb+' dates selon la formule':'')+'</small></span></button>'}).join('')+'</div>':'<p class="cpf-adm-n">Aucune promo ne se termine dans les 14 jours.</p>'))
    +admSec('Intérêt des membres (30 jours)',
      (!clics.some(function(x){return x.g+x.c+x.s>0})?'<div class="adm-vide"><span>'+admIco('feu')+'</span><b>Pas encore de clic sur 30 jours</b><small>Guides ouverts, codes copiés et visites des sites s’afficheront ici, firme par firme.</small></div>':
      '<div class="adm-clics">'+clics.filter(function(x){return x.g+x.c+x.s>0}).map(function(x){var t=x.g+x.c+x.s;return '<div>'+cpfLogo(x.f,'xs')+'<span>'+esc(x.f.nom)+'</span><i data-tip="'+esc(x.g+' guides · '+x.c+' codes · '+x.s+' clics site')+'"><em style="width:'+(t/maxc*100).toFixed(0)+'%"></em></i><b>'+t+'</b></div>'}).join('')+'</div>')
      +(!clics.some(function(x){return x.g+x.c+x.s>0})?'':'<p class="cpf-adm-n">'+admNum(C.vue)+' visites du comparateur · '+admNum(admSomme(C.guide))+' guides ouverts · '+admNum(admSomme(C.code))+' codes copiés · '+admNum(admSomme(C.site))+' clics vers les sites · '+admNum(C.cmp)+' comparaisons.</p>'))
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
