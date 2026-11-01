// Le dictionnaire au survol (outils/apprendre/survol.js) : les termes du lexique soulignés partout dans Minotor, leur
// définition dans une bulle à la souris. Le moteur sur des phrases construites à la main (les formes, le pluriel, les
// sigles en majuscules seulement, la forme la plus longue, les faux amis : « tu es », « mes comptes », Take Profit
// Trader, « Range ici… », « mis à plat », « le levier qui a bougé », « les liquidités », Momentum de Bulenox), le HTML
// de la page jamais touché (les surlignages de CSS), ce qui n'est jamais souligné (boutons, liens, menu, barre du haut,
// bande défilante, bulles, aria-hidden, le dictionnaire lui-même), un terme souligné une fois par texte, la bulle au
// survol (définition, catégorie, nom anglais, dans l'écran, curseur d'aide sauf sur ce qui se clique), la souris qui
// la bulle qui ne prend jamais la souris, un clic sur le mot qui ouvre sa fiche du dictionnaire (pas dans ce qui se clique,
// pas en sélectionnant du texte), le défilement et le clic qui la rangent, rien pendant
// un glisser, un texte redessiné relu, Mon profil → Préférences (« Définitions au survol », gardé sur l'appareil), le
// téléphone (rien de souligné au doigt), l'ancien thème ; la lecture de la page en tranches courtes ; aucune erreur.
//   node lexique.mjs            (1440 × 900)
import {ouvrir,empireGros,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {b,p,errs,fin}=await ouvrir(8640+(W%7),W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const pause=ms=>p.waitForTimeout(ms);
const lu=()=>p.waitForFunction(()=>LX.actif&&!LX.file.length&&!LX.planif,null,{timeout:20000}).catch(()=>{});
const shot=n=>p.screenshot({path:S+'shots/lx_'+n+'_'+W+'.png'});

await empireGros(p);
// le temps passé à lire la page, tranche par tranche
await p.evaluate(()=>{window.__lx={ms:0,n:0,max:0};const o=window.lxTraiter;window.lxTraiter=function(d){const t=performance.now();try{return o(d)}finally{const e=performance.now()-t;__lx.ms+=e;__lx.n++;__lx.max=Math.max(__lx.max,e)}}});

// 1. Le moteur
const M=await p.evaluate(()=>{
  const t=s=>lxTrouver(s).map(x=>s.slice(x.s,x.e)+'='+x.id);
  return {
    eod:t('Ton drawdown EOD est à $1,200 ; ta perte max du jour aussi.'),
    trail:t('Drawdown trailing intraday en financé, puis le trailing.'),
    pluriels:t('3 payouts, 2 challenges, 1 compte cramé et 4 cramés · 17 financés'),
    sigles:t('Tu es sur le NQ et le MES ; mes comptes ES, mes payouts.'),
    tpt:t('Take Profit Trader 50K'),tp:t('un take profit à 20 points'),
    range:t('Range ici tes certificats de payout'),range2:t('au milieu du range de la veille'),
    plat:t('les règles lues et mis à plat par Minotor'),plat2:t('Mets-toi à plat avant 22:00, sois flat.'),
    levier:t('Le levier qui a le plus bougé'),levier2:t('attention à l’effet de levier'),
    liq:t('Les liquidités que la Fed injecte'),liq2:t('la liquidité du marché'),
    longs:t('tes longs / shorts, et des délais plus longs'),
    momentum:t('Momentum (Trailing) $50K à $143'),
    divers:t('P&L du challenge · profit factor 3,52 · CPI à 14:30 · constance 50 % · Fed · Prop firms'),
    rien:t('Bonjour, voici ton espace : comptes, séances et notes du jour.')}});
ok(M.eod.join()==='drawdown EOD=eod-drawdown,perte max du jour=dll','la forme la plus longue : '+M.eod.join(' · '));
ok(M.trail.join()==='Drawdown trailing intraday=trailing-drawdown,financé=compte-finance,trailing=trailing-drawdown','« drawdown trailing intraday », « financé », « trailing » : '+M.trail.join(' · '));
ok(M.pluriels.join()==='payouts=payout,challenges=challenge,compte cramé=compte-crame,cramés=compte-crame,financés=compte-finance','le pluriel : '+M.pluriels.join(' · '));
ok(M.sigles.join()==='NQ=nq,MES=mes,ES=es,payouts=payout','les sigles en majuscules seulement (« tu es », « mes comptes » ne sont pas des contrats) : '+M.sigles.join(' · '));
ok(!M.tpt.length&&M.tp.join()==='take profit=take-profit','Take Profit Trader n’est pas un take profit ('+M.tp.join()+')');
ok(M.range.join()==='payout=payout'&&M.range2.join()==='range=range','« Range ici… » (le verbe ranger) n’est pas un range ; « du range de la veille » l’est '+JSON.stringify([M.range,M.range2]));
ok(!M.plat.length&&M.plat2.join()==='à plat=flat,flat=flat','« mis à plat » n’est pas être flat ; « Mets-toi à plat », « sois flat » le sont');
ok(!M.levier.length&&M.levier2.join()==='effet de levier=levier','« le levier qui a bougé » n’est pas l’effet de levier');
ok(M.liq.join()==='Fed=fed'&&M.liq2.join()==='liquidité=liquidite','« les liquidités » de la Fed ne sont pas la liquidité d’un marché');
ok(M.longs.join()==='longs=long,shorts=short','« longs / shorts » (et pas « plus longs ») : '+M.longs.join(' · '));
ok(M.momentum.join()==='Trailing=trailing-drawdown','« Momentum » (une formule de Bulenox) n’est pas reconnu, « Trailing » l’est');
ok(M.divers.join()==='P&L=pnl,challenge=challenge,profit factor=profit-factor,CPI=cpi,constance=regle-constance,Fed=fed,Prop firms=prop-firm','les autres : '+M.divers.join(' · '));
ok(!M.rien.length,'une phrase ordinaire : rien');
const nb=await p.evaluate(()=>({formes:LX.ci.length+LX.cs.length,termes:Object.keys(LX.ids).length,inconnus:Object.keys(LX_FORMES).filter(k=>!dicoTerme(k))}));
ok(nb.termes>=200&&!nb.inconnus.length,nb.termes+' termes du lexique, '+nb.formes+' formes reconnues, aucune forme pour un terme qui n’existe pas'+(nb.inconnus.length?' '+nb.inconnus:''));

// 2. Le HTML de la page n'est jamais touché : seuls les surlignages de CSS
await p.evaluate(()=>{localStorage.setItem('jdLexique','off');lxAppliquer();openPhase('challenge')});await pause(3800);
const avant=await p.evaluate(()=>({h:document.getElementById('view-dashboard').innerHTML,n:CSS.highlights.has('jd-lex')?CSS.highlights.get('jd-lex').size:0,actif:LX.actif}));
await p.evaluate(()=>{localStorage.setItem('jdLexique','on');lxAppliquer()});await lu();
const apres=await p.evaluate(()=>({h:document.getElementById('view-dashboard').innerHTML,n:CSS.highlights.get('jd-lex').size,actif:LX.actif,
  el:document.querySelectorAll('#view-dashboard [class*="lx-"],#view-dashboard lx,#view-dashboard mark').length}));
ok(!avant.actif&&avant.n===0&&apres.actif&&apres.n>40,'coupé : rien de souligné ; rallumé : '+apres.n+' termes soulignés');
ok(avant.h===apres.h&&apres.el===0,'le HTML de la vue des comptes est identique, au caractère près ('+apres.h.length+' caractères) : rien n’est inséré');
await shot('comptes');

// 3. Ce qui n'est jamais souligné
const hors=await p.evaluate(()=>{const L=[];
  CSS.highlights.get('jd-lex').forEach(r=>{const el=r.startContainer.parentElement;
    if(el.closest('button,a,input,textarea,select,nav,.hud-bar,.v2-tick,[aria-hidden="true"],[data-tip],[data-st],[data-a2],[role="button"],[role="tab"],[role="radio"],#view-learning,#lx-bulle'))L.push(el.tagName+'.'+el.className+' « '+r.startContainer.data.slice(r.startOffset,r.endOffset)+' »')});
  return L});
ok(!hors.length,'jamais dans un bouton, un lien, un champ, le menu, la barre du haut, la bande défilante, une bulle, aria-hidden '+(hors.length?JSON.stringify(hors.slice(0,5)):''));
const menu=await p.evaluate(()=>{const nav=document.getElementById('sidebar');let n=0;CSS.highlights.get('jd-lex').forEach(r=>{if(nav&&nav.contains(r.startContainer))n++});
  return {n,challenges:[...nav.querySelectorAll('.nav-item')].some(e=>/Challenges/.test(e.textContent))}});
ok(menu.challenges&&menu.n===0,'le menu « Challenges », « Financés », « Live » n’est pas souligné');
// un terme souligné une fois par texte (la bulle vient sur chacune de ses occurrences)
const une=await p.evaluate(()=>{const n=document.createElement('p');n.id='lx-essai';n.textContent='Un payout, puis deux payouts : le payout suivant.';
  document.querySelector('#view-dashboard').prepend(n);return true});
await lu();await pause(200);
const une2=await p.evaluate(()=>{const t=document.getElementById('lx-essai').firstChild;let n=0;CSS.highlights.get('jd-lex').forEach(r=>{if(r.startContainer===t)n++});
  const rec=LX.noeuds.get(t);return {surl:n,occ:rec?rec.m.length:0}});
ok(une2.surl===1&&une2.occ===3,'un texte ajouté à la page est lu : « payout » trois fois, souligné une fois');
// un texte qui change est relu
await p.evaluate(()=>{document.getElementById('lx-essai').firstChild.data='Ton buffer et ton drawdown EOD.'});await lu();await pause(200);
const relu=await p.evaluate(()=>{const t=document.getElementById('lx-essai').firstChild;const rec=LX.noeuds.get(t);
  let n=0;CSS.highlights.get('jd-lex').forEach(r=>{if(r.startContainer===t)n++});return {ids:rec?rec.m.map(x=>x.id).join():'',n}});
ok(relu.ids==='buffer,eod-drawdown'&&relu.n===2,'un texte modifié est relu : '+relu.ids);
// un texte retiré de la page part des surlignages
await p.evaluate(()=>{document.getElementById('lx-essai').remove()});await p.evaluate(()=>{const n=document.createElement('i');document.body.appendChild(n);n.remove()});await lu();await pause(200);
ok(await p.evaluate(()=>{let n=0;CSS.highlights.get('jd-lex').forEach(r=>{if(!r.startContainer.isConnected)n++});return n})===0,'un texte retiré de la page part des surlignages');

// 4. La bulle, au survol
const cible=(clic)=>p.evaluate(clic=>{let best=null;const vue=document.querySelector('.view.active')||document.body;
  // à gauche, la vue commence après le menu (260 px à l'ordinateur, rien au téléphone) : la bulle a la place de s'ouvrir
  const gauche=Math.max(16,vue.getBoundingClientRect().left+16);
  LX.noeuds.forEach((r,n)=>{if(best||!n.isConnected||!vue.contains(n))return;const el=n.parentElement;const ptr=getComputedStyle(el).cursor==='pointer';if(ptr!==clic)return;
    if(el.closest('#lx-bulle'))return;
    for(const x of r.m){const g=document.createRange();g.setStart(n,x.s);g.setEnd(n,x.e);const q=g.getClientRects()[0];
      if(q&&q.width>8&&q.top>150&&q.bottom<innerHeight-260&&q.left>gauche&&q.right<innerWidth-40&&document.elementFromPoint(q.left+q.width/2,q.top+q.height/2)===el){
        best={x:q.left+q.width/2,y:q.top+q.height/2,t:n.data.slice(x.s,x.e),id:x.id,top:q.top,bottom:q.bottom};break}}});return best},clic);
await p.evaluate(()=>{scrollTo(0,0);switchView('sim')});await pause(1500);await lu();await pause(300);
let c=await cible(false);
ok(!!c,'un terme en vue sur la page Cycles : « '+(c&&c.t)+' » ('+(c&&c.id)+')');
await p.mouse.move(5,H-5);await pause(500);await p.mouse.move(c.x,c.y);await pause(120);
const vite=await p.evaluate(()=>({b:!!document.getElementById('lx-bulle')&&!document.getElementById('lx-bulle').hidden,sur:CSS.highlights.get('jd-lex-sur').size,aide:document.documentElement.classList.contains('lx-aide')}));
await pause(500);
const bu=await p.evaluate(id=>{const b=document.getElementById('lx-bulle'), t=dicoTerme(id), r=b.getBoundingClientRect();
  return {vis:!b.hidden&&b.classList.contains('on'),t:b.querySelector('.lx-t').textContent,d:b.querySelector('.lx-d').textContent,en:(b.querySelector('.lx-en')||{}).textContent||'',
    cat:b.querySelector('.lx-c').textContent,attT:t.t,attD:t.d,attEn:t.en||'',attCat:dicoCat(t.c).n,r:{l:r.left,t:r.top,r:r.right,b:r.bottom},W:innerWidth,H:innerHeight,
    aria:b.getAttribute('aria-hidden'),title:document.querySelectorAll('[title]').length}},c.id);
const norm=s=>String(s).replace(/[\s  ]+/g,' ').trim();
ok(!vite.b&&vite.sur===1&&vite.aide,'à l’arrivée de la souris : le terme se souligne plus nettement, le curseur d’aide, la bulle attend un instant '+JSON.stringify(vite));
ok(bu.vis&&norm(bu.t)===norm(bu.attT)&&norm(bu.d)===norm(bu.attD)&&norm(bu.en)===norm(bu.attEn)&&norm(bu.cat)===norm(bu.attCat),'la bulle : « '+bu.t+' » ('+bu.cat+') — '+bu.d.slice(0,60)+'…');
ok(bu.r.l>=0&&bu.r.r<=bu.W&&bu.r.t>=0&&bu.r.b<=bu.H&&(bu.r.t>=c.bottom||bu.r.b<=c.top),'dans l’écran, sous le terme ou au-dessus, sans le cacher');
await shot('bulle');
// la bulle ne prend jamais la souris : un clic à sa place va à ce qui est dessous
const pe=await p.evaluate(r=>{const b=document.getElementById('lx-bulle');const x=(r.l+r.r)/2,y=(r.t+r.b)/2;const el=document.elementFromPoint(x,y);
  return {pe:getComputedStyle(b).pointerEvents,dessous:!!el&&el!==b&&!b.contains(el),go:(b.querySelector('.lx-go')||{}).textContent||''}},bu.r);
ok(pe.pe==='none'&&pe.dessous,'la bulle ne prend jamais la souris : ce qui est dessous reste cliquable');
ok(/Clic sur le mot : sa fiche du dictionnaire/.test(pe.go),'là où un clic ne fait rien d’autre, la bulle le dit : « '+pe.go+' »');
// un clic sur le mot ouvre sa fiche du dictionnaire
await p.mouse.click(c.x,c.y);await pause(700);
const fi=await p.evaluate(()=>({on:!!document.querySelector('#dc2-fiche.on'),t:(document.querySelector('#dc2-p-t')||{}).textContent,b:document.getElementById('lx-bulle').hidden}));
ok(fi.on&&norm(fi.t)===norm(bu.attT)&&fi.b,'un clic sur le mot ouvre sa fiche du dictionnaire (« '+fi.t+' »), la bulle se range');
await p.keyboard.press('Escape');await pause(400);
// sélectionner du texte (glisser jusqu'au mot) n'ouvre rien
await p.mouse.move(c.x-60,c.y);await p.mouse.down();await p.mouse.move(c.x,c.y,{steps:6});await p.mouse.up();await pause(400);
const sel=await p.evaluate(()=>({fiche:!!document.querySelector('#dc2-fiche.on'),sel:String(getSelection()).length}));
ok(!sel.fiche,'sélectionner du texte jusqu’au mot n’ouvre pas la fiche (sélection de '+sel.sel+' caractères)');
await p.evaluate(()=>getSelection().removeAllRanges());await p.mouse.move(5,H-5);await pause(400);
// la souris s'en va : la bulle se range
await p.mouse.move(c.x,c.y,{steps:3});await pause(650);
const re1=await p.evaluate(()=>!document.getElementById('lx-bulle').hidden);
await p.mouse.move(c.x+300,c.y+330,{steps:6});await pause(500);
const re2=await p.evaluate(()=>({b:document.getElementById('lx-bulle').hidden,sur:CSS.highlights.get('jd-lex-sur').size,aide:document.documentElement.classList.contains('lx-aide')}));
ok(re1&&re2.b&&re2.sur===0&&!re2.aide,'la souris s’en va : la bulle se range, le terme et le curseur redeviennent normaux'+(re1&&re2.b&&re2.sur===0&&!re2.aide?'':' '+JSON.stringify({re1,re2})));
// le défilement et un clic la rangent
await p.mouse.move(c.x,c.y,{steps:3});await pause(650);
await p.mouse.wheel(0,120);await pause(250);
ok(await p.evaluate(()=>document.getElementById('lx-bulle').hidden),'le défilement range la bulle');
await p.evaluate(()=>scrollTo(0,0));await pause(300);
c=await cible(false);
await p.mouse.move(c.x,c.y,{steps:3});await pause(650);
await p.mouse.down();await pause(120);
ok(await p.evaluate(()=>document.getElementById('lx-bulle').hidden),'un bouton enfoncé la range');
// pendant un glisser (bouton enfoncé), rien
await p.mouse.move(c.x+60,c.y+40,{steps:3});await p.mouse.move(c.x,c.y,{steps:4});await pause(650);
ok(await p.evaluate(()=>document.getElementById('lx-bulle').hidden&&CSS.highlights.get('jd-lex-sur').size===0),'bouton enfoncé (un glisser) : ni bulle ni soulignement');
// (le bouton relâché ailleurs : relâché sur le mot, ce serait un clic sur le mot)
await p.mouse.move(5,H-5,{steps:3});await p.mouse.up();await p.evaluate(()=>getSelection().removeAllRanges());await pause(300);
ok(await p.evaluate(()=>!document.querySelector('#dc2-fiche.on')),'relâché ailleurs : rien ne s’ouvre');
// un terme dans ce qui se clique : la bulle (sans « Clic sur le mot »), le curseur reste la main, le clic garde son rôle
await p.evaluate(()=>{const d=document.createElement('div');d.id='lx-clic';d.setAttribute('style','position:fixed;left:'+(innerWidth<700?24:520)+'px;top:420px;z-index:3000;padding:18px 26px;background:#1C1C1E;color:#fff;font-size:18px;cursor:pointer');
  d.textContent='Ouvrir ton buffer';d.onclick=()=>{window.__clic=(window.__clic||0)+1};document.body.appendChild(d)});
await lu();await pause(300);
const cc=await p.evaluate(()=>{const t=document.getElementById('lx-clic').firstChild;const rec=LX.noeuds.get(t);const x=rec.m[0];const g=document.createRange();g.setStart(t,x.s);g.setEnd(t,x.e);const q=g.getBoundingClientRect();return {x:q.left+q.width/2,y:q.top+q.height/2}});
await p.mouse.move(5,H-5);await pause(300);await p.mouse.move(cc.x,cc.y);await pause(650);
const cl=await p.evaluate(()=>({b:!document.getElementById('lx-bulle').hidden,go:!!document.querySelector('#lx-bulle .lx-go'),aide:document.documentElement.classList.contains('lx-aide'),t:document.querySelector('#lx-bulle .lx-t').textContent}));
await p.mouse.click(cc.x,cc.y);await pause(500);
const cl2=await p.evaluate(()=>({clic:window.__clic||0,fiche:!!document.querySelector('#dc2-fiche.on')}));
ok(cl.b&&!cl.go&&!cl.aide&&cl.t==='Buffer','un terme dans ce qui se clique : la bulle (« '+cl.t+' »), sans « Clic sur le mot », le curseur reste la main');
ok(cl2.clic===1&&!cl2.fiche,'son clic garde son rôle (la fiche du dictionnaire ne s’ouvre pas) '+JSON.stringify(cl2));
await p.evaluate(()=>document.getElementById('lx-clic').remove());await p.mouse.move(5,H-5);await pause(300);
// un bouton qui redessine son module au clic (− / + d'une fiche) : le texte neuf qui arrive sous la souris n'a pas été
// cliqué, la fiche du dictionnaire ne s'ouvre pas (bug du 16 octobre 2026 : le « + » de la branche de l'équation l'ouvrait)
await p.evaluate(()=>{const d=document.createElement('div');d.id='lx-redessin';d.setAttribute('style','position:fixed;left:'+(innerWidth<700?24:520)+'px;top:420px;z-index:3000;font-size:18px;color:#fff');
  const pose=()=>{d.innerHTML='<button type="button" style="font:inherit;color:#fff;background:#2C2C2E;border:0;padding:14px 22px">+</button>';
    d.firstChild.onclick=()=>{window.__redessin=(window.__redessin||0)+1;d.innerHTML='<span style="display:inline-block;padding:14px 0">Le buffer de ton compte</span>'}};
  pose();document.body.appendChild(d)});
await lu();await pause(300);
const rb=await p.evaluate(()=>{const q=document.querySelector('#lx-redessin button').getBoundingClientRect();return {x:q.left+q.width/2,y:q.top+q.height/2}});
await p.mouse.move(rb.x,rb.y);await pause(200);await p.mouse.click(rb.x,rb.y);await pause(500);
const rd=await p.evaluate(()=>{const s=document.querySelector('#lx-redessin span');
  return {clic:window.__redessin||0,fiche:!!document.querySelector('#dc2-fiche.on'),texte:s?s.textContent:''}});
ok(rd.clic===1&&/buffer/.test(rd.texte)&&!rd.fiche,'un bouton qui redessine son module au clic : le terme arrivé sous la souris n’ouvre pas la fiche '+JSON.stringify(rd));
await p.evaluate(()=>document.getElementById('lx-redessin').remove());await p.mouse.move(5,H-5);await pause(300);

// 5. Mon profil → Préférences : l'interrupteur
await p.evaluate(()=>openSettings());await pause(900);
const pf=await p.evaluate(()=>{const b=[...document.querySelectorAll('#pf-s-pref .pf-pref')].find(x=>/Définitions au survol/.test(x.textContent));const s=b&&b.querySelector('.pf-sw');
  return {la:!!b,on:s&&s.getAttribute('aria-checked'),role:s&&s.getAttribute('role')}});
ok(pf.la&&pf.on==='true'&&pf.role==='switch','Mon profil → Préférences : « Définitions au survol », allumé');
await p.evaluate(()=>{[...document.querySelectorAll('#pf-s-pref .pf-pref')].find(x=>/Définitions au survol/.test(x.textContent)).querySelector('.pf-sw').click()});await pause(300);
const off=await p.evaluate(()=>({ls:localStorage.getItem('jdLexique'),n:CSS.highlights.get('jd-lex').size,actif:LX.actif}));
ok(off.ls==='off'&&off.n===0&&!off.actif,'éteint : plus rien de souligné, gardé sur l’appareil');
await p.evaluate(()=>{[...document.querySelectorAll('#pf-s-pref .pf-pref')].find(x=>/Définitions au survol/.test(x.textContent)).querySelector('.pf-sw').click()});await lu();
ok(await p.evaluate(()=>localStorage.getItem('jdLexique')==='on'&&LX.actif&&CSS.highlights.get('jd-lex').size>0),'rallumé : les termes reviennent');
await p.evaluate(()=>closeSettings());await pause(400);

// 6. Learning n'est pas souligné : le dictionnaire lui-même, et une leçon (ses termes sont déjà des liens vers leur fiche)
await p.evaluate(()=>switchView('dico'));await pause(1500);await lu();
const rienLrn=()=>p.evaluate(()=>{let n=0;const d=document.getElementById('view-learning');CSS.highlights.get('jd-lex').forEach(r=>{if(d.contains(r.startContainer))n++});return n});
ok(await rienLrn()===0,'Learning, son dictionnaire : rien de souligné');
await p.evaluate(()=>lrnOuvrir('pf-drawdown'));await pause(900);await lu();
ok(await rienLrn()===0,'Learning, une leçon : rien de souligné (ses termes sont des liens vers leur fiche)');

// 7. L'ancien thème : rien ; le nouveau : de retour
await p.evaluate(()=>jdDesign(false));await pause(600);
const v1=await p.evaluate(()=>({actif:LX.actif,n:CSS.highlights.get('jd-lex').size}));
await p.evaluate(()=>jdDesign(true));await pause(400);await p.evaluate(()=>switchView('sim'));await pause(900);await lu();
const v2=await p.evaluate(()=>({actif:LX.actif,n:CSS.highlights.get('jd-lex').size}));
ok(!v1.actif&&v1.n===0&&v2.actif&&v2.n>0,'ancien thème : rien de souligné ; le nouveau design les retrouve ('+v2.n+')');

// 8. La lecture de la page : en tranches courtes
const perf=await p.evaluate(()=>({ms:Math.round(__lx.ms),n:__lx.n,max:Math.round(__lx.max*10)/10,noeuds:LX.noeuds.size}));
ok(perf.max<60,'lue en '+perf.n+' tranches, '+perf.ms+' ms en tout, la plus longue '+perf.max+' ms ('+perf.noeuds+' textes avec un terme)');
console.log('MESURE lecture : '+JSON.stringify(perf));

// 8 bis. Les Statistiques soulignent elles-mêmes leurs termes (data-def : leur définition dans leur bulle, au doigt aussi —
// refonte des Statistiques, étape 5) : le survol ne souligne jamais un terme qu'elles soulignent déjà, et garde les autres.
await p.evaluate(()=>{scrollTo(0,0);switchView('stats')});await pause(2600);await lu();await pause(300);
const st=await p.evaluate(()=>{const h=document.getElementById('st2');let dans=0, ailleurs=0;
  CSS.highlights.get('jd-lex').forEach(r=>{const el=r.startContainer.parentElement;if(!el||!h||!h.contains(el))return;if(el.closest('[data-def]'))dans++;else ailleurs++});
  return {defs:h?h.querySelectorAll('[data-def]').length:0,dans,ailleurs,hors:/\[data-def\]/.test(LX_HORS)}});
ok(st.defs>=8&&st.dans===0&&st.hors,'les Statistiques : aucun souligné du survol dans un terme qu’elles soulignent déjà ('+st.defs+' [data-def], LX_HORS) ; '+st.ailleurs+' autres termes soulignés par le survol');
await shot('stats');

// 9. Au doigt : rien de souligné
const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
const q=await ctx.newPage();await q.goto(p.url());await q.waitForTimeout(1500);
const tel=await q.evaluate(()=>({actif:LX.actif,hl:CSS.highlights.has('jd-lex')?CSS.highlights.get('jd-lex').size:0,fine:matchMedia('(hover: hover) and (pointer: fine)').matches}));
ok(!tel.fine&&!tel.actif&&tel.hl===0,'au téléphone (au doigt) : rien de souligné, pas de bulle');
await ctx.close();

ok(natives===0,'aucune fenêtre native ('+natives+')');
ok(!errs.length,errs.length?'erreurs : '+errs.slice(0,4).join(' / '):'aucune erreur console');
await fin();
