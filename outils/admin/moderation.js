/* ═══ Modérer un membre (l'admin) : le suspendre, le réactiver, le supprimer ═══
   Demande de l'utilisateur, 25 octobre 2026 : « dans l'admin il faut donner la possibilité de supprimer des comptes ou de
   suspendre des comptes » — les comptes Minotor des membres (supprimer un compte de trading d'un membre existe déjà, sur
   chacune de ses cartes).
   · La suspension vit dans suspensions/{uid} = {etat:'suspendu'|'supprime', le, par, raison, fin (0 = sans fin), email,
     pseudo, prive} : seuls les admins l'écrivent, le membre lit la sienne. Tant qu'elle court, la règle Firestore lui refuse
     son document, son profil public et ce qu'il publierait ; à la connexion (enterApp → amoVerifier) il ne voit que l'écran
     de sa suspension, et s'il est en ligne quand elle tombe, l'écoute de sa suspension (amoEcouter) ferme son écran tout de
     suite. Ses données restent intactes : la lever (Réactiver) lui rend tout.
   · Supprimer efface son document et ce qu'il a dans la Communauté (profil, partages, direct, monde, records, présence, ses
     publications et leurs images), après avoir posé la marque « supprimé » (son appareil encore ouvert ne réécrit rien).
   · Sa connexion elle-même (Firebase Authentication) ne se bloque et ne s'efface que par la fonction Vercel api/membre.js,
     reliée quand FIREBASE_SERVICE_ACCOUNT est posée sur Vercel (AMO.api.pret) ; sinon, tout passe par Firestore seul.
   Jamais sur un admin ni sur soi-même. Rien de natif : la feuille d'Apple (#amo-f), jdConfirmer, jdAlerte. */
var AMO={el:null,prec:null,o:null,api:null,apiEn:false,cx:{},ecoute:null,bloque:null,supOuv:false,minuteur:0,ecranCl:null};
var AMO_DUREES=[{k:'7',l:'7 jours',j:7},{k:'30',l:'30 jours',j:30},{k:'0',l:'Sans limite',j:0}];
var AMO_REGLE='function suspendu() {\n  return exists(/databases/$(database)/documents/suspensions/$(request.auth.uid))\n    && (get(/databases/$(database)/documents/suspensions/$(request.auth.uid)).data.get(\'fin\', 0) == 0\n      || get(/databases/$(database)/documents/suspensions/$(request.auth.uid)).data.get(\'fin\', 0) > request.time.toMillis());\n}\nmatch /suspensions/{uid} {\n  allow read: if connecte() && (request.auth.uid == uid || admin());\n  allow create, update: if admin()\n    && request.resource.data.keys().hasOnly([\'etat\',\'le\',\'par\',\'raison\',\'fin\',\'email\',\'pseudo\',\'prive\'])\n    && request.resource.data.etat in [\'suspendu\',\'supprime\']\n    && request.resource.data.get(\'raison\', \'\') is string && request.resource.data.get(\'raison\', \'\').size() <= 300;\n  allow delete: if admin();\n}\n// et dans match /users/{uid} :\n//   allow read, write: if connecte() && ((request.auth.uid == uid && !suspendu()) || admin());';

/* ─── Petits outils ─── */
function amoEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function amoAdmin(email){var e=String(email||'').trim().toLowerCase();return !!e&&typeof ADMIN_EMAILS!=='undefined'&&ADMIN_EMAILS.indexOf(e)>=0}
// Une suspension en cours : « supprimé » l'est toujours ; « suspendu » jusqu'à sa fin (0 = sans fin).
function amoActive(s,t){if(!s||typeof s!=='object')return false;if(s.etat==='supprime')return true;if(s.etat!=='suspendu')return false;var f=Number(s.fin)||0;return !f||f>(t||Date.now())}
function amoListe(){return (typeof adm!=='undefined'&&adm.d&&adm.d.susp)||{}}
function amoSusp(uid){var s=amoListe()[uid];return amoActive(s)&&s.etat==='suspendu'?s:null}
function amoCalme(){return document.documentElement.classList.contains('v2-calme')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function amoJour(ms){var d=new Date(Number(ms)||0);return isNaN(d)?'—':d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Paris'})}
function amoUser(uid){return (typeof adminListe!=='undefined'&&adminListe||[]).find(function(u){return u.uid===uid})||null}
function amoNom(u){try{return adminIdentite(u).nom}catch(_){return (u&&u.data&&u.data.__email)||(u&&u.uid)||'ce membre'}}
function amoPseudo(u){var d=(u&&u.data)||{};return (d.social&&d.social.pseudo)||((typeof adminPublic!=='undefined'&&adminPublic[u.uid])||{}).pseudo||''}
function amoCourt(u){var n=amoPseudo(u)||String((u&&u.data&&u.data.__email)||'').split('@')[0];return n||'ce membre'}
// Un membre sur qui l'admin peut agir : ni un admin, ni lui-même.
function amoCible(u){return !!u&&!amoAdmin(u.data&&u.data.__email)&&!(typeof currentUser!=='undefined'&&currentUser&&u.uid===currentUser.uid)}
function amoSf(n,c){return typeof jdSF==='function'&&typeof JD_SF==='object'&&JD_SF[n]?jdSF(n,c||'amo-sf'):''}
function amoMoi(){return String((typeof currentUser!=='undefined'&&currentUser&&currentUser.email)||'').trim().toLowerCase()}
function amoParNom(email){var e=String(email||'').toLowerCase();return e==='hichemgff@gmail.com'?'Hichem':e==='eyniss.bouzned@gmail.com'?'Eyniss':(e.split('@')[0]||'un admin')}
function amoRefus(e){return !!e&&(e.code==='permission-denied'||/permission/i.test(String(e.message||e)))}

/* ─── La fonction Vercel (la connexion Firebase du membre) ─── */
async function amoApi(action,uid){
  try{
    var A=window.fbAuth, u=A&&A.currentUser;
    if(!u||typeof u.getIdToken!=='function')return {ok:false,raison:'session'};
    var jeton=await u.getIdToken();
    var r=await fetch('/api/membre',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+jeton},body:JSON.stringify(uid?{action:action,uid:uid}:{action:action})});
    var j=await r.json().catch(function(){return null});
    return j||{ok:false,raison:'reseau'};
  }catch(e){return {ok:false,raison:'reseau'}}
}
function amoPret(){return !!(AMO.api&&AMO.api.pret)}
async function amoApiEtat(){
  if(AMO.apiEn)return; AMO.apiEn=true;
  var j=await amoApi('etat');
  AMO.api={pret:!!(j&&j.ok&&j.pret),raison:j&&j.raison||''};
  amoMajConnexion();
}
// La ligne « Sa connexion » du dossier : lue une fois par membre, posée à sa place (rien d'autre ne se redessine).
function amoConnexionLigne(u){
  if(!AMO.api)setTimeout(amoApiEtat,0);
  else if(amoPret()&&!AMO.cx[u.uid])setTimeout(function(){amoConnexionLire(u.uid)},0);
  return {sf:'lock',l:'Sa connexion',v:'<span class="amo-cx" data-amo-cx="'+amoEsc(u.uid)+'">'+amoConnexionTxt(u.uid)+'</span>'};
}
async function amoConnexionLire(uid){
  if(AMO.cx[uid])return; AMO.cx[uid]={att:true};
  var j=await amoApi('etat',uid);
  AMO.cx[uid]=j&&j.ok?j:{err:(j&&j.raison)||'reseau'};
  amoMajConnexion();
}
function amoConnexionTxt(uid){
  if(!AMO.api)return '<em class="amo-mu">Lecture…</em>';
  if(!AMO.api.pret)return '<em class="amo-mu" data-tip="Pour bloquer ou effacer la connexion elle-même, pose FIREBASE_SERVICE_ACCOUNT sur Vercel (la clé d’un compte de service du projet Firebase).">Firebase non relié</em>';
  var c=AMO.cx[uid];
  if(!c||c.att)return '<em class="amo-mu">Lecture…</em>';
  if(c.err)return '<em class="amo-mu">Illisible pour l’instant</em>';
  if(!c.existe)return '<em class="amo-mu">Aucune connexion Firebase</em>';
  var k=c.compte||{}, f=(k.fournisseurs||[]).map(function(p){return p==='google.com'?'Google':p==='password'?'e-mail':p}).join(' · ');
  if(k.desactive)return '<b class="amo-ora">Bloquée</b>'+(f?' <small>'+amoEsc(f)+'</small>':'');
  return 'Active'+(k.derniere?' <small>dernière connexion le '+amoEsc(amoJour(k.derniere))+'</small>':'')+(f?' <small>'+amoEsc(f)+'</small>':'');
}
function amoMajConnexion(){document.querySelectorAll('[data-amo-cx]').forEach(function(s){var uid=s.getAttribute('data-amo-cx');
  if(amoPret()&&!AMO.cx[uid])amoConnexionLire(uid);s.innerHTML=amoConnexionTxt(uid)})}

/* ─── Dans l'admin : la ligne d'un membre, le filtre « Suspendus », le dossier ─── */
(function(){
  if(typeof adminLigneCompte==='function'){
    var oL=adminLigneCompte;
    adminLigneCompte=function(u){
      var h=oL.apply(this,arguments);
      if(!u||!amoSusp(u.uid))return h;
      return h.replace('class="adm2-row','class="adm2-row amo-row').replace('<span class="adm2-id"><b>','<span class="adm2-id"><b><em class="amo-pil">Suspendu</em> ');
    };
  }
  if(typeof adminFiltrer==='function'){
    var oF=adminFiltrer;
    adminFiltrer=function(L){
      if(typeof adminFiltre==='undefined'||adminFiltre!=='suspendus')return oF.apply(this,arguments);
      adminFiltre='tous';
      try{return oF((L||[]).filter(function(u){return !!amoSusp(u.uid)}))}finally{adminFiltre='suspendus'}
    };
  }
})();
function amoNbSusp(){return (typeof adminListe!=='undefined'&&adminListe||[]).filter(function(u){return !!amoSusp(u.uid)}).length}
// Les deux gestes, dans le bandeau du dossier (jamais pour un admin ni pour soi-même).
function amoActionsHTML(u){
  if(!amoCible(u))return '';
  var j=amoEsc(String(u.uid).replace(/\\/g,'\\\\').replace(/'/g,"\\'"));
  return (amoSusp(u.uid)?'':'<button type="button" class="adm-b amo-b-sus" onclick="amoSuspendre(\''+j+'\')">'+amoSf('lock')+'Suspendre</button>')
    +'<button type="button" class="adm-b ko amo-b-sup" onclick="amoSupprimer(\''+j+'\')">'+amoSf('trash')+'Supprimer</button>';
}
// Un membre suspendu : la plaque sous le bandeau de son dossier, et ses deux gestes (Réactiver, Modifier).
function amoBandeauHTML(u){
  var s=amoSusp(u&&u.uid); if(!s)return '';
  var j=amoEsc(String(u.uid).replace(/\\/g,'\\\\').replace(/'/g,"\\'"));
  var fin=Number(s.fin)||0;
  return '<section class="adm-box amo-band" aria-label="Suspension">'
    +'<span class="amo-band-tu" aria-hidden="true">'+amoSf('lock')+'</span>'
    +'<div class="amo-band-t"><b><em class="amo-pil">Suspendu</em> depuis le '+amoEsc(amoJour(s.le))+'</b>'
      +'<small>'+(fin?'jusqu’au '+amoEsc(amoJour(fin))+' inclus':'sans limite, jusqu’à ce que tu le réactives')+' · par '+amoEsc(amoParNom(s.par))+(s.prive?' · retiré de la Communauté':'')+'</small>'
      +(s.raison?'<q>'+amoEsc(s.raison)+'</q>':'')+'</div>'
    +'<div class="amo-band-a"><button type="button" class="adm-b amo-b-mod" onclick="amoModifier(\''+j+'\')">Modifier</button>'
      +'<button type="button" class="adm-b amo-b-rea" onclick="amoReactiver(\''+j+'\')">'+amoSf('lock_open')+'Réactiver</button></div>'
  +'</section>';
}
// Les membres supprimés (la marque « supprimé » reste : son appareil ne réécrit rien, et s'il se reconnecte, il le voit).
function amoSupprimesHTML(){
  var S=amoListe(), L=Object.keys(S).filter(function(k){return S[k]&&S[k].etat==='supprime'}).map(function(k){return Object.assign({uid:k},S[k])})
    .sort(function(a,b){return (b.le||0)-(a.le||0)});
  if(!L.length)return '';
  var ouv=AMO.supOuv;
  return '<section class="settings-section pf-sec amo-sup" data-casse="non">'
    +'<button type="button" class="amo-sup-h" aria-expanded="'+ouv+'" aria-controls="amo-sup-l" onclick="AMO.supOuv=!AMO.supOuv;renderAdmin()">'
      +'<span class="amo-sup-tu" aria-hidden="true">'+amoSf('trash')+'</span><span class="amo-sup-t"><b>Membres supprimés</b><small>la marque reste : s’ils se reconnectent, ils voient que leur compte a été supprimé</small></span>'
      +'<em class="amo-sup-n">'+L.length+'</em><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg></button>'
    +'<div class="amo-sup-l" id="amo-sup-l"'+(ouv?'':' hidden')+'>'+L.map(function(s){
      var j=amoEsc(String(s.uid).replace(/\\/g,'\\\\').replace(/'/g,"\\'"));
      return '<div class="amo-sup-r"><span class="amo-sup-id"><b>'+amoEsc(s.email||s.pseudo||'Membre sans e-mail')+'</b><small>'+(s.pseudo&&s.email?amoEsc(s.pseudo)+' · ':'')+'supprimé le '+amoEsc(amoJour(s.le))+' par '+amoEsc(amoParNom(s.par))+'</small></span>'
        +'<button type="button" class="adm-mini" onclick="amoLeverMarque(\''+j+'\')" data-tip="S’il se reconnecte avec le même identifiant, il repart d’un espace vide.">Retirer de la liste</button></div>'}).join('')+'</div>'
  +'</section>';
}

/* ─── La feuille (suspendre, modifier, supprimer) ─── */
function amoSuspendre(uid){var u=amoUser(uid);if(!amoCible(u))return;amoOuvrir({mode:'suspendre',uid:uid,duree:'0',raison:'',commu:true})}
function amoModifier(uid){var u=amoUser(uid),s=amoSusp(uid);if(!amoCible(u)||!s)return;
  var fin=Number(s.fin)||0;
  amoOuvrir({mode:'modifier',uid:uid,duree:fin?'g':'0',fin0:fin,raison:s.raison||'',commu:!!s.prive})}
function amoSupprimer(uid){var u=amoUser(uid);if(!amoCible(u))return;amoOuvrir({mode:'supprimer',uid:uid,posts:true,mot:''})}
function amoOuvrir(o){
  amoFermer(true);
  if(!AMO.api)amoApiEtat();
  AMO.prec=document.activeElement; AMO.o=o;
  var ov=document.createElement('div'); ov.className='amo-ov'; ov.id='amo-f'; ov.setAttribute('data-casse','non'); ov.setAttribute('data-lx','non');
  ov.innerHTML='<div class="amo-fond" data-amo="x"></div><div class="amo-m" role="dialog" aria-modal="true" aria-labelledby="amo-t"></div>';
  document.body.appendChild(ov); AMO.el=ov;
  amoRendre();
  ov.addEventListener('click',amoClic); ov.addEventListener('input',amoSaisie);
  window.addEventListener('keydown',amoClavier,true);
  if(amoCalme())ov.classList.add('ouvert');else requestAnimationFrame(function(){requestAnimationFrame(function(){ov.classList.add('ouvert')})});
  setTimeout(function(){var f=o.mode==='supprimer'?ov.querySelector('#amo-mot'):ov.querySelector('.amo-seg [aria-checked=true]');if(f)try{f.focus({preventScroll:true})}catch(_){}},amoCalme()?0:60);
}
function amoFermer(vite){
  var ov=AMO.el; if(!ov)return;
  if(AMO.o&&AMO.o.occupe&&!vite)return;
  window.removeEventListener('keydown',amoClavier,true);
  AMO.el=null; var prec=AMO.prec; AMO.o=null;
  var fin=function(){ov.remove();if(!vite&&prec&&prec.isConnected)try{prec.focus({preventScroll:true})}catch(_){}};
  if(vite||amoCalme()){fin();return}
  ov.classList.add('sort');setTimeout(fin,190);
}
// La fin d'une suspension : la dernière seconde du jour de Paris, N jours après aujourd'hui (« 7 jours » : jusqu'au jour J+7 inclus).
function amoFinJour(j){
  for(var off of ['+01:00','+02:00']){var t=Date.parse(j+'T23:59:59'+off), x=new Date(t).toLocaleString('sv-SE',{timeZone:'Europe/Paris'});if(x.slice(0,10)===j&&x.slice(11,16)==='23:59')return t}
  return Date.parse(j+'T22:59:59Z');
}
function amoDurees(o){return (o&&o.mode==='modifier'&&o.fin0?[{k:'g',l:'Garder la date',j:-1}]:[]).concat(AMO_DUREES)}
function amoFinDe(o){
  if(o.duree==='g'&&o.fin0)return o.fin0;
  var D=AMO_DUREES.find(function(x){return x.k===o.duree})||AMO_DUREES[2];
  if(!D.j)return 0;
  return amoFinJour(new Date(Date.now()+D.j*864e5).toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'}));
}
function amoLi(ic,t,em,v){return '<div class="amo-li"><span class="amo-li-tu" aria-hidden="true">'+amoSf(ic)+'</span><span class="amo-li-t"><b>'+t+'</b>'+(em?'<em>'+em+'</em>':'')+'</span>'+(v||'')+'</div>'}
function amoRendre(){
  var ov=AMO.el, o=AMO.o; if(!ov||!o)return;
  var m=ov.querySelector('.amo-m'), u=amoUser(o.uid);
  if(!u){amoFermer(true);return}
  var nom=amoNom(u), court=amoCourt(u), mail=(u.data&&u.data.__email)||'', pret=amoPret();
  var foc=document.activeElement&&ov.contains(document.activeElement)?document.activeElement.getAttribute('data-f'):null;
  var h='';
  if(o.mode==='supprimer'){
    var R={n:0,depenses:0,payouts:0};try{R=adminResumeCompte(u.data)}catch(_){}
    var nS=0;try{nS=admLecture(u).jours.length}catch(_){}
    var nP=((typeof adm!=='undefined'&&adm.d&&adm.d.posts)||[]).filter(function(p){return p.uid===o.uid}).length;
    var okMot=String(o.mot||'').trim().toUpperCase()==='SUPPRIMER';
    var doc=[R.n?R.n+' compte'+(R.n>1?'s':'')+' de trading':'aucun compte de trading',nS+' séance'+(nS>1?'s':''),R.depenses+' dépense'+(R.depenses>1?'s':''),R.payouts+' payout'+(R.payouts>1?'s':'')].join(', ');
    h='<div class="amo-tete"><span class="amo-tu ko" aria-hidden="true">'+amoSf('trash')+'</span><div class="amo-tete-t"><h2 id="amo-t">Supprimer '+amoEsc(court)+'</h2><p>'+amoEsc(mail||nom)+' · définitif</p></div>'
      +'<button type="button" class="amo-x" data-amo="x" data-f="x" aria-label="Fermer">'+amoSf('xmark')+'</button></div>'
      +'<div class="amo-corps">'
      +'<div class="amo-gr"><p class="amo-gr-t">Ce qui est effacé</p><div class="amo-gr-b">'
        +amoLi('archivebox','Son espace Minotor',amoEsc(doc)+', sa comptabilité, ses objectifs, sa Discipline')
        +amoLi('person_2','Sa place dans la Communauté','son profil, ses séances partagées, son direct, sa place dans le monde et ses records')
        +amoLi('eye','Sa présence','ses visites et son inscription dans l’admin')
        +'<button type="button" class="amo-sw-l" role="switch" aria-checked="'+(!!o.posts)+'" data-amo="posts" data-f="posts">'
          +'<span class="amo-li-tu" aria-hidden="true">'+amoSf('chat_bubble')+'</span><span class="amo-li-t"><b>Ses publications et leurs images</b><em>'+(nP?nP+' publication'+(nP>1?'s':'')+' dans le Fil chargé, et les plus anciennes':'les siennes, même anciennes')+'</em></span>'
          +'<span class="amo-sw'+(o.posts?' on':'')+'" aria-hidden="true"><i></i></span></button>'
        +amoLi('lock','Sa connexion',pret?'effacée de Firebase : il pourra se réinscrire avec la même adresse, sur un espace vide':'Firebase n’est pas relié : s’il se reconnecte, il voit que son compte a été supprimé')
      +'</div></div>'
      +'<div class="amo-gr"><p class="amo-gr-t">Ce qui reste</p><p class="amo-gr-p">Ses commentaires sous les publications des autres et ses messages privés, chez ceux à qui il a écrit.</p></div>'
      +'<div class="amo-gr"><label class="amo-gr-t" for="amo-mot">Pour confirmer, écris SUPPRIMER</label><div class="amo-gr-b"><input id="amo-mot" class="amo-in" data-f="mot" autocomplete="off" spellcheck="false" placeholder="SUPPRIMER" value="'+amoEsc(o.mot||'')+'"></div></div>'
      +(o.msg?'<p class="amo-msg" role="alert">'+o.msg+'</p>':'')
      +'</div>'
      +'<div class="amo-pied"><button type="button" class="amo-verre" data-amo="x" data-f="annuler">Annuler</button>'
        +'<button type="button" class="amo-rouge" data-amo="supprimer" data-f="ok"'+(okMot&&!o.occupe?'':' disabled')+'>'+(o.occupe?'Suppression…':'Supprimer définitivement')+'</button></div>';
  }else{
    var mod=o.mode==='modifier', fin=amoFinDe(o);
    h='<div class="amo-tete"><span class="amo-tu" aria-hidden="true">'+amoSf('lock')+'</span><div class="amo-tete-t"><h2 id="amo-t">'+(mod?'Modifier la suspension':'Suspendre '+amoEsc(court))+'</h2><p>'+amoEsc(mail||nom)+'</p></div>'
      +'<button type="button" class="amo-x" data-amo="x" data-f="x" aria-label="Fermer">'+amoSf('xmark')+'</button></div>'
      +'<div class="amo-corps">'
      +'<div class="amo-gr"><p class="amo-gr-t" id="amo-d-t">Combien de temps</p>'
        +'<div class="amo-seg" role="radiogroup" aria-labelledby="amo-d-t">'+amoDurees(o).map(function(D){var on=o.duree===D.k;
          return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" data-amo="duree" data-k="'+D.k+'" data-f="d-'+D.k+'">'+D.l+'</button>'}).join('')+'</div>'
        +'<p class="amo-gr-p">'+(fin?'Jusqu’au '+amoEsc(amoJour(fin))+' inclus, puis il retrouve Minotor tout seul.':'Jusqu’à ce que tu le réactives.')+'</p></div>'
      +'<div class="amo-gr"><label class="amo-gr-t" for="amo-raison">Sa raison <em>facultative</em></label><div class="amo-gr-b"><textarea id="amo-raison" class="amo-in amo-ta" data-f="raison" maxlength="300" rows="3" placeholder="Il la lit sur l’écran de sa suspension.">'+amoEsc(o.raison||'')+'</textarea></div>'
        +'<p class="amo-gr-p amo-cpt" aria-live="polite">'+String(o.raison||'').length+' / 300</p></div>'
      +(mod?'':'<div class="amo-gr"><p class="amo-gr-t">Dans la Communauté</p><div class="amo-gr-b">'
        +'<button type="button" class="amo-sw-l" role="switch" aria-checked="'+(!!o.commu)+'" data-amo="commu" data-f="commu">'
          +'<span class="amo-li-tu" aria-hidden="true">'+amoSf('person_2')+'</span><span class="amo-li-t"><b>Retirer son profil de la Communauté</b><em>son profil, ses séances partagées et son direct disparaissent ; ils reviennent quand il retrouve Minotor</em></span>'
          +'<span class="amo-sw'+(o.commu?' on':'')+'" aria-hidden="true"><i></i></span></button></div></div>')
      +(mod?'':'<div class="amo-gr"><p class="amo-gr-t">Ce qui se passe</p><div class="amo-gr-b">'
        +amoLi('lock','Il ne peut plus ouvrir Minotor','s’il est connecté, son écran se ferme tout de suite ; à sa prochaine visite, il voit sa suspension et ta raison')
        +amoLi('archivebox','Ses données restent intactes','ses comptes, ses séances et sa comptabilité reviennent tels quels quand tu le réactives')
        +amoLi('person_crop_circle','Sa connexion',pret?'bloquée aussi dans Firebase : il ne peut même plus se connecter':'Firebase n’est pas relié : il peut encore se connecter, mais ne voit que sa suspension')
      +'</div></div>')
      +(o.msg?'<p class="amo-msg" role="alert">'+o.msg+'</p>':'')
      +'</div>'
      +'<div class="amo-pied"><button type="button" class="amo-verre" data-amo="x" data-f="annuler">Annuler</button>'
        +(mod?'<button type="button" class="amo-or" data-amo="suspendre" data-f="ok"'+(o.occupe?' disabled':'')+'>'+(o.occupe?'Enregistrement…':'Enregistrer')+'</button>'
          :'<button type="button" class="amo-rouge" data-amo="suspendre" data-f="ok"'+(o.occupe?' disabled':'')+'>'+(o.occupe?'Suspension…':'Suspendre '+amoEsc(court))+'</button>')+'</div>';
  }
  m.innerHTML=h;
  if(foc){var q=m.querySelector('[data-f="'+foc+'"]');if(q&&!q.disabled)try{q.focus({preventScroll:true})}catch(_){}}
}
function amoClic(e){
  var o=AMO.o; if(!o)return;
  var b=e.target.closest('[data-amo]'); if(!b)return;
  var a=b.getAttribute('data-amo');
  if(a==='x'){amoFermer();return}
  if(o.occupe)return;
  if(a==='duree'){o.duree=b.getAttribute('data-k');o.msg='';amoRendre();var q=AMO.el.querySelector('[data-f="d-'+o.duree+'"]');if(q)q.focus({preventScroll:true});return}
  if(a==='commu'){o.commu=!o.commu;amoRendre();return}
  if(a==='posts'){o.posts=!o.posts;amoRendre();return}
  if(a==='suspendre'){amoExecSuspendre();return}
  if(a==='supprimer'){amoExecSupprimer();return}
  if(a==='copier'){if(typeof cpfCopierTexte==='function')cpfCopierTexte(AMO_REGLE);return}
}
function amoSaisie(e){
  var o=AMO.o; if(!o)return;
  if(e.target.id==='amo-raison'){o.raison=e.target.value.slice(0,300);var c=AMO.el.querySelector('.amo-cpt');if(c)c.textContent=o.raison.length+' / 300';return}
  if(e.target.id==='amo-mot'){o.mot=e.target.value;var ok=String(o.mot).trim().toUpperCase()==='SUPPRIMER',b=AMO.el.querySelector('[data-amo="supprimer"]');if(b)b.disabled=!ok||!!o.occupe}
}
function amoClavier(e){
  var ov=AMO.el; if(!ov)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();amoFermer();return}
  if(e.key==='Tab'){
    var f=[].slice.call(ov.querySelectorAll('button:not([disabled]),input,textarea,[tabindex="0"]')).filter(function(x){return x.offsetParent!==null&&x.getAttribute('tabindex')!=='-1'});
    if(!f.length)return; var k=f.indexOf(document.activeElement);
    if(k<0){e.preventDefault();f[0].focus();return}
    if(e.shiftKey&&k===0){e.preventDefault();f[f.length-1].focus()}
    else if(!e.shiftKey&&k===f.length-1){e.preventDefault();f[0].focus()}
    return;
  }
  var r=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('.amo-seg');
  if(r&&/^(ArrowLeft|ArrowRight|ArrowUp|ArrowDown|Home|End)$/.test(e.key)){
    var L=[].slice.call(r.querySelectorAll('[role=radio]')), i=L.indexOf(document.activeElement);
    var n=e.key==='Home'?0:e.key==='End'?L.length-1:(i+(/Left|Up/.test(e.key)?-1:1)+L.length)%L.length;
    e.preventDefault();e.stopPropagation();L[n].click();return;
  }
  if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){var ok=ov.querySelector('[data-f="ok"]');if(ok&&!ok.disabled){e.preventDefault();ok.click()}return}
  if(e.key==='Enter'&&e.target&&e.target.id==='amo-mot'){var ok2=ov.querySelector('[data-f="ok"]');e.preventDefault();if(ok2&&!ok2.disabled)ok2.click();return}
  // Les raccourcis de l'app attendent tant que la feuille est ouverte (la saisie et les boutons gardent leur geste par défaut).
  e.stopPropagation();
}
function amoMsgRegle(){return 'Firestore refuse : la règle « suspensions » n’est pas encore publiée dans la console Firebase. <button type="button" class="amo-lien" data-amo="copier">Copier la règle</button>'}

/* ─── Les écritures ─── */
async function amoExecSuspendre(){
  var o=AMO.o; if(!o||o.occupe)return;
  var u=amoUser(o.uid); if(!amoCible(u))return;
  var F=window.fbFns, db=window.fbDb, mod=o.mode==='modifier', av=amoListe()[o.uid];
  var s={etat:'suspendu',le:mod&&av&&av.le?av.le:Date.now(),par:amoMoi(),raison:String(o.raison||'').trim().slice(0,300),fin:amoFinDe(o),
    email:String((u.data&&u.data.__email)||''),pseudo:amoPseudo(u),prive:mod?!!(av&&av.prive):!!o.commu};
  o.occupe=true;o.msg='';amoRendre();
  try{await F.setDoc(F.doc(db,'suspensions',o.uid),s)}
  catch(e){o.occupe=false;o.msg=amoRefus(e)?amoMsgRegle():'Firestore n’a pas pu l’enregistrer ('+amoEsc((e&&e.code)||(e&&e.message)||'erreur')+'). Rien n’a changé.';amoRendre();return}
  var reste=[];
  if(!mod&&o.commu){
    for(var c of [['public','son profil'],['partage','ses séances partagées']]){try{await F.deleteDoc(F.doc(db,c[0],o.uid))}catch(e){reste.push(c[1]+' (Firestore a refusé)')}}
    try{await F.deleteDoc(F.doc(db,'direct',o.uid))}catch(_){}
    try{if(typeof adminPublic!=='undefined'&&adminPublic)delete adminPublic[o.uid]}catch(_){}
  }
  if(!mod&&amoPret()){var r=await amoApi('suspendre',o.uid);if(!(r&&r.ok))reste.push('sa connexion Firebase reste ouverte ('+amoRaisonApi(r)+')');else{AMO.cx[o.uid]=null;amoConnexionLire(o.uid)}}
  if(typeof adm!=='undefined'&&adm.d){adm.d.susp=adm.d.susp||{};adm.d.susp[o.uid]=s}
  var court=amoCourt(u);
  amoFermer(true);
  try{renderAdmin()}catch(_){}
  if(typeof sfToast==='function')sfToast(mod?'Suspension mise à jour':court+' est suspendu');
  if(reste.length&&typeof jdAlerte==='function')jdAlerte({titre:court+' est suspendu',type:'info',texte:'Son accès à Minotor est coupé. Quelques points n’ont pas suivi :',liste:reste});
}
function amoRaisonApi(r){var k=r&&r.raison;return k==='cle'?'la fonction n’est pas reliée à Firebase':k==='interdit'||k==='jeton'?'ton jeton n’a pas été accepté':k==='admin'?'c’est un admin':k==='session'?'session Firebase absente':k==='introuvable'?'connexion introuvable':'Firebase n’a pas répondu'}
async function amoReactiver(uid){
  var u=amoUser(uid), s=amoSusp(uid); if(!amoCible(u)||!s)return;
  var court=amoCourt(u), pret=amoPret();
  var ok=typeof jdConfirmer==='function'?await jdConfirmer({titre:'Réactiver '+court+' ?',texte:'Il retrouve Minotor et toutes ses données dès sa prochaine visite'+(pret?' ; sa connexion Firebase est rouverte':'')+(s.prive?'. Son profil revient dans la Communauté à sa prochaine connexion.':'.'),ok:'Réactiver',annuler:'Annuler'}):true;
  if(!ok)return;
  var F=window.fbFns, db=window.fbDb;
  try{await F.deleteDoc(F.doc(db,'suspensions',uid))}
  catch(e){if(typeof jdAlerte==='function')jdAlerte({titre:'Réactivation impossible',type:'err',texte:amoRefus(e)?'Firestore refuse : la règle « suspensions » n’est pas encore publiée.':'Firestore n’a pas répondu ('+((e&&e.code)||'erreur')+'). Rien n’a changé.'});return}
  var reste=[];
  if(pret){var r=await amoApi('reactiver',uid);if(!(r&&r.ok))reste.push('sa connexion Firebase reste bloquée ('+amoRaisonApi(r)+')');else{AMO.cx[uid]=null;amoConnexionLire(uid)}}
  try{delete adm.d.susp[uid]}catch(_){}
  try{renderAdmin()}catch(_){}
  if(typeof sfToast==='function')sfToast(court+' est réactivé');
  if(reste.length&&typeof jdAlerte==='function')jdAlerte({titre:court+' est réactivé',type:'info',texte:'Il retrouve Minotor. Un point n’a pas suivi :',liste:reste});
}
async function amoExecSupprimer(){
  var o=AMO.o; if(!o||o.occupe)return;
  if(String(o.mot||'').trim().toUpperCase()!=='SUPPRIMER')return;
  var u=amoUser(o.uid); if(!amoCible(u))return;
  var F=window.fbFns, db=window.fbDb, uid=o.uid, court=amoCourt(u);
  var marque={etat:'supprime',le:Date.now(),par:amoMoi(),raison:'',fin:0,email:String((u.data&&u.data.__email)||''),pseudo:amoPseudo(u),prive:true};
  o.occupe=true;o.msg='';amoRendre();
  var reste=[], marqueOk=true;
  // La marque d'abord : un appareil du membre encore ouvert ne réécrit plus son document (la règle le lui refuse).
  try{await F.setDoc(F.doc(db,'suspensions',uid),marque)}
  catch(e){marqueOk=false;reste.push('la marque « supprimé » n’a pas pu être posée (règle « suspensions » pas encore publiée) : si Minotor est ouvert chez lui, son appareil pourrait réécrire ses données')}
  try{await F.deleteDoc(F.doc(db,'users',uid))}
  catch(e){
    if(marqueOk)try{await F.deleteDoc(F.doc(db,'suspensions',uid))}catch(_){}
    o.occupe=false;o.msg='Firestore a refusé d’effacer son document ('+amoEsc((e&&e.code)||(e&&e.message)||'erreur')+'). Rien n’a été effacé.';amoRendre();return;
  }
  var refus=[];
  for(var c of [['public','son profil'],['partage','ses séances partagées'],['prive','son profil privé'],['direct','son direct'],['monde','sa place dans le monde'],['defis','ses records'],['presence','sa présence']]){
    try{await F.deleteDoc(F.doc(db,c[0],uid))}catch(e){refus.push(c[1])}
  }
  if(refus.length)reste.push('Firestore a refusé d’effacer '+refus.join(', ')+' (les règles du 25 octobre 2026 ne sont pas encore publiées)');
  var nP=0, pids={};
  if(o.posts){
    try{
      var q=F.where&&F.query?F.query(F.collection(db,'posts'),F.where('uid','==',uid)):F.collection(db,'posts');
      var snap=await F.getDocs(q), L=[];
      snap.forEach(function(x){var d=x.data&&x.data();if(d&&d.uid===uid)L.push({id:x.id,d:d})});
      for(var p of L){
        var ni=Math.max(1,Math.min(6,Number(p.d.ni)||1));
        try{await F.deleteDoc(F.doc(db,'postImg',p.id))}catch(_){}
        for(var k=2;k<=ni;k++){try{await F.deleteDoc(F.doc(db,'postImg',p.id+'_'+k))}catch(_){}}
        for(var r of ((typeof adm!=='undefined'&&adm.d&&adm.d.reports)||[]).filter(function(s){return s.pid===p.id})){try{await F.deleteDoc(F.doc(db,'reports',r.id))}catch(_){}}
        try{await F.deleteDoc(F.doc(db,'posts',p.id));nP++;pids[p.id]=1}catch(_){reste.push('une publication n’a pas pu être effacée')}
      }
    }catch(e){reste.push('ses publications n’ont pas pu être lues')}
  }
  if(amoPret()){var r2=await amoApi('supprimer',uid);if(!(r2&&r2.ok))reste.push('sa connexion Firebase reste ('+amoRaisonApi(r2)+')')}
  // L'admin se met à jour sans relire Firestore.
  try{adminListe=adminListe.filter(function(x){return x.uid!==uid})}catch(_){}
  try{if(typeof adminPublic!=='undefined'&&adminPublic)delete adminPublic[uid]}catch(_){}
  try{if(adm.d){if(marqueOk){adm.d.susp=adm.d.susp||{};adm.d.susp[uid]=marque}delete adm.d.presence[uid];adm.d.posts=(adm.d.posts||[]).filter(function(p){return p.uid!==uid});adm.d.reports=(adm.d.reports||[]).filter(function(s){return !pids[s.pid]})}}catch(_){}
  try{if(adminOuvert===uid)adminOuvert=null}catch(_){}
  amoFermer(true);
  try{renderAdmin()}catch(_){}
  if(typeof sfToast==='function')sfToast(court+' a été supprimé'+(nP?' · '+nP+' publication'+(nP>1?'s':''):''));
  if(reste.length&&typeof jdAlerte==='function')jdAlerte({titre:court+' a été supprimé',type:'info',texte:'Son espace Minotor est effacé. Quelques points n’ont pas suivi :',liste:reste});
}
async function amoLeverMarque(uid){
  var s=amoListe()[uid]; if(!s)return;
  var ok=typeof jdConfirmer==='function'?await jdConfirmer({titre:'Retirer '+(s.email||s.pseudo||'ce membre')+' de la liste ?',texte:'La marque « supprimé » s’efface : s’il se reconnecte avec le même identifiant, il repart d’un espace vide.',ok:'Retirer',annuler:'Annuler'}):true;
  if(!ok)return;
  try{await window.fbFns.deleteDoc(window.fbFns.doc(window.fbDb,'suspensions',uid));delete adm.d.susp[uid];renderAdmin();if(typeof sfToast==='function')sfToast('Retiré de la liste')}
  catch(e){if(typeof jdAlerte==='function')jdAlerte({titre:'Impossible pour l’instant',type:'err',texte:amoRefus(e)?'Firestore refuse : la règle « suspensions » n’est pas encore publiée.':'Firestore n’a pas répondu.'})}
}

/* ─── Le membre suspendu : l'écran qui le dit, à la connexion et en direct ─── */
async function amoLire(uid){
  try{var F=window.fbFns;if(!F||!F.getDoc||!F.doc||!window.fbDb)return null;var s=await F.getDoc(F.doc(window.fbDb,'suspensions',uid));return s&&s.exists&&s.exists()?s.data():null}
  catch(e){return null}
}
// À la connexion (enterApp, avant de lire ses données) : sa suspension s'il en a une en cours. Jamais pour un admin.
async function amoVerifier(user){
  if(!user||!user.uid||amoAdmin(user.email))return null;
  var s=await amoLire(user.uid);
  return amoActive(s)?s:null;
}
// Pendant la visite : si une suspension tombe, l'écran se ferme tout de suite ; levée, la page se recharge.
function amoEcouter(user){
  if(!user||!user.uid||amoAdmin(user.email))return;
  var F=window.fbFns||{}, T=window.fbTx||{}, onS=T.onSnapshot||F.onSnapshot, doc=T.doc||F.doc;
  if(typeof onS!=='function'||typeof doc!=='function'||!window.fbDb)return;
  try{if(AMO.ecoute)AMO.ecoute()}catch(_){}
  try{AMO.ecoute=onS(doc(window.fbDb,'suspensions',user.uid),function(snap){
    var s=snap&&snap.exists&&snap.exists()?snap.data():null;amoSuivre(s,user);
  },function(){})}catch(_){AMO.ecoute=null}
}
function amoSuivre(s,user){
  var act=amoActive(s);
  if(act)amoBloquer(s,user);
  else if(AMO.bloque)amoLever();
}
function amoBloquer(s,user){
  AMO.bloque=s; window.amoBloque=true;
  // Plus rien ne part de cet appareil : ni l'écriture en attente, ni l'écoute de son document.
  try{if(typeof JD_SYNC!=='undefined'&&JD_SYNC&&typeof JD_SYNC.stop==='function'){JD_SYNC.stop();JD_SYNC.stop=null}}catch(_){}
  amoEcran(s,user);
  // Une suspension qui finit bientôt : la page se recharge à sa fin.
  clearTimeout(AMO.minuteur);
  var f=Number(s&&s.fin)||0; if(s&&s.etat==='suspendu'&&f&&f-Date.now()<864e5)AMO.minuteur=setTimeout(amoLever,Math.max(1000,f-Date.now()+1500));
}
function amoLever(){
  clearTimeout(AMO.minuteur);
  if(window.amoSansRecharger){AMO.bloque=null;window.amoBloque=false;var e=document.getElementById('amo-ecran');if(e)e.remove();amoInerte(false);document.documentElement.classList.remove('amo-bloque');return}
  location.reload();
}
function amoInerte(on){
  [].slice.call(document.body.children).forEach(function(n){
    if(n.id==='amo-ecran'||n.tagName==='SCRIPT'||n.tagName==='svg')return;
    if(on){if(!n.hasAttribute('inert')){n.setAttribute('inert','');n.setAttribute('data-amo-inerte','')}}
    else if(n.hasAttribute('data-amo-inerte')){n.removeAttribute('inert');n.removeAttribute('data-amo-inerte')}
  });
}
function amoEcran(s,user){
  var sup=s&&s.etat==='supprime', fin=Number(s&&s.fin)||0;
  var el=document.getElementById('amo-ecran');
  if(!el){el=document.createElement('div');el.id='amo-ecran';el.className='amo-ecran';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
    el.setAttribute('aria-labelledby','amo-e-t');el.setAttribute('aria-describedby','amo-e-p');el.setAttribute('data-casse','non');el.setAttribute('data-lx','non');document.body.appendChild(el)}
  var mail=String((user&&user.email)||'');
  el.innerHTML='<div class="amo-e-c">'
    +'<span class="amo-e-logo" aria-hidden="true"><svg viewBox="0 0 120 120"><use href="#jd-seal"/></svg></span>'
    +'<span class="amo-e-pil">'+(sup?'Compte supprimé':'Compte suspendu')+'</span>'
    +'<h1 id="amo-e-t">'+(sup?'Ton compte a été supprimé':'Ton compte est suspendu')+'</h1>'
    +'<p class="amo-e-d">'+(sup?'Le '+amoEsc(amoJour(s.le)):'Depuis le '+amoEsc(amoJour(s&&s.le))+' · '+(fin?'jusqu’au '+amoEsc(amoJour(fin))+' inclus':'sans date de fin'))+'</p>'
    +(!sup&&s&&s.raison?'<figure class="amo-e-r"><figcaption>Le mot de l’équipe Minotor</figcaption><blockquote>'+amoEsc(s.raison)+'</blockquote></figure>':'')
    +'<p class="amo-e-p" id="amo-e-p">'+(sup?'L’équipe Minotor a supprimé ton compte et ses données. Si tu penses que c’est une erreur, contacte l’équipe Minotor.'
      :'Tes comptes, tes séances et ta comptabilité sont gardés tels quels : tu les retrouves dès que ta suspension est levée. Si tu penses que c’est une erreur, contacte l’équipe Minotor.')+'</p>'
    +'<button type="button" class="amo-e-b" onclick="amoSortir()">Se déconnecter</button>'
    +(mail?'<small class="amo-e-m">Connecté avec '+amoEsc(mail)+'</small>':'')
  +'</div>';
  document.documentElement.classList.add('amo-bloque');
  var lo=document.getElementById('login-overlay'); if(lo)lo.style.display='none';
  amoInerte(true);
  if(!AMO.ecranCl){AMO.ecranCl=function(e){
    var ec=document.getElementById('amo-ecran'); if(!ec)return;
    var b=ec.querySelector('.amo-e-b');
    e.stopPropagation();
    if(e.key==='Tab'){e.preventDefault();if(b)b.focus();return}
    if(!ec.contains(e.target))e.preventDefault();
  };window.addEventListener('keydown',AMO.ecranCl,true)}
  setTimeout(function(){var b=el.querySelector('.amo-e-b');if(b)try{b.focus({preventScroll:true})}catch(_){}},30);
}
function amoSortir(){
  try{if(AMO.ecoute)AMO.ecoute()}catch(_){}
  var F=window.fbFns, p=null;
  try{p=F&&F.signOut&&window.fbAuth?F.signOut(window.fbAuth):null}catch(_){}
  Promise.resolve(p).catch(function(){}).then(function(){if(!window.amoSansRecharger)location.reload()});
}
