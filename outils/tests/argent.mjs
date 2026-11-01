// L'argent réel dans les Statistiques (outils/stats/argent.js) : la rubrique « Qu'est-ce qui arrive vraiment dans ma poche ? »
// de « Mes trades » (refonte, étape 2 : quatre chiffres qui se rejoignent, la courbe recalée sur la période, « Dans ta poche »
// au pupitre, Par prop firm dans Tes comptes) et « Est-ce que le trading me rapporte vraiment ? » de « Mes positions » (mode
// Swing). Les chiffres sur une comptabilité construite à la
// main (recalculés ici), la jumelle, la courbe et son viseur (souris, clavier), les blocs, le sommaire, la comptabilité
// vide, la vue Démo (absente), le mode Swing (les lignes du swing, le filtre d'un compte), rien de natif, rien ne déborde.
// node argent.mjs 1440 900   (et 390 844)
import {ouvrir,empireGros,S} from './base.mjs';
import {SW_HEURE,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
import fs from 'fs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<=640,doigt=W<=860;
const {p,errs,fin}=await ouvrir(8983,W,H,false);
// (refonte, étape 7) Le sommaire : à l'ordinateur, ses boutons dans la barre collée ; au téléphone, une feuille (#st2-fe) que la rangée
// collée ouvre. __somm lit ses parties et leur libellé, y mène, dit la partie lue.
await p.evaluate(()=>{window.__somm={
  ouvrir(){const d=document.querySelector('#st2 .st2-dk2');if(d)d.classList.remove('st2-cache');if(!document.getElementById('st2-fe'))document.querySelector('#st2 .st2-dk-somm').click()},
  ids(){const n=document.querySelectorAll('#st2 .st2-nav [data-nav]');if(n.length)return [...n].map(b=>b.getAttribute('data-nav')).join();
    this.ouvrir();const l=[...document.querySelectorAll('#st2-fe [data-nav]')].map(b=>b.getAttribute('data-nav')).join();st2FeuilleFermer(true);return l},
  lab(id){const n=document.querySelector('#st2 .st2-nav [data-nav="'+id+'"]');if(n)return n.getAttribute('aria-label');
    this.ouvrir();const o=document.querySelector('#st2-fe [data-nav="'+id+'"]'), l=o?o.getAttribute('aria-label'):'';st2FeuilleFermer(true);return l},
  aller(id){const n=document.querySelector('#st2 .st2-nav [data-nav="'+id+'"]');if(n){n.click();return}this.ouvrir();document.querySelector('#st2-fe [data-nav="'+id+'"]').click()},
  on(){const n=document.querySelector('#st2 .st2-nav [data-nav].on');if(n)return n.getAttribute('data-nav');
    const l=(document.querySelector('#st2 .st2-dk-somm .st2-dk-l')||{}).textContent, S=ST2_SOMM.filter(x=>x.tab===l||x.court===l)[0];return S?S.id:''}}});
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
fs.mkdirSync(S+'shots',{recursive:true});
const cap=async(n,sel)=>{try{const e=await p.$(sel);if(e)await e.screenshot({path:S+'shots/argent_'+n+'_'+W+'.png'})}catch(e){}};
const nb=x=>String(x||'').replace(/\s+/g,' ').trim();
await empireGros(p);

// La comptabilité du test, datée depuis aujourd'hui (heure de Paris).
await p.evaluate(()=>{
  window.saveUserData=async d=>{userDataCache=d};
  const d=getUserData(), a=todayISO(), j=n=>st2Dec(a,n);
  d.accounting.expenses=[
    {id:'e1',date:j(-100),propfirm:'Apex',account:'',price:500,comment:'Achat Apex 50K'},
    {id:'e2',date:j(-40),propfirm:'Topstep',account:'',price:150,comment:'Reset Topstep'},
    {id:'e3',date:j(-10),propfirm:'Apex',account:'',price:85,comment:'Activation du compte financé'},
    {id:'e4',date:j(4),propfirm:'Apex',account:'',price:777,comment:'Achat à venir'}];
  d.accounting.payouts=[
    {id:'p1',date:j(-35),propfirm:'Apex',account:'',amount:1000,brut:1100},
    {id:'p2',date:j(-5),propfirm:'Topstep',account:'',amount:600,brut:750},
    {id:'p3',date:j(3),propfirm:'Apex',account:'',amount:999}];
  window._st2T=null;ST2.per='30j';ST2.det={};
  try{localStorage.removeItem('jd-stm')}catch(e){}
  switchView('stats');
});
await p.waitForTimeout(1600);

// 1. Le moteur (recalculé ici) et la rubrique dans la page.
const M=await p.evaluate(()=>{const D=window._st2D, A=st2Arg(D), a=todayISO();
  return {pay:A.pay,dep:A.dep,net:A.net,nP:A.nP,nD:A.nD,c0:A.c0&&A.c0.net,avant:A.avant.net,tot:A.tot.net,pm:A.pm.date,pmAtt:st2Dec(a,-35),
    nat:A.natures.map(x=>x.lib+':'+x.v).join(),firmes:A.firmes.map(f=>f.nom+':'+f.pay+'-'+f.dep).join(),frais:A.frais,demande:A.demande,jours:A.jours.map(j=>j.iso+':'+j.v).join()}});
ok(M.pay===600&&M.dep===85&&M.net===515&&M.nP===1&&M.nD===1,'30 jours : $600 reçus, $85 dépensés, +$515 (les lignes à venir ne comptent pas)');
ok(M.c0===850,'la jumelle (les 30 jours d’avant) : +$850');
ok(M.avant===350&&M.tot===865,'avant la période : +$350 ; depuis le début : +$865');
ok(M.pm===M.pmAtt,'le jour où les payouts ont remboursé les dépenses : '+M.pm);
ok(M.nat==='Activations de comptes financés:85','les dépenses par nature : '+M.nat);
// (chaque firme sous son nom officiel au comparateur : « Apex » se lit « Apex Trader Funding », firmes.mjs)
ok(M.firmes==='Topstep:600-0,Apex Trader Funding:0-85','par prop firm, du meilleur net au moins bon : '+M.firmes);
ok(M.frais===150&&M.demande===750,'la part des firmes : demandé $750 − reçu $600 = $150');

const R=await p.evaluate(()=>{const s=document.getElementById('st2-argent');if(!s)return null;
  const k=[...s.querySelectorAll('.st2-rub-ks>.st2-k')].map(c=>({l:c.querySelector('dt').textContent.trim(),v:c.querySelector('dd').textContent.trim(),e:(c.querySelector('.st2-k-s')||{}).textContent||'',
    dl:(c.querySelector('.st2-dl')||{}).textContent||'',dlc:(c.querySelector('.st2-dl i')||{}).className||''}));
  // (refonte, étape 4) les figures de « Tes payouts » : leur nom, leur valeur, leur étiquette
  const fp=[...s.querySelectorAll('#st2-b-payouts .sta-mini>div')].map(c=>({l:c.querySelector('dt').textContent.trim(),v:c.querySelector('dd').textContent.trim(),e:(c.querySelector(':scope>span')||{}).textContent||''}));
  const ordre=[...document.querySelectorAll('#st2>section.st2-rubq')].map(x=>x.id).join(), D=window._st2D, rp=s.querySelector('p.st2-rep');
  return {h2:s.querySelector('h2').textContent,sur:(s.querySelector('.st2-pl-sur')||{}).textContent,rep:rp.textContent,vu:(rp.querySelector('[aria-hidden="true"]')||rp).textContent,
    sr:(rp.querySelector('.st2-sr')||{}).textContent||'',k,fp,ordre,vide:!!D.periodeVide,pup:st2M(D.EJ.net,true),t:D.EJ.net,poche:(document.querySelector('#st2-verdict .st2-poche b')||{}).textContent||'',
    payLec:(document.querySelector('#st2-b-payouts p.st2-lec')||{}).textContent||'',
    hors:!s.querySelector('#st2-b-poche,#st2-b-firmes-a')&&!document.getElementById('st2-b-firmes-a'),eg:(s.querySelector('.sta-eg')||{}).textContent||'',
    blocs:[...s.querySelectorAll('.st2-bloc')].map(b=>b.id).join(),renta:(document.querySelector('#st2-b-renta p.st2-lec')||{}).textContent||'',
    // (refonte, étape 3) « Jour après jour » et « Où va ton argent » : des rangs repliés, fermés, leur réponse en vue
    rangs:['st2-b-renta','st2-b-nature'].every(id=>{const a=document.getElementById(id), b=a&&a.querySelector(':scope>.st2-bl-h>h3>button.st2-rg-b');
      return !!b&&a.classList.contains('st2-repli')&&b.getAttribute('aria-expanded')==='false'&&document.getElementById(b.getAttribute('aria-controls')).hidden&&a.querySelector(':scope>p.st2-lec').getBoundingClientRect().height>0}),
    pmTxt:st2JourA(st2Dec(todayISO(),-35)),
    nav:window.__somm.lab('argent'),
    lien:!!s.querySelector('.st2-pl-d button[onclick*="compta-global"]')}});
ok(!!R,'la rubrique « Argent réel » est dans la page');
// (finition, 1er novembre 2026) Aucune séance sur la période (les jours d'empireGros sont plus anciens) : ni la carte, ni Edge, ni
// Horaires, ni Erreurs (ST2_VIDE_SANS) ; Tes comptes et Argent réel restent.
ok(R&&R.ordre===(R.vide?'st2-comptes,st2-argent':'st2-comptes,st2-argent,st2-edge,st2-quand,st2-erreurs'),'juste après « Tes comptes » ('+(R&&R.ordre)+(R&&R.vide?' : la période n’a aucune séance':'')+')');
ok(R&&R.h2==='Qu’est-ce qui arrive vraiment dans ma poche ?'&&R.sur==='Argent réel','sa question en titre, « Argent réel » au-dessus');
ok(R&&new RegExp('^Oui : \\+\\$515 dans ta poche'+(R.t<-0.005?', même si tes séances perdent sur tes comptes':'')+'\\.$').test(nb(R.vu))&&/\(\$600 de payouts, \$85 de dépenses\)/.test(nb(R.sr))&&!/de moins qu’aux/.test(R.rep),
  'sa réponse, courte : « '+(R&&nb(R.vu))+' » (la phrase entière pour un lecteur d’écran : « '+(R&&nb(R.sr))+' »)');
ok(R&&R.k.map(x=>x.l).join('|')==='P&L de trading|Payouts reçus|Dépenses|Dans ta poche'&&nb(R.k[0].v)===nb(R.pup)&&nb(R.k[1].v)==='+$600'&&nb(R.k[2].v)==='−$85'&&nb(R.k[3].v)==='+$515'&&/^\$7\.06 reçus pour \$1 dépensé$/.test(nb(R.k[3].e))
  &&/^pour mémoire · pas dans ta poche$/.test(nb(R.k[0].e))&&nb(R.eg)==='+$600 − $85 = +$515 dans ta poche',
  'quatre chiffres : '+(R&&R.k.map(x=>x.l+' '+nb(x.v)).join(' · '))+' ; le P&L de trading « pour mémoire » = celui du pupitre ; l’égalité en vue : « '+(R&&nb(R.eg))+' »');
ok(R&&nb(R.poche)==='+$515','Payouts − Dépenses = Dans ta poche, au pupitre aussi ('+(R&&R.poche)+')');
// (refonte, étape 4 — cahier §4.2, §4.3 et §8) L'écart de « Dans ta poche » prend la couleur de son signe, « avant : … » ; les
// figures de « Tes payouts » en mots simples, chacune avec son étiquette (32 caractères au plus).
ok(R&&nb(R.k[3].dl)==='▼ −$335 · avant : +$850'&&/st2-dn/.test(R.k[3].dlc),'l’écart de « Dans ta poche » : « '+(R&&nb(R.k[3].dl))+' » en rouge (de l’argent en moins)');
const FP=R?Object.fromEntries(R.fp.map(x=>[x.l,x])):{};
// (finition, 1er novembre 2026 : plus de redites — un seul payout tient en une tuile, sa date et sa firme ; le dernier et le rythme
// sont dans la conclusion, avec leur période)
ok(R&&R.fp.map(x=>x.l).join('|')==='Ton payout|Gardé par les firmes'&&nb(FP['Ton payout'].v)==='+$600'&&/Topstep/.test(nb(FP['Ton payout'].e))
  &&/^Un seul payout sur les 30 derniers jours, il y a 5 jours/.test(nb(R.payLec))
  &&nb(FP['Gardé par les firmes'].v)==='−$150'&&nb(FP['Gardé par les firmes'].e)==='20 % de ce que tu as demandé'&&R.fp.every(x=>{const e=nb(x.e);return e&&e.length<=32}),
  'Tes payouts : '+(R&&R.fp.map(x=>x.l+' '+nb(x.v)+' ('+nb(x.e)+')').join(' · ')));
ok(R&&R.blocs==='st2-b-payouts,st2-b-renta,st2-b-nature'&&R.hors,'ses blocs : '+(R&&R.blocs)+' ; ni « Ton trading et ta poche » ni un second « Par prop firm » (il est dans Tes comptes)');
ok(R&&R.renta.includes(R.pmTxt)&&R.renta.includes('+$865'),'jour après jour : « '+(R&&nb(R.renta))+' »');
ok(R&&R.rangs,'« Jour après jour » et « Où va ton argent » : des rangs repliés, fermés à l’arrivée, leur réponse en vue');
ok(R&&R.nav==='Argent réel : +$515 dans ta poche','le sommaire dit sa réponse (« '+(R&&R.nav)+' »)');
ok(R&&R.lien,'« Comptabilité » ouvre la comptabilité');
// Le sommaire y mène.
await p.evaluate(()=>{window.scrollTo(0,0);window.__somm.aller('argent')});
await p.waitForTimeout(1500);
const sous=await p.evaluate(()=>{const s=document.getElementById('st2-argent');return {top:st2DocY(s)-scrollY,bas:st2DockBas(),on:window.__somm.on()}});
ok(sous.top>=sous.bas&&sous.top<=sous.bas+40&&sous.on==='argent','le sommaire amène la rubrique sous la barre, son pouce s’y pose');
await cap('rubrique','#st2-argent');

// 2. La courbe : la souris et le clavier (les jours qui ont bougé ; ta rentabilité à ce jour). Son rang s'ouvre d'abord.
await p.evaluate(()=>{document.querySelector('#st2-b-renta .st2-rg-b').click();document.querySelector('#st2-argent .sta-gr').scrollIntoView({block:'center'})});await p.waitForTimeout(400);
const g=await p.$('#st2-argent .sta-gr'), bb=await g.boundingBox();
await p.mouse.move(bb.x+bb.width*.97,bb.y+bb.height/2);await p.waitForTimeout(250);
const t1=await p.evaluate(()=>{const t=document.getElementById('st2-tt');return t.classList.contains('on')?t.innerText:''});
ok(/Depuis le .+ : \+\$515/.test(t1)&&/\+\$600/.test(t1),'au survol : le jour, ce qui est entré, où en est ton argent réel depuis le début de la période ('+nb(t1)+')');
await p.mouse.move(5,5);
await p.evaluate(()=>document.querySelector('#st2-argent .sta-gr').focus());await p.waitForTimeout(80);
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(80);
const t2=await p.evaluate(()=>{const t=document.getElementById('st2-tt');return t.classList.contains('on')?t.innerText:''});
ok(/Activation du compte financé/.test(t2)&&/Depuis le .+ : −\$85/.test(t2),'au clavier, ← : le jour d’avant ('+nb(t2)+')');
await p.keyboard.press('Home');await p.waitForTimeout(80);
ok(await p.evaluate(()=>/Depuis le .+ : −\$85/.test(document.getElementById('st2-tt').innerText)),'Début : le premier jour de la période');
const gl=await p.evaluate(()=>{const g=document.querySelector('#st2-argent .sta-gr'), A=st2Arg(window._st2D), V=window.STA_VIS.st2;return {role:g.getAttribute('role'),lab:g.getAttribute('aria-label'),tab:g.tabIndex,
  vert:!!document.querySelector('#st2-argent .st2-co-l.hausse'),barres:[...document.querySelectorAll('#st2-argent .sta-b rect')].map(r=>r.getAttribute('class')).join(),
  zero:!!V&&V.length===A.jours.length&&Math.abs(V[0].cum-A.jours[0].v)<0.01&&Math.abs(V[V.length-1].cum-A.net)<0.01,titre:(document.querySelector('#st2-b-renta h3')||{}).textContent||''}});
ok(gl.role==='img'&&/^Ton argent réel sur les 30 derniers jours : \+\$515/.test(gl.lab)&&gl.tab===0,'la courbe : une image décrite pour un lecteur d’écran, focusable');
ok(gl.zero&&/Jour après jour/.test(gl.titre),'« Jour après jour » : la courbe recalée sur la période part de 0 et finit à « Dans ta poche »');
ok(gl.vert&&gl.barres==='n,p','au-dessus de zéro en vert ; dessous, une barre par jour (la dépense en rouge, le payout en vert)');
await p.evaluate(()=>document.activeElement.blur());

// 3. Toute l'histoire : la jumelle devient tes 30 derniers jours face aux 30 d'avant.
await p.evaluate(()=>st2Per('tout'));await p.waitForTimeout(900);
const T=await p.evaluate(()=>{const s=document.getElementById('st2-argent');return {rep:s.querySelector('p.st2-rep').textContent,
  k:[...s.querySelectorAll('.st2-rub-ks>.st2-k dd')].map(x=>x.textContent.trim()),dl:(s.querySelector('.st2-rub-ks .st2-dl')||{}).textContent||''}});
ok(/^Oui : \+\$865 dans ta poche/.test(nb(T.rep))&&/\(\$1,600 de payouts, \$735 de dépenses\)/.test(nb(T.rep))&&nb(T.k[3])==='+$865','depuis le début : +$865 ('+nb(T.rep)+')');
ok(/30 derniers jours : \+\$515/.test(nb(T.dl)),'la ligne du dessous : tes 30 derniers jours ('+nb(T.dl)+')');

// 4. Une période sans mouvement, puis une comptabilité vide.
await p.evaluate(()=>{const d=getUserData();d.accounting.payouts=d.accounting.payouts.filter(r=>r.id!=='p2');d.accounting.expenses=d.accounting.expenses.filter(r=>r.id!=='e3');window._st2T=null;st2Per('30j')});
await p.waitForTimeout(900);
const V1=await p.evaluate(()=>{const s=document.getElementById('st2-argent');return {poche:!!document.querySelector('#st2-verdict .st2-poche'),rep:s.querySelector('p.st2-rep').textContent,vide:(s.querySelector('.st2-vide-r b')||{}).textContent||'',
  bt:[...s.querySelectorAll('.st2-vide-r button')].map(b=>b.textContent.trim()).join('|')}});
ok(/^Aucun payout ni dépense sur les 30 derniers jours\. Depuis le début : \+\$350 dans ta poche\.$/.test(nb(V1.rep))&&/Depuis le début/.test(V1.bt)&&!V1.poche,'rien sur la période : la réponse le dit, « Depuis le début » à un clic ; pas de « Dans ta poche » au pupitre');
await p.evaluate(()=>{const d=getUserData();d.accounting.payouts=[];d.accounting.expenses=[];window._st2T=null;renderStats()});await p.waitForTimeout(700);
const V2=await p.evaluate(()=>{const s=document.getElementById('st2-argent');return {rep:s.querySelector('p.st2-rep').textContent,b:(s.querySelector('.st2-vide-r b')||{}).textContent||''}});
ok(/^Ta comptabilité est vide/.test(V2.rep)&&V2.b==='Ta comptabilité est vide','comptabilité vide : « '+V2.b+' »');

// 5. Rien de natif, aucun title, rien ne déborde, cibles de 40 px au doigt (comptabilité remise).
await p.evaluate(()=>{const d=getUserData(), a=todayISO(), j=n=>st2Dec(a,n);
  d.accounting.expenses=[{id:'e1',date:j(-20),propfirm:'Apex',account:'',price:500,comment:'Achat Apex 50K'},{id:'e2',date:j(-12),propfirm:'Topstep',account:'',price:150,comment:'Reset Topstep'},
    {id:'e3',date:j(-6),propfirm:'Lucid Trading',account:'',price:99,comment:'Abonnement mensuel'}];
  for(let i=0;i<9;i++)d.accounting.expenses.push({id:'f'+i,date:j(-25+i),propfirm:['Bulenox','Tradeify','Take Profit Trader','Alpha Futures','MyFundedFutures','Funded Next','TradeDay','Phidias','Topstep'][i],account:'',price:90+i,comment:''});
  d.accounting.payouts=[{id:'p1',date:j(-3),propfirm:'Apex',account:'',amount:2000,brut:2222},{id:'p2',date:j(-1),propfirm:'Topstep',account:'',amount:300,brut:0}];
  window._st2T=null;ST2.det={};renderStats()});
await p.waitForTimeout(900);
await p.evaluate(()=>{document.querySelectorAll('#st2-argent [data-det][aria-expanded="false"]').forEach(b=>b.click());document.querySelectorAll('#st2-argent .st2-repli:not(.ouv)').forEach(a=>st2RangOuvrir(a.id));const b=document.querySelector('#st2-b-firmes .st2-pf-plus');if(b&&b.getAttribute('aria-expanded')==='false')b.click();document.getElementById('st2-argent').scrollIntoView()});await p.waitForTimeout(500);
const Q=await p.evaluate(()=>{const s=document.getElementById('st2-argent');
  const deb=[...s.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)&&!e.closest('.st2-sr')}).map(e=>String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).slice(0,30));
  const petits=[...s.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.closest('[hidden]')).filter(b=>{const r=b.getBoundingClientRect();return r.height<39.5||r.width<39.5}).map(b=>b.textContent.trim().slice(0,20)+' '+Math.round(b.getBoundingClientRect().height));
  return {deb:deb.slice(0,6),petits,natif:!!s.querySelector('select,input,textarea,[title]'),sx:document.documentElement.scrollWidth>document.documentElement.clientWidth+1,
    autres:(()=>{const F=document.getElementById('st2-b-firmes'), n=F?F.querySelectorAll('.st2-pf2-r').length:0, pl=F&&F.querySelector('.st2-pf-plus');
      return !!F&&F.querySelectorAll('.st2-pf2-a b').length===n&&n>6&&!!pl&&/Replier/.test(pl.textContent)?n-6:0})(),
    nat:[...s.querySelectorAll('.sta-n .sta-n-l>span')].map(x=>x.textContent).join('|'),
    ids:/[A-Z]{3}-\d+-[CF]/.test(s.innerText)}});
ok(!Q.deb.length&&!Q.sx,'rien ne déborde à '+W+' px'+(Q.deb.length?' : '+Q.deb.join(' ; '):''));
ok(!Q.natif&&!natives.length,'rien de natif, aucun title');
if(doigt)ok(!Q.petits.length,'au doigt, cibles d’au moins 40 px'+(Q.petits.length?' : '+Q.petits.join(' | '):''));
ok(Q.autres>=5,'par prop firm (dans Tes comptes) : 6, puis « Les '+Q.autres+' autres prop firms » dépliées, chacune avec son argent réel');
ok(/Achats d’évaluations/.test(Q.nat)&&/Resets/.test(Q.nat)&&/Abonnements/.test(Q.nat),'les natures : '+Q.nat);
ok(!Q.ids,'jamais l’identifiant interne d’un compte');
await cap('plein','#st2-argent');

// 6. La vue Démo : pas d'argent réel (ni la rubrique, ni son entrée du sommaire).
await p.evaluate(()=>{const d=getUserData(), A=d.accounts, k=Object.keys(A).find(x=>A[x].phase==='challenge');
  const c=JSON.parse(JSON.stringify(A[k]));c.demo=true;c.displayName='Apex démo';A['DEM-1-C']=c;window._st2T=null;
  jdMondeChoisir('stats','demo')});
await p.waitForTimeout(900);
const Dm=await p.evaluate(()=>({sec:!!document.getElementById('st2-argent'),nav:window.__somm.ids(),vide:!!(window._st2D&&window._st2D.periodeVide)}));
ok(!Dm.sec&&!/argent/.test(Dm.nav)&&Dm.nav===(Dm.vide?'verdict,comptes':'verdict,carte,comptes,edge,quand,erreurs'),'en démo : ni la rubrique, ni son entrée du sommaire — '+(Dm.vide?'la période vide : l’essentiel et Tes comptes':'six parties')+' ('+Dm.nav+')');
await p.evaluate(()=>jdMondeChoisir('stats','reel'));await p.waitForTimeout(700);
ok(await p.evaluate(()=>!!document.getElementById('st2-argent')),'de retour en Réel : la rubrique revient');

// 7. Le mode Swing : « Mes positions », les lignes du swing ; un compte choisi dans le filtre, ses seules lignes.
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d};jdModeChoisir('swing',{sans:1});SWS.per='tout';SWS.k='tous';switchView('stats')});
await p.waitForTimeout(2600);
const Sw=await p.evaluate(()=>{const d=getUserData(), f=jdFiltreLignes('swing',d), a=todayISO();
  const P=d.accounting.payouts.filter(r=>f(r)&&String(r.date).slice(0,10)<=a), E=d.accounting.expenses.filter(r=>f(r)&&String(r.date).slice(0,10)<=a);
  const pay=P.reduce((s,r)=>s+(+r.amount||0),0), dep=E.reduce((s,r)=>s+(+r.price||0),0);
  const s=document.getElementById('sws-argent'), A=swsArg(window._swsD);
  return {sec:!!s,pay,dep,A:A&&[A.pay,A.dep],k:s?[...s.querySelectorAll('.st2-rub-ks>.st2-k dd')].map(x=>x.textContent.trim()):[],
    poche:!!document.getElementById('sws-b-poche'),rep:((document.querySelector('#sws-argent .st2-rep [aria-hidden="true"]')||document.querySelector('#sws-argent .st2-rep')||{}).textContent||'').trim(),
    // (au téléphone, le sommaire du Swing est une feuille que sa rangée collée ouvre — étape 9 de la refonte ; lue ici à défaut des boutons)
    nav:(()=>{const n=[...document.querySelectorAll('#sws .st2-nav [data-nav]')];if(n.length)return n.map(b=>b.getAttribute('data-nav')).join();
      const b=document.querySelector('#sws .sws-dk-somm');if(!b)return '';swsPopOuvrir(b,'somm');const l=[...document.querySelectorAll('#sws-pop [data-nav]')].map(x=>x.getAttribute('data-nav')).join();swsPopFermer();return l})(),
    tous:d.accounting.payouts.length+d.accounting.expenses.length,sw:P.length+E.length}});
ok(Sw.sec&&Sw.A&&Math.abs(Sw.A[0]-Sw.pay)<0.01&&Math.abs(Sw.A[1]-Sw.dep)<0.01,'Swing : les lignes du swing seulement ($'+Sw.pay+' reçus, $'+Sw.dep+' dépensés, '+Sw.sw+' lignes sur '+Sw.tous+')');
ok(!Sw.poche&&/^(Oui|Non|Pas encore|À l’équilibre|Aucun payout)/.test(Sw.rep)&&/verdict,gain,argent,edge/.test(Sw.nav),'Swing : plus de « Ton trading et ta poche », la réponse réconcilie ta poche et tes positions (« '+Sw.rep+' ») ; « Argent réel » dans le sommaire après « Résultat »');
const Sk=await p.evaluate(()=>{const d=getUserData(), A=d.accounts, X=jdIndexComptes(d);
  // le compte qui a le plus de lignes du swing
  const f=jdFiltreLignes('swing',d), n={};[...d.accounting.payouts,...d.accounting.expenses].filter(f).forEach(r=>jdLigneComptes(r,X).forEach(k=>n[k]=(n[k]||0)+1));
  const k=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];if(!k)return null;
  swsFiltre(k);
  const B=swsArg(window._swsD), att=[...d.accounting.payouts,...d.accounting.expenses].filter(r=>f(r)&&jdLigneComptes(r,X).indexOf(k)>=0&&String(r.date).slice(0,10)<=todayISO()).length;
  return {k,n:B.P.length+B.E.length,att}});
ok(Sk&&Sk.n===Sk.att,'un compte choisi dans le filtre : ses seules lignes ('+(Sk&&Sk.k)+', '+(Sk&&Sk.n)+')');
await p.evaluate(()=>{swsFiltre('tous')});await p.waitForTimeout(600);
await p.evaluate(()=>document.querySelector('#sws-argent .sta-gr').scrollIntoView({block:'center'}));await p.waitForTimeout(400);
const g2=await p.$('#sws-argent .sta-gr'), b2=await g2.boundingBox();
await p.mouse.move(b2.x+b2.width*.9,b2.y+b2.height/2);await p.waitForTimeout(250);
ok(await p.evaluate(()=>{const t=document.getElementById('sws-tt');return t.classList.contains('on')&&/Ta rentabilité/.test(t.innerText)}),'Swing : le viseur de la courbe');
await cap('swing','#sws-argent');
const sx2=await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1);
ok(!sx2,'Swing : rien ne déborde');
await p.evaluate(()=>{jdModeChoisir('scalping',{sans:1})});

ok(!errs.length,'aucune erreur dans la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
