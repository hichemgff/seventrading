// Les revues annotées de la Communauté (outils/communaute/revues.js, 1er novembre 2026) : « Revoir trade par trade » sur une séance
// publiée, les repères numérotés sur le graphique en grand, l'annotation ancrée à un trade (création, pastille sur le repère et
// dans la liste des commentaires, l'une mène à l'autre, réponse, like, retrait ; la règle qui refuse « tr » : l'enveloppe ; la
// version d'avant qui la lit comme un commentaire), la demande de revue (en publiant, après, le vote de l'auteur gardé), les
// séances qui attendent une revue (#communaute/revues), l'adresse de la revue et le retour, la notification de l'auteur (le
// trade nommé), le clavier, le lecteur d'écran, le téléphone (390 et 360) sans débordement. Firestore simulé (sfmock.mjs).
//   node revues.mjs 1440 900     (390 844 au téléphone ; JD_CLAIR=1 pour les captures en mode clair)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),tel=W<760,CL=process.env.JD_CLAIR==='1';
const {p,errs,fin}=await ouvrir(8310+(W%17),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=n=>p.screenshot({path:S+'shots/revues_'+n+'_'+W+(CL?'_clair':'')+'.png'});
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await p.route('**/api/bougies**',r=>{
  const u=new URL(r.request().url()), tf=u.searchParams.get('tf'), pas={'1m':60,'5m':300,'15m':900,'1h':3600}[tf]||300;
  const de=Math.floor(+u.searchParams.get('de')/pas)*pas, a=+u.searchParams.get('a'), B=[];
  for(let t=de;t<=a;t+=pas){const o=21400+Math.sin(t/2400)*40, c=21400+Math.sin((t+pas)/2400)*40;B.push([t,o,Math.max(o,c)+4,Math.min(o,c)-4,c])}
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({sym:u.searchParams.get('sym'),tf,demande:tf,bougies:B})});
});
await empireGros(p);await communaute(p,{});
await p.evaluate(()=>{
  const db=__db, auj=todayISO(), now=Date.now();
  const T=(h,m,e,s,sens,q,net)=>[String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':00',String(h).padStart(2,'0')+':'+String(m+6).padStart(2,'0')+':00',e,s,sens,q,net,360].join('|');
  // la séance de SniperNQ, revue demandée en publiant (rv:1)
  db['posts/pr1']={uid:'u3',pseudo:'SniperNQ',texte:'Ma séance de ce matin : vos avis trade par trade ?',img:false,cree:now-12*6e4,votes:{},nCom:1,cat:'seance',rv:1,
    g:{iso:auj,k:'APX',cpt:'Apex 100K',f:'Apex',sym:'MNQ',tz:'P',n:5,net:132,t:[T(9,35,21400,21412,'L',1,24),T(9,52,21410,21398,'S',1,24),T(10,10,21395,21380,'L',2,-60),T(10,31,21385,21405,'L',1,40),T(10,48,21402,21380,'S',1,104)]}};
  // une annotation d'Eyniss sur le trade n°5 (le champ « tr »)
  db['posts/pr1/comments/a1']={uid:'u2',pseudo:'Eyniss',texte:'Belle sortie sur ce short, tu as laissé courir.',cree:now-8*6e4,tr:5};
  // ma séance, sans demande de revue
  db['posts/pr2']={uid:'moi',pseudo:'TomJedusor',texte:'Séance propre sur le NQ.',img:false,cree:now-30*6e4,votes:{},nCom:0,cat:'seance',
    g:{iso:auj,k:'APX3',cpt:'Apex 50K #3',f:'Apex',sym:'MNQ',tz:'P',n:3,net:70,t:[T(9,32,21400,21406,'L',1,120),T(9,48,21407,21410,'S',1,-60),T(10,5,21414,21419,'L',2,10)]}};
  db['public/moi']={pseudo:'TomJedusor',visible:true};
  switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu();
  // les adresses (enterApp n'est pas passé : la page des tests y entre à la main)
  if(typeof adrDemarrer==='function')adrDemarrer();
});
await p.waitForFunction(()=>!!document.querySelector('#sf-p-pr1'),null,{timeout:12000});
await p.waitForTimeout(600);

// ═══ 1. Dans le Fil : « Revue demandée », « Revoir trade par trade » ═══
const f1=await p.evaluate(()=>{const q=s=>document.querySelector(s);
  return {rv1:!!q('#sf-p-pr1 .cmv-cta .cmv-rv'),b1:(q('#sf-p-pr1 .cmv-voir')||{}).innerText,rv2:!!q('#sf-p-pr2 .cmv-cta .cmv-rv'),b2:!!q('#sf-p-pr2 .cmv-voir'),
    autres:document.querySelectorAll('.cm-post:not(#sf-p-pr1):not(#sf-p-pr2) .cmv-cta').length,p0:!!q('#sf-p-p0 .cmv-voir')}});
ok(f1.rv1&&/Revoir trade par trade/.test(f1.b1)&&!f1.rv2&&f1.b2,'le Fil : « Revue demandée » sur la séance de SniperNQ, « Revoir trade par trade » sous les deux séances qui ont leur graphique');
ok(!f1.p0,'une séance sans graphique (saisie à la main) n’a pas de revue');
await p.evaluate(()=>document.querySelector('#sf-p-pr1').scrollIntoView({block:'center'}));await p.waitForTimeout(400);
await p.locator('#sf-p-pr1').screenshot({path:S+'shots/revues_post_'+W+(CL?'_clair':'')+'.png'}).catch(()=>{});

// ═══ 2. Les séances qui attendent une revue ═══
await p.evaluate(()=>cmSecChoisir('seances'));await p.waitForTimeout(400);
const s1=await p.evaluate(()=>({g:[...document.querySelectorAll('.cmv-f button')].map(b=>b.innerText.replace(/\s+/g,' ').trim())}));
ok(s1.g.length===2&&s1.g[0]==='Toutes'&&/^Revue demandée 1$/.test(s1.g[1]),'Séances : « Toutes · Revue demandée 1 » ('+s1.g.join(' · ')+')');
await p.click('.cmv-f button:nth-child(2)');await p.waitForTimeout(500);
const s2=await p.evaluate(()=>({ids:[...document.querySelectorAll('.cm-liste .cm-post')].map(a=>a.id),h:location.hash,on:document.querySelector('.cmv-f button:nth-child(2)').getAttribute('aria-pressed')}));
ok(s2.ids.length===1&&s2.ids[0]==='sf-p-pr1'&&s2.on==='true','« Revue demandée » : seule la séance qui attend une revue ('+s2.ids.join(',')+')');
ok(s2.h==='#communaute/revues','son adresse : '+s2.h);
await shot('revues');

// ═══ 3. La revue : le graphique en grand, les repères numérotés ═══
await p.click('#sf-p-pr1 .cmv-voir');
await p.waitForFunction(()=>document.querySelectorAll('#cm-gv .cmv-m:not([hidden])').length>=5,null,{timeout:12000}).catch(()=>{});
await p.waitForTimeout(500);
const r1=await p.evaluate(()=>{const q=s=>document.querySelector(s);
  const M=[...document.querySelectorAll('#cm-gv .cmv-m')], zone=q('#cm-gv .sg-zone').getBoundingClientRect();
  return {dlg:!!q('#cm-gv.on .cm-gv-c.cmv[role=dialog]'),n:M.length,vis:M.filter(m=>!m.hidden).length,num:M.map(m=>m.querySelector('b').textContent).join(','),
    dans:M.filter(m=>!m.hidden).every(m=>{const b=m.getBoundingClientRect();return b.left>=zone.left-1&&b.right<=zone.right+1&&b.top>=zone.top-1&&b.bottom<=zone.bottom+1}),
    badge5:(q('#cm-gv .cmv-m[data-k="5"] .cmv-m-n')||{}).textContent,lab5:q('#cm-gv .cmv-m[data-k="5"]').getAttribute('aria-label'),
    opts:document.querySelectorAll('#cm-gv [role=listbox] [role=option]').length,vide:(q('#cm-gv .cmv-vide')||{}).innerText||'',h:location.hash,
    tete:(q('#cm-gv .cmv-tete')||{}).innerText||''}});
ok(r1.dlg&&r1.n===5&&r1.vis===5&&r1.num==='1,2,3,4,5'&&r1.dans,'« Revoir trade par trade » : le graphique en grand, cinq repères numérotés posés sur lui ('+r1.vis+' visibles)');
ok(r1.badge5==='1'&&/Trade n°5 · Short · 10:48 · 1 annotation/.test(r1.lab5),'la pastille du trade n°5 : l’annotation d’Eyniss (« '+r1.lab5+' »)');
ok(r1.opts===5&&/Choisis un trade/.test(r1.vide)&&/SniperNQ demande une revue/.test(r1.tete),'la liste des trades à choisir, « Choisis un trade », « SniperNQ demande une revue »');
ok(r1.h==='#communaute/revue/pr1','l’adresse de la revue : '+r1.h);
await shot('ouverte');

// ═══ 4. Choisir un trade et l'annoter ═══
await p.click('#cm-gv .cmv-m[data-k="3"]');await p.waitForTimeout(300);
const a1=await p.evaluate(()=>{const q=s=>document.querySelector(s);
  return {m:q('#cm-gv .cmv-m[data-k="3"]').getAttribute('aria-pressed'),o:q('#cmv-o-3').getAttribute('aria-selected'),t:q('#cm-gv .cmv-sh').innerText.replace(/\s+/g,' '),
    foc:document.activeElement&&document.activeElement.id,ph:(q('#cmv-in')||{}).placeholder,dit:q('#cmv-dit').textContent,
    sens:getComputedStyle(q('#cm-gv .cmv-sh .cm-sens')).color,net:getComputedStyle(q('#cm-gv .cmv-sh .cmv-net')).color}});
ok(a1.m==='true'&&a1.o==='true'&&/Trade n°3/.test(a1.t)&&/Long 2/.test(a1.t)&&/10:10 → 10:16/.test(a1.t),'un clic sur le repère n°3 le choisit (repère et ligne allumés) : « '+a1.t.trim()+' »');
ok(a1.foc==='cmv-in'&&a1.ph==='Ton annotation sur le trade n°3…'&&/Trade n°3 · Long · 10:10 choisi · aucune annotation/.test(a1.dit),'le champ s’ouvre et prend la main ; le lecteur d’écran entend « '+a1.dit+' »');
ok(/^rgb\(255, 69, 58\)|^rgb\(215, 0, 21\)/.test(a1.net),'le net du trade en rouge ('+a1.net+'), le sens en pastille grise');
await p.keyboard.type('Entrée trop tôt, attendre la cassure du plus bas');await p.keyboard.press('Enter');await p.waitForTimeout(700);
const a2=await p.evaluate(()=>{const k=Object.keys(__db).filter(k=>/^posts\/pr1\/comments\//.test(k)&&__db[k].uid==='moi');const d=k.map(x=>Object.assign({id:x.split('/').pop()},__db[x]));
  const q=s=>document.querySelector(s);
  return {d,nc:__db['posts/pr1'].nCom,badge:(q('#cm-gv .cmv-m[data-k="3"] .cmv-m-n')||{}).textContent,
    pan:[...document.querySelectorAll('#cm-gv .cmv-coms .cm-c')].map(r=>r.querySelector('p').innerText),nb:(q('#cm-gv .cmv-nb[data-k="3"]')||{}).innerText,
    foc:document.activeElement&&document.activeElement.id,val:q('#cmv-in').value,dit:q('#cmv-dit').textContent}});
const an=a2.d[0];
ok(a2.d.length===1&&an.tr===3&&an.texte==='Entrée trop tôt, attendre la cassure du plus bas'&&!an.re&&a2.nc===2,'l’annotation part en commentaire ancré : tr = '+(an&&an.tr)+', nCom = '+a2.nc);
ok(a2.badge==='1'&&a2.pan.length===1&&/TomJedusor[\s\S]*Entrée trop tôt/.test(a2.pan[0])&&a2.nb==='1','elle paraît dans le panneau du trade, sa pastille sur le repère n°3 et dans la liste');
ok(a2.foc==='cmv-in'&&a2.val===''&&/Annotation publiée sur le trade n°3/.test(a2.dit),'le champ se vide et garde la main ; « '+a2.dit+' »');

// ═══ 5. Le clavier : les repères, la liste, ‹ › ═══
await p.focus('#cm-gv .cmv-m[data-k="3"]');await p.keyboard.press('ArrowRight');await p.waitForTimeout(200);
const k1=await p.evaluate(()=>({k:CMV.k,f:document.activeElement.dataset.k,t:document.querySelector('#cm-gv .cmv-m[data-k="4"]').tabIndex,t3:document.querySelector('#cm-gv .cmv-m[data-k="3"]').tabIndex}));
ok(k1.k===4&&k1.f==='4'&&k1.t===0&&k1.t3===-1,'→ sur les repères : le trade n°4 choisi, le focus suit (un seul repère dans l’ordre de tabulation)');
await p.keyboard.press('End');await p.waitForTimeout(150);
ok(await p.evaluate(()=>CMV.k===5&&document.activeElement.dataset.k==='5'),'Fin : le dernier trade');
await p.focus('#cmv-o-5');await p.keyboard.press('ArrowUp');await p.waitForTimeout(150);
ok(await p.evaluate(()=>CMV.k===4&&document.activeElement.id==='cmv-o-4'),'↑ dans la liste : le trade d’avant');
await p.click('#cm-gv .cmv-sv');await p.waitForTimeout(200);
ok(await p.evaluate(()=>CMV.k===5&&/Trade n°5/.test(document.querySelector('#cm-gv .cmv-sh').innerText)),'› : le trade suivant (n°5, l’annotation d’Eyniss)');

// ═══ 6. Répondre à une annotation, la liker ═══
await p.click('#cm-gv .cmv-coms .cm-c[data-cid="a1"] .cm-c-rep');await p.waitForTimeout(250);
const rp=await p.evaluate(()=>({v:document.querySelector('#cmv-in').value,ban:document.querySelector('#cmv-re').innerText,h:document.querySelector('#cmv-re').hidden,f:document.activeElement.id}));
ok(rp.v==='@Eyniss '&&!rp.h&&/Réponse à @Eyniss/.test(rp.ban)&&rp.f==='cmv-in','« Répondre » : « @Eyniss » dans le champ, le bandeau « Réponse à @Eyniss »');
await p.keyboard.press('Escape');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!document.querySelector('#cm-gv.on')&&document.querySelector('#cmv-in').value===''&&document.querySelector('#cmv-re').hidden),'Échap : on ne répond plus, la revue reste ouverte');
await p.click('#cm-gv .cmv-coms .cm-c[data-cid="a1"] .cm-c-rep');await p.waitForTimeout(200);
await p.keyboard.type('merci, je la laisse courir maintenant');await p.keyboard.press('Enter');await p.waitForTimeout(700);
const rp2=await p.evaluate(()=>{const k=Object.keys(__db).filter(k=>/^posts\/pr1\/comments\//.test(k)&&__db[k].re==='a1');
  return {d:k.map(x=>__db[x]),rep:[...document.querySelectorAll('#cm-gv .cmv-cf[data-cid="a1"] .cm-c.rep p')].map(x=>x.innerText),badge:document.querySelector('#cm-gv .cmv-m[data-k="5"] .cmv-m-n').textContent}});
ok(rp2.d.length===1&&rp2.d[0].tr===5&&rp2.rep.length===1&&/@Eyniss merci/.test(rp2.rep[0])&&rp2.badge==='1','la réponse : re = a1 et le trade (tr = 5), rangée sous l’annotation ; la pastille compte les annotations, pas les réponses');
await p.click('#cm-gv .cmv-coms .cm-c[data-cid="a1"] .cm-c-l');await p.waitForTimeout(500);
const lk=await p.evaluate(()=>({v:(__db['posts/pr1'].votes.moi||{}).c,b:document.querySelector('#cm-gv .cmv-coms .cm-c[data-cid="a1"] .cm-c-l').getAttribute('aria-pressed'),
  m:document.querySelector('#cm-gv .cmv-coms .cm-c[data-cid="a1"] .cm-c-m').innerText}));
ok(Array.isArray(lk.v)&&lk.v.includes('a1')&&lk.b==='true'&&/1 like/.test(lk.m),'liker l’annotation : votes.moi.c = '+JSON.stringify(lk.v)+', « 1 like »');
await shot('annotee');

// ═══ 7. Dans la liste des commentaires : la pastille du trade, qui mène au graphique ═══
await p.keyboard.press('Escape');await p.waitForTimeout(400);
const fe=await p.evaluate(()=>({on:!!document.querySelector('#cm-gv.on'),f:document.activeElement&&document.activeElement.className,h:location.hash}));
ok(!fe.on&&/cmv-voir/.test(fe.f),'Échap ferme la revue, le focus revient à « Revoir trade par trade »');
await p.waitForTimeout(700);
ok(await p.evaluate(()=>location.hash==='#communaute/revues'),'l’adresse revient à #communaute/revues ('+await p.evaluate(()=>location.hash)+')');
await p.evaluate(()=>{document.querySelector('#sf-p-pr1').scrollIntoView({block:'center'})});await p.waitForTimeout(300);
await p.evaluate(()=>{const v=document.querySelector('#sf-p-pr1 .cm-voir');if(v)v.click();else sfComs('pr1',false,document.querySelector('#sf-p-pr1'))});await p.waitForTimeout(700);
const c1=await p.evaluate(()=>{const L=[...document.querySelectorAll('#sf-com-pr1 .cm-cf')];return {n:L.length,chips:[...document.querySelectorAll('#sf-com-pr1 .cmv-chip')].map(b=>b.innerText.replace(/\s+/g,' ').trim()),
  rep:document.querySelectorAll('#sf-com-pr1 .cm-c.rep .cmv-chip').length}});
ok(c1.chips.length===2&&c1.chips.some(t=>/^3 Trade n°3 · Long · 10:10$/.test(t))&&c1.chips.some(t=>/^5 Trade n°5 · Short · 10:48$/.test(t))&&c1.rep===0,'la liste des commentaires : « Trade n°3 · Long · 10:10 », « Trade n°5 · Short · 10:48 » (pas sur une réponse)');
await p.click('#sf-com-pr1 .cm-c:not(.rep) .cmv-chip >> text=Trade n°3');
await p.waitForFunction(()=>document.querySelector('#cm-gv.on .cmv')&&CMV.k===3,null,{timeout:8000}).catch(()=>{});
await p.waitForTimeout(300);
const c2=await p.evaluate(()=>({k:CMV.k,lit:!!document.querySelector('#cm-gv .cmv-cf.cmv-lit'),m:document.querySelector('#cm-gv .cmv-m[data-k="3"]').getAttribute('aria-pressed'),h:location.hash}));
ok(c2.k===3&&c2.lit&&c2.m==='true','un clic sur la pastille : la revue s’ouvre sur le trade n°3, son repère allumé, l’annotation éclairée');

// ═══ 8. Retirer son annotation ═══
await p.click('#cm-gv .cmv-coms .cm-c-sup');await p.waitForTimeout(300);
await p.evaluate(()=>{const b=[...document.querySelectorAll('.jda-ov button,.jda button')].find(b=>/Supprimer/.test(b.innerText)&&b.offsetParent);if(b)b.click()});
await p.waitForTimeout(700);
const d1=await p.evaluate(()=>({db:Object.keys(__db).filter(k=>/^posts\/pr1\/comments\//.test(k)&&__db[k].uid==='moi'&&__db[k].tr===3).length,nc:__db['posts/pr1'].nCom,
  badge:document.querySelector('#cm-gv .cmv-m[data-k="3"] .cmv-m-n').hidden,pan:document.querySelector('#cm-gv .cmv-coms').innerText,on:!!document.querySelector('#cm-gv.on')}));
ok(d1.db===0&&d1.nc===2&&d1.badge&&/Aucune annotation sur ce trade/.test(d1.pan)&&d1.on,'retirer (la fenêtre maison) : le document part, sa pastille aussi, la revue reste ouverte');

// ═══ 9. La règle refuse « tr » : l'enveloppe ; la version d'avant la lit comme un commentaire ═══
await p.evaluate(()=>{const F=window.fbFns;window.__add=F.addDoc;
  F.addDoc=async(c,v)=>{if(/\/comments$/.test(c.path)&&Object.keys(v).some(k=>!['uid','pseudo','texte','cree','men'].includes(k))){const e=new Error('denied');e.code='permission-denied';throw e}return window.__add(c,v)}});
await p.click('#cm-gv .cmv-m[data-k="2"]');await p.waitForTimeout(200);
await p.keyboard.type('Sortie un peu tôt ici');await p.keyboard.press('Enter');await p.waitForTimeout(700);
const e1=await p.evaluate(()=>{const k=Object.keys(__db).find(k=>/^posts\/pr1\/comments\//.test(k)&&/Sortie un peu tôt/.test(__db[k].texte||''));const d=__db[k];
  const avant=cmvComLireAvant(Object.assign({id:'x'},d)), champ=cmvComLireAvant({id:'y',uid:'u2',pseudo:'Eyniss',texte:'Belle sortie',cree:1,tr:5});
  return {t:d.texte,tr:d.tr,lu:cmComLire(Object.assign({id:'x'},d)).tr,av:avant.texte,avTr:avant.tr,ch:champ.texte,badge:document.querySelector('#cm-gv .cmv-m[data-k="2"] .cmv-m-n').textContent}});
ok(e1.tr===undefined&&/Sortie un peu tôt ici⁣JDS:\{"tr":2\}$|Sortie un peu tôt ici.+\{"tr":2\}$/.test(e1.t)&&e1.lu===2&&e1.badge==='1','la règle refuse « tr » : le trade part dans l’enveloppe du texte ('+JSON.stringify(e1.t.slice(-12))+'), relu sur le trade n°2');
ok(e1.av==='Sortie un peu tôt ici'&&e1.avTr===undefined&&e1.ch==='Belle sortie','la version d’avant (cmComLire de fil.js) la lit comme un commentaire : « '+e1.av+' », ni enveloppe ni trade');
await p.evaluate(()=>{window.fbFns.addDoc=window.__add});

// ═══ 10. Le Tab reste dans la revue, le champ compris ═══
await p.focus('#cmv-in');
let dehors=0,champ=false;
for(let i=0;i<45;i++){await p.keyboard.press('Tab');const r=await p.evaluate(()=>({d:!document.activeElement.closest('#cm-gv'),c:document.activeElement.id==='cmv-in'}));if(r.d)dehors++;if(r.c)champ=true}
ok(dehors===0&&champ,'Tab tourne dans la revue (jamais derrière), le champ compris');
await p.keyboard.press('Escape');await p.waitForTimeout(600);

// ═══ 11. Demander une revue après avoir publié (le vote de l'auteur) ═══
await p.evaluate(()=>{cmvFiltre('tout')});await p.waitForTimeout(400);
await p.evaluate(()=>document.querySelector('#sf-p-pr2').scrollIntoView({block:'center'}));
await p.click('#sf-p-pr2 .cm-menu-b');await p.waitForTimeout(200);
const m1=await p.evaluate(()=>(document.querySelector('#sf-p-pr2 [data-cmv-dem]')||{}).innerText);
ok(/Demander une revue/.test(m1||''),'le menu ⋯ de ma séance : « '+m1+' »');
await p.click('#sf-p-pr2 [data-cmv-dem]');await p.waitForTimeout(500);
const m2=await p.evaluate(()=>({v:__db['posts/pr2'].votes.moi,rv:!!document.querySelector('#sf-p-pr2 .cmv-rv'),n:(document.querySelector('.cmv-f button:nth-child(2)')||{}).innerText}));
ok(m2.v&&m2.v.rv===1&&m2.rv,'« Demander une revue » : votes.moi.rv = 1, « Revue demandée » sur la séance');
await p.click('#sf-p-pr2 .cm-respect');await p.waitForTimeout(400);
ok(await p.evaluate(()=>{const v=__db['posts/pr2'].votes.moi;return v.l===true&&v.rv===1}),'liker sa séance garde la demande (cmVoteObj enveloppé)');
await p.evaluate(()=>{renderCommu()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>/2/.test(document.querySelector('.cmv-f button:nth-child(2)').innerText)),'« Revue demandée 2 » dans la section Séances');
await p.click('#sf-p-pr2 .cmv-voir');await p.waitForTimeout(900);
const m3=await p.evaluate(()=>({sw:!!document.querySelector('#cmv-dem'),c:document.querySelector('#cmv-dem')&&document.querySelector('#cmv-dem').checked,t:document.querySelector('#cm-gv .cmv-tete').innerText}));
ok(m3.sw&&m3.c&&/Tu as demandé une revue/.test(m3.t),'dans ma revue : l’interrupteur « Revue demandée », allumé');
await p.click('#cm-gv .cmv-tete .cm-sw');await p.waitForTimeout(500);
ok(await p.evaluate(()=>__db['posts/pr2'].votes.moi.rv===0&&__db['posts/pr2'].votes.moi.l===true&&!document.querySelector('#cmv-dem').checked&&document.activeElement.id==='cmv-dem'),'l’éteindre : votes.moi.rv = 0 (le like reste), le focus reste sur l’interrupteur');
await p.keyboard.press('Escape');await p.waitForTimeout(400);

// ═══ 12. Demander une revue en publiant ═══
await p.evaluate(()=>{soc.onglet='fil';sf.sec='tout';sfComposer(true)});await p.waitForTimeout(900);
const cp=await p.evaluate(()=>({sw:!!document.querySelector('#cmv-compo'),t:(document.querySelector('.cmv-sw')||{}).innerText}));
ok(cp.sw&&/Demander une revue/.test(cp.t),'le compositeur, une séance jointe avec son graphique : l’interrupteur « Demander une revue »');
await p.click('.cm-compo .cmv-sw');await p.waitForTimeout(150);
await p.evaluate(()=>{document.getElementById('sf-ta').value='Ma séance, revue bienvenue';});
await p.evaluate(()=>sfPublier());await p.waitForTimeout(1200);
const pb=await p.evaluate(()=>{const k=Object.keys(__db).find(k=>/^posts\/x/.test(k)&&/revue bienvenue/.test(__db[k].texte||''));return k?{rv:__db[k].rv,g:!!__db[k].g,compo:CMV.compo}:null});
ok(pb&&pb.rv===1&&pb.g&&pb.compo===false,'publiée avec « Revue demandée » : rv = 1 sur la publication, l’interrupteur revient éteint');

// ═══ 13. La notification de l'auteur : le trade nommé ═══
const nt=await p.evaluate(async()=>{
  delete getUserData().notifs; await notifRafraichir();          // la photo de l'existant
  const N0=getUserData().notifs; if(!N0||!N0.init)return {err:'pas de photo'};
  __db['posts/pr2/comments/b1']={uid:'u4',pseudo:'LeaScalp',texte:'Ton stop était trop serré ici',cree:Date.now(),tr:2};
  __db['posts/pr2'].nCom=(__db['posts/pr2'].nCom||0)+1;
  await notifRafraichir();
  const x=getUserData().notifs.liste.find(x=>x.t==='com'&&x.pid==='pr2'); if(!x)return {err:'aucune notification'};
  const C=ntfContenu(x); return {tr:x.tr,b:C.b.replace(/<[^>]+>/g,''),a:C.a};
});
ok(!nt.err&&JSON.stringify(nt.tr)==='[2]'&&/^Une nouvelle annotation sur le trade n°2 de « .+ »\.$/.test(nt.b)&&nt.a[0]==='revue','la cloche de l’auteur : « '+(nt.b||nt.err)+' »');
await p.evaluate(()=>notifAller('revue','pr2','2'));
await p.waitForFunction(()=>document.querySelector('#cm-gv.on .cmv')&&CMV.k===2,null,{timeout:8000}).catch(()=>{});
ok(await p.evaluate(()=>CMV.pid==='pr2'&&CMV.k===2&&/Ton stop était trop serré/.test(document.querySelector('#cm-gv .cmv-coms').innerText)),'un clic sur la notification ouvre la revue sur le trade n°2 et son annotation');

// ═══ 14. L'adresse : le retour du navigateur ferme la revue ═══
await p.waitForTimeout(400);
const ad0=await p.evaluate(()=>location.hash);
await p.evaluate(()=>history.back());await p.waitForTimeout(900);
const ad1=await p.evaluate(()=>({on:!!document.querySelector('#cm-gv.on'),h:location.hash}));
ok(ad0==='#communaute/revue/pr2'&&!ad1.on,'le retour du navigateur ferme la revue ('+ad0+' → '+ad1.h+')');
await p.evaluate(()=>history.forward());await p.waitForTimeout(1500);
ok(await p.evaluate(()=>!!document.querySelector('#cm-gv.on .cmv')&&CMV.pid==='pr2'),'l’avance la rouvre');

// ═══ 15. Au doigt, le téléphone ═══
const td=await p.evaluate(()=>{document.activeElement.blur&&document.activeElement.blur();cmvChoisir(1,{src:'mk',ev:{pointerType:'touch'}});return {k:CMV.k,f:document.activeElement&&document.activeElement.id}});
ok(td.k===1&&td.f!=='cmv-in','toucher un trade le choisit sans faire monter le clavier');
const tailles=tel?[[W,H],[360,740]]:[[W,H]];
for(const [w,h] of tailles){
  await p.setViewportSize({width:w,height:h});await p.waitForTimeout(600);
  const ov=await p.evaluate(()=>{const c=document.querySelector('#cm-gv .cm-gv-c'), r=[];
    c.querySelectorAll('*').forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&(b.right>innerWidth+1||b.left<-1)&&!e.closest('.sg-c')&&!e.closest('.cmv-mk')&&!e.closest('.cmv-lb')&&getComputedStyle(e).position!=='sticky')r.push(e.className||e.tagName)});
    const cibles=[...c.querySelectorAll('.cmv-li,.cmv-sh .cm-rond,.cmv-ajout .cm-ajout-ok')].filter(e=>e.offsetParent).map(e=>{const b=e.getBoundingClientRect();return Math.min(b.height,b.width)});
    return {r:r.slice(0,5),sw:c.scrollWidth-c.clientWidth,pg:document.documentElement.scrollWidth-innerWidth,min:Math.min(...cibles)}});
  ok(!ov.r.length&&ov.sw<=1&&ov.pg<=1,'à '+w+' px : rien ne déborde de la revue ('+(ov.r.join(', ')||'0')+')');
  if(w<760)ok(ov.min>=40,'à '+w+' px : des cibles de 40 px au moins au doigt ('+ov.min+')');
  await shot('tel_'+w);
}
await p.setViewportSize({width:W,height:H});await p.waitForTimeout(300);
await p.keyboard.press('Escape');await p.waitForTimeout(400);

ok(natives===0,'rien de natif ('+natives+')');
ok(await p.evaluate(()=>!document.querySelector('#view-commu [title],#cm-gv [title]')),'aucune bulle title');
console.log(errs.length?errs.slice(0,8).join('\n'):'NO ERRORS');
if(errs.length)process.exitCode=1;
await fin();
