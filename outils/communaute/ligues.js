/* ══════════════════════════════════════════════════════════════════════════
   COMMUNAUTÉ · LES LIGUES DE DISCIPLINE — outils/communaute/ligues.js (préfixe lg, état LG ; styles : ligues.css)
   Demande de l'utilisateur, 1er novembre 2026 : « Des ligues de discipline chaque semaine : on monte ou on descend selon le
   respect de ses règles, jamais selon le P&L. Cela suit ta règle : aucun montant au Classement. »

   · Le score de la semaine (lundi → dimanche, heure de Paris) : chaque jour où le trader a tradé sur un compte réel, la part
     des règles de sa Discipline tenues ce jour-là (cochées par lui, ou vérifiées par ses trades : verif.js) ; le score = la
     moyenne de ces jours, sur 100. Ne comptent pas : un jour sans trade (ni bonus ni malus), un compte démo (ni ses trades ni
     ses règles), le mode Swing (ses règles et ses positions ont la Discipline de la semaine) ; jamais un montant ni un P&L.
     Aujourd'hui compte dès que son bilan du soir est fait. Classé dès deux jours comptés.
   · Six paliers (le langage du Pass : mythologie, trading, futur), des groupes d'environ 30 traders du même palier ; chaque
     lundi, la semaine finie fait monter, descendre ou rester (lgZone) : monte à 90 ou plus, ou dans les 20 % premiers de son
     groupe avec 70 ou plus ; descend sous 50, ou dans les 20 % derniers avec moins de 70.
   · Dans le Classement (comparer.js) : un quatrième choix, « Discipline » (soc.clBoard = 'disc'), puis Ma ligue · Défis entre
     amis (defis.js). Aucune septième rubrique.
   · Les données : users/{uid}.ligue (l'état, l'historique, les défis) ; public/{uid}.lg (ce que voient les autres : la semaine,
     le palier, le groupe, le score, la semaine d'avant, les défis lancés et les réponses). La règle de public/{uid} ne limite
     pas ses champs : aucune règle Firestore à publier. Un profil privé ne publie rien et n'est dans aucun groupe.
   ══════════════════════════════════════════════════════════════════════════ */
var LG={vue:'ligue',jm:{},jmT:0,tP:0,tM:0,pubSig:'',ko:'',tout:false};
var LG_PALIERS=[
  {id:'hoplite',nom:'Hoplite',r:'I',d:'Le premier rang du Labyrinthe'},
  {id:'spartiate',nom:'Spartiate',r:'II',d:'La règle avant l’envie'},
  {id:'stoique',nom:'Stoïque',r:'III',d:'Le marché bouge, toi non'},
  {id:'argonaute',nom:'Argonaute',r:'IV',d:'Le cap tenu, semaine après semaine'},
  {id:'gardien',nom:'Gardien du Fil',r:'V',d:'Le fil d’Ariane ne lâche jamais'},
  {id:'thesee',nom:'Thésée',r:'VI',d:'Le maître du Labyrinthe'}];
var LG_TAILLE=30, LG_MIN_J=2, LG_HAUT=90, LG_BAS=50, LG_ZONE=70, LG_PART=.2;
var LG_IC={
  ligue:'<path d="M12 3.5l7 3v5.2c0 4.3-2.9 7.4-7 8.8-4.1-1.4-7-4.5-7-8.8V6.5z"/><path d="M9 12.2l2.1 2.1 3.9-4.1"/>',
  haut:'<path d="M12 18.5V6M6.5 11.5L12 6l5.5 5.5"/>', bas:'<path d="M12 5.5V18M6.5 12.5L12 18l5.5-5.5"/>', egal:'<path d="M6.5 9.5h11M6.5 14.5h11"/>',
  cal:'<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.2M12 7.8v.1"/>',
  check:'<circle cx="12" cy="12" r="8.5"/><path d="M8.2 12.3l2.6 2.6 5-5.4"/>',
  croix:'<circle cx="12" cy="12" r="8.5"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  defi:'<path d="M5 19l6.2-6.2M19 19l-6.2-6.2M5 5l4 1 8 8 1 4-4-1-8-8zM19 5l-4 1-2.6 2.6M5 19l1.5-1.5"/>',
  cadenas:'<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  droite:'<path d="M9.5 6l6 6-6 6"/>'};
function lgI(k,c){return '<svg class="lg-i'+(c?' '+c:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(LG_IC[k]||'')+'</svg>'}

/* ── Les dates (heure de Paris : todayISO ; une date seule ne passe jamais telle quelle à new Date) ── */
function lgDec(iso,n){var p=String(iso).slice(0,10).split('-');return new Date(Date.UTC(+p[0],+p[1]-1,+p[2]+n)).toISOString().slice(0,10)}
function lgDow(iso){var p=String(iso).slice(0,10).split('-');return new Date(Date.UTC(+p[0],+p[1]-1,+p[2])).getUTCDay()}
function lgLundi(iso){iso=iso||todayISO();return lgDec(iso,-((lgDow(iso)+6)%7))}
function lgJoursDe(lundi){var l=[];for(var i=0;i<7;i++)l.push(lgDec(lundi,i));return l}
function lgDate(iso,o){var p=String(iso).slice(0,10).split('-');
  return new Date(Date.UTC(+p[0],+p[1]-1,+p[2],12)).toLocaleDateString('fr-FR',Object.assign({timeZone:'UTC'},o||{day:'numeric',month:'short'})).replace(/\./g,'')}
function lgJourTxt(iso){return lgDate(iso,{weekday:'long',day:'numeric',month:'long'})}
function lgSemTxt(lundi){var f=lgDec(lundi,6);return 'du '+lgDate(lundi,{weekday:'short',day:'numeric'})+' au '+lgDate(f,{weekday:'short',day:'numeric',month:'short'})}
function lgMoi(){return typeof currentUser!=='undefined'&&currentUser?currentUser.uid:''}
function lgPeut(){return !!(lgMoi()&&typeof getUserData==='function'&&getUserData()&&!(typeof adminVueActive==='function'&&adminVueActive()))}
function lgReel(a){return !!a&&!(typeof estDemo==='function'?estDemo(a):a.demo)}
function lgPl(n,un,pl){return n+' '+(n>1?(pl||un+'s'):un)}
function lgEsc(s){return typeof esc==='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

/* ═══ LE SCORE D'UN JOUR, PUIS DE LA SEMAINE ═══ */
// Les règles du scalping (celles du swing restent hors du score, quel que soit le mode affiché).
function lgRegles(){var L=[];try{L=(typeof dscRegles==='function'?dscRegles():[])||[]}catch(e){L=[]}return L.filter(function(r){return r&&r.mode!=='swing'})}
// Ce que le jour demandait, sur les comptes réels seulement (un compte démo n'a ni règles ni trades qui comptent).
function lgItems(iso){
  if(typeof dscItemsDe!=='function'||typeof riskData!=='function')return [];
  var R=riskData(), A=(getUserData()||{}).accounts||{}, day=R.days&&R.days[iso], coches=Object.keys((day&&day.checks)||{});
  var garde=function(n){var a=A[n];if(!a||!lgReel(a))return false;if((a.state||'active')==='active')return true;
    return coches.some(function(c){return c==='hor:'+n||c==='clip:'+n||c.slice(-(n.length+1))==='@'+n})};
  try{return dscItemsDe(lgRegles(),R.comptes||{},typeof dowDe==='function'?dowDe(iso):lgDow(iso),garde)||[]}catch(e){return []}
}
// Le jour lu par la Discipline qui se coche toute seule (verif.js), sans ses comptes démo.
function lgCtx(iso){
  if(typeof dsvCtx!=='function')return null;
  var C=null;try{C=dsvCtx(iso)}catch(e){return null}
  [C.T,C.S].forEach(function(o){Object.keys(o).forEach(function(k){if(!lgReel(C.A[k]))delete o[k]})});
  C.jour=Object.keys(C.T).length>0||Object.keys(C.S).length>0;
  return C;
}
/* Un jour : {e:'futur'|'sans'|'regles'|'soir'|'ok', pct, t (tenues), n (dues), det}. Une case du trader (man) dit tout ; une
   case cochée est tenue ; sinon ce que ses trades en disent (dsvEvaluer) ; rien ni l'un ni l'autre : pas tenue (pas prouvée). */
function lgJour(iso){
  var now=Date.now();if(now-LG.jmT>2500){LG.jm={};LG.jmT=now}
  if(LG.jm[iso])return LG.jm[iso];
  return LG.jm[iso]=lgJour1(iso);
}
function lgJour1(iso){
  var auj=todayISO();
  if(iso>auj)return {iso:iso,e:'futur'};
  var C=lgCtx(iso);if(!C||!C.jour)return {iso:iso,e:'sans'};
  var it=lgItems(iso);if(!it.length)return {iso:iso,e:'regles'};
  var R=riskData(), d=(R.days&&R.days[iso])||{}, ch=d.checks||{}, man=d.man||{}, t=0, lus=0, det=[];
  it.forEach(function(x){
    var v=null, ok;
    if(man[x.key])ok=!!ch[x.key];
    else if(ch[x.key])ok=true;
    else{try{v=typeof dsvEvaluer==='function'?dsvEvaluer(x,C):null}catch(e){v=null}ok=!!(v&&v.e==='ok')}
    if(ok)t++;
    if(man[x.key]||ch[x.key]||(v&&(v.e==='ok'||v.e==='ko')))lus++;
    det.push({k:x.key,l:String(x.label||''),c:x.compteNom||'',ok:ok});
  });
  var pct=Math.round(t/it.length*100);
  var bilan=lus===it.length||(typeof dscMain==='function'&&dscMain(R.days&&R.days[iso]));
  return {iso:iso,e:iso===auj&&!bilan?'soir':'ok',pct:pct,t:t,n:it.length,det:det,b:!!bilan,C:C};
}
// La semaine : ses sept jours, ceux qui comptent, le score (moyenne sur 100), classé dès deux jours comptés.
function lgSemaine(lundi){
  var J=lgJoursDe(lundi).map(lgJour), c=J.filter(function(x){return x.e==='ok'});
  var sc=c.length?Math.round(c.reduce(function(s,x){return s+x.pct},0)/c.length):null;
  return {s:lundi,J:J,j:c.length,sc:sc,classe:c.length>=LG_MIN_J};
}

/* ═══ L'ÉTAT : users/{uid}.ligue ═══
   {v, s (le lundi de la semaine en cours), p (le palier, 0 à 5), g (le groupe de la semaine, ou null), wp (la semaine d'avant :
   {s, p, g, sc, j}), h:{lundi:{p, g, sc, j, r, n, res}} (26 semaines), df:{id:défi lancé}, dr:{id:réponse et progression}} */
function lgEtat(){
  var d=typeof getUserData==='function'&&getUserData();if(!d)return null;
  if(!d.ligue||typeof d.ligue!=='object')d.ligue={};
  var L=d.ligue;
  if(!L.v)L.v=1;
  if(typeof L.p!=='number'||!(L.p>=0&&L.p<LG_PALIERS.length))L.p=0;
  if(!L.h||typeof L.h!=='object')L.h={};
  if(!L.df||typeof L.df!=='object'||Array.isArray(L.df))L.df={};
  if(!L.dr||typeof L.dr!=='object'||Array.isArray(L.dr))L.dr={};
  if(!L.s)L.s=lgLundi();
  if(L.g===undefined)L.g=null;
  return L;
}
function lgSauver(){
  if(!lgPeut())return;
  var d=getUserData();if(!d||!d.ligue)return;
  if(typeof jdSauverChamps==='function'&&jdSauverChamps(d,{ligue:d.ligue}))return;
  window.jdSauverMuet=1;try{saveUserData(d)}catch(e){}finally{window.jdSauverMuet=0}
}
// Les profils publics lus (la Communauté, sinon la cloche) ; null tant qu'aucun n'est lu.
function lgPubs(){
  if(typeof soc!=='undefined'&&Array.isArray(soc.public))return soc.public;
  if(typeof notif!=='undefined'&&Array.isArray(notif.pub))return notif.pub;
  return null;
}
function lgEntier(v,a,b){v=Number(v);return isFinite(v)&&Math.round(v)===v&&v>=a&&v<=b?v:null}
// La semaine W d'un autre trader, d'après son profil public (sa semaine, ou celle d'avant), vérifiée.
function lgRec(u,W){
  var g=u&&u.lg;if(!g||typeof g!=='object')return null;
  var r=g.s===W?g:(g.wp&&typeof g.wp==='object'&&g.wp.s===W?g.wp:null);if(!r)return null;
  var p=lgEntier(r.p,0,LG_PALIERS.length-1);if(p==null)return null;
  return {p:p,g:lgEntier(r.g,0,9999),sc:lgEntier(r.sc,0,100),j:lgEntier(r.j,0,7)||0};
}
// Peut-on être dans un groupe : un profil public, avec un pseudo, qui veut apparaître dans le Classement.
function lgDansGroupe(){var S=typeof socProfil==='function'?socProfil():{};return !!(S.pseudo&&!S.prive&&S.visible)}
function lgClassable(u){return !!(u&&u.uid&&!u.prive&&u.visible)}
// Les traders d'un groupe pour la semaine W (moi compris, d'après mon calcul d'ici).
function lgMembres(W,p,g,pubs,moiS){
  var moi=lgMoi(), out=[];
  (pubs||[]).forEach(function(u){
    if(!lgClassable(u)||u.uid===moi)return;var r=lgRec(u,W);if(!r||r.p!==p||r.g!==g)return;
    out.push({uid:u.uid,pseudo:String(u.pseudo||'Trader'),sc:r.sc,j:r.j,moi:false});
  });
  if(moiS)out.push({uid:moi,pseudo:(typeof socProfil==='function'&&socProfil().pseudo)||'Toi',sc:moiS.sc,j:moiS.j,moi:true});
  return out;
}
/* Le classement d'un groupe : les classés (deux jours comptés au moins) par score, puis par jours comptés ; leur zone. */
function lgClasser(M){
  var cl=M.filter(function(x){return x.j>=LG_MIN_J&&x.sc!=null}).sort(function(a,b){return b.sc-a.sc||b.j-a.j||String(a.pseudo).localeCompare(String(b.pseudo),'fr',{sensitivity:'base'})});
  var n=cl.length, k=Math.max(1,Math.round(n*LG_PART)), r=0;
  cl.forEach(function(x,i){if(i===0||cl[i-1].sc!==x.sc||cl[i-1].j!==x.j)r=i+1;x.rang=r});
  cl.forEach(function(x){x.zone=lgZone(x,n,k)});
  return {cl:cl,nc:M.filter(function(x){return cl.indexOf(x)<0}),n:n,k:k};
}
// Monte : 90 ou plus, ou les 20 % premiers (dès 3 classés) avec 70 ou plus. Descend : sous 50, ou les 20 % derniers (dès 5
// classés) avec moins de 70. Le reste se maintient.
function lgZone(x,n,k){
  if(x.sc>=LG_HAUT||(n>=3&&x.rang<=k&&x.sc>=LG_ZONE))return 'monte';
  if(x.sc<LG_BAS||(n>=5&&x.rang>n-k&&x.sc<LG_ZONE))return 'descend';
  return 'reste';
}
// Ce que dit la zone pour un palier : au sommet on reste, au premier palier on ne descend pas.
function lgRes(zone,p){if(zone==='monte'&&p>=LG_PALIERS.length-1)return 'sommet';if(zone==='descend'&&p<=0)return 'reste';return zone||'reste'}

/* Le lundi : la semaine finie se juge (mon score d'ici, mon groupe d'après les profils publics), le palier suit, une nouvelle
   semaine commence (son groupe se choisit ensuite). Une semaine sans profils lus attend. */
function lgAvancer(){
  var L=lgEtat();if(!L||!lgPeut())return false;
  var cur=lgLundi();if(L.s>=cur)return false;
  var pubs=lgPubs();if(!pubs)return false;
  var tour=0, change=false;
  while(L.s<cur&&tour++<8){
    var W=L.s, S=lgSemaine(W), M=lgMembres(W,L.p,L.g,pubs,S), C=lgClasser(M), me=C.cl.find(function(x){return x.moi});
    var res=me?lgRes(me.zone,L.p):'reste';
    L.h[W]={p:L.p,g:L.g,sc:S.sc,j:S.j,r:me?me.rang:0,n:C.n,res:res};
    L.wp={s:W,p:L.p,g:L.g,sc:S.sc,j:S.j};
    L.p=Math.max(0,Math.min(LG_PALIERS.length-1,L.p+(res==='monte'?1:res==='descend'?-1:0)));
    L.s=lgDec(W,7);L.g=null;change=true;
  }
  if(L.s<cur){L.s=cur;L.g=null}
  var ks=Object.keys(L.h).sort();if(ks.length>26)ks.slice(0,ks.length-26).forEach(function(k){delete L.h[k]});
  if(change){L.vu='';lgSauver();lgPublierBientot(true)}
  return change;
}
/* Le groupe de la semaine : le premier groupe de mon palier qui a encore de la place (30), sinon un nouveau. Choisi une fois. */
function lgGroupe(){
  var L=lgEtat();if(!L||!lgPeut()||L.g!=null||!lgDansGroupe())return false;
  var pubs=lgPubs();if(!pubs)return false;
  var moi=lgMoi(), n={}, mx=-1;
  pubs.forEach(function(u){if(!lgClassable(u)||u.uid===moi)return;var g=u.lg;if(!g||g.s!==L.s||lgEntier(g.p,0,9)!==L.p)return;
    var x=lgEntier(g.g,0,9999);if(x==null)return;n[x]=(n[x]||0)+1;if(x>mx)mx=x});
  var g=0;while(g<=mx&&(n[g]||0)>=LG_TAILLE-1)g++;
  L.g=g;lgSauver();lgPublierBientot(true);
  return true;
}

/* ═══ CE QUE VOIENT LES AUTRES : public/{uid}.lg ═══ */
function lgPublic(){
  var L=lgEtat();if(!L)return null;
  var S=lgSemaine(L.s), o={v:1,s:L.s,p:L.p,g:L.g==null?null:L.g,sc:S.sc,j:S.j,wp:L.wp?{s:L.wp.s,p:L.wp.p,g:L.wp.g==null?null:L.wp.g,sc:L.wp.sc==null?null:L.wp.sc,j:L.wp.j||0}:null};
  if(typeof dfPublic==='function'){try{var D=dfPublic(L);o.df=D.df;o.dr=D.dr}catch(e){}}
  return o;
}
function lgPublierBientot(vite){clearTimeout(LG.tP);LG.tP=setTimeout(lgPublier,vite?600:8000)}
async function lgPublier(){
  if(!lgPeut())return;
  var S=typeof socProfil==='function'?socProfil():{};if(!S.pseudo||S.prive)return;
  var F=window.fbFns, o=lgPublic();if(!F||!F.updateDoc||!o)return;
  var sig=JSON.stringify(o);if(sig===LG.pubSig)return;
  o.maj=Date.now();
  try{await F.updateDoc(F.doc(window.fbDb,'public',lgMoi()),{lg:o});LG.pubSig=sig;LG.ko='';
    var u=(lgPubs()||[]).find(function(x){return x&&x.uid===lgMoi()});if(u)u.lg=o}
  catch(e){if(e&&e.code==='permission-denied')LG.ko='regle';else if(e&&e.code!=='not-found'&&!/absent/.test(e.message||''))console.warn('ligues, publication :',e&&(e.code||e.message))}
}
// Après un changement de la Discipline ou des trades : le score et les défis se recalculent, la publication suit.
function lgMajBientot(){clearTimeout(LG.tM);LG.tM=setTimeout(function(){LG.jm={};try{if(typeof dfMaj==='function')dfMaj()}catch(e){}lgPublierBientot()},1500)}

/* ═══ À L'ÉCRAN : le Classement → Discipline ═══ */
function lgVoir(v,id){
  LG.vue=v==='defis'?'defis':'ligue';if(id)LG.cible=id;
  if(typeof soc==='undefined')return;
  soc.clBoard='disc';
  if(typeof currentView!=='undefined'&&currentView==='commu'&&soc.onglet==='classement'){renderCommu();return}
  if(typeof currentView!=='undefined'&&currentView==='commu'&&typeof socOnglet==='function'){socOnglet('classement');return}
  soc.onglet='classement';if(typeof switchView==='function')switchView('commu');
}
// Les adresses (adresses.js) : #communaute/classement/discipline et #communaute/classement/defis.
function lgAdr(){if(typeof soc==='undefined'||soc.clBoard!=='disc')return '';return 'communaute/classement/'+(LG.vue==='defis'?'defis':'discipline')}
function lgVers(s,v){
  if(typeof soc==='undefined')return false;
  var sub=s[2];
  if(sub==='discipline'||sub==='defis'){
    var vue=sub==='defis'?'defis':'ligue';
    if(v==='commu'&&soc.onglet==='classement'&&soc.clBoard==='disc'&&LG.vue===vue)return true;
    LG.vue=vue;soc.clBoard='disc';
    if(v==='commu'){if(soc.onglet!=='classement')socOnglet('classement');else renderCommu()}
    else{soc.onglet='classement';switchView('commu')}
    return true;
  }
  // #communaute/classement seul : le classement d'avant (l'alpha), si la Discipline est à l'écran.
  if(soc.clBoard==='disc'){soc.clBoard='gloire';if(v==='commu'&&soc.onglet==='classement'){renderCommu();return true}}
  return false;
}
function lgClassementHTML(){
  if(soc.public===null)return '<div class="cc cc-cl lg" data-casse="non">'+(typeof ccChargeHTML==='function'?ccChargeHTML('Chargement des ligues de discipline…','cl'):'')+'</div>';
  lgAvancer();lgGroupe();
  if(typeof dfMaj==='function'){try{dfMaj()}catch(e){}}
  var L=lgEtat(), vue=LG.vue==='defis'?'defis':'ligue', S=lgSemaine(L.s), pubs=lgPubs()||[];
  var dans=lgDansGroupe(), M=dans&&L.g!=null?lgMembres(L.s,L.p,L.g,pubs,S):(dans?[]:null), C=M?lgClasser(M):null;
  var corps=vue==='defis'?(typeof dfSectionHTML==='function'?dfSectionHTML():''):lgLigueHTML(L,S,C,pubs);
  var sig=typeof ccH==='function'?ccH(vue+'|'+L.p+'|'+L.g+'|'+S.sc+'|'+S.j+'|'+(C?C.cl.map(function(x){return x.uid+':'+x.sc}).join(','):'')+'|'+corps.length):'';
  return '<div class="cc cc-cl lg'+(typeof ccArrivee==='function'?ccArrivee('lg',sig):'')+'" data-cc="lg" data-sig="'+sig+'" data-brd="disc" data-lg="'+vue+'" data-casse="non">'
    +lgTeteHTML(L,S,C,vue)+corps
    +'<p class="lg-sr" role="status" aria-live="polite" id="lg-vif"></p>'
  +'</div>';
}
function lgSeg(cle,v,l,c,on,clic,extra){
  return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-focus="'+cle+'-'+v+'" onclick="'+clic+'"'+(extra||'')+'><span class="l">'+l+'</span><span class="c">'+c+'</span></button>';
}
function lgTeteHTML(L,S,C,vue){
  var P=LG_PALIERS[L.p], fin=lgDec(L.s,6), nInv=typeof dfInvitations==='function'?dfInvitations().length:0;
  var sous=vue==='defis'?'Des défis mesurés tout seuls, entre traders qui se suivent'
    :'Ligue '+P.nom+(L.g!=null&&lgDansGroupe()?' · groupe '+(L.g+1)+(C?' · '+lgPl(C.cl.length+C.nc.length,'trader'):''):'')+' · résultat le lundi '+lgDate(lgDec(L.s,7),{day:'numeric',month:'long'});
  return '<section class="cc-tete cc-cl-tete lg-tete">'
    +'<div class="cc-tete-h">'
      +'<div class="cc-tete-t"><span class="cc-sur">'+(vue==='defis'?'Défis entre amis':'Ligues de discipline')+' · semaine '+lgEsc(lgSemTxt(L.s))+'</span>'
        +'<h2>'+(vue==='defis'?'Qui tient parole jusqu’au bout':'Qui tient le mieux ses règles')+'</h2>'
        +'<p>'+lgEsc(sous)+'</p></div>'
      +(vue==='defis'?'':lgMoiHTML(L,S,C))
    +'</div>'
    +'<div class="cc-cl-ctl">'
      +'<div class="cc-seg cc-cl-brd" role="radiogroup" aria-label="Le classement" onkeydown="ccSegTouche(event)">'
        +(typeof CC_BRD!=='undefined'?CC_BRD:[]).map(function(x){return lgSeg('brd',x[0],x[1],x[2],x[0]==='disc','soc.clBoard=\''+x[0]+'\';if(typeof CC!==\'undefined\')CC.clTout=false;renderCommu()')}).join('')+'</div>'
      +'<div class="cc-seg lg-vue" role="radiogroup" aria-label="Ligues ou défis" onkeydown="ccSegTouche(event)">'
        +lgSeg('lgv','ligue','Ma ligue','Ma ligue',vue==='ligue','lgVoir(\'ligue\')')
        +lgSeg('lgv','defis','Défis entre amis'+(nInv?'<em class="lg-pastille" aria-hidden="true">'+(nInv>9?'9+':nInv)+'</em>':''),'Défis'+(nInv?'<em class="lg-pastille" aria-hidden="true">'+(nInv>9?'9+':nInv)+'</em>':''),vue==='defis','lgVoir(\'defis\')',
          nInv?' aria-label="Défis entre amis, '+lgPl(nInv,'invitation')+'"':'')
      +'</div>'
    +'</div>'
  +'</section>';
}
// « Ta place » : ton rang dans ton groupe, ton score, ta zone et ce qu'il faut pour monter. Hors des groupes, la raison.
function lgMoiHTML(L,S,C){
  var Sp=typeof socProfil==='function'?socProfil():{}, moi=lgMoi(), av=typeof sfAvatar==='function'?sfAvatar(moi,Sp.pseudo||'Toi','cc-av',false):'';
  var sc=S.sc==null?'—':String(S.sc);
  if(!lgDansGroupe()){
    var pq=Sp.prive?'Ton profil est privé : il reste hors des groupes, ton score reste à toi.':(!Sp.pseudo?'Choisis un pseudo pour entrer dans un groupe.'
      :'Active « Dans le classement » dans Ta présence pour entrer dans un groupe.');
    return '<div class="cc-moi off lg-moi"><span class="cc-moi-i">'+lgI(Sp.prive?'cadenas':'ligue')+'</span><span class="cc-moi-t"><b>Ton score · '+lgEsc(sc)+'</b><em>'+lgEsc(pq)+'</em></span></div>';
  }
  var me=C&&C.cl.find(function(x){return x.moi});
  if(!me){
    var manque=Math.max(0,LG_MIN_J-S.j);
    return '<div class="cc-moi nc lg-moi"><span class="cc-moi-av">'+av+'</span><span class="cc-moi-t"><b>Pas encore classé</b><em>'
      +lgEsc((S.j?lgPl(S.j,'jour compté','jours comptés')+' · score '+sc+' · ':'')+(manque?'encore '+lgPl(manque,'jour tradé','jours tradés')+' avec ton bilan pour entrer au classement':'ton groupe se forme'))+'.</em></span></div>';
  }
  var z=lgRes(me.zone,L.p), zt={monte:'Zone de montée',descend:'Zone de descente',sommet:'Au sommet des ligues',reste:'Tu te maintiens'}[z];
  var ec=lgPourMonterTxt(me,C,L.p);
  return '<div class="cc-moi lg-moi" role="group" aria-label="'+lgEsc('Ta place : '+(typeof ccOrd==='function'?ccOrd(me.rang):me.rang)+' sur '+C.n+', score '+me.sc+'. '+zt+'.'+(ec?' '+ec:''))+'">'
    +'<span class="cc-moi-av">'+av+'</span>'
    +'<span class="cc-moi-r"><b>'+(typeof ccOrd==='function'?ccOrd(me.rang):me.rang)+'</b><small>sur '+C.n+'</small></span>'
    +'<span class="cc-moi-t"><b>'+lgEsc(zt)+'</b><em>'+lgEsc('Score '+me.sc+' · '+lgPl(me.j,'jour compté','jours comptés'))+'</em>'
      +(ec?'<span class="cc-moi-ec">'+lgI(z==='descend'?'bas':'haut')+lgEsc(ec)+'</span>':'')+'</span></div>';
}
// Ce qu'il faut pour monter (ou ne plus descendre), en points de score : jamais un montant.
function lgPourMonterTxt(me,C,p){
  if(p>=LG_PALIERS.length-1)return me.zone==='descend'?'Remonte au-dessus de '+LG_BAS+' pour garder Thésée':'';
  if(me.zone==='monte')return 'Tu montes en '+LG_PALIERS[p+1].nom+' si la semaine finit ainsi';
  var cible=LG_HAUT, k=C.k, der=C.n>=3?C.cl.filter(function(x){return x.rang<=k&&!x.moi}).pop():null;
  if(der&&der.sc>=LG_ZONE-1)cible=Math.min(cible,Math.max(LG_ZONE,der.sc+1));
  var e=Math.max(1,cible-me.sc);
  return '+'+e+' point'+(e>1?'s':'')+' de score pour la zone de montée';
}
function lgLigueHTML(L,S,C,pubs){
  return lgSemaineHTML(L,S)+lgGroupeHTML(L,S,C)+lgPaliersHTML(L,pubs)+lgDerniereHTML(L)+lgRegleHTML();
}
/* Ta semaine : un jour par case (lundi → dimanche), son score sur 100 ; un clic ouvre la Discipline de ce jour. */
var LG_ETAT={sans:'Pas de trade · ne compte pas',regles:'Aucune règle ce jour-là',soir:'Compte dès ton bilan du soir',futur:'À venir',ok:''};
function lgSemaineHTML(L,S){
  var auj=todayISO();
  return '<section class="lg-sem" aria-label="Ta semaine">'
    +'<h3>Ta semaine<span>'+(S.sc==null?'pas encore de score':'score '+S.sc+' sur 100 · '+lgPl(S.j,'jour compté','jours comptés'))+'</span></h3>'
    +'<ol class="lg-j">'+S.J.map(function(x){
      var lib=lgJourTxt(x.iso), v=x.e==='ok'?String(x.pct):x.e==='soir'?String(x.pct):'—';
      var et=x.e==='ok'?x.t+' règle'+(x.t>1?'s':'')+' tenue'+(x.t>1?'s':'')+' sur '+x.n:LG_ETAT[x.e];
      var tip=x.e==='soir'?'Pour l’instant '+x.t+' sur '+x.n+' · '+LG_ETAT.soir:et;
      return '<li><button type="button" class="lg-jc e-'+x.e+(x.iso===auj?' auj':'')+'" '+(x.e==='futur'?'disabled ':'')+'onclick="lgOuvrirJour(\''+x.iso+'\')" data-tip="'+lgEsc(tip)+'" aria-label="'+lgEsc(lib+' : '+(x.e==='ok'?'score '+x.pct+', ':'')+tip)+'">'
        +'<span class="lg-jd">'+lgEsc(lgDate(x.iso,{weekday:'short'}).slice(0,3))+'</span><span class="lg-jn">'+lgEsc(lgDate(x.iso,{day:'numeric'}))+'</span>'
        +'<b class="lg-jv">'+v+'</b><i class="lg-jb" style="--p:'+(x.e==='ok'||x.e==='soir'?x.pct/100:0)+'"></i></button></li>'}).join('')+'</ol>'
  +'</section>';
}
function lgOuvrirJour(iso){if(typeof openRiskDay==='function')openRiskDay(iso);else if(typeof switchView==='function')switchView('risk')}
/* Ton groupe : les classés par score (la zone de montée, ceux qui se maintiennent, la zone de descente), puis les autres. */
var LG_ZT={monte:['haut','Monte'],descend:['bas','Descend'],reste:['egal','Se maintient'],sommet:['egal','Au sommet']};
function lgGroupeHTML(L,S,C){
  if(!C)return '';
  var P=LG_PALIERS[L.p], tete='<h3>Ton groupe<span>Ligue '+lgEsc(P.nom)+' · groupe '+((L.g||0)+1)+'</span></h3>';
  if(!C.cl.length)return '<section class="lg-grp" aria-label="Ton groupe">'+tete+(typeof ccVideHTML==='function'?ccVideHTML(lgI('ligue'),'Personne n’est encore classé','Deux jours tradés avec leur bilan du soir suffisent pour entrer au classement de la semaine.',''):'')+lgSansHTML(C.nc)+'</section>';
  var zprev='', lignes=C.cl.map(function(x,i){
    var z=lgRes(x.zone,L.p), zz=z==='monte'||z==='descend'?z:'reste', ent='';
    if(zz!==zprev){ent='<li class="lg-zl z-'+zz+'" aria-hidden="true">'+(zz==='monte'?'Zone de montée':zz==='descend'?'Zone de descente':'Se maintiennent')+'</li>';zprev=zz}
    var Z=LG_ZT[z]||LG_ZT.reste;
    return ent+'<li style="--i:'+Math.min(i,12)+'"><button type="button" class="lg-l'+(x.moi?' moi':'')+'" data-uid="'+lgEsc(x.uid)+'" onclick="sfProfil(\''+lgEsc(x.uid)+'\')" aria-label="'
      +lgEsc((typeof ccOrd==='function'?ccOrd(x.rang):x.rang)+' : '+x.pseudo+(x.moi?' (toi)':'')+', score '+x.sc+', '+lgPl(x.j,'jour compté','jours comptés')+', '+Z[1].toLowerCase()+'. Voir le profil')+'">'
      +'<span class="lg-rg">'+x.rang+'</span>'
      +(typeof sfAvatar==='function'?sfAvatar(x.uid,x.pseudo,'cc-av',false):'')
      +'<span class="lg-who"><span class="lg-nom"><b>'+lgEsc(x.pseudo)+'</b>'+(x.moi?'<em class="cc-toi">Toi</em>':'')+'</span><span class="lg-sous">'+lgEsc(lgPl(x.j,'jour compté','jours comptés'))+'</span></span>'
      +'<span class="lg-z z-'+zz+'">'+lgI(Z[0])+'<span>'+lgEsc(Z[1])+'</span></span>'
      +'<span class="lg-sc"><b>'+x.sc+'</b><em>score</em></span>'
    +'</button></li>'}).join('');
  return '<section class="lg-grp" aria-label="Ton groupe">'+tete+'<ol class="lg-ol">'+lignes+'</ol>'+lgSansHTML(C.nc)+'</section>';
}
function lgSansHTML(nc){
  if(!nc||!nc.length)return '';
  return '<div class="lg-nc"><h4>Pas encore classés<span>moins de deux jours comptés</span></h4><ol>'+nc.map(function(x){
    return '<li><button type="button" class="cc-cl-p'+(x.moi?' moi':'')+'" onclick="sfProfil(\''+lgEsc(x.uid)+'\')" aria-label="'+lgEsc(x.pseudo+' : '+lgPl(x.j||0,'jour compté','jours comptés')+', pas encore classé')+'">'
      +(typeof sfAvatar==='function'?sfAvatar(x.uid,x.pseudo,'cc-av',false):'')+'<span class="cc-cl-nom"><b>'+lgEsc(x.pseudo)+'</b>'+(x.moi?'<em class="cc-toi">Toi</em>':'')+'</span></button></li>'}).join('')+'</ol></div>';
}
/* Les six paliers : le tien éclairé ; combien de traders y sont cette semaine. */
function lgPaliersHTML(L,pubs){
  var n={}, moi=lgMoi();
  (pubs||[]).forEach(function(u){if(!lgClassable(u)||u.uid===moi)return;var r=lgRec(u,L.s);if(r)n[r.p]=(n[r.p]||0)+1});
  if(lgDansGroupe())n[L.p]=(n[L.p]||0)+1;
  var suiv=LG_PALIERS[L.p+1];
  return '<section class="lg-pal" aria-label="Les paliers">'
    +'<h3>Les paliers<span>'+lgEsc(suiv?'Prochain palier : '+suiv.nom:'Tu es au plus haut palier')+'</span></h3>'
    +'<ol class="lg-pal-l">'+LG_PALIERS.map(function(P,i){var on=i===L.p, k=n[i]||0;
      return '<li class="lg-pc'+(on?' moi':'')+(k?'':' z')+'"'+(on?' aria-current="true"':'')+'><span class="lg-em" aria-hidden="true">'+P.r+'</span>'
        +'<span class="lg-pt"><b>'+lgEsc(P.nom)+'</b><em>'+lgEsc(P.d)+'</em></span>'
        +'<span class="lg-pn"><b>'+k+'</b> trader'+(k>1?'s':'')+'</span>'+(on?'<em class="cc-toi">Toi</em>':'')+'</li>'}).join('')+'</ol></section>';
}
// La semaine dernière : ta place, ton score, ce qu'elle a fait de ton palier.
function lgDerniereHTML(L){
  var W=lgDec(L.s,-7), H=L.h[W];if(!H)return '';
  var P=LG_PALIERS[H.p]||LG_PALIERS[0], N=LG_PALIERS[L.p];
  var t=H.res==='monte'?'Tu es monté en '+N.nom:H.res==='descend'?'Tu es descendu en '+N.nom:H.res==='sommet'?'Tu restes en '+N.nom+', au sommet':'Tu restes en '+N.nom;
  var d=(H.r?(typeof ccOrd==='function'?ccOrd(H.r):H.r)+' sur '+H.n+' · ':'')+(H.sc==null?'pas de score':'score '+H.sc)+' · '+lgPl(H.j||0,'jour compté','jours comptés')+' · ligue '+P.nom;
  return '<section class="lg-der" aria-label="La semaine dernière"><span class="lg-der-i">'+lgI(H.res==='monte'?'haut':H.res==='descend'?'bas':'egal')+'</span>'
    +'<span class="lg-der-t"><span class="cc-sur">Semaine '+lgEsc(lgSemTxt(W))+'</span><b>'+lgEsc(t)+'</b><em>'+lgEsc(d)+'</em></span></section>';
}
// Ce qui compte, et ce qui ne compte pas : dit clairement, sous la ligue.
function lgRegleHTML(){
  var li=function(ic,b,t){return '<li>'+lgI(ic)+'<span><b>'+b+'</b> '+t+'</span></li>'};
  return '<section class="lg-reg" aria-label="Ce qui compte">'
    +'<h3>Ce qui compte<span>jamais un montant, jamais un P&amp;L</span></h3>'
    +'<ul>'
      +li('check','Chaque jour tradé','du lundi au dimanche (heure de Paris), sur un compte réel : la part de tes règles de la Discipline tenues ce jour-là — cochées par toi ou vérifiées par tes trades. Ton score de la semaine est la moyenne de ces jours, sur 100. Aujourd’hui compte dès ton bilan du soir.')
      +li('haut','Monter','90 ou plus, ou finir dans les 20 % premiers de ton groupe avec 70 ou plus.')
      +li('bas','Descendre','moins de 50, ou finir dans les 20 % derniers avec moins de 70. Les autres se maintiennent. Le résultat tombe le lundi.')
      +li('info','Classé','dès deux jours comptés dans la semaine ; sinon ta semaine ne te fait ni monter ni descendre.')
      +li('croix','Ne comptent pas','un jour sans trade (ni bonus ni malus) ; un compte démo, ses trades et ses règles ; le mode Swing (ses positions ont leur Discipline de la semaine) ; le moindre montant.')
      +li('cadenas','Les profils privés','et ceux qui ne veulent pas apparaître dans le classement restent hors des groupes, comme au Classement.')
    +'</ul></section>';
}

/* ═══ LES CROCHETS ═══ */
(function(){
  // Un quatrième classement : Discipline (les ligues et les défis), sans septième rubrique.
  if(typeof CC_BRD!=='undefined'&&!CC_BRD.some(function(x){return x[0]==='disc'}))CC_BRD.push(['disc','Discipline','Discipline']);
  if(typeof socClassementHTML==='function'){var bC=socClassementHTML;socClassementHTML=function(){
    if(typeof soc!=='undefined'&&soc.clBoard==='disc'){try{return lgClassementHTML()}catch(e){console.error('ligues :',e);soc.clBoard='gloire'}}
    return bC.apply(this,arguments)}}
  // Le profil publié en entier (setDoc) : la ligue s'y rajoute aussitôt.
  if(typeof socPublier==='function'){var bP=socPublier;socPublier=async function(){
    var r=await bP.apply(this,arguments);LG.pubSig='';try{await lgPublier()}catch(e){}return r}}
  // La Discipline cochée, des trades relus : le score et les défis suivent.
  ['dscCocher','dsvApres','dscPoser'].forEach(function(n){var f=window[n];if(typeof f!=='function')return;
    window[n]=function(){var r=f.apply(this,arguments);try{lgMajBientot()}catch(e){}return r}});
  // À l'arrivée : la semaine qui change, le groupe, la publication.
  if(typeof enterApp==='function'){var bE=enterApp;enterApp=async function(){var r=await bE.apply(this,arguments);
    setTimeout(function(){try{lgAvancer();lgGroupe();lgMajBientot()}catch(e){}},3000);return r}}
  if(typeof notifRafraichir==='function'){var bN=notifRafraichir;notifRafraichir=async function(){var r=await bN.apply(this,arguments);
    try{lgAvancer();lgGroupe()}catch(e){}return r}}
})();
