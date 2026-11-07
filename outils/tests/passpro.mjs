// Le Minotor Pass rendu professionnel (7 novembre 2026 : « il faut drastiquement améliorer les graphismes et les animations… ça
// fait très amateur ») sur le Firestore simulé (sfmock.mjs, passdemo.mjs) :
//  · la clarté : cinq onglets (Saison · Défis · Collection · Boutique · Profil), chacun ses pages ; les onze pages d'avant toutes
//    trouvables, leurs adresses (et les anciennes, #communaute/pass/…) ; une seule pastille par onglet, seulement quand un geste
//    attend (pas l'onglet ouvert, plus de compteur de nouveautés) ; l'explication derrière un ⓘ ; la hiérarchie des cartes (les plus
//    rares d'abord, les Divines en grand) ; le crochet des œuvres (psArtHTML) ; le Cyclope du NFP sans l'œil barré ;
//  · les animations (présentes, puis absentes en mouvement réduit) : le pouce des onglets qui glisse, la page qui glisse dans le sens
//    du geste, une tâche faite (le rond, le titre barré, « +40 α » qui file, le compteur qui défile), « Tout réclamer » (les pastilles
//    l'une après l'autre), les Mint’or qui défilent, un niveau gagné, une carte qui se retourne ;
//  · rien qui se chevauche : la barre collée sans rien dessous, la barre d'onglets du bas (le fondu, les noms entiers, le pouce qui
//    suit la capsule petite) ; le clavier ; rien de natif, aucun title, rien qui déborde.
//   node passpro.mjs [largeur hauteur]   (1440 900 ; aussi 390 844, 360 740 ; JD_CLAIR=1 : en clair ; JD_DPR=2 : captures nettes)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {passDemo} from './passdemo.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760,suf=(process.env.JD_CLAIR==='1'?'clair_':'')+W;
const {p,b,errs,fin}=await ouvrir(8860+(W%13),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=(n,full)=>p.screenshot({path:S+'shots/passpro_'+n+'_'+suf+'.png',fullPage:!!full}).catch(e=>console.log('(capture '+n+' : '+String(e.message).split('\n')[0]+')'));
const att=ms=>p.waitForTimeout(ms);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);await communaute(p,{dm:true});await passDemo(p);
// les tâches qui se cochent seules sont coupées au départ : ce test les coche lui-même, pour voir l'animation
await p.evaluate(()=>{window.JD_TACHES_AUTO=false;switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu();});
await att(2400);
await p.evaluate(()=>psOuvrir('saison'));await att(1600);
const calme=async on=>p.evaluate(on=>{document.documentElement.classList.toggle('v2-calme',on)},on);

/* ── 1. Cinq onglets, chacun ses pages ── */
let R=await p.evaluate(()=>({tabs:[...document.querySelectorAll('#ps-tabs [role=tab]')].map(b=>b.id.slice(5)),noms:[...document.querySelectorAll('#ps-tabs [role=tab] span')].map(s=>s.textContent),
  sel:[...document.querySelectorAll('#ps-tabs [aria-selected="true"]')].map(b=>b.id),lab:document.getElementById('ps-tabs').getAttribute('aria-label'),
  pan:document.getElementById('ps-corps').getAttribute('role')+' '+document.getElementById('ps-corps').getAttribute('aria-labelledby')}));
ok(R.tabs.join(',')==='saison,defis,collection,boutique,profil','cinq onglets : '+R.noms.join(' · '));
ok(R.sel.length===1&&R.sel[0]==='ps-t-saison'&&R.lab==='Minotor Pass'&&R.pan==='tabpanel ps-t-saison','un seul choisi, la Saison ; le panneau qu’il nomme ('+R.pan+')');
const pages={defis:['defis','quetes','oracle'],collection:['codex','collection'],boutique:['coffres','agora'],profil:['carte','succes','activite']};
for(const g of Object.keys(pages)){
  await p.evaluate(g=>psGroupe(g),g);await att(500);
  R=await p.evaluate(()=>({o:PSU.onglet,sous:[...document.querySelectorAll('#ps-sous [role=tab]')].map(b=>b.id.slice(5)),noms:[...document.querySelectorAll('#ps-sous [role=tab]')].map(b=>b.textContent.replace(/\d+\+?$/,'')),
    lab:document.getElementById('ps-sous')&&document.getElementById('ps-sous').getAttribute('aria-label'),pan:document.getElementById('ps-corps').getAttribute('aria-labelledby'),secs:document.querySelectorAll('#ps-corps .ps-sec').length}));
  ok(R.sous.join(',')===pages[g].join(',')&&R.o===pages[g][0]&&R.pan==='ps-s-'+pages[g][0]&&R.secs>0,g+' : ses pages ('+R.noms.join(' · ')+'), la première ouverte');
}
// les onze pages d'avant, toutes trouvables : l'onglet et la page s'allument
const onze=['saison','defis','quetes','oracle','codex','coffres','agora','collection','carte','succes','activite'];
R=await p.evaluate(async onze=>{const out=[];for(const o of onze){psOnglet(o);await new Promise(r=>setTimeout(r,120));
  const G=PS_GROUPES.find(G=>G[3].includes(o));const t=document.querySelector('#ps-t-'+G[0]+'[aria-selected="true"]'), s=G[3].length>1?document.querySelector('#ps-s-'+o+'[aria-selected="true"]'):true;
  out.push(o+':'+(PSU.onglet===o&&!!t&&!!s&&document.getElementById('ps-corps').textContent.trim().length>40?'1':'0'))}return out},onze);
ok(R.every(x=>/:1$/.test(x)),'les onze pages d’avant se trouvent (l’onglet et la page allumés) : '+R.filter(x=>/:0$/.test(x)).join(' '));
// un groupe rouvre sa dernière page ; toucher l'onglet ouvert revient à sa première
R=await p.evaluate(()=>{psOnglet('succes');psGroupe('saison');psGroupe('profil');const a=PSU.onglet;psGroupe('profil');return {a,b:PSU.onglet}});
ok(R.a==='succes'&&R.b==='carte','un groupe rouvre sa dernière page (Succès) ; toucher l’onglet ouvert revient à sa première (Ma carte)');

/* ── 2. Les adresses : chaque page garde la sienne, l'ancienne mène toujours au bon endroit ── */
await p.evaluate(()=>{if(typeof adrDemarrer==='function')adrDemarrer()});await att(600);
const adr=async h=>{await p.evaluate(h=>{location.hash=h},h);await att(900);return p.evaluate(()=>({h:location.hash,o:PSU.onglet,g:(document.querySelector('#ps-tabs [aria-selected="true"]')||{}).id}))};
R=await adr('#communaute/pass/coffres');ok(R.h==='#communaute/minotor-pass/coffres'&&R.o==='coffres'&&R.g==='ps-t-boutique','l’ancienne #communaute/pass/coffres : la Boutique, ses coffres ('+R.h+')');
R=await adr('#communaute/minotor-pass/quetes');ok(R.o==='quetes'&&R.g==='ps-t-defis','#…/minotor-pass/quetes : les Défis, les quêtes');
R=await adr('#communaute/minotor-pass/tresor');ok(R.o==='collection'&&R.g==='ps-t-collection','#…/tresor : la Collection, le Trésor');
R=await adr('#communaute/minotor-pass/grand-livre');ok(R.o==='activite'&&R.g==='ps-t-profil','#…/grand-livre : le Profil, le Grand Livre');
R=await adr('#communaute/minotor-pass/boutique');ok(R.o==='coffres'&&R.h==='#communaute/minotor-pass/coffres','#…/boutique : la page qu’ouvre l’onglet, son adresse ('+R.h+')');
R=await adr('#communaute/minotor-pass/collection');ok(/codex|collection/.test(R.o)&&R.g==='ps-t-collection','#…/collection : la Collection ('+R.o+')');
await p.goBack();await att(900);
R=await p.evaluate(()=>({h:location.hash,o:PSU.onglet}));ok(R.h==='#communaute/minotor-pass/coffres'||R.h==='#communaute/minotor-pass/grand-livre','le retour du navigateur revient à la page d’avant ('+R.h+')');
await p.evaluate(()=>psOnglet('saison'));await att(500);

/* ── 3. Une seule pastille par onglet, seulement quand un geste attend ── */
R=await p.evaluate(()=>{const n=psBadges();const par=[...document.querySelectorAll('#ps-tabs [role=tab]')].map(b=>({id:b.id,n:b.querySelectorAll('.ps-tn').length,sel:b.getAttribute('aria-selected')==='true',lab:b.getAttribute('aria-label')||''}));
  return {par,n,oracle:!!document.querySelector('#ps-t-defis .ps-tn')&&!n.defis,cx:typeof P==='undefined'}});
ok(R.par.every(x=>x.n<=1),'une seule pastille par onglet au plus');
ok(R.par.filter(x=>x.sel).every(x=>x.n===0),'l’onglet ouvert n’en porte pas');
ok(R.par.every(x=>!x.n||/à réclamer|à ouvrir|à voir/.test(x.lab)),'une pastille dit le geste qui attend ('+R.par.filter(x=>x.n).map(x=>x.lab).join(' ; ')+')');
// plus de compteur de nouveautés : une question de l'Oracle pas répondue, une carte pas encore vue ne font pas de pastille
R=await p.evaluate(()=>{const P=psEtat();P.cxNv=Object.keys(P.cx||{}).slice(0,3);PS.ver++;PS.memo=null;psMajVue();
  const d=document.querySelector('#ps-t-defis .ps-tn'), c=document.querySelector('#ps-t-collection .ps-tn');const n=psBadges();return {d:d?d.textContent:'',c:c?c.textContent:'',def:n.defis}});
ok(!R.c&&(!R.d||Number(R.d.replace('+',''))===R.def||R.d==='9+'),'ni l’Oracle du jour ni les cartes pas encore vues ne font de pastille (Collection : « '+R.c+' »)');
R=await p.evaluate(()=>{const b=document.querySelector('#cm-tabs button[data-t="pass"] .cm-tab-n');return {h:b?b.hidden:true}});
ok(R.h,'le Pass ouvert : sa pastille de la barre de la Communauté se tait (elles ne s’empilent pas)');
R=await p.evaluate(()=>getComputedStyle(document.querySelector('#ps .ps-rc.e-pret')||document.body,'::after').backgroundColor);
ok(!/255, 69, 58/.test(R),'plus de point rouge sur chaque case prête de la piste');

/* ── 4. L'explication derrière un ⓘ ── */
R=await p.evaluate(()=>{const L=[...document.querySelectorAll('#ps-corps .ps-sec-h')];const longs=L.filter(h=>{const p=h.querySelector(':scope>p');return p&&p.textContent.length>60});
  const i=document.querySelector('#ps-corps .ps-info');return {longs:longs.length,n:document.querySelectorAll('#ps-corps .ps-info').length,exp:i&&i.getAttribute('aria-expanded'),ctl:i&&i.getAttribute('aria-controls'),
    cache:i&&document.getElementById(i.getAttribute('aria-controls')).hidden,lab:i&&i.getAttribute('aria-label')}});
ok(R.longs===0&&R.n>=3,'plus de longue phrase sous un titre : '+R.n+' ⓘ dans la Saison');
ok(R.exp==='false'&&R.cache&&/^Comment ça marche/.test(R.lab||''),'le ⓘ : un bouton replié (aria-expanded, aria-controls), « '+R.lab+' »');
await p.evaluate(()=>document.querySelector('#ps-corps .ps-info').click());await att(350);
R=await p.evaluate(()=>{const i=document.querySelector('#ps-corps .ps-info');return {exp:i.getAttribute('aria-expanded'),vu:!document.getElementById(i.getAttribute('aria-controls')).hidden}});
ok(R.exp==='true'&&R.vu,'un toucher déplie l’explication');
R=await p.evaluate(()=>{PS.ver++;PS.memo=null;document.getElementById('ps-corps').dataset.h='';psMajVue();const i=document.querySelector('#ps-corps .ps-info');return {exp:i.getAttribute('aria-expanded'),vu:!document.getElementById(i.getAttribute('aria-controls')).hidden}});
ok(R.exp==='true'&&R.vu,'redessinée, la plaque garde son explication dépliée');
await p.evaluate(()=>document.querySelector('#ps-corps .ps-info').click());

/* ── 5. Le pouce des onglets et la page qui glisse dans le sens du geste ── */
const pouce=async()=>p.evaluate(()=>{const t=document.getElementById('ps-tabs'),i=t.querySelector('.ps-tabs-ind'),on=t.querySelector('[aria-selected="true"]');const a=i.getBoundingClientRect(),b=on.getBoundingClientRect();
  return {dx:Math.abs(a.left-b.left),dw:Math.abs(a.width-b.width),tr:getComputedStyle(i).transitionDuration,op:getComputedStyle(i).opacity}});
R=await pouce();ok(R.dx<2&&R.dw<2&&R.op==='1','le pouce est sous l’onglet ouvert');
// le glissé : la classe posée sur #ps-corps au changement de page est relevée par un observateur (sous charge, le contrôle
// arrivait après les 0,46 s où elle reste)
const guetter=async()=>p.evaluate(()=>{window.__gl=[];const c=document.getElementById('ps-corps');if(window.__glObs)window.__glObs.disconnect();
  window.__glObs=new MutationObserver(()=>{['ps-gl-d','ps-gl-g'].forEach(k=>{if(c.classList.contains(k)&&window.__gl.indexOf(k)<0)window.__gl.push(k)})});
  window.__glObs.observe(c,{attributes:true,attributeFilter:['class']})});
const glisse=async()=>p.evaluate(()=>window.__gl.join(','));
await guetter();await p.click('#ps-t-boutique');await att(60);
R=await p.evaluate(()=>({gl:window.__gl.join(','),tr:getComputedStyle(document.querySelector('#ps-tabs .ps-tabs-ind')).transitionDuration}));
ok(R.gl==='ps-gl-d'&&/0\.5s/.test(R.tr),'vers la droite (la Boutique) : la page arrive de la droite, le pouce glisse sur un ressort ('+R.tr+')');
await att(700);R=await pouce();ok(R.dx<2&&R.dw<2,'le pouce s’arrête sous la Boutique');
await guetter();await p.click('#ps-t-defis');await att(60);
R=await glisse();ok(R==='ps-gl-g','vers la gauche (les Défis) : la page arrive de la gauche');
await att(600);
await p.evaluate(()=>psOnglet('defis'));await att(500);
await guetter();await p.click('#ps-s-oracle');await att(60);
R=await p.evaluate(()=>({gl:window.__gl.join(','),nav:!!document.getElementById('ps-sous')}));
ok(R.gl==='ps-gl-d'&&R.nav,'une page du même onglet (l’Oracle) : elle glisse, la barre des pages reste');
// un filtre qui redessine la même page ne glisse pas
await p.evaluate(()=>psOnglet('codex'));await att(500);
R=await p.evaluate(()=>{const c=document.getElementById('ps-corps');c.classList.remove('ps-gl-d','ps-gl-g');pcdChoisir('g','mythologie');return c.classList.contains('ps-gl-d')||c.classList.contains('ps-gl-g')});
ok(!R,'un filtre (le Codex) redessine sans glisser');
// au doigt : un glissé franc sur la page passe à la voisine
R=await p.evaluate(async()=>{psOnglet('codex');await new Promise(r=>setTimeout(r,200));const c=document.querySelector('#ps-corps .ps-sec');const r=c.getBoundingClientRect();
  const T=(x,y)=>new Touch({identifier:1,target:c,clientX:x,clientY:y});const y=r.top+20, x=window.innerWidth*.7;
  try{c.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[T(x,y)],changedTouches:[T(x,y)]}));
    c.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[T(x-140,y+6)]}))}catch(e){return 'sans Touch : '+e.message}
  await new Promise(r=>setTimeout(r,150));return PSU.onglet});
ok(R==='collection'||/^sans Touch/.test(R),'au doigt, un glissé vers la gauche passe à la page suivante (le Trésor) : '+R);

/* ── 6. Le clavier et le lecteur d'écran ── */
await p.evaluate(()=>psOnglet('saison'));await att(400);
await p.focus('#ps-t-saison');await p.keyboard.press('ArrowRight');await att(300);
R=await p.evaluate(()=>({f:document.activeElement.id,o:PSU.onglet}));ok(R.f==='ps-t-defis'&&/defis|quetes|oracle/.test(R.o),'→ : l’onglet suivant (sa dernière page), le focus suit');
await p.keyboard.press('End');await att(300);R=await p.evaluate(()=>({f:document.activeElement.id,o:PSU.onglet}));ok(R.f==='ps-t-profil'&&/carte|succes|activite/.test(R.o),'Fin : le Profil');
await p.evaluate(()=>{psOnglet('carte');document.getElementById('ps-s-carte').focus()});await p.keyboard.press('ArrowRight');await att(300);
R=await p.evaluate(()=>({f:document.activeElement.id,o:PSU.onglet}));ok(R.f==='ps-s-succes'&&R.o==='succes','dans la barre des pages, → passe aux Succès et garde le focus');

/* ── 7. La hiérarchie des cartes, le crochet des œuvres, le Cyclope ── */
R=await p.evaluate(async()=>{PCD_U.g='tout';PCD_U.f='oly';PCD_U.r='tout';PCD_U.miens=false;psOnglet('codex');await new Promise(r=>setTimeout(r,200));
  const L=[...document.querySelectorAll('#ps .pcd-gr>li')], rk=L.map(li=>PS_RARE[pcdCarte(li.querySelector('.pcd-c').id.slice(6)).rk].rang);
  const gr=document.querySelector('#ps .pcd-li.gr'), n=document.querySelector('#ps .pcd-li:not(.gr)');
  return {tri:rk.every((r,i)=>!i||r<=rk[i-1]),n:L.length,gr:gr?Math.round(gr.getBoundingClientRect().width):0,un:n?Math.round(n.getBoundingClientRect().width):0}});
ok(R.tri&&R.n>5,'l’album : les plus rares d’abord ('+R.n+' cartes)');
ok(R.gr>R.un*1.6,'une Divine ou une Primordiale en grand ('+R.gr+' px contre '+R.un+')');
// (les œuvres existent, pass-art.js : on les remplace le temps du test, puis une œuvre vide rend le médaillon, puis on les remet)
R=await p.evaluate(async()=>{const vrai=window.psArtHTML;window.psArtHTML=(id,t)=>'<span class="test-art" data-id="'+id+'" data-t="'+t+'"></span>';PS.ver++;PS.memo=null;document.getElementById('ps-corps').dataset.h='';psMajVue();
  const a=document.querySelectorAll('#ps .test-art').length;window.psArtHTML=()=>'';document.getElementById('ps-corps').dataset.h='';psMajVue();const r={a,b:document.querySelectorAll('#ps .test-art').length,m:document.querySelectorAll('#ps .pcd-med').length};
  window.psArtHTML=vrai;document.getElementById('ps-corps').dataset.h='';psMajVue();return r});
ok(R.a>5&&R.b===0&&R.m>5,'les œuvres se branchent par psArtHTML(id, taille) — '+R.a+' cartes — et le médaillon revient sans elle');
// (le médaillon, sans l'œuvre ; avec elle, la fresque du Cyclope)
R=await p.evaluate(()=>{const vrai=window.psArtHTML;window.psArtHTML=()=>'';const h=pcdMedHTML(pcdCarte('polypheme'),'xl');window.psArtHTML=vrai;
  return {slash:h.includes(JD_SF.eye_slash.slice(0,30)),cy:h.includes(PS_CYCLOPE.slice(0,20)),boss:PQT_BOSS.NFP.ic,art:typeof vrai!=='function'||/data-psa="polypheme"/.test(pcdMedHTML(pcdCarte('polypheme'),'xl'))}});
ok(!R.slash&&R.cy&&R.boss==='cyclope'&&R.art,'le Cyclope du NFP : son œil unique, plus l’« œil barré » (qui veut dire « masquer ») ; avec les œuvres, sa fresque');

/* ── 8. Rien qui se chevauche : la barre collée, la barre d'onglets du bas ── */
await p.evaluate(()=>{psOnglet('defis');window.scrollTo(0,0)});await att(500);
await p.evaluate(()=>window.scrollTo(0,1200));await att(500);
R=await p.evaluate(()=>{const ps=document.getElementById('ps'),b=document.getElementById('ps-barre'),cs=getComputedStyle(b,'::before'),rb=b.getBoundingClientRect(),q=document.getElementById('ps-plq');
  const cmx=document.getElementById('cmx-barre'), hb=cmx?cmx.getBoundingClientRect().bottom:0;
  // entre la barre de la Communauté et les onglets : la plaque, jamais le pupitre ni la page
  const x=rb.left+rb.width/2, pts=[hb+3,(hb+rb.top)/2,rb.top-3].map(y=>{const e=document.elementFromPoint(x,y);return e?(e.closest('#ps-plq')?'plaque':e.closest('#ps-barre')?'barre':e.closest('#cmx-barre')?'cmx':e.closest('#ps-salle')?'PUPITRE':e.closest('#ps-corps')?'PAGE':e.tagName):'rien'});
  return {colle:ps.classList.contains('colle'),op:cs.opacity,haut:Math.round(rb.top+parseFloat(cs.top)),plq:!q.hidden,pts}});
ok(R.colle&&R.op==='1'&&R.haut<=1&&R.plq,'collée : l’étagère monte jusqu’en haut de l’écran ('+R.haut+' px), la plaque est là');
ok(R.pts.every(x=>x==='plaque'||x==='barre'||x==='cmx'),'au-dessus des onglets collés, rien du pupitre ni de la page ('+R.pts.join(', ')+')');
// à chaque hauteur de défilement autour du moment où la barre se colle : jamais collée sans son étagère, ni l'inverse
R=await p.evaluate(async()=>{const b=document.getElementById('ps-barre'),ps=document.getElementById('ps');window.scrollTo(0,0);await new Promise(r=>setTimeout(r,80));
  const y0=b.getBoundingClientRect().top+window.scrollY-parseFloat(getComputedStyle(b).top), faux=[];
  for(let d=-40;d<=40;d+=4){window.scrollTo(0,Math.max(0,y0+d));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const colle=b.getBoundingClientRect().top<=parseFloat(getComputedStyle(b).top)+.5;if(colle!==ps.classList.contains('colle'))faux.push(d)}
  return faux});
ok(!R.length,'autour du moment où elle se colle, la barre et son étagère vont ensemble'+(R.length?' (écarts : '+R.join(' ')+')':''));
await shot('colle');
if(mobile){
  await p.evaluate(()=>window.scrollTo(0,0));await att(700);
  R=await p.evaluate(()=>{const f=document.getElementById('cmx-fondu'),o=document.getElementById('cmx-onglets');const cf=f&&getComputedStyle(f);
    const coupes=[...document.querySelectorAll('#cmx-onglets .cm-tab-c')].filter(c=>c.offsetWidth&&c.scrollWidth>c.clientWidth+1).map(c=>c.textContent);
    return {f:cf&&cf.display==='block'&&cf.position==='fixed',z:cf&&+cf.zIndex,zo:o?+getComputedStyle(o).zIndex:0,coupes,noms:[...document.querySelectorAll('#cmx-onglets .cm-tab-c')].map(c=>c.textContent)}});
  ok(R.f&&R.z<R.zo,'en bas, la page s’efface sous la barre d’onglets (le bord de défilement d’iOS)');
  ok(!R.coupes.length,'les rubriques du bas tiennent leur nom entier ('+R.noms.join(' · ')+')'+(R.coupes.length?' — coupées : '+R.coupes.join(', '):''));
  // la capsule petite (on descend) : le pouce de la rubrique suit ses boutons
  await p.evaluate(()=>window.scrollTo(0,600));await att(150);await p.evaluate(()=>window.scrollTo(0,1400));await att(900);
  R=await p.evaluate(()=>{const t=document.getElementById('cm-tabs'),pil=t&&t.querySelector('.cm-pil'),on=t&&t.querySelector('button.on');if(!pil||!on)return null;
    const a=pil.getBoundingClientRect(),b=on.getBoundingClientRect();return {mini:document.documentElement.classList.contains('cmx-mini'),dx:Math.round(Math.abs((a.left+a.width/2)-(b.left+b.width/2)))}});
  ok(R&&R.mini&&R.dx<=3,'la capsule petite : le pouce reste sous le Pass ('+(R&&R.dx)+' px d’écart)');
  await shot('bas');
}
await p.evaluate(()=>window.scrollTo(0,0));await att(300);

/* ── 9. Les animations des récompenses ── */
// une tâche faite : le rond, le titre barré, « +40 α » qui file vers le solde, le compteur qui défile
const preparer=async()=>p.evaluate(()=>{psOnglet('saison');window.scrollTo(0,0);
  // une tâche du jour faite à réclamer (l'auto est coupée) : la première de la récolte
  const D=psDefis();const e=D.jour.find(e=>e.fait&&!e.pris);return e?e.x.id:null});
let tache=await preparer();
if(!tache){await p.evaluate(()=>{const P=psEtat();const j=psAuj();P.j[j]=P.j[j]||{};['pub','com','lk','eq','dsc','orc','lec','sal','sdt','rvA','vote','note','suiv','tag'].forEach(k=>P.j[j][k]=(P.j[j][k]||0)+200);PS.ver++;PS.memo=null;psMajVue()});tache=await preparer()}
ok(!!tache,'une tâche du jour faite, à réclamer (« Réclamer » de secours, l’auto coupée) : '+tache);
if(tache){
  await p.evaluate(id=>{const r=document.querySelector('#ps-corps [data-k="t:jour:'+id+'"]');if(r)r.scrollIntoView({block:'center'})},tache);await att(400);
  const g0=await p.evaluate(()=>psCalc().N.g);
  await p.evaluate(id=>{const li=document.querySelector('#ps-corps [data-k="t:jour:'+id+'"]');li.querySelector('button.ps-recl').click()},tache);
  await att(90);
  R=await p.evaluate(id=>{const li=document.querySelector('#ps-corps [data-k="t:jour:'+id+'"]');const v=document.querySelector('.ps-vol');
    return {vient:li&&li.classList.contains('ps-vient'),rond:li&&getComputedStyle(li.querySelector('.ps-rk-o')).animationName,barre:li&&getComputedStyle(li.querySelector('.ps-rk-x')).animationName,
      vol:!!v,txt:v?v.textContent:'',g:psCalc().N.g}},tache);
  ok(R.vient&&R.rond==='ps-rond'&&R.barre==='ps-barre','une tâche faite : le rond se remplit, le titre se barre en se dessinant'+(R.vient?'':' '+JSON.stringify(R)));
  ok(R.vol&&/α/.test(R.txt),'« '+R.txt.trim()+' » file vers le solde de l’en-tête');
  await shot('tache-vol');
  await att(450);
  R=await p.evaluate(g=>{const e=document.querySelector('#ps-salle .ps-xp-l [data-ps-n]')||document.querySelector('#ps-plq [data-ps-g]');return {t:e?e.textContent:'',fin:psNb(psCalc().N.g)}},g0);
  await att(1600);
  const R2=await p.evaluate(()=>{const e=document.querySelector('#ps-salle .ps-xp-l [data-ps-n]');return {t:e?e.textContent:'',fin:psNb(psCalc().N.g),vol:!!document.querySelector('.ps-vol')}});
  ok(R2.t===R2.fin&&!R2.vol,'le compteur a défilé jusqu’au nouveau total ('+R2.fin+'), la pastille est partie');
}
// les Mint’or gagnés : le compteur défile
R=await p.evaluate(async()=>{const P=psEtat(),d0=P.dr;P.dr+=600;psChange(true);await new Promise(r=>setTimeout(r,140));
  const e=document.querySelector('#ps-salle [data-ps-dr]');const mi=e?e.textContent:'';await new Promise(r=>setTimeout(r,1400));return {mi,fin:e?e.textContent:'',d1:psNb(P.dr)}});
ok(R.mi!==R.fin&&R.fin===R.d1,'des Mint’or gagnés : le compteur défile ('+R.mi+' → '+R.fin+')');
// un niveau gagné : l'emblème monte et prend son nouveau chiffre ; la piste se remplit
R=await p.evaluate(async()=>{psOnglet('saison');window.scrollTo(0,0);await new Promise(r=>setTimeout(r,200));const n0=psCalc().N.n, P=psEtat();
  psDonner(P,{g:psSeuil(n0+2)-psCalc().N.g+5},'Essai','test');psChange(true);await new Promise(r=>setTimeout(r,250));
  const em=document.querySelector('#ps-salle .ps-niv .ps-em');return {n0,n1:psCalc().N.n,monte:em&&em.classList.contains('ps-monte'),an:em&&getComputedStyle(em).animationName,
    col:document.querySelectorAll('#ps-piste .ps-col.ps-monte').length,b:em&&em.querySelector('b').textContent}});
ok(R.n1>R.n0&&R.monte&&R.an==='ps-em-monte'&&R.b==String(R.n1),'un niveau gagné ('+R.n0+' → '+R.n1+') : l’emblème monte et prend son nouveau chiffre');
ok(R.col>=2,'la piste se remplit de niveau en niveau ('+R.col+' colonnes)');
R=await p.evaluate(()=>{const n=document.querySelector('#ps-piste .ps-col.ici .ps-nd'), cs=n&&getComputedStyle(n);return {bg:cs&&cs.backgroundImage,p:n&&n.style.getPropertyValue('--p'),an:cs&&cs.animationName}});
ok(/conic-gradient/.test(R.bg||'')&&R.p!==''&&/ps-anneau/.test(R.an||''),'ton niveau sur la piste : un anneau d’Activité (l’alpha vers le suivant, '+R.p+') qui se trace');
await att(1500);R=await p.evaluate(()=>(document.querySelector('#ps-toast.on')||{}).textContent||'');
ok(/Niveau \d+/.test(R),'le message du niveau gagné (« '+R.replace(/\s+/g,' ').trim().slice(0,60)+' »)');
await att(300);await shot('niveau');
// une carte du Codex gagnée : elle se retourne, puis rejoint l'album (l'onglet Collection)
R=await p.evaluate(async()=>{const P=pcdEtat(psEtat());const c=PCD_L.find(c=>!pcdA(P,c.id)&&c.rk==='legendaire')||PCD_L.find(c=>!pcdA(P,c.id));
  pcdDonner(P,c.id,'Essai');psChange(true);await new Promise(r=>setTimeout(r,500));
  const ov=document.querySelector('.ps-rv'), sr=document.getElementById('ps-rv-sr');
  return {id:c.id,ov:!!ov,an:ov&&getComputedStyle(ov.querySelector('.ps-rv-c')).animationName,face:ov&&ov.querySelector('.ps-rv-face b').textContent,sr:sr&&sr.textContent,
    pe:ov&&getComputedStyle(ov).pointerEvents,ah:ov&&ov.getAttribute('aria-hidden')}});
ok(R.ov&&R.an==='ps-rv'&&R.face&&R.pe==='none'&&R.ah==='true','une carte gagnée se retourne (« '+R.face+' ») sans prendre la main');
ok(/Nouvelle carte dans ton Codex/.test(R.sr||''),'un lecteur d’écran l’entend');
await att(450);await shot('carte');
await att(2600);R=await p.evaluate(()=>!!document.querySelector('.ps-rv'));ok(!R,'puis elle rejoint l’album et s’en va');
// « Tout réclamer » : les récompenses arrivent l'une après l'autre, vite
R=await p.evaluate(async()=>{psOnglet('saison');window.scrollTo(0,0);await new Promise(r=>setTimeout(r,200));if(!psAReclamer().n)return {n:0};
  // la piste à l'écran (ses cases prêtes) : on voit ce qui se coche
  const pi=document.getElementById('ps-piste');if(pi){pi.scrollIntoView({block:'center'});psPisteCaler(true);await new Promise(r=>setTimeout(r,300))}
  psToutClic();await new Promise(r=>setTimeout(r,120));
  const L=[...document.querySelectorAll('#ps-toast .ps-tp')];return {n:L.length,del:L.map(x=>parseFloat(getComputedStyle(x).animationDelay)),vient:document.querySelectorAll('#ps .ps-vient').length}});
ok(R.n>=2&&R.del.every((d,i)=>!i||d>R.del[i-1]),'« Tout réclamer » : '+R.n+' pastilles qui se posent l’une après l’autre ('+R.del.join(', ')+' s)');
ok(R.vient>=1,'et ce qui est réclamé à l’écran se coche à la suite ('+R.vient+')');
await att(300);await shot('tout');
await att(3000);

/* ── 10. En mouvement réduit : rien ne bouge ── */
await calme(true);
R=await p.evaluate(async()=>{psOnglet('saison');window.scrollTo(0,0);await new Promise(r=>setTimeout(r,200));const P=psEtat();P.dr+=300;
  const c0=PCD_L.find(c=>!pcdA(pcdEtat(P),c.id));pcdDonner(P,c0.id,'Essai');psDonner(P,{g:psSeuil(psCalc().N.n+1)-psCalc().N.g+5},'Essai','test');psChange(true);
  await new Promise(r=>setTimeout(r,200));psOnglet('defis');await new Promise(r=>setTimeout(r,50));
  return {vol:document.querySelectorAll('.ps-vol').length,rv:document.querySelectorAll('.ps-rv').length,mt:document.querySelectorAll('#ps .ps-monte').length,
    gl:document.getElementById('ps-corps').classList.contains('ps-gl-d')||document.getElementById('ps-corps').classList.contains('ps-gl-g'),
    tr:getComputedStyle(document.querySelector('#ps-tabs .ps-tabs-ind')).transitionDuration,dr:document.querySelector('#ps-salle [data-ps-dr]').textContent,fin:psNb(P.dr)}});
ok(!R.vol&&!R.rv&&!R.mt&&!R.gl,'mouvement réduit : rien ne file, aucune carte ne se retourne, rien ne monte ni ne glisse');
ok(/^0s/.test(R.tr)&&R.dr===R.fin,'le pouce saute, les chiffres sont posés tels quels ('+R.fin+')');
await calme(false);

/* ── 11. Les captures au téléphone, et les contrôles de toujours ── */
for(const o of ['saison','defis','quetes','codex','collection','coffres','carte','succes']){
  await p.evaluate(o=>{psOnglet(o);window.scrollTo(0,0)},o);await att(o==='coffres'?900:500);await shot('p-'+o);
}
for(const [o,sel,n] of [['quetes','.pqt-boss','boss'],['saison','.ps-sec-hub','hub'],['codex','.pcd-sec-al','album'],['saison','.ps-sec-piste','piste']]){
  await p.evaluate(([o,sel])=>{if(o==='codex'){PCD_U.g='tout';PCD_U.f='oly';PCD_U.r='tout';PCD_U.miens=false}psOnglet(o);const e=document.querySelector('#ps '+sel);if(e){const y=e.getBoundingClientRect().top+window.scrollY-(parseFloat(getComputedStyle(document.getElementById('ps')).getPropertyValue('--ps-pile'))||120)-12;window.scrollTo(0,y)}},[o,sel]);
  await att(600);await shot('v-'+n);
}
await p.evaluate(()=>{psOnglet('saison');window.scrollTo(0,0)});await att(400);
R=await p.evaluate(()=>({t:document.querySelectorAll('#ps [title]').length,nat:document.querySelectorAll('#ps select,#ps input[type=checkbox]:not([hidden])').length,hx:document.documentElement.scrollWidth-document.documentElement.clientWidth}));
ok(R.t===0&&R.nat===0&&R.hx<=1,'aucune bulle title, rien de natif, pas de défilement horizontal');
ok(natives===0,'aucune fenêtre native');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
