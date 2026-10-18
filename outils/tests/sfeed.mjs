import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900), strict=process.argv[4]==='strict';
const {p,errs,fin}=await ouvrir(8790+(W%9),W,H,false);
await empireGros(p);
await communaute(p,{strict});
const log=(...a)=>console.log(...a);
await p.evaluate(()=>{switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu()});
await p.waitForTimeout(1600);
log('onglets :',await p.evaluate(()=>[...document.querySelectorAll('.cm-tabs button')].map(b=>b.innerText).join(' | ')));
log('stories :',await p.evaluate(()=>[...document.querySelectorAll('.cm-story b')].map(b=>b.innerText).join(', ')));
log('posts :',await p.evaluate(()=>document.querySelectorAll('.cm-post').length),'| séances :',await p.evaluate(()=>document.querySelectorAll('.cm-post .cm-act').length),
  '| image chargée :',await p.evaluate(()=>{const i=document.querySelector('.cm-media-img img');return !!(i&&i.src.startsWith('data:'))}));
log('rail :',await p.evaluate(()=>[...document.querySelectorAll('.cm-fil-rail .cm-pl-h b')].map(b=>b.innerText).join(' | ')));
log('profil bandeau caché :',await p.evaluate(()=>document.getElementById('soc-profil').innerHTML===''));
await p.waitForTimeout(1800);
await p.screenshot({path:S+'shots/sf_'+W+'_haut.png'});
// défiler pour voir les cartes de séance animées
await p.evaluate(()=>document.querySelectorAll('.cm-post')[0].scrollIntoView({block:'start'}));await p.waitForTimeout(2200);
await p.screenshot({path:S+'shots/sf_'+W+'_post.png'});
log('net compté :',await p.evaluate(()=>document.querySelector('.cm-post .cm-net').innerText));
// double-tap sur la séance de LeaScalp
const m=await p.$('#sf-p-p1 .cm-media');await m.scrollIntoViewIfNeeded();await p.waitForTimeout(300);const bb=await m.boundingBox();
await p.mouse.dblclick(bb.x+bb.width*.6,bb.y+bb.height*.45);await p.waitForTimeout(260);
await (await p.$('#sf-p-p1')).scrollIntoViewIfNeeded();
await p.screenshot({path:S+'shots/sf_'+W+'_coeur.png'});
await p.waitForTimeout(800);
log('respect enregistré :',await p.evaluate(()=>JSON.stringify(__db['posts/p1'].votes.moi)),'| compteur :',await p.evaluate(()=>document.querySelector('#sf-p-p1 .cm-respect span').innerText));
// commentaires
await p.click('#sf-p-p0 .cm-voir');await p.waitForTimeout(300);
await p.fill('#sf-ci-p0','Bien joué 👏 #NQ');await p.press('#sf-ci-p0','Enter');await p.waitForTimeout(400);
log('commentaires p0 :',await p.evaluate(()=>[...document.querySelectorAll('#sf-com-p0 .cm-c')].length),'| nCom :',await p.evaluate(()=>__db['posts/p0'].nCom));
// enregistrer + suivre
await p.click('#sf-p-p0 .cm-save');await p.waitForTimeout(300);
log('favoris :',await p.evaluate(()=>JSON.stringify(getUserData().social.favoris)));
// filtre hashtag
await p.evaluate(()=>sfTag('nq'));await p.waitForTimeout(300);
log('#nq :',await p.evaluate(()=>document.querySelectorAll('.cm-post').length));
await p.evaluate(()=>{sf.tag='';sf.filtre='suivis';renderCommu()});await p.waitForTimeout(300);
log('abonnements :',await p.evaluate(()=>[...document.querySelectorAll('.cm-post .cm-qui .cm-nom')].map(b=>b.innerText).join(',')));
await p.evaluate(()=>{sf.filtre='tous';renderCommu()});
// composer avec ma séance
await p.evaluate(()=>window.scrollTo(0,0));
await p.evaluate(()=>sfComposer(true));await p.waitForTimeout(1600);
await p.screenshot({path:S+'shots/sf_'+W+'_compo.png'});
await p.fill('#sf-ta','Belle matinée sur le #NQ, plan respecté.');
await p.click('.cm-compo .cm-publier');await p.waitForTimeout(1500);
log('publié :',await p.evaluate(()=>{const k=Object.keys(__db).filter(k=>/^posts\/x\d+$/.test(k));const d=__db[k[0]];return d?JSON.stringify({type:d.type||null,s:!!(d.s),dansTexte:String(d.texte).includes('⁣JDS:'),av:!!d.av}):'rien'}),
  '| premier du fil :',await p.evaluate(()=>{const a=document.querySelector('.cm-post');return a.querySelector('.cm-qui .cm-nom').innerText+' / séance='+!!a.querySelector('.cm-act,.cm-g')+' / net='+(a.querySelector('.cm-net')||{}).innerText}));
// La séance jointe part dans le post (pas dans le texte) et Firestore l'accepte : aucun tableau dans un tableau.
// (Règles strictes : la séance part dans le texte, et le post la montre quand même.)
const pubLire=()=>p.evaluate(()=>{const k=Object.keys(__db).filter(k=>/^posts\/x\d+$/.test(k)).sort((a,b)=>+a.slice(7)-+b.slice(7));const d=k.length?__db[k[k.length-1]]:null;
  const al=[...document.querySelectorAll('.jda-ov')].map(e=>e.innerText).join(' '),a=document.querySelector('.cm-post');
  const i=d?String(d.texte||'').indexOf('⁣JDS:'):-1,js=i>=0?JSON.parse(String(d.texte).slice(i+5)):null;
  // ce que lit l'ancienne version (la production d'avant) : la séance au premier niveau, le reste dans _v2
  const se=js;
  return {d:!!d,type:d&&d.type,tr:d&&d.s&&d.s.tr,texte:!!(se&&se.n>0),seance:!!(a&&a.querySelector('.cm-act,.cm-g')),refus:window.__refus||[],alerte:/Publication impossible/.test(al)}});
{const r=await pubLire();
 const okTr=Array.isArray(r.tr)&&r.tr.length>0&&r.tr.every(t=>t&&!Array.isArray(t)&&typeof t.h==='string'&&(t.s==='L'||t.s==='S')&&typeof t.n==='number');
 const ok=r.d&&r.seance&&!r.alerte&&(strict?r.texte:(r.type==='seance'&&okTr&&!r.refus.length));
 log((ok?'OK':'ÉCHEC')+' publier une séance'+(strict?' (règles strictes : dans le texte)':'')+' : type='+r.type+' · tr='+JSON.stringify(r.tr&&r.tr.slice(0,2))+' · dans le texte='+r.texte+' · refus='+r.refus.join(',')+' · alerte='+r.alerte);
 if(!ok)process.exitCode=1;}
// Le filet : si Firestore refusait encore une donnée de la séance (invalid-argument), elle partirait dans le texte, sans fenêtre d'erreur.
if(!strict){
  await p.evaluate(()=>{window.__sfPF=sfPourFirestore;sfPourFirestore=s=>s;window.__refus=[]});
  await p.evaluate(()=>sfComposer(true));await p.waitForTimeout(1200);
  await p.fill('#sf-ta','Deuxième séance, même plan.');
  await p.click('.cm-compo .cm-publier');await p.waitForTimeout(1500);
  const r=await pubLire();await p.evaluate(()=>{sfPourFirestore=window.__sfPF});
  const ok=r.d&&r.texte&&r.seance&&r.refus.length===1&&!r.alerte;
  log((ok?'OK':'ÉCHEC')+' une séance refusée par Firestore part dans le texte : refus='+r.refus.join(',')+' · dans le texte='+r.texte+' · séance montrée='+r.seance+' · alerte='+r.alerte);
  if(!ok)process.exitCode=1;
}
await p.waitForTimeout(1500);
await p.screenshot({path:S+'shots/sf_'+W+'_publie.png'});
// story
await p.evaluate(()=>window.scrollTo(0,0));
await p.evaluate(()=>sfStoryOuvrir(1));await p.waitForTimeout(1900);
await p.screenshot({path:S+'shots/sf_'+W+'_story.png'});
log('story :',await p.evaluate(()=>document.querySelector('.cm-sv-h b').innerText+' · barres='+document.querySelectorAll('.cm-sv-barres span').length+' · net='+document.querySelector('.cm-sv-net').innerText));
await p.keyboard.press('ArrowRight');await p.waitForTimeout(300);
log('story suivante :',await p.evaluate(()=>document.querySelector('.cm-sv-h b').innerText+' slide '+sfSt.s));
await p.keyboard.press('Escape');await p.waitForTimeout(300);
log('stories vues :',await p.evaluate(()=>Object.keys(sf.vus).length),'| fermée :',await p.evaluate(()=>!document.getElementById('sf-story').classList.contains('on')));
// profil
await p.evaluate(()=>sfProfil('u3'));await p.waitForTimeout(900);
await p.screenshot({path:S+'shots/sf_'+W+'_profil.png'});
await p.waitForTimeout(600);
{const r=await p.evaluate(()=>({nom:(document.querySelector('.cm-ig-l1 h2')||{}).innerText||'',tuiles:document.querySelectorAll('#cm-ig-c .cm-tuile').length,
  n:[...document.querySelectorAll('.cm-ig-n>*')].map(x=>x.innerText.replace(/\s+/g,' ')).join(' · '),rond:getComputedStyle(document.querySelector('.cm-ig-av .cm-ro')).borderRadius}));
 const ok=/SniperNQ/.test(r.nom)&&r.tuiles>=1&&/publication/.test(r.n)&&/abonné/.test(r.n)&&/abonnement/.test(r.n)&&r.rond==='50%';
 log((ok?'OK':'ÉCHEC')+' profil façon Instagram : '+r.nom+' · '+r.n+' · tuiles du mur='+r.tuiles+' · photo ronde='+r.rond);
 if(!ok)process.exitCode=1;}
await p.evaluate(()=>sfProfilRetour());
// les autres onglets intacts
await p.evaluate(()=>socOnglet('classement'));await p.waitForTimeout(500);
log('classement :',await p.evaluate(()=>document.querySelectorAll('#soc-host .cc-pod-c:not(.vide),#soc-host .cc-cl-l').length+' traders · critère='+(document.querySelector('#soc-host .cc-cl-tete h2')||{}).innerText+', bandeau profil='+(document.getElementById('soc-profil').innerHTML!=='')));
await p.evaluate(()=>socOnglet('comparer'));await p.waitForTimeout(600);
log('comparer :',await p.evaluate(()=>document.querySelectorAll('#soc-host .cc-tr').length+' traders'));
console.log(errs.join('\n')||'NO ERRORS');await fin();
