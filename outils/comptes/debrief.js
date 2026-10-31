/* ══════════════════════════════════════════════════════════════════
   LE DÉBRIEF QUI S'ÉCRIT TOUT SEUL (outils/comptes/debrief.js)
   Une idée de la synchro Tradovate, choisie par l'utilisateur (18 octobre 2026) :
   la séance finie, Minotor l'a déjà lue — en tête de la séance dépliée (fiche →
   journal), « Le débrief » : ce qu'elle a été (de quelle heure à quelle heure, les
   trades — une position compte pour un trade —, le net, les gagnants), ce que
   disent tes règles de la Discipline ce jour-là (verif.js), et ce qui la distingue
   de tes habitudes sur ce compte (plus de trades, une taille plus grosse, des
   perdants tenus plus longtemps que les gagnants, un début plus tôt, ta meilleure
   ou ta pire séance depuis…). Le texte est prêt : « Ajouter à mes notes » le pose
   dans les notes de la séance ; il ne reste que ta note sur 10 et ton vocal.
   La fin de séance (la synchro Tradovate : plus de nouveau trade depuis 20 min,
   DBF_FIN) arrive en notification (« Ta séance est prête »), qui ouvre la séance.
   Rien n'est écrit sans ton geste : le débrief se recalcule à chaque dessin.
   ══════════════════════════════════════════════════════════════════ */
var DBF={t:{},vus:{}};
var DBF_FIN=20*60*1000;   // la séance est finie quand plus aucun trade n'arrive depuis 20 min

function dbfMed(L){if(!L.length)return null;var s=L.slice().sort(function(a,b){return a-b}),m=Math.floor(s.length/2);return s.length%2?s[m]:(s[m-1]+s[m])/2}
function dbfMoy(L){return L.length?L.reduce(function(a,b){return a+b},0)/L.length:null}
function dbfPl(n,s,p){return n+' '+(n>1?(p||s+'s'):s)}
function dbfUsd(v,signe){var n=Math.round(Number(v)||0);return (n<0?'−':signe&&n>0?'+':'')+'$'+Math.abs(n).toLocaleString('en-US')}
function dbfHM(s){return typeof dsvHM==='function'?dsvHM(s):''}
function dbfDuree(sec){sec=Math.max(0,Math.round(sec||0));if(sec<60)return sec+' s';var m=Math.floor(sec/60),r=sec%60;if(m<60)return m+' min'+(r&&m<10?' '+r+' s':'');return Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')}
function dbfFois(x){var r=Math.round(x*10)/10;return r>=2.95&&r<3.05?'trois fois':r>=1.95&&r<2.05?'deux fois':String(r).replace('.',',')+' fois'}

/* Une séance lue sur son carnet : ses trades (le relevé, à sa date), regroupés en positions, son net, ses gagnants, ses
   durées, sa taille, ses heures (de Paris). null : la séance n'a pas de relevé. */
function dbfSeance(acc,pd,iso){
  var tv=pd&&pd.tv,L=(tv&&tv.trades||[]).filter(function(t){return t&&String(t.date||'')===iso});
  if(!L.length||typeof dsvPositions!=='function')return null;
  var taux=typeof tvTauxFn==='function'?tvTauxFn(pd,acc):function(){return 0};
  var X=L.map(function(t){var P=dsvParis(t.date,t.t0),s=P.s;return {t:t,s:s,e:s+Math.max(0,Math.round(Number(t.sec)||0)),q:Math.abs(Number(t.qty)||0),d:P.d}})
    .sort(function(a,b){return a.s-b.s});
  var P=dsvPositions(X);if(!P.length)return null;
  P.forEach(function(p){p.net=p.ent.reduce(function(a,z){return a+(typeof tvNet==='function'?tvNet(z.t,taux):(Number(z.t.brut)||0))},0);p.dur=Math.max(0,p.e-p.s)});
  var g=P.filter(function(p){return p.net>0}),pe=P.filter(function(p){return p.net<0});
  var net=P.reduce(function(a,p){return a+p.net},0);
  return {iso:iso,jour:X[0].d,n:P.length,lignes:L.length,net:net,g:g.length,p:pe.length,taux:g.length/P.length*100,
    taille:P.reduce(function(a,p){return a+p.max},0)/P.length,max:Math.max.apply(null,P.map(function(p){return p.max})),
    dur:dbfMoy(P.map(function(p){return p.dur})),durG:dbfMoy(g.map(function(p){return p.dur})),durP:dbfMoy(pe.map(function(p){return p.dur})),
    de:P[0].s,a:Math.max.apply(null,P.map(function(p){return p.e})),
    best:P.reduce(function(m,p){return !m||p.net>m.net?p:m},null),pire:P.reduce(function(m,p){return !m||p.net<m.net?p:m},null)};
}
// Tes habitudes sur ce compte : les 20 séances d'avant qui ont un relevé (médianes ; 5 séances au moins).
function dbfHabitudes(acc,pd,iso){
  var tv=pd&&pd.tv,J={};
  (tv&&tv.trades||[]).forEach(function(t){var d=String(t&&t.date||'');if(d&&d<iso)J[d]=1});
  var jours=Object.keys(J).sort().slice(-20),S=jours.map(function(d){return dbfSeance(acc,pd,d)}).filter(Boolean);
  if(S.length<5)return {n:S.length};
  return {n:S.length,trades:dbfMed(S.map(function(s){return s.n})),taille:dbfMed(S.map(function(s){return s.taille})),
    de:dbfMed(S.map(function(s){return s.de})),taux:dbfMed(S.map(function(s){return s.taux})),
    nets:S.map(function(s){return s.net})};
}
// Ce qui distingue la séance de tes habitudes : seulement ce qui se remarque (sinon rien).
function dbfEcarts(s,H){
  var out=[];
  if(H.n>=5){
    if(s.n>=H.trades*1.5&&s.n-H.trades>=2)out.push({k:'n',t:'plus de trades que d’habitude ('+s.n+', d’habitude '+Math.round(H.trades)+')',ton:'ora'});
    else if(s.n<=H.trades*.5&&H.trades-s.n>=2)out.push({k:'n',t:'moins de trades que d’habitude ('+s.n+', d’habitude '+Math.round(H.trades)+')',ton:'neu'});
    if(s.taille>=H.taille*1.3&&s.taille-H.taille>=.5)out.push({k:'q',t:'une taille plus grosse que d’habitude ('+String(Math.round(s.taille*10)/10).replace('.',',')+' contrats en moyenne, d’habitude '+String(Math.round(H.taille*10)/10).replace('.',',')+')',ton:'ora'});
    if(Math.abs(s.de-H.de)>=3600)out.push({k:'h',t:(s.de<H.de?'un début plus tôt':'un début plus tard')+' que d’habitude ('+dbfHM(s.de)+', d’habitude '+dbfHM(H.de)+')',ton:'neu'});
    if(s.n>=3&&s.taux>=H.taux+20)out.push({k:'r',t:'plus de gagnants que d’habitude ('+Math.round(s.taux)+' %, d’habitude '+Math.round(H.taux)+' %)',ton:'pos'});
    else if(s.n>=3&&s.taux<=H.taux-20)out.push({k:'r',t:'moins de gagnants que d’habitude ('+Math.round(s.taux)+' %, d’habitude '+Math.round(H.taux)+' %)',ton:'neg'});
    var N=H.nets;
    if(N.every(function(v){return s.net>v})&&s.net>0)out.push({k:'m',t:'ta meilleure séance depuis '+dbfPl(N.length,'séance')+' sur ce compte',ton:'pos'});
    else if(N.every(function(v){return s.net<v})&&s.net<0)out.push({k:'m',t:'ta pire séance depuis '+dbfPl(N.length,'séance')+' sur ce compte',ton:'neg'});
  }
  // Les perdants tenus plus longtemps que les gagnants (sans habitude : la séance suffit).
  if(s.g>=2&&s.p>=2&&s.durG>0&&s.durP>=s.durG*2&&s.durP-s.durG>=30)out.push({k:'d',t:'tes perdants ont duré '+dbfFois(s.durP/s.durG)+' plus longtemps que tes gagnants ('+dbfDuree(s.durP)+' contre '+dbfDuree(s.durG)+')',ton:'ora'});
  return out;
}
// Ce que disent tes règles de la Discipline ce jour-là, pour ce compte (les règles pour tous et les siennes).
function dbfDiscipline(k,jour){
  if(typeof dsvLire!=='function'||typeof riskItems!=='function'||typeof dsvSwing==='function'&&dsvSwing())return null;
  var it=riskItems(jour).filter(function(x){return !x.compte||x.compte===k}),V=dsvLire(jour,it),ok=[],ko=[];
  it.forEach(function(x){var v=V[x.key];if(!v||v.vide)return;if(v.e==='ok')ok.push({x:x,v:v});else if(v.e==='ko')ko.push({x:x,v:v})});
  return ok.length||ko.length?{k:k,ok:ok,ko:ko,n:ok.length+ko.length}:null;
}
// Tout le débrief d'une séance.
function dbfDe(k,ph,i){
  var data=getUserData(),acc=data&&data.accounts&&data.accounts[k],pd=acc&&acc[ph],d=pd&&pd.days&&pd.days[i];
  if(!d||d.sw)return null;
  var iso=String(d.date||'').slice(0,10);if(!iso)return null;
  var s=dbfSeance(acc,pd,iso);if(!s)return null;
  var H=dbfHabitudes(acc,pd,iso),E=dbfEcarts(s,H),DS=dbfDiscipline(k,s.jour);
  // Ce que l'équation de ce jour-là t'avait dit, face à tes trades (eqPlanReel, equation.js).
  var PRj=null;try{PRj=typeof eqPlanReel==='function'?eqPlanReel(s.jour):null}catch(_){PRj=null}
  var PR=PRj&&PRj.cpt[k]||null;
  // La séance vérifiée : ses trades viennent de Tradovate par la synchro (outils/tradovate/verifiee.js).
  var V=typeof tvvSeance==='function'?tvvSeance(acc,pd,d):null;
  return {k:k,ph:ph,i:i,d:d,s:s,H:H,E:E,DS:DS,PR:PR,PRauj:!!(PRj&&PRj.auj),V:V,txt:dbfTexte(s,E,DS,PR,V)};
}
// Le texte, prêt à rejoindre les notes de la séance.
function dbfTexte(s,E,DS,PR,V){
  var t='De '+dbfHM(s.de)+' à '+dbfHM(s.a)+' : '+dbfPl(s.n,'trade')+', '+dbfUsd(s.net,true)+' net, '+dbfPl(s.g,'gagnant')+' sur '+s.n+'.';
  if(V&&V.v)t+=' Séance vérifiée : ses trades viennent de Tradovate.';
  if(s.n>1&&s.best&&s.pire&&s.best.net>0)t+=' Meilleur trade '+dbfUsd(s.best.net,true)+' à '+dbfHM(s.best.s)+(s.pire.net<0?', pire '+dbfUsd(s.pire.net,true)+' à '+dbfHM(s.pire.s):'')+'.';
  if(DS){
    // (la preuve d'une règle générale nomme le compte : ici, il va de soi)
    var nom=' sur '+(typeof nomDe==='function'&&DS.k?nomDe(DS.k):''),ko=DS.ko.length,okn=DS.n-ko;
    t+=' Discipline : '+(!ko?(DS.n>1?'tes '+DS.n+' règles mesurables sont tenues':'ta règle mesurable est tenue')+'.'
      :(okn?okn+' règle'+(okn>1?'s':'')+' sur '+DS.n+' tenue'+(okn>1?'s':''):DS.n>1?'aucune de tes '+DS.n+' règles mesurables n’est tenue':'ta règle mesurable n’est pas tenue')
        +'. Pas tenue'+(ko>1?'s':'')+' : '+DS.ko.map(function(o){return o.x.label+' — '+String(o.v.txt).split(nom).join('')}).join(' ; ')+'.');
  }
  if(PR){
    var mot={tenu:'plan tenu',partiel:'plan tenu en partie',pas:'plan pas tenu'}[PR.etat],okL=PR.it.filter(function(x){return x.ok}),koL=PR.it.filter(function(x){return !x.ok});
    t+=' Ton équation : '+mot+(PR.etat==='tenu'?' ('+okL.map(function(x){return x.txt}).join(', ')+')':(okL.length?' — tenu : '+okL.map(function(x){return x.txt}).join(', ')+' ; pas tenu : ':' — ')+koL.map(function(x){return x.txt}).join(', '))+'.';
  }
  if(E.length)t+=' Par rapport à tes habitudes : '+E.map(function(e){return e.t}).join(' ; ')+'.';
  return t;
}

/* ── À l'écran : la plaque « Le débrief », en tête de la séance dépliée ── */
function dbfIco(n){return typeof jdSF==='function'&&typeof JD_SF!=='undefined'&&JD_SF[n]?jdSF(n,'dbf-ic'):''}
function dbfHTML(B){
  // (jamais les classes .pos / .neg : des règles globales en !important les colorent)
  var s=B.s,d=B.d,i=B.i,ton=s.net>0?'hausse':s.net<0?'baisse':'egal';
  var dans=String(d.notes||'').indexOf(B.txt)>=0;
  var reste=[];
  if(!(Number(d.score)>0))reste.push('<button type="button" class="dbf-r" data-i="'+i+'" onclick="dbfNote(+this.dataset.i)">'+dbfIco('star')+'Ta note sur 10</button>');
  if(!(Array.isArray(d.vocaux)&&d.vocaux.length)&&typeof vxDemarrer==='function'&&typeof vxPeut==='function'&&vxPeut())reste.push('<button type="button" class="dbf-r" data-i="'+i+'" onclick="dbfVocal(+this.dataset.i)">'+dbfIco('mic')+'Ton vocal</button>');
  var tuiles=[
    ['Trades',String(s.n),s.lignes!==s.n?dbfPl(s.lignes,'ligne')+' au carnet':''],
    ['Net',dbfUsd(s.net,true),'',ton],
    ['Gagnants',s.g+' / '+s.n,Math.round(s.taux)+' %'],
    ['Durée moyenne',dbfDuree(s.dur),s.g&&s.p?'gagnants '+dbfDuree(s.durG)+' · perdants '+dbfDuree(s.durP):''],
    ['Taille',String(s.max)+' contrat'+(s.max>1?'s':''),'au plus']];
  return '<section class="dbf" data-casse="non" aria-label="Le débrief de la séance">'
    +'<header class="dbf-h"><span class="dbf-tu" aria-hidden="true">'+dbfIco('doc_text')+'</span><div><h3>Le débrief</h3><em>De '+dbfHM(s.de)+' à '+dbfHM(s.a)+' · écrit par Minotor d’après '+(B.V&&B.V.v?'tes trades Tradovate':'ton relevé')+'</em></div>'
      +(B.V&&B.V.v&&typeof tvvPastille==='function'?tvvPastille(B.V,'dbf-vrf'):'')+'</header>'
    +(B.V&&!B.V.v&&B.V.n>0&&typeof tvvTip==='function'?'<p class="dbf-vno">'+esc(tvvTip(B.V))+'</p>':'')
    +'<div class="dbf-k">'+tuiles.map(function(x){return '<div class="dbf-t"><span>'+x[0]+'</span><b'+(x[3]?' class="'+x[3]+'"':'')+'>'+esc(x[1])+'</b>'+(x[2]?'<small>'+esc(x[2])+'</small>':'')+'</div>'}).join('')+'</div>'
    +(B.DS?'<div class="dbf-dsc">'+B.DS.ok.map(function(o){return '<span class="dbf-p ok" data-tip="'+esc(o.v.tip||'')+'">'+dbfIco('checkmark_seal')+esc(o.x.label)+'</span>'}).join('')
      +B.DS.ko.map(function(o){return '<span class="dbf-p ko" data-tip="'+esc(o.v.txt)+'">'+dbfIco('xmark_circle')+esc(o.x.label)+'</span>'}).join('')+'</div>':'')
    +(B.PR&&typeof eqPlanReelLigne==='function'?'<div class="dbf-pr"><span class="dbf-pr-t">Ton équation</span>'+eqPlanReelLigne(B.PR,B.PRauj)+'</div>':'')
    +(B.E.length?'<ul class="dbf-e">'+B.E.map(function(e){return '<li class="e-'+e.ton+'">'+esc(e.t.charAt(0).toUpperCase()+e.t.slice(1))+'</li>'}).join('')+'</ul>':'')
    +(B.H.n<5?'<p class="dbf-hab">'+(B.H.n?'Encore '+dbfPl(5-B.H.n,'séance')+' avec un relevé, et le débrief te compare à tes habitudes.':'Après cinq séances avec un relevé, le débrief te comparera à tes habitudes.')+'</p>':'')
    +'<blockquote class="dbf-txt">'+esc(B.txt)+'</blockquote>'
    +'<footer class="dbf-f">'
      +(dans?'<span class="dbf-ok">'+dbfIco('checkmark')+'Dans tes notes</span>':'<button type="button" class="dbf-b1" data-i="'+i+'" onclick="dbfAjouter(+this.dataset.i)">'+dbfIco('square_pencil')+'Ajouter à mes notes</button>')
      +(reste.length?'<span class="dbf-reste"><em>Il te reste</em>'+reste.join('')+'</span>':'<span class="dbf-fini">'+dbfIco('checkmark_seal')+'Séance complète</span>')
    +'</footer></section>';
}
// Pose la plaque en tête d'une séance dépliée (cpdSeancesHabiller, detail.js).
function dbfPoser(sb,i){
  try{
    if(!sb||typeof currentAccount==='undefined'||!currentAccount)return;
    var B=dbfDe(currentAccount,currentPhase,i);if(!B)return;
    var w=document.createElement('div');w.className='dbf-w';w.innerHTML=dbfHTML(B);
    sb.insertBefore(w,sb.firstChild);
  }catch(e){}
}
function dbfAjouter(i){
  var B=dbfDe(currentAccount,currentPhase,i);if(!B)return;
  var n=String(B.d.notes||'').trim(), t=n?n+'\n\n'+B.txt:B.txt;
  updateDay(i,'notes',t);
  try{renderDays()}catch(_){}
  setTimeout(function(){var c=document.getElementById('dc-'+i),b=c&&c.querySelector('.dbf-ok');if(b)b.focus&&b.focus()},60);
}
function dbfNote(i){
  var c=document.getElementById('dc-'+i),b=c&&c.querySelector('.k-note');
  if(b){b.scrollIntoView({block:'center',behavior:'smooth'});var x=b.querySelector('.score-cell');if(x)x.focus({preventScroll:true})}
}
function dbfVocal(i){if(typeof vxDemarrer==='function')vxDemarrer('f',i)}

/* ── La fin de séance (synchro Tradovate) : une notification « Ta séance est prête » ── */
// Appelée par la synchro à chaque lot rangé : 20 minutes sans nouveau trade sur ce compte, la séance est finie.
function dbfVeiller(k,iso){
  // (la synchro n'est qu'au compte de Hichem, tvxAutorise de sync.js : pour un autre membre, pas de « Ta séance est prête »)
  if(!(typeof tvxAutorise==='function'&&tvxAutorise()))return;
  if(!k||!iso||typeof dsvDec==='function'&&iso<dsvDec(todayISO(),-1))return;   // un relevé ancien n'est pas une séance qui finit
  clearTimeout(DBF.t[k]);
  DBF.t[k]=setTimeout(function(){dbfFin(k,iso)},DBF_FIN);
}
function dbfFin(k,iso){
  if(!(typeof tvxAutorise==='function'&&tvxAutorise()))return;
  if(typeof adminVueActive==='function'&&adminVueActive())return;   // la vue lecture seule d'un membre (admin)
  var data=getUserData();if(!data||!data.accounts||!data.accounts[k])return;
  var cle=k+'|'+iso;if(DBF.vus[cle])return;
  // Déjà notifiée (notifs.nv, « db:<compte>|<jour> ») : même effacée de la cloche puis la page rechargée, elle ne revient pas
  // (bug du 31 octobre 2026 : seule la mémoire de la page la retenait).
  var Nv=data.notifs&&data.notifs.nv;if(Nv&&Nv['db:'+cle]){DBF.vus[cle]=1;return}
  var acc=data.accounts[k],ph=(acc.phase||'challenge')==='funded'?'funded':'challenge',pd=acc[ph],i=-1;
  (pd&&pd.days||[]).forEach(function(d,j){if(!d.sw&&String(d.date||'').slice(0,10)===iso)i=j});
  if(i<0)return;
  var B=dbfDe(k,ph,i);if(!B)return;
  DBF.vus[cle]=1;
  if(typeof notifEtat!=='function')return;
  var N=notifEtat(data),id='db-'+k+'-'+iso,now=Date.now();
  N.nv=N.nv&&typeof N.nv==='object'?N.nv:{};
  if(N.liste.some(function(x){return x.id===id})){N.nv['db:'+cle]=N.nv['db:'+cle]||now;return}
  var x={id:id,t:'debrief',k:k,ph:ph,iso:iso,nom:typeof nomDe==='function'?nomDe(k):k,n:B.s.n,net:Math.round(B.s.net),ts:now};
  // Ses clés à lui seul : celles de plus de trois jours s'en vont (une séance ne finit qu'une fois, le jour même).
  Object.keys(N.nv).forEach(function(c){if(c.indexOf('db:')===0&&now-N.nv[c]>3*864e5)delete N.nv[c]});
  N.nv['db:'+cle]=now;
  N.liste=[x].concat(N.liste).slice(0,40);
  if(typeof notifSauver==='function')notifSauver(data);
  if(typeof notifBadge==='function')notifBadge();
  try{if(typeof notif!=='undefined'&&notif.ouvert&&typeof notifRendre==='function')notifRendre()}catch(_){}
  if(typeof notifBulles==='function')notifBulles([x]);
}
// Ouvrir la séance d'une notification : la fiche du compte, la séance dépliée, le débrief en vue.
function dbfOuvrir(k,iso){
  var data=getUserData(),acc=data&&data.accounts&&data.accounts[k];if(!acc)return;
  var ph=(acc.phase||'challenge')==='funded'?'funded':'challenge';
  try{if(typeof openPhase==='function')openPhase(ph==='funded'?(typeof estLive==='function'&&estLive(acc)?'live':'funded'):'challenge')}catch(_){}
  try{openAccountPage(k)}catch(_){return}
  setTimeout(function(){
    var pd=acc[ph],i=-1;(pd&&pd.days||[]).forEach(function(d,j){if(!d.sw&&String(d.date||'').slice(0,10)===iso)i=j});
    if(i<0)return;
    if(typeof cptAllerSeance==='function')cptAllerSeance(i);
    setTimeout(function(){var c=document.getElementById('dc-'+i),w=c&&c.querySelector('.dbf');if(w)w.scrollIntoView({block:'start',behavior:'smooth'})},450);
  },350);
}
