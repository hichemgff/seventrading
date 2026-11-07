/* ══════════════════════════════════════════════════════════════════════
   LE PASS : LES CLÉS SECRÈTES (outils/communaute/pass-cles.js, préfixe psk, état PSK)
   Le « Have a secret key? » du Prop Pass de Lucid, au langage de Minotor (31 octobre 2026, lot 2 du Pass) : une clé
   (« ARIANE-7KQ2X ») que les deux admins créent pour un live, un concours, un ami. Elle donne des Mint’or (20 000 au plus),
   des coffres (5 au plus) ou un objet échangeable (jamais un objet de départ, de la piste ni du treizième travail :
   pskObjetOk) — jamais de l'alpha, qui reste celui de la saison —, à un nombre de traders choisi, jusqu'à une date.
   · passCles/{code} = {r:{dr} | {co, n} | {o}, max, n, fin (ms), pris:{uid: ms}, cree, par, note} : un membre la lit par son
     code (jamais la liste) et l'utilise une fois, en transaction (n + 1 et pris.<lui>), avant sa fin, tant qu'il en reste.
     Ce que dit le document n'est jamais pris tel quel : la récompense est assainie (pskRecompense).
   · Une clé déjà prise par toi au serveur, que ton Pass ne connaît pas (une écriture perdue) : sa récompense t'est rendue.
   · Sans la règle « passCles » (permission-denied) : « Les clés secrètes ne sont pas encore ouvertes. »
   · Le panneau d'admin (adminAutorise ; les composants de Mon profil) en bas de l'onglet Coffres : créer une clé, la liste,
     « Copier », « Supprimer » (jdConfirmer). Rien de natif, aucun title.
   ══════════════════════════════════════════════════════════════════════ */
var PSK={occ:false,saisie:'',msg:'',ton:'',co:'',adm:{genre:'co',dr:'1000',co:'or',n:'1',o:'',q:'',max:'50',val:30,note:''},
  liste:null,ko:'',charge:false,cree:null,admOcc:false,admMsg:'',admTon:''};
var PSK_MOTS=['ARIANE','HERMES','MIDAS','ICARE','THESEE','ARGOS','DELPHES','OLYMPE','CNOSSOS','PLOUTOS'];
var PSK_ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
var PSK_DUREES=[[1,'1 jour'],[7,'7 jours'],[30,'30 jours'],[90,'90 jours']];
var PSK_GENRES=[['dr','Mint’or'],['co','Coffre'],['o','Objet']];
var PSK_DR_MAX=20000, PSK_CO_MAX=5, PSK_MAX=10000;
var PSK_MSG={
  format:'Cette clé n’existe pas. Vérifie les lettres.',
  inconnue:'Cette clé n’existe pas. Vérifie les lettres.',
  deja:'Tu as déjà utilisé cette clé.',
  epuisee:'Cette clé a déjà servi à tout le monde.',
  regle:'Les clés secrètes ne sont pas encore ouvertes.',
  vide:'Cette clé n’ouvre plus rien.',
  reseau:'La clé n’a pas pu être vérifiée. Réessaie dans un instant.',
  connexion:'Connecte-toi pour utiliser une clé.',
  rien:'Écris ta clé, par exemple ARIANE-7KQ2X.'
};

/* ── Le code : des lettres et des chiffres (6 à 16), sans les tirets ni les espaces ; « ARIANE-7KQ2X » à l'écran ── */
function pskNorme(s){var c=String(s||'').toUpperCase().replace(/[\s\-‐‑‒–—―_.]/g,'');return /^[A-Z0-9]{6,16}$/.test(c)?c:''}
function pskAffiche(c){
  c=String(c||'');
  for(var i=0;i<PSK_MOTS.length;i++){var w=PSK_MOTS[i];if(c.indexOf(w)===0&&c.length===w.length+5)return w+'-'+c.slice(w.length)}
  return c;
}
// Un objet qu'une clé peut donner : un objet échangeable du catalogue. Ceux de départ, de la piste de la saison (excl) et du
// treizième travail restent à ceux qui les gagnent — ni clé, ni coffre, ni Néo-Agora, ni marché (comme psmEchangeable).
function pskObjetOk(id){var o=typeof id==='string'?psObjet(id):null;return !!(o&&!o.excl&&!o.depart)}
// La récompense d'une clé, assainie : des Mint’or (20 000 au plus), des coffres connus (5 au plus), un objet échangeable ;
// jamais d'alpha. Rien de valable : null (une clé vers un objet de la piste : « Cette clé n'ouvre plus rien »).
function pskRecompense(r){
  if(!r||typeof r!=='object'||Array.isArray(r))return null;
  var R={}, dr=Math.floor(Number(r.dr)), n=Math.floor(Number(r.n));
  if(isFinite(dr)&&dr>0)R.dr=Math.min(PSK_DR_MAX,dr);
  if(typeof r.co==='string'&&Object.prototype.hasOwnProperty.call(PS_COFFRES,r.co)){R.co=r.co;R.n=Math.max(1,Math.min(PSK_CO_MAX,isFinite(n)?n:1))}
  if(pskObjetOk(r.o))R.o=r.o;
  return R.dr||R.co||R.o?R:null;
}
function pskRecLib(R){
  if(!R)return '';
  var p=[];
  if(R.o){var o=psObjet(R.o);if(o)p.push(o.nom)}
  if(R.co)p.push(PS_COFFRES[R.co].nom+(R.n>1?' ×'+R.n:''));
  if(R.dr)p.push(psNb(R.dr)+' Mint’or');
  return p.join(' · ');
}
// La fin d'une clé, en heure de Paris : « 12 novembre » (l'année si ce n'est pas celle-ci).
function pskJourParis(ms){try{return new Date(ms).toLocaleString('sv-SE',{timeZone:'Europe/Paris'}).slice(0,10)}catch(e){return psIso(new Date(ms))}}
function pskJour(ms,court){
  var iso=pskJourParis(ms), d=new Date(iso+'T12:00:00'), an=iso.slice(0,4)!==psAuj().slice(0,4);
  return (d.getDate()===1?'1er':d.getDate())+' '+d.toLocaleDateString('fr-FR',{month:court?'short':'long'})+(an?' '+iso.slice(0,4):'');
}
// La transaction : celle du vrai Firestore (fbTx, comme la synchro du document), sinon celle de fbFns (le simulateur des tests).
function pskRun(){
  var F=window.fbFns, X=window.fbTx;
  if(X&&F&&F.doc===X.doc&&typeof X.runTransaction==='function')return X.runTransaction;
  return F&&typeof F.runTransaction==='function'?F.runTransaction:null;
}
function pskErr(e){var c=String(e&&(e.code||e.message)||'');return /permission-denied|insufficient permissions/i.test(c)?'regle':'reseau'}

/* ── Utiliser une clé ── */
async function pskCle(brut){
  var code=pskNorme(brut);
  if(!String(brut||'').trim())return {e:'rien'};
  if(!code)return {e:'format'};
  if(!psPeut()||!currentUser||!currentUser.uid)return {e:'connexion'};
  var P=psEtat();if(!P)return {e:'connexion'};
  if(P.cles&&Object.prototype.hasOwnProperty.call(P.cles,code))return {e:'deja',code:code};
  var F=window.fbFns, run=pskRun(), db=window.fbDb, moi=currentUser.uid;
  if(!F||!F.doc||!run)return {e:'reseau'};
  var ref=F.doc(db,'passCles',code), out=null;
  try{
    await run(db,async function(tx){
      out=null;
      var s=await tx.get(ref);
      if(!s.exists()){out={e:'inconnue'};return}
      var d=s.data()||{}, now=Date.now(), R=pskRecompense(d.r), pris=d.pris&&typeof d.pris==='object'?d.pris:{};
      // déjà prise par toi au serveur (ton Pass ne le sait pas : une écriture perdue) — la récompense se rend
      if(Object.prototype.hasOwnProperty.call(pris,moi)){out={e:R?'dejaServeur':'vide',R:R};return}
      if(!(Number(d.fin)>now)){out={e:'finie',fin:Number(d.fin)||now};return}
      if(!((Number(d.n)||0)<(Number(d.max)||0))){out={e:'epuisee'};return}
      if(!R){out={e:'vide'};return}
      var maj={n:(Number(d.n)||0)+1};maj['pris.'+moi]=now;
      tx.update(ref,maj);
      out={e:'ok',R:R};
    });
  }catch(e){return {e:pskErr(e)}}
  if(!out)return {e:'reseau'};
  if(out.e!=='ok'&&out.e!=='dejaServeur')return out;
  // Le Pass relu après l'attente (une synchro a pu le remplacer) : la clé notée, la récompense donnée, l'écriture tout de suite.
  P=psEtat();if(!P)return {e:'connexion'};
  if(P.cles&&Object.prototype.hasOwnProperty.call(P.cles,code))return {e:'deja',code:code};
  P.cles[code]=Date.now();
  var r=psDonner(P,out.R,'Clé secrète '+pskAffiche(code),'cle');
  psChange(true);psSauverVite();
  return {e:'ok',code:code,R:out.R,r:r,rendue:out.e==='dejaServeur'};
}
// Le champ « Une clé secrète ? »
async function pskClic(){
  if(PSK.occ)return;
  var inp=document.getElementById('ps-cle-in'), brut=inp?inp.value:PSK.saisie;PSK.saisie=brut;
  PSK.occ=true;PSK.co='';pskMsg('Vérification…','att');pskOcc(true);
  var x;try{x=await pskCle(brut)}catch(e){console.error('pass, clé :',e);x={e:'reseau'}}
  PSK.occ=false;pskOcc(false);
  if(x.e==='ok'){
    var lib=pskRecLib(x.R);PSK.saisie='';
    if(x.R.co){PSK.co=x.R.co;if(typeof PSU!=='undefined')PSU.cof=x.R.co}
    pskMsg('Clé déverrouillée · '+lib+(x.rendue?' (elle était déjà à toi : sa récompense t’est rendue)':''),'ok');
    var ap=x.R.o?psApercuHTML(x.R.o,'s'):x.R.co?psCoffreVisuel(x.R.co,'s'):psI('drachme');
    psToast({t:'Clé déverrouillée · '+lib,b:x.R.co?'Dans tes coffres : ouvre-le quand tu veux.':x.R.o?(x.r&&x.r.doublon?'Déjà à toi : il devient '+psNb(x.r.dr)+' Mint’or.':'Dans ton trésor.'):'Ajoutés à tes Mint’or.',ap:ap,ms:3600});
    if(typeof psMajVue==='function')psMajVue();
    pskMsgPoser();
    return x;
  }
  var t=x.e==='finie'?'Cette clé a expiré le '+pskJour(x.fin)+'.':PSK_MSG[x.e]||PSK_MSG.reseau;
  pskMsg(t,x.e==='rien'?'':'non');
  if(x.e==='rien'||x.e==='format'||x.e==='inconnue'){var f=document.getElementById('ps-cle-in');if(f)f.focus({preventScroll:true})}
  return x;
}
function pskOcc(on){
  var b=document.getElementById('ps-cle-b');if(b){b.setAttribute('aria-busy',on?'true':'false');b.classList.toggle('off',!!on)}
}
function pskMsg(t,ton){PSK.msg=t||'';PSK.ton=ton||'';pskMsgPoser()}
function pskMsgPoser(){
  var m=document.getElementById('ps-cle-m');if(!m)return;
  var h=pskMsgHTML();if(m.innerHTML!==h)m.innerHTML=h;
  m.className='ps-cle-m'+(PSK.ton?' '+PSK.ton:'');
}
function pskMsgHTML(){
  if(!PSK.msg)return '';
  var co=PSK.co&&psEtat()&&Number(psEtat().co[PSK.co])>0;
  var ic=PSK.ton==='ok'?psI('coche'):PSK.ton==='non'?psI('croix'):'';
  return ic+'<span>'+esc(PSK.msg)+'</span>'+(co?' <button type="button" class="ps-b ps-recl ps-cle-ouv" onclick="psOuvrirClic(\''+PSK.co+'\',this)">Ouvrir maintenant</button>':'');
}
function pskFormHTML(){
  return '<form class="ps-cle" id="ps-cle" onsubmit="event.preventDefault();pskClic()" novalidate>'
    +'<label for="ps-cle-in" class="ps-cle-t">'+psI('verrou')+'Une clé secrète ?</label>'
    +'<div class="ps-cle-l"><input id="ps-cle-in" class="ps-cle-in" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="16" placeholder="ARIANE-7KQ2X" aria-describedby="ps-cle-m" value="'+esc(PSK.saisie)+'" oninput="PSK.saisie=this.value">'
      +'<button type="submit" class="ps-b'+(PSK.occ?' off':'')+'" id="ps-cle-b" aria-busy="'+(PSK.occ?'true':'false')+'">Déverrouiller</button></div>'
    +'<p class="ps-cle-m'+(PSK.ton?' '+PSK.ton:'')+'" id="ps-cle-m" role="status" aria-live="polite">'+pskMsgHTML()+'</p>'
  +'</form>';
}

/* ═══ LE PANNEAU D'ADMIN (les deux créateurs) ═══ */
function pskAdmin(){return typeof adminAutorise==='function'&&adminAutorise()}
function pskSegHTML(id,lab,L,v,cle){
  return '<div class="ps-seg psk-seg" id="'+id+'" role="radiogroup" aria-label="'+esc(lab)+'" onkeydown="psSegTouche(event)">'+L.map(function(x){var on=String(v)===String(x[0]);
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" onclick="pskAdmPoser(\''+cle+'\',\''+x[0]+'\')">'+esc(x[1])+'</button>'}).join('')+'</div>';
}
function pskAdminHTML(){
  if(!pskAdmin())return '';
  // la liste se relit à chaque visite de l'onglet, au plus une fois par minute (les usages des traders) ; une lecture ratée (le
  // réseau, la règle pas encore publiée) se retente aussi, une minute après (sinon il fallait recharger la page)
  if(!PSK.charge&&(PSK.ko?Date.now()-(PSK.koT||0)>6e4:(PSK.liste===null||Date.now()-(PSK.listeT||0)>6e4)))setTimeout(pskAdmCharger,0);
  var A=PSK.adm, ch;
  if(A.genre==='dr')ch='<label class="pf-champ psk-ch">Combien de Mint’or<input id="psk-dr" type="text" inputmode="numeric" autocomplete="off" value="'+esc(A.dr)+'" oninput="PSK.adm.dr=this.value" aria-describedby="psk-dr-a"><em id="psk-dr-a">De 1 à '+psNb(PSK_DR_MAX)+'.</em></label>';
  else if(A.genre==='co')ch='<div class="pf-champ psk-ch"><span id="psk-co-l">Quel coffre</span>'+pskSegHTML('psk-co','Quel coffre',PS_COFFRES_ORDRE.map(function(t){return [t,pskCoffreCourt(t)]}),A.co,'co')+'</div>'
    +'<label class="pf-champ psk-ch">Combien de coffres<input id="psk-n" type="text" inputmode="numeric" autocomplete="off" value="'+esc(A.n)+'" oninput="PSK.adm.n=this.value" aria-describedby="psk-n-a"><em id="psk-n-a">De 1 à '+PSK_CO_MAX+'.</em></label>';
  else ch='<div class="pf-champ psk-ch psk-large"><span>Quel objet</span>'+pskObjetsHTML()+'</div>';
  var cree=PSK.cree?'<div class="psk-cree" role="status"><span>Clé créée</span><b class="psk-code">'+esc(pskAffiche(PSK.cree.id))+'</b><em>'+esc(pskRecLib(pskRecompense(PSK.cree.r))+' · '+psPl(PSK.cree.max,'trader')+' · jusqu’au '+pskJour(PSK.cree.fin,true))+'</em>'
    +'<button type="button" class="settings-btn" onclick="pskCopier(\''+PSK.cree.id+'\')">Copier</button></div>':'';
  return '<section class="settings-section pf-sec psk-adm" id="psk-adm" data-casse="non">'
    +'<div class="settings-section-title">Les clés secrètes · admin</div>'
    +'<p class="psk-adm-n">Une clé pour un live, un concours, un ami : des Mint’or, des coffres ou un objet — jamais de l’alpha. Visible des seuls admins.</p>'
    +'<div class="psk-grille">'
      +'<div class="pf-champ psk-ch psk-large"><span>Ce qu’elle donne</span>'+pskSegHTML('psk-genre','Ce qu’elle donne',PSK_GENRES,A.genre,'genre')+'</div>'
      +ch
      +'<label class="pf-champ psk-ch">Combien de traders<input id="psk-max" type="text" inputmode="numeric" autocomplete="off" value="'+esc(A.max)+'" oninput="PSK.adm.max=this.value" aria-describedby="psk-max-a"><em id="psk-max-a">De 1 à '+psNb(PSK_MAX)+' ; chacun une fois.</em></label>'
      +'<div class="pf-champ psk-ch"><span>Valable</span>'+pskSegHTML('psk-val','Valable',PSK_DUREES,A.val,'val')+'</div>'
      +'<label class="pf-champ psk-ch psk-large">Note<input id="psk-note" type="text" autocomplete="off" maxlength="80" placeholder="Live du 31 octobre" value="'+esc(A.note)+'" oninput="PSK.adm.note=this.value"><em>Pour vous seuls (80 caractères).</em></label>'
    +'</div>'
    +'<div class="psk-pied"><button type="button" class="settings-btn" id="psk-creer" onclick="pskCreer()"'+(PSK.admOcc?' aria-busy="true"':'')+'>Créer la clé</button>'
      +'<p class="psk-msg'+(PSK.admTon?' '+PSK.admTon:'')+'" id="psk-msg" role="status" aria-live="polite">'+esc(PSK.admMsg)+'</p></div>'
    +cree
    +'<div class="psk-liste" id="psk-liste">'+pskListeHTML()+'</div>'
  +'</section>';
}
function pskCoffreCourt(t){return {bronze:'Hermès',argent:'Ploutos',or:'Midas',minotaure:'Minotaure'}[t]||t}
// Le choix d'un objet : une liste maison (radiogroup), filtrée par un champ ; seulement les objets échangeables (pskObjetOk).
function pskObjetsHTML(){
  var A=PSK.adm, q=String(A.q||'').trim().toLowerCase();
  var L=Object.keys(PS_OBJ||{}).filter(function(id){var o=PS_OBJ[id];return pskObjetOk(id)&&(!q||o.nom.toLowerCase().indexOf(q)>=0||(PS_RARE[o.r]&&PS_RARE[o.r].nom.toLowerCase().indexOf(q)===0))})
    .sort(function(a,b){return PS_RARE[PS_OBJ[b].r].rang-PS_RARE[PS_OBJ[a].r].rang||PS_OBJ[a].nom.localeCompare(PS_OBJ[b].nom,'fr')});
  // l'objet choisi reste visible : un filtre qui l'écarte choisit le premier de ce qu'il montre
  if(A.o&&!pskObjetOk(A.o))A.o='';
  if(L.length&&L.indexOf(A.o)<0)A.o=L[0];
  return '<input id="psk-q" class="psk-q" type="text" autocomplete="off" placeholder="Chercher un objet" aria-label="Chercher un objet" value="'+esc(A.q)+'" oninput="PSK.adm.q=this.value;pskObjetsMaj()">'
    +'<div class="psk-objs" id="psk-objs" role="radiogroup" aria-label="Quel objet" onkeydown="psSegTouche(event)">'+(L.length?L.map(function(id){var o=PS_OBJ[id], on=id===A.o;
      return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="psk-obj'+(on?' on':'')+'" onclick="pskAdmPoser(\'o\',\''+id+'\')"><i class="ps-rd" style="--c:'+PS_RARE[o.r].c+'"></i><b>'+esc(o.nom)+'</b><em>'+esc(PS_RARE[o.r].nom+' · '+(PS_TYPE_NOM[o.t]||''))+'</em></button>'}).join('')
      :'<p class="psk-vide">Aucun objet de ce nom.</p>')+'</div>';
}
function pskObjetsMaj(){
  var z=document.getElementById('psk-objs');if(!z)return;
  var x=document.createElement('div');x.innerHTML=pskObjetsHTML();var n=x.querySelector('#psk-objs');if(n)z.parentNode.replaceChild(n,z);
}
function pskAdmPoser(k,v){
  PSK.adm[k]=k==='val'?Number(v):v;PSK.admMsg='';PSK.admTon='';
  var s=document.getElementById('psk-adm');if(!s)return;
  var foc=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('[role=radiogroup]'), gid=foc&&foc.id;
  var x=document.createElement('div');x.innerHTML=pskAdminHTML();s.parentNode.replaceChild(x.firstChild,s);
  if(gid){var g=document.getElementById(gid), b=g&&g.querySelector('[aria-checked=true]');if(b)b.focus({preventScroll:true})}
}
function pskListeHTML(){
  if(PSK.ko)return '<p class="psk-vide">'+esc(PSK.ko==='regle'?'Les clés secrètes ne sont pas encore ouvertes : publie la règle « passCles » dans la console Firebase.':'La liste des clés n’a pas pu se lire.')+'</p>'
    +'<button type="button" class="settings-btn psk-relire" onclick="pskAdmRelire()">Réessayer</button>';
  if(PSK.liste===null)return '<p class="psk-vide">Les clés se lisent…</p>';
  if(!PSK.liste.length)return '<p class="psk-vide">Aucune clé pour l’instant.</p>';
  var now=Date.now();
  return '<ul class="psk-l" aria-label="Les clés">'+PSK.liste.map(function(k){
    var R=pskRecompense(k.r), fin=Number(k.fin)||0, fini=fin<=now, n=Number(k.n)||0, max=Number(k.max)||0;
    return '<li class="psk-li'+(fini||n>=max?' passe':'')+'"><span class="psk-li-t"><b class="psk-code">'+esc(pskAffiche(k.id))+'</b>'
      +'<span>'+esc((pskRecLib(R)||'rien')+' · '+psNb(n)+' / '+psNb(max)+' · '+(fini?'expirée le '+pskJour(fin,true):'jusqu’au '+pskJour(fin,true)))+'</span>'
      +(k.note?'<em>'+esc(k.note)+'</em>':'')+'</span>'
      +'<button type="button" class="settings-btn" onclick="pskCopier(\''+esc(k.id)+'\')">Copier</button>'
      +'<button type="button" class="settings-btn psk-sup" onclick="pskSupprimer(\''+esc(k.id)+'\')">Supprimer</button></li>'}).join('')+'</ul>';
}
function pskListePoser(){var z=document.getElementById('psk-liste');if(z)z.innerHTML=pskListeHTML()}
async function pskAdmCharger(){
  if(!pskAdmin()||PSK.charge)return;
  var F=window.fbFns, db=window.fbDb;if(!F||!F.getDocs||!F.collection){PSK.ko='reseau';PSK.koT=Date.now();pskListePoser();return}
  PSK.charge=true;
  try{
    var s=await F.getDocs(F.collection(db,'passCles')), L=[];
    s.forEach(function(x){var d=x.data()||{};L.push(Object.assign({id:x.id},d))});
    L.sort(function(a,b){return (Number(b.cree)||0)-(Number(a.cree)||0)});
    PSK.liste=L;PSK.ko='';PSK.listeT=Date.now();
  }catch(e){PSK.ko=pskErr(e);PSK.koT=Date.now();PSK.liste=null}
  PSK.charge=false;pskListePoser();
}
// « Réessayer » sous une liste qui n'a pas pu se lire : tout de suite, sans attendre la minute ; le focus reste dans la liste
async function pskAdmRelire(){
  if(PSK.charge)return;
  var a=document.activeElement, dedans=!!(a&&a.closest&&a.closest('#psk-liste'));
  PSK.ko='';PSK.liste=null;pskListePoser();
  await pskAdmCharger();
  a=document.activeElement;
  if(dedans&&(!a||a===document.body)){var f=document.querySelector('#psk-liste button')||document.getElementById('psk-creer');if(f)f.focus({preventScroll:true})}
}
function pskEntier(v,a,b){var x=String(v==null?'':v).replace(/[\s  ]/g,'');if(!/^\d+$/.test(x))return null;var n=Number(x);return n>=a&&n<=b?n:null}
// Un code tiré au sort : un mot du mythe et cinq lettres ou chiffres (sans 0, O, 1, I), par crypto.
function pskTirer(){
  var a=new Uint8Array(6);try{crypto.getRandomValues(a)}catch(e){for(var i=0;i<6;i++)a[i]=Math.floor(Math.random()*256)}
  var w=PSK_MOTS[a[0]%PSK_MOTS.length], s='';for(var j=1;j<6;j++)s+=PSK_ALPHA[a[j]%PSK_ALPHA.length];
  return w+s;
}
function pskAdmMsg(t,ton){PSK.admMsg=t;PSK.admTon=ton||'';var m=document.getElementById('psk-msg');if(m){m.textContent=t;m.className='psk-msg'+(ton?' '+ton:'')}}
async function pskCreer(){
  if(!pskAdmin()||PSK.admOcc)return;
  var A=PSK.adm, r=null;
  if(A.genre==='dr'){var dr=pskEntier(A.dr,1,PSK_DR_MAX);if(dr==null){pskAdmMsg('Des Mint’or : un nombre de 1 à '+psNb(PSK_DR_MAX)+'.','non');return}r={dr:dr}}
  else if(A.genre==='co'){var n=pskEntier(A.n,1,PSK_CO_MAX);if(!PS_COFFRES[A.co]||n==null){pskAdmMsg('Des coffres : de 1 à '+PSK_CO_MAX+'.','non');return}r={co:A.co,n:n}}
  else{if(!pskObjetOk(A.o)){pskAdmMsg('Choisis un objet.','non');return}r={o:A.o}}
  var max=pskEntier(A.max,1,PSK_MAX);if(max==null){pskAdmMsg('Combien de traders : un nombre de 1 à '+psNb(PSK_MAX)+'.','non');return}
  var val=PSK_DUREES.some(function(x){return x[0]===A.val})?A.val:30;
  var F=window.fbFns, db=window.fbDb;if(!F||!F.doc||!F.getDoc||!F.setDoc){pskAdmMsg(PSK_MSG.reseau,'non');return}
  PSK.admOcc=true;pskAdmMsg('Création…','att');
  try{
    var id='', i;
    for(i=0;i<6;i++){var c=pskTirer(), s=await F.getDoc(F.doc(db,'passCles',c));if(!s.exists()){id=c;break}}
    if(!id)throw {code:'aborted'};
    var now=Date.now();
    var doc={r:r,max:max,n:0,fin:now+val*864e5,pris:{},cree:now,par:String((currentUser&&currentUser.email)||''),note:String(A.note||'').trim().slice(0,80)};
    await F.setDoc(F.doc(db,'passCles',id),doc);
    PSK.cree=Object.assign({id:id},doc);PSK.adm.note='';
    if(PSK.liste)PSK.liste.unshift(PSK.cree);
    PSK.admOcc=false;PSK.admMsg='';PSK.admTon='';
    var z=document.getElementById('psk-adm');if(z){var x=document.createElement('div');x.innerHTML=pskAdminHTML();z.parentNode.replaceChild(x.firstChild,z)}
    psToast({t:'Clé créée · '+pskAffiche(id),b:esc(pskRecLib(pskRecompense(r))),ap:psI('verrou')});
    var cb=document.querySelector('#psk-adm .psk-cree .settings-btn');if(cb)cb.focus({preventScroll:true});
  }catch(e){PSK.admOcc=false;pskAdmMsg(pskErr(e)==='regle'?'La règle « passCles » n’est pas publiée : la clé n’a pas pu être créée.':'La clé n’a pas pu être créée. Réessaie.','non')}
}
async function pskCopier(id){
  var t=pskAffiche(id), ok=false;
  try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(t);ok=true}}catch(e){}
  psToast({t:ok?'Clé copiée':'La clé',b:esc(t)+(ok?'':' · copie-la à la main'),ap:psI('verrou')});
  return ok;
}
async function pskSupprimer(id){
  if(!pskAdmin())return;
  var ok=typeof jdConfirmer==='function'?await jdConfirmer({titre:'Supprimer la clé '+pskAffiche(id)+' ?',texte:'Ceux qui l’ont déjà utilisée gardent leur récompense ; personne d’autre ne pourra plus s’en servir.',ok:'Supprimer',annuler:'Garder',danger:true}):false;
  if(!ok)return;
  var F=window.fbFns, db=window.fbDb;
  try{
    await F.deleteDoc(F.doc(db,'passCles',id));
    if(PSK.liste)PSK.liste=PSK.liste.filter(function(k){return k.id!==id});
    if(PSK.cree&&PSK.cree.id===id)PSK.cree=null;
    var z=document.getElementById('psk-adm');if(z){var x=document.createElement('div');x.innerHTML=pskAdminHTML();z.parentNode.replaceChild(x.firstChild,z)}
    psToast({t:'Clé supprimée',b:esc(pskAffiche(id)),ap:psI('verrou')});
  }catch(e){psToast({t:'La clé n’a pas été supprimée',b:pskErr(e)==='regle'?'La règle « passCles » n’est pas publiée.':'Réessaie dans un instant.',ap:psI('verrou')})}
}
