/* ═════ L'École (outils/ecole/ecole.js, préfixe ec, état EC) ═════
   Demande de l'utilisateur, 21 décembre 2026 : « une section dans Minotor pour les écoles, pour qu'elles puissent suivre les
   progrès de leurs étudiants, l'avancement de leurs comptes, choisir leurs élèves… une vraie section que je pourrais proposer aux
   écoles et aux formateurs de trading, comme support pour le suivi de leurs élèves, y intégrer leurs cours, leurs vidéos, et que
   chaque école ait sa propre communauté à l'intérieur ».
   - Un seul rendu pour la démo (Minotor Academy, des élèves fictifs : rien ne se mêle au réel) et pour une vraie école
     (Firestore : ecoles/{eid}, ses membres, ses cours, ses publications ; voir la note `ecole`).
   - Le formateur : Vue d'ensemble, Élèves (et la fiche d'un élève), Cours, Communauté, Réglages.
   - L'élève : Mon école, Cours, Communauté, Ce que mon école voit (ce qu'il partage, à son choix pour les montants).
   - Jamais un montant de P&L sans l'accord de l'élève (partage.pnl) : l'avancement, les jours verts / rouges, la discipline. */
var EC={src:null,role:'formateur',onglet:'apercu',eleve:null,lecon:null,filtre:'tous',q:'',promo:'',D:null,err:'',charge:false,vu:{},com:{}};
var EC_ONGLETS_F=[['apercu','Vue d’ensemble','square_grid_2x2'],['eleves','Élèves','person_3'],['cours','Cours','play_circle'],['communaute','Communauté','chat_bubble'],['reglages','Réglages','gear']];
var EC_ONGLETS_E=[['apercu','Mon école','square_grid_2x2'],['cours','Cours','play_circle'],['communaute','Communauté','chat_bubble'],['partage','Ce que mon école voit','eye']];
var EC_ADR={apercu:'',eleves:'eleves',cours:'cours',communaute:'communaute',reglages:'reglages',partage:'partage'};

function ecE(s){return typeof esc==='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function ecSF(n){return typeof jdSF==='function'?jdSF(n,'ec-sf'):''}
function ecAuj(){return typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10)}
function ecIni(n){var p=String(n||'?').replace(/[^\p{L}\s]/gu,' ').trim().split(/\s+/);return ((p[0]||'?').charAt(0)+(p[1]?p[1].charAt(0):'')).toUpperCase()}
function ecSlug(n){return String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'eleve'}
function ecMoiUid(){return typeof currentUser!=='undefined'&&currentUser?currentUser.uid:''}
function ecCalme(){return document.documentElement.classList.contains('v2-calme')}
function ecIlya(ms){
  var j=Math.floor((Date.now()-ms)/864e5);
  if(j<=0){var h=Math.floor((Date.now()-ms)/36e5);return h<=0?'à l’instant':'il y a '+h+' h'}
  return j===1?'hier':'il y a '+j+' jours';
}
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
    {ph:'funded',pct:.82,marge:.9,disc:94,inact:0,pnl:true,payouts:2,trend:.75},
    {ph:'challenge',pct:.91,marge:.7,disc:88,inact:0,trend:.7},
    {ph:'challenge',pct:.34,marge:.18,disc:52,inact:1,trend:.3,serie:3},
    {ph:'funded',pct:.45,marge:.6,disc:81,inact:2,payouts:1,trend:.6},
    {ph:'challenge',pct:.66,marge:.55,disc:90,inact:0,trend:.65,pnl:true},
    {ph:'challenge',pct:.12,marge:.4,disc:47,inact:9,trend:.35},
    {ph:'passed',pct:1,marge:.8,disc:92,inact:1,trend:.7,recent:true},
    {ph:'challenge',pct:.58,marge:.72,disc:76,inact:3,trend:.55},
    {ph:'blown',pct:.2,marge:0,disc:41,inact:4,trend:.25,serie:4},
    {ph:'funded',pct:.97,marge:.85,disc:96,inact:0,payouts:3,trend:.8,pnl:true,payRecent:true},
    {ph:'challenge',pct:.73,marge:.66,disc:84,inact:1,trend:.6},
    {ph:'challenge',pct:.05,marge:.95,disc:70,inact:12,trend:.5},
    {ph:'challenge',pct:.49,marge:.22,disc:63,inact:0,trend:.4,serie:3},
    {ph:'funded',pct:.31,marge:.5,disc:79,inact:2,trend:.55},
    {ph:'challenge',pct:.86,marge:.74,disc:91,inact:0,trend:.7},
    {ph:'challenge',pct:.27,marge:.6,disc:68,inact:5,trend:.5},
    {ph:'challenge',pct:.62,marge:.48,disc:85,inact:1,trend:.6},
    {ph:'challenge',pct:.4,marge:.64,disc:73,inact:2,trend:.55}];
  var cours=ecCoursDemo(),lecons=[];cours.modules.forEach(function(m){m.lecons.forEach(function(l){lecons.push(l.id)})});
  var eleves=noms.map(function(n,i){
    var P=profils[i],f=firmes[i%firmes.length],taille=[50000,50000,100000,25000,150000][i%5];
    var cpt=[{nom:(f.split(' ')[0])+' '+(taille/1000)+'K',firme:f,ph:P.ph==='passed'?'challenge':P.ph==='blown'?'challenge':P.ph,st:P.ph==='passed'?'passed':P.ph==='blown'?'blown':'active',
      size:taille,pct:P.pct,marge:P.marge,total:Math.round(P.pct*taille*.06/10)*10}];
    if(P.ph==='passed')cpt.push({nom:(f.split(' ')[0])+' '+(taille/1000)+'K PA',firme:f,ph:'funded',st:'active',size:taille,pct:.08,marge:1,total:120});
    if(i%4===1)cpt.push({nom:firmes[(i+2)%firmes.length].split(' ')[0]+' 50K',firme:firmes[(i+2)%firmes.length],ph:'challenge',st:'active',size:50000,pct:Math.max(.05,P.pct-.3),marge:.8,total:900});
    // les 20 derniers jours ouvrés : 1 gagnant, -1 perdant, 0 à l'équilibre, null sans séance
    var jours=[];for(var k=0;k<20;k++){var x=R();jours.push(k>=20-P.inact?null:x<.18?null:x<.18+(1-.18)*P.trend?1:x>.96?0:-1)}
    if(P.serie)for(var s=0;s<P.serie;s++)jours[19-P.inact-s]=-1;
    var vus={};lecons.forEach(function(id,j){if(j<Math.round(lecons.length*Math.min(1,(P.disc-30)/70+R()*.15)))vus[id]=now-(lecons.length-j)*J*.8});
    return {uid:'demo-'+i,pseudo:n,promo:promos[i<10?0:1],statut:'accepte',depuis:now-(70-i*3)*J,derniere:now-P.inact*J-Math.floor(R()*8)*36e5,
      partage:{pnl:!!P.pnl},comptes:cpt,jours:jours,disc:P.disc,payouts:P.payouts||0,payRecent:!!P.payRecent,recent:!!P.recent,vus:vus,
      objectifs:i===2?[{t:'Pas plus de 2 trades par séance',fait:false},{t:'Stop journalier à 300 $ respecté 5 jours',fait:true}]:i===0?[{t:'Premier payout avant fin décembre',fait:true}]:[],
      retours:i===2?[{t:'Ton drawdown est à 18 % de la limite : réduis la taille à 1 contrat jusqu’à vendredi.',quand:now-J}]:i===6?[{t:'Bravo pour le challenge. On prépare ensemble ton plan pour le compte financé.',quand:now-2*J}]:[],
      notes:i===2?'Revenge trading après les annonces. À revoir en séance individuelle.':''};
  });
  var attente=['Thomas Weber','Sarah Zeroual','Bilal Jaziri'].map(function(n,i){
    return {uid:'demo-a'+i,pseudo:n,promo:'',statut:'attente',depuis:now-(i+1)*36e5*5,derniere:now-i*J,partage:{pnl:false},comptes:[{nom:'Apex 50K',firme:'Apex Trader Funding',ph:'challenge',st:'active',size:50000,pct:.1*i,marge:.9}],jours:[],disc:0,vus:{},objectifs:[],retours:[],notes:''}});
  var posts=[
    {id:'p1',uid:'demo-f',pseudo:'Karim Belkacem',role:'formateur',texte:'Live de débrief jeudi à 18 h 30 : on reprend vos séances de la semaine autour du NFP. Préparez vos captures.',cree:now-5*36e5,epingle:true,likes:{'demo-0':1,'demo-4':1,'demo-9':1,'demo-6':1},coms:[{pseudo:'Emma Petit',texte:'Je serai là 🙌'}]},
    {id:'p2',uid:'demo-6',pseudo:'Clara Vidal',role:'eleve',texte:'Challenge Lucid 50K validé ce matin ! Merci pour le module sur la gestion du risque, ça a tout changé.',cree:now-26*36e5,likes:{'demo-0':1,'demo-1':1,'demo-9':1,'demo-4':1,'demo-10':1,'demo-14':1,'demo-f':1},coms:[{pseudo:'Karim Belkacem',texte:'Énorme Clara. Maintenant la discipline du financé.'},{pseudo:'Yanis Kaci',texte:'Bravo !'}]},
    {id:'p3',uid:'demo-9',pseudo:'Rayan Saidi',role:'eleve',texte:'Troisième payout certifié sur Take Profit Trader. Toujours la même routine : plan le matin, stop respecté, je coupe à 11 h.',cree:now-2*864e5,likes:{'demo-0':1,'demo-6':1,'demo-f':1},coms:[]},
    {id:'p4',uid:'demo-1',pseudo:'Yanis Kaci',role:'eleve',texte:'Question pour la leçon 3 du module 2 : vous placez le stop sous la mèche ou sous le corps de la bougie de rejet ?',cree:now-3*864e5,likes:{'demo-4':1},coms:[{pseudo:'Karim Belkacem',texte:'Sous la mèche, avec un tick de marge. On le revoit jeudi.'}]}];
  return {demo:true,ecole:{id:'demo',nom:'Minotor Academy',slogan:'Former des traders disciplinés, pas des joueurs.',code:'ACAD-7K2Q',promos:promos,
    staff:[{uid:'demo-f',pseudo:'Karim Belkacem'}],partageMin:'avancement'},eleves:eleves.concat(attente),cours:cours,posts:posts,moi:{uid:'demo-f',pseudo:'Karim Belkacem'}};
}
function ecCoursDemo(){
  var L=function(id,t,d,desc){return {id:id,t:t,d:d,desc:desc,url:''}};
  return {modules:[
    {id:'m1',t:'Les fondations',desc:'Les prop firms, leurs règles, le drawdown : tout ce qui fait perdre un compte avant même le premier trade.',lecons:[
      L('l11','Comment fonctionne une prop firm','12 min','Évaluation, compte financé, payouts : le cycle complet.'),
      L('l12','Le drawdown, expliqué une fois pour toutes','18 min','EOD, trailing, statique : la différence qui coûte des comptes.'),
      L('l13','Lire les règles de payout','9 min','Constance, jours gagnants, buffer.')]},
    {id:'m2',t:'La gestion du risque',desc:'La taille de position, le stop journalier, l’équation du risque.',lecons:[
      L('l21','Ton risque par trade','15 min','Combien risquer quand le drawdown fait 2 000 $.'),
      L('l22','Le stop journalier','11 min','Savoir s’arrêter avant que le compte ne le fasse pour toi.'),
      L('l23','Placer son stop','21 min','Sous la mèche, sous le corps : les deux écoles.'),
      L('l24','Après une perte','8 min','La règle des deux trades.')]},
    {id:'m3',t:'La stratégie de l’école',desc:'Notre setup d’ouverture du Nasdaq, de A à Z.',lecons:[
      L('l31','Le contexte avant l’ouverture','14 min','Le plan du matin en dix minutes.'),
      L('l32','Le setup d’ouverture','26 min','Entrée, stop, objectifs.'),
      L('l33','Les annonces fortes','17 min','NFP, CPI, FOMC : trader ou regarder.')]},
    {id:'m4',t:'Le mental',desc:'Le journal, le tilt, la routine.',lecons:[
      L('l41','Tenir son journal dans Minotor','10 min','Saisir sa séance, le débrief, la vidéo.'),
      L('l42','Reconnaître le tilt','13 min','Les signes, et quoi faire.')]}]};
}

/* ══ 2. Les lectures : avancement, alertes, classement ══ */
function ecEleves(){return EC.D?EC.D.eleves.filter(function(e){return e.statut==='accepte'}):[]}
function ecAttente(){return EC.D?EC.D.eleves.filter(function(e){return e.statut==='attente'}):[]}
function ecLecons(){var L=[];(EC.D&&EC.D.cours&&EC.D.cours.modules||[]).forEach(function(m){(m.lecons||[]).forEach(function(l){L.push(Object.assign({m:m},l))})});return L}
function ecCoursPct(e){var L=ecLecons();if(!L.length)return 0;return L.filter(function(l){return e.vus&&e.vus[l.id]}).length/L.length}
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
// Ce qui demande le regard du formateur (rouge : le compte est en danger ; orange : à relancer), puis les bonnes nouvelles.
function ecAlertes(e){
  var A=[],c=ecPrincipal(e),inact=ecInactif(e),se=ecSerie(e);
  (e.comptes||[]).forEach(function(x){if(x.st==='active'&&x.marge!=null&&x.marge<.25)A.push({k:'neg',p:3,t:'Drawdown à '+Math.round(x.marge*100)+' % de la limite',s:x.nom})});
  if((e.comptes||[]).length&&(e.comptes||[]).every(function(x){return x.st==='blown'}))A.push({k:'neg',p:3,t:'Compte perdu',s:'À reprendre en séance individuelle'});
  if(se>=3)A.push({k:'neg',p:2,t:se+' séances perdantes d’affilée',s:'Risque de tilt'});
  if(inact>=7)A.push({k:'ora',p:1,t:'Pas de séance depuis '+inact+' jours',s:'À relancer'});
  if(e.disc&&e.disc<55)A.push({k:'ora',p:1,t:'Discipline à '+e.disc+' %',s:'Règles du jour peu suivies'});
  return A;
}
function ecBonnes(e){
  var B=[];
  if(e.recent)B.push({t:'Challenge réussi',s:(ecPrincipal(e)||{}).firme||''});
  if(e.payRecent)B.push({t:'Payout certifié',s:'Le '+(e.payouts||1)+(e.payouts>1?'e':'er')+' de son parcours'});
  var c=ecPrincipal(e);if(c&&c.st==='active'&&c.pct>=.85)B.push({t:(c.ph==='funded'?'Payout':'Objectif')+' à '+Math.round(c.pct*100)+' %',s:c.nom});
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

/* ══ 3. Le rendu ══ */
function ecHote(){return document.getElementById('ec')}
function ecRendre(){
  var h=ecHote();if(!h)return;
  if(!EC.src){
    var d=typeof getUserData==='function'?getUserData()||{}:{};
    if(d.ecole&&d.ecole.eid&&!EC.err){EC.src='reel';EC.role=d.ecole.role==='eleve'?'eleve':'formateur';ecCharger();}
  }
  if(!EC.src){h.innerHTML=ecSeuilHTML();ecAnimer(h);return}
  if(!EC.D){h.innerHTML='<div class="ec-charge"><span class="ec-sp" aria-hidden="true"></span>Ouverture de ton école…</div>';return}
  if(EC.role==='eleve'&&EC.onglet==='eleves'||EC.role==='eleve'&&EC.onglet==='reglages')EC.onglet='apercu';
  if(EC.role==='formateur'&&EC.onglet==='partage')EC.onglet='apercu';
  var corps;
  if(EC.lecon)corps=ecLecteurHTML();
  else if(EC.eleve&&EC.role==='formateur')corps=ecFicheHTML();
  else corps=({apercu:EC.role==='eleve'?ecMonEcoleHTML:ecApercuHTML,eleves:ecElevesHTML,cours:ecCoursHTML,communaute:ecCommuHTML,reglages:ecReglagesHTML,partage:ecPartageHTML}[EC.onglet]||ecApercuHTML)();
  h.innerHTML=ecHeroHTML()+ecOngletsHTML()+'<div class="ec-page" role="tabpanel" id="ec-pan">'+corps+'</div>';
  ecAnimer(h);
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
function ecN(v,suf){return '<b data-ec-n="'+v+'"'+(suf?' data-ec-s="'+suf+'"':'')+'>'+v+(suf||'')+'</b>'}

// La porte d'entrée : formateur, élève, ou la démo.
function ecSeuilHTML(){
  var err=EC.err?'<div class="ec-err" role="status">'+ecSF('exclamationmark_triangle')+'<span>'+ecE(EC.err)+'</span></div>':'';
  return '<section class="ec-seuil">'
    +'<div class="ec-seuil-h">'
      +'<b class="ec-mot" aria-hidden="true">ÉCOLE</b>'
      +'<span class="ec-sur">Minotor pour les écoles de trading</span>'
      +'<h1 class="ec-h1">Tes élèves, leurs comptes, tes cours.<br><span>Dans un seul endroit.</span></h1>'
      +'<p class="ec-lead">Suis l’avancement de chaque élève sur ses challenges et ses comptes financés, repère celui qui décroche avant qu’il ne perde son compte, publie tes cours en vidéo et fais vivre la communauté de ton école.</p>'
    +'</div>'+err
    +'<div class="ec-portes">'
      +'<button type="button" class="ec-porte or" onclick="ecCreer()"><span class="ec-porte-i">'+ecSF('person_badge_plus')+'</span><b>Je suis formateur</b><span>Crée ton école, invite tes élèves avec un code, choisis qui entre.</span><em>Créer mon école</em></button>'
      +'<button type="button" class="ec-porte" onclick="ecRejoindre()"><span class="ec-porte-i">'+ecSF('person_crop_circle_badge_plus')+'</span><b>Je suis élève</b><span>Ton formateur t’a donné un code : rejoins ton école et ses cours.</span><em>Rejoindre avec un code</em></button>'
      +'<button type="button" class="ec-porte" onclick="ecDemoOuvrir()"><span class="ec-porte-i">'+ecSF('sparkles')+'</span><b>Voir la démo</b><span>Minotor Academy, une école fictive de 18 élèves : vue du formateur et vue de l’élève.</span><em>Ouvrir la démo</em></button>'
    +'</div>'
    +'<div class="ec-atouts">'+[
      ['chart_bar','L’avancement en direct','Chaque compte de chaque élève : objectif, drawdown restant, payouts certifiés, sans qu’il ait rien à t’envoyer.'],
      ['exclamationmark_triangle','Les alertes avant la casse','Drawdown proche de la limite, séries perdantes, élève absent : la classe triée par ce qui demande ton regard.'],
      ['play_circle','Tes cours, tes vidéos','Des modules et des leçons YouTube ou Vimeo, la progression de chaque élève, leçon par leçon.'],
      ['person_3','Ta communauté privée','Annonces épinglées, questions, réussites : un fil réservé à ton école.'],
      ['lock_shield','Le respect de l’élève','Il choisit de montrer ses montants ou non. Par défaut, l’école voit l’avancement, jamais l’argent.']
    ].map(function(a,i){return '<div class="ec-atout ec-in" style="--i:'+i+'">'+ecSF(a[0])+'<b>'+a[1]+'</b><span>'+a[2]+'</span></div>'}).join('')+'</div>'
  +'</section>';
}
function ecHeroHTML(){
  var e=EC.D.ecole,f=EC.role==='formateur';
  var bascule=EC.D.demo?'<div class="ec-seg" role="radiogroup" aria-label="Voir l’école en tant que">'+[['formateur','Formateur'],['eleve','Élève']].map(function(r){
    return '<button type="button" role="radio" aria-checked="'+(EC.role===r[0])+'" class="'+(EC.role===r[0]?'on':'')+'" onclick="ecRole(\''+r[0]+'\')">'+r[1]+'</button>'}).join('')+'</div>':'';
  return '<header class="ec-hero">'
    +'<div class="ec-hero-fond" aria-hidden="true"><i></i><i></i><i></i></div>'
    +'<div class="ec-hero-l"><span class="ec-blason" aria-hidden="true">'+ecE(ecIni(e.nom))+'</span>'
      +'<div class="ec-hero-t"><span class="ec-sur">'+(EC.D.demo?'<span class="ec-demo">Démo</span>':'')+(f?'Ton école':'Ton école')+'</span>'
      +'<h1 class="ec-nom">'+ecE(e.nom)+'</h1>'+(e.slogan?'<p class="ec-slogan">'+ecE(e.slogan)+'</p>':'')+'</div></div>'
    +'<div class="ec-hero-r">'+bascule
      +(f?'<button type="button" class="ec-code" onclick="ecInviter()" data-tip="Le code que tes élèves tapent pour demander à entrer">'+ecSF('link')+'<span>Code</span><b>'+ecE(e.code)+'</b></button>':'')
      +(EC.D.demo?'<button type="button" class="ec-btn" onclick="ecQuitterDemo()">Quitter la démo</button>':'')
    +'</div>'
    +'<b class="ec-mot ec-mot-h" aria-hidden="true">ÉCOLE</b>'
  +'</header>';
}
function ecOngletsHTML(){
  var L=EC.role==='formateur'?EC_ONGLETS_F:EC_ONGLETS_E,att=ecAttente().length;
  return '<nav class="ec-tabs" role="tablist" aria-label="Rubriques de l’école">'+L.map(function(o){
    var on=EC.onglet===o[0]&&!EC.lecon&&!EC.eleve||(o[0]==='eleves'&&EC.eleve&&!EC.lecon)||(o[0]==='cours'&&EC.lecon);
    var b=o[0]==='eleves'&&att?'<span class="ec-pastille">'+att+'</span>':'';
    return '<button type="button" role="tab" aria-selected="'+!!on+'" aria-controls="ec-pan" class="ec-tab'+(on?' on':'')+'" onclick="ecOnglet(\''+o[0]+'\')">'+ecSF(o[2])+'<span>'+o[1]+'</span>'+b+'</button>'}).join('')+'</nav>';
}

/* ── La vue d'ensemble du formateur ── */
function ecApercuHTML(){
  var K=ecKpis(),E=ecEleves();
  if(!E.length)return ecVideHTML();
  var tri=E.slice().sort(function(a,b){return ecAttention(b)-ecAttention(a)||((ecPrincipal(b)||{}).pct||0)-((ecPrincipal(a)||{}).pct||0)});
  var alertes=[],bonnes=[];
  tri.forEach(function(e){ecAlertes(e).forEach(function(a){alertes.push({e:e,a:a})});ecBonnes(e).forEach(function(b){bonnes.push({e:e,b:b})})});
  alertes.sort(function(x,y){return y.a.p-x.a.p});
  var tuile=function(lib,val,sous,i){return '<div class="ec-kpi ec-in" style="--i:'+i+'"><span>'+lib+'</span>'+val+(sous?'<em>'+sous+'</em>':'')+'</div>'};
  return '<div class="ec-kpis">'
      +tuile('Élèves actifs',ecN(K.act)+'<small>/ '+K.n+'</small>','une séance ces 7 jours',0)
      +tuile('En challenge',ecN(K.ch),'comptes en cours',1)
      +tuile('Financés',ecN(K.fi),'comptes actifs',2)
      +tuile('Payouts certifiés',ecN(K.po),'depuis l’entrée à l’école',3)
      +'<div class="ec-kpi ec-kpi-an ec-in" style="--i:4">'+(typeof apAnneau==='function'?apAnneau(K.reussite,{t:K.reussite>=.5?'pos':'ora',ep:11,w:62,c:'<b>'+Math.round(K.reussite*100)+'%</b>'}):'')+'<div><span>Réussite</span><em>challenges terminés</em></div></div>'
      +'<div class="ec-kpi ec-kpi-an ec-in" style="--i:5">'+(typeof apAnneau==='function'?apAnneau(K.disc/100,{t:'neu',ep:11,w:62,c:'<b>'+K.disc+'</b>'}):'')+'<div><span>Discipline</span><em>moyenne de la classe</em></div></div>'
    +'</div>'
    +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>La classe</h2><span>Triée par ce qui demande ton regard. L’anneau : l’avancement du compte principal.</span></div>'
      +'<div class="ec-mur">'+tri.map(function(e,i){
        var c=ecPrincipal(e),A=ecAlertes(e),k=A.length?A[0].k:'',st=ecEtat(e);
        var an=typeof apAnneau==='function'?apAnneau(c?c.pct:0,{t:st.k==='neg'?'neg':c&&c.ph==='funded'?'pos':'neu',ep:7,w:76,c:ecAv(e,'ec-av-m')}):ecAv(e);
        return '<button type="button" class="ec-el ec-in'+(k?' al-'+k:'')+'" style="--i:'+Math.min(i,24)+'" onclick="ecEleve(\''+ecE(e.uid)+'\')" aria-label="'+ecE(e.pseudo+', '+st.t+(c?', '+Math.round(c.pct*100)+' %':'')+(A.length?', '+A[0].t:''))+'">'
          +(k?'<i class="ec-el-pt" aria-hidden="true"></i>':'')+an
          +'<b>'+ecE(e.pseudo.split(' ')[0])+'</b><span>'+(c?Math.round(c.pct*100)+' % · '+ecE(c.ph==='funded'?'Financé':st.t==='Challenge réussi'?'Réussi':'Challenge'):'—')+'</span></button>'}).join('')+'</div>'
    +'</section>'
    +'<div class="ec-deux">'
      +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>À surveiller</h2><span>'+alertes.length+' signal'+(alertes.length>1?'s':'')+'</span></div>'
        +(alertes.length?'<ul class="ec-liste">'+alertes.slice(0,7).map(function(x,i){return '<li class="ec-in" style="--i:'+i+'"><button type="button" onclick="ecEleve(\''+ecE(x.e.uid)+'\')">'+ecAv(x.e)
          +'<span class="ec-li-t"><b>'+ecE(x.e.pseudo)+'</b><span class="ec-ton-'+x.a.k+'">'+ecE(x.a.t)+'</span></span><em>'+ecE(x.a.s||'')+'</em>'+ecSF('chevron_right')+'</button></li>'}).join('')+'</ul>'
          :'<p class="ec-calme">Rien à signaler : toute la classe est dans ses règles.</p>')+'</section>'
      +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Les bonnes nouvelles</h2><span>À féliciter</span></div>'
        +(bonnes.length?'<ul class="ec-liste">'+bonnes.slice(0,7).map(function(x,i){return '<li class="ec-in" style="--i:'+i+'"><button type="button" onclick="ecEleve(\''+ecE(x.e.uid)+'\')">'+ecAv(x.e)
          +'<span class="ec-li-t"><b>'+ecE(x.e.pseudo)+'</b><span class="ec-ton-pos">'+ecE(x.b.t)+'</span></span><em>'+ecE(x.b.s||'')+'</em>'+ecSF('chevron_right')+'</button></li>'}).join('')+'</ul>'
          :'<p class="ec-calme">Pas encore de réussite cette semaine.</p>')+'</section>'
    +'</div>'
    +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Le pouls de la classe</h2><span>Les 20 dernières séances de chacun : vert gagnante, rouge perdante, gris sans séance. Jamais de montant.</span></div>'
      +'<div class="ec-pouls" role="table" aria-label="Les séances des 20 derniers jours">'+tri.map(function(e,i){
        return '<div class="ec-pl ec-in" role="row" style="--i:'+Math.min(i,20)+'"><button type="button" role="rowheader" onclick="ecEleve(\''+ecE(e.uid)+'\')">'+ecAv(e,'ec-av-s')+'<span>'+ecE(e.pseudo)+'</span></button>'+ecJoursHTML(e.jours)+'</div>'}).join('')
      +'<div class="ec-pl ec-pl-pied" aria-hidden="true"><span></span><div class="ec-j"><em>il y a 4 semaines</em><em>aujourd’hui</em></div></div></div>'
    +'</section>'
    +ecCoursStatsHTML();
}
function ecJoursHTML(J){
  return '<div class="ec-j" role="cell">'+(J||[]).map(function(v,i){var c=v==null?'n':v>0?'g':v<0?'p':'e';
    return '<i class="ec-j-'+c+'" style="--i:'+i+'" data-tip="'+(v==null?'Pas de séance':v>0?'Séance gagnante':v<0?'Séance perdante':'Séance à l’équilibre')+'"></i>'}).join('')+'</div>';
}
function ecCoursStatsHTML(){
  var M=(EC.D.cours&&EC.D.cours.modules)||[],E=ecEleves();if(!M.length)return '';
  return '<section class="ec-bloc"><div class="ec-bloc-h"><h2>Les cours</h2><span>La part des élèves qui ont vu chaque module en entier</span><button type="button" class="ec-lien" onclick="ecOnglet(\'cours\')">Gérer les cours'+ecSF('chevron_right')+'</button></div>'
    +'<div class="ec-mods">'+M.map(function(m,i){
      var L=m.lecons||[],n=E.filter(function(e){return L.length&&L.every(function(l){return e.vus&&e.vus[l.id]})}).length,p=E.length?n/E.length:0;
      return '<div class="ec-mod ec-in" style="--i:'+i+'"><span class="ec-mod-n">'+String(i+1).padStart(2,'0')+'</span><div><b>'+ecE(m.t)+'</b><em>'+L.length+' leçon'+(L.length>1?'s':'')+' · '+n+' élève'+(n>1?'s':'')+' sur '+E.length+'</em>'
        +(typeof apProg==='function'?apProg(p,{t:'neu',h:6}):'')+'</div><b class="ec-mod-p">'+Math.round(p*100)+'%</b></div>'}).join('')+'</div></section>';
}
function ecVideHTML(){
  return '<section class="ec-vide">'+ecSF('person_3')+'<h2>Ta classe est vide pour l’instant</h2><p>Donne ton code à tes élèves : ils demandent à entrer depuis Minotor, tu choisis qui tu acceptes.</p>'
    +'<button type="button" class="ec-btn or" onclick="ecInviter()">Inviter mes élèves</button></section>';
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
    return true;
  }).sort(function(a,b){return ecAttention(b)-ecAttention(a)||a.pseudo.localeCompare(b.pseudo)});
}
function ecElevesHTML(){
  var att=ecAttente(),L=ecFiltrer(),P=EC.D.ecole.promos||[];
  var demandes=att.length?'<section class="ec-bloc ec-dem"><div class="ec-bloc-h"><h2>Demandes pour entrer</h2><span>'+att.length+' en attente · tu choisis qui fait partie de ton école</span></div>'
    +'<ul class="ec-liste">'+att.map(function(e){var c=ecPrincipal(e);return '<li class="ec-dem-l">'+ecAv(e)+'<span class="ec-li-t"><b>'+ecE(e.pseudo)+'</b><span>'+ecE(c?c.nom+' · '+(c.firme||''):'Pas encore de compte')+' · demandé '+ecIlya(e.depuis)+'</span></span>'
      +'<span class="ec-dem-b"><button type="button" class="ec-btn" onclick="ecDecider(\''+ecE(e.uid)+'\',false)">Refuser</button><button type="button" class="ec-btn or" onclick="ecDecider(\''+ecE(e.uid)+'\',true)">Accepter</button></span></li>'}).join('')+'</ul></section>':'';
  var F=[['tous','Tous'],['surveiller','À surveiller'],['challenge','En challenge'],['finances','Financés'],['inactifs','Inactifs']];
  return demandes
    +'<div class="ec-barre"><label class="ec-cherche">'+ecSF('eye')+'<input type="search" placeholder="Un élève…" value="'+ecE(EC.q)+'" oninput="ecCherche(this.value)" aria-label="Chercher un élève"></label>'
      +'<div class="ec-seg ec-seg-f" role="radiogroup" aria-label="Filtrer les élèves">'+F.map(function(f){return '<button type="button" role="radio" aria-checked="'+(EC.filtre===f[0])+'" class="'+(EC.filtre===f[0]?'on':'')+'" onclick="ecFiltre(\''+f[0]+'\')">'+f[1]+'</button>'}).join('')+'</div>'
      +'<button type="button" class="ec-btn or" onclick="ecInviter()">'+ecSF('plus')+'Inviter</button></div>'
    +(P.length>1?'<div class="ec-promos">'+[''].concat(P).map(function(p){return '<button type="button" class="ec-chip'+(EC.promo===p?' on':'')+'" onclick="ecPromo(\''+ecE(p)+'\')">'+ecE(p||'Toutes les promos')+'</button>'}).join('')+'</div>':'')
    +'<div class="ec-tab-el" role="list" id="ec-liste-el">'+(L.length?L.map(ecLigneHTML).join(''):'<p class="ec-calme">Aucun élève ne correspond.</p>')+'</div>';
}
function ecLigneHTML(e,i){
  var c=ecPrincipal(e),A=ecAlertes(e),st=ecEtat(e),cp=ecCoursPct(e),in_=ecInactif(e);
  return '<button type="button" role="listitem" class="ec-ligne ec-in" style="--i:'+Math.min(i,16)+'" onclick="ecEleve(\''+ecE(e.uid)+'\')">'
    +'<span class="ec-lg-qui">'+ecAv(e)+'<span><b>'+ecE(e.pseudo)+'</b><em>'+ecE(e.promo||'')+'</em></span></span>'
    +'<span class="ec-lg-cpt">'+(e.comptes||[]).slice(0,3).map(function(x){return typeof cptLogo==='function'?cptLogo(x.firme,'ec-lg'):''}).join('')+'<span><b>'+ecE(c?c.nom:'—')+'</b><em class="ec-ton-'+st.k+'">'+ecE(st.t)+'</em></span></span>'
    +'<span class="ec-lg-av"><em>'+(c&&c.ph==='funded'?'Vers le payout':'Objectif')+'</em>'+(typeof apProg==='function'?apProg(c?c.pct:0,{t:st.k==='neg'?'neg':'neu',h:6}):'')+'<b>'+(c?Math.round(c.pct*100):0)+'%</b></span>'
    +'<span class="ec-lg-j">'+ecJoursHTML((e.jours||[]).slice(-10))+'</span>'
    +'<span class="ec-lg-d">'+(typeof apJauge==='function'?apJauge(e.disc||0,100,{w:34,t:e.disc>=70?'neu':'ora',txt:e.disc||0,lib:'Discipline '+(e.disc||0)+' sur 100'}):'')+'</span>'
    +'<span class="ec-lg-c"><em>Cours</em><b>'+Math.round(cp*100)+'%</b></span>'
    +'<span class="ec-lg-al">'+(A.length?'<span class="ec-tag ec-tag-'+A[0].k+'">'+ecE(A[0].t)+'</span>':'<span class="ec-act">'+(in_<1?'Séance aujourd’hui':in_===1?'Séance hier':'Il y a '+in_+' j')+'</span>')+'</span>'
    +ecSF('chevron_right')+'</button>';
}

/* ── La fiche d'un élève ── */
function ecTrouve(uid){return EC.D?EC.D.eleves.find(function(e){return e.uid===uid}):null}
function ecFicheHTML(){
  var e=ecTrouve(EC.eleve);if(!e){EC.eleve=null;return ecElevesHTML()}
  var c=ecPrincipal(e),st=ecEtat(e),A=ecAlertes(e),cp=ecCoursPct(e),gj=(e.jours||[]).filter(function(v){return v>0}).length,nj=(e.jours||[]).filter(function(v){return v!=null}).length;
  var M=(EC.D.cours&&EC.D.cours.modules)||[];
  return '<button type="button" class="ec-retour" onclick="ecFermerEleve()">'+ecSF('chevron_left')+'Les élèves</button>'
    +'<section class="ec-fiche-h">'
      +(typeof apAnneau==='function'?apAnneau(c?c.pct:0,{t:st.k==='neg'?'neg':c&&c.ph==='funded'?'pos':'neu',ep:6,w:118,c:ecAv(e,'ec-av-l')}):ecAv(e,'ec-av-l'))
      +'<div><h2>'+ecE(e.pseudo)+'</h2><p>'+ecE(e.promo||'')+' · à l’école depuis '+ecE(ecIlya(e.depuis).replace('il y a ',''))+'</p>'
        +'<div class="ec-tags"><span class="ec-tag ec-tag-'+st.k+'">'+ecE(st.t)+'</span>'+A.map(function(a){return '<span class="ec-tag ec-tag-'+a.k+'">'+ecE(a.t)+'</span>'}).join('')
        +(e.partage&&e.partage.pnl?'<span class="ec-tag">Montants partagés</span>':'<span class="ec-tag" data-tip="L’élève n’a pas choisi de montrer ses montants à l’école">Montants privés</span>')+'</div></div>'
    +'</section>'
    +'<div class="ec-kpis ec-kpis-4">'
      +'<div class="ec-kpi ec-in" style="--i:0"><span>Comptes</span>'+ecN((e.comptes||[]).length)+'<em>'+(e.comptes||[]).filter(function(x){return x.st==='active'}).length+' actifs</em></div>'
      +'<div class="ec-kpi ec-in" style="--i:1"><span>Séances gagnantes</span>'+ecN(gj)+'<small>/ '+nj+'</small><em>sur 20 jours</em></div>'
      +'<div class="ec-kpi ec-in" style="--i:2"><span>Discipline</span>'+ecN(e.disc||0)+'<small>/ 100</small><em>règles du jour suivies</em></div>'
      +'<div class="ec-kpi ec-in" style="--i:3"><span>Cours vus</span>'+ecN(Math.round(cp*100),'%')+'<em>'+ecLecons().filter(function(l){return e.vus&&e.vus[l.id]}).length+' leçons sur '+ecLecons().length+'</em></div>'
    +'</div>'
    +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Ses comptes</h2><span>Mis à jour à chaque séance qu’il saisit dans Minotor</span></div><div class="ec-cpts">'
      +(e.comptes||[]).map(function(x,i){
        var t=x.st==='blown'?'neg':x.st==='passed'?'pos':'neu';
        return '<div class="ec-cpt ec-in" style="--i:'+i+'">'+(typeof cptLogo==='function'?cptLogo(x.firme,'ec-lg-m'):'')
          +'<div class="ec-cpt-t"><b>'+ecE(x.nom)+'</b><em>'+ecE((x.firme||'')+' · '+(x.ph==='funded'?'Financé':'Challenge'))+'</em></div>'
          +'<span class="ec-tag ec-tag-'+t+'">'+(x.st==='blown'?'Perdu':x.st==='passed'?'Réussi':'En cours')+'</span>'
          +'<div class="ec-cpt-m"><span>'+(x.ph==='funded'?'Vers le payout':'Objectif')+'</span>'+(typeof apProg==='function'?apProg(x.pct,{t:t==='neg'?'neg':'neu',h:7}):'')+'<b>'+Math.round(x.pct*100)+'%</b></div>'
          +'<div class="ec-cpt-m"><span>Drawdown restant</span>'+(typeof apProg==='function'?apProg(x.marge||0,{t:x.marge<.25?'neg':x.marge<.5?'ora':'neu',h:7}):'')+'<b class="'+(x.marge<.25?'ec-ton-neg':'')+'">'+Math.round((x.marge||0)*100)+'%</b></div>'
          +(e.partage&&e.partage.pnl&&x.total!=null?'<div class="ec-cpt-pnl"><span>Net du compte</span><b class="'+(x.total>=0?'ec-ton-pos':'ec-ton-neg')+'">'+(x.total>=0?'+':'−')+'$'+Math.abs(x.total).toLocaleString('fr-FR')+'</b></div>':'')
        +'</div>'}).join('')+'</div></section>'
    +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Ses 20 dernières séances</h2><span>'+gj+' gagnantes · '+(e.jours||[]).filter(function(v){return v<0}).length+' perdantes</span></div><div class="ec-j-grand">'+ecJoursHTML(e.jours)+'</div></section>'
    +'<div class="ec-deux">'
      +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Ses objectifs</h2><span>Fixés par toi, il les voit dans son école</span></div>'
        +'<ul class="ec-obj">'+(e.objectifs||[]).map(function(o,i){return '<li class="'+(o.fait?'fait':'')+'"><span class="ec-coche" aria-hidden="true">'+(o.fait?ecSF('checkmark_circle_fill'):'')+'</span><span>'+ecE(o.t)+'</span><button type="button" class="ec-x" aria-label="Retirer l’objectif" onclick="ecObjRetirer('+i+')">'+ecSF('xmark')+'</button></li>'}).join('')
        +'</ul><button type="button" class="ec-btn" onclick="ecObjAjouter()">'+ecSF('plus')+'Fixer un objectif</button></section>'
      +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Tes retours</h2><span>Il les lit en ouvrant son école</span></div>'
        +'<ul class="ec-retours">'+(e.retours||[]).map(function(r){return '<li><p>'+ecE(r.t)+'</p><em>'+ecIlya(r.quand)+'</em></li>'}).join('')+'</ul>'
        +'<button type="button" class="ec-btn or" onclick="ecRetour()">'+ecSF('chat_bubble')+'Écrire un retour</button></section>'
    +'</div>'
    +'<div class="ec-deux">'
      +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Ses cours</h2><span>'+Math.round(cp*100)+' % vus</span></div>'
        +M.map(function(m){var L=m.lecons||[],v=L.filter(function(l){return e.vus&&e.vus[l.id]}).length;return '<div class="ec-mod-l"><b>'+ecE(m.t)+'</b>'+(typeof apProg==='function'?apProg(L.length?v/L.length:0,{t:'neu',h:5}):'')+'<em>'+v+' / '+L.length+'</em></div>'}).join('')+'</section>'
      +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Tes notes privées</h2><span>Lui ne les voit jamais</span></div>'
        +'<textarea class="ec-notes" rows="5" placeholder="Ce que tu retiens de ses séances, ce qu’il faut revoir…" onchange="ecNotes(this.value)">'+ecE(e.notes||'')+'</textarea></section>'
    +'</div>';
}

/* ── Les cours ── */
function ecCoursHTML(){
  var M=(EC.D.cours&&EC.D.cours.modules)||[],f=EC.role==='formateur',E=ecEleves(),moi=ecMoiEleve();
  var tot=ecLecons().length,vus=moi?ecLecons().filter(function(l){return moi.vus&&moi.vus[l.id]}).length:0;
  var tete=f?'<div class="ec-barre"><div class="ec-bloc-h"><h2>Tes cours</h2><span>'+M.length+' module'+(M.length>1?'s':'')+' · '+tot+' leçon'+(tot>1?'s':'')+' · une vidéo YouTube ou Vimeo par leçon</span></div><button type="button" class="ec-btn or" onclick="ecModAjouter()">'+ecSF('plus')+'Nouveau module</button></div>'
    :'<div class="ec-cours-moi">'+(typeof apAnneau==='function'?apAnneau(tot?vus/tot:0,{t:'pos',ep:9,w:84,c:'<b>'+(tot?Math.round(vus/tot*100):0)+'%</b>'}):'')+'<div><h2>Ta formation</h2><p>'+vus+' leçon'+(vus>1?'s':'')+' vue'+(vus>1?'s':'')+' sur '+tot+'</p></div>'
      +(ecProchaine()?'<button type="button" class="ec-btn or" onclick="ecLecon(\''+ecProchaine().id+'\')">'+ecSF('play_fill')+'Reprendre</button>':'')+'</div>';
  if(!M.length)return tete+'<section class="ec-vide">'+ecSF('play_circle')+'<h2>Pas encore de cours</h2><p>'+(f?'Crée un premier module, puis ajoute tes leçons avec le lien de leur vidéo.':'Ton formateur n’a pas encore publié de cours.')+'</p></section>';
  return tete+M.map(function(m,mi){
    var L=m.lecons||[];
    return '<section class="ec-module ec-in" style="--i:'+mi+'"><div class="ec-module-h"><span class="ec-mod-n">'+String(mi+1).padStart(2,'0')+'</span><div><h3>'+ecE(m.t)+'</h3>'+(m.desc?'<p>'+ecE(m.desc)+'</p>':'')+'</div>'
      +(f?'<span class="ec-module-a"><button type="button" class="ec-btn" onclick="ecLeconAjouter(\''+m.id+'\')">'+ecSF('plus')+'Leçon</button><button type="button" class="ec-x" aria-label="Supprimer le module" onclick="ecModRetirer(\''+m.id+'\')">'+ecSF('xmark')+'</button></span>':'')+'</div>'
      +'<ol class="ec-lecons">'+L.map(function(l,li){
        var vu=moi&&moi.vus&&moi.vus[l.id],n=E.filter(function(e){return e.vus&&e.vus[l.id]}).length;
        return '<li><button type="button" class="ec-lec'+(vu?' vu':'')+'" onclick="ecLecon(\''+l.id+'\')"><span class="ec-lec-i">'+(vu?ecSF('checkmark_circle_fill'):ecSF('play_fill'))+'</span>'
          +'<span class="ec-lec-t"><b>'+ecE(l.t)+'</b><em>'+ecE(l.desc||'')+'</em></span><span class="ec-lec-d">'+ecE(l.d||'')+'</span>'
          +(f?'<span class="ec-lec-v" data-tip="Les élèves qui ont vu la leçon">'+n+' / '+E.length+'</span>':'')+'</button>'
          +(f?'<button type="button" class="ec-x" aria-label="Supprimer la leçon" onclick="ecLeconRetirer(\''+m.id+'\',\''+l.id+'\')">'+ecSF('xmark')+'</button>':'')+'</li>'}).join('')
      +'</ol></section>'}).join('');
}
function ecMoiEleve(){
  if(EC.role!=='eleve'||!EC.D)return null;
  if(EC.D.demo)return EC.D.eleves.find(function(e){return e.uid==='demo-0'});
  return EC.D.eleves.find(function(e){return e.uid===ecMoiUid()})||null;
}
function ecProchaine(){var m=ecMoiEleve();return ecLecons().find(function(l){return !(m&&m.vus&&m.vus[l.id])})||null}
function ecLecteurHTML(){
  var L=ecLecons(),i=L.findIndex(function(l){return l.id===EC.lecon}),l=L[i];if(!l){EC.lecon=null;return ecCoursHTML()}
  var f=EC.role==='formateur',moi=ecMoiEleve(),vu=moi&&moi.vus&&moi.vus[l.id],suiv=L[i+1],E=ecEleves();
  var info=l.url&&typeof vdoInfo==='function'?vdoInfo(l.url):null;
  var lecteur=info&&typeof vdoHTML==='function'?vdoHTML(info,{k:'ec-'+l.id,lib:'la leçon'})
    :'<div class="ec-affiche"><span class="ec-affiche-fond" aria-hidden="true"></span><span class="ec-affiche-j">'+ecSF('play_fill')+'</span><b>'+ecE(l.t)+'</b><em>'+(EC.D.demo?'Leçon de démonstration : la vidéo du formateur s’affiche ici':'La vidéo de cette leçon n’a pas encore de lien')+'</em></div>';
  var qui=f?E.filter(function(e){return e.vus&&e.vus[l.id]}):[];
  return '<button type="button" class="ec-retour" onclick="ecFermerLecon()">'+ecSF('chevron_left')+'Les cours</button>'
    +'<div class="ec-lecteur"><div class="ec-ecran">'+lecteur+'</div>'
    +'<aside class="ec-lec-cote"><span class="ec-sur">'+ecE(l.m.t)+' · leçon '+(l.m.lecons.indexOf(l.m.lecons.find(function(x){return x.id===l.id}))+1)+'</span><h2>'+ecE(l.t)+'</h2>'+(l.desc?'<p>'+ecE(l.desc)+'</p>':'')+(l.d?'<span class="ec-tag">'+ecSF('clock')+ecE(l.d)+'</span>':'')
      +(f?'<div class="ec-vus"><b>Vue par '+qui.length+' élève'+(qui.length>1?'s':'')+' sur '+E.length+'</b><div class="ec-vus-av">'+qui.slice(0,14).map(function(e){return ecAv(e,'ec-av-s')}).join('')+(qui.length>14?'<span class="ec-av ec-av-s">+'+(qui.length-14)+'</span>':'')+'</div></div>'
        +'<button type="button" class="ec-btn" onclick="ecLeconLien(\''+l.m.id+'\',\''+l.id+'\')">'+ecSF('link')+(l.url?'Changer la vidéo':'Ajouter la vidéo')+'</button>'
       :'<button type="button" class="ec-btn'+(vu?'':' or')+'" onclick="ecVue(\''+l.id+'\')">'+(vu?ecSF('checkmark_circle_fill')+'Leçon vue':ecSF('checkmark_circle')+'Marquer comme vue')+'</button>')
      +(suiv?'<button type="button" class="ec-suiv" onclick="ecLecon(\''+suiv.id+'\')"><span>Leçon suivante</span><b>'+ecE(suiv.t)+'</b>'+ecSF('chevron_right')+'</button>':'')
    +'</aside></div>';
}

/* ── La communauté de l'école ── */
function ecCommuHTML(){
  var P=(EC.D.posts||[]).slice().sort(function(a,b){return (!!b.epingle)-(!!a.epingle)||b.cree-a.cree}),f=EC.role==='formateur',moi=ecMoi();
  var E=ecEleves().slice().sort(function(a,b){return (ecCoursPct(b)*50+(b.disc||0)/2)-(ecCoursPct(a)*50+(a.disc||0)/2)});
  return '<div class="ec-commu"><div class="ec-fil">'
    +'<div class="ec-compo">'+ecAv(moi)+'<div><textarea id="ec-txt" rows="2" maxlength="1200" placeholder="'+(f?'Une annonce, un conseil, la date du prochain live…':'Une question, une réussite, ta séance du jour…')+'"></textarea>'
      +'<div class="ec-compo-b">'+(f?'<button type="button" class="ec-sw-l" role="switch" aria-checked="false" id="ec-ep" onclick="this.setAttribute(\'aria-checked\',this.getAttribute(\'aria-checked\')!==\'true\')"><span class="ec-sw" aria-hidden="true"></span>Épingler en annonce</button>':'<span></span>')
      +'<button type="button" class="ec-btn or" onclick="ecPublier()">Publier</button></div></div></div>'
    +(P.length?P.map(function(p,i){
      var nL=Object.keys(p.likes||{}).length,aime=!!(p.likes&&p.likes[moi.uid]),ouv=EC.com[p.id];
      return '<article class="ec-post ec-in'+(p.epingle?' epingle':'')+'" style="--i:'+Math.min(i,10)+'">'
        +(p.epingle?'<span class="ec-post-pin">'+ecSF('pin')+'Annonce épinglée</span>':'')
        +'<header>'+ecAv(p)+'<span><b>'+ecE(p.pseudo)+'</b>'+(p.role==='formateur'?'<span class="ec-badge-f">Formateur</span>':'')+'<em>'+ecIlya(p.cree)+'</em></span>'
          +((f||p.uid===moi.uid)?'<button type="button" class="ec-x" aria-label="Supprimer la publication" onclick="ecPostRetirer(\''+p.id+'\')">'+ecSF('xmark')+'</button>':'')+'</header>'
        +'<p>'+ecE(p.texte)+'</p>'
        +'<footer><button type="button" class="ec-aime'+(aime?' on':'')+'" aria-pressed="'+aime+'" onclick="ecAimer(\''+p.id+'\')">'+ecSF(aime?'heart_fill':'heart')+'<b>'+nL+'</b></button>'
          +'<button type="button" class="ec-com-b" aria-expanded="'+!!ouv+'" onclick="ecComOuvrir(\''+p.id+'\')">'+ecSF('chat_bubble')+'<b>'+(p.coms||[]).length+'</b></button></footer>'
        +(ouv?'<div class="ec-coms">'+(p.coms||[]).map(function(c){return '<div class="ec-com">'+ecAv(c,'ec-av-s')+'<p><b>'+ecE(c.pseudo)+'</b> '+ecE(c.texte)+'</p></div>'}).join('')
          +'<form class="ec-com-f" onsubmit="event.preventDefault();ecCommenter(\''+p.id+'\',this.c.value)"><input name="c" maxlength="500" placeholder="Répondre…" autocomplete="off"><button type="submit" class="ec-btn">Envoyer</button></form></div>':'')
      +'</article>'}).join(''):'<p class="ec-calme">Le fil de l’école est vide : lance la première discussion.</p>')
    +'</div><aside class="ec-cote">'
      +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Le tableau de la promo</h2><span>Les cours vus et la discipline. Jamais d’argent.</span></div><ol class="ec-podium">'
        +E.slice(0,8).map(function(e,i){return '<li class="ec-in" style="--i:'+i+'"><span class="ec-rang r'+(i+1)+'">'+(i+1)+'</span>'+ecAv(e,'ec-av-s')+'<b>'+ecE(e.pseudo)+'</b><em>'+Math.round(ecCoursPct(e)*100)+'% · '+(e.disc||0)+'</em></li>'}).join('')+'</ol></section>'
      +'<section class="ec-bloc ec-membres"><div class="ec-bloc-h"><h2>Les membres</h2><span>'+(E.length+(EC.D.ecole.staff||[]).length)+' dans l’école</span></div><div class="ec-vus-av">'
        +(EC.D.ecole.staff||[]).map(function(s){return ecAv(s,'ec-av-s ec-av-f')}).join('')+E.slice(0,23).map(function(e){return ecAv(e,'ec-av-s')}).join('')+'</div></section>'
    +'</aside></div>';
}
function ecMoi(){
  if(EC.D&&EC.D.demo){if(EC.role==='eleve'){var e=ecMoiEleve();return {uid:e.uid,pseudo:e.pseudo}}return EC.D.moi}
  var d=typeof getUserData==='function'?getUserData()||{}:{},p=(d.social&&d.social.pseudo)||(typeof currentUser!=='undefined'&&currentUser&&(currentUser.displayName||String(currentUser.email||'').split('@')[0]))||'Moi';
  return {uid:ecMoiUid(),pseudo:p};
}

/* ── L'élève : son école, ce qu'il partage ── */
function ecMonEcoleHTML(){
  var moi=ecMoiEleve()||{pseudo:'',vus:{},objectifs:[],retours:[],comptes:[],jours:[]},nx=ecProchaine(),tot=ecLecons().length,vus=ecLecons().filter(function(l){return moi.vus&&moi.vus[l.id]}).length;
  var ann=(EC.D.posts||[]).filter(function(p){return p.epingle}).slice(0,2),E=ecEleves();
  var classe=E.slice().sort(function(a,b){return (ecCoursPct(b)*50+(b.disc||0)/2)-(ecCoursPct(a)*50+(a.disc||0)/2)}),rang=classe.indexOf(moi)+1;
  var c=ecPrincipal(moi);
  return '<div class="ec-moi">'
    +(nx?'<button type="button" class="ec-next ec-in" onclick="ecLecon(\''+nx.id+'\')"><span class="ec-affiche-fond" aria-hidden="true"></span><span class="ec-affiche-j">'+ecSF('play_fill')+'</span><span class="ec-next-t"><span class="ec-sur">Ta prochaine leçon · '+ecE(nx.m.t)+'</span><b>'+ecE(nx.t)+'</b><em>'+ecE((nx.d?nx.d+' · ':'')+(nx.desc||''))+'</em></span></button>'
      :'<div class="ec-next fini ec-in"><span class="ec-next-t"><span class="ec-sur">Ta formation</span><b>Toutes les leçons sont vues.</b></span></div>')
    +'<div class="ec-kpis ec-kpis-4">'
      +'<div class="ec-kpi ec-kpi-an ec-in" style="--i:0">'+(typeof apAnneau==='function'?apAnneau(tot?vus/tot:0,{t:'pos',ep:11,w:62,c:'<b>'+(tot?Math.round(vus/tot*100):0)+'%</b>'}):'')+'<div><span>Cours</span><em>'+vus+' sur '+tot+' leçons</em></div></div>'
      +'<div class="ec-kpi ec-in" style="--i:1"><span>Ton compte</span><b>'+(c?Math.round(c.pct*100)+'%':'—')+'</b><em>'+ecE(c?c.nom+' · '+(c.ph==='funded'?'vers le payout':'de l’objectif'):'Aucun compte')+'</em></div>'
      +'<div class="ec-kpi ec-in" style="--i:2"><span>Discipline</span>'+ecN(moi.disc||0)+'<small>/ 100</small><em>tes règles du jour</em></div>'
      +'<div class="ec-kpi ec-in" style="--i:3"><span>Dans la promo</span>'+(rang?ecN(rang)+'<small>/ '+E.length+'</small>':'<b>—</b>')+'<em>cours et discipline</em></div>'
    +'</div>'
    +'<div class="ec-deux">'
      +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Les retours de ton formateur</h2><span>'+(EC.D.ecole.staff&&EC.D.ecole.staff[0]?ecE(EC.D.ecole.staff[0].pseudo):'')+'</span></div>'
        +((moi.retours||[]).length?'<ul class="ec-retours">'+moi.retours.map(function(r){return '<li><p>'+ecE(r.t)+'</p><em>'+ecIlya(r.quand)+'</em></li>'}).join('')+'</ul>':'<p class="ec-calme">Pas encore de retour. Il arrive après tes premières séances.</p>')+'</section>'
      +'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Tes objectifs</h2><span>Fixés avec ton formateur</span></div>'
        +((moi.objectifs||[]).length?'<ul class="ec-obj">'+moi.objectifs.map(function(o,i){return '<li class="'+(o.fait?'fait':'')+'"><button type="button" class="ec-coche" role="checkbox" aria-checked="'+!!o.fait+'" aria-label="'+ecE(o.t)+'" onclick="ecObjCocher('+i+')">'+(o.fait?ecSF('checkmark_circle_fill'):'')+'</button><span>'+ecE(o.t)+'</span></li>'}).join('')+'</ul>':'<p class="ec-calme">Aucun objectif pour l’instant.</p>')+'</section>'
    +'</div>'
    +(ann.length?'<section class="ec-bloc"><div class="ec-bloc-h"><h2>Les annonces</h2><button type="button" class="ec-lien" onclick="ecOnglet(\'communaute\')">La communauté'+ecSF('chevron_right')+'</button></div>'
      +ann.map(function(p){return '<div class="ec-ann">'+ecSF('pin')+'<p><b>'+ecE(p.pseudo)+'</b> '+ecE(p.texte)+'</p><em>'+ecIlya(p.cree)+'</em></div>'}).join('')+'</section>':'')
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
    +ligne('Tes cours','Les leçons que tu as vues.',true,true)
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
    +'<div class="ec-champ"><span>Code d’invitation</span><div class="ec-code-l"><b>'+ecE(e.code)+'</b><button type="button" class="ec-btn" onclick="ecCodeCopier()">'+ecSF('doc_on_doc')+'Copier</button><button type="button" class="ec-btn" onclick="ecCodeNouveau()">'+ecSF('arrow_clockwise')+'Nouveau code</button></div><em>Un nouveau code rend l’ancien inutilisable. Les élèves déjà acceptés restent.</em></div>'
    +'</section><section class="ec-bloc ec-reg"><div class="ec-bloc-h"><h2>Les promotions</h2><span>Pour ranger tes élèves par session</span></div>'
    +'<div class="ec-promos">'+(e.promos||[]).map(function(p,i){return '<span class="ec-chip on">'+ecE(p)+'<button type="button" class="ec-x" aria-label="Retirer la promotion" onclick="ecPromoRetirer('+i+')">'+ecSF('xmark')+'</button></span>'}).join('')
    +'<button type="button" class="ec-chip" onclick="ecPromoAjouter()">'+ecSF('plus')+'Nouvelle promo</button></div>'
    +'</section><section class="ec-bloc ec-reg"><div class="ec-bloc-h"><h2>L’équipe</h2><span>Les formateurs de l’école</span></div>'
    +'<div class="ec-equipe">'+(e.staff||[]).map(function(s){return '<div class="ec-eq">'+ecAv(s,'ec-av-f')+'<b>'+ecE(s.pseudo)+'</b><span class="ec-badge-f">Formateur</span></div>'}).join('')+'</div>'
    +'</section>'+(EC.D.demo?'':'<section class="ec-bloc ec-reg"><div class="ec-bloc-h"><h2>Fermer l’école</h2><span>Les élèves gardent leurs comptes ; les cours et le fil de l’école disparaissent.</span></div><button type="button" class="ec-btn rouge-l" onclick="ecFermerEcole()">Fermer '+ecE(e.nom)+'</button></section>');
}

/* ══ 4. Les gestes ══ */
function ecOnglet(o){EC.onglet=o;EC.eleve=null;EC.lecon=null;ecRendre();ecHaut()}
function ecEleve(uid){EC.eleve=uid;EC.lecon=null;EC.onglet='eleves';ecRendre();ecHaut()}
function ecFermerEleve(){EC.eleve=null;ecRendre()}
function ecLecon(id){EC.lecon=id;EC.eleve=null;EC.onglet='cours';ecRendre();ecHaut()}
function ecFermerLecon(){EC.lecon=null;ecRendre()}
function ecHaut(){var p=document.getElementById('ec');if(p&&p.getBoundingClientRect().top<0)window.scrollTo(0,Math.max(0,window.scrollY+p.getBoundingClientRect().top-70))}
function ecRole(r){EC.role=r;EC.onglet='apercu';EC.eleve=null;EC.lecon=null;ecRendre()}
function ecDemoOuvrir(){EC.src='demo';EC.D=ecDemo();EC.role='formateur';EC.onglet='apercu';EC.eleve=null;EC.lecon=null;EC.err='';ecRendre();ecHaut()}
function ecQuitterDemo(){EC.src=null;EC.D=null;EC.eleve=null;EC.lecon=null;EC.onglet='apercu';ecRendre()}
function ecCherche(v){EC.q=v;var l=document.getElementById('ec-liste-el');if(l)l.innerHTML=ecFiltrer().map(ecLigneHTML).join('')||'<p class="ec-calme">Aucun élève ne correspond.</p>'}
function ecFiltre(f){EC.filtre=f;ecRendre()}
function ecPromo(p){EC.promo=p;ecRendre()}
function ecInviter(){
  var e=EC.D.ecole,lien='https://www.minotortrading.com/app#ecole/rejoindre/'+encodeURIComponent(e.code);
  jdAlerte({titre:'Inviter tes élèves',texte:'Donne-leur ce code : ils l’entrent dans Minotor → École → Je suis élève. Tu reçois leur demande et tu choisis qui entre.\n\nCode : '+e.code+'\nLien direct : '+lien});
}
function ecCodeCopier(){try{navigator.clipboard.writeText(EC.D.ecole.code)}catch(_){}jdAlerte({type:'ok',titre:'Code copié',texte:EC.D.ecole.code})}
function ecCodeGen(){var A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',s='';for(var i=0;i<8;i++){s+=A.charAt(Math.floor(Math.random()*A.length));if(i===3)s+='-'}return s}

// Toute écriture passe par ici : la démo change sur place, une vraie école écrit dans Firestore puis redessine.
function ecEcrire(fn,local){
  if(local)local();ecRendre();
  if(EC.D&&EC.D.demo||!fn)return;
  Promise.resolve().then(fn).catch(function(err){console.warn('École',err);jdAlerte({type:'err',titre:'Pas enregistré',texte:'La base a refusé l’écriture ('+(err&&err.code||'erreur')+'). Réessaie dans un instant.'})});
}
function ecRef(){var F=window.fbFns,db=window.fbDb,eid=EC.D.ecole.id;return {F:F,db:db,eid:eid,
  ecole:function(){return F.doc(db,'ecoles',eid)},membre:function(u){return F.doc(db,'ecoles',eid,'membres',u)},note:function(u){return F.doc(db,'ecoles',eid,'notes',u)},
  cours:function(){return F.doc(db,'ecoles',eid,'contenu','cours')},post:function(p){return F.doc(db,'ecoles',eid,'posts',p)},posts:function(){return F.collection(db,'ecoles',eid,'posts')}}}
function ecDecider(uid,ok){
  var e=ecTrouve(uid);if(!e)return;
  var faire=function(){ecEcrire(function(){var R=ecRef();return R.F.updateDoc(R.membre(uid),{statut:ok?'accepte':'refuse',promo:e.promo||''})},function(){
    if(ok){e.statut='accepte';if(!e.promo)e.promo=(EC.D.ecole.promos||[]).slice(-1)[0]||'';if(!e.jours||!e.jours.length)e.jours=[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]}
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
function ecVue(id){var e=ecMoiEleve();if(!e)return;ecEcrire(function(){var R=ecRef(),o={};o['vus.'+id]=e.vus[id]||window.fbFns.deleteField();return R.F.updateDoc(R.membre(e.uid),o)},function(){e.vus=e.vus||{};if(e.vus[id])delete e.vus[id];else e.vus[id]=Date.now()})}
function ecCoursEcrire(local){ecEcrire(function(){var R=ecRef();return R.F.setDoc(R.cours(),EC.D.cours)},local)}
function ecModAjouter(){jdDemander({titre:'Nouveau module',etiquette:'Son titre',ph:'La gestion du risque',requis:true,ok:'Créer'}).then(function(t){if(!t)return;
  ecCoursEcrire(function(){(EC.D.cours.modules=EC.D.cours.modules||[]).push({id:'m'+Date.now().toString(36),t:String(t).slice(0,80),desc:'',lecons:[]})})})}
function ecModRetirer(mid){var m=EC.D.cours.modules.find(function(x){return x.id===mid});if(!m)return;
  jdConfirmer({titre:'Supprimer « '+m.t+' » ?',texte:'Ses '+m.lecons.length+' leçons disparaissent du cours.',danger:true}).then(function(r){if(r)ecCoursEcrire(function(){EC.D.cours.modules=EC.D.cours.modules.filter(function(x){return x.id!==mid})})})}
function ecLeconAjouter(mid){
  var m=EC.D.cours.modules.find(function(x){return x.id===mid});if(!m)return;
  jdDemander({titre:'Nouvelle leçon',etiquette:'Son titre',ph:'Placer son stop',requis:true,ok:'Suivant'}).then(function(t){if(!t)return;
    jdDemander({titre:'La vidéo de « '+t+' »',etiquette:'Le lien YouTube ou Vimeo',ph:'https://youtu.be/…',ok:'Ajouter la leçon',annuler:'Sans vidéo pour l’instant'}).then(function(u){
      u=String(u||'').trim();
      if(u&&typeof vdoInfo==='function'&&!vdoInfo(u)){jdAlerte({type:'err',titre:'Lien non reconnu',texte:'Colle le lien d’une vidéo YouTube ou Vimeo. La leçon est ajoutée sans vidéo : tu pourras la poser depuis la leçon.'});u=''}
      ecCoursEcrire(function(){m.lecons.push({id:'l'+Date.now().toString(36),t:String(t).slice(0,100),url:u,d:'',desc:''})})})});
}
function ecLeconRetirer(mid,lid){var m=EC.D.cours.modules.find(function(x){return x.id===mid});if(!m)return;
  jdConfirmer({titre:'Supprimer la leçon ?',danger:true}).then(function(r){if(r)ecCoursEcrire(function(){m.lecons=m.lecons.filter(function(l){return l.id!==lid})})})}
function ecLeconLien(mid,lid){
  var m=EC.D.cours.modules.find(function(x){return x.id===mid}),l=m&&m.lecons.find(function(x){return x.id===lid});if(!l)return;
  jdDemander({titre:'La vidéo de la leçon',etiquette:'Le lien YouTube ou Vimeo',valeur:l.url||'',ph:'https://youtu.be/…',ok:'Enregistrer'}).then(function(u){if(u==null)return;u=String(u).trim();
    if(u&&typeof vdoInfo==='function'&&!vdoInfo(u)){jdAlerte({type:'err',titre:'Lien non reconnu',texte:'Colle le lien d’une vidéo YouTube ou Vimeo.'});return}
    ecCoursEcrire(function(){l.url=u})});
}
function ecPublier(){
  var t=document.getElementById('ec-txt'),v=t?t.value.trim():'';if(!v)return;
  var ep=document.getElementById('ec-ep'),moi=ecMoi(),p={id:'p'+Date.now().toString(36),uid:moi.uid,pseudo:moi.pseudo,role:EC.role,texte:v.slice(0,1200),cree:Date.now(),epingle:!!(ep&&ep.getAttribute('aria-checked')==='true'),likes:{},coms:[]};
  ecEcrire(function(){var R=ecRef(),o=Object.assign({},p);delete o.id;return R.F.setDoc(R.post(p.id),o)},function(){EC.D.posts.unshift(p)});
}
function ecAimer(id){var p=EC.D.posts.find(function(x){return x.id===id}),u=ecMoi().uid;if(!p)return;
  ecEcrire(function(){var R=ecRef(),o={};o['likes.'+u]=p.likes[u]?1:window.fbFns.deleteField();return R.F.updateDoc(R.post(id),o)},function(){p.likes=p.likes||{};if(p.likes[u])delete p.likes[u];else p.likes[u]=1})}
function ecComOuvrir(id){EC.com[id]=!EC.com[id];ecRendre();if(EC.com[id]){var f=document.querySelector('.ec-com-f input');if(f)f.focus()}}
function ecCommenter(id,v){v=String(v||'').trim();if(!v)return;var p=EC.D.posts.find(function(x){return x.id===id}),m=ecMoi();if(!p)return;
  ecEcrire(function(){var R=ecRef();return R.F.updateDoc(R.post(id),{coms:p.coms})},function(){(p.coms=p.coms||[]).push({uid:m.uid,pseudo:m.pseudo,texte:v.slice(0,500)})})}
function ecPostRetirer(id){jdConfirmer({titre:'Supprimer la publication ?',danger:true}).then(function(r){if(!r)return;
  ecEcrire(function(){var R=ecRef();return R.F.deleteDoc(R.post(id))},function(){EC.D.posts=EC.D.posts.filter(function(p){return p.id!==id})})})}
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
    var R=ecRef();R.F.deleteDoc(R.membre(ecMoiUid())).catch(function(){}).then(function(){var d=getUserData()||{};delete d.ecole;return saveUserData(d)}).then(function(){EC.src=null;EC.D=null;ecRendre()})});
}
function ecFermerEcole(){
  jdConfirmer({titre:'Fermer '+EC.D.ecole.nom+' ?',texte:'Les cours et le fil de l’école disparaissent. Tes élèves gardent leurs comptes.',danger:true}).then(function(r){if(!r)return;
    var R=ecRef(),code=EC.D.ecole.code;
    R.F.deleteDoc(R.F.doc(R.db,'ecoleCodes',code)).catch(function(){}).then(function(){return R.F.updateDoc(R.ecole(),{ferme:true})}).catch(function(){}).then(function(){var d=getUserData()||{};delete d.ecole;return saveUserData(d)}).then(function(){EC.src=null;EC.D=null;ecRendre()})});
}

/* ══ 5. Une vraie école (Firestore) ══ */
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
    comptes:r.comptes||[],jours:r.jours||[],disc:r.disc||0,payouts:r.payouts||0,vus:m.vus||{},objectifs:m.objectifs||[],retours:m.retours||[],notes:''};
}
async function ecCharger(){
  if(EC.charge)return;EC.charge=true;
  try{
    if(!ecOk())throw {code:'hors-ligne'};
    var d=getUserData()||{},eid=d.ecole.eid,F=window.fbFns,db=window.fbDb,uid=ecMoiUid();
    var s=await F.getDoc(F.doc(db,'ecoles',eid));
    if(!s.exists()||s.data().ferme){delete d.ecole;await saveUserData(d);throw {code:'ferme'}}
    var e=Object.assign({id:eid},s.data()),staff=(e.staff||[]).some(function(x){return x.uid===uid});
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
    var ps=await F.getDocs(F.query(F.collection(db,'ecoles',eid,'posts'),F.orderBy('cree','desc'),F.limit(60))).catch(function(){return null}),posts=[];
    if(ps)ps.forEach(function(x){posts.push(Object.assign({id:x.id,likes:{},coms:[]},x.data()))});
    EC.D={demo:false,ecole:e,eleves:eleves,cours:cs&&cs.exists()?cs.data():{modules:[]},posts:posts,moi:{uid:uid}};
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
      await F.setDoc(F.doc(db,'ecoles',eid),{nom:nom,slogan:'',code:code,proprio:uid,staffIds:[uid],staff:[{uid:uid,pseudo:moi.pseudo}],promos:[],partageMin:'avancement',cree:Date.now()});
      await F.setDoc(F.doc(db,'ecoleCodes',code),{eid:eid});
      await F.setDoc(F.doc(db,'ecoles',eid,'contenu','cours'),{modules:[]});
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
      await F.setDoc(F.doc(db,'ecoles',eid,'membres',uid),{pseudo:moi.pseudo,role:'eleve',statut:'attente',code:c,cree:Date.now(),partage:{pnl:false},vus:{},objectifs:[],retours:[],resume:ecResume(d,{pnl:false})});
      d.ecole={eid:eid,role:'eleve'};await saveUserData(d);
      EC.err='';EC.src=null;EC.D=null;ecRendre();
    }catch(err){console.warn('École',err);EC.err='La base n’accepte pas encore les écoles (les règles de Firestore sont à publier). Tu peux parcourir la démo en attendant.';ecRendre()}
  });
}

/* ══ 6. L'adresse : #ecole, #ecole/eleves, #ecole/eleve/<nom>, #ecole/cours, #ecole/lecon/<id>, #ecole/communaute… ══ */
function ecAdr(){
  if(!EC.D)return 'ecole';
  if(EC.lecon)return 'ecole/lecon/'+EC.lecon;
  if(EC.eleve){var e=ecTrouve(EC.eleve);if(e)return 'ecole/eleve/'+ecSlug(e.pseudo)}
  return EC_ADR[EC.onglet]?'ecole/'+EC_ADR[EC.onglet]:'ecole';
}
function ecAdrVers(s,v){
  if(s[1]==='rejoindre'&&s[2]){if(v!=='ecole')switchView('ecole');if(!EC.D)setTimeout(function(){ecRejoindre(decodeURIComponent(s[2]))},50);return}
  if(!EC.D){if(v!=='ecole')switchView('ecole');return}
  if(s[1]==='lecon'&&s[2]&&ecLecons().some(function(l){return l.id===s[2]})){EC.lecon=s[2];EC.eleve=null;EC.onglet='cours'}
  else if(s[1]==='eleve'&&s[2]){var e=ecEleves().find(function(x){return ecSlug(x.pseudo)===s[2]});if(e&&EC.role==='formateur'){EC.eleve=e.uid;EC.lecon=null;EC.onglet='eleves'}}
  else{var o=Object.keys(EC_ADR).find(function(k){return EC_ADR[k]===(s[1]||'')})||'apercu';EC.onglet=o;EC.eleve=null;EC.lecon=null}
  if(v==='ecole')ecRendre();else switchView('ecole');
}
function ecTitre(s){
  if(s[1]==='eleve'&&s[2]&&EC.D){var e=ecEleves().find(function(x){return ecSlug(x.pseudo)===s[2]});if(e)return 'École, '+e.pseudo}
  if(s[1]==='lecon'&&s[2]&&EC.D){var l=ecLecons().find(function(x){return x.id===s[2]});if(l)return l.t}
  return '';
}
