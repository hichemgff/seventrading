/* ══════════════════════════════════════════════════════════════════════
   LA COMMUNAUTÉ — EXPLORER (outils/communaute/explorer.js)
   Demande de l'utilisateur, 18 octobre 2026 : « une section en mode explorer comme sur Instagram, où seront
   mis en avant les profils les plus populaires ou performants » et « trouver les personnes selon leur numéro
   de téléphone ou leur emplacement, comme Strava : Trouver vos traders ».
     · Trouver vos traders : par pseudo, ville ou style (sans quitter le champ) ; par numéro de téléphone
       (annuaire/{empreinte} : seule l'empreinte SHA-256 du numéro est écrite, lisible une à une, jamais
       listée ; chacun choisit de lier le sien) ; autour de moi (la position arrondie à 0,1°, une dizaine de
       kilomètres, publiée seulement si on le choisit — sinon la ville du profil) ; depuis les contacts du
       téléphone (Contact Picker d'Android : les numéros ne quittent pas l'appareil, seules leurs empreintes
       sont cherchées).
     · Les plus suivis (abonnés, respects, repartages), les plus performants (payouts certifiés du mois,
       séries vertes : jamais un montant).
     · À explorer : la mosaïque des publications qui font réagir sur 30 jours (une grande tuile de temps en
       temps, comme Instagram) ; un clic ouvre la publication en grand.
   Styles : explorer.css. Test : cminsta.mjs.
   ══════════════════════════════════════════════════════════════════════ */
var EX={mode:'',q:'',tel:'',telRes:null,telMoiErr:'',geo:null,geoErr:'',geoEnCours:false,contacts:null};

/* ═══ LE PROFIL PUBLIC (socPublier d'index.html, plus la position choisie) ═══
   Une règle qui refuse un champ nouveau : on republie sans lui (la position), puis sans les autres champs
   facultatifs — jamais on ne perd la bio, la ville ou les abonnements parce qu'un champ neuf est refusé. */
async function socPublier(){
  if(!currentUser||adminVueActive())return;
  var d0=getUserData();
  if(d0&&String((currentUser&&currentUser.email)||'').toLowerCase()==='hichemgff@gmail.com'&&(!d0.social||d0.social.prive===undefined)){
    d0.social=Object.assign({pseudo:'',visible:false},d0.social,{prive:true});
    saveUserData(d0);
  }
  var P=socProfil(), F=window.fbFns, prive=!!P.prive;
  var ecrire=async function(chemin,L){
    for(var i=0;i<L.length;i++){
      try{await F.setDoc(F.doc(window.fbDb,chemin[0],chemin[1]),L[i]);return true}
      catch(e){if(e.code!=='permission-denied'||i===L.length-1)throw e}
    }
  };
  try{
    var PT=socPartageDe(getUserData());
    var base={pseudo:prive?'Privé':(P.pseudo||'Anonyme'),jours:prive?{}:PT.jours,maj:Date.now()};
    await ecrire(['partage',currentUser.uid],[Object.assign({cmp:PT.cmp,story:PT.story},base),base]);
  }catch(e){console.error('partage:',e)}
  if(prive){
    var vide={pseudo:P.pseudo||'Trader',visible:false,stats:{pay:0,jours:{}},maj:Date.now()};
    var mini0=typeof sfMini==='function'?sfMini():'';
    var pubP=Object.assign({prive:true,suivis:(P.suivis||[]).slice(0,500),autorises:(P.autorises||[]).slice(0,500)},mini0?{av:mini0}:{},vide);
    await ecrire(['public',currentUser.uid],[pubP,vide]);
    if(P.pseudo){
      var PT2=socPartageDe(getUserData());
      var complet={pseudo:P.pseudo,stats:socStats(getUserData()||{}),jours:PT2.jours,cmp:PT2.cmp,story:PT2.story,maj:Date.now()};
      if(P.bio)complet.bio=String(P.bio).slice(0,160);
      if(P.ville)complet.ville=String(P.ville).slice(0,40);
      if(P.tags&&P.tags.length)complet.tags=P.tags.slice(0,8);
      if(P.couv)complet.couv=P.couv|0;
      if(typeof spFirmesMoi==='function'){complet.firmes=spFirmesMoi();var dp0=spDepuisMoi();if(dp0)complet.depuis=dp0}
      try{await F.setDoc(F.doc(window.fbDb,'prive',currentUser.uid),complet)}
      catch(e){console.warn('profil privé : collection « prive » refusée par les règles Firestore',e.code)}
    }
    return;
  }
  if(!P.pseudo)return;
  var pub={pseudo:P.pseudo,visible:!!P.visible,stats:socStats(getUserData()||{}),maj:Date.now()};
  var mini=typeof sfMini==='function'?sfMini():'', plus={};
  if(mini)plus.av=mini;
  if(P.bio)plus.bio=String(P.bio).slice(0,160);
  if(P.ville)plus.ville=String(P.ville).slice(0,40);
  if(P.tags&&P.tags.length)plus.tags=P.tags.slice(0,8);
  if(P.couv)plus.couv=P.couv|0;
  plus.suivis=(P.suivis||[]).slice(0,500);
  if(typeof spFirmesMoi==='function'){plus.firmes=spFirmesMoi();var dp=spDepuisMoi();if(dp)plus.depuis=dp}
  var neuf={};
  if(P.geoOn&&P.geo&&isFinite(P.geo.la)&&isFinite(P.geo.lo))neuf.geo={la:Math.round(P.geo.la*10)/10,lo:Math.round(P.geo.lo*10)/10};
  var L=[Object.assign({},pub,plus),pub];
  if(Object.keys(neuf).length)L.unshift(Object.assign({},pub,plus,neuf));
  await ecrire(['public',currentUser.uid],L);
}

/* ═══ LA PAGE ═══ */
function exRendre(host){
  sfIndexer();
  var D=exDonnees();
  var q=document.getElementById('ex-q'), foc=!!(q&&document.activeElement===q), pos=q?q.selectionStart:0;
  // Un rail de profils garde son défilement quand la page se redessine (après « Suivre », par exemple).
  var sc={}; document.querySelectorAll('.cm-xp-s[data-k] .cm-xp-r').forEach(function(r){sc[r.closest('.cm-xp-s').dataset.k]=r.scrollLeft});
  host.innerHTML='<div class="cm-xp" data-casse="non">'
    +exTrouverHTML()
    +(soc.public===null?exProfilsSqHTML():exProfilsHTML('pop',D.pop)+exProfilsHTML('perf',D.perf))
    +exMosaiqueHTML(D.posts)
  +'</div>';
  host.querySelectorAll('.cm-xp-s[data-k] .cm-xp-r').forEach(function(r){var v=sc[r.closest('.cm-xp-s').dataset.k];if(v){r.style.scrollBehavior='auto';r.scrollLeft=v;r.style.scrollBehavior=''}});
  if(foc){var q2=document.getElementById('ex-q');if(q2){q2.focus();try{q2.setSelectionRange(pos,pos)}catch(_){}}}
  socImages();
  exRangs();
  cmTuilesVoir(host);
}
/* Le chargement des profils mis en avant : des cartes grises, immobiles. */
function exProfilsSqHTML(){
  return '<section class="cm-xp-s" aria-busy="true"><header class="cm-xp-h"><div><i class="sq" style="width:180px;height:22px"></i></div></header>'
    +'<div class="cm-xp-sq">'+[0,1,2,3,4,5].map(function(){return '<i class="sq"></i>'}).join('')+'</div></section>';
}
function exDonnees(){
  var moi=sfMoi(), m=todayISO().slice(0,7), eng={}, pub={};
  (soc.posts||[]).forEach(function(p){
    if(!p||sfPrive(p.uid))return;
    eng[p.uid]=(eng[p.uid]||0)+sfLikes(p).length+2*(p.nCom||0)+3*cmRepartages(p)+cmNotes(p).length;
    pub[p.uid]=(pub[p.uid]||0)+1;
  });
  var X=(soc.public||[]).filter(function(u){return u&&u.uid!==moi&&u.pseudo&&u.pseudo!=='Privé'&&!u.prive&&!sfPrive(u.uid)}).map(function(u){
    var J=(u.stats&&u.stats.jours)||{}, pay=0, v=0, s=0;
    Object.keys(J).forEach(function(i){if(i.slice(0,7)!==m)return;var j=J[i]||{};if(Number(j.pay)>0)pay+=Number(j.pn)||1;if(Number(j.pnl)){s++;if(j.pnl>0)v++}});
    var ab=spAbonnes(u.uid).length, ser=sfSerie(J);
    return {u:u,ab:ab,eng:eng[u.uid]||0,pub:pub[u.uid]||0,pay:pay,v:v,s:s,ser:ser,pop:ab*3+(eng[u.uid]||0)+(pub[u.uid]||0),perf:pay*100+ser*6+v*2};
  });
  var pop=X.filter(function(x){return x.pop>0}).sort(function(a,b){return b.pop-a.pop||b.ab-a.ab||a.u.pseudo.localeCompare(b.u.pseudo)}).slice(0,12);
  var perf=X.filter(function(x){return x.perf>0}).sort(function(a,b){return b.perf-a.perf||a.u.pseudo.localeCompare(b.u.pseudo)}).slice(0,12);
  var lim=Date.now()-30*864e5;
  var posts=(soc.posts||[]).filter(function(p){return p&&p.uid!==moi&&!sfPrive(p.uid)&&Number(p.cree)>lim&&!cmEnv(p).rp})
    .map(function(p){var E=cmEnv(p);return {p:p,sc:sfLikes(p).length*2+(p.nCom||0)*3+cmRepartages(p)*4+cmNotes(p).length*2+(p.img?1:0)+(E.g?2:0)+(E.pay||E.chal?2:0)}})
    .sort(function(a,b){return b.sc-a.sc||Number(b.p.cree)-Number(a.p.cree)}).map(function(x){return x.p}).slice(0,30);
  return {pop:pop,perf:perf,posts:posts};
}
/* Ce qui fait un profil performant, en mots (jamais un montant) : une ligne par raison sur la carte (« court » : le
   titre de la section dit déjà « du mois »), la phrase entière pour un lecteur d'écran. */
function exSousPerf(x,court){
  var t=[];
  if(x.pay)t.push(cmPl(x.pay,'payout certifié','payouts certifiés')+(court?'':' ce mois'));
  if(x.ser>=2)t.push(x.ser+' jours verts d’affilée');
  if(!t.length)t.push(cmPl(x.v,'jour vert','jours verts')+' ce mois');
  return court?t:t.join(' · ');
}
function exProfilsHTML(k,L){
  if(!L.length)return '';
  var titre=k==='pop'?'Les plus suivis':'Les plus performants', sous=k==='pop'?'Abonnés, respects et repartages':'Payouts certifiés du mois et séries vertes, jamais un montant';
  return '<section class="cm-xp-s" data-k="'+k+'" aria-labelledby="cm-xp-'+k+'">'
    +'<header class="cm-xp-h"><div><h3 id="cm-xp-'+k+'">'+titre+'</h3><span>'+sous+'</span></div>'
      +'<div class="cm-xp-nav"><button type="button" class="cm-rond" aria-label="Précédents" onclick="exDefiler(this,-1)">'+cmI('gauche')+'</button><button type="button" class="cm-rond" aria-label="Suivants" onclick="exDefiler(this,1)">'+cmI('droite')+'</button></div></header>'
    +'<div class="cm-xp-r" role="list">'+L.map(function(x,i){
      var e=sfEtatSuivi(x.u.uid), nom=x.u.pseudo, sub=k==='pop'?cmPl(x.ab,'abonné')+(x.eng?' · '+cmPl(x.eng,'réaction'):''):exSousPerf(x);
      var vu=k==='pop'?esc(sub):exSousPerf(x,true).map(function(s){return '<span>'+esc(s)+'</span>'}).join('');
      var story=(sf.stories||[]).some(function(s){return s.uid===x.u.uid}), live=typeof cmlEnDirect==='function'&&cmlEnDirect(x.u.uid);
      return '<div class="cm-xp-pc" role="listitem">'
        +'<button type="button" class="cm-xp-pc-a" onclick="sfProfil(\''+esc(x.u.uid)+'\')" aria-label="'+esc(nom+(live?' (en direct)':'')+' : '+sub)+'">'
          +'<span class="cm-xp-rg">'+(i+1)+'</span><span class="cm-xp-av'+(live?' cml-live':story?' story':'')+'">'+svBouclier(x.u.uid,nom,'lg')+(live?'<i class="cml-pastille" aria-hidden="true">EN DIRECT</i>':'')+'</span><b>'+esc(nom)+'</b><em>'+vu+'</em></button>'
        +'<button type="button" class="cm-suivre'+(e.on?' on':'')+'" onclick="sfSuivre(\''+esc(x.u.uid)+'\')">'+(e.on?'':cmI('suivre'))+e.l+'</button>'
      +'</div>';
    }).join('')+'</div></section>';
}
function exDefiler(b,s){var r=b.closest('.cm-xp-s').querySelector('.cm-xp-r');if(r)r.scrollBy({left:s*Math.max(200,r.clientWidth*.8),behavior:cmCalme()?'auto':'smooth'})}
function exRangs(){
  document.querySelectorAll('.cm-xp-s').forEach(function(s){
    var r=s.querySelector('.cm-xp-r'), n=s.querySelector('.cm-xp-nav'); if(!r||!n)return;
    var maj=function(){var d=r.scrollWidth-r.clientWidth;n.hidden=d<4;var b=n.querySelectorAll('button');if(b[0])b[0].disabled=r.scrollLeft<4;if(b[1])b[1].disabled=r.scrollLeft>d-4};
    if(!r.dataset.l){r.dataset.l='1';r.addEventListener('scroll',maj,{passive:true})}
    maj();
  });
}
function exMosaiqueHTML(L){
  var h='<section class="cm-xp-s cm-xp-ms" aria-labelledby="cm-xp-m"><header class="cm-xp-h"><div><h3 id="cm-xp-m">À explorer</h3><span>Les publications qui font réagir ces 30 derniers jours</span></div></header>';
  if(soc.posts===null)return h+'<div class="cm-mur cm-xp-mo" data-carre aria-busy="true">'+[0,1,2,3,4,5,6,7,8].map(function(i){return '<i class="sq cm-tuile-sq'+(i?'':' big')+'"></i>'}).join('')+'</div></section>';
  if(!L.length)return h+'<div class="cm-mur-vide"><span class="cm-mur-vide-i">'+cmI('explorer')+'</span><b>Rien à explorer pour l’instant</b><span>Les publications de la communauté arriveront ici : une séance, un payout, une analyse.</span>'
    +'<button type="button" class="cm-btn" onclick="socOnglet(\'fil\')">'+cmI('fil')+'Aller au Fil</button></div></section>';
  CM.listes=CM.listes||{}; CM.listes.xp=L.map(function(p){return p.id});
  // Une grande tuile de temps en temps, à gauche puis à droite (le motif de douze tuiles d'explorer.css) ; pas pour
  // moins de cinq publications (le carré resterait à moitié vide).
  var gros=L.length>=5;
  return h+'<div class="cm-mur cm-xp-mo" data-carre>'+L.map(function(p,i){return cmTuileHTML(p,{big:gros&&(i%12===0||i%12===6),liste:'xp'})}).join('')+'</div></section>';
}

/* ═══ TROUVER VOS TRADERS ═══ */
function exContactsOk(){return !!(navigator.contacts&&typeof navigator.contacts.select==='function')}
function exTrouverHTML(){
  // Les trois autres façons : des capsules sobres, le symbole et le nom ; ce qu'elles font dans leur bulle (et pour un
  // lecteur d'écran) — la façon choisie le redit en ouvrant son panneau.
  var m=EX.mode, b=function(k,ic,t,s){var on=m===k;return '<button type="button" class="cm-xp-mb'+(on?' on':'')+'" aria-pressed="'+on+'" aria-controls="ex-res" data-tip="'+esc(s)+'" onclick="exMode(\''+k+'\')">'+cmI(ic)+'<b>'+t+'</b><em class="cm-sr">'+s+'</em></button>'};
  return '<section class="cm-xp-tr" aria-labelledby="cm-xp-tr-t">'
    +'<header class="cm-xp-h"><div><h3 id="cm-xp-tr-t">Trouver vos traders</h3><span>Par pseudo, numéro de téléphone, ville ou autour de toi</span></div></header>'
    +'<div class="cm-q cm-xp-q" role="search">'+cmI('loupe')+'<input id="ex-q" type="search" autocomplete="off" placeholder="Pseudo, ville, style…" aria-label="Chercher un trader par pseudo, ville ou style" aria-controls="ex-res" value="'+esc(EX.q)+'" oninput="exChercher(this.value)"/></div>'
    +'<div class="cm-xp-modes" role="group" aria-label="Autres façons de trouver un trader">'
      +b('tel','tel','Par numéro','Celui d’un trader que tu connais')
      +b('geo','position','Autour de moi','Ta ville, ou à quelques kilomètres')
      +b('contacts','contacts','Mes contacts',exContactsOk()?'Ceux de ton téléphone sur Minotor':'Sur Android, avec Chrome')
    +'</div>'
    +'<div class="cm-xp-res" id="ex-res" aria-live="polite">'+exResHTML()+'</div>'
  +'</section>';
}
function exMode(m){
  EX.mode=EX.mode===m?'':m;
  document.querySelectorAll('.cm-xp-mb').forEach(function(b){var on=b.getAttribute('onclick').indexOf("'"+EX.mode+"'")>=0&&!!EX.mode;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  exResMaj();
  // le panneau de la façon choisie paraît (une fois : la saisie qui suit ne le rejoue pas)
  var r=document.getElementById('ex-res');
  if(r&&EX.mode&&!cmCalme()){r.classList.remove('entre');void r.offsetWidth;r.classList.add('entre');clearTimeout(EX.tEntre);EX.tEntre=setTimeout(function(){r.classList.remove('entre')},420)}
  var f=document.querySelector(EX.mode==='tel'?'#ex-tel':EX.mode==='geo'?'#ex-res .cm-xp-p button':EX.mode==='contacts'?'#ex-res .cm-xp-p button':null);
  if(f&&EX.mode==='tel')try{f.focus({preventScroll:true})}catch(_){}
}
function exResMaj(){
  var r=document.getElementById('ex-res'); if(!r)return;
  var a=document.activeElement, id=a&&r.contains(a)&&a.id, pos=a&&a.selectionStart;
  r.innerHTML=exResHTML();
  if(id){var x=document.getElementById(id);if(x){x.focus();try{if(pos!=null)x.setSelectionRange(pos,pos)}catch(_){}}}
}
function exLigneHTML(uid,nom,sous){
  var e=sfEtatSuivi(uid), moi=uid===sfMoi();
  return '<div class="cm-ligne cm-xp-l">'+cmAv(uid,nom,'m')+'<span class="cm-xp-l-t">'+cmNomLien(uid,nom)+(sous?'<em>'+esc(sous)+'</em>':'')+'</span>'
    +(moi?'<em class="cm-xp-toi">C’est toi</em>':'<button type="button" class="cm-suivre'+(e.on?' on':'')+'" onclick="sfSuivre(\''+esc(uid)+'\').then(exResMaj)">'+(e.on?'':cmI('suivre'))+e.l+'</button>')+'</div>';
}
function exNomDe(uid){var u=(soc.public||[]).find(function(x){return x.uid===uid});return sf.noms[uid]||(u&&u.pseudo)||'Un trader'}
function exResHTML(){
  var m=EX.mode, S=socProfil();
  if(m==='tel')return exTelHTML(S);
  if(m==='geo')return exGeoHTML(S);
  if(m==='contacts')return exContactsHTML();
  var q=sfNorm(EX.q); if(!q)return '';
  var moi=sfMoi();
  var L=Object.keys(sf.noms).filter(function(u){return u!==moi&&sf.noms[u]&&sf.noms[u]!=='Privé'}).map(function(u){
    var pu=(soc.public||[]).find(function(x){return x.uid===u})||{}, priv=sfPrive(u), nom=sfNorm(sf.noms[u]);
    var ex=priv?'':sfNorm([pu.ville||''].concat(pu.tags||[]).join(' '));
    var sc=nom.indexOf(q)===0?4:nom.indexOf(q)>=0?3:ex.indexOf(q)>=0?2:0;
    return {u:u,sc:sc,sous:priv?'Profil privé':[pu.ville,(pu.tags||[]).slice(0,2).join(' · ')].filter(Boolean).join(' · ')};
  }).filter(function(x){return x.sc}).sort(function(a,b){return b.sc-a.sc||sf.noms[a.u].localeCompare(sf.noms[b.u])}).slice(0,12);
  return L.length?'<div class="cm-xp-ls">'+L.map(function(x){return exLigneHTML(x.u,sf.noms[x.u],x.sous)}).join('')+'</div>'
    :'<p class="cm-xp-vide">Aucun trader ne correspond à « '+esc(EX.q)+' ».</p>';
}
function exChercher(v){EX.q=String(v||'');if(EX.mode){EX.mode='';document.querySelectorAll('.cm-xp-mb').forEach(function(b){b.classList.remove('on');b.setAttribute('aria-pressed','false')})}exResMaj()}

/* ── Par numéro : l'empreinte du numéro au format international, jamais le numéro ── */
function exTelNorme(t){
  var s=String(t||'').replace(/[^\d+]/g,'');
  if(s.indexOf('00')===0)s='+'+s.slice(2);
  if(s.charAt(0)!=='+'){
    if(s.charAt(0)==='0'&&s.length===10)s='+33'+s.slice(1);
    else if(s.length===9&&/^[67]/.test(s))s='+33'+s;
    else return '';
  }
  var d=s.slice(1).replace(/\D/g,'');
  if(d.indexOf('330')===0&&d.length===12)d='33'+d.slice(3);
  if(d.length<8||d.length>15)return '';
  return '+'+d;
}
async function exTelHash(e164){
  var b=new TextEncoder().encode('minotor:'+e164), h=await crypto.subtle.digest('SHA-256',b);
  return [].map.call(new Uint8Array(h),function(x){return x.toString(16).padStart(2,'0')}).join('');
}
function exTelHTML(S){
  var R=EX.telRes, res='';
  if(R){
    if(R.err)res='<p class="cm-xp-err">'+esc(R.err)+'</p>';
    else if(R.uid)res='<div class="cm-xp-ls">'+exLigneHTML(R.uid,exNomDe(R.uid),R.uid===sfMoi()?'':'Trouvé par son numéro')+'</div>';
    else res='<p class="cm-xp-vide">Aucun trader n’a lié ce numéro à son profil. Il peut le faire ici même, dans Explorer.</p>';
  }
  return '<div class="cm-xp-p">'
    +'<label class="cm-champ"><span>Le numéro d’un trader</span><span class="cm-xp-tel"><input id="ex-tel" type="tel" inputmode="tel" autocomplete="off" placeholder="06 12 34 56 78 ou +33 6 12…" value="'+esc(EX.tel)+'" oninput="EX.tel=this.value" onkeydown="if(event.key===\'Enter\'){event.preventDefault();exTelChercher()}"/>'
      +'<button type="button" class="cm-btn" onclick="exTelChercher()">'+cmI('loupe')+'Chercher</button></span></label>'
    +res
    +'<div class="cm-xp-moi">'+(S.telH
      ?'<span class="cm-xp-moi-t">'+cmI('check')+'<span><b>Ton numéro est lié</b> (finissant par '+esc(S.telFin||'··')+') : un trader qui le connaît te trouve.</span></span><button type="button" class="cm-btn mini" onclick="exTelDelier()">Retirer</button>'
      :'<span class="cm-xp-moi-t">'+cmI('tel')+'<span><b>Te faire trouver par ton numéro</b>Seuls ceux qui le connaissent déjà pourront te trouver.</span></span>'
        +'<span class="cm-xp-tel"><input id="ex-tel-moi" type="tel" inputmode="tel" autocomplete="tel" placeholder="Ton numéro" aria-label="Ton numéro de téléphone" onkeydown="if(event.key===\'Enter\'){event.preventDefault();exTelLier()}"/><button type="button" class="cm-btn" onclick="exTelLier()">Lier mon numéro</button></span>')
      +(EX.telMoiErr?'<p class="cm-xp-err">'+esc(EX.telMoiErr)+'</p>':'')+'</div>'
    +'<p class="cm-xp-n">'+cmI('cadenas')+'Ton numéro n’est jamais montré ni gardé en clair : seule son empreinte (SHA-256) est enregistrée. Elle se vérifie une à une, elle ne se liste pas.</p>'
  +'</div>';
}
async function exTelChercher(){
  var v=(document.getElementById('ex-tel')||{}).value||EX.tel, e=exTelNorme(v);
  EX.tel=v;
  if(!e){EX.telRes={err:'Ce numéro est incomplet : 10 chiffres (06…), ou le format international (+33…).'};exResMaj();return}
  try{
    var h=await exTelHash(e), F=window.fbFns, x=await F.getDoc(F.doc(window.fbDb,'annuaire',h));
    EX.telRes=x.exists()&&x.data()&&x.data().uid?{uid:x.data().uid}:{};
    if(EX.telRes.uid&&!sf.noms[EX.telRes.uid]&&soc.public===null)sfCharger();
  }catch(err){EX.telRes={err:err.code==='permission-denied'?'La recherche par numéro n’est pas encore ouverte : la règle Firestore « annuaire » doit être publiée.':'La recherche n’a pas abouti : '+(err.message||'erreur')}}
  exResMaj();
}
async function exTelLier(){
  var v=(document.getElementById('ex-tel-moi')||{}).value, e=exTelNorme(v);
  if(!e){EX.telMoiErr='Ce numéro est incomplet : 10 chiffres (06…), ou le format international (+33…).';exResMaj();return}
  var d=getUserData(); if(!d)return;
  var h=await exTelHash(e), F=window.fbFns;
  d.social=Object.assign({pseudo:'',visible:false},d.social);
  try{
    if(d.social.telH&&d.social.telH!==h)await F.deleteDoc(F.doc(window.fbDb,'annuaire',d.social.telH)).catch(function(){});
    await F.setDoc(F.doc(window.fbDb,'annuaire',h),{uid:currentUser.uid,maj:Date.now()});
  }catch(err){
    // Refusé : un numéro déjà lié à un autre compte (la règle ne laisse personne prendre l'empreinte d'un autre), sinon la règle manque.
    var pris=false;
    if(err.code==='permission-denied')try{var x=await F.getDoc(F.doc(window.fbDb,'annuaire',h));pris=!!(x.exists()&&x.data()&&x.data().uid&&x.data().uid!==currentUser.uid)}catch(_){}
    EX.telMoiErr=pris?'Ce numéro est déjà lié à un autre compte Minotor : retire-le de cet autre compte d’abord.'
      :err.code==='permission-denied'?'La recherche par numéro n’est pas encore ouverte : la règle Firestore « annuaire » doit être publiée.':(err.message||'Erreur');
    exResMaj();return}
  d.social.telH=h; d.social.telFin=e.slice(-2);
  await saveUserData(d);
  EX.telMoiErr=''; sfToast('Ton numéro est lié'); exResMaj();
}
async function exTelDelier(){
  var d=getUserData(); if(!d||!d.social||!d.social.telH)return;
  if(!await jdConfirmer({titre:'Retirer ton numéro ?',texte:'Plus personne ne pourra te trouver par ton numéro. Tu pourras le lier à nouveau.',ok:'Retirer',danger:true}))return;
  var F=window.fbFns;
  try{await F.deleteDoc(F.doc(window.fbDb,'annuaire',d.social.telH))}catch(_){}
  delete d.social.telH; delete d.social.telFin;
  await saveUserData(d);
  sfToast('Ton numéro est retiré'); exResMaj();
}

/* ── Autour de moi : la position arrondie (0,1°), jamais plus précise ; sinon la ville ── */
function exKm(a,b){
  var R=6371, k=Math.PI/180, dLa=(b.la-a.la)*k, dLo=(b.lo-a.lo)*k;
  var x=Math.sin(dLa/2)*Math.sin(dLa/2)+Math.cos(a.la*k)*Math.cos(b.la*k)*Math.sin(dLo/2)*Math.sin(dLo/2);
  return 2*R*Math.asin(Math.min(1,Math.sqrt(x)));
}
function exKmTxt(k){return k<8?'tout près de toi':'à ~'+(k<50?Math.max(10,Math.round(k/5)*5):Math.round(k/10)*10)+' km'}
function exVille(v){return sfNorm(String(v||'').split(',')[0]).replace(/[^a-z0-9 ]/g,'').trim()}
function exGeoHTML(S){
  var moi=sfMoi(), maVille=exVille(S.ville), pub=(soc.public||[]).filter(function(u){return u&&u.uid!==moi&&u.pseudo&&!u.prive&&!sfPrive(u.uid)});
  var proches=[], vus={};
  if(EX.geo)pub.forEach(function(u){if(u.geo&&isFinite(u.geo.la)&&isFinite(u.geo.lo)){var k=exKm(EX.geo,u.geo);if(k<=150){proches.push({u:u,k:k});vus[u.uid]=1}}});
  proches.sort(function(a,b){return a.k-b.k});
  var ville=maVille?pub.filter(function(u){return !vus[u.uid]&&exVille(u.ville)===maVille}):[];
  var h='<div class="cm-xp-p">';
  if(!EX.geo){
    h+='<div class="cm-xp-moi"><span class="cm-xp-moi-t">'+cmI('position')+'<span><b>Les traders autour de toi</b>Ta position est arrondie à une dizaine de kilomètres ; elle n’est publiée que si tu le choisis.</span></span>'
      +'<button type="button" class="cm-btn" onclick="exGeo()"'+(EX.geoEnCours?' disabled':'')+'>'+cmI('position')+(EX.geoEnCours?'Localisation…':'Utiliser ma position')+'</button></div>'
      +(EX.geoErr?'<p class="cm-xp-err">'+esc(EX.geoErr)+'</p>':'');
  }else{
    h+=proches.length?'<div class="cm-xp-ls">'+proches.slice(0,20).map(function(x){return exLigneHTML(x.u.uid,x.u.pseudo,exKmTxt(x.k)+(x.u.ville?' · '+x.u.ville:''))}).join('')+'</div>'
      :'<p class="cm-xp-vide">Personne n’a encore choisi d’apparaître autour de toi (150 km). Sois le premier : active l’interrupteur ci-dessous.</p>';
  }
  if(ville.length)h+='<h4 class="cm-xp-st">'+cmI('pin')+'Dans ta ville · '+esc(S.ville.split(',')[0])+'</h4><div class="cm-xp-ls">'+ville.slice(0,20).map(function(u){return exLigneHTML(u.uid,u.pseudo,u.ville||'')}).join('')+'</div>';
  else if(!maVille)h+='<p class="cm-xp-n">'+cmI('pin')+'Ajoute ta ville dans « Modifier le profil » : les traders de ta ville t’apparaîtront ici, même sans ta position.</p>';
  h+='<div class="cm-xp-vis">'+cmSwitch('ex-geo-on',!!S.geoOn,'Apparaître dans « Autour de moi »','Ta position arrondie (une dizaine de kilomètres) sur ton profil public. '+(S.prive?'Ton profil est privé : elle n’est pas publiée.':'Tu peux l’éteindre quand tu veux.'))+'</div>';
  return h+'</div>';
}
function exGeo(){
  if(!navigator.geolocation){EX.geoErr='Ton navigateur ne donne pas ta position. Ajoute ta ville à ton profil : les traders de ta ville apparaîtront ici.';exResMaj();return}
  EX.geoEnCours=true;EX.geoErr='';exResMaj();
  navigator.geolocation.getCurrentPosition(function(p){
    EX.geoEnCours=false;
    EX.geo={la:Math.round(p.coords.latitude*10)/10,lo:Math.round(p.coords.longitude*10)/10};
    var d=getUserData();
    if(d&&d.social&&d.social.geoOn){d.social.geo=EX.geo;saveUserData(d);socPublier().catch(function(){})}
    exResMaj();
  },function(e){
    EX.geoEnCours=false;
    EX.geoErr=e&&e.code===1?'Tu as refusé la localisation : autorise-la dans ton navigateur, ou ajoute ta ville à ton profil.':'Ta position n’a pas pu être lue. Réessaie, ou ajoute ta ville à ton profil.';
    exResMaj();
  },{enableHighAccuracy:false,timeout:12000,maximumAge:600000});
}
async function exGeoVisible(on){
  var d=getUserData(); if(!d)return;
  d.social=Object.assign({pseudo:'',visible:false},d.social);
  d.social.geoOn=!!on;
  if(on&&EX.geo)d.social.geo=EX.geo;
  if(!on)delete d.social.geo;
  await saveUserData(d);
  // Le profil public republié et la liste relue (sans elle, le pupitre et le Fil perdraient leurs chiffres).
  socChargerPublic().catch(function(){});
  sfToast(on?(EX.geo?'Tu apparais autour de toi':'Tu apparaîtras dès que ta position sera lue'):'Tu n’apparais plus autour de toi');
  if(on&&!EX.geo)exGeo();
}

/* ── Mes contacts (Contact Picker) : les numéros restent sur l'appareil, seules leurs empreintes sont cherchées ── */
function exContactsHTML(){
  if(!exContactsOk())return '<div class="cm-xp-p"><p class="cm-xp-vide">'+cmI('contacts')+'Ton navigateur ne donne pas accès à tes contacts : c’est possible sur Android, avec Chrome. Ailleurs, cherche un trader par son numéro.</p>'
    +'<button type="button" class="cm-btn" onclick="exMode(\'tel\')">'+cmI('tel')+'Chercher par numéro</button></div>';
  var C=EX.contacts, h='<div class="cm-xp-p"><div class="cm-xp-moi"><span class="cm-xp-moi-t">'+cmI('contacts')+'<span><b>Tes contacts sur Minotor</b>Choisis les contacts à vérifier : leurs numéros ne quittent pas ton téléphone, seules leurs empreintes sont cherchées.</span></span>'
    +'<button type="button" class="cm-btn" onclick="exContacts()"'+(C&&C.enCours?' disabled':'')+'>'+cmI('contacts')+(C&&C.enCours?'Recherche…':'Choisir des contacts')+'</button></div>';
  if(C&&C.err)h+='<p class="cm-xp-err">'+esc(C.err)+'</p>';
  else if(C&&!C.enCours)h+=C.l.length?'<div class="cm-xp-ls">'+C.l.map(function(x){return exLigneHTML(x.uid,exNomDe(x.uid),x.nom?'Dans tes contacts : '+x.nom:'Dans tes contacts')}).join('')+'</div>'
    :'<p class="cm-xp-vide">Aucun de ces '+cmPl(C.n||0,'numéro')+' n’est lié à un profil Minotor pour l’instant.</p>';
  return h+'</div>';
}
async function exContacts(){
  if(!exContactsOk())return;
  var L;
  try{L=await navigator.contacts.select(['name','tel'],{multiple:true})}catch(e){EX.contacts={err:'L’accès aux contacts a été refusé.'};exResMaj();return}
  var nums=[], vu={};
  (L||[]).forEach(function(c){(c.tel||[]).forEach(function(t){var e=exTelNorme(t);if(e&&!vu[e]){vu[e]=1;nums.push({nom:(c.name&&c.name[0])||'',e:e})}})});
  nums=nums.slice(0,300);
  EX.contacts={enCours:true,l:[],n:nums.length};exResMaj();
  var F=window.fbFns, moi=sfMoi(), tr=[], deja={}, refus=false;
  for(var i=0;i<nums.length;i+=10){
    await Promise.all(nums.slice(i,i+10).map(async function(n){
      try{var h=await exTelHash(n.e), x=await F.getDoc(F.doc(window.fbDb,'annuaire',h));
        if(x.exists()){var u=x.data().uid;if(u&&u!==moi&&!deja[u]){deja[u]=1;tr.push({uid:u,nom:n.nom})}}}
      catch(e){if(e&&e.code==='permission-denied')refus=true}
    }));
  }
  EX.contacts=refus&&!tr.length?{err:'La recherche par numéro n’est pas encore ouverte : la règle Firestore « annuaire » doit être publiée.'}:{l:tr,n:nums.length};
  exResMaj();
}
(function(){
  document.addEventListener('change',function(e){var t=e.target;if(t&&t.id==='ex-geo-on')exGeoVisible(t.checked)});
})();
