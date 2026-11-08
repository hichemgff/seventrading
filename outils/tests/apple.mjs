// Le style Apple (choix de l'utilisateur, 13 octobre 2026) — ce qui n'y est pas encore, vue par vue :
//   « le vert n'est pas une couleur d'accent ! le vert doit être représenté que pour du gain ou positif » ; « la matière
//   certificat, à laisser que pour les cards challenge certificat, ça fait trop sinon » ; « je veux pas de transparent sur les
//   bougies ou barres de progression » ; les ronds à crans, les frises, les cartes à liseré « pas au style d'Apple ».
//   node apple.mjs [largeur hauteur] [seul=vue,vue] [detail] [cat=accent,certificat,liseré,crans,translucide,filigrane,icone]
// Catégories (un élément peut en avoir plusieurs) :
//   accent      du vert (ou du rouge) qui n'est ni un gain ni une perte : bordure, anneau, lueur, point d'état, icône, fond
//               d'une pastille, d'une case ou d'une carte, texte sans chiffre ;
//   certificat  la matière certificat (lueur verte / rouge dans un coin) hors des cartes certificat (.a2-ce, #vc-ov) ;
//   liseré      un trait coloré sur le bord d'une carte (pseudo-élément ou bordure d'un seul côté) ;
//   crans       un anneau à crans (une vingtaine de traits ou plus dans un même svg, ou des éléments « cran ») ;
//   translucide une marque de graphique, une barre ou une piste colorée translucide, en pointillés ou hachurée ;
//   filigrane   un grand texte décoratif posé dans une carte (mot géant, numéro en filigrane) — sauf le mot géant du pupitre
//               (…-s-mot : le seul que permet CLAUDE.md), qui n'est relevé que s'il y en a un second dans la vue ;
//   icone       une icône dessinée au trait qui n'est pas passée aux symboles façon SF Symbols.
// Sans rien à signaler : « OK ». Le détail va dans shots/apple.json.
import fs from 'fs';
import {ouvrir,empireGros} from './base.mjs';
import {communaute,marcheSimule} from './sfmock.mjs';
import {fabSerie,fabHeures} from './marchefab.mjs';
const A=process.argv.slice(2), W=+(A.find(x=>/^\d+$/.test(x))||1440), H=+(A.filter(x=>/^\d+$/.test(x))[1]||900);
const DETAIL=A.includes('detail');
const SEUL=(A.find(x=>x.startsWith('seul='))||'').slice(5).split(',').filter(Boolean);
const CATS=(A.find(x=>x.startsWith('cat='))||'').slice(4).split(',').filter(Boolean);
const {p,errs,fin}=await ouvrir(+(process.env.JD_PORT||0)+8710+W%41,W,H,false);
await marcheSimule(p);await empireGros(p);
// « Le marché » des Statistiques : les séances fabriquées de marchefab.mjs (api/serie ?h=1 et ?hh=1)
await p.route(/\/api\/serie\?.*\bh{1,2}=1/,r=>{const u=new URL(r.request().url()),s=u.searchParams.get('s'),d=u.searchParams.get('hh')==='1'?fabHeures(s):fabSerie(s);
  return d?r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(d)}):r.fulfill({status:404,contentType:'application/json',body:'{}'})});await communaute(p,{dm:true});
// Le cockpit Swing (outils/swing/) : seulement avec seul=swing — ses relevés réels et son trader de démonstration (swdemo.mjs).
const SWING=SEUL.some(s=>s.startsWith('swing'));
if(SWING){const D=await import('./swdemo.mjs');await p.clock.setFixedTime(new Date(D.SW_HEURE));await D.swRoutes(p);await p.evaluate(D.SW_DONNEES)}
await p.evaluate(()=>{currentUser=Object.assign(currentUser||{},{uid:'moi',email:'eyniss.bouzned@gmail.com'})});
const F="try{closeModal()}catch(e){};['closeChartModal','cpaFermer','dscCfgFermer','objCfgFermer','mtFermer','eqFermer','fermerRituel','vcFermer','cpbFermer','cpjFermer','dicoFicheFermer','kalPanneauFermer','cmrFermer'].forEach(f=>{try{window[f]&&window[f](true)}catch(e){}});"
  +"document.querySelectorAll('#dsc-cfg,#obj-cfg,.cpa-ov,#vc-ov').forEach(e=>e.remove());document.querySelectorAll('.modal-overlay.active,.settings-overlay.active').forEach(m=>m.classList.remove('active'));";
const etats=[
 ['accueil',"switchView('home')"],
 // La Communauté sur l'accueil (outils/accueil/communaute.*) : remplie par la cloche, une salle de marché ouverte sur sa ligne.
 ['accueil communauté',"switchView('home');(async()=>{if(typeof notifLire==='function')await notifLire();var A=NTF_AG.evts,T=NTF_AG.t;NTF_AG.evts=[{id:'acmx',titre:'CPI m/m',pays:'USD',ts:Date.now()+20*60e3,impact:'High',prevu:'0.3%',prec:'0.2%'}];NTF_AG.t=Date.now();ACM.sig={};acmMaj();NTF_AG.evts=A;NTF_AG.t=T;SL.meta={};var e=document.getElementById('acm');if(e)e.scrollIntoView({block:'start'})})()"],
 ['challenges',"switchView('dashboard');openPhase('challenge')"],['challenges liste',"switchView('dashboard');openPhase('challenge');accVue('vue','liste')"],
 ['financés',"switchView('dashboard');accVue('vue','cartes');openPhase('funded')"],['live',"switchView('dashboard');openPhase('live')"],
 ['fiche challenge',"openPhase('challenge');openAccountPage(Object.keys(getUserData().accounts).find(k=>getUserData().accounts[k].challenge&&!getUserData().accounts[k].challenge.state)||Object.keys(getUserData().accounts)[0])"],
 ['fiche financée',"openPhase('funded');var D=getUserData().accounts,k=Object.keys(D).find(k=>D[k].funded&&(D[k].funded.days||[]).length);openAccountPage(k)"],
 ['fiche financée dépliée',"openPhase('funded');var D=getUserData().accounts,k=Object.keys(D).find(k=>D[k].funded&&(D[k].funded.days||[]).length);openAccountPage(k);cpdCompteBasculer(true);cpdAnaChoisir('cal');var b=document.querySelector('#acc-dd .cpd-prb');b&&b.getAttribute('aria-expanded')!=='true'&&b.click()"],
 ['fiche challenge dépliée',"openPhase('challenge');openAccountPage(Object.keys(getUserData().accounts).find(k=>getUserData().accounts[k].challenge&&!getUserData().accounts[k].challenge.state)||Object.keys(getUserData().accounts)[0]);cpdCompteBasculer(true);cpdAnaChoisir('trades')"],
 ['agrandir la courbe',"openPhase('challenge');var D=getUserData().accounts,k=Object.keys(D).find(k=>D[k].challenge&&(D[k].challenge.days||[]).length>2);k&&openChartModal(k)"],
 ['séance ouverte',"var d=document.querySelector('#modal-days .day-card .dc-sum');d&&d.click()"],
 ['groupe linké',"var L=(getUserData().liens||[]);L.length&&lkOuvrir(L[0].id)"],
 ['objectifs',"switchView('goals')"],['obj cfg',"switchView('goals');objCfgOuvrir({})"],
 ['dictionnaire',"switchView('dico')"],
 ['learning',"switchView('learning');lrnOnglet('accueil')"],['learning bibliothèque',"switchView('learning');LRN.ray='tous';LRN.niv=0;lrnOnglet('biblio')"],
 ['learning entraînement',"switchView('learning');lrnOnglet('ent');lrnQzAction('lancer')"],['learning leçon',"lrnOuvrir('pf-drawdown')"],
 ['learning schémas',"lrnOuvrir('lm-niveaux')"],['learning stratégie',"lrnOuvrir('st-silver')"],['learning annonce',"lrnOuvrir('ann-cpi')"],
 ['learning parcours',"lrnParcoursOuvrir('debuter')"],
 ['compta',"switchView('compta-global')"],['compta journal',"switchView('compta-global');cpVue('j')"],['compta payouts',"switchView('compta-global');cpVue('j');cpOnglet('g','pay')"],['compta feuille',"switchView('compta-global');cpVue('j');var r=document.querySelector('#cp-j-g .cpj-r');r&&cpjOuvrir(r.dataset.t,r.dataset.id)"],['mois',"switchView('compta-mensuel')"],['ajout',"switchView('compta-global');cpaOuvrir('saisie','expense')"],
 ['stats',"switchView('stats')"],['stats rangs',"document.querySelectorAll('#st2 .st2-repli').forEach(function(a){st2RangOuvrir(a.id)})"],['stats argent',"st2Per('tout');st2Aller('st2-argent')"],['stats marché',"switchView('stats');stmVue('marche');'jours ampl gaps heures suites records comparer mois-sem nature-clv nature-rend nature-lend nature-ser nature-ans comparer-co'.split(' ').forEach(function(k){STM.ouv[k]=1});stmRendre({garder:true})"],['stats marché or',"stmChoisir('gc')"],['stats marché comparer',"stmAller('comparer');stmComparerCharger()"],['stats marché fin',"STM.ouv={};stmSauver();stmVue('trades')"],['cycles',"switchView('sim')"],['coffre',"switchView('payout')"],
 ['discipline',"switchView('risk')"],['disc cfg',"switchView('risk');dscCfgOuvrir()"],
 ['calendrier',"switchView('calendar')"],['calendrier jour',"switchView('calendar');var c=document.querySelector('#kal [data-iso].a, #kal [data-iso]');c&&kalPanneau(c.dataset.iso)"],
 ['empire',"switchView('empire')"],
 ['commu fil',"switchView('commu');socOnglet('fil')"],['commu profil',"switchView('commu');sfProfil(sfMoi())"],
 ['commu explorer',"switchView('commu');socOnglet('explorer')"],['commu classement',"switchView('commu');socOnglet('classement')"],['commu comparer',"switchView('commu');socOnglet('comparer')"],
 // la Communauté en plein écran (outils/communaute/plein.*, messages.*, marche.*) : les messages, une conversation, l'activité,
 // la recherche, la carte d'un $cashtag (le rail du marché est dans « commu fil »)
 ['commu messages',"switchView('commu');cmmOuvrir()"],['commu conversation',"switchView('commu');cmmOuvrir();cmmChoisir('moi_u2')"],
 ['commu activité',"switchView('commu');socOnglet('fil');cmxPanneau('act')"],['commu recherche',"switchView('commu');socOnglet('fil');cmxPanneau('rech')"],
 ['commu cashtag',"switchView('commu');cmxPanneau('');cmkCash('NQ')"],
 // les Replays (outils/communaute/replays.*) : le lecteur ouvert sur trois séances publiées avec leur graphique ; un sondage
 // (outils/communaute/vivant.*) : la publication et le compositeur
 ['commu replays',"var auj=todayISO(),now=Date.now();function T(i){var f=function(x){return String(x).padStart(2,'0')},h=9+Math.floor(i/4),m=(i%4)*14+3,e=21380+i*3,s=e+(i%3?6:-4);return [f(h)+':'+f(m)+':00',f(h)+':'+f(m+8)+':00',e,s,'L',1,(s-e)*2,480].join('|')}for(var k=0;k<3;k++){var t=[];for(var i=0;i<5+k;i++)t.push(T(i+k));var net=t.reduce(function(a,x){return a+Number(x.split('|')[6])},0);__db['posts/zrl'+k]={uid:['u3','u4','u5'][k],pseudo:['SniperNQ','LeaScalp','Marco.ES'][k],texte:'Séance du matin, propre.',img:false,cree:now-(k*40+10)*6e4,votes:{},nCom:0,cat:'seance',g:{iso:auj,k:'K'+k,cpt:'Apex 50K',f:'Apex',sym:'MNQ',tz:'P',n:t.length,net:net,v:0,t:t}}}soc.posts=null;switchView('commu');soc.onglet='fil';sf.sec='tout';renderCommu();setTimeout(function(){var b=document.querySelector('#soc-host .cmr-t');b&&b.click()},900)"],
 ['commu sondage',"try{cmrFermer(true)}catch(e){};__db['posts/zsd']={uid:'u4',pseudo:'LeaScalp',texte:'Votre biais pour demain ?',img:false,cree:Date.now()-40*6e4,votes:{u2:{p:0},u3:{p:1},u5:{p:2}},nCom:0,cat:'micro',sd:{q:'Le NQ demain ?',o:['Hausse','Baisse','Range'],fin:Date.now()+20*36e5}};soc.posts=null;switchView('commu');soc.onglet='fil';sf.sec='analyses';renderCommu();setTimeout(function(){var e=document.getElementById('sf-p-zsd');e&&e.scrollIntoView({block:'center'})},900)"],
 ['commu sondage compo',"cmJoindre('sondage');setTimeout(function(){var e=document.querySelector('.cms-ed');e&&e.scrollIntoView({block:'center'})},300)"],
 // le Minotor Pass (outils/communaute/pass*.js, ses cinq onglets depuis le 7 novembre 2026) : chaque onglet ouvert
 ['commu pass saison',"switchView('commu');psOuvrir('saison')"],['commu pass défis',"switchView('commu');psOuvrir('defis')"],
 ['commu pass quêtes',"switchView('commu');psOuvrir('quetes')"],['commu pass collection',"switchView('commu');psOuvrir('codex')"],
 ['commu pass boutique',"switchView('commu');psOuvrir('coffres')"],['commu pass profil',"switchView('commu');psOuvrir('succes')"],
 ['comparateur',"switchView('comparateur');cpfAller('liste')"],
 ['guides',"switchView('comparateur');cpf.modal=false;cpf.sel=[];cpfAller('guides')"],['guide',"switchView('comparateur');cpfAller('guide','apex')"],
 ['assistant',"addAccount()"],['mode trading',"mtOuvrir()"],['équation',"ouvrirRituel()"],
 // l'équation au-delà de sa stratégie : la page, la fiche d'un voyant (lu, et ta forme), le chemin
 ['équation page',"var d=getUserData();d.eqProfil=d.eqProfil||eqProfilDefaut(d);ouvrirRituel();"],['équation fiche',"var d=getUserData();d.eqProfil=d.eqProfil||eqProfilDefaut(d);ouvrirRituel();eqVoir('amplitude')"],['équation forme',"var d=getUserData();d.eqProfil=d.eqProfil||eqProfilDefaut(d);ouvrirRituel();eqVoir('forme')"],['équation chemin',"var d=getUserData();d.eqProfil=d.eqProfil||eqProfilDefaut(d);ouvrirRituel();eqMode('pas');eqPasAller(1)"],['équation fin',"var d=getUserData();d.eqProfil=d.eqProfil||eqProfilDefaut(d);ouvrirRituel();eqMode('pas');eqPasAller(eqCheminEtapes().length)"],['équation avis',"var d=getUserData();d.eqProfil=d.eqProfil||eqProfilDefaut(d);ouvrirRituel();eqNivChoisir('forme',2);eqNotes(EQ.f).forEach(function(id,i){eqNiv(id,i%3)});var s=document.getElementById('eq-avis-s');s&&s.scrollIntoView({block:'start'})"],['profil',"openSettings()"],
 // l'admin, au style d'Apple depuis le 15 octobre 2026 (choix de l'utilisateur : « le même design que le reste du site »)
 ['admin',"switchView('admin');cpfAdmOnglet('pilotage')"],['admin membres',"switchView('admin');cpfAdmOnglet('comptes')"],['admin usage',"switchView('admin');cpfAdmOnglet('usage')"],
 ['admin prop firms',"switchView('admin');cpfAdmOnglet('pf')"],['admin communauté',"switchView('admin');cpfAdmOnglet('com')"],
 ['admin comparateur',"switchView('admin');cpfAdmOnglet('firmes')"]];
if(SWING)etats.push(['swing',"jdModeChoisir('swing',{sans:1});switchView('home')"],['swing feuille',"swPosOuvrir('p1')"],['swing stress',"try{swfFermer(true)}catch(e){};SW.ui.sc=-9.86;swBloc('sw-stress')"],
  // les comptes en mode Swing (outils/swing/sw-comptes.js, sw-fiche.js) : Mes comptes, la fiche d'un challenge et d'un financé, le choix des comptes
  ['swing comptes',"try{swfFermer(true)}catch(e){};jdModeChoisir('swing',{sans:1});openPhase('challenge')"],
  ['swing fiche',"try{swfFermer(true)}catch(e){};jdModeChoisir('swing',{sans:1});openPhase('challenge');openAccountPage('APX-1-C')"],
  ['swing financé',"try{swfFermer(true)}catch(e){};jdModeChoisir('swing',{sans:1});openPhase('funded');openAccountPage('TPT-1-F')"],
  ['swing choix',"try{swfFermer(true)}catch(e){};jdModeChoisir('swing',{sans:1});openPhase('challenge');swcChoixOuvrir()"]);
// l'argent en mode Swing (outils/swing/sw-argent.js) : la comptabilité filtrée, la feuille et son mode, le bilan, le coffre — sur
// le trader plus riche de swdemo2.mjs (sa comptabilité : des lignes des deux modes et une sans mode)
if(SWING){const SWP="if(!getUserData().accounts['TRD-1-F'])"+(await import('./swdemo2.mjs')).SW_PLUS+";try{swfFermer(true)}catch(e){};jdModeChoisir('swing',{sans:1});";
  etats.push(['swing compta',SWP+"switchView('compta-global')"],['swing compta mois',SWP+"switchView('compta-mensuel')"],['swing compta journal',SWP+"switchView('compta-global');cpVue('j')"],
    ['swing compta feuille',SWP+"switchView('compta-global');cpVue('j');cpjOuvrir('exp','x9')"],['swing compta sans mode',SWP+"switchView('compta-global');swaSansVoir()"],
    ['swing bilan',SWP+"switchView('compta-global');cpbOuvrir()"],['swing coffre',SWP+"switchView('payout')"])}
// la Communauté en mode Swing (outils/swing/sw-commu.js) : la section Positions (une position, un repartage), le compositeur, la grande vue
if(SWING)etats.push(['swing commu',"try{swfFermer(true)}catch(e){};jdModeChoisir('swing',{sans:1});__db['posts/zsp']={uid:'u3',pseudo:'SniperNQ',texte:'Mon short sur le S&P.',img:false,cree:Date.now()-50*6e4,votes:{},nCom:0,cat:'position',sp:{sym:'MES',nom:'Micro S&P 500',sens:'short',qty:2,de:'2026-09-02',hDe:'16:20',iso:'2026-09-08',h:'17:30',e:7700,s:7580,st:7760,c:[7580],R:2,net:1192,n:6,we:1,m:'cible',th:'Divergence baissière sur le daily.'}};__db['posts/zsr']={uid:'u2',pseudo:'Eyniss',texte:'Belle gestion.',img:false,cree:Date.now()-60*6e4,votes:{},nCom:0,cat:'position',rp:{pid:'zsp',uid:'u3',pseudo:'SniperNQ',cat:'position'}};soc.posts=null;switchView('commu');soc.onglet='fil';sf.sec='positions';renderCommu()"],
  ['swing commu compo',"var b=document.querySelector('.cm-rac [onclick^=\"swmRacPosition\"]');b&&b.click()"],['swing commu grand',"swmOuvrir('zsp')"]);
// le calendrier et les objectifs en mode Swing (outils/swing/sw-kal.js, sw-obj.js) : le mois, le panneau du jour, l'année ; une
// semaine d'objectifs du swing et « Configurer »
const SWO_G="var d=getUserData(),l=mondayOf(parisNow()),m=todayISO().slice(0,7),G=function(i,pe,s,di,t){return {id:i,period:pe,periodKey:pe==='week'?l:m,label:'',source:s,firm:'',size:0,dir:di,target:t,current:0,log:{},mode:'swing'}};"
  +"d.goals=(d.goals||[]).filter(function(g){return g.mode!=='swing'}).concat([G('a1','week','sw-gain','up',800),G('a2','week','sw-stop','up',100),G('a3','week','sw-simul','down',2),G('a7','week','sw-we','down',1),G('a4','month','sw-r','up',3),G('a5','month','sw-reussite','up',60),G('a6','month','sw-risque','down',20)]);";
if(SWING)etats.push(['swing calendrier',"try{swfFermer(true)}catch(e){};jdModeChoisir('swing',{sans:1});KAL.vue='mois';calMonth=null;switchView('calendar')"],
  ['swing jour',"try{swfFermer(true)}catch(e){};jdModeChoisir('swing',{sans:1});KAL.vue='mois';calMonth=null;switchView('calendar');kalPanneau(todayISO())"],
  ['swing année',"try{swfFermer(true)}catch(e){};try{kalFermer()}catch(e){};jdModeChoisir('swing',{sans:1});calMonth=null;switchView('calendar');kalVue('annee')"],
  ['swing objectifs',"try{swfFermer(true)}catch(e){};try{kalFermer()}catch(e){};jdModeChoisir('swing',{sans:1});KAL.vue='mois';"+SWO_G+"OBJ.per='week';selWeek=null;switchView('goals')"],
  ['swing objectifs cfg',"try{swfFermer(true)}catch(e){};jdModeChoisir('swing',{sans:1});"+SWO_G+"OBJ.per='week';switchView('goals');objCfgOuvrir({ong:'biblio'})"]);
// les statistiques en mode Swing (outils/swing/sw-stats.js) : la page, ses cinq rubriques, la liste des comptes
const SWS_V=";document.querySelectorAll('#sws .st2-pl.st2-rv').forEach(function(x){swsVoir(x)})";
if(SWING)etats.push(['swing stats',"try{swfFermer(true)}catch(e){};jdModeChoisir('swing',{sans:1});switchView('stats');swsPer('tout')"+SWS_V],
  ['swing stats edge',"swsOnglet('edge',{})"+SWS_V],['swing stats tenue',"swsOnglet('tenue',{})"+SWS_V],['swing stats exécution',"swsOnglet('exec',{})"+SWS_V],
  ['swing stats comptes',"swsOnglet('comptes',{})"+SWS_V],['swing stats filtre',"swsPopOuvrir(document.getElementById('sws-cf'))"]);
// le Mode Trading en mode Swing (outils/swing/sw-trading.js) : la salle, ses positions, son briefing
if(SWING)etats.push(['swing trading',"try{swfFermer(true)}catch(e){};jdModeChoisir('swing',{sans:1});switchView('home');mtOuvrir()"]);
// la Discipline (la semaine, ses règles du swing, ce que Minotor vérifie) et l'Empire en mode Swing (outils/swing/sw-disc.js, sw-empire.js)
if(SWING)etats.push(['swing discipline',"try{swfFermer(true)}catch(e){};var R=getUserData().risk;if(!R.regles.some(r=>r.id==='t-0'))['Stop posé à l’entrée','Plan écrit avant d’entrer','Risque par position limité','Revue du week-end faite'].forEach((l,i)=>R.regles.push({id:'t-'+i,label:l,desc:'',accounts:[],jours:[],mode:'swing'}));jdModeChoisir('swing',{sans:1});switchView('risk')"],
  ['swing empire',"try{swfFermer(true)}catch(e){};jdModeChoisir('swing',{sans:1});switchView('empire')"]);
const tout={}, total={};
// le comparateur et Cycles en mode Swing (outils/swing/sw-firmes.js) : les offres, la liste, la fiche, la comparaison, le guide, Cycles
if(SWING)etats.push(['swing comparateur',"try{swfFermer(true)}catch(e){};try{cpxFermer()}catch(e){};jdModeChoisir('swing',{sans:1});cpf.modal=false;cpf.sel=[];switchView('comparateur');cpfAller('liste')"],
  ['swing comparateur liste',"cpf.vueL='liste';renderComparateur()"],
  ['swing comparateur fiche',"cpf.vueL='cartes';renderComparateur();var e=document.querySelector('#cpf-host .cpx-c-in');e&&e.click()"],
  ['swing comparateur face',"try{cpxFermer()}catch(e){};var T=cpfOffres('eval'),id=function(f,q){return T.find(function(o){return o.f.id===f&&o.p.id===q&&o.l.t===50000}).id};cpf.sel=[id('phidias','premium'),id('daytraders','eod'),id('e8-markets','one-6')];cpfModal(true)"],
  ['swing comparateur guide',"cpf.sel=[];cpfModal(false);cpfAller('guide','e8-markets')"],
  ['swing cycles',"try{swfFermer(true)}catch(e){};jdModeChoisir('swing',{sans:1});switchView('sim')"]);
// Les comptes démo (outils/demo/) : seulement avec seul=demo — le trader de démonstration du Swing (swdemo.mjs, swdemo2.mjs) et ses
// cinq comptes démo (demodemo.mjs) ; la section Démo, sa fiche, l'assistant, puis chaque page en vue « Démo » (le sélecteur).
const DEMO=SEUL.some(s=>s.startsWith('demo'));
if(DEMO){const D=await import('./swdemo.mjs');if(!SWING){await p.clock.setFixedTime(new Date(D.SW_HEURE));await D.swRoutes(p);await p.evaluate(D.SW_DONNEES)}
  await p.evaluate((await import('./swdemo2.mjs')).SW_PLUS);await p.evaluate((await import('./demodemo.mjs')).DM_PLUS)}
const DMS="try{swfFermer(true)}catch(e){};try{jdModeChoisir('scalping',{sans:1})}catch(e){};";
const DMW=(pg,v)=>"try{jdMondeChoisir('"+pg+"','"+v+"',{sansFocus:1})}catch(e){};";
if(DEMO)etats.push(['demo comptes',DMS+"switchView('dashboard');accVue('vue','cartes');openPhase('demo')"],['demo comptes liste',DMS+"switchView('dashboard');openPhase('demo');accVue('vue','liste')"],
  ['demo fiche',DMS+"accVue('vue','cartes');openPhase('demo');openAccountPage('APX-9-C')"],['demo fiche validée',DMS+"openPhase('demo');openAccountPage('TOP-9-C')"],
  ['demo fiche libre',DMS+"openPhase('demo');openAccountPage('SIM-1-C')"],['demo assistant',DMS+"switchView('dashboard');openPhase('demo');addAccount();wcfChoisir('f','apex');wcfChoisir('p','eod');wcfChoisir('t',50000)"],
  ['demo statistiques',DMS+"closeSizePicker();"+DMW('stats','demo')+"switchView('stats')"],['demo calendrier',DMS+DMW('kal','demo')+"KAL.vue='mois';calMonth=null;switchView('calendar')"],
  ['demo objectifs',DMS+DMW('obj','demo')+"switchView('goals')"],['demo accueil',DMS+DMW('accueil','demo')+"switchView('home')"],
  ['demo swing comptes',"try{swfFermer(true)}catch(e){};jdModeChoisir('swing',{sans:1});switchView('dashboard');openPhase('demo')"],
  ['demo swing accueil',"jdModeChoisir('swing',{sans:1});"+DMW('accueil','demo')+"switchView('home')"],
  ['demo swing statistiques',"jdModeChoisir('swing',{sans:1});"+DMW('stats','demo')+"switchView('stats')"],
  ['demo swing calendrier',"jdModeChoisir('swing',{sans:1});"+DMW('kal','demo')+"KAL.vue='mois';calMonth=null;switchView('calendar')"],
  ['demo swing objectifs',"jdModeChoisir('swing',{sans:1});"+DMW('obj','demo')+"switchView('goals')"],
  ['demo fin',"jdModeChoisir('scalping',{sans:1});"+DMW('stats','reel')+DMW('kal','reel')+DMW('obj','reel')+DMW('accueil','reel')+"switchView('home')"]);
// la visite guidée en mode Swing (outils/swing/sw-tour.js) et ses scènes : en dernier, la visite reste ouverte d'un état à l'autre
if(SWING)etats.push(['swing visite',"try{swfFermer(true)}catch(e){};jdModeChoisir('swing',{sans:1});switchView('home');tuOuvrir({reprendre:false});tuAller(1,1)"],
  ['swing visite plan',"tuAller(4,1)"],['swing visite positions',"tuAller(5,1)"],['swing visite stress',"tuAller(6,1)"],['swing visite comptes',"tuAller(9,1)"],
  ['swing visite stats',"tuAller(11,1)"],['swing visite fin',"tuAller(16,1)"]);
for(const [nom,js] of etats){
  if(SEUL.length&&!SEUL.some(s=>nom.startsWith(s)))continue;
  if(!nom.startsWith('séance'))await p.evaluate(F);
  try{await p.evaluate(js)}catch(e){console.log('!',nom,e.message.slice(0,80));continue}
  await p.waitForTimeout(1500);
  await p.evaluate(()=>{document.querySelectorAll('.cpx-rv,.cpt-rv,.jd-rv,.cpd,.emp-pl,.dc2-c,.st2-pl,.obj-pl,.dsc-rv,.vt-rv').forEach(e=>e.classList.add('vu','fini'));document.querySelectorAll('.stm-rv').forEach(e=>e.classList.add('vu','fini'));
    document.getAnimations().forEach(a=>{try{if(a.effect&&a.effect.getComputedTiming().endTime!==Infinity)a.finish()}catch(e){}})});
  await p.waitForTimeout(250);
  const premiere=!tout.__vu;tout.__vu=1;
  const r=await p.evaluate((premiere)=>{
    const hsl=(r,g,b)=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;if(!d)return {h:0,s:0,l};
      const s=d/(1-Math.abs(2*l-1));let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360;return {h,s,l}};
    // v = vert, r = rouge, c = une autre couleur saturée (or, orange, bleu, violet…)
    const ton=(r,g,b)=>{const c=hsl(r,g,b);if(c.s<.25||c.l<.12||c.l>.93)return '';if(c.h>=95&&c.h<=170)return 'v';if((c.h>=345||c.h<=14)&&c.s>.4&&c.l>.2&&c.l<.85)return 'r';return c.s>=.35?'c':''};
    const coul=t=>[...(t||'').matchAll(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)|color\(srgb\s+([-\d.e]+)\s+([-\d.e]+)\s+([-\d.e]+)(?:\s*\/\s*([\d.e-]+))?\)/g)].map(m=>{
      const s=m[1]!=null, r=s?+m[1]:+m[5]*255, g=s?+m[2]:+m[6]*255, b=s?+m[3]:+m[7]*255, a=s?(m[4]==null?1:+m[4]):(m[8]==null?1:+m[8]);
      return {t:ton(r,g,b),a,r,g,b}});
    const prem=t=>coul(t)[0];
    const exclu='#boot-overlay,#login-overlay,#md,.mapx-scene,#view-before30,#cpb-print,.cpb-doc,.jd-cal,.jd-av,.cm-av,.sf-av,.adm2-av,.pf-av,.v2-av,img,.jd-flogo,'
      +(premiere?'':'.v2-tick,')+'.a2-ce,#vc-ov,.vt-cf,.vt-cf2,.tradingview-widget-container,canvas,.tv-lightweight-charts,.cpt-md,.acc-boss,.jdk,.v2-aide,#jd-seal,.hud-logo,.au-mot,.hud-subtitle,.vdo-lg,.vdo iframe';
    // les interrupteurs d'iOS (verts quand ils sont activés), la pastille rouge de la cloche (le badge d'Apple, choix de l'utilisateur)
    // et la coche verte d'une règle tenue (le rond plein des Rappels : la Discipline, les conditions d'un payout remplies)
    // et la capsule teintée de rouge d'Apple pour détruire (supprimer, cramer)
    // et le feu tricolore de l'équation du risque, ses niveaux (pour toi, à surveiller, contre toi) : leur rouge, leur ambre et leur
    // vert disent un état, choix de l'utilisateur (CLAUDE.md, « L'équation du risque »)
    // et la preuve d'une règle de la Discipline lue sur tes trades (.dsv-p, .dbf-p du débrief : son symbole vert « tenue », rouge « pas tenue »)
    // et l'anneau « En direct » de la Communauté (sa pastille, son badge : le rouge des badges d'Apple, comme la cloche)
    // et les badges de la Communauté en plein écran (l'activité, les messages non lus, le point d'une conversation non lue,
    // les récompenses du Pass à réclamer)
    const CTRL='.pf-sw,.cpa-int,.ob-sw,.cm-sw-t,.cc-sw,.cpf-sw,.cpf-tgl,input[type=checkbox],.dsc-ck,.cpd-co-i,.adm-todo-ok>span,.jd-sw,.rv-sw,.hud-notif-n,.cml-live,.cml-pastille,.cml-badge,'
      +'.cmx-n,.cmm-pt,.cmm-nav-n,.cmm-seg-n,.ps-chip-p,.ps-tab-n,.lg-pastille,'
      +'.sw-vo-e,.sw-feu3,.sw-sw,.eq-vo-e,.eq-fr-n>i,.eq-feu3,.eq-sa,.eq-cj-f,.eq-s3>i,.eq-etat>i,.eq-lv,.eq-ch-prog,.eq-ch-g,.eq-nv-f,.eq-cp-d,.eq-chn-s,.eq-fe-l,.eq-avv-bar,.eq-avv-nb,.eq-avv-e,.eq-avv-sq,.eq-avv-cr,.eq-avv-f,.eq-avv-gr>h4,.eq-avv-stop,.eq-avv-ch.fo,.eq-jq-e,.eq-jq-gt>i,.eq-vos-leg i,.eq-gd-feux i,.eq-dc-e,.eq-sw-t,'
      +'.dsv-p,.dbf-p,.settings-btn-danger,.settings-btn.cpf-danger,.blown-btn,.jda-ok.rouge,.adm-b.ko,.adm-card-del,.cy2-b2.danger,.cpj-sup,.amo-rouge';
    const HOTES=['sw','sw-f','acc2','kal','kal-p','cp-g','cp-m','st2','vt-host','obj','obj-cfg','dsc','dsc-cfg','lrn','dc2-fiche','emp','cm','soc-profil','view-comparateur','mt','eq','account-page-host','view-lien','view-dashboard','view-home','view-sim','settings-modal','wizard-modal','chart-modal','adm-plus','admin-host','cpf-adm'];
    const hote=e=>{let a=e;while(a&&a!==document.body){if(a.id&&HOTES.includes(a.id))return '#'+a.id;a=a.parentElement}return ''};
    const nomDe=e=>{const cl=x=>[...(x.classList||[])].filter(c=>!/^jd-|^vu$|^fini$|^deja$|^ap-t-/.test(c));
      const c=cl(e).slice(0,3).join('.');let a=e.parentElement;while(a&&!cl(a).length&&!a.id)a=a.parentElement;
      const pa=a?(a.id&&!/\d{2}/.test(a.id)?'#'+a.id:'.'+(cl(a)[0]||'')):'';
      return (pa?pa+' > ':'')+e.tagName.toLowerCase()+(c?'.'+c:'')};
    const o={},ech={}, mg=[];
    const note=(cat,e,quoi,txt)=>{const k=cat+' · '+hote(e)+' '+nomDe(e)+'  ['+quoi+']';o[k]=(o[k]||0)+1;if(!ech[k])ech[k]=(txt||'').slice(0,40)};
    const ownTxt=e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue).join('').trim();
    const GAIN=/[▲↑+∞]|\d|validé|payé|gagn|positi|réussi|atteint|avance|respect|vert|tenu|parfait|rentable|hausse|au-dessus/i;
    const PERTE=/[▼↓−-]|\d|cramé|perd|négati|manqué|rouge|baisse|en dessous|perte|stop|liquid|danger/i;
    const vis=e=>{const q=e.getBoundingClientRect();if(q.width<2||q.height<2)return null;if(q.bottom<-50||q.top>innerHeight*12)return null;
      const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||+s.opacity<.15)return null;return {q,s}};
    const icone=svg=>{const q=svg.getBoundingClientRect();return q.width<=40&&q.height<=40&&Math.abs(q.width-q.height)<=Math.max(q.width,q.height)*.3};
    document.querySelectorAll('body *').forEach(e=>{
      if(e.closest(exclu))return;
      const V=vis(e);if(!V)return;const {q,s}=V;
      const svg=e instanceof SVGElement;
      if(svg){
        if(!/^(path|circle|line|polyline|rect|ellipse|polygon)$/i.test(e.tagName))return;
        const own=e.ownerSVGElement;if(!own)return;
        const st=s.stroke!=='none'?prem(s.stroke):null, fi=s.fill!=='none'?prem(s.fill):null;
        const op=(+s.opacity||1)*(+s.strokeOpacity||1), fo=(+s.opacity||1)*(+s.fillOpacity||1);
        if(icone(own)){
          if(e.closest(CTRL)||own.closest('.ap-jg,.ap-an'))return;
          if((st&&(st.t==='v'||st.t==='r')&&st.a*op>.3)||(fi&&(fi.t==='v'||fi.t==='r')&&fi.a*fo>.3)){
            // une icône verte n'est permise qu'à côté d'un chiffre de gain (▲ de la bande défilante)
            const par=own.parentElement,t=par?(par.textContent||''):'';
            if(!/^\s*[+▲▼−-]?\$?[\d.,]/.test(t)||own.getBoundingClientRect().width>16)note('accent',own,'icône '+(((st&&(st.t==='v'||st.t==='r'))?st.t:fi&&fi.t)==='v'?'verte':'rouge'),t)}
          // icône au trait qui n'est pas un symbole
          if(!own.querySelector('.jd-sfp')&&!own.classList.contains('jd-sf')&&!own.closest('.jd-sf')&&st&&s.stroke!=='none'&&(+s.strokeWidth||0)>0&&!/^(line)$/i.test(e.tagName)&&e.tagName.toLowerCase()==='path')
            note('icone',own,'icône au trait','');
          return}
        // une marque de graphique : pleine
        for(const [k,x,a] of [['trait',st,op],['fond',fi,fo]]){if(!x||!x.t)continue;
          if(x.a*a<.88&&x.a*a>.04&&(x.t==='v'||x.t==='r'||x.t==='c'))note('translucide',own,'marque '+k+' translucide '+(x.a*a).toFixed(2),'')}
        if(e.tagName.toLowerCase()==='line'&&st&&s.strokeDasharray&&s.strokeDasharray!=='none'&&(x=>x&&(x.t==='v'||x.t==='r'))(st))note('translucide',own,'trait en pointillés','');
        return}
      // ── HTML ──
      const ctrl=e.closest(CTRL);
      const txt=ownTxt(e);
      // texte vert / rouge sans chiffre
      const c=prem(s.color);
      if(txt&&c&&(c.t==='v'||c.t==='r')&&c.a>.5&&!ctrl&&!(/^[+−\-]?[$€%.,\u202f\s]?$/.test(txt)&&/\d/.test((e.parentElement||e).textContent||''))){if(c.t==='v'?!GAIN.test(txt):!PERTE.test(txt))note('accent',e,'texte '+(c.t==='v'?'vert':'rouge')+' sans chiffre',txt)}
      // bordures
      const bords=['Top','Right','Bottom','Left'].map(k=>{const w=parseFloat(s['border'+k+'Width'])||0;const x=w>=.8&&s['border'+k+'Style']!=='none'?prem(s['border'+k+'Color']):null;return x&&x.t&&x.a>=.25?{k,w,x,st:s['border'+k+'Style']}:null});
      const nb=bords.filter(Boolean);
      if(nb.length&&!ctrl){
        if(nb.length<=2&&nb.some(b=>b.k==='Top'||b.k==='Left')&&q.width>60)note('liseré',e,'bordure '+nb.map(b=>b.k.toLowerCase()).join('+')+' colorée','');
        else if(nb.some(b=>b.x.t==='v'||b.x.t==='r'))note('accent',e,'bordure '+(nb.some(b=>b.x.t==='v')?'verte':'rouge'),txt);
        else if(nb.some(b=>b.x.t==='c'))note('accent',e,'bordure colorée','')}
      if(nb.some(b=>b.st==='dashed'||b.st==='dotted')&&!txt&&(q.width<=30||q.height<=30))note('translucide',e,'barre en pointillés','');
      // anneaux et ombres (box-shadow)
      if(s.boxShadow&&s.boxShadow!=='none'){const L=coul(s.boxShadow).filter(x=>(x.t==='v'||x.t==='r')&&x.a>=.25);if(L.length&&!ctrl)note('accent',e,'anneau '+(L[0].t==='v'?'vert':'rouge'),txt)}
      if(s.outlineStyle!=='none'&&(parseFloat(s.outlineWidth)||0)>=1){const x=prem(s.outlineColor);if(x&&(x.t==='v'||x.t==='r')&&x.a>=.3&&document.activeElement!==e)note('accent',e,'contour vert','')}
      // fonds
      const bi=s.backgroundImage&&s.backgroundImage!=='none'?s.backgroundImage:'';
      if(bi){
        if(/repeating-(linear|radial)-gradient/.test(bi)&&coul(bi).some(x=>x.a>.05))note('translucide',e,'hachures','');
        const L=coul(bi).filter(x=>(x.t==='v'||x.t==='r')&&x.a>=.06);
        if(L.length&&!ctrl){
          if(/radial-gradient/.test(bi))note('certificat',e,'lueur '+(L[0].t==='v'?'verte':'rouge'),txt);
          else if(!txt&&(q.width<=30||q.height<=30)){if(L.some(x=>x.a<.88))note('translucide',e,'barre en dégradé translucide','')}
          else note('accent',e,'dégradé '+(L[0].t==='v'?'vert':'rouge'),txt)}}
      const bg=prem(s.backgroundColor);
      if(bg&&bg.t&&bg.a>=.06&&!ctrl){
        const rond=Math.abs(q.width-q.height)<2&&q.width<=14&&parseFloat(s.borderTopLeftRadius)>=q.width*.35;
        const plein=!(e.textContent||'').trim()&&!e.querySelector('svg,img');
        if(rond&&(bg.t==='v'||bg.t==='r')){if(!e.closest('.cpt-cv,.cpd-plot,.cpd-courbe,.ap-sp,.ap-br'))note('accent',e,'point '+(bg.t==='v'?'vert':'rouge')+' (état)','')}   // le point d'une courbe dit le gain ou la perte de sa valeur
        else if(plein&&(q.width<=34||q.height<=34)){if(bg.a<.88)note('translucide',e,(bg.t==='c'?'barre colorée':'barre '+(bg.t==='v'?'verte':'rouge'))+' translucide '+bg.a.toFixed(2),'')}
        // (une barre d'un graphique en colonnes du marché : pleine, au vert d'un gain ou au rouge d'une perte)
        else if((bg.t==='v'||bg.t==='r')&&q.width>14&&!e.closest('.stm-mo-b,.stm-jc-bar,.stm-sem-b')){
          // l'étiquette pleine d'une valeur (la dernière valeur d'une courbe, façon Bourse) : un chiffre blanc sur le vert d'un gain
          const val=/^[+−-]?\$?[\d.,]+\s?[kKM%]?$/.test((e.textContent||'').trim());
          if(!(val&&bg.a>=.88))note('accent',e,'fond '+(bg.t==='v'?'vert':'rouge')+(bg.a<.88?' translucide':''),(e.textContent||'').trim())}}
      // pseudo-éléments : liserés, lueurs, crans
      for(const ps of ['::before','::after']){const t=getComputedStyle(e,ps);if(!t||t.content==='none'||t.display==='none')continue;
        const w=parseFloat(t.width)||0,h=parseFloat(t.height)||0;
        const pc=prem(t.backgroundColor),pi=t.backgroundImage!=='none'?coul(t.backgroundImage).filter(x=>x.t&&x.a>.2):[];
        const col=(pc&&pc.t&&pc.a>.2)?pc:pi[0];
        if(col&&h>0&&h<=3.5&&w>=Math.min(60,q.width*.5))note('liseré',e,'liseré '+ps+' '+(col.t==='v'?'vert':col.t==='r'?'rouge':'coloré'),'');
        if(t.backgroundImage&&/radial-gradient/.test(t.backgroundImage)&&coul(t.backgroundImage).some(x=>(x.t==='v'||x.t==='r')&&x.a>.08))note('certificat',e,'lueur '+ps,'');
        const bt=parseFloat(t.borderTopWidth)||0;if(bt>=1&&t.borderTopStyle!=='none'){const x=prem(t.borderTopColor);if(x&&(x.t==='v'||x.t==='r')&&x.a>.3)note('accent',e,'bordure verte '+ps,'')}}
      // filigrane : un grand texte décoratif dans une carte
      const fs=parseFloat(s.fontSize)||0;
      if(fs>=52&&txt&&txt.length>=2){const fc=prem(s.webkitTextFillColor)||c;const pale=(fc&&fc.a<=.22)||/transparent/.test(s.webkitTextFillColor)||(+s.opacity<.35);
        // (statistiques, refonte, étape 10) le mot géant du pupitre (st2-s-mot, stm-s-mot, adm-s-mot…) est le seul que permet
        // CLAUDE.md (« un seul mot géant par page, dans le pupitre du haut ») : il n'est pas un filigrane ; un second dans la
        // même vue l'est (relevé après le parcours, « second mot géant »)
        if(pale){if([...e.classList].some(c=>/(^|-)s-mot$/.test(c)))mg.push([e,Math.round(fs),txt]);else note('filigrane',e,'mot géant '+Math.round(fs)+' px',txt)}}
      // crans en éléments HTML
      if(e.children.length>=12){const k=[...e.children].filter(x=>/cran|tick|cr\b/i.test(x.className&&x.className.baseVal==null?x.className:'')).length;if(k>=12)note('crans',e,k+' crans','')}
    });
    if(mg.length>1)mg.slice(1).forEach(([e,fs,txt])=>note('filigrane',e,'second mot géant '+fs+' px',txt));
    // crans en svg : beaucoup de traits dans un même dessin rond
    document.querySelectorAll('svg').forEach(sv=>{if(sv.closest(exclu))return;const V=vis(sv);if(!V)return;
      const L=sv.querySelectorAll('line').length,P=[...sv.querySelectorAll('path,rect')].filter(x=>{try{const b=x.getBBox();return b.width<6&&b.height<10&&b.width*b.height>0}catch(e){return false}}).length;
      const q=V.q;if((L>=20||P>=24)&&Math.abs(q.width-q.height)<q.width*.25)note('crans',sv,(L>=20?L+' traits':P+' petits crans')+' en rond','')});
    return {o,ech};
  },premiere);
  for(const [k,n] of Object.entries(r.o)){
    const cat=k.split(' · ')[0];if(CATS.length&&!CATS.some(c=>cat.startsWith(c)))continue;
    total[cat]=(total[cat]||0)+n;(tout[nom]=tout[nom]||{})[k]={n,ex:r.ech[k]}}
}
const cats=Object.keys(total);
if(!cats.length)console.log('OK   rien hors du style Apple');
else{
  console.log('Hors du style Apple :',cats.map(c=>c+' '+total[c]).join(' · '));
  for(const [vue,L] of Object.entries(tout)){if(vue==='__vu')continue;
    const E=Object.entries(L).sort((a,b)=>b[1].n-a[1].n);
    console.log('\n── '+vue+' ('+E.reduce((a,x)=>a+x[1].n,0)+')');
    for(const [k,v] of E.slice(0,DETAIL?400:14))console.log('  '+String(v.n).padStart(3)+'  '+k+(v.ex?'  « '+v.ex+' »':''));
    if(!DETAIL&&E.length>14)console.log('  … '+(E.length-14)+' autres (detail)');
  }
}
fs.mkdirSync('shots',{recursive:true});delete tout.__vu;fs.writeFileSync('shots/apple.json',JSON.stringify(tout,null,1));
if(errs.length)console.log('\nErreurs :',errs.slice(0,4).join(' | '));
await fin();
