/* ═══ ADMIN : LE CENTRE DE PILOTAGE ═══════════════════════════════════
   Six onglets : Vue d'ensemble, Membres (renderAdmin, dans index.html, et le dossier d'un membre), Usage (ce que les membres
   utilisent vraiment), Prop firms (statistiques calculées sur les comptes des membres), Communauté (engagement et modération)
   et Comparateur (fiches des firmes, cpf-admin.js).
   Réorganisé à la demande de l'utilisateur (15 octobre 2026 : « le réorganiser, le rendre plus utile, ergonomique et
   compréhensif, et rajouter des infos qu'on ne voit pas ») : la vue d'ensemble se lit par thèmes (aujourd'hui, la croissance,
   l'activité, l'argent, ce qui se passe, les classements), chaque chiffre dit comment il est compté (bulles data-tip), chaque
   étape du parcours mène aux membres qui s'y arrêtent, et un clic sur un nom ouvre toujours son dossier.

   Ce que l'application enregistre pour ce pilotage, et rien d'autre :
     presence/{uid}      inscription (date du compte Firebase), dernière visite, jours de visite — écrit une fois par jour.
     evenements/{jour}   des compteurs anonymes, sans nom ni identifiant :
                           vue, guide, code, site, cmp   le comparateur (vues, guides ouverts, codes copiés, clics vers les sites) ;
                           sessions.n                     les ouvertures de Minotor (une par chargement de la page) ;
                           pages.<page>                   les pages et les écrans ouverts (une fois par visite et par page) ;
                           appareil.tel|tab|ordi          l'appareil d'une visite ;
                           heure.hHH                      l'heure de Paris d'une visite.
     firmes/_stats       les statistiques des membres publiées par l'admin pour le comparateur.
   Le reste se lit dans les documents des membres (users/{uid}) : comptes, séances, carnets, équation, discipline, objectifs,
   comptabilité, coffre, dictionnaire, monde, onboarding, visite guidée. Les comptes des admins ne sont jamais comptés. */
var adm={d:null,charge:false,erreur:'',pfOuv:'',pfTri:'comptes',filtre:'tous',com:null,seuil:5,per:30};

/* ─── Le suivi ─── */
function admJour(d){return (typeof todayISO==='function'&&!d)?todayISO():new Date(d||Date.now()).toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'})}
async function admSuivreConnexion(user){
  try{admSuivreSession()}catch(_){}
  try{
    if(!user||!window.fbFns||!window.fbDb)return;
    var j=admJour(), cle='mnt-pres-'+user.uid;
    try{if(localStorage.getItem(cle)===j)return}catch(_){}
    var F=window.fbFns, cree='';
    try{cree=new Date(user.metadata&&user.metadata.creationTime).toISOString().slice(0,10)}catch(_){}
    var jours={};jours[j]=true;
    await F.setDoc(F.doc(window.fbDb,'presence',user.uid),{email:String(user.email||'').toLowerCase(),creeLe:cree,vuLe:j,vuTs:Date.now(),jours:jours},{merge:true});
    try{localStorage.setItem(cle,j)}catch(_){}
  }catch(e){console.warn('présence non enregistrée',e&&e.code)}
}
/* Les compteurs anonymes : chacun une fois par visite (admVus). Ils attendent quelques secondes dans une file et partent ensemble,
   en une seule écriture (et tout de suite quand la page passe en arrière-plan ou se ferme) : un seul document par jour les
   reçoit tous. Jamais pour un admin, ni pendant qu'un admin regarde le compte d'un membre en lecture seule. */
var admVus={}, ADM_FILE=null, ADM_FILE_T=0;
function admCompterTout(L){
  try{
    if(!window.fbFns||!window.fbDb||typeof currentUser==='undefined'||!currentUser)return;
    if(typeof adminAutorise==='function'&&adminAutorise())return;
    if(typeof adminVueActive==='function'&&adminVueActive())return;
    var n=0; ADM_FILE=ADM_FILE||{};
    L.forEach(function(p){
      var id=String(p[1]||'_').replace(/[^a-z0-9_-]/gi,'').slice(0,40)||'_', k=p[0]+'.'+id;
      if(admVus[k])return; admVus[k]=1; var o=ADM_FILE[p[0]]=ADM_FILE[p[0]]||{}; o[id]=(o[id]||0)+1; n++;
    });
    if(n){clearTimeout(ADM_FILE_T);ADM_FILE_T=setTimeout(admCompterEnvoyer,2500)}
  }catch(_){}
}
function admCompterEnvoyer(){
  clearTimeout(ADM_FILE_T); var f=ADM_FILE; ADM_FILE=null; if(!f)return;
  try{
    var F=window.fbFns, o={};
    Object.keys(f).forEach(function(t){o[t]={};Object.keys(f[t]).forEach(function(k){o[t][k]=F.increment(f[t][k])})});
    F.setDoc(F.doc(window.fbDb,'evenements',admJour()),o,{merge:true}).catch(function(e){console.warn('compteur non enregistré',e&&e.code)});
  }catch(_){}
}
try{
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')admCompterEnvoyer()});
  window.addEventListener('pagehide',admCompterEnvoyer);
}catch(_){}
function cpfCompter(type,id){admCompterTout([[type,id]])}
/* Une page ouverte (switchView) : Challenges, Financés et Live se distinguent ; la fiche d'un compte s'appelle « fiche ». */
function admCompterPage(v){
  if(!v||v==='admin'||v==='before30'||v==='parcours')return;
  if(v==='dashboard')v=typeof phaseVue==='function'?phaseVue():'challenge';
  else if(v==='account')v='fiche';
  admCompterTout([['pages',v]]);
}
/* Les écrans qui s'ouvrent par-dessus la page sont comptés comme des pages : leur fonction d'ouverture est enveloppée une fois,
   quand l'app est prête (toutes les déclarations sont alors les dernières). */
var ADM_FN_PAGES={mtOuvrir:'trading',eqOuvrir:'equation',mdOuvrir:'monde',openSettings:'profil',sjOuvrir:'seance',cpaOuvrir:'ajout',
  cpbOuvrir:'bilan',tuOuvrir:'visite',vcOuvrir:'certificat'};
function admAppareil(){
  try{var tact=matchMedia('(pointer:coarse)').matches,c=Math.min(screen.width||innerWidth,screen.height||innerHeight);return tact?(c<600?'tel':'tab'):'ordi'}
  catch(_){return 'ordi'}
}
function admHeureParis(){return new Date().toLocaleString('en-GB',{hour:'2-digit',hour12:false,timeZone:'Europe/Paris'}).slice(0,2)}
var ADM_SESSION=false;
function admSuivreSession(){
  if(ADM_SESSION)return; ADM_SESSION=true;
  var v=typeof currentView!=='undefined'&&currentView?currentView:'home';
  if(v==='dashboard'&&typeof phaseVue==='function')v=phaseVue(); else if(v==='account')v='fiche';
  admCompterTout([['sessions','n'],['appareil',admAppareil()],['heure','h'+admHeureParis()]].concat(v==='admin'?[]:[['pages',v]]));
  Object.keys(ADM_FN_PAGES).forEach(function(n){
    var f=window[n]; if(typeof f!=='function'||f.__admPage)return;
    var g=function(){try{admCompterPage(ADM_FN_PAGES[n])}catch(_){}return f.apply(this,arguments)};
    g.__admPage=1; try{window[n]=g}catch(_){}
  });
}

/* ─── Le chargement : tout ce que lit le pilotage, en une fois ─── */
async function admCharger(force){
  if(adm.charge&&!force)return;
  adm.charge=true; adm.erreur=''; admRender();
  var F=window.fbFns, db=window.fbDb;
  var lire=async function(nom,q){try{var s=await F.getDocs(q||F.collection(db,nom)),l=[];s.forEach(function(x){l.push(Object.assign({id:x.id},x.data()))});return {l:l}}catch(e){return {l:[],err:e&&e.code||String(e)}}};
  try{await adminCharger()}catch(_){}
  var r=await Promise.all([
    lire('presence'),
    lire('posts',(function(){try{return F.query(F.collection(db,'posts'),F.orderBy('cree','desc'),F.limit(300))}catch(_){return null}})()),
    lire('reports'),lire('evenements'),lire('firmesHisto'),
    // Les suspensions des membres (outils/admin/moderation.js) : sans la règle « suspensions », rien (la modération le dit).
    lire('suspensions')
  ]);
  adm.d={presence:{},posts:r[1].l,reports:r[2].l,evts:r[3].l,histo:r[4].l,
    refus:['presence','posts','reports','evenements','firmesHisto'].filter(function(n,i){return r[i].err})};
  r[0].l.forEach(function(p){adm.d.presence[p.id]=p});
  adm.d.susp={};adm.d.suspKo=r[5].err||'';r[5].l.forEach(function(x){var k=x.id;delete x.id;adm.d.susp[k]=x});
  adm.d.lu=Date.now();
  admRender();
  if(typeof renderAdmin==='function')renderAdmin();
}

/* ─── Petits calculs ─── */
function admJ(iso){return String(iso||'').slice(0,10)}
function admIlYa(n){var d=new Date(Date.now()-n*864e5);return d.toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'})}
function admJoursDepuis(iso){if(!iso)return null;return Math.round((Date.parse(admJour())-Date.parse(admJ(iso)))/864e5)}
function admMembres(){return adminListe||[]}
function admPres(uid){return (adm.d&&adm.d.presence[uid])||null}
function admActif(uid,n){var p=admPres(uid);if(!p||!p.jours)return false;var lim=admIlYa(n);return Object.keys(p.jours).some(function(j){return j>lim})}
function admNbJours(uid,n){var p=admPres(uid);if(!p||!p.jours)return 0;var lim=admIlYa(n);return Object.keys(p.jours).filter(function(j){return j>lim}).length}
function admRelatif(iso){var n=admJoursDepuis(iso);if(n==null)return '—';return n<=0?'aujourd’hui':n===1?'hier':'il y a '+n+' j'}
function admDateCourte(iso){var d=new Date(admJ(iso)+'T12:00:00Z');return isNaN(d)?'—':d.toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'2-digit',timeZone:'Europe/Paris'})}
function admDateLongue(iso){var d=new Date(admJ(iso)+'T12:00:00Z');return isNaN(d)?'—':d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}
function admJourMois(iso){var d=new Date(admJ(iso)+'T12:00:00Z');return isNaN(d)?'—':d.toLocaleDateString('fr-FR',{day:'numeric',month:'short',timeZone:'UTC'}).replace('.','')}
function admSemaine(iso){var d=new Date(admJ(iso)+'T12:00:00Z');var j=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-j);return d.toISOString().slice(0,10)}
function admMois(iso){return admJ(iso).slice(0,7)}
function admListeMois(n){var r=[],d=new Date(admJour()+'T12:00:00Z');d.setUTCDate(1);for(var i=n-1;i>=0;i--){var x=new Date(d);x.setUTCMonth(d.getUTCMonth()-i);r.push(x.toISOString().slice(0,7))}return r}
function admListeSemaines(n){var r=[],s=admSemaine(admJour());for(var i=n-1;i>=0;i--){var d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-7*i);r.push(d.toISOString().slice(0,10))}return r}
function admListeJours(n){var r=[];for(var i=n-1;i>=0;i--)r.push(admIlYa(i));return r}
function admNomMois(m){var d=new Date(m+'-15T12:00:00Z');return d.toLocaleDateString('fr-FR',{month:'short',timeZone:'UTC'}).replace('.','')}
function admNum(n){return Number(n||0).toLocaleString('fr-FR').replace(/\s/g,' ')}
function admPl(n,m){return admNum(n)+' '+m+(n>1?'s':'')}
function admPct(a,b){return b?Math.round(a/b*100):null}
/* Un instant (nombre ou date ISO) → le jour de Paris ; une date seule reste telle quelle. */
function admJourDe(ts){var t=Number(ts);if(!t)return '';return new Date(t).toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'})}
function admDateDe(x){if(x==null||x==='')return '';if(typeof x==='number')return admJourDe(x);var s=String(x);if(/^\d{4}-\d\d-\d\d$/.test(s))return s;var t=Date.parse(s);return isNaN(t)?admJ(s):admJourDe(t)}
function admPlusJours(iso,k){var d=new Date(admJ(iso)+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+k);return d.toISOString().slice(0,10)}
function admHeure(ts){return new Date(ts).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'})}
function admMed(a){if(!a.length)return null;var b=a.slice().sort(function(x,y){return x-y}),m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2}
function admArr(x,k){return Math.round(x*Math.pow(10,k||0))/Math.pow(10,k||0)}
function admVirg(x,k){return String(admArr(x,k==null?1:k)).replace('.',',')}
function admArgent(v){return money(v).replace(/\.00$/,'')}
/* La taille d'un document, en octets (le JSON en UTF-8 : une bonne approximation de ce que compte Firestore, qui refuse un
   document de plus de 1 Mio). */
var ADM_LIM=1048576;
function admOctets(x){try{var s=JSON.stringify(x)||'';return typeof TextEncoder==='function'?new TextEncoder().encode(s).length:s.length}catch(_){return 0}}
function admKo(o){return o>=ADM_LIM?admVirg(o/ADM_LIM,2)+' Mo':Math.max(1,Math.round(o/1024))+' Ko'}

/* Le nom d'une firme saisi par un membre (« Apex », « MyFundedFutures »…) → la fiche du comparateur. */
function admNorm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'')}
var admAlias={tpt:'tpt',takeprofit:'tpt',mff:'mff',ffn:'ffn',fn:'fundednext',fundednext:'fundednext',alpha:'alpha',apex:'apex',lucid:'lucid',topstep:'topstep',tradeify:'tradeify',tradeday:'tradeday',bulenox:'bulenox',phidias:'phidias'};
function admFirme(nom){
  var n=admNorm(nom); if(!n)return {id:'_',nom:'Sans firme'};
  // La firme canonique d'index.html (jdFirmeCanon → cpfPfCanon) : « Lucid » et « Lucid Trading » ne font qu'une, et deux firmes
  // distinctes ne se confondent plus (la lecture d'avant, qui prenait la première firme dont le nom commence par le texte, rangeait
  // « The5ers » chez The5ers Futures, « Tradeify 247 » chez Tradeify, « FTMO Futures » chez FTMO). Un nom qu'elle ne connaît pas :
  // les surnoms de l'admin (« FN »), sinon à part, comme avant.
  if(typeof jdFirmeCanon==='function'){
    var C=jdFirmeCanon(nom);if(C.f)return {id:C.f.id,nom:C.f.nom,f:C.f};
    var F0=(cpfDonnees().firmes||[]);
    for(var k0 in admAlias)if(n.indexOf(k0)===0){var g0=F0.find(function(x){return x.id===admAlias[k0]});if(g0)return {id:g0.id,nom:g0.nom,f:g0}}
    return {id:'x-'+n,nom:String(nom).trim()};
  }
  var F=(cpfDonnees().firmes||[]);
  for(var i=0;i<F.length;i++){var f=F[i],fn=admNorm(f.nom);if(n===fn||n===f.id||fn.indexOf(n)===0||n.indexOf(fn)===0)return {id:f.id,nom:f.nom,f:f}}
  for(var k in admAlias)if(n.indexOf(k)===0){var g=F.find(function(x){return x.id===admAlias[k]});if(g)return {id:g.id,nom:g.nom,f:g}}
  return {id:'x-'+n,nom:String(nom).trim()};
}
function admLogoFirme(fm,cls){return fm&&fm.f?cpfLogo(fm.f,cls||'sm'):'<span class="cpf-logo '+(cls||'sm')+'"><b>'+esc(String((fm&&fm.nom)||'?').slice(0,2).toUpperCase())+'</b></span>'}

/* ─── Ce qu'un membre fait de Minotor, lu une fois dans son document (mémorisé par document : une suppression le renouvelle) ───
   jours : les jours de séance (une séance saisie ou importée : un résultat ou un P&L ; des comptes linkés le même jour = un jour),
   trades : le carnet (un trade copié dans les comptes d'un groupe compte une fois), fx : chaque fonction (ADM_FX), taille. */
var ADM_MEMO=typeof WeakMap==='function'?new WeakMap():null;
/* Les comptes démo (outils/demo/) : ce qui mesure l'usage de Minotor les compte (une séance, un trade, un vocal, le premier
   compte : le membre se sert de l'app) ; ce qui parle de ses comptes de prop firm, non (« Comptes suivis », un challenge
   validé, les comptes ouverts, les statistiques des firmes). */
function admDemo(a){return typeof estDemo==='function'&&estDemo(a)}
function admLecture(u){
  var d=(u&&u.data)||{};
  if(ADM_MEMO){var m=ADM_MEMO.get(d);if(m)return m}
  var jours={}, ids={}, L={jours:[],derSeance:'',premSeance:'',trades:0,derTrade:'',vocaux:0,premCompte:'',derCompte:'',tailleTv:0,nReel:0,derReel:'',nDemo:0,derDemo:''};
  Object.keys(d.accounts||{}).forEach(function(k){
    var a=d.accounts[k]||{}, c=admJ(a.createdAt), dm=admDemo(a);
    if(dm)L.nDemo++;else L.nReel++;
    if(/^\d{4}-\d\d-\d\d$/.test(c)){if(!L.premCompte||c<L.premCompte)L.premCompte=c;if(c>L.derCompte)L.derCompte=c;
      if(dm){if(c>L.derDemo)L.derDemo=c}else if(c>L.derReel)L.derReel=c}
    ['challenge','funded'].forEach(function(ph){
      var pd=a[ph]; if(!pd||typeof pd!=='object')return;
      (Array.isArray(pd.days)?pd.days:[]).forEach(function(j){
        if(!j||typeof j!=='object')return;
        if(Array.isArray(j.vocaux))L.vocaux+=j.vocaux.length;
        var dt=admJ(j.date); if(!/^\d{4}-\d\d-\d\d$/.test(dt))return;
        if((j.status||(j.validated?'validated':''))===''&&!(parseFloat(j.pl)||0))return;
        jours[dt]=1;
      });
      var T=(pd.tv&&Array.isArray(pd.tv.trades))?pd.tv.trades:[];
      if(T.length)L.tailleTv+=admOctets(pd.tv);
      T.forEach(function(t){
        if(!t)return; var id=(t.id!=null?t.id:'')+'|'+(t.date||'')+'|'+(t.t0||''); if(ids[id])return; ids[id]=1;
        L.trades++; var td=admJ(t.date); if(td>L.derTrade)L.derTrade=td;
      });
    });
  });
  L.jours=Object.keys(jours).sort(); L.premSeance=L.jours[0]||''; L.derSeance=L.jours[L.jours.length-1]||'';
  L.fx={}; ADM_FX.forEach(function(f){var r={n:0,der:''};try{r=f.lit(d,L)||r}catch(_){}L.fx[f.id]=r});
  L.nFx=ADM_FX.filter(function(f){return L.fx[f.id].n>0}).length;
  // La taille stockée (outils/sauvegarde/ : les carnets compressés sont déballés à la lecture, leur poids réel est gardé).
  var St=typeof sauTailleDe==='function'?sauTailleDe(d):null;
  L.taille=St?St.tot:admOctets(d);
  if(St)L.tailleTv=St.tv;
  if(ADM_MEMO)ADM_MEMO.set(d,L);
  return L;
}
/* Les fonctions que l'admin sait lire dans un document : leur nom (comme le menu), leur symbole, leur unité, la page du suivi des
   pages qui leur correspond, et ce qui dit qu'elles servent (n = combien de fois, der = la dernière fois, quand on le sait). */
var ADM_FX=[
  {id:'comptes',nom:'Comptes suivis',sf:'creditcard',u:['compte','comptes'],
    lit:function(d,L){return {n:L.nReel,der:L.derReel}}},
  {id:'demo',nom:'Comptes démo',sf:'play_circle',u:['compte démo','comptes démo'],
    lit:function(d,L){return {n:L.nDemo,der:L.derDemo}}},
  {id:'seances',nom:'Séances saisies',sf:'calendar_today',u:['séance','séances'],
    lit:function(d,L){return {n:L.jours.length,der:L.derSeance}}},
  {id:'carnet',nom:'Carnet de trades (relevés CSV)',sf:'arrow_down_doc',u:['trade','trades'],
    lit:function(d,L){return {n:L.trades,der:L.derTrade}}},
  {id:'equation',nom:'Ma stratégie',sf:'function',u:['équation','équations'],
    lit:function(d){var R=d.rituals||{},K=Object.keys(R).filter(function(k){var r=R[k];return r&&typeof r==='object'&&(r.posee||r.score!=null||Object.keys(r.n||{}).length||Object.keys(r.eq||{}).length)}).sort();return {n:K.length,der:K[K.length-1]||''}}},
  {id:'strategie',nom:'Sa stratégie de l’équation',sf:'slider_horizontal_3',u:['réglage','réglages'],
    lit:function(d){var p=d.eqProfil;return {n:p&&typeof p==='object'&&!p.passe?1:0,der:p&&p.maj?admDateDe(p.maj):''}}},
  {id:'discipline',nom:'Discipline (bilans du soir)',sf:'checkmark_shield',u:['bilan','bilans'],
    lit:function(d){var R=(d.risk&&d.risk.days)||{},K=Object.keys(R).filter(function(k){var r=R[k]||{};return Object.keys(r.checks||{}).length||String(r.conclusion||'').trim()||r.verdict}).sort();return {n:K.length,der:K[K.length-1]||''}}},
  {id:'objectifs',nom:'Objectifs',sf:'flag',u:['objectif','objectifs'],
    lit:function(d){return {n:(Array.isArray(d.goals)?d.goals:[]).length,der:''}}},
  {id:'compta',nom:'Comptabilité',sf:'money_dollar_circle',u:['ligne','lignes'],
    lit:function(d){var A=d.accounting||{},X=(A.expenses||[]).concat(A.payouts||[]),der='';X.forEach(function(x){var t=admJ(x&&x.date);if(/^\d{4}-/.test(t)&&t>der)der=t});return {n:X.length,der:der}}},
  {id:'coffre',nom:'Coffre-fort (justificatifs)',sf:'lock_shield',u:['fichier','fichiers'],
    lit:function(d){var V=Array.isArray(d.vault)?d.vault:[],der='';V.forEach(function(x){var t=admJ(x&&(x.added||x.date));if(t>der)der=t});return {n:V.length,der:der}}},
  {id:'liens',nom:'Comptes linkés',sf:'link',u:['groupe','groupes'],
    lit:function(d){return {n:(Array.isArray(d.liens)?d.liens:[]).length,der:''}}},
  {id:'cycles',nom:'Cycles (achats prévus)',sf:'cart',u:['achat prévu','achats prévus'],
    lit:function(d){var n=0;((d.cycles&&d.cycles.liste)||[]).forEach(function(c){n+=((c&&c.lignes)||[]).length});return {n:n,der:''}}},
  {id:'reinvest',nom:'Réinvestir ses payouts',sf:'arrow_2_circlepath',u:['réglage','réglages'],
    lit:function(d){var r=d.reinvest;return {n:r&&typeof r==='object'&&(r.pct!=null||(r.tranches||[]).length||Object.keys(r.parPayout||{}).length)?1:0,der:r&&r.maj?admDateDe(r.maj):''}}},
  {id:'calendrier',nom:'Notes du calendrier',sf:'calendar',u:['note','notes'],
    lit:function(d){var K=Object.keys(d.calNotes||{}).sort();return {n:K.length,der:K[K.length-1]||''}}},
  {id:'vocaux',nom:'Vocaux des séances',sf:'mic',u:['vocal','vocaux'],
    lit:function(d,L){return {n:L.vocaux,der:''}}},
  {id:'dico',nom:'Learning (leçons, cartes et quiz)',sf:'book',u:['geste','gestes'],
    lit:function(d){var a=d.apprendre||{},L=a.lecons&&typeof a.lecons==='object'?a.lecons:{},lues=Object.keys(L).filter(function(k){return L[k]&&L[k].lu}),der=(a.serie&&a.serie.der)||'';
      lues.forEach(function(k){if(String(L[k].lu)>der)der=String(L[k].lu)});
      return {n:Object.keys(a.cartes||{}).length+((a.quiz&&a.quiz.faits)||0)+lues.length+((a.lquiz&&a.lquiz.faits)||0),der:der}}},
  {id:'monde',nom:'L’empire en 3D',sf:'globe',u:['XP','XP'],
    lit:function(d){var m=d.monde||{},n=Number(m.xp)||0;if(!n&&(m.guide||m.skin||m.mis))n=1;return {n:n,der:(m.mis&&m.mis.j)||''}}},
  {id:'commu',nom:'Communauté (pseudo choisi)',sf:'person_2',u:['pseudo','pseudos'],
    lit:function(d){return {n:d.social&&String(d.social.pseudo||'').trim()?1:0,der:''}}},
  {id:'visite',nom:'Visite guidée terminée',sf:'compass',u:['fois','fois'],
    lit:function(d){var t=d.tutoriel||{};return {n:t.etat==='termine'?(t.n||1):0,der:t.fin?admDateDe(t.fin):''}}}
];

/* ─── Le parcours d'un membre : six étapes, chacune suppose les précédentes (le premier pas qui manque l'arrête) ─── */
var ADM_ETAPES=[
  {t:'Inscrits',s:'le point de départ',ok:function(){return true}},
  {t:'Onboarding terminé',s:'son espace est en place',ok:function(u){return !!(u.data||{}).onboarded}},
  {t:'Un compte suivi',s:'au moins un compte de trading',ok:function(u){return Object.keys((u.data||{}).accounts||{}).length>0}},
  {t:'Une séance saisie',s:'au moins une séance enregistrée',ok:function(u,L){return L.jours.length>0}},
  {t:'Un challenge validé',s:'ou un compte financé suivi',ok:function(u){return Object.values((u.data||{}).accounts||{}).some(function(a){return a&&!admDemo(a)&&(a.state==='passed'||(a.phase||'challenge')==='funded')})}},
  {t:'Un payout déclaré',s:'dans sa comptabilité',ok:function(u){return (((u.data||{}).accounting||{}).payouts||[]).length>0}}
];
function admEtape(u){var L=admLecture(u),k=0;for(var i=1;i<ADM_ETAPES.length;i++){if(ADM_ETAPES[i].ok(u,L))k=i;else break}return k}
/* Les membres qui se sont arrêtés juste avant l'étape i : la liste des membres, filtrée. */
function admVoirEtape(i){if(typeof adminFiltre==='undefined')return;adminFiltre=i>0?'etape'+(i-1):'tous';adminQ='';adminOuvert=null;cpfAdmOnglet('comptes');window.scrollTo(0,0)}
function admVoirFiltre(f){adminFiltre=f;adminQ='';adminOuvert=null;cpfAdmOnglet('comptes');window.scrollTo(0,0)}
/* Le premier jour du suivi des visites (le plus ancien jour de présence enregistré). */
function admDebutSuivi(){var m='',P=(adm.d&&adm.d.presence)||{};Object.keys(P).forEach(function(k){Object.keys(P[k].jours||{}).forEach(function(j){if(!m||j<m)m=j})});return m}
/* Les compteurs anonymes des n derniers jours. */
function admEvts(n){
  var lim=admIlYa(n), T={sessions:0,pages:{},appareil:{},heure:{},jours:{},vus:false};
  ((adm.d&&adm.d.evts)||[]).forEach(function(e){
    if(!e||e.id<=lim)return;
    var s=admSomme(e.sessions), pg=0;
    ['pages','appareil','heure'].forEach(function(t){var o=e[t]||{};Object.keys(o).forEach(function(k){var v=Number(o[k])||0;T[t][k]=(T[t][k]||0)+v;if(t==='pages')pg+=v})});
    T.sessions+=s; if(s||pg)T.vus=true; T.jours[e.id]={s:s,p:pg};
  });
  T.pagesTot=admSomme(T.pages);
  return T;
}
/* Qui suit qui : les abonnés d'un membre (les profils publics qui le suivent). */
function admAbonnes(uid){var Pb=adminPublic||{};return Object.keys(Pb).filter(function(k){return k!==uid&&(Pb[k].suivis||[]).indexOf(uid)>=0}).length}

/* ─── Les statistiques des prop firms, sur les comptes des membres ─── */
function admStatsFirmes(){
  var S={};
  var g=function(fm){return S[fm.id]=S[fm.id]||{id:fm.id,nom:fm.nom,f:fm.f||null,membres:{},comptes:0,ch:0,chPasse:0,chCrame:0,chActif:0,fi:0,fiCrame:0,fiActif:0,fiPaye:{},
    nPay:0,totPay:0,nDep:0,totDep:0,dureesPasse:[],dureesCrame:[],tailles:{}}};
  admMembres().forEach(function(u){
    var d=u.data||{}, A=d.accounts||{}, nomsF={};
    Object.keys(A).forEach(function(nom){
      if(admDemo(A[nom]))return;   // un compte démo ne dit rien d'une firme (ni réussite, ni comptes suivis, ni _stats publiées)
      var a=A[nom]||{}, fm=admFirme(a.propFirm), s=g(fm);
      nomsF[nom]=fm.id; s.membres[u.uid]=1; s.comptes++;
      if(a.size)s.tailles[a.size]=(s.tailles[a.size]||0)+1;
      var st=a.state||'active';
      if((a.phase||'challenge')==='challenge'){
        s.ch++; if(st==='passed')s.chPasse++; else if(st==='blown')s.chCrame++; else s.chActif++;
        var c=admJ(a.createdAt);
        if(st==='passed'&&a.passedAt&&c){var x=admJoursDepuis(c)-admJoursDepuis(a.passedAt);if(x>=0&&x<400)s.dureesPasse.push(x)}
        if(st==='blown'&&a.blownAt&&c){var y=admJoursDepuis(c)-admJoursDepuis(a.blownAt);if(y>=0&&y<400)s.dureesCrame.push(y)}
      }else{s.fi++; if(st==='blown')s.fiCrame++; else s.fiActif++}
    });
    var acc=d.accounting||{};
    (acc.payouts||[]).forEach(function(p){var fm=p.account&&nomsF[p.account]?{id:nomsF[p.account]}:admFirme(p.propfirm);var s=S[fm.id]||g(admFirme(p.propfirm));
      s.nPay++; s.totPay+=Number(p.amount)||0; if(p.account)s.fiPaye[u.uid+'|'+p.account]=1; s.membres[u.uid]=1});
    (acc.expenses||[]).forEach(function(e){var fm=e.account&&nomsF[e.account]?{id:nomsF[e.account]}:admFirme(e.propfirm);var s=S[fm.id]||g(admFirme(e.propfirm));
      s.nDep++; s.totDep+=Number(e.price)||0; s.membres[u.uid]=1});
  });
  var moy=function(a){return a.length?Math.round(a.reduce(function(x,y){return x+y},0)/a.length):null};
  return Object.keys(S).map(function(k){var s=S[k];
    s.nMembres=Object.keys(s.membres).length; s.reussite=admPct(s.chPasse,s.chPasse+s.chCrame); s.net=s.totPay-s.totDep;
    s.roi=s.totDep?Math.round(s.net/s.totDep*100):null; s.payMoy=s.nPay?s.totPay/s.nPay:null; s.fiAvecPay=Object.keys(s.fiPaye).length;
    s.jPasse=moy(s.dureesPasse); s.jCrame=moy(s.dureesCrame);
    // Ce que les membres ont dépensé chez elle pour chaque évaluation réussie.
    s.coutFi=s.chPasse?s.totDep/s.chPasse:null;
    s.taillePref=Object.keys(s.tailles).sort(function(a,b){return s.tailles[b]-s.tailles[a]})[0]||'';
    return s}).filter(function(s){return s.comptes||s.nPay||s.nDep});
}

/* ─── Les clics du comparateur ─── */
function admClics(n){
  var lim=admIlYa(n), T={vue:0,guide:{},code:{},site:{},cmp:0};
  ((adm.d&&adm.d.evts)||[]).forEach(function(e){
    if(e.id<=lim)return;
    ['guide','code','site'].forEach(function(t){var o=e[t]||{};Object.keys(o).forEach(function(k){T[t][k]=(T[t][k]||0)+(Number(o[k])||0)})});
    if(e.vue)Object.keys(e.vue).forEach(function(k){T.vue+=Number(e.vue[k])||0});
    if(e.cmp)Object.keys(e.cmp).forEach(function(k){T.cmp+=Number(e.cmp[k])||0});
  });
  return T;
}
function admSomme(o){return Object.keys(o||{}).reduce(function(s,k){return s+(Number(o[k])||0)},0)}

/* ─── Graphiques : une seule série en barres pleines, au style d'Apple (opt.t : 'neu' un nombre, gris ; 'pos' un gain, vert ;
   'neg' une dépense, rouge), bulle au survol (p.tip la remplace) ─── */
function admBarres(points,opt){
  opt=opt||{};
  var W=opt.W||560,H=opt.H||170,pg=34,pb=26,ph=12, n=points.length||1, max=Math.max.apply(null,points.map(function(p){return p.v}).concat([opt.min||1]));
  max=admRond(max);
  var pas=(W-pg-8)/n, l=Math.max(4,Math.min(26,pas*.62));
  var echelle=function(v){return H-pb-(v/max)*(H-pb-ph)};
  var grad=[0,.5,1].map(function(t){var v=max*t,y=echelle(v);return '<line x1="'+pg+'" x2="'+W+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'" class="g"/><text x="'+(pg-6)+'" y="'+(y+4).toFixed(1)+'" class="ax" text-anchor="end">'+(opt.argent?admCourt(v):Math.round(v))+'</text>'}).join('');
  var barres=points.map(function(p,i){
    var x=pg+i*pas+(pas-l)/2, y=echelle(p.v), h=Math.max(p.v?2:0,H-pb-y);
    var tip=p.tip||(p.lab+' : '+(opt.argent?money(p.v):admNum(p.v)+(opt.unite?' '+opt.unite:'')));
    return '<g data-tip="'+esc(tip)+'"><rect x="'+(pg+i*pas).toFixed(1)+'" y="'+ph+'" width="'+pas.toFixed(1)+'" height="'+(H-pb-ph)+'" class="hit"/>'
      +(h?'<path d="M'+x.toFixed(1)+','+(H-pb)+' V'+(y+Math.min(4,h)).toFixed(1)+' q0,-4 4,-4 h'+(l-8).toFixed(1)+' q4,0 4,4 V'+(H-pb)+' Z" class="b'+(p.fort?' fort':'')+'"/>':'')
      +((p.court!=null?p.court!=='':(i%(opt.chaque||1)===0||i===n-1))?'<text x="'+(x+l/2).toFixed(1)+'" y="'+(H-8)+'" class="ax" text-anchor="middle">'+esc(p.court!=null?p.court:p.lab)+'</text>':'')+'</g>';
  }).join('');
  return '<svg class="adm-ch ap-t-'+(opt.t||'neu')+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(opt.titre||'')+'">'+grad+'<line x1="'+pg+'" x2="'+W+'" y1="'+(H-pb)+'" y2="'+(H-pb)+'" class="base"/>'+barres+'</svg>';
}
/* Deux séries de signe contraire autour d'une ligne de zéro (le code-barres de la comptabilité) : les payouts en vert au-dessus,
   les achats en rouge en dessous, chaque moitié à la même échelle ; une bulle par mois dit les deux et le net. */
function admDiv(points,opt){
  opt=opt||{};
  var W=opt.W||1100,H=opt.H||220,pg=50,pb=22,ph=8,n=points.length||1;
  var mA=Math.max.apply(null,points.map(function(p){return p.a||0}).concat([0])), mB=Math.max.apply(null,points.map(function(p){return p.b||0}).concat([0]));
  var rA=mA?admRond(mA):0, rB=mB?admRond(mB):0, tot=(rA+rB)||1, hT=H-pb-ph;
  // une moitié vide garde une petite place (ses barres seraient nulles de toute façon)
  var fA=rA?Math.max(.12,rA/tot):.12, fB=rB?Math.max(.12,rB/tot):.12, k=fA+fB; fA/=k; fB/=k;
  var hA=hT*fA, hB=hT*fB, z=ph+hA, pas=(W-pg-8)/n, l=Math.max(6,Math.min(30,pas*.56));
  var u=Math.min(rA?(hA-2)/rA:1e9,rB?(hB-2)/rB:1e9); if(u>=1e9)u=0;
  var Y=function(v){return v*u};
  var grille=(rA?'<line x1="'+pg+'" x2="'+W+'" y1="'+(z-rA*u).toFixed(1)+'" y2="'+(z-rA*u).toFixed(1)+'" class="g"/><text x="'+(pg-6)+'" y="'+(z-rA*u+4).toFixed(1)+'" class="ax" text-anchor="end">'+admCourt(rA)+'</text>':'')
    +(rB?'<line x1="'+pg+'" x2="'+W+'" y1="'+(z+rB*u).toFixed(1)+'" y2="'+(z+rB*u).toFixed(1)+'" class="g"/><text x="'+(pg-6)+'" y="'+(z+rB*u+4).toFixed(1)+'" class="ax" text-anchor="end">−'+admCourt(rB)+'</text>':'');
  var barre=function(x,h,haut){
    if(h<.5)return '';var r=Math.min(4,l/2,h),y0=haut?z-1:z+1,y1=haut?z-1-h:z+1+h,s=haut?1:-1;
    return 'M'+x.toFixed(1)+','+y0.toFixed(1)+' V'+(y1+s*r).toFixed(1)+' Q'+x.toFixed(1)+','+y1.toFixed(1)+' '+(x+r).toFixed(1)+','+y1.toFixed(1)
      +' H'+(x+l-r).toFixed(1)+' Q'+(x+l).toFixed(1)+','+y1.toFixed(1)+' '+(x+l).toFixed(1)+','+(y1+s*r).toFixed(1)+' V'+y0.toFixed(1)+' Z'};
  var cols=points.map(function(p,i){
    var x=pg+i*pas+(pas-l)/2, a=p.a||0, b=p.b||0, net=a-b;
    var tip=p.lab+' : '+admArgent(a)+' de payouts · '+admArgent(b)+' d’achats · net '+(net>=0?'+':'−')+admArgent(Math.abs(net));
    var pa=barre(x,Y(a),true), pb2=barre(x,Y(b),false);
    return '<g data-tip="'+esc(tip)+'"><rect x="'+(pg+i*pas).toFixed(1)+'" y="'+ph+'" width="'+pas.toFixed(1)+'" height="'+(H-pb-ph)+'" class="hit"/>'
      +(pa?'<path d="'+pa+'" class="pos"/>':'')+(pb2?'<path d="'+pb2+'" class="neg"/>':'')
      +(p.court?'<text x="'+(x+l/2).toFixed(1)+'" y="'+(H-6)+'" class="ax" text-anchor="middle">'+esc(p.court)+'</text>':'')+'</g>';
  }).join('');
  return '<svg class="adm-ch adm-div'+(opt.cls?' '+opt.cls:'')+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(opt.titre||'')+'">'+grille
    +'<line x1="'+pg+'" x2="'+W+'" y1="'+z.toFixed(1)+'" y2="'+z.toFixed(1)+'" class="base"/>'+cols+'</svg>';
}
function admRond(m){var p=Math.pow(10,Math.floor(Math.log10(m))),r=m/p;return (r<=1?1:r<=2?2:r<=4?4:r<=5?5:10)*p}
function admCourt(v){v=Number(v)||0;return v>=1e6?'$'+(v/1e6).toFixed(1).replace('.0','')+'M':v>=1000?'$'+(Math.round(v/100)/10).toString().replace('.',',')+'k':'$'+Math.round(v)}
function admCarteGraph(titre,total,sous,svg,tableau,t,aide){
  return '<div class="adm-gc"><div class="adm-gc-h"><span>'+esc(titre)+(aide?admAideHTML(aide):'')+'</span><b'+(t==='pos'?' class="hausse"':t==='neg'?' class="baisse"':'')+'>'+total+'</b>'+(sous?'<small>'+esc(sous)+'</small>':'')+'</div>'+svg
    +(tableau?'<button type="button" class="adm-tab-b" onclick="this.nextElementSibling.classList.toggle(\'on\');this.textContent=this.nextElementSibling.classList.contains(\'on\')?\'Masquer le tableau\':\'Voir le tableau\'">Voir le tableau</button><div class="adm-tab">'+tableau+'</div>':'')+'</div>';
}
function admTableau(points,argent){return '<table><tbody>'+points.map(function(p){return '<tr><td>'+esc(p.lab)+'</td><td>'+(argent?money(p.v):admNum(p.v))+'</td></tr>'}).join('')+'</tbody></table>'}

/* ─── Les pièces de la maison, au style d'Apple ─── */
/* Une liste groupée d'iOS dont chaque ligne porte sa barre pleine à l'échelle de la plus grande : le libellé (et son symbole ou
   son logo), la barre, la valeur. L = [{lab, sub, v, aff, sf, ic, logo, tip, go, t}], opt = {max, t, vide}. */
function admBarListe(L,opt){
  opt=opt||{};
  if(!L.length)return opt.vide||'<p class="cpf-adm-n">Rien encore.</p>';
  var max=opt.max||Math.max.apply(null,L.map(function(x){return x.v||0}).concat([1])), go=L.some(function(x){return x.go});
  return '<div class="adm-bl"'+(opt.vw?' style="--vw:'+opt.vw+'px"':'')+'>'+L.map(function(x){
    var b=!!x.go, p=Math.max(0,Math.min(1,(x.v||0)/max));
    return '<'+(b?'button type="button" onclick="'+x.go+'"':'div')+' class="adm-bl-r'+(b?' go':'')+'"'+(x.tip?' data-tip="'+esc(x.tip)+'"':'')+'>'
      +(x.logo||(x.sf?'<span class="adm-ki">'+admSym(x.sf)+'</span>':x.ic?'<span class="adm-ki">'+admIco(x.ic)+'</span>':''))
      +'<span class="adm-bl-t"><b>'+esc(x.lab)+'</b>'+(x.sub?'<small>'+esc(x.sub)+'</small>':'')+'</span>'
      +'<span class="adm-bl-g" aria-hidden="true"><i class="'+(x.t||opt.t||'neu')+'" style="width:'+(p>0?'max(4px,'+(p*100).toFixed(1)+'%)':'0')+'"></i></span>'
      +'<span class="adm-bl-v">'+(x.aff!=null?x.aff:admNum(x.v))+'</span>'
      +(b?'<svg class="adm2-chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4l4 4-4 4"/></svg>':go?'<span class="adm-bl-sp" aria-hidden="true"></span>':'')
    +'</'+(b?'button':'div')+'>';
  }).join('')+'</div>';
}
/* La liste des Réglages d'iOS : un libellé gris, sa valeur blanche (pos / neg / ora / mu pour la teinter). r = {l, v, ic, sf, c, sub} */
function admKv(rows){
  return '<div class="adm-kv">'+rows.map(function(r){
    return '<div class="adm-kv-r">'+(r.sf?'<span class="adm-ki">'+admSym(r.sf)+'</span>':r.ic?'<span class="adm-ki">'+admIco(r.ic)+'</span>':'')
      +'<span class="adm-kv-l">'+esc(r.l)+(r.sub?'<small>'+esc(r.sub)+'</small>':'')+'</span><span class="adm-kv-v'+(r.c?' '+r.c:'')+'">'+r.v+'</span></div>'}).join('')+'</div>';
}
/* Le titre d'un groupe de la vue d'ensemble, et sa phrase. */
function admGroupe(titre,phrase){return '<div class="adm-gt"><h2>'+titre+'</h2>'+(phrase?'<p>'+phrase+'</p>':'')+'</div>'}
/* L'aide d'un titre : le symbole d'information et sa bulle (comment le chiffre est compté). */
function admAideHTML(t){return '<span class="adm-aide" tabindex="0" role="note" aria-label="'+esc(t)+'" data-tip="'+esc(t)+'">'+admSym('info_circle')+'</span>'}
function admSym(n){return typeof jdSF==='function'&&typeof JD_SF==='object'&&JD_SF[n]?jdSF(n,'adm-sf'):admIco('fiche')}
/* Aller à un bloc d'un onglet (une fois l'onglet dessiné). */
function admAllerA(id){setTimeout(function(){var e=document.getElementById(id);if(e)window.scrollTo({top:e.getBoundingClientRect().top+scrollY-90,behavior:'smooth'})},80)}

/* ─── Rendu commun ─── */
function admKpi(l,v,sub,cls,tip){return '<div class="kpi"'+(tip?' data-tip="'+esc(tip)+'"':'')+'><div class="kpi-lbl">'+l+'</div><div class="kpi-val '+(cls||'')+'">'+v+'</div>'+(sub?'<div class="kpi-sub">'+sub+'</div>':'')+'</div>'}
function admSec(titre,corps,sous,droite,id){
  return '<section class="settings-section pf-sec adm-sec" data-casse="non"'+(id?' id="'+id+'"':'')+'><div class="settings-section-title adm-st"><span>'+titre+'</span>'+(droite||'')+'</div>'+(sous?'<p class="cpf-adm-n">'+sous+'</p>':'')+corps+'</section>';
}
function admMembreLien(u,droite){
  var I=adminIdentite(u);
  return '<button type="button" class="adm-ml" onclick="admVoirMembre(\''+cpfJs(u.uid)+'\')">'+adminAvatar(I)+'<span><b>'+esc(I.nom)+'</b><small>'+esc(droite||'')+'</small></span></button>';
}
function admVoirMembre(uid){adminOuvert=uid;cpfAdmOnglet('comptes');setTimeout(function(){var f=document.getElementById('adm2-fiche');if(f)window.scrollTo({top:f.getBoundingClientRect().top+scrollY-84})},50)}
function admAvert(){
  var R=(adm.d&&adm.d.refus)||[], h='';
  if(R.length)h+='<div class="cpf-adm-alert warn"><b>Firestore refuse encore : '+esc(R.join(', '))+'.</b> Ajoute les nouvelles règles (presence, evenements) dans la console Firebase pour voir ces données. <button type="button" class="cpf-lien" onclick="cpfCopierTexte(ADM_REGLES)">Copier les règles à ajouter</button></div>';
  if(adm.d&&!Object.keys(adm.d.presence).length&&R.indexOf('presence')<0)h+='<div class="cpf-adm-alert info"><b>Le suivi des visites vient de démarrer.</b> Inscriptions, membres actifs et rétention se remplissent à mesure que les membres se connectent.</div>';
  return h;
}
var ADM_REGLES='match /presence/{uid} {\n  allow write: if connecte() && request.auth.uid == uid;\n  allow read: if admin();\n}\nmatch /evenements/{jour} {\n  allow read: if admin();\n  allow write: if connecte() && jour.matches(\'^[0-9]{4}-[0-9]{2}-[0-9]{2}$\');\n}';

function admRender(){
  var host=document.getElementById('adm-plus'); if(!host)return;
  admEtatMaj();
  var o=cpfAdm.onglet; if(o==='comptes'||o==='firmes'){host.innerHTML='';return}
  if(typeof adminAutorise==='function'&&!adminAutorise()){host.innerHTML='';return}
  if(!adm.charge){admCharger();}
  if(!adm.d||!adminListe){
    host.innerHTML=admSec('Chargement','<div class="adm-load"><i></i><i></i><i></i></div>','Lecture des membres, des visites, des posts et des clics…');
    if(adminErreur)host.innerHTML=admSec('Lecture impossible','<div class="cpf-adm-alert bad">'+esc(adminErreur==='permission-denied'?'Firestore refuse la lecture des comptes.':adminErreur)+'</div><div class="pf-pied"><button type="button" class="settings-btn settings-btn-primary" onclick="admCharger(true)">Réessayer</button></div>');
    return;
  }
  var y=window.scrollY;
  host.innerHTML='<div class="adm-plus" data-casse="non">'+({pilotage:admPilotage,usage:admUsage,pf:admPropFirms,com:admCommunaute}[o]||admPilotage)()+'</div>';
  if(Math.abs(window.scrollY-y)>2)window.scrollTo(0,y);
}
/* L'état des données vit dans l'en-tête de l'admin (#adm-etat), plus dans chaque onglet. */
function admBarreHaut(){admEtatMaj();return ''}
function admEtatMaj(){
  var e=document.getElementById('adm-etat'); if(!e)return;
  var lu=adm.d&&adm.d.lu?new Date(adm.d.lu).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'}):'';
  e.innerHTML='<span class="adm-etat-t">'+(adm.d?'Données lues à '+lu:'Lecture…')+'</span>'
    +'<button type="button" class="adm-rafr" onclick="admCharger(true)" aria-label="Actualiser" data-tip="Relire toutes les données">'+admIco('rafr')+'Actualiser</button>';
  admNavIcones();admNbMaj();admNavCentrer();
}
/* Au téléphone, le rail des onglets défile : l'onglet ouvert vient au milieu. */
function admNavCentrer(){
  var n=document.querySelector('#view-admin .adm-nav'),b=n&&n.querySelector('button.on');
  if(!b||n.scrollWidth<=n.clientWidth+1)return;
  n.scrollLeft=Math.max(0,b.offsetLeft-(n.clientWidth-b.offsetWidth)/2);
}
var ADM_IC={
  rafr:'<path d="M20 11a8 8 0 10-2.3 5.7"/><path d="M20 4v7h-7"/>',
  drap:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  sig:'<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17h.01"/>',
  promo:'<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  fiche:'<path d="M6 2h8l5 5v13a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2z"/><path d="M14 2v5h5M8 13h8M8 17h5"/>',
  dodo:'<path d="M21 13A9 9 0 1111 3a7 7 0 0010 10z"/>',
  neuf:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7"/><path d="M19 4v4M17 6h4"/>',
  vide:'<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>',
  cle:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
  ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  compte:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18"/>',
  coupe:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z"/><path d="M17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3"/>',
  feu:'<path d="M12 3c1 4 5 5.5 5 10a5 5 0 01-10 0c0-2.5 1.5-3.5 2-5 1 1.5 1.5 2 3 2-1-2-1-4 0-7z"/>',
  dollar:'<path d="M12 3v18M16.5 7.5c-.8-1.4-2.6-2-4.5-2-2.5 0-4.5 1.2-4.5 3.2 0 4.6 9.5 2.4 9.5 7 0 2-2 3.3-5 3.3-2 0-3.8-.7-4.7-2.2"/>',
  bulle:'<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/>',
  csv:'<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>',
  poub:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  fermer:'<path d="M6 6l12 12M18 6L6 18"/>',
  usage:'<path d="M12 3a9 9 0 109 9h-9z"/><path d="M15 3.5A9 9 0 0120.5 9H15z"/>',
  seance:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  copie:'<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/>'
};
/* Au style d'Apple (choix de l'utilisateur, 15 octobre 2026 : « il faut le même design que le reste du site ») : chaque icône
   prend son symbole façon SF Symbols (JD_SF, outils/apple/symboles.js) ; sans le jeu, le tracé au trait d'autrefois. */
var ADM_SF={rafr:'arrow_clockwise',drap:'flag',sig:'exclamationmark_triangle',promo:'tag',fiche:'doc_text',dodo:'moon',neuf:'person_badge_plus',
  vide:'tray',poub:'trash',cle:'lock',ok:'checkmark',compte:'creditcard',coupe:'rosette',feu:'flame',dollar:'money_dollar_circle',bulle:'chat_bubble',
  csv:'arrow_down_doc',fermer:'xmark',membres:'person_2',actifs:'waveform_path_ecg',net:'plusminus',grille:'square_grid_2x2',firme:'building_2',
  reglages:'slider_horizontal_3',oeil:'eye',pourcent:'percent',calendrier:'calendar',usage:'chart_pie',seance:'calendar_today',copie:'doc_on_doc',
  soleil:'sun_max',ret:'arrow_counterclockwise',parcours:'list_number',donnees:'archivebox',appareil:'desktopcomputer',horloge:'clock',
  profil:'person_crop_circle',coeur:'heart',etoile:'star',lien:'link',boussole:'compass',pages:'square_list',fonctions:'square_stack_3d_up',
  argent:'money_dollar',info:'info_circle',entonnoir:'line_horizontal_3_decrease'};
function admIco(n){
  var f=ADM_SF[n];
  if(f&&typeof jdSF==='function'&&typeof JD_SF==='object'&&JD_SF[f])return jdSF(f,'adm-sf');
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(ADM_IC[n]||ADM_IC.fiche)+'</svg>';
}
/* Les onglets de l'en-tête (écrits dans index.html au trait) prennent leur symbole une fois. */
var ADM_NAV_SF={pilotage:'grille',comptes:'membres',usage:'usage',pf:'firme',com:'bulle',firmes:'reglages'};
function admNavIcones(){
  document.querySelectorAll('.adm-nav button[data-o]').forEach(function(b){
    if(b.dataset.sf)return;var s=b.querySelector('svg'),n=ADM_NAV_SF[b.dataset.o];if(!s||!n)return;
    var t=document.createElement('span');t.innerHTML=admIco(n);var x=t.firstElementChild;
    if(x&&x.classList.contains('jd-sf')){s.replaceWith(x);b.dataset.sf='1'}
  });
}
/* L'en-tête d'une plaque : la tuile grise au symbole blanc, le titre, son aide, ce qui va à droite. */
function admBoxH(ic,titre,droite,aide){return '<div class="adm-box-h"><h3><span class="adm-tu">'+admIco(ic)+'</span>'+titre+(aide?admAideHTML(aide):'')+'</h3>'+(droite||'')+'</div>'}

/* Ce qui demande une action, calculé une fois et partagé par la vue d'ensemble et les pastilles. */
function admATraiter(){
  if(!adm.d||!adminListe)return [];
  var M=admMembres(), P=adm.d.presence, j14=admIlYa(14), L=[];
  var rep=(adm.d.reports||[]).length;
  if(rep)L.push({k:'sig',grav:'r',n:rep,t:rep>1?'signalements à traiter':'signalement à traiter',s:'Posts signalés dans la Communauté',go:"cpfAdmOnglet('com')",b:'Modérer'});
  var promos=0,vieilles=0;
  try{var F=cpfFirmes(true),auj=cpfAujourdhui();
    vieilles=F.filter(function(f){return !f.majLe||admJoursDepuis(f.majLe)>30}).length;
    F.forEach(function(f){var vu=false;(f.evals||[]).forEach(function(p){(p.tailles||[]).forEach(function(l){if(!vu&&cpfPromoActive(l)&&l.fin){var n=Math.round((Date.parse(cpfFinDate(l.fin))-Date.parse(auj))/864e5);if(n<=7){promos++;vu=true}}})})});
  }catch(_){}
  if(promos)L.push({k:'promo',grav:'o',n:promos,t:promos>1?'promos finissent sous 7 jours':'promo finit sous 7 jours',s:'Code et prix à mettre à jour dans le comparateur',go:"cpfAdmOnglet('firmes')",b:'Voir'});
  // (un membre qui s'entraîne sur un compte démo a commencé : il n'est pas « sans compte », et il peut « ne plus revenir »)
  var aDes=function(u){var R=adminResumeCompte(u.data);return R.n||R.demo};
  var neufs=M.filter(function(u){var p=P[u.uid];return p&&p.creeLe>j14&&!aDes(u)}).length;
  if(neufs)L.push({k:'neuf',grav:'o',n:neufs,t:neufs>1?'nouveaux inscrits sans compte':'nouvel inscrit sans compte',s:'Inscrits depuis moins de 14 jours, aucun compte suivi',go:"admVoirFiltre('sans')",b:'Relancer'});
  var dodo=M.filter(function(u){return aDes(u)&&P[u.uid]&&!admActif(u.uid,14)}).length;
  if(dodo)L.push({k:'dodo',grav:'b',n:dodo,t:dodo>1?'membres ne reviennent plus':'membre ne revient plus',s:'Des comptes suivis, mais pas de visite depuis 14 jours',go:"admVoirFiltre('inactifs')",b:'Voir'});
  // Un document qui approche la limite de Firestore (1 Mo) : au-delà, plus rien ne s'enregistre pour ce membre.
  var gros=M.map(function(u){return admLecture(u).taille}).filter(function(t){return t>=ADM_LIM*.7});
  if(gros.length)L.push({k:'donnees',grav:gros.some(function(t){return t>=ADM_LIM*.9})?'r':'o',n:gros.length,t:gros.length>1?'documents approchent 1 Mo':'document approche 1 Mo',s:'Firestore refuse un document de plus de 1 Mo : les carnets de trades pèsent le plus',go:"cpfAdmOnglet('usage');admAllerA('adm-sante')",b:'Voir'});
  if(vieilles)L.push({k:'fiche',grav:'b',n:vieilles,t:vieilles>1?'fiches à revérifier':'fiche à revérifier',s:'Fiches du comparateur non mises à jour depuis 30 jours',go:"cpfAdmOnglet('firmes')",b:'Revoir'});
  var sans=typeof adminSansEmail==='function'?adminSansEmail().length:0;
  if(sans)L.push({k:'vide',grav:'b',n:sans,t:sans>1?'comptes sans e-mail':'compte sans e-mail',s:'Anciens documents à nettoyer',go:"admVoirFiltre('tous')",b:'Nettoyer'});
  var R=(adm.d.refus||[]);
  if(R.length)L.push({k:'cle',grav:'r',n:R.length,t:'règles Firestore manquantes',s:'Lecture refusée : '+R.join(', '),go:'cpfCopierTexte(ADM_REGLES)',b:'Copier les règles'});
  return L;
}
/* Les pastilles des onglets. */
function admNbMaj(){
  var A=admATraiter(), par={pilotage:A.length,com:(adm.d&&adm.d.reports||[]).length,comptes:0,firmes:0,usage:0};
  A.forEach(function(x){if(x.k==='neuf'||x.k==='dodo'||x.k==='vide')par.comptes+=x.n;if(x.k==='promo'||x.k==='fiche')par.firmes+=x.n;if(x.k==='donnees')par.usage+=x.n});
  document.querySelectorAll('.adm-nav button').forEach(function(b){
    var i=b.querySelector('.adm-nb');if(!i)return;var n=par[b.dataset.o]||0;
    i.textContent=n>99?'99+':n||'';i.hidden=!n;i.classList.toggle('r',b.dataset.o==='com'&&n>0||b.dataset.o==='pilotage'&&A.some(function(x){return x.grav==='r'})||b.dataset.o==='usage'&&A.some(function(x){return x.k==='donnees'&&x.grav==='r'}));
  });
}

/* La période choisie et la précédente, pour les écarts. */
function admPer(){return adm.per||30}
function admEntre(iso,a,b){iso=admJ(iso);return !!iso&&iso>a&&iso<=b}
/* L'écart avec la période d'avant : en %, ou en nombre quand il n'y avait rien avant (un % n'aurait pas de sens). */
function admEcart(v,av,fmt){
  if(!av&&!v)return '<span class="adm-ec">=</span>';
  if(!av)return '<span class="adm-ec up" data-tip="Rien sur la période d’avant">▲ +'+(fmt?fmt(v):admNum(v))+'</span>';
  var p=Math.round((v-av)/Math.abs(av)*100);
  return '<span class="adm-ec '+(p>0?'up':p<0?'dn':'')+'" data-tip="'+esc('Période d’avant : '+(fmt?fmt(av):admNum(av)))+'">'+(p>0?'▲ +':p<0?'▼ ':'')+p+' %</span>';
}
function admSeries(n,fn){
  // n jours découpés en 14 tranches au plus
  var t=Math.min(n,14), pas=n/t, r=[];
  for(var i=t-1;i>=0;i--){var a=admIlYa(Math.round((i+1)*pas)),b=admIlYa(Math.round(i*pas));r.push(fn(a,b))}
  return r;
}

/* ─── 1. VUE D'ENSEMBLE ─── */
function admPilotage(){
  var M=admMembres(), P=adm.d.presence, n=admPer(), auj=admJour(), hier=admIlYa(1), d0=admIlYa(n), d1=admIlYa(2*n);
  var R=M.map(function(u){return adminResumeCompte(u.data)}), LS=M.map(admLecture);
  // Les dates de tout ce qui se passe, une fois
  var insc=[],pays=[],cpts=[],sea=[],obs=[],posts=(adm.d.posts||[]).map(function(p){return {d:admJourDe(p.cree),p:p}});
  M.forEach(function(u,i){var p=P[u.uid],d=u.data||{};
    if(p&&p.creeLe)insc.push({d:admJ(p.creeLe),u:u});
    if(d.onboarded&&d.onboardedAt)obs.push({d:admDateDe(d.onboardedAt),u:u});
    // les comptes ouverts : les comptes réels (un compte démo n'est pas un compte de prop firm ouvert)
    Object.keys(d.accounts||{}).forEach(function(k){var a=d.accounts[k]||{};if(a.createdAt&&!admDemo(a))cpts.push({d:admJ(a.createdAt),u:u,a:a,nom:k})});
    ((d.accounting||{}).payouts||[]).forEach(function(x){if(x&&x.date)pays.push({d:admJ(x.date),v:Number(x.amount)||0,f:x.propfirm||'',u:u})});
    LS[i].jours.forEach(function(j){sea.push({d:j,u:u})});
  });
  var dans=function(L,a,b){return L.filter(function(x){return admEntre(x.d,a,b)})};
  var compte=function(L,a,b){return dans(L,a,b).length};
  var somme=function(L,a,b){return dans(L,a,b).reduce(function(s,x){return s+x.v},0)};
  var uniques=function(L){var o={};L.forEach(function(x){o[x.u.uid]=1});return Object.keys(o).length};
  var actifsEntre=function(a,b){return M.filter(function(u){var p=P[u.uid];return p&&p.jours&&Object.keys(p.jours).some(function(j){return j>a&&j<=b})}).length};
  var per=[[7,'7 jours'],[30,'30 jours'],[90,'90 jours']];
  var tete='<div class="adm-ctrl"><div class="adm-seg" role="radiogroup" aria-label="Période">'+per.map(function(x){return '<button type="button" role="radio" aria-checked="'+(n===x[0])+'" class="'+(n===x[0]?'on':'')+'" onclick="adm.per='+x[0]+';admRender()">'+x[1]+'</button>'}).join('')+'</div></div>';
  // Les chiffres de la période et de la précédente
  var iN=compte(insc,d0,auj), iA=compte(insc,d1,d0), aN=actifsEntre(d0,auj), aA=actifsEntre(d1,d0);
  var sN=compte(sea,d0,auj), sA=compte(sea,d1,d0), tN=uniques(dans(sea,d0,auj));
  var pN=somme(pays,d0,auj), pA=somme(pays,d1,d0), nP=compte(pays,d0,auj);
  var P0=typeof profilDonnees==='function'?profilDonnees():{}, h=+new Date().toLocaleString('en-GB',{hour:'2-digit',hour12:false,timeZone:'Europe/Paris'});
  var hero=admHero({cle:'pilotage',mot:'Pilotage',titre:(h<18&&h>=5?'Bonjour':'Bonsoir')+(P0.prenom||P0.pseudo?', '+esc(P0.prenom||P0.pseudo):''),
    sous:'<span id="adm-horloge">'+admHorloge()+'</span> · '+admPl(M.length,'membre')+' · chaque écart compare aux '+n+' jours d’avant',droite:tete,
    chiffres:[
      {l:'Membres',ic:'membres',v:M.length,ec:admEcart(iN,iA),sub:'+'+admNum(iN)+' inscrits sur '+n+' j',spark:admSeries(n,function(a,b){return compte(insc,a,b)}),
        tip:'Tous les comptes Minotor. L’écart compare les inscriptions de la période à celles de la période d’avant.'},
      {l:'Actifs',ic:'actifs',v:aN,ec:admEcart(aN,aA),sub:(M.length?admPct(aN,M.length):0)+' % des membres',spark:admSeries(n,function(a,b){return actifsEntre(a,b)}),
        tip:'Les membres venus au moins un jour sur la période (une visite par jour est enregistrée).'},
      {l:'Séances saisies',ic:'seance',v:sN,ec:admEcart(sN,sA),sub:'par '+admPl(tN,'membre'),spark:admSeries(n,function(a,b){return compte(sea,a,b)}),
        tip:'Les jours de trading que les membres ont enregistrés sur la période (une séance saisie ou importée ; des comptes linkés le même jour comptent une fois).'},
      {l:'Payouts déclarés',ic:'dollar',v:Math.round(pN),f:'$',t:pN>0?'pos':'',ec:admEcart(pN,pA,admArgent),sub:admPl(nP,'payout'),spark:admSeries(n,function(a,b){return somme(pays,a,b)}),st:'pos',
        tip:'Ce que les membres ont inscrit comme reçu de leurs prop firms, daté de la période.'}
    ]});

  // ── Aujourd'hui ──
  var venus=function(j){return M.filter(function(u){var p=P[u.uid];return p&&p.jours&&p.jours[j]}).length};
  var le=function(L,j){return L.filter(function(x){return x.d===j})};
  var E=admEvts(2), sess=function(j){var e=E.jours[j];return e?e.s:0};
  var dern=M.map(function(u){var p=P[u.uid];return p&&p.vuLe===auj&&p.vuTs?{u:u,t:p.vuTs}:null}).filter(Boolean).sort(function(a,b){return b.t-a.t})[0];
  var payJ=function(j){var L=le(pays,j);return {n:L.length,v:L.reduce(function(s,x){return s+x.v},0)}}, pj=payJ(auj), ph=payJ(hier);
  var eqJ=function(j){return M.filter(function(u){var r=((u.data||{}).rituals||{})[j];return r&&r.posee}).length};
  var aj=[
    {ic:'actifs',l:'Membres venus',v:admNum(venus(auj)),h:venus(hier),tip:'Les membres qui ont ouvert Minotor aujourd’hui (heure de Paris).'},
    {ic:'oeil',l:'Ouvertures de Minotor',v:admNum(sess(auj)),h:sess(hier),tip:'Chaque chargement de la page par un membre, sans nom (le compteur a démarré le 15 octobre 2026).'},
    {ic:'neuf',l:'Inscriptions',v:admNum(le(insc,auj).length),h:le(insc,hier).length},
    {ic:'seance',l:'Séances saisies',v:admNum(le(sea,auj).length),h:le(sea,hier).length,tip:'Les séances datées d’aujourd’hui (une par membre et par jour).'},
    {ic:'compte',l:'Comptes ouverts',v:admNum(le(cpts,auj).length),h:le(cpts,hier).length},
    {ic:'dollar',l:'Payouts déclarés',v:pj.n?'<em class="pos">'+admArgent(pj.v)+'</em>':'0',h:ph.n?admArgent(ph.v):'0',sub:pj.n?admPl(pj.n,'payout'):''},
    {ic:'bulle',l:'Posts publiés',v:admNum(le(posts,auj).length),h:le(posts,hier).length},
    {sf:'function',l:'Équations posées',v:admNum(eqJ(auj)),h:eqJ(hier),tip:'Les membres qui ont posé leur équation du risque (Ma stratégie) pour ce jour-là.'}
  ];
  var aujourdhui='<section class="adm-box adm-auj">'+admBoxH('soleil','Depuis minuit','<span>heure de Paris · comparé à hier</span>')
    +'<div class="adm-aj-l">'+aj.map(function(x){return '<div class="adm-aj"'+(x.tip?' data-tip="'+esc(x.tip)+'"':'')+'><span class="adm-ki">'+(x.sf?admSym(x.sf):admIco(x.ic))+'</span><span class="adm-aj-t"><small>'+x.l+'</small><b>'+x.v+'</b></span><span class="adm-aj-h">hier<br><b>'+(typeof x.h==='number'?admNum(x.h):x.h)+'</b></span></div>'}).join('')+'</div>'
    +(dern?'<button type="button" class="adm-aj-pied" onclick="admVoirMembre(\''+cpfJs(dern.u.uid)+'\')">'+adminAvatar(adminIdentite(dern.u))+'<span>Dernier arrivé : <b>'+admNomCourt(dern.u)+'</b>, à '+admHeure(dern.t)+'</span><svg class="adm2-chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4l4 4-4 4"/></svg></button>'
      :'<p class="adm-aj-vide">Personne n’est encore venu aujourd’hui.</p>')
  +'</section>';
  // ── À traiter ──
  var A=admATraiter();
  var traiter='<section class="adm-box adm-todo">'+admBoxH('drap','À traiter','<span>'+(A.length?A.length+' point'+(A.length>1?'s':''):'tout est à jour')+'</span>')
    +(A.length?'<div class="adm-todo-l">'+A.map(function(x){return '<div class="adm-td '+x.grav+'"><span class="adm-td-i">'+admIco(x.k)+'</span><div><b><em>'+x.n+'</em> '+esc(x.t)+'</b><small>'+esc(x.s)+'</small></div><button type="button" class="adm-b" onclick="'+x.go+'">'+esc(x.b)+'</button></div>'}).join('')+'</div>'
      :'<div class="adm-todo-ok"><span>'+admIco('ok')+'</span><div><b>Rien à traiter</b><small>Pas de signalement, de promo qui se termine, de membre à relancer ni de document trop lourd.</small></div></div>')
  +'</section>';

  // ── Le parcours : chaque étape suppose les précédentes ; l'étape où l'on perd le plus de monde est signalée ──
  var cum=ADM_ETAPES.map(function(){return 0}), ind=ADM_ETAPES.map(function(){return 0});
  M.forEach(function(u,i){var k=admEtape(u);for(var j=0;j<=k;j++)cum[j]++;ADM_ETAPES.forEach(function(e,j){if(e.ok(u,LS[i]))ind[j]++})});
  var pertes=cum.map(function(c,i){return i?cum[i-1]-c:0}), pire=0;pertes.forEach(function(p,i){if(p>pertes[pire])pire=i});
  var pipeline='<section class="adm-box adm-pipe-b">'+admBoxH('parcours','Jusqu’où vont les membres','<span>un clic : ceux qui s’y arrêtent</span>',
      'Chaque étape suppose les précédentes : un membre compte jusqu’au premier pas qui lui manque. « Au total » compte aussi ceux qui ont sauté une étape.')
    +'<div class="adm-pipe">'+ADM_ETAPES.map(function(e,i){
      var pc=admPct(cum[i],M.length)||0, fuite=i&&i===pire&&pertes[i]>0;
      var sous=!i?e.s:(pertes[i]?'<em'+(fuite?' class="fuite"':'')+'>'+admPl(pertes[i],'membre')+' arrêté'+(pertes[i]>1?'s':'')+' avant</em>':'personne ne s’arrête avant')+(ind[i]>cum[i]?' · '+admNum(ind[i])+' au total':'');
      return '<button type="button" class="adm-pipe-r'+(pc?'':' zero')+(fuite?' fuite':'')+'" onclick="admVoirEtape('+i+')" aria-label="'+esc(e.t+' : '+cum[i]+' membres'+(i&&pertes[i]?', '+pertes[i]+' arrêtés avant — voir ces membres':''))+'">'
        +'<span class="adm-pipe-n">'+(i+1)+'</span><span class="adm-pipe-t"><b>'+e.t+'</b><small>'+sous+'</small></span>'
        +'<span class="adm-pipe-g">'+(typeof apProg==='function'?apProg(pc/100,{t:'neu',h:6,lib:pc+' % des inscrits'}):'')+'</span>'
        +'<span class="adm-pipe-v"><b>'+admNum(cum[i])+'</b><small>'+pc+' %</small></span>'
        +'<svg class="adm2-chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4l4 4-4 4"/></svg></button>'}).join('')+'</div>'
    +(pertes[pire]>0?'<p class="adm-box-p">C’est avant « '+ADM_ETAPES[pire].t.toLowerCase()+' » que tu perds le plus de membres : '+admPl(pertes[pire],'membre')+'.</p>':'')
  +'</section>';
  var retention=admRetentionHTML();

  // ── L'activité ──
  var mois=admListeMois(12), sem=admListeSemaines(12), jours=admListeJours(30);
  var actJour={};Object.keys(P).forEach(function(uid){Object.keys(P[uid].jours||{}).forEach(function(j){actJour[j]=(actJour[j]||0)+1})});
  var pJ=jours.map(function(j,i){return {lab:admDateCourte(j),court:i%5===0?String(+j.slice(8)):'',v:actJour[j]||0,fort:i===jours.length-1}});
  var dau=admArr(pJ.reduce(function(s,p){return s+p.v},0)/pJ.length,1), wau=actifsEntre(admIlYa(7),auj), mau=actifsEntre(admIlYa(30),auj);
  var jm=mau?pJ.reduce(function(s,p){return s+p.v},0)/mau:0;
  var activite='<section class="adm-box adm-neon">'+admBoxH('actifs','Les membres venus chaque jour','<span>30 derniers jours</span><b class="adm-neon-v">'+admNum(pJ[pJ.length-1].v)+'<small> aujourd’hui</small></b>')
    +'<div class="adm-act-k">'
      +'<span data-tip="La moyenne des membres venus par jour sur 30 jours"><b>'+admVirg(dau,1)+'</b> par jour en moyenne</span>'
      +'<span data-tip="Les membres venus au moins une fois ces 7 derniers jours"><b>'+admNum(wau)+'</b> cette semaine</span>'
      +'<span data-tip="Les membres venus au moins une fois ces 30 derniers jours"><b>'+admNum(mau)+'</b> sur 30 jours</span>'
      +'<span data-tip="Combien de jours, sur 30, un membre actif ouvre Minotor en moyenne"><b>'+admVirg(jm,1)+' j</b> sur 30 par membre actif</span>'
    +'</div>'+admAire(pJ,{unite:'membres',W:1100,H:200,cls:'lg'})+admAire(pJ.map(function(p,i){return Object.assign({},p,{court:i%10===0||i===pJ.length-1?String(+jours[i].slice(8)):''})}),{unite:'membres',W:420,H:220,cls:'ct'})+'</section>';
  var inscSem={},seaSem={},seaSemU={};insc.forEach(function(x){var s=admSemaine(x.d);inscSem[s]=(inscSem[s]||0)+1});
  sea.forEach(function(x){var s=admSemaine(x.d);seaSem[s]=(seaSem[s]||0)+1;(seaSemU[s]=seaSemU[s]||{})[x.u.uid]=1});
  var pmP={},pmC={},pmD={};pays.forEach(function(x){var m=admMois(x.d);pmP[m]=(pmP[m]||0)+x.v});cpts.forEach(function(x){var m=admMois(x.d);pmC[m]=(pmC[m]||0)+1});
  M.forEach(function(u){((u.data.accounting||{}).expenses||[]).forEach(function(e){if(!e)return;var m=admMois(e.date);pmD[m]=(pmD[m]||0)+(Number(e.price)||0)})});
  var cs=function(s,i){return i%3===0?admDateCourte(s).replace(/ \d+$/,''):''};
  var pS=sem.map(function(s,i){return {lab:'Semaine du '+admDateCourte(s),court:cs(s,i),v:inscSem[s]||0,fort:i===sem.length-1}});
  var pSe=sem.map(function(s,i){var u=Object.keys(seaSemU[s]||{}).length;return {lab:'Semaine du '+admDateCourte(s),court:cs(s,i),v:seaSem[s]||0,fort:i===sem.length-1,
    tip:'Semaine du '+admDateCourte(s)+' : '+admPl(seaSem[s]||0,'séance')+(u?' par '+admPl(u,'membre'):'')}});
  var mc=function(m,i){return i%3===0||i===mois.length-1?admNomMois(m):''};
  var pC=mois.map(function(m,i){return {lab:admNomMois(m)+' '+m.slice(0,4),court:mc(m,i),v:pmC[m]||0,fort:i===mois.length-1}});
  var petits='<div class="adm-graphs adm-petits adm-p3">'
    +admCarteGraph('Inscriptions par semaine',admNum(pS.reduce(function(x,p){return x+p.v},0)),'sur 12 semaines',admBarres(pS,{W:340,H:170,titre:'Inscriptions par semaine',unite:'inscrits'}),admTableau(pS))
    +admCarteGraph('Séances saisies par semaine',admNum(pSe[pSe.length-1].v),'cette semaine',admBarres(pSe,{W:340,H:170,titre:'Séances saisies par semaine',unite:'séances'}),admTableau(pSe),'','Une séance = un jour de trading enregistré par un membre.')
    +admCarteGraph('Comptes ouverts par mois',admNum(pC[pC.length-1].v),'ce mois-ci',admBarres(pC,{W:340,H:170,titre:'Comptes ouverts par mois',unite:'comptes'}),admTableau(pC))
  +'</div>';

  // ── L'argent des membres ──
  var pDv=mois.map(function(m,i){return {lab:admNomMois(m)+' '+m.slice(0,4),court:mc(m,i),a:Math.round(pmP[m]||0),b:Math.round(pmD[m]||0)}});
  var tP=pDv.reduce(function(s,p){return s+p.a},0), tD=pDv.reduce(function(s,p){return s+p.b},0), tN=tP-tD;
  var netAll=R.reduce(function(x,r){return x+r.net},0), gagnants=R.filter(function(r){return r.net>0}).length, perdants=R.filter(function(r){return r.net<0}).length;
  var argent='<section class="adm-box adm-argent">'+admBoxH('argent','Payouts et achats, mois par mois','<span>12 derniers mois</span>','Les payouts reçus et les achats de comptes (comptes, resets, activations) que les membres ont inscrits dans leur comptabilité.')
    +'<div class="adm-arg-k">'
      +'<div><small>Payouts reçus</small><b class="pos">'+admArgent(tP)+'</b><em>12 mois</em></div>'
      +'<div><small>Achats de comptes</small><b class="'+(tD?'neg':'')+'">'+admArgent(tD)+'</b><em>12 mois</em></div>'
      +'<div><small>Net sur 12 mois</small><b class="'+(tN>0?'pos':tN<0?'neg':'')+'">'+(tN<0?'−':'')+admArgent(Math.abs(tN))+'</b><em>payouts − achats</em></div>'
      +'<div><small>Net depuis le début</small><b class="'+(netAll>0?'pos':netAll<0?'neg':'')+'">'+(netAll<0?'−':'')+admArgent(Math.abs(netAll))+'</b><em>'+admPl(gagnants,'membre')+' gagnant'+(gagnants>1?'s':'')+' · '+admNum(perdants)+' perdant'+(perdants>1?'s':'')+'</em></div>'
    +'</div>'
    +admDiv(pDv,{W:1100,H:210,titre:'Payouts et achats, mois par mois',cls:'lg'})+admDiv(pDv.map(function(p,i){return Object.assign({},p,{court:i%4===0||i===pDv.length-1?admNomMois(mois[i]):''})}),{W:420,H:240,titre:'Payouts et achats, mois par mois',cls:'ct'})
    +'<div class="adm-lg"><span><i class="pos"></i>Payouts reçus</span><span><i class="neg"></i>Achats de comptes</span></div>'
  +'</section>';

  // ── Ce qui se passe ──
  var ev=[];
  insc.forEach(function(x){ev.push({d:x.d,u:x.u,ic:'neuf',t:'s’est inscrit'})});
  obs.forEach(function(x){ev.push({d:x.d,u:x.u,ic:'ok',t:'a terminé l’onboarding'})});
  cpts.forEach(function(x){ev.push({d:x.d,u:x.u,ic:'compte',t:'a ouvert '+(typeof nomCompte==='function'?nomCompte(x.a):x.nom)})});
  M.forEach(function(u){Object.keys(u.data.accounts||{}).forEach(function(k){var a=u.data.accounts[k]||{};if(admDemo(a))return;
    if(a.passedAt)ev.push({d:admJ(a.passedAt),u:u,ic:'coupe',t:'a validé '+(typeof nomCompte==='function'?nomCompte(a):k),c:'ok'});
    if(a.blownAt)ev.push({d:admJ(a.blownAt),u:u,ic:'feu',t:'a cramé '+(typeof nomCompte==='function'?nomCompte(a):k),c:'ko'})})});
  pays.forEach(function(x){ev.push({d:x.d,u:x.u,ic:'dollar',t:'a déclaré un payout de '+admArgent(x.v)+(x.f?' ('+x.f+')':''),c:'pay'})});
  posts.forEach(function(x){var u=M.find(function(m){return m.uid===x.p.uid});if(u)ev.push({d:x.d,u:u,ic:'bulle',t:'a publié « '+String(x.p.texte||'').slice(0,60)+(String(x.p.texte||'').length>60?'…':'')+' »'})});
  ev=ev.filter(function(e){return e.d&&e.d<=auj}).sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:0}).slice(0,18);
  var fil='<section class="adm-box adm-fil">'+admBoxH('bulle','Les derniers événements','<span>inscriptions, comptes, validations, payouts, posts</span>')
    +(ev.length?'<div class="adm-fil-l deux">'+ev.map(function(e){var I=adminIdentite(e.u);return '<button type="button" class="adm-ev" onclick="admVoirMembre(\''+cpfJs(e.u.uid)+'\')"><span class="adm-ev-i '+(e.c||'')+'">'+admIco(e.ic)+'</span>'+adminAvatar(I)+'<span class="adm-ev-t" data-tip="'+esc(I.nom.split('@')[0]+' '+e.t)+'"><b>'+esc(I.nom.split('@')[0])+'</b> '+esc(e.t)+'</span><small>'+admRelatif(e.d)+'</small></button>'}).join('')+'</div>'
      :'<p class="cpf-adm-n">Rien encore.</p>')
  +'</section>';

  // ── Les classements ──
  var topPay=M.map(function(u,i){return {u:u,r:R[i]}}).filter(function(x){return x.r.totPay>0}).sort(function(a,b){return b.r.totPay-a.r.totPay}).slice(0,5);
  var topAct=M.map(function(u){return {u:u,n:admNbJours(u.uid,30)}}).filter(function(x){return x.n}).sort(function(a,b){return b.n-a.n}).slice(0,5);
  var j30=admIlYa(30), topSea=M.map(function(u,i){return {u:u,n:LS[i].jours.filter(function(j){return j>j30}).length}}).filter(function(x){return x.n}).sort(function(a,b){return b.n-a.n}).slice(0,5);
  var topF=admStatsFirmes().sort(function(a,b){return b.comptes-a.comptes}).slice(0,5);
  var rang=function(L,f,vide){return L.length?'<ol class="adm-rang">'+L.map(function(x,i){return '<li><em>'+(i+1)+'</em>'+f(x)+'</li>'}).join('')+'</ol>':'<p class="cpf-adm-n">'+(vide||'Rien encore.')+'</p>'};
  var tops='<div class="adm-2col adm-tops">'
    +'<section class="adm-box">'+admBoxH('dollar','Meilleurs payouts','<span>depuis le début</span>')+rang(topPay,function(x){return admMembreLien(x.u,admArgent(x.r.totPay)+' · '+admPl(x.r.payouts,'payout'))},'Pas encore de payout déclaré.')+'</section>'
    +'<section class="adm-box">'+admBoxH('seance','Ceux qui saisissent le plus','<span>séances, 30 jours</span>')+rang(topSea,function(x){return admMembreLien(x.u,admPl(x.n,'séance')+' sur 30 jours')},'Pas encore de séance ces 30 derniers jours.')+'</section>'
    +'<section class="adm-box">'+admBoxH('feu','Les plus présents','<span>visites, 30 jours</span>')+rang(topAct,function(x){return admMembreLien(x.u,x.n+' jour'+(x.n>1?'s':'')+' de visite sur 30')})+'</section>'
    +'<section class="adm-box">'+admBoxH('firme','Les firmes les plus suivies','<span>comptes des membres</span>')+rang(topF,function(s){return '<button type="button" class="adm-ml" onclick="adm.pfOuv=\''+cpfJs(s.id)+'\';cpfAdmOnglet(\'pf\')">'+admLogoFirme(s)+'<span><b>'+esc(s.nom)+'</b><small>'+admPl(s.comptes,'compte')+(s.reussite==null?'':' · '+s.reussite+' % réussis')+'</small></span></button>'})+'</section>'
  +'</div>';
  setTimeout(admHorlogeLancer,0);
  return admBarreHaut()+admAvert()+hero
    +admGroupe('Aujourd’hui','Ce qui s’est passé depuis minuit, et ce qui demande ton attention.')
    +'<div class="adm-sc adm-sc-1">'+aujourdhui+traiter+'</div>'
    +admGroupe('La croissance','Jusqu’où vont les membres une fois inscrits, et s’ils reviennent.')
    +'<div class="adm-sc adm-sc-1">'+pipeline+retention+'</div>'
    +admGroupe('L’activité','Ce que les membres font de Minotor, jour après jour.')
    +activite+petits
    +admGroupe('L’argent des membres','Ce qu’ils déclarent recevoir de leurs prop firms et dépenser en comptes.')
    +argent
    +admGroupe('Ce qui se passe','Du plus récent au plus ancien ; un clic ouvre le dossier du membre.')
    +fil
    +admGroupe('Les classements','Les membres et les firmes qui se distinguent.')
    +tops;
}
/* Reviennent-ils ? Les chiffres de la fidélité et le tableau des semaines d'inscription : pour chaque semaine, la part de ses
   inscrits venus la semaine même (S0), la suivante (S1)… — en gris plein, d'autant plus clair que la part est grande. */
function admRetentionHTML(){
  var M=admMembres(), P=adm.d.presence, auj=admJour(), deb=admDebutSuivi();
  var avec=M.filter(function(u){var p=P[u.uid];return p&&p.creeLe&&p.jours}).map(function(u){var p=P[u.uid];return {u:u,c:admJ(p.creeLe),J:Object.keys(p.jours||{}).sort()}});
  var suivis=avec.filter(function(x){return !deb||x.c>=deb});
  // revenus dans la semaine : un jour de visite après celui de l'inscription, dans les 7 jours
  var b7=suivis.filter(function(x){return x.c<=admIlYa(7)}), r7=b7.filter(function(x){var f=admPlusJours(x.c,7);return x.J.some(function(j){return j>x.c&&j<=f})}).length;
  var b30=avec.filter(function(x){return x.c<=admIlYa(30)}), j30=admIlYa(30), r30=b30.filter(function(x){return x.J.some(function(j){return j>j30})}).length;
  var act=M.filter(function(u){return admActif(u.uid,30)}), jm=act.length?act.reduce(function(s,u){return s+admNbJours(u.uid,30)},0)/act.length:0;
  var k='<div class="adm-ret-k">'
    +'<div data-tip="Parmi les membres inscrits depuis le début du suivi, il y a au moins 7 jours : ceux revenus un autre jour dans la semaine qui a suivi leur inscription."><small>Reviennent dans la semaine</small><b>'+(b7.length?admPct(r7,b7.length)+' %':'—')+'</b><em>'+(b7.length?admNum(r7)+' sur '+admNum(b7.length):'pas encore assez de recul')+'</em></div>'
    +'<div data-tip="Parmi les membres inscrits il y a plus de 30 jours : ceux venus au moins une fois ces 30 derniers jours."><small>Encore là après un mois</small><b>'+(b30.length?admPct(r30,b30.length)+' %':'—')+'</b><em>'+(b30.length?admNum(r30)+' sur '+admNum(b30.length):'pas encore assez de recul')+'</em></div>'
    +'<div data-tip="Parmi les membres venus ces 30 derniers jours : combien de jours, en moyenne, ils ont ouvert Minotor."><small>Un membre actif vient</small><b>'+admVirg(jm,1)+' j</b><em>sur 30</em></div>'
  +'</div>';
  var sem=admListeSemaines(8), col=function(p){var a=[44,44,46],b=[124,124,128];return 'rgb('+a.map(function(x,i){return Math.round(x+(b[i]-x)*p)}).join(',')+')'};
  var lignes=sem.map(function(s){
    var mem=suivis.filter(function(x){return admSemaine(x.c)===s}), cases='';
    for(var i=0;i<8;i++){var sk=admPlusJours(s,7*i);
      if(sk>auj||!mem.length){cases+='<span class="c f"></span>';continue}
      var fin=admPlusJours(sk,6), nb=mem.filter(function(x){return x.J.some(function(j){return j>=sk&&j<=fin})}).length, p=nb/mem.length;
      cases+='<span class="c" style="background:'+col(p)+'" data-tip="'+esc('Inscrits la semaine du '+admDateCourte(s)+' : '+nb+' sur '+mem.length+' venus '+(i?'la semaine '+i+' après':'la semaine même'))+'">'+Math.round(p*100)+'</span>'}
    return '<span class="l">'+admJourMois(s)+'</span><span class="n">'+mem.length+'</span>'+cases;
  }).join('');
  var vide=!sem.some(function(s){return suivis.some(function(x){return admSemaine(x.c)===s})});
  return '<section class="adm-box adm-ret">'+admBoxH('ret','Reviennent-ils ?','<span>par semaine d’inscription</span>','S0 = la semaine de l’inscription, S1 = la suivante… Chaque case : la part des inscrits de cette semaine venus pendant la semaine dite.')
    +k
    +(vide?'<p class="cpf-adm-n">Le tableau se remplit avec les inscriptions des prochaines semaines.</p>'
      :'<div class="adm-coh" role="table" aria-label="Retour des membres par semaine d’inscription"><span class="h">Semaine</span><span class="h">Inscrits</span>'+[0,1,2,3,4,5,6,7].map(function(i){return '<span class="h">S'+i+'</span>'}).join('')+lignes+'</div>')
    +(deb?'<p class="adm-box-p">Les visites sont suivies depuis le '+admDateLongue(deb)+'.</p>':'')
  +'</section>';
}
/* La petite courbe d'un chiffre du pupitre : la courbe façon Bourse d'Apple — un trait plein, la ligne de zéro en filet, ni aire
   ni lueur. t : 'neu' (un nombre, gris), 'pos' (un gain, vert), 'neg' (une perte, rouge). */
var ADM_UID=0;
function admSpark(v,t){
  if(!v||v.length<2)return '<span class="adm-sp-vide"></span>';
  var mx=Math.max.apply(null,v.concat([0])),mn=Math.min.apply(null,v.concat([0])),e=mx-mn||1,W=200,H=40;
  var Y=function(x){return (H-2-(x-mn)/e*(H-6)).toFixed(1)};
  return '<svg class="adm-sp ap-t-'+(t||'neu')+'" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true" focusable="false">'
    +'<line class="z" x1="0" x2="'+W+'" y1="'+Y(0)+'" y2="'+Y(0)+'" vector-effect="non-scaling-stroke"/>'
    +'<polyline points="'+v.map(function(x,i){return (i/(v.length-1)*W).toFixed(1)+','+Y(x)}).join(' ')+'" vector-effect="non-scaling-stroke"/></svg>';
}
/* L'activité, jour par jour : un trait plein gris (un nombre de membres n'est ni un gain ni une perte), le quadrillage en filets,
   une bulle par jour ; ni aire, ni lueur, ni onde. */
function admAire(pts,opt){
  opt=opt||{};
  var W=opt.W||760,H=opt.H||220,pg=30,pb=24,ph=14,n=pts.length,mx=admRond(Math.max.apply(null,pts.map(function(p){return p.v}).concat([1])));
  var X=function(i){return pg+i*(W-pg-8)/(n-1)}, Y=function(v){return H-pb-(v/mx)*(H-pb-ph)};
  var l='M'+pts.map(function(p,i){return X(i).toFixed(1)+' '+Y(p.v).toFixed(1)}).join(' L');
  var grille=[0,.5,1].map(function(t){var y=Y(mx*t);return '<line x1="'+pg+'" x2="'+W+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'" class="g"/><text x="'+(pg-6)+'" y="'+(y+4).toFixed(1)+'" class="ax" text-anchor="end">'+Math.round(mx*t)+'</text>'}).join('');
  var zones=pts.map(function(p,i){var x=X(i),w=(W-pg-8)/(n-1);return '<g data-tip="'+esc(p.lab+' : '+admNum(p.v)+(opt.unite?' '+opt.unite:''))+'"><rect x="'+(x-w/2).toFixed(1)+'" y="'+ph+'" width="'+w.toFixed(1)+'" height="'+(H-pb-ph)+'" class="hit"/><circle cx="'+x.toFixed(1)+'" cy="'+Y(p.v).toFixed(1)+'" r="3.5" class="pt"/>'+(p.court?'<text x="'+x.toFixed(1)+'" y="'+(H-6)+'" class="ax" text-anchor="middle">'+esc(p.court)+'</text>':'')+'</g>'}).join('');
  var der=pts[n-1];
  return '<svg class="adm-aire'+(opt.cls?' '+opt.cls:'')+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Activité">'
    +grille+'<path d="'+l+'" class="ln" pathLength="1"/>'+zones
    +'<circle cx="'+X(n-1).toFixed(1)+'" cy="'+Y(der.v).toFixed(1)+'" r="4.5" class="dern"/></svg>';
}
/* Les chiffres du bandeau montent de zéro ; l'horloge tourne. */
function admCompter(){
  if(document.documentElement.classList.contains('v2-calme'))return;
  document.querySelectorAll('#view-admin .adm-compte').forEach(function(el){
    var v=Number(el.getAttribute('data-v'))||0,f=el.getAttribute('data-f'),t0=performance.now();if(!v||el.getAttribute('data-fixe'))return;
    var fmt=function(x){return f==='$'?(x<0?'-':'')+'$'+Math.abs(Math.round(x)).toLocaleString('en-US'):f==='%'?Math.round(x)+' %':admNum(Math.round(x))};
    var pas=function(t){var k=Math.min(1,(t-t0)/1300),e=1-Math.pow(1-k,4);el.textContent=fmt(v*e);if(k<1&&el.isConnected)requestAnimationFrame(pas)};
    requestAnimationFrame(pas);
  });
}
function admHorloge(){return new Date().toLocaleString('fr-FR',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'})}
var ADM_H=0;
function admHorlogeLancer(){clearInterval(ADM_H);ADM_H=setInterval(function(){var e=document.getElementById('adm-horloge');if(!e||!e.offsetParent){clearInterval(ADM_H);return}e.textContent=admHorloge()},15000)}


/* ═══ Le pupitre de chaque onglet, au style d'Apple (choix de l'utilisateur, 15 octobre 2026 : « il faut le même design que le
   reste du site ») : le verre sombre du site, le mot géant de la page (le seul), le titre et sa phrase grise, puis quatre
   chiffres séparés par des filets — leur libellé gris et son symbole (et sa bulle : comment il est compté), le chiffre en blanc
   (en vert pour un gain, en rouge pour une perte), l'écart en capsule grise, et une petite courbe pleine, une piste ou un
   anneau d'Activité. Plus de « En direct », de grille en perspective, de faisceau, de lueur, de néon ni de défilé.
   o = {cle, mot, sur, titre, sous, droite, chiffres:[{l, ic, v, f, aff, t ('pos'|'neg'), ec, sub, spark, st, jauge, jt, jl, anneau, al, tip}]} */
var ADM_VU={};
function admHero(o){
  var vis=function(c){
    if(c.spark)return admSpark(c.spark,c.st||c.t||'neu');
    if(c.jauge!=null)return '<span class="adm-jg">'+(typeof apProg==='function'?apProg(Math.max(0,Math.min(100,c.jauge))/100,{t:c.jt||'neu',h:6}):'')+'<small>'+(c.jl||'')+'</small></span>';
    if(c.anneau)return '<span class="adm-hm-an">'+(typeof apAnneau==='function'?apAnneau(c.anneau,{w:40,ep:16,lib:c.al||''}):'')+'<small>'+(c.jl||'')+'</small></span>';
    return '<span class="adm-sp-vide"></span>'};
  var gros=function(c){
    var val=c.aff!=null?c.aff:c.f==='$'?money(c.v).replace(/\.00$/,''):c.f==='%'?(c.v==null?'—':c.v+' %'):admNum(c.v);
    return '<div class="adm-hm'+(c.t?' t-'+c.t:'')+'"><span class="adm-hm-l"'+(c.tip?' data-tip="'+esc(c.tip)+'" tabindex="0"':'')+'>'+(c.ic?'<span class="adm-ki">'+admIco(c.ic)+'</span>':'')+'<span class="adm-hm-x">'+c.l+'</span>'+(c.tip?'<span class="adm-hm-i" aria-hidden="true">'+admSym('info_circle')+'</span>':'')+'</span>'
      +'<b class="adm-compte" data-v="'+(Number(c.v)||0)+'" data-f="'+(c.f||'')+'"'+(c.aff!=null?' data-fixe="1"':'')+'>'+val+'</b>'
      +'<div class="adm-hm-s">'+(c.ec||'')+'<small>'+(c.sub||'')+'</small></div>'+vis(c)+'</div>'};
  var maint=Date.now(), anim=maint-(ADM_VU[o.cle]||0)>4000; ADM_VU[o.cle]=maint;
  if(anim)setTimeout(admCompter,0);
  return '<section class="adm-hero" data-carre data-casse="non">'
    +(o.mot?'<span class="adm-s-mot" aria-hidden="true" style="--n:'+String(o.mot).length+'">'+esc(o.mot)+'</span>':'')
    +'<div class="adm-hero-h"><div class="adm-hero-t">'+(o.sur?'<span class="adm-sur">'+o.sur+'</span>':'')+'<h2>'+o.titre+'</h2><p>'+(o.sous||'')+'</p></div>'
      +(o.droite?'<div class="adm-hero-d">'+o.droite+'</div>':'')+'</div>'
    +'<div class="adm-hms">'+o.chiffres.map(gros).join('')+'</div>'
  +'</section>';
}

/* ─── 2. LE DOSSIER D'UN MEMBRE (fiche de l'onglet Membres) : le même bandeau que les onglets, puis ce qu'on ne voyait pas —
   son parcours, ce qu'il utilise, sa présence et ses séances sur 13 semaines, son profil de trader, son argent mois par mois,
   le poids de son document. ─── */
function admDossier(u,R,I){
  var d=u.data||{}, A=d.accounts||{}, acc=d.accounting||{}, P=admPres(u.uid)||{};
  var pays=(acc.payouts||[]).map(function(x){return {d:admJ(x&&x.date),v:Number(x&&x.amount)||0}});
  var deps=(acc.expenses||[]).map(function(x){return {d:admJ(x&&x.date),v:Number(x&&x.price)||0}});
  var cpts=[];
  Object.keys(A).forEach(function(k){if(A[k]&&A[k].createdAt&&!admDemo(A[k]))cpts.push({d:admJ(A[k].createdAt)})});
  var pm=admParMois(pays,function(x){return x.v}), dm=admParMois(deps,function(x){return x.v});
  var j30=0;if(P.jours)j30=admNbJours(u.uid,30);
  var mail=d.__email||'';
  var droite='<div class="adm2-dos-a">'+adminAvatar(I,true)
    +(mail?'<button type="button" class="adm-b" onclick="cpfCopierTexte(\''+cpfJs(mail)+'\')" aria-label="Copier l’e-mail '+esc(mail)+'">'+admIco('copie')+'Copier l’e-mail</button>':'')
    +(typeof amoActionsHTML==='function'?amoActionsHTML(u):'')
    +'<button type="button" class="adm-b" onclick="adminFermer()">'+admIco('fermer')+'Fermer le dossier</button></div>';
  return admHero({cle:'dos-'+u.uid,mot:'Dossier',sur:'Dossier membre',titre:esc(I.nom),sous:esc(I.sous),droite:droite,
    chiffres:[
      {l:'Comptes',ic:'compte',v:R.n,ec:'<span class="adm-ec">'+R.actifs+' actifs</span>',sub:R.passes+' passés · '+R.crames+' cramés'+(R.demo?' · '+R.demo+' démo à part':''),spark:admParMois(cpts),
        tip:R.demo?'Ses comptes réels : '+(R.demo>1?'ses '+R.demo+' comptes démo':'son compte démo')+' (son entraînement) '+(R.demo>1?'sont':'est')+' dans la plaque « Démo », sous ses comptes.':''},
      {l:'Payouts encaissés',ic:'dollar',v:Math.round(R.totPay),f:'$',t:R.totPay>0?'pos':'',ec:'<span class="adm-ec">'+admPl(R.payouts,'versement')+'</span>',sub:'12 derniers mois',spark:pm,st:'pos'},
      {l:'Dépenses',ic:'compte',v:Math.round(R.totDep),f:'$',t:R.totDep>0?'neg':'',ec:'<span class="adm-ec">'+admPl(R.depenses,'achat')+'</span>',sub:'comptes, resets, activations',spark:dm,st:'neg'},
      {l:'Net réel',ic:'net',v:Math.round(R.net),f:'$',t:R.net>0?'pos':R.net<0?'neg':'',ec:'<span class="adm-ec">'+(P.vuLe?'vu '+admRelatif(P.vuLe):'pas de visite')+'</span>',sub:j30+' jour'+(j30>1?'s':'')+' de visite sur 30',spark:admCumul(pm.map(function(v,i){return v-dm[i]})),st:R.net>=0?'pos':'neg'}
    ]})
    // Un membre suspendu : la plaque de sa suspension, sous le bandeau (outils/admin/moderation.js).
    +(typeof amoBandeauHTML==='function'?amoBandeauHTML(u):'');
}
var ADM_TU={intro:'Bienvenue',menu:'Le menu',accueil:'Tableau de bord',comptes:'Mes comptes',carte:'Une carte de compte',journee:'Ma journée',discipline:'La Discipline',
  progression:'Ma progression',calendrier:'Le calendrier',argent:'Mon argent',compta:'La comptabilité',propfirms:'Prop firms',comparateur:'Le comparateur',
  commu:'Communauté',pupitre:'Le pupitre de la Communauté',recherche:'La recherche',notifs:'Les notifications',moi:'Le menu du compte',bande:'La bande défilante',
  raccourcis:'Les raccourcis',fin:'La fin'};
function admEtapeOb(id){var E=typeof OB_ETAPES!=='undefined'?OB_ETAPES:[],e=E.find(function(x){return x.id===id});return e?e.nom:(id||'—')}
function admVisite(t){
  t=t||{};
  if(t.etat==='termine')return {txt:'terminée'+(t.fin?' le '+admDateLongue(admDateDe(t.fin)):''),c:''};
  if(t.etat==='interrompu')return {txt:'en pause à « '+esc(ADM_TU[t.etape]||t.etape||'—')+' »',c:'ora'};
  if(t.etat==='plus-tard')return {txt:'remise à plus tard',c:'ora'};
  if(t.etat==='en-cours')return {txt:'en cours'+(t.etape?' à « '+esc(ADM_TU[t.etape]||t.etape)+' »':''),c:''};
  return {txt:'jamais lancée',c:'mu'};
}
var ADM_XP={debut:'Je débute (moins de six mois)','1an':'Moins d’un an','3ans':'1 à 3 ans',plus:'Plus de 3 ans'};
var ADM_FUSEAU={'Europe/Paris':'Paris','America/New_York':'New York','America/Chicago':'Chicago',UTC:'UTC',P:'Paris',NY:'New York',C:'Chicago',U:'UTC'};
function admDossierPlus(u){
  var d=u.data||{}, L=admLecture(u), P=admPres(u.uid)||{}, auj=admJour(), ob=d.obBrouillon, vt=admVisite(d.tutoriel);
  // Son parcours
  var parcours=admKv([
    {ic:'neuf',l:'Inscrit',v:P.creeLe?admDateLongue(P.creeLe)+' <small>'+admRelatif(P.creeLe)+'</small>':'date inconnue',c:P.creeLe?'':'mu'},
    {ic:'ok',l:'Onboarding',v:d.onboarded?(d.onboardedAt?'terminé le '+admDateLongue(admDateDe(d.onboardedAt)):'terminé'):ob?'en cours, arrêté à « '+esc(admEtapeOb(ob.etape))+' »':'pas commencé',c:d.onboarded?'':'ora'},
    {ic:'compte',l:'Premier compte',v:L.premCompte?admDateLongue(L.premCompte):'aucun',c:L.premCompte?'':'mu'},
    {ic:'seance',l:'Première séance',v:L.premSeance?admDateLongue(L.premSeance):'aucune',c:L.premSeance?'':'mu'},
    {ic:'seance',l:'Dernière séance',v:L.derSeance?admDateLongue(L.derSeance)+' <small>'+admRelatif(L.derSeance)+'</small>':'aucune',c:L.derSeance?'':'mu'},
    {sf:'compass',l:'Visite guidée',v:vt.txt,c:vt.c},
    {ic:'oeil',l:'Dernière visite',v:P.vuLe?admDateLongue(P.vuLe)+(P.vuTs&&admJourDe(P.vuTs)===P.vuLe?' à '+admHeure(P.vuTs):'')+' <small>'+admRelatif(P.vuLe)+'</small>':'aucune enregistrée',c:P.vuLe?'':'mu'}
  ].concat(d.before30&&Array.isArray(d.before30.moves)&&d.before30.moves.length?[{sf:'square_stack_3d_up',l:'Before 30',v:'son espace à part · '+admPl(d.before30.moves.length,'mouvement')}]:[]));
  // Ce qu'il utilise
  var utilise=ADM_FX.filter(function(f){return L.fx[f.id].n>0}).length;
  var fx='<div class="adm-fxm">'+ADM_FX.map(function(f){var r=L.fx[f.id],on=r.n>0;
    return '<div class="adm-fxm-r'+(on?' on':'')+'"'+(on&&r.der?' data-tip="'+esc('La dernière fois : '+admDateLongue(r.der))+'"':'')+'><span class="adm-ki">'+admSym(f.sf)+'</span><span class="adm-fxm-t"><b>'+esc(f.nom)+'</b><small>'
      +(on?admNum(r.n)+' '+(r.n>1?f.u[1]:f.u[0])+(r.der?' · '+admRelatif(r.der):''):'jamais')+'</small></span></div>'}).join('')+'</div>';
  // Présence et séances : 13 semaines, une case par jour (gris foncé : rien ; gris : une visite ; gris clair : une séance)
  var J=P.jours||{}, S={}; L.jours.forEach(function(j){S[j]=1});
  var deb=admPlusJours(admSemaine(auj),-7*12), cases='', nV=0, nS=0;
  ['L','M','M','J','V','S','D'].forEach(function(lj,r){
    cases+='<span class="lj">'+(r%2===0?lj:'')+'</span>';
    for(var w=0;w<13;w++){var j=admPlusJours(deb,7*w+r);
      if(j>auj){cases+='<i class="f"></i>';continue}
      var v=!!J[j], s=!!S[j]; if(v)nV++; if(s)nS++;
      cases+='<i class="'+(s?'s':v?'v':'')+(j===auj?' auj':'')+'" data-tip="'+esc(admDateLongue(j)+(s?' · séance saisie':'')+(v?' · visite':'')+(!s&&!v?' · rien':''))+'"></i>'}
  });
  var cal='<div class="adm-cal13" role="img" aria-label="'+esc(nV+' jours de visite et '+nS+' jours de séance sur 13 semaines')+'">'+cases+'</div>'
    +'<div class="adm-lg"><span><i class="v"></i>Visite</span><span><i class="s"></i>Séance saisie</span><span class="adm-lg-d">'+admPl(nV,'jour')+' de visite · '+admPl(nS,'jour')+' de séance</span></div>';
  // Son profil de trader et sa présence dans la Communauté
  var st=d.setup||{}, so=d.social||{}, Pb=(adminPublic||{})[u.uid]||{};
  var liste=function(a){a=(Array.isArray(a)?a:[]).filter(Boolean);return a.length?esc(a.join(' · ')):'—'};
  var firmes=(Array.isArray(st.firmes)?st.firmes:[]).map(function(id){var f=typeof cpfFirme==='function'?cpfFirme(id):null;return f?'<span class="adm-fl">'+cpfLogo(f,'xs')+esc(f.nom)+'</span>':esc(id)}).join('');
  var nPosts=((adm.d&&adm.d.posts)||[]).filter(function(p){return p.uid===u.uid}).length;
  var profil=admKv([
    {sf:'person_crop_circle',l:'Expérience',v:st.experience?esc(ADM_XP[st.experience]||st.experience):'—',c:st.experience?'':'mu'},
    {sf:'bolt',l:'Styles',v:liste(st.styles),c:(st.styles||[]).length?'':'mu'},
    {sf:'chart_bar',l:'Marchés',v:liste(st.instruments),c:(st.instruments||[]).length?'':'mu'},
    {sf:'desktopcomputer',l:'Plateformes',v:liste(st.plateformes),c:(st.plateformes||[]).length?'':'mu'},
    {sf:'building_2',l:'Prop firms choisies',v:firmes||'—',c:firmes?'':'mu'},
    {sf:'clock',l:'Fuseau du relevé',v:esc(ADM_FUSEAU[d.tvFuseau]||d.tvFuseau||'Paris')},
    {sf:'person_2',l:'Communauté',v:so.pseudo?esc(so.pseudo)+' · '+(so.prive||Pb.prive?'profil privé':so.visible?'profil public':'pas dans le classement'):'pas de pseudo',c:so.pseudo?'':'mu'},
    {sf:'heart',l:'Abonnés · abonnements',v:admNum(admAbonnes(u.uid))+' · '+admNum((Pb.suivis||[]).length)},
    {sf:'chat_bubble',l:'Posts',v:admNum(nPosts)}
  ]);
  // Son argent, mois par mois
  var mois=admListeMois(12), acc=d.accounting||{}, pmP={}, pmD={};
  (acc.payouts||[]).forEach(function(x){if(!x)return;var m=admMois(x.date);pmP[m]=(pmP[m]||0)+(Number(x.amount)||0)});
  (acc.expenses||[]).forEach(function(x){if(!x)return;var m=admMois(x.date);pmD[m]=(pmD[m]||0)+(Number(x.price)||0)});
  var pDv=mois.map(function(m,i){return {lab:admNomMois(m)+' '+m.slice(0,4),court:i%3===0||i===11?admNomMois(m):'',a:Math.round(pmP[m]||0),b:Math.round(pmD[m]||0)}});
  var vide=!pDv.some(function(p){return p.a||p.b});
  return '<div class="adm-dos-g">'
    +'<section class="adm-box">'+admBoxH('parcours','Son parcours','<span>de l’inscription à aujourd’hui</span>')+parcours+'</section>'
    +'<section class="adm-box">'+admBoxH('fonctions','Ce qu’il utilise','<span>'+utilise+' fonction'+(utilise>1?'s':'')+' sur '+ADM_FX.length+'</span>','Lu dans son document : ce qu’il a déjà enregistré dans chaque partie de Minotor.')+fx+'</section>'
    +'<section class="adm-box">'+admBoxH('calendrier','Sa présence','<span>13 dernières semaines</span>','Une case par jour : une visite (Minotor ouvert ce jour-là) ou une séance saisie à cette date.')+cal+'</section>'
    +'<section class="adm-box">'+admBoxH('profil','Son profil de trader','<span>d’après son onboarding</span>')+profil+'</section>'
  +'</div>'
  +'<section class="adm-box adm-argent">'+admBoxH('argent','Son argent, mois par mois','<span>12 derniers mois</span>')
    +(vide?'<p class="cpf-adm-n">Aucun payout ni achat sur les 12 derniers mois.</p>':admDiv(pDv,{W:1100,H:180,titre:'Son argent, mois par mois',cls:'lg'})+admDiv(pDv.map(function(p,i){return Object.assign({},p,{court:i%4===0||i===11?admNomMois(mois[i]):''})}),{W:420,H:220,titre:'Son argent, mois par mois',cls:'ct'})+'<div class="adm-lg"><span><i class="pos"></i>Payouts reçus</span><span><i class="neg"></i>Achats de comptes</span></div>')
  +'</section>';
}
/* Le poids de son document et ses identifiants (sous ses comptes et ses dépenses). */
function admDossierDonnees(u){
  var d=u.data||{}, L=admLecture(u), p=L.taille/ADM_LIM, mail=d.__email||'';
  return '<section class="adm-box adm-donnees">'+admBoxH('donnees','Ses données','<span>le document Firestore du membre</span>','Firestore refuse un document de plus de 1 Mo : au-delà, plus rien ne s’enregistre pour ce membre. Les carnets de trades pèsent le plus.')
    +admKv([
      {sf:'archivebox',l:'Taille du document',v:'<span class="adm-kv-pg">'+(typeof apProg==='function'?apProg(Math.min(1,p),{t:p>=.9?'neg':p>=.7?'ora':'neu',h:6}):'')+'</span>'+admKo(L.taille)+' <small>'+Math.round(p*100)+' % de la limite</small>',c:p>=.9?'neg':p>=.7?'ora':''},
      {sf:'arrow_down_doc',l:'Dont les carnets de trades',v:L.tailleTv?admKo(L.tailleTv)+' <small>'+Math.round(L.tailleTv/Math.max(1,L.taille)*100)+' %</small>':'—',c:L.tailleTv?'':'mu'},
      {sf:'arrow_2_circlepath',l:'Écritures (version)',v:d._v?admNum(d._v)+' <small>depuis le 15 octobre 2026</small>':'—',c:d._v?'':'mu'},
      {sf:'envelope',l:'E-mail',v:mail?esc(mail)+' <button type="button" class="adm-mini" onclick="cpfCopierTexte(\''+cpfJs(mail)+'\')">Copier</button>':'—',c:mail?'':'mu'},
      {sf:'lock',l:'Identifiant',v:'<code>'+esc(u.uid)+'</code> <button type="button" class="adm-mini" onclick="cpfCopierTexte(\''+cpfJs(u.uid)+'\')">Copier</button>'}
    ].concat(typeof amoConnexionLigne==='function'?[amoConnexionLigne(u)]:[]))
  +'</section>';
}
/* Petites séries communes */
function admParMois(L,val){var m=admListeMois(12),o={};L.forEach(function(x){var k=admMois(x.d);o[k]=(o[k]||0)+(val?val(x):1)});return m.map(function(k){return o[k]||0})}
function admCumul(v){var c=0;return v.map(function(x){c+=x;return c})}
function admNomCourt(u){return esc(adminIdentite(u).nom.split('@')[0])}

/* Membres */
function admHeroMembres(L,T){
  var P=(adm.d&&adm.d.presence)||{}, j30=admIlYa(30), j60=admIlYa(60), auj=admJour();
  var insc=L.filter(function(u){return P[u.uid]&&P[u.uid].creeLe}).map(function(u){return {d:P[u.uid].creeLe,u:u}});
  var n30=insc.filter(function(x){return x.d>j30}).length, n60=insc.filter(function(x){return x.d>j60&&x.d<=j30}).length;
  var act=function(a,b){return L.filter(function(u){var p=P[u.uid];return p&&p.jours&&Object.keys(p.jours).some(function(j){return j>a&&j<=b})}).length};
  var a7=act(admIlYa(7),auj), a7b=act(admIlYa(14),admIlYa(7));
  var sem=admListeSemaines(12), sI=sem.map(function(s){return insc.filter(function(x){return admSemaine(x.d)===s}).length});
  var sA=admListeJours(30).map(function(j){return L.filter(function(u){var p=P[u.uid];return p&&p.jours&&p.jours[j]}).length});
  var cpts=[],pays=[],deps=[];L.forEach(function(u){var d=u.data||{};Object.values(d.accounts||{}).forEach(function(a){if(a&&a.createdAt&&!admDemo(a))cpts.push({d:admJ(a.createdAt)})});
    ((d.accounting||{}).payouts||[]).forEach(function(x){if(x)pays.push({d:admJ(x.date),v:Number(x.amount)||0})});((d.accounting||{}).expenses||[]).forEach(function(x){if(x)deps.push({d:admJ(x.date),v:Number(x.price)||0})})});
  var sC=admParMois(cpts), pm=admParMois(pays,function(x){return x.v}), dm=admParMois(deps,function(x){return x.v});
  var sNet=admCumul(pm.map(function(v,i){return v-dm[i]}));
  var somme=function(k){return T.reduce(function(s,r){return s+r[k]},0)}, net=somme('net');
  return admHero({cle:'membres',mot:'Membres',titre:'Les membres',sous:admNum(L.length)+' comptes Minotor · lecture seule, sauf suppression confirmée',
    chiffres:[
      {l:'Inscrits',ic:'membres',v:L.length,ec:admEcart(n30,n60),sub:'+'+n30+' sur 30 j',spark:sI,tip:'Tous les documents de membres. L’écart compare les inscriptions des 30 derniers jours aux 30 d’avant.'},
      {l:'Actifs 7 jours',ic:'actifs',v:a7,ec:admEcart(a7,a7b),sub:(L.length?admPct(a7,L.length):0)+' % des membres',spark:sA,tip:'Les membres venus au moins une fois ces 7 derniers jours, comparés aux 7 jours d’avant.'},
      {l:'Comptes de trading',ic:'compte',v:somme('n'),ec:'<span class="adm-ec">'+somme('actifs')+' actifs</span>',sub:somme('passes')+' passés · '+somme('crames')+' cramés'+(somme('demo')?' · '+somme('demo')+' démo à part':''),spark:sC,
        tip:somme('demo')?'Les comptes réels des membres. Leurs comptes démo (l’entraînement) sont comptés à part : '+somme('demo')+' chez '+admPl(T.filter(function(r){return r.demo}).length,'membre')+'.':''},
      {l:'Net cumulé',ic:'net',v:Math.round(net),f:'$',t:net>0?'pos':net<0?'neg':'',ec:'<span class="adm-ec '+(somme('totPay')>0?'up':'')+'">'+admArgent(somme('totPay'))+' encaissés</span>',sub:'payouts − dépenses',spark:sNet,st:net>=0?'pos':'neg',
        tip:'Tous les payouts reçus moins toutes les dépenses que les membres ont inscrits dans leur comptabilité.'}
    ]});
}
/* Prop firms */
function admHeroFirmes(S){
  var tot=S.reduce(function(t,s){t.c+=s.comptes;t.p+=s.chPasse;t.x+=s.chCrame;t.pay+=s.totPay;t.dep+=s.totDep;return t},{c:0,p:0,x:0,pay:0,dep:0});
  var cpts=[],pas=[],deps=[],pays=[];
  admMembres().forEach(function(u){var d=u.data||{};Object.values(d.accounts||{}).forEach(function(a){if(!a||admDemo(a))return;if(a.createdAt)cpts.push({d:admJ(a.createdAt)});if(a.passedAt)pas.push({d:admJ(a.passedAt)})});
    ((d.accounting||{}).payouts||[]).forEach(function(x){if(x)pays.push({d:admJ(x.date),v:Number(x.amount)||0})});((d.accounting||{}).expenses||[]).forEach(function(x){if(x)deps.push({d:admJ(x.date),v:Number(x.price)||0})})});
  var pm=admParMois(pays,function(x){return x.v}), dm=admParMois(deps,function(x){return x.v}), net=tot.pay-tot.dep, r=admPct(tot.p,tot.p+tot.x);
  var cout=tot.p?tot.dep/tot.p:null, cm=admCumul(dm), pc=admCumul(admParMois(pas)), sCout=cm.map(function(v,i){return pc[i]?v/pc[i]:0});
  return admHero({cle:'firmes',mot:'Firmes',titre:'Les prop firms des membres',sous:'Ce que vivent les membres, firme par firme, d’après leurs comptes suivis',
    chiffres:[
      {l:'Firmes suivies',ic:'firme',v:S.filter(function(s){return s.comptes}).length,ec:'<span class="adm-ec">'+admPl(tot.c,'compte')+'</span>',sub:S.filter(function(s){return !s.f}).length+' hors comparateur',spark:admParMois(cpts)},
      {l:'Réussite des évals',ic:'coupe',v:r,f:'%',ec:'<span class="adm-ec'+(tot.p?' up':'')+'">'+tot.p+' passées</span>',sub:tot.x+' cramées',
        anneau:tot.p+tot.x?[{v:tot.p,t:'pos'},{v:tot.x,t:'neg'}]:null,al:tot.p+' passées, '+tot.x+' cramées',jl:tot.p+tot.x?'passées en vert, cramées en rouge':'pas encore d’éval terminée',
        tip:'Les évaluations terminées : passées ÷ (passées + cramées). Celles en cours ne comptent pas.'},
      {l:'Coût d’un financé',ic:'dollar',v:cout==null?0:Math.round(cout),aff:cout==null?'—':admArgent(cout),ec:'<span class="adm-ec">'+admPl(tot.p,'éval')+' réussie'+(tot.p>1?'s':'')+'</span>',sub:'dépensé pour chaque éval passée',spark:sCout,
        tip:'Toutes les dépenses des membres (comptes, resets, activations) divisées par le nombre d’évaluations réussies : ce que coûte, en moyenne, d’obtenir un compte financé.'},
      {l:'Rentabilité',ic:'net',v:Math.round(net),f:'$',t:net>0?'pos':net<0?'neg':'',ec:'<span class="adm-ec'+(tot.dep&&net>0?' up':tot.dep&&net<0?' dn':'')+'">'+(tot.dep?(net>=0?'+':'')+Math.round(net/tot.dep*100)+' %':'—')+'</span>',sub:admArgent(tot.pay)+' de payouts − '+admArgent(tot.dep)+' dépensés',spark:admCumul(pm.map(function(v,i){return v-dm[i]})),st:net>=0?'pos':'neg'}
    ]});
}
/* Communauté */
// Les likes d'une publication : les votes qui ont « l » (une note, un repartage ou le like d'un commentaire n'en sont pas).
function admLikes(p){var V=(p&&p.votes)||{};return Object.keys(V).filter(function(u){var v=V[u];return v===true||v===1||!!(v&&v.l)}).length}
function admHeroCommu(){
  var Pb=adminPublic||{}, posts=adm.d.posts||[], rep=adm.d.reports||[];
  var pub=Object.keys(Pb).filter(function(k){return Pb[k].visible&&!Pb[k].prive}).length, priv=Object.keys(Pb).filter(function(k){return Pb[k].prive}).length;
  var sem=admListeSemaines(12), ps=posts.map(function(p){return {d:admJourDe(p.cree),p:p}});
  var sP=sem.map(function(s){return ps.filter(function(x){return admSemaine(x.d)===s}).length});
  var sC=sem.map(function(s){return ps.filter(function(x){return admSemaine(x.d)===s}).reduce(function(t,x){return t+(x.p.nCom||0)},0)});
  var sR=sem.map(function(s){return ps.filter(function(x){return admSemaine(x.d)===s}).reduce(function(t,x){return t+Object.keys(x.p.votes||{}).length},0)});
  var j7=Date.now()-7*864e5, j14=Date.now()-14*864e5, n7=posts.filter(function(p){return p.cree>j7}).length, n14=posts.filter(function(p){return p.cree>j14&&p.cree<=j7}).length;
  var com=posts.reduce(function(t,p){return t+(p.nCom||0)},0), resp=posts.reduce(function(t,p){return t+admLikes(p)},0);
  return admHero({cle:'commu',mot:'Communauté',titre:'La Communauté',sous:'Le Fil, les profils et la modération',
    chiffres:[
      {l:'Profils publics',ic:'membres',v:pub,ec:'<span class="adm-ec">'+priv+' privés</span>',sub:'visibles dans la Communauté',jauge:admPct(pub+priv,admMembres().length)||0,jl:(admPct(pub+priv,admMembres().length)||0)+' % des membres ont un profil'},
      {l:'Posts',ic:'bulle',v:posts.length,ec:admEcart(n7,n14),sub:n7+' cette semaine',spark:sP,tip:'Les 300 derniers posts du Fil au plus ; l’écart compare les 7 derniers jours aux 7 d’avant.'},
      {l:'Likes et commentaires',ic:'feu',v:resp+com,ec:'<span class="adm-ec">'+com+' commentaires</span>',sub:resp+' likes',spark:sR.map(function(v,i){return v+sC[i]})},
      {l:'Signalements',ic:'sig',v:rep.length,ec:'<span class="adm-ec'+(rep.length?' att':'')+'">'+(rep.length?rep.length+' à traiter':'tout est propre')+'</span>',sub:rep.length?'ci-dessous':'aucun en attente',jauge:posts.length?(rep.length/posts.length*100):0,jl:posts.length?Math.round(rep.length/posts.length*100)+' % des posts signalés':'aucun post'}
    ]});
}
/* Comparateur */
function admHeroComparateur(){
  var F=cpfFirmes(true), auj=cpfAujourdhui(), C=(adm.d?admClics(30):{vue:0,guide:{},code:{},site:{},cmp:0});
  var pub=F.filter(function(f){return f.publie!==false}).length, promos=F.filter(function(f){return cpfPromoFirme(f)});
  var finit=[];F.forEach(function(f){(f.evals||[]).forEach(function(p){(p.tailles||[]).forEach(function(l){if(cpfPromoActive(l)&&l.fin){var d=cpfFinDate(l.fin),n=Math.round((Date.parse(d)-Date.parse(auj))/864e5);if(n<=14&&!finit.some(function(x){return x.f===f&&x.d===d}))finit.push({f:f,d:d,n:n,code:l.code})}})})});
  var jours=admListeJours(30), E={};((adm.d&&adm.d.evts)||[]).forEach(function(e){E[e.id]=e});
  var tot=function(e,t){return e&&e[t]?admSomme(e[t]):0};
  var sI=jours.map(function(j){var e=E[j];return tot(e,'guide')+tot(e,'code')+tot(e,'site')});
  var sV=jours.map(function(j){return tot(E[j],'vue')});
  var inter=admSomme(C.guide)+admSomme(C.code)+admSomme(C.site);
  return admHero({cle:'cpf',mot:'Comparateur',titre:'Le comparateur',sous:F.length+' prop firms · '+(cpf.src==='firestore'?'données publiées':'données de départ intégrées'),
    chiffres:[
      {l:'Firmes publiées',ic:'firme',v:pub,ec:'<span class="adm-ec">'+(F.length-pub)+' masquées</span>',sub:F.length+' fiches au total',jauge:admPct(pub,F.length)||0,jl:(admPct(pub,F.length)||0)+' % du catalogue en ligne'},
      {l:'Promos actives',ic:'promo',v:promos.length,ec:'<span class="adm-ec'+(finit.length?' att':'')+'">'+finit.length+' finissent</span>',sub:'sous 14 jours',jauge:admPct(promos.length,F.length)||0,jl:(admPct(promos.length,F.length)||0)+' % des firmes en promo'},
      {l:'Visites (30 j)',ic:'oeil',v:C.vue,ec:'',sub:C.cmp+' comparaisons',spark:sV,tip:'Les ouvertures du comparateur par les membres (une par visite), sans nom.'},
      {l:'Intérêt (30 j)',ic:'feu',v:inter,ec:'<span class="adm-ec">'+admSomme(C.code)+' codes copiés</span>',sub:admSomme(C.guide)+' guides · '+admSomme(C.site)+' clics site',spark:sI,
        tip:'Guides ouverts, codes promo copiés et clics vers le site d’une firme, sur 30 jours.'}
    ]});
}

/* ─── 3. USAGE : ce que les membres utilisent vraiment ───
   Les pages ouvertes et les appareils (compteurs anonymes, depuis le 15 octobre 2026), les fonctions adoptées (lues dans les
   documents), qui sont les membres (leurs réponses à l'onboarding), leur arrivée (onboarding, visite guidée) et le poids des
   documents. */
var ADM_PAGES={home:['Tableau de bord','square_grid_2x2'],challenge:['Challenges','scope'],funded:['Financés','creditcard'],live:['Live','dot_radiowaves_left_right'],demo:['Démo','play_circle'],
  fiche:['Fiche d’un compte','doc_text'],lien:['Groupe de comptes linkés','link'],equation:['Ma stratégie','function'],trading:['Mode Trading','desktopcomputer'],
  risk:['Discipline','checkmark_shield'],riskday:['Discipline (un jour)','checkmark_shield'],stats:['Statistiques','chart_bar'],calendar:['Calendrier','calendar'],
  goals:['Objectifs','flag'],empire:['Empire','building_columns'],monde:['L’empire en 3D','globe'],'compta-global':['Comptabilité','money_dollar_circle'],
  'compta-mensuel':['Comptabilité, mois par mois','calendar_today'],payout:['Coffre-fort','lock_shield'],comparateur:['Comparateur','arrow_right_arrow_left'],sim:['Cycles','cart'],
  learning:['Learning','book'],dico:['Dictionnaire (avant Learning)','book'],commu:['Communauté','person_2'],macro:['Macroéconomie','globe'],profil:['Mon profil','person_crop_circle'],seance:['Saisir ma séance','square_pencil'],
  ajout:['Centre d’ajout (comptabilité)','plus_circle'],bilan:['Bilan pour le comptable','doc_on_doc'],visite:['Visite guidée','compass'],certificat:['Certificats','rosette']};
var ADM_APP={ordi:'Ordinateur',tel:'Téléphone',tab:'Tablette'};
function admUsage(){
  var M=admMembres(), LS=M.map(admLecture), E=admEvts(30), nM=M.length||1;
  // Les pages
  var pages=Object.keys(E.pages).map(function(k){var p=ADM_PAGES[k]||[k,'doc_text'];return {k:k,lab:p[0],sf:p[1],v:E.pages[k]}}).sort(function(a,b){return b.v-a.v});
  var jamais=Object.keys(ADM_PAGES).filter(function(k){return k!=='riskday'&&k!=='macro'&&k!=='dico'&&!E.pages[k]}).map(function(k){return ADM_PAGES[k][0]});
  var blocPages=admSec('Les pages les plus ouvertes',
    E.vus?admBarListe(pages.map(function(p){return {lab:p.lab,sf:p.sf,v:p.v,aff:admNum(p.v)+'<small>'+(E.sessions?Math.round(p.v/E.sessions*100)+' % des visites':'')+'</small>',tip:p.lab+' : ouverte dans '+admPl(p.v,'visite')+' sur 30 jours'}}),{vw:104})
      +(jamais.length&&pages.length?'<p class="adm-box-p">Pas ouvertes ces 30 derniers jours : '+esc(jamais.join(', '))+'.</p>':'')
      :'<div class="adm-vide"><span>'+admIco('pages')+'</span><b>Le suivi des pages démarre</b><small>Chaque page et chaque écran ouverts par un membre sont comptés une fois par visite, sans nom. Les premiers chiffres arrivent avec les prochaines visites.</small></div>',
    'Sur 30 jours : dans combien de visites chaque page a été ouverte (une fois par visite et par page, sans nom).','',  'adm-pages');
  // Les fonctions adoptées
  var j30=admIlYa(30);
  var fx=ADM_FX.map(function(f){
    var us=LS.filter(function(L){return L.fx[f.id].n>0}), r30=us.filter(function(L){var d=L.fx[f.id].der;return d&&d>j30}).length, dat=us.some(function(L){return L.fx[f.id].der});
    var tot=us.reduce(function(s,L){return s+L.fx[f.id].n},0), moy=us.length?tot/us.length:0;
    return {f:f,n:us.length,p:us.length/nM,r30:r30,dat:dat,moy:moy};
  }).sort(function(a,b){return b.n-a.n});
  var fxL='<div class="adm-fx"><div class="adm-fx-th"><span></span><span>Fonction</span><span>Membres qui s’en servent</span><span>Ces 30 jours</span><span>En moyenne</span></div>'
    +fx.map(function(x){var f=x.f, pc=Math.round(x.p*100);
      return '<div class="adm-fx-r'+(x.n?'':' zero')+'"><span class="adm-ki">'+admSym(f.sf)+'</span><span class="adm-fx-t"><b>'+esc(f.nom)+'</b></span>'
        +'<span class="adm-fx-a"><span class="adm-bl-g" aria-hidden="true"><i class="neu" style="width:'+pc+'%"></i></span><b>'+admNum(x.n)+'</b><small>'+pc+' %</small></span>'
        +'<span class="adm-fx-30" data-l="30 j">'+(x.dat?admNum(x.r30):'<small>—</small>')+'</span>'
        +'<span class="adm-fx-m" data-l="moyenne">'+(x.n?(x.moy<10?admVirg(x.moy,1):admNum(Math.round(x.moy)))+' <small>'+f.u[x.moy>=2?1:0]+'</small>':'<small>—</small>')+'</span></div>'}).join('')+'</div>';
  var top=fx[0], bas=fx[fx.length-1];
  var blocFx=admSec('Les fonctions qu’ils utilisent',fxL+'<p class="adm-box-p">La plus adoptée : <b>'+esc(top.f.nom)+'</b> ('+Math.round(top.p*100)+' %). La moins : <b>'+esc(bas.f.nom)+'</b> ('+Math.round(bas.p*100)+' %). « Ces 30 jours » : ceux qui s’en sont servis ce mois-ci, quand la date est connue ; « En moyenne » : par membre qui s’en sert.</p>',
    'Lu dans le document de chaque membre : ce qu’il a déjà enregistré dans chaque partie de Minotor.','','adm-fonctions');
  // Combien de fonctions par membre
  var tr=[[0,0,'Aucune fonction'],[1,3,'1 à 3 fonctions'],[4,6,'4 à 6 fonctions'],[7,9,'7 à 9 fonctions'],[10,12,'10 à 12 fonctions'],[13,99,'13 fonctions ou plus']];
  var dist=tr.map(function(t){var n=LS.filter(function(L){return L.nFx>=t[0]&&L.nFx<=t[1]}).length;return {lab:t[2],v:n,aff:admNum(n)+'<small>'+Math.round(n/nM*100)+' %</small>'}});
  var med=admMed(LS.map(function(L){return L.nFx}))||0;
  // Qui sont les membres
  var compter=function(fn){var o={};M.forEach(function(u){(fn(u.data||{})||[]).forEach(function(v){if(v)o[v]=(o[v]||0)+1})});return Object.keys(o).map(function(k){return {k:k,v:o[k]}}).sort(function(a,b){return b.v-a.v})};
  var rep=M.filter(function(u){var s=(u.data||{}).setup||{};return s.experience||(s.styles||[]).length||(s.instruments||[]).length}).length;
  var xp=compter(function(d){return d.setup&&d.setup.experience?[d.setup.experience]:[]}), ordreXp=['debut','1an','3ans','plus'];
  xp.sort(function(a,b){return ordreXp.indexOf(a.k)-ordreXp.indexOf(b.k)});
  var bl=function(L,lab){return admBarListe(L.slice(0,8).map(function(x){return {lab:lab?lab(x.k):x.k,v:x.v,aff:admNum(x.v)+'<small>'+Math.round(x.v/Math.max(1,rep)*100)+' %</small>'}}),{vide:'<p class="cpf-adm-n">Personne n’a encore répondu.</p>'})};
  var fiF=compter(function(d){return d.setup&&d.setup.firmes});
  var profil='<div class="adm-us-g">'
    +'<div><h4>Expérience</h4>'+bl(xp,function(k){return ADM_XP[k]||k})+'</div>'
    +'<div><h4>Styles</h4>'+bl(compter(function(d){return d.setup&&d.setup.styles}))+'</div>'
    +'<div><h4>Marchés</h4>'+bl(compter(function(d){return d.setup&&d.setup.instruments}))+'</div>'
    +'<div><h4>Plateformes</h4>'+bl(compter(function(d){return d.setup&&d.setup.plateformes}))+'</div>'
    +'<div class="adm-us-l"><h4>Prop firms choisies à l’arrivée</h4>'+admBarListe(fiF.slice(0,8).map(function(x){var f=typeof cpfFirme==='function'?cpfFirme(x.k):null;return {lab:f?f.nom:x.k,logo:f?cpfLogo(f,'sm'):'',v:x.v,aff:admNum(x.v)+'<small>'+Math.round(x.v/Math.max(1,rep)*100)+' %</small>'}}),{vide:'<p class="cpf-adm-n">Personne n’a encore choisi de firme.</p>'})+'</div>'
  +'</div>';
  var blocProfil=admSec('Qui sont les membres',profil,admNum(rep)+' membre'+(rep>1?'s ont':' a')+' répondu aux questions de l’onboarding (plusieurs réponses possibles pour les styles, les marchés, les plateformes et les firmes).');
  // Le parcours d'arrivée : l'onboarding et la visite guidée
  var obT=M.filter(function(u){return (u.data||{}).onboarded}).length, obC=M.filter(function(u){var d=u.data||{};return !d.onboarded&&d.obBrouillon}), obJ=M.length-obT-obC.length;
  var arrets={};obC.forEach(function(u){var e=u.data.obBrouillon.etape||'bienvenue';arrets[e]=(arrets[e]||0)+1});
  var ordreOb=(typeof OB_ETAPES!=='undefined'?OB_ETAPES:[]).map(function(e){return e.id});
  var arr=Object.keys(arrets).map(function(k){return {lab:admEtapeOb(k),v:arrets[k],k:k}}).sort(function(a,b){return ordreOb.indexOf(a.k)-ordreOb.indexOf(b.k)});
  var delais=[];M.forEach(function(u){var d=u.data||{},p=admPres(u.uid);if(d.onboarded&&d.onboardedAt&&p&&p.creeLe){var x=Math.round((Date.parse(admDateDe(d.onboardedAt))-Date.parse(admJ(p.creeLe)))/864e5);if(x>=0&&x<365)delais.push(x)}});
  var md=admMed(delais);
  var tu={termine:0,'en-cours':0,interrompu:0,'plus-tard':0,jamais:0};M.forEach(function(u){var t=(u.data||{}).tutoriel;var e=t&&t.etat;tu[tu[e]!=null?e:'jamais']++});
  var arrivee='<div class="adm-us-g deux">'
    +'<div><h4>L’onboarding</h4>'+admBarListe([
        {lab:'Terminé',v:obT,aff:admNum(obT)+'<small>'+Math.round(obT/nM*100)+' %</small>',sub:md==null?'':'la moitié le termine '+(md<1?'le jour même':'en '+admPl(Math.round(md),'jour')),sf:'checkmark_circle'},
        {lab:'En cours',v:obC.length,aff:admNum(obC.length)+'<small>'+Math.round(obC.length/nM*100)+' %</small>',sub:'commencé, pas fini',sf:'hourglass',go:obC.length?"admVoirFiltre('obcours')":''},
        {lab:'Pas commencé',v:obJ,aff:admNum(obJ)+'<small>'+Math.round(obJ/nM*100)+' %</small>',sub:'anciens comptes ou jamais ouvert',sf:'tray'}],{max:nM})
      +(arr.length?'<h4>Où ils s’arrêtent</h4>'+admBarListe(arr.map(function(x){return {lab:x.lab,v:x.v,aff:admNum(x.v),t:'ora'}})):'')+'</div>'
    +'<div><h4>La visite guidée</h4>'+admBarListe([
        {lab:'Terminée',v:tu.termine,aff:admNum(tu.termine),sf:'checkmark_circle'},
        {lab:'En cours',v:tu['en-cours'],aff:admNum(tu['en-cours']),sf:'play_circle'},
        {lab:'En pause',v:tu.interrompu,aff:admNum(tu.interrompu),sub:'arrêtée en route',sf:'pause_fill'},
        {lab:'Remise à plus tard',v:tu['plus-tard'],aff:admNum(tu['plus-tard']),sf:'clock'},
        {lab:'Jamais lancée',v:tu.jamais,aff:admNum(tu.jamais),sf:'tray'}],{max:nM})
      +'<h4>Fonctions par membre</h4>'+admBarListe(dist,{max:nM})+'</div>'
  +'</div>';
  var blocArrivee=admSec('Leur arrivée',arrivee,'Où en sont les membres de la mise en place de leur espace, et combien de fonctions ils ont adoptées ensuite.');
  // Appareils et heures
  var apps=['ordi','tel','tab'].map(function(k){return {k:k,v:E.appareil[k]||0}}), totA=apps.reduce(function(s,x){return s+x.v},0);
  var hrs=[];for(var h=0;h<24;h++){var k=(h<10?'0':'')+h;hrs.push({lab:k+' h – '+((h+1)%24<10?'0':'')+((h+1)%24)+' h',court:h%3===0?k+'h':'',v:E.heure['h'+k]||0})}
  var pointe=hrs.slice().sort(function(a,b){return b.v-a.v})[0];
  var appareils=E.vus&&totA?'<div class="adm-us-g deux">'
      +'<div><h4>Sur quel appareil</h4>'+admBarListe(apps.map(function(x){return {lab:ADM_APP[x.k],sf:x.k==='ordi'?'desktopcomputer':'rectangle_stack',v:x.v,aff:Math.round(x.v/totA*100)+' %<small>'+admPl(x.v,'visite')+'</small>'}}),{max:totA,vw:84})+'</div>'
      +'<div><h4>À quelle heure (Paris)</h4>'+admBarres(hrs,{W:520,H:170,titre:'Visites par heure',unite:'visites'})+'<p class="adm-box-p">L’heure de pointe : <b>'+pointe.lab+'</b>.</p></div>'
    +'</div>'
    :'<div class="adm-vide"><span>'+admIco('appareil')+'</span><b>Ces compteurs démarrent</b><small>L’appareil et l’heure de chaque visite sont comptés depuis le 15 octobre 2026, sans nom : reviens dans quelques jours.</small></div>';
  var blocApp=admSec('Appareils et heures',appareils,'Sur 30 jours, chaque visite d’un membre : son appareil et son heure d’arrivée.');
  // La santé des données
  var tailles=M.map(function(u,i){return {u:u,t:LS[i].taille,tv:LS[i].tailleTv}}).sort(function(a,b){return b.t-a.t});
  var medT=admMed(tailles.map(function(x){return x.t}))||0, n70=tailles.filter(function(x){return x.t>=ADM_LIM*.7}).length, n90=tailles.filter(function(x){return x.t>=ADM_LIM*.9}).length;
  var sante=admKv([
    {sf:'archivebox',l:'Le plus gros document',v:tailles[0]?admKo(tailles[0].t)+' <small>'+Math.round(tailles[0].t/ADM_LIM*100)+' % de la limite</small>':'—',c:tailles[0]&&tailles[0].t>=ADM_LIM*.9?'neg':tailles[0]&&tailles[0].t>=ADM_LIM*.7?'ora':''},
    {sf:'divide',l:'La moitié des documents pèse moins de',v:admKo(medT)},
    {sf:'exclamationmark_triangle',l:'Au-delà de 70 % de la limite',v:admNum(n70),c:n70?'ora':''},
    {sf:'exclamationmark_triangle',l:'Au-delà de 90 % de la limite',v:admNum(n90),c:n90?'neg':''}
  ])+'<h4>Les plus lourds</h4>'+admBarListe(tailles.slice(0,6).map(function(x){var p=x.t/ADM_LIM;return {lab:adminIdentite(x.u).nom,logo:adminAvatar(adminIdentite(x.u)),v:x.t,
      aff:admKo(x.t)+'<small>'+Math.round(p*100)+' %</small>',sub:x.tv?'dont carnets '+Math.round(x.tv/Math.max(1,x.t)*100)+' %':'pas de carnet',t:p>=.9?'neg':p>=.7?'ora':'neu',go:"admVoirMembre('"+cpfJs(x.u.uid)+"')"}}),{max:ADM_LIM});
  var blocSante=admSec('La santé des données',sante,'Chaque membre a un seul document Firestore, que Firestore refuse au-delà de 1 Mo : au-delà, plus rien ne s’enregistre pour lui. Les barres sont à l’échelle de cette limite.','','adm-sante');
  // Le pupitre
  var j=admListeJours(30), sV=j.map(function(x){return (E.jours[x]||{}).s||0});
  var obP=admPct(obT,M.length)||0, tel=totA?Math.round(((E.appareil.tel||0)+(E.appareil.tab||0))/totA*100):null;
  var hero=admHero({cle:'usage',mot:'Usage',titre:'Ce que les membres utilisent',sous:'Les pages ouvertes, les fonctions adoptées, qui ils sont et comment ils arrivent',
    chiffres:[
      {l:'Visites (30 j)',ic:'oeil',v:E.sessions,sub:E.sessions?admNum(E.pagesTot)+' pages ouvertes':'le suivi démarre',spark:E.vus?sV:null,
        tip:'Les ouvertures de Minotor par les membres (une par chargement de la page), sans nom, depuis le 15 octobre 2026.'},
      {l:'Fonctions par membre',ic:'fonctions',v:med,aff:admVirg(med,med%1?1:0)+' sur '+ADM_FX.length,jauge:med/ADM_FX.length*100,jl:'la moitié des membres en utilise au moins '+admVirg(med,0),
        tip:'Le nombre de fonctions qu’un membre a déjà utilisées (la médiane), parmi les '+ADM_FX.length+' que l’admin sait lire.'},
      {l:'Onboarding terminé',ic:'ok',v:obP,f:'%',jauge:obP,jl:admNum(obT)+' sur '+admNum(M.length)+' membres'},
      {l:'Sur mobile',ic:'appareil',v:tel==null?0:tel,aff:tel==null?'—':tel+' %',jauge:tel==null?0:tel,jl:tel==null?'le suivi démarre':'des visites des 30 derniers jours',
        tip:'La part des visites faites au doigt, sur un téléphone ou une tablette, sur 30 jours.'}
    ]});
  return admBarreHaut()+admAvert()+hero+blocPages+blocFx+blocProfil+blocArrivee+blocApp+blocSante;
}

/* ─── 4. PROP FIRMS : ce que vivent les membres ─── */
function admPropFirms(){
  var S=admStatsFirmes(), tri=adm.pfTri;
  var cle={comptes:function(s){return -s.comptes},reussite:function(s){return -(s.reussite==null?-1:s.reussite)},payouts:function(s){return -s.totPay},net:function(s){return -s.net},
    cout:function(s){return s.coutFi==null?1e12:s.coutFi},nom:function(s){return s.nom.toLowerCase()}}[tri]||function(s){return -s.comptes};
  S.sort(function(a,b){var x=cle(a),y=cle(b);return x<y?-1:x>y?1:0});
  var C=admClics(30), pub=(cpfDonnees().stats)||null;
  var tris=[['comptes','Comptes'],['reussite','Réussite'],['cout','Coût d’un financé'],['payouts','Payouts'],['net','Net'],['nom','Nom']];
  var M=admMembres();
  var lignes=S.map(function(s){
    var ouv=adm.pfOuv===s.id, cl=s.f?{g:C.guide[s.id]||0,c:C.code[s.id]||0,s:C.site[s.id]||0}:null;
    var r=s.reussite;
    var membres=ouv?M.filter(function(u){return s.membres[u.uid]}):[];
    return '<button type="button" class="adm-pf'+(ouv?' on':'')+'" aria-expanded="'+ouv+'" onclick="adm.pfOuv=adm.pfOuv===\''+cpfJs(s.id)+'\'?\'\':\''+cpfJs(s.id)+'\';admRender()">'
      +admLogoFirme(s)
      +'<span class="adm-pf-n"><b>'+esc(s.nom)+'</b><small>'+s.nMembres+' membre'+(s.nMembres>1?'s':'')+(s.f?'':' · hors comparateur')+'</small></span>'
      +'<span class="adm-pf-c" data-l="Comptes"><b>'+s.comptes+'</b><small>'+s.ch+' évals · '+s.fi+' financés</small></span>'
      +'<span class="adm-pf-r" data-l="Réussite des évals">'+(r==null?'<small>pas encore de résultat</small>':'<b>'+r+' %</b><i><em style="width:'+r+'%"></em></i><small>'+s.chPasse+' passées · '+s.chCrame+' cramées</small>')+'</span>'
      +'<span class="adm-pf-c" data-l="Coût d’un financé"><b>'+(s.coutFi==null?'—':admArgent(s.coutFi))+'</b><small>'+(s.coutFi==null?'aucune éval passée':admArgent(s.totDep)+' ÷ '+s.chPasse)+'</small></span>'
      +'<span class="adm-pf-c" data-l="Payouts"><b>'+admArgent(s.totPay)+'</b><small>'+s.nPay+' versement'+(s.nPay>1?'s':'')+'</small></span>'
      +'<span class="adm-pf-c" data-l="Net"><b class="'+(s.net>0?'plus':s.net<0?'moins':'')+'">'+money(s.net)+'</b><small>'+(s.roi==null?'—':(s.roi>0?'+':'')+s.roi+' % des dépenses')+'</small></span>'
      +'<svg class="adm2-chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4l4 4-4 4"/></svg></button>'
      +(ouv?'<div class="adm-pf-det"><div class="kpi-grid adm-k4">'
        +admKpi('Évals en cours',s.chActif,s.ch+' évaluations au total')
        +admKpi('Temps pour passer',s.jPasse==null?'—':s.jPasse+' j','en moyenne, '+s.dureesPasse.length+' évals')
        +admKpi('Temps avant de cramer',s.jCrame==null?'—':s.jCrame+' j','en moyenne, '+s.dureesCrame.length+' évals')
        +admKpi('Financés avec payout',s.fiAvecPay+' / '+s.fi,s.fiCrame+' financés cramés')
        +admKpi('Payout moyen',s.payMoy==null?'—':money(s.payMoy),'par versement','green')
        +admKpi('Dépenses',money(s.totDep),s.nDep+' achat'+(s.nDep>1?'s':''),'red')
        +admKpi('Taille préférée',s.taillePref?(isNaN(+s.taillePref)?esc(String(s.taillePref)):cpfK(+s.taillePref)):'—','la plus suivie')
        +(cl?admKpi('Intérêt (30 j)',admNum(cl.g)+' guides',admNum(cl.c)+' codes copiés · '+admNum(cl.s)+' clics site'):'')
        +'</div>'
        +(membres.length?'<h4 class="adm-pf-mt">Les membres qui y tradent</h4><div class="adm-pf-mb">'+membres.slice(0,24).map(function(u){var I=adminIdentite(u);return '<button type="button" class="adm-chip" onclick="admVoirMembre(\''+cpfJs(u.uid)+'\')">'+adminAvatar(I)+'<span>'+esc(I.nom.split('@')[0])+'</span></button>'}).join('')+(membres.length>24?'<span class="adm-chip plus">+'+(membres.length-24)+'</span>':'')+'</div>':'')
        +'</div>':'');
  }).join('');
  var publie=pub&&pub.firmes?Object.keys(pub.firmes).length:0;
  return admBarreHaut()+admAvert()+admHeroFirmes(S)
  +admSec('Par prop firm','<div class="adm-bar2"><div class="adm-tri"><span class="adm-lab">Trier par</span><div class="adm-seg" role="radiogroup" aria-label="Trier les prop firms">'+tris.map(function(t){return '<button type="button" role="radio" aria-checked="'+(tri===t[0])+'" class="'+(tri===t[0]?'on':'')+'" onclick="adm.pfTri=\''+t[0]+'\';admRender()">'+t[1]+'</button>'}).join('')+'</div></div>'
      +'<button type="button" class="settings-btn" onclick="admCsvFirmes()">'+admIco('csv')+'Exporter (CSV)</button></div>'
      +'<div class="adm-pf-th"><span></span><span>Firme</span><span>Comptes</span><span>Réussite des évals</span><span>Coût d’un financé</span><span>Payouts</span><span>Net</span><span></span></div>'
      +(lignes||'<p class="cpf-adm-n">Aucun compte suivi pour l’instant.</p>'),
      'Un clic sur une firme : ses délais, ses financés, son payout moyen et les membres qui y tradent. « Coût d’un financé » : ce que les membres y ont dépensé pour chaque évaluation passée.')
  +admSec('Dans le comparateur','<div class="adm-pubrow"><div><b>Seuil : '+adm.seuil+' évaluations terminées minimum</b><p class="cpf-adm-n">Seules les firmes assez suivies s’affichent, sans aucun nom de membre : taux de réussite, nombre de comptes suivis, payout moyen.'
        +(publie?' Publié pour '+publie+' firme'+(publie>1?'s':'')+(pub.le?' le '+esc(cpfDateFr(pub.le)):'')+'.':' Rien n’est publié pour l’instant.')+'</p></div>'
      +'<div class="adm-pubb">'+cpfChoixSeuil()+'<button type="button" class="settings-btn settings-btn-primary" onclick="admPublierStats()">Publier les statistiques</button>'
      +(publie?'<button type="button" class="settings-btn cpf-danger" onclick="admRetirerStats()">Retirer</button>':'')+'</div></div>',
      'Les guides et le comparateur affichent « Chez les membres Minotor » pour chaque firme publiée.');
}
function cpfChoixSeuil(){
  return '<div class="cpf-seg adm-seuil" role="radiogroup" aria-label="Seuil">'+[3,5,10,20].map(function(n){return '<button type="button" role="radio" aria-checked="'+(adm.seuil===n)+'" class="'+(adm.seuil===n?'on':'')+'" onclick="adm.seuil='+n+';admRender()">'+n+'</button>'}).join('')+'</div>';
}
async function admPublierStats(){
  var S=admStatsFirmes().filter(function(s){return s.f&&(s.chPasse+s.chCrame)>=adm.seuil}), o={};
  S.forEach(function(s){o[s.id]={reussite:s.reussite,evals:s.chPasse+s.chCrame,comptes:s.comptes,membres:s.nMembres,payMoy:s.payMoy==null?null:Math.round(s.payMoy),nPay:s.nPay,jPasse:s.jPasse}});
  if(!await cpfDialogue({titre:'Publier les statistiques ?',texte:S.length?S.length+' firme'+(S.length>1?'s':'')+' ont au moins '+adm.seuil+' évaluations terminées : '+S.map(function(s){return s.nom}).join(', ')+'. Les membres verront leur taux de réussite dans les guides.':'Aucune firme n’atteint le seuil de '+adm.seuil+' évaluations terminées : rien ne sera affiché.',ok:'Publier'}))return;
  try{var F=window.fbFns;await F.setDoc(F.doc(window.fbDb,'firmes','_stats'),{le:admJour(),seuil:adm.seuil,firmes:o});await cpfCharger(true);admRender();if(typeof sfToast==='function')sfToast('Statistiques publiées')}
  catch(e){cpfDialogue({titre:'Publication impossible',texte:e.code==='permission-denied'?'Firestore refuse l’écriture dans « firmes ».':(e.message||String(e)),ok:'Fermer',seul:true})}
}
async function admRetirerStats(){
  if(!await cpfDialogue({titre:'Retirer les statistiques ?',texte:'Le bloc « Chez les membres Minotor » disparaît des guides et du comparateur.',ok:'Retirer',danger:true}))return;
  try{var F=window.fbFns;await F.deleteDoc(F.doc(window.fbDb,'firmes','_stats'));await cpfCharger(true);admRender()}catch(e){}
}

/* ─── 5. COMMUNAUTÉ : l'engagement et la modération ─── */
function admCommunaute(){
  var M=admMembres(), Pb=adminPublic||{}, posts=adm.d.posts||[], rep=adm.d.reports||[];
  var auteurs={};posts.forEach(function(p){var a=auteurs[p.uid]=auteurs[p.uid]||{uid:p.uid,pseudo:p.pseudo,n:0,resp:0,com:0};a.n++;a.resp+=admLikes(p);a.com+=p.nCom||0});
  var top=Object.keys(auteurs).map(function(k){return auteurs[k]}).sort(function(a,b){return b.n-a.n||b.resp-a.resp}).slice(0,6);
  var parSem={};posts.forEach(function(p){var s=admSemaine(admJourDe(p.cree));parSem[s]=(parSem[s]||0)+1});
  var sem=admListeSemaines(12), pS=sem.map(function(s,i){return {lab:'Semaine du '+admDateCourte(s),court:i%3===0?admDateCourte(s).replace(/ \d+$/,''):'',v:parSem[s]||0,fort:i===sem.length-1}});
  var postHTML=function(p,signal){
    var d=new Date(p.cree||0), u=M.find(function(x){return x.uid===p.uid}), I=u?adminIdentite(u):{initiales:String(p.pseudo||'?').slice(0,2).toUpperCase(),av:''};
    var nR=admLikes(p), nC=p.nCom||0;
    return '<article class="adm-post'+(signal?' sig':'')+'">'
      +'<div class="adm-post-g">'+adminAvatar(I)+'</div>'
      +'<div class="adm-post-c"><div class="adm-post-h"><b>'+esc(p.pseudo||'Anonyme')+'</b><small>'+admRelatif(admJourDe(p.cree))+' · '+d.toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'})+'</small></div>'
        +(signal?'<div class="adm-sig"><span class="adm-sig-b">Signalé</span><span>« '+esc(signal.raison||'sans raison')+' »</span></div>':'')
        +'<p>'+esc(String(p.texte||'').slice(0,320))+(String(p.texte||'').length>320?'…':'')+'</p>'
        +'<div class="adm-post-k"><span>'+admIco('feu')+nR+' like'+(nR>1?'s':'')+'</span><span>'+admIco('bulle')+nC+' commentaire'+(nC>1?'s':'')+'</span>'+(p.type==='seance'?'<span>'+admIco('seance')+'séance jointe</span>':'')+(p.img?'<span>'+admIco('fiche')+'image</span>':'')+'</div></div>'
      +'<div class="adm-post-a">'+(signal?'<button type="button" class="adm-b" onclick="admIgnorer(\''+cpfJs(signal.id)+'\')">'+admIco('ok')+'Ignorer</button>':'')
        +'<button type="button" class="adm-b ko" onclick="admSupprimerPost(\''+cpfJs(p.id)+'\')" aria-label="Supprimer le post">'+admIco('poub')+'Supprimer</button></div></article>';
  };
  var sigs=rep.map(function(r){var p=posts.find(function(x){return x.id===r.pid});return p?postHTML(p,r):'<div class="adm-post sig"><div class="adm-sig"><span class="adm-sig-b">Signalé</span><span>post introuvable (déjà supprimé ?) : « '+esc(r.raison||'')+' »</span></div><div class="pf-pied cpf-pied-g"><button type="button" class="settings-btn" onclick="admIgnorer(\''+cpfJs(r.id)+'\')">Classer</button></div></div>'}).join('');
  // L'engagement
  var nP=posts.length||1, resp=posts.reduce(function(t,p){return t+admLikes(p)},0), com=posts.reduce(function(t,p){return t+(p.nCom||0)},0);
  var seance=posts.filter(function(p){return p.type==='seance'}).length, img=posts.filter(function(p){return p.img}).length, sans=posts.filter(function(p){return !admLikes(p)&&!(p.nCom||0)}).length;
  var pseudos=M.filter(function(u){return (u.data||{}).social&&String(u.data.social.pseudo||'').trim()}).length;
  var eng=admKv([
    {sf:'heart',l:'Likes par post',v:posts.length?admVirg(resp/nP,1):'—'},
    {sf:'chat_bubble',l:'Commentaires par post',v:posts.length?admVirg(com/nP,1):'—'},
    {sf:'calendar_today',l:'Posts avec une séance jointe',v:posts.length?Math.round(seance/nP*100)+' % <small>'+admNum(seance)+'</small>':'—'},
    {sf:'photo',l:'Posts avec une image',v:posts.length?Math.round(img/nP*100)+' % <small>'+admNum(img)+'</small>':'—'},
    {sf:'tray',l:'Posts sans réaction',v:posts.length?Math.round(sans/nP*100)+' % <small>'+admNum(sans)+'</small>':'—',c:sans/nP>.5?'ora':''},
    {sf:'person_2',l:'Membres avec un pseudo',v:admNum(pseudos)+' <small>'+(admPct(pseudos,M.length)||0)+' % des membres</small>'}
  ]);
  var best=posts.map(function(p){return {p:p,s:admLikes(p)+(p.nCom||0)*2}}).filter(function(x){return x.s}).sort(function(a,b){return b.s-a.s}).slice(0,5);
  var suivis=Object.keys(Pb).map(function(k){return {uid:k,n:admAbonnes(k)}}).filter(function(x){return x.n}).sort(function(a,b){return b.n-a.n}).slice(0,5);
  var rang=function(L,f,vide){return L.length?'<ol class="adm-rang">'+L.map(function(x,i){return '<li><em>'+(i+1)+'</em>'+f(x)+'</li>'}).join('')+'</ol>':'<p class="cpf-adm-n">'+vide+'</p>'};
  var lienUid=function(uid,pseudo,droite){var u=M.find(function(x){return x.uid===uid});return u?admMembreLien(u,droite):'<div class="adm-ml"><span><b>'+esc(pseudo||uid)+'</b><small>'+esc(droite)+'</small></span></div>'};
  var engagement='<div class="adm-3col">'
    +'<section class="adm-box">'+admBoxH('coeur','L’engagement','<span>sur les '+admNum(posts.length)+' derniers posts</span>')+eng+'</section>'
    +'<section class="adm-box">'+admBoxH('etoile','Les posts qui marchent','<span>likes et commentaires</span>','Le score d’un post : ses likes, plus deux fois ses commentaires.')
      +rang(best,function(x){var p=x.p,nR=admLikes(p);return lienUid(p.uid,p.pseudo,'« '+String(p.texte||'').slice(0,40)+(String(p.texte||'').length>40?'…':'')+' » · '+nR+' like'+(nR>1?'s':'')+' · '+admPl(p.nCom||0,'commentaire'))},'Pas encore de réaction.')+'</section>'
    +'<section class="adm-box">'+admBoxH('membres','Les plus suivis','<span>abonnés</span>')
      +rang(suivis,function(x){var p=Pb[x.uid]||{};return lienUid(x.uid,p.pseudo,admPl(x.n,'abonné'))},'Personne ne suit encore personne.')+'</section>'
  +'</div>';
  return admBarreHaut()+admAvert()+admHeroCommu()
  +(rep.length?admSec('Signalements à traiter','<div class="adm-posts">'+sigs+'</div>','Ignorer garde le post ; Supprimer le retire du Fil pour tout le monde.'):'')
  +engagement
  +'<div class="adm-graphs un adm-seul">'+admCarteGraph('Posts par semaine',admNum(pS[pS.length-1].v),'cette semaine · 12 dernières semaines',admBarres(pS,{W:1100,H:200,titre:'Posts par semaine',unite:'posts'}),admTableau(pS))+'</div>'
  +admSec('Auteurs les plus actifs',top.length?'<ol class="adm-rang">'+top.map(function(a,i){
      return '<li><em>'+(i+1)+'</em>'+lienUid(a.uid,a.pseudo,admPl(a.n,'post')+' · '+admPl(a.resp,'like')+' · '+admPl(a.com,'commentaire'))+'</li>'}).join('')+'</ol>':'<p class="cpf-adm-n">Pas encore de post.</p>')
  +admSec('Posts récents','<div class="adm-posts">'+(posts.slice(0,30).map(function(p){return postHTML(p,null)}).join('')||'<p class="cpf-adm-n">Pas encore de post.</p>')+'</div>','Les 30 derniers ; un post supprimé disparaît du fil pour tout le monde.');
}
async function admSupprimerPost(pid){
  var p=(adm.d.posts||[]).find(function(x){return x.id===pid}); if(!p)return;
  if(!await cpfDialogue({titre:'Supprimer ce post ?',texte:'Le post de '+(p.pseudo||'ce membre')+' disparaît du fil pour tout le monde, avec son image.',ok:'Supprimer',danger:true}))return;
  try{
    var F=window.fbFns;
    if(p.img)await F.deleteDoc(F.doc(window.fbDb,'postImg',pid)).catch(function(){});
    await F.deleteDoc(F.doc(window.fbDb,'posts',pid));
    for(var r of (adm.d.reports||[]).filter(function(s){return s.pid===pid}))await F.deleteDoc(F.doc(window.fbDb,'reports',r.id)).catch(function(){});
    adm.d.posts=adm.d.posts.filter(function(x){return x.id!==pid}); adm.d.reports=adm.d.reports.filter(function(s){return s.pid!==pid});
    if(typeof soc!=='undefined'){soc.posts=null;soc.signaux=null}
    admRender();
  }catch(e){cpfDialogue({titre:'Suppression impossible',texte:e.message||String(e),ok:'Fermer',seul:true})}
}
async function admIgnorer(rid){
  try{var F=window.fbFns;await F.deleteDoc(F.doc(window.fbDb,'reports',rid));adm.d.reports=adm.d.reports.filter(function(s){return s.id!==rid});if(typeof soc!=='undefined')soc.signaux=null;admRender()}
  catch(e){cpfDialogue({titre:'Action impossible',texte:e.message||String(e),ok:'Fermer',seul:true})}
}

/* ─── 6. COMPARATEUR : à surveiller (au-dessus de la liste des firmes), puis l'intérêt des membres (en dessous) ─── */
function admSanteComparateur(){
  if(!adm.d){if(!adm.charge)admCharger();return ''}
  var F=cpfFirmes(true), auj=cpfAujourdhui();
  var vieilles=F.filter(function(f){return !f.majLe||admJoursDepuis(f.majLe)>30});
  var promos=[];F.forEach(function(f){(f.evals||[]).forEach(function(p){(p.tailles||[]).forEach(function(l){if(cpfPromoActive(l)&&l.fin){var d=cpfFinDate(l.fin),n=Math.round((Date.parse(d)-Date.parse(auj))/864e5);if(n>14)return;
    var x=promos.find(function(y){return y.f===f&&y.code===l.code});
    if(!x)promos.push({f:f,d:d,n:n,code:l.code,nb:1,fins:[d]});
    else{if(x.fins.indexOf(d)<0){x.fins.push(d);x.nb++}if(n<x.n){x.n=n;x.d=d}}}})})});
  promos.sort(function(a,b){return a.n-b.n});
  return '<div class="adm-2col">'
    +admSec('Fiches à revérifier','<p class="cpf-adm-n">Non mises à jour depuis plus de 30 jours : un clic ouvre la fiche.</p>'
      +(vieilles.length?'<div class="adm-ll">'+vieilles.map(function(f){return '<button type="button" class="adm-ml" onclick="cpfAdmOuvrir(\''+cpfJs(f.id)+'\')">'+cpfLogo(f,'sm')+'<span><b>'+esc(f.nom)+'</b><small>Mise à jour '+(f.majLe?admRelatif(f.majLe):'inconnue')+'</small></span></button>'}).join('')+'</div>'
        :'<div class="adm-todo-ok"><span>'+admIco('ok')+'</span><div><b>Toutes les fiches sont à jour</b><small>Chacune a moins de 30 jours.</small></div></div>'))
    +admSec('Promos qui se terminent','<p class="cpf-adm-n">Dans les 14 prochains jours : code et prix à revoir.</p>'
      +(promos.length?'<div class="adm-ll">'+promos.map(function(x){return '<button type="button" class="adm-ml" onclick="cpfAdmOuvrir(\''+cpfJs(x.f.id)+'\')">'+cpfLogo(x.f,'sm')+'<span><b>'+esc(x.f.nom)+(x.code?' · '+esc(x.code):'')+'</b><small>'+(x.n<0?'terminée':x.n===0?'dernier jour':'encore '+x.n+' j')+' · fin le '+esc(cpfDateCourte(x.d))+(x.nb>1?' · '+x.nb+' dates selon la formule':'')+'</small></span></button>'}).join('')+'</div>'
        :'<div class="adm-todo-ok"><span>'+admIco('ok')+'</span><div><b>Aucune promo ne se termine</b><small>Rien dans les 14 prochains jours.</small></div></div>'))
  +'</div>';
}
/* De la visite au site d'une firme : l'entonnoir des 30 derniers jours, puis firme par firme. */
function admComparateurInteret(){
  if(!adm.d)return '';
  var F=cpfFirmes(true), C=admClics(30), G=admSomme(C.guide), K=admSomme(C.code), Si=admSomme(C.site);
  var clics=F.map(function(f){return {f:f,g:C.guide[f.id]||0,c:C.code[f.id]||0,s:C.site[f.id]||0}}).map(function(x){x.t=x.g+x.c+x.s;return x}).filter(function(x){return x.t>0}).sort(function(a,b){return b.t-a.t});
  var et=[['oeil','Visites du comparateur',C.vue],['fiche','Guides ouverts',G],['promo','Codes promo copiés',K],['dollar','Clics vers les sites',Si]];
  var ent='<div class="adm-ent">'+et.map(function(e,i){var av=i?et[i-1][2]:0;return '<div class="adm-ent-e"><span class="adm-ki">'+admIco(e[0])+'</span><small>'+e[1]+'</small><b>'+admNum(e[2])+'</b>'
    +(i?'<em data-tip="'+esc('Pour 100 '+et[i-1][1].toLowerCase()+' : '+(av?Math.round(e[2]/av*100):0))+'">'+(av?Math.round(e[2]/av*100)+' % de l’étape d’avant':'—')+'</em>':'<em>'+admPl(C.cmp,'comparaison')+'</em>')+'</div>'}).join('')+'</div>';
  var maxc=Math.max.apply(null,clics.map(function(x){return x.t}).concat([1]));
  var table=clics.length?'<div class="adm-cl"><div class="adm-cl-th"><span></span><span>Firme</span><span></span><span>Guides</span><span>Codes</span><span>Sites</span><span>Clic / guide</span></div>'
    +clics.map(function(x){return '<button type="button" class="adm-cl-r" onclick="cpfAdmOuvrir(\''+cpfJs(x.f.id)+'\')">'+cpfLogo(x.f,'sm')+'<span class="adm-cl-n"><b>'+esc(x.f.nom)+'</b><small>'+admPl(x.t,'clic')+'</small></span>'
      +'<span class="adm-bl-g" aria-hidden="true"><i class="neu" style="width:'+(x.t/maxc*100).toFixed(0)+'%"></i></span>'
      +'<span data-l="Guides">'+admNum(x.g)+'</span><span data-l="Codes">'+admNum(x.c)+'</span><span data-l="Sites">'+admNum(x.s)+'</span>'
      +'<span data-l="Clic / guide">'+(x.g?Math.round(x.s/x.g*100)+' %':'—')+'</span></button>'}).join('')+'</div>'
    :'<div class="adm-vide"><span>'+admIco('feu')+'</span><b>Pas encore de clic sur 30 jours</b><small>Guides ouverts, codes copiés et visites des sites s’afficheront ici, firme par firme.</small></div>';
  var H=(adm.d.histo||[]).slice().sort(function(a,b){return b.date-a.date}).slice(0,12);
  var nomF=function(id){var f=cpfFirme(id);return f?f.nom:id};
  return admSec('De la visite au site d’une firme',ent+table,'Sur 30 jours, sans nom : ce que les membres font dans le comparateur. « Clic / guide » : pour 100 guides ouverts, combien de clics vers le site de la firme.',
      '<button type="button" class="settings-btn" onclick="admCsvClics()">'+admIco('csv')+'Exporter les clics (CSV)</button>')
  +(H.length?admSec('Journal des modifications','<div class="adm-journal">'+H.map(function(h){return '<div><b>'+esc(nomF(h.id))+'</b><span>'+(h.supprime?'supprimée':'enregistrée')+' par '+esc(h.par||'?')+'</span><small>'+new Date(h.date).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Paris'})+'</small></div>'}).join('')+'</div>','Les 12 derniers enregistrements, toutes firmes confondues.'):'');
}

/* ─── Exports CSV ─── */
function admCsv(nom,lignes){
  var t=lignes.map(function(l){return l.map(function(v){v=v==null?'':String(v);return /[";\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(';')}).join('\n');
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+t],{type:'text/csv;charset=utf-8'}));a.download=nom+'-'+admJour()+'.csv';document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);
}
function admCsvMembres(){
  admCsv('membres',[['E-mail','Pseudo','Identifiant','Inscrit le','Vu le','Jours actifs (30 j)','Comptes','Actifs','Passés','Cramés','Payouts','Total payouts','Dépenses','Total dépenses','Net','Onboarding','Séances','Dernière séance','Trades du carnet','Fonctions utilisées','Étape du parcours','Taille du document (Ko)','Comptes démo']].concat(admMembres().map(function(u){
    var R=adminResumeCompte(u.data),p=admPres(u.uid)||{},L=admLecture(u);
    return [u.data.__email||'',(u.data.social&&u.data.social.pseudo)||'',u.uid,p.creeLe||'',p.vuLe||'',admNbJours(u.uid,30),R.n,R.actifs,R.passes,R.crames,R.payouts,R.totPay.toFixed(2),R.depenses,R.totDep.toFixed(2),R.net.toFixed(2),u.data.onboarded?'oui':'non',
      L.jours.length,L.derSeance,L.trades,L.nFx,ADM_ETAPES[admEtape(u)].t,Math.round(L.taille/1024),R.demo||0];
  })));
}
function admCsvFirmes(){
  admCsv('prop-firms-membres',[['Firme','Membres','Comptes','Évals','Passées','Cramées','En cours','Réussite %','Financés','Financés cramés','Financés avec payout','Payouts','Total payouts','Dépenses','Total dépenses','Net','Rentabilité %','Coût d’un financé','Jours pour passer','Jours avant de cramer']].concat(admStatsFirmes().map(function(s){
    return [s.nom,s.nMembres,s.comptes,s.ch,s.chPasse,s.chCrame,s.chActif,s.reussite,s.fi,s.fiCrame,s.fiAvecPay,s.nPay,s.totPay.toFixed(2),s.nDep,s.totDep.toFixed(2),s.net.toFixed(2),s.roi,s.coutFi==null?'':s.coutFi.toFixed(2),s.jPasse,s.jCrame];
  })));
}
function admCsvClics(){
  var L=[['Jour','Type','Clé','Nombre']];
  ((adm.d&&adm.d.evts)||[]).slice().sort(function(a,b){return a.id<b.id?-1:1}).forEach(function(e){['vue','guide','code','site','cmp','sessions','pages','appareil','heure'].forEach(function(t){Object.keys(e[t]||{}).forEach(function(k){L.push([e.id,t,k,e[t][k]])})})});
  admCsv('clics-et-visites',L);
}
