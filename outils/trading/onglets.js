/* ═══ LE MODE TRADING : DES ONGLETS ET TES SETUPS (21 décembre 2026) ═══
   Demande de l'utilisateur : « dans le mode trading, j'aimerais qu'on puisse enregistrer son setup et également avoir la
   possibilité d'avoir plusieurs onglets, par exemple un onglet news, un onglet mes comptes, un onglet macro, etc. ».
   - Les onglets (une rangée sous le bandeau des marchés) : chacun sa salle, ses blocs posés à sa façon, en Mur comme en
     Colonne. D'office : « Ma salle » (la salle d'avant, telle quelle), « News » (le briefing, le chrono et son calendrier, le
     fil, la salle des traders), « Mes comptes » (comptes, discipline, niveaux, mouvement attendu), « Macro » (le chrono, la
     Fed, les obligations, les poids lourds, la carte). « + » ouvre un onglet de plus (il part de celui qui est ouvert), « ⋯ »
     le renomme, le duplique, le supprime. Dix au plus. Personnaliser et la bibliothèque agissent sur l'onglet ouvert.
   - Tes setups : « Mes setups » enregistre tes onglets et leurs blocs (et les éléments de la bibliothèque) sous un nom,
     sur ton compte (data.mtSetups, douze au plus) : on les retrouve sur tous ses appareils et on les recharge d'un clic.
   La disposition de l'onglet ouvert reste dans P.mur / P.colonne (tout le Mode Trading la lit là) ; les autres onglets gardent
   la leur dans P.onglets (« jd-mt »). Le Swing a sa propre salle : pas d'onglets en Swing (rien n'y change). */
var MTO={menu:null,pan:false,fermer:null};
var MTO_MAX=10,MTO_SETUPS=12,MTO_NOM=24;
var MTO_TPL={
  news:{nom:'News',mur:[['briefing',0,0,12],['chrono',0,1,5],['fil',5,1,7],['salle',0,2,5,66,false]],colonne:['chrono','briefing','fil','salle']},
  comptes:{nom:'Mes comptes',mur:[['comptes',0,0,7],['discipline',7,0,5],['niveaux',0,1,7],['mouvement',7,1,5]],colonne:['comptes','discipline','mouvement','niveaux']},
  macro:{nom:'Macro',mur:[['chrono',0,0,6],['fed',6,0,6],['oblig',0,1,6],['lourds',6,1,6],['carte',0,2,12]],colonne:['chrono','fed','oblig','lourds','carte']}
};
function mtoSw(){try{return typeof swtSw==='function'&&!!swtSw()}catch(_){return false}}
function mtoNom(s){return String(s==null?'':s).replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,MTO_NOM)}
function mtoSlug(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,24)||'onglet'}
function mtoCopie(o){try{return JSON.parse(JSON.stringify(o))}catch(_){return null}}
function mtoTab(id){var P=mtPref();return (P.onglets||[]).filter(function(o){return o.id===id})[0]||null}
function mtoEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

// La disposition d'un modèle : ses blocs posés, tout le reste masqué (les blocs et les éléments de la bibliothèque).
function mtoDispoTpl(t,f,inst){
  inst=inst||{};
  if(!t||!MTO_TPL[t])return mtDispoPropre(null,f,inst);
  var T=MTO_TPL[t],src=f==='colonne'
    ?T.colonne.map(function(b,i){return {b:b,x:0,y:i,w:1,h:b==='salle'?66:30,auto:b!=='salle'}})
    :T.mur.map(function(a){return {b:a[0],x:a[1],y:a[2],w:a[3],h:a[4]||30,auto:a[5]!==false}});
  var vis=src.map(function(x){return x.b});
  return mtDispoPropre({blocs:src,caches:Object.keys(MT_BLOCS).concat(Object.keys(inst)).filter(function(b){return vis.indexOf(b)<0})},f,inst);
}
// La disposition gardée d'un onglet, rendue sûre : un élément de la bibliothèque qu'il ne connaît pas (ajouté dans un autre
// onglet) y reste masqué ; un bloc nouveau du Mode Trading n'arrive que dans « Ma salle ».
function mtoPropre(o,f,inst){
  inst=inst||{};var d=o&&o[f];
  if(!d||!Array.isArray(d.blocs))return o&&o.tpl?mtoDispoTpl(o.tpl,f,inst):mtDispoPropre(null,f,inst);
  d=mtoCopie(d)||{blocs:[],caches:[]};if(!Array.isArray(d.caches))d.caches=[];
  var vu={};d.blocs.forEach(function(x){if(x)vu[x.b]=1});d.caches.forEach(function(b){vu[b]=1});
  Object.keys(inst).concat(o.id==='salle'?[]:Object.keys(MT_BLOCS)).forEach(function(b){if(!vu[b]){vu[b]=1;d.caches.push(b)}});
  return mtDispoPropre(d,f,inst);
}
// La première fois (et à chaque lecture des réglages) : les onglets d'office, ou ceux gardés, vérifiés.
function mtoInit(P){
  if(P._mto)return;
  var inst=P.biblio||{},L=Array.isArray(P.onglets)&&P.onglets.length?P.onglets:null,neuf=!L;
  if(neuf){
    L=[{id:'salle',nom:'Ma salle'}].concat(['news','comptes','macro'].map(function(k){return {id:k,nom:MTO_TPL[k].nom,tpl:k}}));
    P.ong='salle';
  }
  var vus={},out=[];
  L.forEach(function(o){
    if(!o||typeof o!=='object')return;
    var id=String(o.id||'').replace(/[^a-z0-9-]/g,'').slice(0,24);if(!id||vus[id])return;vus[id]=1;
    var x={id:id,nom:mtoNom(o.nom)||'Onglet',mur:o.mur||null,colonne:o.colonne||null};if(MTO_TPL[o.tpl])x.tpl=o.tpl;
    out.push(x);
  });
  out=out.slice(0,MTO_MAX);if(!out.length)out=[{id:'salle',nom:'Ma salle'}];
  if(!out.some(function(o){return o.id===P.ong}))P.ong=out[0].id;
  // l'onglet ouvert : sa disposition est P.mur / P.colonne (lue par mtPref) ; les autres, gardées et vérifiées
  out.forEach(function(o){
    if(o.id===P.ong){o.mur=null;o.colonne=null}
    else ['mur','colonne'].forEach(function(f){o[f]=mtoPropre(o,f,inst)});
  });
  P.onglets=out;
  Object.defineProperty(P,'_mto',{value:1,enumerable:false,configurable:true});
}
(function(){
  var o=mtPref;
  mtPref=function(){var P=o.apply(this,arguments);try{mtoInit(P)}catch(e){console.error('onglets :',e)}return P};
})();

/* ── Aller d'un onglet à l'autre ── */
function mtoChoisir(id,focus){
  if(mtoSw())return;
  var P=mtPref();if(P.ong===id)return;
  var cur=mtoTab(P.ong),nx=mtoTab(id);if(!nx)return;
  if(cur){cur.mur=P.mur;cur.colonne=P.colonne}
  P.mur=mtoPropre(nx,'mur',P.biblio);P.colonne=mtoPropre(nx,'colonne',P.biblio);nx.mur=null;nx.colonne=null;
  P.ong=id;mtGarder();MT.cartePosee='';
  mtoFermerTout();mtoRendre();mtGrille();if(MT.edition&&typeof mtEditRendre==='function')mtEditRendre();
  var g=document.getElementById('mt-grille');if(g&&g.getBoundingClientRect().top<0){var m=document.getElementById('mt');if(m)m.scrollTop=0}
  if(focus!==false){var b=document.getElementById('mto-t-'+id);if(b)try{b.focus({preventScroll:true})}catch(_){}}
  mtoDire('Onglet « '+nx.nom+' »');
}
function mtoDire(t){var v=document.getElementById('mt-vif-p');if(v){v.textContent='';setTimeout(function(){v.textContent=t},30)}}
function mtoIdLibre(nom){var P=mtPref(),b=mtoSlug(nom),id=b,i=2;while((P.onglets||[]).some(function(o){return o.id===id}))id=b.slice(0,21)+'-'+(i++);return id}
// Un onglet de plus : il part de celui qui est ouvert (ses blocs, à leur place).
function mtoNouveau(depuis){
  var P=mtPref();if(mtoSw())return;
  mtoFermerTout();
  if((P.onglets||[]).length>=MTO_MAX){jdAlerte({titre:'Dix onglets au plus',texte:'Supprime un onglet pour en ouvrir un autre.'});return}
  var cur=mtoTab(P.ong);
  jdDemander({titre:depuis?'Dupliquer « '+(cur?cur.nom:'')+' »':'Nouvel onglet',texte:'Il part de l’onglet ouvert, avec ses blocs à leur place : range-le ensuite comme tu veux avec Personnaliser et la Bibliothèque.',
    etiquette:'Son nom',ph:'Ex. : Ouverture US',valeur:depuis&&cur?mtoNom(cur.nom+' (copie)'):'',ok:'Créer l’onglet',requis:true,max:MTO_NOM}).then(function(v){
    var nom=mtoNom(v);if(!nom)return;
    var P2=mtPref(),i=P2.onglets.findIndex(function(o){return o.id===P2.ong});
    var t={id:mtoIdLibre(nom),nom:nom,mur:mtoCopie(P2.mur),colonne:mtoCopie(P2.colonne)};
    P2.onglets.splice(i+1,0,t);mtGarder();mtoChoisir(t.id);
  });
}
function mtoRenommer(id){
  var t=mtoTab(id);if(!t)return;mtoFermerTout();
  jdDemander({titre:'Renommer l’onglet',etiquette:'Son nom',valeur:t.nom,ok:'Renommer',requis:true,max:MTO_NOM}).then(function(v){
    var nom=mtoNom(v);if(!nom||nom===t.nom)return;t.nom=nom;mtGarder();mtoRendre();mtoFocus(id);mtoDire('Onglet renommé « '+nom+' »');
  });
}
function mtoSupprimer(id){
  var P=mtPref(),t=mtoTab(id);if(!t)return;mtoFermerTout();
  if(P.onglets.length<=1){jdAlerte({titre:'Un onglet au moins',texte:'Ta salle garde toujours un onglet.'});return}
  jdConfirmer({titre:'Supprimer « '+t.nom+' » ?',texte:'Ses blocs et leur place s’en vont avec lui. Tes autres onglets et tes setups enregistrés ne changent pas.',ok:'Supprimer',danger:true}).then(function(ok){
    if(!ok)return;
    var P2=mtPref(),i=P2.onglets.findIndex(function(o){return o.id===id});if(i<0)return;
    var actif=P2.ong===id,suiv=P2.onglets[i+1]||P2.onglets[i-1];
    if(actif){mtoChoisir(suiv.id,false)}
    P2.onglets=P2.onglets.filter(function(o){return o.id!==id});mtGarder();mtoRendre();mtoFocus(P2.ong);
    mtoDire('Onglet « '+t.nom+' » supprimé');
  });
}
function mtoFocus(id){var b=document.getElementById('mto-t-'+id);if(b)try{b.focus({preventScroll:true})}catch(_){}}
// Les flèches parcourent les onglets (le focus suit, Entrée ou Espace ouvre) ; Début, Fin.
function mtoTouche(e){
  var L=[].slice.call(document.querySelectorAll('#mto-tabs [role=tab]')),i=L.indexOf(document.activeElement);if(i<0)return;
  var j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?L.length-1:null;
  if(j==null)return;e.preventDefault();j=(j+L.length)%L.length;
  var b=L[j];try{b.focus()}catch(_){};mtoChoisir(b.dataset.id);
}

/* ── La rangée des onglets ── */
function mtoRendre(){
  var n=document.getElementById('mt-ongs');if(!n)return;
  if(mtoSw()){n.hidden=true;n.innerHTML='';return}
  var P=mtPref(),L=P.onglets||[];n.hidden=false;
  n.innerHTML='<div class="mto-rg">'
      +'<div class="mto-tabs" id="mto-tabs" role="tablist" aria-label="Les onglets de ta salle" onkeydown="mtoTouche(event)">'
      +L.map(function(o){var on=o.id===P.ong;
        return '<button type="button" role="tab" class="mto-t'+(on?' on':'')+'" id="mto-t-'+o.id+'" data-id="'+o.id+'" aria-selected="'+on+'" tabindex="'+(on?0:-1)+'" aria-controls="mt-grille" onclick="mtoChoisir(\''+o.id+'\')" ondblclick="mtoRenommer(\''+o.id+'\')">'+mtoEsc(o.nom)+'</button>'}).join('')
      +'</div>'
      +'<button type="button" class="mt-bt rond mto-plus" onclick="mtoNouveau()" aria-label="Nouvel onglet"'+(L.length>=MTO_MAX?' aria-disabled="true" data-tip="Dix onglets au plus"':' data-tip="Un onglet de plus (il part de celui qui est ouvert)"')+'>'+mtIco('plus')+'</button>'
      +'<button type="button" class="mt-bt rond mto-pl" id="mto-pl" onclick="mtoMenu(this)" aria-haspopup="menu" aria-expanded="'+!!MTO.menu+'" aria-label="Options de l’onglet « '+mtoEsc((mtoTab(P.ong)||{}).nom||'')+' »" data-tip="Renommer, dupliquer, supprimer l’onglet">'
        +'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg></button>'
    +'</div>'
    +'<button type="button" class="mt-bt mto-su'+(MTO.pan?' on':'')+'" id="mto-su" onclick="mtoSetups(this)" aria-haspopup="dialog" aria-expanded="'+MTO.pan+'" data-tip="Enregistre tes onglets et leurs blocs sur ton compte, recharge-les d’un clic">'+mtIco('etoile')+'<span>Mes setups</span></button>';
  var a=n.querySelector('.mto-t.on');if(a)try{a.scrollIntoView({block:'nearest',inline:'nearest'})}catch(_){}
}
(function(){
  var oc=mtCharpente;
  mtCharpente=function(){
    oc.apply(this,arguments);
    var t=document.getElementById('mt-tick');
    if(t&&!document.getElementById('mt-ongs')){var n=document.createElement('nav');n.className='mt-ongs';n.id='mt-ongs';n.setAttribute('aria-label','Onglets et setups');t.insertAdjacentElement('afterend',n)}
    mtoRendre();
  };
  var og=mtGrille;
  mtGrille=function(){var r=og.apply(this,arguments);var n=document.getElementById('mt-ongs');if(n&&(n.hidden!==mtoSw()))mtoRendre();return r};
  // Rétablir : l'onglet d'un modèle revient à son modèle (« News » à ses blocs de news), les autres à la salle par défaut.
  var orr=mtRetablir;
  mtRetablir=function(){
    if(mtoSw())return orr.apply(this,arguments);
    var P=mtPref(),t=mtoTab(P.ong);
    if(!t||!t.tpl)return orr.apply(this,arguments);
    P[P.format]=mtoDispoTpl(t.tpl,P.format,P.biblio);mtGarder();MT.cartePosee='';mtGrille();if(typeof mtEditRendre==='function')mtEditRendre();
  };
  // Échap : le menu de l'onglet ou le panneau des setups se ferme d'abord (avant de quitter le Mode Trading).
  if(typeof mtBibEchap==='function'){var oe=mtBibEchap;mtBibEchap=function(){if(mtoEchap())return true;return oe.apply(this,arguments)}}
})();
function mtoEchap(){
  if(MTO.menu){var b=document.getElementById('mto-pl');mtoFermerTout();if(b)try{b.focus()}catch(_){}return true}
  if(MTO.pan){var s=document.getElementById('mto-su');mtoFermerTout();if(s)try{s.focus()}catch(_){}return true}
  return false;
}

/* ── Les fenêtres posées sous un bouton (le menu de l'onglet, le panneau des setups) ── */
function mtoFermerTout(){
  ['mto-menu','mto-pan'].forEach(function(i){var e=document.getElementById(i);if(e)e.remove()});
  var had=MTO.menu||MTO.pan;MTO.menu=null;MTO.pan=false;
  if(MTO.fermer){document.removeEventListener('pointerdown',MTO.fermer,true);MTO.fermer=null}
  if(had){var a=document.getElementById('mto-pl');if(a)a.setAttribute('aria-expanded','false');var s=document.getElementById('mto-su');if(s){s.setAttribute('aria-expanded','false');s.classList.remove('on')}}
}
function mtoPoser(el,btn,droite){
  var m=document.getElementById('mt');if(!m)return;m.appendChild(el);
  var r=btn.getBoundingClientRect(),w=el.offsetWidth,vw=window.innerWidth;
  var x=droite?r.right-w:r.left;x=Math.max(8,Math.min(vw-w-8,x));
  el.style.left=Math.round(x)+'px';el.style.top=Math.round(r.bottom+8)+'px';
  // une fenêtre de l'app ouverte depuis là (confirmer, nommer) ne la ferme pas
  MTO.fermer=function(e){if(el.contains(e.target)||btn.contains(e.target)||(e.target.closest&&e.target.closest('.jda-ov')))return;mtoFermerTout()};
  setTimeout(function(){if(MTO.fermer)document.addEventListener('pointerdown',MTO.fermer,true)},0);
}
function mtoMenu(btn){
  if(MTO.menu){mtoFermerTout();return}
  mtoFermerTout();
  var P=mtPref(),t=mtoTab(P.ong);if(!t)return;
  var el=document.createElement('div');el.className='mto-menu';el.id='mto-menu';el.setAttribute('role','menu');el.setAttribute('aria-label','Options de l’onglet « '+t.nom+' »');
  var it=function(k,l,on,dis){return '<button type="button" role="menuitem" class="mto-mi'+(k==='sup'?' danger':'')+'"'+(dis?' aria-disabled="true"':'')+' onclick="'+on+'">'+l+'</button>'};
  el.innerHTML=it('ren','Renommer','mtoRenommer(\''+t.id+'\')')
    +it('dup','Dupliquer','mtoNouveau(true)',P.onglets.length>=MTO_MAX)
    +it('sup','Supprimer l’onglet','mtoSupprimer(\''+t.id+'\')',P.onglets.length<=1);
  el.addEventListener('keydown',function(e){
    var L=[].slice.call(el.querySelectorAll('[role=menuitem]')),i=L.indexOf(document.activeElement);
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();L[(i+(e.key==='ArrowDown'?1:-1)+L.length)%L.length].focus()}
    else if(e.key==='Tab'){mtoFermerTout()}
  });
  MTO.menu=t.id;btn.setAttribute('aria-expanded','true');mtoPoser(el,btn,true);
  var f=el.querySelector('[role=menuitem]');if(f)f.focus();
}

/* ── Tes setups (sur ton compte) ── */
function mtoListe(){var d=typeof getUserData==='function'?getUserData():null;return d&&Array.isArray(d.mtSetups)?d.mtSetups.filter(function(s){return s&&typeof s==='object'&&Array.isArray(s.onglets)}):[]}
function mtoEcrire(L){
  var d=typeof getUserData==='function'?getUserData():null;if(!d)return false;
  d.mtSetups=L;
  if(typeof jdSauverChamps==='function'&&jdSauverChamps(d,{mtSetups:d.mtSetups}))return true;
  window.jdSauverMuet=1;try{saveUserData(d)}catch(e){}finally{window.jdSauverMuet=0}
  return true;
}
function mtoDate(ms){try{return new Date(ms).toLocaleDateString('fr-FR',{day:'numeric',month:'short',timeZone:'Europe/Paris'})+' à '+new Date(ms).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'})}catch(_){return ''}}
function mtoPanHTML(){
  var L=mtoListe(),P=mtPref();
  return '<header><b id="mto-pan-t">Mes setups</b><span>Tes onglets et leurs blocs, gardés sur ton compte : sur tous tes appareils.</span></header>'
    +'<button type="button" class="mt-bt mto-enr" onclick="mtoEnregistrer()"'+(L.length>=MTO_SETUPS?' aria-disabled="true" data-tip="Douze setups au plus : supprime-en un d’abord"':'')+'>'+mtIco('plus')+'Enregistrer mon setup</button>'
    +'<p class="mto-ce">'+P.onglets.length+' onglet'+(P.onglets.length>1?'s':'')+' en ce moment : '+P.onglets.map(function(o){return mtoEsc(o.nom)}).join(', ')+'</p>'
    +(L.length?'<ul class="mto-li" aria-label="Tes setups enregistrés">'+L.map(function(s){
        var n=s.onglets.length;
        return '<li><div><b>'+mtoEsc(s.nom)+'</b><span>'+n+' onglet'+(n>1?'s':'')+(s.cree?' · '+mtoEsc(mtoDate(s.cree)):'')+'</span></div>'
          +'<button type="button" class="mt-bt mto-ch" onclick="mtoCharger(\''+mtoEsc(s.id)+'\')" aria-label="Charger le setup « '+mtoEsc(s.nom)+' »">Charger</button>'
          +'<button type="button" class="mt-bt rond mto-x" onclick="mtoOublier(\''+mtoEsc(s.id)+'\')" aria-label="Supprimer le setup « '+mtoEsc(s.nom)+' »" data-tip="Supprimer ce setup">'+mtIco('x')+'</button></li>'}).join('')+'</ul>'
      :'<p class="mto-vide">Aucun setup enregistré. Range tes onglets, puis enregistre-les pour les retrouver partout.</p>');
}
function mtoSetups(btn){
  if(MTO.pan){mtoFermerTout();return}
  mtoFermerTout();
  var el=document.createElement('div');el.className='mto-pan';el.id='mto-pan';el.setAttribute('role','dialog');el.setAttribute('aria-labelledby','mto-pan-t');
  el.innerHTML=mtoPanHTML();
  MTO.pan=true;btn.setAttribute('aria-expanded','true');btn.classList.add('on');mtoPoser(el,btn,true);
  var f=el.querySelector('.mto-enr');if(f)try{f.focus()}catch(_){}
}
function mtoPanMaj(){var el=document.getElementById('mto-pan');if(el){el.innerHTML=mtoPanHTML()}}
// Ce qu'un setup garde : les onglets (l'ouvert compris) et leurs deux formats, l'onglet ouvert, les éléments de la bibliothèque
// de la salle (pas ceux du Swing).
function mtoInstantane(){
  var P=mtPref(),sw=(P.sw&&P.sw.bib)||{},bib={};
  Object.keys(P.biblio||{}).forEach(function(k){if(!sw[k])bib[k]=P.biblio[k]});
  return {onglets:P.onglets.map(function(o){var a=o.id===P.ong;var x={id:o.id,nom:o.nom,mur:mtoCopie(a?P.mur:o.mur),colonne:mtoCopie(a?P.colonne:o.colonne)};if(o.tpl)x.tpl=o.tpl;return x}),ong:P.ong,biblio:mtoCopie(bib)||{}};
}
function mtoEnregistrer(){
  var L=mtoListe();if(L.length>=MTO_SETUPS){jdAlerte({titre:'Douze setups au plus',texte:'Supprime un setup pour en enregistrer un autre.'});return}
  if(typeof getUserData!=='function'||!getUserData()){jdAlerte({titre:'Pas encore connecté',texte:'Connecte-toi pour enregistrer ton setup sur ton compte.'});return}
  var P=mtPref(),t=mtoTab(P.ong);
  mtoFermerTout();
  jdDemander({titre:'Enregistrer mon setup',texte:'Tes '+P.onglets.length+' onglets et leurs blocs, à leur place, gardés sur ton compte.',etiquette:'Son nom',ph:'Ex. : Ma journée CPI',ok:'Enregistrer',requis:true,max:MTO_NOM}).then(function(v){
    var nom=mtoNom(v);if(!nom)return;
    var S=Object.assign({id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),nom:nom,cree:Date.now()},mtoInstantane());
    var L2=mtoListe().filter(function(s){return s.nom.toLowerCase()!==nom.toLowerCase()});
    L2.unshift(S);mtoEcrire(L2.slice(0,MTO_SETUPS));
    mtoDire('Setup « '+nom+' » enregistré');
    if(typeof jdToast==='function')try{jdToast('Setup « '+nom+' » enregistré')}catch(_){}
    var b=document.getElementById('mto-su');if(b)mtoSetups(b);
  });
}
function mtoCharger(id){
  var S=mtoListe().filter(function(s){return s.id===id})[0];if(!S)return;
  mtoFermerTout();
  jdConfirmer({titre:'Charger « '+S.nom+' » ?',texte:'Tes onglets actuels laissent la place aux '+S.onglets.length+' onglets de ce setup. Enregistre-les d’abord si tu veux les garder.',ok:'Charger'}).then(function(ok){
    if(!ok)return;
    var P=mtPref(),sw=(P.sw&&P.sw.bib)||{},bib={};
    Object.keys(P.biblio||{}).forEach(function(k){if(sw[k])bib[k]=P.biblio[k]});
    var B=mtoCopie(S.biblio)||{};Object.keys(B).forEach(function(k){if(!sw[k])bib[k]=B[k]});
    P.biblio=typeof mtBibPropre==='function'?mtBibPropre(bib):bib;
    var L=mtoCopie(S.onglets)||[],a=L.filter(function(o){return o&&o.id===S.ong})[0]||L[0];
    if(!a)return;
    P.onglets=L;P.ong=a.id;
    P.mur=mtoPropre(a,'mur',P.biblio);P.colonne=mtoPropre(a,'colonne',P.biblio);
    delete P._mto;mtoInit(P);mtGarder();MT.cartePosee='';
    mtoRendre();mtGrille();if(MT.edition&&typeof mtEditRendre==='function')mtEditRendre();
    mtoDire('Setup « '+S.nom+' » chargé');mtoFocus(P.ong);
  });
}
function mtoOublier(id){
  var S=mtoListe().filter(function(s){return s.id===id})[0];if(!S)return;
  jdConfirmer({titre:'Supprimer le setup « '+S.nom+' » ?',texte:'Tes onglets ouverts ne changent pas.',ok:'Supprimer',danger:true}).then(function(ok){
    if(!ok)return;mtoEcrire(mtoListe().filter(function(s){return s.id!==id}));mtoPanMaj();
    var f=document.querySelector('#mto-pan .mto-enr')||document.getElementById('mto-su');if(f)try{f.focus()}catch(_){}
  });
}
// L'adresse : /app/mode-trading/<onglet> (adresses.js) ; l'onglet du slug s'il existe.
function mtoSlugActif(){if(mtoSw()||typeof MT==='undefined'||!MT.ouvert)return '';var P=mtPref(),L=P.onglets||[];return L.length&&L[0].id!==P.ong?P.ong:''}
function mtoAller(slug){if(!slug||mtoSw())return;if(mtoTab(slug))mtoChoisir(slug,false)}
// Le retour du navigateur vers /app/mode-trading : le premier onglet.
function mtoPremier(){if(mtoSw())return;var P=mtPref(),L=P.onglets||[];if(L.length&&P.ong!==L[0].id)mtoChoisir(L[0].id,false)}
