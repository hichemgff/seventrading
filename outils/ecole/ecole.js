/* ═════ L'École (outils/ecole/ecole.js, préfixe ec, état EC) ═════
   Demande de l'utilisateur, 21 décembre 2026 : « une section dans Minotor pour les écoles, pour qu'elles puissent suivre les
   progrès de leurs étudiants, l'avancement de leurs comptes, choisir leurs élèves… y intégrer leurs cours, leurs vidéos, et que
   chaque école ait sa propre communauté à l'intérieur ». Puis, le même jour : un vrai espace d'école — des salons pour la
   communauté, des cours en vidéo à distance avec l'import des vidéos, et le suivi des élèves.
   - L'espace : une colonne de rubriques et de salons à gauche (comme un serveur), la page au centre, les membres à droite.
   - La formation : un catalogue de cours, chaque cours en modules, chaque leçon une vidéo (lien ou fichier importé), un quiz, un
     devoir ou une lecture ; chapitres, notes personnelles, devoirs corrigés, certificats.
   - Les salons : messages en direct, réponses, réactions, mentions, images, messages épinglés ; #annonces réservé à l'équipe.
   - Le suivi : comptes (avancement, drawdown, séances), formation (leçons, quiz, devoirs), alertes, élèves en retard.
   - Un seul rendu pour la démo (Minotor Academy, des élèves fictifs : rien ne se mêle au réel) et pour une vraie école
     (Firestore : ecoles/{eid} et ses sous-collections ; voir la note `ecole`).
   - Jamais un montant de P&L sans l'accord de l'élève (partage.pnl). */
var EC={src:null,role:'formateur',onglet:'apercu',eleve:null,cours:null,lecon:null,salon:null,filtre:'tous',q:'',promo:'',D:null,err:'',charge:false,
  menu:false,edit:false,rep:null,pins:false,membres:true,quiz:{},dev:'attente',img:null,ecoute:null,blobs:{},live:null};
var EC_ADR={apercu:'',eleves:'eleves',cours:'cours',devoirs:'devoirs',lives:'lives',formation:'formation',certificats:'certificats',reglages:'reglages',partage:'partage',amphi:'amphi',parcours:'parcours'};
var EC_REAC=['👍','🔥','🎯','💯','👀','🙏'];
var EC_SEUIL_QUIZ=.7;

function ecE(s){return typeof esc==='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function ecA(s){return ecE(s).replace(/\\/g,'\\\\')}
function ecSF(n){return typeof jdSF==='function'?jdSF(n,'ec-sf'):''}
function ecAuj(){return typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10)}
function ecIni(n){var p=String(n||'?').replace(/[^\p{L}\s]/gu,' ').trim().split(/\s+/);return ((p[0]||'?').charAt(0)+(p[1]?p[1].charAt(0):'')).toUpperCase()}
function ecSlug(n){return String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'eleve'}
function ecMoiUid(){return typeof currentUser!=='undefined'&&currentUser?currentUser.uid:''}
function ecCalme(){return document.documentElement.classList.contains('v2-calme')}
function ecId(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
function ecIlya(ms){
  var j=Math.floor((Date.now()-ms)/864e5);
  if(j<=0){var h=Math.floor((Date.now()-ms)/36e5);return h<=0?'à l’instant':'il y a '+h+' h'}
  return j===1?'hier':'il y a '+j+' jours';
}
function ecHeure(ms){var d=new Date(ms);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
var EC_JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'],EC_MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
function ecDate(ms,an){var d=new Date(ms);return EC_JOURS[d.getDay()]+' '+d.getDate()+' '+EC_MOIS[d.getMonth()]+(an?' '+d.getFullYear():'')}
function ecJourDe(ms){var d=new Date(ms),a=new Date();a.setHours(0,0,0,0);var x=new Date(d);x.setHours(0,0,0,0);var n=Math.round((a-x)/864e5);
  return n===0?'Aujourd’hui':n===1?'Hier':ecDate(ms,d.getFullYear()!==a.getFullYear())}
function ecDuree(s){s=Math.max(0,Math.round(s||0));var m=Math.floor(s/60),x=s%60;return m+':'+String(x).padStart(2,'0')}
function ecToast(t){var o=document.createElement('div');o.className='ec-toast';o.setAttribute('role','status');o.textContent=t;document.body.appendChild(o);setTimeout(function(){o.classList.add('fin')},2400);setTimeout(function(){o.remove()},2900)}
function ecMin(t){var m=/(\d+)\s*min/.exec(t||'');return m?+m[1]:0}
// Un avatar : les initiales sur une tuile de verre, teintée d'une des teintes douces de la maison.
var EC_TEINTES=['#8E8E93','#64D2FF','#BF5AF2','#5E5CE6','#FF9F0A','#AC8E68','#66D4CF','#FF6482'];
function ecAv(e,cls){
  var h=0,s=String(e&&e.pseudo||'');for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;
  return '<span class="ec-av'+(cls?' '+cls:'')+'" style="--ec-t:'+EC_TEINTES[h%EC_TEINTES.length]+'" aria-hidden="true">'+ecE(ecIni(e&&e.pseudo))+'</span>';
}

/* ══ 1. La démo : Minotor Academy (des élèves fictifs, tirés d'une graine fixe) ══ */
function ecAlea(g){return function(){g=(g*1664525+1013904223)>>>0;return g/4294967296}}
function ecDemo(){
  var R=ecAlea(20261221),now=Date.now(),J=864e5;
  var noms=['Inès Benali','Yanis Kaci','Léa Martin','Karim Dahmani','Sofia Rossi','Mehdi Amrani','Clara Vidal','Hugo Lefèvre','Nadia Tazi',
    'Rayan Saidi','Emma Petit','Adam Chevalier','Jade Fontaine','Samir Haddad','Lina Garnier','Lucas Noël','Maya Estève','Ilyes Ouali'];
  var firmes=['Apex Trader Funding','Topstep','Lucid Trading','Take Profit Trader','Alpha Futures','MyFundedFutures'];
  var promos=['Promo Septembre','Promo Novembre'];
  // Des profils écrits pour raconter une classe : celui qui va passer, celle qui frôle le drawdown, celui qui a décroché…
  var profils=[
    {ph:'funded',pct:.82,marge:.9,disc:94,inact:0,pnl:true,payouts:2,trend:.75,form:.68},
    {ph:'challenge',pct:.91,marge:.7,disc:88,inact:0,trend:.7,form:.9},
    {ph:'challenge',pct:.34,marge:.18,disc:52,inact:1,trend:.3,serie:3,form:.3},
    {ph:'funded',pct:.45,marge:.6,disc:81,inact:2,payouts:1,trend:.6,form:.62},
    {ph:'challenge',pct:.66,marge:.55,disc:90,inact:0,trend:.65,pnl:true,form:.8},
    {ph:'challenge',pct:.12,marge:.4,disc:47,inact:9,trend:.35,form:.12,figee:16},
    {ph:'passed',pct:1,marge:.8,disc:92,inact:1,trend:.7,recent:true,form:1},
    {ph:'challenge',pct:.58,marge:.72,disc:76,inact:3,trend:.55,form:.55},
    {ph:'blown',pct:.2,marge:0,disc:41,inact:4,trend:.25,serie:4,form:.2,figee:12},
    {ph:'funded',pct:.97,marge:.85,disc:96,inact:0,payouts:3,trend:.8,pnl:true,payRecent:true,form:.95},
    {ph:'challenge',pct:.73,marge:.66,disc:84,inact:1,trend:.6,form:.74},
    {ph:'challenge',pct:.05,marge:.95,disc:70,inact:12,trend:.5,form:.05,figee:20},
    {ph:'challenge',pct:.49,marge:.22,disc:63,inact:0,trend:.4,serie:3,form:.42},
    {ph:'funded',pct:.31,marge:.5,disc:79,inact:2,trend:.55,form:.5},
    {ph:'challenge',pct:.86,marge:.74,disc:91,inact:0,trend:.7,form:.85},
    {ph:'challenge',pct:.27,marge:.6,disc:68,inact:5,trend:.5,form:.33},
    {ph:'challenge',pct:.62,marge:.48,disc:85,inact:1,trend:.6,form:.6},
    {ph:'challenge',pct:.4,marge:.64,disc:73,inact:2,trend:.55,form:.47}];
  var cours=ecCoursDemo(),L=[];cours.cours.forEach(function(c){c.modules.forEach(function(m){m.lecons.forEach(function(l){L.push(l)})})});
  var eleves=noms.map(function(n,i){
    var P=profils[i],f=firmes[i%firmes.length],taille=[50000,50000,100000,25000,150000][i%5];
    var cpt=[{nom:(f.split(' ')[0])+' '+(taille/1000)+'K',firme:f,ph:P.ph==='passed'?'challenge':P.ph==='blown'?'challenge':P.ph,st:P.ph==='passed'?'passed':P.ph==='blown'?'blown':'active',
      size:taille,pct:P.pct,marge:P.marge,total:Math.round(P.pct*taille*.06/10)*10}];
    if(P.ph==='passed')cpt.push({nom:(f.split(' ')[0])+' '+(taille/1000)+'K PA',firme:f,ph:'funded',st:'active',size:taille,pct:.08,marge:1,total:120});
    if(i%4===1)cpt.push({nom:firmes[(i+2)%firmes.length].split(' ')[0]+' 50K',firme:firmes[(i+2)%firmes.length],ph:'challenge',st:'active',size:50000,pct:Math.max(.05,P.pct-.3),marge:.8,total:900});
    // les 20 derniers jours ouvrés : 1 gagnant, -1 perdant, 0 à l'équilibre, null sans séance
    var jours=[];for(var k=0;k<20;k++){var x=R();jours.push(k>=20-P.inact?null:x<.18?null:x<.18+(1-.18)*P.trend?1:x>.96?0:-1)}
    if(P.serie)for(var s=0;s<P.serie;s++)jours[19-P.inact-s]=-1;
    // la formation : les leçons dans l'ordre, jusqu'à sa part ; un quiz réussi ou non, un devoir rendu, corrigé ou en attente
    var vus={},quiz={},devoirs={},corrections={},nb=Math.round(L.length*P.form),fin=now-(P.figee||Math.floor(R()*3))*J;
    L.slice(0,nb).forEach(function(l,j){
      var quand=fin-(nb-j)*J*(.6+R()*.5);
      if(l.type==='quiz'){var n=l.quiz.q.length,sc=Math.min(n,Math.max(1,Math.round(n*(.45+P.disc/180+R()*.2))));quiz[l.id]={s:sc,n:n,quand:quand,r:l.quiz.q.map(function(q,qi){return (qi+i)%n<sc?q.b:(q.b+1)%q.c.length})}}
      else if(l.type==='devoir'){devoirs[l.id]={texte:EC_DEMO_RENDUS[(i+j)%EC_DEMO_RENDUS.length],lien:'',rendu:quand};
        if(i%3!==1||j<nb-3)corrections[l.id]={etat:P.disc<55?'refaire':'valide',com:P.disc<55?'Ton plan ne dit pas ce que tu fais après deux pertes. Reprends ce point et renvoie-le.':'Clair et applicable. Garde ce plan affiché pendant tes séances.',quand:quand+J*.7}}
      else vus[l.id]=quand;
    });
    return {uid:'demo-'+i,pseudo:n,promo:promos[i<10?0:1],statut:'accepte',depuis:now-(70-i*3)*J,derniere:now-P.inact*J-Math.floor(R()*8)*36e5,
      partage:{pnl:!!P.pnl},comptes:cpt,jours:jours,disc:P.disc,payouts:P.payouts||0,payRecent:!!P.payRecent,recent:!!P.recent,
      vus:vus,quiz:quiz,devoirs:devoirs,corrections:corrections,carnet:{},
      objectifs:i===2?[{t:'Pas plus de 2 trades par séance',fait:false},{t:'Stop journalier à 300 $ respecté 5 jours',fait:true}]:i===0?[{t:'Premier payout avant fin décembre',fait:true},{t:'Finir « La stratégie d’ouverture » avant le live de jeudi',fait:false}]:[],
      retours:i===2?[{t:'Ton drawdown est à 18 % de la limite : réduis la taille à 1 contrat jusqu’à vendredi.',quand:now-J}]:i===6?[{t:'Bravo pour le challenge. On prépare ensemble ton plan pour le compte financé.',quand:now-2*J}]:i===0?[{t:'Très bon devoir sur ton plan de risque. Prochaine étape : le setup d’ouverture, regarde la leçon sur les annonces avant jeudi.',quand:now-J*1.5}]:[],
      notes:i===2?'Revenge trading après les annonces. À revoir en séance individuelle.':''};
  });
  // Inès (la vue de l'élève) : le premier cours fini et certifié, le deuxième entamé
  var ines=eleves[0];ines.vus={};ines.quiz={};ines.devoirs={};ines.corrections={};
  ['l11','l12','l13','l21','l22','l23','l24','l31','l32','l41'].forEach(function(id,j){ines.vus[id]=now-(14-j)*J});
  ines.quiz.q1={s:3,n:3,quand:now-9*J,r:[1,2,0]};ines.devoirs.d2={texte:'Risque par trade : 150 $ (7 % du drawdown restant). Stop journalier : 300 $. Trois trades au plus. Après deux pertes : je coupe la plateforme et j’écris mon débrief.',lien:'',rendu:now-5*J};
  ines.corrections.d2={etat:'valide',com:'Clair et applicable. Garde ce plan affiché pendant tes séances.',quand:now-4*J};
  ines.carnet={l12:'Trailing EOD : la limite ne bouge qu’à la clôture. Mon compte Apex est en trailing intraday : attention aux plus hauts en séance.'};
  var attente=['Thomas Weber','Sarah Zeroual','Bilal Jaziri'].map(function(n,i){
    return {uid:'demo-a'+i,pseudo:n,promo:'',statut:'attente',depuis:now-(i+1)*36e5*5,derniere:now-i*J,partage:{pnl:false},comptes:[{nom:'Apex 50K',firme:'Apex Trader Funding',ph:'challenge',st:'active',size:50000,pct:.1*i,marge:.9}],jours:[],disc:0,vus:{},quiz:{},devoirs:{},corrections:{},carnet:{},objectifs:[],retours:[],notes:''}});
  var staff=[{uid:'demo-f',pseudo:'Karim Belkacem',titre:'Fondateur'},{uid:'demo-f2',pseudo:'Sonia Mercier',titre:'Coach mental'}];
  var S=ecSalonsDemo(eleves,staff,now);
  return {demo:true,ecole:{id:'demo',nom:'Minotor Academy',slogan:'Former des traders disciplinés, pas des joueurs.',code:'ACAD-7K2Q',promos:promos,
    staff:staff,partageMin:'avancement',salons:S.salons,lives:ecLivesDemo(now)},eleves:eleves.concat(attente),cours:cours,msgs:S.msgs,dernier:{},moi:{uid:'demo-f',pseudo:'Karim Belkacem'}};
}
var EC_DEMO_RENDUS=['Risque par trade : 1 % du drawdown restant. Stop journalier à 2 trades perdants. Après deux pertes, j’arrête et j’écris mon débrief.',
  'Trois setups de la semaine : lundi entrée sur le rejet de 9 h 35, stop sous la mèche ; mercredi pas de trade (CPI) ; jeudi sortie trop tôt, à revoir.',
  'Mon plan : 2 contrats MNQ, stop journalier 250 $, objectif journalier 300 $, pas de trade dans les 5 minutes avant une annonce forte.',
  'Captures dans le dossier partagé. Le setup de mardi est celui de la leçon : entrée après la bougie de 5 minutes, stop un tick sous la mèche.'];
function ecCoursDemo(){
  var V=function(id,t,d,desc,chap){return {id:id,type:'video',t:t,d:d,desc:desc,url:'',chap:chap||[]}};
  var Q=function(id,t,d,q){return {id:id,type:'quiz',t:t,d:d,desc:'Trois questions. Il faut '+Math.round(EC_SEUIL_QUIZ*100)+' % pour valider la leçon.',quiz:{q:q}}};
  var Dv=function(id,t,d,consigne){return {id:id,type:'devoir',t:t,d:d,desc:'Un devoir corrigé par ton formateur.',devoir:{consigne:consigne}}};
  var Lc=function(id,t,d,texte){return {id:id,type:'lecture',t:t,d:d,desc:'',texte:texte}};
  return {cours:[
    {id:'c1',t:'Les fondations du trader de prop firm',sous:'Les règles, le drawdown, le risque : tout ce qui fait perdre un compte avant même le premier trade.',niveau:'Débutant',teinte:'#64D2FF',formateur:'Karim Belkacem',
      objectifs:['Lire les règles d’une prop firm sans te faire piéger','Choisir ta taille de position selon ton drawdown','Tenir un stop journalier','Rédiger ton plan de risque'],
      modules:[
        {id:'m1',t:'Les prop firms et leurs règles',lecons:[
          V('l11','Comment fonctionne une prop firm','12 min','Évaluation, compte financé, payouts : le cycle complet.',[{t:'Le modèle des prop firms',s:0},{t:'L’évaluation',s:150},{t:'Le compte financé',s:420},{t:'Les payouts',s:610}]),
          V('l12','Le drawdown, expliqué une fois pour toutes','18 min','EOD, trailing, statique : la différence qui coûte des comptes.',[{t:'Pourquoi on perd un compte',s:0},{t:'Le drawdown statique',s:95},{t:'Le trailing en séance',s:290},{t:'Le trailing de fin de journée',s:560},{t:'Ce qu’il faut retenir',s:840}]),
          V('l13','Lire les règles de payout','9 min','Constance, jours gagnants, buffer.'),
          Q('q1','Quiz : le drawdown et les règles','5 min',[
            {q:'Avec un drawdown trailing de fin de journée (EOD), quand la limite monte-t-elle ?',c:['À chaque nouveau plus haut pendant la séance','À la clôture, selon le solde de fin de journée','Jamais, elle est fixe'],b:1,x:'Le trailing EOD se recalcule sur le solde de clôture : un plus haut en séance ne le fait pas monter.'},
            {q:'Ton drawdown restant est de 2 000 $. Quel risque par trade reste raisonnable ?',c:['1 000 $','500 $','200 $'],b:2,x:'Une dizaine de pertes d’affilée doit rester survivable : 10 % du drawdown restant au plus.'},
            {q:'Une règle de constance à 30 % veut dire…',c:['Aucun jour ne doit dépasser 30 % du profit total','Il faut gagner 30 % des jours','Le payout est limité à 30 % du solde'],b:0,x:'Le meilleur jour ne doit pas peser plus de 30 % du profit total du cycle.'}])]},
        {id:'m2',t:'La gestion du risque',lecons:[
          V('l21','Ton risque par trade','15 min','Combien risquer quand le drawdown fait 2 000 $.'),
          V('l22','Le stop journalier','11 min','Savoir s’arrêter avant que le compte ne le fasse pour toi.'),
          V('l23','Placer son stop','21 min','Sous la mèche, sous le corps : les deux écoles.'),
          V('l24','Après une perte','8 min','La règle des deux trades.'),
          Dv('d2','Devoir : ton plan de risque','30 min','Écris ton plan pour ton compte actuel : le risque par trade, le stop journalier, le nombre de trades au plus, et ce que tu fais après deux pertes. Écris-le ici ou colle le lien de ton tableur.')]}]},
    {id:'c2',t:'La stratégie d’ouverture du Nasdaq',sous:'Le setup de l’école, de A à Z : le plan du matin, l’entrée, le stop, les annonces.',niveau:'Intermédiaire',teinte:'#BF5AF2',formateur:'Karim Belkacem',
      objectifs:['Préparer ton plan en dix minutes','Reconnaître le setup d’ouverture','Placer l’entrée, le stop et les objectifs','Savoir quand ne pas trader'],
      modules:[
        {id:'m3',t:'Le setup',lecons:[
          V('l31','Le contexte avant l’ouverture','14 min','Le plan du matin en dix minutes.',[{t:'Le calendrier du jour',s:0},{t:'Les niveaux clés',s:210},{t:'Le biais',s:480}]),
          V('l32','Le setup d’ouverture','26 min','Entrée, stop, objectifs.'),
          V('l33','Les annonces fortes','17 min','NFP, CPI, FOMC : trader ou regarder.'),
          Q('q3','Quiz : le setup d’ouverture','5 min',[
            {q:'Avant l’ouverture, que note-t-on en premier dans le plan ?',c:['Les annonces du jour et les niveaux clés','Le nombre de contrats au plus','Le gain visé de la journée'],b:0,x:'Les annonces décident si l’on trade ; les niveaux, où l’on agit.'},
            {q:'Le stop du setup d’ouverture se place…',c:['Sous la mèche de la bougie de rejet, avec un tick de marge','À 10 points fixes','Au plus bas de la veille'],b:0,x:'La mèche marque l’endroit où le scénario est faux.'},
            {q:'Un NFP sort à 14 h 30. Que fait-on à 14 h 25 ?',c:['On entre avant pour anticiper','On est à plat et on attend la première bougie de 5 minutes','On double la taille'],b:1,x:'Jamais en position sur une annonce forte : on laisse le marché choisir.'}])]},
        {id:'m3b',t:'Mise en pratique',lecons:[
          Lc('l34','La checklist d’avant-entrée','4 min','Avant chaque entrée, les six questions de l’école.\n- Le calendrier : une annonce forte dans les 15 minutes ?\n- Le contexte : au-dessus ou au-dessous des niveaux du matin ?\n- Le setup : est-ce exactement celui de la leçon ?\n- Le stop : où le scénario est-il faux ?\n- La taille : le risque tient-il dans ton plan ?\n- L’état : es-tu calme, ou en train de te refaire ?\nSi une réponse cloche, pas de trade. Le marché sera encore là demain.'),
          Dv('d3','Devoir : trois setups commentés','45 min','Choisis trois séances de la semaine. Pour chacune : le contexte, l’entrée, le stop, la sortie, et ce que tu referais. Mets le lien de tes captures ou de ta séance publiée.')]}]},
    {id:'c3',t:'Le mental du trader',sous:'Le journal, le tilt, la routine : ce qui sépare un compte financé d’un compte perdu.',niveau:'Tous niveaux',teinte:'#5E5CE6',formateur:'Sonia Mercier',
      objectifs:['Tenir ton journal dans Minotor','Reconnaître le tilt avant qu’il coûte','Installer une routine du soir'],
      modules:[
        {id:'m4',t:'Le mental',lecons:[
          V('l41','Tenir son journal dans Minotor','10 min','Saisir sa séance, le débrief, la vidéo.'),
          V('l42','Reconnaître le tilt','13 min','Les signes, et quoi faire.'),
          Lc('l43','La routine du soir','3 min','Dix minutes après la clôture, chaque jour.\n- Saisis ta séance dans Minotor, même une séance sans trade.\n- Écris une phrase sur ce que tu as bien fait.\n- Écris une phrase sur ce que tu changes demain.\n- Ferme la plateforme. La journée est finie.'),
          Q('q4','Quiz : le mental','3 min',[
            {q:'Deux pertes d’affilée dans la séance :',c:['On reprend plus gros pour se refaire','On applique la règle des deux trades : on s’arrête','On change de marché'],b:1,x:'Deux pertes, c’est la fin de la séance : la suivante se joue demain.'},
            {q:'Le meilleur moment pour écrire son débrief :',c:['Le lendemain matin','Juste après la séance, sur les faits','En fin de semaine'],b:1,x:'À chaud sur les faits, avant que la mémoire n’arrange l’histoire.'}])]}]}]};
}
function ecSalonsDemo(E,staff,now){
  var H=36e5,K=staff[0],S2=staff[1],u=function(i){return E[i]};
  var m=function(sid,qui,texte,il,o){o=o||{};return Object.assign({id:sid+'-'+Math.round(il*100),uid:qui.uid,pseudo:qui.pseudo,role:qui.titre?'formateur':'eleve',texte:texte,cree:now-il*H,reac:{}},o)};
  var R=function(o){var r={};Object.keys(o).forEach(function(k){r[k]={};o[k].forEach(function(id){r[k][id]=1})});return r};
  var salons=[
    {id:'annonces',t:'annonces',cat:'Informations',desc:'Les annonces de l’équipe. Seuls les formateurs y écrivent.',equipe:true},
    {id:'regles',t:'règles-et-bienvenue',cat:'Informations',desc:'Comment fonctionne l’école',equipe:true},
    {id:'general',t:'général',cat:'Discussions',desc:'Tout ce qui concerne l’école'},
    {id:'questions',t:'questions-cours',cat:'Discussions',desc:'Une question sur une leçon ? Pose-la depuis la leçon.'},
    {id:'setups',t:'setups',cat:'Trading',desc:'Tes captures, avant ou après l’entrée'},
    {id:'resultats',t:'résultats',cat:'Trading',desc:'Challenges réussis, payouts, belles séances'},
    {id:'mental',t:'mental',cat:'Trading',desc:'Le tilt, la routine, les jours difficiles'}];
  var msgs={
    annonces:[
      m('annonces',K,'Bienvenue à la **Promo Novembre** ! Commencez par le cours « Les fondations du trader de prop firm », puis rendez le devoir sur votre plan de risque avant le 15.',150,{epingle:true,reac:R({'🔥':['demo-0','demo-4','demo-9','demo-12'],'🙏':['demo-10','demo-11']})}),
      m('annonces',K,'Nouveau cours en ligne : **La stratégie d’ouverture du Nasdaq**. 6 leçons, un quiz et un devoir. Le live de jeudi s’appuie dessus.',52,{reac:R({'🔥':['demo-0','demo-1','demo-6','demo-9','demo-14'],'👀':['demo-4']})}),
      m('annonces',K,'Live de débrief **jeudi à 18 h 30** : on reprend vos séances de la semaine autour du NFP. Postez vos captures dans #setups avant mercredi soir.',5,{epingle:true,reac:R({'👍':['demo-0','demo-4','demo-9','demo-6','demo-10','demo-1']})})],
    regles:[
      m('regles',K,'Les règles de l’école :\n1. On partage des faits, pas des promesses de gains.\n2. Aucun signal d’entrée ici : on apprend à lire le marché, pas à copier.\n3. Les montants restent privés, sauf si vous choisissez de les montrer.\n4. Une question sur une leçon ? Le bouton « Poser une question » sous la vidéo l’envoie dans #questions-cours.',400,{epingle:true,reac:R({'👍':['demo-0','demo-1','demo-2','demo-3','demo-4','demo-6','demo-9']})})],
    general:[
      m('general',u(10),'Bonjour à tous ! Quelqu’un suit le live de jeudi depuis le téléphone ? Le son coupait la semaine dernière.',30),
      m('general',S2,'@Emma Petit le lien du live s’ouvre aussi dans l’appli. Si ça coupe, le replay arrive dans les cours le soir même.',29.5,{rep:{pseudo:'Emma Petit',texte:'Bonjour à tous ! Quelqu’un suit le live de jeudi depuis le téléphone ?'}}),
      m('general',u(10),'Parfait, merci Sonia 🙏',29.4),
      m('general',u(4),'Petit rappel pour la promo : le devoir « trois setups commentés » est à rendre avant dimanche.',6,{reac:R({'👍':['demo-14','demo-16'],'🙏':['demo-10']})}),
      m('general',u(14),'Merci Sofia, j’allais l’oublier.',5.8),
      m('general',u(0),'Je viens de finir le quiz sur le setup d’ouverture, la question sur le NFP m’a eue 😅',1.2,{reac:R({'💯':['demo-4']})})],
    questions:[
      m('questions',u(1),'Vous placez le stop sous la mèche ou sous le corps de la bougie de rejet ?',75,{lecon:{id:'l23',t:'Placer son stop'}}),
      m('questions',K,'Sous la mèche, avec un tick de marge. Le corps, c’est trop serré sur le Nasdaq à l’ouverture. On le revoit jeudi en live.',74,{rep:{pseudo:'Yanis Kaci',texte:'Vous placez le stop sous la mèche ou sous le corps ?'},reac:R({'👍':['demo-1','demo-7','demo-12']})}),
      m('questions',u(12),'Si mon drawdown restant est de 900 $, je reste à 2 contrats MNQ ou je descends à 1 ?',20,{lecon:{id:'l21',t:'Ton risque par trade'}}),
      m('questions',K,'@Jade Fontaine à 900 $ restants, 1 contrat. On remonte quand le drawdown est revenu au-dessus de la moitié.',19.5,{rep:{pseudo:'Jade Fontaine',texte:'Si mon drawdown restant est de 900 $…'},reac:R({'🎯':['demo-12','demo-2']})})],
    setups:[
      m('setups',u(9),'Ouverture de ce matin : rejet sur le plus haut de la veille, entrée à la clôture de la bougie de 5 minutes, stop un tick au-dessus de la mèche. Sortie au premier objectif.',8,{reac:R({'🔥':['demo-0','demo-6','demo-f'],'🎯':['demo-4','demo-14']})}),
      m('setups',K,'Propre, Rayan. Exactement le setup de la leçon 2. Une seule chose : tu aurais pu laisser courir la moitié jusqu’au deuxième objectif.',7.5,{rep:{pseudo:'Rayan Saidi',texte:'Ouverture de ce matin : rejet sur le plus haut de la veille…'}}),
      m('setups',u(7),'Je ne l’ai pas pris parce que l’ISM sortait 10 minutes après. Bonne décision ?',3,{reac:R({'👍':['demo-f2']})}),
      m('setups',S2,'@Hugo Lefèvre oui : la checklist d’avant-entrée, question 1. Pas de trade dans les 15 minutes avant une annonce forte.',2.6)],
    resultats:[
      m('resultats',u(6),'Challenge Lucid 50K validé ce matin ! Merci pour le module sur la gestion du risque, ça a tout changé.',26,{reac:R({'🔥':['demo-0','demo-1','demo-9','demo-4','demo-10','demo-14','demo-f'],'💯':['demo-f2','demo-3']})}),
      m('resultats',K,'Énorme Clara. Maintenant, la discipline du financé : même plan, même taille.',25.5,{rep:{pseudo:'Clara Vidal',texte:'Challenge Lucid 50K validé ce matin !'}}),
      m('resultats',u(9),'Troisième payout certifié sur Take Profit Trader. Toujours la même routine : plan le matin, stop respecté, je coupe à 11 h.',48,{reac:R({'🔥':['demo-0','demo-6','demo-f'],'🙏':['demo-2']})})],
    mental:[
      m('mental',u(2),'Trois pertes d’affilée cette semaine, je sens que je force. Des conseils ?',22),
      m('mental',S2,'@Léa Martin c’est le bon réflexe de l’écrire. Règle des deux trades jusqu’à vendredi, et on fait un point en individuel. Regarde aussi « Reconnaître le tilt ».',21,{rep:{pseudo:'Léa Martin',texte:'Trois pertes d’affilée cette semaine, je sens que je force.'},reac:R({'🙏':['demo-2'],'👍':['demo-10','demo-5']})})]};
  return {salons:salons,msgs:msgs};
}
function ecLivesDemo(now){
  var a=function(jour,h,mi){var d=new Date(now);d.setHours(h,mi,0,0);var n=(jour-d.getDay()+7)%7;if(n===0&&d.getTime()<now)n=7;d.setDate(d.getDate()+n);return d.getTime()};
  return [
    {id:'v1',t:'Débrief de la semaine du NFP',quand:a(4,18,30),duree:60,lien:'',hote:'Karim Belkacem',desc:'On reprend vos séances de la semaine. Postez vos captures dans #setups avant mercredi soir.'},
    {id:'v2',t:'Séance en direct : l’ouverture du Nasdaq',quand:now-14*6e4,duree:90,lien:'',hote:'Karim Belkacem',desc:'Le plan du matin, puis l’ouverture en direct, commentée trade par trade.'},
    {id:'v3',t:'Atelier mental : après une perte',quand:a(3,19,0),duree:45,lien:'',hote:'Sonia Mercier',desc:'Les jours difficiles, et comment ne pas les faire durer.'},
    {id:'v0',t:'Lancement de la Promo Novembre',quand:now-6*864e5,duree:60,lien:'',hote:'Karim Belkacem',desc:'Le programme, les règles de l’école, vos premiers objectifs.',replay:'l31'}];
}

/* ══ 2. Les lectures : avancement, formation, alertes ══ */
function ecEleves(){return EC.D?EC.D.eleves.filter(function(e){return e.statut==='accepte'}):[]}
function ecAttente(){return EC.D?EC.D.eleves.filter(function(e){return e.statut==='attente'}):[]}
function ecStaff(){return EC.D&&EC.D.ecole.staff||[]}
// Le catalogue : une liste de cours (l'ancien format, un seul cours en modules, devient un cours).
function ecNormCours(c){
  c=c||{};if(Array.isArray(c.cours))return {cours:c.cours};
  if(Array.isArray(c.modules)&&c.modules.length)return {cours:[{id:'c1',t:'La formation',sous:'',niveau:'Tous niveaux',teinte:'#64D2FF',objectifs:[],modules:c.modules}]};
  return {cours:[]};
}
function ecCatalogue(){return EC.D&&EC.D.cours&&EC.D.cours.cours||[]}
function ecTrouveCours(cid){return ecCatalogue().find(function(c){return c.id===cid})||null}
function ecLeconsDe(c){var L=[];(c&&c.modules||[]).forEach(function(m){(m.lecons||[]).forEach(function(l){L.push(Object.assign({c:c,m:m},l))})});return L}
function ecLecons(){var L=[];ecCatalogue().forEach(function(c){L=L.concat(ecLeconsDe(c))});return L}
function ecTrouveLecon(lid){return ecLecons().find(function(l){return l.id===lid})||null}
function ecLeconBrute(lid){var r=null;ecCatalogue().forEach(function(c){(c.modules||[]).forEach(function(m){(m.lecons||[]).forEach(function(l){if(l.id===lid)r={c:c,m:m,l:l}})})});return r}
function ecType(l){return l.type||'video'}
// Une correction compte si elle est plus récente que le rendu (un devoir renvoyé repasse « en correction »).
function ecDevoirEtat(e,lid){
  var d=e&&e.devoirs&&e.devoirs[lid];if(!d||!d.rendu)return 'arendre';
  var c=e.corrections&&e.corrections[lid];return c&&c.quand>=d.rendu?c.etat:'attente';
}
function ecQuizOk(e,lid){var q=e&&e.quiz&&e.quiz[lid];return !!(q&&q.n&&q.s/q.n>=EC_SEUIL_QUIZ)}
function ecFait(e,l){
  if(!e)return false;var t=ecType(l);
  if(t==='quiz')return ecQuizOk(e,l.id);
  if(t==='devoir')return ecDevoirEtat(e,l.id)!=='arendre';
  return !!(e.vus&&e.vus[l.id]);
}
function ecQuand(e,l){var t=ecType(l);return t==='quiz'?(e.quiz&&e.quiz[l.id]||{}).quand||0:t==='devoir'?(e.devoirs&&e.devoirs[l.id]||{}).rendu||0:(e.vus&&e.vus[l.id])||0}
function ecPctCours(e,c){var L=ecLeconsDe(c);return L.length?L.filter(function(l){return ecFait(e,l)}).length/L.length:0}
function ecCoursPct(e){var L=ecLecons();return L.length?L.filter(function(l){return ecFait(e,l)}).length/L.length:0}
function ecCertifie(e,c){var L=ecLeconsDe(c);return L.length>0&&L.every(function(l){return ecFait(e,l)&&(ecType(l)!=='devoir'||ecDevoirEtat(e,l.id)==='valide')})}
function ecCertQuand(e,c){return ecLeconsDe(c).reduce(function(m,l){var q=ecType(l)==='devoir'?((e.corrections||{})[l.id]||{}).quand||0:ecQuand(e,l);return Math.max(m,q)},0)}
function ecQuizMoy(e){var Q=Object.keys(e.quiz||{}).map(function(k){return e.quiz[k]}).filter(function(q){return q.n});return Q.length?Q.reduce(function(s,q){return s+q.s/q.n},0)/Q.length:null}
function ecDerniereLecon(e){return ecLecons().reduce(function(m,l){return Math.max(m,ecQuand(e,l))},0)}
function ecProchaineDe(e,c){return ecLeconsDe(c).find(function(l){return !ecFait(e,l)})||null}
function ecDuree0(c){return ecLeconsDe(c).reduce(function(s,l){return s+ecMin(l.d)},0)}
function ecDureeTxt(m){return m>=60?Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):''):m+' min'}
// Le compte qui compte : un financé actif d'abord, puis le challenge le plus avancé.
function ecPrincipal(e){
  var C=(e.comptes||[]).filter(function(c){return c.st!=='blown'});
  if(!C.length)return (e.comptes||[])[0]||null;
  C.sort(function(a,b){return (b.ph==='funded')-(a.ph==='funded')||(b.st==='passed')-(a.st==='passed')||b.pct-a.pct});
  return C[0];
}
function ecEtat(e){
  var c=ecPrincipal(e);if(!c)return {t:'Sans compte',k:'neu'};
  if((e.comptes||[]).every(function(x){return x.st==='blown'}))return {t:'Compte perdu',k:'neg'};
  if(c.st==='passed')return {t:'Challenge réussi',k:'pos'};
  if(c.ph==='funded')return {t:'Financé',k:'pos'};
  return {t:'En challenge',k:'neu'};
}
function ecInactif(e){return Math.floor((Date.now()-(e.derniere||0))/864e5)}
function ecSerie(e){var n=0,J=e.jours||[];for(var i=J.length-1;i>=0;i--){if(J[i]==null)continue;if(J[i]===-1)n++;else break}return n}
function ecRetard(e){var p=ecCoursPct(e);if(p>=1||!ecLecons().length)return 0;var d=ecDerniereLecon(e);return d?Math.floor((Date.now()-d)/864e5):99}
// Ce qui demande le regard du formateur (rouge : le compte est en danger ; orange : à relancer), puis les bonnes nouvelles.
function ecAlertes(e){
  var A=[],inact=ecInactif(e),se=ecSerie(e),rt=ecRetard(e);
  (e.comptes||[]).forEach(function(x){if(x.st==='active'&&x.marge!=null&&x.marge<.25)A.push({k:'neg',p:3,t:'Drawdown à '+Math.round(x.marge*100)+' % de la limite',s:x.nom})});
  if((e.comptes||[]).length&&(e.comptes||[]).every(function(x){return x.st==='blown'}))A.push({k:'neg',p:3,t:'Compte perdu',s:'À reprendre en séance individuelle'});
  if(se>=3)A.push({k:'neg',p:2,t:se+' séances perdantes d’affilée',s:'Risque de tilt'});
  if(inact>=7)A.push({k:'ora',p:1,t:'Pas de séance depuis '+inact+' jours',s:'À relancer'});
  if(e.disc&&e.disc<55)A.push({k:'ora',p:1,t:'Discipline à '+e.disc+' %',s:'Règles du jour peu suivies'});
  if(rt>=10)A.push({k:'ora',p:1,t:rt>=99?'N’a pas commencé les cours':'Aucune leçon depuis '+rt+' jours',s:'Formation à '+Math.round(ecCoursPct(e)*100)+' %'});
  return A;
}
function ecBonnes(e){
  var B=[];
  if(e.recent)B.push({t:'Challenge réussi',s:(ecPrincipal(e)||{}).firme||''});
  if(e.payRecent)B.push({t:'Payout certifié',s:'Le '+(e.payouts||1)+(e.payouts>1?'e':'er')+' de son parcours'});
  var c=ecPrincipal(e);if(c&&c.st==='active'&&c.pct>=.85)B.push({t:(c.ph==='funded'?'Payout':'Objectif')+' à '+Math.round(c.pct*100)+' %',s:c.nom});
  ecCatalogue().forEach(function(cr){if(ecCertifie(e,cr)&&Date.now()-ecCertQuand(e,cr)<14*864e5)B.push({t:'Certificat obtenu',s:cr.t})});
  return B;
}
function ecAttention(e){return ecAlertes(e).reduce(function(s,a){return s+a.p},0)}
function ecKpis(){
  var E=ecEleves(),n=E.length,act=E.filter(function(e){return ecInactif(e)<7}).length;
  var ch=0,fi=0,ok=0,tent=0,po=0,disc=0;
  E.forEach(function(e){(e.comptes||[]).forEach(function(c){if(c.ph==='funded'&&c.st==='active')fi++;else if(c.ph==='challenge'&&c.st==='active')ch++;
    if(c.ph==='challenge'){if(c.st==='passed'){ok++;tent++}else if(c.st==='blown')tent++}});po+=e.payouts||0;disc+=e.disc||0});
  // la réussite : les challenges réussis parmi ceux qui sont terminés (réussis ou perdus), plus les financés nés d'un challenge
  E.forEach(function(e){(e.comptes||[]).forEach(function(c){if(c.ph==='funded'){ok++;tent++}})});
  return {n:n,act:act,ch:ch,fi:fi,po:po,reussite:tent?ok/tent:0,disc:n?Math.round(disc/n):0};
}
// Les devoirs rendus qui attendent la correction (pour le formateur).
function ecACorriger(){var A=[];ecEleves().forEach(function(e){Object.keys(e.devoirs||{}).forEach(function(lid){var l=ecTrouveLecon(lid);if(l&&ecDevoirEtat(e,lid)==='attente')A.push({e:e,l:l,d:e.devoirs[lid]})})});return A.sort(function(a,b){return a.d.rendu-b.d.rendu})}
function ecCorriges(){var A=[];ecEleves().forEach(function(e){Object.keys(e.devoirs||{}).forEach(function(lid){var l=ecTrouveLecon(lid),s=ecDevoirEtat(e,lid);if(l&&(s==='valide'||s==='refaire'))A.push({e:e,l:l,d:e.devoirs[lid],c:e.corrections[lid]})})});return A.sort(function(a,b){return b.c.quand-a.c.quand})}
function ecMesDevoirs(){var m=ecMoiEleve();return ecLecons().filter(function(l){return ecType(l)==='devoir'}).map(function(l){return {l:l,s:ecDevoirEtat(m,l.id)}})}
function ecLives(){return (EC.D&&EC.D.ecole.lives||[]).slice().sort(function(a,b){return a.quand-b.quand})}
function ecLiveEtat(v){var t=Date.now();return t<v.quand?'avenir':t<v.quand+(v.duree||60)*6e4?'direct':'passe'}
function ecProchainLive(){return ecLives().find(function(v){return ecLiveEtat(v)!=='passe'})||null}
function ecSalons(){return EC.D&&EC.D.ecole.salons||[]}
function ecMsgs(sid){return (EC.D&&EC.D.msgs&&EC.D.msgs[sid])||[]}
function ecDernierMsg(sid){var M=ecMsgs(sid),t=M.length?M[M.length-1].cree:0;return Math.max(t,(EC.D&&EC.D.dernier&&EC.D.dernier[sid])||0)}
function ecLuCle(){return 'ec-lu-'+(EC.D?EC.D.ecole.id:'')}
function ecLu(){try{return JSON.parse(localStorage.getItem(ecLuCle())||'{}')||{}}catch(_){return {}}}
function ecMarquerLu(sid){var L=ecLu();L[sid]=Date.now();try{localStorage.setItem(ecLuCle(),JSON.stringify(L))}catch(_){}}
function ecNonLu(sid){
  var L=ecLu(),d=ecDernierMsg(sid);
  // la première visite : la démo montre des salons non lus, une vraie école commence à jour
  if(L[sid]==null)return EC.D&&EC.D.demo&&['annonces','general','setups'].indexOf(sid)>=0?(sid==='general'?2:1):0;
  var me=ecMoi().uid;return ecMsgs(sid).filter(function(m){return m.cree>L[sid]&&m.uid!==me}).length||(d>L[sid]&&!ecMsgs(sid).length?1:0);
}
function ecMention(sid){var p=ecMoi().pseudo,L=ecLu();if(!p)return false;return ecMsgs(sid).some(function(m){return m.cree>(L[sid]||0)&&m.texte.indexOf('@'+p)>=0})}

/* ══ 3. Le rendu : la porte, le bandeau, l'espace (rubriques et salons à gauche, la page au centre) ══ */
function ecHote(){return document.getElementById('ec')}
function ecVue(){return EC.lecon?'lecon':EC.cours?'cours1':EC.eleve&&EC.role==='formateur'?'eleve':EC.onglet==='salon'&&EC.salon?'salon':EC.onglet}
function ecRendre(){
  var h=ecHote();if(!h)return;
  if(!EC.src){
    var d=typeof getUserData==='function'?getUserData()||{}:{};
    if(d.ecole&&d.ecole.eid&&!EC.err){EC.src='reel';EC.role=d.ecole.role==='eleve'?'eleve':'formateur';ecCharger();}
  }
  if(!EC.src){if(typeof ecSimStop==='function')ecSimStop();ecEcouter(null);h.innerHTML=ecSeuilHTML();ecAnimer(h);return}
  if(!EC.D){h.innerHTML='<div class="ec-charge"><span class="ec-sp" aria-hidden="true"></span>Ouverture de ton école…</div>';return}
  var f=EC.role==='formateur';
  if(!f&&['eleves','reglages','formation'].indexOf(EC.onglet)>=0)EC.onglet='apercu';
  if(f&&EC.onglet==='parcours')EC.onglet='apercu';
  if(f&&['partage','certificats'].indexOf(EC.onglet)>=0)EC.onglet='apercu';
  if(EC.onglet==='salon'&&!ecSalons().some(function(s){return s.id===EC.salon}))EC.onglet='apercu';
  var v=ecVue(),corps;
  if(v==='lecon')corps=ecLeconHTML();
  else if(v==='cours1')corps=ecCoursPageHTML();
  else if(v==='eleve')corps=ecFicheHTML();
  else if(v==='salon')corps=ecSalonHTML();
  else corps=({apercu:f?ecApercuHTML:ecMonEcoleHTML,eleves:ecElevesHTML,cours:ecCatalogueHTML,devoirs:f?ecDevoirsFHTML:ecDevoirsEHTML,lives:ecLivesHTML,
    formation:ecFormationHTML,certificats:ecCertificatsHTML,reglages:ecReglagesHTML,partage:ecPartageHTML,
    amphi:typeof ecAmphiHTML==='function'?ecAmphiHTML:null,parcours:typeof ecParcoursHTML==='function'?ecParcoursHTML:null}[EC.onglet]||(f?ecApercuHTML:ecMonEcoleHTML))();
  ecEcouter(v==='salon'?EC.salon:v==='amphi'?'amphi':null);
  if(v==='salon')ecMarquerLu(EC.salon);
  h.innerHTML=ecHeroHTML()+'<div class="ec-app'+(EC.menu?' menu':'')+(v==='salon'?' en-salon':'')+(v==='salon'&&EC.membres?' avec-membres':'')+(v==='amphi'?' en-amphi':'')+'" style="--ec-k:'+(typeof ecCouleur==='function'?ecCouleur():'#5E5CE6')+'">'
    +ecSideHTML()+'<main class="ec-main" id="ec-main">'+ecBarreHTML(v)+'<div class="ec-page" id="ec-pan">'+corps+'</div></main>'
    +(EC.menu?'<button type="button" class="ec-voile" aria-label="Fermer le menu de l’école" onclick="ecMenu(false)"></button>':'')+'</div>';
  ecAnimer(h);ecApres(v);
}
function ecAnimer(h){
  if(ecCalme())return;
  h.querySelectorAll('[data-ec-n]').forEach(function(el){
    var cible=+el.getAttribute('data-ec-n'),suf=el.getAttribute('data-ec-s')||'',t0=performance.now(),D=900;
    if(!isFinite(cible)||cible===0){el.textContent=cible+suf;return}
    el.textContent='0'+suf;
    (function pas(t){var p=Math.min(1,(t-t0)/D),e=1-Math.pow(1-p,3);el.textContent=Math.round(cible*e)+suf;if(p<1)requestAnimationFrame(pas)})(t0);
  });
}
// Après le rendu : le fil d'un salon descend au dernier message, les vidéos importées se chargent, le compte à rebours tourne.
function ecApres(v){
  if(v==='salon'){var fl=document.getElementById('ec-fil');if(fl)fl.scrollTop=fl.scrollHeight}
  document.querySelectorAll('#ec video[data-mv]').forEach(function(x){ecMonterVideo(x)});
  ecRebours();
  if(typeof ecPlusApres==='function')ecPlusApres(v);
}
var ecReboursT=null;
function ecRebours(){
  clearInterval(ecReboursT);
  var maj=function(){var L=document.querySelectorAll('#ec [data-ec-rebours]');if(!L.length){clearInterval(ecReboursT);return}
    L.forEach(function(el){var t=+el.getAttribute('data-ec-rebours')-Date.now();if(t<=0){el.textContent='Maintenant';return}
      var j=Math.floor(t/864e5),h=Math.floor(t%864e5/36e5),m=Math.floor(t%36e5/6e4),s=Math.floor(t%6e4/1e3);
      el.innerHTML=(j?'<b>'+j+'</b><i>j</i>':'')+'<b>'+String(h).padStart(2,'0')+'</b><i>h</i><b>'+String(m).padStart(2,'0')+'</b><i>min</i>'+(j?'':'<b>'+String(s).padStart(2,'0')+'</b><i>s</i>')})};
  maj();ecReboursT=setInterval(maj,1000);
}
function ecN(v,suf){return '<b data-ec-n="'+v+'"'+(suf?' data-ec-s="'+suf+'"':'')+'>'+v+(suf||'')+'</b>'}
function ecAn(p,o){return typeof apAnneau==='function'?apAnneau(Math.max(0,Math.min(1,p||0)),o):''}
function ecProg(p,o){return typeof apProg==='function'?apProg(Math.max(0,Math.min(1,p||0)),o):''}

// La porte d'entrée : formateur, élève, ou la démo.
function ecSeuilHTML(){
  var err=EC.err?'<div class="ec-err" role="status">'+ecSF('exclamationmark_triangle')+'<span>'+ecE(EC.err)+'</span></div>':'';
  return '<section class="ec-seuil">'
    +'<div class="ec-seuil-h">'
      +'<b class="ec-mot" aria-hidden="true">ÉCOLE</b>'
      +'<span class="ec-sur">Minotor pour les écoles de trading</span>'
      +'<h1 class="ec-h1">Ton école de trading,<br><span>en entier, dans Minotor.</span></h1>'
      +'<p class="ec-lead">Tes cours en vidéo, tes quiz et tes devoirs corrigés. Tes salons pour faire vivre la communauté. Et ce qu’aucune plateforme de cours ne sait faire : l’avancement réel de chaque élève sur ses challenges et ses comptes financés.</p>'
      +'<div class="ec-seuil-trois" aria-hidden="true">'
        +'<span>'+ecSF('play_circle')+'Formation</span><span>'+ecSF('chat_bubble')+'Communauté</span><span>'+ecSF('chart_bar')+'Suivi des comptes</span></div>'
    +'</div>'+err
    +'<div class="ec-portes">'
      +'<button type="button" class="ec-porte or" onclick="ecCreer()"><span class="ec-porte-i">'+ecSF('person_badge_plus')+'</span><b>Je suis formateur</b><span>Crée ton école, importe tes cours, invite tes élèves avec un code et choisis qui entre.</span><em>Créer mon école</em></button>'
      +'<button type="button" class="ec-porte" onclick="ecRejoindre()"><span class="ec-porte-i">'+ecSF('person_crop_circle_badge_plus')+'</span><b>Je suis élève</b><span>Ton formateur t’a donné un code : rejoins ton école, ses cours et ses salons.</span><em>Rejoindre avec un code</em></button>'
      +'<button type="button" class="ec-porte" onclick="ecDemoOuvrir()"><span class="ec-porte-i">'+ecSF('sparkles')+'</span><b>Voir la démo</b><span>Minotor Academy : 18 élèves, 3 cours, 7 salons, des lives. Vue du formateur et vue de l’élève.</span><em>Ouvrir la démo</em></button>'
    +'</div>'
    +'<div class="ec-atouts">'+[
      ['play_circle','Des cours comme une vraie plateforme','Catalogue, modules, vidéos importées ou liées, chapitres, quiz notés, devoirs corrigés, certificats.'],
      ['chat_bubble','Des salons en direct','#annonces, #questions, #setups : réponses, réactions, mentions, images, messages épinglés.'],
      ['dot_radiowaves_left_right','Les lives','Le programme des directs, le compte à rebours, le lien pour entrer, le replay dans les cours.'],
      ['chart_bar','Le suivi des comptes','Chaque challenge et chaque financé de chaque élève, les alertes avant la casse, le pouls de la classe.'],
      ['lock_shield','Le respect de l’élève','Par défaut, l’école voit l’avancement, jamais l’argent. Il choisit de montrer ses montants.']
    ].map(function(a,i){return '<div class="ec-atout ec-in" style="--i:'+i+'">'+ecSF(a[0])+'<b>'+a[1]+'</b><span>'+a[2]+'</span></div>'}).join('')+'</div>'
  +'</section>';
}
function ecHeroHTML(){
  var e=EC.D.ecole,f=EC.role==='formateur';
  var bascule=EC.D.demo?'<div class="ec-seg" role="radiogroup" aria-label="Voir l’école en tant que">'+[['formateur','Formateur'],['eleve','Élève']].map(function(r){
    return '<button type="button" role="radio" aria-checked="'+(EC.role===r[0])+'" class="'+(EC.role===r[0]?'on':'')+'" onclick="ecRole(\''+r[0]+'\')">'+r[1]+'</button>'}).join('')+'</div>':'';
  var n=ecEleves().length;
  var lv=ecProchainLive(),dir=lv&&ecLiveEtat(lv)==='direct',P=typeof ecPresents==='function'?ecPresents():[];
  var vivant='<div class="ec-hero-v">'+(P.length?'<span class="ec-hero-p"><span class="ec-pile ec-pile-s" aria-hidden="true">'+P.slice(0,4).map(function(x,i){return '<span style="--i:'+i+'">'+ecAv(x.e)+'</span>'}).join('')+'</span><i class="ec-pres-d" aria-hidden="true"></i>'+P.length+' en ligne</span>':'')
    +(dir?'<button type="button" class="ec-hero-live" onclick="ecOnglet(\'amphi\')"><i class="ec-pouls-d" aria-hidden="true"></i><b>En direct</b><span>'+ecE(lv.t)+'</span>'+ecSF('chevron_right')+'</button>'
      :lv&&lv.quand-Date.now()<864e5?'<button type="button" class="ec-hero-live avenir" onclick="ecOnglet(\'amphi\')">'+ecSF('dot_radiowaves_left_right')+'<b>Live à '+ecHeure(lv.quand)+'</b><span>'+ecE(lv.t)+'</span></button>':'')+'</div>';
  return '<header class="ec-hero" style="--ec-k:'+(typeof ecCouleur==='function'?ecCouleur():'#5E5CE6')+'">'
    +'<div class="ec-hero-fond" aria-hidden="true"><i></i><i></i><i></i><svg class="ec-hero-dd" viewBox="0 0 400 200" preserveAspectRatio="none"><path d="M0 150 C60 120 90 170 140 140 S220 60 270 90 S350 40 400 60"/><path d="M0 170 C70 150 110 190 170 160 S250 100 300 120 S360 80 400 95"/></svg></div>'
    +'<div class="ec-hero-l"><span class="ec-blason" aria-hidden="true">'+ecE(ecIni(e.nom))+'</span>'
      +'<div class="ec-hero-t"><span class="ec-sur">'+(EC.D.demo?'<span class="ec-demo">Démo</span>':'')+'Ton école · '+n+' élève'+(n>1?'s':'')+' · '+ecCatalogue().length+' cours</span>'
      +'<h1 class="ec-nom">'+ecE(e.nom)+'</h1>'+(e.slogan?'<p class="ec-slogan">'+ecE(e.slogan)+'</p>':'')+vivant+'</div></div>'
    +'<div class="ec-hero-r">'+bascule
      +(f?'<button type="button" class="ec-code" onclick="ecInviter()" data-tip="Le code que tes élèves tapent pour demander à entrer">'+ecSF('link')+'<span>Code</span><b>'+ecE(e.code)+'</b></button>':'')
      +(EC.D.demo?'<button type="button" class="ec-btn" onclick="ecQuitterDemo()">Quitter la démo</button>':'')
    +'</div>'
    +'<b class="ec-mot ec-mot-h" aria-hidden="true">ÉCOLE</b>'
  +'</header>';
}
// La colonne de gauche : les rubriques, puis les salons par catégorie, puis « moi » en bas.
function ecSideHTML(){
  var f=EC.role==='formateur',v=ecVue(),att=ecAttente().length,ac=f?ecACorriger().length:0;
  var ar=f?0:ecMesDevoirs().filter(function(x){return x.s==='arendre'||x.s==='refaire'}).length,live=ecProchainLive();
  var on=function(o){return v===o||(o==='cours'&&(v==='cours1'||v==='lecon'))||(o==='eleves'&&v==='eleve')};
  var it=function(o,lib,ic,badge,ton){return '<button type="button" class="ec-nav'+(on(o)?' on':'')+'" '+(on(o)?'aria-current="page" ':'')+'onclick="ecOnglet(\''+o+'\')">'+ecSF(ic)+'<span>'+lib+'</span>'
    +(badge?'<em class="ec-nb'+(ton?' '+ton:'')+'">'+badge+'</em>':'')+'</button>'};
  var cats=[];ecSalons().forEach(function(s){var c=s.cat||'Salons';if(cats.indexOf(c)<0)cats.push(c)});
  var moi=ecMoi(),titre=f?((ecStaff().find(function(s){return s.uid===moi.uid})||{}).titre||'Formateur'):(ecMoiEleve()||{}).promo||'Élève';
  return '<aside class="ec-side" id="ec-side" aria-label="Rubriques et salons de l’école">'
    +'<div class="ec-side-h"><span class="ec-blason ec-blason-s" aria-hidden="true">'+ecE(ecIni(EC.D.ecole.nom))+'</span><b>'+ecE(EC.D.ecole.nom)+'</b>'
      +'<button type="button" class="ec-x ec-side-x" aria-label="Fermer le menu" onclick="ecMenu(false)">'+ecSF('xmark')+'</button></div>'
    +'<nav class="ec-side-n">'
      +it('apercu',f?'Tableau de bord':'Accueil',f?'square_grid_2x2':'house')
      +(f?'':it('parcours','Mon parcours','map'))
      +(f?it('eleves','Élèves','person_3',att||'',att?'rouge':''):'')
      +'<span class="ec-cat">Formation</span>'
      +it('cours',f?'Les cours':'Mes cours','play_circle')
      +it('devoirs',f?'Devoirs à corriger':'Mes devoirs','doc_text',f?ac:ar,(f?ac:ar)?'ora':'')
      +it('amphi','L’amphi','waveform',live&&ecLiveEtat(live)==='direct'?'En direct':'',live&&ecLiveEtat(live)==='direct'?'or':'')
      +it('lives','Lives','dot_radiowaves_left_right')
      +(f?it('formation','Suivi de la formation','chart_bar'):it('certificats','Mes certificats','rosette'))
      +cats.map(function(c){
        return '<span class="ec-cat">'+ecE(c)+(f?'<button type="button" class="ec-cat-p" aria-label="Créer un salon dans '+ecE(c)+'" onclick="ecSalonAjouter(\''+ecA(c)+'\')">'+ecSF('plus')+'</button>':'')+'</span>'
          +ecSalons().filter(function(s){return (s.cat||'Salons')===c}).map(function(s){
            var o=v==='salon'&&EC.salon===s.id,n=o?0:ecNonLu(s.id),me=!o&&ecMention(s.id);
            return '<button type="button" class="ec-chan'+(o?' on':'')+(n?' nl':'')+'" '+(o?'aria-current="page" ':'')+'onclick="ecSalon(\''+s.id+'\')"><i aria-hidden="true">#</i><span>'+ecE(s.t)+'</span>'
              +(s.equipe?'<span class="ec-chan-l" data-tip="Seule l’équipe y écrit">'+ecSF('lock')+'</span>':'')+(me?'<em class="ec-nb rouge">@</em>':'')+'</button>'}).join('')}).join('')
    +'</nav>'
    +'<div class="ec-moi-b">'+ecAv(moi,'ec-av-s'+(f?' ec-av-f':''))+'<span><b>'+ecE(moi.pseudo)+'</b><em>'+ecE(titre)+'</em></span>'
      +'<button type="button" class="ec-x" aria-label="'+(f?'Réglages de l’école':'Ce que mon école voit')+'" data-tip="'+(f?'Réglages de l’école':'Ce que mon école voit')+'" onclick="ecOnglet(\''+(f?'reglages':'partage')+'\')">'+ecSF(f?'gear':'eye')+'</button></div>'
  +'</aside>';
}
// La barre du haut de la page : son nom, sa phrase, ses actions (comme le haut d'un salon).
function ecBarreHTML(v){
  var t='',s='',ic='',act='',f=EC.role==='formateur';
  if(v==='salon'){var sl=ecSalons().find(function(x){return x.id===EC.salon})||{},np=ecMsgs(EC.salon).filter(function(m){return m.epingle}).length;
    t=sl.t;s=sl.desc||'';ic='<i class="ec-diese" aria-hidden="true">#</i>';
    act='<button type="button" class="ec-ico'+(EC.pins?' on':'')+'" aria-pressed="'+EC.pins+'" aria-label="Messages épinglés" data-tip="Messages épinglés" onclick="ecPins()">'+ecSF('pin')+(np?'<em>'+np+'</em>':'')+'</button>'
      +'<button type="button" class="ec-ico ec-ico-mb'+(EC.membres?' on':'')+'" aria-pressed="'+EC.membres+'" aria-label="Les membres" data-tip="Les membres" onclick="ecMembresVoir()">'+ecSF('person_3')+'</button>'
      +(f&&!sl.base?'<button type="button" class="ec-ico" aria-label="Réglages du salon" data-tip="Réglages du salon" onclick="ecSalonRegler(\''+sl.id+'\')">'+ecSF('gear')+'</button>':'')}
  else{
    var T={apercu:f?['Tableau de bord','square_grid_2x2','Ta classe, ses comptes et sa formation, d’un coup d’œil']:['Accueil','house','Ta formation, ton compte, ton école'],
      amphi:['L’amphi','waveform','La salle de cours en direct : l’écran, le chat, les sondages, les mains levées'],parcours:['Mon parcours','map','Ton chemin, ton niveau, tes badges'],
      eleves:['Élèves','person_3','Choisis qui entre, suis chacun'],cours:[f?'Les cours':'Mes cours','play_circle',f?'Ton catalogue : vidéos, quiz, devoirs':'Tes cours, ta progression'],
      devoirs:[f?'Devoirs à corriger':'Mes devoirs','doc_text',f?'Les rendus de tes élèves':'À rendre, en correction, validés'],lives:['Lives','dot_radiowaves_left_right','Les directs de l’école et leurs replays'],
      formation:['Suivi de la formation','chart_bar','Qui avance, qui décroche, ce qui coince'],certificats:['Mes certificats','rosette','Un certificat par cours terminé'],
      reglages:['Réglages','gear','Ton école, ses salons, son équipe'],partage:['Ce que mon école voit','eye','Ce que tu partages avec ton école'],
      eleve:['Élève','person_crop_circle',''],cours1:['Cours','play_circle',''],lecon:['Leçon','play_circle','']}[v]||['','',''];
    t=T[0];ic=ecSF(T[1]);s=T[2];
    if(v==='eleve'){var e=ecTrouve(EC.eleve);if(e){t=e.pseudo;s=e.promo||''}}
    if(v==='cours1'||v==='lecon'){var c=ecTrouveCours(EC.cours)||((ecTrouveLecon(EC.lecon)||{}).c);if(c){t=c.t;s=c.niveau||''}}
  }
  return '<div class="ec-barre-h"><button type="button" class="ec-ico ec-burger" aria-label="Rubriques et salons" aria-expanded="'+EC.menu+'" onclick="ecMenu(true)">'+ecSF('line_horizontal_3')+'</button>'
    +'<span class="ec-barre-i">'+ic+'</span><b class="ec-barre-t">'+ecE(t)+'</b>'+(s?'<span class="ec-barre-s">'+ecE(s)+'</span>':'')+'<span class="ec-barre-a">'+act+'</span></div>';
}

/* ── Le tableau de bord du formateur ── */
function ecApercuHTML(){
  var K=ecKpis(),E=ecEleves();
  if(!E.length)return ecVideHTML();
  var tri=E.slice().sort(function(a,b){return ecAttention(b)-ecAttention(a)||((ecPrincipal(b)||{}).pct||0)-((ecPrincipal(a)||{}).pct||0)});
  var alertes=[],bonnes=[];
  tri.forEach(function(e){ecAlertes(e).forEach(function(a){alertes.push({e:e,a:a})});ecBonnes(e).forEach(function(b){bonnes.push({e:e,b:b})})});
  alertes.sort(function(x,y){return y.a.p-x.a.p});
  var ac=ecACorriger(),lv=ecProchainLive(),form=E.reduce(function(s,e){return s+ecCoursPct(e)},0)/E.length;
  var tuile=function(lib,val,sous,i){return '<div class="ec-kpi ec-in" style="--i:'+i+'"><span>'+lib+'</span>'+val+(sous?'<em>'+sous+'</em>':'')+'</div>'};
  return '<div class="ec-kpis">'
      +tuile('Élèves actifs',ecN(K.act)+'<small>/ '+K.n+'</small>','une séance ces 7 jours',0)
      +tuile('En challenge',ecN(K.ch),'comptes en cours',1)
      +tuile('Financés',ecN(K.fi),'comptes actifs',2)
      +tuile('Payouts certifiés',ecN(K.po),'depuis l’entrée à l’école',3)
      +'<div class="ec-kpi ec-kpi-an ec-in" style="--i:4">'+ecAn(K.reussite,{t:K.reussite>=.5?'pos':'ora',ep:11,w:62,c:'<b>'+Math.round(K.reussite*100)+'%</b>'})+'<div><span>Réussite</span><em>challenges terminés</em></div></div>'
      +'<div class="ec-kpi ec-kpi-an ec-in" style="--i:5">'+ecAn(form,{t:'neu',ep:11,w:62,c:'<b>'+Math.round(form*100)+'%</b>'})+'<div><span>Formation</span><em>leçons terminées</em></div></div>'
    +'</div>'
    +'<div class="ec-trio">'
      +'<button type="button" class="ec-carte-a ec-in" style="--i:0" onclick="ecOnglet(\'devoirs\')"><span class="ec-ca-i'+(ac.length?' ora':'')+'">'+ecSF('doc_text')+'</span><span><b>'+(ac.length?ac.length+' devoir'+(ac.length>1?'s':'')+' à corriger':'Aucun devoir en attente')+'</b><em>'+(ac.length?'Le plus ancien rendu '+ecIlya(ac[0].d.rendu):'Tout est corrigé')+'</em></span>'+ecSF('chevron_right')+'</button>'
      +'<button type="button" class="ec-carte-a ec-in" style="--i:1" onclick="ecOnglet(\'lives\')"><span class="ec-ca-i">'+ecSF('dot_radiowaves_left_right')+'</span><span><b>'+(lv?ecE(lv.t):'Aucun live programmé')+'</b><em>'+(lv?(ecLiveEtat(lv)==='direct'?'En direct maintenant':ecDate(lv.quand)+' à '+ecHeure(lv.quand)):'Programme le prochain')+'</em></span>'+ecSF('chevron_right')+'</button>'
      +'<button type="button" class="ec-carte-a ec-in" style="--i:2" onclick="ecOnglet(\'eleves\')"><span class="ec-ca-i'+(ecAttente().length?' ora':'')+'">'+ecSF('person_badge_plus')+'</span><span><b>'+(ecAttente().length?ecAttente().length+' demande'+(ecAttente().length>1?'s':'')+' pour entrer':'Aucune demande')+'</b><em>Tu choisis qui fait partie de ton école</em></span>'+ecSF('chevron_right')+'</button>'
    +'</div>'
    +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>La classe</h2><span>Triée par ce qui demande ton regard. L’anneau : l’avancement du compte principal.</span></div>'
      +'<div class="ec-mur">'+tri.map(function(e,i){
        var c=ecPrincipal(e),A=ecAlertes(e),k=A.length?A[0].k:'',st=ecEtat(e);
        var an=ecAn(c?c.pct:0,{t:st.k==='neg'?'neg':c&&c.ph==='funded'?'pos':'neu',ep:7,w:76,c:ecAv(e,'ec-av-m')})||ecAv(e);
        return '<button type="button" class="ec-el ec-in'+(k?' al-'+k:'')+'" style="--i:'+Math.min(i,24)+'" onclick="ecEleve(\''+ecA(e.uid)+'\')" aria-label="'+ecE(e.pseudo+', '+st.t+(c?', '+Math.round(c.pct*100)+' %':'')+(A.length?', '+A[0].t:''))+'">'
          +(k?'<i class="ec-el-pt" aria-hidden="true"></i>':'')+an
          +'<b>'+ecE(e.pseudo.split(' ')[0])+'</b><span>'+(c?Math.round(c.pct*100)+' % · '+ecE(c.ph==='funded'?'Financé':st.t==='Challenge réussi'?'Réussi':'Challenge'):'—')+'</span></button>'}).join('')+'</div>'
    +'</section>'
    +'<div class="ec-deux">'
      +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>À surveiller</h2><span>'+alertes.length+' signal'+(alertes.length>1?'s':'')+'</span></div>'
        +(alertes.length?'<ul class="ec-liste">'+alertes.slice(0,7).map(function(x,i){return '<li class="ec-in" style="--i:'+i+'"><button type="button" onclick="ecEleve(\''+ecA(x.e.uid)+'\')">'+ecAv(x.e)
          +'<span class="ec-li-t"><b>'+ecE(x.e.pseudo)+'</b><span class="ec-ton-'+x.a.k+'">'+ecE(x.a.t)+'</span></span><em>'+ecE(x.a.s||'')+'</em>'+ecSF('chevron_right')+'</button></li>'}).join('')+'</ul>'
          :'<p class="ec-calme">Rien à signaler : toute la classe est dans ses règles.</p>')+'</section>'
      +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Les bonnes nouvelles</h2><span>À féliciter</span></div>'
        +(bonnes.length?'<ul class="ec-liste">'+bonnes.slice(0,7).map(function(x,i){return '<li class="ec-in" style="--i:'+i+'"><button type="button" onclick="ecEleve(\''+ecA(x.e.uid)+'\')">'+ecAv(x.e)
          +'<span class="ec-li-t"><b>'+ecE(x.e.pseudo)+'</b><span class="ec-ton-pos">'+ecE(x.b.t)+'</span></span><em>'+ecE(x.b.s||'')+'</em>'+ecSF('chevron_right')+'</button></li>'}).join('')+'</ul>'
          :'<p class="ec-calme">Pas encore de réussite cette semaine.</p>')+'</section>'
    +'</div>'
    +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Le pouls de la classe</h2><span>Les 20 dernières séances de chacun : vert gagnante, rouge perdante, gris sans séance. Jamais de montant.</span></div>'
      +'<div class="ec-pouls" role="table" aria-label="Les séances des 20 derniers jours">'+tri.map(function(e,i){
        return '<div class="ec-pl ec-in" role="row" style="--i:'+Math.min(i,20)+'"><button type="button" role="rowheader" onclick="ecEleve(\''+ecA(e.uid)+'\')">'+ecAv(e,'ec-av-s')+'<span>'+ecE(e.pseudo)+'</span></button>'+ecJoursHTML(e.jours)+'</div>'}).join('')
      +'<div class="ec-pl ec-pl-pied" aria-hidden="true"><span></span><div class="ec-j"><em>il y a 4 semaines</em><em>aujourd’hui</em></div></div></div>'
    +'</section>'
    +ecCoursStatsHTML();
}
function ecJoursHTML(J){
  return '<div class="ec-j" role="cell">'+(J||[]).map(function(v,i){var c=v==null?'n':v>0?'g':v<0?'p':'e';
    return '<i class="ec-j-'+c+'" style="--i:'+i+'" data-tip="'+(v==null?'Pas de séance':v>0?'Séance gagnante':v<0?'Séance perdante':'Séance à l’équilibre')+'"></i>'}).join('')+'</div>';
}
function ecCoursStatsHTML(){
  var C=ecCatalogue(),E=ecEleves();if(!C.length)return '';
  return '<section class="ec-bloc"><div class="ec-bloc-h"><h2>La formation</h2><span>Pour chaque cours : les élèves qui l’ont commencé, terminé, certifiés</span><button type="button" class="ec-lien" onclick="ecOnglet(\'formation\')">Le suivi complet'+ecSF('chevron_right')+'</button></div>'
    +'<div class="ec-mods">'+C.map(function(c,i){
      var P=E.map(function(e){return ecPctCours(e,c)}),moy=E.length?P.reduce(function(s,p){return s+p},0)/E.length:0,fin=P.filter(function(p){return p>=1}).length,cert=E.filter(function(e){return ecCertifie(e,c)}).length;
      return '<button type="button" class="ec-mod ec-in" style="--i:'+i+';--ec-c:'+ecE(c.teinte||'#64D2FF')+'" onclick="ecCours(\''+c.id+'\')"><span class="ec-mod-n">'+String(i+1).padStart(2,'0')+'</span><div><b>'+ecE(c.t)+'</b><em>'+P.filter(function(p){return p>0}).length+' commencé'+(P.filter(function(p){return p>0}).length>1?'s':'')+' · '+fin+' terminé'+(fin>1?'s':'')+' · '+cert+' certifié'+(cert>1?'s':'')+'</em>'
        +ecProg(moy,{t:'neu',h:6})+'</div><b class="ec-mod-p">'+Math.round(moy*100)+'%</b></button>'}).join('')+'</div></section>';
}
function ecVideHTML(){
  return '<section class="ec-vide">'+ecSF('person_3')+'<h2>Ta classe est vide pour l’instant</h2><p>Donne ton code à tes élèves : ils demandent à entrer depuis Minotor, tu choisis qui tu acceptes. En attendant, prépare tes cours et tes salons.</p>'
    +'<div class="ec-vide-b"><button type="button" class="ec-btn or" onclick="ecInviter()">Inviter mes élèves</button><button type="button" class="ec-btn" onclick="ecOnglet(\'cours\')">Préparer mes cours</button></div></section>';
}

/* ── Les élèves ── */
function ecFiltrer(){
  var q=EC.q.trim().toLowerCase();
  return ecEleves().filter(function(e){
    if(q&&e.pseudo.toLowerCase().indexOf(q)<0)return false;
    if(EC.promo&&e.promo!==EC.promo)return false;
    var c=ecPrincipal(e);
    if(EC.filtre==='surveiller')return ecAlertes(e).length>0;
    if(EC.filtre==='challenge')return !!c&&c.ph==='challenge'&&c.st==='active';
    if(EC.filtre==='finances')return (e.comptes||[]).some(function(x){return x.ph==='funded'&&x.st==='active'});
    if(EC.filtre==='inactifs')return ecInactif(e)>=7;
    if(EC.filtre==='retard')return ecRetard(e)>=10;
    return true;
  }).sort(function(a,b){return ecAttention(b)-ecAttention(a)||a.pseudo.localeCompare(b.pseudo)});
}
function ecElevesHTML(){
  var att=ecAttente(),L=ecFiltrer(),P=EC.D.ecole.promos||[];
  var demandes=att.length?'<section class="ec-bloc ec-dem"><div class="ec-bloc-h"><h2>Demandes pour entrer</h2><span>'+att.length+' en attente · tu choisis qui fait partie de ton école</span></div>'
    +'<ul class="ec-liste">'+att.map(function(e){var c=ecPrincipal(e);return '<li class="ec-dem-l">'+ecAv(e)+'<span class="ec-li-t"><b>'+ecE(e.pseudo)+'</b><span>'+ecE(c?c.nom+' · '+(c.firme||''):'Pas encore de compte')+' · demandé '+ecIlya(e.depuis)+'</span></span>'
      +'<span class="ec-dem-b"><button type="button" class="ec-btn" onclick="ecDecider(\''+ecA(e.uid)+'\',false)">Refuser</button><button type="button" class="ec-btn or" onclick="ecDecider(\''+ecA(e.uid)+'\',true)">Accepter</button></span></li>'}).join('')+'</ul></section>':'';
  var F=[['tous','Tous'],['surveiller','À surveiller'],['challenge','En challenge'],['finances','Financés'],['inactifs','Inactifs'],['retard','En retard en cours']];
  return demandes
    +'<div class="ec-barre"><label class="ec-cherche">'+ecSF('search')+'<input type="search" placeholder="Un élève…" value="'+ecE(EC.q)+'" oninput="ecCherche(this.value)" aria-label="Chercher un élève"></label>'
      +'<div class="ec-seg ec-seg-f" role="radiogroup" aria-label="Filtrer les élèves">'+F.map(function(f){return '<button type="button" role="radio" aria-checked="'+(EC.filtre===f[0])+'" class="'+(EC.filtre===f[0]?'on':'')+'" onclick="ecFiltre(\''+f[0]+'\')">'+f[1]+'</button>'}).join('')+'</div>'
      +'<button type="button" class="ec-btn or" onclick="ecInviter()">'+ecSF('plus')+'Inviter</button></div>'
    +(P.length>1?'<div class="ec-promos">'+[''].concat(P).map(function(p){return '<button type="button" class="ec-chip'+(EC.promo===p?' on':'')+'" onclick="ecPromo(\''+ecA(p)+'\')">'+ecE(p||'Toutes les promos')+'</button>'}).join('')+'</div>':'')
    +'<div class="ec-tab-el" role="list" id="ec-liste-el">'+(L.length?L.map(ecLigneHTML).join(''):'<p class="ec-calme">Aucun élève ne correspond.</p>')+'</div>';
}
function ecLigneHTML(e,i){
  var c=ecPrincipal(e),A=ecAlertes(e),st=ecEtat(e),cp=ecCoursPct(e),in_=ecInactif(e);
  return '<button type="button" role="listitem" class="ec-ligne ec-in" style="--i:'+Math.min(i,16)+'" onclick="ecEleve(\''+ecA(e.uid)+'\')">'
    +'<span class="ec-lg-qui">'+ecAv(e)+'<span><b>'+ecE(e.pseudo)+'</b><em>'+ecE(e.promo||'')+'</em></span></span>'
    +'<span class="ec-lg-cpt">'+(e.comptes||[]).slice(0,3).map(function(x){return typeof cptLogo==='function'?cptLogo(x.firme,'ec-lg'):''}).join('')+'<span><b>'+ecE(c?c.nom:'—')+'</b><em class="ec-ton-'+st.k+'">'+ecE(st.t)+'</em></span></span>'
    +'<span class="ec-lg-av"><em>'+(c&&c.ph==='funded'?'Vers le payout':'Objectif')+'</em>'+ecProg(c?c.pct:0,{t:st.k==='neg'?'neg':'neu',h:6})+'<b>'+(c?Math.round(c.pct*100):0)+'%</b></span>'
    +'<span class="ec-lg-j">'+ecJoursHTML((e.jours||[]).slice(-10))+'</span>'
    +'<span class="ec-lg-d">'+(typeof apJauge==='function'?apJauge(e.disc||0,100,{w:34,t:e.disc>=70?'neu':'ora',txt:e.disc||0,lib:'Discipline '+(e.disc||0)+' sur 100'}):'')+'</span>'
    +'<span class="ec-lg-c"><em>Cours</em><b>'+Math.round(cp*100)+'%</b></span>'
    +'<span class="ec-lg-al">'+(A.length?'<span class="ec-tag ec-tag-'+A[0].k+'">'+ecE(A[0].t)+'</span>':'<span class="ec-act">'+(in_<1?'Séance aujourd’hui':in_===1?'Séance hier':'Il y a '+in_+' j')+'</span>')+'</span>'
    +ecSF('chevron_right')+'</button>';
}

/* ── La fiche d'un élève : ses comptes, ses séances, sa formation, tes retours ── */
function ecTrouve(uid){return EC.D?EC.D.eleves.find(function(e){return e.uid===uid}):null}
function ecFicheHTML(){
  var e=ecTrouve(EC.eleve);if(!e){EC.eleve=null;return ecElevesHTML()}
  var c=ecPrincipal(e),st=ecEtat(e),A=ecAlertes(e),cp=ecCoursPct(e),gj=(e.jours||[]).filter(function(v){return v>0}).length,nj=(e.jours||[]).filter(function(v){return v!=null}).length;
  var qm=ecQuizMoy(e),C=ecCatalogue(),dl=ecDerniereLecon(e);
  var devs=ecLecons().filter(function(l){return ecType(l)==='devoir'});
  return '<button type="button" class="ec-retour" onclick="ecFermerEleve()">'+ecSF('chevron_left')+'Les élèves</button>'
    +'<section class="ec-fiche-h">'
      +(ecAn(c?c.pct:0,{t:st.k==='neg'?'neg':c&&c.ph==='funded'?'pos':'neu',ep:6,w:118,c:ecAv(e,'ec-av-l')})||ecAv(e,'ec-av-l'))
      +'<div><h2>'+ecE(e.pseudo)+'</h2><p>'+ecE(e.promo||'')+' · à l’école depuis '+ecE(ecIlya(e.depuis).replace('il y a ',''))+'</p>'
        +'<div class="ec-tags"><span class="ec-tag ec-tag-'+st.k+'">'+ecE(st.t)+'</span>'+A.map(function(a){return '<span class="ec-tag ec-tag-'+a.k+'">'+ecE(a.t)+'</span>'}).join('')
        +(e.partage&&e.partage.pnl?'<span class="ec-tag">Montants partagés</span>':'<span class="ec-tag" data-tip="L’élève n’a pas choisi de montrer ses montants à l’école">Montants privés</span>')+'</div></div>'
    +'</section>'
    +'<div class="ec-kpis">'
      +'<div class="ec-kpi ec-in" style="--i:0"><span>Comptes</span>'+ecN((e.comptes||[]).length)+'<em>'+(e.comptes||[]).filter(function(x){return x.st==='active'}).length+' actifs</em></div>'
      +'<div class="ec-kpi ec-in" style="--i:1"><span>Séances gagnantes</span>'+ecN(gj)+'<small>/ '+nj+'</small><em>sur 20 jours</em></div>'
      +'<div class="ec-kpi ec-in" style="--i:2"><span>Discipline</span>'+ecN(e.disc||0)+'<small>/ 100</small><em>règles du jour suivies</em></div>'
      +'<div class="ec-kpi ec-in" style="--i:3"><span>Formation</span>'+ecN(Math.round(cp*100),'%')+'<em>'+ecLecons().filter(function(l){return ecFait(e,l)}).length+' leçons sur '+ecLecons().length+'</em></div>'
      +'<div class="ec-kpi ec-in" style="--i:4"><span>Quiz</span>'+(qm==null?'<b>—</b>':ecN(Math.round(qm*100),'%'))+'<em>score moyen</em></div>'
      +'<div class="ec-kpi ec-in" style="--i:5"><span>Dernière leçon</span><b class="ec-kpi-t">'+(dl?ecE(ecIlya(dl)):'—')+'</b><em>'+(dl?'dans les cours':'pas encore commencé')+'</em></div>'
    +'</div>'
    +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Ses comptes</h2><span>Mis à jour à chaque séance qu’il saisit dans Minotor</span></div><div class="ec-cpts">'
      +((e.comptes||[]).length?(e.comptes||[]).map(function(x,i){
        var t=x.st==='blown'?'neg':x.st==='passed'?'pos':'neu';
        return '<div class="ec-cpt ec-in" style="--i:'+i+'">'+(typeof cptLogo==='function'?cptLogo(x.firme,'ec-lg-m'):'')
          +'<div class="ec-cpt-t"><b>'+ecE(x.nom)+'</b><em>'+ecE((x.firme||'')+' · '+(x.ph==='funded'?'Financé':'Challenge'))+'</em></div>'
          +'<span class="ec-tag ec-tag-'+t+'">'+(x.st==='blown'?'Perdu':x.st==='passed'?'Réussi':'En cours')+'</span>'
          +'<div class="ec-cpt-m"><span>'+(x.ph==='funded'?'Vers le payout':'Objectif')+'</span>'+ecProg(x.pct,{t:t==='neg'?'neg':'neu',h:7})+'<b>'+Math.round(x.pct*100)+'%</b></div>'
          +'<div class="ec-cpt-m"><span>Drawdown restant</span>'+ecProg(x.marge||0,{t:x.marge<.25?'neg':x.marge<.5?'ora':'neu',h:7})+'<b class="'+(x.marge<.25?'ec-ton-neg':'')+'">'+Math.round((x.marge||0)*100)+'%</b></div>'
          +(e.partage&&e.partage.pnl&&x.total!=null?'<div class="ec-cpt-pnl"><span>Net du compte</span><b class="'+(x.total>=0?'ec-ton-pos':'ec-ton-neg')+'">'+(x.total>=0?'+':'−')+'$'+Math.abs(x.total).toLocaleString('fr-FR')+'</b></div>':'')
        +'</div>'}).join(''):'<p class="ec-calme">Aucun compte dans Minotor pour l’instant.</p>')+'</div></section>'
    +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Ses 20 dernières séances</h2><span>'+gj+' gagnantes · '+(e.jours||[]).filter(function(v){return v<0}).length+' perdantes</span></div><div class="ec-j-grand">'+ecJoursHTML(e.jours)+'</div></section>'
    +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Sa formation</h2><span>Cours par cours : leçons, quiz, devoirs</span></div>'
      +(C.length?'<div class="ec-form-el">'+C.map(function(cr){
        var L=ecLeconsDe(cr),p=ecPctCours(e,cr),cert=ecCertifie(e,cr),nx=ecProchaineDe(e,cr);
        return '<div class="ec-fe" style="--ec-c:'+ecE(cr.teinte||'#64D2FF')+'"><div class="ec-fe-h"><span class="ec-fe-pt" aria-hidden="true"></span><b>'+ecE(cr.t)+'</b>'+(cert?'<span class="ec-tag ec-tag-pos">'+ecSF('rosette')+'Certifié</span>':'')+'<em>'+Math.round(p*100)+'%</em></div>'
          +'<div class="ec-fe-l" role="list">'+L.map(function(l){var t=ecType(l),ok=ecFait(e,l),s=t==='devoir'?ecDevoirEtat(e,l.id):'',q=t==='quiz'&&e.quiz&&e.quiz[l.id];
            var k=t==='devoir'?(s==='valide'?'g':s==='refaire'?'o':s==='attente'?'a':'n'):t==='quiz'?(q?(ecQuizOk(e,l.id)?'g':'o'):'n'):(ok?'g':'n');
            var tip=l.t+' — '+(t==='devoir'?{valide:'devoir validé',refaire:'devoir à refaire',attente:'rendu, à corriger',arendre:'pas rendu'}[s]:t==='quiz'?(q?'quiz '+q.s+' / '+q.n:'quiz pas fait'):(ok?'vue':'pas vue'));
            return '<i role="listitem" class="ec-fe-c ec-fe-'+k+' ec-fe-t-'+t+'" data-tip="'+ecE(tip)+'" aria-label="'+ecE(tip)+'"></i>'}).join('')+'</div>'
          +(nx&&p>0?'<span class="ec-fe-nx">En cours : '+ecE(nx.t)+'</span>':'')+'</div>'}).join('')+'</div>'
        +'<div class="ec-leg" aria-hidden="true"><span><i class="ec-fe-c ec-fe-g"></i>Terminé</span><span><i class="ec-fe-c ec-fe-a"></i>À corriger</span><span><i class="ec-fe-c ec-fe-o"></i>À reprendre</span><span><i class="ec-fe-c ec-fe-n"></i>Pas encore</span><span><i class="ec-fe-c ec-fe-n ec-fe-t-quiz"></i>Quiz</span><span><i class="ec-fe-c ec-fe-n ec-fe-t-devoir"></i>Devoir</span></div>'
        :'<p class="ec-calme">Pas encore de cours dans ton école.</p>')
      +(devs.some(function(l){return ecDevoirEtat(e,l.id)!=='arendre'})?'<ul class="ec-dv-mini">'+devs.filter(function(l){return ecDevoirEtat(e,l.id)!=='arendre'}).map(function(l){var s=ecDevoirEtat(e,l.id);
        return '<li><span class="ec-tag ec-tag-'+(s==='valide'?'pos':s==='refaire'?'ora':'ora')+'">'+{valide:'Validé',refaire:'À refaire',attente:'À corriger'}[s]+'</span><b>'+ecE(l.t)+'</b><em>rendu '+ecIlya(e.devoirs[l.id].rendu)+'</em>'
          +(s==='attente'?'<button type="button" class="ec-btn or" onclick="ecOnglet(\'devoirs\')">Corriger</button>':'')+'</li>'}).join('')+'</ul>':'')
    +'</section>'
    +'<div class="ec-deux">'
      +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Ses objectifs</h2><span>Fixés par toi, il les voit dans son école</span></div>'
        +'<ul class="ec-obj">'+(e.objectifs||[]).map(function(o,i){return '<li class="'+(o.fait?'fait':'')+'"><span class="ec-coche" aria-hidden="true">'+(o.fait?ecSF('checkmark_circle_fill'):'')+'</span><span>'+ecE(o.t)+'</span><button type="button" class="ec-x" aria-label="Retirer l’objectif" onclick="ecObjRetirer('+i+')">'+ecSF('xmark')+'</button></li>'}).join('')
        +'</ul><button type="button" class="ec-btn" onclick="ecObjAjouter()">'+ecSF('plus')+'Fixer un objectif</button></section>'
      +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Tes retours</h2><span>Il les lit en ouvrant son école</span></div>'
        +'<ul class="ec-retours">'+(e.retours||[]).map(function(r){return '<li><p>'+ecE(r.t)+'</p><em>'+ecIlya(r.quand)+'</em></li>'}).join('')+'</ul>'
        +'<button type="button" class="ec-btn or" onclick="ecRetour()">'+ecSF('chat_bubble')+'Écrire un retour</button></section>'
    +'</div>'
    +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Tes notes privées</h2><span>Lui ne les voit jamais</span></div>'
      +'<textarea class="ec-notes" rows="4" placeholder="Ce que tu retiens de ses séances, ce qu’il faut revoir…" onchange="ecNotes(this.value)">'+ecE(e.notes||'')+'</textarea></section>';
}

/* ══ 4. La formation : catalogue, page d'un cours, leçon (vidéo, quiz, devoir, lecture), certificats ══ */
var EC_TYPES={video:['Vidéo','play_circle'],quiz:['Quiz','checkmark_seal'],devoir:['Devoir','square_pencil'],lecture:['Lecture','doc_text']};
var EC_TEINTES_C=['#64D2FF','#BF5AF2','#5E5CE6','#66D4CF','#AC8E68','#FF6482'];
function ecMoiEleve(){
  if(EC.role!=='eleve'||!EC.D)return null;
  if(EC.D.demo)return EC.D.eleves.find(function(e){return e.uid==='demo-0'});
  return EC.D.eleves.find(function(e){return e.uid===ecMoiUid()})||null;
}
function ecMoi(){
  if(EC.D&&EC.D.demo){if(EC.role==='eleve'){var e=ecMoiEleve();return {uid:e.uid,pseudo:e.pseudo}}return EC.D.moi}
  var d=typeof getUserData==='function'?getUserData()||{}:{},p=(d.social&&d.social.pseudo)||(typeof currentUser!=='undefined'&&currentUser&&(currentUser.displayName||String(currentUser.email||'').split('@')[0]))||'Moi';
  return {uid:ecMoiUid(),pseudo:p};
}
function ecCouvHTML(c,cls){
  return '<span class="ec-couv'+(cls?' '+cls:'')+'" style="--ec-c:'+ecE(c.teinte||'#64D2FF')+'" aria-hidden="true"><i class="ec-couv-g"></i><i class="ec-couv-l"></i><b>'+ecE(ecIni(c.t))+'</b></span>';
}
function ecProchaine(){var m=ecMoiEleve();if(!m)return null;var C=ecCatalogue();
  // le cours entamé le plus récemment, sinon le premier qui n'est pas fini
  var en=C.filter(function(c){var p=ecPctCours(m,c);return p>0&&p<1}).sort(function(a,b){return ecLeconsDe(b).reduce(function(x,l){return Math.max(x,ecQuand(m,l))},0)-ecLeconsDe(a).reduce(function(x,l){return Math.max(x,ecQuand(m,l))},0)});
  var c=en[0]||C.find(function(c){return ecPctCours(m,c)<1});return c?ecProchaineDe(m,c):null}

function ecCatalogueHTML(){
  var C=ecCatalogue(),f=EC.role==='formateur',moi=ecMoiEleve(),E=ecEleves(),nx=f?null:ecProchaine();
  var tete=f?'<div class="ec-barre"><div class="ec-bloc-h"><h2>Ton catalogue</h2><span>'+C.length+' cours · '+ecLecons().length+' leçons · vidéos importées ou liées (YouTube, Vimeo, Loom, Google Drive), quiz, devoirs</span></div><button type="button" class="ec-btn or" onclick="ecCoursAjouter()">'+ecSF('plus')+'Nouveau cours</button></div>'
    :(nx?'<button type="button" class="ec-next ec-in" onclick="ecLecon(\''+nx.id+'\')" style="--ec-c:'+ecE(nx.c.teinte||'#64D2FF')+'"><span class="ec-affiche-fond" aria-hidden="true"></span><span class="ec-affiche-j">'+ecSF('play_fill')+'</span><span class="ec-next-t"><span class="ec-sur">Reprendre · '+ecE(nx.c.t)+'</span><b>'+ecE(nx.t)+'</b><em>'+ecE(EC_TYPES[ecType(nx)][0]+(nx.d?' · '+nx.d:''))+'</em></span>'
      +'<span class="ec-next-an">'+ecAn(ecPctCours(moi,nx.c),{t:'pos',ep:7,w:64,c:'<b>'+Math.round(ecPctCours(moi,nx.c)*100)+'%</b>'})+'</span></button>':'');
  if(!C.length)return tete+'<section class="ec-vide">'+ecSF('play_circle')+'<h2>Pas encore de cours</h2><p>'+(f?'Crée ton premier cours : des modules, puis des leçons en vidéo, des quiz et des devoirs.':'Ton formateur n’a pas encore publié de cours.')+'</p>'+(f?'<button type="button" class="ec-btn or" onclick="ecCoursAjouter()">Créer mon premier cours</button>':'')+'</section>';
  return tete+'<div class="ec-cat-g">'+C.map(function(c,i){
    var L=ecLeconsDe(c),p=moi?ecPctCours(moi,c):0,cert=moi&&ecCertifie(moi,c),dm=ecDuree0(c),ins=E.filter(function(e){return ecPctCours(e,c)>0}).length;
    var nq=L.filter(function(l){return ecType(l)==='quiz'}).length,nd=L.filter(function(l){return ecType(l)==='devoir'}).length;
    return '<button type="button" class="ec-cc ec-in" style="--i:'+i+'" onclick="ecCours(\''+c.id+'\')">'+ecCouvHTML(c)
      +'<span class="ec-cc-c"><span class="ec-cc-tags"><span class="ec-tag">'+ecE(c.niveau||'Tous niveaux')+'</span>'+(cert?'<span class="ec-tag ec-tag-pos">'+ecSF('rosette')+'Certifié</span>':'')+'</span>'
      +'<b>'+ecE(c.t)+'</b><em>'+ecE(c.sous||'')+'</em>'
      +'<span class="ec-cc-m">'+L.length+' leçon'+(L.length>1?'s':'')+(dm?' · '+ecDureeTxt(dm):'')+(nq?' · '+nq+' quiz':'')+(nd?' · '+nd+' devoir'+(nd>1?'s':''):'')+'</span>'
      +(f?'<span class="ec-cc-p"><span>'+ins+' élève'+(ins>1?'s':'')+' sur '+E.length+' l’ont commencé</span></span>'
        :'<span class="ec-cc-p">'+ecProg(p,{t:p>=1?'pos':'neu',h:5})+'<span>'+(p>=1?'Terminé':p>0?Math.round(p*100)+' % terminé':'Pas commencé')+'</span></span>')
      +'</span></button>'}).join('')
    +(f?'<button type="button" class="ec-cc ec-cc-nv" onclick="ecCoursAjouter()"><span class="ec-cc-plus">'+ecSF('plus')+'</span><b>Nouveau cours</b><em>Un titre, puis tes modules et tes leçons</em></button>':'')+'</div>';
}

function ecCoursPageHTML(){
  var c=ecTrouveCours(EC.cours);if(!c){EC.cours=null;return ecCatalogueHTML()}
  var f=EC.role==='formateur',moi=ecMoiEleve(),E=ecEleves(),L=ecLeconsDe(c),p=moi?ecPctCours(moi,c):0,nx=moi?ecProchaineDe(moi,c):L[0],dm=ecDuree0(c);
  var ins=E.filter(function(e){return ecPctCours(e,c)>0}).length,fin=E.filter(function(e){return ecPctCours(e,c)>=1}).length,cert=E.filter(function(e){return ecCertifie(e,c)}).length;
  var cta=f?'<div class="ec-cp-cta"><div class="ec-cp-st"><span><b>'+ins+'</b><em>l’ont commencé</em></span><span><b>'+fin+'</b><em>l’ont terminé</em></span><span><b>'+cert+'</b><em>certifiés</em></span></div>'
      +'<button type="button" class="ec-btn" onclick="ecCoursEditer()">'+ecSF('pencil')+'Modifier le cours</button><button type="button" class="ec-btn" onclick="ecModAjouter(\''+c.id+'\')">'+ecSF('plus')+'Ajouter un module</button></div>'
    :'<div class="ec-cp-cta">'+ecAn(p,{t:'pos',ep:9,w:92,c:'<b>'+Math.round(p*100)+'%</b>'})
      +(ecCertifie(moi,c)?'<button type="button" class="ec-btn or" onclick="ecOnglet(\'certificats\')">'+ecSF('rosette')+'Voir mon certificat</button>'
        :nx?'<button type="button" class="ec-btn or" onclick="ecLecon(\''+nx.id+'\')">'+ecSF('play_fill')+(p>0?'Reprendre':'Commencer le cours')+'</button><em class="ec-cp-nx">'+ecE(nx.t)+'</em>'
        :'<em class="ec-cp-nx">Toutes les leçons sont faites. Le certificat arrive quand tes devoirs sont validés.</em>')+'</div>';
  var edit=f&&EC.edit?ecCoursFormHTML(c):'';
  return '<button type="button" class="ec-retour" onclick="ecFermerCours()">'+ecSF('chevron_left')+(f?'Les cours':'Mes cours')+'</button>'
    +'<section class="ec-cp-h" style="--ec-c:'+ecE(c.teinte||'#64D2FF')+'">'+ecCouvHTML(c,'ec-couv-l')
      +'<div class="ec-cp-t"><span class="ec-sur">'+ecE(c.niveau||'Tous niveaux')+' · '+(c.modules||[]).length+' module'+((c.modules||[]).length>1?'s':'')+' · '+L.length+' leçons'+(dm?' · '+ecDureeTxt(dm):'')+'</span>'
      +'<h2>'+ecE(c.t)+'</h2>'+(c.sous?'<p>'+ecE(c.sous)+'</p>':'')+(c.formateur?'<span class="ec-cp-par">'+ecAv({pseudo:c.formateur},'ec-av-s ec-av-f')+'Avec <b>'+ecE(c.formateur)+'</b></span>':'')+'</div>'+cta+'</section>'
    +edit
    +((c.objectifs||[]).length?'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Ce que tu vas apprendre</h2></div><ul class="ec-appr">'+c.objectifs.map(function(o){return '<li>'+ecSF('checkmark')+'<span>'+ecE(o)+'</span></li>'}).join('')+'</ul></section>':'')
    +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Le programme</h2><span>'+(moi?L.filter(function(l){return ecFait(moi,l)}).length+' sur '+L.length+' faites':'Clique une leçon pour la voir ou la modifier')+'</span></div>'
      +((c.modules||[]).length?(c.modules||[]).map(function(m,mi){
        var ML=m.lecons||[],nf=moi?ML.filter(function(l){return ecFait(moi,Object.assign({c:c,m:m},l))}).length:0,md=ML.reduce(function(s,l){return s+ecMin(l.d)},0);
        return '<div class="ec-prg ec-in" style="--i:'+mi+'"><div class="ec-prg-h"><span class="ec-mod-n">'+String(mi+1).padStart(2,'0')+'</span><div><b>'+ecE(m.t)+'</b><em>'+ML.length+' leçon'+(ML.length>1?'s':'')+(md?' · '+ecDureeTxt(md):'')+(moi?' · '+nf+' / '+ML.length+' faites':'')+'</em></div>'
          +(f?'<span class="ec-module-a"><button type="button" class="ec-btn" onclick="ecLeconAjouter(\''+c.id+'\',\''+m.id+'\')">'+ecSF('plus')+'Leçon</button><button type="button" class="ec-x" aria-label="Supprimer le module" onclick="ecModRetirer(\''+c.id+'\',\''+m.id+'\')">'+ecSF('xmark')+'</button></span>':'')+'</div>'
          +'<ol class="ec-lecons">'+ML.map(function(l0){var l=Object.assign({c:c,m:m},l0);return '<li>'+ecLigneLeconHTML(l,moi,E,f)+'</li>'}).join('')+'</ol></div>'}).join('')
        :'<p class="ec-calme">'+(f?'Ajoute un premier module, puis tes leçons.':'Le programme arrive bientôt.')+'</p>')
    +'</section>'
    +(f?'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Supprimer le cours</h2><span>Ses leçons disparaissent ; les progrès des élèves aussi.</span></div><button type="button" class="ec-btn rouge-l" onclick="ecCoursRetirer(\''+c.id+'\')">Supprimer « '+ecE(c.t)+' »</button></section>':'');
}
function ecLigneLeconHTML(l,moi,E,f,cur){
  var t=ecType(l),ok=moi&&ecFait(moi,l),T=EC_TYPES[t],etat='';
  if(moi){if(t==='quiz'&&moi.quiz&&moi.quiz[l.id])etat='<span class="ec-tag'+(ecQuizOk(moi,l.id)?' ec-tag-pos':' ec-tag-ora')+'">'+moi.quiz[l.id].s+' / '+moi.quiz[l.id].n+'</span>';
    if(t==='devoir'){var s=ecDevoirEtat(moi,l.id);if(s!=='arendre')etat='<span class="ec-tag ec-tag-'+(s==='valide'?'pos':'ora')+'">'+{valide:'Validé',refaire:'À refaire',attente:'En correction'}[s]+'</span>'}}
  var n=f?E.filter(function(e){return ecFait(e,l)}).length:0;
  return '<button type="button" class="ec-lec'+(ok?' vu':'')+(cur?' cur':'')+'" onclick="ecLecon(\''+l.id+'\')"'+(cur?' aria-current="step"':'')+'><span class="ec-lec-i">'+(ok?ecSF('checkmark_circle_fill'):ecSF(T[1]))+'</span>'
    +'<span class="ec-lec-t"><b>'+ecE(l.t)+'</b><em>'+T[0]+(l.d?' · '+ecE(l.d):'')+(l.url&&t==='video'?'':t==='video'&&f?' · sans vidéo':'')+'</em></span>'+etat
    +(f?'<span class="ec-lec-v" data-tip="Les élèves qui l’ont terminée">'+n+' / '+E.length+'</span>':'')+'</button>';
}
function ecCoursFormHTML(c){
  var b=EC.br||{};
  return '<section class="ec-bloc ec-form ec-in"><div class="ec-bloc-h"><h2>Modifier le cours</h2></div>'
    +'<label class="ec-champ"><span>Titre</span><input maxlength="80" value="'+ecE(b.t)+'" oninput="ecBr(\'t\',this.value)"></label>'
    +'<label class="ec-champ"><span>Sous-titre</span><input maxlength="200" value="'+ecE(b.sous)+'" oninput="ecBr(\'sous\',this.value)"></label>'
    +'<div class="ec-champ"><span>Niveau</span><div class="ec-seg" role="radiogroup" aria-label="Niveau">'+['Débutant','Intermédiaire','Avancé','Tous niveaux'].map(function(n){return '<button type="button" role="radio" aria-checked="'+(b.niveau===n)+'" class="'+(b.niveau===n?'on':'')+'" onclick="ecBr(\'niveau\',\''+n+'\',1)">'+n+'</button>'}).join('')+'</div></div>'
    +'<div class="ec-champ"><span>Couleur de la couverture</span><div class="ec-teintes">'+EC_TEINTES_C.map(function(t){return '<button type="button" class="ec-teinte'+(b.teinte===t?' on':'')+'" style="--ec-c:'+t+'" aria-label="Couleur '+t+'" aria-pressed="'+(b.teinte===t)+'" onclick="ecBr(\'teinte\',\''+t+'\',1)"></button>'}).join('')+'</div></div>'
    +'<label class="ec-champ"><span>Ce que l’élève va apprendre (une ligne par point)</span><textarea rows="4" oninput="ecBr(\'objectifs\',this.value)">'+ecE(b.objectifs)+'</textarea></label>'
    +'<div class="ec-form-b"><button type="button" class="ec-btn" onclick="ecEditFin()">Annuler</button><button type="button" class="ec-btn or" onclick="ecCoursEnregistrer()">Enregistrer</button></div></section>';
}

/* ── Une leçon : le lecteur (ou le quiz, le devoir, la lecture), les chapitres, les notes, le programme à droite ── */
// Les sources d'une vidéo : YouTube, Vimeo, Twitch (le lecteur de la maison), Loom, Google Drive, un fichier direct, une vidéo importée.
function ecSource(u){
  u=String(u||'').trim();if(!u)return null;
  if(/^mv:/.test(u))return {k:'mv',id:u.slice(3),nom:'Vidéo importée'};
  var i=typeof vdoInfo==='function'?vdoInfo(u):null;if(i)return {k:'vdo',i:i,nom:i.nom};
  var m=/^https:\/\/(?:www\.)?loom\.com\/(?:share|embed)\/([a-f0-9]{16,40})/i.exec(u);if(m)return {k:'if',src:'https://www.loom.com/embed/'+m[1],nom:'Loom'};
  m=/^https:\/\/drive\.google\.com\/file\/d\/([\w-]{10,})/.exec(u);if(m)return {k:'if',src:'https://drive.google.com/file/d/'+m[1]+'/preview',nom:'Google Drive'};
  if(/^https:\/\/\S+\.(mp4|webm|m4v|mov)(\?\S*)?$/i.test(u))return {k:'fic',src:u,nom:'Fichier vidéo'};
  return null;
}
function ecLecteurHTML(l){
  var S=ecSource(l.url),lib='la leçon '+l.t;
  if(S&&S.k==='vdo'&&typeof vdoHTML==='function')return vdoHTML(S.i,{k:'ec-'+l.id,lib:lib});
  if(S&&S.k==='if')return '<iframe class="ec-if" src="'+ecE(S.src)+'" title="'+ecE(l.t)+'" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>';
  if(S&&(S.k==='fic'||S.k==='mv'))return '<div class="ec-vid"><video class="ec-video" controls playsinline preload="metadata"'+(S.k==='mv'?' data-mv="'+ecE(S.id)+'"':' src="'+ecE(S.src)+'"')+' onended="ecFinVideo(\''+l.id+'\')" aria-label="'+ecE('Vidéo : '+l.t)+'"></video>'
    +(S.k==='mv'?'<span class="ec-vid-ch" id="ec-vid-ch"><span class="ec-sp" aria-hidden="true"></span>Chargement de la vidéo…</span>':'')+'</div>';
  return '<div class="ec-affiche" style="--ec-c:'+ecE(l.c&&l.c.teinte||'#64D2FF')+'"><span class="ec-affiche-fond" aria-hidden="true"></span><span class="ec-affiche-j">'+ecSF('play_fill')+'</span><b>'+ecE(l.t)+'</b><em>'+(EC.D.demo?'Leçon de démonstration : la vidéo du formateur s’affiche ici':EC.role==='formateur'?'Ajoute la vidéo : un lien ou un fichier à importer':'La vidéo de cette leçon arrive bientôt')+'</em></div>';
}
function ecLeconHTML(){
  var l=ecTrouveLecon(EC.lecon);if(!l){EC.lecon=null;return ecCatalogueHTML()}
  EC.cours=null;
  var f=EC.role==='formateur',moi=ecMoiEleve(),E=ecEleves(),t=ecType(l),L=ecLeconsDe(l.c),i=L.findIndex(function(x){return x.id===l.id}),suiv=L[i+1],prec=L[i-1],ok=moi&&ecFait(moi,l);
  var corps;
  if(f&&EC.edit)corps=ecLeconFormHTML(l);
  else if(t==='quiz')corps=ecQuizHTML(l,moi);
  else if(t==='devoir')corps=ecDevoirHTML(l,moi);
  else if(t==='lecture')corps='<article class="ec-lect">'+ecTexteLong(l.texte||'')+'</article>';
  else corps='<div class="ec-ecran">'+ecLecteurHTML(l)+'</div>';
  var actions='';
  if(!(f&&EC.edit)){
    if(moi&&(t==='video'||t==='lecture'))actions+='<button type="button" class="ec-btn'+(ok?'':' or')+'" onclick="ecMarquer(\''+l.id+'\')">'+(ok?ecSF('checkmark_circle_fill')+'Terminée':ecSF('checkmark_circle')+'Marquer comme terminée')+'</button>';
    if(!f)actions+='<button type="button" class="ec-btn" onclick="ecQuestion(\''+l.id+'\')">'+ecSF('chat_bubble')+'Poser une question</button>';
    if(f)actions+='<button type="button" class="ec-btn" onclick="ecLeconEditer()">'+ecSF('pencil')+'Modifier la leçon</button><button type="button" class="ec-x" aria-label="Supprimer la leçon" onclick="ecLeconRetirer(\''+l.c.id+'\',\''+l.m.id+'\',\''+l.id+'\')">'+ecSF('trash')+'</button>';
  }
  var qui=f?E.filter(function(e){return ecFait(e,l)}):[];
  var chap=(l.chap||[]).length&&t==='video'&&!(f&&EC.edit)?'<section class="ec-bloc ec-chap"><div class="ec-bloc-h"><h2>Les chapitres</h2><span>Clique pour aller au passage</span></div><ol>'+l.chap.map(function(c){return '<li><button type="button" onclick="ecChap('+(+c.s||0)+')"><b>'+ecDuree(c.s)+'</b><span>'+ecE(c.t)+'</span></button></li>'}).join('')+'</ol></section>':'';
  return '<div class="ec-lec-g"><div class="ec-lec-main">'
    +'<button type="button" class="ec-retour" onclick="ecCours(\''+l.c.id+'\')">'+ecSF('chevron_left')+ecE(l.c.t)+'</button>'
    +corps
    +'<div class="ec-lec-tete"><div><span class="ec-sur">'+ecE(l.m.t)+' · '+EC_TYPES[t][0]+(l.d?' · '+ecE(l.d):'')+'</span><h2>'+ecE(l.t)+'</h2>'+(l.desc&&t!=='quiz'?'<p>'+ecE(l.desc)+'</p>':'')+'</div>'
      +'<div class="ec-lec-act">'+actions+'</div></div>'
    +chap
    +(f&&!EC.edit?'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Qui l’a terminée</h2><span>'+qui.length+' élève'+(qui.length>1?'s':'')+' sur '+E.length+'</span></div><div class="ec-vus-av">'+qui.slice(0,30).map(function(e){return '<button type="button" class="ec-av-b" data-tip="'+ecE(e.pseudo)+'" aria-label="'+ecE(e.pseudo)+'" onclick="ecEleve(\''+ecA(e.uid)+'\')">'+ecAv(e,'ec-av-s')+'</button>'}).join('')+(qui.length>30?'<span class="ec-av ec-av-s">+'+(qui.length-30)+'</span>':'')+(qui.length?'':'<p class="ec-calme">Personne pour l’instant.</p>')+'</div>'+(t==='quiz'?ecQuizStatsHTML(l):'')+'</section>':'')
    +(moi&&t!=='quiz'?'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Mes notes</h2><span>Pour toi seul, gardées avec la leçon</span></div><textarea class="ec-notes" rows="3" placeholder="Ce que tu retiens de cette leçon…" onchange="ecCarnet(\''+l.id+'\',this.value)">'+ecE(moi.carnet&&moi.carnet[l.id]||'')+'</textarea></section>':'')
    +'<div class="ec-lec-nav">'+(prec?'<button type="button" class="ec-suiv ec-prec" onclick="ecLecon(\''+prec.id+'\')">'+ecSF('chevron_left')+'<span>Leçon précédente</span><b>'+ecE(prec.t)+'</b></button>':'<span></span>')
      +(suiv?'<button type="button" class="ec-suiv" onclick="ecLecon(\''+suiv.id+'\')"><span>Leçon suivante</span><b>'+ecE(suiv.t)+'</b>'+ecSF('chevron_right')+'</button>':'<button type="button" class="ec-suiv" onclick="ecCours(\''+l.c.id+'\')"><span>Fin du cours</span><b>Retour au programme</b>'+ecSF('chevron_right')+'</button>')+'</div>'
  +'</div>'
  +'<aside class="ec-plan" aria-label="Le programme du cours"><div class="ec-plan-h"><b>'+ecE(l.c.t)+'</b>'+(moi?'<span>'+ecProg(ecPctCours(moi,l.c),{t:'pos',h:5})+'<em>'+Math.round(ecPctCours(moi,l.c)*100)+'%</em></span>':'')+'</div>'
    +(l.c.modules||[]).map(function(m){return '<div class="ec-plan-m"><span class="ec-cat">'+ecE(m.t)+'</span>'+(m.lecons||[]).map(function(x){var y=Object.assign({c:l.c,m:m},x);return ecLigneLeconHTML(y,moi,E,false,x.id===l.id)}).join('')+'</div>'}).join('')
  +'</aside></div>';
}
function ecTexteLong(t){
  var H='',liste=false;String(t||'').split('\n').forEach(function(li){
    if(/^\s*-\s+/.test(li)){if(!liste){H+='<ul>';liste=true}H+='<li>'+ecE(li.replace(/^\s*-\s+/,''))+'</li>'}
    else{if(liste){H+='</ul>';liste=false}if(li.trim())H+='<p>'+ecE(li)+'</p>'}});
  return H+(liste?'</ul>':'');
}
// Le quiz : une question après l'autre, les réponses vérifiées d'un coup, l'explication sous chaque question.
function ecQuizHTML(l,moi){
  var Q=(l.quiz&&l.quiz.q)||[],st=EC.quiz[l.id],prev=moi&&moi.quiz&&moi.quiz[l.id];
  if(!Q.length)return '<div class="ec-quiz"><p class="ec-calme">Ce quiz n’a pas encore de questions.</p></div>';
  if(!st&&prev){var okp=prev.s/prev.n>=EC_SEUIL_QUIZ;
    return '<div class="ec-quiz ec-quiz-res"><div class="ec-qr-h">'+ecAn(prev.s/prev.n,{t:okp?'pos':'ora',ep:10,w:96,c:'<b>'+prev.s+'/'+prev.n+'</b>'})
      +'<div><b>'+(okp?'Quiz réussi':'Pas encore validé')+'</b><span>'+(okp?'Ton meilleur score, '+ecIlya(prev.quand)+'.':'Il faut '+Math.round(EC_SEUIL_QUIZ*100)+' % pour valider. Revois la leçon et retente.')+'</span></div>'
      +'<button type="button" class="ec-btn'+(okp?'':' or')+'" onclick="ecQuizRecommencer(\''+l.id+'\')">'+ecSF('arrow_clockwise')+'Repasser le quiz</button></div></div>';
  }
  st=st||{r:{},fini:false};
  var n=Q.length,rep=Object.keys(st.r).length,score=Q.filter(function(q,i){return st.r[i]===q.b}).length;
  return '<div class="ec-quiz">'
    +(st.fini?'<div class="ec-qr-h ec-in">'+ecAn(score/n,{t:score/n>=EC_SEUIL_QUIZ?'pos':'ora',ep:10,w:96,c:'<b>'+score+'/'+n+'</b>'})+'<div><b>'+(score/n>=EC_SEUIL_QUIZ?'Bravo, quiz validé':'Pas encore')+'</b><span>'+(score/n>=EC_SEUIL_QUIZ?'La leçon est validée'+(EC.role==='formateur'?' (aperçu : rien n’est enregistré)':'')+'.':'Il faut '+Math.round(EC_SEUIL_QUIZ*100)+' % pour valider. Lis les explications et retente.')+'</span></div>'
      +'<button type="button" class="ec-btn" onclick="ecQuizRecommencer(\''+l.id+'\')">'+ecSF('arrow_clockwise')+'Recommencer</button></div>'
      :'<div class="ec-q-prog"><span>'+rep+' / '+n+' répondues</span>'+ecProg(rep/n,{t:'neu',h:4})+'</div>')
    +Q.map(function(q,qi){var r=st.r[qi];
      return '<fieldset class="ec-q ec-in" style="--i:'+qi+'"><legend><span class="ec-q-n">'+(qi+1)+'</span>'+ecE(q.q)+'</legend><div class="ec-q-c" role="radiogroup" aria-label="'+ecE(q.q)+'">'
        +(q.c||[]).map(function(c,ci){var k=st.fini?(ci===q.b?' bon':r===ci?' faux':''):'';
          return '<button type="button" role="radio" aria-checked="'+(r===ci)+'" class="ec-q-ch'+(r===ci?' on':'')+k+'"'+(st.fini?' aria-disabled="true"':'')+' onclick="ecQuizRep(\''+l.id+'\','+qi+','+ci+')"><span class="ec-q-l">'+String.fromCharCode(65+ci)+'</span><span>'+ecE(c)+'</span>'
            +(st.fini&&ci===q.b?ecSF('checkmark_circle_fill'):st.fini&&r===ci?ecSF('xmark_circle'):'')+'</button>'}).join('')+'</div>'
        +(st.fini&&q.x?'<p class="ec-q-x'+(r===q.b?' bon':'')+'">'+ecE(q.x)+'</p>':'')+'</fieldset>'}).join('')
    +(st.fini?'':'<div class="ec-form-b"><button type="button" class="ec-btn or"'+(rep<n?' aria-disabled="true" data-tip="Réponds à toutes les questions"':'')+' onclick="ecQuizValider(\''+l.id+'\')">Valider mes réponses</button></div>')
  +'</div>';
}
function ecQuizStatsHTML(l){
  var Q=(l.quiz&&l.quiz.q)||[],R=ecEleves().map(function(e){return e.quiz&&e.quiz[l.id]}).filter(function(x){return x&&x.r});
  if(!R.length||!Q.length)return '';
  return '<div class="ec-qs"><b>Réussite par question</b>'+Q.map(function(q,qi){var p=R.filter(function(r){return r.r[qi]===q.b}).length/R.length;
    return '<div class="ec-qs-l"><span>'+(qi+1)+'. '+ecE(q.q)+'</span>'+ecProg(p,{t:p<.5?'ora':'neu',h:5})+'<b>'+Math.round(p*100)+'%</b></div>'}).join('')+'</div>';
}
// Le devoir : la consigne, le rendu de l'élève, la correction du formateur.
function ecDevoirHTML(l,moi){
  var cons='<div class="ec-dv-cons"><span class="ec-sur">'+ecSF('square_pencil')+'La consigne</span><p>'+ecE(l.devoir&&l.devoir.consigne||'')+'</p></div>';
  if(EC.role==='formateur'){
    var R=ecEleves().filter(function(e){return e.devoirs&&e.devoirs[l.id]&&e.devoirs[l.id].rendu});
    return '<div class="ec-dv">'+cons+'<div class="ec-bloc-h"><h2>Les rendus</h2><span>'+R.length+' sur '+ecEleves().length+'</span></div>'
      +(R.length?R.map(function(e){return ecRenduHTML(e,l)}).join(''):'<p class="ec-calme">Aucun rendu pour l’instant.</p>')+'</div>';
  }
  var s=ecDevoirEtat(moi,l.id),d=moi&&moi.devoirs&&moi.devoirs[l.id]||{},c=moi&&moi.corrections&&moi.corrections[l.id];
  var form='<div class="ec-dv-f"><textarea id="ec-dv-t" rows="6" maxlength="4000" placeholder="Ton travail…">'+ecE(d.texte||'')+'</textarea>'
    +'<label class="ec-champ"><span>Un lien (captures, tableur, séance publiée), si tu veux</span><input id="ec-dv-l" type="url" maxlength="400" placeholder="https://…" value="'+ecE(d.lien||'')+'"></label>'
    +'<div class="ec-form-b"><button type="button" class="ec-btn or" onclick="ecRendreDevoir(\''+l.id+'\')">'+ecSF('paperplane')+(s==='refaire'?'Renvoyer mon devoir':s==='attente'?'Mettre à jour mon rendu':'Rendre mon devoir')+'</button></div></div>';
  var tag={arendre:['ora','À rendre'],attente:['ora','En correction'],valide:['pos','Validé'],refaire:['ora','À refaire']}[s];
  return '<div class="ec-dv">'+cons
    +'<div class="ec-dv-st"><span class="ec-tag ec-tag-'+tag[0]+'">'+tag[1]+'</span>'+(d.rendu?'<em>Rendu '+ecIlya(d.rendu)+'</em>':'')+'</div>'
    +(c&&s!=='attente'?'<div class="ec-dv-cor ec-dv-'+s+'"><b>'+ecSF(s==='valide'?'checkmark_seal':'arrow_clockwise')+'La correction</b><p>'+ecE(c.com||'')+'</p><em>'+ecIlya(c.quand)+'</em></div>':'')
    +(s==='valide'?'<details class="ec-dv-moi"><summary>Mon rendu</summary><p>'+ecE(d.texte||'')+'</p>'+(d.lien?'<a href="'+ecE(d.lien)+'" target="_blank" rel="noopener">'+ecE(d.lien)+'</a>':'')+'</details>':form)
  +'</div>';
}
function ecRenduHTML(e,l){
  var d=e.devoirs[l.id],s=ecDevoirEtat(e,l.id),c=e.corrections&&e.corrections[l.id];
  return '<article class="ec-rendu ec-in"><header>'+ecAv(e,'ec-av-s')+'<span><b>'+ecE(e.pseudo)+'</b><em>'+ecE(l.t)+' · '+ecE(l.c.t)+' · rendu '+ecIlya(d.rendu)+'</em></span>'
    +'<span class="ec-tag ec-tag-'+(s==='valide'?'pos':'ora')+'">'+{valide:'Validé',refaire:'À refaire',attente:'À corriger'}[s]+'</span></header>'
    +'<p>'+ecE(d.texte||'')+'</p>'+(d.lien&&/^https:\/\//.test(d.lien)?'<a class="ec-rendu-a" href="'+ecE(d.lien)+'" target="_blank" rel="noopener">'+ecSF('link')+ecE(d.lien)+'</a>':'')
    +(s==='attente'?'<div class="ec-rendu-b"><button type="button" class="ec-btn" onclick="ecCorriger(\''+ecA(e.uid)+'\',\''+l.id+'\',\'refaire\')">'+ecSF('arrow_clockwise')+'À refaire</button><button type="button" class="ec-btn or" onclick="ecCorriger(\''+ecA(e.uid)+'\',\''+l.id+'\',\'valide\')">'+ecSF('checkmark')+'Valider</button></div>'
      :c?'<p class="ec-rendu-c"><b>Ta correction :</b> '+ecE(c.com||'')+'</p>':'')
  +'</article>';
}
// L'éditeur d'une leçon (formateur) : le titre, le type, la vidéo (lien ou fichier importé), les chapitres, le quiz, la consigne.
function ecLeconFormHTML(l){
  var b=EC.br||{},t=b.type||'video',S=ecSource(b.url);
  var champ=function(lib,k,max,ph){return '<label class="ec-champ"><span>'+lib+'</span><input maxlength="'+max+'" value="'+ecE(b[k]||'')+'" placeholder="'+ecE(ph||'')+'" oninput="ecBr(\''+k+'\',this.value)"></label>'};
  var H='<section class="ec-bloc ec-form ec-in"><div class="ec-bloc-h"><h2>Modifier la leçon</h2></div>'
    +'<div class="ec-champ"><span>Type</span><div class="ec-seg" role="radiogroup" aria-label="Type de leçon">'+Object.keys(EC_TYPES).map(function(k){return '<button type="button" role="radio" aria-checked="'+(t===k)+'" class="'+(t===k?'on':'')+'" onclick="ecBr(\'type\',\''+k+'\',1)">'+EC_TYPES[k][0]+'</button>'}).join('')+'</div></div>'
    +champ('Titre','t',100,'Placer son stop')+'<div class="ec-form-2">'+champ('Durée','d',20,'12 min')+champ('En une phrase','desc',200,'Ce que l’élève y apprend')+'</div>';
  if(t==='video'){
    H+='<div class="ec-champ"><span>La vidéo</span><div class="ec-src">'
      +'<input maxlength="400" placeholder="Lien YouTube, Vimeo, Loom, Google Drive ou fichier .mp4" value="'+ecE(/^mv:/.test(b.url||'')?'':b.url||'')+'" oninput="ecBr(\'url\',this.value.trim())" aria-label="Lien de la vidéo">'
      +'<span class="ec-src-ou">ou</span><button type="button" class="ec-btn" onclick="document.getElementById(\'ec-fic\').click()">'+ecSF('square_arrow_up')+'Importer une vidéo</button>'
      +'<input type="file" id="ec-fic" accept="video/mp4,video/webm,video/quicktime,video/*" class="ec-cache" tabindex="-1" aria-hidden="true" onchange="ecImporter(this)"></div>'
      +'<em id="ec-src-st">'+(EC.upl?'Import de « '+ecE(EC.upl.nom)+' » : '+Math.round(EC.upl.p*100)+' %':S?ecSF('checkmark_circle_fill')+' '+ecE(S.nom)+(S.k==='mv'?' · '+ecE(b.vnom||''):''):b.url?'Lien non reconnu : colle l’adresse de la vidéo elle-même.':'Un fichier importé reste chez Minotor (50 Mo au plus) ; pour un cours long, un lien YouTube non répertorié ou Vimeo.')+'</em>'
      +(EC.upl?ecProg(EC.upl.p,{t:'neu',h:5}):'')+'</div>'
      +'<label class="ec-champ"><span>Les chapitres (une ligne par chapitre : « 2:35 Le trailing »)</span><textarea rows="4" oninput="ecBr(\'chap\',this.value)" placeholder="0:00 Introduction&#10;2:35 Le trailing">'+ecE(b.chap||'')+'</textarea></label>';
  }else if(t==='quiz'){
    H+='<div class="ec-champ"><span>Les questions · il faut '+Math.round(EC_SEUIL_QUIZ*100)+' % pour valider</span><div class="ec-qe">'+(b.quiz||[]).map(function(q,qi){
      return '<div class="ec-qe-q"><div class="ec-qe-h"><b>'+(qi+1)+'</b><input maxlength="300" value="'+ecE(q.q)+'" placeholder="La question" oninput="ecBrQ('+qi+',\'q\',this.value)" aria-label="Question '+(qi+1)+'"><button type="button" class="ec-x" aria-label="Retirer la question" onclick="ecBrQRetirer('+qi+')">'+ecSF('xmark')+'</button></div>'
        +(q.c||[]).map(function(c,ci){return '<div class="ec-qe-c"><button type="button" class="ec-qe-b'+(q.b===ci?' on':'')+'" role="radio" aria-checked="'+(q.b===ci)+'" aria-label="Bonne réponse" data-tip="La bonne réponse" onclick="ecBrQ('+qi+',\'b\','+ci+',1)">'+(q.b===ci?ecSF('checkmark'):'')+'</button><input maxlength="200" value="'+ecE(c)+'" placeholder="Réponse '+String.fromCharCode(65+ci)+'" oninput="ecBrC('+qi+','+ci+',this.value)" aria-label="Réponse '+String.fromCharCode(65+ci)+'">'
          +((q.c||[]).length>2?'<button type="button" class="ec-x" aria-label="Retirer la réponse" onclick="ecBrCRetirer('+qi+','+ci+')">'+ecSF('xmark')+'</button>':'')+'</div>'}).join('')
        +((q.c||[]).length<5?'<button type="button" class="ec-lien ec-qe-a" onclick="ecBrCAjouter('+qi+')">'+ecSF('plus')+'Une réponse</button>':'')
        +'<input class="ec-qe-x" maxlength="300" value="'+ecE(q.x||'')+'" placeholder="L’explication, montrée après la réponse" oninput="ecBrQ('+qi+',\'x\',this.value)" aria-label="Explication"></div>'}).join('')
      +'<button type="button" class="ec-btn" onclick="ecBrQAjouter()">'+ecSF('plus')+'Ajouter une question</button></div></div>';
  }else if(t==='devoir'){
    H+='<label class="ec-champ"><span>La consigne</span><textarea rows="5" maxlength="2000" oninput="ecBr(\'consigne\',this.value)">'+ecE(b.consigne||'')+'</textarea></label>';
  }else{
    H+='<label class="ec-champ"><span>Le texte (une ligne qui commence par « - » devient une liste)</span><textarea rows="10" maxlength="8000" oninput="ecBr(\'texte\',this.value)">'+ecE(b.texte||'')+'</textarea></label>';
  }
  return H+'<div class="ec-form-b"><button type="button" class="ec-btn" onclick="ecEditFin()">Annuler</button><button type="button" class="ec-btn or" onclick="ecLeconEnregistrer()">Enregistrer la leçon</button></div></section>';
}

/* ── Les certificats (l'élève) ── */
function ecCode(e,c){var s=(e.uid||'')+(c.id||'')+(EC.D.ecole.id||''),h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return 'MT-'+h.toString(36).toUpperCase().padStart(7,'0').slice(0,7)}
function ecCertHTML(e,c,i){
  var q=ecCertQuand(e,c);
  return '<article class="ec-cert ec-in" style="--i:'+(i||0)+'"><div class="ec-cert-in">'
    +'<div class="ec-cert-h"><span class="ec-blason ec-blason-s" aria-hidden="true">'+ecE(ecIni(EC.D.ecole.nom))+'</span><span>'+ecE(EC.D.ecole.nom)+'</span><em>Certificat de réussite</em></div>'
    +'<span class="ec-cert-a">décerné à</span><b class="ec-cert-n">'+ecE(e.pseudo)+'</b>'
    +'<span class="ec-cert-a">pour avoir terminé le cours</span><b class="ec-cert-c">'+ecE(c.t)+'</b>'
    +'<span class="ec-cert-d">'+ecLeconsDe(c).length+' leçons, quiz validés, devoirs corrigés · '+(q?ecDate(q,true):'')+'</span>'
    +'<div class="ec-cert-p"><span>'+ecE(c.formateur||((ecStaff()[0]||{}).pseudo)||'')+'<em>Formateur</em></span><span>'+ecCode(e,c)+'<em>Code de vérification</em></span></div>'
  +'</div></article>';
}
function ecCertificatsHTML(){
  var m=ecMoiEleve();if(!m)return '<p class="ec-calme">Rejoins une école pour obtenir des certificats.</p>';
  var C=ecCatalogue(),ok=C.filter(function(c){return ecCertifie(m,c)}),en=C.filter(function(c){return !ecCertifie(m,c)});
  return (ok.length?'<div class="ec-certs">'+ok.map(function(c,i){return ecCertHTML(m,c,i)}).join('')+'</div>'
      :'<section class="ec-vide">'+ecSF('rosette')+'<h2>Pas encore de certificat</h2><p>Un cours terminé, ses quiz réussis et ses devoirs validés : ton certificat apparaît ici.</p></section>')
    +(en.length?'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Les prochains</h2><span>Ce qu’il te reste pour chaque cours</span></div><ul class="ec-liste">'+en.map(function(c){
      var L=ecLeconsDe(c),r=L.filter(function(l){return !ecFait(m,l)}).length,dv=L.filter(function(l){return ecType(l)==='devoir'&&ecDevoirEtat(m,l.id)!=='valide'&&ecFait(m,l)}).length;
      return '<li><button type="button" onclick="ecCours(\''+c.id+'\')">'+ecCouvHTML(c,'ec-couv-s')+'<span class="ec-li-t"><b>'+ecE(c.t)+'</b><span>'+(r?r+' leçon'+(r>1?'s':'')+' à faire':'')+(r&&dv?' · ':'')+(dv?dv+' devoir'+(dv>1?'s':'')+' en correction':'')+'</span></span><em>'+Math.round(ecPctCours(m,c)*100)+'%</em>'+ecSF('chevron_right')+'</button></li>'}).join('')+'</ul></section>':'');
}

/* ── Les devoirs ── */
function ecDevoirsFHTML(){
  var A=ecACorriger(),C=ecCorriges(),on=EC.dev==='corriges';
  return '<div class="ec-barre"><div class="ec-seg" role="radiogroup" aria-label="Les devoirs">'+[['attente','À corriger ('+A.length+')'],['corriges','Corrigés ('+C.length+')']].map(function(x){return '<button type="button" role="radio" aria-checked="'+(EC.dev===x[0])+'" class="'+(EC.dev===x[0]?'on':'')+'" onclick="EC.dev=\''+x[0]+'\';ecRendre()">'+x[1]+'</button>'}).join('')+'</div></div>'
    +(on?(C.length?C.slice(0,40).map(function(x){return ecRenduHTML(x.e,x.l)}).join(''):'<p class="ec-calme">Aucun devoir corrigé pour l’instant.</p>')
      :(A.length?A.map(function(x){return ecRenduHTML(x.e,x.l)}).join(''):'<section class="ec-vide">'+ecSF('checkmark_seal')+'<h2>Tout est corrigé</h2><p>Les nouveaux rendus de tes élèves arrivent ici.</p></section>'));
}
function ecDevoirsEHTML(){
  var D=ecMesDevoirs();
  if(!D.length)return '<section class="ec-vide">'+ecSF('doc_text')+'<h2>Pas de devoir pour l’instant</h2><p>Les devoirs de tes cours apparaissent ici.</p></section>';
  var ord={refaire:0,arendre:1,attente:2,valide:3},T={arendre:['ora','À rendre'],attente:['ora','En correction'],valide:['pos','Validé'],refaire:['ora','À refaire']};
  return '<ul class="ec-liste ec-dvl">'+D.sort(function(a,b){return ord[a.s]-ord[b.s]}).map(function(x,i){
    return '<li class="ec-in" style="--i:'+i+'"><button type="button" onclick="ecLecon(\''+x.l.id+'\')">'+ecCouvHTML(x.l.c,'ec-couv-s')+'<span class="ec-li-t"><b>'+ecE(x.l.t)+'</b><span>'+ecE(x.l.c.t)+(x.l.d?' · '+ecE(x.l.d):'')+'</span></span><span class="ec-tag ec-tag-'+T[x.s][0]+'">'+T[x.s][1]+'</span>'+ecSF('chevron_right')+'</button></li>'}).join('')+'</ul>';
}

/* ── Les lives ── */
function ecLivesHTML(){
  var f=EC.role==='formateur',L=ecLives(),a=L.filter(function(v){return ecLiveEtat(v)!=='passe'}),p=L.filter(function(v){return ecLiveEtat(v)==='passe'}).reverse(),nx=a[0];
  var form=f&&EC.live?ecLiveFormHTML():'';
  var grand=nx?'<section class="ec-live-g ec-in"><span class="ec-affiche-fond" aria-hidden="true"></span><div class="ec-live-gt"><span class="ec-sur">'+(ecLiveEtat(nx)==='direct'?'<span class="ec-direct">En direct</span>':'Le prochain live')+'</span>'
      +'<h2>'+ecE(nx.t)+'</h2><p>'+ecE(nx.desc||'')+'</p><span class="ec-live-q">'+ecSF('calendar')+ecE(ecDate(nx.quand))+' à '+ecHeure(nx.quand)+' · '+(nx.duree||60)+' min · avec '+ecE(nx.hote||'')+'</span></div>'
      +'<div class="ec-live-r">'+(ecLiveEtat(nx)==='avenir'?'<div class="ec-rebours" data-ec-rebours="'+nx.quand+'" aria-label="Compte à rebours"></div>':'')
      +'<button type="button" class="ec-btn or" onclick="ecLiveRejoindre(\''+nx.id+'\')">'+ecSF('dot_radiowaves_left_right')+(ecLiveEtat(nx)==='direct'?'Rejoindre le direct':'Le lien du direct')+'</button></div></section>'
    :'<section class="ec-vide">'+ecSF('dot_radiowaves_left_right')+'<h2>Aucun live programmé</h2><p>'+(f?'Programme un direct : tes élèves voient le compte à rebours et le lien pour entrer.':'Ton école n’a pas encore programmé de live.')+'</p></section>';
  return (f?'<div class="ec-barre"><span></span><button type="button" class="ec-btn or" onclick="ecLiveNouveau()">'+ecSF('calendar_badge_plus')+'Programmer un live</button></div>':'')+form+grand
    +(a.length>1?'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Ensuite</h2></div><ul class="ec-lives">'+a.slice(1).map(ecLiveLigneHTML).join('')+'</ul></section>':'')
    +(p.length?'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Les replays</h2><span>Les directs passés</span></div><ul class="ec-lives">'+p.map(ecLiveLigneHTML).join('')+'</ul></section>':'');
}
function ecLiveLigneHTML(v){
  var d=new Date(v.quand),pas=ecLiveEtat(v)==='passe',rl=v.replay&&ecTrouveLecon(v.replay);
  return '<li class="ec-live'+(pas?' passe':'')+'"><span class="ec-live-d"><b>'+d.getDate()+'</b><em>'+EC_MOIS[d.getMonth()].slice(0,4)+'</em></span><span class="ec-li-t"><b>'+ecE(v.t)+'</b><span>'+ecE(EC_JOURS[d.getDay()])+' à '+ecHeure(v.quand)+' · '+(v.duree||60)+' min · '+ecE(v.hote||'')+'</span></span>'
    +(pas?(rl?'<button type="button" class="ec-btn" onclick="ecLecon(\''+rl.id+'\')">'+ecSF('play_fill')+'Le replay</button>':(v.lien?'<button type="button" class="ec-btn" onclick="ecLiveRejoindre(\''+v.id+'\')">'+ecSF('play_fill')+'Le replay</button>':'<span class="ec-act">Pas de replay</span>'))
      :'<button type="button" class="ec-btn" onclick="ecLiveRejoindre(\''+v.id+'\')">'+ecSF('link')+'Le lien</button>')
    +(EC.role==='formateur'?'<button type="button" class="ec-x" aria-label="Retirer le live" onclick="ecLiveRetirer(\''+v.id+'\')">'+ecSF('xmark')+'</button>':'')+'</li>';
}
function ecLiveFormHTML(){
  var b=EC.live,J=[];for(var i=0;i<14;i++){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+i);J.push(d)}
  return '<section class="ec-bloc ec-form ec-in"><div class="ec-bloc-h"><h2>Programmer un live</h2></div>'
    +'<label class="ec-champ"><span>Le titre</span><input maxlength="100" value="'+ecE(b.t||'')+'" placeholder="Débrief de la semaine" oninput="EC.live.t=this.value"></label>'
    +'<div class="ec-champ"><span>Le jour</span><div class="ec-jours-c">'+J.map(function(d,i){var k=d.toDateString();return '<button type="button" class="ec-chip'+(b.jour===k?' on':'')+'" aria-pressed="'+(b.jour===k)+'" onclick="EC.live.jour=\''+k+'\';ecRendre()">'+(i===0?'Aujourd’hui':i===1?'Demain':EC_JOURS[d.getDay()].slice(0,3)+'. '+d.getDate())+'</button>'}).join('')+'</div></div>'
    +'<div class="ec-form-2"><label class="ec-champ"><span>L’heure (Paris)</span><input maxlength="5" value="'+ecE(b.h||'18:30')+'" placeholder="18:30" oninput="EC.live.h=this.value"></label>'
    +'<div class="ec-champ"><span>La durée</span><div class="ec-seg" role="radiogroup" aria-label="Durée">'+[30,45,60,90,120].map(function(m){return '<button type="button" role="radio" aria-checked="'+(b.duree===m)+'" class="'+(b.duree===m?'on':'')+'" onclick="EC.live.duree='+m+';ecRendre()">'+(m<60?m+' min':m/60+' h'+(m%60?'30':''))+'</button>'}).join('')+'</div></div></div>'
    +'<label class="ec-champ"><span>Le lien pour entrer (Zoom, Google Meet, YouTube en direct…)</span><input maxlength="400" value="'+ecE(b.lien||'')+'" placeholder="https://…" oninput="EC.live.lien=this.value.trim()"></label>'
    +'<label class="ec-champ"><span>Ce qu’on y fait</span><input maxlength="300" value="'+ecE(b.desc||'')+'" oninput="EC.live.desc=this.value"></label>'
    +'<div class="ec-form-b"><button type="button" class="ec-btn" onclick="EC.live=null;ecRendre()">Annuler</button><button type="button" class="ec-btn or" onclick="ecLiveEnregistrer()">Programmer et annoncer</button></div></section>';
}

/* ── Le suivi de la formation (formateur) ── */
function ecFormationHTML(){
  var E=ecEleves(),C=ecCatalogue(),L=ecLecons();
  if(!E.length||!C.length)return '<section class="ec-vide">'+ecSF('chart_bar')+'<h2>'+(C.length?'Pas encore d’élève':'Pas encore de cours')+'</h2><p>Le suivi de la formation se remplit quand tes élèves suivent tes cours.</p></section>';
  var moy=E.reduce(function(s,e){return s+ecCoursPct(e)},0)/E.length,Q=E.map(ecQuizMoy).filter(function(x){return x!=null}),qm=Q.length?Q.reduce(function(s,x){return s+x},0)/Q.length:0;
  var ret=E.filter(function(e){return ecRetard(e)>=10}),ac=ecACorriger().length,cert=E.reduce(function(s,e){return s+C.filter(function(c){return ecCertifie(e,c)}).length},0);
  // l'activité : les leçons terminées par jour, sur 14 jours
  var J=[],auj=new Date();auj.setHours(0,0,0,0);
  for(var i=13;i>=0;i--){var d0=auj.getTime()-i*864e5,d1=d0+864e5,n=0;E.forEach(function(e){L.forEach(function(l){var q=ecQuand(e,l);if(q>=d0&&q<d1)n++})});J.push({d:d0,n:n})}
  var mx=Math.max(1,Math.max.apply(null,J.map(function(x){return x.n})));
  var dur=L.filter(function(l){return ecType(l)==='quiz'}).map(function(l){var R=E.map(function(e){return e.quiz&&e.quiz[l.id]}).filter(Boolean);return {l:l,p:R.length?R.reduce(function(s,r){return s+r.s/r.n},0)/R.length:null,n:R.length}}).filter(function(x){return x.p!=null}).sort(function(a,b){return a.p-b.p});
  var tri=E.slice().sort(function(a,b){return ecCoursPct(b)-ecCoursPct(a)});
  return '<div class="ec-kpis">'
      +'<div class="ec-kpi ec-kpi-an ec-in" style="--i:0">'+ecAn(moy,{t:'neu',ep:11,w:62,c:'<b>'+Math.round(moy*100)+'%</b>'})+'<div><span>Complétion</span><em>moyenne de la classe</em></div></div>'
      +'<div class="ec-kpi ec-kpi-an ec-in" style="--i:1">'+ecAn(qm,{t:qm>=EC_SEUIL_QUIZ?'pos':'ora',ep:11,w:62,c:'<b>'+Math.round(qm*100)+'%</b>'})+'<div><span>Quiz</span><em>score moyen</em></div></div>'
      +'<div class="ec-kpi ec-in" style="--i:2"><span>Devoirs à corriger</span>'+ecN(ac)+'<em>en attente de toi</em></div>'
      +'<div class="ec-kpi ec-in" style="--i:3"><span>Certificats</span>'+ecN(cert)+'<em>délivrés</em></div>'
      +'<div class="ec-kpi ec-in" style="--i:4"><span>En retard</span>'+ecN(ret.length)+'<small>/ '+E.length+'</small><em>aucune leçon depuis 10 jours</em></div>'
      +'<div class="ec-kpi ec-in" style="--i:5"><span>Leçons terminées</span>'+ecN(J.reduce(function(s,x){return s+x.n},0))+'<em>ces 14 jours</em></div>'
    +'</div>'
    +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Élève par cours</h2><span>La part de chaque cours terminée. Clique un élève pour sa fiche.</span></div>'
      +'<div class="ec-mx" role="table" aria-label="Avancement de chaque élève dans chaque cours" style="--ec-n:'+C.length+'">'
        +'<div class="ec-mx-l ec-mx-t" role="row"><span role="columnheader">Élève</span>'+C.map(function(c){return '<span role="columnheader" style="--ec-c:'+ecE(c.teinte||'#64D2FF')+'"><i aria-hidden="true"></i>'+ecE(c.t)+'</span>'}).join('')+'<span role="columnheader">Quiz</span></div>'
        +tri.map(function(e,i){var q=ecQuizMoy(e);return '<div class="ec-mx-l ec-in" role="row" style="--i:'+Math.min(i,20)+'"><button type="button" role="rowheader" onclick="ecEleve(\''+ecA(e.uid)+'\')">'+ecAv(e,'ec-av-s')+'<span>'+ecE(e.pseudo)+'</span></button>'
          +C.map(function(c){var p=ecPctCours(e,c),ce=ecCertifie(e,c);return '<span role="cell" class="ec-mx-c'+(p>=1?' fini':'')+'" data-tip="'+ecE(e.pseudo+' · '+c.t+' : '+Math.round(p*100)+' %'+(ce?', certifié':''))+'"><b>'+(ce?ecSF('rosette'):'')+Math.round(p*100)+'%</b>'+ecProg(p,{t:p>=1?'pos':'neu',h:4})+'</span>'}).join('')
          +'<span role="cell" class="ec-mx-q'+(q!=null&&q<EC_SEUIL_QUIZ?' ec-ton-ora':'')+'">'+(q==null?'—':Math.round(q*100)+'%')+'</span></div>'}).join('')
      +'</div></section>'
    +'<div class="ec-deux">'
      +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>L’activité</h2><span>Leçons terminées chaque jour</span></div><div class="ec-act-g" role="img" aria-label="Leçons terminées par jour sur 14 jours">'
        +J.map(function(x,i){return '<span class="ec-act-b" style="--h:'+(x.n/mx)+';--i:'+i+'" data-tip="'+ecE(ecDate(x.d)+' : '+x.n+' leçon'+(x.n>1?'s':''))+'"><i></i><em>'+(i%2?'':new Date(x.d).getDate())+'</em></span>'}).join('')+'</div></section>'
      +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Ce qui coince</h2><span>Les quiz les moins réussis</span></div>'
        +(dur.length?'<ul class="ec-liste">'+dur.slice(0,5).map(function(x){return '<li><button type="button" onclick="ecLecon(\''+x.l.id+'\')"><span class="ec-li-t"><b>'+ecE(x.l.t)+'</b><span>'+ecE(x.l.c.t)+' · '+x.n+' élève'+(x.n>1?'s':'')+'</span></span><em class="'+(x.p<EC_SEUIL_QUIZ?'ec-ton-ora':'')+'">'+Math.round(x.p*100)+' %</em>'+ecSF('chevron_right')+'</button></li>'}).join('')+'</ul>':'<p class="ec-calme">Pas encore de quiz passé.</p>')+'</section>'
    +'</div>'
    +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>À relancer</h2><span>Aucune leçon depuis 10 jours ou plus</span></div>'
      +(ret.length?'<ul class="ec-liste">'+ret.map(function(e){var r=ecRetard(e);return '<li><button type="button" onclick="ecEleve(\''+ecA(e.uid)+'\')">'+ecAv(e)+'<span class="ec-li-t"><b>'+ecE(e.pseudo)+'</b><span class="ec-ton-ora">'+(r>=99?'N’a pas commencé':'Dernière leçon il y a '+r+' jours')+'</span></span><em>'+Math.round(ecCoursPct(e)*100)+' % de la formation</em>'+ecSF('chevron_right')+'</button></li>'}).join('')+'</ul>':'<p class="ec-calme">Toute la classe avance.</p>')
    +'</section>';
}

/* ── L'élève : son parcours, ce qu'il partage ── */
function ecMonEcoleHTML(){
  var moi=ecMoiEleve()||{pseudo:'',vus:{},quiz:{},devoirs:{},corrections:{},objectifs:[],retours:[],comptes:[],jours:[]},nx=ecProchaine(),tot=ecLecons().length,fait=ecLecons().filter(function(l){return ecFait(moi,l)}).length;
  var ann=ecMsgs('annonces').slice(-2).reverse(),E=ecEleves(),lv=ecProchainLive(),dv=ecMesDevoirs().filter(function(x){return x.s==='arendre'||x.s==='refaire'});
  var classe=E.slice().sort(function(a,b){return (ecCoursPct(b)*50+(b.disc||0)/2)-(ecCoursPct(a)*50+(a.disc||0)/2)}),rang=classe.indexOf(moi)+1,c=ecPrincipal(moi),nc=ecCatalogue().filter(function(x){return ecCertifie(moi,x)}).length;
  return '<div class="ec-moi">'
    +(nx?'<button type="button" class="ec-next ec-in" onclick="ecLecon(\''+nx.id+'\')" style="--ec-c:'+ecE(nx.c.teinte||'#64D2FF')+'"><span class="ec-affiche-fond" aria-hidden="true"></span><span class="ec-affiche-j">'+ecSF('play_fill')+'</span><span class="ec-next-t"><span class="ec-sur">Ta prochaine leçon · '+ecE(nx.c.t)+'</span><b>'+ecE(nx.t)+'</b><em>'+ecE(EC_TYPES[ecType(nx)][0]+(nx.d?' · '+nx.d:'')+(nx.desc?' · '+nx.desc:''))+'</em></span>'
        +'<span class="ec-next-an">'+ecAn(ecPctCours(moi,nx.c),{t:'pos',ep:7,w:64,c:'<b>'+Math.round(ecPctCours(moi,nx.c)*100)+'%</b>'})+'</span></button>'
      :'<div class="ec-next fini ec-in"><span class="ec-next-t"><span class="ec-sur">Ta formation</span><b>'+(tot?'Toutes les leçons sont faites.':'Les cours arrivent bientôt.')+'</b></span></div>')
    +'<div class="ec-kpis">'
      +'<div class="ec-kpi ec-kpi-an ec-in" style="--i:0">'+ecAn(tot?fait/tot:0,{t:'pos',ep:11,w:62,c:'<b>'+(tot?Math.round(fait/tot*100):0)+'%</b>'})+'<div><span>Formation</span><em>'+fait+' sur '+tot+' leçons</em></div></div>'
      +'<div class="ec-kpi ec-in" style="--i:1"><span>Ton compte</span><b>'+(c?Math.round(c.pct*100)+'%':'—')+'</b><em>'+ecE(c?c.nom+' · '+(c.ph==='funded'?'vers le payout':'de l’objectif'):'Aucun compte')+'</em></div>'
      +'<div class="ec-kpi ec-in" style="--i:2"><span>Discipline</span>'+ecN(moi.disc||0)+'<small>/ 100</small><em>tes règles du jour</em></div>'
      +'<div class="ec-kpi ec-in" style="--i:3"><span>Dans la promo</span>'+(rang?ecN(rang)+'<small>/ '+E.length+'</small>':'<b>—</b>')+'<em>cours et discipline</em></div>'
      +'<div class="ec-kpi ec-in" style="--i:4"><span>Certificats</span>'+ecN(nc)+'<em>sur '+ecCatalogue().length+' cours</em></div>'
      +'<div class="ec-kpi ec-in" style="--i:5"><span>Devoirs</span>'+ecN(dv.length)+'<em>à rendre</em></div>'
    +'</div>'
    +'<div class="ec-trio">'
      +'<button type="button" class="ec-carte-a ec-in" style="--i:0" onclick="ecOnglet(\'lives\')"><span class="ec-ca-i">'+ecSF('dot_radiowaves_left_right')+'</span><span><b>'+(lv?ecE(lv.t):'Aucun live programmé')+'</b><em>'+(lv?(ecLiveEtat(lv)==='direct'?'En direct maintenant':ecDate(lv.quand)+' à '+ecHeure(lv.quand)):'Ton école te préviendra')+'</em></span>'+ecSF('chevron_right')+'</button>'
      +'<button type="button" class="ec-carte-a ec-in" style="--i:1" onclick="'+(dv.length?'ecLecon(\''+dv[0].l.id+'\')':'ecOnglet(\'devoirs\')')+'"><span class="ec-ca-i'+(dv.length?' ora':'')+'">'+ecSF('square_pencil')+'</span><span><b>'+(dv.length?ecE(dv[0].l.t):'Aucun devoir à rendre')+'</b><em>'+(dv.length?(dv[0].s==='refaire'?'À refaire':'À rendre')+' · '+ecE(dv[0].l.c.t):'Tout est rendu')+'</em></span>'+ecSF('chevron_right')+'</button>'
      +'<button type="button" class="ec-carte-a ec-in" style="--i:2" onclick="ecSalon(\'general\')"><span class="ec-ca-i">'+ecSF('chat_bubble')+'</span><span><b>La communauté</b><em>'+ecSalons().length+' salons · '+(E.length+ecStaff().length)+' membres</em></span>'+ecSF('chevron_right')+'</button>'
    +'</div>'
    +'<div class="ec-deux">'
      +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Les retours de ton formateur</h2><span>'+(ecStaff()[0]?ecE(ecStaff()[0].pseudo):'')+'</span></div>'
        +((moi.retours||[]).length?'<ul class="ec-retours">'+moi.retours.map(function(r){return '<li><p>'+ecE(r.t)+'</p><em>'+ecIlya(r.quand)+'</em></li>'}).join('')+'</ul>':'<p class="ec-calme">Pas encore de retour. Il arrive après tes premières séances.</p>')+'</section>'
      +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Tes objectifs</h2><span>Fixés avec ton formateur</span></div>'
        +((moi.objectifs||[]).length?'<ul class="ec-obj">'+moi.objectifs.map(function(o,i){return '<li class="'+(o.fait?'fait':'')+'"><button type="button" class="ec-coche" role="checkbox" aria-checked="'+!!o.fait+'" aria-label="'+ecE(o.t)+'" onclick="ecObjCocher('+i+')">'+(o.fait?ecSF('checkmark_circle_fill'):'')+'</button><span>'+ecE(o.t)+'</span></li>'}).join('')+'</ul>':'<p class="ec-calme">Aucun objectif pour l’instant.</p>')+'</section>'
    +'</div>'
    +(ann.length?'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Les annonces</h2><button type="button" class="ec-lien" onclick="ecSalon(\'annonces\')">#annonces'+ecSF('chevron_right')+'</button></div>'
      +ann.map(function(p){return '<div class="ec-ann">'+ecSF('pin')+'<p><b>'+ecE(p.pseudo)+'</b> '+ecFormat(p.texte)+'</p><em>'+ecIlya(p.cree)+'</em></div>'}).join('')+'</section>':'')
    +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Tes 20 dernières séances</h2><span>Ce que voit ton école</span></div><div class="ec-j-grand">'+ecJoursHTML(moi.jours)+'</div></section>'
  +'</div>';
}
function ecPartageHTML(){
  var moi=ecMoiEleve()||{partage:{}},pnl=!!(moi.partage&&moi.partage.pnl);
  var ligne=function(t,s,on,verr,fn){return '<div class="ec-pt"><div><b>'+t+'</b><span>'+s+'</span></div>'+(verr?'<span class="ec-tag">'+ecSF('lock')+'Toujours</span>'
    :'<button type="button" class="ec-sw-l" role="switch" aria-checked="'+on+'" aria-label="'+ecE(t)+'" onclick="'+fn+'"><span class="ec-sw" aria-hidden="true"></span></button>')+'</div>'};
  return '<section class="ec-bloc ec-partage"><div class="ec-bloc-h"><h2>Ce que '+ecE(EC.D.ecole.nom)+' voit de toi</h2><span>Ton école suit ton avancement pour t’aider. Les montants restent à toi, sauf si tu choisis de les montrer.</span></div>'
    +ligne('L’avancement de tes comptes','La part de l’objectif ou du payout atteinte, le drawdown restant, l’état de chaque compte.',true,true)
    +ligne('Tes séances','Gagnante, perdante ou sans séance, sur 20 jours. Jamais le montant.',true,true)
    +ligne('Ta formation','Les leçons terminées, tes scores aux quiz, tes devoirs. Tes notes de leçon restent à toi.',true,true)
    +ligne('Tes montants','Le net de chaque compte, pour que ton formateur lise tes séances en dollars.',pnl,false,'ecPartagePnl()')
    +'</section><section class="ec-bloc"><div class="ec-bloc-h"><h2>Quitter l’école</h2><span>Ton école ne verra plus rien de tes comptes. Tes comptes et tes séances restent à toi.</span></div>'
    +'<button type="button" class="ec-btn rouge-l" onclick="ecQuitter()">Quitter '+ecE(EC.D.ecole.nom)+'</button></section>';
}

/* ── Les réglages du formateur ── */
function ecReglagesHTML(){
  var e=EC.D.ecole;
  return '<section class="ec-bloc ec-reg"><div class="ec-bloc-h"><h2>Ton école</h2></div>'
    +'<label class="ec-champ"><span>Nom</span><input value="'+ecE(e.nom)+'" maxlength="60" onchange="ecRegler(\'nom\',this.value)"></label>'
    +'<label class="ec-champ"><span>Phrase d’accueil</span><input value="'+ecE(e.slogan||'')+'" maxlength="120" placeholder="Ce que ton école promet" onchange="ecRegler(\'slogan\',this.value)"></label>'
    +(typeof EC_COULEURS!=='undefined'?'<div class="ec-champ"><span>La couleur de ton école</span><div class="ec-teintes" role="radiogroup" aria-label="La couleur de ton école">'+EC_COULEURS.map(function(c){var on=ecCouleur()===c[0];
      return '<button type="button" role="radio" aria-checked="'+on+'" class="ec-teinte'+(on?' on':'')+'" style="--t:'+c[0]+'" onclick="ecRegler(\'couleur\',\''+c[0]+'\')" data-tip="'+c[1]+'"><i></i></button>'}).join('')+'</div><em class="ec-calme">Le bandeau, l’amphi, le parcours et le bilan de la promo la prennent.</em></div>':'')
    +'<div class="ec-champ"><span>Code d’invitation</span><div class="ec-code-l"><b>'+ecE(e.code)+'</b><button type="button" class="ec-btn" onclick="ecCodeCopier()">'+ecSF('doc_on_doc')+'Copier</button><button type="button" class="ec-btn" onclick="ecCodeNouveau()">'+ecSF('arrow_clockwise')+'Nouveau code</button></div><em>Un nouveau code rend l’ancien inutilisable. Les élèves déjà acceptés restent.</em></div>'
    +'</section><section class="ec-bloc ec-reg"><div class="ec-bloc-h"><h2>Les salons</h2><span>Comme les salons d’un serveur : une catégorie, un nom, un sujet</span></div>'
    +'<ul class="ec-sal-r">'+ecSalons().map(function(s,i){return '<li><i aria-hidden="true">#</i><b>'+ecE(s.t)+'</b><em>'+ecE((s.cat||'')+(s.desc?' · '+s.desc:''))+'</em>'+(s.equipe?'<span class="ec-tag">'+ecSF('lock')+'Équipe</span>':'')
      +'<span class="ec-sal-b"><button type="button" class="ec-x" aria-label="Monter le salon" onclick="ecSalonBouger(\''+s.id+'\',-1)"'+(i?'':' disabled')+'>'+ecSF('chevron_up')+'</button><button type="button" class="ec-x" aria-label="Réglages du salon" onclick="ecSalonRegler(\''+s.id+'\')">'+ecSF('pencil')+'</button></span></li>'}).join('')+'</ul>'
    +'<button type="button" class="ec-btn" onclick="ecSalonAjouter()">'+ecSF('plus')+'Nouveau salon</button>'
    +'</section><section class="ec-bloc ec-reg"><div class="ec-bloc-h"><h2>Les promotions</h2><span>Pour ranger tes élèves par session</span></div>'
    +'<div class="ec-promos">'+(e.promos||[]).map(function(p,i){return '<span class="ec-chip on">'+ecE(p)+'<button type="button" class="ec-x" aria-label="Retirer la promotion" onclick="ecPromoRetirer('+i+')">'+ecSF('xmark')+'</button></span>'}).join('')
    +'<button type="button" class="ec-chip" onclick="ecPromoAjouter()">'+ecSF('plus')+'Nouvelle promo</button></div>'
    +'</section><section class="ec-bloc ec-reg"><div class="ec-bloc-h"><h2>L’équipe</h2><span>Les formateurs de l’école</span></div>'
    +'<div class="ec-equipe">'+(e.staff||[]).map(function(s){return '<div class="ec-eq">'+ecAv(s,'ec-av-f')+'<b>'+ecE(s.pseudo)+'</b><span class="ec-badge-f">'+ecE(s.titre||'Formateur')+'</span></div>'}).join('')+'</div>'
    +'</section>'+(EC.D.demo?'':'<section class="ec-bloc ec-reg"><div class="ec-bloc-h"><h2>Fermer l’école</h2><span>Les élèves gardent leurs comptes ; les cours et les salons de l’école disparaissent.</span></div><button type="button" class="ec-btn rouge-l" onclick="ecFermerEcole()">Fermer '+ecE(e.nom)+'</button></section>');
}

/* ══ 5. Les salons : le fil en direct, les réponses, les réactions, les mentions, les images, les épinglés, les membres ══ */
function ecPseudos(){var P=ecStaff().map(function(s){return s.pseudo}).concat(ecEleves().map(function(e){return e.pseudo}));return P.filter(Boolean).sort(function(a,b){return b.length-a.length})}
function ecFormat(t){
  var h=ecE(t||'');
  h=h.replace(/\*\*([^*\n]{1,200})\*\*/g,'<b>$1</b>');
  h=h.replace(/(^|[\s(])(https:\/\/[^\s<]{4,300})/g,function(m,a,u){return a+'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+u.replace(/^https:\/\/(www\.)?/,'').slice(0,60)+'</a>'});
  var me=ecMoi().pseudo;
  ecPseudos().forEach(function(p){var x=ecE(p);h=h.split('@'+x).join('<span class="ec-at'+(p===me?' moi':'')+'">@'+x+'</span>')});
  h=h.replace(/(^|\s)#([a-zà-ÿ0-9-]{2,30})/gi,function(m,a,n){var s=ecSalons().find(function(x){return x.t===n.toLowerCase()});return s?a+'<button type="button" class="ec-at ec-at-s" onclick="ecSalon(\''+s.id+'\')">#'+ecE(s.t)+'</button>':m});
  return h.replace(/\n/g,'<br>');
}
function ecSalonHTML(){
  var s=ecSalons().find(function(x){return x.id===EC.salon}),f=EC.role==='formateur',peut=!s.equipe||f;
  var P=ecMsgs(s.id).filter(function(m){return m.epingle});
  var pins=EC.pins?'<div class="ec-pins ec-in"><div class="ec-bloc-h"><h2>'+ecSF('pin')+'Messages épinglés</h2><button type="button" class="ec-x" aria-label="Fermer" onclick="ecPins()">'+ecSF('xmark')+'</button></div>'
    +(P.length?P.slice().reverse().map(function(m){return '<button type="button" class="ec-pin" onclick="ecVersMsg(\''+ecA(m.id)+'\')">'+ecAv(m,'ec-av-s')+'<span><b>'+ecE(m.pseudo)+'</b><em>'+ecE(ecJourDe(m.cree))+'</em><span>'+ecFormat(String(m.texte).slice(0,220))+'</span></span></button>'}).join(''):'<p class="ec-calme">Aucun message épinglé dans ce salon.</p>')+'</div>':'';
  return '<div class="ec-salon">'
    +'<div class="ec-sal-c">'+pins
      +'<div class="ec-fil" id="ec-fil" role="log" aria-label="Les messages de #'+ecE(s.t)+'">'+ecFilHTML(s.id)+'</div>'
      +(peut?ecCompoHTML(s):'<div class="ec-compo2 ferme">'+ecSF('lock')+'<span>Seule l’équipe de l’école écrit dans #'+ecE(s.t)+'. Réagis aux annonces avec un emoji.</span></div>')
    +'</div>'
    +(EC.membres?ecMembresHTML():'')
  +'</div>';
}
function ecFilHTML(sid){
  var s=ecSalons().find(function(x){return x.id===sid})||{},M=ecMsgs(sid),f=EC.role==='formateur',moi=ecMoi(),H='',der=null,jour='';
  H+='<div class="ec-fil-h"><span class="ec-fil-i" aria-hidden="true">#</span><h2>Bienvenue dans #'+ecE(s.t)+'</h2><p>'+ecE(s.desc||'Le début du salon.')+'</p></div>';
  M.forEach(function(m){
    var j=ecJourDe(m.cree);if(j!==jour){H+='<div class="ec-jour" role="separator"><span>'+ecE(j)+'</span></div>';jour=j;der=null}
    var suite=der&&der.uid===m.uid&&m.cree-der.cree<7*6e4&&!m.rep,ment=m.texte.indexOf('@'+moi.pseudo)>=0&&m.uid!==moi.uid;
    var R=m.reac||{},rk=Object.keys(R).filter(function(k){return Object.keys(R[k]||{}).length});
    var staff=m.role==='formateur',titre=staff?((ecStaff().find(function(x){return x.uid===m.uid})||{}).titre||'Formateur'):'';
    H+='<div class="ec-msg'+(suite?' suite':'')+(ment?' ment':'')+(m.epingle?' epingle':'')+'" id="ec-m-'+ecE(m.id)+'">'
      +(m.rep?'<div class="ec-msg-rep">'+ecSF('arrow_up_left_arrow_down_right')+'<b>'+ecE(m.rep.pseudo)+'</b><span>'+ecE(String(m.rep.texte||'').slice(0,90))+'</span></div>':'')
      +(suite?'<time class="ec-msg-h">'+ecHeure(m.cree)+'</time>':ecAv(m,staff?'ec-av-f':''))
      +'<div class="ec-msg-c">'
        +(suite?'':'<header><b class="'+(staff?'ec-staff':'')+'">'+ecE(m.pseudo)+'</b>'+(staff?'<span class="ec-badge-f">'+ecE(titre)+'</span>':'')+'<time>'+ecE(ecJourDe(m.cree)==='Aujourd’hui'?'aujourd’hui à '+ecHeure(m.cree):ecJourDe(m.cree).toLowerCase()+' à '+ecHeure(m.cree))+'</time>'+(m.epingle?'<span class="ec-msg-pin" data-tip="Épinglé">'+ecSF('pin')+'</span>':'')+'</header>')
        +'<p>'+ecFormat(m.texte)+'</p>'
        +(m.img&&/^data:image\/(jpeg|png|webp);base64,/.test(m.img)?'<button type="button" class="ec-msg-img" onclick="ecImageVoir(\''+ecA(m.id)+'\')" aria-label="Agrandir l’image"><img src="'+m.img+'" alt="Image partagée par '+ecE(m.pseudo)+'" loading="lazy"></button>':'')
        +(m.lecon?'<button type="button" class="ec-msg-lec" onclick="ecLecon(\''+ecA(m.lecon.id)+'\')">'+ecSF('play_circle')+'<span><em>À propos de la leçon</em><b>'+ecE(m.lecon.t)+'</b></span>'+ecSF('chevron_right')+'</button>':'')
        +(rk.length?'<div class="ec-reacs">'+rk.map(function(k){var n=Object.keys(R[k]).length,mi=!!R[k][moi.uid];return '<button type="button" class="ec-reac'+(mi?' on':'')+'" aria-pressed="'+mi+'" aria-label="'+ecE(k+' '+n)+'" onclick="ecReagir(\''+ecA(m.id)+'\',\''+k+'\')">'+k+'<b>'+n+'</b></button>'}).join('')
          +'<button type="button" class="ec-reac ec-reac-p" aria-label="Ajouter une réaction" onclick="ecPicker(\''+ecA(m.id)+'\')">'+ecSF('plus')+'</button></div>':'')
        +(EC.picker===m.id?'<div class="ec-picker" role="group" aria-label="Choisir une réaction">'+EC_REAC.map(function(k){return '<button type="button" onclick="ecReagir(\''+ecA(m.id)+'\',\''+k+'\')">'+k+'</button>'}).join('')+'</div>':'')
      +'</div>'
      +'<div class="ec-msg-a" role="toolbar" aria-label="Actions du message">'
        +'<button type="button" aria-label="Réagir" data-tip="Réagir" onclick="ecPicker(\''+ecA(m.id)+'\')">'+ecSF('hand_thumbsup')+'</button>'
        +'<button type="button" aria-label="Répondre" data-tip="Répondre" onclick="ecRepondre(\''+ecA(m.id)+'\')">'+ecSF('arrow_up_left_arrow_down_right')+'</button>'
        +(f?'<button type="button" aria-label="'+(m.epingle?'Désépingler':'Épingler')+'" data-tip="'+(m.epingle?'Désépingler':'Épingler')+'" onclick="ecEpingler(\''+ecA(m.id)+'\')">'+ecSF('pin')+'</button>':'')
        +(f||m.uid===moi.uid?'<button type="button" aria-label="Supprimer" data-tip="Supprimer" onclick="ecMsgRetirer(\''+ecA(m.id)+'\')">'+ecSF('trash')+'</button>':'')
      +'</div></div>';
    der=m;
  });
  if(!M.length)H+='<p class="ec-calme ec-fil-v">Personne n’a encore écrit ici. Lance la discussion.</p>';
  return H;
}
function ecCompoHTML(s){
  return '<div class="ec-compo2">'
    +(EC.rep?'<div class="ec-compo-rep">'+ecSF('arrow_up_left_arrow_down_right')+'<span>En réponse à <b>'+ecE(EC.rep.pseudo)+'</b></span><button type="button" class="ec-x" aria-label="Annuler la réponse" onclick="ecRepAnnuler()">'+ecSF('xmark')+'</button></div>':'')
    +(EC.lec?'<div class="ec-compo-rep">'+ecSF('play_circle')+'<span>À propos de <b>'+ecE(EC.lec.t)+'</b></span><button type="button" class="ec-x" aria-label="Retirer la leçon" onclick="EC.lec=null;ecRendre()">'+ecSF('xmark')+'</button></div>':'')
    +(EC.img?'<div class="ec-compo-img"><img src="'+EC.img+'" alt="L’image à envoyer"><button type="button" class="ec-x" aria-label="Retirer l’image" onclick="EC.img=null;ecRendre()">'+ecSF('xmark')+'</button></div>':'')
    +'<div class="ec-ment" id="ec-ment" role="listbox" aria-label="Mentionner un membre"></div>'
    +'<div class="ec-compo2-l"><button type="button" class="ec-ico" aria-label="Joindre une image" data-tip="Joindre une image" onclick="document.getElementById(\'ec-img\').click()">'+ecSF('photo')+'</button>'
      +'<input type="file" id="ec-img" accept="image/png,image/jpeg,image/webp" class="ec-cache" tabindex="-1" aria-hidden="true" onchange="ecImage(this)">'
      +'<textarea id="ec-txt" rows="1" maxlength="2000" placeholder="Écrire dans #'+ecE(s.t)+'" aria-label="Écrire dans #'+ecE(s.t)+'" onkeydown="ecTouche(event)" oninput="ecSaisie(this)"></textarea>'
      +'<button type="button" class="ec-ico ec-envoi" aria-label="Envoyer" onclick="ecPublier()">'+ecSF('paperplane')+'</button></div>'
    +'<span class="ec-compo-aide">Entrée pour envoyer · Maj + Entrée pour une nouvelle ligne · @ pour mentionner</span>'
  +'</div>';
}
function ecMembresHTML(){
  var E=ecEleves(),S=ecStaff(),P=(EC.D.ecole.promos||[]).slice(),f=EC.role==='formateur';
  E.forEach(function(e){if(e.promo&&P.indexOf(e.promo)<0)P.push(e.promo)});
  var ligne=function(x,st){var act=st||ecInactif(x)<=1;var t=st?(x.titre||'Formateur'):(ecEtat(x).t);
    var inner=ecAv(x,'ec-av-s'+(st?' ec-av-f':''))+'<span><b class="'+(st?'ec-staff':'')+'">'+ecE(x.pseudo)+'</b><em>'+ecE(t)+'</em></span>';
    return f&&!st?'<button type="button" class="ec-mb'+(act?'':' loin')+'" onclick="ecEleve(\''+ecA(x.uid)+'\')">'+inner+'</button>':'<div class="ec-mb'+(act?'':' loin')+'">'+inner+'</div>'};
  var grp=function(t,L,st){return L.length?'<span class="ec-cat">'+ecE(t)+' — '+L.length+'</span>'+L.map(function(x){return ligne(x,st)}).join(''):''};
  var sans=E.filter(function(e){return !e.promo});
  return '<aside class="ec-mbs" aria-label="Les membres de l’école">'+grp('Équipe',S,true)
    +P.map(function(p){return grp(p,E.filter(function(e){return e.promo===p}).sort(function(a,b){return ecInactif(a)-ecInactif(b)}),false)}).join('')+grp('Élèves',sans,false)+'</aside>';
}

/* ══ 6. Les gestes ══ */
function ecNettoyer(){EC.eleve=null;EC.cours=null;EC.lecon=null;EC.edit=false;EC.br=null;EC.menu=false;EC.picker=null;EC.live=null}
function ecOnglet(o){ecNettoyer();EC.onglet=o;ecRendre();ecHaut()}
function ecEleve(uid){ecNettoyer();EC.eleve=uid;EC.onglet='eleves';ecRendre();ecHaut()}
function ecFermerEleve(){EC.eleve=null;ecRendre()}
function ecCours(cid){ecNettoyer();EC.cours=cid;EC.onglet='cours';ecRendre();ecHaut()}
function ecFermerCours(){EC.cours=null;EC.edit=false;EC.br=null;ecRendre()}
function ecLecon(lid){var l=ecTrouveLecon(lid);ecNettoyer();EC.lecon=lid;EC.onglet='cours';if(l&&ecType(l)==='quiz'&&EC.quiz[lid]&&EC.quiz[lid].fini)delete EC.quiz[lid];ecRendre();ecHaut()}
function ecFermerLecon(){var l=ecTrouveLecon(EC.lecon);EC.lecon=null;EC.edit=false;EC.br=null;EC.cours=l?l.c.id:null;ecRendre()}
function ecSalon(sid){var garde=EC.lec;ecNettoyer();EC.onglet='salon';EC.salon=sid;EC.pins=false;EC.lec=garde&&sid==='questions'?garde:null;ecRendre();ecHaut();
  var t=document.getElementById('ec-txt');if(t&&window.innerWidth>980)t.focus()}
function ecMenu(b){EC.menu=!!b;ecRendre()}
function ecMembresVoir(){EC.membres=!EC.membres;ecRendre()}
function ecPins(){EC.pins=!EC.pins;ecRendre()}
function ecHaut(){var p=document.getElementById('ec');if(p&&p.getBoundingClientRect().top<0)window.scrollTo(0,Math.max(0,window.scrollY+p.getBoundingClientRect().top-70))}
function ecRole(r){EC.role=r;ecNettoyer();EC.onglet='apercu';EC.quiz={};ecRendre()}
function ecDemoOuvrir(){EC.src='demo';EC.D=ecDemo();EC.role='formateur';ecNettoyer();EC.onglet='apercu';EC.err='';EC.quiz={};ecRendre();ecHaut()}
function ecQuitterDemo(){ecEcouter(null);EC.src=null;EC.D=null;ecNettoyer();EC.onglet='apercu';ecRendre()}
function ecCherche(v){EC.q=v;var l=document.getElementById('ec-liste-el');if(l)l.innerHTML=ecFiltrer().map(ecLigneHTML).join('')||'<p class="ec-calme">Aucun élève ne correspond.</p>'}
function ecFiltre(f){EC.filtre=f;ecRendre()}
function ecPromo(p){EC.promo=p;ecRendre()}
function ecInviter(){
  var e=EC.D.ecole,lien='https://www.minotortrading.com/app/ecole/rejoindre/'+encodeURIComponent(e.code);
  jdAlerte({titre:'Inviter tes élèves',texte:'Donne-leur ce code : ils l’entrent dans Minotor → École → Je suis élève. Tu reçois leur demande et tu choisis qui entre.\n\nCode : '+e.code+'\nLien direct : '+lien});
}
function ecCodeCopier(){try{navigator.clipboard.writeText(EC.D.ecole.code)}catch(_){}jdAlerte({type:'ok',titre:'Code copié',texte:EC.D.ecole.code})}
function ecCodeGen(){var A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',s='';for(var i=0;i<8;i++){s+=A.charAt(Math.floor(Math.random()*A.length));if(i===3)s+='-'}return s}

// Toute écriture passe par ici : la démo change sur place, une vraie école écrit dans Firestore puis redessine.
function ecEcrire(fn,local,sansRendu){
  if(local)local();if(!sansRendu)ecRendre();
  if(EC.D&&EC.D.demo||!fn)return Promise.resolve();
  return Promise.resolve().then(fn).catch(function(err){console.warn('École',err);jdAlerte({type:'err',titre:'Pas enregistré',texte:'La base a refusé l’écriture ('+(err&&err.code||'erreur')+'). Réessaie dans un instant.'})});
}
function ecRef(){var F=window.fbFns,db=window.fbDb,eid=EC.D.ecole.id;return {F:F,db:db,eid:eid,
  ecole:function(){return F.doc(db,'ecoles',eid)},membre:function(u){return F.doc(db,'ecoles',eid,'membres',u)},note:function(u){return F.doc(db,'ecoles',eid,'notes',u)},
  cours:function(){return F.doc(db,'ecoles',eid,'contenu','cours')},msg:function(s,m){return F.doc(db,'ecoles',eid,'salons',s,'msgs',m)},msgs:function(s){return F.collection(db,'ecoles',eid,'salons',s,'msgs')},
  video:function(v){return F.doc(db,'ecoles',eid,'videos',v)},part:function(v,i){return F.doc(db,'ecoles',eid,'videos',v,'parts',String(i))},parts:function(v){return F.collection(db,'ecoles',eid,'videos',v,'parts')}}}
function ecMaj(e,cle,sous,val){var R=ecRef(),o={};o[cle+'.'+sous]=val==null?window.fbFns.deleteField():val;return R.F.updateDoc(R.membre(e.uid),o)}
function ecDecider(uid,ok){
  var e=ecTrouve(uid);if(!e)return;
  var faire=function(){ecEcrire(function(){var R=ecRef();return R.F.updateDoc(R.membre(uid),{statut:ok?'accepte':'refuse',promo:e.promo||''})},function(){
    if(ok){e.statut='accepte';if(!e.promo)e.promo=(EC.D.ecole.promos||[]).slice(-1)[0]||'';if(!e.jours||!e.jours.length)e.jours=new Array(20).fill(null)}
    else EC.D.eleves=EC.D.eleves.filter(function(x){return x.uid!==uid})})};
  if(ok)faire();else jdConfirmer({titre:'Refuser '+e.pseudo+' ?',texte:'Sa demande est retirée. Il pourra en refaire une avec le code.',danger:true}).then(function(r){if(r)faire()});
}
function ecObjAjouter(){
  var e=ecTrouve(EC.eleve);if(!e)return;
  jdDemander({titre:'Un objectif pour '+e.pseudo.split(' ')[0],ph:'Pas plus de 2 trades par séance',requis:true,ok:'Fixer'}).then(function(t){if(!t)return;
    ecEcrire(function(){var R=ecRef();return R.F.updateDoc(R.membre(e.uid),{objectifs:e.objectifs})},function(){(e.objectifs=e.objectifs||[]).push({t:String(t).slice(0,140),fait:false})})});
}
function ecObjRetirer(i){var e=ecTrouve(EC.eleve);if(!e)return;ecEcrire(function(){var R=ecRef();return R.F.updateDoc(R.membre(e.uid),{objectifs:e.objectifs})},function(){e.objectifs.splice(i,1)})}
function ecObjCocher(i){var e=ecMoiEleve();if(!e||!e.objectifs[i])return;ecEcrire(function(){var R=ecRef();return R.F.updateDoc(R.membre(e.uid),{objectifs:e.objectifs})},function(){e.objectifs[i].fait=!e.objectifs[i].fait})}
function ecRetour(){
  var e=ecTrouve(EC.eleve);if(!e)return;
  jdDemander({titre:'Un retour pour '+e.pseudo.split(' ')[0],texte:'Il le lira en ouvrant son école.',long:true,max:800,requis:true,ok:'Envoyer'}).then(function(t){if(!t)return;
    ecEcrire(function(){var R=ecRef();return R.F.updateDoc(R.membre(e.uid),{retours:e.retours})},function(){(e.retours=e.retours||[]).unshift({t:String(t).slice(0,800),quand:Date.now()})})});
}
function ecNotes(v){var e=ecTrouve(EC.eleve);if(!e)return;e.notes=v;if(EC.D.demo)return;var R=ecRef();R.F.setDoc(R.note(e.uid),{texte:String(v).slice(0,4000),maj:Date.now()}).catch(function(){})}

/* — La formation, côté élève — */
function ecMarquer(lid){var e=ecMoiEleve();if(!e)return;e.vus=e.vus||{};var v=e.vus[lid]?null:Date.now();
  ecEcrire(function(){return ecMaj(e,'vus',lid,v)},function(){if(v)e.vus[lid]=v;else delete e.vus[lid]})}
function ecFinVideo(lid){var e=ecMoiEleve();if(e&&!(e.vus&&e.vus[lid]))ecMarquer(lid)}
function ecCarnet(lid,v){var e=ecMoiEleve();if(!e)return;e.carnet=e.carnet||{};v=String(v||'').slice(0,4000);e.carnet[lid]=v;if(!EC.D.demo)ecMaj(e,'carnet',lid,v||null).catch(function(){})}
function ecQuizRep(lid,qi,ci){var s=EC.quiz[lid]=EC.quiz[lid]||{r:{},fini:false};if(s.fini)return;s.r[qi]=ci;ecRendre()}
function ecQuizRecommencer(lid){EC.quiz[lid]={r:{},fini:false};ecRendre()}
function ecQuizValider(lid){
  var l=ecTrouveLecon(lid),s=EC.quiz[lid];if(!l||!s)return;var Q=l.quiz.q;
  if(Object.keys(s.r).length<Q.length){jdAlerte({titre:'Encore '+(Q.length-Object.keys(s.r).length)+' question'+(Q.length-Object.keys(s.r).length>1?'s':''),texte:'Réponds à toutes les questions avant de valider.'});return}
  s.fini=true;var sc=Q.filter(function(q,i){return s.r[i]===q.b}).length,e=ecMoiEleve();
  if(!e){ecRendre();return}
  var prev=e.quiz&&e.quiz[lid],res={s:sc,n:Q.length,quand:Date.now(),r:Q.map(function(q,i){return s.r[i]})};
  // le meilleur score reste
  if(prev&&prev.s>sc){ecRendre();return}
  ecEcrire(function(){return ecMaj(e,'quiz',lid,res)},function(){(e.quiz=e.quiz||{})[lid]=res});
}
function ecRendreDevoir(lid){
  var e=ecMoiEleve(),t=document.getElementById('ec-dv-t'),li=document.getElementById('ec-dv-l');if(!e||!t)return;
  var tx=t.value.trim(),ln=li?li.value.trim():'';
  if(!tx&&!ln){jdAlerte({titre:'Ton devoir est vide',texte:'Écris ton travail ou colle un lien.'});return}
  if(ln&&!/^https:\/\/\S+$/.test(ln)){jdAlerte({type:'err',titre:'Lien non reconnu',texte:'Un lien commence par https://'});return}
  var d={texte:tx.slice(0,4000),lien:ln.slice(0,400),rendu:Date.now()};
  ecEcrire(function(){return ecMaj(e,'devoirs',lid,d)},function(){(e.devoirs=e.devoirs||{})[lid]=d}).then(function(){ecToast('Devoir envoyé à ton formateur')});
}
function ecQuestion(lid){var l=ecTrouveLecon(lid);if(!l)return;var s=ecSalons().find(function(x){return x.id==='questions'})||ecSalons().find(function(x){return !x.equipe});if(!s)return;
  EC.lec={id:l.id,t:l.t};ecSalon(s.id)}

/* — La formation, côté formateur — */
function ecCorriger(uid,lid,etat){
  var e=ecTrouve(uid),l=ecTrouveLecon(lid);if(!e||!l)return;
  jdDemander({titre:(etat==='valide'?'Valider':'À refaire')+' : '+e.pseudo.split(' ')[0],texte:l.t,etiquette:'Ton commentaire',long:true,max:800,valeur:etat==='valide'?'Clair et applicable. ':'',ok:etat==='valide'?'Valider le devoir':'Demander de le refaire',requis:etat!=='valide'}).then(function(t){
    if(t==null)return;var c={etat:etat,com:String(t).slice(0,800),quand:Date.now()};
    ecEcrire(function(){return ecMaj(e,'corrections',lid,c)},function(){(e.corrections=e.corrections||{})[lid]=c});
  });
}
function ecCoursEcrire(local){return ecEcrire(function(){var R=ecRef();return R.F.setDoc(R.cours(),{cours:EC.D.cours.cours})},local)}
function ecCoursAjouter(){
  jdDemander({titre:'Nouveau cours',etiquette:'Son titre',ph:'La gestion du risque en prop firm',requis:true,ok:'Créer le cours'}).then(function(t){if(!t)return;
    var c={id:ecId('c'),t:String(t).slice(0,80),sous:'',niveau:'Débutant',teinte:EC_TEINTES_C[ecCatalogue().length%EC_TEINTES_C.length],formateur:ecMoi().pseudo,objectifs:[],modules:[{id:ecId('m'),t:'Module 1',lecons:[]}]};
    ecCoursEcrire(function(){EC.D.cours.cours.push(c)});ecCours(c.id);ecCoursEditer()});
}
function ecCoursEditer(){var c=ecTrouveCours(EC.cours);if(!c)return;EC.edit=true;EC.br={t:c.t,sous:c.sous||'',niveau:c.niveau||'Tous niveaux',teinte:c.teinte||EC_TEINTES_C[0],objectifs:(c.objectifs||[]).join('\n')};ecRendre()}
function ecBr(k,v,re){if(!EC.br)return;EC.br[k]=v;if(re)ecRendre()}
function ecEditFin(){EC.edit=false;EC.br=null;EC.upl=null;ecRendre()}
function ecCoursEnregistrer(){var c=ecTrouveCours(EC.cours),b=EC.br;if(!c||!b)return;if(!String(b.t||'').trim()){jdAlerte({titre:'Il manque le titre'});return}
  ecCoursEcrire(function(){c.t=b.t.trim().slice(0,80);c.sous=String(b.sous||'').slice(0,200);c.niveau=b.niveau;c.teinte=b.teinte;c.objectifs=String(b.objectifs||'').split('\n').map(function(x){return x.trim()}).filter(Boolean).slice(0,10);EC.edit=false;EC.br=null})}
function ecCoursRetirer(cid){var c=ecTrouveCours(cid);if(!c)return;
  jdConfirmer({titre:'Supprimer « '+c.t+' » ?',texte:'Ses '+ecLeconsDe(c).length+' leçons disparaissent du catalogue.',danger:true}).then(function(r){if(!r)return;
    ecCoursEcrire(function(){EC.D.cours.cours=EC.D.cours.cours.filter(function(x){return x.id!==cid});EC.cours=null})})}
function ecModAjouter(cid){var c=ecTrouveCours(cid);if(!c)return;
  jdDemander({titre:'Nouveau module',etiquette:'Son titre',ph:'La gestion du risque',requis:true,ok:'Créer'}).then(function(t){if(!t)return;
    ecCoursEcrire(function(){(c.modules=c.modules||[]).push({id:ecId('m'),t:String(t).slice(0,80),lecons:[]})})})}
function ecModRetirer(cid,mid){var c=ecTrouveCours(cid),m=c&&c.modules.find(function(x){return x.id===mid});if(!m)return;
  jdConfirmer({titre:'Supprimer « '+m.t+' » ?',texte:'Ses '+m.lecons.length+' leçons disparaissent du cours.',danger:true}).then(function(r){if(r)ecCoursEcrire(function(){c.modules=c.modules.filter(function(x){return x.id!==mid})})})}
function ecLeconAjouter(cid,mid){
  var c=ecTrouveCours(cid),m=c&&c.modules.find(function(x){return x.id===mid});if(!m)return;
  jdDemander({titre:'Nouvelle leçon',etiquette:'Son titre',ph:'Placer son stop',requis:true,ok:'Créer la leçon'}).then(function(t){if(!t)return;
    var l={id:ecId('l'),type:'video',t:String(t).slice(0,100),d:'',desc:'',url:'',chap:[]};
    ecCoursEcrire(function(){m.lecons.push(l)});ecLecon(l.id);ecLeconEditer()});
}
function ecLeconRetirer(cid,mid,lid){var c=ecTrouveCours(cid),m=c&&c.modules.find(function(x){return x.id===mid});if(!m)return;
  jdConfirmer({titre:'Supprimer la leçon ?',texte:'Les progrès des élèves sur cette leçon ne comptent plus.',danger:true}).then(function(r){if(r){EC.lecon=null;EC.cours=cid;ecCoursEcrire(function(){m.lecons=m.lecons.filter(function(l){return l.id!==lid})})}})}
function ecLeconEditer(){
  var x=ecLeconBrute(EC.lecon);if(!x)return;var l=x.l;EC.edit=true;EC.upl=null;
  EC.br={type:l.type||'video',t:l.t||'',d:l.d||'',desc:l.desc||'',url:l.url||'',vnom:l.vnom||'',chap:(l.chap||[]).map(function(c){return ecDuree(c.s)+' '+c.t}).join('\n'),
    quiz:JSON.parse(JSON.stringify((l.quiz&&l.quiz.q)||[{q:'',c:['',''],b:0,x:''}])),consigne:l.devoir&&l.devoir.consigne||'',texte:l.texte||''};
  ecRendre();
}
function ecBrQ(qi,k,v,re){var q=EC.br&&EC.br.quiz[qi];if(!q)return;q[k]=v;if(re)ecRendre()}
function ecBrC(qi,ci,v){var q=EC.br&&EC.br.quiz[qi];if(q)q.c[ci]=v}
function ecBrQAjouter(){EC.br.quiz.push({q:'',c:['','',''],b:0,x:''});ecRendre()}
function ecBrQRetirer(qi){EC.br.quiz.splice(qi,1);ecRendre()}
function ecBrCAjouter(qi){EC.br.quiz[qi].c.push('');ecRendre()}
function ecBrCRetirer(qi,ci){var q=EC.br.quiz[qi];q.c.splice(ci,1);if(q.b>=q.c.length)q.b=0;else if(q.b>ci)q.b--;ecRendre()}
function ecChapLire(t){return String(t||'').split('\n').map(function(li){var m=/^\s*(?:(\d+):)?(\d{1,2}):(\d{2})\s+(.+)$/.exec(li);return m?{s:(+(m[1]||0))*3600+(+m[2])*60+(+m[3]),t:m[4].trim().slice(0,100)}:null}).filter(Boolean).sort(function(a,b){return a.s-b.s}).slice(0,40)}
function ecLeconEnregistrer(){
  var x=ecLeconBrute(EC.lecon),b=EC.br;if(!x||!b)return;var l=x.l;
  if(!String(b.t||'').trim()){jdAlerte({titre:'Il manque le titre'});return}
  if(EC.upl){jdAlerte({titre:'Import en cours',texte:'Attends la fin de l’import de la vidéo.'});return}
  if(b.type==='video'&&b.url&&!ecSource(b.url)){jdAlerte({type:'err',titre:'Lien non reconnu',texte:'Colle le lien d’une vidéo YouTube, Vimeo, Loom, Google Drive, ou d’un fichier .mp4.'});return}
  var Q=b.type==='quiz'?b.quiz.map(function(q){return {q:String(q.q||'').trim(),c:q.c.map(function(c){return String(c||'').trim()}).filter(Boolean),b:q.b,x:String(q.x||'').trim()}}).filter(function(q){return q.q&&q.c.length>=2}):[];
  if(b.type==='quiz'&&!Q.length){jdAlerte({titre:'Le quiz est vide',texte:'Une question et au moins deux réponses.'});return}
  ecCoursEcrire(function(){
    l.type=b.type;l.t=b.t.trim().slice(0,100);l.d=String(b.d||'').slice(0,20);l.desc=String(b.desc||'').slice(0,200);
    delete l.quiz;delete l.devoir;delete l.texte;delete l.chap;delete l.url;delete l.vnom;
    if(b.type==='video'){l.url=b.url||'';if(b.vnom&&/^mv:/.test(l.url))l.vnom=b.vnom;l.chap=ecChapLire(b.chap)}
    if(b.type==='quiz')l.quiz={q:Q.map(function(q){q.b=Math.min(q.b,q.c.length-1);return q})};
    if(b.type==='devoir')l.devoir={consigne:String(b.consigne||'').slice(0,2000)};
    if(b.type==='lecture')l.texte=String(b.texte||'').slice(0,8000);
    EC.edit=false;EC.br=null;delete EC.quiz[l.id];
  });
}
// Aller à un chapitre : le lecteur de la maison (YouTube, Vimeo) ou la vidéo importée.
function ecChap(s){
  var v=document.querySelector('#ec .ec-ecran video');if(v){try{v.currentTime=s;v.play()}catch(_){}return}
  var d=document.querySelector('#ec .ec-ecran .vdo');if(d&&typeof vdoJouer==='function'){vdoJouer(d,{t:s});return}
  if(EC.D.demo)ecToast('Chapitre à '+ecDuree(s)+' : la vidéo du formateur s’y place');
}
// Importer une vidéo : la démo la garde le temps de la session ; une vraie école la range chez Minotor, en morceaux.
var EC_PART=720000,EC_VID_MAX=50*1024*1024;
function ecImporter(inp){
  var f=inp.files&&inp.files[0];inp.value='';if(!f||!EC.br)return;
  if(!/^video\//.test(f.type)){jdAlerte({type:'err',titre:'Ce n’est pas une vidéo',texte:'Choisis un fichier .mp4, .webm ou .mov.'});return}
  if(f.size>EC_VID_MAX){jdAlerte({type:'err',titre:'Vidéo trop lourde',texte:'50 Mo au plus. Pour une longue vidéo, mets-la sur YouTube en « non répertoriée » ou sur Vimeo, puis colle son lien.'});return}
  if(EC.D.demo){var id='local-'+Date.now().toString(36);EC.blobs[id]=URL.createObjectURL(f);EC.br.url='mv:'+id;EC.br.vnom=f.name;ecRendre();
    ecToast('Vidéo importée pour la démo (gardée le temps de la session)');return}
  EC.upl={p:0,nom:f.name};ecRendre();
  var R=ecRef(),vid=ecId('v'),lr=new FileReader();
  lr.onerror=function(){EC.upl=null;ecRendre();jdAlerte({type:'err',titre:'Lecture impossible',texte:'Le fichier n’a pas pu être lu.'})};
  lr.onload=async function(){
    try{
      var b64=String(lr.result).split(',')[1]||'',n=Math.ceil(b64.length/EC_PART);
      await R.F.setDoc(R.video(vid),{nom:f.name.slice(0,120),type:f.type,taille:f.size,n:n,cree:Date.now(),uid:ecMoiUid(),complet:false});
      for(var i=0;i<n;i++){await R.F.setDoc(R.part(vid,i),{d:b64.slice(i*EC_PART,(i+1)*EC_PART)});EC.upl.p=(i+1)/n;var st=document.getElementById('ec-src-st');if(st)st.textContent='Import de « '+f.name+' » : '+Math.round(EC.upl.p*100)+' %'}
      await R.F.updateDoc(R.video(vid),{complet:true});
      EC.blobs[vid]=URL.createObjectURL(f);if(EC.br){EC.br.url='mv:'+vid;EC.br.vnom=f.name}EC.upl=null;ecRendre();
    }catch(err){console.warn('École',err);EC.upl=null;ecRendre();jdAlerte({type:'err',titre:'Import refusé',texte:'La base n’a pas accepté la vidéo ('+(err&&err.code||'erreur')+'). Tu peux coller un lien YouTube ou Vimeo à la place.'})}
  };
  lr.readAsDataURL(f);
}
async function ecMonterVideo(el){
  var vid=el.getAttribute('data-mv'),ch=el.parentNode&&el.parentNode.querySelector('.ec-vid-ch');if(!vid||el.getAttribute('src'))return;
  var fini=function(){if(ch)ch.remove()};
  if(EC.blobs[vid]){el.src=EC.blobs[vid];fini();return}
  if(EC.D.demo){if(ch)ch.textContent='Cette vidéo de démonstration n’est plus là : importe-la de nouveau.';return}
  try{
    var R=ecRef(),m=await R.F.getDoc(R.video(vid));if(!m.exists()||!m.data().complet)throw {code:'absente'};
    var M=m.data(),ps=await R.F.getDocs(R.parts(vid)),P=[];ps.forEach(function(x){P[+x.id]=x.data().d||''});
    var b=atob(P.join('')),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
    EC.blobs[vid]=URL.createObjectURL(new Blob([u],{type:M.type||'video/mp4'}));
    if(document.body.contains(el)){el.src=EC.blobs[vid];fini()}
  }catch(err){console.warn('École',err);if(ch)ch.textContent='La vidéo n’a pas pu se charger.'}
}

/* — Les salons — */
function ecSaisie(el){
  el.style.height='auto';el.style.height=Math.min(el.scrollHeight,180)+'px';
  var m=/(^|\s)@([^\s@]{0,24})$/.exec(el.value.slice(0,el.selectionStart)),box=document.getElementById('ec-ment');if(!box)return;
  if(!m){box.innerHTML='';box.classList.remove('on');EC.ment=null;return}
  var q=m[2].toLowerCase(),me=ecMoi().pseudo;
  EC.ment=ecStaff().map(function(s){return {pseudo:s.pseudo,t:s.titre||'Formateur'}}).concat(ecEleves().map(function(e){return {pseudo:e.pseudo,t:e.promo||'Élève'}}))
    .filter(function(x){return x.pseudo!==me&&x.pseudo.toLowerCase().indexOf(q)>=0}).slice(0,6);
  box.innerHTML=EC.ment.map(function(x,i){return '<button type="button" role="option" aria-selected="'+(i===0)+'" class="'+(i===0?'on':'')+'" onmousedown="event.preventDefault();ecMentionChoisir('+i+')">'+ecAv(x,'ec-av-s')+'<b>'+ecE(x.pseudo)+'</b><em>'+ecE(x.t)+'</em></button>'}).join('');
  box.classList.toggle('on',EC.ment.length>0);
}
function ecMentionChoisir(i){
  var x=EC.ment&&EC.ment[i],t=document.getElementById('ec-txt');if(!x||!t)return;
  var av=t.value.slice(0,t.selectionStart).replace(/@([^\s@]{0,24})$/,'@'+x.pseudo+' '),ap=t.value.slice(t.selectionStart);
  t.value=av+ap;t.focus();t.selectionStart=t.selectionEnd=av.length;EC.ment=null;var b=document.getElementById('ec-ment');if(b){b.innerHTML='';b.classList.remove('on')}
}
function ecTouche(ev){
  if(ev.key==='Enter'&&!ev.shiftKey&&!ev.isComposing){ev.preventDefault();if(EC.ment&&EC.ment.length){ecMentionChoisir(0);return}ecPublier();return}
  if(ev.key==='Escape'){if(EC.ment&&EC.ment.length){var b=document.getElementById('ec-ment');if(b){b.innerHTML='';b.classList.remove('on')}EC.ment=null}else if(EC.rep)ecRepAnnuler()}
}
function ecPublier(){
  var t=document.getElementById('ec-txt'),v=t?t.value.trim():'',sid=EC.salon,s=ecSalons().find(function(x){return x.id===sid});
  if(!s||(!v&&!EC.img))return;if(s.equipe&&EC.role!=='formateur')return;
  var moi=ecMoi(),m={id:ecId('x'),uid:moi.uid,pseudo:moi.pseudo,role:EC.role==='formateur'?'formateur':'eleve',texte:v.slice(0,2000),cree:Date.now(),reac:{},epingle:false};
  if(EC.rep)m.rep={pseudo:EC.rep.pseudo,texte:String(EC.rep.texte||'').slice(0,140)};
  if(EC.lec)m.lecon={id:EC.lec.id,t:EC.lec.t};
  if(EC.img)m.img=EC.img;
  EC.rep=null;EC.lec=null;EC.img=null;
  ecEcrire(function(){var R=ecRef(),o=Object.assign({},m);delete o.id;return R.F.setDoc(R.msg(sid,m.id),o)},function(){(EC.D.msgs[sid]=EC.D.msgs[sid]||[]).push(m)});
  var t2=document.getElementById('ec-txt');if(t2)t2.focus();
}
function ecTrouveMsg(id){return ecMsgs(EC.salon).find(function(m){return m.id===id})}
function ecRepondre(id){var m=ecTrouveMsg(id);if(!m)return;EC.rep={id:m.id,pseudo:m.pseudo,texte:m.texte};EC.picker=null;ecRendre();var t=document.getElementById('ec-txt');if(t)t.focus()}
function ecRepAnnuler(){EC.rep=null;ecRendre()}
function ecPicker(id){EC.picker=EC.picker===id?null:id;ecMajFil()}
function ecReagir(id,k){
  var m=ecTrouveMsg(id),u=ecMoi().uid;if(!m)return;m.reac=m.reac||{};var on=!!(m.reac[k]&&m.reac[k][u]);EC.picker=null;
  ecEcrire(function(){var R=ecRef(),o={};o['reac.'+k+'.'+u]=on?window.fbFns.deleteField():1;return R.F.updateDoc(R.msg(EC.salon,id),o)},function(){
    m.reac[k]=m.reac[k]||{};if(on)delete m.reac[k][u];else m.reac[k][u]=1},true);
  ecMajFil();
}
function ecEpingler(id){var m=ecTrouveMsg(id);if(!m)return;ecEcrire(function(){var R=ecRef();return R.F.updateDoc(R.msg(EC.salon,id),{epingle:!m.epingle})},function(){m.epingle=!m.epingle})}
function ecMsgRetirer(id){jdConfirmer({titre:'Supprimer le message ?',danger:true}).then(function(r){if(!r)return;var sid=EC.salon;
  ecEcrire(function(){var R=ecRef();return R.F.deleteDoc(R.msg(sid,id))},function(){EC.D.msgs[sid]=ecMsgs(sid).filter(function(m){return m.id!==id})})})}
function ecVersMsg(id){EC.pins=false;ecRendre();var el=document.getElementById('ec-m-'+id);if(el){el.scrollIntoView({block:'center'});el.classList.add('eclat');setTimeout(function(){el.classList.remove('eclat')},1600)}}
// Redessiner le fil seul (le texte en cours d'écriture reste).
function ecMajFil(){var fl=document.getElementById('ec-fil');if(!fl){ecRendre();return}var bas=fl.scrollHeight-fl.scrollTop-fl.clientHeight<80,y=fl.scrollTop;fl.innerHTML=ecFilHTML(EC.salon);fl.scrollTop=bas?fl.scrollHeight:y}
function ecImage(inp){
  var f=inp.files&&inp.files[0];inp.value='';if(!f)return;
  if(!/^image\/(png|jpeg|webp)$/.test(f.type)){jdAlerte({type:'err',titre:'Format non pris en charge',texte:'Une image PNG, JPEG ou WebP.'});return}
  var u=URL.createObjectURL(f),im=new Image();
  im.onload=function(){var k=Math.min(1,1280/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
    var q=.85,d=c.toDataURL('image/jpeg',q);while(d.length>850000&&q>.4){q-=.1;d=c.toDataURL('image/jpeg',q)}
    if(d.length>850000){jdAlerte({type:'err',titre:'Image trop lourde',texte:'Essaie une capture plus petite.'});return}
    EC.img=d;ecRendre();var t=document.getElementById('ec-txt');if(t)t.focus()};
  im.onerror=function(){URL.revokeObjectURL(u);jdAlerte({type:'err',titre:'Image illisible'})};
  im.src=u;
}
function ecImageVoir(id){
  var m=ecTrouveMsg(id);if(!m||!m.img)return;
  var o=document.createElement('div');o.className='ec-lb';o.setAttribute('role','dialog');o.setAttribute('aria-label','Image');
  o.innerHTML='<img src="'+m.img+'" alt="Image partagée par '+ecE(m.pseudo)+'"><button type="button" class="ec-x" aria-label="Fermer">'+ecSF('xmark')+'</button>';
  var fermer=function(){o.remove();document.removeEventListener('keydown',k)},k=function(e){if(e.key==='Escape')fermer()};
  o.addEventListener('click',fermer);document.addEventListener('keydown',k);document.body.appendChild(o);
}
function ecSalonsEcrire(local){return ecEcrire(function(){var R=ecRef();return R.F.updateDoc(R.ecole(),{salons:EC.D.ecole.salons,equipe:ecEquipeIds(EC.D.ecole.salons)})},local)}
// Les salons où seule l'équipe écrit : une liste à part, que les règles de la base lisent.
function ecEquipeIds(S){return (S||[]).filter(function(x){return x.equipe}).map(function(x){return x.id})}
function ecSalonAjouter(cat){
  jdDemander({titre:'Nouveau salon'+(cat?' dans '+cat:''),etiquette:'Son nom',ph:'analyses-du-soir',requis:true,ok:'Créer le salon'}).then(function(t){if(!t)return;
    var nom=ecSlug(t).slice(0,30),id=nom+'-'+Date.now().toString(36).slice(-3);
    ecSalonsEcrire(function(){(EC.D.ecole.salons=EC.D.ecole.salons||[]).push({id:id,t:nom,cat:cat||'Discussions',desc:''});(EC.D.msgs[id]=[])});ecSalon(id)});
}
function ecSalonRegler(sid){
  var s=ecSalons().find(function(x){return x.id===sid});if(!s)return;
  jdDemander({titre:'#'+s.t,etiquette:'Le nom (vide pour supprimer le salon)',valeur:s.t,ok:'Suivant'}).then(function(t){if(t==null)return;
    if(!String(t).trim()){jdConfirmer({titre:'Supprimer #'+s.t+' ?',texte:'Le salon disparaît de la colonne de l’école.',danger:true}).then(function(r){if(!r)return;
      if(EC.salon===sid)EC.onglet='apercu';ecSalonsEcrire(function(){EC.D.ecole.salons=ecSalons().filter(function(x){return x.id!==sid})})});return}
    jdDemander({titre:'#'+ecSlug(t),etiquette:'Le sujet du salon',valeur:s.desc||'',max:140,ok:'Enregistrer'}).then(function(d){
      ecSalonsEcrire(function(){s.t=ecSlug(t).slice(0,30);if(d!=null)s.desc=String(d).slice(0,140)})})});
}
function ecSalonBouger(sid,d){var S=ecSalons(),i=S.findIndex(function(x){return x.id===sid}),j=i+d;if(i<0||j<0||j>=S.length)return;
  ecSalonsEcrire(function(){var x=S[i];S[i]=S[j];S[j]=x;if(S[i].cat!==S[j].cat){var c=S[i].cat;S[i].cat=S[j].cat;S[j].cat=c}})}
// Le fil en direct d'un salon (une vraie école) : un seul abonnement à la fois.
function ecEcouter(sid){
  if(EC.ecoute&&EC.ecoute.sid===sid)return;
  if(EC.ecoute){try{EC.ecoute.stop()}catch(_){}EC.ecoute=null}
  if(!sid||!EC.D||EC.D.demo||!ecOk())return;
  var R=ecRef(),F=R.F;if(!F.onSnapshot)return;
  var stop=F.onSnapshot(F.query(R.msgs(sid),F.orderBy('cree','desc'),F.limit(100)),function(q){
    var L=[];q.forEach(function(x){L.push(Object.assign({id:x.id,reac:{}},x.data()))});L.reverse();EC.D.msgs[sid]=L;
    if(ecVue()==='salon'&&EC.salon===sid){ecMarquerLu(sid);ecMajFil()}
    else if(sid==='amphi'&&ecVue()==='amphi'&&typeof ecAmphiMaj==='function')ecAmphiMaj();
  },function(err){console.warn('École, salon',err)});
  EC.ecoute={sid:sid,stop:stop};
}

/* — Les lives — */
function ecLiveNouveau(){EC.live={t:'',jour:new Date(Date.now()+864e5).toDateString(),h:'18:30',duree:60,lien:'',desc:''};ecRendre()}
function ecLiveEnregistrer(){
  var b=EC.live;if(!b)return;var m=/^(\d{1,2})[:h](\d{2})$/.exec(String(b.h||'').trim());
  if(!String(b.t||'').trim()){jdAlerte({titre:'Il manque le titre'});return}
  if(!m||+m[1]>23||+m[2]>59){jdAlerte({titre:'L’heure n’est pas lisible',texte:'Écris-la ainsi : 18:30.'});return}
  if(b.lien&&!/^https:\/\/\S+$/.test(b.lien)){jdAlerte({type:'err',titre:'Lien non reconnu',texte:'Un lien commence par https://'});return}
  var d=new Date(b.jour);d.setHours(+m[1],+m[2],0,0);
  var v={id:ecId('v'),t:b.t.trim().slice(0,100),quand:d.getTime(),duree:b.duree||60,lien:b.lien||'',hote:ecMoi().pseudo,desc:String(b.desc||'').slice(0,300)};
  EC.live=null;
  ecEcrire(function(){var R=ecRef();return R.F.updateDoc(R.ecole(),{lives:EC.D.ecole.lives})},function(){(EC.D.ecole.lives=EC.D.ecole.lives||[]).push(v)});
  // l'annonce part dans #annonces
  if(ecSalons().some(function(s){return s.id==='annonces'})){var moi=ecMoi(),a={id:ecId('x'),uid:moi.uid,pseudo:moi.pseudo,role:'formateur',texte:'Nouveau live : **'+v.t+'**, '+ecDate(v.quand)+' à '+ecHeure(v.quand)+'. Le lien est dans Lives.',cree:Date.now(),reac:{},epingle:false};
    ecEcrire(function(){var R=ecRef(),o=Object.assign({},a);delete o.id;return R.F.setDoc(R.msg('annonces',a.id),o)},function(){(EC.D.msgs.annonces=EC.D.msgs.annonces||[]).push(a)})}
}
function ecLiveRetirer(id){jdConfirmer({titre:'Retirer ce live ?',danger:true}).then(function(r){if(!r)return;
  ecEcrire(function(){var R=ecRef();return R.F.updateDoc(R.ecole(),{lives:EC.D.ecole.lives})},function(){EC.D.ecole.lives=EC.D.ecole.lives.filter(function(v){return v.id!==id})})})}
function ecLiveRejoindre(id){var v=ecLives().find(function(x){return x.id===id});if(!v)return;
  if(ecLiveEtat(v)==='direct'){ecOnglet('amphi');return}
  if(v.lien&&/^https:\/\//.test(v.lien)){window.open(v.lien,'_blank','noopener');return}
  jdAlerte({titre:v.t,texte:EC.D.demo?'Dans une vraie école, le lien du direct (Zoom, Google Meet, YouTube en direct) s’ouvre ici.':'Le lien du direct n’est pas encore posé. Il arrive avant le début.'})}

/* — Les réglages — */
function ecRegler(k,v){v=String(v||'').trim();if(k==='nom'&&!v)return ecRendre();ecEcrire(function(){var R=ecRef(),o={};o[k]=v;return R.F.updateDoc(R.ecole(),o)},function(){EC.D.ecole[k]=v})}
function ecPromoAjouter(){jdDemander({titre:'Nouvelle promotion',ph:'Promo Janvier',requis:true,ok:'Ajouter'}).then(function(t){if(!t)return;
  ecEcrire(function(){var R=ecRef();return R.F.updateDoc(R.ecole(),{promos:EC.D.ecole.promos})},function(){(EC.D.ecole.promos=EC.D.ecole.promos||[]).push(String(t).slice(0,40))})})}
function ecPromoRetirer(i){ecEcrire(function(){var R=ecRef();return R.F.updateDoc(R.ecole(),{promos:EC.D.ecole.promos})},function(){EC.D.ecole.promos.splice(i,1)})}
function ecCodeNouveau(){
  jdConfirmer({titre:'Un nouveau code ?',texte:'L’ancien ne servira plus à entrer.'}).then(function(r){if(!r)return;
    var ancien=EC.D.ecole.code,c=ecCodeGen();
    ecEcrire(function(){var R=ecRef();return R.F.setDoc(R.F.doc(R.db,'ecoleCodes',c),{eid:R.eid}).then(function(){return R.F.updateDoc(R.ecole(),{code:c})}).then(function(){return R.F.deleteDoc(R.F.doc(R.db,'ecoleCodes',ancien)).catch(function(){})})},function(){EC.D.ecole.code=c})});
}
function ecPartagePnl(){var e=ecMoiEleve();if(!e)return;ecEcrire(function(){var R=ecRef();return R.F.updateDoc(R.membre(e.uid),{partage:e.partage,resume:ecResume(getUserData()||{},e.partage)})},function(){e.partage=e.partage||{};e.partage.pnl=!e.partage.pnl})}
function ecQuitter(){
  if(EC.D.demo){ecQuitterDemo();return}
  jdConfirmer({titre:'Quitter '+EC.D.ecole.nom+' ?',texte:'Ton école ne verra plus tes comptes. Tu pourras revenir avec un code.',danger:true}).then(function(r){if(!r)return;
    var R=ecRef();R.F.deleteDoc(R.membre(ecMoiUid())).catch(function(){}).then(function(){var d=getUserData()||{};delete d.ecole;return saveUserData(d)}).then(function(){ecEcouter(null);EC.src=null;EC.D=null;ecRendre()})});
}
function ecFermerEcole(){
  jdConfirmer({titre:'Fermer '+EC.D.ecole.nom+' ?',texte:'Les cours et les salons de l’école disparaissent. Tes élèves gardent leurs comptes.',danger:true}).then(function(r){if(!r)return;
    var R=ecRef(),code=EC.D.ecole.code;
    R.F.deleteDoc(R.F.doc(R.db,'ecoleCodes',code)).catch(function(){}).then(function(){return R.F.updateDoc(R.ecole(),{ferme:true})}).catch(function(){}).then(function(){var d=getUserData()||{};delete d.ecole;return saveUserData(d)}).then(function(){ecEcouter(null);EC.src=null;EC.D=null;ecRendre()})});
}

/* ══ 7. Une vraie école (Firestore) ══ */
var EC_SALONS_BASE=[{id:'annonces',t:'annonces',cat:'Informations',desc:'Les annonces de l’équipe',equipe:true,base:true},{id:'general',t:'général',cat:'Discussions',desc:'Tout ce qui concerne l’école',base:true},
  {id:'questions',t:'questions-cours',cat:'Discussions',desc:'Une question sur une leçon ? Pose-la depuis la leçon.',base:true},{id:'setups',t:'setups',cat:'Trading',desc:'Tes captures, avant ou après l’entrée'},{id:'resultats',t:'résultats',cat:'Trading',desc:'Challenges réussis, payouts, belles séances'}];
function ecOk(){return !!(window.fbDb&&window.fbFns&&window.fbFns.doc&&ecMoiUid())}
// Le résumé que l'élève partage : l'avancement de ses comptes réels (ni démo ni archivés), ses 20 derniers jours ouvrés, sans
// montant sauf s'il l'a choisi. Calculé chez lui, à chaque ouverture de l'école.
function ecResume(d,partage){
  var A=d.accounts||{},cpt=[],parJour={};
  Object.keys(A).forEach(function(k){
    var a=A[k];if(!a||a.demo||a.archived)return;
    var ph=a.phase==='funded'?'funded':'challenge',E;
    try{E=cptEtat(k,d,ph)}catch(_){return}
    var marge=null;try{var D=ddEtat(a,ph);if(D&&isFinite(D.room)&&D.base>0)marge=Math.max(0,Math.min(1,D.room/D.base))}catch(_){}
    var c={nom:E.nom||k,firme:E.firme,ph:ph,st:E.st,size:E.size,pct:Math.round((E.pct||0))/100,marge:marge==null?1:marge};
    if(partage&&partage.pnl)c.total=Math.round(E.total||0);
    cpt.push(c);
    (E.days||[]).forEach(function(j){var k2=String(j.date||'').slice(0,10);if(/^\d{4}-\d{2}-\d{2}$/.test(k2))parJour[k2]=(parJour[k2]||0)+(parseFloat(j.pl)||0)});
  });
  // les 20 derniers jours ouvrés, de Paris (une date seule ne passe jamais à new Date sans son heure)
  var jours=[],t=new Date(ecAuj()+'T12:00:00');
  while(jours.length<20){var w=t.getDay();if(w&&w<6){var iso=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');jours.unshift(iso in parJour?(parJour[iso]>0?1:parJour[iso]<0?-1:0):null)}t.setDate(t.getDate()-1)}
  var der=Object.keys(parJour).sort().pop();
  return {comptes:cpt.slice(0,8),jours:jours,derniere:der?new Date(der+'T18:00:00').getTime():0,payouts:cpt.length?Object.keys(A).reduce(function(s,k){try{return s+(A[k].phase==='funded'&&!A[k].demo?cptEtat(k,d,'funded').nPay:0)}catch(_){return s}},0):0,maj:Date.now()};
}
function ecDeMembre(id,m){
  var r=m.resume||{};
  return {uid:id,pseudo:m.pseudo||'Élève',promo:m.promo||'',statut:m.statut||'attente',role:m.role||'eleve',depuis:m.cree||Date.now(),derniere:r.derniere||m.cree||0,partage:m.partage||{pnl:false},
    comptes:r.comptes||[],jours:r.jours||[],disc:r.disc||0,payouts:r.payouts||0,vus:m.vus||{},quiz:m.quiz||{},devoirs:m.devoirs||{},corrections:m.corrections||{},carnet:m.carnet||{},
    objectifs:m.objectifs||[],retours:m.retours||[],notes:''};
}
async function ecCharger(){
  if(EC.charge)return;EC.charge=true;
  try{
    if(!ecOk())throw {code:'hors-ligne'};
    var d=getUserData()||{},eid=d.ecole.eid,F=window.fbFns,db=window.fbDb,uid=ecMoiUid();
    var s=await F.getDoc(F.doc(db,'ecoles',eid));
    if(!s.exists()||s.data().ferme){delete d.ecole;await saveUserData(d);throw {code:'ferme'}}
    var e=Object.assign({id:eid},s.data()),staff=(e.staff||[]).some(function(x){return x.uid===uid});
    if(!Array.isArray(e.salons)||!e.salons.length)e.salons=EC_SALONS_BASE.map(function(x){return Object.assign({},x)});
    e.lives=e.lives||[];
    EC.role=staff?'formateur':'eleve';
    if(!staff){
      // l'élève pose son résumé à jour (ses comptes de Minotor), puis lit l'école
      var ms=await F.getDoc(F.doc(db,'ecoles',eid,'membres',uid));
      if(!ms.exists())throw {code:'sorti'};
      if(ms.data().statut!=='accepte'){EC.D=null;EC.src=null;EC.charge=false;EC.err=ms.data().statut==='refuse'?'Ta demande pour entrer à '+e.nom+' n’a pas été acceptée.':'Ta demande est envoyée à '+e.nom+' : ton formateur doit l’accepter.';ecRendre();return}
      await F.updateDoc(F.doc(db,'ecoles',eid,'membres',uid),{resume:ecResume(d,ms.data().partage)}).catch(function(){});
    }
    var mb=await F.getDocs(F.collection(db,'ecoles',eid,'membres')),eleves=[];
    mb.forEach(function(x){var m=x.data();if(m.statut!=='refuse'&&m.role!=='formateur')eleves.push(ecDeMembre(x.id,m))});
    if(staff){var nt=await F.getDocs(F.collection(db,'ecoles',eid,'notes')).catch(function(){return null});if(nt)nt.forEach(function(x){var el=eleves.find(function(y){return y.uid===x.id});if(el)el.notes=x.data().texte||''})}
    var cs=await F.getDoc(F.doc(db,'ecoles',eid,'contenu','cours')).catch(function(){return null});
    // le dernier message de chaque salon (les pastilles « non lu »), les trois dernières annonces
    var msgs={},dernier={};
    await Promise.all(e.salons.map(function(sl){
      return F.getDocs(F.query(F.collection(db,'ecoles',eid,'salons',sl.id,'msgs'),F.orderBy('cree','desc'),F.limit(sl.id==='annonces'?3:1))).then(function(q){
        var L=[];q.forEach(function(x){L.push(Object.assign({id:x.id,reac:{}},x.data()))});if(L.length)dernier[sl.id]=L[0].cree;if(sl.id==='annonces')msgs.annonces=L.reverse()}).catch(function(){})}));
    EC.D={demo:false,ecole:e,eleves:eleves,cours:ecNormCours(cs&&cs.exists()?cs.data():null),msgs:msgs,dernier:dernier,moi:{uid:uid}};
  }catch(err){
    console.warn('École',err);EC.src=null;EC.D=null;
    EC.err=err&&err.code==='ferme'?'Cette école est fermée.':err&&err.code==='sorti'?'Tu ne fais plus partie de cette école.':'L’école n’a pas pu s’ouvrir : la base ne répond pas encore aux écoles. La démo reste disponible.';
  }
  EC.charge=false;ecRendre();
}
function ecCreer(){
  if(!ecOk()){jdAlerte({titre:'Connexion requise',texte:'Connecte-toi pour créer ton école.'});return}
  jdDemander({titre:'Créer mon école',etiquette:'Le nom de ton école',ph:'Academy Trading',requis:true,ok:'Créer'}).then(async function(nom){
    if(!nom)return;nom=String(nom).trim().slice(0,60);
    var F=window.fbFns,db=window.fbDb,uid=ecMoiUid(),code=ecCodeGen(),eid='e'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),moi=ecMoi();
    try{
      await F.setDoc(F.doc(db,'ecoles',eid),{nom:nom,slogan:'',code:code,proprio:uid,staffIds:[uid],staff:[{uid:uid,pseudo:moi.pseudo,titre:'Fondateur'}],promos:[],partageMin:'avancement',
        salons:EC_SALONS_BASE,equipe:ecEquipeIds(EC_SALONS_BASE),lives:[],cree:Date.now()});
      await F.setDoc(F.doc(db,'ecoleCodes',code),{eid:eid});
      await F.setDoc(F.doc(db,'ecoles',eid,'contenu','cours'),{cours:[]});
      var d=getUserData()||{};d.ecole={eid:eid,role:'formateur'};await saveUserData(d);
      EC.err='';EC.src=null;EC.D=null;ecRendre();
    }catch(err){console.warn('École',err);EC.err='La base n’accepte pas encore les écoles (les règles de Firestore sont à publier). Tu peux parcourir la démo en attendant.';ecRendre()}
  });
}
function ecRejoindre(code){
  if(!ecOk()){jdAlerte({titre:'Connexion requise',texte:'Connecte-toi pour rejoindre ton école.'});return}
  var p=code?Promise.resolve(code):jdDemander({titre:'Rejoindre mon école',etiquette:'Le code donné par ton formateur',ph:'ABCD-1234',requis:true,ok:'Envoyer ma demande'});
  p.then(async function(c){
    if(!c)return;c=String(c).trim().toUpperCase();
    var F=window.fbFns,db=window.fbDb,uid=ecMoiUid(),moi=ecMoi();
    try{
      var s=await F.getDoc(F.doc(db,'ecoleCodes',c));
      if(!s.exists()){jdAlerte({type:'err',titre:'Code inconnu',texte:'Vérifie le code avec ton formateur : « '+c+' » ne mène à aucune école.'});return}
      var eid=s.data().eid,d=getUserData()||{};
      await F.setDoc(F.doc(db,'ecoles',eid,'membres',uid),{pseudo:moi.pseudo,role:'eleve',statut:'attente',code:c,cree:Date.now(),partage:{pnl:false},vus:{},quiz:{},devoirs:{},corrections:{},carnet:{},objectifs:[],retours:[],resume:ecResume(d,{pnl:false})});
      d.ecole={eid:eid,role:'eleve'};await saveUserData(d);
      EC.err='';EC.src=null;EC.D=null;ecRendre();
    }catch(err){console.warn('École',err);EC.err='La base n’accepte pas encore les écoles (les règles de Firestore sont à publier). Tu peux parcourir la démo en attendant.';ecRendre()}
  });
}

/* ══ 8. L'adresse : #ecole, #ecole/cours/<id>, #ecole/lecon/<id>, #ecole/salon/<id>, #ecole/eleve/<nom>, #ecole/devoirs… ══ */
function ecAdr(){
  if(!EC.D)return 'ecole';
  var v=ecVue();
  if(v==='lecon')return 'ecole/lecon/'+EC.lecon;
  if(v==='cours1')return 'ecole/cours/'+EC.cours;
  if(v==='eleve'){var e=ecTrouve(EC.eleve);if(e)return 'ecole/eleve/'+ecSlug(e.pseudo)}
  if(v==='salon')return 'ecole/salon/'+EC.salon;
  return EC_ADR[EC.onglet]?'ecole/'+EC_ADR[EC.onglet]:'ecole';
}
function ecAdrVers(s,v){
  if(s[1]==='rejoindre'&&s[2]){if(v!=='ecole')switchView('ecole');if(!EC.D)setTimeout(function(){ecRejoindre(decodeURIComponent(s[2]))},50);return}
  if(!EC.D){if(v!=='ecole')switchView('ecole');return}
  var garde=EC.lec;ecNettoyer();
  if(s[1]==='lecon'&&s[2]&&ecTrouveLecon(s[2])){EC.lecon=s[2];EC.onglet='cours'}
  else if(s[1]==='cours'&&s[2]&&ecTrouveCours(s[2])){EC.cours=s[2];EC.onglet='cours'}
  else if(s[1]==='eleve'&&s[2]){var e=ecEleves().find(function(x){return ecSlug(x.pseudo)===s[2]});if(e&&EC.role==='formateur'){EC.eleve=e.uid;EC.onglet='eleves'}else EC.onglet='apercu'}
  else if((s[1]==='salon'&&s[2]&&ecSalons().some(function(x){return x.id===s[2]}))||s[1]==='communaute'){
    EC.onglet='salon';EC.salon=s[1]==='communaute'?((ecSalons().find(function(x){return x.id==='general'})||ecSalons()[0]||{}).id):s[2];EC.lec=EC.salon==='questions'?garde:null}
  else{var o=Object.keys(EC_ADR).find(function(k){return EC_ADR[k]===(s[1]||'')})||'apercu';EC.onglet=o}
  if(v==='ecole')ecRendre();else switchView('ecole');
}
function ecTitre(s){
  if(!EC.D)return '';
  if(s[1]==='eleve'&&s[2]){var e=ecEleves().find(function(x){return ecSlug(x.pseudo)===s[2]});if(e)return 'École, '+e.pseudo}
  if(s[1]==='lecon'&&s[2]){var l=ecTrouveLecon(s[2]);if(l)return l.t}
  if(s[1]==='cours'&&s[2]){var c=ecTrouveCours(s[2]);if(c)return c.t}
  if(s[1]==='salon'&&s[2]){var sl=ecSalons().find(function(x){return x.id===s[2]});if(sl)return '#'+sl.t+' — '+EC.D.ecole.nom}
  return '';
}
