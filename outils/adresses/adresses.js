/* ═════ Les adresses des sections (outils/adresses/adresses.js, préfixe adr, état ADR) ═════
   Demande de l'utilisateur, 26 octobre 2026 : « donner une adresse à chaque section, c'est important ». Chaque écran de
   l'appli a son adresse après le # (www.minotortrading.com/#statistiques, #compte/apex-50k, #guides/apex…) :
   - le bouton retour du navigateur (ou le geste retour du téléphone) revient à l'écran d'avant au lieu de sortir du site ;
   - un lien ouvre la section, après la connexion s'il le faut ; un rechargement la retrouve.
   Le # plutôt qu'un chemin : les sections sont privées (Google ne doit pas les prendre pour des pages), et rien à régler
   chez Vercel. Les pages publiques à venir (le comparateur, les guides, la page de vente) auront leurs vrais chemins.
   Rien ne bouge avant la connexion : l'adresse d'un lien attend la fin d'enterApp. Le mouvement suit l'état de l'appli :
   chaque fonction de navigation (enveloppée en tout dernier) demande une relecture, qui calcule l'adresse de ce qui est à
   l'écran et la pose (une nouvelle entrée d'historique) si elle a changé. Revenir (un « Retour », la fermeture du Mode
   Trading, de Ma stratégie, de Mon profil) recule dans l'historique quand l'entrée d'avant est déjà celle-là. */
var ADR={pret:false,n:0,pile:[],t:0,remplacer:false,retour:'',recule:false,aller:false,vu:'',gele:false};
var ADR_MARQUE='Minotor Trading';
// Les vues du menu et leur adresse (Mes comptes : selon la phase ; une fiche, un groupe, les rubriques : à part).
var ADR_VUES={home:'tableau-de-bord',risk:'discipline',riskday:'discipline',stats:'statistiques',calendar:'calendrier',goals:'objectifs',
  empire:'empire','compta-global':'comptabilite','compta-mensuel':'comptabilite/mois',payout:'coffre-fort',comparateur:'comparateur',
  sim:'cycles',learning:'learning',commu:'communaute',ecole:'ecole',admin:'admin'};
var ADR_PHASES={challenge:'challenges',funded:'finances',live:'live',demo:'demo'};
var ADR_LRN={biblio:'bibliotheque',dico:'dictionnaire',ent:'entrainement'};
var ADR_CM={traders:'salle-des-traders',explorer:'explorer',pass:'minotor-pass',classement:'classement',comparer:'comparer',profil:'profil',messages:'messages'};
// Les onglets du Minotor Pass (PSU.onglet ; la saison garde l'adresse du Pass) et, dans la Néo-Agora, les pages du marché des traders
// (PSU.ag2, seulement quand le marché existe ; la vitrine des dieux garde l'adresse de la Néo-Agora). « Le Pass » s'appelle « Minotor
// Pass » depuis le 7 novembre 2026 : #communaute/minotor-pass, et l'ancienne adresse #communaute/pass/… y mène toujours (remplacée).
var ADR_PS={defis:'defis',quetes:'quetes',oracle:'oracle',codex:'codex',coffres:'coffres',agora:'agora',collection:'tresor',carte:'carte',succes:'succes',activite:'grand-livre'};
var ADR_PS_AG={marche:'marche',vendre:'vendre',ventes:'ventes',offres:'offres'};
var ADR_PS_GR={collection:'collection',boutique:'boutique',profil:'profil'};
// Le titre de l'onglet du navigateur (et de l'entrée d'historique) : « Statistiques — Minotor Trading ».
var ADR_TITRES={'tableau-de-bord':'Tableau de bord',challenges:'Challenges',finances:'Financés',live:'Live',demo:'Démo',discipline:'Discipline',
  statistiques:'Statistiques','statistiques/marche':'Le marché',calendrier:'Calendrier',objectifs:'Objectifs',empire:'Empire',
  comptabilite:'Comptabilité','comptabilite/mois':'Comptabilité, mois par mois','comptabilite/journal':'Comptabilité, le journal',
  'coffre-fort':'Coffre-fort',comparateur:'Comparateur',guides:'Les guides des prop firms',cycles:'Cycles',learning:'Learning',
  'learning/bibliotheque':'Learning, la bibliothèque','learning/dictionnaire':'Learning, le dictionnaire','learning/entrainement':'Learning, s’entraîner',
  ecole:'École','ecole/eleves':'École, les élèves','ecole/cours':'École, les cours','ecole/communaute':'École, la communauté','ecole/reglages':'École, les réglages','ecole/partage':'École, ce que mon école voit','ecole/eleve':'École','ecole/lecon':'École, une leçon','ecole/devoirs':'École, les devoirs','ecole/lives':'École, les lives','ecole/formation':'École, le suivi de la formation','ecole/certificats':'École, mes certificats','ecole/salon':'École, un salon','ecole/amphi':'École, l’amphi','ecole/parcours':'École, mon parcours',
  communaute:'Communauté','communaute/salle-des-traders':'Communauté, la salle des traders','communaute/explorer':'Communauté, Explorer','communaute/minotor-pass':'Communauté, le Minotor Pass','communaute/classement':'Communauté, le Classement',
  'communaute/comparer':'Communauté, Comparer','communaute/profil':'Communauté, mon profil','communaute/messages':'Communauté, les messages',
  'communaute/minotor-pass/defis':'Communauté, le Minotor Pass, les tâches','communaute/minotor-pass/quetes':'Communauté, le Minotor Pass, les quêtes',
  'communaute/minotor-pass/oracle':'Communauté, le Minotor Pass, l’Oracle de Delphes','communaute/minotor-pass/codex':'Communauté, le Minotor Pass, le Codex','communaute/minotor-pass/coffres':'Communauté, le Minotor Pass, les coffres',
  'communaute/minotor-pass/agora':'Communauté, le Minotor Pass, la Néo-Agora','communaute/minotor-pass/agora/marche':'Communauté, le Minotor Pass, le marché des traders',
  'communaute/minotor-pass/agora/vendre':'Communauté, le Minotor Pass, vendre au marché','communaute/minotor-pass/agora/ventes':'Communauté, le Minotor Pass, mes ventes',
  'communaute/minotor-pass/agora/offres':'Communauté, le Minotor Pass, les offres','communaute/minotor-pass/tresor':'Communauté, le Minotor Pass, le trésor',
  'communaute/minotor-pass/carte':'Communauté, le Minotor Pass, ma carte','communaute/minotor-pass/succes':'Communauté, le Minotor Pass, les succès',
  'communaute/minotor-pass/grand-livre':'Communauté, le Minotor Pass, le Grand Livre',
  'communaute/revues':'Communauté, les revues demandées','communaute/revue':'Communauté, revue trade par trade',
  'communaute/classement/discipline':'Communauté, les ligues de discipline','communaute/classement/defis':'Communauté, les défis entre amis',
  admin:'Admin','mode-trading':'Mode Trading','ma-strategie':'Ma stratégie','mon-profil':'Mon profil'};

/* ── Lire ce qui est à l'écran ── */
function adrSlug(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'x'}
// Chaque compte : son nom lisible (jamais son identifiant interne), unique (« apex-50k », « apex-50k-2 »…).
function adrComptes(){
  var d=(typeof getUserData==='function'&&getUserData())||{},A=d.accounts||{},cle={},slug={};
  Object.keys(A).forEach(function(k){var b=adrSlug(typeof nomCompte==='function'?nomCompte(A[k]):k),s=b,i=2;while(slug[s])s=b+'-'+(i++);slug[s]=k;cle[k]=s});
  return {cle:cle,slug:slug};
}
function adrGroupes(){
  var d=(typeof getUserData==='function'&&getUserData())||{},cle={},slug={};
  try{(typeof lkListe==='function'?lkListe(d):[]).forEach(function(l){var b=adrSlug(l.nom||l.id),s=b,i=2;while(slug[s])s=b+'-'+(i++);slug[s]=l.id;cle[l.id]=s})}catch(_){}
  return {cle:cle,slug:slug};
}
// La vue affichée : celle que montre la page (au chargement, currentView dit « dashboard » alors que l'accueil est à l'écran).
function adrVueActive(){var v=document.querySelector('.view.active');return v?v.id.replace(/^view-/,''):(typeof currentView!=='undefined'?currentView:'home')}
function adrMT(){return typeof MT!=='undefined'&&!!MT.ouvert}
function adrEQ(){return typeof EQ!=='undefined'&&!!EQ.ouvert}
function adrProfil(){var o=document.getElementById('settings-overlay');return !!(o&&o.classList.contains('active'))}
function adrVue(){
  var v=adrVueActive();
  if(v==='dashboard')return ADR_PHASES[typeof phaseVue==='function'?phaseVue():'challenge']||'challenges';
  if(v==='account'){var k=typeof currentAccount!=='undefined'?currentAccount:null,c=adrComptes().cle[k];return c?'compte/'+c:null}
  if(v==='lien'){var g=typeof lkCourant!=='undefined'?adrGroupes().cle[lkCourant]:null;return g?'groupe/'+g:null}
  if(v==='stats')return typeof STM!=='undefined'&&STM.vue==='marche'?'statistiques/marche':'statistiques';
  if(v==='compta-global')return typeof CP!=='undefined'&&CP.vue==='j'?'comptabilite/journal':'comptabilite';
  if(v==='comparateur'&&typeof cpf!=='undefined'){
    if(cpf.vue==='guides')return 'guides';
    if(cpf.vue==='guide'&&cpf.guide)return 'guides/'+cpf.guide;
    return 'comparateur';
  }
  if(v==='learning'&&typeof LRN!=='undefined'){
    if(LRN.page&&LRN.page.id)return 'learning/'+(LRN.page.t==='parcours'?'parcours':'lecon')+'/'+LRN.page.id;
    return ADR_LRN[LRN.onglet]?'learning/'+ADR_LRN[LRN.onglet]:'learning';
  }
  if(v==='ecole'&&typeof ecAdr==='function')return ecAdr();
  if(v==='commu'&&typeof soc!=='undefined'){
    if(soc.onglet==='pass')return adrPass();
    // Les revues annotées (outils/communaute/revues.js) : la revue ouverte, ou les séances qui attendent une revue.
    if(typeof cmvAdr==='function'){var rv=cmvAdr();if(rv)return rv}
    // Le Classement → Discipline (ligues.js) : les ligues de la semaine, ou les défis entre amis.
    if(soc.onglet==='classement'&&typeof lgAdr==='function'){var lg=lgAdr();if(lg)return lg}
    // Le profil d'un autre trader (sphere.js, 7 novembre 2026) : #communaute/trader/<pseudo>, le lien de « Partager le profil ».
    if(typeof sphAdr==='function'){var tr=sphAdr();if(tr)return tr}
    return ADR_CM[soc.onglet]?'communaute/'+ADR_CM[soc.onglet]:'communaute';
  }
  return ADR_VUES[v]||null;
}
// Le Minotor Pass : #communaute/minotor-pass, puis son onglet (#communaute/minotor-pass/coffres) et, dans la Néo-Agora, la page du marché des traders.
function adrPass(){
  var h='communaute/minotor-pass';if(typeof PSU==='undefined')return h;
  var o=ADR_PS[PSU.onglet];if(!o)return h;
  h+='/'+o;
  if(PSU.onglet==='agora'&&typeof PSU.ag2==='string'&&ADR_PS_AG[PSU.ag2]&&(typeof PSM_ON==='undefined'||PSM_ON))h+='/'+ADR_PS_AG[PSU.ag2];
  return h;
}
// Aller à un onglet du Pass (et à une page du marché des traders) : avant d'ouvrir le Pass, ou sur place s'il est à l'écran.
function adrVersPass(s,v){
  var o=Object.keys(ADR_PS).find(function(x){return ADR_PS[x]===s[2]})||'saison';
  // les cinq onglets (7 novembre 2026) : #communaute/minotor-pass/collection, /boutique, /profil mènent à la page qu'ils ouvrent
  // (la dernière vue du groupe, sinon la première) et son adresse les remplace dans l'historique ; chaque page garde la sienne
  if(ADR_PS_GR[s[2]]&&typeof PSU!=='undefined'){var g=ADR_PS_GR[s[2]];o=(PSU.sous&&PSU.sous[g])||(typeof PS_GROUPES!=='undefined'?(PS_GROUPES.find(function(G){return G[0]===g})||[0,0,0,['saison']])[3][0]:'saison');ADR.remplacer=true}
  if(typeof PS_ONGLETS!=='undefined'&&!PS_ONGLETS.some(function(x){return x[0]===o}))o='saison';
  var ag=o==='agora'&&('ag2' in PSU)?(Object.keys(ADR_PS_AG).find(function(x){return ADR_PS_AG[x]===s[3]})||'vitrine'):null;
  if(v==='commu'&&soc.onglet==='pass'&&document.getElementById('ps')){
    if(ag!=null&&(PSU.ag2!==ag||PSU.onglet!==o)){
      if(typeof psmPage==='function')psmPage(ag);   // la page du marché (pass-marche.js) : elle ouvre la Néo-Agora
      else{PSU.ag2=ag;psOnglet(o)}
    }else if(PSU.onglet!==o)psOnglet(o);
    return;
  }
  PSU.onglet=o;if(ag!=null)PSU.ag2=ag;
  if(v==='commu'){socOnglet('pass');return}
  soc.onglet='pass';switchView('commu');
}
// L'adresse de ce qui est à l'écran : Ma stratégie, puis Mon profil, puis le Mode Trading, par-dessus la vue.
function adrCalcul(){
  if(adrEQ())return 'ma-strategie';
  if(adrProfil())return 'mon-profil';
  if(adrMT())return 'mode-trading';
  return adrVue();
}
// De vraies adresses (21 décembre 2026, « un vrai site map comme les SaaS professionnels ») : sous /app, chaque écran a son
// chemin (/app/statistiques, /app/compte/apex-50k) ; un ancien lien en # (/app#statistiques) s'ouvre puis prend son chemin.
// Ailleurs (la page ouverte hors de /app), l'adresse reste après le #.
var ADR_BASE='/app';
function adrChemin(){return location.pathname===ADR_BASE||location.pathname.indexOf(ADR_BASE+'/')===0}
function adrDiese(){return String(location.hash||'').replace(/^#\/?/,'')}
function adrLire(){
  var h=adrDiese();
  if(adrChemin()&&!h)h=location.pathname.slice(ADR_BASE.length).replace(/^\/+|\/+$/g,'');
  try{return decodeURIComponent(h)}catch(_){return h}
}
function adrEnc(h){var e=String(h).split('/').map(encodeURIComponent).join('/');return adrChemin()?ADR_BASE+'/'+e:'#'+e}
// Sous /app, un # qui reste dans la barre (un ancien lien) est à remplacer par le chemin.
function adrDieseEnTrop(){return adrChemin()&&!!adrDiese()}
function adrTitre(h){
  if(adrMT())return;  // le Mode Trading tient son propre titre (le compte à rebours d'une annonce)
  var s=h.split('/'),t=ADR_TITRES[h]||ADR_TITRES[s.slice(0,3).join('/')]||ADR_TITRES[s.slice(0,2).join('/')]||ADR_TITRES[s[0]];
  try{
    if(s[0]==='compte'){var d=getUserData(),k=adrComptes().slug[s[1]];if(k&&d.accounts[k])t=nomCompte(d.accounts[k])}
    else if(s[0]==='groupe'){var l=lkParId(adrGroupes().slug[s[1]]);if(l)t=l.nom}
    else if(s[0]==='guides'&&s[1]){var f=(cpfFirmes()||[]).find(function(x){return x.id===s[1]});if(f)t=f.nom}
    else if(s[0]==='communaute'&&s[1]==='trader'&&s[2])t='Communauté, '+decodeURIComponent(s[2]);
    else if(s[0]==='ecole'&&typeof ecTitre==='function'){var et=ecTitre(s);if(et)t=et}
    else if(s[0]==='learning'&&s[2]){var x=s[1]==='parcours'?lrnParcoursDe(s[2]):lrnLecon(s[2]);if(x&&(x.t||x.nom))t=x.t||x.nom}
  }catch(_){}
  if(t)document.title=t+' — '+ADR_MARQUE;
}

/* ── Écrire l'adresse ── */
function adrPlanifier(){if(!ADR.t)ADR.t=setTimeout(adrSuivre,0)}
function adrSuivre(){
  ADR.t=0;
  if(!ADR.pret||ADR.recule)return;
  // La visite guidée et l'onboarding montrent les vues l'une après l'autre : l'adresse ne bouge pas pendant qu'ils
  // tournent, puis se remet à l'écran sur place (sans entrée d'historique de plus).
  var de=document.documentElement;
  if(de.classList.contains('tu-actif')||de.classList.contains('ob-actif')){ADR.gele=true;ADR.retour='';return}
  var h=adrCalcul(),ret=ADR.retour,rem=ADR.remplacer||ADR.gele;ADR.retour='';ADR.remplacer=false;ADR.gele=false;
  if(h==null)return;
  adrTitre(h);
  if(adrLire()===h){if(adrDieseEnTrop())history.replaceState({adr:ADR.n},'',adrEnc(h));ADR.pile[ADR.n]=h;return}
  if(adrDieseEnTrop())rem=true;
  if(ret&&!rem&&ADR.n>0&&ADR.pile[ADR.n-1]===h){
    // Revenir à l'écran d'avant : on recule dans l'historique (le retour suivant ne rouvre pas ce qu'on vient de fermer).
    ADR.recule=true;clearTimeout(ADR.tr);ADR.tr=setTimeout(function(){ADR.recule=false;adrPlanifier()},900);
    history.back();return;
  }
  if(rem||ret==='ov'){history.replaceState({adr:ADR.n},'',adrEnc(h));ADR.pile[ADR.n]=h;return}
  ADR.n++;history.pushState({adr:ADR.n},'',adrEnc(h));ADR.pile[ADR.n]=h;ADR.pile.length=ADR.n+1;
}

/* ── Aller à une adresse ── */
function adrAller(h,o){
  o=o||{};var s=String(h||'').split('/'),r=s[0]||'';
  if(!r)return;
  ADR.aller=true;
  try{
    // Ce qui est par-dessus et que l'adresse ne demande pas se ferme (Ma stratégie peut rester sur le Mode Trading).
    if(r!=='ma-strategie'&&adrEQ())eqFermer();
    if(r!=='mon-profil'&&adrProfil()&&typeof closeSettings==='function')closeSettings();
    if(r!=='mode-trading'&&r!=='ma-strategie'&&adrMT())mtFermer();
    if(r==='mode-trading'){if(!adrMT()&&typeof mtOuvrir==='function')mtOuvrir();return}
    if(r==='ma-strategie'){if(!adrEQ()&&typeof eqOuvrir==='function')eqOuvrir();return}
    if(r==='mon-profil'){if(!adrProfil()&&typeof openSettings==='function')openSettings();return}
    if(typeof cmvAdrFermer==='function')cmvAdrFermer(h);   // la revue que l'adresse ne demande plus (revues.js)
    if(adrVue()===h)return;
    adrVers(r,s);
  }catch(e){console.error('adresses :',e)}
  finally{ADR.aller=false}
}
function adrVers(r,s){
  var v=adrVueActive(),k;
  var ph={challenges:'challenge',finances:'funded',live:'live',demo:'demo'}[r];
  if(ph){openPhase(ph);return}
  if(r==='compte'){
    var d=getUserData();k=adrComptes().slug[s[1]];
    if(!k||!d.accounts[k]){switchView('home');return}
    applyPhase(typeof jdSectionDe==='function'?jdSectionDe(d.accounts[k]):(d.accounts[k].phase||'challenge'));
    openAccountPage(k);return;
  }
  if(r==='groupe'){k=adrGroupes().slug[s[1]];if(k&&typeof lkOuvrir==='function'){lkOuvrir(k);return}switchView('home');return}
  if(r==='statistiques'){
    var m=s[1]==='marche'?'marche':'trades';
    if(typeof STM!=='undefined'){if(v==='stats'){if(typeof stmVue==='function')stmVue(m);return}STM.vue=m}
    switchView('stats');return;
  }
  if(r==='comptabilite'){
    if(s[1]==='mois'){switchView('compta-mensuel');return}
    if(typeof cpVue==='function'){cpVue(s[1]==='journal'?'j':'g');return}
    switchView('compta-global');return;
  }
  if(r==='comparateur'||r==='guides'){
    var vue=r==='comparateur'?'liste':s[1]?'guide':'guides',id=s[1]||null;
    if(vue==='guide'&&!(typeof cpfFirmes==='function'&&cpfFirmes().some(function(f){return f.id===id})))vue='guides',id=null;
    if(typeof cpf==='undefined'){switchView('comparateur');return}
    // Comme cpfAller, sans recompter la visite d'un guide (le compteur anonyme de l'admin) quand on y revient.
    cpf.vue=vue;if(id)cpf.guide=id;cpf.triPop=false;cpf.fiche='';cpf.aff=false;if(vue!=='liste')cpf.modal=false;
    if(v==='comparateur'){renderComparateur();window.scrollTo(0,0);return}
    switchView('comparateur');return;
  }
  if(r==='learning'){
    if(typeof LRN==='undefined'){switchView('learning');return}
    if(s[1]==='lecon'&&s[2]&&typeof lrnLecon==='function'&&lrnLecon(s[2])){lrnOuvrir(s[2]);return}
    if(s[1]==='parcours'&&s[2]&&typeof lrnParcoursDe==='function'&&lrnParcoursDe(s[2])){lrnParcoursOuvrir(s[2]);return}
    var o=Object.keys(ADR_LRN).find(function(x){return ADR_LRN[x]===s[1]})||'accueil';
    if(v==='learning'){
      if(LRN.page){
        // Une leçon refermée par le retour : l'onglet revient à la hauteur où on l'avait quitté.
        if(LRN.onglet!==o)LRN.onglet=o;
        var y=LRN.pos[o]||0;LRN.page=null;LRN.lq=null;if(typeof lrnObsStop==='function')lrnObsStop();lrnRendre();window.scrollTo(0,y);return;
      }
      if(LRN.onglet!==o)lrnOnglet(o,{haut:true});return;
    }
    LRN.onglet=o;switchView('learning');return;
  }
  if(r==='ecole'&&typeof ecAdrVers==='function'){ecAdrVers(s,v);return}
  if(r==='communaute'){
    var c=Object.keys(ADR_CM).find(function(x){return ADR_CM[x]===s[1]})||'fil';
    // l'ancienne adresse du Pass (#communaute/pass/…) mène au Minotor Pass, et la nouvelle la remplace dans l'historique
    if(s[1]==='pass'){c='pass';ADR.remplacer=true}
    if(typeof soc==='undefined'){switchView('commu');return}
    if(c==='pass'&&typeof PSU!=='undefined'){adrVersPass(s,v);return}
    if(typeof cmvAdrVers==='function'&&cmvAdrVers(s,v))return;   // #communaute/revues, #communaute/revue/<pid> (revues.js)
    if(c==='classement'&&typeof lgVers==='function'&&lgVers(s,v))return;
    if(typeof sphAdrVers==='function'&&sphAdrVers(s,v))return;   // #communaute/trader/<pseudo> (sphere.js)
    if(v==='commu'){if(soc.onglet!==c)socOnglet(c);return}
    soc.onglet=c;switchView('commu');return;
  }
  var vu=Object.keys(ADR_VUES).find(function(x){return ADR_VUES[x]===r});
  if(vu&&vu!=='riskday'&&vu!=='compta-mensuel'){switchView(vu);return}
  // Une adresse inconnue : on reste où l'on est (la relecture remet l'adresse de l'écran).
}

/* ── Le retour, l'avance, une adresse tapée à la main ── */
function adrSurNav(){
  var st=history.state;
  if(st&&typeof st.adr==='number')ADR.n=st.adr;
  else if(ADR.pret){ADR.n++;history.replaceState({adr:ADR.n},'',location.href)}  // une adresse tapée : une entrée nouvelle
  var h=adrLire();
  ADR.recule=false;clearTimeout(ADR.tr);
  if(!ADR.pret)return;  // avant la connexion, l'adresse attend la fin d'enterApp
  if(h===ADR.vu&&adrCalcul()===h){ADR.pile[ADR.n]=h;return}
  ADR.vu=h;
  if(h)adrAller(h);
  ADR.pile[ADR.n]=h;
  ADR.remplacer=true;adrPlanifier();
}
window.addEventListener('popstate',adrSurNav);
window.addEventListener('hashchange',function(){if(adrLire()!==ADR.pile[ADR.n])adrSurNav()});

/* ── Après la connexion : l'adresse du lien (ou du rechargement) s'ouvre ── */
function adrDemarrer(){
  if(window.amoBloque)return;
  var lo=document.getElementById('login-overlay');if(lo&&lo.style.display!=='none')return;
  var st=history.state;ADR.n=st&&typeof st.adr==='number'?st.adr:0;
  if(!st||typeof st.adr!=='number')history.replaceState({adr:ADR.n},'',location.href);
  ADR.pret=true;
  var h=adrLire();ADR.vu=h;
  // Un compte neuf passe d'abord par l'onboarding : l'adresse attend qu'il ait fini (puis suit l'écran).
  if(h&&!document.documentElement.classList.contains('ob-actif'))adrAller(h,{initial:true});
  ADR.remplacer=true;adrPlanifier();
}

/* ── Les fonctions de navigation, enveloppées (en tout dernier) ── */
(function(){
  function env(nom,retour){
    var f=window[nom];if(typeof f!=='function'||f._adr)return;
    var w=function(){
      if(retour&&!ADR.aller)ADR.retour=retour;
      var r=f.apply(this,arguments);
      if(r&&typeof r.then==='function')r.then(adrPlanifier,adrPlanifier);else adrPlanifier();
      return r;
    };
    w._adr=1;window[nom]=w;
  }
  ['switchView','applyPhase','openAccountPage','lkOuvrir','socOnglet','renderCommu','lrnOnglet','lrnOuvrir','lrnParcoursOuvrir','lrnRendre',
   'cpVue','cpfAller','renderComparateur','stmVue','mtOuvrir','eqOuvrir','openSettings','psOnglet','psmPage','cmvOuvrir','lgVoir','ecOnglet','ecEleve','ecLecon','ecRole','ecDemoOuvrir','ecCours','ecSalon'].forEach(function(n){env(n)});
  // Revenir : une fiche, un groupe, une leçon, la Communauté en plein écran (vers l'écran d'avant) ; ce qui se ferme par-dessus.
  ['closeAccountPage','lkFermer','lrnFermerPage','cmxQuitter','ecFermerEleve','ecFermerLecon','ecQuitterDemo','ecFermerCours'].forEach(function(n){env(n,'vue')});
  ['mtFermer','eqFermer','closeSettings','cmGFermer'].forEach(function(n){env(n,'ov')});
  var oE=window.enterApp;
  if(typeof oE==='function'&&!oE._adr){
    var wE=async function(){var r=await oE.apply(this,arguments);try{adrDemarrer()}catch(e){console.error('adresses :',e)}return r};
    wE._adr=1;window.enterApp=wE;
  }
})();
