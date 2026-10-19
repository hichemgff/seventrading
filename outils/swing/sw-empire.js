/* ═══ MINOTOR — L'EMPIRE EN MODE SWING (outils/swing/sw-empire.js) ═══
   Demande de l'utilisateur (18 octobre 2026) : « finaliser toutes les sections pour le swing ». En mode Swing, la page de
   l'Empire (outils/empire/empire.js, hôte #emp) se lit sur les comptes du swing (jdCompteDuMode(k,'swing')) et sur les
   lignes de la comptabilité du swing (jdFiltreLignes('swing')) ; le mode Scalping ne voit rien de tout cela.
   - Les tuiles : édifices, payouts (en vert), « Positions » à la place de « Séances » (les positions clôturées, leur R total,
     les gagnantes), la conquête (les challenges du swing), l'or de l'empire.
   - La ligne d'horizon, les chantiers, validés, financés, ruines, les terres : les comptes du swing (mapxDonnees lu sur les
     seuls comptes et lignes du swing). L'âge de l'empire se lit sur les positions clôturées (un recul ouvert de 15 % du
     sommet de leur cumul = âge sombre ; les cinq dernières en gain = âge d'or).
   - La chronique : les douze derniers mois (victoires et chutes des comptes), les temps forts (avec la meilleure position),
     et les événements, positions clôturées comprises (« Position clôturée · MNQ long · +1,6 R · Apex 50K #1 », +$1,100).
   - Les Travaux du swing (le moteur des missions du monde, outils/monde/monde-missions.js) : en mode Swing, mdmListe rend
     les Travaux du swing à la place de ceux du scalping — « Un stop sur chaque position » et « Une thèse pour chaque entrée »
     (chaque jour où une position est ouverte), « Pose ton plan de la semaine », « Ton bilan de la semaine » (la Discipline
     de la semaine faite), « Revue du week-end » (sa règle cochée, ou un jour « Revue » au calendrier), la toison d'or en
     bonus (un payout du swing). Des identifiants sw-… : rien ne se mêle aux Travaux du scalping (mis.f / mis.fs gardent
     chacun les leurs) ; l'XP et l'or se reçoivent comme les autres, en entrant dans le monde (mdmVerifier). Le fil d'Ariane
     suit le bilan de la semaine (mdmContexte).
   Au style d'Apple, comme la page du Scalping (ses classes emp-*, ses listes groupées, sa page de calendrier). */

function sweActif(){return typeof jdMode==='function'&&jdMode()==='swing'}
function sweR(v){return swNum(v)?(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(1).replace('.',',')+' R':'—'}
function swePosNom(x){return x.nom+' '+(x.sens==='short'?'short':'long')}

/* ══════════ 1. Les Travaux du swing ══════════ */
// Une position du réel : hors compte Minotor, ou sur au moins un compte réel. Une position des seuls comptes démo n'entre
// jamais dans l'Empire ni dans ses Travaux (outils/demo/) ; comme swgFermees, un compte qui n'existe plus ne compte pas.
function swePosReelle(p,A){
  A=A||((typeof getUserData==='function'?getUserData():null)||{}).accounts||{};
  var ex=(Array.isArray(p&&p.comptes)?p.comptes:[]).filter(function(k){return !!A[k]});
  return !ex.length||ex.some(function(k){return !estDemo(A[k])});
}
// Les positions vivantes un jour donné (ouvertes ce jour-là ou avant, pas encore clôturées la veille), du réel.
function sweVivantes(j){
  return swS().positions.filter(function(p){
    if(!p||!swePosReelle(p))return false;var de=String(p.date||'').slice(0,10);if(!de||de>j)return false;
    return !p.ferme||String(p.ferme.date||'').slice(0,10)>=j;
  });
}
var SWE_MIS=[
  {id:'sw-stop',p:'jour',si:true,ico:'bouclier',nom:'Un stop sur chaque position',quoi:'Chaque position ouverte aujourd’hui a son stop dans la plateforme.',xp:40,or:15,aller:'sw-pos',
    lire:function(C){var L=sweVivantes(C.j);if(!L.length)return {sans:true};var n=L.filter(function(p){return swNum(+p.stop)}).length;return {ok:n===L.length,prog:[n,L.length]}}},
  {id:'sw-these',p:'jour',si:true,ico:'note',nom:'Une thèse pour chaque entrée',quoi:'La thèse et l’invalidation écrites pour chaque position ouverte aujourd’hui.',xp:30,or:10,aller:'sw-pos',
    lire:function(C){var L=swS().positions.filter(function(p){return p&&String(p.date||'').slice(0,10)===C.j&&swePosReelle(p)});if(!L.length)return {sans:true};
      var n=L.filter(function(p){return String(p.these||'').trim()&&String(p.invalid||'').trim()}).length;return {ok:n===L.length,prog:[n,L.length]}}},
  {id:'sw-plan',p:'semaine',ico:'cible',nom:'Pose ton plan de la semaine',quoi:'Ta forme, le feu et la taille de la semaine, posés avant ta première position.',xp:80,or:30,aller:'sw-plan',
    lire:function(C){var P=swS().plans[swCleSem(C.j)];return {ok:!!(P&&P.posee)}}},
  {id:'sw-bilan',p:'semaine',ico:'bouclier',nom:'Ton bilan de la semaine',quoi:'Coche ta semaine dans la Discipline, ou écris son mot.',xp:100,or:40,aller:'dsc',
    lire:function(C){try{return {ok:!!swd2Semaine(swLundi(C.j)).tenue}}catch(_){return {ok:false}}}},
  {id:'sw-revue',p:'semaine',ico:'calendrier',nom:'Revue du week-end',quoi:'Tes positions relues, les niveaux tracés : la règle « Revue du week-end faite » cochée, ou un jour « Revue » au calendrier.',xp:60,or:25,aller:'dsc',
    lire:function(C){
      var lun=swLundi(C.j), ok=C.sem.jours.some(function(d){return C.cal[d]&&C.cal[d].tag==='revue'});
      if(!ok)try{ok=swd2Semaine(lun).cases.some(function(c){return c.r.rec&&c.r.rec.id==='revue'&&c.on})}catch(_){}
      return {ok:ok}}},
  {id:'sw-toison',p:'semaine',bonus:true,ico:'payout',nom:'La toison d’or',quoi:'En bonus : un payout reçu cette semaine sur un compte du swing.',xp:150,or:80,aller:'compta',
    lire:function(C){var f=jdFiltreLignes('swing');return {ok:C.pays.some(function(p){return C.sem.jours.indexOf(String(p.date||'').slice(0,10))>=0&&f(p)})}}}
];
function sweMisDef(id){return SWE_MIS.filter(function(m){return m.id===id})[0]||null}
// Les symboles des Travaux du swing sur la page de l'Empire (EMP_MIS d'empire.js).
if(typeof EMP_MIS==='object'&&EMP_MIS)Object.assign(EMP_MIS,{'sw-stop':'checkmark_shield','sw-these':'square_pencil','sw-plan':'calendar','sw-bilan':'checkmark_seal','sw-revue':'book','sw-toison':'money_dollar_circle'});

/* ══════════ 2. Les données de la page, sur les comptes et les lignes du swing ══════════ */
// La lecture des terres et de la chronique (mapxDonnees) sur une vue des seules données du swing : getUserData le temps
// de l'appel, qui est synchrone (rien ne s'écrit pendant ce temps).
function sweMapx(d,sw,f){
  if(typeof mapxDonnees!=='function')return null;
  var acc=d.accounting||{}, vue=Object.assign({},d,{accounts:{},accounting:Object.assign({},acc,{
    payouts:(acc.payouts||[]).filter(function(r){return f(r)}),expenses:(acc.expenses||[]).filter(function(r){return f(r)})})});
  Object.keys(d.accounts||{}).forEach(function(k){if(sw(k))vue.accounts[k]=d.accounts[k]});
  var o=window.getUserData;
  window.getUserData=function(){return vue};
  try{return mapxDonnees()}catch(e){console.warn('empire swing :',e);return null}
  finally{window.getUserData=o}
}
/* L'âge de l'empire en swing, lu sur le cumul des positions clôturées (de la plus ancienne à la plus récente) : un recul
   ouvert de 15 % du sommet = âge sombre ; les cinq dernières en gain = âge d'or ; sinon âge stable. */
function sweAge(L){
  var age={titre:'Âge stable',cls:'stable',txt:'Ton swing tient sa ligne, ni conquête ni recul notable.'};age.html=empE(age.txt);
  var A=L.slice().reverse();if(!A.length)return age;
  var cum=0,som=0;A.forEach(function(x){cum+=x.net;som=Math.max(som,cum)});
  var dd=som-cum;
  if(som>0&&dd/som>=.15)return {titre:'Âge sombre',cls:'sombre',txt:'Un recul de '+empM(dd)+' depuis le sommet de tes positions, toujours ouvert.',
    html:'Un recul de <b class="baisse">'+empM(dd)+'</b> depuis le sommet de tes positions, toujours ouvert.'};
  var r=A.slice(-5);
  if(r.length>=5&&r.every(function(x){return x.net>0})){var g=r.reduce(function(s,x){return s+x.net},0);
    return {titre:'Âge d’or',cls:'or',txt:'Tes cinq dernières positions clôturées en gain : '+empS(g)+'.',html:'Tes cinq dernières positions clôturées en gain : <b class="hausse">'+empS(g)+'</b>.'}}
  return age;
}
function sweDonnees(D){
  var d=D.data, po=null;try{po=typeof swcPortes==='function'?swcPortes(d):null}catch(_){po=null}
  var sw=function(k){return jdCompteDuMode(k,'swing',d,po||undefined)}, f=jdFiltreLignes('swing',d);
  var E=Object.assign({},D);
  E.sw=true;
  E.C=D.C.filter(function(c){return sw(c.n)});
  var pays=((d.accounting||{}).payouts||[]).filter(function(p){return Number(p.amount)>0&&f(p)});
  var deps=((d.accounting||{}).expenses||[]).filter(function(e){return Number(e.price)>0&&f(e)});
  E.pay=pays.reduce(function(s,p){return s+Number(p.amount)},0);E.nbPay=pays.length;
  E.dep=deps.reduce(function(s,e){return s+Number(e.price)},0);E.net=E.pay-E.dep;
  E.par={chantier:[],valide:[],finance:[],live:[],ruine:[]};
  E.C.forEach(function(c){E.par[c.k].push(c)});
  E.payes=E.C.filter(function(c){return c.paye});
  E.fin=E.C.filter(function(c){return c.ph==='funded'});
  E.M=sweMapx(d,sw,f);
  // Le réel seulement (outils/demo/) : une position copiée sur un compte démo n'apporte que sa part réelle.
  E.pos=typeof swgFermees==='function'?swgFermees(d,{monde:'reel'}):[];
  E.bilan=typeof swgBilan==='function'?swgBilan(E.pos):null;
  E.age=sweAge(E.pos);
  var A=d.accounts||{};
  E.vide=!E.C.length&&!pays.length&&!deps.length&&!E.pos.length&&!swOuvertes(d).filter(function(p){return swePosReelle(p,A)}).length;
  return E;
}

/* ══════════ 3. Les pièces de la page en swing ══════════ */
function sweTeteHTML(){
  return '<header class="emp-tete"><h1>Empire</h1><p>Ton empire de swing, bâti position après position : chaque compte est un édifice, chaque position clôturée s’écrit dans la chronique.</p></header>';
}
function sweChiffresHTML(D){
  if(D.vide)return '';
  var B=D.bilan||{n:0}, debout=D.C.length-D.par.ruine.length;
  var chR=D.C.filter(function(c){return c.ph==='challenge'&&c.k==='ruine'}).length, chV=D.par.valide.length, chT=chV+chR;
  var taux=chT?chV/chT*100:null, roi=D.dep>0?D.pay/D.dep:null;
  var k=function(i,sym,lib,val,sous,o){o=o||{};
    return '<div class="emp-k" style="--n:'+i+'"><span class="emp-k-h">'+empSF(sym)+'<span>'+lib+'</span></span>'
      +'<div class="emp-k-m"><b class="emp-k-v'+(o.cls?' '+o.cls:'')+'"'+(o.v!=null?' data-v="'+o.v+'" data-f="'+o.f+'"':'')+'>'+val+'</b>'+(o.an||'')+'</div>'
      +'<em>'+sous+'</em></div>'};
  var anC=apAnneau(chT?[{v:chV,t:'pos'},{v:chR,t:'neg'}]:0,{w:44,ep:14,anim:D.anim,cls:'emp-k-an',
    lib:chT?chV+' challenges validés, '+chR+' tombés':'Aucun challenge terminé'});
  var posSous=B.n?'<span class="'+empTon(B.Rtot)+'">'+sweR(B.Rtot)+'</span> au total · '+B.nG+' gagnante'+(B.nG>1?'s':'')+' sur '+B.n
    :'aucune position clôturée';
  return '<div class="emp-ks swe-ks">'
    +k(0,'building_2','Édifices',empNb(D.C.length),debout+' debout · '+empPl(D.par.ruine.length,'ruine'),{v:D.C.length,f:'n'})
    +k(1,'money_dollar_circle','Payouts',empM(D.pay),empPl(D.nbPay,'payout')+(roi!=null?' · '+(Math.round(roi*100)/100).toString().replace('.',',')+' $ pour 1 $ investi':''),
      {v:Math.round(D.pay),f:'m',cls:D.pay>0?'hausse':''})
    +k(2,'layers','Positions',empNb(B.n),posSous,{v:B.n,f:'n'})
    +k(3,'flag','Conquête',taux==null?'—':Math.round(taux)+' %',chT?chV+' validés sur '+chT+' challenges terminés':'aucun challenge terminé',{an:anC,v:taux==null?null:Math.round(taux),f:'p'})
    +(D.or?k(4,'bag','Or de l’empire',empNb(D.or.solde),empNb(D.or.payouts)+' de tes payouts · '+empNb(D.or.missions)+' des Travaux',{v:D.or.solde,f:'n'})
      :k(4,'lock_shield','Net réel',empS(D.net),'payouts − dépenses du swing',{v:Math.round(D.net),f:'s',cls:empTon(D.net)}))
    +'</div>';
}
// Les Travaux du swing : la même liste que celle du Scalping, ses mots pour le swing.
function sweMissionsHTML(D){
  if(!D.mis||!D.mis.length)return '';
  var J=D.mis.filter(function(q){return q.d.p==='jour'}), S=D.mis.filter(function(q){return q.d.p==='semaine'});
  // L'anneau : les Travaux de la semaine (le swing vit à la semaine ; le bonus n'y compte pas).
  var compte=S.filter(function(q){return q.compte}), faites=compte.filter(function(q){return q.fait||q.e.ok}).length;
  var ligne=function(q){
    var e=q.e||{}, pr=e.prog, fait=q.fait||e.ok, va=!fait&&!e.sans&&!e.rate&&q.d.aller;
    var etat=q.fait?'<span class="ap-badge emp-mi-e">'+empSF('checkmark')+'Faite</span>'
      :e.ok?'<span class="ap-badge emp-mi-e" data-tip="L’XP et l’or se reçoivent en entrant dans l’empire">'+empSF('checkmark')+'Remplie</span>'
      :e.sans?'<span class="ap-badge emp-mi-e">Pas de position</span>':'';
    var corps='<span class="ap-tu">'+empSF(fait?'checkmark_circle_fill':EMP_MIS[q.d.id]||'scope')+'</span>'
      +'<span class="ap-li-t"><b>'+empE(q.d.nom)+(q.d.bonus?' <span class="ap-badge">bonus</span>':'')+'</b><em>'+empE(q.d.quoi)+'</em>'
      +(pr&&!fait?'<span class="emp-mi-pr">'+apProg(Math.min(1,pr[0]/pr[1]),{t:'neu',h:4,cls:'emp-mi-pg'})+'<i>'+pr[0]+' / '+pr[1]+'</i></span>':'')
      +'<small>+'+q.d.xp+' XP · +'+q.d.or+' or</small></span>';
    if(va)return '<button type="button" class="ap-li emp-mi" data-aller="'+empE(q.d.aller)+'">'+corps+'<span class="ap-li-v emp-mi-go">Y aller</span>'+empSF('chevron_right','ap-li-ch')+'</button>';
    return '<div class="ap-li emp-mi'+(fait?' fait':'')+(e.sans?' sans':'')+'">'+corps+(etat?'<span class="ap-li-v">'+etat+'</span>':'')+'</div>';
  };
  var tout=compte.length&&faites===compte.length;
  var droite='<div class="emp-mi-score">'+apAnneau(compte.length?faites/compte.length:0,{t:tout?'pos':'neu',w:44,ep:14,anim:D.anim,
      lib:faites+' sur '+compte.length+' Travaux de la semaine faits'})
    +'<span><b>'+faites+' / '+compte.length+'</b><em>cette semaine</em></span></div>';
  var corps='<div class="emp-mis">'+empGr({titre:'Aujourd’hui',droite:'tes positions',corps:J.map(ligne).join('')})
    +empGr({titre:'Cette semaine',droite:'du lundi au dimanche',corps:S.map(ligne).join('')})+'</div>'
    +'<p class="emp-note">Les Travaux du swing récompensent tes habitudes, jamais le risque : rien ne te demande d’ouvrir une position.'
    +(D.misMonde?' '+empPl(D.misMonde,'autre Travail t’attend','autres Travaux t’attendent')+' dans l’empire aujourd’hui.':'')+'</p>';
  return empSec('emp-mis','Les Travaux du swing','De l’XP et de l’or pour ton empire, à la semaine',corps,droite);
}
/* La chronique en swing : les douze derniers mois des comptes du swing (victoires au-dessus, chutes en dessous), les temps
   forts (dont la meilleure position), puis les événements — positions clôturées comprises —, du plus récent au plus ancien. */
function sweChroniqueHTML(D){
  var M=D.M||{evts:[],terrs:{},payouts:[]}, P=D.pos||[], LIB={'c-actif':['Chantier ouvert',''],'f-actif':['Financé ouvert','g'],'c-valide':['Challenge validé','g'],
    'c-crame':['Compte tombé','r'],'f-crame':['Financé tombé','r'],'f-payout':['Payout','g']};
  var Ev=(M.evts||[]).map(function(e){return {date:e.date,h:'',t:'e',e:e}}).concat(P.map(function(x){return {date:x.iso,h:x.h||'',t:'p',x:x}}));
  if(!Ev.length)return '';
  Ev.sort(function(a,b){return (b.date+b.h).localeCompare(a.date+a.h)});
  var vus=Ev.slice(0,EMP.chron?60:8), an=String(D.auj).slice(0,4);
  var nomDeC=function(ev){if(ev.c){try{return typeof nomDe==='function'?nomDe(ev.c.cle)||ev.c.nom:ev.c.nom}catch(_){return ev.c.nom}}
    return ev.terr!=null&&M.terrs&&M.terrs[ev.terr]?(ev.terr?M.terrs[ev.terr].nom:'Sans prop firm'):'Le Trésor'};
  var mois=[], auj=new Date(D.auj+'T12:00:00');
  for(var i=11;i>=0;i--){var dm=new Date(auj.getFullYear(),auj.getMonth()-i,1);mois.push({k:dm.getFullYear()+'-'+('0'+(dm.getMonth()+1)).slice(-2),l:dm.toLocaleDateString('fr-FR',{month:'short'}).replace('.',''),g:0,r:0})}
  (M.evts||[]).forEach(function(ev){var m=mois.find(function(x){return x.k===String(ev.date).slice(0,7)});if(!m)return;var t=(LIB[ev.k]||[])[1];if(t==='g')m.g++;else if(t==='r')m.r++});
  var mg=Math.max.apply(null,mois.map(function(m){return m.g})), mr=Math.max.apply(null,mois.map(function(m){return m.r}));
  var tg=mois.reduce(function(s,m){return s+m.g},0), tr=mois.reduce(function(s,m){return s+m.r},0);
  var lignes='grid-template-rows:'+Math.max(mg,.0001)+'fr '+mr+'fr 22px';
  var frise=tg+tr?'<div class="emp-fr" data-carre role="img" aria-label="'+empE('Sur les 12 derniers mois : '+empPl(tg,'victoire')+', '+empPl(tr,'chute')+'.')+'">'
    +mois.map(function(m,i){return '<div class="emp-fr-m" style="--n:'+i+';'+lignes+'" data-tip="'+empE(m.l+' : '+empPl(m.g,'victoire')+' · '+empPl(m.r,'chute'))+'">'
      +'<span class="g">'+(m.g?'<i style="--h:'+(m.g/mg*100).toFixed(1)+'%"></i>':'')+'</span>'
      +'<span class="r">'+(m.r?'<i style="--h:'+(m.r/mr*100).toFixed(1)+'%"></i>':'')+'</span><em>'+m.l+'</em></div>'}).join('')+'</div>'
    +'<div class="emp-fr-leg"><span><i class="g" aria-hidden="true"></i><b>'+empPl(tg,'victoire')+'</b><em>validés, financés ouverts, payouts</em></span>'
    +'<span><i class="r" aria-hidden="true"></i><b>'+empPl(tr,'chute')+'</b><em>comptes tombés</em></span></div>'
    :'<p class="emp-fr-vide">Aucun compte du swing n’a bougé ces douze derniers mois.</p>';
  // Les temps forts : le premier édifice, la meilleure position, le meilleur mois, le plus gros payout, le mois le plus dur.
  var nomMois=function(k){var d=new Date(k+'-01T12:00:00');return isNaN(d)?k:d.toLocaleDateString('fr-FR',{month:'long',year:'numeric'})};
  var forts=[], c0=D.C.filter(function(c){return c.ne})[0];
  if(c0)forts.push(['hammer','Le premier édifice',empE(c0.nom),empDate(c0.ne,true),c0.n]);
  var best=null;P.forEach(function(x){if(x.net>0&&(!best||x.net>best.net))best=x});
  if(best)forts.push(['layers','La meilleure position',empE(swePosNom(best))+(swNum(best.R)?' · '+sweR(best.R):'')+' · '+empDate(best.iso,true),'<b class="hausse">'+empS(best.net)+'</b>',best.comptes[0]||'']);
  var mb=null, md=null;mois.forEach(function(m){if(m.g&&(!mb||m.g>mb.g))mb=m;if(m.r&&(!md||m.r>md.r))md=m});
  if(mb)forts.push(['chart_bar','Le meilleur mois',empPl(mb.g,'victoire'),nomMois(mb.k)]);
  var pg=null;(M.payouts||[]).forEach(function(p){if(p.montant>0&&(!pg||p.montant>pg.montant))pg=p});
  if(pg)forts.push(['money_dollar_circle','Le plus gros payout',empE(pg.compte?pg.compte.nom:pg.terr!=null&&M.terrs[pg.terr]?M.terrs[pg.terr].nom:'Le Trésor')+(pg.date?' · '+empDate(pg.date,true):''),
    '<b class="hausse">+'+empM(pg.montant)+'</b>',pg.compte&&pg.compte.cle]);
  if(md)forts.push(['exclamationmark_triangle','Le mois le plus dur',empPl(md.r,'chute'),nomMois(md.k)]);
  var fortsHTML=forts.length?empGr({titre:'Les temps forts',corps:forts.map(function(f){
    var t='<span class="ap-tu">'+empSF(f[0])+'</span><span class="ap-li-t"><b>'+f[1]+'</b><em>'+f[2]+'</em></span><span class="ap-li-v">'+f[3]+'</span>';
    return f[4]?'<button type="button" class="ap-li emp-fo" data-cpt="'+empE(f[4])+'">'+t+empSF('chevron_right','ap-li-ch')+'</button>':'<div class="ap-li emp-fo">'+t+'</div>'}).join('')}):'';
  var liste='<ol class="emp-ch">'+vus.map(function(o){
    var y=String(o.date||'').slice(0,4), t, cpt, lib;
    if(o.t==='p'){
      var x=o.x, cn=x.comptes.length?x.comptes.map(function(k){return swNom(k)}).join(', '):'hors compte';
      t=empPage(x.iso)+'<span class="ap-li-t"><b>Position clôturée</b><em>'+empE(swePosNom(x)+(swNum(x.R)?' · '+sweR(x.R):'')+' · '+(x.comptes.length>1?x.comptes.length+' comptes':cn))+(y&&y!==an?' · '+y:'')+'</em></span>'
        +'<span class="ap-li-v"><b class="'+empTon(x.net)+'">'+empS(x.net)+'</b></span>';
      lib='Position clôturée, '+swePosNom(x)+(swNum(x.R)?', '+sweR(x.R):'')+', '+empS(x.net)+', '+cn+', '+empDate(x.iso,true);
      cpt=x.comptes[0];
      return '<li>'+(cpt?'<button type="button" class="ap-li emp-ch-l swe-ch-p" data-cpt="'+empE(cpt)+'" aria-label="'+empE(lib)+'">'+t+empSF('chevron_right','ap-li-ch')+'</button>'
        :'<button type="button" class="ap-li emp-ch-l swe-ch-p" data-aller="sw-jr" aria-label="'+empE(lib)+'">'+t+empSF('chevron_right','ap-li-ch')+'</button>')+'</li>';
    }
    var ev=o.e, L=LIB[ev.k]||['Événement',''];cpt=ev.c&&ev.c.cle;
    var sous=empE(nomDeC(ev))+(y&&y!==an?' · '+y:'');
    var val=ev.k==='f-payout'&&ev.montant?'<span class="ap-li-v"><b class="hausse">+'+empM(ev.montant)+'</b></span>':'';
    t=empPage(ev.date)+'<span class="ap-li-t"><b>'+L[0]+'</b><em>'+sous+'</em></span>'+val;
    return '<li>'+(cpt?'<button type="button" class="ap-li emp-ch-l" data-cpt="'+empE(cpt)+'" aria-label="'+empE(L[0]+(val?' de '+empM(ev.montant):'')+', '+nomDeC(ev)+', '+empDate(ev.date,true))+'">'+t+empSF('chevron_right','ap-li-ch')+'</button>'
      :'<div class="ap-li emp-ch-l">'+t+'</div>')+'</li>';
  }).join('')+'</ol>'
    +(Ev.length>8?empPlus('chron',EMP.chron,'Toute la chronique ('+Ev.length+')'):'');
  return empSec('emp-chron','La chronique','Ce qui s’est passé dans ton empire de swing, du plus récent au plus ancien',
    '<div class="emp-chg"><div class="emp-chg-c">'+empGr({titre:'Les 12 derniers mois',droite:'victoires et chutes',bcls:'emp-fr-b',corps:frise})+fortsHTML+'</div>'
    +empGr({titre:'Les derniers événements',droite:EMP.chron&&Ev.length>60?'les 60 plus récents sur '+Ev.length:empPl(Ev.length,'événement')+(P.length?' · '+empPl(P.length,'position'):''),corps:liste})+'</div>');
}
function swePremiersPasHTML(){
  var E=[['layers','Ouvre une position','Sur un compte du swing : elle se tient la nuit et le week-end, avec son stop et sa thèse.'],
    ['flag','Clôture-la','Son résultat s’écrit sur le compte et dans la chronique de ton empire.'],
    ['money_dollar_circle','Encaisse un payout','Chaque payout rentre au Trésor et fait monter ton niveau.'],
    ['checkmark_shield','Tiens ta semaine','Le plan de la semaine et la Discipline de la semaine remplissent tes Travaux.']];
  return empSec('emp-pas','Comment l’empire grandit','Quatre gestes, et ton empire de swing se bâtit tout seul',
    empGr({titre:'Tes premiers pas',corps:E.map(function(e){return '<div class="ap-li emp-pa"><span class="ap-tu">'+empSF(e[0])+'</span><span class="ap-li-t"><b>'+e[1]+'</b><em>'+e[2]+'</em></span></div>'}).join('')}));
}

/* ══════════ 4. Le branchement ══════════
   Les pièces d'empire.js sont des déclarations globales qu'empRendre appelle par leur nom : en mode Swing, chacune passe à
   sa version swing. Le moteur des missions (mdmListe, mdmContexte, mdmAller) et « Y aller » de la page (empAller) aussi. */
(function(){
  if(typeof empDonnees==='function'){var oD=empDonnees;
    window.empDonnees=function(){var D=oD.apply(this,arguments);if(!sweActif())return D;try{return sweDonnees(D)}catch(e){console.warn('empire swing :',e);return D}};
  }
  var paire=function(nom,f){var o=window[nom];if(typeof o!=='function')return;
    window[nom]=function(D){if(D&&D.sw){try{return f.apply(this,arguments)}catch(e){console.warn('empire swing :',e)}}return o.apply(this,arguments)}};
  paire('empChiffresHTML',sweChiffresHTML);
  paire('empMissionsHTML',sweMissionsHTML);
  paire('empChroniqueHTML',sweChroniqueHTML);
  if(typeof empCiteHTML==='function'){var oC=empCiteHTML;
    window.empCiteHTML=function(D){var h=oC.apply(this,arguments);return D&&D.sw?h.replace(' dans ton empire · un clic ouvre le compte',' du swing · un clic ouvre le compte'):h};
  }
  if(typeof empTeteHTML==='function'){var oT=empTeteHTML;window.empTeteHTML=function(){return sweActif()?sweTeteHTML():oT.apply(this,arguments)}}
  if(typeof empPremiersPasHTML==='function'){var oP=empPremiersPasHTML;window.empPremiersPasHTML=function(){return sweActif()?swePremiersPasHTML():oP.apply(this,arguments)}}
  // « Y aller » : le plan de la semaine et les positions du cockpit, le journal swing.
  var allerSw=function(k){var b={'sw-pos':'pos','sw-plan':'plan','sw-jr':'jr'}[k];if(b&&typeof swAller==='function'){swAller(b);return true}return false};
  if(typeof empAller==='function'){var oA=empAller;window.empAller=function(k){if(allerSw(k))return;return oA.apply(this,arguments)}}
  if(typeof mdmAller==='function'){var oM=mdmAller;
    window.mdmAller=function(k){
      if({'sw-pos':1,'sw-plan':1}[k]){try{if(typeof mdFermer==='function')mdFermer()}catch(_){}setTimeout(function(){allerSw(k)},420);return}
      return oM.apply(this,arguments);
    };
  }
  // Les Travaux : en mode Swing, ceux du swing (et les deux du monde, les mêmes pour tous).
  if(typeof mdmListe==='function'){var oL=mdmListe;
    window.mdmListe=function(S){
      if(!sweActif())return oL.apply(this,arguments);
      S=S||{};var C=mdmContexte(), mis=S.mis||(S.mis=mdmEtat()), out=[];
      SWE_MIS.forEach(function(d){var e={};try{e=d.lire(C)||{}}catch(_){}
        out.push({d:d,e:e,fait:!!(d.p==='jour'?mis.f[d.id]:mis.fs[d.id]),compte:!e.sans&&!d.bonus})});
      mdmDuMonde(C.j).forEach(function(d){var v=mdmCompteur(mis,d);out.push({d:d,e:{ok:v>=d.cible,prog:[Math.min(v,d.cible),d.cible]},fait:!!mis.f[d.id],compte:true})});
      return out;
    };
  }
  // Le fil d'Ariane et « tenu » : le bilan de la semaine en mode Swing.
  if(typeof mdmContexte==='function'){var oX=mdmContexte;
    window.mdmContexte=function(){
      var C=oX.apply(this,arguments);if(!sweActif()||typeof swd2Semaine!=='function')return C;
      var memo={};var sem=function(iso){var l=swLundi(iso);if(!memo[l])try{memo[l]=swd2Semaine(l)}catch(_){memo[l]={tenue:false,parfait:false}}return memo[l]};
      C.tenu=function(iso){return !!sem(iso).tenue};
      C.parfait=function(iso){var W=sem(iso);return !!(W.tenue&&W.parfait)};
      return C;
    };
  }
})();
