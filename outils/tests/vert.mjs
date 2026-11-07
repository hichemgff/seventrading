// Le vert « délavé » : liste tout fond vert (aplat, voile, dégradé fort, barre pleine, aire de courbe) qui n'est pas à la
// matière de la carte certificat. Choix de l'utilisateur : « remplace tout le vert du site que j'aime pas, laisse que les
// chiffres dans cette couleur, le reste avec le vert que j'aime » — le vert plein ne reste que sur les chiffres (le texte) ;
// cartes, cases, pastilles, icônes, barres prennent la matière du certificat (fond noir, lueur verte dans le coin, liseré
// vert net) ou un trait vert net autour d'un fond à peine teinté. Même règle pour le rouge des pertes (« rouge » à part).
//   node vert.mjs [largeur hauteur] [rouge|traits|blanc|pale|vif|surfond|noir] [seul=vue,vue] [json]
//   « traits » : anneaux et arcs épais en vert pâle ou plein ; « blanc » : le blanc en accent (« arrête de mettre en accent
//   le blanc ») ; « pale » : un vert plus pâle que #30D158 hors des chiffres (« le vert pâle c'est que pour les chiffres ») ;
//   « vif » : tout élément vert plus vif que le liseré de la carte certificat (canal vert × opacité > 120) — sauf les
//   graphiques, en couleurs pleines (choix de l'utilisateur : « plus d'effet transparent sur les curseurs, courbes,
//   graphiques ») : barres, capsules, points et traits au vert d'Apple #30D158, au rouge d'Apple #FF453A ;
//   « surfond » : un texte, un chiffre ou une icône verts (rouges) sur un fond vert (rouge) sombre — le contenu doit être blanc.
// Sans rien à signaler : « OK   aucun vert délavé ». Les sélecteurs trouvés vont aussi dans shots/vert.json.
import fs from 'fs';
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute,marcheSimule} from './sfmock.mjs';
import {fabSerie,fabHeures} from './marchefab.mjs';
const A=process.argv.slice(2), W=+(A.find(x=>/^\d+$/.test(x))||1440), H=+(A.filter(x=>/^\d+$/.test(x))[1]||900);
const ROUGE=A.includes('rouge'), TRAITS=A.includes('traits'), BLANC=A.includes('blanc'), PALE=A.includes('pale'), VIF=A.includes('vif'), SURFOND=A.includes('surfond'), NOIR=A.includes('noir');
const SEUL=(A.find(x=>x.startsWith('seul='))||'').slice(5).split(',').filter(Boolean);
const {p,errs,fin}=await ouvrir(8650+W%37,W,H,false);
await p.route(/flag-icons/,r=>r.continue());
await marcheSimule(p);await empireGros(p);
// « Le marché » des Statistiques : les séances fabriquées de marchefab.mjs (api/serie ?h=1 et ?hh=1)
await p.route(/\/api\/serie\?.*\bh{1,2}=1/,r=>{const u=new URL(r.request().url()),s=u.searchParams.get('s'),d=u.searchParams.get('hh')==='1'?fabHeures(s):fabSerie(s);
  return d?r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(d)}):r.fulfill({status:404,contentType:'application/json',body:'{}'})});await communaute(p,{dm:true});
// Le cockpit Swing (outils/swing/) : seulement avec seul=swing — ses relevés réels et son trader de démonstration (swdemo.mjs).
const SWING=SEUL.some(s=>s.startsWith('swing'));
if(SWING){const D=await import('./swdemo.mjs');await p.clock.setFixedTime(new Date(D.SW_HEURE));await D.swRoutes(p);await p.evaluate(D.SW_DONNEES)}
await p.evaluate(()=>{window.fbFns=window.fbFns||null;currentUser=Object.assign(currentUser||{},{uid:'moi',email:'eyniss.bouzned@gmail.com'})});
const F="try{closeModal()}catch(e){};['closeChartModal','cpaFermer','dscCfgFermer','objCfgFermer','mtFermer','eqFermer','fermerRituel','vcFermer','cpbFermer','cpjFermer','dicoFicheFermer','kalPanneauFermer','cmrFermer'].forEach(f=>{try{window[f]&&window[f](true)}catch(e){}});"
  +"document.querySelectorAll('#dsc-cfg,#obj-cfg,.cpa-ov,#vc-ov').forEach(e=>e.remove());document.querySelectorAll('.modal-overlay.active,.settings-overlay.active').forEach(m=>m.classList.remove('active'));";
const K=()=>Object.keys(getUserData().accounts);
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
 ['ajout payout',"switchView('compta-global');cpaOuvrir('saisie','payout','payout')"],
 ['stats',"switchView('stats')"],['stats rangs',"document.querySelectorAll('#st2 .st2-repli').forEach(function(a){st2RangOuvrir(a.id)})"],['stats argent',"st2Per('tout');st2Aller('st2-argent')"],['stats marché',"switchView('stats');stmVue('marche');'jours ampl gaps heures suites records comparer mois-sem nature-clv nature-rend nature-lend nature-ser nature-ans comparer-co'.split(' ').forEach(function(k){STM.ouv[k]=1});stmRendre({garder:true})"],['stats marché or',"stmChoisir('gc')"],['stats marché comparer',"stmAller('comparer');stmComparerCharger()"],['stats marché fin',"STM.ouv={};stmSauver();stmVue('trades')"],['cycles',"switchView('sim')"],['coffre',"switchView('payout')"],
 ['certificat',"switchView('payout');var P=(getUserData().accounting||{}).payouts||[];P.length&&vcOuvrir('pay',P[0].id)"],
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
 ['comparaison',"switchView('comparateur');cpfAller('liste');var O=cpfOffres('eval');cpf.sel=[O[0].id,O[3].id];cpfModal(true)"],
 ['guides',"switchView('comparateur');cpf.modal=false;cpf.sel=[];cpfAller('guides')"],['guide',"switchView('comparateur');cpfAller('guide','apex')"],
 ['assistant',"addAccount()"],['mode trading',"mtOuvrir()"],['équation',"ouvrirRituel()"],
 // l'équation au-delà de sa stratégie : la page, la fiche d'un voyant (lu, et ta forme), le chemin
 ['équation page',"var d=getUserData();d.eqProfil=d.eqProfil||eqProfilDefaut(d);ouvrirRituel();"],['équation fiche',"var d=getUserData();d.eqProfil=d.eqProfil||eqProfilDefaut(d);ouvrirRituel();eqVoir('amplitude')"],['équation forme',"var d=getUserData();d.eqProfil=d.eqProfil||eqProfilDefaut(d);ouvrirRituel();eqVoir('forme')"],['équation chemin',"var d=getUserData();d.eqProfil=d.eqProfil||eqProfilDefaut(d);ouvrirRituel();eqMode('pas');eqPasAller(1)"],['équation fin',"var d=getUserData();d.eqProfil=d.eqProfil||eqProfilDefaut(d);ouvrirRituel();eqMode('pas');eqPasAller(eqCheminEtapes().length)"],['équation avis',"var d=getUserData();d.eqProfil=d.eqProfil||eqProfilDefaut(d);ouvrirRituel();eqNivChoisir('forme',2);eqNotes(EQ.f).forEach(function(id,i){eqNiv(id,i%3)});var s=document.getElementById('eq-avis-s');s&&s.scrollIntoView({block:'start'})"],['profil',"openSettings()"],
 ['admin',"switchView('admin');try{cpfAdmOnglet('pilotage')}catch(e){}"],['admin membres',"switchView('admin');cpfAdmOnglet('comptes')"],
 ['admin firmes',"switchView('admin');cpfAdmOnglet('firmes')"],['admin commu',"switchView('admin');cpfAdmOnglet('com')"]];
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
const tout={};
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
  await p.waitForTimeout(1400);
  // tout faire paraître (blocs révélés au défilement) et finir les animations
  await p.evaluate(()=>{document.querySelectorAll('.cpx-rv,.cpt-rv,.jd-rv,.cpd,.emp-pl,.dc2-c').forEach(e=>e.classList.add('vu','fini'));document.querySelectorAll('.stm-rv').forEach(e=>e.classList.add('vu','fini'));
    document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}})});
  await p.waitForTimeout(250);
  const r=await p.evaluate(([ROUGE,TRAITS,BLANC,PALE,VIF,SURFOND,NOIR])=>{
    const hsl=(r,g,b)=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;if(!d)return {h:0,s:0,l};
      const s=d/(1-Math.abs(2*l-1));let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360;return {h,s,l}};
    const ton=(r,g,b)=>{const c=hsl(r,g,b);if(c.s<.25||c.l<.12||c.l>.93)return '';if(c.h>=105&&c.h<=165)return 'v';if((c.h>=345||c.h<=12)&&c.s>.4&&c.l>.2&&c.l<.85)return 'r';return ''};
    // Les couleurs pleines des graphiques (barres, capsules, points, traits ; leurs teintes de survol) : pas un aplat délavé.
    // Le vert et le rouge d'Apple (choix de l'utilisateur) : #30D158, #FF453A, et leurs teintes pleines plus sombres.
    // Les cartes thermiques (la carte des séances, la carte des mois du marché ; choix de l'utilisateur : « la meilleure chose
    // des statistiques ») : des crans pleins, du vert d'Apple mêlé au noir de la plaque (#224F2E, #26733A, #2A9B47) et de même
    // le rouge (#5C2826, #89302B, #BB3932).
    const PLEINS=[[48,209,88],[24,105,44],[255,69,58],[124,34,28],[128,35,29],[34,79,46],[38,115,58],[42,155,71],[92,40,38],[137,48,43],[187,57,50]];
    const plein=(r,g,b,a)=>a>=.9&&PLEINS.some(q=>Math.abs(q[0]-r)+Math.abs(q[1]-g)+Math.abs(q[2]-b)<=12);
    // rgb() / rgba(), et color(srgb r g b / a) — ce que rend color-mix(in srgb, …)
    const stops=t=>[...(t||'').matchAll(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)|color\(srgb\s+([-\d.e]+)\s+([-\d.e]+)\s+([-\d.e]+)(?:\s*\/\s*([\d.e-]+))?\)/g)].map(m=>{
      const s=m[1]!=null, r=s?+m[1]:+m[5]*255, g=s?+m[2]:+m[6]*255, bl=s?+m[3]:+m[7]*255, a=s?(m[4]==null?1:+m[4]):(m[8]==null?1:+m[8]);
      return {c:ton(r,g,bl),a,l:hsl(r,g,bl).l,pl:plein(r,g,bl,a)}});
    const VISE=ROUGE?'r':'v';
    const bordVert=s=>['Top','Left','Right','Bottom'].some(k=>{const w=parseFloat(s['border'+k+'Width'])||0;if(w<.8)return false;const x=stops(s['border'+k+'Color'])[0];return x&&x.c===VISE&&x.a>=.4});
    const exclu='#boot-overlay,#login-overlay,#md,.mapx-scene,#view-before30,#cpb-print,.cpb-doc,.jd-cal,.jd-av,.cm-av,.sf-av,.adm2-av,.pf-av,.v2-av,.vdo-lg,.vdo iframe';
    const HOTES=['acc2','kal','kal-p','cp-g','cp-m','st2','vt-host','obj','obj-cfg','dsc','dsc-cfg','lrn','dc2-fiche','emp','cm','soc-profil','view-comparateur','mt','eq','account-page-host','view-lien','view-admin','view-dashboard','view-home','view-sim','cpa-ov','vc-ov','settings-modal','wizard-modal','modal-overlay'];
    const hote=e=>{let a=e;while(a&&a!==document.body){if(a.id&&HOTES.includes(a.id))return '#'+a.id;a=a.parentElement}return ''};
    const ech={};
    const nomDe=e=>{const c=[...e.classList].filter(x=>!/^jd-|^vu$|^fini$|^deja$/.test(x)).slice(0,3).join('.');let a=e.parentElement;
      while(a&&!(a.classList&&[...a.classList].filter(x=>!/^jd-/.test(x)).length)&&!a.id)a=a.parentElement;
      const pa=a?(a.id&&!/^(dc|dc2|cpd|kal|sf|cm|vt|a2)-?\d/.test(a.id)?'#'+a.id:'.'+([...a.classList].filter(x=>!/^jd-/.test(x))[0]||'')):'';
      return (pa?pa+' > ':'')+e.tagName.toLowerCase()+(c?'.'+c:'')};
    const o={};
    // 0 quater. Du vert sur du vert (« quand il y a le fond vert sombre, mets le texte ou l'icône en blanc pour que ça
    //    ressorte mieux, sinon ça fait trop de vert ») : un texte, un chiffre ou une icône verts (ou rouges) posés sur la
    //    matière du certificat de la même couleur (fond teinté, lueur, liseré) — le contenu doit être blanc.
    // 0 quinquies. Jamais de noir sur du vert (« jamais de noir sur du vert, toujours du blanc ») : un texte sombre (ou une
    //    icône sombre) posé sur un fond vert ou rouge assez couvrant — le contenu doit être blanc.
    if(NOIR){
      const coulN=t=>[...(t||'').matchAll(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)|color\(srgb\s+([-\d.e]+)\s+([-\d.e]+)\s+([-\d.e]+)(?:\s*\/\s*([\d.e-]+))?\)/g)].map(m=>{
        const s=m[1]!=null, r=s?+m[1]:+m[5]*255, g=s?+m[2]:+m[6]*255, b=s?+m[3]:+m[7]*255, a=s?(m[4]==null?1:+m[4]):(m[8]==null?1:+m[8]);
        return {c:ton(r,g,b),a,l:hsl(r,g,b).l}});
      const exN=exclu+',img,.jd-flogo,.cpb-doc,input,textarea,select,.mt-tv,.tradingview-widget-container';
      const note=(k,info)=>{o[k]=(o[k]||0)+1;if(!ech[k])ech[k]=info};
      const fondN=e=>{let x=e;while(x&&x!==document.body){const s=getComputedStyle(x);
          const L=coulN(s.backgroundColor).concat(s.backgroundImage!=='none'?coulN(s.backgroundImage):[]).filter(z=>z.a>.02);
          if(L.length){const z=L.find(z=>(z.c==='v'||z.c==='r')&&z.a>=.35);return z?{t:z.c,el:x}:null}
          x=x.parentElement}return null};
      document.querySelectorAll('body *').forEach(e=>{
        if(e.closest(exN))return;
        const svg=e instanceof SVGElement;
        if(svg&&!/^(path|circle|line|polyline|rect|ellipse|polygon|text)$/i.test(e.tagName))return;
        const q=e.getBoundingClientRect();if(q.width<2||q.height<2)return;
        const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||+s.opacity<.2)return;
        let z=null,quoi='';
        if(svg){const svgE=e.ownerSVGElement;const sq=svgE&&svgE.getBoundingClientRect();if(!sq||sq.width>40||sq.height>40)return;
          const st=s.stroke!=='none'?coulN(s.stroke)[0]:null, fi=s.fill!=='none'?coulN(s.fill)[0]:null;
          z=[st,fi].find(k=>k&&k.a>=.5&&k.l<.3);quoi='icône'}
        else{const txt=[...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim());if(!txt)return;
          const c=coulN(s.color)[0]||coulN(s.webkitTextFillColor)[0];if(!c||c.a<.5||c.l>=.3)return;z=c;quoi='texte'}
        if(!z)return;
        const f=fondN(svg?e.ownerSVGElement:e);if(!f)return;
        note(hote(e)+' '+nomDe(f.el)+' ⟶ '+(svg?nomDe(e.ownerSVGElement):nomDe(e))+'  ['+quoi+' sombre sur fond '+(f.t==='v'?'vert':'rouge')+']',{txt:svg?'':(e.textContent||'').trim().slice(0,30),col:svg?s.fill:s.color});
      });
      return {o,ech};
    }
    if(SURFOND){
      const coul=t=>[...(t||'').matchAll(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)|color\(srgb\s+([-\d.e]+)\s+([-\d.e]+)\s+([-\d.e]+)(?:\s*\/\s*([\d.e-]+))?\)/g)].map(m=>{
        const s=m[1]!=null, r=s?+m[1]:+m[5]*255, g=s?+m[2]:+m[6]*255, b=s?+m[3]:+m[7]*255, a=s?(m[4]==null?1:+m[4]):(m[8]==null?1:+m[8]);
        return {c:ton(r,g,b),a}});
      const exS=exclu+',img,.jd-flogo,#view-admin,.cpb-doc,#vc-ov,.vc,input,textarea,select,.mt-tv,.tradingview-widget-container';
      const note=(k,info)=>{o[k]=(o[k]||0)+1;if(!ech[k])ech[k]=info};
      // le fond d'un élément : la teinte du premier ancêtre (lui compris) qui a un fond, un liseré ou un anneau
      const fond=e=>{let x=e;while(x&&x!==document.body){const s=getComputedStyle(x);
          const bg=coul(s.backgroundColor).filter(z=>z.a>.02), im=s.backgroundImage!=='none'?coul(s.backgroundImage).filter(z=>z.a>.02):[];
          const ring=/inset/.test(s.boxShadow)?coul(s.boxShadow):[], bd=(parseFloat(s.borderTopWidth)||0)>=.8?coul(s.borderTopColor):[];
          if(bg.length||im.length||ring.some(z=>z.a>.2)||bd.some(z=>z.a>.2)){
            for(const t of ['v','r']){const teinte=bg.concat(im).filter(z=>z.c===t);const tour=ring.concat(bd).filter(z=>z.c===t&&z.a>=.25);
              if(teinte.some(z=>z.a>=.06)||(teinte.length&&tour.length))return {t,el:x}}
            return null}
          x=x.parentElement}return null};
      document.querySelectorAll('body *').forEach(e=>{
        if(e.closest(exS))return;
        const svg=e instanceof SVGElement;
        if(svg&&!/^(path|circle|line|polyline|rect|ellipse|polygon)$/i.test(e.tagName))return;
        const q=e.getBoundingClientRect();if(q.width<2||q.height<2)return;
        const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||+s.opacity<.2)return;
        let quoi='',z=null;
        if(svg){const svgE=e.ownerSVGElement;const sq=svgE&&svgE.getBoundingClientRect();if(!sq||sq.width>40||sq.height>40)return;   // une icône, pas un graphique
          if(svgE.closest('.kal-j-r,.cpt-i-an,.cpt-sec-an,.cpd-sp')||svgE.querySelector('[stroke-dasharray]'))return;   // une jauge ou une courbe, pas une icône
          const st=s.stroke!=='none'?coul(s.stroke)[0]:null, fi=s.fill!=='none'?coul(s.fill)[0]:null;
          z=[st,fi].find(k=>k&&(k.c==='v'||k.c==='r')&&k.a>=.3);quoi='icône'}
        else{const txt=[...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim());if(!txt)return;
          z=coul(s.color)[0];if(!z||!(z.c==='v'||z.c==='r')||z.a<.3)return;quoi='texte'}
        if(!z)return;
        const f=fond(svg?e.ownerSVGElement:e);if(!f||f.t!==z.c)return;
        const hote2=hote(e)+' '+nomDe(f.el)+' ⟶ '+(svg?nomDe(e.ownerSVGElement):nomDe(e));
        note(hote2+'  ['+quoi+' '+(z.c==='v'?'vert':'rouge')+' sur fond '+(f.t==='v'?'vert':'rouge')+']',{txt:svg?'':(e.textContent||'').trim().slice(0,30),col:svg?s.stroke:s.color});
      });
      return {o,ech};
    }
    // 0 ter. Le vert trop vif hors des chiffres (« même ça c'est le vert que j'aime pas — prends celui de la carte
    //    certificat ») : un élément vert (fond, dégradé, bord, anneau, trait, point, icône) ne dépasse pas l'éclat du
    //    liseré de la carte certificat — canal vert × opacité effective ≤ 124 (#30D158 jusqu'à 59 % : la marge d'avant,
    //    120 sur le vert #2FCB6E, ramenée au vert d'Apple).
    if(VIF){
      const SEUIL=124;
      const gv=t=>[...(t||'').matchAll(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)|color\(srgb\s+([-\d.e]+)\s+([-\d.e]+)\s+([-\d.e]+)(?:\s*\/\s*([\d.e-]+))?\)/g)].map(m=>{
        const s=m[1]!=null, r=s?+m[1]:+m[5]*255, g=s?+m[2]:+m[6]*255, b=s?+m[3]:+m[7]*255, a=s?(m[4]==null?1:+m[4]):(m[8]==null?1:+m[8]);
        const h=hsl(r,g,b);return {v:h.h>=105&&h.h<=165&&h.s>.3&&h.l>.12&&!plein(r,g,b,a),g,a}});
      const exV=exclu+',img,.jd-flogo,#view-admin,.cpb-doc,#vc-ov,.vc,input,textarea,select,.mt-tv,.tradingview-widget-container,.cpt-md';   // la médaille des cartes : le dégradé des anneaux (choix de l'utilisateur)
      const opac=e=>{let op=1,x=e;while(x&&x!==document.body){const v=+getComputedStyle(x).opacity;op*=isNaN(v)?1:v;x=x.parentElement}return op};
      const note=(k,info)=>{o[k]=(o[k]||0)+1;if(!ech[k])ech[k]=info};
      const max=(L,op)=>Math.max(0,...L.filter(z=>z.v).map(z=>z.g*z.a*op));
      document.querySelectorAll('body *').forEach(e=>{
        if(e instanceof SVGElement||e.closest(exV))return;
        const q=e.getBoundingClientRect();if(q.width<2||q.height<2)return;
        const juge=(s,pe,w,h)=>{
          if(s.display==='none'||s.visibility==='hidden')return;
          const op=opac(e)*(pe?(+s.opacity||1):1);if(op<.2)return;
          const fd=Math.max(max(gv(s.backgroundColor),op),max(gv(s.backgroundImage),op));
          const bd=Math.max(0,...['Top','Left','Right','Bottom'].map(k=>(parseFloat(s['border'+k+'Width'])||0)>=.8?max(gv(s['border'+k+'Color']),op):0));
          const an=/inset/.test(s.boxShadow)?max(gv(s.boxShadow),op):0;
          const v=Math.max(fd,bd,an);
          if(v>SEUIL)note(hote(e)+' '+nomDe(e)+(pe||'')+'  ['+(fd>=bd&&fd>=an?'fond':bd>=an?'bord':'anneau')+' '+Math.round(v)+']',{w:Math.round(w),h:Math.round(h),bg:s.backgroundColor,bi:s.backgroundImage.slice(0,80),bd:s.borderTopColor,bs:s.boxShadow.slice(0,70)});
        };
        juge(getComputedStyle(e),'',q.width,q.height);
        for(const pe of ['::before','::after']){const t=getComputedStyle(e,pe);if(!t||t.content==='none'||t.content==='normal')continue;const w=parseFloat(t.width)||0,h=parseFloat(t.height)||0;if(w>=2&&h>=2)juge(t,pe,w,h)}
      });
      document.querySelectorAll('svg circle, svg path, svg line, svg polyline, svg rect, svg ellipse, svg polygon').forEach(e=>{
        if(e.closest(exV)||e.closest('defs,clipPath,mask,pattern'))return;
        const q=e.getBoundingClientRect();if(q.width<2&&q.height<2)return;
        const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')return;
        const op=opac(e)*(+s.opacity||1);
        const grad=a=>{if(!/url\(/.test(a))return [];const id=(a.match(/url\("?#([^")]+)"?\)/)||[])[1];const g=id&&document.getElementById(id);if(!g)return [];
          return [...g.querySelectorAll('stop')].map(x=>{const cs=getComputedStyle(x);const z=gv(cs.stopColor)[0];const so=parseFloat(cs.stopOpacity);if(z)z.a*=isNaN(so)?1:so;return z}).filter(Boolean)};
        const st=s.stroke!=='none'&&(parseFloat(s.strokeWidth)||0)>=.8?Math.max(max(gv(s.stroke),op*(+s.strokeOpacity||1)),max(grad(s.stroke),op*(+s.strokeOpacity||1))):0;
        const fi=s.fill!=='none'&&!/^(line|polyline)$/i.test(e.tagName)?Math.max(max(gv(s.fill),op*(+s.fillOpacity||1)),max(grad(s.fill),op*(+s.fillOpacity||1))):0;
        const v=Math.max(st,fi);if(v<=SEUIL)return;
        if(/#jd-an-[vr]\b/.test(s.stroke+' '+s.fill))return;   // les anneaux au dégradé vert → noir du certificat (choix de l'utilisateur)
        const svg=e.ownerSVGElement;
        note(hote(e)+' '+nomDe(svg||e)+' '+e.tagName.toLowerCase()+([...e.classList].length?'.'+[...e.classList].slice(0,2).join('.'):'')+'  ['+(st>=fi?'trait':'plein')+' '+Math.round(v)+']',{stroke:s.stroke,fill:s.fill,op:+op.toFixed(2)});
      });
      return {o,ech};
    }
    // 0 bis. Le vert pâle hors des chiffres (« le vert pâle c'est que pour les chiffres, pas les autres éléments ») :
    //    une bordure, un anneau, un fond, un trait, un point plus pâle que le vert #30D158 ; le texte n'est pas regardé
    if(PALE){
      const pv=t=>[...(t||'').matchAll(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)|color\(srgb\s+([-\d.e]+)\s+([-\d.e]+)\s+([-\d.e]+)(?:\s*\/\s*([\d.e-]+))?\)/g)].map(m=>{
        const s=m[1]!=null, r=s?+m[1]:+m[5]*255, g=s?+m[2]:+m[6]*255, b=s?+m[3]:+m[7]*255, a=s?(m[4]==null?1:+m[4]):(m[8]==null?1:+m[8]);
        const h=hsl(r,g,b);return {p:h.h>=105&&h.h<=165&&h.s>.3&&h.l>=.52&&h.l<=.93,a}});
      const exP=exclu+',img,.jd-flogo,#view-admin,.cpb-doc,#vc-ov,.vc,input,textarea,select';
      const opac=e=>{let op=1,x=e;while(x&&x!==document.body){const v=+getComputedStyle(x).opacity;op*=isNaN(v)?1:v;x=x.parentElement}return op};
      const note=(k,info)=>{o[k]=(o[k]||0)+1;if(!ech[k])ech[k]=info};
      document.querySelectorAll('body *').forEach(e=>{
        if(e instanceof SVGElement||e.closest(exP))return;
        const q=e.getBoundingClientRect();if(q.width<2||q.height<2)return;
        const juge=(s,pe)=>{
          if(s.display==='none'||s.visibility==='hidden')return;
          const op=opac(e)*(+s.opacity||1);if(op<.25)return;
          const f=pv(s.backgroundColor)[0], im=pv(s.backgroundImage).filter(z=>z.p);
          const bd=['Top','Left','Right','Bottom'].some(k=>{const bw=parseFloat(s['border'+k+'Width'])||0;const z=pv(s['border'+k+'Color'])[0];return bw>=.8&&z&&z.p&&z.a*op>=.3});
          const an=pv(s.boxShadow).some(z=>z.p&&z.a*op>=.3)&&/inset/.test(s.boxShadow);
          const fd=(f&&f.p&&f.a*op>=.25)||(im.length&&Math.max(...im.map(z=>z.a))*op>=.3);
          if(fd||bd||an)note(hote(e)+' '+nomDe(e)+(pe||'')+(fd?'  [fond pâle]':bd?'  [bord pâle]':'  [anneau pâle]'),{bg:s.backgroundColor,bi:s.backgroundImage.slice(0,70),bd:s.borderTopColor,bs:s.boxShadow.slice(0,70)});
        };
        juge(getComputedStyle(e),'');
        for(const pe of ['::before','::after']){const t=getComputedStyle(e,pe);if(!t||t.content==='none'||t.content==='normal')continue;if((parseFloat(t.width)||0)>=2&&(parseFloat(t.height)||0)>=2)juge(t,pe)}
      });
      document.querySelectorAll('svg circle, svg path, svg line, svg polyline, svg rect, svg ellipse, svg polygon').forEach(e=>{
        if(e.closest(exP)||e.closest('defs,clipPath,mask,pattern'))return;
        const q=e.getBoundingClientRect();if(q.width<2&&q.height<2)return;
        const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')return;
        const op=opac(e)*(+s.opacity||1);
        const st=pv(s.stroke)[0], fi=pv(s.fill)[0], svg=e.ownerSVGElement;
        const key=hote(e)+' '+nomDe(svg||e)+' '+e.tagName.toLowerCase()+([...e.classList].length?'.'+[...e.classList].slice(0,2).join('.'):'');
        if(st&&st.p&&st.a*(+s.strokeOpacity||1)*op>=.3&&s.stroke!=='none')note(key+'  [trait pâle]',{stroke:s.stroke});
        else if(fi&&fi.p&&fi.a*(+s.fillOpacity||1)*op>=.3&&s.fill!=='none'&&!/^(line|polyline)$/i.test(e.tagName))note(key+'  [plein pâle]',{fill:s.fill});
      });
      return {o,ech};
    }
    // 0. Le blanc en accent (« arrête de mettre en accent le blanc ») : un anneau, un trait, un point, un disque, une bordure
    //    blancs (pas le texte, pas une icône, pas le verre clair d'un onglet choisi)
    if(BLANC){
      const bl=t=>[...(t||'').matchAll(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)|color\(srgb\s+([-\d.e]+)\s+([-\d.e]+)\s+([-\d.e]+)(?:\s*\/\s*([\d.e-]+))?\)/g)].map(m=>{
        const s=m[1]!=null, r=s?+m[1]:+m[5]*255, g=s?+m[2]:+m[6]*255, b=s?+m[3]:+m[7]*255, a=s?(m[4]==null?1:+m[4]):(m[8]==null?1:+m[8]);
        return {w:Math.min(r,g,b)>=196&&Math.max(r,g,b)-Math.min(r,g,b)<=34,a}});
      const exB=exclu+',.jd-flogo,img,.cpt-lg,.a2-lg,.cm-av,.sf-av,.hud-stat,#hud-moi-b,.v2-tk,.jd-cal,#view-admin,.jdk,.v2-aide,.cpb-doc,#vc-ov,.vc,.mt-tv,.tradingview-widget-container,input,textarea,select,.cpd-yt'
        +',.st2-pr-v svg,.hud-brand,.seal,.cpt-md-t,.hud-status,.cpa-int,.pf-sw,.cpf-sw,.cc-sw,.mt-sw,.cm-sw-t,.ob-sw,.cpf-tgl,.rv-sw,.sw-sw,.sw-sl-p,.cc-med,.cpx-rang,.dc2-pt,.eq-nv-p,.eq-fa,.eq-lock-i,.mt-ph,.cc-j-p,.cc-bd,.cc-cl-leg';   // marque, interrupteurs, médailles, identités en argent, points de payout du classement (voulus)
      const opac=e=>{let op=1,x=e;while(x&&x!==document.body){const v=+getComputedStyle(x).opacity;op*=isNaN(v)?1:v;x=x.parentElement}return op};
      const note=(e,k,info)=>{o[k]=(o[k]||0)+1;if(!ech[k])ech[k]=info};
      document.querySelectorAll('body *').forEach(e=>{
        if(e instanceof SVGElement||e.closest(exB))return;
        const q=e.getBoundingClientRect();if(q.width<3||q.height<3)return;
        const juge=(s,w,h,pe)=>{
          if(s.display==='none'||s.visibility==='hidden')return;
          const op=opac(e)*(+s.opacity||1);if(op<.3)return;
          const f=bl(s.backgroundColor)[0], im=bl(s.backgroundImage).filter(z=>z.w);
          const fondB=(f&&f.w&&f.a*op>=.42)||(im.length&&Math.max(...im.map(z=>z.a))*op>=.55&&!/transparent|rgba\(0, 0, 0, 0\)/.test(s.backgroundImage.split(',').slice(0,2).join()));
          const bords=['Top','Left','Right','Bottom'].filter(k=>{const bw=parseFloat(s['border'+k+'Width'])||0;const z=bl(s['border'+k+'Color'])[0];return bw>=1.4&&z&&z.w&&z.a*op>=.5});
          const anneau=/inset/.test(s.boxShadow)&&bl(s.boxShadow).some(z=>z.w&&z.a*op>=.5)&&/(\d+(\.\d+)?px)\s*(rgba?\(|color\()/.test(s.boxShadow);
          const txt=pe?'':(e.innerText||'').trim();
          if(fondB&&!(txt&&w>40&&h>18)){note(e,hote(e)+' '+nomDe(e)+(pe||'')+'  [fond blanc]',{w:Math.round(w),h:Math.round(h),bg:s.backgroundColor,bi:s.backgroundImage.slice(0,80),txt:txt.slice(0,20)})}
          else if(bords.length>=2||(bords.length&&Math.min(w,h)<=60)){note(e,hote(e)+' '+nomDe(e)+(pe||'')+'  [bord blanc]',{w:Math.round(w),h:Math.round(h),bd:s.borderTopColor+' '+s.borderTopWidth,txt:txt.slice(0,20)})}
          else if(anneau&&Math.min(w,h)<=80){note(e,hote(e)+' '+nomDe(e)+(pe||'')+'  [anneau blanc]',{w:Math.round(w),h:Math.round(h),bs:s.boxShadow.slice(0,90)})}
        };
        juge(getComputedStyle(e),q.width,q.height,'');
        for(const pe of ['::before','::after']){const t=getComputedStyle(e,pe);if(!t||t.content==='none'||t.content==='normal')continue;const w=parseFloat(t.width),h=parseFloat(t.height);if(w>=3&&h>=3)juge(t,w,h,pe)}
      });
      document.querySelectorAll('svg circle, svg path, svg line, svg polyline, svg rect, svg ellipse, svg polygon').forEach(e=>{
        if(e.closest(exB)||e.closest('defs,clipPath,mask,pattern'))return;
        const svg=e.ownerSVGElement;if(!svg)return;const sq=svg.getBoundingClientRect();if(sq.width<=28&&sq.height<=28)return;   // une icône
        const q=e.getBoundingClientRect();if(q.width<3&&q.height<3)return;
        const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')return;
        const op=opac(e)*(+s.opacity||1);
        const st=bl(s.stroke)[0], fi=bl(s.fill)[0];
        const m=e.getScreenCTM();const k=m?Math.hypot(m.a,m.b):1;
        const sw=(parseFloat(s.strokeWidth)||1)*(s.vectorEffect==='non-scaling-stroke'?1:k);
        const so=(+s.strokeOpacity||1)*op, fo=(+s.fillOpacity||1)*op;
        const key=hote(e)+' '+nomDe(svg)+' '+e.tagName.toLowerCase()+([...e.classList].length?'.'+[...e.classList].slice(0,2).join('.'):'');
        if(st&&st.w&&st.a*so>=.45&&sw>=1.5&&Math.max(q.width,q.height)>=12)note(e,key+'  [trait blanc '+Math.round(sw)+' px]',{w:Math.round(q.width),h:Math.round(q.height),stroke:s.stroke,op:+(st.a*so).toFixed(2)});
        else if(fi&&fi.w&&fi.a*fo>=.45&&q.width*q.height>=30&&s.fill!=='none'&&!/^(line|polyline)$/i.test(e.tagName))note(e,key+'  [plein blanc]',{w:Math.round(q.width),h:Math.round(q.height),fill:s.fill,op:+(fi.a*fo).toFixed(2)});
      });
      return {o,ech};
    }
    // 1. Les fonds HTML, et leurs pseudo-éléments (::before / ::after : barres d'un code-barres, pastilles dessinées en CSS)
    const juge=(e,s,q,op,pe)=>{
      const fond=stops(s.backgroundColor).filter(z=>z.c===VISE&&z.a>=.04);
      const im=stops(s.backgroundImage), grad=im.filter(z=>z.c===VISE);
      if(!fond.length&&!grad.length)return;
      const sombre=im.some(z=>z.l<.13&&z.a>=.85)||stops(s.backgroundColor).some(z=>z.l<.13&&z.a>=.85);
      const anneau=/inset/.test(s.boxShadow)&&stops(s.boxShadow).some(z=>z.c===VISE&&z.a>=.4);
      const bv=bordVert(s)||anneau, maxA=Math.max(0,...fond.map(z=>z.a),...grad.map(z=>z.a))*Math.min(1,op);
      if(sombre&&(maxA<=.4||!fond.length))return;       // la matière du certificat (et ses fenêtres allumées)
      if(bv&&maxA<=.34)return;                          // un trait net autour d'un fond à peine teinté
      const eteint=im.some(z=>z.a<=.02)||/transparent/.test(s.backgroundImage);
      if(!fond.length&&maxA<=.2&&eteint)return;      // une lueur qui s'éteint (coin, halo)
      if(!fond.length&&maxA<=.3&&eteint&&/^radial-gradient/.test(s.backgroundImage))return;   // la lueur de coin du certificat (radiale, qui s'éteint)
      if(!grad.length&&fond.length&&fond.every(z=>z.pl)&&(pe||e.closest('.cpd-et,.cpt-tg,.sw-ld-p,.cmk-pct,.cm-unes-bu')||![...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim())))return;   // un graphique en couleur pleine (et ses étiquettes au chiffre blanc : la dernière valeur, la bulle du résultat d'un trade pendant un rejeu)
      if(e.closest('.vt-cp-bar'))return;                // les barres d'un compartiment du coffre, à la couleur de sa firme (une identité)
      const pc=stops(s.backgroundColor)[0], net=pc&&pc.c===VISE&&pc.a>=.5&&!grad.length;   // un point plein : pâle (vu par « pale ») ou profond (.55, jamais plus vif que le liseré)
      if(net&&(Math.min(q.width,q.height)<=8||(q.width<=10&&q.height<=10)||(q.width<=7&&q.height<=16)||(q.width<=14&&q.height<=14&&/50%|99/.test(s.borderTopLeftRadius))))return;   // un trait, un point nets (comme un chiffre)
      if(Math.min(q.width,q.height)<=4&&grad.length&&!fond.length&&Math.max(...grad.map(z=>z.a))>=.4)return;   // un liseré net qui s'éteint aux bouts
      if(/conic-gradient/.test(s.backgroundImage)&&!fond.length&&Math.max(...grad.map(z=>z.a))>=.4&&((s.webkitMaskImage||s.maskImage||'none')!=='none'))return;   // un liseré qui tourne (masqué en anneau)
      const k=hote(e)+' '+nomDe(e)+(pe||'')+(Math.min(q.width,q.height)<12?'  [fin]':'')+(fond.length?'':'  [dégradé]');
      o[k]=(o[k]||0)+1;
      if(!ech[k]){const tx=pe?'':(e.innerText||'').trim();ech[k]={w:Math.round(q.width),h:Math.round(q.height),b:parseFloat(s.borderTopWidth)||0,rad:s.borderTopLeftRadius,
        txt:tx.slice(0,24),num:/\d/.test(tx),enf:pe?0:e.children.length,col:s.color,bg:s.backgroundColor,bi:s.backgroundImage.slice(0,90)}}};
    document.querySelectorAll('body *').forEach(e=>{
      if(e instanceof SVGElement)return;if(e.closest(exclu))return;
      const q=e.getBoundingClientRect();if(q.width<2||q.height<2)return;
      const s=getComputedStyle(e);if(s.visibility==='hidden'||s.display==='none')return;
      let op=1,x=e;while(x&&x!==document.body){const v=+getComputedStyle(x).opacity;op*=isNaN(v)?1:v;if(op<.15)return;x=x.parentElement}
      juge(e,s,q,op,'');
      for(const pe of ['::before','::after']){
        const t=getComputedStyle(e,pe);if(!t||t.content==='none'||t.content==='normal'||t.display==='none'||t.visibility==='hidden')continue;
        const w=parseFloat(t.width),h=parseFloat(t.height);if(!(w>=2&&h>=2))continue;   // la taille utilisée du pseudo-élément
        const v=+t.opacity;juge(e,t,{width:w,height:h},op*(isNaN(v)?1:v),pe)}});
    // 2. Les formes SVG
    document.querySelectorAll('svg rect, svg path, svg circle, svg ellipse, svg polygon').forEach(e=>{
      if(e.closest(exclu)||e.closest('defs,clipPath,mask,pattern,linearGradient,radialGradient'))return;
      const q=e.getBoundingClientRect();if(q.width<2||q.height<2)return;
      const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')return;
      let f=stops(s.fill)[0];
      if(!f&&/url\(/.test(s.fill)){const id=(s.fill.match(/url\("?#([^")]+)"?\)/)||[])[1];const g=id&&document.getElementById(id);
        if(g){const st=[...g.querySelectorAll('stop')].map(x=>{const cs=getComputedStyle(x);const z=stops(cs.stopColor)[0];const so=parseFloat(cs.stopOpacity);if(z)z.a*=isNaN(so)?1:so;return z}).filter(Boolean);
          f=st.filter(z=>z.c===VISE).sort((a,b)=>b.a-a.a)[0]||st[0];if(f&&st.some(z=>z.a<=.02))f=Object.assign({},f,{lueur:1})}}
      if(!f||f.c!==VISE)return;
      if(f.pl)return;                                   // une forme pleine d'un graphique (barre, point)
      let op=(+s.fillOpacity||1)*(+s.opacity||1)*f.a,x=e.parentElement;while(x&&x!==document.body){const v=+getComputedStyle(x).opacity;op*=isNaN(v)?1:v;x=x.parentElement}
      const st=stops(s.stroke)[0], sw=parseFloat(s.strokeWidth)||0, trait=st&&st.c===VISE&&st.a>=.5&&sw>=.8;
      const aire=q.width*q.height;
      if(trait&&op<=.34)return;
      if(aire<40&&q.width<9&&q.height<9)return;        // un point de tête, un repère
      if(f.a>=.5&&q.width<=20&&q.height<=20)return;   // un point net (pâle ou profond, .55)
      if(f.lueur&&op<=.2)return;                        // une aire qui s'éteint vers le bas (lueur)
      if(op<(aire>3000?.09:.25))return;
      const svg=e.ownerSVGElement||e.closest('svg');const k=hote(e)+' '+nomDe(svg)+' '+e.tagName.toLowerCase()+([...e.classList].length?'.'+[...e.classList].slice(0,2).join('.'):'')+'  [svg]';
      o[k]=(o[k]||0)+1;if(!ech[k])ech[k]={w:Math.round(q.width),h:Math.round(q.height),svg:1,op:+op.toFixed(2),fill:s.fill,stroke:s.stroke}});
    // 3. Les traits épais en vert (anneaux, arcs, crans épais) : « le vert seulement dans les chiffres, pas dans les anneaux »
    if(TRAITS)document.querySelectorAll('svg circle, svg path, svg line, svg polyline, svg rect, svg ellipse').forEach(e=>{
      if(e.closest(exclu)||e.closest('defs,clipPath,mask,pattern'))return;
      const q=e.getBoundingClientRect();if(q.width<2&&q.height<2)return;
      const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||s.stroke==='none')return;
      let st=stops(s.stroke)[0];
      if(!st&&/url\(/.test(s.stroke)){const id=(s.stroke.match(/url\("?#([^")]+)"?\)/)||[])[1];const g=id&&document.getElementById(id);
        if(g){const L=[...g.querySelectorAll('stop')].map(x=>{const cs=getComputedStyle(x);const z=stops(cs.stopColor)[0];const so=parseFloat(cs.stopOpacity);if(z)z.a*=isNaN(so)?1:so;return z}).filter(Boolean);st=L.filter(z=>z.c===VISE).sort((a,b)=>b.a-a.a)[0]}}
      if(!st||st.c!==VISE)return;
      if(/#jd-an-[vr]\b/.test(s.stroke))return;           // les anneaux au dégradé vert → noir du certificat (choix de l'utilisateur)
      if(st.pl&&/^(path|line|polyline)$/i.test(e.tagName)&&!/[Aa]/.test(e.getAttribute('d')||''))return;   // une courbe en trait plein
      // une opacité nulle compte pour 0 (un halo qui s'éteint, à la fin de son battement, ne se voit pas)
      const nb=v=>{const y=parseFloat(v);return isNaN(y)?1:y};
      let op=nb(s.strokeOpacity)*nb(s.opacity)*st.a,x=e.parentElement;while(x&&x!==document.body){const v=+getComputedStyle(x).opacity;op*=isNaN(v)?1:v;x=x.parentElement}
      if(op<.35)return;
      if(!(st.l>=.52||op>.9))return;                    // le vert profond (#30D158 à 45–90 %) est celui du certificat
      const m=e.getScreenCTM();const k=m?Math.hypot(m.a,m.b):1;
      const w=(parseFloat(s.strokeWidth)||1)*(s.vectorEffect==='non-scaling-stroke'?1:k);
      if(w<3)return;                                   // un trait fin reste un trait net
      if(q.width<16&&q.height<16)return;               // un point, un halo : un repère, pas un anneau
      if(e.closest('#eq .eq-sa'))return;                // l'anneau du score de l'équation : la couleur de son feu (la règle de l'équation)
      if(e.closest('.ap-an'))return;                    // l'anneau d'Activité d'Apple (apAnneau) : un gain en vert plein, c'est sa règle
      if(e.closest('#view-comparateur .cpf-ring,#view-comparateur .cpf-rc,.cpx-ov .cpf-ring,.cpx-ov .cpf-rc'))return;   // la note du comparateur : l'anneau plein d'une bonne note (style Apple)
      const svg=e.ownerSVGElement||e.closest('svg');const key=hote(e)+' '+nomDe(svg)+' '+e.tagName.toLowerCase()+([...e.classList].length?'.'+[...e.classList].slice(0,2).join('.'):'')+'  [trait '+Math.round(w)+' px]';
      o[key]=(o[key]||0)+1;if(!ech[key])ech[key]={w:Math.round(q.width),h:Math.round(q.height),trait:+w.toFixed(1),op:+op.toFixed(2),stroke:s.stroke}});
    return {o,ech}},[ROUGE,TRAITS,BLANC,PALE,VIF,SURFOND,NOIR]);
  Object.entries(r.o).forEach(([k,n])=>{tout[k]=tout[k]||{n:0,v:new Set(),e:r.ech[k]};tout[k].n+=n;tout[k].v.add(nom)});
}
const L=Object.entries(tout).sort((a,b)=>b[1].n-a[1].n);
L.forEach(([k,x])=>console.log(String(x.n).padStart(4),' ',k,'  ←',[...x.v].slice(0,6).join(', ')+(x.v.size>6?' …':''),A.includes('detail')&&x.e?'\n        '+JSON.stringify(x.e):''));
try{fs.mkdirSync(S+'shots',{recursive:true});fs.writeFileSync(S+'shots/vert'+(ROUGE?'-rouge':'')+(BLANC?'-blanc':'')+(PALE?'-pale':'')+(VIF?'-vif':'')+(SURFOND?'-surfond':'')+(NOIR?'-noir':'')+'.json',JSON.stringify(L.map(([k,x])=>({k,n:x.n,v:[...x.v],e:x.e})),null,1))}catch(e){}
console.log(NOIR?(L.length?L.length+' sortes de texte sombre sur du vert ou du rouge':'OK   jamais de noir sur du vert ni du rouge'):SURFOND?(L.length?L.length+' sortes de texte ou d’icône colorés sur un fond de la même couleur':'OK   le contenu des fonds verts et rouges est blanc'):VIF?(L.length?L.length+' sortes de vert trop vif hors des chiffres':'OK   aucun vert plus vif que le liseré du certificat'):PALE?(L.length?L.length+' sortes de vert pâle hors des chiffres':'OK   vert pâle seulement sur les chiffres'):BLANC?(L.length?L.length+' sortes de blanc en accent':'OK   aucun blanc en accent'):L.length?L.length+' sortes de '+(ROUGE?'rouge':'vert')+' délavé':'OK   aucun '+(ROUGE?'rouge':'vert')+' délavé');
console.log(errs.length?errs.slice(0,4).join('\n'):'NO ERRORS');
await fin();
