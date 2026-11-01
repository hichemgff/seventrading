// Le mode clair (outils/apple/clair.py, clair.css, clair.js) : node clair.mjs [W H]
// Sombre par défaut, sans rien changer ; le réglage de Mon profil (souris, clavier), Automatique qui suit l'appareil, le
// choix posé avant le premier dessin, le compte qui le garde ; en clair, chaque vue lisible (contrastes, aucun bloc resté
// noir), ce qui reste sombre (porte du coffre, certificat, monde, moments plein écran), le papier du bilan identique dans
// les deux apparences, les graphiques Lightweight Charts, la palette ⌘K, le menu du compte, l'ancien thème, le téléphone.
import {ouvrir,empireGros,OBJECTIFS_JS,S} from './base.mjs';
import fs from 'fs';
import {fabSerie,fabHeures} from './marchefab.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),TEL=W<700;
let ko=0;const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)ko++};
const geler=p=>p.evaluate(()=>{document.querySelectorAll('.cpx-rv,.jd-rv,.dsc-rv,.obj-pl,.cpd').forEach(e=>e.classList.add('vu','fini'));
  document.getAnimations().forEach(a=>{try{const t=a.effect.getComputedTiming();if(t.iterations===Infinity){a.currentTime=0;a.pause()}else a.finish()}catch(e){}})});

import {AUDIT} from './clairaudit.mjs';

const {b,p,errs,fin}=await ouvrir(8930+(W%7),W,H,false);
await empireGros(p);await p.evaluate(OBJECTIFS_JS);
// « Le marché » des Statistiques : les séances fabriquées de marchefab.mjs (api/serie ?h=1 et ?hh=1)
await p.route(/\/api\/serie\?.*\bh{1,2}=1/,r=>{const u=new URL(r.request().url()),s=u.searchParams.get('s'),d=u.searchParams.get('hh')==='1'?fabHeures(s):fabSerie(s);
  return d?r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(d)}):r.fulfill({status:404,contentType:'application/json',body:'{}'})});

// ═══ 1. Sombre par défaut ═══
let E=await p.evaluate(()=>({cl:document.documentElement.classList.contains('clair'),cs:getComputedStyle(document.documentElement).colorScheme,
  meta:document.querySelector('meta[name="theme-color"]').getAttribute('content'),bg:getComputedStyle(document.body).backgroundColor,app:jdApparenceLire(),j:jdClair()}));
ok(!E.cl&&!E.j&&E.app==='sombre','par défaut, le site est en sombre (apparence « '+E.app+' »)');
ok(E.cs==='dark','par défaut, color-scheme est dark ('+E.cs+') : chaque light-dark() rend sa couleur sombre');
ok(E.meta==='#070605','barre du navigateur sombre ('+E.meta+')');
ok(/rgb\(0, 0, 0\)|rgba\(0, 0, 0/.test(E.bg),'fond de page noir en sombre ('+E.bg+')');
E=await p.evaluate(()=>{const s=[...document.querySelectorAll('style')].map(x=>x.textContent).join('');
  return {ld:(s.match(/light-dark\(/g)||[]).length,sup:(s.match(/@supports \(color:light-dark\(#000,#fff\)\)/g)||[]).length,cs:(s.match(/color-scheme:var\(--jd-cs,dark\)/g)||[]).length,
    clair:!!document.getElementById('jd-clair'),tete:/jd-apparence/.test(document.head.innerHTML)}});
ok(E.ld>5000&&E.sup>300,'les feuilles portent leurs jumelles claires ('+E.ld+' light-dark, '+E.sup+' blocs @supports)');
ok(E.cs>=5,'les « color-scheme:dark » des modules suivent l\'interrupteur ('+E.cs+')');
ok(E.clair&&E.tete,'la feuille du mode clair et le choix posé avant le premier dessin sont dans la page');

// ═══ 2. Mon profil → Préférences : Apparence ═══
await p.evaluate(()=>openSettings());await p.waitForTimeout(700);
E=await p.evaluate(()=>{const r=document.getElementById('pf-apparence');if(!r)return null;const b=[...r.querySelectorAll('[role=radio]')];
  return {n:b.length,lib:b.map(x=>x.textContent),on:b.filter(x=>x.getAttribute('aria-checked')==='true').map(x=>x.textContent),group:r.querySelector('[role=radiogroup]').getAttribute('aria-label'),
    pref:!!r.closest('#pf-s-pref'),premier:r.parentElement.querySelector('.pf-pref')===r,titles:r.querySelectorAll('[title]').length}});
ok(E&&E.n===3&&E.lib.join('|')==='Sombre|Clair|Automatique','Mon profil → Préférences : « Apparence » en sélecteur segmenté Sombre · Clair · Automatique ('+(E&&E.lib.join(' · '))+')');
ok(E&&E.pref&&E.premier,'c\'est la première préférence');
ok(E&&E.on.join()==='Sombre'&&E.group==='Apparence','Sombre est choisi, le groupe est nommé ('+(E&&E.on)+')');
ok(E&&!E.titles,'aucune bulle title');
await p.click('#pf-apparence [data-app="clair"]');await p.waitForTimeout(300);
E=await p.evaluate(()=>({cl:document.documentElement.classList.contains('clair'),cs:getComputedStyle(document.documentElement).colorScheme,ls:localStorage.getItem('jd-apparence'),
  d:getUserData().apparence,meta:document.querySelector('meta[name="theme-color"]').getAttribute('content'),bg:getComputedStyle(document.body).backgroundColor,
  on:[...document.querySelectorAll('#pf-apparence [role=radio]')].filter(x=>x.getAttribute('aria-checked')==='true').map(x=>x.textContent).join(),
  garde:document.documentElement.classList.contains('jd-app-bascule')}));
ok(E.cl&&E.cs==='light','un clic sur Clair : la page passe en clair (color-scheme '+E.cs+')');
ok(E.ls==='clair'&&E.d==='clair','le choix est gardé sur l\'appareil et sur le compte ('+E.ls+' / '+E.d+')');
ok(E.meta==='#F2F2F7','barre du navigateur claire ('+E.meta+')');
ok(/235, 235, 240/.test(E.bg),'fond de page : le gris de la page claire, sous les plaques blanches ('+E.bg+')');
ok(E.on==='Clair','le réglage redessiné montre Clair choisi');
ok(!E.garde,'le passage se fait sans les transitions, puis elles reviennent');
await p.screenshot({path:S+'shots/clair_profil_'+W+'.png'});
// Au clavier : ← → d'un choix à l'autre, le focus suit.
await p.focus('#pf-apparence [data-app="clair"]');await p.keyboard.press('ArrowRight');await p.waitForTimeout(250);
E=await p.evaluate(()=>({a:jdApparenceLire(),f:document.activeElement&&document.activeElement.dataset.app}));
ok(E.a==='auto'&&E.f==='auto','→ : Automatique, le focus le suit ('+E.a+', '+E.f+')');
// Automatique suit l'appareil, et son changement en direct.
await p.emulateMedia({colorScheme:'dark'});await p.waitForFunction(()=>!jdClair(),null,{timeout:4000}).catch(()=>{});await p.waitForTimeout(150);
E=await p.evaluate(()=>({cl:jdClair(),t:document.querySelector('#pf-apparence span').textContent}));
ok(!E.cl&&/sombre/.test(E.t),'Automatique, appareil en sombre : le site en sombre, et la ligne le dit (« '+E.t+' »)');
await p.emulateMedia({colorScheme:'light'});await p.waitForFunction(()=>jdClair(),null,{timeout:4000}).catch(()=>{});await p.waitForTimeout(150);
E=await p.evaluate(()=>({cl:jdClair(),t:document.querySelector('#pf-apparence span').textContent,f:document.activeElement&&document.activeElement.dataset.app}));
ok(E.cl&&/clair/.test(E.t),'l\'appareil passe en clair : le site suit tout de suite (« '+E.t+' »)');
ok(E.f==='auto','le réglage redessiné garde le focus sur Automatique');
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(250);
E=await p.evaluate(()=>jdApparenceLire());ok(E==='clair','← : retour à Clair');
await p.emulateMedia({colorScheme:'dark'});await p.waitForTimeout(200);
ok(await p.evaluate(()=>jdClair()),'Clair choisi : l\'appareil en sombre ne le change pas');
await p.evaluate(()=>closeSettings());await p.waitForTimeout(400);

// ═══ 3. En clair, chaque vue se lit ═══
const VUES=[['home'],['phase','challenge'],['phase','funded'],['fiche'],['stats'],['js',"switchView('stats');stmVue('marche')",'stats-marche'],['js',"stmAller('nature')",'stats-marche-nature'],
  ['js',"stmAller('heures')",'stats-marche-heures'],['js',"stmAller('comparer');stmComparerCharger()",'stats-marche-comparer'],['js',"stmVue('trades');switchView('stats')",'stats-trades'],['js',"switchView('stats');document.querySelectorAll('#st2 .st2-repli').forEach(function(a){st2RangOuvrir(a.id)});['verdict','faire','carte','comptes','argent','edge'].forEach(function(i){var e=document.getElementById('st2-'+i);if(e)e.style.display='none'})",'stats-rangs'],['calendar'],['goals'],['payout'],['compta-global'],['risk'],['comparateur'],['sim'],['commu'],['dico'],['learning'],['js',"switchView('learning');LRN.ray='tous';LRN.niv=0;lrnOnglet('biblio')",'learning-biblio'],
  ['js',"switchView('learning');lrnOnglet('ent');lrnQzAction('lancer')",'learning-ent'],['js',"lrnOuvrir('pf-drawdown')",'learning-lecon'],['js',"lrnOuvrir('lm-niveaux')",'learning-schemas'],
  ['js',"lrnOuvrir('st-silver')",'learning-strategie'],['js',"lrnOuvrir('ann-cpi')",'learning-annonce'],['js',"lrnParcoursOuvrir('debuter')",'learning-parcours'],['empire'],['profil'],['equation'],['trading']];
const R={};
for(const v of VUES){
  const nomv=v[2]||v.join('-');
  await p.evaluate(v=>{scrollTo(0,0);if(v[0]==='phase')openPhase(v[1]);else if(v[0]==='fiche'){openPhase('funded');const d=getUserData();openAccountPage(Object.keys(d.accounts).find(k=>/-F$/.test(k)&&d.accounts[k].state==='active'))}
    else if(v[0]==='equation'){const d=getUserData();d.eqProfil=d.eqProfil||{v:1,marche:'NQ',contrat:'micro',ampMin:60,heures:{sessions:['ouverture'],perso:[]},arbre:{challenge:1,funded:2,live:3},annonces:'reduis',maj:Date.now()};ouvrirRituel()}
    else if(v[0]==='trading')mtOuvrir();else if(v[0]==='profil')openSettings();else if(v[0]==='js')(new Function(v[1]))();else switchView(v[0])},v);
  await p.waitForTimeout(v[0]==='equation'||v[0]==='trading'?2400:1500);await geler(p);
  const res={texte:[],sombre:[]};
  for(const y of [0,1,2]){
    await p.evaluate(y=>{const el=document.querySelector('#eq-main,#mt .mt-salle')||document.querySelector('#mt.on');if(el&&el.scrollHeight>el.clientHeight+20)el.scrollTop=y*innerHeight*.85;else scrollTo(0,y*innerHeight*.85)},y);
    await p.waitForTimeout(250);await geler(p);const o=await p.evaluate(AUDIT);res.texte.push(...o.texte);res.sombre.push(...o.sombre);
    if(y===0)await p.screenshot({path:S+'shots/clair_'+nomv+'_'+W+'.png'});
  }
  R[nomv]={texte:[...new Set(res.texte)],sombre:[...new Set(res.sombre)]};
  ok(!R[nomv].texte.length,'en clair, '+nomv+' : tous les textes se lisent'+(R[nomv].texte.length?' — '+R[nomv].texte.slice(0,3).join(' | '):''));
  ok(!R[nomv].sombre.length,'en clair, '+nomv+' : aucun bloc resté noir'+(R[nomv].sombre.length?' — '+R[nomv].sombre.slice(0,3).join(' | '):''));
  await p.evaluate(()=>{try{fermerRituel()}catch(e){}try{mtFermer()}catch(e){}try{closeSettings()}catch(e){}});await p.keyboard.press('Escape');await p.waitForTimeout(300);
}
fs.writeFileSync(S+'shots/clair_'+W+'.json',JSON.stringify(R,null,1));

// ═══ 4. Ce qui garde son dessin ═══
await p.evaluate(()=>{scrollTo(0,0);switchView('payout')});await p.waitForTimeout(1500);
E=await p.evaluate(()=>{const d=document.querySelector('.vt-cf2');return d&&{cs:getComputedStyle(d).colorScheme,c:getComputedStyle(d).color}});
ok(E&&E.cs==='dark','la porte du coffre reste une porte noire à l\'or (color-scheme '+(E&&E.cs)+')');
// La vitrine des certificats (capture de l'utilisateur, 19 octobre 2026 : en clair, le record était un dégradé d'or à moitié
// blanc au montant noir, et les autres des cartes blanches) : chaque certificat garde sa matière, posé sur la plaque blanche
// avec une ombre douce ; la carte « + N dans la comptabilité » n'est pas un certificat, elle suit l'apparence.
for(const [vue,sel,rail] of [['payout','#vt-host .vt-vits','.vt-vit-r'],['home','#acc2 .a2-tresor','.a2-vit-r']]){
  if(vue==='home'){await p.evaluate(()=>{scrollTo(0,0);switchView('home')});await p.waitForTimeout(1500)}
  E=await p.evaluate(([sel,rail])=>{const g=x=>getComputedStyle(x);
    const L=c=>{const v=(c.match(/[\d.]+/g)||[0,0,0]).map(Number);const f=x=>{x/=255;return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)};return .2126*f(v[0])+.7152*f(v[1])+.0722*f(v[2])};
    const pleins=s=>(s.match(/rgba?\([^)]+\)/g)||[]).filter(c=>{const v=c.match(/[\d.]+/g);return v.length<4||+v[3]>=.99}).map(L);
    const cs=[...document.querySelectorAll(sel+' .a2-ce:not(.plus)')],rec=document.querySelector(sel+' .a2-ce.rec'),r=document.querySelector(sel+' '+rail);if(!cs.length||!r)return null;
    const t=document.createElement('button');t.type='button';t.className='a2-ce plus';t.textContent='+ 3';r.appendChild(t);const plus={cs:g(t).colorScheme,L:L(g(t).color)};t.remove();
    return {n:cs.length,cs:cs.filter(c=>g(c).colorScheme!=='dark').length,
      noir:cs.filter(c=>{const s=pleins(g(c).backgroundImage);return !s.length||Math.max(...s)>.15}).length,
      blanc:cs.filter(c=>L(g(c.querySelector(':scope>b')).color)<.8).length,
      rec:rec&&{L:L(g(rec.querySelector(':scope>b')).color),or:pleins(g(rec).backgroundImage).map(x=>x.toFixed(3)).join(' ')},
      ombre:cs.filter(c=>!c.classList.contains('rec')&&!/0px 12px 24px -14px/.test(g(c).boxShadow)).length,
      place:parseFloat(g(r).paddingBottom)+parseFloat(g(r).marginBottom),pb:parseFloat(g(r).paddingBottom),plus}},[sel,rail]);
  ok(E&&E.n>=3&&!E.cs&&!E.noir&&!E.blanc,vue+' : en clair, les '+(E&&E.n)+' certificats de la vitrine gardent leur matière (color-scheme dark, fond noir, montant blanc)'+(E?' — '+E.cs+' / '+E.noir+' / '+E.blanc:''));
  ok(E&&E.rec&&E.rec.L>.8&&E.rec.or.split(' ').every(x=>+x<.15),vue+' : le record reste la carte d\'or, son montant en blanc ('+(E&&E.rec&&E.rec.or)+')');
  ok(E&&!E.ombre,vue+' : chaque certificat posé avec l\'ombre douce du clair, pas l\'ombre noire du sombre');
  ok(E&&E.pb>=26&&E.place===(vue==='home'?10:(W<=640?14:20)),vue+' : son ombre a sa place dans le rail (bas '+(E&&E.pb)+' px), la page ne bouge pas ('+(E&&E.place)+' px comme en sombre)');
  ok(E&&E.plus.cs==='light'&&E.plus.L<.2,vue+' : la carte « + N » suit l\'apparence ('+(E&&E.plus.cs)+')');
}
E=await p.evaluate(()=>{const t=document.createElement('div');t.id='md';document.body.appendChild(t);const r=getComputedStyle(t).colorScheme;t.remove();
  const u=document.createElement('div');u.id='vc-ov';document.body.appendChild(u);const q=getComputedStyle(u).colorScheme;u.remove();return [r,q]});
ok(E[0]==='dark'&&E[1]==='dark','le monde de l\'Empire et la fenêtre du certificat restent sombres ('+E+')');
// La carte du Nasdaq 100 du Mode Trading, sur les cours du relevé de mtbiblio : au design de Minotor (29 octobre 2026), elle
// suit la salle claire — les paliers clairs de la carte des séances, le texte noir sur les trois plus pâles, blanc sur les autres.
{
  const {createRequire}=await import('module'),req=createRequire(import.meta.url);
  const ndx=Object.assign({t:Date.now()},req('../../api/marche.js').ndxLire(JSON.parse(fs.readFileSync(new URL('./mt-biblio.json',import.meta.url),'utf8')).ndx));
  await p.route(/\/api\/marche\?/,r=>new URL(r.request().url()).searchParams.get('q')==='ndx'?r.fulfill({json:ndx}):r.fallback());
  await p.evaluate(()=>{scrollTo(0,0);MT.ndx={d:null,err:false,t:0,enCours:false};mtOuvrir()});
  await p.waitForFunction(()=>document.querySelector('#mt .mt-carte .mt-hm-t'),null,{timeout:9000}).catch(()=>{});
  // Le pointeur à l'écart de la carte (au survol, l'en-tête d'un secteur passe à l'encre du libellé).
  await p.evaluate(()=>{const c=document.querySelector('#mt .mt-carte');if(c)c.scrollIntoView({block:'center'})});await p.mouse.move(1,H-2);await p.waitForTimeout(700);await geler(p);
  E=await p.evaluate(()=>{const c=document.querySelector('#mt .mt-carte:not(.mt-carte-att)');if(!c)return null;const g=x=>getComputedStyle(x);
    const t=[...c.querySelectorAll('.mt-hm-t')],ton=k=>{const e=c.querySelector('.mt-hm-t.c'+k);return e?g(e).backgroundColor:''};
    const h=[...c.querySelectorAll('.mt-hm-h')].find(x=>!x.parentElement.matches(':hover')),src=document.querySelector('#mt .mt-hm-src'),b=c.closest('.mt-b');
    const enc=x=>{const k=+(x.className.match(/\bc(\d)\b/)||[0,-1])[1];return g(x).color===([2,3,4].includes(k)?'rgb(29, 29, 31)':'rgb(255, 255, 255)')};
    return {cs:g(c).colorScheme,bg:g(c).backgroundColor,n:t.length,lisible:t.filter(enc).length,
      tons:[0,1,2,3,4,5,6].map(ton),h:h&&g(h).color,src:src&&g(src).color,plaque:b&&g(b).backgroundColor,salle:jdClair()}});
  const CL=['rgb(215, 0, 21)','rgb(255, 59, 48)','rgb(251, 220, 217)','rgb(229, 229, 234)','rgb(214, 243, 223)','rgb(45, 164, 78)','rgb(31, 122, 53)'];
  const lum=s=>{const v=(s||'').match(/[\d.]+/g)||[0,0,0];const l=x=>{x/=255;return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)};return .2126*l(+v[0])+.7152*l(+v[1])+.0722*l(+v[2])};
  ok(E&&E.salle&&E.cs==='light'&&E.bg==='rgba(0, 0, 0, 0)','en clair, la carte du Nasdaq 100 suit la salle ('+(E&&[E.cs,E.bg].join(' · '))+')');
  ok(E&&E.n>40&&E.lisible===E.n,'chaque case garde un texte lisible : noir sur les paliers pâles, blanc sur les autres ('+(E&&E.lisible+' / '+E.n)+')');
  ok(E&&E.tons.every((x,i)=>!x||x===CL[i])&&E.tons.filter(Boolean).length>=5,'les paliers clairs de la carte des séances ('+(E&&E.tons.filter(Boolean).length)+' paliers présents)');
  ok(E&&lum(E.h)<.2,'les en-têtes des secteurs à l’encre secondaire du clair ('+(E&&E.h)+')');
  ok(E&&lum(E.plaque)>.6&&lum(E.src)<.2,'autour, le bloc suit la salle claire (plaque '+(E&&E.plaque)+', la ligne de la source '+(E&&E.src)+')');
  // Les logos des entreprises (31 octobre 2026) : la pastille reste blanche, cernée d'un filet ; le marché choisi en pouce blanc.
  const LG=await p.evaluate(()=>{const i=document.querySelector('#mt .mt-carte .mt-hm-lgo'),r=document.querySelector('#mt .mt-hm-mk button.on'),st=document.querySelector('#mt .mt-hm-st');if(!i)return null;const g=getComputedStyle(i);
    return {bg:g.backgroundColor,ol:g.outlineStyle+' '+g.outlineColor,rail:r&&getComputedStyle(r).backgroundColor,st:st&&getComputedStyle(st).color}});
  ok(LG&&LG.bg==='rgb(255, 255, 255)'&&/^solid rgba\(0, 0, 0, 0\.1\)$/.test(LG.ol)&&LG.rail==='rgb(255, 255, 255)'&&lum(LG.st)<.3,'en clair, la pastille des logos reste blanche, cernée d’un filet ; le marché choisi en pouce blanc, l’état de la séance lisible ('+JSON.stringify(LG)+')');
  await p.screenshot({path:S+'shots/clair_carte_'+W+'.png'});
  await p.evaluate(()=>{try{mtFermer()}catch(e){}});await p.unroute(/\/api\/marche\?/);await p.waitForTimeout(300);
}
// Le papier du bilan : les mêmes pixels dans les deux apparences.
await p.evaluate(()=>{switchView('compta-global');cpbOuvrir()});await p.waitForTimeout(1800);await geler(p);await p.mouse.move(2,2);
// La partie du papier visible dans l'aperçu (le reste passe sous le bord de la fenêtre).
// (sans les commandes posées par-dessus — « Page N sur M », × — qui sont de l'interface et suivent l'apparence)
const papier=async()=>{await p.evaluate(()=>{document.querySelectorAll('.cpb-pgr,.cpb-x').forEach(e=>e.style.visibility='hidden');const g=document.querySelector('.cpb-pages .cpb-pg');if(g)g.scrollIntoView({block:'start'})});await p.waitForTimeout(400);await geler(p);
  const r=await p.evaluate(()=>{const g=document.querySelector('.cpb-pages .cpb-pg');if(!g)return null;const a=g.getBoundingClientRect();
    let c=g.parentElement;while(c&&c!==document.body&&getComputedStyle(c).overflowY==='visible')c=c.parentElement;const b=c?c.getBoundingClientRect():{left:0,top:0,right:innerWidth,bottom:innerHeight};
    const x=Math.max(a.left,b.left,0),y=Math.max(a.top,b.top,0),x2=Math.min(a.right,b.right,innerWidth),y2=Math.min(a.bottom,b.bottom,innerHeight);
    return {x:Math.ceil(x)+2,y:Math.ceil(y)+2,width:Math.floor(x2-x)-4,height:Math.floor(y2-y)-4}});
  return r&&r.width>50&&r.height>50?await p.screenshot({clip:r}):null};
const pc=await papier();
await p.evaluate(()=>jdApparence('sombre'));await p.waitForTimeout(500);await geler(p);
const ps=await papier();
if(pc)fs.writeFileSync(S+'shots/clair_bilan_clair_'+W+'.png',pc);if(ps)fs.writeFileSync(S+'shots/clair_bilan_sombre_'+W+'.png',ps);
await p.evaluate(()=>jdApparence('clair'));await p.waitForTimeout(400);
let diff=1;
if(pc&&ps){const {PNG}=await import('pngjs');const A=PNG.sync.read(pc),B=PNG.sync.read(ps);
  if(A.width===B.width&&A.height===B.height){let n=0;for(let i=0;i<A.data.length;i+=4)if(Math.abs(A.data[i]-B.data[i])+Math.abs(A.data[i+1]-B.data[i+1])+Math.abs(A.data[i+2]-B.data[i+2])>24)n++;diff=n/(A.width*A.height)}}
ok(diff<.001,'le papier du bilan est le même en clair et en sombre ('+(diff*100).toFixed(3)+' % de pixels différents)');
E=await p.evaluate(()=>getComputedStyle(document.querySelector('.cpb-doc')).colorScheme);
ok(E==='dark','le papier lit ses couleurs telles qu\'écrites (color-scheme '+E+')');
await p.keyboard.press('Escape');await p.waitForTimeout(400);

// ═══ 5. Les graphiques Lightweight Charts ═══
E=await p.evaluate(async()=>{await sgLib();const d=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;width:320px;height:200px';document.body.appendChild(d);
  const ch=LightweightCharts.createChart(d,{layout:{background:{type:'solid',color:'transparent'},textColor:'#7f7f88'},grid:{horzLines:{color:'rgba(255,255,255,.04)'}},
    crosshair:{vertLine:{color:'rgba(237,237,240,.26)',labelBackgroundColor:'#25252b'}}});
  const s=ch.addLineSeries({color:'#E6E8EE'}),c=ch.addCandlestickSeries({upColor:'#30D158',downColor:'#FF453A'});s.setData([{time:1,value:1},{time:2,value:2}]);
  const lire=()=>({t:ch.options().layout.textColor,g:ch.options().grid.horzLines.color,lb:ch.options().crosshair.vertLine.labelBackgroundColor,l:s.options().color,u:c.options().upColor,bg:ch.options().layout.background.color});
  const a=lire();jdApparence('sombre');const b=lire();jdApparence('clair');const c2=lire();ch.remove();d.remove();return {a,b,c:c2}});
ok(E.a.l==='#1D1D1F'&&E.a.u==='#34C759'&&E.a.lb==='#FFFFFF','en clair, un graphique prend les couleurs claires (courbe '+E.a.l+', bougie '+E.a.u+', étiquette '+E.a.lb+')');
{const v=E.a.t.match(/[0-9a-f]{2}/gi)||[],lum=x=>{x/=255;return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)};
  const k=v.length>=3?1.05/(.2126*lum(parseInt(v[0],16))+.7152*lum(parseInt(v[1],16))+.0722*lum(parseInt(v[2],16))+.05):0;
  ok(k>=3&&/rgba\(0,0,0/.test(E.a.g),'texte et grille du graphique à leur teinte claire ('+E.a.t+' : '+k.toFixed(1)+':1 sur le blanc, '+E.a.g+')')}
ok(E.a.bg==='transparent','le fond du graphique reste transparent');
ok(E.b.l==='#E6E8EE'&&E.b.u==='#30D158'&&E.b.t==='#7f7f88','repassé en sombre, il reprend ses couleurs telles qu\'écrites');
ok(E.c.l==='#1D1D1F','et de nouveau en clair');

// ═══ 6. La palette ⌘K et le menu du compte ═══
await p.evaluate(()=>{switchView('home');ouvrirPalette()});await p.waitForTimeout(500);
await p.keyboard.type('mode sombre');await p.waitForTimeout(300);
E=await p.evaluate(()=>[...document.querySelectorAll('.jdk-it,.jdk [role=option],.jdk li')].map(x=>x.textContent.trim()).filter(t=>/mode sombre/i.test(t)).slice(0,2));
ok(E.length>0,'la palette propose « Passer en mode sombre » ('+(E[0]||'—').slice(0,60)+')');
E=await p.evaluate(()=>{const it=[...document.querySelectorAll('.jdk-it')];const i=it.findIndex(x=>/Passer en mode sombre/.test(x.textContent));
  const on=it.findIndex(x=>x.classList.contains('sel'));return {i,on}});
for(let k=0;k<E.i-Math.max(0,E.on);k++)await p.keyboard.press('ArrowDown');
await p.keyboard.press('Enter');await p.waitForTimeout(500);
ok(!(await p.evaluate(()=>jdClair())),'Entrée sur l\'entrée : le site passe en sombre');
await p.evaluate(()=>moiBasculer());await p.waitForTimeout(300);
E=await p.evaluate(()=>{const b=document.querySelector('#hud-moi-pop .hud-moi-app');return b&&{t:b.textContent.trim(),avant:b.nextElementSibling&&b.nextElementSibling.classList.contains('sortie'),r:b.getAttribute('role')}});
ok(E&&E.t==='Mode clair'&&E.avant&&E.r==='menuitem','le menu du compte propose « Mode clair », juste avant la déconnexion');
await p.click('#hud-moi-pop .hud-moi-app');await p.waitForTimeout(400);
E=await p.evaluate(()=>({cl:jdClair(),ouvert:!document.getElementById('hud-moi-pop').hidden}));
ok(E.cl&&!E.ouvert,'un clic : le site passe en clair et le menu se range');

// ═══ 7. Le compte reprend son choix sur un autre appareil ═══
E=await p.evaluate(()=>{jdApparence('sombre',{local:true});const d=getUserData();d.apparence='clair';jdApparenceCompte(d);return {cl:jdClair(),ls:localStorage.getItem('jd-apparence')}});
ok(E.cl&&E.ls==='clair','un compte réglé en clair : l\'appareil le reprend à la connexion');

// ═══ 8. L'ancien thème reste sombre ═══
E=await p.evaluate(()=>{jdDesign(false);const a={cs:getComputedStyle(document.documentElement).colorScheme,j:jdClair()};jdDesign(true);a.retour=getComputedStyle(document.documentElement).colorScheme;return a});
ok(E.cs==='dark'&&!E.j,'l\'ancien thème reste en sombre, même avec le clair choisi ('+E.cs+')');
ok(E.retour==='light','le nouveau design revenu, le clair revient');

// ═══ 9. Rien ne déborde en clair ═══
E=await p.evaluate(()=>document.scrollingElement.scrollWidth-innerWidth);
ok(E<=1,'pas de défilement horizontal de la page ('+E+' px)');
await fin();

// ═══ 10. Le choix posé avant le premier dessin ═══
{
  const {b:b2,p:p2,fin:fin2}=await (async()=>{process.env.JD_CLAIR='1';const o=await ouvrir(8950+(W%7),W,H,false);delete process.env.JD_CLAIR;return o})();
  const E2=await p2.evaluate(()=>({cl:document.documentElement.classList.contains('clair'),boot:(()=>{const o=document.getElementById('login-overlay');return o?getComputedStyle(o).backgroundColor:''})(),
    meta:document.querySelector('meta[name="theme-color"]').getAttribute('content')}));
  ok(E2.cl&&E2.meta==='#F2F2F7','le clair choisi s\'applique dès le chargement (classe, barre du navigateur)');
  await p2.screenshot({path:S+'shots/clair_acces_'+W+'.png'});
  await fin2();
}
console.log(errs.length?'ERREURS '+errs.join(' | '):'NO ERRORS');
console.log(ko?ko+' ÉCHEC(S)':'TOUT EST OK');
