// L'École (#ec, outils/ecole/) : le menu et l'adresse, la porte d'entrée, une vraie école que la base refuse ; la démo (Minotor
// Academy) côté formateur — la colonne des rubriques et des salons, le tableau de bord, la fiche d'un élève (comptes, formation),
// les élèves (demandes, filtres, recherche), le catalogue (un cours, un module, une leçon et sa vidéo créés), une leçon (chapitres,
// quiz, devoir), les devoirs à corriger, les salons (envoyer, répondre, réagir, mentionner, épingler), les lives (en programmer un),
// le suivi de la formation, les réglages — puis côté élève (sa prochaine leçon, terminer une leçon, passer un quiz, rendre un devoir,
// son certificat, #annonces fermé, poser une question depuis une leçon, ce que son école voit) ; le menu au téléphone ; rien ne
// déborde, rien de natif, aucune bulle title, aucun montant sans l'accord de l'élève, aucune erreur.
//   node ecole.mjs 1440 900      node ecole.mjs 390 844      JD_CLAIR=1 node ecole.mjs
import {ouvrir,empireGros,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(9145+(W<700?1:0),W,H,false);
await empireGros(p);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const suf=process.env.JD_CLAIR==='1'?'_clair':'';
const shot=(n,full=true)=>p.screenshot({path:S+'shots/ec_'+n+'_'+W+suf+'.png',fullPage:full});
const pause=ms=>p.waitForTimeout(ms);
const adr=()=>p.evaluate(()=>adrVue());
const deborde=()=>p.evaluate(()=>{const L=[];const w=document.documentElement.clientWidth;
  document.querySelectorAll('#ec *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>w+1&&!e.closest('.ec-pouls,.ec-seg-f,.ec-mot,.ec-hero-fond,.ec-mx,.ec-side,.ec-cache,.ec-voile,.ec-couv,.ec-mtn-s,.ec-une,.ec-niv,.ec-attente,.ec-ecran-l'))L.push((e.className||e.tagName)+' '+Math.round(r.right))});
  return {page:document.documentElement.scrollWidth>w+1,L:L.slice(0,5)}});
const demander=async(v)=>{await p.waitForSelector('.jda-ov .jda-in');await p.fill('.jda-ov .jda-in',v);await p.click('.jda-ov .jda-ok');await pause(250)};

// 1. Le menu et la porte d'entrée
const menu=await p.evaluate(()=>{const n=document.querySelector('.sidebar .nav-item[data-view="ecole"]');return n?{t:n.textContent.trim(),svg:!!n.querySelector('svg')}:null});
ok(menu&&/École/.test(menu.t)&&menu.svg,'le menu a « École » avec son icône');
await p.evaluate(()=>switchView('ecole'));await pause(500);
ok(await p.evaluate(()=>document.getElementById('view-ecole').classList.contains('active')),'la vue École s’ouvre');
ok(await adr()==='ecole','l’adresse est #ecole');
ok(await p.evaluate(()=>ADR_TITRES.ecole==='École'),'le titre de l’onglet : École');
const seuil=await p.evaluate(()=>({portes:document.querySelectorAll('.ec-porte').length,mot:document.querySelectorAll('#ec .ec-mot').length,h1:document.querySelector('.ec-h1')?.textContent||''}));
ok(seuil.portes===3&&seuil.mot===1,'la porte : formateur, élève, la démo, un seul mot géant');
await shot('seuil');

// 2. Une vraie école que la base ne sert pas : la porte revient avec un message, sans erreur
await p.evaluate(()=>{getUserData().ecole={eid:'inconnue',role:'formateur'};EC.src=null;EC.D=null;EC.err='';ecRendre()});
await pause(1200);
const repli=await p.evaluate(()=>({err:document.querySelector('.ec-err')?.textContent||'',portes:document.querySelectorAll('.ec-porte').length}));
ok(repli.portes===3&&/démo/.test(repli.err),'une école que la base refuse : la porte et le message ('+repli.err.slice(0,60)+'…)');
await p.evaluate(()=>{delete getUserData().ecole;EC.err=''});

const cote=async(k,t)=>{if(W<980&&!(await p.evaluate(()=>EC.menu))){await p.click('.ec-burger');await pause(300)}await p.click(`.ec-side .${k}:has-text("${t}")`)};
// 3. La démo, côté formateur : le tableau de bord et la colonne de l'école
await p.click('.ec-porte:nth-child(3)');await pause(1200);
const ap=await p.evaluate(()=>({nom:document.querySelector('.ec-nom')?.textContent,kpis:document.querySelectorAll('.ec-kpis .ec-kpi').length,
  mur:document.querySelectorAll('.ec-mur .ec-el').length,premier:document.querySelector('.ec-mur .ec-el')?.className||'',
  alertes:document.querySelectorAll('.ec-deux .ec-bloc:first-child .ec-liste li').length,pouls:document.querySelectorAll('.ec-pouls .ec-pl:not(.ec-pl-pied)').length,
  jours:document.querySelector('.ec-pouls .ec-j')?.children.length,mods:document.querySelectorAll('.ec-mods .ec-mod').length,trio:document.querySelectorAll('.ec-trio .ec-carte-a').length,
  nav:[...document.querySelectorAll('.ec-side .ec-nav')].map(b=>b.textContent.trim()),chans:document.querySelectorAll('.ec-side .ec-chan').length,nl:document.querySelectorAll('.ec-side .ec-chan.nl').length,
  mot:document.querySelectorAll('#ec .ec-mot').length,kpiTxt:[...document.querySelectorAll('.ec-kpis .ec-kpi')].map(k=>k.textContent).join(' | ')}));
ok(ap.nom==='Minotor Academy','la démo ouvre Minotor Academy');
ok(ap.kpis===6,'six chiffres : '+ap.kpiTxt.slice(0,140));
ok(ap.mur===18,'la classe : 18 élèves acceptés (les 3 demandes à part)');
ok(/al-neg/.test(ap.premier),'la classe est triée par ce qui demande le regard (le premier est en danger)');
ok(ap.alertes>=4,'« À surveiller » : '+ap.alertes+' signaux');
ok(ap.pouls===18&&ap.jours===20,'le pouls : 18 élèves × 20 séances');
ok(ap.mods===3&&ap.trio===3,'les trois cours et leur avancement, les trois cartes d’action');
ok(/^Tableau de bord,Élèves3,Les cours,Devoirs à corriger\d+,L’amphiEn direct,Lives,Suivi de la formation$/.test(ap.nav.join(',')),'les rubriques du formateur : '+ap.nav.join(','));
ok(ap.chans===7&&ap.nl>=2,'les 7 salons, dont '+ap.nl+' non lus');
ok(ap.mot===1,'un seul mot géant');
await pause(900);await shot('apercu');

// 4. La fiche d'un élève (depuis la classe), puis le retour
await p.click('.ec-mur .ec-el');await pause(700);
const fi=await p.evaluate(()=>({h:document.querySelector('.ec-fiche-h h2')?.textContent,cpts:document.querySelectorAll('.ec-cpt').length,fe:document.querySelectorAll('.ec-fe').length,
  tags:document.querySelector('.ec-fiche-h .ec-tags')?.textContent,pnl:document.querySelectorAll('.ec-cpt-pnl').length,adr:'#'+adrVue()}));
ok(!!fi.h&&fi.cpts>=1,'la fiche de '+fi.h+' : '+fi.cpts+' compte(s)');
ok(fi.fe===3,'sa formation, cours par cours');
ok(/#ecole\/eleve\/[a-z-]+$/.test(fi.adr),'l’adresse de la fiche : '+fi.adr);
ok(/Montants privés/.test(fi.tags)&&fi.pnl===0,'aucun montant sans l’accord de l’élève');
const nObj=await p.evaluate(()=>document.querySelectorAll('.ec-obj li').length);
await p.click('button:has-text("Fixer un objectif")');await demander('Couper à 11 h');
ok(await p.evaluate(()=>document.querySelectorAll('.ec-obj li').length)===nObj+1,'fixer un objectif (fenêtre de la maison)');
await p.click('button:has-text("Écrire un retour")');await demander('Belle séance, garde la même taille.');
ok(await p.evaluate(()=>[...document.querySelectorAll('.ec-retours li p')].some(x=>/Belle séance/.test(x.textContent))),'écrire un retour à l’élève');
await p.fill('.ec-notes','Note de test');await p.dispatchEvent('.ec-notes','change');
ok(await p.evaluate(()=>ecTrouve(EC.eleve).notes==='Note de test'),'la note privée est gardée');
await shot('fiche');
await p.click('.ec-retour');await pause(500);
ok(await p.evaluate(()=>!EC.eleve&&adrVue()==='ecole/eleves'),'« Les élèves » referme la fiche');
await p.evaluate(()=>adrAller('ecole/eleve/clara-vidal'));await pause(400);
ok(await p.evaluate(()=>/Clara/.test(document.querySelector('.ec-fiche-h h2')?.textContent||'')),'une adresse tapée ouvre la fiche de Clara');
await p.evaluate(()=>ecEleve('demo-0'));await pause(500);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-cpt-pnl').length>0&&/Montants partagés/.test(document.querySelector('.ec-tags').textContent)),'un élève qui partage ses montants : le net de ses comptes');

// 5. Les élèves : les demandes, les filtres, la recherche
await p.evaluate(()=>ecOnglet('eleves'));await pause(500);
ok(await adr()==='ecole/eleves','l’adresse #ecole/eleves');
const el0=await p.evaluate(()=>({dem:document.querySelectorAll('.ec-dem-l').length,lignes:document.querySelectorAll('.ec-ligne').length}));
ok(el0.dem===3&&el0.lignes===18,'3 demandes, 18 élèves');
await p.click('.ec-dem-l .ec-btn.or');await pause(400);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-dem-l').length===2&&document.querySelectorAll('.ec-ligne').length===19&&document.querySelector('.ec-nav .ec-nb.rouge').textContent==='2'),'accepter une demande : l’élève entre dans la classe');
await p.click('.ec-dem-l .ec-btn:not(.or)');await pause(300);
await p.click('.jda-ov .jda-ok');await pause(400);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-dem-l').length===1),'refuser une demande (avec confirmation)');
await p.click('.ec-seg-f button:nth-child(2)');await pause(300);
const surv=await p.evaluate(()=>document.querySelectorAll('.ec-ligne').length);
ok(surv>0&&surv<19,'le filtre « À surveiller » : '+surv+' élèves');
await p.click('.ec-seg-f button:nth-child(6)');await pause(300);
const ret=await p.evaluate(()=>document.querySelectorAll('.ec-ligne').length);
ok(ret>0&&ret<surv+19,'le filtre « En retard en cours » : '+ret+' élèves');
await p.click('.ec-seg-f button:nth-child(1)');await pause(300);
await p.fill('.ec-cherche input','clara');await pause(200);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-ligne').length===1),'la recherche trouve Clara');
await p.fill('.ec-cherche input','');await p.evaluate(()=>{EC.q='';ecRendre()});await pause(300);

// 6. Le catalogue : un cours créé, un module, une leçon et sa vidéo
await cote('ec-nav','Les cours');await pause(500);
ok(await adr()==='ecole/cours'&&await p.evaluate(()=>document.querySelectorAll('.ec-cc:not(.ec-cc-nv)').length===3),'le catalogue : 3 cours');
await shot('catalogue');
await p.click('.ec-cc-nv');await demander('Le Swing');await pause(400);
ok(await p.evaluate(()=>!!document.querySelector('.ec-form')&&/^ecole\/cours\/c/.test(adrVue())),'un cours créé s’ouvre en modification');
await p.fill('.ec-form .ec-champ:nth-of-type(2) input','Garder une position la nuit');
await p.click('.ec-form button:has-text("Enregistrer")');await pause(300);
ok(await p.evaluate(()=>/Garder une position/.test(document.querySelector('.ec-cp-t p')?.textContent||'')),'le sous-titre enregistré');
await p.click('.ec-prg button:has-text("Leçon")');await demander('Le swap de nuit');await pause(400);
ok(await p.evaluate(()=>EC.edit&&!!EC.lecon),'une leçon créée s’ouvre dans l’éditeur');
await p.fill('.ec-src input[maxlength="400"]','https://www.youtube.com/watch?v=dQw4w9WgXcQ');
await p.fill('.ec-form textarea','0:00 Introduction\n1:30 Le swap');
await p.click('.ec-form button:has-text("Enregistrer la leçon")');await pause(500);
ok(await p.evaluate(()=>!!document.querySelector('.ec-ecran .vdo')&&document.querySelectorAll('.ec-chap li').length===2),'la leçon lit sa vidéo YouTube, deux chapitres');
// une vidéo importée (démo : gardée le temps de la session)
await p.click('button:has-text("Modifier la leçon")');await pause(300);
await p.setInputFiles('#ec-fic',{name:'cours.mp4',mimeType:'video/mp4',buffer:Buffer.alloc(2048)});await pause(400);
ok(await p.evaluate(()=>/^mv:local-/.test(EC.br.url)),'importer un fichier vidéo');
await p.click('.ec-form button:has-text("Enregistrer la leçon")');await pause(400);
ok(await p.evaluate(()=>!!document.querySelector('.ec-ecran video[data-mv]')?.getAttribute('src')),'la vidéo importée se lit dans la leçon');
await p.evaluate(()=>ecCours('c1'));await pause(400);
const cp=await p.evaluate(()=>({prg:document.querySelectorAll('.ec-prg').length,lec:document.querySelectorAll('.ec-prg .ec-lec').length,appr:document.querySelectorAll('.ec-appr li').length}));
ok(cp.prg===2&&cp.lec===9&&cp.appr===4,'la page d’un cours : ce qu’on apprend, 2 modules, 9 leçons');
await shot('cours');
await p.evaluate(()=>ecLecon('l12'));await pause(500);
const lec=await p.evaluate(()=>({adr:'#'+adrVue(),aff:!!document.querySelector('.ec-affiche'),chap:document.querySelectorAll('.ec-chap li').length,plan:document.querySelectorAll('.ec-plan .ec-lec').length,cur:!!document.querySelector('.ec-plan .ec-lec.cur')}));
ok(lec.adr==='#ecole/lecon/l12'&&lec.aff&&lec.chap===5,'une leçon sans vidéo : l’affiche, 5 chapitres, l’adresse '+lec.adr);
ok(lec.plan===9&&lec.cur,'le programme du cours à côté, la leçon en cours marquée');
await shot('lecon',false);
await p.evaluate(()=>ecLecon('q1'));await pause(400);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-q').length===3&&document.querySelectorAll('.ec-qs-l').length===3),'le quiz : 3 questions, la réussite par question');

// 7. Les devoirs à corriger
await cote('ec-nav','Devoirs');await pause(400);
const d0=await p.evaluate(()=>document.querySelectorAll('.ec-rendu').length);
ok(d0>=3,'les devoirs à corriger : '+d0);
await p.click('.ec-rendu .ec-btn.or');await pause(300);await p.click('.jda-ov .jda-ok');await pause(400);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-rendu').length)===d0-1,'valider un devoir (avec un commentaire)');
await shot('devoirs');

// 8. Les salons
await cote('ec-chan','général');await pause(500);
ok(await adr()==='ecole/salon/general','l’adresse #ecole/salon/general');
const s0=await p.evaluate(()=>({m:document.querySelectorAll('.ec-fil .ec-msg').length,mb:document.querySelectorAll('.ec-mbs .ec-mb').length,ment:document.querySelectorAll('.ec-msg .ec-at').length,rep:document.querySelectorAll('.ec-msg-rep').length}));
ok(s0.m===6&&s0.rep>=1&&s0.ment>=1,'le fil : '+s0.m+' messages, une réponse citée, une mention');
if(W>1280)ok(s0.mb===21,'la liste des membres : '+s0.mb);
await p.fill('#ec-txt','Bonne semaine à tous');await p.press('#ec-txt','Enter');await pause(400);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-fil .ec-msg').length)===s0.m+1,'envoyer un message (Entrée)');
await p.evaluate(()=>{const m=ecMsgs('general')[0];ecRepondre(m.id)});await pause(200);
ok(await p.evaluate(()=>!!document.querySelector('.ec-compo-rep')),'répondre à un message');
await p.type('#ec-txt','@Cla');await pause(200);
ok(await p.evaluate(()=>document.querySelector('#ec-ment.on button')?.textContent.includes('Clara')),'@ propose les membres');
await p.press('#ec-txt','Enter');await pause(100);
ok(await p.evaluate(()=>document.getElementById('ec-txt').value.startsWith('@Clara Vidal ')),'choisir une mention');
await p.type('#ec-txt','tu viens jeudi ?');await p.press('#ec-txt','Enter');await pause(400);
ok(await p.evaluate(()=>{const L=[...document.querySelectorAll('.ec-fil .ec-msg')].pop();return !!L.querySelector('.ec-msg-rep')&&!!L.querySelector('.ec-at')}),'le message part avec sa réponse et sa mention');
const r0=await p.evaluate(()=>document.querySelectorAll('.ec-reac').length);
await p.evaluate(()=>{const m=ecMsgs('general')[2];ecPicker(m.id)});await pause(200);
await p.click('.ec-picker button:first-child');await pause(300);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-reac.on').length>=1),'réagir avec un emoji');
await p.evaluate(()=>{const m=ecMsgs('general')[0];ecEpingler(m.id)});await pause(200);
await p.evaluate(()=>ecPins());await pause(300);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-pins .ec-pin').length===1),'épingler, puis la liste des épinglés');
await p.evaluate(()=>ecPins());
await shot('salon',false);

// 9. Les lives
await cote('ec-nav','Lives');await pause(400);
const lv=await p.evaluate(()=>({g:!!document.querySelector('.ec-live-g'),reb:document.querySelector('.ec-rebours')?.textContent||'',n:document.querySelectorAll('.ec-live').length}));
ok(lv.g&&await p.evaluate(()=>!!document.querySelector('.ec-live-g .ec-direct')),'le live en cours, en grand');
ok(await p.evaluate(()=>/h/.test(document.querySelector('.ec-live .ec-li-t')?.textContent||'')||document.querySelectorAll('.ec-live').length>=3),'les lives suivants et les replays');
await p.click('button:has-text("Programmer un live")');await pause(300);
await p.fill('.ec-form .ec-champ input','Questions-réponses');await p.click('.ec-form button:has-text("Programmer et annoncer")');await pause(400);
ok(await p.evaluate(()=>EC.D.ecole.lives.length===5&&ecMsgs('annonces').some(m=>/Questions-réponses/.test(m.texte))),'programmer un live : il part aussi dans #annonces');
await shot('lives');

// 9 bis. En ce moment, l'amphi, la story de la promo, la couleur de l'école
await p.evaluate(()=>ecOnglet('apercu'));await pause(500);
const mt=await p.evaluate(()=>({pres:document.querySelectorAll('.ec-pres li').length,fx:document.querySelectorAll('#ec-flux .ec-fx').length,live:!!document.querySelector('.ec-hero-live'),pile:document.querySelectorAll('.ec-hero-p .ec-av').length}));
ok(mt.pres>=3&&mt.fx>=5&&mt.live&&mt.pile>=3,'en ce moment : '+mt.pres+' présents, le fil de l’école, le direct dans le bandeau');
await pause(5600);
ok(await p.evaluate(()=>!!document.querySelector('#ec-flux .ec-fx.neuf')),'le fil de l’école s’écrit en direct');
await p.click('.ec-hero-live');await pause(1500);
ok(await adr()==='ecole/amphi','le direct du bandeau ouvre l’amphi (#ecole/amphi)');
const am=await p.evaluate(()=>{const c=document.getElementById('ec-gr');return {h:!!c&&c.height>100,ch:document.querySelectorAll('.ec-achat .ec-al').length,so:document.querySelectorAll('.ec-so').length,mains:document.querySelectorAll('.ec-mains-l li').length,cam:!!document.querySelector('.ec-cam .ec-onde')}});
ok(am.h&&am.cam,'l’écran du formateur : son graphique, sa caméra qui parle');
ok(am.ch>=6&&am.so===3&&am.mains===2,'le chat du direct ('+am.ch+'), le sondage, deux mains levées');
await pause(3800);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-achat .ec-al').length)>am.ch,'le chat vit');
await p.fill('#ec-atxt','On attend la clôture ?');await p.press('#ec-atxt','Enter');await pause(300);
ok(await p.evaluate(()=>/On attend la clôture/.test(document.querySelector('.ec-achat .ec-al:last-child').textContent)),'écrire dans le chat du direct');
await p.click('.ec-reac-b button:first-child');await pause(200);
ok(await p.evaluate(()=>document.querySelectorAll('#ec-flots span.moi').length>=1),'une réaction monte sur l’écran');
await p.click('.ec-mains-l .ec-btn');await pause(300);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-mains-l li').length===1&&/a la parole/.test(document.querySelector('.ec-achat .ec-al:last-child').textContent)),'donner la parole');
await p.click('button:has-text("Lancer un sondage")');await demander('Tu sors ici ?');await pause(300);
ok(await p.evaluate(()=>/Tu sors ici/.test(document.querySelector('.ec-sond-h b').textContent)),'lancer un sondage');
await shot('amphi',false);
await p.evaluate(()=>ecOnglet('apercu'));await pause(400);
await p.click('.ec-mtn-s');await pause(700);
ok(await p.evaluate(()=>!!document.getElementById('ec-story')&&document.querySelectorAll('.ec-st-b i').length>=5),'le bilan de la promo en story');
await shot('story',false);
await p.keyboard.press('ArrowRight');await pause(400);
ok(await p.evaluate(()=>ECP.story&&ECP.story.i===1),'la flèche passe à l’image suivante');
await p.evaluate(()=>{ECP.story.i=ECP.story.D.length-2;ecStoryVa(1)});await pause(400);
await p.click('.ec-st-d .ec-btn.or');await pause(400);
ok(await p.evaluate(()=>!document.getElementById('ec-story')&&ecMsgs('annonces').some(m=>/Le bilan de la semaine/.test(m.texte))),'publier le bilan dans #annonces');
await p.evaluate(()=>ecOnglet('reglages'));await pause(300);
await p.click('.ec-teinte:nth-child(5)');await pause(300);
ok(await p.evaluate(()=>EC.D.ecole.couleur==='#BF5AF2'&&/BF5AF2/.test(document.querySelector('.ec-hero').getAttribute('style'))),'la couleur de l’école');

// 10. Le suivi de la formation, les réglages
await cote('ec-nav','Suivi');await pause(500);
const fo=await p.evaluate(()=>({l:document.querySelectorAll('.ec-mx-l:not(.ec-mx-t)').length,b:document.querySelectorAll('.ec-act-b').length,k:document.querySelectorAll('.ec-kpis .ec-kpi').length}));
ok(fo.l===19&&fo.b===14&&fo.k===6,'le suivi : '+fo.l+' élèves par cours, 14 jours d’activité, six chiffres');
await shot('formation');
await p.evaluate(()=>ecOnglet('reglages'));await pause(400);
await p.click('button:has-text("Nouvelle promo")');await demander('Promo Janvier');
ok(await p.evaluate(()=>EC.D.ecole.promos.includes('Promo Janvier')),'ajouter une promotion');
await p.click('.ec-reg button:has-text("Nouveau salon")');await demander('Analyses du soir');await pause(400);
ok(await p.evaluate(()=>EC.onglet==='salon'&&/^analyses-du-soir/.test(EC.salon)&&document.querySelectorAll('.ec-side .ec-chan').length===8),'créer un salon');

// 11. Côté élève
await p.evaluate(()=>ecRole('eleve'));await pause(600);
const ev=await p.evaluate(()=>({nav:[...document.querySelectorAll('.ec-side .ec-nav')].map(b=>b.textContent.trim()),next:document.querySelector('.ec-next b')?.textContent,code:!!document.querySelector('.ec-code')}));
ok(/^Accueil,Mon parcours,Mes cours,Mes devoirs\d*,L’amphiEn direct,Lives,Mes certificats$/.test(ev.nav.join(',')),'les rubriques de l’élève : '+ev.nav.join(','));
ok(ev.next==='Reconnaître le tilt'&&!ev.code,'sa prochaine leçon ('+ev.next+'), pas de code d’invitation');
await shot('eleve');
await p.click('.ec-next');await pause(500);
const avant=await p.evaluate(()=>Object.keys(ecMoiEleve().vus).length);
await p.click('.ec-lec-act .ec-btn.or');await pause(300);
ok(await p.evaluate(()=>Object.keys(ecMoiEleve().vus).length)===avant+1,'« Marquer comme terminée »');
await p.click('.ec-suiv:has-text("Leçon suivante")');await pause(400);
ok(await p.evaluate(()=>EC.lecon==='l43'),'la leçon suivante : la lecture');
await p.evaluate(()=>ecLecon('q3'));await pause(400);
for(let i=0;i<3;i++)await p.click(`.ec-q:nth-of-type(${i+1}) .ec-q-ch:first-child`);
await p.click('button:has-text("Valider mes réponses")');await pause(400);
const qz=await p.evaluate(()=>({s:ecMoiEleve().quiz.q3,x:document.querySelectorAll('.ec-q-x').length,bon:document.querySelectorAll('.ec-q-ch.bon').length}));
ok(qz.s&&qz.s.n===3&&qz.x===3&&qz.bon===3,'passer le quiz : '+(qz.s&&qz.s.s)+' / 3, les explications');
await p.evaluate(()=>ecLecon('d3'));await pause(400);
await p.fill('#ec-dv-t','Mes trois setups de la semaine…');await p.click('button:has-text("Rendre mon devoir")');await pause(400);
ok(await p.evaluate(()=>ecDevoirEtat(ecMoiEleve(),'d3')==='attente'&&/En correction/.test(document.querySelector('.ec-dv-st').textContent)),'rendre un devoir : en correction');
await p.evaluate(()=>ecOnglet('certificats'));await pause(400);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-cert').length===1&&/Inès Benali/.test(document.querySelector('.ec-cert-n').textContent)),'son certificat du premier cours');
await shot('certificats');
await p.evaluate(()=>ecOnglet('parcours'));await pause(900);
const pc=await p.evaluate(()=>({niv:document.querySelector('.ec-niv-t h2')?.textContent,bdg:document.querySelectorAll('.ec-bdg').length,on:document.querySelectorAll('.ec-bdg.on').length,
  nd:document.querySelectorAll('.ec-nd:not(.ec-nd-cert)').length,cert:document.querySelectorAll('.ec-nd-cert').length,certOn:document.querySelectorAll('.ec-nd-cert.on').length,cur:document.querySelectorAll('.ec-nd.cur').length,nL:ecLecons().length,nC:ecCatalogue().length,moi:document.querySelectorAll('.ec-cl li.moi').length,adr:adrVue()}));
ok(pc.adr==='ecole/parcours'&&!!pc.niv,'son parcours : niveau '+pc.niv);
ok(pc.nd===pc.nL&&pc.cert===pc.nC&&pc.certOn===1&&pc.cur>=1,'la carte : '+pc.nd+' étapes, un certificat au bout de chaque chemin, la prochaine qui brille');
ok(pc.bdg===8&&pc.on>=3,'les badges : '+pc.on+' sur 8');
ok(pc.moi===1,'sa place dans la promo, par points');
await shot('parcours');
await p.click('.ec-nd.cur');await pause(400);
ok(await p.evaluate(()=>!!EC.lecon),'une étape ouvre sa leçon');
await p.evaluate(()=>ecOnglet('amphi'));await pause(900);
await p.click('#ec-main-b');await pause(200);
ok(await p.evaluate(()=>document.getElementById('ec-main-b').getAttribute('aria-pressed')==='true'),'l’élève lève la main');
await p.click('.ec-so:first-child');await pause(200);
ok(await p.evaluate(()=>!!document.querySelector('.ec-so.moi')),'l’élève vote au sondage');
await p.evaluate(()=>ecSalon('annonces'));await pause(400);
ok(await p.evaluate(()=>!!document.querySelector('.ec-compo2.ferme')&&!document.getElementById('ec-txt')),'#annonces : seule l’équipe y écrit');
await p.evaluate(()=>ecLecon('l21'));await pause(300);
await p.click('button:has-text("Poser une question")');await pause(400);
ok(await p.evaluate(()=>EC.salon==='questions'&&/Ton risque par trade/.test(document.querySelector('.ec-compo-rep')?.textContent||'')),'poser une question depuis une leçon : #questions-cours, la leçon jointe');
await p.fill('#ec-txt','Combien de contrats à 1 500 $ restants ?');await p.press('#ec-txt','Enter');await pause(300);
ok(await p.evaluate(()=>!!document.querySelector('.ec-fil .ec-msg:last-child .ec-msg-lec')),'la question porte sa leçon');
await p.evaluate(()=>ecOnglet('partage'));await pause(400);
const sw=await p.evaluate(()=>document.querySelector('.ec-pt .ec-sw-l')?.getAttribute('aria-checked'));
await p.click('.ec-pt .ec-sw-l');await pause(300);
ok(await p.evaluate(()=>document.querySelector('.ec-pt .ec-sw-l').getAttribute('aria-checked'))!==sw,'l’élève choisit de montrer ses montants ou non');
ok(await p.evaluate(()=>{ecOnglet('eleves');return EC.onglet})==='apercu','un élève n’ouvre pas la liste des élèves');

// 12. Au téléphone : la colonne de l'école s'ouvre par le bouton du haut
if(W<980){
  ok(await p.evaluate(()=>getComputedStyle(document.querySelector('.ec-side')).display==='none'),'au téléphone, la colonne est rangée');
  await p.click('.ec-burger');await pause(300);
  ok(await p.evaluate(()=>getComputedStyle(document.querySelector('.ec-side')).display!=='none'),'le bouton du haut ouvre la colonne');
  await shot('menu',false);
  await p.click('.ec-side .ec-chan:has-text("général")');await pause(300);
  ok(await p.evaluate(()=>!EC.menu&&EC.salon==='general'),'choisir un salon referme la colonne');
}

// 13. Partout : rien de natif, aucune bulle title, rien ne déborde
const voir=async(n,f)=>{await p.evaluate(f);await pause(300);const d=await deborde();ok(!d.page&&!d.L.length,n+' : rien ne déborde '+(d.L.join(', ')))};
for(const o of ['apercu','parcours','amphi','cours','devoirs','lives','certificats','partage'])await voir('élève, '+o,new Function('ecOnglet("'+o+'")'));
await voir('élève, une leçon',()=>ecLecon('l12'));await voir('élève, un quiz',()=>ecLecon('q4'));await voir('élève, un salon',()=>ecSalon('setups'));
await p.evaluate(()=>ecRole('formateur'));
for(const o of ['apercu','eleves','cours','amphi','devoirs','lives','formation','reglages'])await voir('formateur, '+o,new Function('ecOnglet("'+o+'")'));
await voir('formateur, la fiche',()=>ecEleve('demo-2'));await voir('formateur, un cours',()=>ecCours('c2'));await voir('formateur, un devoir',()=>ecLecon('d2'));
await voir('formateur, un salon',()=>ecSalon('questions'));await voir('formateur, l’éditeur',()=>{ecLecon('q1');ecLeconEditer()});
ok(await p.evaluate(()=>!document.querySelector('#ec select,#ec [title],#ec input[type=checkbox]')),'aucun select, case à cocher ni bulle title');
ok(natives===0,'aucune fenêtre native');
await p.click('.ec-hero button:has-text("Quitter la démo")');await pause(400);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-porte').length===3),'quitter la démo ramène à la porte');
ok(errs.length===0,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
