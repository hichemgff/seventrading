/* ═══ MINOTOR — L'ONBOARDING EN MODE SWING (outils/swing/sw-ob.js) ═══
   Demande de l'utilisateur (18 octobre 2026) : « finaliser toutes les sections pour le swing ». L'onboarding
   (outils/onboarding/onboarding.js) reste celui du Scalping pour qui ne déclare pas le swing ; pour un trader qui le déclare
   (« Ton style » : Swing seul, ou Swing avec le Scalping ou le Day trading — jdModesDeStyles), il s'adapte. Rien ne change si
   l'étape « Ton trading » a été passée (« Plus tard » : le mode n'est pas écrit) ni dans l'ancien thème (un seul mode).
   - Tes règles : un trader qui ne fait que du swing voit la bibliothèque du swing (DSC_BIBLIO_SWING de adapte.js : la
     routine de la semaine, tes positions, les nuits et les week-ends, ta taille, ton mental) à la place des sessions et des
     horaires de la journée ; un trader des deux modes voit les deux, ses règles du swing marquées « Swing » (le journal et
     la taille, communs, une seule fois). Les règles du swing s'écrivent avec mode:'swing' (la checklist du soir du Scalping
     ne les montre pas, riskItems) ; état du brouillon : OB.s.reglesSw = {clé: vrai / faux}.
   - Tes comptes : chaque carte dit son mode — « Ce compte servira au swing » pour un trader du swing seul ; pour un trader
     des deux modes, un sélecteur Scalping · Les deux · Swing (c.mode, « Les deux » par défaut), écrit dans acc.mode.
   - L'aperçu « Ton espace se construit » montre le cockpit Swing (ta semaine, ton plan, tes positions) et le mode ; le
     récapitulatif dit le tableau de bord, le mode de chaque compte et les règles du swing.
   - L'arrivée parle du cockpit Swing et propose « Ouvrir ma première position » et « Poser mon plan de la semaine » ;
     « Lancer la visite guidée » ouvre la visite du mode affiché (celle du Swing : outils/swing/sw-tour.js) ; « Explorer par
     moi-même » remet la visite du Swing à plus tard.
   - Le compte démo de « Je débute » (outils/onboarding/, comptes démo du 18 octobre 2026) suit le même chemin : son écran
     (« Ton compte démo ») dit son mode — « Ce compte servira au swing », ou le sélecteur des deux modes —, l'aperçu et le
     récapitulatif en donnent la pastille, et son mode s'écrit comme celui d'une carte (swbCartes).
   Les fonctions de l'onboarding sont enveloppées (obE_regles, obReglesListe, obCompteHTML, obE_demo, obApercu, obE_recap,
   obArrivee, obEcrire…) : elles rendent exactement leur HTML d'avant pour un trader du scalping. */

var SWB={ecrire:null};
// Les clés des règles du swing, groupe par groupe (dans l'ordre de DSC_BIBLIO_SWING), et celles posées d'office.
var SWB_CLES={'Routine':['plan','revue','journal'],'Positions':['stop','ecrit','moyenne','risque'],'Les nuits et les week-ends':['flat','annonce','weekend'],'Mental':['micro','courir']};
var SWB_DEF={plan:true,revue:false,journal:true,stop:true,ecrit:false,moyenne:false,risque:false,flat:true,annonce:false,weekend:false,micro:true,courir:true};
var SWB_ICO={plan:'calendrier',revue:'oeil',journal:'feuille',stop:'bouclier',ecrit:'crayon',moyenne:'pile',risque:'cible',flat:'horloge',annonce:'globe',weekend:'lune',micro:'flamme',courir:'fleche'};
var SWB_GR={'Routine':['Ta routine de la semaine',''],'Positions':['Tes positions','À chaque position que tu ouvres.'],'Les nuits et les week-ends':['Les nuits et les week-ends','Selon les règles de tes prop firms.'],'Mental':['Ton mental','']};
var SWB_MODES=[['scalping','Scalping','eclair','Seulement en mode Scalping : ses séances'],['deux','Les deux','comparer','En Scalping et en Swing : son solde compte ses séances et ses positions'],['swing','Swing','lune','Seulement en mode Swing : ses positions']];
// Deux symboles de plus pour l'onboarding (au trait, comme les siens).
if(typeof OB_IC!=='undefined'){
  OB_IC.lune='<path d="M19.5 14.6A7.8 7.8 0 0 1 9.4 4.5 7.8 7.8 0 1 0 19.5 14.6z"/>';
  OB_IC.cible='<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2"/>';
}

/* ─── Le trader déclare-t-il le swing ? ─── */
function swbV2(){return document.documentElement.classList.contains('v2')}
function swbStyle(){
  var S=typeof OB!=='undefined'?OB.s:null, non={sw:false,seul:false,deux:false};
  if(!S||!swbV2()||typeof jdModesDeStyles!=='function')return non;
  if(S.passees&&S.passees.trading)return non;
  var M=jdModesDeStyles(S.styles), sw=M.modes.indexOf('swing')>=0;
  return {sw:sw,seul:sw&&M.modes.length===1,deux:sw&&M.modes.length>1};
}
function swbModeSwing(){return typeof jdMode==='function'&&jdMode()==='swing'}

/* ─── Les règles du swing ─── */
function swbBiblio(){
  var B=typeof DSC_BIBLIO_SWING!=='undefined'?DSC_BIBLIO_SWING:[], out=[];
  B.forEach(function(g){
    if(!g||!Array.isArray(g[2]))return;
    var K=SWB_CLES[g[0]]||[], nom=SWB_GR[g[0]]||[g[0],''];
    out.push({id:g[0],nom:nom[0],aide:nom[1],regles:g[2].map(function(r,j){return {k:K[j]||(g[0]+':'+j),t:r[0],d:r[1]}})});
  });
  return out;
}
function swbR(){var S=OB.s;if(!S.reglesSw||typeof S.reglesSw!=='object')S.reglesSw={};return S.reglesSw}
function swbOn(k){var R=swbR();return R[k]==null?!!SWB_DEF[k]:!!R[k]}
// Les règles du swing gardées, dans l'ordre de la bibliothèque : [libellé, précision, 'swing']. Un trader des deux modes a
// déjà le journal et la taille côté Scalping (sans mode : ils valent pour les deux).
function swbListeSwing(M){
  var L=[], R=OB.s.regles||{};
  swbBiblio().forEach(function(g){
    if(g.id==='Mental'&&M.seul&&R.clipOn&&R.clip>0)L.push([R.clip+' contrat'+(R.clip>1?'s':'')+' au maximum','Taille maximale par position, sur tous mes comptes.','swing']);
    g.regles.forEach(function(r){if(M.deux&&r.k==='journal')return;if(swbOn(r.k))L.push([r.t,r.d,'swing'])});
  });
  return L;
}
function swbMarque(){return '<i class="swb-mo">'+obIco('lune','xs')+'Swing</i>'}
function swbRegleCarte(r,marque){
  var on=swbOn(r.k);
  return '<button type="button" class="ob-regle swb-regle'+(on?' on':'')+'" role="checkbox" aria-checked="'+on+'" data-ob="swb-regle" data-k="'+obEsc(r.k)+'" data-f="swb:'+obEsc(r.k)+'">'
    +'<span class="ob-regle-i">'+obIco(SWB_ICO[r.k]||'ok')+'</span><span class="ob-regle-t"><b>'+obEsc(r.t)+(marque?swbMarque():'')+'</b><span>'+obEsc(r.d)+'</span></span>'
    +'<i class="ob-tic" aria-hidden="true">'+obIco('ok')+'</i></button>';
}
function swbBlocsHTML(M,i0){
  var i=i0;
  return swbBiblio().map(function(g){
    var R=g.regles.filter(function(r){return !(M.deux&&r.k==='journal')});
    if(!R.length)return '';
    var h=obBloc(g.nom,g.aide,R.map(function(r){return swbRegleCarte(r,M.deux)}).join(''),'ob-st ob-regles swb-bloc" style="--i:'+(i++));
    // La taille d'un trader du swing seul, entre les nuits et le mental (l'ordre de la bibliothèque).
    if(M.seul&&g.id==='Les nuits et les week-ends')h+=swbClipHTML(i++);
    return h;
  }).join('');
}
function swbClipHTML(i){
  var R=OB.s.regles;
  return obBloc('Ta taille','Le nombre de contrats que tu t’autorises par position.',
    '<div class="ob-clip'+(R.clipOn?' on':'')+'">'+obInter(R.clipOn,'regle','clipOn','Limiter ma taille')
      +'<span class="ob-pas"><button type="button" data-ob="clip" data-v="-1" data-f="clip-" aria-label="Un contrat de moins">'+obIco('moins')+'</button><b>'+R.clip+'</b><button type="button" data-ob="clip" data-v="1" data-f="clip+" aria-label="Un contrat de plus">'+obIco('plus')+'</button></span>'
      +'<span class="ob-clip-t"><b>'+R.clip+' contrat'+(R.clip>1?'s':'')+' au maximum</b><span>par position, sur tous tes comptes</span></span></div>','ob-st" style="--i:'+i);
}
function swbCompteur(i,M){
  var L=obReglesListe(), n=L.length, s=L.filter(function(r){return r[2]==='swing'}).length;
  var t=!n?'Aucune règle : ta Discipline partira vide.'
    :M.deux?obPlur(n,'règle','règles')+' dans tes checklists du soir, dont '+s+' du swing'
    :obPlur(n,'règle','règles')+' dans ta checklist du soir, en mode Swing';
  return '<p class="ob-compteur ob-st" style="--i:'+i+'" aria-live="polite">'+t+'</p>';
}
// L'étape « Tes règles » d'un trader du swing seul : la bibliothèque du swing, sans les sessions de la journée.
function swbReglesSeulHTML(e){
  var M={sw:true,seul:true,deux:false};
  return obTete(e,'Tes règles du jeu','Elles forment ta checklist du soir en mode Swing, dans Discipline. Garde celles que tu veux tenir : tu en ajouteras d’autres quand tu voudras.')
    +swbBlocsHTML(M,1)+swbCompteur(7,M);
}
// Un trader des deux modes : l'étape du Scalping, puis « Côté Swing ».
function swbReglesDeuxHTML(h){
  var M={sw:true,seul:false,deux:true}, k=h.lastIndexOf('<p class="ob-compteur');
  if(k<0)return h;
  return h.slice(0,k)
    +'<div class="swb-sec ob-st" style="--i:5"><span class="swb-sec-i">'+obIco('lune')+'</span><span><b>Côté Swing</b><em>Seulement dans ta checklist du mode Swing.</em></span></div>'
    +swbBlocsHTML(M,6)+swbCompteur(10,M);
}

/* ─── Le mode d'un compte ─── */
function swbModeCarte(c,M){
  M=M||swbStyle();
  if(M.seul)return 'swing';
  if(M.deux)return ['scalping','deux','swing'].indexOf(c&&c.mode)>=0?c.mode:'deux';
  return '';
}
function swbModeDe(m){return SWB_MODES.filter(function(x){return x[0]===m})[0]||SWB_MODES[1]}
// Les cartes de l'onboarding : celles de « Tes comptes », et le compte démo de « Je débute ».
function swbCartes(){var S=OB.s,L=(S.comptes||[]).slice();if(S.demo&&S.demo.c)L.push(S.demo.c);return L}
// Les comptes qui seront créés (dans l'ordre de l'aperçu et du récapitulatif).
function swbFaites(){return typeof obCartesFaites==='function'?obCartesFaites():OB.s.comptes.filter(function(c){return !obCompteManque(c)})}
// Le mode du compte démo de « Je débute », sur son écran.
function swbDmoModeHTML(c,M){
  var m=swbModeCarte(c,M);
  if(M.seul)return '<div class="swb-dmo ob-st" style="--i:4">'+swbCompteModeHTML(c,0,M,m)+'</div>';
  var h=swbCompteModeHTML(c,0,M,m).replace('<div class="ob-cpt-l">Mode</div>','').replace('aria-label="Mode du compte 1"','aria-label="Mode du compte démo"');
  return obBloc('Son mode','Scalping, Swing ou les deux.',h,'ob-st swb-dmo" style="--i:4');
}
function swbPastille(m){var x=swbModeDe(m);return '<i class="swb-mo">'+obIco(x[2],'xs')+obEsc(x[1])+'</i>'}
function swbCompteModeHTML(c,i,M,m){
  if(M.seul)return '<p class="swb-cpt-mode">'+obIco('lune','xs')+'<span><b>Ce compte servira au swing</b> : ses positions clôturées comptent dans son solde.</span></p>';
  var x=swbModeDe(m);
  return '<div class="ob-cpt-l">Mode</div><div class="ob-seg swb-seg" role="radiogroup" aria-label="Mode du compte '+(i+1)+'">'
    +SWB_MODES.map(function(y){var on=y[0]===m;
      return '<button type="button" class="'+(on?'on':'')+'" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" data-ob="swb-mode" data-c="'+c.id+'" data-v="'+y[0]+'" data-f="swbm:'+c.id+':'+y[0]+'">'+obIco(y[2],'xs')+y[1]+'</button>'}).join('')
    +'</div><p class="swb-mode-dit">'+obEsc(x[3])+'.</p>';
}

/* ─── L'aperçu : le cockpit Swing ─── */
function swbNeuf(k){var V=OB.apVu||(OB.apVu={}),x=!V[k];V[k]=1;return x?' neuf':''}
function swbSemaine(){
  var iso=typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10);
  try{if(typeof swSemaine==='function')return swSemaine(iso).n}catch(_){}
  var d=new Date(iso+'T12:00:00Z'),j=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-j+3);
  var a=new Date(Date.UTC(d.getUTCFullYear(),0,4));return 1+Math.round(((d-a)/864e5-3+((a.getUTCDay()+6)%7))/7);
}
function swbApercuSw(M){
  var e=obEtape(), sem=swbSemaine(), H=[10,16,8,13,6];
  var bg='<svg class="swb-ap-bg" viewBox="0 0 54 22" aria-hidden="true">'+H.map(function(h,i){return '<rect x="'+(i*11+1)+'" y="'+(19-h)+'" width="7" height="'+h+'" rx="1.5"/>'}).join('')+'<path d="M0 21h54"/></svg>';
  return '<div class="ob-ap-s swb-ap'+(e.id==='trading'?' vise':'')+swbNeuf('swb:cockpit')+'"><div class="ob-ap-l">'+(M.seul?'Ton cockpit Swing':'Ton cockpit Swing · à un clic')+'<em>S'+sem+'</em></div>'
    +'<div class="swb-ap-g">'
      +'<div class="swb-ap-t"><span>Ta semaine</span>'+bg+'</div>'
      +'<div class="swb-ap-t"><span>Ton plan</span><i class="swb-ap-feu" aria-hidden="true"><b></b><b></b><b></b></i></div>'
      +'<div class="swb-ap-t"><span>Tes positions</span><b class="swb-ap-n">0</b></div>'
    +'</div></div>';
}
function swbApercu(){
  var M=swbStyle(); if(!M.sw||!OB.el)return;
  var a=OB.el.querySelector('#ob-apercu'); if(!a||a.hidden)return;
  var bar=a.querySelector('.ob-ap-bar-h'), b=bar&&bar.querySelector('b');
  if(b&&!bar.querySelector('.swb-ap-mo')){var m=document.createElement('span');m.className='swb-ap-mo';m.innerHTML=obIco(M.seul?'lune':'comparer','xs')+(M.seul?'Swing':'Scalping · Swing');b.insertAdjacentElement('afterend',m)}
  if(bar&&!a.querySelector('.swb-ap')){
    bar.insertAdjacentHTML('afterend',swbApercuSw(M));
    // À l'étape du style, c'est le cockpit qui se construit : lui seul est éclairé.
    if(obEtape().id==='trading'){var s1=a.querySelector('.ob-ap-s:not(.swb-ap)');if(s1)s1.classList.remove('vise')}
  }
  // Le mode de chaque compte (le compte démo de « Je débute » compris), et les règles du swing marquées.
  var C=swbFaites();
  a.querySelectorAll('.ob-ap-c').forEach(function(x,i){var c=C[i],l=x.querySelector(':scope>span>span');if(c&&l&&!l.querySelector('.swb-mo'))l.insertAdjacentHTML('beforeend',swbPastille(swbModeCarte(c,M)))});
  if(M.deux){var R=obReglesListe();a.querySelectorAll('.ob-ap-r').forEach(function(x,i){if(R[i]&&R[i][2]==='swing')x.classList.add('swb-ap-r')})}
}

/* ─── Le récapitulatif ─── */
function swbRecap(h){
  var M=swbStyle(); if(!M.sw)return h;
  // Toi : le tableau de bord.
  var ancre='</div><button type="button" class="ob-lien" data-ob="modifier" data-v="toi"', k=h.indexOf(ancre);
  if(k>=0)h=h.slice(0,k)+'<span class="swb-rc-mode">'+obIco(M.seul?'lune':'comparer','xs')+(M.seul?'Ton tableau de bord : <b>Swing</b>':'Tes tableaux de bord : <b>Scalping et Swing</b>')+'</span>'+h.slice(k);
  // Tes comptes : leur mode (pour « Je débute », celui du compte démo).
  var S=OB.s, C=S.chemin==='debut'?swbFaites():S.passees.comptes?[]:S.comptes.filter(function(c){return !obCompteManque(c)}), n=0;
  h=h.replace(/(<ul class="ob-rc-l">)([\s\S]*?)(<\/ul>)/,function(t,a,corps,z){
    return a+corps.replace(/<i class="ob-ph [a-z]+">[^<]*<\/i>/g,function(x){var c=C[n++];return c?x+swbPastille(swbModeCarte(c,M)):x})+z});
  // Tes règles : celles du swing marquées (un trader des deux modes).
  if(M.deux){
    var R=obReglesListe();
    h=h.replace(/<ul class="ob-rc-r">[\s\S]*?<\/ul>/,function(){
      return '<ul class="ob-rc-r">'+R.map(function(r){return '<li>'+obIco('ok','xs')+'<span>'+obEsc(r[0])+'</span>'+(r[2]==='swing'?swbMarque():'')+'</li>'}).join('')+'</ul>'});
  }
  return h;
}

/* ─── L'arrivée ─── */
function swbArrivee(res){
  var sw=res.mode==='swing', deux=Array.isArray(res.modes)&&res.modes.length>1&&res.modes.indexOf('swing')>=0;
  if(!sw&&!deux)return;
  var a=OB.el&&OB.el.querySelector('#ob-arrivee .ob-arr'); if(!a)return;
  var p=a.querySelector(':scope>.ob-p');
  if(p)p.textContent=sw?'Ton cockpit Swing est prêt : ta semaine, ton plan, tes positions et tes week-ends. Deux minutes de visite guidée, et tu sauras où trouver chaque chose.'
    :'Tes deux tableaux de bord t’attendent : Scalping pour ta séance, Swing pour tes positions — la bascule est dans la barre du haut. Deux minutes de visite guidée, et tu sauras où trouver chaque chose.';
  var act=a.querySelector('.ob-hero-act'); if(!act||a.querySelector('.swb-arr'))return;
  var tuile=function(o,ico,t,d){return '<button type="button" class="swb-arr-b" data-ob="'+o+'"><span class="swb-arr-i">'+obIco(ico)+'</span><span class="swb-arr-t"><b>'+t+'</b><em>'+d+'</em></span>'+obIco('fleche','swb-arr-f')+'</button>'};
  var bloc=document.createElement('div');
  bloc.className='swb-arr ob-st';bloc.style.setProperty('--i','8');
  bloc.setAttribute('role','group');bloc.setAttribute('aria-label',deux?'Côté Swing':'Pour commencer');
  bloc.innerHTML=(deux?'<p class="swb-arr-s">'+obIco('lune','xs')+'Côté Swing</p>':'')
    +tuile('swb-position','plus','Ouvrir ma première position','Entrée, stop, cibles et ta thèse : le carnet de tes positions.')
    +tuile('swb-plan','calendrier','Poser mon plan de la semaine','Ta forme, six voyants, ton feu : ta taille pour la semaine.');
  act.parentNode.insertBefore(bloc,act);
  act.style.setProperty('--i','9');
  var dis=a.querySelector(':scope>.ob-discret');if(dis)dis.style.setProperty('--i','10');
}
// La visite attend : remise à plus tard — celle du mode affiché (sw-tour.js pour le Swing), comme « Explorer par moi-même ».
function swbVisitePlusTard(){
  if(swbModeSwing()&&typeof swuEtatPoser==='function'){var T=((getUserData()||{}).tutoriel||{}).sw||{};if(T.etat!=='termine')swuEtatPoser({etat:'plus-tard'});return}
  var d=getUserData(); if(!d)return;
  d.tutoriel=Object.assign({v:1},d.tutoriel||{},{etat:'plus-tard',maj:new Date().toISOString()});
  window.jdSauverMuet=1;try{saveUserData(d)}catch(_){}finally{window.jdSauverMuet=0}
}
function swbApres(fn){
  swbVisitePlusTard();
  obFermer();
  setTimeout(function(){try{fn()}catch(e){console.error('onboarding swing :',e)}},obCalme()?0:420);
}

/* ─── Ce que l'onboarding écrit en plus : le mode de chaque compte, le mode des règles du swing ─── */
function swbApresEcrire(X){
  var d=getUserData(); if(!d)return;
  var ch=false;
  if(X.M.deux&&d.accounts)swbCartes().forEach(function(c){
    var ids=X.ids[c.id], m=swbModeCarte(c,X.M); if(!ids||!m)return;
    ids.forEach(function(k){var a=d.accounts[k];if(a&&a.mode!==m){a.mode=m;ch=true}});
  });
  // Les règles posées par l'onboarding sont celles de la liste, dans son ordre (obEcrire) : celles du swing en prennent le mode.
  var R=d.risk&&d.risk.regles, L=X.L;
  if(Array.isArray(R)&&R.length===L.length&&L.some(function(r){return r[2]==='swing'})
    &&R.every(function(r,i){return r&&r.label===L[i][0]&&r.desc===L[i][1]}))
    R.forEach(function(r,i){if(L[i][2]==='swing'&&r.mode!=='swing'){r.mode='swing';ch=true}});
  if(!ch)return;
  window.jdSauverMuet=1;try{saveUserData(d)}catch(_){}finally{window.jdSauverMuet=0}
  try{if(typeof dscMajNav==='function')dscMajNav()}catch(_){}
}

/* ─── Les enveloppes ─── */
(function(){
  if(typeof obE_regles==='function'){
    var re=obE_regles;
    obE_regles=function(e){
      var M=swbStyle();
      if(!M.sw)return re.apply(this,arguments);
      return M.seul?swbReglesSeulHTML(e):swbReglesDeuxHTML(re.apply(this,arguments));
    };
  }
  if(typeof obReglesListe==='function'){
    var rl=obReglesListe;
    obReglesListe=function(){
      var M=swbStyle();
      if(!M.sw)return rl.apply(this,arguments);
      return M.seul?swbListeSwing(M):rl.apply(this,arguments).concat(swbListeSwing(M));
    };
  }
  if(typeof obCompteHTML==='function'){
    var ch=obCompteHTML;
    obCompteHTML=function(c,i){
      var h=ch.apply(this,arguments), M=swbStyle();
      if(!M.sw||!c)return h;
      var m=swbModeCarte(c,M);
      if(h.indexOf('ob-cpt ouvert')>=0){
        var k=h.indexOf('aria-label="Phase du compte '), f=k<0?-1:h.indexOf('</div>',k);
        return f<0?h:h.slice(0,f+6)+swbCompteModeHTML(c,i,M,m)+h.slice(f+6);
      }
      var p=h.indexOf('<i class="ob-ph '), q=p<0?-1:h.indexOf('</i>',p);
      return q<0?h:h.slice(0,q+4)+swbPastille(m)+h.slice(q+4);
    };
  }
  // Le compte démo de « Je débute » : son mode, avant son panneau et son nom.
  if(typeof obE_demo==='function'){
    var od=obE_demo;
    obE_demo=function(e){
      var h=od.apply(this,arguments), M=swbStyle();
      if(!M.sw||typeof obDmoCarte!=='function')return h;
      var k=h.indexOf('<div class="ob-dmo-fin');
      return k<0?h:h.slice(0,k)+swbDmoModeHTML(obDmoCarte(),M)+h.slice(k);
    };
  }
  if(typeof obApercu==='function'){
    var ap=obApercu;
    obApercu=function(){var r=ap.apply(this,arguments);try{swbApercu()}catch(e){console.error('onboarding swing :',e)}return r};
  }
  if(typeof obE_recap==='function'){
    var rc=obE_recap;
    obE_recap=function(){return swbRecap(rc.apply(this,arguments))};
  }
  // Ce que Minotor fait de tes marchés : le cockpit Swing en dit sa part.
  if(typeof obE_marches==='function'){
    var mk=obE_marches;
    obE_marches=function(){
      var h=mk.apply(this,arguments), M=swbStyle(), avant='tes graphiques, ton équation du risque et ton Mode Trading.';
      if(!M.sw)return h;
      return h.replace(avant,M.seul?'tes graphiques, ton plan de la semaine et le marché de ton cockpit Swing.':'tes graphiques, ton équation du risque, ton Mode Trading et ton cockpit Swing.');
    };
  }
  if(typeof obArrivee==='function'){
    var ar=obArrivee;
    obArrivee=function(res){var r=ar.apply(this,arguments);try{swbArrivee(res||{})}catch(e){console.error('onboarding swing :',e)}return r};
  }
  // L'écriture : obEcrire pose ce qu'il posait ; on y ajoute le mode de chaque compte et celui des règles du swing. Les
  // comptes créés pour chaque carte sont relevés pendant l'écriture (assurerNoms, appelé une fois les comptes posés).
  if(typeof obEcrire==='function'){
    var ec=obEcrire;
    obEcrire=function(){
      var M=swbStyle(), X=M.sw?{M:M,L:obReglesListe(),ids:{}}:null, pr;
      SWB.ecrire=X;
      try{pr=ec.apply(this,arguments)}finally{SWB.ecrire=null}
      if(!X)return pr;
      return Promise.resolve(pr).then(function(res){try{swbApresEcrire(X)}catch(e){console.error('onboarding swing :',e)}return res});
    };
  }
  if(typeof assurerNoms==='function'){
    var an=assurerNoms;
    assurerNoms=function(){
      var r=an.apply(this,arguments), X=SWB.ecrire;
      if(X&&typeof OB!=='undefined'&&OB.s)swbCartes().forEach(function(c){if(Array.isArray(c._ids))X.ids[c.id]=c._ids.slice()});
      return r;
    };
  }
  // La note sous « Ton style », pour un trader du swing : la bascule est dans la barre du haut (plus en haut de l'accueil,
  // depuis le 17 octobre 2026). Celle d'un trader du scalping ne change pas.
  if(typeof obModeNote==='function'){
    var mn=obModeNote;
    obModeNote=function(st){
      var M=typeof jdModesDeStyles==='function'&&st&&st.length?jdModesDeStyles(st):null;
      if(!M||M.modes.indexOf('swing')<0)return mn.apply(this,arguments);
      var t=M.modes.length>1?'Tu auras les deux tableaux de bord, Scalping et Swing : la bascule, dans la barre du haut, passe de l’un à l’autre.'
        :'Tu auras le tableau de bord Swing : ta semaine, tes positions, tes week-ends. Le Scalping reste à un clic, dans la barre du haut.';
      return '<p class="ob-discret ob-mode" role="status">'+obIco('vague','xs')+'<span>'+t+'</span></p>';
    };
  }
  if(typeof OB_ACT!=='undefined'){
    OB_ACT['swb-regle']=function(v,c,t){var k=t.getAttribute('data-k'),R=swbR();R[k]=!swbOn(k);obSauver();obScene(false)};
    OB_ACT['swb-mode']=function(v,id){var c=obCompte(id);if(!c||['scalping','deux','swing'].indexOf(v)<0)return;c.mode=v;c.auto=false;obSauver();obScene(false)};
    OB_ACT['swb-position']=function(){swbApres(function(){
      if(typeof swAller==='function')swAller('pos');
      setTimeout(function(){if(typeof swPosOuvrir==='function')swPosOuvrir()},260);
    })};
    OB_ACT['swb-plan']=function(){swbApres(function(){if(typeof swAller==='function')swAller('plan')})};
    // « Explorer par moi-même » : en mode Swing, c'est la visite du Swing qui attend.
    var seul=OB_ACT.seul;
    OB_ACT.seul=function(){
      if(!swbModeSwing())return seul.apply(this,arguments);
      swbVisitePlusTard();obFermer();
    };
  }
})();
