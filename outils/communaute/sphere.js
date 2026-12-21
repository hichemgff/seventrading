/* ══════════════════════════════════════════════════════════════════════
   LA COMMUNAUTÉ, UNE AUTRE SPHÈRE (outils/communaute/sphere.js et sphere.css, préfixe sph, état SPH ; 7 novembre 2026)
   Demande de l'utilisateur, au téléphone : « Aller fais moi quelque chose d'exceptionnel, je veux un vrai effet wow il faut
   passer un vrai cap grâce à la communauté, ça ferais passer minotor trading dans une autre sphère ! » (après « ça fait très
   amateur »). Hors du Minotor Pass (ses fichiers pass* ne sont pas touchés). Une couche posée sur les modules de la Communauté,
   injectée après la salle des traders (traders.*) et avant la Communauté de l'accueil et les adresses :
   - le mouvement : chaque écran entre dans le sens du geste (une rubrique à droite ou à gauche de la précédente, un profil qui
     s'ouvre comme une page d'iPhone, le retour qui revient de la gauche), des ressorts doux et courts ; les nombres qui changent
     défilent (sphRouler : les likes, les commentaires, les trois nombres d'un profil) ; rien en mouvement réduit ;
   - la présence en direct : qui est là maintenant — la salle des traders, le Mode Trading, le direct, et ceux qui parcourent la
     Communauté (leur signe de vie dans la salle, o = 'f', toutes les 30 s ; jamais pour un profil privé ni pour qui l'a coupé) ;
     la ligne « Là maintenant » du Fil et sa feuille, la pastille blanche sur les photos, « Là maintenant » sur un profil ;
   - le profil en vitrine : la bannière (celle du Pass qu'il porte, sinon sa couverture sur le dédale de Minotor), la photo qui la
     chevauche dans son cadre, son titre et ses insignes du Pass, la vitrine de ses plus belles cartes du Codex (psArtVitrineHTML,
     si le Pass la donne), ses records en étagère, « Partager le profil » (sa carte, le lien minotortrading.com) et son adresse
     #communaute/trader/<pseudo> ;
   - le Classement mis en scène : la montée ou la descente de chaque trader depuis ta dernière visite (▲ 2, ▼ 1, « Nouveau »),
     les lignes et le podium qui glissent à leur nouvelle place quand on change de classement, de période ou de portée.
   Aucun montant nouveau ; aucune règle Firestore ni fonction api/ nouvelle.
   ══════════════════════════════════════════════════════════════════════ */
var SPH={cle:'',dir:'',vus:{},avant:{},pres:{t:0,o:''},ro:null,laSig:''};
var SPH_PRES=90e3, SPH_BATT=30e3, SPH_ID='salle-des-traders';
// L'ordre des rubriques (la barre) : une rubrique à droite de l'autre entre par la droite.
var SPH_ORDRE=['fil','traders','explorer','pass','classement','comparer','profil','messages'];
Object.assign(CM_IC,{
  lien:'<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  ondes:'<circle cx="12" cy="12" r="2.2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.9 4.9a10 10 0 0 0 0 14.2M19.1 4.9a10 10 0 0 1 0 14.2"/>',
  telecharger:'<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19.5h14"/>'
});
function sphCalme(){return typeof cmCalme==='function'?cmCalme():document.documentElement.classList.contains('v2-calme')}
function sphMoi(){return typeof sfMoi==='function'?sfMoi():''}
function sphNom(uid,p){return (typeof sf!=='undefined'&&sf.noms&&sf.noms[uid])||p||'Trader'}
// localStorage : des commodités de cet appareil seulement (la place d'un trader à ta dernière visite) ; peut manquer.
function sphLire(k){try{var v=localStorage.getItem(k);return v?JSON.parse(v):null}catch(e){return null}}
function sphEcrire(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}

/* ═══ LES NOMBRES QUI DÉFILENT ═══
   Le nombre d'avant monte (ou descend) et sort, le nouveau entre derrière lui, comme les chiffres d'iOS. Le texte de l'élément
   est toujours le nouveau nombre (un lecteur d'écran et innerText ne lisent que lui) : l'ancien est dessiné par ::before. */
function sphRouler(el,de,a){
  if(!el||sphCalme())return;
  de=String(de==null?'':de);a=String(a==null?el.textContent:a);
  if(de===a)return;
  var n0=parseFloat(de.replace(/[^\d.-]/g,''))||0, n1=parseFloat(a.replace(/[^\d.-]/g,''))||0;
  el.classList.remove('sph-rl','sph-rl-b');void el.offsetWidth;
  el.setAttribute('data-sph-de',de);
  el.innerHTML='<span class="sph-rl-n">'+esc(a)+'</span>';
  el.classList.add('sph-rl');if(n1<n0)el.classList.add('sph-rl-b');
  clearTimeout(el._sphT);
  el._sphT=setTimeout(function(){if(el.classList.contains('sph-rl')){el.classList.remove('sph-rl','sph-rl-b');el.removeAttribute('data-sph-de');el.textContent=a}},700);
}
// Les likes : le cœur rebondit (cm-respect.pop, fil.css) et son nombre défile.
if(typeof sfAimer==='function'){var sphAimer0=sfAimer;sfAimer=async function(pid){
  var av={};document.querySelectorAll('[id="sf-p-'+pid+'"] .cm-respect>span').forEach(function(s,i){av[i]=s.textContent});
  var r=await sphAimer0.apply(this,arguments);
  try{document.querySelectorAll('[id="sf-p-'+pid+'"] .cm-respect>span').forEach(function(s,i){if(av[i]!=null&&av[i]!==s.textContent)sphRouler(s,av[i]||'0',s.textContent)})}catch(e){}
  return r;
}}

// Les commentaires : leur nombre défile aussi (un commentaire posté, un autre retiré).
if(typeof cmComNombre==='function'){var sphComN0=cmComNombre;cmComNombre=function(pid){
  var av=[];document.querySelectorAll('[id="sf-nc-'+pid+'"]').forEach(function(n){av.push(n.textContent)});
  var r=sphComN0.apply(this,arguments);
  try{document.querySelectorAll('[id="sf-nc-'+pid+'"]').forEach(function(n,i){if(av[i]!=null&&av[i]!==n.textContent)sphRouler(n,av[i]||'0',n.textContent)})}catch(e){}
  return r;
}}

/* ═══ LES ÉCRANS QUI ENTRENT DANS LE SENS DU GESTE ═══
   La clé de l'écran : la rubrique, et le trader pour un profil. Une autre clé → l'écran entre : un profil qu'on ouvre arrive de
   la droite (une page d'iPhone), le retour de la gauche, une rubrique du côté où elle est dans la barre. Le contenu seul bouge
   (opacité et léger glissé, 340 ms, un ressort doux) ; la barre, le pupitre et les rubriques restent. Rien en mouvement réduit,
   ni à l'arrivée dans la Communauté (sa propre entrée, plein.js). */
function sphCle(){
  if(typeof soc==='undefined')return '';
  var o=soc.onglet||'fil';
  return o==='profil'?'profil:'+((typeof sf!=='undefined'&&sf.profil)||sphMoi()):o;
}
if(typeof sfProfil==='function'){var sphProfil0=sfProfil;sfProfil=function(uid){if(uid&&uid!==((typeof sf!=='undefined'&&soc.onglet==='profil'&&sf.profil)||''))SPH.dir='av';return sphProfil0.apply(this,arguments)}}
if(typeof sfProfilRetour==='function'){var sphRetour0=sfProfilRetour;sfProfilRetour=function(){SPH.dir='ar';return sphRetour0.apply(this,arguments)}}
function sphSens(de,a){
  if(SPH.dir){var d=SPH.dir;SPH.dir='';return d}
  var o1=de.split(':')[0], o2=a.split(':')[0], i1=SPH_ORDRE.indexOf(o1), i2=SPH_ORDRE.indexOf(o2);
  if(o1==='profil'&&o2==='profil')return 'av';
  if(i1<0||i2<0||i1===i2)return 'f';
  return i2>i1?'d':'g';
}
function sphEntrer(sens){
  var h=document.getElementById('soc-host');if(!h||sphCalme())return;
  h.classList.remove('sph-in-av','sph-in-ar','sph-in-d','sph-in-g','sph-in-f');void h.offsetWidth;
  h.classList.add('sph-in-'+sens);
  clearTimeout(SPH.tIn);SPH.tIn=setTimeout(function(){h.classList.remove('sph-in-'+sens)},520);
}

/* ═══ LE CLASSEMENT MIS EN SCÈNE ═══
   1. Les places qui bougent : avant de redessiner le Classement (une autre période, un autre classement, une autre portée), la
      place à l'écran de chaque ligne et de chaque carte du podium ; après, chacune part de son ancienne place et glisse jusqu'à la
      nouvelle (FLIP, 520 ms, ressort doux) ; une ligne nouvelle paraît en fondu.
   2. Depuis ta dernière visite : la place de chaque trader de chaque classement (classement, période, portée) est gardée sur
      l'appareil ; à la visite suivante, ce qui a bougé le dit (▲ 2 en blanc, ▼ 1 en gris, « Nouveau ») — jamais un montant, ni
      vert ni rouge : une place n'est pas un gain. */
function sphFlipK(e){return (e.classList.contains('cc-pod-c')?'p:':e.classList.contains('lg-l')?'g:':'l:')+e.dataset.uid}
function sphFlipPrendre(){
  var h=document.getElementById('soc-host');if(!h)return null;
  var M={};h.querySelectorAll('.cc-cl-l[data-uid],.cc-pod-c[data-uid],.lg-l[data-uid]').forEach(function(e){
    var r=e.getBoundingClientRect();if(!r.height)return;M[sphFlipK(e)]={x:r.left,y:r.top}});
  return M;
}
function sphFlipJouer(M){
  if(!M||sphCalme())return;
  var h=document.getElementById('soc-host');if(!h)return;
  var nb=0;
  h.querySelectorAll('.cc-cl-l[data-uid],.cc-pod-c[data-uid],.lg-l[data-uid]').forEach(function(e){
    var k=sphFlipK(e), a=M[k], r=e.getBoundingClientRect();if(!r.height)return;
    var el=e.closest('li')||e;
    if(!a){if(!e.classList.contains('cc-pod-c')){el.classList.add('sph-fl-n');setTimeout(function(){el.classList.remove('sph-fl-n')},560)}return}
    var dx=a.x-r.left, dy=a.y-r.top;if(Math.abs(dx)<2&&Math.abs(dy)<2)return;
    nb++;
    el.style.transition='none';el.style.transform='translate('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px)';el.classList.add('sph-fl');
    requestAnimationFrame(function(){requestAnimationFrame(function(){el.style.transition='';el.style.transform='';
      setTimeout(function(){el.classList.remove('sph-fl')},600)})});
  });
  return nb;
}
// Les deux tableaux : le Classement (payouts, challenges, alpha : .cc-cl-l et son rang .cc-cl-rg) et ton groupe de la ligue de
// Discipline de la semaine (ligues.js : .lg-l et .lg-rg) — chacun sa clé (le classement, la période et la portée ; la ligue, son
// groupe et la semaine).
var SPH_TABLES=[
  {cle:function(){var b=typeof ccClBrd==='function'?ccClBrd():(soc.clBoard||'gloire');if(b!=='gloire'&&b!=='pay'&&b!=='chal')return '';return [b,soc.periode||'',soc.clQui||'tous'].join('|')},
    l:'.cc-cl-tab .cc-cl-l[data-uid]',rg:'.cc-cl-rg',nom:'.cc-cl-nom'},
  {cle:function(){var g=document.querySelector('#soc-host .lg-grp h3 span');if(!g)return '';var d=new Date((typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10))+'T00:00:00');
    d.setDate(d.getDate()-((d.getDay()+6)%7));return 'lg|'+d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()+'|'+g.textContent.trim()},
    l:'.lg-grp .lg-l[data-uid]',rg:'.lg-rg',nom:'.lg-nom'}
];
function sphClCle(){return SPH_TABLES[0].cle()}
function sphClRangs(T){
  T=T||SPH_TABLES[0];
  var h=document.getElementById('soc-host'), R={}, n=0;if(!h)return null;
  h.querySelectorAll(T.l).forEach(function(e){
    var g=e.querySelector(T.rg), t=g?g.textContent.replace(/\D/g,''):'', m=g&&g.querySelector('[class*="med"]');
    var rg=t?+t:(m?(/med1/.test(m.className)?1:/med2/.test(m.className)?2:/med3/.test(m.className)?3:0):0);
    if(rg){R[e.dataset.uid]=rg;n++}
  });
  return n?R:null;
}
function sphClMouvements(){SPH_TABLES.forEach(sphTableMouvements)}
function sphTableMouvements(T){
  var k=T.cle();if(!k)return;
  var R=sphClRangs(T);if(!R)return;
  // la première fois de la visite : la place d'avant (gardée sur l'appareil) devient le repère, la place d'aujourd'hui est gardée
  if(!Object.prototype.hasOwnProperty.call(SPH.avant,k)){
    var tout=sphLire('jd-sph-rangs')||{}, prec=tout[k];
    SPH.avant[k]=prec&&prec.r?prec.r:null;
    tout[k]={t:Date.now(),r:R};
    var cles=Object.keys(tout).sort(function(a,b){return (tout[b].t||0)-(tout[a].t||0)}).slice(0,24), garde={};
    cles.forEach(function(c){garde[c]=tout[c]});sphEcrire('jd-sph-rangs',garde);
  }
  var A=SPH.avant[k];if(!A)return;
  var h=document.getElementById('soc-host');if(!h)return;
  h.querySelectorAll(T.l).forEach(function(e){
    var u=e.dataset.uid, now=R[u], av=A[u], nom=e.querySelector(T.nom);if(!now||!nom||nom.querySelector('.sph-mv'))return;
    var d=av?av-now:null, h2='', pl=function(n){return n+' place'+(n>1?'s':'')};
    if(d==null)h2='<span class="sph-mv neuf" data-tip="Nouveau dans ce classement depuis ta dernière visite" aria-hidden="true">Nouveau</span>';
    else if(d>0)h2='<span class="sph-mv monte" data-tip="'+pl(d)+' de gagnée'+(d>1?'s':'')+' depuis ta dernière visite" aria-hidden="true"><i>▲</i>'+d+'</span>';
    else if(d<0)h2='<span class="sph-mv descend" data-tip="'+pl(-d)+' de perdue'+(d<-1?'s':'')+' depuis ta dernière visite" aria-hidden="true"><i>▼</i>'+(-d)+'</span>';
    if(!h2)return;
    nom.querySelector('b').insertAdjacentHTML('afterend',h2);
    // le bouton de la ligne porte son propre nom (aria-label) : le mouvement s'y ajoute pour un lecteur d'écran
    var lab=e.getAttribute('aria-label')||'', mv=d==null?'nouveau depuis ta dernière visite':d>0?'monte de '+pl(d)+' depuis ta dernière visite':'descend de '+pl(-d)+' depuis ta dernière visite';
    if(lab.indexOf(mv)<0)e.setAttribute('aria-label',lab.replace(/\. Voir le profil$/,'')+', '+mv+(/\. Voir le profil$/.test(lab)?'. Voir le profil':''));
  });
}

/* ═══ LA PRÉSENCE : QUI EST LÀ MAINTENANT ═══
   Les signes de vie de la salle des traders (posts/salle-des-traders, votes.<uid> = {s, p, o}, que traders.js écoute tant que la
   Communauté est ouverte) : o = 'c' la salle, 'm' le Mode Trading, 'f' la Communauté ailleurs (ce module : toutes les 30 s
   tant qu'une rubrique est à l'écran et la page visible, effacé en partant). La salle ne compte toujours que 'c' et 'm' (ses
   connectés, traders.js). Plus le direct de ceux que tu suis (direct.js). Un profil privé ne l'écrit jamais, et chacun peut le
   couper (« Montrer quand je suis là », social.presence = false) ; un profil privé qu'on ne suit pas n'est jamais montré. */
function sphPresOk(){
  var S=typeof socProfil==='function'?socProfil():{};
  return !!(S&&S.pseudo)&&S.presence!==false&&!S.prive;
}
function sphPresEcrire(on){
  var F=window.fbFns, db=window.fbDb, moi=sphMoi();if(!F||!db||!moi||typeof F.updateDoc!=='function')return;
  var m={};
  if(on){m['votes.'+moi]={s:Date.now(),p:(typeof sdtPseudo==='function'?sdtPseudo():sphNom(moi)),o:'f'};SPH.pres.t=Date.now();SPH.pres.o='f'}
  else{if(SPH.pres.o!=='f')return;m['votes.'+moi]=F.deleteField?F.deleteField():null;SPH.pres.o='';SPH.pres.t=0}
  try{Promise.resolve(F.updateDoc(F.doc(db,'posts',SPH_ID),m)).catch(function(){})}catch(e){}
}
function sphPresBattre(){
  var ici=typeof currentView!=='undefined'&&currentView==='commu'&&!document.hidden&&typeof currentUser!=='undefined'&&!!currentUser;
  var salle=typeof sdtLa==='function'&&sdtLa();
  var doc=typeof SDT!=='undefined'&&SDT.doc;
  if(ici&&!salle&&doc&&sphPresOk()){
    var mv=(doc.votes||{})[sphMoi()], frais=mv&&mv.o==='f'&&Date.now()-Number(mv.s||0)<SPH_BATT-2000;
    if(frais)SPH.pres.o='f';
    else if(Date.now()-SPH.pres.t>SPH_BATT-2000)sphPresEcrire(true);
  }else if(!salle&&SPH.pres.o==='f'&&(!ici||!sphPresOk()))sphPresEcrire(false);
  else if(salle)SPH.pres.o='';   // la salle écrit son propre signe de vie (traders.js)
  sphPresMaj();
}
setInterval(sphPresBattre,15000);
// Un signe de vie arrive (l'écoute de la salle, traders.js) : la ligne, les pastilles et la feuille se mettent à jour.
if(typeof sdtPresMaj==='function'){var sphSdtPres0=sdtPresMaj;sdtPresMaj=function(){var r=sphSdtPres0.apply(this,arguments);try{sphPresMaj()}catch(e){}return r}}
document.addEventListener('visibilitychange',function(){setTimeout(sphPresBattre,300)});
window.addEventListener('pagehide',function(){if(SPH.pres.o==='f')sphPresEcrire(false)});
// Qui est là : [{uid, p, o ('f' | 'c' | 'm' | 'd' le direct), s, live}] — toi d'abord, puis les plus récents.
function sphPresents(){
  var L=[], vu={}, lim=Date.now()-SPH_PRES, moi=sphMoi();
  var V=(typeof SDT!=='undefined'&&SDT.doc&&SDT.doc.votes)||{};
  Object.keys(V).forEach(function(u){var v=V[u];
    if(!v||typeof v!=='object'||!(Number(v.s)>=lim))return;
    if(u!==moi&&typeof sfPrive==='function'&&sfPrive(u))return;
    vu[u]=L.length;L.push({uid:u,p:v.p||'',s:Number(v.s),o:v.o==='m'?'m':v.o==='f'?'f':'c'});
  });
  var live=typeof cmlListe==='function'?cmlListe():[];
  live.forEach(function(u){if(vu[u]!=null)L[vu[u]].live=true;else{vu[u]=L.length;L.push({uid:u,p:'',s:Date.now(),o:'d',live:true})}});
  return L.sort(function(a,b){return (b.uid===moi)-(a.uid===moi)||(b.live?1:0)-(a.live?1:0)||b.s-a.s});
}
function sphLa(uid){var L=sphPresents();for(var i=0;i<L.length;i++)if(L[i].uid===uid)return L[i];return null}
function sphOu(x){return x.live||x.o==='d'?'En direct':x.o==='m'?'Dans le Mode Trading':x.o==='c'?'Dans la salle des traders':'Dans la Communauté'}
// La ligne du Fil : « 3 traders là maintenant » et leurs photos ; rien quand tu es seul.
function sphLaHTML(){
  var moi=sphMoi(), L=sphPresents().filter(function(x){return x.uid!==moi});
  if(!L.length)return '';
  var n=L.length, pile=L.slice(0,5).map(function(x){return '<span class="sph-la-a'+(x.live?' live':'')+'">'+cmAv(x.uid,sphNom(x.uid,x.p),'xs',false)+'</span>'}).join('');
  var salle=L.filter(function(x){return x.o==='c'||x.o==='m'}).length, live=L.filter(function(x){return x.live}).length;
  var sous=live?cmPl(live,'trader')+' en direct':salle?cmPl(salle,'trader')+' dans la salle':'dans la Communauté';
  return '<button type="button" class="sph-la" id="sph-la" onclick="sphLaOuvrir()" aria-label="'+esc(cmPl(n,'trader')+' là maintenant, '+sous+' : voir qui')+'">'
    +'<span class="sph-la-p" aria-hidden="true"><i></i></span>'
    +'<span class="sph-la-t"><b>'+esc(cmPl(n,'trader'))+' là maintenant</b><em>'+esc(sous)+'</em></span>'
    +'<span class="sph-la-pile" aria-hidden="true">'+pile+(n>5?'<span class="sph-la-plus">+'+(n-5)+'</span>':'')+'</span>'
    +cmI('droite','sph-la-ch')+'</button>';
}
function sphLaOuvrir(){
  var moi=sphMoi(), L=sphPresents();
  SPH.laOuv=true;
  var ligne=function(x){var nom=x.uid===moi?'Toi':sphNom(x.uid,x.p);
    return '<div class="cm-ligne sph-la-l">'+'<span class="sph-av-la'+(x.live?' live':'')+'">'+cmAv(x.uid,sphNom(x.uid,x.p),'m',false)+'<i class="sph-pip" aria-hidden="true"></i></span>'
      +'<span class="cm-l-t"><b class="cm-nom" role="link" tabindex="0" onclick="spFermer(true);sfProfil(\''+esc(x.uid)+'\')" onkeydown="cmEntree(event)">'+esc(nom)+'</b><em>'+esc(sphOu(x))+'</em></span>'
      +(x.live&&x.uid!==moi&&typeof cmlVoir==='function'?'<button type="button" class="cm-btn mini" onclick="spFermer(true);cmlVoir(\''+esc(x.uid)+'\')">Voir</button>'
        :(x.o==='c'||x.o==='m')&&x.uid!==moi?'<button type="button" class="cm-btn mini" onclick="spFermer(true);socOnglet(\'traders\')">Rejoindre</button>':'')+'</div>'};
  var S=typeof socProfil==='function'?socProfil():{}, on=S.presence!==false&&!S.prive;
  var corps='<p class="sph-la-intro">Ceux qui ont la Communauté, la salle des traders ou le Mode Trading sous les yeux depuis moins d’une minute et demie, et le direct de ceux que tu suis.</p>'
    +(L.length?L.map(ligne).join(''):'<div class="cm-l-vide"><span class="cm-mur-vide-i">'+cmI('ondes')+'</span><p class="cm-vide-l">Personne pour l’instant.</p></div>')
    +'<div class="sph-la-reg">'+cmSwitch('sph-pres-on',on,'Montrer quand je suis là',S.prive?'Ton profil est privé : ta présence ne se montre jamais.':'Les autres voient ta photo ici et sur ton profil tant que tu es dans la Communauté.')+'</div>';
  cmFeuilleSimple('Là maintenant','sph-la-b',corps,'sph-sheet-la');
  var c=document.getElementById('sph-pres-on');
  if(c){if(S.prive)c.disabled=true;c.addEventListener('change',function(){sphPresChoisir(c.checked)})}
}
async function sphPresChoisir(on){
  var d=typeof getUserData==='function'?getUserData():null;if(!d)return;
  d.social=Object.assign({pseudo:'',visible:false},d.social);
  d.social.presence=!!on;
  if(!on)sphPresEcrire(false);
  try{await saveUserData(d)}catch(e){}
  if(typeof sfToast==='function')sfToast(on?'Ta présence se montre':'Ta présence ne se montre plus');
  sphPresBattre();
}
// La pastille blanche « là maintenant » : les stories, l'en-tête d'une publication, les traders à suivre du rail.
function sphPresMaj(){
  if(typeof currentView==='undefined'||currentView!=='commu')return;
  var L=sphPresents(), moi=sphMoi(), on={};L.forEach(function(x){if(x.uid!==moi&&!x.live)on[x.uid]=x});
  var h=document.getElementById('soc-host');if(!h)return;
  // les stories (leur index dans sf.stories)
  h.querySelectorAll('.cm-story[onclick^="sfStoryOuvrir("]').forEach(function(b){
    var i=+(b.getAttribute('onclick').match(/\d+/)||[-1])[0], st=sf.stories&&sf.stories[i], x=st&&on[st.uid], r=b.querySelector('.cm-ring');
    if(r)r.classList.toggle('sph-on',!!x);
    if(x&&r&&!r.querySelector('.sph-pip'))r.insertAdjacentHTML('beforeend','<i class="sph-pip" aria-hidden="true"></i>');
    if(!x&&r){var pp=r.querySelector(':scope>.sph-pip');if(pp)pp.remove()}
    var lab=b.getAttribute('aria-label')||'', base=lab.replace(/, là maintenant$/,'');b.setAttribute('aria-label',x?base+', là maintenant':base);
  });
  // l'en-tête d'une publication
  h.querySelectorAll('article.cm-post[data-pid]').forEach(function(a){
    var p=typeof socPost==='function'?socPost(a.dataset.pid):null, hd=a.querySelector('.cm-post-h');if(!p||!hd)return;
    var x=on[p.uid];hd.classList.toggle('sph-on',!!x);
    if(x&&!hd.querySelector(':scope>.sph-pip'))hd.insertAdjacentHTML('afterbegin','<i class="sph-pip" aria-hidden="true" data-tip="Là maintenant"></i>');
    if(!x){var pp=hd.querySelector(':scope>.sph-pip');if(pp)pp.remove()}
  });
  // les traders à découvrir d'Explorer (et ceux que le Fil suggère) : la photo de leur carte
  h.querySelectorAll('.cm-xp-pc[data-uid]').forEach(function(c){
    var x=on[c.dataset.uid], av=c.querySelector('.cm-xp-av');if(!av||av.classList.contains('cml-live'))return;
    av.classList.toggle('sph-on',!!x);
    if(x&&!av.querySelector(':scope>.sph-pip'))av.insertAdjacentHTML('beforeend','<i class="sph-pip" aria-hidden="true"></i>');
    if(!x){var pp=av.querySelector(':scope>.sph-pip');if(pp)pp.remove()}
  });
  // la ligne du Fil
  var z=document.getElementById('sph-la-z');
  if(z){var t=sphLaHTML();if(t!==SPH.laSig){var neuf=!SPH.laSig&&!!t;SPH.laSig=t;z.innerHTML=t;if(neuf&&!sphCalme()&&z.firstChild)z.firstChild.classList.add('sph-arrive')}}
}

/* ═══ LE PROFIL EN VITRINE ═══
   spPageHTML (fil.js, puis defis.js et sw-commu.js) rend la page ; ici, une fois rendue : la bannière en tête de l'en-tête (le
   Pass ne peint plus tout l'en-tête : la bannière seule, l'en-tête reste du verre du site), la photo qui la chevauche, sous le
   nom le titre du Pass, « Là maintenant » et ses insignes, la vitrine du Codex, le titre des records. La tête de l'accueil
   (spTeteHTML avec accueil) ne change pas. */
// La bannière du Pass prend ici sa version large quand elle en a une (sph-ban-l : --ps-bg-w, psBanLarge — la bande très basse
// rognait la scène 16:9 et coupait son sujet ; 9 novembre 2026) ; partout ailleurs, la version d'avant.
function sphBanHTML(uid){
  var ban=typeof psBanDe==='function'?psBanDe(uid):'', l=ban&&typeof psBanZone==='function'&&psBanZone(ban)>0;
  return '<div class="sph-ban'+(ban?' ps-ban ps-'+ban+(l?' sph-ban-l':''):' sph-ban-c')+'" aria-hidden="true" data-carre>'+(ban&&typeof psBanX==='function'?psBanX(ban):'')+'</div>';
}
function sphInsHTML(uid){
  if(typeof psEqDe!=='function'||typeof psInsMiniHTML!=='function')return '';
  var eq=psEqDe(uid)||{}, ins=Array.isArray(eq.in)?eq.in.filter(function(x){return typeof psInsOk!=='function'||psInsOk(x)}).slice(0,3):[];
  if(!ins.length)return '';
  return '<span class="sph-ins" role="list" aria-label="Ses insignes du Minotor Pass">'+ins.map(function(id){return psInsMiniHTML(id)}).join('')+'</span>';
}
function sphVitrineHTML(uid,moi){
  if(typeof psArtVitrineHTML!=='function')return '';
  var h='';try{h=psArtVitrineHTML(uid,'pf')||''}catch(e){h=''}
  if(!String(h).trim())return '';
  return '<section class="cm-ig-sec sph-vit" aria-label="'+(moi?'Ta vitrine du Codex':'Sa vitrine du Codex')+'"><h3 class="cm-h3">'+(moi?'Ta vitrine':'Sa vitrine')+' <span>Ses plus belles cartes du Codex</span></h3>'+h+'</section>';
}
if(typeof spPageHTML==='function'){var sphPage0=spPageHTML;spPageHTML=function(){
  var h=sphPage0.apply(this,arguments);
  try{
    var uid=(typeof sf!=='undefined'&&sf.profil)||sphMoi(), moi=uid===sphMoi();
    if(h.indexOf('cm-pf-verrou')>=0)return h.replace('class="cm-pf cm-ig cm-pf-verrou"','class="cm-pf cm-ig cm-pf-verrou sph-pf"').replace(/(<section class="cm-pf-hero cm-ig-h)([^"]*)(")([^>]*>)/,'$1 sph-h$3$4'+sphBanHTML(uid));
    // l'en-tête : sans la bannière du Pass sur tout son fond, la bannière en tête
    h=h.replace('class="cm-pf cm-ig"','class="cm-pf cm-ig sph-pf"');
    h=h.replace(/<section class="cm-pf-hero cm-ig-h([^"]*)"([^>]*)>(<span class="ps-ban-x"[\s\S]*?<\/svg><\/span>)?/,function(m,cls,att){
      return '<section class="cm-pf-hero cm-ig-h sph-h'+cls.replace(/\s*ps-ban\b/,'').replace(/\s*ps-b-[\w-]+/,'')+'"'+att+'>'+sphBanHTML(uid)});
    // sous le nom : le titre du Pass (sorti de la bio), « Là maintenant », les insignes
    var titre='';
    h=h.replace(/<span class="ps-titre cm-ig-titre"[^>]*><i[^>]*><\/i>[^<]*<\/span>/,function(m){titre=m;return ''});
    var la=sphLa(uid), laH=la&&!moi?'<span class="sph-la-pf'+(la.live?' live':'')+'"><i class="sph-pip" aria-hidden="true"></i>'+(la.live?'En direct':'Là maintenant')+' <em>· '+esc(sphOu(la).replace(/^Dans /,'dans ').replace('En direct','sa séance'))+'</em></span>':'';
    var sous=titre+laH+sphInsHTML(uid);
    if(sous)h=h.replace(/(<div class="cm-ig-l1"><h2>[\s\S]*?<\/h2>)/,'$1<div class="sph-sous">'+sous+'</div>');
    // la vitrine du Codex (le Pass) et le titre des records
    var vit=sphVitrineHTML(uid,moi);
    h=h.replace('<div class="cm-hl" role="list"',vit+'<h3 class="cm-h3 sph-hl-t">'+(moi?'Tes records':'Ses records')+'</h3><div class="cm-hl" role="list"');
  }catch(e){}
  return h;
}}
// Les trois nombres d'un profil défilent depuis zéro la première fois qu'on l'ouvre pendant la visite.
function sphPfNombres(){
  if(sphCalme())return;
  var uid=(typeof sf!=='undefined'&&sf.profil)||sphMoi();if(SPH.vus['pf:'+uid])return;SPH.vus['pf:'+uid]=1;
  document.querySelectorAll('#soc-host .sph-pf .cm-ig-n b').forEach(function(b,i){var v=b.textContent;if(/^\d+$/.test(v)&&+v>0)setTimeout(function(){sphRouler(b,'0',v)},80+i*70)});
}

/* ═══ PARTAGER LE PROFIL ═══
   La feuille : sa carte de trader du Pass (psCarteDe, si le Pass la donne), le lien du profil sur minotortrading.com
   (https://www.minotortrading.com/app/communaute/trader/<pseudo> : il s'ouvre après la connexion) et « Copier le lien »,
   « Partager » (la feuille du système, sinon le lien copié), « Enregistrer la carte » (une image, psCarteTelecharger). */
function sphLien(uid){var n=sphNom(uid);return 'https://www.minotortrading.com/app/communaute/trader/'+encodeURIComponent(n)}
function sphLienCourt(uid){return 'minotortrading.com/app/communaute/trader/'+sphNom(uid)}
var sphPartager0=typeof spPartager==='function'?spPartager:null;
spPartager=function(uid){
  uid=uid||sphMoi();
  var P=typeof spDonnees==='function'?spDonnees(uid):{nom:sphNom(uid)}, moi=uid===sphMoi();
  var carte='';try{if(typeof psCarteDe==='function')carte=psCarteDe(uid,'ps-tc-pf sph-carte')||''}catch(e){carte=''}
  var corps=(carte?'<div class="sph-pt-c">'+carte+'</div>':'')
    +'<div class="sph-pt-l"><span class="sph-pt-li">'+cmI('lien')+'<span><b>'+esc(moi?'Ton profil':'Son profil')+'</b><em id="sph-pt-u">'+esc(sphLienCourt(uid))+'</em></span></span>'
      +'<button type="button" class="cm-btn" id="sph-pt-cp" onclick="sphLienCopier(\''+esc(uid)+'\')">'+cmI('copier')+'Copier le lien</button></div>'
    +'<div class="sph-pt-a"><button type="button" class="cm-btn cm-dore" onclick="sphPartagerSys(\''+esc(uid)+'\')">'+cmI('partage')+'Partager</button>'
      +(carte&&typeof psCarteTelecharger==='function'?'<button type="button" class="cm-btn" onclick="sphCarteEnregistrer(\''+esc(uid)+'\')">'+cmI('telecharger')+'Enregistrer la carte</button>':'')+'</div>'
    +'<p class="sph-pt-n">Le lien s’ouvre dans Minotor Trading, après la connexion. Aucun montant n’y figure.</p>';
  cmFeuilleSimple('Partager '+(moi?'ton profil':'le profil de '+esc(P.nom)),'sph-pt-b',corps,'sph-sheet-pt');
};
async function sphLienCopier(uid){
  var b=document.getElementById('sph-pt-cp');
  try{await navigator.clipboard.writeText(sphLien(uid));if(b){b.innerHTML=cmI('check')+'Lien copié';b.classList.add('ok')}}
  catch(e){if(typeof sfToast==='function')sfToast('Copie impossible : '+sphLienCourt(uid))}
}
async function sphPartagerSys(uid){
  var P=typeof spDonnees==='function'?spDonnees(uid):{nom:sphNom(uid)}, t=P.nom+' sur Minotor Trading';
  try{if(navigator.share){await navigator.share({title:t,text:t,url:sphLien(uid)});return}}catch(e){if(e&&e.name==='AbortError')return}
  sphLienCopier(uid);
}
function sphCarteEnregistrer(uid){try{psCarteTelecharger(uid)}catch(e){}}
// L'adresse d'un profil : #communaute/trader/<pseudo> (adresses.js la demande : sphAdr, sphAdrVers).
function sphAdr(){
  if(typeof soc==='undefined'||soc.onglet!=='profil'||typeof sf==='undefined')return '';
  var u=sf.profil;if(!u||u===sphMoi())return '';
  var n=sf.noms&&sf.noms[u];return n?'communaute/trader/'+encodeURIComponent(n):'';
}
function sphAdrTitre(){var u=typeof sf!=='undefined'&&sf.profil;return u&&sf.noms[u]?'Communauté, '+sf.noms[u]:''}
function sphUidDe(n){
  if(typeof sf==='undefined'||!sf.noms)return '';
  var k=String(n||'').toLowerCase();
  return Object.keys(sf.noms).find(function(u){return String(sf.noms[u]||'').toLowerCase()===k})||'';
}
function sphAdrVers(s,v){
  if(s[1]!=='trader'||!s[2])return false;
  var nom=decodeURIComponent(s[2]);
  var aller=function(){var u=sphUidDe(nom);if(u){sfProfil(u);return true}return false};
  if(v!=='commu'){soc.onglet='fil';switchView('commu')}
  if(typeof sfIndexer==='function')try{sfIndexer()}catch(e){}
  if(aller())return true;
  // les profils publics pas encore lus : les lire, puis ouvrir le profil (sinon, le Fil)
  var n=0, t=setInterval(function(){n++;try{if(typeof sfIndexer==='function')sfIndexer()}catch(e){}
    if(aller()||n>40)clearInterval(t)},250);
  if(typeof soc!=='undefined'&&soc.public===null&&typeof socChargerPublic==='function')socChargerPublic();
  return true;
}

/* ═══ LA BARRE D'ONGLETS DU TÉLÉPHONE ═══
   Le pouce suit la rubrique choisie même quand la barre change de taille (elle se fait petite en descendant, plein.js) : il
   se replace à chaque changement de taille de la piste (avant, il restait à sa place d'avant, décalé ou plus grand qu'elle). */
function sphTabsSuivre(){
  var nav=document.getElementById('cm-tabs');if(!nav||nav.dataset.sphRo||typeof ResizeObserver==='undefined')return;
  nav.dataset.sphRo='1';
  var t=0;SPH.ro=new ResizeObserver(function(){cancelAnimationFrame(t);t=requestAnimationFrame(function(){if(typeof cmPil==='function'){var p=nav.querySelector(':scope>.cm-pil');if(p)p.dataset.ok='1';cmPil(nav,'tabs')}})});
  SPH.ro.observe(nav);
  nav.addEventListener('transitionend',function(e){if(e.target!==nav&&e.target.parentNode===nav&&e.propertyName==='height'&&typeof cmPil==='function')cmPil(nav,'tabs')});
}

/* ═══ APRÈS CHAQUE RENDU ═══ */
if(typeof renderCommu==='function'){var sphRendu0=renderCommu;renderCommu=function(){
  if(typeof soc==='undefined')return sphRendu0.apply(this,arguments);
  // l'arrivée sur la vue (switchView vide tout) : pas d'entrée, l'app s'ouvre déjà (plein.js)
  if(soc.posts===null&&soc.public===null&&soc.partage===null)SPH.cle='';
  var avant=SPH.cle, cle=sphCle(), flip=null;
  if(avant===cle&&soc.onglet==='classement')flip=sphFlipPrendre();
  var r=sphRendu0.apply(this,arguments);
  try{
    var cl2=sphCle();SPH.cle=cl2;
    if(avant&&avant!==cl2)sphEntrer(sphSens(avant,cl2));else SPH.dir='';
    var o=soc.onglet;
    if(o==='fil'){
      var m=document.querySelector('#soc-host .cm-fil-main');
      if(m&&!document.getElementById('sph-la-z')){SPH.laSig='';m.insertAdjacentHTML('afterbegin','<div id="sph-la-z" class="sph-la-z" aria-live="polite"></div>')}
    }
    if(o==='profil')sphPfNombres();
    if(o==='classement'){sphClMouvements();if(flip)sphFlipJouer(flip)}
    sphTabsSuivre();
    sphPresMaj();
    if(avant!==cl2)setTimeout(sphPresBattre,400);
  }catch(e){}
  return r;
}}
