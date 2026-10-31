/* ══════════════════════════════════════════════════════════════════════
   TAGUER UN TRADER : @PSEUDO (outils/communaute/mentions.js, avec mentions.css ; préfixe cmn, état CMN)
   Demande de l'utilisateur, 23 octobre 2026 : « donne la possibilité de taguer des utilisateurs, que ce soit dans les
   posts ou dans les commentaires ».
   · En écrivant (le compositeur du Fil, un commentaire, un repartage), « @ » ouvre la liste des traders (ceux que tu suis
     d'abord, puis ceux dont le pseudo commence par ce que tu tapes ; leur photo, leur cadre, leur niveau) : ↑ ↓, Entrée
     ou Tab pour choisir, Échap pour fermer ; au doigt, un toucher.
   · Dans le texte d'une publication (comme dans un commentaire), « @Pseudo » devient un lien vers son profil.
   · Le trader tagué est prévenu : la publication porte men (leurs identifiants) et un mot part dans mentions/{id}
     ({de, a, pid, cid, t, ps, ex, cree}, la règle « mentions » de outils/tests/regles/firestore.rules) ; la cloche (et
     l'Activité de la Communauté) le dit : « X t'a mentionné ». Sans la règle, une publication qui te tague se voit quand même
     (la cloche lit men dans les publications qu'elle relève) ; un commentaire, seulement avec la règle.
   ══════════════════════════════════════════════════════════════════════ */
var CMN={champ:null,q:'',deb:0,L:[],i:0,ko:'',lu:0,vol:null,encore:false};
var CMN_CHAMPS='#sf-ta,.cm-ajout input,#cm-rp-t';
// Les traders tagués dans un texte : les pseudos connus (pas soi), dix au plus.
function cmnUids(t){
  var out=[], moi=typeof sfMoi==='function'?sfMoi():'';
  String(t||'').replace(/(^|[\s(])@([\wÀ-ÿ.\-]{2,30})/g,function(m,a,ps){
    ps=ps.replace(/[.\-]+$/,'');
    var u=typeof cmUidDePseudo==='function'?cmUidDePseudo(ps):null;
    if(u&&u!==moi&&out.indexOf(u)<0)out.push(u);
    return m;
  });
  return out.slice(0,10);
}
// Prévenir les traders tagués (un mot chacun dans mentions/) ; l'alpha du tag.
async function cmnNotifier(uids,o){
  if(!uids||!uids.length||typeof currentUser==='undefined'||!currentUser)return;
  var F=window.fbFns, P=typeof socProfil==='function'?socProfil():{}, ex=String(o.ex||'').replace(/\s+/g,' ').trim().slice(0,140);
  uids.forEach(function(u){try{if(typeof psCompter==='function')psCompter('tag','tag:'+u+':'+(o.pid||''))}catch(e){}});
  if(CMN.ko==='regle'||!F||!F.addDoc)return;
  for(var i=0;i<uids.length;i++){
    var d={de:currentUser.uid,a:uids[i],pid:String(o.pid||''),t:o.t==='com'?'com':'post',ps:P.pseudo||'Trader',ex:ex,cree:Date.now()};
    if(o.cid)d.cid=String(o.cid);
    try{await F.addDoc(F.collection(window.fbDb,'mentions'),d)}
    catch(e){if(e&&e.code==='permission-denied'){CMN.ko='regle';console.warn('mentions : la règle Firestore « mentions » n’est pas publiée');return}}
  }
}

/* ═══ LA LISTE QUI S'OUVRE EN ÉCRIVANT « @ » ═══ */
function cmnPop(){
  var p=document.getElementById('cmn-pop');
  if(!p){p=document.createElement('div');p.id='cmn-pop';p.className='cmn-pop';p.setAttribute('role','listbox');p.setAttribute('aria-label','Taguer un trader');
    p.setAttribute('data-casse','non');p.setAttribute('data-lx','non');p.hidden=true;document.body.appendChild(p);
    // un toucher ou un clic choisit sans retirer le focus du champ
    p.addEventListener('mousedown',function(e){e.preventDefault()});
    p.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-cmn]');if(b)cmnChoisir(+b.dataset.cmn)})}
  return p;
}
function cmnCandidats(q){
  try{if(typeof sfIndexer==='function')sfIndexer()}catch(e){}
  var moi=typeof sfMoi==='function'?sfMoi():'', S=typeof socProfil==='function'?socProfil():{}, suivis=S.suivis||[], noms=(typeof sf!=='undefined'&&sf.noms)||{};
  var n=typeof sfNorm==='function'?sfNorm(q):String(q).toLowerCase(), prives={};
  ((typeof soc!=='undefined'&&soc.public)||[]).forEach(function(u){if(u&&u.prive&&suivis.indexOf(u.uid)<0)prives[u.uid]=1});
  var L=Object.keys(noms).filter(function(u){return u!==moi&&noms[u]&&!prives[u]&&/^[\wÀ-ÿ.\-]{2,30}$/.test(noms[u])}).map(function(u){
    var z=typeof sfNorm==='function'?sfNorm(noms[u]):noms[u].toLowerCase(), i=n?z.indexOf(n):0;
    var p=typeof psDe==='function'?psDe(u):null;
    return {uid:u,ps:noms[u],s:i<0?9:i===0?0:1,suivi:suivis.indexOf(u)>=0,n:p&&p.n||0};
  }).filter(function(x){return x.s<9});
  L.sort(function(a,b){return a.s-b.s||(b.suivi-a.suivi)||(b.n-a.n)||a.ps.localeCompare(b.ps,'fr',{sensitivity:'base'})});
  return L.slice(0,6);
}
// Ce qui précède le curseur : « @debut » juste avant, au début du texte ou après un espace.
function cmnLire(el){
  var v=el.value||'', c=el.selectionStart;if(c==null||c!==el.selectionEnd)return null;
  var m=v.slice(0,c).match(/(^|[\s(])@([\wÀ-ÿ.\-]{0,20})$/);
  return m?{q:m[2],deb:c-m[2].length-1}:null;
}
function cmnSurSaisie(e){
  var el=e.target;if(!el||!el.matches||!el.matches(CMN_CHAMPS))return;
  var r=cmnLire(el);
  if(!r){cmnFermer();return}
  CMN.champ=el;CMN.q=r.q;CMN.deb=r.deb;CMN.L=cmnCandidats(r.q);CMN.i=0;
  if(!CMN.L.length){cmnFermer();return}
  cmnRendre();
}
function cmnRendre(){
  var p=cmnPop(), el=CMN.champ;if(!el)return;
  p.innerHTML=CMN.L.map(function(x,i){
    var av=typeof cmAv==='function'?cmAv(x.uid,x.ps,'s',false):'';
    return '<button type="button" role="option" id="cmn-o-'+i+'" data-cmn="'+i+'" aria-selected="'+(i===CMN.i)+'" class="cmn-o'+(i===CMN.i?' on':'')+'" tabindex="-1">'+av
      +'<span class="cmn-o-t"><b>@'+esc(x.ps)+'</b>'+(x.suivi?'<em>Tu le suis</em>':'')+'</span>'+(x.n&&typeof psSceauHTML==='function'?psSceauHTML(x.n,'mini'):'')+'</button>';
  }).join('');
  p.hidden=false;
  el.setAttribute('aria-autocomplete','list');el.setAttribute('aria-controls','cmn-pop');el.setAttribute('aria-expanded','true');
  el.setAttribute('aria-activedescendant','cmn-o-'+CMN.i);
  cmnPlacer();
}
// Sous le curseur : un miroir du champ (même police, même largeur) dit où il est.
function cmnPlacer(){
  var p=document.getElementById('cmn-pop'), el=CMN.champ;if(!p||!el)return;
  var r=el.getBoundingClientRect(), cs=getComputedStyle(el), m=document.createElement('div');
  ['fontFamily','fontSize','fontWeight','letterSpacing','lineHeight','paddingTop','paddingRight','paddingBottom','paddingLeft','borderTopWidth','borderLeftWidth','boxSizing','textTransform','wordSpacing','textIndent'].forEach(function(k){m.style[k]=cs[k]});
  var multi=el.tagName==='TEXTAREA';
  m.style.position='fixed';m.style.visibility='hidden';m.style.left=r.left+'px';m.style.top=r.top+'px';m.style.width=r.width+'px';
  m.style.whiteSpace=multi?'pre-wrap':'pre';m.style.overflowWrap='break-word';
  m.textContent=(el.value||'').slice(0,CMN.deb);var s=document.createElement('span');s.textContent='@';m.appendChild(s);
  document.body.appendChild(m);
  var sr=s.getBoundingClientRect();m.remove();
  var x=Math.min(Math.max(8,sr.left-(multi?0:el.scrollLeft)),innerWidth-p.offsetWidth-8);
  var y=sr.bottom-(multi?el.scrollTop:0)+6, h=p.offsetHeight;
  if(y+h>innerHeight-8)y=Math.max(8,sr.top-(multi?el.scrollTop:0)-h-6);
  if(innerWidth<=640){x=8;p.style.width=(innerWidth-16)+'px'}else p.style.width='';
  p.style.left=Math.round(x)+'px';p.style.top=Math.round(y)+'px';
}
function cmnFermer(){
  var p=document.getElementById('cmn-pop');if(p&&!p.hidden){p.hidden=true;p.innerHTML=''}
  var el=CMN.champ;if(el){el.setAttribute('aria-expanded','false');el.removeAttribute('aria-activedescendant')}
  CMN.L=[];
}
function cmnOuvert(){var p=document.getElementById('cmn-pop');return !!(p&&!p.hidden&&CMN.L.length)}
function cmnChoisir(i){
  var x=CMN.L[i], el=CMN.champ;if(!x||!el)return;
  var v=el.value||'', c=el.selectionStart, ins='@'+x.ps+' ';
  el.value=v.slice(0,CMN.deb)+ins+v.slice(c);
  var pos=CMN.deb+ins.length;el.setSelectionRange(pos,pos);
  cmnFermer();el.focus();
  el.dispatchEvent(new Event('input',{bubbles:true}));
}
document.addEventListener('input',cmnSurSaisie,true);
document.addEventListener('keydown',function(e){
  if(!cmnOuvert()||e.target!==CMN.champ)return;
  var k=e.key, n=CMN.L.length;
  if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();e.stopPropagation();CMN.i=(CMN.i+(k==='ArrowDown'?1:-1)+n)%n;cmnRendre();return}
  if(k==='Enter'||k==='Tab'){e.preventDefault();e.stopPropagation();cmnChoisir(CMN.i);return}
  if(k==='Escape'){e.preventDefault();e.stopPropagation();cmnFermer();return}
},true);
document.addEventListener('focusout',function(e){if(e.target===CMN.champ)setTimeout(function(){if(document.activeElement!==CMN.champ)cmnFermer()},120)},true);
document.addEventListener('selectionchange',function(){
  if(!cmnOuvert())return;var el=CMN.champ;if(!el||document.activeElement!==el)return;
  var r=cmnLire(el);if(!r)cmnFermer();
});
window.addEventListener('resize',function(){if(cmnOuvert())cmnPlacer()});
window.addEventListener('scroll',function(){if(cmnOuvert())cmnPlacer()},true);

/* ═══ LE TEXTE D'UNE PUBLICATION : @Pseudo devient un lien (comme dans un commentaire) ═══ */
(function(){
  if(typeof sfTexteHTML!=='function')return;
  var bT=sfTexteHTML;
  sfTexteHTML=function(t){
    var h=bT.apply(this,arguments);
    return h.replace(/(^|[\s(])@([\wÀ-ÿ.\-]{2,30})/g,function(m,a,ps){
      var fin=(ps.match(/[.\-]+$/)||[''])[0];ps=ps.slice(0,ps.length-fin.length);
      if(ps.length<2)return m;
      var u=typeof cmUidDePseudo==='function'?cmUidDePseudo(ps):null;
      return a+(u?'<b class="cm-men" role="link" tabindex="0" onclick="event.stopPropagation();sfProfil(\''+esc(u)+'\')" onkeydown="cmEntree(event)">@'+ps+'</b>':'@'+ps)+fin;
    });
  };
})();

/* ═══ ÊTRE TAGUÉ : la cloche et l'Activité ═══
   Après chaque relevé de la cloche : les publications relevées qui te taguent (men, ou « @tonpseudo » dans le texte), et les
   mots de mentions/ ; le premier relevé prend la photo sans rien annoncer (comme la cloche). */
// Un relevé à la fois (bug du 31 octobre 2026 : la cloche ouverte pendant le relevé des 5 minutes lançait deux relevés en
// même temps, et la même mention arrivait deux fois, en deux bulles) ; un relevé demandé pendant qu'un autre lit repart après.
function cmnRelever(){
  if(CMN.vol){CMN.encore=true;return CMN.vol}
  CMN.vol=(async function(){try{do{CMN.encore=false;await cmnRelever1()}while(CMN.encore)}finally{CMN.vol=null}})();
  return CMN.vol;
}
// Le texte seul d'une publication, sans son enveloppe (SF_MARQUE et le JSON : publier.js).
function cmnTexte(p){return typeof sfTexte==='function'?sfTexte(p):String((p&&p.texte)||'')}
// L'heure d'une mention : celle de sa publication, écrite par l'horloge de son auteur — jamais après maintenant (en avance,
// elle restait « non lue » et, une fois vue, faisait passer pour lu tout ce qui arrivait jusqu'à son heure).
function cmnTs(t){var n=Date.now(),v=Number(t);return v>0?Math.min(v,n):n}
function cmnPropre(t){return typeof ntfPropre==='function'?ntfPropre(t):String(t||'').replace(/\s+/g,' ').trim()}
async function cmnRelever1(){
  if(typeof currentUser==='undefined'||!currentUser||typeof getUserData!=='function'||!getUserData()||typeof notifEtat!=='function')return;
  if(typeof adminVueActive==='function'&&adminVueActive())return;   // la vue lecture seule d'un membre (admin)
  var moi=currentUser.uid, P=typeof socProfil==='function'?socProfil():{}, ps=typeof sfNorm==='function'?sfNorm(P.pseudo||''):'';
  // Les publications relevées qui te taguent (men, ou « @tonpseudo » dans leur texte, sans l'enveloppe).
  var trouves=[];
  ((typeof notif!=='undefined'&&notif.posts)||[]).forEach(function(p){
    if(!p||p.uid===moi)return;
    var men=Array.isArray(p.men)?p.men:[], t=cmnTexte(p);
    var dans=men.indexOf(moi)>=0||(ps.length>=2&&new RegExp('(^|[\\s(])@'+ps.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\wÀ-ÿ])','i').test(typeof sfNorm==='function'?sfNorm(t):t));
    if(dans)trouves.push({k:'post:'+p.id,x:{id:'mn-p-'+p.id,t:'mention',k:'post',uid:p.uid,pid:p.id,ex:cmnPropre(t).slice(0,90),ts:cmnTs(p.cree)}});
  });
  // Les mots de mentions/ (une lecture du cache, hors ligne, ne compte pas).
  var F=window.fbFns, lu=false, docs=[];
  if(CMN.ko!=='regle'&&F&&F.query&&F.where){
    try{
      var s=await F.getDocs(F.query(F.collection(window.fbDb,'mentions'),F.where('a','==',moi),F.limit(50)));
      if(!(s&&s.metadata&&s.metadata.fromCache)){lu=true;s.forEach(function(x){docs.push({id:x.id,m:x.data()||{}})})}
    }catch(e){if(e&&e.code==='permission-denied')CMN.ko='regle'}
  }
  // Sans la règle « mentions » : les publications qui te taguent sont cherchées aussi hors des 80 dernières de la Communauté
  // (where men array-contains moi ; la cloche ne lisait qu'elles) ; leur première lecture est une photo (notifs.menPo).
  var parPosts=[], luPosts=false;
  if(CMN.ko==='regle'&&F&&F.query&&F.where){
    try{
      var sp=await F.getDocs(F.query(F.collection(window.fbDb,'posts'),F.where('men','array-contains',moi),F.limit(50)));
      if(!(sp&&sp.metadata&&sp.metadata.fromCache)){luPosts=true;sp.forEach(function(x){var p=Object.assign({id:x.id},x.data()||{});if(p.uid!==moi)parPosts.push(p)})}
    }catch(e){}
  }
  // Après l'attente, les notifications de maintenant (un instantané d'un autre appareil a pu les remplacer entre-temps).
  if(!currentUser||currentUser.uid!==moi||(typeof adminVueActive==='function'&&adminVueActive())||!getUserData())return;
  var d=getUserData(), N=notifEtat(d), now=Date.now();
  var vus=Array.isArray(N.men)?N.men:[], neuf=[], cles=[];
  // La photo d'abord : rien ne s'annonce avant elle (menInit) ; les mots de mentions/, seulement après une première lecture
  // réussie (menLu) — une lecture ratée au premier relevé faisait arriver d'un coup toutes les mentions du mois.
  var annoncer=!!N.menInit, motsVus=!!N.menLu;
  var ajouter=function(k,x,mot){cles.push(k);if(vus.indexOf(k)<0&&annoncer&&(!mot||motsVus))neuf.push(x)};
  trouves.forEach(function(t){ajouter(t.k,t.x,false)});
  var photoPo=luPosts&&!N.menPo;
  parPosts.forEach(function(p){
    var k='post:'+p.id;if(cles.indexOf(k)>=0)return;
    var x={id:'mn-p-'+p.id,t:'mention',k:'post',uid:p.uid,pid:p.id,ex:cmnPropre(cmnTexte(p)).slice(0,90),ts:cmnTs(p.cree)};
    if(photoPo)cles.push(k);else ajouter(k,x,false);
  });
  var vieux=now-30*864e5, retenu=now-864e5;
  docs.forEach(function(o){
    var m=o.m;if(!m.pid)return;
    var k=m.t==='com'?'com:'+(m.cid||o.id):'post:'+m.pid;
    // Un mot de plus d'un mois, ou déjà retenu depuis un jour : effacé (sans ordre, la lecture n'en prend que 50 — passé 50
    // mots gardés, une mention neuve pouvait n'être jamais lue).
    if(Number(m.cree)<vieux||(vus.indexOf(k)>=0&&Number(m.cree)<retenu)){F.deleteDoc(F.doc(window.fbDb,'mentions',o.id)).catch(function(){});if(Number(m.cree)<vieux)return}
    if(cles.indexOf(k)>=0)return;
    ajouter(k,{id:'mn-'+o.id,t:'mention',k:m.t==='com'?'com':'post',uid:m.de,pid:m.pid,cid:m.cid||'',ps:m.ps||'',ex:cmnPropre(m.ex).slice(0,90),ts:cmnTs(m.cree)},true);
  });
  var tous=vus.concat(cles.filter(function(k){return vus.indexOf(k)<0})).slice(-300);
  var change=tous.join('\n')!==vus.join('\n');
  N.men=tous;
  if(lu&&!N.menLu){N.menLu=now;change=true}
  if(luPosts&&!N.menPo){N.menPo=now;change=true}
  // La photo est prise quand les publications ont été lues au serveur et les mots aussi (ou la règle absente : les publications seules).
  if(!N.menInit&&typeof notif!=='undefined'&&notif.ok&&notif.ok.posts&&(lu||CMN.ko==='regle')){N.menInit=true;change=true}
  neuf=neuf.filter(function(x){return !N.liste.some(function(y){return y&&y.id===x.id})});
  if(neuf.length){N.liste=neuf.concat(N.liste).slice(0,40)}
  if(change||neuf.length){if(typeof notifSauver==='function')notifSauver(d)}
  if(neuf.length){if(typeof notifBadge==='function')notifBadge();if(typeof notif!=='undefined'&&notif.ouvert&&typeof notifRendre==='function')notifRendre();
    if(typeof notifBulles==='function')notifBulles(neuf);if(typeof cmxBadges==='function')cmxBadges()}
}
(function(){
  if(typeof notifRafraichir==='function'){var bN=notifRafraichir;notifRafraichir=async function(){var r=await bN.apply(this,arguments);try{await cmnRelever()}catch(e){}return r}}
  // Ce que dit une mention, où elle mène (la publication en grand, ses commentaires), et la photo de qui t'a tagué.
  if(typeof ntfContenu==='function'){var bC=ntfContenu;ntfContenu=function(x){
    if(x&&x.t==='mention'){var nom=x.ps||(typeof notifNom==='function'?notifNom(x.uid):'Un trader'), ex=cmnPropre(x.ex);
      return {t:'Mention',b:'<b>'+esc(nom)+'</b> t’a mentionné dans '+(x.k==='com'?'un commentaire':'une publication')+(ex?' : « '+esc(ex)+' »':'')+'.',a:['mention',x.pid,x.cid||'']}}
    return bC.apply(this,arguments)}}
  if(typeof ntfIcone==='function'){var bI=ntfIcone;ntfIcone=function(x){if(x&&x.t==='mention')return bI({t:'abonne',uid:x.uid});return bI.apply(this,arguments)}}
  if(typeof notifAller==='function'){var bA=notifAller;notifAller=function(type,pid,cid){
    if(type!=='mention')return bA.apply(this,arguments);
    if(typeof notifFermer==='function')notifFermer();
    if(typeof switchView==='function'&&typeof currentView!=='undefined'&&currentView!=='commu')switchView('commu');
    if(typeof cmPostOuvrir==='function')setTimeout(function(){cmPostOuvrir(pid);if(cid)setTimeout(function(){cmnVoirCom(pid,cid)},900)},120);
  }}
  // L'Activité de la Communauté (plein.js) : les mentions y vont aussi.
  if(typeof CMX_ACT_T!=='undefined')CMX_ACT_T.mention=1;
  if(typeof cmxActItemHTML==='function'){var bX=cmxActItemHTML;cmxActItemHTML=function(x,vu){
    if(!x||x.t!=='mention')return bX.apply(this,arguments);
    var nom=typeof cmxActNom==='function'?cmxActNom(x.uid):(x.ps||'Un trader'), quand='<time>'+(x.ts&&typeof cmQuandHTML==='function'?cmQuandHTML(x.ts):'')+'</time>', ex=cmnPropre(x.ex);
    return '<div class="cmx-ai'+(x.ts>vu?' neuf':'')+'"><button type="button" class="cmx-ai-b" onclick="cmxPanneau(\'\');notifAller(\'mention\',\''+esc(x.pid)+'\',\''+esc(x.cid||'')+'\')">'+cmAv(x.uid,nom,'m',false)
      +'<span class="cmx-ai-tx"><b>'+esc(nom)+'</b> t’a mentionné dans '+(x.k==='com'?'un commentaire':'une publication')+(ex?' : « '+esc(ex)+' »':'')+'. '+quand+'</span></button>'
      +(typeof cmxActVignette==='function'?cmxActVignette(x.pid):'')+'</div>';
  }}
})();
// Le commentaire qui te tague : ouvert et allumé dans la publication en grand.
function cmnVoirCom(pid,cid){
  var el=document.querySelector('#cm-pv.on [data-cid="'+(window.CSS&&CSS.escape?CSS.escape(cid):cid)+'"]');
  if(!el){var b=document.querySelector('#cm-pv.on .cm-voir-coms, #cm-pv.on [onclick*="sfComs"]');if(b&&!cmnVoirCom.k){cmnVoirCom.k=1;b.click();setTimeout(function(){cmnVoirCom.k=0;cmnVoirCom(pid,cid)},700)}return}
  el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.remove('cmn-vise');void el.offsetWidth;el.classList.add('cmn-vise');
}
