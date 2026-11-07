// Les notifications des traders que je suis (7 novembre 2026 : « notifier à chaque fois qu'une personne qu'on suit a posté /
// commenté ou liké un de nos posts ; dès que la personne qu'on suit a posté sa séance et qu'elle est disponible dans Comparer
// les séances »), sur le Firestore simulé de sfmock.mjs : une publication neuve d'un trader suivi (jamais une salle, jamais un
// profil privé qui ne m'a pas accepté, ni celles d'un trader que je viens de suivre, ni rien au premier relevé) ; qui a commenté
// ma publication, et le début de son commentaire ; le like nommé ; sa séance arrivée dans « Comparer les séances » (son partage
// lu une fois, seulement quand sa journée publiée change ; jamais sans trades avec leurs prix, ni s'il est sorti de Comparer) ; le
// clic qui ouvre Comparer ce jour-là ; l'Activité de la Communauté et « Pour toi » de l'accueil.
//   node notifsuivis.mjs [largeur hauteur]
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
let natives=0;
const {p,errs,fin}=await ouvrir(8650+(W===1440?0:1),W,H,false);
p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p); await communaute(p,{});
await p.evaluate(()=>{
  const db=window.__db, now=Date.now(), auj=todayISO();
  db['public/moi']={pseudo:'TomJedusor',visible:true};
  db['public/u5']={prive:true,autorises:[]};            // Marco.ES : un profil privé qui ne m'a pas accepté
  db['posts/pm']={uid:'moi',pseudo:'TomJedusor',texte:'Ma séance du matin',cree:now-10*60e3,votes:{},nCom:0};
  getUserData().social.suivis=['u2','u3','u5'];
  // (les profils simulés ont déjà une journée publiée aujourd'hui et hier : elles seraient dans la photo)
  ['u2','u3','u4'].forEach(u=>{const st=db['public/'+u].stats;if(st&&st.jours)ntfJoursCmp().forEach(i=>{delete st.jours[i]})});
  const F=window.fbFns, g=F.getDocs, gd=F.getDoc;
  window.__lus=[];
  F.getDocs=async function(q){const s=await g.apply(this,arguments);s.metadata={fromCache:false,hasPendingWrites:false};return s};
  F.getDoc=async function(r){window.__lus.push(r.path);return gd.apply(this,arguments)};
  delete getUserData().notifs;
  document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove());
});
const relever=()=>p.evaluate(async()=>{await new Promise(r=>{const t=setInterval(()=>{if(!notif.charge){clearInterval(t);r()}},50)});await notifRafraichir()});
const liste=()=>p.evaluate(()=>getUserData().notifs.liste.map(x=>({t:x.t,uid:x.uid,pid:x.pid,iso:x.iso,uids:x.uids,id:x.id,n:x.n,txt:ntfContenu(x).b.replace(/<[^>]+>/g,''),titre:ntfContenu(x).t})));
// ── 1. Le premier relevé : la photo, rien ne s'annonce ──
await p.waitForFunction(()=>{const N=getUserData().notifs;return !!(N&&N.init)},null,{timeout:15000}).catch(()=>{});
await relever();
const L0=await liste();
ok(!L0.some(x=>x.t==='sp'||x.t==='cmp'),'le premier relevé est une photo : aucune publication ni séance des traders suivis annoncée ('+L0.map(x=>x.t).join(',')+')');
ok(await p.evaluate(()=>{const N=getUserData().notifs;return Array.isArray(N.spv)&&Array.isArray(N.sps)&&N.sps.join()==='u2,u3,u5'&&typeof N.cmp==='object'}),'la photo retient mes abonnements et leurs publications déjà là');
// ── 2. Une publication neuve d'un trader suivi ──
await p.evaluate(()=>{const db=__db,now=Date.now();
  db['posts/s1']={uid:'u2',pseudo:'Eyniss',texte:'Belle ouverture sur le NQ, deux trades au retest',cree:now,votes:{},nCom:0,cat:'seance'};
  db['posts/s2']={uid:'u4',pseudo:'LeaScalp',texte:'Je ne suis pas suivie',cree:now,votes:{},nCom:0};
  db['posts/s3']={uid:'u5',pseudo:'Marco.ES',texte:'Réservé à mes abonnés',cree:now,votes:{},nCom:0};
  db['posts/salle-cpi']={uid:'u2',pseudo:'Eyniss',texte:'La salle du CPI',cree:now,salle:true,votes:{},nCom:0};
  db['posts/s0']={uid:'u3',pseudo:'SniperNQ',texte:'Une vieille publication',cree:now-3*864e5,votes:{},nCom:0}});
await relever();
let L=await liste();
const sp=L.filter(x=>x.t==='sp');
ok(sp.length===1&&sp[0].pid==='s1'&&/^Eyniss a publié sa séance : « Belle ouverture/.test(sp[0].txt)&&sp[0].titre==='Nouvelle publication','une publication neuve d’Eyniss (suivie) s’annonce : « '+(sp[0]&&sp[0].txt)+' »');
ok(!L.some(x=>x.t==='sp'&&/s2|s3|salle|s0/.test(x.pid)),'ni un trader que je ne suis pas, ni un profil privé qui ne m’a pas accepté, ni une salle, ni une publication de plus de deux jours');
ok(await p.evaluate(()=>{const x=getUserData().notifs.liste.find(x=>x.t==='sp');return /<img|jd-av/.test(ntfIcone(x))&&ntfIcone(x).includes('per')}),'sa carte porte la photo du trader (ou ses initiales), le petit taureau en badge');
await relever();
ok((await liste()).filter(x=>x.t==='sp').length===1,'relevée deux fois, elle ne s’annonce qu’une fois');
// ── 3. Qui commente ma publication, et ce qu'il dit ; le like nommé ──
await p.evaluate(()=>{__db['posts/pm/comments/k1']={uid:'u3',pseudo:'SniperNQ',texte:'Propre, tu entres sur le 1 min ?',cree:Date.now()};__db['posts/pm'].nCom=1;
  __db['posts/pm'].votes={u2:{l:true}}});
await relever();
L=await liste();
const co=L.find(x=>x.t==='com'&&x.pid==='pm'), li=L.find(x=>x.t==='respect'&&x.pid==='pm');
ok(co&&co.uids&&co.uids[0]==='u3'&&/^SniperNQ a commenté « Ma séance du matin » : « Propre, tu entres sur le 1 min \? »\.$/.test(co.txt),'un commentaire nomme son auteur et cite son début : « '+(co&&co.txt)+' »');
ok(await p.evaluate(()=>{const x=getUserData().notifs.liste.find(x=>x.t==='com');return ntfIcone(x).includes('per')}),'la carte du commentaire porte la photo de qui a commenté');
ok(li&&/^Eyniss a liké « Ma séance du matin »/.test(li.txt),'un like nomme qui a liké : « '+(li&&li.txt)+' »');
await p.evaluate(()=>{__db['posts/pm/comments/k2']={uid:'u2',pseudo:'Eyniss',texte:'Oui pareil',cree:Date.now()+1};__db['posts/pm/comments/k3']={uid:'u4',pseudo:'LeaScalp',texte:'Top',cree:Date.now()+2};__db['posts/pm'].nCom=3});
await relever();
const co2=(await liste()).find(x=>x.t==='com'&&x.n===2);
ok(co2&&/^LeaScalp et 1 autre ont commenté « Ma séance du matin »\.$/.test(co2.txt),'deux commentaires de deux traders : « '+(co2&&co2.txt)+' »');
// ── 4. Sa séance arrivée dans « Comparer les séances » ──
await p.evaluate(()=>{const db=__db,auj=todayISO();
  db['public/u2'].stats=Object.assign({},db['public/u2'].stats,{jours:Object.assign({},(db['public/u2'].stats||{}).jours,{[auj]:{pnl:400}})});
  db['partage/u2']={pseudo:'Eyniss',cmp:true,jours:{[auj]:['09:31:00|09:40:00|21400|21420|L|1|400|0|Apex 50K|MNQ|P|1','10:02:00|10:05:00|21410|21405|L|1|-100|0|Apex 50K|MNQ|P|1']}};
  // SniperNQ a publié sa journée mais est sorti de Comparer
  db['public/u3'].stats=Object.assign({},db['public/u3'].stats,{jours:Object.assign({},(db['public/u3'].stats||{}).jours,{[auj]:{pnl:150}})});
  db['partage/u3']={pseudo:'SniperNQ',cmp:false,jours:{[auj]:['09:31:00|09:40:00|21400|21420|L|1|150|0|Apex 50K|MNQ|P|1']}};
  window.__lus=[]});
await relever();
L=await liste();
const cm=L.filter(x=>x.t==='cmp');
ok(cm.length===1&&cm[0].uid==='u2'&&/^Eyniss a publié sa séance du jour \(2 trades\) : elle t’attend dans « Comparer les séances »\.$/.test(cm[0].txt)&&cm[0].titre==='Séance à comparer','sa séance du jour arrivée dans Comparer s’annonce : « '+(cm[0]&&cm[0].txt)+' »');
ok(!L.some(x=>x.t==='cmp'&&x.uid==='u3'),'un trader sorti de « Comparer » (réglage cmp) : rien');
const lus=await p.evaluate(()=>window.__lus.filter(x=>/^partage\//.test(x)));
ok(lus.sort().join()==='partage/u2,partage/u3','une lecture du partage seulement pour les journées qui ont changé ('+lus.join(', ')+')');
await p.evaluate(()=>{window.__lus=[]});
await relever();
ok((await liste()).filter(x=>x.t==='cmp').length===1&&!(await p.evaluate(()=>window.__lus.some(x=>/^partage\//.test(x)))),'au relevé suivant, rien ne change : ni annonce de plus, ni lecture du partage');
// Une journée sans trades avec leurs prix (sortie de Comparer, ou une séance saisie à la main) : rien.
await p.evaluate(()=>{const db=__db,hier=ntfJoursCmp()[1];
  db['public/u2'].stats.jours[hier]={pnl:-80};db['partage/u2'].jours[hier]=['||||||-80|0|Apex 50K|MNQ|P']});
await relever();
ok(!(await liste()).some(x=>x.t==='cmp'&&x.iso!==(L.find(y=>y.t==='cmp')||{}).iso),'une journée sans trades avec leurs prix ne s’annonce pas');
// Les trades de la journée changent encore : déjà annoncée, elle ne revient pas.
await p.evaluate(()=>{const db=__db,auj=todayISO();db['public/u2'].stats.jours[auj]={pnl:520};db['partage/u2'].jours[auj].push('11:00:00|11:04:00|21420|21426|L|1|120|0|Apex 50K|MNQ|P|1')});
await relever();
ok((await liste()).filter(x=>x.t==='cmp').length===1,'une journée déjà annoncée qui change encore ne s’annonce pas deux fois');
// ── 5. Un trader que je viens de suivre : ce qui était déjà là est la photo, la suite s'annonce ──
await p.evaluate(()=>{const db=__db,auj=todayISO();getUserData().social.suivis.push('u4');
  db['public/u4'].stats=Object.assign({},db['public/u4'].stats,{jours:{[auj]:{pnl:90}}});
  db['partage/u4']={pseudo:'LeaScalp',cmp:true,jours:{[auj]:['09:31:00|09:40:00|21400|21420|L|1|90|0|Apex 50K|MNQ|P|1']}}});
await relever();
L=await liste();
ok(!L.some(x=>x.uid==='u4'&&(x.t==='sp'||x.t==='cmp')),'suivie à l’instant, LeaScalp : ni sa publication déjà là, ni sa séance déjà dans Comparer ne s’annoncent');
await p.evaluate(()=>{__db['posts/s5']={uid:'u4',pseudo:'LeaScalp',texte:'Payout reçu !',cree:Date.now(),votes:{},nCom:0,cat:'payout'}});
await relever();
const s5=(await liste()).find(x=>x.pid==='s5');
ok(s5&&s5.t==='sp'&&/^LeaScalp a publié un payout : « Payout reçu ! »\.$/.test(s5.txt),'sa publication suivante s’annonce : « '+(s5&&s5.txt)+' »');
// ── 6. Deux appareils : le même événement n'a qu'un identifiant ──
ok(await p.evaluate(()=>{const L=getUserData().notifs.liste;const a=L.find(x=>x.t==='cmp'),b=L.find(x=>x.t==='sp');
  return a.id==='cm-u2|'+todayISO()&&b.id==='sp-'+b.pid&&ntfSig(a)==='m|u2|'+todayISO()&&ntfSig(b)==='n|'+b.pid}),'leurs identifiants disent l’événement (deux appareils n’en gardent qu’une)');
// ── 7. L'Activité de la Communauté et « Pour toi » de l'accueil ──
const act=await p.evaluate(()=>{const L=getUserData().notifs.liste;const h=t=>{const x=L.find(y=>y.t===t);return x?cmxActItemHTML(x,0).replace(/<[^>]+>/g,' ').replace(/\s+/g,' '):''};
  return {sp:h('sp'),cmp:h('cmp'),com:h('com'),social:['sp','cmp'].every(t=>ntfSocial({t}))}});
ok(/Eyniss a publié sa séance|LeaScalp a publié un payout/.test(act.sp)&&/a publié sa séance du jour : elle t’attend dans « Comparer les séances »/.test(act.cmp)&&/(a|ont) commenté ta publication/.test(act.com)&&act.social,
  'l’Activité de la Communauté les montre aussi (« '+act.cmp.trim().slice(0,70)+'… »)');
const pt=await p.evaluate(()=>{const R=acmNouveautes();return R?acmNouvTxt(R):''});
ok(/publications? de traders suivis/.test(pt)&&/séances? à comparer/.test(pt),'« Pour toi » de l’accueil les compte : '+pt);
// ── 8. Un clic sur « Séance à comparer » : Comparer, ce jour-là, sa ligne dépliée ──
await p.evaluate(()=>{const x=getUserData().notifs.liste.find(x=>x.t==='cmp');notifAller('cmp',x.uid,x.iso)});
await p.waitForTimeout(900);
const go=await p.evaluate(()=>({v:currentView,o:soc.onglet,j:soc.jourCmp,ouv:!!(CC.ouv&&CC.ouv.u2),h:location.hash}));
ok(go.v==='commu'&&go.o==='comparer'&&go.j===await p.evaluate(()=>todayISO())&&go.ouv,'le clic ouvre « Comparer les séances » ce jour-là, sa ligne dépliée ('+go.h+')');
// ── 9. La bulle, le centre ──
await p.evaluate(()=>{switchView('home')});await p.waitForTimeout(300);
await p.evaluate(()=>{notifOuvrir()});await p.waitForTimeout(400);
const ce=await p.evaluate(()=>[...document.querySelectorAll('#hud-notif-pop .ntf-i')].map(e=>e.innerText.replace(/\s+/g,' ')).join(' | '));
ok(/Séance à comparer/.test(ce)&&/Nouvelle publication/.test(ce)&&/SniperNQ a commenté|a commenté/.test(ce),'le centre de la cloche les montre');
await p.screenshot({path:S+'shots/notifsuivis-'+W+'.png'});
ok(!natives,'aucune fenêtre native');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,2).join(' | '):''));
await fin();
