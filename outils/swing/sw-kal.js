/* ═══ MINOTOR — LE CALENDRIER EN MODE SWING (outils/swing/sw-kal.js) ═══
   Demande de l'utilisateur (18 octobre 2026) : « finaliser toutes les sections pour le swing ». Le calendrier de
   outils/calendrier/ (#kal, le panneau du jour #kal-p), en mode Swing ; le mode Scalping ne voit rien de tout cela (chaque
   geste du calendrier passe d'abord par jdMode()).
   - La mesure : « Positions » (par défaut) — chaque jour vaut le net des positions clôturées ce jour-là (la date de clôture ;
     une position copiée sur deux comptes compte ses deux nets : swgFermees, swgParJour) — ou « Argent réel », les payouts
     moins les dépenses de tes comptes du swing (jdFiltreLignes('swing') : les lignes qui nomment un compte du swing ou des
     deux modes, et celles écrites en mode Swing). Le même sélecteur segmenté que le mode Scalping (.kal-mes), les mêmes
     touches ; la mesure, la portée et les couches du swing sont gardées à part (localStorage jd-kal-sw).
   - Une case : le net du jour (vert, rouge, orange à l'équilibre), « 2 clôturées · +1,8 R », le repère gris d'une position
     ouverte ce jour-là (▲ / ▼ et l'actif), ce qui attendait le marché (la Fed, l'inflation, l'emploi, les résultats des
     poids lourds, OPEX, le rollover, les fériés : swEvenements, en pastilles grises), la Discipline, la note, l'argent.
   - Les positions en traits : sous chaque semaine, une capsule fine par position, de son entrée à sa sortie (aujourd'hui
     pour une ouverte) — grise pour une ouverte, verte ou rouge pleine selon son résultat ; trois couloirs au plus, « +N »
     au-delà ; au survol, sa bulle et toute la position s'allume ; un clic ouvre le jour (sa clôture) sur elle.
   - La colonne Semaine : le net des positions clôturées de la semaine, leur R, et le plan de la semaine s'il a été posé.
   - Le pupitre : le net du mois, la courbe du cumul, les barres des jours ; positions clôturées (l'anneau gagnantes /
     perdantes), meilleure · pire position, R du mois, tenue moyenne, week-ends exposés.
   - L'année : chaque mois à son net de positions, « N positions ».
   - Le panneau du jour : les positions clôturées ce jour-là (un clic ouvre la fiche du compte), celles ouvertes ce jour,
     celles qui couraient, ce qui attendait tes positions, le plan de la semaine (son feu), la Discipline et la note.
   - La portée : une position compte dans une phase si l'un de ses comptes en est (seulement la part de ces comptes) ;
     « un compte », sa part seulement (swgFermees(d, {k})).
   Au style d'Apple, comme le calendrier du mode Scalping : le vert ne dit qu'un gain, le rouge une perte, l'orange
   l'équilibre ; les annonces en pastilles grises ; rien ne bouge en mouvement réduit. Jamais un conseil d'achat ou de
   vente. */

/* Les comptes démo (18 octobre 2026) : le monde lu est celui du sélecteur « Réel · Démo » du calendrier (jdMondeVue('kal'),
   outils/demo/demo.js). En démo : les positions qui portent un compte démo (la part de ses comptes démo), les jalons des
   comptes démo ; ni argent réel (la mesure « Argent réel » et la couche Argent se cachent), ni phase dans la portée (tous tes
   comptes démo ou l'un d'eux : SWK.porteeD, à part). Une position hors compte Minotor est du réel. */
var SWK={mesure:'pl',portee:'tout',porteeD:'tout',couches:{pos:true,argent:true,jalons:true,risk:true,macro:true,notes:true},vise:null,tP:0};
(function(){try{var s=JSON.parse(localStorage.getItem('jd-kal-sw')||'{}');if(s.mesure==='argent')SWK.mesure='argent';if(s.portee)SWK.portee=String(s.portee);if(s.porteeD)SWK.porteeD=String(s.porteeD);
  if(s.couches)Object.keys(SWK.couches).forEach(function(k){if(k in s.couches)SWK.couches[k]=!!s.couches[k]})}catch(_){}})();
function swkSauver(){try{localStorage.setItem('jd-kal-sw',JSON.stringify({mesure:SWK.mesure,portee:SWK.portee,porteeD:SWK.porteeD,couches:SWK.couches}))}catch(_){}}
function swkOn(){return typeof jdMode==='function'&&jdMode()==='swing'}
function swkMonde(){return typeof jdMondeVue==='function'?jdMondeVue('kal'):'reel'}
function swkDemo(){return swkMonde()==='demo'}
// La portée du monde lu : en démo, tous tes comptes démo ou l'un d'eux ; un compte de l'autre monde revient à « tous ».
function swkPortee(d){
  var m=swkMonde(), A=(d&&d.accounts)||{}, p=String((m==='demo'?SWK.porteeD:SWK.portee)||'tout');
  if(p.indexOf('c:')===0){var a=A[p.slice(2)];return a&&typeof jdMondeOk==='function'&&!jdMondeOk(a,m)?'tout':p}
  return m==='demo'?'tout':p;
}
// Un compte du monde lu ?
function swkDuMonde(a){return typeof jdMondeOk!=='function'||jdMondeOk(a,swkMonde())}
function swkArg(){return SWK.mesure==='argent'&&!swkDemo()}
function swkPhase(a){return a&&(a.phase||'challenge')==='funded'?(a.live?'live':'funded'):'challenge'}
// La mesure « Positions » : le net des positions clôturées du jour (le jour compte s'il a une clôture).
var SWK_M={v:function(o){return o.net},t:function(o){return !!o&&o.n>0}};
// L'icône de la couche « Positions » : le symbole de « Mes positions » (sinon deux capsules au trait).
function swkIcoPos(){return swSF('layers')||'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6.5" width="13" height="4" rx="2"/><rect x="8" y="13.5" width="13" height="4" rx="2"/></svg>'}
function swkNuits(n){return n==null?'—':n<1?'le jour même':n===1?'1 nuit':n+' nuits'}
// « 14 oct. », « 1er oct. » (la date courte du cockpit, le premier du mois à la française).
function swkDateC(iso){return swDateC(iso).replace(/^1 /,'1er ')}
function swkDec(v,d){return (+v||0).toFixed(d==null?1:d).replace('.',',')}

/* ══════════ 1. Les données ══════════ */
// Les positions clôturées dans la portée : tout ; une phase (la part des comptes de cette phase) ; un compte (sa part).
function swkFermees(d){
  var P=swkPortee(d), A=d.accounts||{}, m=swkMonde();
  if(P.indexOf('c:')===0)return swgFermees(d,{k:P.slice(2),monde:m});
  var L=swgFermees(d,{monde:m});
  if(P==='tout')return L;
  var r2=function(v){return Math.round(v*100)/100};
  return L.filter(function(x){return x.comptes.some(function(k){return swkPhase(A[k])===P})}).map(function(x){
    var y=Object.assign({},x), pc=x.parC.filter(function(c){return swkPhase(A[c.k])===P});
    y.parC=pc;y.comptes=pc.map(function(c){return c.k});
    y.net=r2(pc.reduce(function(s,c){return s+c.net},0));y.brut=r2(pc.reduce(function(s,c){return s+c.brut},0));y.frais=r2(pc.reduce(function(s,c){return s+c.frais},0));
    return y;
  });
}
/* Toutes les positions de la portée (ouvertes et clôturées), avec leur durée : de (l'entrée), a (la clôture, ou aujourd'hui
   pour une ouverte), et le net de la portée pour une clôturée. */
function swkPos(d,F){
  var P=swkPortee(d), A=d.accounts||{}, auj=swAuj(), X={}, out=[], dmo=swkDemo();
  (F||swkFermees(d)).forEach(function(x){X[x.id]=x});
  swS(d).positions.forEach(function(p){
    if(!p)return;
    var de=String(p.date||'').slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(de))return;
    var ex=(p.comptes||[]).filter(function(k){return !!A[k]});
    // Le monde lu : les seuls comptes de ce monde ; une position de l'autre monde (tous ses comptes) ne se montre pas, une
    // position hors compte Minotor est du réel.
    var ks=ex.filter(function(k){return swkDuMonde(A[k])}), sel=ks;
    if(ex.length?!ks.length:dmo)return;
    if(P.indexOf('c:')===0){if(ks.indexOf(P.slice(2))<0)return;sel=[P.slice(2)]}
    else if(P!=='tout'){sel=ks.filter(function(k){return swkPhase(A[k])===P});if(!sel.length)return}
    var fe=p.ferme?String(p.ferme.date||'').slice(0,10):'';
    if(p.ferme&&!/^\d{4}-\d{2}-\d{2}$/.test(fe))return;
    var x=fe?X[String(p.id||'')]:null;if(fe&&!x)return;
    var I=swInst(p), a=fe||auj;
    out.push({id:String(p.id||''),p:p,de:de,a:a<de?de:a,ouv:!fe,x:x,net:x?x.net:null,R:x?x.R:null,court:I.court,nom:I.nom,
      sens:p.sens==='short'?'short':'long',qty:+p.qty||1,comptes:sel,hors:!ks.length});
  });
  return out;
}
// L'argent du swing dans la portée : les lignes du swing (jdFiltreLignes), puis la portée comme en mode Scalping.
function swkArgentFiltre(d){
  // En démo, aucune ligne : un compte démo n'a pas d'argent.
  if(swkDemo())return function(){return false};
  var f=jdFiltreLignes('swing',d), A=d.accounts||{}, P=swkPortee(d);
  if(P==='tout')return f;
  var nomDe=function(c){return A[c]?String(typeof nomCompte==='function'?nomCompte(A[c]):c).trim().toLowerCase():''};
  var cpt=function(r){return String(r.account||'').trim().toLowerCase()};
  if(P.indexOf('c:')===0){var n=nomDe(P.slice(2)),k=P.slice(2).toLowerCase();return function(r){var x=cpt(r);return !!x&&(x===n||x===k)&&f(r)}}
  var ph={};Object.keys(A).forEach(function(c){if(!A[c])return;var v=swkPhase(A[c]);ph[c.toLowerCase()]=v;ph[nomDe(c)]=v});
  return function(r){var x=cpt(r);return !!x&&ph[x]===P&&f(r)};
}
function swkArgentAvant(de,d){
  d=d||ensureAccountingShape(getUserData()||{});var f=swkArgentFiltre(d), o={pay:0,dep:0,net:0};
  (d.accounting.payouts||[]).forEach(function(r){var iso=String(r.date||'').slice(0,10);if(iso&&iso<de&&f(r))o.pay+=Number(r.amount)||0});
  (d.accounting.expenses||[]).forEach(function(r){var iso=String(r.date||'').slice(0,10);if(iso&&iso<de&&f(r))o.dep+=Number(r.price)||0});
  o.net=o.pay-o.dep;return o;
}
/* Ce que porte chaque jour de [de, a] : net, nombre, R des positions clôturées, positions ouvertes ce jour-là, argent du swing,
   jalons des comptes du swing. */
function swkJours(de,a,d){
  d=d||ensureRiskShape(ensureAccountingShape(getUserData()||{}));
  var A=d.accounts||{}, J={}, F=swkFermees(d), P=swkPos(d,F);
  var jr=function(iso){return J[iso]||(J[iso]={iso:iso,net:0,n:0,R:0,nR:0,g:0,p:0,L:[],ent:[],pay:0,payL:[],dep:0,depL:[],val:[],cra:[]})};
  var dans=function(iso){return !!iso&&iso>=de&&iso<=a};
  F.forEach(function(x){if(!dans(x.iso))return;var o=jr(x.iso);o.net+=x.net;o.n++;if(swNum(x.R)){o.R+=x.R;o.nR++}if(x.net>0)o.g++;else if(x.net<0)o.p++;o.L.push(x)});
  Object.keys(J).forEach(function(k){J[k].net=Math.round(J[k].net*100)/100});
  P.forEach(function(x){if(dans(x.de))jr(x.de).ent.push(x)});
  var nomDe=function(c){return A[c]?(typeof nomCompte==='function'?nomCompte(A[c]):c):c};
  var qui=function(r){var c=String(r.account||'').trim();return c?(A[c]?nomDe(c):c):(r.propfirm||'—')};
  var f=swkArgentFiltre(d);
  (d.accounting.payouts||[]).forEach(function(r){var iso=String(r.date||'').slice(0,10);if(!dans(iso)||!f(r))return;var o=jr(iso),v=Number(r.amount)||0;o.pay+=v;o.payL.push({q:qui(r),f:r.propfirm||'',v:v})});
  (d.accounting.expenses||[]).forEach(function(r){var iso=String(r.date||'').slice(0,10);if(!dans(iso)||!f(r))return;var o=jr(iso),v=Number(r.price)||0;o.dep+=v;o.depL.push({q:qui(r),f:r.propfirm||'',v:v,c:r.comment||''})});
  // Les jalons des comptes du swing (et des deux modes) du monde lu, dans la portée.
  var po=typeof swcPortes==='function'?swcPortes(d):undefined, Po=swkPortee(d);
  var ok=typeof milestoneOK==='function'?milestoneOK:function(){return true};
  Object.keys(A).forEach(function(k){
    var ac=A[k];if(!ac||!swkDuMonde(ac)||!jdCompteDuMode(k,'swing',d,po))return;
    if(Po.indexOf('c:')===0?Po.slice(2)!==k:Po!=='tout'&&swkPhase(ac)!==Po)return;
    var pa=String(ac.passedAt||'').slice(0,10), cr=String(ac.blownAt||'').slice(0,10);
    if(dans(pa)&&ok(ac.passedAt))jr(pa).val.push({cle:k,nom:nomDe(k)});
    if(dans(cr)&&ok(ac.blownAt))jr(cr).cra.push({cle:k,nom:nomDe(k)});
  });
  return {J:J,d:d,F:F,P:P};
}
// Ce qui attendait le marché (swEvenements), jour par jour.
function swkEvenements(de,a){
  var G={};
  try{(swEvenements(de,a,{indices:true,cl:swTrade('CL'),gc:swTrade('GC')})||[]).forEach(function(e){(G[e.iso]||(G[e.iso]=[])).push(e)})}catch(_){}
  return G;
}
var SWK_EV_COURT=[[/^Décision de la Fed|^Conférence de la Fed|^Discours du président/i,'Fed'],[/^Minutes de la Fed/i,'Minutes'],[/^CPI/i,'CPI'],[/^PPI/i,'PPI'],[/^PCE/i,'PCE'],
  [/^Inscriptions au chômage/i,'Chômage'],[/^Ventes au détail/i,'Ventes'],[/^ISM/i,'ISM'],[/^Confiance/i,'Michigan'],[/^Biens durables/i,'Biens dur.'],[/^Salaires/i,'Salaires'],
  [/^Rollover/i,'Rollover'],[/^Échéance/i,'Échéance'],[/^Fin de mois/i,'Fin de mois'],[/^Demi-séance/i,'½ séance'],[/^4 sorcières/i,'Sorcières'],[/^1er avis/i,'1er avis'],[/^Fin CL/i,'Fin CL']];
function swkEvCourt(e){
  var s=String(e&&e.lib||'').replace(/\s+\+\d+$/,'');
  for(var i=0;i<SWK_EV_COURT.length;i++)if(SWK_EV_COURT[i][0].test(s))return SWK_EV_COURT[i][1];
  return s.length>10?s.slice(0,9)+'…':s;
}
function swkEvTip(e){return String(e.det||e.lib||'')}
// Le plan d'une semaine (le lundi, ou un jour de la semaine) : posé s'il a son feu.
function swkPlanSem(d,iso){var pl=swS(d).plans[swCleSem(iso)];return pl&&pl.feu&&SW_FEUX[pl.feu]?pl:null}
function swkFeuHTML(feu){return '<span class="sw-feu3 swk-feu" aria-hidden="true">'+['rouge','ambre','vert'].map(function(c){return '<i class="l-'+c+(feu===c?' on':'')+'"></i>'}).join('')+'</span>'}
function swkPlanTip(pl){return 'Plan de la semaine posé'+(pl.jour?' le '+swJourL(pl.jour):'')+(pl.posee?' à '+pl.posee:'')+' · '+SW_FEUX[pl.feu].l+' · '+SW_FEUX[pl.feu].t.toLowerCase()+(swNum(pl.s)?' · '+swkDec(pl.s)+' / 10':'')}
// La bulle d'une position (ses traits, ses lignes).
function swkTipPos(x){
  var t=x.court+' '+(x.sens==='short'?'short':'long')+' ×'+x.qty+' · '+swkDateC(x.de);
  if(x.ouv)return t+' → aujourd’hui · encore ouverte'+(x.comptes.length>1?' · '+x.comptes.length+' comptes':'');
  return t+' → '+swkDateC(x.a)+' · '+swUsd(x.net,true)+(swNum(x.R)?' · '+swcR(x.R):'')+(x.comptes.length>1?' · '+x.comptes.length+' comptes':'');
}
// Les week-ends d'un mois (les samedis passés, jusqu'à aujourd'hui) : combien ont été passés avec au moins une position, et
// combien de positions y ont été gardées.
function swkWeMois(k,P){
  var auj=swAuj(), y=+k.slice(0,4), m=+k.slice(5,7), nb=new Date(y,m,0).getDate(), w=0, e=0, n=0;
  for(var j=1;j<=nb;j++){
    var s=k+'-'+(j<10?'0':'')+j;if(swWd(s)!==6||s>auj)continue;
    w++;var c=P.filter(function(x){return x.de<s&&(x.ouv?s<=auj:s<x.a)}).length;
    if(c){e++;n+=c}
  }
  return {w:w,e:e,n:n};
}

/* ══════════ 2. La page ══════════ */
function swkRendre(){
  var host=document.getElementById('kal');
  if(!host){
    var v=document.getElementById('view-calendar');if(!v)return;
    v.innerHTML='<div class="container"><div class="kal" id="kal" data-casse="non"></div></div>';
    host=document.getElementById('kal');
  }
  var d=ensureRiskShape(ensureAccountingShape(getUserData()||{})), A=d.accounts||{};
  if(SWK.portee.indexOf('c:')===0&&!A[SWK.portee.slice(2)])SWK.portee='tout';
  if(SWK.porteeD.indexOf('c:')===0&&!A[SWK.porteeD.slice(2)])SWK.porteeD='tout';
  swkSources();
  var k=calKey(), arg=swkArg(), an=KAL.vue==='annee', dmo=swkDemo();
  host.classList.add('swk');
  var tete='<header class="kal-tete"><div><div class="kal-sur">Swing</div><h1>Calendrier</h1>'
    +'<p>'+(arg?(an?'L’année '+k.slice(0,4)+' en argent réel, celui de tes comptes en swing':'L’argent réel de tes comptes en swing, jour par jour : les payouts reçus, les dépenses, ta rentabilité')
      :dmo?(an?'L’année '+k.slice(0,4)+' de tes comptes démo, position par position':'Tes positions en démo jour par jour : ce que tu as clôturé, ce qui a couru, et ce qui attendait le marché')
      :an?'L’année '+k.slice(0,4)+', position par position':'Tes positions jour par jour : ce que tu as clôturé, ce qui a couru, et ce qui attendait le marché')+'</p></div>'
    +'<div class="kal-nav">'
      +'<button type="button" class="kal-rond" onclick="kalDecaler(-1)" aria-label="Précédent" data-tip="'+(an?'Année précédente':'Mois précédent')+'">'+kalIco('g')+'</button>'
      +'<b class="kal-per">'+swE(an?k.slice(0,4):monthLabel(k))+'</b>'
      +'<button type="button" class="kal-rond" onclick="kalDecaler(1)" aria-label="Suivant" data-tip="'+(an?'Année suivante':'Mois suivant')+'">'+kalIco('d')+'</button>'
      +'<button type="button" class="kal-auj'+(k===todayISO().slice(0,7)?' on':'')+'" onclick="resetCal()">Aujourd\'hui</button>'
      +(!an?'<button type="button" class="kal-auj kal-relief-b'+(KAL.relief?' on':'')+'" aria-pressed="'+KAL.relief+'" onclick="kalRelief()" data-tip="Le mois en relief : chaque jour monte en tour selon '+(arg?'son argent réel':'le net de ses positions')+'">Relief 3D</button>':'')
      +'<div class="kal-seg" role="group" aria-label="Vue"><button type="button" class="'+(!an?'on':'')+'" onclick="kalVue(\'mois\')">Mois</button><button type="button" class="'+(an?'on':'')+'" onclick="kalVue(\'annee\')">Année</button></div>'
    +'</div></header>';
  // En démo : tous tes comptes démo ou l'un d'eux (pas de phase), ni la mesure « Argent réel » ni la couche Argent.
  var portees=dmo?[['tout','Tous les comptes démo']]:[['tout','Tous les comptes'],['challenge','Challenges'],['funded','Financés'],['live','Live']];
  var Po=swkPortee(d), seul=Po.indexOf('c:')===0?A[Po.slice(2)]:null;
  var choix='<button type="button" class="kal-cpt-b'+(seul?' on':'')+'" onclick="kalCompteMenu(event)" aria-haspopup="listbox">'
    +(seul?(fLogo(seul.propFirm,'sm')||'')+'<span>'+swE(nomCompte(seul))+'</span>':'<span>Un compte</span>')
    +'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>';
  var couches=[['pos','Positions',swkIcoPos()],['argent','Argent',kalIco('usd')],['jalons','Jalons',kalIco('trophee')],['risk','Discipline',kalIco('bouclier')],['macro','Annonces',kalIco('flamme')],['notes','Notes',kalIco('note')]].filter(function(c){return !(dmo&&c[0]==='argent')});
  var mes=[['pl','Positions','Le net de tes positions clôturées, jour par jour'],['argent','Argent réel','Les payouts reçus moins les dépenses de tes comptes en swing, jour par jour, et ta rentabilité depuis le début']];
  // Le sélecteur « Réel · Démo » (seulement pour qui a un compte démo), devant la mesure.
  var seg=typeof jdMondeSegHTML==='function'?jdMondeSegHTML('kal',{cls:'kal-monde'}):'';
  var barre='<div class="kal-barre"><div class="kal-bg">'+seg+(dmo?'':'<div class="kal-seg kal-mes" role="radiogroup" aria-label="Ce que montre le calendrier" onkeydown="kalMesureClavier(event)">'+mes.map(function(m){var on=SWK.mesure===m[0];
      return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" onclick="kalMesure(\''+m[0]+'\')" data-tip="'+m[2]+'">'+m[1]+'</button>'}).join('')+'</div>')
    +'<div class="kal-portee">'+portees.map(function(p){return '<button type="button" class="'+(Po===p[0]?'on':'')+'" onclick="kalPortee(\''+p[0]+'\')">'+p[1]+'</button>'}).join('')+choix+'</div></div>'
    +'<div class="kal-couches" role="group" aria-label="Ce que montrent les cases">'+couches.map(function(c){
      return '<button type="button" class="'+(SWK.couches[c[0]]?'on':'')+'" aria-pressed="'+!!SWK.couches[c[0]]+'" onclick="kalCouche(\''+c[0]+'\')">'+c[2]+c[1]+'</button>'}).join('')+'</div></div>';
  var cle='sw'+KAL.vue+k+SWK.mesure+(dmo?'d':''), anime=!!window.kalEntree||KAL._cle!==cle, dir=window.kalDir||0;
  window.kalEntree=0;KAL._cle=cle;setTimeout(function(){window.kalDir=0},0);
  host.innerHTML=tete+barre+(an?swkAnneeHTML(k.slice(0,4),d):swkMoisHTML(k,d));
  kalAnimer(host,anime,dir);
  swkLier(host);
  if(KAL.sel)kalPanneau(KAL.sel,true);
}
// Les sources de swEvenements (l'agenda, la Fed, les résultats) : chargées une fois, gardées par le cockpit.
function swkSources(){try{if(typeof swCharger==='function'){swCharger('agenda');swCharger('fed');swCharger('res')}}catch(_){}}

/* Le pupitre du mois (mesure « Positions ») : le net, la courbe du cumul, les barres des jours ; les positions clôturées
   (l'anneau gagnantes, à l'équilibre, perdantes), la meilleure et la pire, le R du mois, la tenue moyenne, les week-ends
   exposés ; l'argent réel du swing si sa couche est allumée. */
function swkHeroHTML(k,J,P){
  var jm=Object.keys(J).filter(function(i){return i.slice(0,7)===k&&J[i].n>0}).sort().map(function(i){return J[i]});
  var L=[];jm.forEach(function(o){L=L.concat(o.L)});
  var B=swgBilan(L), net=B.net, n=B.n, ton=net>0?'pos':net<0?'neg':n?'eq':'vide';
  var best=B.meilleure, pire=B.pire, mxp=Math.max(1,best?Math.abs(best.net):0,pire?Math.abs(pire.net):0), T={v:'pos',r:'neg',z:'neu'};
  var cB=best&&best.net>0?'v':best&&best.net<0?'r':'z', cP=pire&&pire.net<0?'r':pire&&pire.net>0?'v':'z';
  var bp=function(x,c){return '<button type="button" class="'+c+'" '+(x?'data-p="'+swE(x.id)+'" data-j="'+x.iso+'" onclick="swkViser(this.dataset.p,this.dataset.j)" data-tip="'+swE(x.nom+' '+(x.sens==='short'?'short':'long')+' · clôturée le '+swkDateC(x.iso)+(swNum(x.R)?' · '+swcR(x.R):''))+'"':'disabled')+'><b>'+(x?kalM(x.net):'—')+'</b><small>'+(x?swE(x.nom):'')+'</small>'+kalPg(x?Math.abs(x.net)/mxp:0,T[c],'kal-bp-pg')+'</button>'};
  var anneau=typeof apAnneau==='function'?apAnneau(n?[{v:B.nG,t:'pos'},{v:B.nN,t:'ora'},{v:B.nP,t:'neg'}]:0,{ep:16,cls:'kal-an',anim:false}):'';
  var nu=L.map(function(x){return x.nuits}).filter(swNum), long=nu.length?Math.max.apply(null,nu):null;
  var we=swkWeMois(k,P), pay=0, dep=0;Object.keys(J).forEach(function(i){if(i.slice(0,7)===k){pay+=J[i].pay;dep+=J[i].dep}});
  // En démo, pas d'argent réel (la couche Argent se cache) ; la pastille « Démo » le dit.
  var dmo=swkDemo(), cArg=SWK.couches.argent&&!dmo;
  var kn=5+(cArg?1:0);
  return '<section class="kal-kpis kal-hero kal-salle swk-salle '+ton+'" style="--kn:'+kn+'">'
    +'<div data-carre class="kal-k vedette '+ton+'">'
      +'<span class="kal-s-mot" aria-hidden="true">'+swE(monthLabel(k).split(' ')[0])+'</span>'
      +'<div class="kal-v-t"><span>Positions · '+swE(monthLabel(k))+(dmo&&typeof kalDemoPil==='function'?kalDemoPil():'')+'</span><b class="kal-nb" data-v="'+net+'">'+kalM(net)+'</b>'
        +'<em>'+(n?cpPlur(n,'position clôturée','positions clôturées')+' · moy. '+kalM(net/n)+' par position':'Aucune position clôturée ce mois-ci')+'</em></div>'
      +'<div class="kal-v-z">'+kalCourbeHTML(k,J,SWK_M)+(jm.length?kalCodeHTML(k,J,SWK_M):'')+'</div>'
    +'</div>'
    +'<div data-carre class="kal-k kal-i-an swk-i-pos"><span>Positions clôturées</span><div class="kal-k-a">'+anneau+'<b>'+(n?Math.round(B.reussite*100)+'<small>%</small>':'—')+'</b></div>'
      +'<em><i class="'+(B.nG?'v':'')+'">'+cpPlur(B.nG,'gagnante')+'</i> · <i class="'+(B.nP?'r':'')+'">'+cpPlur(B.nP,'perdante')+'</i>'+(B.nN?' · '+B.nN+' à l’équilibre':'')+'</em></div>'
    +'<div data-carre class="kal-k kal-i-bp swk-i-bp"><span>Meilleure · pire position</span><div class="kal-bp">'+bp(best,cB)+bp(pire,cP)+'</div></div>'
    +'<div data-carre class="kal-k swk-i-r"><span>R du mois</span><b class="'+(B.nR?(B.Rtot>0?'v':B.Rtot<0?'r':'eq'):'')+'">'+(B.nR?swcR(B.Rtot):'—')+'</b>'
      +'<em>'+(B.esp!=null?'espérance '+swcR(B.esp)+' par position':'aucune position mesurée en R')+'</em></div>'
    +'<div data-carre class="kal-k swk-i-t"><span>Tenue moyenne</span><b>'+(B.nuits!=null?swkDec(B.nuits)+'<small>'+(B.nuits>=2?'nuits':'nuit')+'</small>':'—')+'</b>'
      +'<em>'+(long!=null?'la plus longue : '+swkNuits(long):'de l’entrée à la sortie')+'</em></div>'
    +'<div data-carre class="kal-k swk-i-we"><span>Week-ends exposés</span><b>'+we.e+'<small>/ '+we.w+'</small></b>'
      +'<em>'+(we.n?cpPlur(we.n,'position gardée','positions gardées')+' un week-end':'aucune position gardée un week-end')+'</em></div>'
    +(cArg?'<div data-carre class="kal-k kal-i-ar"><span>Argent réel</span><b class="kal-nb '+(pay-dep>0?'v':pay-dep<0?'r':pay||dep?'eq':'')+'" data-v="'+(pay-dep)+'">'+kalM(pay-dep)+'</b>'
      +'<span class="kal-ar" aria-hidden="true">'+(pay?'<i class="p" style="flex-grow:'+pay+'"></i>':'')+(dep?'<i class="d" style="flex-grow:'+dep+'"></i>':'')+'</span><em>'+kalM(pay).replace('+','')+' reçus · '+kalM(dep).replace('+','')+' dépensés</em></div>':'')
    +'</section>';
}
/* Le pupitre de l'argent réel du swing : le même que celui du mode Scalping (kalArgentHeroHTML), sur les seules lignes du
   swing ; la courbe part de ta rentabilité d'avant le mois. */
function swkArgentHeroHTML(k,J,d){
  var jm=Object.keys(J).filter(function(i){return i.slice(0,7)===k&&KAL_AR.t(J[i])}).sort().map(function(i){return J[i]});
  var pay=0,dep=0,nP=0,nD=0;jm.forEach(function(o){pay+=o.pay;dep+=o.dep;nP+=o.payL.filter(function(x){return x.v}).length;nD+=o.depL.filter(function(x){return x.v}).length});
  var net=pay-dep, av=swkArgentAvant(k+'-01',d), tp=av.pay+pay, td=av.dep+dep, tn=tp-td;
  var vv=function(o){return o.pay-o.dep};
  var best=jm.reduce(function(b,o){return !b||vv(o)>vv(b)?o:b},null), pire=jm.reduce(function(b,o){return !b||vv(o)<vv(b)?o:b},null);
  var mxj=Math.max(1,best?Math.abs(vv(best)):0,pire?Math.abs(vv(pire)):0);
  var cB=best&&vv(best)>0?'v':best&&vv(best)<0?'r':'z', cP=pire&&vv(pire)<0?'r':pire&&vv(pire)>0?'v':'z', T={v:'pos',r:'neg',z:'neu'};
  var ton=net>0?'pos':net<0?'neg':jm.length?'eq':'vide', tonT=tn>0?'v':tn<0?'r':tp||td?'eq':'';
  var fin=k+'-'+String(new Date(+k.slice(0,4),+k.slice(5,7),0).getDate()).padStart(2,'0'), jusqu=fin<todayISO()?'fin '+swE(monthLabel(k).split(' ')[0].toLowerCase()):'aujourd’hui';
  var bp=function(o,c){return '<button type="button" class="'+c+'" '+(o?'onclick="kalPanneau(\''+o.iso+'\')"':'disabled')+'><b>'+(o?kalM(vv(o)):'—')+'</b><small>'+(o?'le '+new Date(o.iso+'T00:00:00').getDate():'')+'</small>'+kalPg(o?Math.abs(vv(o))/mxj:0,T[c],'kal-bp-pg')+'</button>'};
  return '<section class="kal-kpis kal-hero kal-salle kal-arg swk-salle '+ton+'" style="--kn:4">'
    +'<div data-carre class="kal-k vedette '+ton+'">'
      +'<span class="kal-s-mot" aria-hidden="true">'+swE(monthLabel(k).split(' ')[0])+'</span>'
      +'<div class="kal-v-t"><span>Argent réel · '+swE(monthLabel(k))+'</span><b class="kal-nb" data-v="'+net+'">'+kalM(net)+'</b>'
        +'<em>'+(jm.length?kalM(pay).replace('+','')+' reçus · '+kalM(dep).replace('+','')+' dépensés':'Aucun payout ni dépense ce mois-ci')+' · tes comptes en swing</em></div>'
      +'<div class="kal-v-z">'+kalCourbeHTML(k,J,KAL_AR,av.net)+(jm.length?kalCodeHTML(k,J,KAL_AR):'')+'</div>'
    +'</div>'
    +'<div data-carre class="kal-k kal-i-rt"><span>Ta rentabilité</span><b class="kal-nb '+tonT+'" data-v="'+tn+'">'+kalM(tn)+'</b>'
      +kalPg(td?Math.min(1,tp/td):tp?1:0,tn>=0&&(tp||td)?'pos':'neu','kal-rt-pg')
      +'<em>'+(td?'pour 1 $ dépensé : '+kalM(tp/td).replace('+','')+' reçus':tp?'aucune dépense':'rien encore')+' · depuis le début, jusqu’à '+jusqu+'</em></div>'
    +'<div data-carre class="kal-k kal-i-pa"><span>Payouts reçus</span><b class="kal-nb '+(pay?'v':'')+'" data-v="'+pay+'">'+kalM(pay).replace('+','')+'</b><em>'+(nP?cpPlur(nP,'payout')+' ce mois-ci':'aucun ce mois-ci')+'</em></div>'
    +'<div data-carre class="kal-k kal-i-de"><span>Dépenses</span><b class="kal-nb '+(dep?'r':'')+'" data-v="'+(-dep)+'">'+kalM(-dep)+'</b><em>'+(nD?cpPlur(nD,'dépense')+' ce mois-ci':'aucune ce mois-ci')+'</em></div>'
    +'<div data-carre class="kal-k kal-i-bp"><span>Meilleur · pire jour</span><div class="kal-bp">'+bp(best,cB)+bp(pire,cP)+'</div></div>'
    +'</section>';
}
// « 2 clôturées · +1,8 R » ; en argent réel, « payout · 2 dépenses ».
function swkSous(o){return cpPlur(o.n,'clôturée')+(o.nR?' · '+swcR(o.R):'')}
function swkSousA(o){var a=[];if(o.pay)a.push(o.payL.length>1?o.payL.length+' payouts':'payout');if(o.dep)a.push(o.depL.length>1?o.depL.length+' dépenses':'dépense');return a.join(' · ')}
// Les annonces d'un jour, en pastilles grises (deux au plus, puis « +N ») ; leur détail dans la bulle.
function swkMacHTML(ev,grand){
  // Deux pastilles quand elles tiennent dans la case (une dizaine de lettres en tout), sinon une et « +N ».
  var vis=grand?ev:ev.slice(0,1);
  if(!grand&&ev.length>1&&swkEvCourt(ev[0]).length+swkEvCourt(ev[1]).length<=(ev.length>2?6:10))vis.push(ev[1]);
  var reste=ev.length-vis.length;
  return '<span class="kal-mac'+(grand?' grand':'')+'" data-lx="non">'+vis.map(function(e){return '<em class="swk-ev t-'+e.t+'" data-tip="'+swE(swkEvTip(e))+'">'+swE(swkEvCourt(e))+'</em>'}).join('')
    +(reste>0?'<em class="swk-ev plus" data-tip="'+swE(ev.slice(vis.length).map(swkEvTip).join(' ; '))+'">+'+reste+'</em>':'')+'</span>';
}
/* Les positions en traits, sous une semaine (lundi wk) : une capsule par position, de son entrée à sa sortie (aujourd'hui
   pour une ouverte), coupée aux bords de la semaine ; trois couloirs au plus, « +N » au-delà. */
function swkTraitsHTML(wk,P,auj){
  var fin=swPlus(wk,6), S=[];
  P.forEach(function(x){
    if(x.de>fin||x.a<wk)return;
    var s=x.de<wk?wk:x.de, e=x.a>fin?fin:x.a;
    S.push({x:x,c0:swEcart(wk,s),c1:swEcart(wk,e),deb:s===x.de,fin:e===x.a});
  });
  if(!S.length)return '';
  S.sort(function(u,v){return u.c0-v.c0||(v.c1-v.c0)-(u.c1-u.c0)||u.x.id.localeCompare(v.x.id)});
  var lanes=[], cache=[];
  S.forEach(function(sg){
    var l=-1;for(var i=0;i<lanes.length;i++)if(lanes[i]<sg.c0){l=i;break}
    if(l<0){if(lanes.length<3){lanes.push(-1);l=lanes.length-1}else{cache.push(sg);return}}
    lanes[l]=sg.c1;sg.l=l;
  });
  var h=S.filter(function(sg){return sg.l!=null}).map(function(sg){
    var x=sg.x, c=x.ouv?'ouv':x.net>0?'pos':x.net<0?'neg':'nul';
    return '<i class="'+c+(sg.deb?' deb':'')+(sg.fin?' fin':'')+'" data-p="'+swE(x.id)+'" data-j="'+(x.ouv?auj:x.a)+'" data-tip="'+swE(swkTipPos(x))+'" style="grid-column:'+(sg.c0+1)+' / '+(sg.c1+2)+';grid-row:'+(sg.l+1)+'"></i>';
  }).join('');
  if(cache.length)h+='<span class="swk-tr-n" style="grid-row:'+(lanes.length+1)+' / span 2" data-tip="'+swE(cache.map(function(sg){return swkTipPos(sg.x)}).join(' ; '))+'">+'+cache.length+'</span>';
  return '<div class="swk-tr" aria-hidden="true">'+h+'</div>';
}
// Le repère de la semaine : le plan posé (une coche grise ; son feu dans la bulle).
function swkPlanMarque(pl){return pl?'<i class="swk-plan" data-tip="'+swE(swkPlanTip(pl))+'">'+swSF('checkmark_seal')+'</i>':''}
function swkMoisHTML(k,d){
  var arg=swkArg(), M=arg?KAL_AR:SWK_M, relief=KAL.relief;
  var y=+k.slice(0,4), m=+k.slice(5,7), first=new Date(y,m-1,1), last=new Date(y,m,0);
  var start=new Date(first);start.setDate(start.getDate()-((first.getDay()+6)%7));
  var fin=new Date(last);fin.setDate(fin.getDate()+(6-((last.getDay()+6)%7)));
  var de=isoDay(start), a=isoDay(fin), auj=todayISO();
  var R=swkJours(de,a,d), J=R.J;
  var dansMois=function(iso){return iso.slice(0,7)===k};
  var kpis=arg?swkArgentHeroHTML(k,J,d):swkHeroHTML(k,J,R.P);
  var vals=Object.keys(J).filter(function(i){return M.t(J[i])}).map(function(i){return Math.abs(M.v(J[i]))});
  var mx=Math.max.apply(null,[1].concat(vals));
  var E=SWK.couches.macro?swkEvenements(de,a):{}, Pt=SWK.couches.pos?R.P:[];
  var h='<div class="kal-tete-g"><span>Lun</span><span>Mar</span><span>Mer</span><span>Jeu</span><span>Ven</span><span>Sam</span><span>Dim</span><span class="sem">Semaine</span></div>';
  var c=new Date(start), ligne=0;
  while(c<=fin){
    var cases='', sp=0, sn=0, sP=0, sR=0, nR=0, wk=isoDay(c), bs=[];
    for(var i=0;i<7;i++){
      var iso=isoDay(c), o=J[iso]||null, hors=!dansMois(iso);
      var t=M.t(o), v=t?M.v(o):0, it=t?Math.min(1,Math.abs(v)/mx):0;
      if(t&&!hors){sp+=v;sn++;if(!arg){sP+=o.n;sR+=o.R;nR+=o.nR}}
      bs.push(t&&!hors?'<u class="'+(v>0?'p':v<0?'n':'z')+'" style="--h:'+Math.max(14,it*100).toFixed(0)+'%"></u>':'<u></u>');
      var risk=SWK.couches.risk?kalRisk(d,iso):'', note=SWK.couches.notes?kalNote(d,iso):null, ev=E[iso]||[];
      var ent=SWK.couches.pos&&o&&o.ent.length?o.ent:[];
      var ic='';
      if(o&&SWK.couches.argent&&o.pay)ic+='<i class="kal-pay" data-tip="Payout '+swE(kalM(o.pay))+'">'+kalSF('money_dollar_circle','usd')+'<b>'+kalM(o.pay,true).replace('+','')+'</b></i>';
      if(o&&SWK.couches.argent&&o.dep)ic+='<i class="kal-dep" data-tip="Dépenses '+swE(kalM(-o.dep))+'"><b>−'+kalM(o.dep,true).replace('+','')+'</b></i>';
      if(o&&SWK.couches.jalons&&o.val.length)ic+='<i class="kal-val" data-tip="'+swE(o.val.map(function(x){return x.nom}).join(', '))+' validé'+(o.val.length>1?'s':'')+'">'+kalSF('checkmark','ok')+'<b>'+(o.val.length>1?o.val.length+' validés':'Validé')+'</b></i>';
      if(o&&SWK.couches.jalons&&o.cra.length)ic+='<i class="kal-cra" data-tip="'+swE(o.cra.map(function(x){return x.nom}).join(', '))+' cramé'+(o.cra.length>1?'s':'')+'">'+kalSF('xmark','x')+'<b>'+(o.cra.length>1?o.cra.length+' cramés':'Cramé')+'</b></i>';
      if(note&&(note.txt||note.tag)){var tg=note.tag?(KAL_TAGS.find(function(z){return z[0]===note.tag})||['',''])[1]:'';
        ic+='<i class="kal-not" data-tip="'+swE((tg?tg+(note.txt?' — ':''):'')+String(note.txt||'').slice(0,80))+'">'+kalSF('doc_text','note')+(tg?'<em>'+swE(tg)+'</em>':'')+'</i>'}
      // Ce que dit la case à un lecteur d'écran : le net, les clôtures, les positions ouvertes ce jour-là.
      var lab=new Date(iso+'T00:00:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
      if(t)lab+=' : '+kalM(v)+(arg?' d’argent réel':' sur '+cpPlur(o.n,'position clôturée','positions clôturées'));
      if(ent.length)lab+=(t?', ':' : ')+cpPlur(ent.length,'position ouverte','positions ouvertes')+' ('+ent.map(function(x){return x.court+' '+(x.sens==='short'?'short':'long')}).join(', ')+')';
      cases+='<button type="button" class="kal-j'+(hors?' hors':'')+(iso===auj?' auj':'')+(t?(v>0?' pos':v<0?' neg':' eq'):'')+(KAL.sel===iso?' sel':'')+(note&&note.tag?' t-'+note.tag:'')+'" data-iso="'+iso+'" style="--w:'+(ligne+i)+';--c:'+i+';--r:'+ligne+'" onclick="kalPanneau(\''+iso+'\')" aria-label="'+swE(lab)+'">'
        +'<span class="kal-j-h"><span class="kal-j-n">'+c.getDate()+'</span>'
          +(risk?kalRiskHTML(risk,'Discipline : '+kalRiskLib(risk)):'')
          +(ev.length?swkMacHTML(ev):'')+'</span>'
        +(t?'<b class="kal-j-pl kal-nb" data-c="1" data-v="'+v+'">'+kalM(v,true)+'</b><span class="kal-j-s">'+(arg?swkSousA(o):swkSous(o))+'</span>':'')
        +(ent.length?'<span class="swk-ent" aria-hidden="true">'+ent.slice(0,2).map(function(x){return '<i>'+(x.sens==='short'?'▼':'▲')+' '+swE(x.court)+'</i>'}).join('')+(ent.length>2?'<i>+'+(ent.length-2)+'</i>':'')+'</span>':'')
        +(ic?'<span class="kal-j-ic">'+ic+'</span>':'')
        +(relief&&t&&!hors?'<span class="kal-tour '+(v>=0?'up':'down')+'" style="--h:'+Math.round(8+it*96)+'px;--k:'+(ligne*7+i)+'" aria-hidden="true"><i class="h"></i><i class="f"></i><i class="c"></i><i class="o"></i></span>':'')
        +'</button>';
      c.setDate(c.getDate()+1);
    }
    var tr=Pt.length?swkTraitsHTML(wk,Pt,auj):'', pl=swkPlanSem(d,wk);
    h+='<div class="kal-ligne'+(tr?' swk-a-tr':'')+'" style="--l:'+(ligne++)+'">'+cases+tr
      +'<button type="button" class="kal-sem'+(sn?(sp>0?' pos':sp<0?' neg':' eq'):'')+'" onclick="jumpWeek(\''+wk+'\')" data-tip="Voir les objectifs de cette semaine">'
        +'<span>S'+isoWeekNo(wk)+swkPlanMarque(pl)+'</span><b>'+(sn?kalM(sp,true):'—')+'</b><i class="kal-sem-b" aria-hidden="true">'+bs.join('')+'</i>'
        +'<em>'+(sn?(arg?sn+' j':cpPlur(sP,'clôturée')+(nR?' · '+swcR(sR):'')):'')+'</em></button></div>';
  }
  return kpis+'<div class="kal-scene'+(relief?' relief':'')+'"><section class="kal-grille">'+h+'</section></div>'
    +(arg?'<p class="kal-leg"><span><b class="v">+$</b>plus de payouts que de dépenses</span><span><b class="r">−$</b>plus de dépenses</span><span><b class="o">$0</b>à l’équilibre</span>'
        +'<span>Seulement l’argent de tes comptes en swing (et les lignes notées Swing)</span>'
      :'<p class="kal-leg"><span><b class="v">+$</b>positions clôturées en gain</span><span><b class="r">−$</b>en perte</span><span><b class="o">$0</b>à l’équilibre</span>'
        +'<span><i class="swk-leg-t" aria-hidden="true"><u class="pos"></u><u class="neg"></u><u class="ouv"></u></i>une position, de son entrée à sa sortie (grise : encore ouverte)</span>')
    +'<span><em class="kal-leg-mac">Fed</em>ce qui attendait le marché : Fed, CPI, NFP, résultats, OPEX, rollover</span><span>Survole la courbe, une case ou une position : elle s’allume.</span></p>';
}

/* L'année : chaque mois à son net de positions (ou d'argent réel), « N positions » ; un rond plein par jour de clôture. */
function swkAnneeHTML(an,d){
  var arg=swkArg(), M=arg?KAL_AR:SWK_M, auj=todayISO();
  var R=swkJours(an+'-01-01',an+'-12-31',d), J=R.J;
  var tot=0, nj=0, parMois=[], payY=0, depY=0, Lan=[], mois=[];
  for(var m=1;m<=12;m++){
    var k=an+'-'+String(m).padStart(2,'0'), first=new Date(+an,m-1,1), nb=new Date(+an,m,0).getDate(), dec=(first.getDay()+6)%7;
    var cases='', mp=0, mn=0, mm=0, np=0;
    for(var b=0;b<dec;b++)cases+='<i class="v"></i>';
    for(var j=1;j<=nb;j++){
      var iso=k+'-'+String(j).padStart(2,'0'), o=J[iso], t=M.t(o), v=t?M.v(o):0;
      if(t){mp+=v;mn++;if(arg){payY+=o.pay;depY+=o.dep;mm+=o.payL.filter(function(x){return x.v}).length+o.depL.filter(function(x){return x.v}).length}else{np+=o.n;Lan=Lan.concat(o.L)}}
      cases+='<i class="'+(t?(v>0?'pos':v<0?'neg':'eq'):'')+(iso===auj?' auj':'')+'"'+(t?' data-tip="'+swE(j+' '+monthLabel(k).split(' ')[0].toLowerCase()+' : '+kalM(v)+(arg?'':' · '+cpPlur(o.n,'position')))+'"':'')+'></i>';
    }
    tot+=mp;nj+=mn;if(mn)parMois.push({k:k,pl:mp,n:mn});
    mois.push('<button type="button" class="kal-mo" style="--m:'+(m-1)+'" onclick="kalAllerMois(\''+k+'\')"><span class="kal-mo-h"><b>'+swE(monthLabel(k).split(' ')[0])+'</b><em class="'+(mn?(mp>0?'v':mp<0?'r':'eq'):'')+'">'+(mn?kalM(mp,true):'—')+'</em></span>'
      +'<span class="kal-mo-j"><u>L</u><u>M</u><u>M</u><u>J</u><u>V</u><u>S</u><u>D</u></span><span class="kal-mo-g">'+cases+'</span>'
      +'<span class="kal-mo-p">'+(arg?(mm?cpPlur(mm,'mouvement'):'Ni payout ni dépense'):np?cpPlur(np,'position'):'Aucune position')+'</span></button>');
  }
  var bm=parMois.reduce(function(x,o){return !x||o.pl>x.pl?o:x},null), pm=parMois.reduce(function(x,o){return !x||o.pl<x.pl?o:x},null);
  var nomM=function(o){return o?monthLabel(o.k).split(' ')[0]:''};
  var B=arg?null:swgBilan(Lan), rt=arg?swkArgentAvant((+an+1)+'-01-01',d):null, rtT=rt?(rt.net>0?'v':rt.net<0?'r':''):'';
  var mv=parMois.filter(function(o){return o.pl>0}).length;
  return '<section class="kal-kpis an swk-an'+(arg?' kal-arg':'')+'"><div class="kal-k vedette '+(tot>0?'pos':tot<0?'neg':nj?'eq':'vide')+'"><span>'+(arg?'Argent réel ':'Positions ')+an+(swkDemo()&&typeof kalDemoPil==='function'?kalDemoPil():'')+'</span><b class="kal-nb" data-v="'+tot+'">'+kalM(tot)+'</b>'
      +'<em>'+(arg?(nj?kalM(payY).replace('+','')+' reçus · '+kalM(depY).replace('+','')+' dépensés':'Ni payout ni dépense cette année'):(B.n?cpPlur(B.n,'position clôturée','positions clôturées')+' · '+Math.round(B.reussite*100)+' % gagnantes':'Aucune position clôturée cette année'))+'</em></div>'
    +'<div class="kal-k"><span>Meilleur mois</span><b class="'+(bm&&bm.pl>0?'v':bm&&bm.pl<0?'r':'')+'">'+(bm?kalM(bm.pl):'—')+'</b><em>'+swE(nomM(bm))+'</em></div>'
    +'<div class="kal-k"><span>Pire mois</span><b class="'+(pm&&pm.pl<0?'r':'')+'">'+(pm?kalM(pm.pl):'—')+'</b><em>'+swE(nomM(pm))+'</em></div>'
    +(arg?'<div class="kal-k"><span>Ta rentabilité</span><b class="'+rtT+'">'+kalM(rt.net)+'</b><em>'+(rt.dep?'pour 1 $ dépensé : '+kalM(rt.pay/rt.dep).replace('+','')+' reçus':'depuis le début')+' · '+mv+' / '+parMois.length+' mois rentables</em></div>'
      :'<div class="kal-k swk-i-r"><span>R de l’année</span><b class="'+(B.nR?(B.Rtot>0?'v':B.Rtot<0?'r':''):'')+'">'+(B.nR?swcR(B.Rtot):'—')+'</b><em>'+(B.esp!=null?'espérance '+swcR(B.esp)+' par position':'aucune position mesurée en R')+' · '+mv+' / '+parMois.length+' mois gagnants</em></div>')+'</section>'
    +'<section class="kal-annee">'+mois.join('')+'</section>';
}

/* ══════════ 3. La liste des comptes (la portée « Un compte ») ══════════ */
// Les comptes du swing (et des deux modes), et ceux que nomme une position ; rangés par phase.
function swkCompteMenu(ev){
  ev.stopPropagation();
  var vieux=document.getElementById('kal-cpt');if(vieux){vieux.remove();return}
  var d=getUserData()||{}, A=d.accounts||{}, po=typeof swcPortes==='function'?swcPortes(d):{}, dmo=swkDemo(), Po=swkPortee(d);
  // Les comptes du swing du monde lu : en démo, tes comptes démo (un seul groupe) ; sinon les réels, rangés par phase.
  var cles=Object.keys(A).filter(function(c){return A[c]&&swkDuMonde(A[c])&&(jdCompteDuMode(c,'swing',d,po)||po[c])});
  var grp=dmo?[['demo','Comptes démo']]:[['challenge','Challenges'],['funded','Financés'],['live','Live']];
  var phase=function(a){return dmo?'demo':swkPhase(a)};
  var m=document.createElement('div');m.id='kal-cpt';m.className='kal-cpt swk-cpt';m.setAttribute('role','listbox');m.setAttribute('data-casse','non');
  var liste=function(q){
    q=String(q||'').trim().toLowerCase();
    return grp.map(function(g){
      var L=cles.filter(function(c){var a=A[c];return phase(a)===g[0]&&(!q||(String(nomCompte(a))+' '+(a.propFirm||'')).toLowerCase().indexOf(q)>=0)})
        .sort(function(x,y){return (A[x].state==='blown')-(A[y].state==='blown')||String(nomCompte(A[x])).localeCompare(String(nomCompte(A[y])))});
      if(!L.length)return '';
      return '<div class="kal-cpt-g">'+g[1]+'</div>'+L.map(function(c){var a=A[c];
        return '<button type="button" role="option" class="'+(Po==='c:'+c?'on':'')+(a.state==='blown'?' crame':'')+'" data-k="'+swE(c)+'" onclick="kalPortee(\'c:\'+this.dataset.k);var x=document.getElementById(\'kal-cpt\');if(x)x.remove()">'
          +(fLogo(a.propFirm)||'<span class="jd-flogo vide"></span>')+'<span>'+swE(nomCompte(a))+'</span>'
          +'<small>'+(a.state==='blown'?'cramé':a.state==='passed'?'validé':'en cours')+'</small></button>'}).join('');
    }).join('')||'<p class="kal-cpt-v">'+(dmo?'Aucun compte démo en swing':'Aucun compte en swing')+'</p>';
  };
  m.innerHTML='<label class="kal-cpt-q"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input type="search" placeholder="Chercher un compte…" aria-label="Chercher un compte"/></label>'
    +(Po.indexOf('c:')===0?'<button type="button" class="kal-cpt-tous" onclick="kalPortee(\'tout\');var x=document.getElementById(\'kal-cpt\');if(x)x.remove()">'+(dmo?'Revenir à tous les comptes démo':'Revenir à tous les comptes')+'</button>':'')
    +'<div class="kal-cpt-l">'+liste('')+'</div>';
  document.body.appendChild(m);
  var b=ev.currentTarget.getBoundingClientRect(), w=m.offsetWidth;
  m.style.left=Math.max(10,Math.min(innerWidth-w-10,b.left))+'px';
  m.style.top=(b.bottom+8)+'px';
  var inp=m.querySelector('input');
  inp.addEventListener('input',function(){m.querySelector('.kal-cpt-l').innerHTML=liste(inp.value)});
  if(matchMedia('(pointer:fine)').matches)setTimeout(function(){try{inp.focus({preventScroll:true})}catch(_){}},20);
  var fermer=function(e){if(e.type==='keydown'&&e.key!=='Escape')return;if(e.type==='mousedown'&&m.contains(e.target))return;m.remove();document.removeEventListener('mousedown',fermer,true);document.removeEventListener('keydown',fermer,true)};
  setTimeout(function(){document.addEventListener('mousedown',fermer,true);document.addEventListener('keydown',fermer,true)},0);
}

/* ══════════ 4. Le panneau du jour ══════════ */
// Une position, dans une liste du panneau : la tuile du sens (▲ / ▼), l'actif, ses prix, sa tenue, ses comptes ; à droite,
// son net (une clôturée) ou son état. Un clic ouvre la fiche de son compte (le journal swing pour une position hors compte).
function swkLigneHTML(x,genre,iso){
  var p=x.p, I=swInst(p), comptes=(x.comptes||[]), A=(getUserData()||{}).accounts||{};
  var cible=comptes.filter(function(k){return A[k]})[0], go=cible?'kalOuvrirCompte(this.dataset.k)':'kalFermer();swAller(\'jr\')';
  var titre=swE(I.court)+' · '+(x.sens==='short'?'Short':'Long')+' ×'+(+p.qty||1);
  var sous, droite, noms=comptes.length?comptes.map(swNom).slice(0,3).join(', ')+(comptes.length>3?' et '+(comptes.length-3)+' autres':''):'Hors compte Minotor';
  if(genre==='clo'){
    sous=swPx(+p.entree,p.sym)+' → '+swPx(+p.ferme.prix,p.sym)+' · '+swkNuits(x.nuits);
    if(x.motif)noms=(SW_MOTIFS[x.motif]||x.motif)+' · '+noms;
    droite='<em class="'+(x.net>0?'v':x.net<0?'r':'o')+'">'+swUsd(x.net,true)+'</em>'+(swNum(x.R)?'<small class="swk-p-r">'+swcR(x.R)+'</small>':'');
  }else{
    var st=swNum(+p.stop0)?+p.stop0:(swNum(+p.stop)?+p.stop:null);
    sous=genre==='ent'?'entrée '+swPx(+p.entree,p.sym)+(st!=null?' · stop '+swPx(st,p.sym):' · sans stop')
      :'depuis le '+swkDateC(x.de)+(x.ouv?'':' · jusqu’au '+swkDateC(x.a));
    droite=x.ouv?'<em class="n">ouverte</em>':'<em class="'+(x.net>0?'v':x.net<0?'r':'o')+'">'+swUsd(x.net,true)+'</em><small class="swk-p-r">clôturée le '+swkDateC(x.a)+'</small>';
  }
  return '<button type="button" class="kal-p-c swk-p-pos'+(SWK.vise&&SWK.vise===x.id?' vise':'')+'" data-p="'+swE(x.id)+'"'+(cible?' data-k="'+swE(cible)+'"':'')+' onclick="'+go+'" data-tip="'+(cible?'Ouvrir la fiche du compte':'Ouvrir ton journal swing')+'">'
    +'<span class="kal-p-tu swk-p-s" aria-hidden="true">'+(x.sens==='short'?'▼':'▲')+'</span>'
    +'<span class="t"><b>'+titre+'</b><small>'+swE(sous)+'</small><small>'+swE(noms)+'</small></span>'
    +'<span class="swk-p-d">'+droite+'</span></button>';
}
function swkPanneau(iso,garder){
  KAL.sel=iso;
  var p=document.getElementById('kal-p');
  if(!p){p=document.createElement('aside');p.id='kal-p';p.className='kal-p';p.setAttribute('data-casse','non');p.setAttribute('role','dialog');p.setAttribute('aria-label','La journée');document.body.appendChild(p)}
  p.classList.add('swk-p');
  var d=ensureRiskShape(ensureAccountingShape(getUserData()||{})), arg=swkArg(), auj=todayISO();
  var R=swkJours(iso,iso,d), o=R.J[iso]||{net:0,n:0,R:0,nR:0,L:[],ent:[],pay:0,payL:[],dep:0,depL:[],val:[],cra:[]};
  var dt=new Date(iso+'T00:00:00'), note=kalNote(d,iso)||{}, risk=kalRisk(d,iso), ev=swkEvenements(iso,iso)[iso]||[];
  var sec=function(t,c){return c?'<section class="kal-p-s"><h4>'+t+'</h4><div class="kal-p-g">'+c+'</div></section>':''};
  var clo=o.L.slice().sort(function(x,y){return y.net-x.net}).map(function(x){return swkLigneHTML(x,'clo',iso)}).join('');
  var ent=R.P.filter(function(x){return x.de===iso}).map(function(x){return swkLigneHTML(x,'ent',iso)}).join('');
  var cour=iso<=auj?R.P.filter(function(x){return x.de<iso&&(x.ouv?iso<=auj:x.a>iso)}).map(function(x){return swkLigneHTML(x,'cou',iso)}).join(''):'';
  var nC=o.L.length, nE=R.P.filter(function(x){return x.de===iso}).length, nCo=iso<=auj?R.P.filter(function(x){return x.de<iso&&(x.ouv?iso<=auj:x.a>iso)}).length:0;
  // Une annonce de l'agenda : ses noms (la minute réunit plusieurs annonces) ; une autre : son nom et ce qu'elle est.
  var evL=ev.map(function(e){
    var det=String(e.det||''), ff=e.src==='ff', titre=ff?det.replace(/ · \d{2}:\d{2} \(heure de Paris\).*$/,''):e.lib, sous=ff?'':det.replace(/ · \d{2}:\d{2} \(heure de Paris\)/,'');
    return '<div class="kal-p-l swk-p-ev"><span class="kal-p-tu">'+swSF(SW_EV_SF[e.t]||'calendar')+'</span><span>'+swE(titre)+(sous&&sous!==titre?'<small>'+swE(sous)+'</small>':'')+'</span><b>'+swE(e.h||'')+'</b></div>'}).join('');
  var pk=swCleSem(iso), pl=swkPlanSem(d,iso), cette=pk===swCleSem(swAuj());
  var plan=pl?'<div class="kal-p-l swk-p-plan"><span class="kal-p-tu">'+swSF('checkmark_seal')+'</span><span>Plan posé'+(pl.jour?' le '+swE(swJourL(pl.jour)):'')+(pl.posee?' à '+swE(pl.posee):'')+'<small>'+swE(SW_FEUX[pl.feu].t)+(swNum(pl.s)?' · '+swkDec(pl.s)+' / 10':'')+'</small></span>'+swkFeuHTML(pl.feu)+'<b>'+swE(SW_FEUX[pl.feu].l)+'</b></div>'
    :'<div class="kal-p-l swk-p-plan"><span class="kal-p-tu">'+swSF('calendar')+'</span><span>'+(cette?'Pas encore de plan cette semaine':'Aucun plan posé cette semaine-là')+'</span>'+(cette?'<button type="button" class="kal-mini" onclick="kalFermer();swAller(\'plan\')">Poser mon plan</button>':'')+'</div>';
  var argL=o.payL.map(function(x){return '<div class="kal-p-l v">'+(fLogo(x.f,'sm')||'')+'<span>Payout · '+swE(x.q)+'</span><b>'+kalM(x.v)+'</b></div>'}).join('')
    +o.depL.map(function(x){return '<div class="kal-p-l r">'+(fLogo(x.f,'sm')||'')+'<span>'+swE(x.c||'Dépense')+' · '+swE(x.q)+'</span><b>'+kalM(-x.v)+'</b></div>'}).join('');
  var jal=o.val.map(function(x){return '<button type="button" class="kal-p-jal v" data-k="'+swE(x.cle)+'" onclick="kalOuvrirCompte(this.dataset.k)"><span class="kal-p-tu">'+kalSF('checkmark','ok')+'</span><span class="t">'+swE(x.nom)+'</span><small>'+(swkDemo()?'Validé en démo':'Challenge validé')+'</small></button>'}).join('')
    +o.cra.map(function(x){return '<button type="button" class="kal-p-jal r" data-k="'+swE(x.cle)+'" onclick="kalOuvrirCompte(this.dataset.k)"><span class="kal-p-tu">'+kalSF('xmark','x')+'</span><span class="t">'+swE(x.nom)+'</span><small>Compte cramé</small></button>'}).join('');
  var rk='<div class="kal-p-risk"><span class="kal-p-tu">'+(risk?kalRiskHTML(risk):kalSF('checkmark_shield','bouclier'))+'</span>'+(risk?'<b>'+(risk==='ok'?'Journée respectée':risk==='ko'?'Non respectée':risk==='mid'?'Partielle':'Journée ouverte')+'</b>':'<span>Aucune journée de Discipline</span>')
    +'<button type="button" class="kal-mini" onclick="kalVersRisk(\''+iso+'\')">'+(risk?'Ouvrir':'Créer la journée')+'</button></div>';
  var tags='<div class="kal-p-tags">'+KAL_TAGS.map(function(t){return '<button type="button" class="'+(note.tag===t[0]?'on ':'')+'t-'+t[0]+'" onclick="kalTag(\''+iso+'\',\''+t[0]+'\')">'+t[1]+'</button>'}).join('')+'</div>';
  var dmo=swkDemo();
  var netPos='<div class="kal-p-net '+(o.n?(o.net>0?'pos':o.net<0?'neg':'eq'):'')+'"><span>'+(dmo?'Positions en démo':'Positions')+'</span><b>'+(o.n?kalM(o.net):'—')+'</b><em>'+(o.n?cpPlur(o.n,'position clôturée','positions clôturées')+(o.nR?' · '+swcR(o.R):''):'Aucune position clôturée ce jour-là')+'</em></div>';
  var netArg='<div class="kal-p-net '+(o.pay||o.dep?(o.pay-o.dep>0?'pos':o.pay-o.dep<0?'neg':'eq'):'')+'"><span>Argent réel</span><b>'+(o.pay||o.dep?kalM(o.pay-o.dep):'—')+'</b><em>'+(o.pay||o.dep?kalM(o.pay).replace('+','')+' reçus · '+kalM(o.dep).replace('+','')+' dépensés':'Ni payout ni dépense ce jour-là')+'</em></div>';
  var pos=sec('Clôturées <i>'+nC+'</i>',clo)+sec('Ouvertes ce jour <i>'+nE+'</i>',ent)+sec('Couraient <i>'+nCo+'</i>',cour);
  p.innerHTML='<header class="kal-p-h"><div><span class="kal-sur">'+(iso===auj?'Aujourd\'hui':dt.toLocaleDateString('fr-FR',{weekday:'long'}))+'</span>'
      +'<h3>'+swE(dt.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}))+'</h3></div>'
    +'<div class="kal-p-nav"><button type="button" class="kal-rond" onclick="kalPanneauDecaler(-1)" aria-label="Jour précédent" data-tip="Jour précédent (←)">'+kalIco('g')+'</button><button type="button" class="kal-rond" onclick="kalPanneauDecaler(1)" aria-label="Jour suivant" data-tip="Jour suivant (→)">'+kalIco('d')+'</button>'
      +'<button type="button" class="kal-rond" onclick="kalFermer()" aria-label="Fermer" data-tip="Fermer (Échap)">'+kalIco('x')+'</button></div></header>'
    +'<div class="kal-p-corps">'
    +(arg?netArg+sec('Argent',argL)+pos:netPos+pos+(SWK.couches.argent&&!dmo?sec('Argent',argL):''))
    +sec('Ce qui attendait tes positions',evL)
    +'<section class="kal-p-s"><h4>Plan de la semaine</h4><div class="kal-p-g">'+plan+'</div></section>'
    +sec('Jalons',jal)
    +'<section class="kal-p-s"><h4>Discipline</h4><div class="kal-p-g">'+rk+'</div></section>'
    +'<section class="kal-p-s"><h4>Note du jour</h4>'+tags+'<textarea class="kal-p-note" rows="4" placeholder="Ce que tu retiens de la journée, tes positions, les news…" oninput="kalNoteSaisie(\''+iso+'\',this.value)">'+swE(note.txt||'')+'</textarea></section>'
    // (en démo, ni dépense ni payout : un compte démo n'a pas d'argent ; la position, si)
    +(dmo&&!(iso===auj&&typeof swcPosition==='function')?'':'<section class="kal-p-s"><h4>Ajouter à ce jour</h4><div class="kal-p-aj">'
      +(iso===auj&&typeof swcPosition==='function'?'<button type="button" class="kal-mini" onclick="swcPosition()">'+kalIco('plus')+'Position</button>':'')
      +(dmo?'':'<button type="button" class="kal-mini" onclick="kalAjout(\''+iso+'\',\'dep\')">'+kalIco('plus')+'Dépense</button>'
      +'<button type="button" class="kal-mini" onclick="kalAjout(\''+iso+'\',\'pay\')">'+kalIco('plus')+'Payout</button>')+'</div></section>')
    +'</div>';
  p.classList.add('on');
  document.querySelectorAll('#kal .kal-j.sel').forEach(function(b){b.classList.remove('sel')});
  var b=document.querySelector('#kal .kal-j[data-iso="'+iso+'"]');if(b)b.classList.add('sel');
  // Venu d'un trait ou d'une position du pupitre : sa ligne vient en vue.
  var vise=SWK.vise&&p.querySelector('.swk-p-pos.vise');
  if(vise)setTimeout(function(){try{vise.scrollIntoView({block:'nearest'})}catch(_){}},40);
  SWK.vise=null;
  if(!garder)setTimeout(function(){var x=p.querySelector('.kal-p-nav .kal-rond:last-child');if(x&&matchMedia('(pointer:fine)').matches)try{x.focus({preventScroll:true})}catch(_){}},30);
}
// Une position du pupitre ou d'un trait : le jour de sa clôture, sa ligne en vue.
function swkViser(id,iso){SWK.vise=id;kalPanneau(iso)}

/* ══════════ 5. Les gestes ══════════ */
// Les traits : survoler une position l'allume (toutes ses semaines), les autres passent à leur teinte sombre ; un clic ouvre
// le jour de sa clôture (aujourd'hui pour une ouverte), sa ligne en vue.
function swkLier(host){
  var allume=function(id){
    if(host._swkV===id)return;host._swkV=id;
    host.classList.toggle('swk-vise',!!id);
    host.querySelectorAll('.swk-tr i.lie').forEach(function(e){e.classList.remove('lie')});
    if(id)host.querySelectorAll('.swk-tr i[data-p]').forEach(function(e){if(e.getAttribute('data-p')===id)e.classList.add('lie')});
  };
  host._swkV=null;
  host.querySelectorAll('.swk-tr').forEach(function(t){
    t.onpointerover=function(e){var i=e.target.closest&&e.target.closest('i[data-p]');allume(i?i.getAttribute('data-p'):null)};
    t.onpointerleave=function(){allume(null)};
    t.onclick=function(e){var i=e.target.closest&&e.target.closest('i[data-p]');if(!i)return;swkViser(i.getAttribute('data-p'),i.getAttribute('data-j'))};
  });
}
// Une donnée arrive (l'agenda, la Fed, les résultats) ou une position change : la page suit, sans voler une saisie.
function swkPlus(){
  clearTimeout(SWK.tP);
  SWK.tP=setTimeout(function(){
    if(typeof currentView==='undefined'||currentView!=='calendar'||!swkOn())return;
    var a=document.activeElement;
    if(a&&(a.tagName==='TEXTAREA'||a.tagName==='INPUT')&&(a.closest('#kal-p')||a.closest('#kal-cpt')))return;
    try{kalRendre()}catch(e){console.warn('calendrier swing :',e)}
  },120);
}

/* ══════════ 6. Les branchements : chaque geste du calendrier passe d'abord par le mode ══════════ */
(function(){
  var oR=window.kalRendre;
  if(typeof oR==='function')window.kalRendre=function(){
    if(swkOn()){try{return swkRendre()}catch(e){console.error('calendrier swing :',e)}}
    var h=document.getElementById('kal');if(h)h.classList.remove('swk','swk-vise');
    return oR.apply(this,arguments);
  };
  var oP=window.kalPanneau;
  if(typeof oP==='function')window.kalPanneau=function(iso,garder){
    if(swkOn()){try{return swkPanneau(iso,garder)}catch(e){console.error('calendrier swing :',e)}}
    var p=document.getElementById('kal-p');if(p)p.classList.remove('swk-p');
    return oP.apply(this,arguments);
  };
  var oPo=window.kalPortee;
  if(typeof oPo==='function')window.kalPortee=function(p){
    if(!swkOn())return oPo.apply(this,arguments);
    if(swkDemo())SWK.porteeD=String(p||'tout');else SWK.portee=String(p||'tout');
    swkSauver();kalRendre();
  };
  var oM=window.kalMesure;
  if(typeof oM==='function')window.kalMesure=function(m){
    if(!swkOn())return oM.apply(this,arguments);
    if(m!=='argent')m='pl';if(SWK.mesure===m)return;
    SWK.mesure=m;swkSauver();window.kalEntree=1;kalRendre();
  };
  var oMC=window.kalMesureClavier;
  if(typeof oMC==='function')window.kalMesureClavier=function(e){
    if(!swkOn())return oMC.apply(this,arguments);
    if(['ArrowLeft','ArrowRight','Home','End'].indexOf(e.key)<0)return;
    e.preventDefault();e.stopPropagation();
    kalMesure(e.key==='Home'?'pl':e.key==='End'?'argent':SWK.mesure==='pl'?'argent':'pl');
    var b=document.querySelector('#kal .kal-mes [aria-checked="true"]');if(b)try{b.focus({preventScroll:true})}catch(_){}
  };
  var oC=window.kalCouche;
  if(typeof oC==='function')window.kalCouche=function(k){
    if(!swkOn())return oC.apply(this,arguments);
    if(!(k in SWK.couches))return;
    SWK.couches[k]=!SWK.couches[k];swkSauver();kalRendre();
  };
  var oCM=window.kalCompteMenu;
  if(typeof oCM==='function')window.kalCompteMenu=function(ev){
    if(swkOn())return swkCompteMenu(ev);
    return oCM.apply(this,arguments);
  };
  // Les sources du cockpit (l'agenda, la Fed, les résultats) et les gestes sur une position (ouvrir, clôturer, rouvrir…).
  var oA=window.swArrive;
  if(typeof oA==='function')window.swArrive=function(k){var r=oA.apply(this,arguments);if(k==='agenda'||k==='fed'||k==='res')swkPlus();return r};
  var oS=window.swMaj;
  if(typeof oS==='function')window.swMaj=function(K){var r=oS.apply(this,arguments);if(K&&K.indexOf('pos')>=0)swkPlus();return r};
})();
