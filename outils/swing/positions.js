/* ═══ MINOTOR — LES POSITIONS SWING : LES FEUILLES (outils/swing/positions.js) ═══
   Le carnet du cockpit Swing (outils/swing/swing.js, data.swing.positions) : ouvrir ou modifier une position, déplacer son
   stop, la clôturer, le menu ⋯. Une feuille d'Apple (#sw-f, dialogue modal, le focus gardé dedans ; au téléphone, une
   feuille qui monte du bas), rien de natif : les dates et les heures passent par le calendrier et l'horloge maison (v11),
   les choix par des tuiles et des sélecteurs segmentés, les bulles par data-tip. Échap ou × avec des changements →
   jdConfirmer. ⌘ / Ctrl + Entrée enregistre.
   Une position : {id, sym (un contrat du CME, sinon le symbole Yahoo d'un autre actif : y, nom, pv = la valeur d'un point en
   $), sens 'long' | 'short', qty (par compte), comptes [clés des comptes], entree, date, heure (Paris), stop, stop0 (le stop
   de départ : il fait le R), cibles [jusqu'à trois], these, invalid, cree, maj, stops [{t, v}] (l'historique du stop),
   ferme {prix, date, heure, motif} une fois clôturée}. Une position clôturée entre dans le solde de ses comptes : son résultat
   net (frais de la firme déduits) devient une séance swing datée du jour de sa clôture (outils/swing/sw-comptes.js, swcSync) ;
   la comptabilité, elle, n'est pas touchée. La feuille sert aussi à « Tes comptes en swing » (o.type = 'comptes'). */

var SWF={o:null,sale:false,avant:null};
function swfId(){return 'p'+Date.now().toString(36)+Math.floor(Math.random()*1e5).toString(36)}
function swfNum(s){
  if(s==null)return NaN;
  var t=String(s).trim().replace(/\s/g,'').replace(/[  ]/g,'');
  if(!t)return NaN;
  // « 29,391.25 » (américain) ou « 29 391,25 » (français) : la dernière virgule ou le dernier point fait les décimales.
  if(/,\d{1,2}$/.test(t)&&!/\.\d+,/.test(t))t=t.replace(/\./g,'').replace(',','.');else t=t.replace(/,/g,'');
  var n=parseFloat(t);return isFinite(n)?n:NaN;
}
function swfNow(){var p=swParts(Date.now(),'Europe/Paris');return {iso:p.iso,h:swPad(p.h)+':'+swPad(p.mi)}}
function swfVal(id){var e=document.getElementById(id);return e?e.value:''}

/* ─── La feuille ─── */
function swfMonter(){
  var ov=document.getElementById('sw-f');
  if(!ov){
    ov=document.createElement('div');ov.id='sw-f';ov.className='sw-f';ov.setAttribute('data-casse','non');
    ov.innerHTML='<div class="sw-f-box" role="dialog" aria-modal="true" aria-labelledby="sw-f-t"></div>';
    ov.addEventListener('mousedown',function(e){if(e.target===ov)swfFermer()});
    ov.addEventListener('keydown',swfTouche);
    ov.addEventListener('input',function(e){SWF.sale=true;swfMaj(e.target)});
    ov.addEventListener('click',swfClic);
    document.body.appendChild(ov);
  }
  return ov;
}
function swfOuvrirAvec(html,o){
  var ov=swfMonter(),box=ov.querySelector('.sw-f-box');
  SWF.avant=document.activeElement;SWF.sale=false;SWF.o=o;
  box.innerHTML=html;
  ov.classList.add('on');document.documentElement.classList.add('sw-f-ouv');
  var app=document.querySelector('.app')||document.getElementById('app');
  setTimeout(function(){var f=box.querySelector('[data-auto]')||box.querySelector('input,button:not([disabled])');if(f)f.focus({preventScroll:true})},swCalme()?0:60);
  swfMaj();
}
function swfFermer(force){
  var ov=document.getElementById('sw-f');if(!ov||!ov.classList.contains('on'))return;
  if(!force&&SWF.sale&&typeof jdConfirmer==='function'){
    jdConfirmer({titre:'Abandonner les changements ?',texte:(SWF.o&&SWF.o.perdu)||'Ce que tu as saisi pour cette position sera perdu.',ok:'Abandonner',annuler:'Continuer',danger:true}).then(function(r){if(r)swfFermer(true)});
    return;
  }
  ov.classList.remove('on');document.documentElement.classList.remove('sw-f-ouv');
  SWF.o=null;SWF.sale=false;
  var a=SWF.avant;SWF.avant=null;
  if(a&&a.isConnected)a.focus({preventScroll:true});
}
function swfTouche(e){
  if(e.key==='Escape'){if(document.querySelector('.jd-cal.on,.jd-cf-pop.on,.jda-ov'))return;e.preventDefault();swfFermer();return}
  if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();swfEnregistrer();return}
  if(e.key==='Tab'){
    var box=document.querySelector('#sw-f .sw-f-box'),L=[].slice.call(box.querySelectorAll('button:not([disabled]),input:not([disabled]):not([type="hidden"]),textarea,[tabindex="0"]')).filter(function(x){return x.offsetParent!==null});
    if(!L.length)return;var i=L.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();L[L.length-1].focus()}else if(!e.shiftKey&&i===L.length-1){e.preventDefault();L[0].focus()}
    return;
  }
  var t=e.target,rg=t.closest&&t.closest('[role="radiogroup"]');
  if(rg&&t.getAttribute('role')==='radio'&&/^(ArrowLeft|ArrowRight|ArrowUp|ArrowDown|Home|End)$/.test(e.key)){
    var L2=[].slice.call(rg.querySelectorAll('[role="radio"]')),k=L2.indexOf(t),j=e.key==='Home'?0:e.key==='End'?L2.length-1:/Right|Down/.test(e.key)?Math.min(L2.length-1,k+1):Math.max(0,k-1);
    e.preventDefault();if(j!==k){L2[j].focus();L2[j].click()}
  }
}
function swfClic(e){
  var b=e.target.closest('[data-swf]');if(!b)return;
  var a=b.getAttribute('data-swf'),o=SWF.o;if(!o)return;
  if(a==='x')return swfFermer();
  if(a==='ok')return swfEnregistrer();
  if(a==='cmode'){o.m[b.getAttribute('data-k')]=b.getAttribute('data-v');SWF.sale=true;swfRedessiner();return}
  if(a==='cfin'){o.fin=!o.fin;swfRedessiner();var f=document.querySelector('#sw-f [data-swf="cfin"]');if(f)f.focus({preventScroll:true});return}
  if(a==='voirsc'){o.voirSc=!o.voirSc;swfRedessiner();var v=document.querySelector('#sw-f [data-swf="voirsc"]');if(v)v.focus({preventScroll:true});return}
  if(a==='voirdm'){o.voirDm=!o.voirDm;swfRedessiner();var vd=document.querySelector('#sw-f [data-swf="voirdm"]');if(vd)vd.focus({preventScroll:true});return}
  if(a==='inst'){o.sym=b.getAttribute('data-v');SWF.sale=true;swfRedessiner();return}
  if(a==='sens'){o.sens=b.getAttribute('data-v');SWF.sale=true;swfRedessiner();return}
  if(a==='motif'){o.motif=b.getAttribute('data-v');SWF.sale=true;swfRedessiner();return}
  if(a==='qty'){var q=Math.max(1,Math.min(999,(+swfVal('swf-qty')||1)+(+b.getAttribute('data-v'))));document.getElementById('swf-qty').value=q;SWF.sale=true;swfMaj();return}
  if(a==='cpt'){var k=b.getAttribute('data-v'),i=o.comptes.indexOf(k);if(i>=0)o.comptes.splice(i,1);else o.comptes.push(k);SWF.sale=true;swfRedessiner();return}
  if(a==='grp'){var L=(b.getAttribute('data-v')||'').split('|').filter(Boolean),tous=L.every(function(x){return o.comptes.indexOf(x)>=0});
    if(tous)o.comptes=o.comptes.filter(function(x){return L.indexOf(x)<0});else L.forEach(function(x){if(o.comptes.indexOf(x)<0)o.comptes.push(x)});SWF.sale=true;swfRedessiner();return}
  if(a==='cours'){var c=swfCours(o);if(c){var el=document.getElementById(b.getAttribute('data-v'));if(el){el.value=swPx(c.p,o.sym).replace(/,/g,'');SWF.sale=true;swfMaj()}}return}
  if(a==='bkeven'){var p=swfPosition(o.id);if(p){document.getElementById('swf-stop').value=String(p.entree);SWF.sale=true;swfMaj()}return}
  if(a==='taille'){var n=+b.getAttribute('data-v');if(n>0){document.getElementById('swf-qty').value=n;SWF.sale=true;swfMaj()}return}
}
// Redessiner en gardant ce qui est tapé (les choix par tuiles redessinent la feuille).
function swfRedessiner(){
  var o=SWF.o;if(!o)return;
  ['entree','stop','c1','c2','c3','these','invalid','qty','date','heure','y','nom','pv','prix'].forEach(function(k){var e=document.getElementById('swf-'+k);if(e)o['_'+k]=e.value});
  var a=document.activeElement,f=a&&a.getAttribute&&a.getAttribute('data-ff');
  var box=document.querySelector('#sw-f .sw-f-box');if(!box)return;
  box.innerHTML=o.type==='fermer'?swfFermerHTML(o):o.type==='stop'?swfStopHTML(o):o.type==='comptes'?swcChoixHTML(o):swfPosHTML(o);
  if(f){var n=box.querySelector('[data-ff="'+f+'"]');if(n)n.focus({preventScroll:true})}
  swfMaj();
}
function swfPosition(id){return swS().positions.filter(function(p){return p&&p.id===id})[0]||null}
function swfCours(o){return swCours({sym:o.sym==='_autre'?(swfVal('swf-y')||o._y||''):o.sym,y:swfVal('swf-y')||o._y})}
function swfV(o,k,def){var e=document.getElementById('swf-'+k);return e?e.value:o['_'+k]!=null?o['_'+k]:def}

/* ─── Ouvrir ou modifier une position ─── */
function swPosOuvrir(id,pre){
  var d=getUserData()||{},p=id?swfPosition(id):null,n=swfNow(),S=swS(d);
  var mk=swMarche(),pref=S.pref.sym||(d.eqProfil&&d.eqProfil.contrat==='micro'?'M'+mk.replace(/^RTY$/,'2K'):mk);
  if(pref==='M2K'||pref==='MRTY')pref='M2K';
  if(!SW_CT[pref])pref='MNQ';
  var o=p?{type:'pos',id:p.id,sym:SW_CT[p.sym]?p.sym:'_autre',sens:p.sens||'long',comptes:(p.comptes||[]).slice(),
      _qty:p.qty,_entree:p.entree,_stop:p.stop!=null?p.stop:'',_c1:(p.cibles||[])[0]||'',_c2:(p.cibles||[])[1]||'',_c3:(p.cibles||[])[2]||'',_these:p.these||'',_invalid:p.invalid||'',
      _date:p.date||n.iso,_heure:p.heure||n.h,_y:SW_CT[p.sym]?'':(p.y||p.sym||''),_nom:p.nom||'',_pv:p.pv||''}
    :{type:'pos',id:null,sym:pref,sens:'long',comptes:(pre&&pre.comptes||[]).filter(function(k){return d.accounts&&d.accounts[k]}),_qty:1,_date:n.iso,_heure:n.h};
  swfOuvrirAvec(swfPosHTML(o),o);
}
function swfTuile(x,on,attr){return '<button type="button" class="swf-ti'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" '+attr+'>'+x+'</button>'}
function swfPosHTML(o){
  var d=getUserData()||{},A=d.accounts||{},C=swComptes(d),autre=o.sym==='_autre';
  var insts='<div class="swf-ins" role="radiogroup" aria-label="L’actif">'+SW_CT_ORDRE.map(function(k){var C2=SW_CT[k];
      return swfTuile('<b>'+k+'</b><em>'+C2.n.replace(/^E-mini |^Micro /,function(m){return m==='Micro '?'Micro ':''})+'</em>',o.sym===k,'data-swf="inst" data-v="'+k+'" data-ff="i-'+k+'" data-tip="'+swE(C2.n+' · '+(C2.pv>=1?'$'+C2.pv:'$'+String(C2.pv).replace('.',','))+' le point')+'"')}).join('')
    +swfTuile('<b>Autre</b><em>action, crypto…</em>',autre,'data-swf="inst" data-v="_autre" data-ff="i-autre" data-tip="Un autre actif : son symbole Yahoo (NVDA, BTC-USD, EURUSD=X…) et la valeur d’un point en dollars"')+'</div>';
  var autreH=autre?'<div class="swf-row trois"><label class="swf-ch">Symbole<input id="swf-y" data-ff="y" autocomplete="off" spellcheck="false" placeholder="NVDA, BTC-USD…" value="'+swE(swfV(o,'y',''))+'"/></label>'
    +'<label class="swf-ch">Nom<input id="swf-nom" data-ff="nom" autocomplete="off" placeholder="Facultatif" value="'+swE(swfV(o,'nom',''))+'"/></label>'
    +'<label class="swf-ch">Valeur d’un point ($)<input id="swf-pv" data-ff="pv" inputmode="decimal" autocomplete="off" placeholder="1" value="'+swE(swfV(o,'pv',''))+'"/></label></div>':'';
  var sens='<div class="sw-seg grand" role="radiogroup" aria-label="Le sens">'+[['long','Long','À l’achat'],['short','Short','À la vente']].map(function(x){var on=o.sens===x[0];
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-swf="sens" data-v="'+x[0]+'" data-ff="s-'+x[0]+'">'+x[1]+'<em>'+x[2]+'</em></button>'}).join('')+'</div>';
  var groupes=[];try{groupes=typeof lkListe==='function'?lkListe(d):[]}catch(_){groupes=[]}
  groupes=groupes.filter(function(g){return g.comptes.filter(function(k){return C.some(function(c){return c.k===k})}).length>=2});
  // Les comptes démo (outils/demo/) à part, dans « Tes comptes démo », après les autres : jamais cochés d'office (sauf ouverte
  // depuis un compte démo, qui arrive coché), et leurs groupes linkés avec eux (un groupe ne mêle jamais réel et démo).
  var dmK=function(k){return typeof estDemo==='function'&&estDemo(A[k])},Cdm=C.filter(function(c){return dmK(c.k)});
  if(Cdm.length){
    C=C.filter(function(c){return !dmK(c.k)});
    var Lg=typeof dmopLiens==='function'?dmopLiens(function(k){return Cdm.concat(C).some(function(c){return c.k===k})},d):[];
    groupes=Lg.filter(function(g){return !g.demo&&g.m.length>=2}).map(function(g){return {id:g.id,nom:g.l.nom,comptes:g.m}});
    var grDm=Lg.filter(function(g){return g.demo&&g.m.length>=2}).map(function(g){return {id:g.id,nom:g.l.nom,comptes:g.m}});
  }
  // Les comptes du swing (et des deux modes) d'abord ; ceux du scalping seul se montrent à la demande — en cocher un le
  // fait passer dans les deux modes (sw-comptes.js).
  var po=typeof swcPortes==='function'?swcPortes(d):{}, md=function(k){return typeof jdCompteMode==='function'?jdCompteMode(k,d,po):'deux'};
  var Csw=C.filter(function(c){return md(c.k)!=='scalping'}), Csc=C.filter(function(c){return md(c.k)==='scalping'});
  var scVu=o.voirSc||!Csw.length||Csc.some(function(c){return o.comptes.indexOf(c.k)>=0});
  var dmVu=Cdm.length&&(o.voirDm||!C.length||Cdm.some(function(c){return o.comptes.indexOf(c.k)>=0}));
  var bouton=function(c){var on=o.comptes.indexOf(c.k)>=0,dm=dmK(c.k);
      return '<button type="button" class="swf-c'+(on?' on':'')+(dm?' demo':'')+'" aria-pressed="'+on+'" data-swf="cpt" data-v="'+swE(c.k)+'" data-ff="c-'+swE(c.k)+'">'+swLogo(c.a.propFirm,'sw-lg')+'<b>'+swE(swNom(c.k))+'</b>'
        +(dm&&typeof jdDemoPil==='function'?jdDemoPil():'<em>'+swPhase(c.a)+'</em>')+'</button>'};
  var gbouton=function(g,dm){var L=g.comptes.filter(function(k){return A[k]}),tous=L.every(function(k){return o.comptes.indexOf(k)>=0});
      return '<button type="button" class="swf-c grp'+(tous?' on':'')+(dm?' demo':'')+'" aria-pressed="'+tous+'" data-swf="grp" data-v="'+swE(L.join('|'))+'" data-ff="g-'+swE(g.id)+'">'+swSF('link')+'<b>'+swE(g.nom||'Groupe linké')+'</b><em>'+L.length+'</em></button>'};
  var cpt='<div class="swf-cpt" role="group" aria-label="Les comptes">'
    +groupes.map(function(g){return gbouton(g,false)}).join('')
    +Csw.map(bouton).join('')
    +(Csc.length&&Csw.length?'<button type="button" class="swf-c swf-sc" data-swf="voirsc" aria-expanded="'+(scVu?'true':'false')+'" data-ff="voirsc">'+swSF(scVu?'chevron_up':'chevron_down')+'<b>'+(scVu?'Masquer':'Tes')+' comptes en scalping</b><em>'+Csc.length+'</em></button>':'')
    +(scVu?Csc.map(bouton).join(''):'')
    +(Cdm.length&&C.length?'<button type="button" class="swf-c swf-sc swf-dm" data-swf="voirdm" aria-expanded="'+(dmVu?'true':'false')+'" data-ff="voirdm">'+swSF(dmVu?'chevron_up':'chevron_down')+'<b>'+(dmVu?'Masquer tes':'Tes')+' comptes démo</b><em>'+Cdm.length+'</em></button>':'')
    +(dmVu?(grDm||[]).map(function(g){return gbouton(g,true)}).join('')+Cdm.map(bouton).join(''):'')
    +(C.length||Cdm.length?'':'<p class="swf-note">Aucun compte de prop firm actif : la position reste hors compte Minotor.</p>')+'</div>'
    +(Csc.some(function(c){return o.comptes.indexOf(c.k)>=0})||Cdm.some(function(c){return o.comptes.indexOf(c.k)>=0&&md(c.k)==='scalping'})?'<p class="swf-note">Un compte du scalping coché passe dans les deux modes : son solde comptera aussi cette position.</p>':'');
  var num=function(id,lab,ph,extra){return '<label class="swf-ch">'+lab+'<span class="swf-in"><input id="swf-'+id+'" data-ff="'+id+'" inputmode="decimal" autocomplete="off" placeholder="'+(ph||'')+'" value="'+swE(swfV(o,id,''))+'"/>'+(extra||'')+'</span></label>'};
  var auCours=function(id){return '<button type="button" class="swf-mini" data-swf="cours" data-v="swf-'+id+'" data-tip="Le cours actuel">Au cours</button>'};
  var h='<header class="swf-h"><h2 id="sw-f-t">'+(o.id?'Modifier la position':'Ouvrir une position')+'</h2><button type="button" class="sw-rond" data-swf="x" aria-label="Fermer">'+swSF('xmark')+'</button></header>'
    +'<div class="swf-c-b">'
      +'<section class="swf-g"><p class="swf-gt">L’actif</p>'+insts+autreH+'</section>'
      +'<section class="swf-g"><p class="swf-gt">Le sens et la taille</p><div class="swf-row deux">'+sens
        +'<div class="swf-ch">Contrats par compte<span class="swf-qty"><button type="button" class="sw-rond" data-swf="qty" data-v="-1" aria-label="Un de moins">'+swSF('minus')+'</button>'
        +'<input id="swf-qty" data-ff="qty" inputmode="numeric" autocomplete="off" aria-label="Contrats par compte" value="'+swE(swfV(o,'qty',1))+'"/>'
        +'<button type="button" class="sw-rond" data-swf="qty" data-v="1" aria-label="Un de plus">'+swSF('plus')+'</button></span></div></div></section>'
      +'<section class="swf-g"><p class="swf-gt">Sur quels comptes</p>'+cpt+'</section>'
      +'<section class="swf-g"><p class="swf-gt">Le plan</p>'
        +'<div class="swf-row trois">'+num('entree','Entrée','',auCours('entree'))
          +'<label class="swf-ch">Date<input id="swf-date" data-ff="date" type="date" value="'+swE(swfV(o,'date',''))+'" max="'+swAuj()+'"/></label>'
          +'<label class="swf-ch">Heure (Paris)<input id="swf-heure" data-ff="heure" type="time" value="'+swE(swfV(o,'heure',''))+'"/></label></div>'
        +'<div class="swf-row trois">'+num('stop','Stop','Conseillé')+'<div class="swf-aide" id="swf-aide-stop" aria-live="polite"></div></div>'
        +'<div class="swf-row trois">'+num('c1','Cible 1','Facultatif')+num('c2','Cible 2','Facultatif')+num('c3','Cible 3','Facultatif')+'</div>'
        +'<div class="swf-aide" id="swf-aide-r" aria-live="polite"></div>'
        +'<div id="swf-taille"></div>'
      +'</section>'
      +'<section class="swf-g"><p class="swf-gt">Ta thèse</p><label class="swf-ch">Pourquoi cette position<textarea id="swf-these" data-ff="these" rows="2" maxlength="400" placeholder="Ce que tu vois, ce que tu attends">'+swE(swfV(o,'these',''))+'</textarea></label>'
        +'<label class="swf-ch">Elle est invalidée si…<input id="swf-invalid" data-ff="invalid" maxlength="160" autocomplete="off" placeholder="Une clôture daily sous…" value="'+swE(swfV(o,'invalid',''))+'"/></label></section>'
    +'</div>'
    +'<footer class="swf-p"><p class="swf-msg" id="swf-msg" role="alert"></p><button type="button" class="sw-btn" data-swf="x">Annuler</button><button type="button" class="sw-btn dore" data-swf="ok" id="swf-ok">'+(o.id?'Enregistrer':'Ouvrir la position')+'</button></footer>';
  return h;
}
// Ce que la saisie veut dire, à mesure : la distance au stop, le risque face au drawdown, les R des cibles, la taille conseillée.
function swfMaj(){
  var o=SWF.o;if(!o)return;
  var m=document.getElementById('swf-msg');if(m&&!SWF.erreur)m.textContent='';
  if(o.type==='fermer')return swfFermerMaj(o);
  if(o.type==='stop')return swfStopMaj(o);
  if(o.type==='comptes')return;
  var p=swfLire(o),aS=document.getElementById('swf-aide-stop'),aR=document.getElementById('swf-aide-r'),aT=document.getElementById('swf-taille');
  if(!aS)return;
  var I=swInst(p),d=getUserData()||{},A=d.accounts||{};
  if(swNum(p.entree)&&swNum(p.stop)&&p.stop!==p.entree){
    var dist=Math.abs(p.entree-p.stop),r1=(p.entree-p.stop)*swDir(p)*I.pv*(p.qty||1);
    var mk=I.c&&SW_MK[I.c]?I.c:null,J=mk?swDaily(swD('j',mk),SW_MK[mk].trim):null;
    var pire=null;(p.comptes||[]).forEach(function(k){var E=swDD(A[k]);if(E&&E.room>0){var q=r1/E.room;if(!pire||q>pire.q)pire={k:k,q:q,room:E.room}}});
    aS.innerHTML=r1<=0?'<span class="t-ora">Pour un '+(p.sens==='short'?'short':'long')+', le stop se place '+(p.sens==='short'?'au-dessus':'au-dessous')+' de l’entrée.</span>'
      :'<b>'+swPts(dist,p.sym).replace(/^\+/,'')+'</b>'+(J&&J.atr?' · '+(dist/J.atr).toFixed(1).replace('.',',')+' ATR':'')+' · risque <b>'+swUsd(r1)+'</b> par compte'
        +(pire?' · <b class="'+(pire.q>=.5?'t-neg':pire.q>=.25?'t-ora':'')+'">'+Math.round(pire.q*100)+' %</b> du drawdown restant de '+swE(swNom(pire.k)):'');
    var cib=[p.c1,p.c2,p.c3].filter(swNum);
    aR.innerHTML=cib.length?cib.map(function(c,i){var r=(c-p.entree)*swDir(p)/dist;return 'C'+(i+1)+' <b class="'+(r>0?'':'t-ora')+'">'+(r>0?'+':'')+r.toFixed(1).replace('.',',')+' R</b>'}).join(' · ')+(cib.some(function(c){return (c-p.entree)*swDir(p)<=0})?' · <span class="t-ora">une cible est du mauvais côté</span>':''):'';
    // La taille que permet ton plan de la semaine (la part du drawdown restant par position).
    var pl=swPlan(d),F=swFeu(swLectures(),pl&&swNum(pl.forme)?pl.forme:null),rm=F.feu?swRisqueMax(F.feu,d):null;
    if(rm!=null&&pire&&r1>0){
      var par1=dist*I.pv,max=Math.floor(pire.room*rm/100/par1);
      aT.innerHTML='<p class="swf-plan">'+swSF('calendar')+'<span>Ton plan de la semaine ('+SW_FEUX[F.feu].l.toLowerCase()+') : '+(rm?rm+' % du drawdown restant au plus, soit '+swUsd(pire.room*rm/100)+' sur '+swE(swNom(pire.k))+' — '
        +(max>=1?'<b>'+swPlur(max,'contrat')+'</b> au plus avec ce stop':'<b class="t-ora">même un contrat dépasse</b> avec ce stop'):'aucune nouvelle position cette semaine')+'</span>'
        +(max>=1&&max!==p.qty?'<button type="button" class="swf-mini" data-swf="taille" data-v="'+max+'">Prendre '+max+'</button>':'')+'</p>';
    }else aT.innerHTML='';
  }else{
    aS.innerHTML=swNum(p.entree)?'<span class="sw-mut">Sans stop, la perte n’a pas de limite : un gap la prend en entier.</span>':'';
    aR.innerHTML='';aT.innerHTML='';
  }
}
function swfLire(o){
  var autre=o.sym==='_autre',y=String(swfVal('swf-y')||'').trim().toUpperCase();
  var p={sym:autre?y:o.sym,y:autre?y:undefined,nom:autre?String(swfVal('swf-nom')||'').trim():undefined,pv:autre?(swfNum(swfVal('swf-pv'))||1):undefined,
    sens:o.sens,qty:Math.max(1,Math.round(swfNum(swfVal('swf-qty'))||1)),comptes:o.comptes.slice(),
    entree:swfNum(swfVal('swf-entree')),stop:swfNum(swfVal('swf-stop')),c1:swfNum(swfVal('swf-c1')),c2:swfNum(swfVal('swf-c2')),c3:swfNum(swfVal('swf-c3')),
    date:swfVal('swf-date'),heure:swfVal('swf-heure'),these:String(swfVal('swf-these')||'').trim(),invalid:String(swfVal('swf-invalid')||'').trim()};
  return p;
}
function swfErreur(t,id){
  var m=document.getElementById('swf-msg');if(m)m.textContent=t;
  SWF.erreur=true;setTimeout(function(){SWF.erreur=false},50);
  if(id){var e=document.getElementById(id);if(e){e.focus();e.closest('.swf-ch')&&e.closest('.swf-ch').classList.add('err');setTimeout(function(){var c=e.closest('.swf-ch');if(c)c.classList.remove('err')},2400)}}
}
function swfEnregistrer(){
  var o=SWF.o;if(!o)return;
  if(o.type==='fermer')return swfFermerOk(o);
  if(o.type==='stop')return swfStopOk(o);
  if(o.type==='comptes')return swcChoixOk(o);
  var p=swfLire(o);
  if(o.sym==='_autre'&&!/^[\^A-Z0-9][A-Z0-9.\-=^]{0,19}$/.test(p.sym))return swfErreur('Donne le symbole de l’actif, tel que l’écrit Yahoo Finance (NVDA, BTC-USD, EURUSD=X).','swf-y');
  if(!swNum(p.entree)||p.entree<=0)return swfErreur('Le prix d’entrée manque.','swf-entree');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(p.date))return swfErreur('La date d’entrée manque.','swf-date');
  if(p.date>swAuj())return swfErreur('La date d’entrée ne peut pas être dans le futur.','swf-date');
  if(swNum(p.stop)&&(p.stop-p.entree)*swDir(p)>=0&&!o.id)return swfErreur('Pour un '+(p.sens==='short'?'short':'long')+', le stop se place '+(p.sens==='short'?'au-dessus':'au-dessous')+' de l’entrée.','swf-stop');
  var cib=[p.c1,p.c2,p.c3].filter(swNum);
  if(cib.some(function(c){return (c-p.entree)*swDir(p)<=0}))return swfErreur('Une cible est du mauvais côté de l’entrée.','swf-c1');
  var now=Date.now();
  swEcrire(function(S){
    var x=o.id?S.positions.filter(function(q){return q.id===o.id})[0]:null;
    if(!x){x={id:swfId(),cree:now,stops:[]};S.positions.push(x)}
    var avantStop=x.stop;
    x.sym=p.sym;if(o.sym==='_autre'){x.y=p.y;x.nom=p.nom||'';x.pv=p.pv}else{delete x.y;delete x.nom;delete x.pv}
    x.sens=p.sens;x.qty=p.qty;x.comptes=p.comptes;x.entree=p.entree;x.date=p.date;x.heure=/^\d{2}:\d{2}$/.test(p.heure)?p.heure:'';
    if(swNum(p.stop)){x.stop=p.stop;if(!swNum(+x.stop0)||!o.id)x.stop0=p.stop;if(avantStop!==p.stop){if(!Array.isArray(x.stops))x.stops=[];x.stops.push({t:swfNow().iso+' '+swfNow().h,v:p.stop})}}
    else{delete x.stop;if(!o.id)delete x.stop0}
    x.cibles=cib;x.these=p.these;x.invalid=p.invalid;x.maj=now;
    S.pref.sym=o.sym==='_autre'?S.pref.sym:o.sym;
  },function(d){(p.comptes||[]).forEach(function(k){var a=d.accounts&&d.accounts[k];if(a&&a.mode==='scalping')a.mode='deux'})});
  SWF.sale=false;swfFermer(true);
  swChargerTout();swMaj(['pos']);
}

/* ─── Déplacer le stop ─── */
function swPosStop(id){
  var p=swfPosition(id);if(!p)return;
  var o={type:'stop',id:id,sym:p.sym,_stop:p.stop!=null?p.stop:''};
  swfOuvrirAvec(swfStopHTML(o),o);
}
function swfStopHTML(o){
  var p=swfPosition(o.id);if(!p)return '';
  var I=swInst(p);
  return '<header class="swf-h"><h2 id="sw-f-t">Déplacer le stop · '+swE(I.court)+' '+(p.sens==='short'?'short':'long')+'</h2><button type="button" class="sw-rond" data-swf="x" aria-label="Fermer">'+swSF('xmark')+'</button></header>'
    +'<div class="swf-c-b"><section class="swf-g"><p class="swf-gt">Le stop</p>'
      +'<div class="swf-row deux"><label class="swf-ch">Nouveau stop<span class="swf-in"><input id="swf-stop" data-ff="stop" data-auto="1" inputmode="decimal" autocomplete="off" value="'+swE(swfV(o,'stop',''))+'"/></span></label>'
      +'<div class="swf-ch">Raccourci<span class="swf-qty"><button type="button" class="swf-mini" data-swf="bkeven">Au point mort ('+swPx(+p.entree,p.sym)+')</button></span></div></div>'
      +'<div class="swf-aide" id="swf-aide-stop" aria-live="polite"></div>'
      +(p.stops&&p.stops.length>1?'<p class="swf-note">Historique : '+p.stops.slice(-4).map(function(s){return swPx(+s.v,p.sym)+' ('+swE(String(s.t).slice(5,10).split('-').reverse().join('/')+')')}).join(' → ')+'</p>':'')
    +'</section></div>'
    +'<footer class="swf-p"><p class="swf-msg" id="swf-msg" role="alert"></p><button type="button" class="sw-btn" data-swf="x">Annuler</button><button type="button" class="sw-btn dore" data-swf="ok">Déplacer le stop</button></footer>';
}
function swfStopMaj(o){
  var p=swfPosition(o.id),a=document.getElementById('swf-aide-stop');if(!p||!a)return;
  var st=swfNum(swfVal('swf-stop')),I=swInst(p),c=swCours(p);
  if(!swNum(st)){a.innerHTML='<span class="sw-mut">Sans stop, la perte n’a pas de limite.</span>';return}
  var r1=(p.entree-st)*swDir(p)*I.pv*(+p.qty||1),n=swNbC(p),R=swR0(p);
  var mauvais=c&&(swDir(p)>0?st>=c.p:st<=c.p);
  a.innerHTML=(mauvais?'<span class="t-ora">Ce stop est déjà dépassé par le cours ('+swPx(c.p,p.sym)+').</span> ':'')
    +(r1>0?'Risque <b>'+swUsd(r1*n)+'</b>'+(R?' · '+((st-p.entree)*swDir(p)/R).toFixed(1).replace('.',',').replace('-','−')+' R':'')
      :r1<0?'Gain verrouillé <b class="t-pos">'+swUsd(-r1*n)+'</b>'+(R?' · +'+((st-p.entree)*swDir(p)/R).toFixed(1).replace('.',',')+' R':''):'Au point mort : <b>plus de risque</b> au stop');
}
function swfStopOk(o){
  var st=swfNum(swfVal('swf-stop'));
  if(!swNum(st)||st<=0)return swfErreur('Donne le nouveau stop.','swf-stop');
  swEcrire(function(S){var x=S.positions.filter(function(q){return q.id===o.id})[0];if(!x)return;
    if(!swNum(+x.stop0)&&swNum(+x.stop))x.stop0=x.stop;if(!swNum(+x.stop0))x.stop0=st;
    x.stop=st;x.maj=Date.now();if(!Array.isArray(x.stops))x.stops=[];x.stops.push({t:swfNow().iso+' '+swfNow().h,v:st})});
  SWF.sale=false;swfFermer(true);swMaj(['pos']);
}

/* ─── Clôturer ─── */
function swPosFermer(id){
  var p=swfPosition(id);if(!p)return;
  var n=swfNow(),c=swCours(p);
  var o={type:'fermer',id:id,sym:p.sym,motif:'main',_prix:c?swPx(c.p,p.sym).replace(/,/g,''):'',_date:n.iso,_heure:n.h};
  swfOuvrirAvec(swfFermerHTML(o),o);
}
function swfFermerHTML(o){
  var p=swfPosition(o.id);if(!p)return '';
  var I=swInst(p);
  var mot='<div class="sw-seg" role="radiogroup" aria-label="Pourquoi">'+[['cible','Cible'],['stop','Stop'],['invalid','Thèse invalidée'],['main','À la main']].map(function(x){var on=o.motif===x[0];
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-swf="motif" data-v="'+x[0]+'" data-ff="m-'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>';
  return '<header class="swf-h"><h2 id="sw-f-t">Clôturer · '+swE(I.court)+' '+(p.sens==='short'?'short':'long')+'</h2><button type="button" class="sw-rond" data-swf="x" aria-label="Fermer">'+swSF('xmark')+'</button></header>'
    +'<div class="swf-c-b"><section class="swf-g"><p class="swf-gt">La sortie</p>'
      +'<div class="swf-row trois"><label class="swf-ch">Prix de sortie<span class="swf-in"><input id="swf-prix" data-ff="prix" data-auto="1" inputmode="decimal" autocomplete="off" value="'+swE(swfV(o,'prix',''))+'"/><button type="button" class="swf-mini" data-swf="cours" data-v="swf-prix">Au cours</button></span></label>'
        +'<label class="swf-ch">Date<input id="swf-date" data-ff="date" type="date" value="'+swE(swfV(o,'date',''))+'" max="'+swAuj()+'" min="'+swE(String(p.date||''))+'"/></label>'
        +'<label class="swf-ch">Heure (Paris)<input id="swf-heure" data-ff="heure" type="time" value="'+swE(swfV(o,'heure',''))+'"/></label></div>'
      +'<div class="swf-ch">Pourquoi'+mot+'</div>'
      +'<div class="swf-res" id="swf-res" aria-live="polite"></div>'
    +'</section><p class="swf-note">'+swfFermerNote(p)+'</p></div>'
    +'<footer class="swf-p"><p class="swf-msg" id="swf-msg" role="alert"></p><button type="button" class="sw-btn" data-swf="x">Annuler</button><button type="button" class="sw-btn dore" data-swf="ok">Clôturer la position</button></footer>';
}
// Ce que devient la position une fois clôturée : son résultat net entre dans le solde de ses comptes.
function swfFermerNote(p){
  var d=getUserData()||{},A=d.accounts||{},L=(p.comptes||[]).filter(function(k){return A[k]}).map(swNom);
  return L.length?'Son résultat net (frais de la firme déduits) entre dans le solde de '+(L.length>1?'ses '+L.length+' comptes : ':'')+swE(L.slice(0,4).join(', ')+(L.length>4?' et '+(L.length-4)+' autres':''))+'. Ton journal swing la garde.'
    :'Ton journal swing la garde. Hors compte Minotor : aucun solde ne bouge.';
}
function swfFermerMaj(o){
  var p=swfPosition(o.id),r=document.getElementById('swf-res');if(!p||!r)return;
  var px=swfNum(swfVal('swf-prix'));
  if(!swNum(px)){r.innerHTML='';return}
  var pl1=swPL1(p,px),n=swNbC(p),R=swRmult(p,px),d=getUserData()||{},A=d.accounts||{};
  var ks=(p.comptes||[]).filter(function(k){return A[k]}),fr=ks.length&&typeof swcFrais==='function'?swcFrais(p,A[ks[0]]):0,net=pl1-fr;
  r.innerHTML='<div class="sw-k"><span>Résultat</span><b class="'+swTon(pl1)+'">'+swUsd(pl1*n,true)+'</b><em>'+(n>1?swUsd(pl1,true)+' par compte':'')+(R!=null?(n>1?' · ':'')+(R>0?'+':R<0?'−':'')+Math.abs(R).toFixed(1).replace('.',',')+' R':'')+'</em></div>'
    +(fr>0?'<div class="sw-k"><span>Net dans '+(ks.length>1?'chaque compte':'le compte')+'</span><b class="'+swTon(net)+'">'+swUsd(net,true)+'</b><em>frais '+swUsd(fr)+' au barème de '+swE((A[ks[0]].propFirm&&A[ks[0]].propFirm!=='—'?A[ks[0]].propFirm:'la firme'))+'</em></div>':'');
}
function swfFermerOk(o){
  var px=swfNum(swfVal('swf-prix')),date=swfVal('swf-date'),h=swfVal('swf-heure'),p=swfPosition(o.id);
  if(!p)return swfFermer(true);
  if(!swNum(px)||px<=0)return swfErreur('Le prix de sortie manque.','swf-prix');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return swfErreur('La date de sortie manque.','swf-date');
  if(date<String(p.date||'')||date>swAuj())return swfErreur('La date de sortie suit l’entrée et ne dépasse pas aujourd’hui.','swf-date');
  swEcrire(function(S){var x=S.positions.filter(function(q){return q.id===o.id})[0];if(!x)return;
    x.ferme={prix:px,date:date,heure:/^\d{2}:\d{2}$/.test(h)?h:'',motif:o.motif||'main'};x.maj=Date.now()});
  SWF.sale=false;swfFermer(true);swMaj(['pos']);
}

/* ─── Le menu ⋯ d'une position ─── */
function swPosMenu(btn,id,ferme){
  var p=swfPosition(id);if(!p)return;
  var m=document.getElementById('sw-menu');
  if(!m){m=document.createElement('div');m.id='sw-menu';m.className='sw-menu';m.setAttribute('role','menu');m.setAttribute('data-casse','non');document.body.appendChild(m);
    m.addEventListener('click',function(e){var b=e.target.closest('[data-sm]');if(!b)return;var a=b.getAttribute('data-sm'),k=m.getAttribute('data-id');swMenuFermer();
      if(a==='mod')swPosOuvrir(k);else if(a==='stop')swPosStop(k);else if(a==='fermer')swPosFermer(k);else if(a==='rouvrir')swPosRouvrir(k);else if(a==='suppr')swPosSupprimer(k)});
    m.addEventListener('keydown',function(e){var L=[].slice.call(m.querySelectorAll('[role="menuitem"]')),i=L.indexOf(document.activeElement);
      if(e.key==='ArrowDown'){e.preventDefault();L[(i+1)%L.length].focus()}else if(e.key==='ArrowUp'){e.preventDefault();L[(i-1+L.length)%L.length].focus()}
      else if(e.key==='Home'){e.preventDefault();L[0].focus()}else if(e.key==='End'){e.preventDefault();L[L.length-1].focus()}
      else if(e.key==='Escape'||e.key==='Tab'){e.preventDefault();swMenuFermer(true)}});
    document.addEventListener('mousedown',function(e){if(m.classList.contains('on')&&!m.contains(e.target)&&!e.target.closest('[data-sw="pos-menu"],[data-sw="jr-menu"]'))swMenuFermer()});
  }
  if(m.classList.contains('on')&&m.getAttribute('data-id')===id){swMenuFermer(true);return}
  var it=function(a,sf,l,danger){return '<button type="button" role="menuitem" class="sw-mi'+(danger?' danger':'')+'" data-sm="'+a+'">'+swSF(sf)+'<span>'+l+'</span></button>'};
  m.innerHTML=ferme||p.ferme?it('rouvrir','arrow_counterclockwise','Rouvrir la position')+it('suppr','trash','Supprimer',true)
    :it('mod','pencil','Modifier')+it('stop','slider_horizontal_3','Déplacer le stop')+it('fermer','checkmark_circle','Clôturer')+it('suppr','trash','Supprimer',true);
  m.setAttribute('data-id',id);m.classList.add('on');SWF.menuBtn=btn;SWF.menuXY=[window.scrollX,window.scrollY];btn.setAttribute('aria-expanded','true');
  var r=btn.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight,x=Math.min(window.innerWidth-w-8,Math.max(8,r.right-w)),y=r.bottom+6;
  if(y+h>window.innerHeight-8)y=Math.max(8,r.top-h-6);
  m.style.left=x+'px';m.style.top=y+'px';
  var f=m.querySelector('[role="menuitem"]');if(f)f.focus({preventScroll:true});
}
function swMenuFermer(rendre){
  var m=document.getElementById('sw-menu');if(!m||!m.classList.contains('on'))return;
  m.classList.remove('on');var b=SWF.menuBtn;SWF.menuBtn=null;
  if(b){b.setAttribute('aria-expanded','false');if(rendre&&b.isConnected)b.focus({preventScroll:true})}
}
// La page défile : le menu se range. Pas pour un défilement qui ne la déplace pas (l'ancrage du navigateur réajuste la page
// d'une fraction de pixel quand un bloc au-dessus se redessine, par exemple quand les cours arrivent) : il refermait le menu
// à peine ouvert.
window.addEventListener('scroll',function(){
  var o=SWF.menuXY;if(o&&Math.abs(window.scrollY-o[1])<6&&Math.abs(window.scrollX-o[0])<6)return;
  swMenuFermer();
},{passive:true});
function swPosSupprimer(id){
  var p=swfPosition(id);if(!p)return;
  var I=swInst(p),go=function(){swEcrire(function(S){S.positions=S.positions.filter(function(q){return q.id!==id})});swMaj(['pos'])};
  if(typeof jdConfirmer!=='function')return go();
  jdConfirmer({titre:'Supprimer cette position ?',texte:I.court+' '+(p.sens==='short'?'short':'long')+(p.ferme?', clôturée':'')+' : elle quitte ton carnet et ton journal'+(p.ferme&&(p.comptes||[]).length?', et son résultat sort du solde de ses comptes':'')+'.',ok:'Supprimer',annuler:'Garder',danger:true}).then(function(r){if(r)go()});
}
function swPosRouvrir(id){
  swEcrire(function(S){var x=S.positions.filter(function(q){return q.id===id})[0];if(x){delete x.ferme;x.maj=Date.now()}});
  swMaj(['pos']);
}
