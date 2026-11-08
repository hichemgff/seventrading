// Le marché des traders du Pass (outils/communaute/pass-marche.js ; 31 octobre 2026, le Pass inspiré du Prop Pass de Lucid, lot 4) :
// dans la Néo-Agora, la sous-navigation (la vitrine des dieux inchangée), vendre (le dépôt d'abord, puis l'annonce ; les bornes,
// cinq annonces au plus, l'objet porté, les objets liés, le profil privé), la vente réglée (la dîme d'Hermès, aucun double crédit,
// rv seulement depuis une session suivante, l'annonce effacée une fois réglée des deux côtés), acheter (la réserve, la
// transaction, la course perdue, déjà à toi, les Mint’or qui manquent), la reprise après une coupure, retirer et l'annonce
// expirée, les offres (faire, la réservation de 24 h, acheter au prix de l'offre, un tiers refusé, accepter, refuser, retirer),
// le repli sans les règles Firestore, l'interface (le clavier, la recherche, les genres, le tri, rien de natif, rien qui déborde) ;
// depuis la relecture : le filtre de la vitrine au clavier, un geste à la fois (double clic), l'écoute coupée par le menu, le focus
// gardé, les meilleures affaires, le prix plancher, un pseudo long, les bandes au téléphone, la fin d'une réservation, 360 px.
// Les clés secrètes (le groupe 7 de la spécification) sont du lot 2 (pass-cles.js).
//   node passmarche.mjs [largeur hauteur]   (1440 900 ; aussi 390 844 ; JD_CLAIR=1 : en clair)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {passDemo} from './passdemo.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,errs,fin}=await ouvrir(9110+(W%11),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const clair=process.env.JD_CLAIR==='1'?'_clair':'';
const shot=async n=>{await p.evaluate(()=>{const n=document.getElementById('psm-nav');if(n){const y=n.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(document.getElementById('ps')).getPropertyValue('--ps-pile'))||120)-10;scrollTo(0,Math.max(0,y))}});
  await p.waitForTimeout(250);await p.screenshot({path:S+'shots/passmarche_'+n+'_'+W+clair+'.png'})};
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const sp=s=>String(s||'').replace(/[\s  ]+/g,' ').trim();
// Les tâches du Minotor Pass qui se cochent toutes seules (7 novembre 2026) sont coupées : les Mint’or de ce test restent les siens.
await p.evaluate(()=>{window.JD_TACHES_AUTO=false});
await empireGros(p);await communaute(p,{dm:true});await passDemo(p,{marche:true});
await p.evaluate(()=>{switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu();});
await p.waitForTimeout(2600);
// Des Mint’or et des objets à échanger ; un cadre porté (Pourpre de Tyr) ; un objet de la piste (Ardoise d'hoplite).
await p.evaluate(()=>{const P=psEtat();P.dr=20000;['c-pourpre','b-aube','q-calme','t-scalpeur','k-marbre','c-marbre','c-bronze','c-ardoise'].forEach(id=>P.inv[id]=1);
  P.eq.c='c-pourpre';psChange(true)});
const deborde=async(sel)=>p.evaluate(sel=>{const W=document.documentElement.clientWidth;
  const coupe=e=>{for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){const o=getComputedStyle(a).overflowX;if(o==='hidden'||o==='clip'){const r=a.getBoundingClientRect();return r.left>=-1&&r.right<=W+1}}return false};
  return [...document.querySelectorAll(sel)].filter(e=>{if(e.closest('#ps-piste,.ps-tabs,.ps-seg'))return false;const r=e.getBoundingClientRect();return r.width>0&&(r.right>W+1||r.left<-1)&&!coupe(e)}).slice(0,6).map(e=>(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)+'').join(' | ')},sel);
const controle=async(nom)=>{
  const R=await p.evaluate(()=>({t:document.querySelectorAll('#ps [title],#soc-host [title],.jda-ov [title]').length,
    hx:document.documentElement.scrollWidth-document.documentElement.clientWidth,
    nat:document.querySelectorAll('#ps select,#ps input[type=checkbox]:not([hidden])').length,
    usd:/\$\s?\d|\d\s?\$/.test((document.getElementById('psm-page')||{}).textContent||'')}));  // un montant (le « $ » dessiné dans l'aperçu d'un habillage de certificat n'en est pas un)
  ok(R.t===0&&R.nat===0,nom+' : aucune bulle title, rien de natif');
  ok(R.hx<=1,nom+' : pas de défilement horizontal ('+R.hx+')');
  ok(!R.usd,nom+' : aucun montant en dollars');
  const d=await deborde('#ps *');ok(!d,nom+' : rien ne sort de l’écran'+(d?' ('+d+')':''));
};
const page=async k=>{await p.evaluate(k=>psmPage(k),k);await p.waitForTimeout(450)};
const regler=async s=>p.evaluate(async s=>{if(s)PSM.sess=s;PSM.regle=null;return await psmRegler(true)},s);
const fenetre=async()=>{await p.waitForSelector('.jda-ov',{timeout:5000});await p.waitForTimeout(250);return p.evaluate(()=>{const o=[...document.querySelectorAll('.jda-ov')].pop();return o?o.textContent:''})};
const repondre=async lib=>{await p.evaluate(l=>{const o=[...document.querySelectorAll('.jda-ov')].pop();const b=[...o.querySelectorAll('button')].find(x=>x.textContent.trim()===l)||(l===''?o.querySelector('button'):null);b.click()},lib);await p.waitForTimeout(500)};
const trace=async o=>p.evaluate(o=>{const M=psEtat().mk;const k=Object.keys(M).find(k=>M[k]&&M[k].o===o);return k?Object.assign({lid:k},M[k]):null},o);
const db=async k=>p.evaluate(k=>__db[k]?JSON.parse(JSON.stringify(__db[k])):null,k);
const etat=async()=>p.evaluate(()=>{const P=psEtat();return {dr:P.dr,inv:Object.assign({},P.inv),eq:Object.assign({},P.eq),tx0:P.tx[0]&&Object.assign({},P.tx[0])}});

/* ── 0. La Néo-Agora : la sous-navigation, la vitrine des dieux inchangée ── */
await p.evaluate(()=>psOuvrir('agora'));await p.waitForTimeout(1400);
let R=await p.evaluate(()=>({tabs:[...document.querySelectorAll('#psm-nav [role=tab]')].map(b=>b.getAttribute('aria-label')),sel:(document.querySelector('#psm-nav [aria-selected=true]')||{}).id,
  agc:document.querySelectorAll('#ps .ps-agc').length,sp:(document.querySelector('#ps .ps-une .ps-px em')||{}).textContent,pan:(document.getElementById('psm-page')||{}).getAttribute&&document.getElementById('psm-page').getAttribute('role')}));
ok(R.tabs.length===5&&/^La vitrine des dieux/.test(R.tabs[0])&&/^Le marché des traders/.test(R.tabs[1])&&R.tabs[2]==='Vendre'&&R.tabs[3]==='Mes ventes'&&/^Offres/.test(R.tabs[4]),'la sous-navigation : vitrine, marché, vendre, mes ventes, offres ('+R.tabs.join(' | ')+')');
ok(R.sel==='psm-t-vitrine'&&R.agc===6&&R.sp==='−20 %'&&R.pan==='tabpanel','la vitrine des dieux par défaut, inchangée (six objets, la une à −20 %)');
// le filtre de la vitrine au clavier : la sous-navigation (un .ps-seg sans radios) est avant lui, le focus suit quand même
await p.evaluate(()=>{const g=[...document.querySelectorAll('#ps [role=radiogroup]')].find(x=>x.getAttribute('aria-label')==='Filtrer la Néo-Agora');g.querySelector('[aria-checked=true]').focus()});
await p.keyboard.press('ArrowRight');await p.waitForTimeout(350);
R=await p.evaluate(()=>({ag:PSU.ag,f:(document.activeElement||{}).textContent,dans:!!(document.activeElement&&document.activeElement.closest('[aria-label="Filtrer la Néo-Agora"]'))}));
await p.keyboard.press('ArrowRight');await p.waitForTimeout(350);
let R0=await p.evaluate(()=>({ag:PSU.ag,f:(document.activeElement||{}).textContent}));
await p.evaluate(()=>{PSU.ag='tout';psOnglet('agora')});
ok(R.ag==='cadre'&&R.f==='Cadres'&&R.dans&&R0.ag==='banniere'&&R0.f==='Bannières','le filtre de la vitrine au clavier, sous la sous-navigation : → Cadres puis → Bannières, le focus suit ('+R.f+', '+R0.f+')');

/* ── 1. Vendre : le dépôt, puis l'annonce ── */
await page('vendre');
R=await p.evaluate(()=>{const ids=[...document.querySelectorAll('#ps .psm-ob')].map(b=>(b.getAttribute('onclick').match(/'([^']+)'/)||[])[1]);
  const porte=document.querySelector('#ps .psm-ob[onclick*="c-pourpre"]');return {ids,porte:porte&&/Porté/.test(porte.textContent)}});
ok(R.ids.includes('q-calme')&&R.ids.includes('b-aube')&&!R.ids.some(id=>['c-verre','b-nuit','t-apprenti','q-plan','k-labyrinthe','c-ardoise'].includes(id)),'« Vendre » : tes objets échangeables, sans les objets de départ ni ceux de la piste');
ok(R.porte,'l’objet porté est grisé et dit « Porté »');
await p.evaluate(()=>psmChoisir('c-pourpre'));await p.waitForTimeout(400);
R=await p.evaluate(async()=>({note:(document.querySelector('#psm-f .psm-note')||{}).textContent||'',bt:!!document.querySelector('#psm-f .psm-note button'),r:await psmVendre('c-pourpre',4000)}));
ok(/Tu le portes : choisis-en un autre d’abord/.test(R.note)&&R.bt&&R.r.err==='porte','un objet porté : « Tu le portes : choisis-en un autre d’abord » et « Le retirer »');
await p.evaluate(()=>document.querySelector('#psm-f .psm-note button').click());await p.waitForTimeout(400);
R=await p.evaluate(()=>({c:psEtat().eq.c||'',note:!!document.querySelector('#psm-f .psm-note')}));
ok(!R.c&&!R.note,'« Le retirer » : il n’est plus porté, il peut se vendre');
R=await p.evaluate(async()=>({bas:await psmVendre('q-calme',500),haut:await psmVendre('q-calme',4510),inv:psEtat().inv['q-calme'],
  n:Object.keys(psEtat().mk).length,B:psmBornes('q-calme')}));
ok(R.bas.err==='bornes'&&R.haut.err==='bornes'&&R.inv===1&&R.n===0&&R.B.min===600&&R.B.max===4500,'les bornes : de 40 % à 300 % du prix de référence (600 à 4 500 pour un Titan), refusées au-delà');
await p.evaluate(()=>psmChoisir('q-calme'));await p.waitForTimeout(400);
await p.fill('#psm-px','500');await p.waitForTimeout(150);
R=await p.evaluate(()=>({e:document.getElementById('psm-px-e').textContent,inv:document.getElementById('psm-px').getAttribute('aria-invalid')}));
ok(sp(R.e)==='Entre 600 Mint’or et 4 500 Mint’or'&&R.inv==='true','le formulaire le dit : « Entre 600 Mint’or et 4 500 Mint’or »');
await p.fill('#psm-px','1500');await p.waitForTimeout(150);
R=await p.evaluate(()=>({e:document.getElementById('psm-px-e').textContent,d:document.getElementById('psm-dime').textContent,n:document.getElementById('psm-net').textContent,
  ref:(document.querySelector('#psm-f .psm-f-ref')||{}).textContent}));
ok(!R.e&&sp(R.d)==='−150'&&sp(R.n)==='1 350'&&/Prix de référence/.test(R.ref),'le prix de référence, la dîme d’Hermès (−150) et ce que tu recevras (1 350)');
// le profil privé ne vend pas
R=await p.evaluate(async()=>{const S=getUserData().social;S.prive=true;const r=await psmVendre('q-calme',1500);psOnglet('agora');
  const n=(document.querySelector('#ps .psm-sec-v .psm-note')||{}).textContent||'';S.prive=false;psOnglet('agora');return {r,n,ach:(S.prive=true,psmPseudoAch()),fin:(S.prive=false)}});
ok(R.r.err==='prive'&&/Passe ton profil en public pour vendre : le marché montre ton pseudo/.test(R.n)&&R.ach==='Un trader','un profil privé ne vend pas (il le dit) mais achète, sous « Un trader »');
await p.evaluate(()=>{PSM.choix='';psmChoisir('q-calme')});await p.waitForTimeout(300);
await p.fill('#psm-px','1500');
await shot('vendre');
await p.evaluate(()=>document.querySelector('#psm-f .psm-go').click());
await p.waitForFunction(()=>PSU.ag2==='ventes',null,{timeout:6000}).catch(()=>{});await p.waitForTimeout(400);
const T1=await trace('q-calme');
R=await p.evaluate(lid=>({inv:psEtat().inv['q-calme'],tx:psEtat().tx[0]&&psTxLib(psEtat().tx[0]),ag2:PSU.ag2,poss:psPossede(psEtat(),'q-calme'),
  vu:!!document.querySelector('#ps .psm-sec-env [onclick*="psmRetirerClic(\''+lid+'\')"]')}),T1&&T1.lid);
const A1=T1&&await db('marche/'+T1.lid);
ok(T1&&T1.k==='v'&&T1.e==='ouvert'&&!R.inv&&R.poss,'vendre : l’objet quitte le trésor, sa trace est « ouvert » (il compte encore comme possédé)');
ok(A1&&Object.keys(A1).sort().join(',')==='cree,etat,exp,o,px,r,t,v,vend,vps'&&A1.vend==='moi'&&A1.vps==='TomJedusor'&&A1.o==='q-calme'&&A1.t==='citation'&&A1.r==='rare'
  &&A1.px===1500&&A1.etat==='ouvert'&&A1.v===1&&A1.exp-A1.cree===7*864e5,'l’annonce marche/{lid} : ses dix champs, le prix, 7 jours ('+(A1&&Object.keys(A1).join(','))+')');
ok(/mis en vente$/.test(R.tx||'')&&R.ag2==='ventes'&&R.vu,'le Grand Livre (« … mis en vente ») et « Mes ventes » qui la montre, avec « Retirer »');
R=await p.evaluate(async()=>{const r=[];for(const [id,px] of [['b-aube',600],['t-scalpeur',600],['k-marbre',1500],['c-marbre',600]])r.push((await psmVendre(id,px)).ok?1:0);
  const six=await psmVendre('c-bronze',600);PSU.ag2='vendre';psOnglet('agora');return {r,six,n:psmEnVente(psEtat()).length,note:(document.querySelector('#ps .psm-sec-v .psm-note')||{}).textContent||''}});
ok(R.r.join('')==='1111'&&R.n===5&&R.six.err==='max'&&/Tu as déjà 5 objets en vente/.test(R.note),'cinq annonces au plus (la sixième refusée, la page le dit)');
await controle('vendre');
// Le Trésor (pass-carte.js) : un objet déposé au marché reste à toi — « En vente · Δ 1 500 » et « Mes ventes », jamais un cadenas ni
// « Pas encore à toi » ; il compte dans « Seulement les miens » (psmDepot). Un objet qu'on n'a pas dit ce que le marché en a
// (psmAnnoncesDe, la liste lue quand le Trésor s'ouvre) et « Trouver d'autres » ouvre le marché sur son genre.
await p.evaluate(()=>{PSU.col='citation';PSU.rar='tout';PSU.miens=false;PSU.vu='q-calme';psOnglet('collection')});await p.waitForTimeout(900);
R=await p.evaluate(()=>{const c=document.querySelector('#ps .ps-ob[data-id="q-calme"]');
  const r={dep:!!c&&c.classList.contains('dep')&&!c.classList.contains('non'),txt:c?c.textContent:'',lien:!!(c&&c.querySelector('button.ps-lien[onclick*="psmPage"]')),
    verrou:!!(c&&c.querySelector('.ps-ob-v .ps-ic')&&/lock/.test(c.querySelector('.ps-ob-v').innerHTML)),ap:(document.querySelector('#psc-apc .psc-ap-t em')||{}).textContent||'',
    mv:(document.querySelector('#psc-apc #psc-ap-mv')||{}).textContent||'',ou:(document.querySelector('#psc-apc .psc-ap-ou b')||{}).textContent||''};
  PSU.miens=true;psOnglet('collection');r.miens=!!document.querySelector('#ps .ps-ob[data-id="q-calme"]');PSU.miens=false;psOnglet('collection');return r});
ok(R.dep&&/En vente/.test(R.txt)&&/1\s500/.test(R.txt)&&R.lien&&!/Pas encore/.test(R.ap)&&/en vente au marché/.test(R.ap)&&/Mes ventes/.test(R.mv)&&/En vente au marché des traders/.test(R.ou)&&R.miens,
  'le Trésor : l’objet déposé reste à toi (« En vente · Δ 1 500 », « Mes ventes ») et compte dans « Seulement les miens »');
await p.evaluate(()=>document.querySelector('#ps .ps-ob[data-id="q-calme"] button.ps-lien').click());await p.waitForTimeout(500);
ok(await p.evaluate(()=>PSU.onglet==='agora'&&PSU.ag2==='ventes'),'« Mes ventes » depuis le Trésor');
await p.evaluate(()=>{PSM.sondeT=0;PSM.liste=null;PSU.col='banniere';PSU.vu='b-egee';psOnglet('collection')});
await p.waitForFunction(()=>Array.isArray(PSM.liste),null,{timeout:6000}).catch(()=>{});await p.waitForTimeout(600);
R=await p.evaluate(()=>({mv:(document.querySelector('#psc-apc #psc-ap-mv')||{}).textContent||'',a:psEtat().inv['b-egee']?1:0,M:JSON.stringify(psmAnnoncesDe('b-egee'))}));
ok(!R.a&&/1 annonce au marché dès/.test(R.mv)&&/1\s200/.test(R.mv)&&R.M==='{"n":1,"min":1200}','un objet qu’on n’a pas : « 1 annonce au marché dès Δ 1 200 » (la liste lue quand le Trésor s’ouvre)');
await p.evaluate(()=>document.querySelector('#psc-apc #psc-ap-mv').click());await p.waitForTimeout(700);
ok(await p.evaluate(()=>PSU.onglet==='agora'&&PSU.ag2==='marche'&&PSM.genre==='banniere'),'un clic : le marché des traders, sur les bannières');
await p.evaluate(()=>{PSM.genre='tout';PSU.vu=''});

/* ── 2. La vente réglée : la dîme d'Hermès, aucun double crédit, rv à la session suivante ── */
const L1=T1.lid;
// « Le marchand d'Hermès » (un travail de la saison, lot 5) compte les échanges aboutis : psSai(P).mk, une fois par vente réglée et
// par achat reçu, jamais au règlement suivant.
const mk=async()=>p.evaluate(()=>{const C=psCalc();return {sai:psSai(C.P,C.S).mk,trv:(psTravauxDe(C).find(e=>e.x.id==='tr-marchand')||{}).v}});
const MK0=await mk();
await p.evaluate(lid=>{Object.assign(__db['marche/'+lid],{etat:'vendu',ach:'u2',aps:'Eyniss',vendu:Date.now(),pxv:1500})},L1);
let E0=await etat();
await regler();
R=await p.evaluate(lid=>{const P=psEtat(), N=notifEtat(getUserData()), x=N.liste.find(y=>y.quoi==='mk-vente'&&y.lid===lid), C=x&&ntfContenu(x);
  return {dr:P.dr,e:P.mk[lid].e,n:P.mk[lid].n,tx:psTxLib(P.tx[0]),txdr:P.tx[0].dr,v:P.tot.ventes,mk:psSai(P).mk,C:C&&{t:C.t,b:C.b.replace(/<[^>]+>/g,''),a:C.a.join('/')}}},L1);
ok(R.dr===E0.dr+1350&&R.e==='paye'&&R.n===1350,'la vente se règle : +1 350 Mint’or (1 500 moins la dîme d’Hermès, brûlée), la trace « paye »');
ok(/vendu à Eyniss$/.test(R.tx)&&R.txdr===1350&&R.v===1&&R.mk>=1,'le Grand Livre (« … vendu à Eyniss », +1 350), tot.ventes et le compteur de la saison');
ok(R.C&&R.C.t==='Vendu'&&/est parti à Eyniss : \+1 350 Mint’or \(après la dîme d’Hermès\)/.test(sp(R.C.b))&&R.C.a==='pass/agora/ventes','la notification : « Vendu · … est parti à Eyniss : +1 350 Mint’or (après la dîme d’Hermès) », vers « Mes ventes »');
E0=await etat();await regler();
R=await p.evaluate(lid=>({dr:psEtat().dr,rv:(__db['marche/'+lid]||{}).rv}),L1);
ok(R.dr===E0.dr&&R.rv===undefined,'une deuxième course : aucun double crédit ; rv attend une session suivante');
await regler('session-2');
R=await p.evaluate(lid=>({rv:(__db['marche/'+lid]||{}).rv,e:psEtat().mk[lid].e}),L1);
ok(R.rv===true&&R.e==='fini','un « rechargement » (une autre session) : rv:true écrit, la trace « fini »');
await p.evaluate(lid=>{__db['marche/'+lid].ra=true},L1);await regler();
ok(!(await db('marche/'+L1)),'réglée des deux côtés (ra et rv) : l’annonce s’efface');
{const M=await mk();ok(M.sai===MK0.sai+1&&M.trv===Math.min(3,M.sai),'« Le marchand d’Hermès » : la vente compte une fois ('+MK0.sai+' → '+M.sai+'), même après trois règlements');}

/* ── 3. Acheter ── */
await page('marche');
await p.waitForFunction(()=>PSM.liste&&document.querySelectorAll('#ps .psm-a').length>0,null,{timeout:6000}).catch(()=>{});
E0=await etat();
// un double clic (40 ms) : une seule fenêtre, rien en file, aucune seconde fenêtre après la réponse
await p.evaluate(()=>{const b=document.querySelector('#ps .psm-a[data-lid="u3-egee"] .psm-a-b .ps-recl');b.click();setTimeout(()=>b.click(),40)});
let dlg=await fenetre();
R=await p.evaluate(()=>({ov:document.querySelectorAll('.jda-ov').length,file:JDA.file.length}));
ok(/Acheter Égée de liquidité \?/.test(dlg)&&/Tu paies 1 200 Mint’or à SniperNQ\. L’objet entre dans ton trésor\./.test(sp(dlg)),'acheter demande confirmation dans une fenêtre de l’app (« Tu paies 1 200 Mint’or à SniperNQ »)');
await repondre('Acheter');await p.waitForTimeout(500);
R0=await p.evaluate(()=>({ov:document.querySelectorAll('.jda-ov').length,file:JDA.file.length}));
ok(R.ov===1&&R.file===0&&R0.ov===0&&R0.file===0,'un double clic sur « Acheter » n’ouvre qu’une fenêtre (aucune en file, aucune après)');
const T3=await trace('b-egee');const A3=await db('marche/u3-egee');
R=await p.evaluate(()=>({dr:psEtat().dr,inv:psEtat().inv['b-egee'],tx:psTxLib(psEtat().tx[0]),txdr:psEtat().tx[0].dr,am:psEtat().tot.achatsM}));
ok(R.dr===E0.dr-1200&&R.inv===1&&T3&&T3.k==='a'&&T3.e==='recu','acheté : 1 200 Mint’or débités, l’objet dans le trésor, la trace « recu »');
ok(A3&&A3.etat==='vendu'&&A3.ach==='moi'&&A3.aps==='TomJedusor'&&A3.pxv===1200&&Number.isInteger(A3.vendu),'l’annonce : vendue (ach, aps, vendu, pxv) par une transaction ('+(await p.evaluate(()=>window.__tx||0))+')');
ok(/acheté à SniperNQ$/.test(R.tx)&&R.txdr===-1200&&R.am===1,'le Grand Livre (« … acheté à SniperNQ », −1 200) et tot.achatsM');
await regler();ok(!(await db('marche/u3-egee')).ra,'ra attend une session suivante');
await regler('session-3');
R=await p.evaluate(()=>({ra:__db['marche/u3-egee'].ra,e:psEtat().mk['u3-egee'].e}));
ok(R.ra===true&&R.e==='fini','la session suivante : ra:true écrit, la trace « fini »');
{const M=await mk();ok(M.sai===MK0.sai+2&&M.trv===Math.min(3,M.sai),'« Le marchand d’Hermès » : l’achat compte une fois aussi ('+M.sai+' échanges)');}
// son « Y aller › » (l'onglet Défis) mène au marché des traders lui-même
R=await p.evaluate(()=>{PSU.ag2='vitrine';psOnglet('defis');const b=[...document.querySelectorAll('#ps .ps-trv')].find(li=>/Le marchand d’Hermès/.test(li.textContent)), a=b&&[...b.querySelectorAll('button')].find(x=>/Y aller/.test(x.textContent));
  if(a)a.click();return {a:!!a,o:PSU.onglet,ag:PSU.ag2}});
ok(R.a&&R.o==='agora'&&R.ag==='marche','« Le marchand d’Hermès » : « Y aller › » ouvre le marché des traders');
// la course perdue : un autre trader l'achète entre la lecture et l'écriture
await page('marche');
E0=await etat();
await p.evaluate(()=>{window.__txAvant=()=>{Object.assign(__db['marche/u3-patient'],{etat:'vendu',ach:'u5',aps:'Marco.ES',vendu:Date.now(),pxv:1500})}});
await p.evaluate(()=>{psmAcheterClic('u3-patient')});
await fenetre();await repondre('Acheter');
dlg=await fenetre().catch(()=>'');
R=await p.evaluate(()=>({dr:psEtat().dr,t:!!psEtat().mk['u3-patient'],inv:psEtat().inv['t-patient']}));
ok(/Quelqu’un l’a acheté juste avant toi : tes Mint’or te sont rendus\./.test(dlg)&&R.dr===E0.dr&&!R.t&&!R.inv,'la course perdue : « Quelqu’un l’a acheté juste avant toi : tes Mint’or te sont rendus. », rien de perdu');
await repondre('');
// déjà à toi ; les Mint’or qui manquent
R=await p.evaluate(async()=>{const now=Date.now();__db['marche/u4-egee']={v:1,vend:'u4',vps:'LeaScalp',o:'b-egee',t:'banniere',r:'rare',px:1300,cree:now,exp:now+5*864e5,etat:'ouvert'};
  window.__relancer();await new Promise(r=>setTimeout(r,300));
  return {r:await psmAcheter(psmLire('u4-egee',__db['marche/u4-egee'])),vu:(document.querySelector('#ps .psm-a[data-lid="u4-egee"] .psm-a-b')||{}).textContent||''}});
ok(R.r.err==='deja'&&/À toi/.test(R.vu),'un objet déjà à toi : refusé, la carte dit « À toi »');
R=await p.evaluate(async()=>{const P=psEtat(), dr=P.dr;P.dr=100;psOnglet('agora');await new Promise(r=>setTimeout(r,200));
  const b=document.querySelector('#ps .psm-a[data-lid="u5-pourpre"] .psm-a-b .ps-recl');
  const r=await psmAcheter(psmLire('u5-pourpre',__db['marche/u5-pourpre']));
  psmAcheterClic('u5-pourpre',b);await new Promise(r=>setTimeout(r,250));
  const t=(document.getElementById('ps-toast')||{}).textContent||'';P.dr=dr;psChange(true);
  return {off:b&&b.getAttribute('aria-disabled'),tip:b&&b.getAttribute('data-tip'),r,t}});
ok(R.off==='true'&&sp(R.tip)==='Il te manque 8 900 Mint’or'&&R.r.err==='dr'&&R.r.manque===8900&&/Il te manque 8 900 Mint’or/.test(sp(R.t)),'les Mint’or qui manquent : « Il te manque 8 900 Mint’or » (le bouton, le geste)');
await controle('le marché');

/* ── 4. La reprise après une coupure (traces d'une session d'avant) ── */
R=await p.evaluate(async()=>{const P=psEtat(), now=Date.now(), vieux=now-36e5, J=864e5, out={};
  // (a) un dépôt « envoi » sans annonce → l'objet revient
  delete P.inv['c-meandre'];P.mk['moi-vieux1']={k:'v',o:'c-meandre',px:2000,ts:vieux,e:'envoi',s:'vieille',tc:vieux};
  // (b) une annonce ouverte sans trace, l'objet dans le trésor → il retourne au dépôt
  P.inv['b-sable']=1;__db['marche/moi-sans']={v:1,vend:'moi',vps:'TomJedusor',o:'b-sable',t:'banniere',r:'commun',px:300,cree:now-6e5,exp:now+6*J,etat:'ouvert'};
  // (c) une réserve « envoi » et l'annonce pas vendue → les Mint’or reviennent
  out.dr0=P.dr;P.dr-=9000;P.mk['u5-pourpre']={k:'a',o:'b-pourpre',px:9000,ts:vieux,e:'envoi',s:'vieille',tc:vieux};
  // (d) un achat abouti sans trace → payé et reçu
  __db['marche/u4-veilleur']={v:1,vend:'u4',vps:'LeaScalp',o:'t-veilleur',t:'titre',r:'peucommun',px:900,cree:now-5*J,exp:now+2*J,etat:'vendu',ach:'moi',aps:'TomJedusor',vendu:now-6e4,pxv:900};
  psChange(true);PSM.regle=null;await psmRegler(true);
  const Q=psEtat();
  return Object.assign(out,{a:[Q.inv['c-meandre'],Q.mk['moi-vieux1']&&Q.mk['moi-vieux1'].e],b:[!!Q.inv['b-sable'],Q.mk['moi-sans']&&Q.mk['moi-sans'].e],
    c:!!Q.mk['u5-pourpre'],dr:Q.dr,d:[Q.inv['t-veilleur'],Q.mk['u4-veilleur']&&Q.mk['u4-veilleur'].e]})});
ok(R.a[0]===1&&R.a[1]==='rendu','reprise : un dépôt d’une session d’avant sans annonce → l’objet revient');
ok(!R.b[0]&&R.b[1]==='ouvert','reprise : une annonce ouverte sans trace, l’objet dans le trésor → il retourne au dépôt');
ok(!R.c&&R.dr===R.dr0-900,'reprise : une réserve sans achat abouti → les 9 000 Mint’or reviennent ; un achat abouti sans trace → payé (900)');
ok(R.d[0]===1&&R.d[1]==='recu','reprise : l’achat abouti sans trace → l’objet reçu, la trace « recu »');

/* ── 5. Retirer ; l'annonce expirée ── */
await page('ventes');
const Ta=await trace('b-aube');
await p.evaluate(lid=>{const b=document.querySelector('#ps [onclick*="psmRetirerClic(\''+lid+'\')"]');b.click();b.click()},Ta.lid);
dlg=await fenetre();R=await p.evaluate(()=>({ov:document.querySelectorAll('.jda-ov').length,file:JDA.file.length}));
ok(/Retirer .* du marché \?/.test(dlg)&&R.ov===1&&R.file===0,'retirer demande confirmation (une seule fenêtre au double clic)');
await repondre('Retirer');await p.waitForTimeout(500);
R=await p.evaluate(lid=>({inv:psEtat().inv['b-aube'],e:psEtat().mk[lid].e,tx:psTxLib(psEtat().tx[0])}),Ta.lid);
ok(R.inv===1&&R.e==='rendu'&&/revenu dans ton trésor$/.test(R.tx)&&!(await db('marche/'+Ta.lid)),'retirer : l’objet revient, l’annonce s’efface, le Grand Livre le dit');
const Ts=await trace('t-scalpeur');
await p.evaluate(lid=>{__db['marche/'+lid].exp=Date.now()-1000},Ts.lid);await regler();
R=await p.evaluate(lid=>({inv:psEtat().inv['t-scalpeur'],e:psEtat().mk[lid].e}),Ts.lid);
ok(R.inv===1&&R.e==='rendu'&&!(await db('marche/'+Ts.lid)),'une annonce expirée : retirée, l’objet revient');
// Les ambiances, retirées du Pass le 8 novembre 2026 : une annonce d'ambiance déjà au marché ne bloque rien. Elle ne se montre plus ;
// la mienne me revient comme une annonce retirée (l'objet au trésor, sans effet, rien de remboursé) et l'offre reçue pour elle est
// refusée ; celle d'un autre trader n'est pas touchée (rien ne s'écrit chez les autres), elle ne s'achète plus.
R=await p.evaluate(async()=>{const P=psEtat(), now=Date.now(), J=864e5;
  P.mk['moi-amb']={k:'v',o:'m-tyr',px:3000,ts:now-J,e:'ouvert',s:'vieille',tc:now-J};delete P.inv['m-tyr'];
  __db['marche/moi-amb']={v:1,vend:'moi',vps:'TomJedusor',o:'m-tyr',t:'ambiance',r:'rare',px:3000,cree:now-J,exp:now+6*J,etat:'ouvert'};
  __db['marcheOffres/o-amb']={de:'u4',dps:'LeaScalp',a:'moi',lid:'moi-amb',o:'m-tyr',px:2000,cree:now-6e4,etat:'ouverte'};
  __db['marche/u4-amb']={v:1,vend:'u4',vps:'LeaScalp',o:'m-cnossos',t:'ambiance',r:'legendaire',px:9000,cree:now-J,exp:now+6*J,etat:'ouvert'};
  const autre=JSON.stringify(__db['marche/u4-amb']), dr=P.dr, n=psNbObjets(P);
  psChange(true);PSM.regle=null;await psmRegler(true);
  const Q=psEtat(), lu=psmLire('u4-amb',__db['marche/u4-amb']);
  return {inv:Q.inv['m-tyr'],e:Q.mk['moi-amb']&&Q.mk['moi-amb'].e,annonce:!!__db['marche/moi-amb'],offre:(__db['marcheOffres/o-amb']||{}).etat,
    autre:JSON.stringify(__db['marche/u4-amb'])===autre,dr:Q.dr===dr,n:psNbObjets(Q)===n,vis:psmVisible(lu),achat:(await psmAcheter(lu)).err,
    badge:psmBadge(),tx:psTxRetire(Q.tx.find(t=>t.k==='mk-retour'&&t.o==='m-tyr')||{})}});
ok(R.inv===1&&R.e==='rendu'&&!R.annonce&&R.dr&&R.n,'une ambiance en vente : son annonce se retire, l’objet revient au trésor (sans effet, ni compté), rien de remboursé');
ok(R.offre==='refusee'&&R.autre&&!R.vis&&R.achat==='absent'&&R.tx,'l’offre reçue pour elle est refusée ; l’annonce d’un autre n’est pas touchée, ne se montre pas, ne s’achète pas ; le Grand Livre se tait');
await page('marche');
R=await p.evaluate(()=>({l:!!document.querySelector('#ps [data-lid="u4-amb"],#ps [data-lid="moi-amb"]'),g:/Ambiance/.test((document.getElementById('psm-genres')||{}).textContent||''),
  t:/m-(tyr|cnossos)/.test(document.getElementById('ps').innerHTML)}));
await page('ventes');
R.v=await p.evaluate(()=>!!document.querySelector('#ps [data-lid="moi-amb"]')||/m-tyr/.test(document.getElementById('ps').innerHTML));
await page('offres');
R.o=await p.evaluate(()=>!!document.querySelector('#ps [data-oid="o-amb"]'));
ok(!R.l&&!R.g&&!R.t&&!R.v&&!R.o,'le marché, « Mes ventes » et « Offres » : aucune ambiance (ni annonce, ni genre, ni offre)');
await p.evaluate(()=>{delete __db['marche/u4-amb'];delete __db['marcheOffres/o-amb']});
await page('ventes');
R=await p.evaluate(()=>[...document.querySelectorAll('#ps .psm-page .ps-sec-h h3')].map(h=>h.textContent));
ok(['En vente','Vendus','Revenus dans ton trésor','Mes achats'].every(t=>R.includes(t)),'« Mes ventes » : en vente, vendus, revenus dans ton trésor, mes achats');
await shot('ventes');
await controle('mes ventes');

/* ── 6. Les offres ── */
await page('marche');
await p.waitForFunction(()=>document.querySelector('#ps .psm-a[data-lid="u5-pourpre"]'),null,{timeout:5000}).catch(()=>{});
await p.evaluate(()=>document.querySelector('#ps .psm-a[data-lid="u5-pourpre"] [onclick*="psmOffrirClic"]').click());
dlg=await fenetre();
ok(/Ta proposition pour Comptoir de Tyr/.test(dlg)&&/Le vendeur demande 9 000 Mint’or\. S’il accepte, l’objet t’est réservé 24 h à ton prix\./.test(sp(dlg)),'« Faire une offre » : une fenêtre de l’app (« Le vendeur demande 9 000 Mint’or… réservé 24 h à ton prix »)');
await p.evaluate(()=>{const i=[...document.querySelectorAll('.jda-ov')].pop().querySelector('.jda-in');i.value='7000';i.dispatchEvent(new Event('input',{bubbles:true}))});
await repondre('Envoyer l’offre');await p.waitForTimeout(400);
let O1=await p.evaluate(()=>{const k=Object.keys(__db).find(k=>k.startsWith('marcheOffres/')&&__db[k].lid==='u5-pourpre');return k?Object.assign({id:k.slice(13)},__db[k]):null});
ok(O1&&O1.de==='moi'&&O1.dps==='TomJedusor'&&O1.a==='u5'&&O1.o==='b-pourpre'&&O1.px===7000&&O1.etat==='ouverte'&&Number.isInteger(O1.cree),'l’offre marcheOffres/{oid} : de, dps, a, lid, o, px, cree, « ouverte »');
R=await p.evaluate(async()=>{const L=psmLire('u5-pourpre',__db['marche/u5-pourpre']);return {haut:await psmOffrir(L,9000),double:await psmOffrir(L,6000)}});
ok(R.haut.err==='bornes'&&R.double.err==='double','une offre au prix affiché refusée ; une seule offre en attente par annonce');
await p.evaluate(oid=>{const now=Date.now();__db['marcheOffres/'+oid].etat='acceptee';__db['marche/u5-pourpre'].res={a:'moi',px:7000,fin:now+864e5,oid}},O1.id);
await regler();
R=await p.evaluate(oid=>{const x=notifEtat(getUserData()).liste.find(y=>y.quoi==='mk-offre-ok'&&y.oid===oid);const C=x&&ntfContenu(x);return C&&{t:C.t,b:C.b.replace(/<[^>]+>/g,'')}},O1.id);
ok(R&&R.t==='Offre acceptée'&&/Marco\.ES te réserve Comptoir de Tyr 24 h à 7 000 Mint’or/.test(sp(R.b)),'la notification : « Offre acceptée · Marco.ES te réserve Comptoir de Tyr 24 h à 7 000 Mint’or »');
// un tiers ne l'achète pas tant qu'elle t'est réservée (la règle, et le client)
R=await p.evaluate(async()=>{let tiers='';currentUser.uid='u7';try{await fbFns.updateDoc(fbFns.doc(fbDb,'marche','u5-pourpre'),{etat:'vendu',ach:'u7',aps:'Yasmine_F',vendu:Date.now(),pxv:9000})}catch(e){tiers=e.code}currentUser.uid='moi';
  const L=psmLire('u5-pourpre',__db['marche/u5-pourpre']);L.res.a='u2';return {tiers,client:(await psmAcheter(L)).err}});
ok(R.tiers==='permission-denied'&&R.client==='reservee','réservée : un tiers ne l’achète pas (la règle le refuse, le client aussi)');
await page('offres');
E0=await etat();
R=await p.evaluate(()=>{const b=[...document.querySelectorAll('#ps .psm-sec-oe button')].find(x=>/Acheter maintenant/.test(x.textContent));return b?(b.click(),true):false});
dlg=R?await fenetre():'';
ok(R&&/Tu paies 7 000 Mint’or à Marco\.ES/.test(sp(dlg)),'« Acheter maintenant » : au prix de l’offre (7 000)');
await repondre('Acheter');await p.waitForTimeout(400);
R=await p.evaluate(()=>({dr:psEtat().dr,inv:psEtat().inv['b-pourpre'],pxv:__db['marche/u5-pourpre'].pxv,ach:__db['marche/u5-pourpre'].ach}));
ok(R.dr===E0.dr-7000&&R.inv===1&&R.pxv===7000&&R.ach==='moi','acheté au prix de l’offre : 7 000 Mint’or, l’objet reçu');
// le vendeur : deux offres reçues ; accepter réserve 24 h et refuse les autres ; refuser ; retirer la sienne
await p.evaluate(()=>{const now=Date.now(), of=(id,de,dps,lid,o,px)=>{__db['marcheOffres/'+id]={de,dps,a:'moi',lid,o,px,cree:now,etat:'ouverte'}};
  of('of-u2','u2','Eyniss','moi-sans','b-sable',250);of('of-u4','u4','LeaScalp','moi-sans','b-sable',200);
  const km=Object.keys(psEtat().mk).find(k=>psEtat().mk[k].o==='k-marbre');of('of-u7','u7','Yasmine_F',km,'k-marbre',1200)});
await regler();
// les cinq onglets (7 novembre 2026) : les offres font la pastille de la Boutique (une seule par onglet, avec les coffres à ouvrir)
const ong0=await p.evaluate(()=>PSU.onglet);await p.evaluate(()=>psOnglet('saison'));await p.waitForTimeout(300);
R=await p.evaluate(()=>{const L=notifEtat(getUserData()).liste.filter(y=>y.quoi==='mk-offre');const x=L.find(y=>y.oid==='of-u2');const C=x&&ntfContenu(x);const n=psBadges(), t=n.agora+n.coffres;
  return {n:L.length,b:C&&C.b.replace(/<[^>]+>/g,''),badge:psmBadge(),att:t>9?'9+':String(t),tab:(document.querySelector('#ps-t-boutique .ps-tn')||{}).textContent,
    nb:document.querySelectorAll('#ps-t-boutique .ps-tn').length,lab:(document.getElementById('ps-t-boutique')||{}).getAttribute('aria-label')}});
await p.evaluate(o=>psOnglet(o),ong0);await p.waitForTimeout(300);
ok(R.n===3&&/Eyniss propose 250 Mint’or pour Crète 3000/.test(sp(R.b)),'les offres reçues se disent une fois : « Nouvelle offre · Eyniss propose 250 Mint’or pour Crète 3000 »');
ok(R.badge>=3&&R.nb===1&&R.tab===R.att&&new RegExp(R.badge+' offres à voir').test(R.lab||''),'la pastille de l’onglet Boutique, une seule ('+R.tab+' · '+R.lab+')');
await regler();R=await p.evaluate(()=>notifEtat(getUserData()).liste.filter(y=>y.quoi==='mk-offre').length);
ok(R===3,'relire ne les redit pas (P.mkVu)');
await page('offres');
await shot('offres');
// la sous-navigation tient dans sa largeur (360 px compris), la pastille des offres en vue
R=await p.evaluate(()=>{const n=document.getElementById('psm-nav'), b=n.querySelector('.ps-tn'), rn=n.getBoundingClientRect(), rb=b&&b.getBoundingClientRect();
  return {sw:n.scrollWidth,cw:n.clientWidth,b:b&&b.textContent,vu:!!rb&&rb.left>=rn.left-1&&rb.right<=rn.right+1}});
ok(R.sw<=R.cw+1&&R.vu,'la sous-navigation tient dans sa largeur ('+R.sw+' ≤ '+R.cw+'), la pastille des offres (« '+R.b+' ») en vue');
await p.evaluate(()=>{const b=document.querySelector('#ps [onclick*="psmAccepterClic(\'of-u2\'"]');b.click();b.click()});
dlg=await fenetre();R=await p.evaluate(()=>({ov:document.querySelectorAll('.jda-ov').length,file:JDA.file.length}));
ok(/Accepter l’offre de Eyniss \?/.test(dlg)&&/réservé 24 h à 250 Mint’or/.test(sp(dlg))&&R.ov===1&&R.file===0,'accepter demande confirmation (réservé 24 h à son prix ; une seule fenêtre au double clic)');
await repondre('Accepter');await p.waitForTimeout(600);
R=await p.evaluate(()=>({o2:__db['marcheOffres/of-u2'].etat,o4:__db['marcheOffres/of-u4'].etat,res:__db['marche/moi-sans'].res}));
ok(R.o2==='acceptee'&&R.res&&R.res.a==='u2'&&R.res.px===250&&R.res.oid==='of-u2'&&Math.abs(R.res.fin-Date.now()-864e5)<6e4,'accepter : l’offre « acceptee », l’annonce réservée 24 h à son auteur, à son prix');
ok(R.o4==='refusee','… et les autres offres sur cet objet refusées');
await page('offres');
// la fin de la réservation dit son jour : demain (accepter réserve 24 h), jamais l'heure seule
R=await p.evaluate(()=>(document.querySelector('#ps .psm-sec-or [data-oid="of-u2"]')||{}).textContent||'');
ok(/Acceptée · réservé jusqu’à demain à \d\d:\d\d/.test(sp(R)),'« Reçues » : l’offre acceptée, « réservé jusqu’à demain à … » (le jour de la fin)');
await p.evaluate(()=>document.querySelector('#ps [onclick*="psmRefuserClic(\'of-u7\')"]').click());await p.waitForTimeout(500);
ok((await db('marcheOffres/of-u7')).etat==='refusee','refuser une offre');
R=await p.evaluate(async()=>{const now=Date.now();__db['marche/u2-aurore']={v:1,vend:'u2',vps:'Eyniss',o:'b-aurore',t:'banniere',r:'epique',px:5000,cree:now,exp:now+6*864e5,etat:'ouvert'};
  const r=await psmOffrir(psmLire('u2-aurore',__db['marche/u2-aurore']),4000);PSU.ag2='offres';psOnglet('agora');return r});
await p.waitForTimeout(300);
await p.evaluate(oid=>document.querySelector('#ps [onclick*="psmRetirerOffreClic(\''+oid+'\')"]').click(),R.oid);await p.waitForTimeout(500);
ok(R.ok&&(await db('marcheOffres/'+R.oid)).etat==='annulee','retirer son offre (« annulee »)');
await controle('les offres');

/* ── 7. Les clés secrètes : lot 2 (pass-cles.js), testées avec lui ── */
console.log('—    (7) les clés secrètes : lot 2 (pass-cles.js), hors de ce lot');

/* ── 8. Sans les règles Firestore : le marché le dit, l'objet revient, la vitrine marche ── */
await p.evaluate(()=>{window.__marcheKo=true;PSM.ko='';psmTaire();PSM.liste=null});
await page('marche');await p.waitForTimeout(500);
R=await p.evaluate(()=>{const t=(document.getElementById('psm-page')||{}).textContent||'';return {t,adm:!!document.querySelector('#psm-page .psm-adm')}});
ok(/Le marché des traders n’est pas encore ouvert/.test(R.t)&&!R.adm,'sans règle : « Le marché des traders n’est pas encore ouvert » (rien pour un membre sur la console)');
await shot('ferme');
R=await p.evaluate(()=>{currentUser.email='hichemgff@gmail.com';psOnglet('agora');const a=(document.querySelector('#psm-page .psm-adm')||{}).textContent||'';currentUser.email='tom@jedusor.fr';psOnglet('agora');return a});
ok(/Publie les règles marche, marcheOffres et passCles dans la console/.test(R),'pour un admin, la phrase de la console');
R=await p.evaluate(async()=>{PSM.ko='';const nTx=psEtat().tx.length;const r=await psmVendre('c-bronze',600);const P=psEtat();
  return {r:r.err,inv:P.inv['c-bronze'],t:Object.keys(P.mk).some(k=>P.mk[k].o==='c-bronze'),tx:P.tx.some(t=>t.k==='mk-vente'&&t.o==='c-bronze'),ko:PSM.ko,n:P.tx.length-nTx}});
ok(R.r==='regle'&&R.inv===1&&!R.t&&!R.tx&&R.ko==='regle','sans règle : la vente refusée rend l’objet tout de suite (ni trace, ni mouvement)');
await page('vitrine');
R=await p.evaluate(()=>{const A=psAgora(),P=psEtat();const it=A.items.find(id=>!psPossede(P,id)&&psPrixAgora(id)<=P.dr);if(!it)return {n:document.querySelectorAll('#ps .ps-agc').length,ok:true};
  const r=psAcheter(it);return {n:document.querySelectorAll('#ps .ps-agc').length,ok:!!r.ok&&psEtat().inv[it]===1}});
ok(R.n===6&&R.ok,'sans règle : la vitrine des dieux marche (six objets, acheter)');
// Sans règle, rien ne mène à une page fermée : l'aperçu du Trésor garde « Vendre à la Néo-Agora » sans « Mettre en vente au
// marché », « Trouver d'autres avatars › » ouvre le trésor des avatars ; « Le marchand d'Hermès » attend (« Le marché ouvre
// bientôt », sans « Y aller ») et le treizième travail se juge sur les onze autres (rendu aux douze quand le marché ouvre).
// (l'aperçu lui-même, pscApercuPanneau : à l'ordinateur dans sa colonne, au téléphone dans la feuille du bas)
R=await p.evaluate(()=>{PSM.ko='regle';PSU.col='cadre';PSU.rar='tout';PSU.miens=false;PSU.vu='c-bronze';psOnglet('collection');
  const a=document.createElement('div');a.innerHTML=pscApercuPanneau('c-bronze','');
  return {b:[...a.querySelectorAll('button')].map(b=>b.textContent.trim()),peut:psmPeutVendre('c-bronze'),ouv:psmVendreOuvrir('c-bronze'),o:PSU.onglet}});
ok(R.b.some(t=>/^Vendre à la Néo-Agora/.test(t))&&!R.b.some(t=>/Mettre en vente au marché/.test(t))&&!R.peut&&R.ouv===false&&R.o==='collection',
  'sans règle, l’aperçu du Trésor : « Vendre à la Néo-Agora », jamais « Mettre en vente au marché » (une page fermée)');
await p.evaluate(()=>{PSC.ouv='a';psOnglet('carte')});await p.waitForTimeout(500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('#ps .psc-plus')].find(e=>e.getClientRects().length);if(b)b.click()});await p.waitForTimeout(600);
R=await p.evaluate(()=>({o:PSU.onglet,col:PSU.col,ag2:PSU.ag2}));
ok(R.o==='collection'&&R.col==='avatar','sans règle, « Trouver d’autres avatars › » ouvre le trésor des avatars, pas le marché fermé ('+R.o+', '+R.col+')');
await p.evaluate(()=>psOnglet('defis'));await p.waitForTimeout(600);
R=await p.evaluate(()=>{const C=psCalc(), s=psSai(C.P,C.S), sv=JSON.stringify(s), j=psDec(C.S.de,2), jv=C.P.j[j];
  // les échanges d'avant (une vente, des achats) ont fait le marchand : sa saison remise à zéro le temps du contrôle
  s.mk=0;PS.ver++;PS.memo=null;psOnglet('defis');
  const li=document.querySelector('#ps .ps-trv[data-tr="tr-marchand"]'), r={att:li?li.textContent:'',aller:!!(li&&li.querySelector('.ps-lien')),ferme:psMarcheFerme()};
  C.P.j[j]=Object.assign({},jv,{dsc:40,eq:30,dp:20,vis:60,pub:15,com:60,lk:200,nt:30});Object.assign(s,{co:15,dj:60,sw:8,mk:0});PS.ver++;PS.memo=null;
  let L=psTravaux();r.t13={v:L[12].v,q:L[12].q,fait:L[12].fait};
  psOnglet('defis');const l=document.querySelector('#ps .ps-trv[data-tr="tr-13"]');r.l13=l?l.textContent.replace(/\s+/g,' '):'';r.recl=!!(l&&l.querySelector('.ps-recl'));
  PSM.ko='';PS.ver++;PS.memo=null;L=psTravaux();r.ouv={v:L[12].v,q:L[12].q,fait:L[12].fait,att:!!L.find(e=>e.x.id==='tr-marchand').attend};
  PSM.ko='regle';
  if(jv===undefined)delete C.P.j[j];else C.P.j[j]=jv;Object.assign(s,JSON.parse(sv));PS.ver++;PS.memo=null;psOnglet('defis');
  return r});
ok(/Le marché ouvre bientôt/.test(R.att)&&!R.aller&&R.ferme,'sans règle, « Le marchand d’Hermès » attend : « Le marché ouvre bientôt », sans « Y aller › »'+(R.ferme?'':' — marché vu ouvert')+(R.aller?' — encore « Y aller »':'')+' ('+sp(R.att)+')');
ok(R.t13.q===11&&R.t13.v===11&&R.t13.fait&&/Les onze travaux ouverts de la saison/.test(R.l13)&&/11 \/ 11/.test(R.l13)&&R.recl,'… et le treizième se juge sur les onze autres : « 11 / 11 », « Réclamer »');
ok(R.ouv.q===12&&R.ouv.v===11&&!R.ouv.fait&&!R.ouv.att,'le marché ouvert : le marchand compte de nouveau, le treizième attend les douze');
await shot('ferme-travaux');
// La bascule se voit sans autre geste : le règlement apprend l'absence des règles (le Pass se redessine, l'onglet Défis compris),
// puis leur publication (le marchand compte de nouveau, « Y aller »).
R=await p.evaluate(async()=>{const C=psCalc(), s=psSai(C.P,C.S), mk0=s.mk;s.mk=0;PSM.ko='';PS.ver++;PS.memo=null;psOnglet('defis');
  const ligne=()=>{const li=document.querySelector('#ps .ps-trv[data-tr="tr-marchand"]');return {att:!!(li&&li.querySelector('.ps-trv-att')),aller:!!(li&&li.querySelector('.ps-lien'))}};
  const r={avant:ligne()};
  PSM.regle=null;await psmRegler(true);r.ferme=ligne();r.ko=PSM.ko;
  window.__marcheKo=false;PSM.regle=null;await psmRegler(true);r.ouvert=ligne();r.ko2=PSM.ko;
  window.__marcheKo=true;s.mk=mk0;PSM.ko='regle';PS.ver++;PS.memo=null;psOnglet('defis');return r});
ok(R.avant.aller&&R.ferme.att&&!R.ferme.aller&&R.ko==='regle'&&R.ouvert.aller&&!R.ouvert.att&&R.ko2==='',
  'le règlement apprend l’absence des règles, puis leur publication : l’onglet Défis se redessine seul (« Le marché ouvre bientôt », puis « Y aller »)');
await p.evaluate(()=>{window.__marcheKo=false;PSM.ko='';PSM.koOff=''});
// Deux notifications différentes du Pass, venues de deux appareils, restent deux (ntfSig : l'insigne, l'offre, la vente) ; la même,
// relevée par les deux, n'en fait qu'une.
R=await p.evaluate(()=>{const t=Date.now(), n=(id,x)=>Object.assign({id,t:'pass',ts:t},x), ids=o=>((o&&o.liste)||[]).map(x=>x.id).sort().join(',');
  const a=ntfFusion({liste:[n('ici-w3',{quoi:'insigne',ins:'w3:2026-10-19'})]},{liste:[n('la-m3',{quoi:'insigne',ins:'m3:2026-09',ts:t-60000})]},{liste:[]});
  const b=ntfFusion({liste:[n('ici-o1',{quoi:'mk-offre',oid:'of-1',lid:'l1',px:250})]},{liste:[n('la-o2',{quoi:'mk-offre',oid:'of-2',lid:'l2',px:300,ts:t-60000})]},{liste:[]});
  const c=ntfFusion({liste:[n('ici-o1',{quoi:'mk-offre',oid:'of-1',lid:'l1',px:250})]},{liste:[n('la-o1',{quoi:'mk-offre',oid:'of-1',lid:'l1',px:250,ts:t-60000})]},{liste:[]});
  return {a:ids(a),b:ids(b),c:ids(c)}});
ok(R.a==='ici-w3,la-m3'&&R.b==='ici-o1,la-o2'&&R.c==='ici-o1','deux appareils : deux insignes, deux offres restent deux ; la même offre relevée par les deux n’en fait qu’une ('+R.a+' | '+R.b+' | '+R.c+')');

/* ── 9. L'interface : le clavier, la recherche, les genres, le tri ── */
await page('vitrine');
await p.evaluate(()=>document.getElementById('psm-t-vitrine').focus());
await p.keyboard.press('ArrowRight');await p.waitForTimeout(350);
R=await p.evaluate(()=>({a:PSU.ag2,f:document.activeElement&&document.activeElement.id}));
ok(R.a==='marche'&&R.f==='psm-t-marche','les sous-onglets au clavier : → passe au marché, le focus suit');
await p.keyboard.press('End');await p.waitForTimeout(350);
R=await p.evaluate(()=>({a:PSU.ag2,f:document.activeElement&&document.activeElement.id}));
await p.keyboard.press('Home');await p.waitForTimeout(350);
const R2=await p.evaluate(()=>({a:PSU.ag2,f:document.activeElement&&document.activeElement.id}));
ok(R.a==='offres'&&R.f==='psm-t-offres'&&R2.a==='vitrine'&&R2.f==='psm-t-vitrine','Fin et Début');
await page('marche');
await p.waitForFunction(()=>PSM.liste&&document.querySelectorAll('#ps .psm-a').length>0,null,{timeout:6000}).catch(()=>{});
R=await p.evaluate(()=>({une:(document.querySelector('#ps .psm-une .ps-une-t>b')||{}).textContent,
  // « Faire une offre » : pas sur une annonce réservée (à toi : tu l'achètes à ton prix) ni sur un objet déjà à toi
  ofAttendu:(()=>{const u=document.querySelector('#ps .psm-une');const L=u&&psmLire(u.dataset.lid,__db['marche/'+u.dataset.lid]);return !!L&&!(L.res&&Date.now()<L.res.fin)&&!psPossede(psEtat(),L.o)})(),par:(document.querySelector('#ps .psm-par')||{}).textContent||'',
  btn:!!document.querySelector('#ps .psm-une .ps-recl'),of:!!document.querySelector('#ps .psm-une [onclick*="psmOffrirClic"]'),ref:(document.querySelector('#ps .psm-une .psm-ref')||{}).textContent||'',
  fin:(document.querySelector('#ps .psm-une .psm-fin')||{}).textContent||'',or:document.querySelectorAll('#ps .psm-page .ps-or').length}));
ok(R.une&&/Mis en vente par/.test(R.par)&&R.btn&&R.of===R.ofAttendu&&/Prix à la Néo-Agora/.test(R.ref)&&/En vente jusqu’au/.test(R.fin)&&R.or===0,'« À la une du marché » : le nom, le vendeur, le prix, Acheter (gris) et Faire une offre, le prix de la Néo-Agora, la date de fin (jamais un décompte)');
// l'écoute en direct, seulement tant que la page du marché est à l'écran : quitter la Communauté par le menu la coupe (sa vue
// reste dans la page, cachée : rien n'arrive plus en coulisse), y revenir la rebranche
R=await p.evaluate(async()=>{const att=ms=>new Promise(r=>setTimeout(r,ms)), a=!!PSM.ecoute;switchView('dashboard');const b=!!PSM.ecoute;await att(300);
  const n0=(PSM.liste||[]).length, now=Date.now();__db['marche/u7-menu']={v:1,vend:'u7',vps:'Yasmine_F',o:'b-aube',t:'banniere',r:'peucommun',px:600,cree:now,exp:now+5*864e5,etat:'ouvert'};
  window.__relancer();await att(400);const n1=(PSM.liste||[]).length;delete __db['marche/u7-menu'];window.__relancer();
  switchView('commu');await att(700);if(PSU.ag2!=='marche'||!document.getElementById('psm-res')){PSU.ag2='marche';psOuvrir('agora')}await att(500);
  return {a,b,n0,n1,c:!!PSM.ecoute}});
ok(R.a&&!R.b&&R.n1===R.n0&&R.c,'l’écoute en direct s’arrête quand on quitte la Communauté par le menu (rien n’arrive en coulisse) et reprend au retour');
await p.waitForFunction(()=>document.querySelector('#ps .psm-a[data-lid="u2-aurore"] .ps-recl'),null,{timeout:5000}).catch(()=>{});
// le focus ne tombe pas : le même « Acheter » après une annonce changée en direct et après un redessin de la vue ; l'état de la
// carte (« À toi ») quand l'objet devient le tien ; « Acheter » de nouveau quand il ne l'est plus
R=await p.evaluate(async()=>{const att=ms=>new Promise(r=>setTimeout(r,ms)), b=document.querySelector('#ps .psm-a[data-lid="u2-aurore"] .ps-recl');if(!b)return null;
  const oc=b.getAttribute('onclick'), f=()=>document.activeElement&&document.activeElement.getAttribute('onclick');b.focus();
  __db['marche/u4-egee'].vps='LeaScalp2';window.__relancer();await att(450);const a1=f(), neuf=document.activeElement!==b;
  __db['marche/u4-egee'].vps='LeaScalp';window.__relancer();await att(450);
  const P=psEtat();P.dr+=10;psChange(true);const a2=f();
  P.inv['b-aurore']=1;psChange(true);const c=document.activeElement, a3=!!(c&&c.closest('.psm-a[data-lid="u2-aurore"]')&&/À toi/.test(c.textContent));
  delete P.inv['b-aurore'];P.dr-=10;psChange(true);const a4=f();
  return {oc,a1,neuf,a2,a3,a4}});
ok(R&&R.neuf&&R.a1===R.oc&&R.a2===R.oc&&R.a3&&R.a4===R.oc,'le focus ne tombe pas : le même « Acheter » après une annonce changée en direct et après un redessin, « À toi » quand l’objet devient le tien'+(R?'':' (pas de bouton)'));
// « Les meilleures affaires » : seulement sous le prix de la Néo-Agora (Éos, l'ouverture, à 5 000 pour 4 000, n'y est pas)
R=await p.evaluate(()=>{const moi=psmMoi();return [...document.querySelectorAll('#ps .psm-sec-af .psm-li')].map(li=>{const L=psmLire(li.dataset.lid,__db['marche/'+li.dataset.lid]);
  return {lid:li.dataset.lid,r:L?psmPrixPour(L,moi)/psmRef(L.o):9}})});
ok(R.length>=1&&R.every(x=>x.r<1)&&!R.some(x=>x.lid==='u2-aurore'),'« Les meilleures affaires » : seulement sous le prix de la Néo-Agora ('+R.map(x=>x.lid+' '+Math.round(x.r*100)+' %').join(', ')+')');
// une annonce à son prix plancher : aucune offre possible — pas de « Faire une offre », l'offre refusée, le geste le dit sans fenêtre
R=await p.evaluate(async()=>{const P=psEtat(), id=Object.keys(PS_OBJ).find(k=>psmEchangeable(k)&&!psPossede(P,k)&&!/aurore|obsidienne/.test(k)), B=psmBornes(id), now=Date.now();
  __db['marche/u4-plancher']={v:1,vend:'u4',vps:'LeaScalp',o:id,t:PS_OBJ[id].t,r:PS_OBJ[id].r,px:B.min,cree:now,exp:now+5*864e5,etat:'ouvert'};
  window.__relancer();await new Promise(r=>setTimeout(r,400));
  const c=document.querySelector('#ps .psm-a[data-lid="u4-plancher"]'), of=document.querySelectorAll('#ps [onclick*="psmOffrirClic(\'u4-plancher\'"]').length;
  const r=await psmOffrir(psmLire('u4-plancher',__db['marche/u4-plancher']),B.min);
  await psmOffrirClic('u4-plancher');const t=(document.getElementById('ps-toast')||{}).textContent||'', ov=document.querySelectorAll('.jda-ov').length;
  delete __db['marche/u4-plancher'];window.__relancer();await new Promise(r=>setTimeout(r,300));return {id,c:!!c,of,r:r.err,t,ov}});
ok(R.c&&R.of===0&&R.r==='plancher'&&/Déjà à son prix le plus bas/.test(R.t)&&R.ov===0,'une annonce à son prix plancher ('+R.id+') : pas de « Faire une offre », l’offre refusée, le geste le dit sans fenêtre');
// un pseudo long (40 caractères sans espace) à la une, dans les affaires et sur sa carte : coupé, rien ne sort de l'écran
await p.evaluate(async()=>{const now=Date.now();__db['marche/u9-long']={v:1,vend:'u9',vps:'W'.repeat(40),o:'b-pourpre',t:'banniere',r:'legendaire',px:9000,cree:now,exp:now+5*864e5,etat:'ouvert'};
  __db['marche/u9-long2']={v:1,vend:'u9',vps:'W'.repeat(40),o:'t-patient',t:'titre',r:'rare',px:900,cree:now,exp:now+5*864e5,etat:'ouvert'};
  window.__relancer();await new Promise(r=>setTimeout(r,450))});
R=await p.evaluate(()=>({une:(document.querySelector('#ps .psm-une')||{dataset:{}}).dataset.lid,af:!!document.querySelector('#ps .psm-sec-af [data-lid="u9-long2"]')}));
let D=await deborde('#ps *');
ok(R.une==='u9-long'&&R.af&&!D,'un pseudo de 40 caractères à la une, dans les affaires et sur sa carte : rien ne sort de l’écran'+(D?' ('+D+')':''));
await p.evaluate(()=>{const t=document.getElementById('ps-toast');if(t)t.classList.remove('on');const u=document.querySelector('#ps .psm-sec-une');if(u)scrollTo(0,u.getBoundingClientRect().top+scrollY-130)});
await p.waitForTimeout(350);await p.screenshot({path:S+'shots/passmarche_long_'+W+clair+'.png'});
await p.evaluate(async()=>{delete __db['marche/u9-long'];delete __db['marche/u9-long2'];window.__relancer();await new Promise(r=>setTimeout(r,350))});
// les bandes de choix (au téléphone, plus larges que l'écran) : le genre choisi au bout reste en vue ; le tri tient ; le texte
// indicatif de la recherche tient dans son champ
R=await p.evaluate(async()=>{const g=document.getElementById('psm-genres'), bs=[...g.querySelectorAll('[role=radio]')];bs[bs.length-1].click();await new Promise(r=>setTimeout(r,250));
  const g2=document.getElementById('psm-genres'), on=g2.querySelector('[aria-checked=true]'), rg=g2.getBoundingClientRect(), rb=on.getBoundingClientRect();
  const t=document.getElementById('psm-tri'), rt=t.getBoundingClientRect(), coupe=[...t.querySelectorAll('[role=radio]')].filter(b=>{const r=b.getBoundingClientRect();return r.right>rt.right+1||r.left<rt.left-1}).map(b=>b.textContent);
  const q=document.getElementById('psm-q'), cs=getComputedStyle(q), cx=document.createElement('canvas').getContext('2d');cx.font=cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;
  const ph=cx.measureText(q.placeholder).width, dispo=q.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
  const lab=on.textContent, sl=g2.scrollLeft+'/'+(g2.scrollWidth-g2.clientWidth);psmGenre('tout');return {lab,sl,vu:rb.left>=rg.left-1&&rb.right<=rg.right+1,coupe,ph:Math.round(ph),dispo:Math.round(dispo),q:q.placeholder}});
ok(R.vu&&!R.coupe.length&&R.ph<=R.dispo,'les bandes de choix : le genre choisi au bout (« '+R.lab+' ») reste en vue'+(R.vu?'':' (bande à '+R.sl+')')+', le tri tient'+(R.coupe.length?' (coupé : '+R.coupe.join(', ')+')':'')+', « '+R.q+' » tient ('+R.ph+' ≤ '+R.dispo+')');
// le message du Pass : pas de définitions du dictionnaire dans un nom d'objet ou un pseudo (« Pré-marché », « Marco.ES »)
R=await p.evaluate(()=>{psToast({t:'Pré-marché sur l’Égée',b:'À toi · acheté à Marco.ES.'});return (document.getElementById('ps-toast')||{getAttribute:()=>''}).getAttribute('data-lx')});
ok(R==='non','le message du Pass échappe au dictionnaire (data-lx="non")');
await p.click('#psm-q');await p.keyboard.type('ÉGÉE',{delay:30});await p.waitForTimeout(300);
R=await p.evaluate(()=>({l:[...document.querySelectorAll('#ps .psm-c .psm-a')].map(a=>a.dataset.lid),f:document.activeElement&&document.activeElement.id,n:document.getElementById('psm-n').textContent}));
ok(R.l.length===1&&R.l[0]==='u4-egee'&&R.f==='psm-q'&&/1 annonce sur/.test(sp(R.n)),'la recherche, sans accents ni casse (« ÉGÉE » : '+R.l.join(',')+'), le champ garde la main');
await p.fill('#psm-q','leascalp');await p.waitForTimeout(250);
R=await p.evaluate(()=>[...document.querySelectorAll('#ps .psm-c .psm-a')].map(a=>a.dataset.lid));
ok(R.length>=1&&R.every(l=>/^u4-/.test(l)),'la recherche par trader (LeaScalp)');
await p.fill('#psm-q','');await p.waitForTimeout(200);
await p.evaluate(()=>psmGenre('banniere'));await p.waitForTimeout(300);
R=await p.evaluate(()=>[...document.querySelectorAll('#ps .psm-c .psm-a')].map(a=>psObjet(__db['marche/'+a.dataset.lid].o).t));
ok(R.length>=1&&R.every(t=>t==='banniere'),'les pastilles de genre (Bannières : '+R.length+')');
await p.evaluate(()=>psmGenre('tout'));await p.evaluate(()=>psmTri('prix'));await p.waitForTimeout(300);
R=await p.evaluate(()=>[...document.querySelectorAll('#ps .psm-c .psm-a')].map(a=>psmPrixPour(psmLire(a.dataset.lid,__db['marche/'+a.dataset.lid]),'moi')));
ok(R.length>=2&&R.every((v,i)=>!i||R[i-1]<=v),'le tri « Les moins chers » ('+R.join(' ≤ ')+')');
await p.evaluate(()=>psmTri('rares'));await p.waitForTimeout(300);
// un identifiant piégé (choisi par celui qui écrit l'annonce) n'est jamais lu : il passerait dans un onclick
R=await p.evaluate(async()=>{const now=Date.now(), id="u7-x'),window.__xss=1,('";const n0=document.querySelectorAll('#ps .psm-c .psm-a').length;
  __db['marche/'+id]={v:1,vend:'u7',vps:'Yasmine_F',o:'b-aube',t:'banniere',r:'peucommun',px:600,cree:now,exp:now+5*864e5,etat:'ouvert'};
  __db['marcheOffres/of-x\'y']={de:'u7',dps:'Yasmine_F',a:'moi',lid:'moi-sans',o:'b-sable',px:200,cree:now,etat:'ouverte'};
  window.__relancer();await new Promise(r=>setTimeout(r,400));
  const n1=document.querySelectorAll('#ps .psm-c .psm-a').length;delete __db['marche/'+id];delete __db['marcheOffres/of-x\'y'];window.__relancer();
  return {n0,n1,lire:psmLire(id,{}),of:psmOffreLire("of-x'y",{lid:'moi-sans'}),xss:!!window.__xss}});
ok(R.n1===R.n0&&R.lire===null&&R.of===null&&!R.xss,'un identifiant d’annonce ou d’offre piégé n’est jamais lu ni montré');
await shot('marche');
await controle('le marché, à la fin');
ok(natives===0,'aucune boîte native du navigateur ('+natives+')');
ok(errs.length===0,'aucune erreur dans la console'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
