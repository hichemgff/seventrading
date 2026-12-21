// La Communauté, une autre sphère (outils/communaute/sphere.*, 7 novembre 2026). Vérifie, à chaque largeur :
//   · le profil en vitrine : la bannière en tête (celle du Pass portée, sinon la couverture), la photo qui la chevauche, le titre
//     du Pass, « Là maintenant » et les insignes sous le nom, le titre des records, la vitrine du Codex seulement si le Pass la
//     donne (psArtVitrineHTML), aucun montant hors d'une séance publiée (data-montant) ;
//   · « Partager le profil » : la feuille, le lien minotortrading.com, Échap ; l'adresse #communaute/trader/<pseudo> (aller et
//     retour) ;
//   · le double toucher : le cœur qui éclot, le like écrit, le nombre qui défile puis redevient du texte ;
//   · la présence : la ligne « Là maintenant » (la salle, le Mode Trading, la Communauté ; un signe de vie trop vieux écarté), la
//     pastille sur les stories et l'en-tête d'une publication, la feuille et son interrupteur, le signe de vie écrit (o = 'f') que la
//     salle ne compte pas, effacé quand on le coupe ; un profil privé ne l'écrit jamais ;
//   · les écrans qui entrent dans le sens du geste (un profil, le retour, une rubrique à droite), le pouce de la barre du téléphone
//     qui suit la rubrique quand la barre se fait petite ;
//   · le Classement : la montée et la descente depuis la dernière visite (▲ ▼ « Nouveau »), dites au lecteur d'écran ;
//   · rien en mouvement réduit ; rien ne déborde, rien de natif, des cibles de 40 px au téléphone ; aucune erreur.
//   node sphere.mjs [largeur hauteur]   (1440 900, 390 844, 360 740)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {poserControles,controleur} from './cmcontrole.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,errs,fin}=await ouvrir(8640+(W%11),W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=n=>p.screenshot({path:S+'shots/sphere_'+n+'_'+W+'.png'});
const att=ms=>p.waitForTimeout(ms);
await empireGros(p);await communaute(p);
await p.evaluate(()=>{
  const db=__db, t=Date.now(), S0=psSaison().id;
  Object.assign(db['public/u3'],{bio:'Scalper NQ depuis 2021. Ouverture NY uniquement.',ville:'Lyon, France',tags:['Scalping','NQ'],couv:3,firmes:['Apex','Topstep']});
  db['public/u3'].pass={s:S0,n:31,g:7500,eq:{b:'b-pourpre',t:'t-scalpeur',in:['w3:2026-10-19','lg:or:S1']}};
  // la salle des traders et ses signes de vie : Eyniss dans la salle, QuantKid dans le Mode Trading, SniperNQ dans la Communauté,
  // Marco.ES parti depuis 5 min (trop vieux)
  db['posts/salle-des-traders']={uid:'u2',pseudo:'Eyniss',texte:'',img:false,votes:{u2:{s:t-20e3,p:'Eyniss',o:'c'},u6:{s:t-40e3,p:'QuantKid',o:'m'},
    u3:{s:t-5e3,p:'SniperNQ',o:'f'},u5:{s:t-300e3,p:'Marco.ES',o:'f'}},nCom:0,ouv:t-864e5,salle:{v:1,id:'salle-des-traders',perm:1,nom:'La salle des traders'}};
  switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu();
});
await att(2800);
await poserControles(p,'.cm-xp,#cm-pv.on,#cm-gv.on');
const controle=controleur(p,ok,mobile);
const montants=()=>p.evaluate(()=>{const h=document.getElementById('soc-host'),L=[];
  h.querySelectorAll('*').forEach(e=>{if(e.children.length)return;const t=e.textContent||'';if(/\$\s?\d|\d\s?\$|€/.test(t)&&!e.closest('[data-montant]'))L.push(t.trim().slice(0,30))});return L});

// 1. La présence dans le Fil.
let R=await p.evaluate(()=>{const la=document.getElementById('sph-la');
  const pips=[...document.querySelectorAll('#soc-host .cm-story .cm-ring.sph-on')].map(r=>r.closest('.cm-story').querySelector('b').textContent);
  const hd=[...document.querySelectorAll('#soc-host article.cm-post .cm-post-h.sph-on')].map(h=>h.querySelector('.cm-nom').textContent);
  return {la:la?la.textContent.replace(/\s+/g,' ').trim():'',lab:la?la.getAttribute('aria-label'):'',pips,hd,salle:(sdtPresents()||[]).map(x=>x.uid).sort().join(',')}});
ok(/^3 traders là maintenant/.test(R.la)&&/dans la salle/.test(R.la),'le Fil : « '+R.la+' » (le signe de vie de 5 min écarté)');
ok(/voir qui/.test(R.lab),'la ligne est un bouton nommé pour un lecteur d’écran');
ok(R.pips.includes('Eyniss')&&R.pips.includes('QuantKid')&&!R.pips.includes('Marco.ES'),'la pastille « là maintenant » sur les stories : '+R.pips.join(', '));
ok(R.hd.includes('SniperNQ'),'la pastille sur l’en-tête de sa publication : '+R.hd.join(', '));
ok(R.salle==='u2,u6','la salle ne compte que ses connectés (pas ceux qui parcourent la Communauté) : '+R.salle);
await shot('fil');
await controle('le Fil');
// la feuille « Là maintenant »
await p.click('#sph-la');await att(500);
R=await p.evaluate(()=>{const b=document.getElementById('sph-la-b');return {t:b?b.innerText.replace(/\s+/g,' '):'',dlg:!!document.querySelector('#sf-prof .cm-sheet[role=dialog]'),sw:!!document.getElementById('sph-pres-on')}});
ok(R.dlg&&/Eyniss Dans la salle des traders/.test(R.t)&&/QuantKid Dans le Mode Trading/.test(R.t)&&/SniperNQ Dans la Communauté/.test(R.t)&&!/Marco/.test(R.t),'la feuille : qui est là et où');
ok(R.sw,'la feuille : l’interrupteur « Montrer quand je suis là »');
await shot('la');
await p.keyboard.press('Escape');await att(400);
ok(await p.evaluate(()=>document.activeElement&&document.activeElement.id==='sph-la'),'Échap ferme la feuille et rend le focus à la ligne');
// le signe de vie : écrit avec o = 'f' (la Communauté), effacé quand on coupe sa présence
R=await p.evaluate(async()=>{SPH.pres.t=0;sphPresBattre();await new Promise(r=>setTimeout(r,300));const v=(__db['posts/salle-des-traders'].votes||{}).moi;
  await sphPresChoisir(false);await new Promise(r=>setTimeout(r,300));const v2=(__db['posts/salle-des-traders'].votes||{}).moi;
  const off=getUserData().social.presence;SPH.pres.t=0;sphPresBattre();await new Promise(r=>setTimeout(r,300));const v3=(__db['posts/salle-des-traders'].votes||{}).moi;
  await sphPresChoisir(true);
  return {v,v2:v2===undefined,off,v3:v3===undefined}});
ok(R.v&&R.v.o==='f'&&R.v.p,'le signe de vie de la Communauté : votes.moi = {s, p, o:\'f\'}');
ok(R.v2&&R.off===false&&R.v3,'« Montrer quand je suis là » coupé : le signe de vie s’efface et ne revient pas');
R=await p.evaluate(async()=>{const d=getUserData();d.social.prive=true;delete __db['posts/salle-des-traders'].votes.moi;SPH.pres.t=0;SPH.pres.o='';sphPresBattre();
  await new Promise(r=>setTimeout(r,300));const v=(__db['posts/salle-des-traders'].votes||{}).moi;d.social.prive=false;return v===undefined});
ok(R,'un profil privé n’écrit jamais sa présence');

// 2. Le double toucher : le cœur qui éclot, le like, le nombre qui défile.
const pid=await p.evaluate(()=>{const a=[...document.querySelectorAll('#soc-host article.cm-post')].find(a=>a.querySelector('.cm-media')&&!a.querySelector('.cm-respect.on'));return a?a.dataset.pid:''});
const av=await p.evaluate(pid=>document.querySelector('#sf-p-'+pid+' .cm-respect>span').textContent,pid);
await p.evaluate(pid=>document.querySelector('#sf-p-'+pid+' .cm-media').scrollIntoView({block:'center'}),pid);await att(300);
await p.dblclick('#sf-p-'+pid+' .cm-media');
await att(120);
R=await p.evaluate(pid=>{const s=document.querySelector('#sf-p-'+pid+' .cm-respect>span'),e=document.querySelector('#sf-p-'+pid+' .cm-eclat svg');
  return {eclat:!!e,anim:e?getComputedStyle(e).animationName:'',rl:s.classList.contains('sph-rl'),txt:s.innerText,vote:!!((__db['posts/'+pid].votes||{}).moi||{}).l}},pid);
ok(R.eclat&&R.anim==='sph-eclot','le double toucher : le cœur éclot ('+R.anim+')');
ok(R.vote,'le double toucher : le like est écrit');
ok(R.rl&&String(+av+1)===R.txt.trim(),'le nombre de likes défile ('+av+' → '+R.txt.trim()+') et ne se lit qu’une fois');
await att(900);
R=await p.evaluate(pid=>{const s=document.querySelector('#sf-p-'+pid+' .cm-respect>span');return {rl:s.classList.contains('sph-rl'),h:s.innerHTML,e:!!document.querySelector('#sf-p-'+pid+' .cm-eclat')}},pid);
ok(!R.rl&&/^\d+$/.test(R.h)&&!R.e,'puis le nombre redevient du texte et le cœur s’en va');

// 3. Le profil en vitrine (les adresses démarrent comme après la connexion : adrDemarrer).
await p.evaluate(()=>{if(typeof adrDemarrer==='function')adrDemarrer();sfProfil('u3')});await att(160);
R=await p.evaluate(()=>({cls:document.getElementById('soc-host').className}));
ok(/sph-in-av/.test(R.cls),'ouvrir un profil : il entre par la droite ('+R.cls+')');
await att(1800);
R=await p.evaluate(()=>{const pf=document.querySelector('#soc-host .cm-pf.sph-pf'),h=pf&&pf.querySelector('.cm-ig-h'),b=pf&&pf.querySelector('.sph-ban'),a=pf&&pf.querySelector('.cm-ig-av');
  const rb=b&&b.getBoundingClientRect(),ra=a&&a.getBoundingClientRect(), sous=pf&&pf.querySelector('.sph-sous');
  return {pf:!!pf,banCls:b?b.className:'',secCls:h?h.className:'',chev:rb&&ra?Math.round(rb.bottom-ra.top):0,aH:ra?Math.round(ra.height):0,
    titre:sous&&sous.querySelector('.ps-titre')?sous.querySelector('.ps-titre').textContent:'',la:sous&&sous.querySelector('.sph-la-pf')?sous.querySelector('.sph-la-pf').textContent:'',
    ins:sous?sous.querySelectorAll('.sph-ins .ps-tc-ins').length:0,rec:(pf.querySelector('.sph-hl-t')||{}).textContent||'',vit:!!pf.querySelector('.sph-vit'),
    hash:location.hash,titreOnglet:document.title}});
ok(R.pf&&/ps-ban ps-b-pourpre/.test(R.banCls)&&!/ps-ban/.test(R.secCls),'la bannière du Pass en tête, l’en-tête reste du verre ('+R.banCls+')');
ok(R.chev>R.aH*.3&&R.chev<R.aH*.7,'la photo chevauche la bannière ('+R.chev+' px sur '+R.aH+')');
// La version large de la bannière (9 novembre 2026) : dans la bande du profil, l'image faite pour elle (6:1, <œuvre>-l), posée sur sa
// hauteur, la zone du sujet entière dans la bande et à droite de la photo quand la place le permet ; ailleurs, la version d'avant.
const RL=await p.evaluate(async()=>{
  const b=document.querySelector('#soc-host .cm-pf.sph-pf .sph-ban'), cs=getComputedStyle(b);
  const urls=[...cs.backgroundImage.matchAll(/url\("?([^")]+)"?\)/g)].map(m=>m[1]);
  const charge=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth+'x'+i.naturalHeight);i.onerror=()=>r('');i.src=u});
  const tailles=[];for(const u of urls)tailles.push(await charge(u));
  // la carte de trader (son œuvre en haut) : la version d'avant
  const h=document.createElement('div');h.style.cssText='position:fixed;left:-2000px;top:0;width:360px';h.innerHTML=psCarteDe('u3');document.body.appendChild(h);
  const art=h.querySelector('.ps-tc-art'), abg=art?getComputedStyle(art).backgroundImage:'';h.remove();
  // qui lit la variable de la version large : la bande du profil seulement (le texte des feuilles : Chrome ne sérialise pas un
  // raccourci fait d'une variable quand une de ses parties est redite après lui)
  const lecteurs=[];document.querySelectorAll('style').forEach(st=>{const t=st.textContent;let i=-1;
    while((i=t.indexOf('var(--ps-bg-w',i+1))>=0){const b=t.lastIndexOf('{',i), c=t.lastIndexOf('*/',b);lecteurs.push(t.slice(Math.max(t.lastIndexOf('}',i)+1,c<0?0:c+2),b).trim())}});
  // la zone du sujet : où la page la pose (la même règle que sphere.css)
  const B=b.getBoundingClientRect(), H=B.height, z=+cs.getPropertyValue('--ps-bz'), avd=parseFloat(cs.getPropertyValue('--sph-av-d')), a=document.querySelector('#soc-host .cm-pf.sph-pf .cm-ig-av').getBoundingClientRect();
  const Wi=6*H, zw=z*Wi, off=Math.max(.5*(B.width-Wi),Math.min(avd-(Wi-zw)/2,(B.width-Wi)+(Wi-zw)/2-8)), zl=off+(Wi-zw)/2;
  return {cls:b.className,urls,tailles,size:cs.backgroundSize,abg,lecteurs,zl:Math.round(zl),zr:Math.round(zl+zw),bw:Math.round(B.width),avR:Math.round(a.right-B.left),place:B.width-8-(a.right-B.left)>=zw}});
ok(/sph-ban-l/.test(RL.cls)&&RL.urls.length>0&&RL.urls.every(u=>/cos-b-pourpre-l(-p)?\.webp/.test(u))&&RL.tailles.every(t=>/^(2640x440|1320x220)$/.test(t))&&/^auto 100%/.test(RL.size),'la bande prend la version large de sa bannière (6:1 : '+RL.tailles.join(', ')+', posée sur sa hauteur)');
ok(/cos-b-pourpre(-p)?\.webp/.test(RL.abg)&&!/-l(-p)?\.webp/.test(RL.abg),'ailleurs, la version d’avant : la carte de trader garde son œuvre 16:9');
ok(RL.lecteurs.length>0&&RL.lecteurs.every(s=>/\.sph-ban-l/.test(s)),'seule la bande du profil lit la version large ('+RL.lecteurs.join(' | ')+')');
ok(RL.zl>=0&&RL.zr<=RL.bw&&(!RL.place||RL.zl>=RL.avR),'la zone du sujet entière dans la bande ('+RL.zl+' → '+RL.zr+' px sur '+RL.bw+'), hors de la photo quand la place le permet (photo jusqu’à '+RL.avR+' px)');
ok(R.titre==='Scalpeur d’Éos'&&/^Là maintenant/.test(R.la)&&R.ins===2,'sous le nom : le titre, « '+R.la+' », '+R.ins+' insignes');
ok(R.rec==='Ses records'&&!R.vit,'les records titrés ; pas de vitrine du Codex sans le Pass qui la donne');
ok(R.hash==='#communaute/trader/SniperNQ'&&/SniperNQ/.test(R.titreOnglet),'l’adresse du profil : '+R.hash+' (« '+R.titreOnglet+' »)');
const m=await montants();ok(!m.length,'aucun montant sur le profil hors d’une séance publiée'+(m.length?' — '+m.join(' | '):''));
await shot('profil');
await controle('le profil en vitrine');
// la vitrine du Codex, quand le Pass la donne
R=await p.evaluate(()=>{window.psArtVitrineHTML=function(uid){return '<div class="test-vit" data-u="'+uid+'">Cartes</div>'};renderCommu();
  const v=document.querySelector('#soc-host .sph-vit');const r={v:!!v,u:v&&v.querySelector('.test-vit')?v.querySelector('.test-vit').dataset.u:'',ap:!!(v&&v.nextElementSibling&&v.nextElementSibling.classList.contains('sph-hl-t'))};
  window.psArtVitrineHTML=function(){return ''};renderCommu();r.vide=!document.querySelector('#soc-host .sph-vit');
  window.psArtVitrineHTML=function(){throw new Error('x')};renderCommu();r.err=!!document.querySelector('#soc-host .sph-pf')&&!document.querySelector('#soc-host .sph-vit');
  delete window.psArtVitrineHTML;renderCommu();return r});
ok(R.v&&R.u==='u3'&&R.ap,'la vitrine du Codex (psArtVitrineHTML(uid)) avant les records');
ok(R.vide&&R.err,'une vitrine vide ou en erreur : rien, le profil reste');
// les trois nombres défilent depuis zéro la première fois
R=await p.evaluate(()=>{delete SPH.vus['pf:u3'];renderCommu();return [...document.querySelectorAll('#soc-host .sph-pf .cm-ig-n b')].map(b=>b.innerText.trim()).join(',')});
ok(/^\d+,\d+,\d+$/.test(R),'les trois nombres se lisent tels quels pendant qu’ils défilent ('+R+')');
// « Partager le profil »
await p.evaluate(()=>{const b=document.querySelector('#soc-host .cm-pf-act [onclick^="spPartager"]');b.scrollIntoView({block:'center'});b.focus()});
await p.click('#soc-host .cm-pf-act [onclick^="spPartager"]');await att(500);
R=await p.evaluate(()=>{const b=document.getElementById('sph-pt-b');return {t:b?b.innerText.replace(/\s+/g,' '):'',carte:!!(b&&b.querySelector('.ps-tc')),dore:!!(b&&b.querySelector('.cm-btn.cm-dore'))}});
ok(/minotortrading\.com\/app\/communaute\/trader\/SniperNQ/.test(R.t)&&/Copier le lien/.test(R.t)&&R.dore,'Partager le profil : le lien minotortrading.com, « Copier le lien », « Partager »');
ok(R.carte&&!/\$\s?\d/.test(R.t),'Partager le profil : sa carte de trader, sans montant');
await shot('partager');
await controle('Partager le profil');
await p.keyboard.press('Escape');await att(400);
ok(await p.evaluate(()=>!document.querySelector('#sf-prof.on')),'Échap ferme la feuille');
// le retour : de la gauche
await p.evaluate(()=>sfProfilRetour());await att(120);
ok(await p.evaluate(()=>/sph-in-ar/.test(document.getElementById('soc-host').className)),'le retour entre par la gauche');
await att(700);
// l'adresse d'un profil, tapée : #communaute/trader/LeaScalp
await p.evaluate(()=>{location.hash='#communaute/trader/LeaScalp'});await att(1500);
ok(await p.evaluate(()=>soc.onglet==='profil'&&sf.profil==='u4'),'#communaute/trader/LeaScalp ouvre le profil de LeaScalp');
await p.evaluate(()=>{soc.onglet='fil';renderCommu()});await att(700);
await p.evaluate(()=>socOnglet('explorer'));await att(100);
ok(await p.evaluate(()=>/sph-in-d/.test(document.getElementById('soc-host').className)),'une rubrique à droite entre par la droite');
await att(1400);

// 4. Le Classement : depuis ta dernière visite.
R=await p.evaluate(async()=>{
  const k=sphClCle;soc.onglet='classement';renderCommu();await new Promise(r=>setTimeout(r,2200));
  const c=sphClCle(), rg=sphClRangs()||{}, us=Object.keys(rg);
  // une visite d'avant : le premier était dernier, un autre n'y était pas
  const av={};us.forEach((u,i)=>{av[u]=rg[u]});const prem=us.find(u=>rg[u]===1), autre=us.find(u=>rg[u]===2);
  if(prem)av[prem]=us.length+2;if(autre)delete av[autre];
  delete SPH.avant[c];localStorage.setItem('jd-sph-rangs',JSON.stringify({[c]:{t:Date.now()-864e5,r:av}}));
  renderCommu();await new Promise(r=>setTimeout(r,800));
  const chips=[...document.querySelectorAll('#soc-host .cc-cl-tab .sph-mv')].map(x=>x.className.replace('sph-mv ','')+':'+x.textContent);
  const lab=(document.querySelector('#soc-host .cc-cl-tab .cc-cl-l[data-uid="'+prem+'"]')||{getAttribute:()=>''}).getAttribute('aria-label')||'';
  const stocke=JSON.parse(localStorage.getItem('jd-sph-rangs'))[c];
  return {n:us.length,chips,lab,stocke:stocke&&stocke.r&&stocke.r[prem]===1}});
ok(R.n<2||R.chips.some(x=>/^monte:▲\d/.test(x))&&R.chips.some(x=>/^neuf:Nouveau/.test(x)),'le Classement : la montée et « Nouveau » depuis la dernière visite ('+R.chips.join(', ')+')');
ok(R.n<2||/monte de \d+ places? depuis ta dernière visite/.test(R.lab),'la montée dite au lecteur d’écran');
ok(R.n<2||R.stocke,'la place d’aujourd’hui gardée pour la prochaine visite');
ok(!(await p.evaluate(()=>[...document.querySelectorAll('#soc-host .sph-mv')].some(x=>{const c=getComputedStyle(x).color;return c==='rgb(48, 209, 88)'||c==='rgb(255, 69, 58)'}))),'une place n’est ni verte ni rouge');
await shot('classement');
await controle('le Classement');

// 5. La barre d'onglets du téléphone : le pouce suit quand la barre se fait petite.
if(mobile){
  await p.evaluate(()=>{soc.onglet='fil';renderCommu();scrollTo(0,0)});await att(800);
  for(const mini of [true,false]){
    await p.evaluate(m=>document.documentElement.classList.toggle('cmx-mini',m),mini);await att(900);
    R=await p.evaluate(()=>{const nav=document.getElementById('cm-tabs'),on=nav.querySelector('button.on'),pil=nav.querySelector('.cm-pil');
      const a=on.getBoundingClientRect(),b=pil.getBoundingClientRect();return {dx:Math.round(Math.abs(a.left-b.left)+Math.abs(a.width-b.width)),dy:Math.round(Math.abs(a.top-b.top)+Math.abs(a.height-b.height))}});
    ok(R.dx<=3&&R.dy<=3,'la barre '+(mini?'petite':'revenue')+' : le pouce reste sous la rubrique (écart '+R.dx+' / '+R.dy+' px)');
  }
  R=await p.evaluate(()=>[...document.querySelectorAll('#cm-tabs .cm-tab-c')].filter(s=>s.scrollWidth>s.clientWidth+1).map(s=>s.textContent));
  ok(!R.length,'les noms des rubriques tiennent dans la barre'+(R.length?' — '+R.join(', '):''));
}

// 6. Mouvement réduit : rien ne bouge.
R=await p.evaluate(async()=>{document.documentElement.classList.add('v2-calme');
  soc.onglet='fil';renderCommu();await new Promise(r=>setTimeout(r,200));sfProfil('u3');const c1=document.getElementById('soc-host').className;
  const b=document.querySelector('#soc-host .sph-pf .cm-ig-n b');sphRouler(b,'0',b.textContent);
  soc.onglet='fil';renderCommu();await new Promise(r=>setTimeout(r,300));
  const la=document.getElementById('sph-la');
  return {c1,rl:b.classList.contains('sph-rl'),la:la?getComputedStyle(la).animationName+'/'+getComputedStyle(la).transitionDuration:'∅'}});
ok(!/sph-in/.test(R.c1)&&!R.rl&&/^none\/0s/.test(R.la),'mouvement réduit : aucune entrée, aucun nombre qui défile, rien ne glisse ('+R.la+')');
await p.evaluate(()=>document.documentElement.classList.remove('v2-calme'));

ok(!natives,'aucune boîte native');
ok(!errs.length,'aucune erreur'+(errs.length?' — '+errs.slice(0,3).join(' | '):''));
await fin();
