// Aucune mention de FinancialJuice, de Forex Factory ni de TradingView à l'écran (choix de l'utilisateur, 18 octobre 2026 :
// « tu mets Minotor à chaque fois, que ce soit dans le Mode Trading ou ailleurs »). Seule reste la ligne de crédits de Mon
// profil, que demande la licence de la bibliothèque des graphiques. Le test parcourt le menu entier, une fiche de compte et sa
// séance, le Mode Trading (ses blocs, une explication de news, une annonce du calendrier, la bibliothèque), l'équation et la
// fiche d'un voyant, le cockpit Swing, la Communauté (le compositeur, l'actu macro, les news), le dictionnaire, Mon profil ;
// à chaque étape, le texte affiché et les attributs qu'on lit (bulles, libellés, liens, textes d'aide, sources des scripts).
//   node sources.mjs [largeur hauteur]   (1440 900 ; aussi 390 844)
import {ouvrir,empireGros} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {createRequire} from 'module';const require=createRequire(import.meta.url);
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8873+(W%7),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const RE=/financial ?juice|forex ?factory|trading ?view/i;
const NOW=Date.now();
// Les fonctions Vercel : le fil (un urgent, un chiffre américain, une news), l'agenda (deux annonces fortes), le Nasdaq 100 du
// jour (le relevé réel du 12 octobre 2026, lu par api/marche), l'explication sans IA ; le reste se tait (chaque bloc le dit).
const REL=JSON.parse(fs.readFileSync(new URL('./mt-biblio.json',import.meta.url),'utf8'));
const ndx=Object.assign({t:NOW},require('../../api/marche.js').ndxLire(REL.ndx));
await p.route(/\/api\/(fil|agenda|marche|taux|serie|macro|equation|explique|bougies|meteo)/,r=>{
  const u=new URL(r.request().url()),f=u.pathname.split('/').pop(),q=u.searchParams.get('q');
  const json=b=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(b)});
  if(f==='fil')return json({t:NOW,rg:1,tr:1,titres:[
    {id:'n1',t:"Fed's Waller: a rate cut in December is likely",f:'Waller (Fed) : une baisse de taux en décembre est probable',d:NOW-20*6e4,r:1,l:'https://example.org/n1'},
    {id:'n2',t:'US CPI MoM Actual 0.4% (Forecast 0.3%, Previous 0.3%)',f:'IPC américain sur un mois : 0,4 % (prévu 0,3 %)',d:NOW-35*6e4,l:'https://example.org/n2'},
    {id:'n3',t:'NVIDIA shares rise 3% in premarket trading',f:'L’action NVIDIA gagne 3 % avant l’ouverture',d:NOW-50*6e4,l:'https://example.org/n3'}]});
  if(f==='agenda')return json({t:NOW,faibles:[],sem:[{de:'2000-01-01',a:'2100-12-31'}],evts:[
    {id:'cpi',titre:'CPI m/m',pays:'USD',ts:NOW+3*36e5,impact:'High',prevu:'0.3%',prec:'0.4%'},
    {id:'nfp',titre:'Non-Farm Employment Change',pays:'USD',ts:NOW+50*36e5,impact:'High',prevu:'150K',prec:'142K'}]});
  if(f==='marche'&&q==='ndx')return json(ndx);
  if(f==='marche')return json({t:NOW,cotes:{},niveaux:{},resultats:[]});
  if(f==='explique')return json({ia:false,raison:'cle'});
  r.fulfill({status:502,contentType:'application/json',body:'{"erreur":"Source indisponible"}'});
});
await empireGros(p);await communaute(p,{});
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d}});

// Le texte affiché (les nœuds de texte d'éléments visibles) et les attributs lus ; la ligne de crédits de Mon profil exceptée.
const vus=[];
const scan=async nom=>{
  const r=await p.evaluate(src=>{
    const RE=new RegExp(src,'i'),hors=e=>!!(e&&e.closest('.pf-credits')),out=[];
    const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
    while((n=w.nextNode())){const e=n.parentElement;if(!RE.test(n.nodeValue)||hors(e)||!e.getClientRects().length)continue;
      const cs=getComputedStyle(e);if(cs.visibility!=='hidden')out.push('texte « '+n.nodeValue.trim().slice(0,80)+' »')}
    const A=['data-tip','data-st','data-a2','aria-label','title','placeholder','alt','href','src'];
    document.querySelectorAll(A.map(a=>'['+a+']').join(',')).forEach(e=>{if(hors(e))return;
      A.forEach(a=>{const v=e.getAttribute(a);if(v&&RE.test(v))out.push(a+' « '+v.slice(0,80)+' »')})});
    return out;
  },RE.source);
  vus.push(nom);
  ok(!r.length,nom+' : aucune mention'+(r.length?' — '+[...new Set(r)].slice(0,4).join(' | '):''));
};
const attendre=ms=>p.waitForTimeout(ms);

// ═══ 1. Le menu, vue par vue ═══
for(const [nom,js] of [['le tableau de bord',"switchView('home')"],['Challenges',"openPhase('challenge')"],['Financés',"openPhase('funded')"],['Live',"openPhase('live')"],
  ['la Discipline',"switchView('risk')"],['les Statistiques',"switchView('stats')"],['le Calendrier',"switchView('calendar')"],['les Objectifs',"switchView('goals')"],
  ['l’Empire',"switchView('empire')"],['la Comptabilité',"switchView('compta-global')"],['le Coffre-fort',"switchView('payout')"],['le Comparateur',"switchView('comparateur')"],
  ['Cycles',"switchView('sim')"],['Learning',"switchView('learning')"],['la bibliothèque de Learning',"switchView('learning');LRN.ray='tous';lrnOnglet('biblio')"],['le Dictionnaire',"switchView('dico')"],['la Communauté',"switchView('commu')"],['un ancien lien vers la page Macroéconomie',"switchView('macro')"]]){
  await p.evaluate(js);await attendre(900);await scan(nom);
}
ok(await p.evaluate(()=>currentView==='home'&&!document.getElementById('view-macro')),'la page Macroéconomie (ses widgets d’un autre site) n’existe plus : un ancien lien ramène à l’accueil');

// ═══ 2. Une fiche de compte et sa séance (le graphique de la séance) ═══
await p.evaluate(()=>openPhase('challenge'));await attendre(800);
await p.evaluate(()=>{const c=document.querySelector('.account-card .cpt-nom,.account-card [onclick*="openAccount"],.account-card');if(c)c.click()});await attendre(1200);
await p.evaluate(()=>{const d=document.querySelector('#modal-days .day-card .dc-head,#modal-days .day-card summary,#modal-days .day-card');if(d)d.click()});await attendre(1200);
await scan('la fiche d’un compte et sa séance ouverte');

// ═══ 3. Le Mode Trading ═══
await p.evaluate(()=>mtOuvrir());await attendre(2500);
await p.evaluate(()=>{const m=document.getElementById('mt');m.querySelectorAll('.mt-b').forEach(b=>b.scrollIntoView({block:'center'}));m.scrollTop=0});await attendre(900);
await scan('le Mode Trading (tous ses blocs)');
const salle=await p.evaluate(()=>({fil:(document.querySelector('.mt-b-fil .mt-b-h b,.mt-b-fil h2,.mt-b-fil [id^="mt-t-"]')||{}).textContent||'',
  carte:document.querySelectorAll('.mt-b-carte .mt-hm-t').length,iframe:document.querySelectorAll('#mt iframe').length,
  src:[...document.querySelectorAll('#mt .mt-src')].map(e=>e.textContent).join(' | ')}));
ok(/Le fil Minotor/.test(await p.evaluate(()=>document.getElementById('mt-b-fil').textContent))&&salle.carte>90&&!salle.iframe,
  'le fil s’appelle « Le fil Minotor », la carte du Nasdaq 100 est dessinée par Minotor ('+salle.carte+' valeurs), aucun widget d’un autre site');
await p.evaluate(()=>{const t=document.querySelector('.mt-fil .mt-fil-t');if(t)t.click()});await attendre(900);
await scan('l’explication d’une news');
ok(await p.evaluate(()=>!!document.querySelector('#mt-nx.on,#mt-nx .mt-nx-p')&&!document.querySelector('#mt-nx a[href^="http"]')),'l’explication s’ouvre, sans lien vers un autre site');
await p.evaluate(()=>{if(typeof mtNxFermer==='function')mtNxFermer()});await attendre(400);
await p.evaluate(()=>{const t=document.querySelector('.mt-cal .mt-cal-t');if(t)t.click()});await attendre(900);
await scan('l’explication d’une annonce du calendrier');
await p.evaluate(()=>{if(typeof mtNxFermer==='function')mtNxFermer()});await attendre(400);
await p.evaluate(()=>{if(typeof mtBibOuvrir==='function')mtBibOuvrir()});await attendre(1200);
await scan('la bibliothèque du Mode Trading');
await p.evaluate(()=>{if(typeof mtBibFermer==='function')mtBibFermer();mtFermer()});await attendre(800);

// ═══ 4. L'équation du risque ═══
await p.evaluate(()=>ouvrirRituel());await attendre(1500);
await p.evaluate(()=>{const c=document.querySelector('#eq-cfg .eq-cfg-passer,#eq-cfg [data-f="cfg-passer"]');if(c)c.click()});await attendre(800);
await scan('l’équation du risque');
await p.evaluate(()=>{if(typeof eqVoir==='function')eqVoir('macro')});await attendre(900);
await scan('la fiche du contexte macro');
await p.evaluate(()=>{if(typeof eqVoir==='function')eqVoir('jour')});await attendre(700);
await scan('la fiche du jour');
await p.evaluate(()=>fermerRituel());await attendre(600);

// ═══ 5. Le cockpit Swing ═══
await p.evaluate(()=>{switchView('home');jdModeChoisir('swing',{sans:1})});await attendre(2500);
await p.evaluate(()=>{const s=document.getElementById('sw');if(s)s.querySelectorAll('section,[id^="sw-"]').forEach(b=>b.scrollIntoView({block:'center'}))});await attendre(900);
await scan('le cockpit Swing');
await p.evaluate(()=>jdModeChoisir('scalping',{sans:1}));await attendre(800);

// ═══ 6. La Communauté : le compositeur, une séance, l'actu macro (annonces et news) ═══
await p.evaluate(()=>{switchView('commu');soc.onglet='fil';renderCommu()});await attendre(1800);
await p.evaluate(()=>{sfComposer(true)});await attendre(1500);
await scan('le compositeur, une séance jointe');
await p.evaluate(()=>{cmJoindre('macro')});await attendre(1500);
await scan('l’actu macro : les annonces');
await p.evaluate(()=>{sf.macOng='news';renderCommu()});await attendre(800);
await scan('l’actu macro : les news');
await p.evaluate(()=>{cmDetacher()});await attendre(400);

// ═══ 7. Learning : le dictionnaire, les leçons ═══
await p.evaluate(()=>switchView('dico'));await attendre(900);
const dc=await p.evaluate(()=>({tv:typeof dicoTerme==='function'&&!!DICO_TERMES.find(t=>/tradingview/i.test(t.i+t.t+t.d)),cc:(DICO_TERMES.find(t=>t.i==='contrat-continu')||{}).d||''}));
ok(!dc.tv&&/graphiques de Minotor/.test(dc.cc),'le dictionnaire : plus de fiche TradingView ; « Contrat continu » parle des graphiques de Minotor');
await p.evaluate(()=>{const q=document.getElementById('lrn-q');q.focus();q.value='contrat continu';q.dispatchEvent(new Event('input',{bubbles:true}))});await attendre(500);
await p.evaluate(()=>{if(typeof dicoOuvrir==='function')dicoOuvrir('contrat-continu')});await attendre(700);
await scan('la fiche « Contrat continu »');
await p.keyboard.press('Escape');await attendre(300);
// les leçons qui parlent des news, du calendrier, des graphiques et des annonces : jamais le nom d'un autre site
for(const id of ['ma-news','ma-calendrier','lm-bougies','st-annonces','ann-cpi']){await p.evaluate(id=>lrnOuvrir(id),id);await attendre(700);await scan('la leçon « '+id+' » de Learning')}
await p.evaluate(()=>switchView('learning'));await attendre(300);

// ═══ 8. Mon profil : la seule ligne de crédits ═══
await p.evaluate(()=>openSettings());await attendre(900);
await scan('Mon profil (hors crédits)');
const cr=await p.evaluate(()=>{const c=document.querySelector('.pf-credits');return c?{t:c.textContent,lien:(c.querySelector('a')||{}).href||''}:null});
ok(cr&&/Lightweight Charts/.test(cr.t)&&/licence Apache 2\.0/.test(cr.t)&&/^https:\/\/www\.tradingview\.com\/?$/.test(cr.lien),
  'les crédits de la bibliothèque des graphiques, à un seul endroit (« '+(cr&&cr.t.slice(0,60))+'… »)');
await p.evaluate(()=>closeSettings());

ok(!errs.length,'aucune erreur de la page'+(errs.length?' — '+errs.slice(0,3).join(' | '):''));
console.log(vus.length+' étapes parcourues');
await fin();
