/* ══════════════════════════════════════════════════════════════════
   L'ASSISTANT DU MODE TRADING — la salle qui veille pour toi (assistant.js, injecté après trading.js)
   Tout est visuel : ni son ni vibration (choix de l'utilisateur). Chaque seconde, mtSeconde appelle
   mtVeiller, qui fait passer les veilleurs :
   · le compte à rebours plein écran (#mt-cine, « le cinéma ») — avant une annonce à fort impact
     (mtProchaine : les annonces de la même minute ensemble), au délai réglé (30 s par défaut), la salle
     s'assombrit, deux bandes noires se posent et un chrono géant prend le centre : les secondes, un
     anneau qui se vide, l'annonce et sa glose (mtGlose), prévu et précédent, la règle news des firmes des
     comptes en séance (mtZones / mtNewsDe) et ta stratégie de l'équation ; à zéro « C'est tombé », le fil
     est relu toutes les 5 s jusqu'au chiffre (mtResultat), montré en grand (au-dessus / en dessous /
     conforme) une douzaine de secondes, puis la salle revient. Échap, un clic ou « Fermer » : il ne
     revient plus pour cette annonce ;
   · les titres urgents en grand (#mt-flash) — un nouveau titre rouge du fil (ou qui contient tes mots),
     jamais un titre déjà là à l'ouverture : quelques secondes en grand, puis il rejoint le fil, qui
     l'allume ; file d'attente, jamais par-dessus le compte à rebours, la pause ou l'équation ;
   · les bulles (#mt-bulles) et le journal du jour (dans le briefing) — l'annonce à 5 min et les comptes à
     mettre à plat, le début de la zone news d'une firme, l'heure de flat (15, 5 et 1 min), les jalons de
     séance (ouverture, range d'ouverture, dernière heure, clôtures, reprise, annonces moyennes à 2 min),
     les cassures de niveaux (cours différés d'environ 10 min) ;
   · la pause anti-revanche (#mt-pause) — un compte à rebours et une respiration guidée (5 s / 5 s) ;
   · la salle qui change selon le moment (mtMoment) — ambiance, blocs mis en avant, phrase du briefing ;
   · le plan du jour tiré de l'équation du risque (mtPlan), dans le briefing et sur chaque compte.
   Réglages dans Personnaliser (pref.as), avec « Essayer ». Mouvement réduit : les informations restent,
   sans les animations.
   ══════════════════════════════════════════════════════════════════ */
var MT_AS_DEF={cine:true,delai:30,flash:true,duree:8,flat:true,jalons:true,niv:true,pause:5};
var MT_AS_CHOIX={delai:[15,30,45,60,120],duree:[5,8,12,20],pause:[2,3,5,10]};
var MT_CINE_RES=12000,MT_CINE_ATTENTE=90000,MT_CINE_POLL=5000;
var MTA={cine:{on:false},faits:{},flash:{file:[],cur:null,t0:0,fin:0,sortie:0},bulles:{vis:[],file:[]},
  vus:{},journal:[],jour:'',jrOuv:false,pause:{on:false},moment:'',prix:{},src:{},eqVue:false};
Object.assign(MT_ICO,{
  pause:'<rect x="6.5" y="5" width="3.6" height="14" rx="1.3"/><rect x="13.9" y="5" width="3.6" height="14" rx="1.3"/>',
  cloche:'<path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.6 2H4.4z"/><path d="M10 20.5a2.1 2.1 0 0 0 4 0"/>',
  cible:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".9"/>',
  souffle:'<path d="M3 8.5h10.5a3 3 0 1 0-3-3M3 12.5h15a3 3 0 1 1-3 3M3 16.5h6.5"/>',
  eclair:'<path d="M13 2.5L4.5 13.5H11l-1 8 8.5-11H12z"/>'
});

/* ── Les réglages de l'assistant (pref.as) ── */
function mtAsPropre(a){
  a=a&&typeof a==='object'?a:{};var o={};
  ['cine','flash','flat','jalons','niv'].forEach(function(k){o[k]=a[k]!==false});
  Object.keys(MT_AS_CHOIX).forEach(function(k){var v=Number(a[k]);o[k]=MT_AS_CHOIX[k].indexOf(v)>=0?v:MT_AS_DEF[k]});
  return o;
}
function mtCalme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
// Pour les lecteurs d'écran : une annonce à chaque étape, jamais à chaque seconde.
function mtVif(t,fort){var e=document.getElementById(fort?'mt-vif':'mt-vif-p');if(!e)return;e.textContent=String(t)+(/\u200b$/.test(e.textContent)?'':'\u200b')}
function mtEt(L){return L.length<2?L.join(''):L.slice(0,-1).join(', ')+' et '+L[L.length-1]}
// Jamais plus de trois noms de comptes dans une phrase (« A, B, C et 4 autres »).
function mtNoms(L,max){max=max||3;var n=L.map(function(x){return String(nomDe(x))});return n.length<=max?mtEt(n):n.slice(0,max).join(', ')+' et '+(n.length-max)+' autre'+(n.length-max>1?'s':'')}
function mtNomGroupe(N){var n=N.evts.length;return mtNomCourt(N.evts[0])+(n>1?' et '+(n-1)+' autre'+(n>2?'s':''):'')}
function mtBlocVu(b){return !!document.getElementById('mt-b-'+b)&&mtDispo().caches.indexOf(b)<0}
function mtEqOuverte(){return typeof EQ!=='undefined'&&!!EQ.ouvert}

/* ══════════ Les règles news des firmes pendant une annonce ══════════
   Les comptes en séance, réunis par règle : ±N min (une zone de flat) ou une interdiction sans durée
   (« Tier 1 interdites ») ; libres = les comptes dont la firme autorise les news. */
function mtZones(N){
  var par={},libres=0;
  mtSel().forEach(function(n){
    var a=mtCompte(n);if(!a)return;var r=mtNewsDe(a);if(!r)return;
    if(!r.interdit){libres++;return}
    var k=r.min==null?'?':String(r.min);(par[k]=par[k]||{k:k,min:r.min,r:r,noms:[]}).noms.push(n);
  });
  var G=Object.keys(par).sort(function(a,b){return a==='?'?1:b==='?'?-1:(+a)-(+b)}).map(function(k){
    var g=par[k];if(N&&g.min!=null){g.de=N.ts-g.min*60000;g.a=N.ts+g.min*60000}return g});
  return {G:G,libres:libres};
}
// Une règle en mots : « sois flat de 14:28 à 14:32 (±2 min) » ou « annonces Tier 1 interdites, sois flat avant 14:30 ».
function mtZoneRegle(g,N){
  if(g.min!=null)return 'sois flat de '+mtHM(g.de)+' à '+mtHM(g.a)+' (±'+g.min+' min)';
  return (/^tier 1 interdites$/i.test(g.r.txt)?'annonces Tier 1 interdites':g.r.txt)+', sois flat avant '+mtHM(N.ts);
}
/* Ta stratégie de l'équation pour une annonce forte (si tu l'as posée) : tu coupes (flat de 5 min avant à
   15 min après, élargi à la règle news la plus large de tes firmes), tu réduis, ou tu la trades. */
function mtStrategie(N,Z){
  try{
    if(typeof eqProfil!=='function'||typeof EQ_ANN==='undefined')return '';
    var P=eqProfil();if(!P)return '';
    var A=EQ_ANN[P.annonces]||EQ_ANN.reduis,mx=0,pl=N.evts.length>1;
    (Z||mtZones(N)).G.forEach(function(g){if(g.min)mx=Math.max(mx,g.min)});
    var av=A.av,ap=A.ap;if(P.annonces==='coupe'){av=Math.min(av,-mx);ap=Math.max(ap,mx)}
    var de=mtHM(N.ts+av*60000),a=mtHM(N.ts+ap*60000);
    return P.annonces==='coupe'?'tu coupes autour, flat de '+de+' à '+a
      :P.annonces==='trade'?'tu '+(pl?'les':'la')+' trades, prudence au moment où '+(pl?'elles tombent':'elle tombe')
      :'taille réduite de '+de+' à '+a;
  }catch(_){return ''}
}

/* ══════════ Les veilleurs : chaque seconde ══════════ */
function mtVeiller(now){
  if(!MT.ouvert)return;
  now=now||Date.now();
  var P=mtPref().as,jr=mtParts(now,'Europe/Paris').iso;
  if(MTA.jour!==jr){MTA.jour=jr;MTA.journal=[];mtJournalPil()}
  mtMomentVeille(now);
  [mtAnnoncesVeille,mtFlatVeille,mtJalonsVeille].forEach(function(f){try{f(now,P)}catch(e){console.error('mode trading, '+f.name+' :',e)}});
  mtCineVeille(now,P);
  mtPauseTick(now);
  mtFlashVeille(now,P);
  mtBullesVeille(now);
  mtEqVeille();
}

/* ══════════ Les bulles de l'assistant et le journal du jour ══════════
   Une alerte ne passe qu'une fois (MTA.vus) ; elle entre au journal, puis en bulle (trois à la fois, deux
   sur un téléphone ; les autres attendent). Pendant le compte à rebours ou l'équation, elles attendent ;
   pendant la pause, seules les critiques passent (flat, zone news). Une bulle mène à son bloc. */
function mtAlerter(o){
  if(!o||!o.cle||MTA.vus[o.cle])return false;
  var now=Date.now();MTA.vus[o.cle]=now;
  var it={id:'b'+now.toString(36)+Math.random().toString(36).slice(2,6),cle:o.cle,b:o.b||'',ton:o.ton||'',ico:o.ico||'',titre:String(o.titre||''),texte:String(o.texte||''),
    t:now,fin:o.fin&&o.fin>now+4000?o.fin:now+(o.duree||(o.ton==='rouge'?60000:9000)),critique:!!o.critique,cpt:o.cpt||0,cptL:o.cptL||'dans'};
  MTA.journal.unshift({t:now,b:it.b,ton:it.ton,titre:it.titre,texte:it.texte});
  if(MTA.journal.length>60)MTA.journal.length=60;
  MTA.bulles.file.push(it);
  mtVif(it.titre+(it.texte?'. '+it.texte:''),it.ton==='rouge');
  mtJournalPil();
  mtBullesVeille(now);
  return true;
}
function mtBullesVeille(now){
  var B=MTA.bulles,box=document.getElementById('mt-bulles');if(!box)return;
  now=now||Date.now();
  B.vis.slice().forEach(function(it){
    var el=document.getElementById('mt-bl-'+it.id);
    if(!el){B.vis.splice(B.vis.indexOf(it),1);return}
    if(now>=it.fin){if(el.matches(':hover,:focus-within'))it.fin=now+1500;else mtBulleFermer(it.id)}
  });
  var tenu=MTA.cine.on||mtEqOuverte(),max=innerWidth<=520?1:mtEtroit()?2:3;   // une seule à la fois sur un téléphone
  // La plus urgente d'abord : rouge, puis ambre, puis le reste (à urgence égale, la plus ancienne).
  var rang=function(x){return x.ton==='rouge'?0:x.ton==='ambre'?1:2};
  B.file.sort(function(a,b){return rang(a)-rang(b)||a.t-b.t});
  // Une alerte rouge n'attend pas derrière une moins urgente : celle-ci cède sa place (elle reste au journal).
  if(!tenu&&B.vis.length>=max&&B.file.some(function(x){return x.ton==='rouge'&&now<x.fin})){
    var moins=B.vis.filter(function(x){return x.ton!=='rouge'}).sort(function(a,b){return rang(b)-rang(a)||a.t-b.t})[0];
    if(moins){var em=document.getElementById('mt-bl-'+moins.id);B.vis.splice(B.vis.indexOf(moins),1);if(em)em.remove()}
  }
  while(B.vis.length<max&&B.file.length){
    var i=B.file.findIndex(function(x){return !tenu&&(!MTA.pause.on||x.critique)});
    if(i<0)break;
    var it=B.file.splice(i,1)[0];
    if(now>=it.fin)continue;   // passée en attendant : elle reste au journal
    B.vis.push(it);mtBulleMontrer(it,box);
  }
}
function mtBulleMontrer(it,box){
  var B=MT_BLOCS[it.b],vers=B&&mtBlocVu(it.b),el=document.createElement('div');
  el.className='mt-bl'+(it.ton?' '+it.ton:'')+(mtCalme()?'':' entre');el.id='mt-bl-'+it.id;
  el.setAttribute('role',it.ton==='rouge'?'alert':'status');
  if(B)el.setAttribute('style',mtCouleur(it.b));
  el.innerHTML='<button type="button" class="mt-bl-c" data-id="'+it.id+'" onclick="'+(vers?'mtBulleAller':'mtBulleFermer')+'(this.dataset.id)"'+(vers?' data-tip="Aller à « '+esc(B.t)+' »"':'')+'>'
      +'<span class="mt-bl-i">'+mtIco(it.ico||(B?B.i:'alerte'))+'</span>'
      +'<span class="mt-bl-t"><b>'+esc(it.titre)+'</b>'+(it.texte?'<span>'+esc(it.texte)+'</span>':'')
        +'<small>'+(B?esc(B.n)+' · ':'')+mtHM(it.t)+(it.cpt?' · '+esc(it.cptL)+' <em data-mt-chrono="'+it.cpt+'">'+mtChrono(it.cpt-Date.now())+'</em>':'')+'</small></span>'
    +'</button>'
    +'<button type="button" class="mt-bl-x" data-id="'+it.id+'" onclick="mtBulleFermer(this.dataset.id)" aria-label="Fermer cette alerte">'+mtIco('x')+'</button>'
    +'<i class="mt-bl-p" aria-hidden="true" style="animation-duration:'+Math.max(1,(it.fin-it.t)/1000).toFixed(1)+'s;animation-delay:-'+Math.max(0,(Date.now()-it.t)/1000).toFixed(2)+'s"></i>';
  box.appendChild(el);
}
function mtBulleFermer(id){
  var B=MTA.bulles,i=B.vis.findIndex(function(x){return x.id===id}),el=document.getElementById('mt-bl-'+id);
  if(i>=0)B.vis.splice(i,1);
  if(el){if(mtCalme())el.remove();else{el.classList.add('sort');setTimeout(function(){el.remove()},320)}}
  setTimeout(function(){mtBullesVeille(Date.now())},mtCalme()?0:330);
}
function mtBulleAller(id){var it=MTA.bulles.vis.find(function(x){return x.id===id});mtBulleFermer(id);
  if(typeof MTNX!=='undefined'&&MTNX.ouvert)mtNxFermer(true);   // l'explication d'un titre se range : la salle répond
  if(it&&it.b)mtAller(it.b)}

// Le journal du jour : la pastille du briefing (« 4 alertes ») et la liste qu'elle déplie.
function mtJournalPil(){
  var x=document.getElementById('mt-x-briefing');if(!x)return;
  var n=MTA.journal.length;
  x.innerHTML=n?'<button type="button" class="mt-pil bt mt-jr-b'+(MTA.jrOuv?' on':'')+'" aria-expanded="'+MTA.jrOuv+'" aria-controls="mt-jr" onclick="mtJournal()" data-tip="Les alertes du jour, de la plus récente à la plus ancienne">'
    +mtIco(MTA.jrOuv?'x':'cloche')+'<span>'+(MTA.jrOuv?'Fermer':'<b>'+n+'</b> alerte'+(n>1?'s':''))+'</span></button>':'';
}
function mtJournal(on){MTA.jrOuv=on==null?!MTA.jrOuv:!!on;mtRendreBloc('briefing')}
function mtJournalHTML(){
  if(!MTA.jrOuv||!MTA.journal.length)return '';
  return '<div class="mt-jr" id="mt-jr"><div class="mt-st">Les alertes du jour<em>'+MTA.journal.length+'</em></div><ol>'+MTA.journal.map(function(a){
    var B=MT_BLOCS[a.b],vers=B&&mtBlocVu(a.b),c='<time>'+mtHM(a.t)+'</time><i class="mt-jr-pt'+(a.ton?' '+a.ton:'')+'" aria-hidden="true"></i><span><b>'+esc(a.titre)+'</b>'+(a.texte?'<small>'+esc(a.texte)+'</small>':'')+'</span>';
    return '<li'+(B?' style="'+mtCouleur(a.b)+'"':'')+'>'+(vers?'<button type="button" onclick="mtAller(\''+a.b+'\')" data-tip="Aller à « '+esc(B.t)+' »">'+c+'</button>':'<div>'+c+'</div>')+'</li>';
  }).join('')+'</ol></div>';
}

/* ══════════ Les annonces : à 5 min, la zone news des firmes, les annonces moyennes ══════════ */
function mtAnnoncesVeille(now,P){
  if(!MT.agenda.evts&&!MT.agenda.err)return;   // l'agenda arrive (sinon, le calendrier macro de secours)
  var N=mtProchaine(now),dl=P.cine?P.delai*1000:0;
  if(N&&N.phase!=='tombe'){
    var d=N.ts-now,nom=mtNomGroupe(N),Z=mtZones(N);
    if(d<=300000&&d>dl+5000){
      var zs=Z.G.map(function(g){return mtNoms(g.noms)+(g.min!=null?' dès '+mtHM(g.de):' avant '+mtHM(N.ts))}),st=mtStrategie(N,Z);
      mtAlerter({cle:'ann5:'+N.cle,b:'chrono',ton:'ambre',ico:'chrono',critique:true,fin:N.ts-dl,cpt:N.ts,
        titre:nom+' à '+mtHM(N.ts),
        texte:(zs.length?'À plat : '+zs.join(' · ')+'.':Z.libres?'Tes firmes autorisent les news.':'Annonce à fort impact à '+mtHM(N.ts)+'.')+(st?' Ta stratégie : '+st+'.':'')});
    }
    Z.G.forEach(function(g){
      if(g.min==null||now<g.de||d<=dl+3000)return;
      mtAlerter({cle:'zone:'+N.cle+':'+g.k,b:'comptes',ton:'rouge',ico:'alerte',critique:true,fin:g.a,cpt:g.a,cptL:'fin de la zone dans',
        titre:'À plat maintenant · '+mtNoms(g.noms,2),
        texte:'Règle news de la firme : ±'+g.min+' min autour de '+nom+', de '+mtHM(g.de)+' à '+mtHM(g.a)+'.'});
    });
  }
  if(!P.jalons)return;
  mtEvts().forEach(function(e){
    if(e.impact!=='Medium')return;var d=e.ts-now;if(d<=0||d>120000)return;
    var gl=mtGlose(e.titre);
    mtAlerter({cle:'moy:'+e.id+':'+e.ts,b:'chrono',ico:'chrono',fin:e.ts,cpt:e.ts,titre:mtNomCourt(e)+' à '+mtHM(e.ts),
      texte:(gl?gl+' · ':'')+'annonce à impact moyen'+(e.prevu?', prévu '+e.prevu:'')+'.'});
  });
}

/* ══════════ L'heure de flat : 15, 5 et 1 minute avant ══════════
   Les comptes en séance réunis par heure de flat ; seule l'étape en cours passe (en ouvrant la salle
   à 4 minutes du flat, l'alerte des 5 minutes arrive aussitôt, pas celle des 15). */
function mtFlatVeille(now,P){
  if(!P.flat)return;
  var G={};
  mtSel().forEach(function(n){var a=mtCompte(n),R=a&&mtRegles(a),t=R&&R.F?mtFlat(R.F,now,R.sw):null;if(t&&t>now)(G[t]=G[t]||[]).push(n)});
  Object.keys(G).forEach(function(k){
    var t=+k,d=t-now,et=d<=60000?1:d<=300000?5:d<=900000?15:0;if(!et)return;
    var noms=mtNoms(G[k],2),un=G[k].length===1;
    mtAlerter({cle:'flat:'+t+':'+et,b:'comptes',ton:et===1?'rouge':et===5?'ambre':'',ico:'horloge',critique:et<=5,fin:et===1?t:Math.min(t,now+(et===5?30000:12000)),cpt:t,
      titre:et===1?'Mets-toi à plat · flat à '+mtHM(t):'Flat à '+mtHM(t)+' · dans '+Math.max(1,Math.ceil(d/60000))+' min',
      texte:noms+' : la firme veut que tu sois à plat à '+mtHM(t)+(un?'.':' (même heure).')});
  });
}

/* ══════════ Les jalons de la séance (heure de New York, suivent les changements d'heure) ══════════ */
function mtJalons(now){
  var p=mtParts(now,'America/New_York'),iso=p.iso,wd=p.wd,ws=wd>=1&&wd<=5&&!mtFerieUS(iso),L=[],ny=function(m){return mtNyMs(iso,m)};
  if(ws){
    L.push({id:'ouv5',at:ny(565),fin:ny(570),b:'niveaux',titre:'Wall Street ouvre à '+mtHM(ny(570)),texte:'Les 30 premières minutes sont les plus agitées : ton plan, tes niveaux.'});
    L.push({id:'ouv',at:ny(570),fin:ny(573),b:'niveaux',titre:'Wall Street ouvre',texte:'Le range d’ouverture se forme jusqu’à '+mtHM(ny(600))+'.'});
    L.push({id:'ib',at:ny(600),fin:ny(603),b:'niveaux',titre:'Range d’ouverture posé',texte:'Les 30 premières minutes sont faites : IBH et IBL arrivent dans tes niveaux.'});
    L.push({id:'der',at:ny(900),fin:ny(903),b:'comptes',titre:'Dernière heure de Wall Street',texte:'Clôture à '+mtHM(ny(960))+' : pense à tes heures de flat.'});
    L.push({id:'clo5',at:ny(955),fin:ny(960),b:'comptes',titre:'Wall Street ferme à '+mtHM(ny(960)),texte:'Dernières minutes de la séance : tes positions, tes heures de flat.'});
    L.push({id:'clo',at:ny(960),fin:ny(963),titre:'Wall Street a fermé',texte:'Les futures continuent jusqu’à '+mtHM(ny(1020))+'.'});
  }
  if(wd>=1&&wd<=5)L.push({id:'pau5',at:ny(1015),fin:ny(1020),titre:wd===5?'Les futures ferment pour le week-end à '+mtHM(ny(1020)):'Pause des futures à '+mtHM(ny(1020)),
    texte:wd===5?'Les futures ferment à '+mtHM(ny(1020))+' et rouvrent dimanche.':'Reprise à '+mtHM(ny(1080))+'.'});
  if(wd>=0&&wd<=4)L.push({id:'rep',at:ny(1080),fin:ny(1083),titre:'Les futures reprennent',texte:'Nouvelle séance : la nuit asiatique commence.'});
  return L.map(function(j){j.iso=iso;return j});
}
function mtJalonsVeille(now,P){
  if(!P.jalons)return;
  mtJalons(now).forEach(function(j){
    if(now<j.at||now>=j.fin)return;
    mtAlerter({cle:'jal:'+j.iso+':'+j.id,b:j.b||'briefing',ico:j.b?MT_BLOCS[j.b].i:'soleil',titre:j.titre,texte:j.texte,fin:Math.max(j.fin,now+9000),cpt:/5$/.test(j.id)?j.fin:0});
  });
}

/* ══════════ Les cassures de niveaux (à chaque relevé des cours, toutes les minutes) ══════════
   Le cours passe un niveau du jour entre deux relevés : plus haut / bas de la veille, clôture,
   ouverture ; ceux de la nuit seulement pendant la séance US (avant, ils bougent encore) ; le range
   d'ouverture une fois complet. Pendant la séance de Wall Street, le cours est l'estimé en direct (mtEst, toutes les 5 s) ;
   sinon le cours différé d'environ 10 minutes. La bulle dit lequel. Passer de l'un à l'autre n'est pas une cassure. */
function mtDuNiveau(l){var t=l.charAt(0).toLowerCase()+l.slice(1);return /^ouverture/.test(t)?'de l’'+t:/^clôture/.test(t)?'de la '+t:'du '+t}
function mtNivCroise(){
  var N=MT.niveaux.n,C=MT.cotes.c,now=Date.now();if(!MT.ouvert||!C)return;
  var P=mtPref().as,us=mtMarche(now).etat==='us';
  ['NQ'].forEach(function(k){   // les niveaux du jour : le NQ seul
    var e=typeof mtEst==='function'?mtEst(k):null,q=e||C[k],n=N&&N[k];if(!q||!isFinite(q.p))return;
    var src=e?'est':'dif',prev=MTA.prix[k];MTA.prix[k]=q.p;
    if(MTA.src[k]!==src){MTA.src[k]=src;return}
    if(prev==null||!n||!P.niv||prev===q.p)return;
    mtLevels(n).forEach(function(l){
      var L=l[0],code=l[2];
      if((code==='ONH'||code==='ONL')&&!us)return;
      if((code==='IBH'||code==='IBL')&&!(n.ib&&n.ib.complet))return;
      var dir=prev<L&&q.p>=L?'haut':prev>L&&q.p<=L?'bas':'';if(!dir)return;
      mtAlerter({cle:'niv:'+k+':'+code+':'+dir+':'+Math.floor(now/1800000),b:'niveaux',ico:dir,
        titre:k+' passe '+(dir==='haut'?'au-dessus':'en dessous')+' '+mtDuNiveau(l[1]),
        texte:code+' '+mtPx(L)+' · dernier cours '+mtPx(q.p)+(e?' · cours estimé en direct d’après le Nasdaq 100.':' · cours différé d’environ 10 min.')});
    });
  });
}

/* ══════════ La salle selon le moment de la séance (heure de New York) ══════════ */
var MT_MOMENTS={
  asie:{nom:'Session asiatique',phrase:'Le marché est mince : les mouvements de la nuit se lisent avec prudence.',avant:['fil','niveaux']},
  europe:{nom:'Session européenne',phrase:'Londres a ouvert : les niveaux de la nuit se dessinent.',avant:['niveaux','fil']},
  avant:{nom:'Pré-ouverture',phrase:'Relis ton plan et repère tes niveaux avant l’ouverture de Wall Street.',avant:['briefing','niveaux','chrono']},
  ouverture:{nom:'Ouverture',phrase:'Les 30 premières minutes : le range d’ouverture se forme, la volatilité est au plus haut.',avant:['niveaux','mouvement']},
  coeur:{nom:'Cœur de séance',phrase:'Tes horaires, ton plan, ta taille : rien d’autre.',avant:['discipline','comptes']},
  fin:{nom:'Dernière heure',phrase:'La clôture approche : pense à tes heures de flat.',avant:['comptes']},
  apres:{nom:'Après la clôture',phrase:'Wall Street a fermé : les résultats d’entreprises tombent maintenant.',avant:['lourds','fil']},
  pause:{nom:'Pause des futures',phrase:'Le CME fait sa pause quotidienne.',avant:[]},
  ferme:{nom:'Marché fermé',phrase:'Le week-end : relis tes séances, prépare la semaine.',avant:[]},
  ferie:{nom:'Jour férié',phrase:'Wall Street est fermée aujourd’hui : les futures tournent au ralenti.',avant:[]}
};
function mtMoment(now){
  var p=mtParts(now,'America/New_York'),m=p.h*60+p.mi,wd=p.wd,id;
  if(wd===6||(wd===5&&m>=1020)||(wd===0&&m<1080))id='ferme';
  else if(m>=1020&&m<1080)id='pause';
  else if(m>=1080||m<180)id='asie';
  else if(wd>=1&&wd<=5&&mtFerieUS(p.iso)&&m>=480)id='ferie';
  else if(m<480)id='europe';
  else if(m<570)id='avant';
  else if(m<600)id='ouverture';
  else if(m<900)id='coeur';
  else if(m<960)id='fin';
  else id='apres';
  var o=Object.assign({id:id},MT_MOMENTS[id]);
  if(id==='pause')o.phrase+=' Reprise à '+mtHM(mtNyMs(p.iso,1080))+'.';
  return o;
}
function mtMomentVeille(now){
  var el=document.getElementById('mt');if(!el)return;
  var m=mtMoment(now);if(MTA.moment===m.id)return;
  var avant=MTA.moment;MTA.moment=m.id;
  el.setAttribute('data-moment',m.id);
  mtMiseEnAvant();
  if(avant){mtBalai();mtRendreBloc('briefing');mtBarre()}   // la salle change de lumière (et l'état du marché, en haut, suit)
}
// Les blocs mis en avant pour le moment : un halo discret dans leur couleur.
function mtMiseEnAvant(){
  var m=MT_MOMENTS[MTA.moment],L=m?m.avant:[];
  document.querySelectorAll('#mt-plan>.mt-b').forEach(function(b){b.classList.toggle('avant',L.indexOf(b.dataset.b)>=0)});
}
// Un trait de lumière traverse la salle (changement de moment, retour après le compte à rebours).
function mtBalai(){
  var b=document.getElementById('mt-balai');if(!b||mtCalme())return;
  b.classList.remove('go');void b.offsetWidth;b.classList.add('go');
  clearTimeout(b._t);b._t=setTimeout(function(){b.classList.remove('go')},1700);
}

/* ══════════ La salle derrière une plaque (compte à rebours, pause, bibliothèque, explication) : inerte ══════════
   Le compte à rebours et la pause passent par-dessus tout ; la bibliothèque et l'explication d'un titre (news.js) ne
   rendent inerte que la salle (les bulles et les titres en grand restent au-dessus). */
function mtSalleInerte(){
  var c=!!MTA.cine.on,on=c||!!MTA.pause.on,pl=(typeof MTB!=='undefined'&&!!MTB.ouvert)||(typeof MTNX!=='undefined'&&!!MTNX.ouvert);
  ['mt-barre','mt-tick','mt-edit','mt-grille'].forEach(function(id){var e=document.getElementById(id);if(e)e.inert=on||pl});
  ['mt-bulles','mt-flash','mt-bib','mt-nx'].forEach(function(id){var e=document.getElementById(id);if(e)e.inert=on});
  var pz=document.getElementById('mt-pause');if(pz)pz.inert=c;
}
function mtFocusRendre(f,repli){
  if(f&&document.contains(f)&&!f.closest('[inert]'))try{f.focus({preventScroll:true});return}catch(_){}
  var r=repli&&document.querySelector(repli);if(r)try{r.focus({preventScroll:true})}catch(_){}
}

/* ══════════ Le compte à rebours plein écran ══════════ */
function mtCineVeille(now,P){
  var C=MTA.cine;
  if(C.on)return;   // il a sa propre horloge (quatre fois par seconde)
  if(!P.cine||MT.glisse)return;   // un bloc tenu à la main : il attend qu'il soit posé
  if(!MT.agenda.evts&&!MT.agenda.err)return;   // l'agenda arrive : toutes les annonces de la minute, avec leurs prévisions
  var N=mtProchaine(now);if(!N||N.phase==='tombe'||MTA.faits[N.cle])return;
  var d=N.ts-now;
  if(d>0&&d<=P.delai*1000)mtCineOuvrir(N,false,P.delai*1000);
}
function mtCineOuvrir(N,essai,total){
  var el=document.getElementById('mt-cine');if(!el||!MT.ouvert)return;
  var now=Date.now(),C={on:true,N:N,etat:'compte',t0:now,total:total||30000,zero:0,res:null,resT:0,essai:!!essai,poll:0,dernier:null,sig:'',focus:document.activeElement};
  if(MTA.cine.timer)clearInterval(MTA.cine.timer);
  MTA.cine=C;
  mtFlashSuspendre();
  el.hidden=false;el.className=mtCalme()?'':'entre';el.setAttribute('data-etat','compte');
  el.innerHTML=mtCineHTML();
  el.onclick=function(){mtCineFermer('main')};
  document.documentElement.classList.add('mt-cine-on');
  mtSalleInerte();
  mtCineCoeur();
  mtCineTick(now);
  C.timer=setInterval(function(){mtCineTick(Date.now())},250);
  setTimeout(function(){if(MTA.cine===C&&C.on){var b=el.querySelector('.mtc-scene');if(b)try{b.focus({preventScroll:true})}catch(_){}}},60);
  setTimeout(function(){if(MTA.cine===C)el.classList.remove('entre')},2600);
  mtVif('Compte à rebours : '+mtNomGroupe(N)+' dans '+Math.ceil((N.ts-now)/1000)+' secondes.',true);
}
function mtCineHTML(){
  var C=MTA.cine,N=C.N,gl=mtGlose(N.evts[0].titre);
  return '<div class="mtc-voile" aria-hidden="true"></div><i class="mtc-bande h" aria-hidden="true"></i><i class="mtc-bande b" aria-hidden="true"></i>'
    +'<i class="mtc-balai" aria-hidden="true"></i><i class="mtc-eclat" aria-hidden="true"></i>'
    +'<button type="button" class="mtc-x" onclick="event.stopPropagation();mtCineFermer(\'bouton\')" aria-label="Fermer le compte à rebours (Échap)">'+mtIco('x')+'<span>Fermer</span></button>'
    +'<div class="mtc-scene" role="alertdialog" aria-modal="true" aria-labelledby="mtc-nom" aria-describedby="mtc-glose" tabindex="-1">'
      +'<div class="mtc-tete"><span class="mtc-pt" aria-hidden="true"></span><b>Annonce à fort impact</b><span>'+mtHM(N.ts)+' à Paris · '+mtHM(N.ts,'America/New_York')+' à New York</span>'
        +(C.essai?'<em class="mtc-essai">Essai</em>':'')+'</div>'
      +'<h2 class="mtc-nom" id="mtc-nom">'+N.evts.map(function(e){return '<span>'+esc(e.titre)+'</span>'}).join('<i aria-hidden="true">·</i>')+'</h2>'
      +'<p class="mtc-glose" id="mtc-glose">'+esc(gl||'Annonce américaine')+'</p>'
      // Ce que l'annonce fait d'habitude au Nasdaq, selon l'écart avec la prévision (news.js).
      +(typeof mtNxCineNqHTML==='function'?mtNxCineNqHTML(N):'')
      +'<div class="mtc-coeur" id="mtc-coeur"></div>'
      +'<div class="mtc-bas" id="mtc-bas"></div>'
    +'</div>'
    +'<p class="mtc-aide" aria-hidden="true">Échap ou un clic pour fermer</p>';
}
// Le cœur et le bas de la scène, selon l'étape : compte, zéro (« C'est tombé »), chiffre, raté.
function mtCineCoeur(){
  var C=MTA.cine,N=C.N,c=document.getElementById('mtc-coeur'),b=document.getElementById('mtc-bas');if(!c||!b)return;
  if(C.etat==='compte'){
    var cr='';for(var i=0;i<60;i++){var a=i*6*Math.PI/180,r1=i%5?101:99,r2=107;
      cr+='<line class="mtc-cran" x1="'+(110+r1*Math.cos(a)).toFixed(2)+'" y1="'+(110+r1*Math.sin(a)).toFixed(2)+'" x2="'+(110+r2*Math.cos(a)).toFixed(2)+'" y2="'+(110+r2*Math.sin(a)).toFixed(2)+'"/>'}
    c.innerHTML='<div class="mtc-cadran"><svg viewBox="0 0 220 220" aria-hidden="true"><g class="mtc-crans">'+cr+'</g>'
        +'<circle class="mtc-piste" cx="110" cy="110" r="92"/><circle class="mtc-arc" id="mtc-arc" cx="110" cy="110" r="92" stroke-dasharray="578.05" stroke-dashoffset="0"/>'
        +'<circle class="mtc-tete-pt" id="mtc-tp" cx="202" cy="110" r="5.5"/></svg>'
      +'<div class="mtc-n"><b id="mtc-n"></b><span id="mtc-u">secondes</span></div></div>';
    b.innerHTML=mtCinePrevHTML()+mtCineReglesHTML();
  }else if(C.etat==='zero'||C.etat==='rate'){
    c.innerHTML='<div class="mtc-zero"><b>C’est tombé</b><span><time>'+mtHMS(N.ts)+'</time> · '
      +(C.etat==='rate'?'le chiffre n’est pas encore dans le fil : il s’affichera dans le chrono.':'en attente du chiffre<i class="mtc-pts" aria-hidden="true"><i></i><i></i><i></i></i>')+'</span></div>';
    b.innerHTML=mtCinePrevHTML()+mtCineReglesHTML();
  }else if(C.etat==='chiffre'){
    var R=C.res,m=R.filter(function(x){return x.r})[0],ec={haut:'Au-dessus des attentes',bas:'En dessous des attentes',egal:'Conforme aux attentes'};
    c.innerHTML='<div class="mtc-res '+(m.r.ecart||'')+'"><span class="mtc-res-n">'+esc(m.e.titre)+'</span><b class="mtc-res-v">'+esc(m.r.actuel)+'</b>'
      +'<span class="mtc-res-c">attendu <b>'+esc(m.r.prevu||m.e.prevu||'—')+'</b> · précédent <b>'+esc(m.r.prec||m.e.prec||'—')+'</b></span>'
      +'<em class="mtc-res-e">'+(ec[m.r.ecart]||'Publié')+'</em>'+(typeof mtNxCineVerdictHTML==='function'?mtNxCineVerdictHTML(m.e,m.r):'')+'</div>';
    var autres=R.filter(function(x){return x!==m});
    b.innerHTML=(autres.length?'<div class="mtc-r2s">'+autres.map(function(x){
        return '<div class="mtc-r2 '+(x.r?x.r.ecart||'':'att')+'"><span>'+esc(x.e.titre)+'</span><b>'+(x.r?esc(x.r.actuel):'…')+'</b><small>'+(x.r?(ec[x.r.ecart]||'Publié')+' · attendu '+esc(x.r.prevu||x.e.prevu||'—'):'en attente')+'</small></div>'}).join('')+'</div>':'')
      +'<div class="mtc-fin">'+(typeof mtCineComprendre==='function'?'<button type="button" class="mt-bt mtc-cpr" onclick="event.stopPropagation();mtCineComprendre()" aria-haspopup="dialog">'+mtIco('comprendre')+'<span>Comprendre ce chiffre</span></button>':'')
      +'<div class="mtc-revient"><i style="animation-duration:'+(MT_CINE_RES/1000)+'s;animation-delay:-'+Math.max(0,(Date.now()-C.resT)/1000).toFixed(2)+'s"></i><span>La salle revient dans <b id="mtc-rv">'+Math.ceil(MT_CINE_RES/1000)+'</b> s</span></div></div>';
  }
}
function mtCinePrevHTML(){
  var N=MTA.cine.N,pv=N.evts.filter(function(e){return e.prevu||e.prec});
  if(!pv.length)return '';
  return '<div class="mtc-prev" role="table" aria-label="Prévu et précédent"><div role="row" class="h"><span role="columnheader">Annonce</span><span role="columnheader">Prévu</span><span role="columnheader">Préc.</span></div>'
    +pv.slice(0,4).map(function(e){return '<div role="row"><span role="cell">'+esc(e.titre)+'</span><b role="cell">'+esc(e.prevu||'—')+'</b><span role="cell">'+esc(e.prec||'—')+'</span></div>'}).join('')+'</div>';
}
function mtCineReglesHTML(){
  var N=MTA.cine.N,Z=mtZones(N),st=mtStrategie(N,Z),L=Z.G.map(function(g){
    return '<p class="mtc-rg">'+mtIco('alerte')+'<span><b>'+esc(mtNoms(g.noms))+'</b> : '+esc(mtZoneRegle(g,N))+'</span></p>'});
  if(Z.libres)L.push('<p class="mtc-rg ok">'+mtIco('ok')+'<span>'+(Z.G.length?Z.libres+' autre'+(Z.libres>1?'s':'')+' compte'+(Z.libres>1?'s':''):(Z.libres>1?'Tes '+Z.libres+' comptes':'Ton compte'))+' : news autorisées par la firme</span></p>');
  if(st)L.push('<p class="mtc-rg st">'+mtIco('cible')+'<span><b>Ta stratégie</b> : '+esc(st)+'</span></p>');
  return L.length?'<div class="mtc-regles"><div class="mtc-regles-t">Tes comptes pendant l’annonce</div>'+L.join('')+'</div>':'';
}
// Les chiffres du groupe : lus dans le fil (ou ceux de l'essai, deux secondes et demie après zéro).
function mtCineRes(){
  var C=MTA.cine;
  return C.N.evts.map(function(e){return {e:e,r:C.essai?(Date.now()-C.zero>=2500?e._res||null:null):mtResultat(e)}});
}
function mtCineTick(now){
  var C=MTA.cine,el=document.getElementById('mt-cine');if(!C.on||!el)return;
  var N=C.N,d=N.ts-now;
  if(C.etat==='compte'){
    if(d<=0){mtCineZero(now);return}
    var frac=Math.max(0,Math.min(1,d/C.total)),s=Math.ceil(d/1000),n=document.getElementById('mtc-n');
    if(s!==C.dernier){
      C.dernier=s;
      if(n){n.textContent=s>=60?Math.floor(s/60)+':'+mtDeux(s%60):String(s);
        if(!mtCalme()){n.classList.remove('bat');void n.offsetWidth;n.classList.add('bat')}}
      var u=document.getElementById('mtc-u');if(u)u.textContent=s>=60?'avant l’annonce':s>1?'secondes':'seconde';
      el.classList.toggle('fin10',s<=10);el.classList.toggle('fin3',s<=3);el.classList.toggle('proche',d>60000);
      [].forEach.call(el.querySelectorAll('.mtc-cran'),function(l,i){l.classList.toggle('off',i>=Math.ceil(frac*60))});
    }
    var arc=document.getElementById('mtc-arc'),tp=document.getElementById('mtc-tp');
    if(arc)arc.setAttribute('stroke-dashoffset',(578.05*(1-frac)).toFixed(2));
    if(tp){var a=frac*2*Math.PI;tp.setAttribute('cx',(110+92*Math.cos(a)).toFixed(2));tp.setAttribute('cy',(110+92*Math.sin(a)).toFixed(2))}
    return;
  }
  var R=mtCineRes();
  if(C.etat==='zero'){
    if(R.some(function(x){return x.r})){C.etat='chiffre';C.res=R;C.resT=now;C.sig=mtCineSig(R);el.setAttribute('data-etat','chiffre');mtCineCoeur();
      var m=R.filter(function(x){return x.r})[0];
      mtVif(m.e.titre+' : '+m.r.actuel+', '+({haut:'au-dessus des attentes',bas:'en dessous des attentes',egal:'conforme aux attentes'}[m.r.ecart]||'publié')+'.',true);
      mtRendreBloc('chrono');mtRendreBloc('briefing');return}
    if(now-C.zero>=MT_CINE_ATTENTE){C.etat='rate';C.resT=now;el.setAttribute('data-etat','rate');mtCineCoeur();return}
    mtCinePoll(now);return;
  }
  if(C.etat==='chiffre'){
    var sg=mtCineSig(R);if(sg!==C.sig&&R.some(function(x){return x.r})){C.sig=sg;C.res=R;mtCineCoeur()}
    var rest=C.resT+MT_CINE_RES-now,rv=document.getElementById('mtc-rv');if(rv)rv.textContent=Math.max(0,Math.ceil(rest/1000));
    if(R.some(function(x){return !x.r}))mtCinePoll(now);
    if(rest<=0)mtCineFermer('fin');
    return;
  }
  if(C.etat==='rate'&&now-C.resT>=5000)mtCineFermer('fin');
}
function mtCineSig(R){return R.map(function(x){return x.r?x.r.actuel:''}).join('|')}
// Après zéro, le fil est relu toutes les 5 secondes jusqu'au chiffre (sa source garde 15 s au CDN).
function mtCinePoll(now){var C=MTA.cine;if(C.essai||MT.fil.enCours||now-C.poll<MT_CINE_POLL)return;C.poll=now;mtFil()}
function mtCineZero(now){
  var C=MTA.cine,el=document.getElementById('mt-cine');
  C.etat='zero';C.zero=now;C.poll=now-MT_CINE_POLL+800;
  el.setAttribute('data-etat','zero');el.classList.remove('fin10','fin3','proche');
  if(!mtCalme()){el.classList.remove('eclate');void el.offsetWidth;el.classList.add('eclate')}
  mtCineCoeur();
  mtVif('C’est tombé : '+mtNomGroupe(C.N)+'.',true);
  mtCineTick(now);
}
// Fermer : à la main (Échap, clic, bouton) ou à la fin. Une annonce fermée ne revient pas.
function mtCineFermer(raison){
  var C=MTA.cine;if(!C.on)return;
  if(raison==='main'&&Date.now()-C.t0<600)return;   // le clic qui précédait l'ouverture ne ferme rien
  C.on=false;clearInterval(C.timer);
  if(C.N)MTA.faits[C.N.cle]=raison||'fin';
  var el=document.getElementById('mt-cine');
  document.documentElement.classList.remove('mt-cine-on');
  mtSalleInerte();
  if(el){
    el.onclick=null;
    if(mtCalme()){el.hidden=true;el.innerHTML='';el.className=''}
    else{el.classList.remove('entre');el.classList.add('sort');setTimeout(function(){if(!MTA.cine.on){el.hidden=true;el.innerHTML='';el.className=''}},850)}
  }
  mtBalai();
  mtFocusRendre(C.focus,MTA.pause.on?'#mt-pause .mtp-scene':'#mt .mt-quitter');
  mtRendreBloc('chrono');mtRendreBloc('briefing');
  // Ce qui attendait passe, une fois la salle revenue.
  setTimeout(function(){var n=Date.now();mtFlashVeille(n,mtPref().as);mtBullesVeille(n)},mtCalme()?0:900);
}

/* ══════════ Les titres urgents en grand (le rouge de la source, ou tes mots) ══════════ */
// Les nouveaux titres d'un relevé du fil (jamais ceux déjà là à l'ouverture de la salle : voir mtFil).
function mtFlashNeufs(L){
  var P=mtPref().as;if(!P.flash||!L||!L.length)return;
  var now=Date.now(),mots=mtMots();
  L.slice().sort(function(a,b){return a.d-b.d}).forEach(function(t){
    if(!t||!(t.d>now-10*60000))return;           // un titre ancien qui réapparaît ne s'affiche pas
    var imp=mtImportant(t),mot=typeof mtFilMot==='function'?mtFilMot(t,mots):mots.some(function(m){return t.t.toLowerCase().indexOf(m)>=0});
    if(imp==='donnee'||(imp!=='rouge'&&!mot))return;   // un chiffre américain : le chrono s'en charge
    if(MTA.flash.file.some(function(x){return x.id===t.id})||(MTA.flash.cur&&MTA.flash.cur.id===t.id))return;
    MTA.flash.file.push({id:t.id,t:typeof mtFilTexte==='function'?mtFilTexte(t):t.t,d:t.d,l:t.l,mot:imp!=='rouge'});
  });
  if(MTA.flash.file.length>6)MTA.flash.file=MTA.flash.file.slice(-6);
  mtFlashCompteur();
  mtFlashVeille(now,P);
}
function mtFlashCompteur(){
  var a=document.querySelector('#mt-flash .mtf-a');if(!a||!MTA.flash.cur)return;
  var n=MTA.flash.file.length;
  a.innerHTML=(n?'<em>+'+n+' à suivre</em><button type="button" class="mtf-tout" onclick="event.stopPropagation();mtFlashFermer(true)">Tout fermer</button>':'')
    +'<button type="button" class="mtf-x" onclick="event.stopPropagation();mtFlashFermer()" aria-label="Fermer ce titre">'+mtIco('x')+'</button>';
}
function mtFlashVeille(now,P){
  var F=MTA.flash;now=now||Date.now();
  if(F.cur){if(now>=F.fin){if(document.querySelector('#mt-flash .mtf-p:hover'))F.fin=now+1200;else mtFlashFermer(false,true)}return}
  // Jamais par-dessus le compte à rebours, la pause, l'équation ou l'explication d'un titre ouverte (news.js).
  if(!F.file.length||MTA.cine.on||MTA.pause.on||mtEqOuverte()||now<F.sortie||!MT.ouvert||(typeof MTNX!=='undefined'&&MTNX.ouvert))return;
  if(!P.flash&&!F.file[0].essai){F.file=F.file.filter(function(x){return x.essai});if(!F.file.length)return}
  mtFlashMontrer(F.file.shift(),now,P);
}
function mtFlashMontrer(it,now,P){
  var el=document.getElementById('mt-flash'),F=MTA.flash;if(!el)return;
  F.cur=it;F.t0=now;F.fin=now+P.duree*1000;
  var lbl=it.essai?'Essai':it.mot?'Tes mots':'Urgent';
  // Son verdict pour le Nasdaq et « Comprendre » (news.js), sauf pour un essai.
  var t0=!it.essai&&typeof mtNxAnalyse==='function'?((MT.fil.titres||[]).filter(function(x){return x.id===it.id})[0]||null):null,An=t0?mtNxAnalyse(t0):null;
  el.hidden=false;el.className=(it.mot?'mot':'')+(mtCalme()?'':' entre');
  el.innerHTML='<div class="mtf-voile" aria-hidden="true" onclick="mtFlashFermer()"></div>'
    +'<div class="mtf-p" role="alert" aria-label="'+lbl+' : '+esc(it.t)+'" onclick="mtFlashFermer()">'
      +'<i class="mtf-balai" aria-hidden="true"></i>'
      +'<div class="mtf-tete"><span class="mtf-pt" aria-hidden="true"></span><b>'+lbl+'</b>'+(An?mtNxPilHTML(An,{sansTip:true}):'')+'<time>'+mtHM(it.d)+'</time><span class="mtf-src">Le fil Minotor</span>'
        +'<span class="mtf-a"></span></div>'
      +'<p class="mtf-t">'+mtSurligne(it.t,mtMots())+'</p>'
      +'<div class="mtf-pied"><span>'+(it.essai?'Un titre rouge du fil, ou qui contient tes mots, s’affiche ainsi':'Un clic pour fermer · il rejoint le fil')+'</span>'
        +(An?'<button type="button" class="mtf-cpr" onclick="event.stopPropagation();mtFlashComprendre()" aria-haspopup="dialog">'+mtIco('comprendre')+'<span>Comprendre</span></button>':'')+'</div>'
      +'<i class="mtf-barre" aria-hidden="true" style="animation-duration:'+P.duree+'s"></i>'
    +'</div>';
  mtFlashCompteur();
  mtVif(lbl+' : '+it.t,true);
}
// Un titre montré au moment où le compte à rebours commence : il repart en tête de la file.
function mtFlashSuspendre(){
  var F=MTA.flash;if(!F.cur)return;
  F.file.unshift(F.cur);F.cur=null;
  var el=document.getElementById('mt-flash');if(el){el.hidden=true;el.innerHTML=''}
}
/* Fermer un titre (un clic, Échap pour toute la file, ou la fin du temps) : il rejoint le fil — la plaque
   vole jusqu'à sa ligne si on la voit, la ligne et le bloc s'allument. */
function mtFlashFermer(tout,auto){
  var F=MTA.flash,it=F.cur;if(!it)return;
  var now=Date.now();
  if(!tout&&!auto&&now-F.t0<350)return;   // le clic qui précédait son arrivée ne la ferme pas
  F.cur=null;
  var marquer=function(x){if(!x.essai)MT.fil.flashes[x.id]=Date.now()};
  marquer(it);
  if(tout){F.file.forEach(marquer);F.file=[]}
  mtRendreBloc('fil');
  var el=document.getElementById('mt-flash'),p=el&&el.querySelector('.mtf-p');
  var li=!it.essai&&document.querySelector('#mt-b-fil .mt-fil li[data-id="'+(window.CSS&&CSS.escape?CSS.escape(it.id):it.id)+'"]');
  var cible=li||(mtBlocVu('fil')?document.querySelector('#mt-b-fil .mt-b-h'):null),vu=false;
  if(cible){var r=cible.getBoundingClientRect();vu=r.bottom>60&&r.top<innerHeight-40&&r.width>0}
  var calme=mtCalme();
  if(p&&!calme){
    var a=p.getBoundingClientRect(),v=el.querySelector('.mtf-voile');
    if(v)v.style.opacity='0';
    if(vu){
      var b=cible.getBoundingClientRect(),sc=Math.max(.12,Math.min(1,b.width/a.width));
      p.style.transformOrigin='50% 50%';
      p.style.transform='translate('+((b.left+b.width/2)-(a.left+a.width/2)).toFixed(1)+'px,'+((b.top+b.height/2)-(a.top+a.height/2)).toFixed(1)+'px) scale('+sc.toFixed(3)+')';
    }else p.style.transform='translateY(-24px) scale(.97)';
    p.style.opacity='0';p.classList.add('vole');
  }
  F.sortie=now+(calme?0:680);
  var fin=function(){if(!MTA.flash.cur&&el){el.hidden=true;el.innerHTML='';el.className=''}mtFlashVeille(Date.now(),mtPref().as)};
  if(calme)fin();else setTimeout(fin,700);
  if(vu){var fb=document.getElementById('mt-b-fil');if(fb){fb.classList.remove('mt-eclaire');void fb.offsetWidth;fb.classList.add('mt-eclaire');clearTimeout(fb._mtE);fb._mtE=setTimeout(function(){fb.classList.remove('mt-eclaire')},1700)}}
}

/* ══════════ La pause anti-revanche ══════════
   Un bouton de la barre du haut : la salle s'efface derrière une plaque calme — un compte à rebours
   (5 min par défaut, réglable), une respiration guidée (inspire 5 s, expire 5 s), tes règles de la
   Discipline contre la revanche et ton plan du jour. Pendant la pause, les titres et les bulles
   attendent (sauf le flat et les zones news des firmes) ; le compte à rebours d'une annonce passe
   par-dessus. La finir plus tôt demande confirmation. */
function mtPauseOuvrir(){
  if(!MT.ouvert)return;
  var Z=MTA.pause,el=document.getElementById('mt-pause');if(!el)return;
  if(Z.on){var s0=el.querySelector('.mtp-scene');if(s0)try{s0.focus({preventScroll:true})}catch(_){}return}
  var now=Date.now(),P=mtPref().as;
  MTA.pause=Z={on:true,debut:now,fin:now+P.pause*60000,finie:false,focus:document.activeElement,timer:null,ph:''};
  if(MTA.flash.cur)mtFlashSuspendre();
  el.hidden=false;el.className=mtCalme()?'':'entre';
  el.innerHTML=mtPauseHTML();
  mtSalleInerte();
  mtPauseTick(now);
  Z.timer=setInterval(function(){mtPauseTick(Date.now())},250);
  MTA.journal.unshift({t:now,b:'discipline',ton:'',titre:'Pause de '+P.pause+' min',texte:'Respiration guidée jusqu’à '+mtHM(Z.fin)+'.'});mtJournalPil();
  setTimeout(function(){var s=el.querySelector('.mtp-scene');if(s&&MTA.pause.on)try{s.focus({preventScroll:true})}catch(_){}},60);
  mtVif('Pause de '+P.pause+' minutes. Respire.',true);
}
function mtPauseHTML(){
  var Z=MTA.pause,rg=[];
  try{
    if(typeof riskItems==='function')riskItems(todayISO()).forEach(function(i){if(/revenge|revanche|overtrading|surtrading|perte/i.test(i.label||'')&&rg.indexOf(i.label)<0)rg.push(i.label)});
  }catch(_){}
  var P=mtPlan(),plan=P.etat==='posee'&&P.feu&&typeof EQ_FEUX!=='undefined'&&EQ_FEUX[P.feu]?EQ_FEUX[P.feu]:null;
  return '<div class="mtp-voile" aria-hidden="true"></div>'
    +'<div class="mtp-scene" role="dialog" aria-modal="true" aria-labelledby="mtp-t" tabindex="-1" style="'+mtCouleur('discipline')+'">'
      +'<div class="mtp-tete"><span class="mtp-i">'+mtIco('pause')+'</span><b>Pause</b><span id="mtp-fin">jusqu’à '+mtHM(Z.fin)+'</span></div>'
      +'<h2 id="mtp-t">Respire. Le marché sera encore là.</h2>'
      +'<p class="mtp-s" id="mtp-s">Une perte, un doute : rien ne presse. Le prochain trade se prend à froid.</p>'
      +'<div class="mtp-souffle" id="mtp-souffle" data-ph="in" aria-hidden="true"><i class="mtp-o2"></i><i class="mtp-o"></i><div><b id="mtp-ph">Inspire</b><span id="mtp-c">5</span></div></div>'
      +'<div class="mtp-n" id="mtp-n" role="timer" aria-label="Temps de pause restant">'+mtChrono(Z.fin-Date.now())+'</div>'
      +'<ul class="mtp-r">'
        +(rg.length?rg.slice(0,2).map(function(l){return '<li>'+mtIco('bouclier')+'<span>'+esc(l)+'</span></li>'}).join(''):'<li>'+mtIco('bouclier')+'<span>Pas de trade de revanche : seulement tes setups.</span></li>')
        +(plan?'<li>'+mtIco('cible')+'<span>Ton plan : <b>'+esc(plan.nom)+'</b> · '+esc(plan.taille.toLowerCase())+'</span></li>':'')
      +'</ul>'
      +'<div class="mtp-a" id="mtp-a">'
        +'<button type="button" class="mt-bt" onclick="mtPausePlus()">'+mtIco('plus')+'<span>1 min</span></button>'
        +'<button type="button" class="mt-bt" onclick="mtPauseFermer()">Terminer la pause</button>'
      +'</div>'
    +'</div>';
}
function mtPauseTick(now){
  var Z=MTA.pause;if(!Z.on)return;
  var el=document.getElementById('mt-pause');if(!el)return;
  var rest=Z.fin-now,n=document.getElementById('mtp-n');
  if(rest<=0&&!Z.finie){
    Z.finie=true;el.classList.add('finie');
    var t=document.getElementById('mtp-t'),s=document.getElementById('mtp-s'),a=document.getElementById('mtp-a'),f=document.getElementById('mtp-fin');
    if(t)t.textContent='Pause terminée.';if(s)s.textContent='Reprends à ton rythme : ton plan d’abord, tes setups seulement.';if(f)f.textContent='terminée à '+mtHM(Z.fin);
    if(a){a.innerHTML='<button type="button" class="mt-bt or" onclick="mtPauseFermer(true)">'+mtIco('ok')+'<span>Reprendre</span></button>';var b=a.querySelector('button');if(b)try{b.focus({preventScroll:true})}catch(_){}}
    mtVif('Pause terminée.',true);
  }
  if(n)n.textContent=Z.finie?'0:00':mtChrono(rest);
  // La respiration : 5 s pour inspirer, 5 s pour expirer.
  var e=(now-Z.debut)/1000,ph=Z.finie?'fin':(e%10)<5?'in':'out',c=Z.finie?'':String(5-Math.floor(e%5));
  var so=document.getElementById('mtp-souffle');if(so&&so.getAttribute('data-ph')!==ph)so.setAttribute('data-ph',ph);
  var p=document.getElementById('mtp-ph');if(p){var tx=ph==='in'?'Inspire':ph==='out'?'Expire':'Prêt';if(p.textContent!==tx)p.textContent=tx}
  var cc=document.getElementById('mtp-c');if(cc&&cc.textContent!==c)cc.textContent=c;
}
function mtPausePlus(){var Z=MTA.pause;if(!Z.on||Z.finie)return;Z.fin+=60000;var f=document.getElementById('mtp-fin');if(f)f.textContent='jusqu’à '+mtHM(Z.fin);mtPauseTick(Date.now())}
function mtPauseFermer(force){
  var Z=MTA.pause;if(!Z.on)return;
  if(!Z.finie&&!force){
    if(typeof jdConfirmer!=='function'){mtPauseFermer(true);return}
    var reste=mtChrono(Z.fin-Date.now());
    jdConfirmer({titre:'Reprendre déjà ?',texte:'Il reste '+reste+' de pause. Une pause écourtée protège moins bien du trade de revanche.',ok:'Reprendre',annuler:'Continuer ma pause'})
      .then(function(ok){if(ok)mtPauseFermer(true);else{var s=document.querySelector('#mt-pause .mtp-scene');if(s)try{s.focus({preventScroll:true})}catch(_){}}});
    return;
  }
  Z.on=false;clearInterval(Z.timer);
  var el=document.getElementById('mt-pause');
  if(el){if(mtCalme()){el.hidden=true;el.innerHTML='';el.className=''}else{el.classList.add('sort');setTimeout(function(){if(!MTA.pause.on){el.hidden=true;el.innerHTML='';el.className=''}},500)}}
  mtSalleInerte();
  mtFocusRendre(Z.focus,'#mt .mt-pause-b');
  setTimeout(function(){var n=Date.now();mtFlashVeille(n,mtPref().as);mtBullesVeille(n)},mtCalme()?0:520);
}

/* ══════════ Le plan du jour, tiré de l'équation du risque ══════════
   data.rituals[aujourd'hui] : posée (posee), sinon un brouillon. Le feu, le score, la taille ; compte par
   compte, le clip, la branche à attendre, l'amplitude minimale et l'heure reportés par l'équation. */
function mtPlan(){
  var d=getUserData()||{},k=typeof todayISO==='function'?todayISO():mtParts(Date.now(),'Europe/Paris').iso,f=d.rituals&&d.rituals[k],o={k:k,etat:'aucune',f:null};
  if(!f||typeof f!=='object')return o;
  var rien=!f.posee&&!Object.keys(f.n||{}).length&&!Object.keys(f.eq||{}).filter(function(x){return x!=='avis'}).length;
  if(rien)return o;
  o.f=f;o.etat=f.posee?'posee':'brouillon';
  var sc=null;try{if(typeof eqScoreFiche==='function')sc=eqScoreFiche(f)}catch(_){sc=null}
  o.feu=f.feu||(sc&&sc.feu)||null;
  o.s=sc&&sc.nb?(sc.aff!=null?sc.aff:sc.s):(typeof f.score==='number'?f.score:null);o.max=sc?(sc.affMax||sc.max):20;o.nb=sc?sc.nb:0;o.n=sc?sc.n:9;
  o.mk=null;try{if(typeof eqMarche==='function')o.mk=eqMarche(f.marche||'NQ')}catch(_){}
  return o;
}
function mtPlanCompte(P,n){
  var f=P.f;if(!f)return null;
  var c=f.cpt&&f.cpt[n],vise=(f.accs||[]).indexOf(n)>=0;if(!c&&!vise)return null;
  var r={};
  if(c&&c.clipsize&&c.clipsize.val!=null&&isFinite(+c.clipsize.val)){r.clip=Math.max(0,Math.round(+c.clipsize.val));r.clipC=c.clipsize.c!=null?+c.clipsize.c:null}
  if(c&&c.branche){var t=null;try{t=typeof eqBrT==='function'?eqBrT(c.branche):+c.branche.t}catch(_){t=+c.branche.t||null}r.t=t;r.c=c.branche.c!=null?+c.branche.c:null;r.au=!!c.branche.au;
    // v3 : une branche choisie par le trader (1 à 4, 5 = au-delà de T4), le conseil restant dans c / au.
    if(c.branche.man&&+c.branche.t>=1&&+c.branche.t<=5){r.man=true;r.tm=+c.branche.t}}
  if(c&&c.amplitude&&c.amplitude.val!=null&&isFinite(+c.amplitude.val))r.amp=+c.amplitude.val;
  var a=mtCompte(n),pd=a&&a[a.phase||'challenge'],j=pd&&Array.isArray(pd.days)?pd.days.find(function(x){return x&&!x.sw&&x.date===P.k}):null;
  r.heure=String(j&&j.risk&&j.risk.heure||f.eq&&f.eq.heure||'').split(' — ')[0].trim();
  return r;
}
function mtPlanAmp(P,v){try{if(typeof eqPts==='function'&&P.mk)return eqPts(v,P.mk)}catch(_){}return mtPx(v,v%1?2:0)+' pts'}
/* La branche d'un compte, comme l'équation la dit : un conseil, la branche à attendre (« attends T2 »,
   « attends T4 ou au-delà ») ; une fiche v2 (branche choisie par le trader) garde son choix, et le
   conseil s'il était plus tard. En court pour le briefing : 2, 3… (5 = au-delà de T4). */
function mtPlanBranche(r){
  // Une branche choisie un jour de stop (c = 0) : le conseil « aucune entrée » se dit à côté.
  if(r.man){var ch=r.tm>4?'T4 ou au-delà':'T'+r.tm,co=r.c===0?'aucune entrée':r.au?'T4 ou au-delà':r.c?'T'+r.c:'';return 'attends '+ch+(co&&co!==ch?' (ton choix · conseil '+(r.c===0?': ':'')+co+')':'')}
  if(r.au)return 'attends T4 ou au-delà';
  if(r.t!=null&&r.c!=null&&r.t!==r.c)return 'branche T'+r.t+(r.t<r.c?' (conseil : attends T'+r.c+')':'');
  var t=r.c!=null?r.c:r.t;return t?'attends T'+t:'';
}
function mtPlanBrN(r){return r.man?r.tm:r.c===0?null:r.au?5:r.c!=null?r.c:r.t}
// « 2 micros », « 1 mini » : le contrat de ta stratégie (l'équation) ; sinon « contrats ».
function mtPlanClipU(n){try{if(typeof eqClipU==='function')return eqClipU(n)}catch(_){}return n+' contrat'+(n>1?'s':'')}
// « 2 contrats max · attends T2 · amplitude ≥ 65 pts » (la stratégie d'un compte, en une ligne).
function mtPlanMots(P,r){
  // Un jour de stop, aucune entrée… sauf si le trader a choisi quand même sa branche dans l'équation : son choix, dit comme tel.
  var stop=P.feu==='stop'||r.c===0;
  if(stop&&!r.man)return ['aucune entrée aujourd’hui'];
  var L=[];
  if(stop)L.push('journée au stop');
  if(r.clip!=null)L.push(r.clip===0?'aucun contrat':mtPlanClipU(r.clip)+' max'+(r.clipC!=null&&r.clip>r.clipC?' (conseil '+(r.clipC===0?': aucune entrée':r.clipC)+')':''));
  var br=mtPlanBranche(r);if(br)L.push(br);
  if(r.amp!=null)L.push('amplitude ≥ '+mtPlanAmp(P,r.amp));
  return L;
}
// Ouvrir l'équation par-dessus la salle ; à sa fermeture, la salle relit le plan.
function mtEquation(){if(typeof ouvrirRituel!=='function')return;MTA.eqVue=true;mtFlashSuspendre();ouvrirRituel()}
function mtEqVeille(){
  if(!MTA.eqVue||mtEqOuverte())return;
  MTA.eqVue=false;mtRendreBloc('briefing');mtRendreBloc('comptes');mtRendreBloc('discipline');
  var b=document.querySelector('#mt-b-briefing .mt-pj .mt-bt');if(b)try{b.focus({preventScroll:true})}catch(_){}
}
// Le bandeau du plan dans le briefing.
function mtPlanHTML(){
  if(['ferme','ferie'].indexOf(mtMoment(Date.now()).id)>=0)return '';   // pas de séance aujourd'hui
  var P=mtPlan();
  if(P.etat!=='posee'){
    var br=P.etat==='brouillon';
    return '<div class="mt-pj vide"><span class="mt-pj-i">'+mtIco('cible')+'</span><div class="mt-pj-l"><b>'+(br?'Ton équation du jour est commencée':'Ton équation du jour n’est pas posée')+'</b>'
      +'<span>'+(br?(P.nb?P.nb+' paramètre'+(P.nb>1?'s':'')+' sur '+P.n+' · ':'')+'pose-la pour que ton plan s’affiche ici.':'Ton feu, ta taille et ta branche pour chaque compte s’afficheront ici, et sur tes comptes.')+'</span></div>'
      +'<div class="mt-pj-a"><button type="button" class="mt-bt or" onclick="mtEquation()">'+mtIco('cible')+'<span>'+(br?'La terminer':'Poser mon équation')+'</span></button></div></div>';
  }
  var F=typeof EQ_FEUX!=='undefined'&&P.feu?EQ_FEUX[P.feu]:null,f=P.f;
  var cles=Object.keys(f.cpt||{}).filter(function(n){return !!mtCompte(n)}),R=cles.map(function(n){return mtPlanCompte(P,n)}).filter(Boolean);
  var ent=function(v){return R.map(function(r){return r[v]}).filter(function(x){return x!=null&&isFinite(x)})};
  var cl=ent('clip'),am=ent('amp'),L=[],bs=R.map(mtPlanBrN).filter(function(x){return x!=null&&isFinite(x)});
  if(P.feu!=='stop'){
    if(cl.length){var a=Math.min.apply(null,cl),b=Math.max.apply(null,cl);L.push('clip <b>'+(a===b?'':a+' à ')+esc(mtPlanClipU(b))+'</b>')}
    if(bs.length){var t1=Math.min.apply(null,bs),t2=Math.max.apply(null,bs),tx=function(t){return t>4?'T4+':'T'+t};L.push('attends <b>'+(t1===t2?tx(t1):tx(t1)+' → '+tx(t2))+'</b>')}
    if(am.length)L.push('amplitude <b>≥ '+esc(mtPlanAmp(P,Math.min.apply(null,am)))+'</b>');
    var hs=R.map(function(r){return r.heure}).filter(Boolean);if(!hs.length&&f.eq&&f.eq.heure)hs=[String(f.eq.heure).split(' — ')[0]];
    if(hs.length)L.push(hs.every(function(h){return h===hs[0]})?esc(hs[0]):'heures selon le compte');
  }else L.push('<b>aucune entrée</b> : la meilleure position est de ne pas en avoir');
  return '<div class="mt-pj '+(P.feu||'')+'"><span class="mt-pj-feu" aria-hidden="true"><i></i></span><div class="mt-pj-l"><b>'+(F?esc(F.nom):'Équation posée')+(F?' · '+esc(F.taille):'')+'</b>'
      +'<span>'+(P.s!=null?P.s+'/'+P.max+' · ':'')+'posée à '+mtHM(f.posee)+(L.length?' · '+L.join(' · '):'')+'</span></div>'
    +'<div class="mt-pj-a">'+(R.length&&mtBlocVu('comptes')?'<button type="button" class="mt-bt" onclick="mtAller(\'comptes\')">Compte par compte</button>':'')
      +'<button type="button" class="mt-bt" onclick="mtEquation()">'+mtIco('cible')+'<span>Revoir</span></button></div></div>';
}
// La ligne du plan sur la carte d'un compte (bloc « Tes comptes »).
function mtPlanCompteHTML(n,P){
  P=P||mtPlan();if(P.etat!=='posee')return '';
  var r=mtPlanCompte(P,n);if(!r)return '';
  var L=mtPlanMots(P,r);if(r.heure&&P.feu!=='stop')L.push(r.heure);
  if(!L.length)return '';
  // Ce que tes trades du jour disent de ce plan, pour l'instant (eqPlanReel, lu par mtB_comptes) : « Plan tenu · taille · horaires ».
  var R=P.reel&&P.reel.cpt&&P.reel.cpt[n];
  return '<p class="mt-cpt-plan'+(P.feu==='stop'||r.c===0?' stop':'')+'">'+mtIco('cible')+'<em>Ton plan</em><span>'+L.map(esc).join(' · ')+'</span></p>'
    +(R&&typeof eqPlanReelLigne==='function'?eqPlanReelLigne(R,true,{cls:'mt-pr'}):'');
}

/* ══════════ Personnaliser : l'assistant ══════════ */
function mtAsEditHTML(){
  var A=mtPref().as;
  var sw=function(k,lbl){return '<button type="button" class="mt-sw'+(A[k]?' on':'')+'" role="switch" aria-checked="'+A[k]+'" onclick="mtAsBascule(\''+k+'\')"><i></i>'+lbl+'</button>'};
  var rail=function(k,lbl,f){return '<div class="mt-rail petit" role="radiogroup" aria-label="'+lbl+'">'+MT_AS_CHOIX[k].map(function(v){var on=A[k]===v;
    return '<button type="button" role="radio" aria-checked="'+on+'" class="'+(on?'on':'')+'" onclick="mtAsChoix(\''+k+'\','+v+')">'+f(v)+'</button>'}).join('')+'</div>'};
  var s=function(v){return v>=60?(v/60)+' min':v+' s'};
  return '<div class="mt-edit-as"><div class="mt-edit-ast"><b>'+mtIco('eclair')+'Ton assistant</b><span>Ce que la salle fait pour toi pendant la séance. Tout est visuel, rien ne sonne.</span></div>'
    +'<div class="mt-as">'+sw('cine','Compte à rebours plein écran')+'<small>Avant une annonce à fort impact, la salle s’assombrit et le chrono prend le centre.</small>'+rail('delai','Délai avant l’annonce',s)+'</div>'
    +'<div class="mt-as">'+sw('flash','Titres urgents en grand')+'<small>Un titre urgent du fil Minotor, ou avec tes mots, s’affiche en grand puis rejoint le fil.</small>'+rail('duree','Durée d’affichage',function(v){return v+' s'})+'</div>'
    +'<div class="mt-as">'+sw('flat','Avant ton heure de flat')+'<small>15, 5 et 1 minute avant l’heure de flat de chaque firme, et la zone news de tes comptes.</small></div>'
    +'<div class="mt-as">'+sw('jalons','Jalons de séance')+'<small>Ouverture, range d’ouverture, dernière heure, clôtures, et les annonces moyennes 2 min avant.</small></div>'
    +'<div class="mt-as">'+sw('niv','Cassures de niveaux')+'<small>NQ et ES qui passent un niveau du jour. Cours différés d’environ 10 minutes.</small></div>'
    +'<div class="mt-as"><b class="mt-as-t">'+mtIco('pause')+'Durée de la pause</b><small>Le bouton « Pause » de la barre du haut : respiration guidée, pas de trade de revanche.</small>'+rail('pause','Durée de la pause',function(v){return v+' min'})+'</div>'
    +'<div class="mt-as essai"><b class="mt-as-t">Essayer</b><small>Pour voir l’effet sans attendre une vraie annonce (rien de réel).</small>'
      +'<div class="mt-as-b"><button type="button" class="mt-bt" onclick="mtEssaiCine()">'+mtIco('chrono')+'<span>Le compte à rebours</span></button>'
      +'<button type="button" class="mt-bt" onclick="mtEssaiFlash()">'+mtIco('fil')+'<span>Un titre urgent</span></button></div></div>'
  +'</div>';
}
function mtAsBascule(k){var A=mtPref().as;A[k]=!A[k];mtGarder();if(k==='flash'&&!A[k])MTA.flash.file=MTA.flash.file.filter(function(x){return x.essai});mtEditRendre();
  var b=document.querySelector('#mt-edit .mt-sw[onclick*="\''+k+'\'"]');if(b)try{b.focus({preventScroll:true})}catch(_){}}
function mtAsChoix(k,v){var A=mtPref().as;if(MT_AS_CHOIX[k].indexOf(v)<0)return;A[k]=v;mtGarder();mtEditRendre();
  var b=document.querySelector('#mt-edit [role="radiogroup"] button.on[onclick*="\''+k+'\'"]');if(b)try{b.focus({preventScroll:true})}catch(_){}}

/* ── Essayer : un compte à rebours de 10 s et un titre, marqués « Essai » (rien de réel) ── */
function mtEssaiCine(){
  if(MTA.cine.on||!MT.ouvert)return;
  var now=Date.now(),ts=now+10000;
  var ev=function(i,t,pv,pc,res){return {id:'essai'+i+now,titre:t,pays:'USD',ts:ts,impact:'High',prevu:pv,prec:pc,_res:res}};
  mtCineOuvrir({ts:ts,cle:'essai'+now,phase:'imminent',evts:[
    ev(1,'CPI m/m','0.3%','0.4%',{actuel:'0.4%',prevu:'0.3%',prec:'0.4%',ecart:'haut'}),
    ev(2,'Core CPI m/m','0.3%','0.3%',{actuel:'0.3%',prevu:'0.3%',prec:'0.3%',ecart:'egal'})]},true,10000);
}
function mtEssaiFlash(){
  if(!MT.ouvert)return;
  MTA.flash.file.push({id:'essai'+Date.now(),t:'Essai — Un titre urgent du fil s’affiche ainsi, en grand, quelques secondes, puis il rejoint le fil.',d:Date.now(),essai:true});
  mtFlashVeille(Date.now(),mtPref().as);
}

/* ══════════ Fermer la salle : tout ce qui était en cours s'arrête ══════════ */
function mtAssistantFermer(){
  if(MTA.cine.on){MTA.cine.on=false;clearInterval(MTA.cine.timer)}
  if(MTA.pause.on){MTA.pause.on=false;clearInterval(MTA.pause.timer)}
  MTA.flash={file:[],cur:null,t0:0,fin:0,sortie:0};
  MTA.bulles={vis:[],file:[]};
  MTA.jrOuv=false;MTA.eqVue=false;
  document.documentElement.classList.remove('mt-cine-on');
}
// À l'ouverture : la lumière du moment se pose sans balayage, les cours repartent de zéro.
function mtAssistantOuvrir(){MTA.moment='';MTA.prix={};MTA.src={};MTA.cine={on:false};MTA.pause={on:false};MTA.flash={file:[],cur:null,t0:0,fin:0,sortie:0};MTA.bulles={vis:[],file:[]};MTA.jrOuv=false}
