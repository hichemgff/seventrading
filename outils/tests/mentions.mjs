// Taguer un trader (@Pseudo, outils/communaute/mentions.js ; 23 octobre 2026, « donne la possibilité de taguer des
// utilisateurs, que ce soit dans les posts ou dans les commentaires ») : la liste qui s'ouvre en écrivant « @ » (souris,
// clavier, Échap), la publication et le commentaire qui taguent (men, le mot dans mentions/), le lien vers le profil, être
// tagué (la cloche, sa bulle, l'Activité, la publication ouverte), la règle « mentions » absente.
//   node mentions.mjs [largeur hauteur]   (1440 900 ; aussi 390 844)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,b,errs,fin}=await ouvrir(9030+(W%11),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=n=>p.screenshot({path:S+'shots/men_'+n+'_'+W+'.png'});
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);await communaute(p,{dm:true});
await p.evaluate(()=>{switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu();});
await p.waitForTimeout(2800);

/* ── 1. La liste qui s'ouvre en écrivant « @ » dans le compositeur ── */
await p.evaluate(()=>{const t=document.getElementById('sf-ta');t.scrollIntoView({block:'center'});t.focus()});
await p.waitForTimeout(300);
await p.keyboard.type('Belle séance @Sn',{delay:30});
await p.waitForTimeout(400);
let R=await p.evaluate(()=>{const pop=document.getElementById('cmn-pop'), t=document.getElementById('sf-ta');
  return {vis:!!pop&&!pop.hidden,o:pop?[...pop.querySelectorAll('.cmn-o b')].map(x=>x.textContent):[],role:pop&&pop.getAttribute('role'),
    exp:t.getAttribute('aria-expanded'),ad:t.getAttribute('aria-activedescendant'),ctl:t.getAttribute('aria-controls'),
    r:pop&&!pop.hidden?pop.getBoundingClientRect():null,tr:t.getBoundingClientRect()}});
ok(R.vis&&R.o[0]==='@SniperNQ','« @Sn » ouvre la liste, @SniperNQ en tête ('+R.o.join(', ')+')');
ok(R.role==='listbox'&&R.exp==='true'&&R.ad==='cmn-o-0'&&R.ctl==='cmn-pop','le champ et la liste se parlent (combobox : aria-expanded, aria-activedescendant)');
ok(R.r&&R.r.left>=0&&R.r.right<=W&&R.r.top>=0&&R.r.bottom<=H,'la liste est dans l’écran');
await shot('liste');
await p.keyboard.press('Enter');await p.waitForTimeout(250);
R=await p.evaluate(()=>({v:document.getElementById('sf-ta').value,vis:!document.getElementById('cmn-pop').hidden,foc:document.activeElement.id}));
ok(R.v==='Belle séance @SniperNQ '&&!R.vis&&R.foc==='sf-ta','Entrée choisit : « '+R.v+'», la liste se ferme, le champ garde la main');
// les flèches, Échap
await p.keyboard.type('et @',{delay:30});await p.waitForTimeout(300);
R=await p.evaluate(()=>({o:[...document.querySelectorAll('#cmn-pop .cmn-o b')].map(x=>x.textContent),sel:(document.querySelector('#cmn-pop .cmn-o.on b')||{}).textContent}));
ok(R.o.length>=4&&R.o[0]==='@Eyniss','« @ » seul : ceux que tu suis d’abord ('+R.o.join(', ')+')');
await p.keyboard.press('ArrowDown');await p.waitForTimeout(120);
R=await p.evaluate(()=>({sel:(document.querySelector('#cmn-pop .cmn-o.on b')||{}).textContent,ad:document.getElementById('sf-ta').getAttribute('aria-activedescendant')}));
ok(R.ad==='cmn-o-1'&&R.sel!=='@Eyniss','↓ passe au suivant ('+R.sel+')');
await p.keyboard.press('Escape');await p.waitForTimeout(150);
R=await p.evaluate(()=>({vis:!document.getElementById('cmn-pop').hidden,v:document.getElementById('sf-ta').value,ouvert:document.querySelector('.cm-compo.deplie')!==null}));
ok(!R.vis&&R.v==='Belle séance @SniperNQ et @'&&R.ouvert,'Échap ferme la liste sans rien toucher d’autre (le compositeur reste ouvert)');
// à la souris
await p.keyboard.type('Le',{delay:30});await p.waitForTimeout(300);
await p.click('#cmn-pop .cmn-o >> nth=0');await p.waitForTimeout(250);
R=await p.evaluate(()=>({v:document.getElementById('sf-ta').value,foc:document.activeElement.id}));
ok(R.v==='Belle séance @SniperNQ et @LeaScalp '&&R.foc==='sf-ta','un clic choisit (« '+R.v.trim()+' »), le champ garde la main');
// un pseudo inconnu ne propose rien
await p.keyboard.type('@zzz',{delay:20});await p.waitForTimeout(250);
ok(await p.evaluate(()=>document.getElementById('cmn-pop').hidden),'un pseudo inconnu n’ouvre rien');
await p.keyboard.press('Backspace');await p.keyboard.press('Backspace');await p.keyboard.press('Backspace');await p.keyboard.press('Backspace');

/* ── 2. Publier : men, les mots dans mentions/, le lien vers le profil ── */
await p.evaluate(()=>{const b=[...document.querySelectorAll('#soc-host button')].find(x=>/^Publier$/.test(x.textContent.trim())&&x.offsetParent);b.click()});
await p.waitForTimeout(1600);
R=await p.evaluate(()=>{const ids=Object.keys(__db).filter(k=>/^posts\/[^/]+$/.test(k)&&__db[k].uid==='moi');const k=ids[ids.length-1];
  const M=Object.keys(__db).filter(k=>/^mentions\//.test(k)).map(k=>__db[k]);
  return {men:k&&__db[k].men,texte:k&&__db[k].texte,pid:k&&k.split('/')[1],M}});
ok(JSON.stringify(R.men)==='["u3","u4"]','la publication porte men = ses traders tagués ('+JSON.stringify(R.men)+')');
ok(R.M.length===2&&R.M.every(m=>m.de==='moi'&&m.t==='post'&&m.pid===R.pid&&m.ps==='TomJedusor'&&/@SniperNQ/.test(m.ex))&&R.M.map(m=>m.a).sort().join()==='u3,u4','un mot par trader tagué dans mentions/ (de, a, pid, t, ps, ex)');
const pid=R.pid;
await p.waitForTimeout(600);
R=await p.evaluate(pid=>{const a=document.getElementById('sf-p-'+pid);const L=a?[...a.querySelectorAll('.cm-men')]:[];
  return {n:L.length,t:L.map(x=>x.textContent),role:L.map(x=>x.getAttribute('role')),tab:L.map(x=>x.tabIndex)}},pid);
ok(R.n===2&&R.t.join()==='@SniperNQ,@LeaScalp'&&R.role.every(r=>r==='link')&&R.tab.every(t=>t===0),'dans le texte, chaque @Pseudo est un lien ('+R.t.join(', ')+')');
await p.evaluate(pid=>document.getElementById('sf-p-'+pid).scrollIntoView({block:'center'}),pid);await p.waitForTimeout(300);
await shot('publie');
await p.click('#sf-p-'+pid+' .cm-men >> nth=0');await p.waitForTimeout(1500);
R=await p.evaluate(()=>({o:soc.onglet,u:sf.profil||soc.profil||'',h:(document.querySelector('.cm-ig-l1 h2, .cm-pf h2')||{}).textContent}));
ok(/SniperNQ/.test(R.h||''),'un clic sur @SniperNQ ouvre son profil ('+(R.h||'').trim()+')');
await p.evaluate(()=>{soc.onglet='fil';renderCommu()});await p.waitForTimeout(1500);

/* ── 3. Un commentaire qui tague ── */
await p.evaluate(()=>{const a=document.getElementById('sf-p-p0');a.scrollIntoView({block:'center'})});
await p.waitForTimeout(300);
const champ='#sf-p-p0 .cm-ajout input';
await p.click(champ);await p.keyboard.type('Merci @Ey',{delay:30});await p.waitForTimeout(350);
R=await p.evaluate(()=>({o:[...document.querySelectorAll('#cmn-pop .cmn-o b')].map(x=>x.textContent),vis:!document.getElementById('cmn-pop').hidden}));
ok(R.vis&&R.o[0]==='@Eyniss','dans un commentaire aussi, « @Ey » propose @Eyniss');
await p.keyboard.press('Tab');await p.waitForTimeout(200);
R=await p.evaluate(c=>document.querySelector(c).value,champ);
ok(R==='Merci @Eyniss ','Tab choisit aussi (« '+R+'»)');
await p.keyboard.type('pour le conseil',{delay:15});await p.keyboard.press('Enter');await p.waitForTimeout(1500);
R=await p.evaluate(()=>{const C=Object.keys(__db).filter(k=>/^posts\/p0\/comments\//.test(k)).map(k=>Object.assign({id:k.split('/').pop()},__db[k])).filter(c=>c.uid==='moi');const c=C[C.length-1];
  const M=Object.keys(__db).filter(k=>/^mentions\//.test(k)).map(k=>__db[k]).filter(m=>m.t==='com');
  return {men:c&&c.men,cid:c&&c.id,M}});
ok(JSON.stringify(R.men)==='["u2"]','le commentaire porte men = ["u2"]');
ok(R.M.length===1&&R.M[0].a==='u2'&&R.M[0].pid==='p0'&&R.M[0].cid===R.cid,'son mot dans mentions/ nomme la publication et le commentaire (cid)');
R=await p.evaluate(cid=>{const c=document.querySelector('#sf-p-p0 [data-cid="'+cid+'"] .cm-men');return c&&c.textContent},R.cid);
ok(R==='@Eyniss','dans le commentaire, @Eyniss est un lien');
await shot('commentaire');

/* ── 4. Être tagué : la cloche, sa bulle, l'Activité, la publication ouverte ── */
await p.evaluate(()=>{const now=Date.now();
  __db['posts/pm1']={uid:'u5',pseudo:'Marco.ES',texte:'Regarde ce setup @TomJedusor, même retest que toi.',img:false,cree:now-60e3,votes:{},nCom:0,men:['moi']};
  __db['posts/p0/comments/cm9']={uid:'u6',pseudo:'QuantKid',texte:'@TomJedusor tu prends quel stop ?',cree:now-30e3,men:['moi']};
  __db['mentions/mz1']={de:'u6',a:'moi',pid:'p0',cid:'cm9',t:'com',ps:'QuantKid',ex:'@TomJedusor tu prends quel stop ?',cree:now-30e3};
  __db['posts/p0'].nCom=(__db['posts/p0'].nCom||0)+1;
});
// le premier relevé prend la photo (rien d'annoncé), le suivant annonce ce qui est neuf
R=await p.evaluate(async()=>{const N=notifEtat(getUserData());N.menInit=true;N.men=(N.men||[]).filter(k=>!/pm1|cm9/.test(k));notif.charge=false;await notifRafraichir();
  const L=(notifEtat(getUserData()).liste||[]).filter(x=>x.t==='mention');return {n:L.length,L:L.map(x=>({k:x.k,pid:x.pid,cid:x.cid,uid:x.uid}))}});
ok(R.n===2&&R.L.some(x=>x.k==='post'&&x.pid==='pm1'&&x.uid==='u5')&&R.L.some(x=>x.k==='com'&&x.cid==='cm9'&&x.uid==='u6'),'la cloche reçoit les deux mentions (une publication, un commentaire)');
await p.waitForTimeout(500);
R=await p.evaluate(()=>{const b=[...document.querySelectorAll('#ntf-banc .ntf-bulle, #ntf-banc [class*=ntf]')].map(x=>x.textContent).join(' | ');return b});
ok(/t’a mentionné/.test(R),'une bulle le dit (« '+R.replace(/\s+/g,' ').slice(0,90)+'… »)');
// relire n'annonce rien de plus
R=await p.evaluate(async()=>{const avant=(notifEtat(getUserData()).liste||[]).length;notif.charge=false;await notifRafraichir();return (notifEtat(getUserData()).liste||[]).length-avant});
ok(R===0,'relire ne double rien');
// l'Activité de la Communauté
await p.evaluate(()=>{if(typeof cmxActivite==='function')cmxActivite()});await p.waitForTimeout(700);
R=await p.evaluate(()=>{const L=[...document.querySelectorAll('.cmx-ai')].map(x=>x.textContent.replace(/\s+/g,' '));return L.filter(t=>/t’a mentionné/.test(t))});
ok(R.length>=2,'l’Activité les montre ('+R.length+')');
await shot('activite');
// un clic ouvre la publication en grand
await p.evaluate(()=>{const b=[...document.querySelectorAll('.cmx-ai-b')].find(x=>/mentionné dans une publication/.test(x.textContent));b.click()});
await p.waitForTimeout(1500);
R=await p.evaluate(()=>({pv:!!document.querySelector('#cm-pv.on'),t:(document.querySelector('#cm-pv.on .cm-post')||{}).id}));
ok(R.pv&&R.t==='sf-p-pm1','un clic ouvre la publication qui te tague ('+R.t+')');
await p.keyboard.press('Escape');await p.waitForTimeout(500);

/* ── 5. La règle « mentions » absente : la publication part, le mot non, rien ne casse ── */
await p.evaluate(()=>{window.__mentionsKo=true;CMN.ko=''});
const avant=await p.evaluate(()=>Object.keys(__db).filter(k=>/^mentions\//.test(k)).length);
await p.evaluate(async()=>{await cmnNotifier(['u2'],{pid:'pz',t:'post',ex:'Salut @Eyniss'})});
R=await p.evaluate(()=>({ko:CMN.ko,n:Object.keys(__db).filter(k=>/^mentions\//.test(k)).length}));
ok(R.ko==='regle'&&R.n===avant,'sans la règle : rien n’est écrit, et on ne réessaie plus de la séance');
R=await p.evaluate(async()=>{try{await cmnRelever();return 'ok'}catch(e){return e.message}});
ok(R==='ok','la cloche relève quand même les publications qui te taguent');

/* ── Rien de natif, aucun title, la liste au téléphone ── */
const t=await p.evaluate(()=>document.querySelectorAll('#soc-host [title],#cmn-pop [title]').length);
ok(t===0&&natives===0,'aucune bulle title ni boîte native');
if(mobile){
  await p.evaluate(()=>{soc.onglet='fil';renderCommu()});await p.waitForTimeout(1200);
  await p.evaluate(()=>{const t=document.getElementById('sf-ta');t.scrollIntoView({block:'center'});t.focus()});
  await p.keyboard.type('@',{delay:30});await p.waitForTimeout(300);
  R=await p.evaluate(()=>{const pop=document.getElementById('cmn-pop'),r=pop.getBoundingClientRect(),o=[...pop.querySelectorAll('.cmn-o')].map(x=>x.getBoundingClientRect().height);return {l:r.left,w:r.width,h:Math.min(...o)}});
  ok(R.l===8&&Math.abs(R.w-(W-16))<1&&R.h>=44,'au téléphone : la liste sur toute la largeur, des lignes de 44 px ('+R.h+')');
  await shot('tel');
}
console.log(errs.length?errs.join('\n'):'aucune erreur de la page');
if(errs.length)process.exitCode=1;
await fin();
