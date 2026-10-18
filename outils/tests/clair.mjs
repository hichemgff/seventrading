// Le mode clair (outils/apple/clair.py, clair.css, clair.js) : node clair.mjs [W H]
// Sombre par défaut, sans rien changer ; le réglage de Mon profil (souris, clavier), Automatique qui suit l'appareil, le
// choix posé avant le premier dessin, le compte qui le garde ; en clair, chaque vue lisible (contrastes, aucun bloc resté
// noir), ce qui reste sombre (porte du coffre, certificat, monde, moments plein écran), le papier du bilan identique dans
// les deux apparences, les graphiques Lightweight Charts, la palette ⌘K, le menu du compte, l'ancien thème, le téléphone.
import {ouvrir,empireGros,OBJECTIFS_JS,S} from './base.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),TEL=W<700;
let ko=0;const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)ko++};
const geler=p=>p.evaluate(()=>{document.querySelectorAll('.cpx-rv,.jd-rv,.dsc-rv,.obj-pl,.cpd').forEach(e=>e.classList.add('vu','fini'));
  document.getAnimations().forEach(a=>{try{const t=a.effect.getComputedTiming();if(t.iterations===Infinity){a.currentTime=0;a.pause()}else a.finish()}catch(e){}})});

// ─── Le contrôle des contrastes : chaque texte visible face au fond qu'on voit derrière lui ───
const AUDIT=()=>{
  const cv=document.createElement('canvas').getContext('2d');
  function rgba(s){if(!s||s==='transparent')return [0,0,0,0];
    let m=s.match(/^rgba?\(([^)]+)\)/);if(m){const v=m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);return [v[0],v[1],v[2],v.length>3?v[3]:1]}
    m=s.match(/^color\(srgb ([^)]+)\)/);if(m){const v=m[1].split(/[\s\/]+/).filter(Boolean).map(parseFloat);return [v[0]*255,v[1]*255,v[2]*255,v.length>3?v[3]:1]}
    cv.fillStyle='#000';cv.fillStyle=s;const f=cv.fillStyle;if(f.startsWith('#'))return [parseInt(f.slice(1,3),16),parseInt(f.slice(3,5),16),parseInt(f.slice(5,7),16),1];
    m=f.match(/^rgba?\(([^)]+)\)/);if(m){const v=m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);return [v[0],v[1],v[2],v.length>3?v[3]:1]}return [0,0,0,0]}
  const lin=c=>{c/=255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)},L=c=>.2126*lin(c[0])+.7152*lin(c[1])+.0722*lin(c[2]);
  const ctr=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const over=(t,b)=>{const a=t[3];return [t[0]*a+b[0]*(1-a),t[1]*a+b[1]*(1-a),t[2]*a+b[2]*(1-a),1]};
  const nom=e=>{let s=e.tagName.toLowerCase();if(e.id)s+='#'+e.id;if(e.classList.length)s+='.'+[...e.classList].slice(0,3).join('.');return s};
  const chemin=e=>{const r=[];for(let x=e;x&&x!==document.body&&r.length<4;x=x.parentElement)r.unshift(nom(x));return r.join(' > ')};
  const fondDe=e=>{const pile=[];for(let x=e;x;x=x.parentElement){const b=rgba(getComputedStyle(x).backgroundColor);if(b[3]>0)pile.push(b);if(b[3]>=.99)break}
    let f=[242,242,247,1];for(let i=pile.length-1;i>=0;i--)f=over(pile[i],f);return f};
  const HORS='#md,.vt-cf2,#vc-ov,#sf-story,#wow-cine,#mt-cine,[aria-hidden="true"],svg,canvas,.cpb-doc,#cpb-print,script,style,noscript,.dc2-l.vide,.dc2-l[disabled]';
  const out={texte:[],sombre:[]},vus=new Set(),tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while((n=tw.nextNode())){
    if(!n.nodeValue.trim())continue;const e=n.parentElement;if(!e||vus.has(e))continue;vus.add(e);if(e.closest(HORS))continue;
    const r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;
    const c=getComputedStyle(e);if(c.visibility==='hidden')continue;
    let op=1;for(let x=e;x;x=x.parentElement){op*=+getComputedStyle(x).opacity;if(op<.05)break}if(op<.5)continue;
    if(c.webkitTextFillColor&&rgba(c.webkitTextFillColor)[3]===0)continue;
    const t=rgba(c.color);if(t[3]===0)continue;const f=fondDe(e),k=ctr(over(t,f),f);
    const lim=parseFloat(c.fontSize)>=18||(parseFloat(c.fontSize)>=14&&+c.fontWeight>=600)?3:4.5;
    if(k<lim*.66)out.texte.push(k.toFixed(2)+' « '+n.nodeValue.trim().slice(0,30)+' » '+c.color+' · '+chemin(e));
  }
  for(const e of document.querySelectorAll('body *')){
    if(e.closest('#md,.vt-cf2,#vc-ov,#sf-story,#wow-cine,#mt-cine,canvas,img,video,svg,.cpb-doc,iframe'))continue;
    // La tuile d'un logo de prop firm reste sombre en clair, comme une icône d'app (clair.css ; logoclair.mjs).
    if(e.matches(':is(.jd-flogo,.cpf-logo,.cpf-plat,.cpt-lg,.v7-firme,.cy2-f-lg,.vt-cp-lg):has(>img),.obj-c-logo:has(img)'))continue;
    const r=e.getBoundingClientRect();if(r.width*r.height<1800||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;
    const c=getComputedStyle(e);if(c.visibility==='hidden'||c.display==='none')continue;const b=rgba(c.backgroundColor);
    if(b[3]>.5&&L(b)<.05)out.sombre.push(chemin(e)+' '+c.backgroundColor);
  }
  return out;
};

const {b,p,errs,fin}=await ouvrir(8930+(W%7),W,H,false);
await empireGros(p);await p.evaluate(OBJECTIFS_JS);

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
ok(/242, 242, 247/.test(E.bg),'fond de page : le gris groupé d\'Apple ('+E.bg+')');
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
const VUES=[['home'],['phase','challenge'],['phase','funded'],['fiche'],['stats'],['calendar'],['goals'],['payout'],['compta-global'],['risk'],['comparateur'],['sim'],['commu'],['dico'],['empire'],['profil'],['equation'],['trading']];
const R={};
for(const v of VUES){
  const nomv=v.join('-');
  await p.evaluate(v=>{scrollTo(0,0);if(v[0]==='phase')openPhase(v[1]);else if(v[0]==='fiche'){openPhase('funded');const d=getUserData();openAccountPage(Object.keys(d.accounts).find(k=>/-F$/.test(k)&&d.accounts[k].state==='active'))}
    else if(v[0]==='equation'){const d=getUserData();d.eqProfil=d.eqProfil||{v:1,marche:'NQ',contrat:'micro',ampMin:60,heures:{sessions:['ouverture'],perso:[]},arbre:{challenge:1,funded:2,live:3},annonces:'reduis',maj:Date.now()};ouvrirRituel()}
    else if(v[0]==='trading')mtOuvrir();else if(v[0]==='profil')openSettings();else switchView(v[0])},v);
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
E=await p.evaluate(()=>{const t=document.createElement('div');t.id='md';document.body.appendChild(t);const r=getComputedStyle(t).colorScheme;t.remove();
  const u=document.createElement('div');u.id='vc-ov';document.body.appendChild(u);const q=getComputedStyle(u).colorScheme;u.remove();return [r,q]});
ok(E[0]==='dark'&&E[1]==='dark','le monde de l\'Empire et la fenêtre du certificat restent sombres ('+E+')');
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
