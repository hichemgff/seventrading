// Les deux admins ont accès à tout (8 novembre 2026 : « Fais en sorte que hichemgff@gmail.com & eynissbouzned@gmail.com aient accès à
// tout, comme ça on peut tout tester » ; outils/admin/tout.js et outils/communaute/pass-admin-tout.*, note admin), sur le Firestore
// simulé (sfmock.mjs, passdemo.mjs ; jamais le vrai Firebase), l'Empire fermé comme en production (JD_EMPIRE=0) :
//  · d'abord un membre : l'Empire « Bientôt », pas de synchro Tradovate, le Trésor et le Codex tels qu'ils sont, pas de mention ;
//  · Hichem (hichemgff@gmail.com), puis Eyniss sous ses deux écritures (eynissbouzned@gmail.com, eyniss.bouzned@gmail.com, et avec
//    majuscules, espaces et « +étiquette ») : l'Empire ouvert (le menu, la page dessinée, la palette), la synchro Tradovate (le panneau
//    de Mon profil), dans le Minotor Pass « Admin · tout débloqué », le Trésor entier (chaque genre, chaque objet à soi, aucun
//    cadenas), « Ma carte » (chaque objet de chaque genre à porter), le Codex complet (451 sur 451, la fiche et sa leçon), les insignes
//    (à montrer et à porter), les grandes récompenses de la piste, chaque chapitre du fil de la saison ; porter un objet virtuel (le
//    Fil, la carte, ce qui se publie) ;
//  · l'économie reste réelle : rien de virtuel dans la sauvegarde (P.inv, P.cx, P.ins) ni dans le Pass publié (k.no, ins, od.cx,
//    vx), les Mint'or et l'alpha ne bougent pas, un objet virtuel ne se vend ni à la Néo-Agora ni au marché des traders (ni le
//    bouton, ni la liste « Vendre », ni psVendre, ni psmVendre), la Néo-Agora et les coffres disent « À toi » pour le vrai trésor
//    seulement, un objet donné par un coffre ou une récompense arrive pour de vrai (pas un doublon), le premier pas « Porte un
//    cadre » ne se fait pas avec un cadre virtuel, « Les champions de l'alpha » ne lisent que les vrais insignes ;
//  · la vue lecture seule d'un membre : rien ; puis le membre de nouveau : tout comme avant (ce que l'admin portait sans l'avoir ne
//    se montre plus) ; rien de natif, aucun title, aucune erreur.
//   JD_PORT=… node admintout.mjs [largeur hauteur]   (1440 900 ; aussi 390 844 ; JD_DPR=2 pour des captures nettes)
process.env.JD_EMPIRE='0';
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {passDemo} from './passdemo.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,errs,fin}=await ouvrir(8761+(W%17),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const pause=ms=>p.waitForTimeout(ms);
const shot=(n,full)=>p.screenshot({path:S+'shots/admintout_'+n+'_'+W+'.png',fullPage:!!full}).catch(e=>console.log('(capture '+n+' : '+String(e.message).split('\n')[0]+')'));
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
// Les tâches cochées toutes seules (7 novembre 2026) sont coupées : les Mint'or et l'alpha de ce test ne bougent que par lui.
await p.evaluate(()=>{window.JD_TACHES_AUTO=false});
await empireGros(p);await communaute(p,{dm:true});await passDemo(p);
// De vraies cartes du Codex et un vrai insigne : ils restent tels quels, rien de virtuel ne s'y ajoute.
await p.evaluate(()=>{const P=psEtat();P.cx=P.cx||{};PCD_L.slice(0,3).forEach(c=>{P.cx[c.id]=Date.now()});
  P.ins=P.ins||{};P.ins['w10:'+psDec(psLundi(psAuj()),-14)]=Date.now();PS.ver++;PS.memo=null});
await p.evaluate(()=>{switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu()});
await pause(2200);

// Qui est connecté : l'adresse change, la page suit (appliquerAccesAdmin, comme à la connexion), le calcul du Pass repart.
// une écriture « +étiquette » ne vaut que pour une adresse vérifiée par Google : le test la connecte vérifiée
const qui=(email,verif)=>p.evaluate(([e,v])=>{currentUser.email=e;currentUser.emailVerified=v===undefined?/\+/.test(e):!!v;if(typeof ADT!=='undefined'){ADT.e=null}appliquerAccesAdmin();PS.ver++;PS.memo=null;PS.deMoi=null},[email,verif]);
const pass=async page=>{await p.evaluate(pg=>{if(currentView!=='commu')switchView('commu');if(soc.onglet!=='pass'){soc.onglet='pass';renderCommu()}psOuvrir(pg)},page);await pause(900)};
// Ce que montre le Pass (le Trésor, le Codex, la mention) et ce qu'il garde.
const etat=()=>p.evaluate(()=>{
  const P=psEtat(), cat=Object.keys(PS_OBJ);
  return {tot:cat.length,inv:Object.keys(P.inv).filter(k=>P.inv[k]).sort(),cx:Object.keys(P.cx||{}).sort(),ins:Object.keys(P.ins||{}).sort(),dr:P.dr,g:psCalc().g,
    proxy:!!(window.PAT&&PAT.prox&&PAT.prox.get(P.inv)),mention:!!document.getElementById('pat-adm'),admin:typeof adtAdmin==='function'&&adtAdmin(),
    tvx:typeof tvxAutorise==='function'&&tvxAutorise(),rec:psAReclamer().n,badges:JSON.stringify(psBadges()),emp:typeof empDispo==='function'&&empDispo(),ferme:document.documentElement.classList.contains('emp-ferme'),
    capsule:!!document.querySelector('.sidebar .nav-item[data-view="empire"] .ebt-nav')};
});
const tresor=async()=>{await pass('collection');return p.evaluate(()=>{
  const genres=PS_TYPES.map(x=>{const b=document.getElementById('ps-col-t-'+x[0]);return b?b.querySelector('em').textContent:''});
  return {genres,non:document.querySelectorAll('#ps .ps-ob.non').length,verrou:document.querySelectorAll('#ps .ps-ob .ps-ob-v').length,
    txt:(document.querySelector('#ps .ps-sec-col')||{}).textContent||'',tuiles:document.querySelectorAll('#ps .ps-ob[data-id]').length,
    vendre:[...document.querySelectorAll('#ps .ps-ob [onclick^="psVendreClic"]')].map(b=>b.getAttribute('onclick').match(/'([^']+)'/)[1])}})};
// Le Codex : ce que dit l'album (« N sur 451 ») et le vrai Codex (pcdNb hors d'un dessin : le réel).
const codex=async()=>{await pass('codex');return p.evaluate(()=>{const g=document.querySelector('#ps .pcd-pg'), t=g?g.getAttribute('aria-label').replace(/\u00a0/g,' '):'', tot=PCD_L.length;
  const m=t.match(new RegExp('^(\\d+) cartes? sur '+tot+'$'));return {nb:m?+m[1]:-1,reel:pcdNb(),tot}})};
const base=await etat();

/* ── 1. Un membre : rien de changé ── */
await qui('tom@jedusor.fr');
let E=await etat();
ok(!E.admin&&!E.tvx&&!E.emp&&E.ferme&&E.capsule,'un membre : ni admin, ni synchro, l’Empire fermé (la capsule « Bientôt » au menu)');
let T=await tresor();
ok(T.non>0&&T.verrou>0,'un membre : le Trésor montre ce qu’il n’a pas (cadenas : '+T.verrou+')');
ok(!new RegExp(E.tot+'\\s+objets\\s+sur\\s+'+E.tot).test(T.txt.replace(/\u00a0/g,' ')),'un membre : le Trésor ne dit pas « '+E.tot+' objets sur '+E.tot+' »');
E=await etat();ok(!E.mention,'un membre : pas de mention « Admin · tout débloqué »');
let X=await codex();
ok(X.nb===E.cx.length&&X.reel===X.nb&&X.nb<X.tot,'un membre : son Codex est le sien (l’album dit '+X.nb+' sur '+X.tot+')');
const tomAvant={inv:E.inv,cx:E.cx,ins:E.ins,rec:E.rec,badges:E.badges};
await p.evaluate(()=>switchView('empire'));await pause(800);
let em=await p.evaluate(()=>({pan:!!document.querySelector('#emp-bientot .ebt-carte'),emp:document.getElementById('emp').children.length}));
ok(em.pan&&!em.emp,'un membre : #empire montre « Bientôt disponible », la page ne se dessine pas');

/* ── 2. Les admins ── */
const ADMINS=['hichemgff@gmail.com','eynissbouzned@gmail.com','eyniss.bouzned@gmail.com',' Eyniss.Bouzned+essai@GMAIL.com '];
for(const [i,email] of ADMINS.entries()){
  const nom=email.trim();
  await qui(email);
  E=await etat();
  // 9 novembre 2026 : l'Empire masqué pour les admins aussi (ADT_EMPIRE = false)
  ok(E.admin&&E.tvx&&!E.emp&&E.ferme&&E.capsule,nom+' : admin, la synchro Tradovate, et l’Empire masqué comme pour tous (la capsule « Bientôt »)');
  await p.evaluate(()=>switchView('empire'));await pause(900);
  em=await p.evaluate(()=>({pan:(()=>{const h=document.getElementById('emp-bientot');return !!h&&getComputedStyle(h).display!=='none'&&!!h.querySelector('.ebt-carte')})(),
    emp:document.getElementById('emp').children.length,vue:currentView}));
  ok(em.pan&&!em.emp,nom+' : #empire montre « Bientôt disponible », la page ne se dessine pas');
  if(i===0){
    // la palette (⌘K) : « Empire » avec « Bientôt disponible »
    const pal=await p.evaluate(async()=>{const e=new KeyboardEvent('keydown',{key:'k',metaKey:true,ctrlKey:true,bubbles:true});document.dispatchEvent(e);
      await new Promise(r=>setTimeout(r,300));const i=document.getElementById('jdk-i');if(i){i.value='Empire';i.dispatchEvent(new Event('input',{bubbles:true}))}
      await new Promise(r=>setTimeout(r,300));const l=[...document.querySelectorAll('#jdk-l .jdk-it')].filter(x=>{const b=x.querySelector(':scope>b');return b&&b.textContent==='Empire'});
      const r={n:l.length,bientot:l.some(x=>x.querySelector('.ebt-pal'))};document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return r});
    ok(pal.bientot,'la palette (⌘K) : « Empire » avec « Bientôt disponible » ('+pal.n+' ligne)');
    // l'interrupteur le leur rouvre (rien n'est effacé)
    const rv=await p.evaluate(()=>{ADT_EMPIRE=true;const a=empDispo();ADT_EMPIRE=false;return {a,b:empDispo()}});
    ok(rv.a&&!rv.b,'ADT_EMPIRE = true le leur rouvrirait, false le referme ('+JSON.stringify(rv)+')');
    // le monde en 3D : ce que le parcours débloque (personnages, montures, décors, quartiers)
    const md=await p.evaluate(()=>{const F={seances:0,val:0,fin:0,nbPay:0,serie:0,live:0,pay:0};
      return {sk:MD_SKINS.every(s=>s.ok(F)),vh:Object.keys(MDVH_CAT).every(k=>!MDVH_CAT[k].ok||MDVH_CAT[k].ok(F)),
        dc:Object.keys(MDD_CAT).every(k=>!MDD_CAT[k].ok||MDD_CAT[k].ok(F,1)),q:MDD_QUARTIERS.every(q=>q.ok(F))}});
    ok(md.sk&&md.vh&&md.dc&&md.q,'le monde en 3D : personnages, montures et chars, décors et quartiers ouverts ('+JSON.stringify(md)+')');
  }
  // La synchro Tradovate : son panneau dans Mon profil
  const tv=await p.evaluate(async()=>{openSettings();await new Promise(r=>setTimeout(r,450));const el=document.getElementById('tvx-pref');
    const r={la:!!el,txt:el?el.textContent:''};try{closeSettings()}catch(e){}document.querySelectorAll('.modal-overlay.open,.modal-overlay.show').forEach(m=>m.classList.remove('open','show'));return r});
  ok(tv.la&&/Extension non détectée|Synchro Tradovate/i.test(tv.txt),nom+' : Mon profil montre la synchro Tradovate');
  if(i>1)continue;   // les deux écritures d'Eyniss : le reste est le même compte

  // Le Pass : la mention, le Trésor entier
  T=await tresor();E=await etat();
  ok(E.mention,nom+' : « Admin · tout débloqué » dans le pupitre du Pass');
  ok(E.rec===tomAvant.rec&&E.badges===tomAvant.badges,nom+' : les récompenses à réclamer et les pastilles des onglets restent les vraies ('+E.rec+')');
  ok(T.genres.every(g=>{const m=g.match(/(\d+)\/(\d+)/);return m&&m[1]===m[2]}),nom+' : chaque genre du Trésor est entier ('+T.genres.join(' ')+')');
  ok(T.non===0&&T.verrou===0,nom+' : aucun objet « pas encore à toi », aucun cadenas');
  ok(new RegExp(E.tot+'\\s+objets\\s+sur\\s+'+E.tot).test(T.txt.replace(/\u00a0/g,' ')),nom+' : « '+E.tot+' objets sur '+E.tot+' »');
  ok(T.vendre.every(id=>E.inv.indexOf(id)>=0),nom+' : « Vendre » seulement sous les vrais objets ('+T.vendre.length+' : '+T.vendre.join(', ')+')');
  ok(!E.proxy,nom+' : après le dessin, le vrai trésor est revenu à sa place (pas de Proxy dans les données)');
  // L'aperçu d'un objet virtuel (le plus rare de chaque genre)
  const ap=await p.evaluate(()=>{const P=psEtat(), out=[];
    PS_TYPES.forEach(x=>{const ids=Object.keys(PS_OBJ).filter(id=>PS_OBJ[id].t===x[0]&&!P.inv[id]).sort((a,b)=>PS_RARE[PS_OBJ[b].r].rang-PS_RARE[PS_OBJ[a].r].rang);
      if(!ids.length)return;const h=pscApercuPanneau(ids[0]);
      out.push({id:ids[0],porter:/psPorterClic\(/.test(h)||/id="psc-ap-g1"/.test(h),ven:/psc-ap-ven/.test(h),mk:/psc-ap-mk/.test(h),adm:/débloqué pour les admins/i.test(h),pas:/Pas encore à toi/.test(h)})});
    return out});
  ok(ap.length>=6&&ap.every(a=>a.porter&&!a.ven&&!a.mk&&a.adm&&!a.pas),nom+' : l’aperçu d’un objet virtuel : « Porter », « Débloqué pour les admins », ni « Vendre à la Néo-Agora » ni « Mettre en vente au marché » ('+ap.filter(a=>!(a.porter&&!a.ven&&!a.mk&&a.adm)).map(a=>a.id).join(',')+')');
  // Porter un objet virtuel de chaque genre (le plus rare) : partout, et ce qui se publie
  const port=await p.evaluate(()=>{const P=psEtat(), R={};
    PS_TYPES.forEach(x=>{const f=x[1], ids=Object.keys(PS_OBJ).filter(id=>PS_OBJ[id].t===x[0]&&!P.inv[id]).sort((a,b)=>PS_RARE[PS_OBJ[b].r].rang-PS_RARE[PS_OBJ[a].r].rang);
      if(ids.length)R[f]=ids[0]});
    const ok={};Object.keys(R).forEach(f=>{ok[f]=psEquiper(R[f])&&P.eq[f]===R[f]});
    PS.ver++;PS.memo=null;PS.deMoi=null;
    const pub=psPublic(), eqP=pub&&pub.eq||{}, moi=psDe(sfMoi())||{};
    return {R,ok,pub:Object.keys(R).every(f=>eqP[f]===R[f]),fil:Object.keys(R).every(f=>(moi.eq||{})[f]===R[f]),
      cadre:psCadreDe(sfMoi())===R.c,pp:(psDefis()&&psDefis().pp||[]).find(x=>x.x.id==='pp-cadre')};
  });
  ok(Object.keys(port.ok).length===7&&Object.values(port.ok).every(Boolean),nom+' : un objet virtuel de chaque genre se porte (sept genres, sans les ambiances retirées : '+Object.values(port.R).join(', ')+')');
  ok(port.pub&&port.fil&&port.cadre,nom+' : ce qui est porté se montre (le Fil, la carte) et se publie (public.pass.eq)');
  ok(!port.pp||!port.pp.fait||tomAvant.inv.length===0,nom+' : le premier pas « Porte un cadre » ne se fait pas avec un cadre virtuel ('+JSON.stringify(port.pp&&{fait:port.pp.fait,pris:port.pp.pris})+')');
  const fil=await p.evaluate(c=>{switchView('commu');soc.onglet='fil';renderCommu();return new Promise(r=>setTimeout(()=>r(document.querySelectorAll('#soc-host .ps-avt, #soc-host [class*="ps-c-"]').length),900))},port.R.c);
  ok(fil>0,nom+' : le Fil montre la photo habillée de ce qui est porté ('+fil+')');

  // « Ma carte » : chaque objet de chaque genre à porter
  await pass('carte');
  const mc=await p.evaluate(async()=>{const out={};
    for(const s of PSC_SEC.filter(s=>s.t)){PSC.ouv='';pscPlier(s.f);await new Promise(r=>setTimeout(r,60));
      const n=document.querySelectorAll('#psc-o-'+s.f+' .psc-op:not(.sans)').length, tot=Object.keys(PS_OBJ).filter(id=>PS_OBJ[id].t===s.t).length;out[s.f]=[n,tot]}
    PSC.ouv='';pscPlier('in');await new Promise(r=>setTimeout(r,80));
    out.ins=document.querySelectorAll('#psc-o-in .psc-chb').length;return out});
  ok(Object.keys(mc).filter(k=>k!=='ins').every(k=>mc[k][0]===mc[k][1]),nom+' : « Ma carte » propose chaque objet de chaque genre ('+Object.keys(mc).filter(k=>k!=='ins').map(k=>k+' '+mc[k].join('/')).join(', ')+')');
  ok(mc.ins>=40,nom+' : « Ma carte » propose les insignes à porter ('+mc.ins+')');
  const ins=await p.evaluate(()=>{const P=psEtat(), L=psInsListe(P,999);
    const vir=[...document.querySelectorAll('#psc-o-in .psc-chb')].map(b=>b.dataset.ins).filter(id=>!P.ins[id]).slice(0,2);
    P.eq.in=[];vir.forEach(id=>pscInsigne(id));PS.ver++;PS.memo=null;PS.deMoi=null;
    return {vir,eq:P.eq.in.slice(),pub:(psPublic().eq||{}).in||[],pubIns:psPublic().ins||[],reels:Object.keys(P.ins)}});
  ok(ins.vir.length===2&&ins.eq.join()===ins.vir.join()&&ins.pub.join()===ins.vir.join(),nom+' : deux insignes virtuels portés sur la carte, publiés comme portés ('+ins.eq.join(', ')+')');
  ok(ins.pubIns.every(id=>ins.reels.indexOf(id)>=0),nom+' : la liste des insignes publiés (public.pass.ins) reste celle des vrais ('+ins.pubIns.length+')');
  if(i===0){await p.evaluate(m=>{PSC.ouv=m?'a':'c';pscCorps();const c=document.getElementById('ps-corps');
      window.scrollTo(0,Math.max(0,c.getBoundingClientRect().top+scrollY-(m?150:170)))},mobile);await pause(900);await shot('ma-carte');
    // la rangée dépliée : chaque objet du genre, à porter
    if(mobile){await p.evaluate(()=>{const o=document.querySelector('#psc .psc-it.ouv');if(o)window.scrollTo(0,Math.max(0,o.getBoundingClientRect().top+scrollY-170))});await pause(700);await shot('ma-carte-objets')}}

  // Le Codex complet, la fiche d'une carte qu'on n'a pas vraiment
  X=await codex();
  ok(X.nb===X.tot&&X.reel===base.cx.length,nom+' : le Codex est complet (l’album dit '+X.nb+' sur '+X.tot+' ; le vrai Codex reste à '+X.reel+')');
  const fi=await p.evaluate(()=>{const P=psEtat(), c=PCD_L.find(c=>!P.cx[c.id]&&c.rk!=='commun')||PCD_L.find(c=>!P.cx[c.id]);
    pcdFicheOuvrir(c.id);const f=document.getElementById('pcd-f'), t=f?f.textContent:'';
    const r={id:c.id,txt:t.indexOf(c.txt.slice(0,40))>=0,lecon:/La leçon pour ton trading/.test(t),adm:/Débloquée pour les admins/.test(t),
      invalide:/Invalid Date/.test(t),non:/Pas encore dans ton Codex/.test(t)};pcdFicheFermer();return r});
  ok(fi.txt&&fi.lecon&&fi.adm&&!fi.invalide&&!fi.non,nom+' : la fiche d’une carte virtuelle : son histoire, sa leçon, « Débloquée pour les admins » ('+JSON.stringify(fi)+')');
  // Les insignes (Succès), les grandes récompenses de la piste, les chapitres du fil de la saison
  await pass('succes');
  const su=await p.evaluate(()=>document.querySelectorAll('#ps .ps-ins').length);
  ok(su>=40,nom+' : « Tes insignes » montre les insignes des mythes, du Classement et les reliques ('+su+')');
  await pass('saison');
  const gr=await p.evaluate(()=>({a:document.querySelectorAll('#ps .ps-grc.a').length,n:document.querySelectorAll('#ps .ps-grc').length}));
  ok(gr.n>0&&gr.a===gr.n,nom+' : les grandes récompenses de la piste sont à toi ('+gr.a+'/'+gr.n+')');
  if(i===0){await p.evaluate(()=>window.scrollTo(0,0));await pause(500);await shot('pupitre')}
  await pass('quetes');
  const ch=await p.evaluate(()=>({n:document.querySelectorAll('#ps .pqt-ch li').length,ouv:document.querySelectorAll('#ps .pqt-ch li.ouvert').length,
    ici:document.querySelectorAll('#ps .pqt-ch li.ici').length,ver:/S’ouvre au niveau/.test((document.querySelector('#ps .pqt-ch')||{}).textContent||'')}));
  ok(ch.n>0&&ch.ouv===ch.n&&ch.ici===1&&!ch.ver,nom+' : chaque chapitre du fil de la saison se lit, le chapitre en cours reste marqué ('+JSON.stringify(ch)+')');

  // L'économie reste réelle
  const eco=await p.evaluate(async()=>{
    const P=psEtat(), reels=Object.keys(P.inv).filter(k=>P.inv[k]), vid=Object.keys(PS_OBJ).find(id=>!P.inv[id]&&psmEchangeable(id)&&!PS_OBJ[id].depart);
    const dr0=P.dr, g0=psCalc().g;
    const r={vid,possede:psPossede(P,vid),peut:psmPeutVendre(vid),vendre:psVendre(vid),mk:await psmVendre(vid,psmRef(vid))};
    // le marché : la page « Vendre » ne liste que de vrais objets
    PSU.ag2='vendre';psOnglet('agora');await new Promise(z=>setTimeout(z,300));
    const h=(document.getElementById('psm-page')||{}).innerHTML||'', ids=[...h.matchAll(/psmChoisir\('([^']+)'\)/g)].map(m=>m[1]);
    r.listeVendre=ids.every(id=>reels.indexOf(id)>=0);r.nListe=ids.length;r.virListe=ids.filter(id=>reels.indexOf(id)<0);
    r.annonces=Object.keys(window.__db||{}).filter(k=>/^marche\//.test(k)&&__db[k].o===vid).length;
    // la Néo-Agora : « Acheter » pour ce qui n'est pas vraiment à soi
    PSU.ag2='';psOnglet('agora');await new Promise(z=>setTimeout(z,300));
    const A=psAgora(), items=[A.une].concat(A.items);
    r.agora=items.filter(id=>!P.inv[id]).length;r.acheter=document.querySelectorAll('#ps .ps-agc button[onclick^="psAcheterClic"], #ps .ps-une button[onclick^="psAcheterClic"]').length;
    // les coffres : « À toi » seulement pour les vrais objets
    psOnglet('coffres');await new Promise(z=>setTimeout(z,300));
    const lis=[...document.querySelectorAll('#ps li.ps-cofo[data-o]')];
    r.cofN=lis.length;r.cof=lis.every(li=>li.classList.contains('a')===!!(P.inv[li.dataset.o]||psmDepot(P,li.dataset.o)));
    r.dr=P.dr===dr0;r.g=psCalc().g===g0;
    // une récompense qui donne un objet qu'on n'a que virtuellement : il arrive pour de vrai (pas un doublon en Mint'or)
    const don=Object.keys(PS_OBJ).find(id=>!P.inv[id]&&id!==vid&&!PS_OBJ[id].depart), dr1=P.dr, o=psDonner(P,{o:don},'Essai','essai');
    r.don=!!(P.inv[don]&&!o.doublon&&P.dr===dr1);
    return r});
  ok(!eco.possede,nom+' : hors d’un dessin, psPossede dit le vrai trésor ('+eco.vid+')');
  ok(!eco.peut&&eco.vendre&&eco.vendre.err==='absent'&&eco.mk&&eco.mk.err==='absent'&&!eco.annonces,nom+' : un objet virtuel ne se vend ni à la Néo-Agora ni au marché des traders ('+JSON.stringify({peut:eco.peut,v:eco.vendre,mk:eco.mk})+')');
  ok(eco.listeVendre,nom+' : la page « Vendre » du marché ne liste que de vrais objets ('+eco.nListe+(eco.virListe.length?' ; virtuels : '+eco.virListe.join(','):'')+')');
  ok(eco.agora===0||eco.acheter>0,nom+' : la Néo-Agora propose « Acheter » pour ce qui n’est pas vraiment à toi ('+eco.acheter+' sur '+eco.agora+')');
  ok(eco.cofN>0&&eco.cof,nom+' : un coffre dit « À toi » pour les vrais objets seulement ('+eco.cofN+' objets)');
  ok(eco.dr&&eco.g,nom+' : les Mint’or et l’alpha n’ont pas bougé');
  ok(eco.don,nom+' : un objet donné par une récompense arrive pour de vrai (pas un doublon)');
  // Rien de virtuel dans la sauvegarde ni dans le Pass publié
  const sv=await p.evaluate(()=>{const d=getUserData(), P=d.pass, J=JSON.parse(JSON.stringify(P)), pub=psPublic();
    return {inv:Object.keys(J.inv).length,invP:Object.keys(P.inv).filter(k=>P.inv[k]).length,tot:Object.keys(PS_OBJ).length,cx:Object.keys(J.cx||{}).length,ins:Object.keys(J.ins||{}).length,
      no:pub.k&&pub.k.no,odcx:pub.od&&pub.od.cx,vx:(pub.vx||[]).every(id=>P.cx[id]),proxy:!!PAT.prox.get(P.inv)}});
  ok(sv.inv===sv.invP&&sv.inv<sv.tot&&sv.cx===base.cx.length&&sv.ins===base.ins.length&&!sv.proxy,nom+' : la sauvegarde garde le vrai trésor ('+sv.inv+' objets sur '+sv.tot+'), le vrai Codex ('+sv.cx+'), les vrais insignes ('+sv.ins+')');
  ok(sv.no===sv.invP&&sv.odcx===sv.cx&&sv.vx,nom+' : le Pass publié dit les vrais nombres (objets '+sv.no+', cartes '+sv.odcx+')');
  // « Les champions de l'alpha » : seulement les vrais insignes
  const champ=await p.evaluate(()=>{soc.clBoard='gloire';const h=typeof ccChampionsHTML==='function'?ccChampionsHTML():'';return /cc-chp-c[^"]*moi/.test(h)});
  ok(!champ,nom+' : « Les champions de l’alpha » ne te comptent pas pour un insigne virtuel');
}

/* ── 3. La vue lecture seule d'un membre : rien de virtuel ── */
await qui('hichemgff@gmail.com');
const vue=await p.evaluate(()=>{const av=window.adminVueActive;window.adminVueActive=()=>true;
  try{PS.ver++;PS.memo=null;PS.deMoi=null;return {actif:patActif(),tvx:tvxAutorise(),n:Object.keys(PS_OBJ).filter(id=>patAvec(()=>psEtat().inv[id],null,[])).length,reels:Object.keys(psEtat().inv).length}}
  finally{window.adminVueActive=av}});
ok(!vue.actif&&vue.n===vue.reels,'la vue lecture seule d’un membre : rien de virtuel ('+vue.n+' objets lus, '+vue.reels+' vrais)');

/* ── 4. Le membre de nouveau : tout comme avant ── */
await qui('tom@jedusor.fr');
E=await etat();
ok(!E.admin&&!E.tvx&&!E.emp&&E.ferme&&E.capsule,'le membre : ni admin, ni synchro, l’Empire refermé');
T=await tresor();E=await etat();
ok(T.non>0&&!E.mention,'le membre : son Trésor redit ce qu’il n’a pas, pas de mention');
X=await codex();
ok(X.nb===X.reel&&X.nb<X.tot,'le membre : son Codex redevient le sien ('+X.nb+' sur '+X.tot+')');
const rev=await p.evaluate(()=>{const P=psEtat(), eq=psEqPublic(P);return Object.keys(PS_EQ_T).every(f=>!eq[f]||P.inv[eq[f]])&&(eq.in||[]).every(id=>P.ins[id])});
ok(rev,'le membre : ce qui était porté sans l’avoir ne se montre plus (psEqPublic)');
await p.evaluate(()=>switchView('empire'));await pause(700);
em=await p.evaluate(()=>({pan:!!document.querySelector('#emp-bientot .ebt-carte'),emp:document.getElementById('emp').children.length}));
ok(em.pan&&!em.emp,'le membre : #empire redit « Bientôt disponible »');
const tv2=await p.evaluate(async()=>{openSettings();await new Promise(r=>setTimeout(r,450));const la=!!document.getElementById('tvx-pref');try{closeSettings()}catch(e){}return la});
ok(!tv2,'le membre : pas de synchro Tradovate dans Mon profil');

/* ── 5. Partout ── */
const R=await p.evaluate(()=>({t:document.querySelectorAll('#ps [title],#pcd-f [title],#soc-host [title]').length,nat:document.querySelectorAll('#ps select,#ps input[type=checkbox]:not([hidden])').length}));
ok(R.t===0&&R.nat===0&&natives===0,'rien de natif, aucune bulle title');
/* ── Une autre écriture d'une adresse d'admin (« hichem.gff@gmail.com ») : rien sans une adresse vérifiée par Google ── */
{const R=await p.evaluate(()=>{const u=currentUser,av=[u.email,u.emailVerified],r={};
  u.email='hichem.gff@gmail.com';u.emailVerified=false;r.nonVerif=adtAdmin();r.argNonVerif=adtAdmin('hichem.gff@gmail.com');
  u.emailVerified=true;r.verif=adtAdmin();r.autre=adtAdmin('Eyniss.Bouzned+x@gmail.com');
  u.email=av[0];u.emailVerified=av[1];return r});
ok(!R.nonVerif&&!R.argNonVerif,'« hichem.gff@gmail.com » non vérifiée : aucun déblocage (un compte e-mail / mot de passe ne suffit pas)');
ok(R.verif&&!R.autre,'la même boîte vérifiée par Google : débloquée ; une autre écriture qui n’est pas le membre connecté : non');}
ok(errs.length===0,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
