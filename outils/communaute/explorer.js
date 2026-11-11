/* ══════════════════════════════════════════════════════════════════════
   LA COMMUNAUTÉ — EXPLORER (outils/communaute/explorer.js)
   Demande de l'utilisateur, 18 octobre 2026 : « une section en mode explorer comme sur Instagram, où seront
   mis en avant les profils les plus populaires ou performants » et « trouver les personnes selon leur numéro
   de téléphone ou leur emplacement, comme Strava : Trouver vos traders ». Refait le 19 octobre 2026 (« améliore la
   partie Explorer, fais quelque chose d'exceptionnel, c'est assez basique ») :
     · En tête, « Explorer » et Trouver vos traders : par pseudo, ville ou style (sans quitter le champ) ; par numéro
       de téléphone (annuaire/{empreinte} : seule l'empreinte SHA-256 du numéro est écrite, lisible une à une, jamais
       listée ; chacun choisit de lier le sien) ; autour de moi (la position arrondie à 0,1°, une dizaine de
       kilomètres, publiée seulement si on le choisit — sinon la ville du profil) ; depuis les contacts du
       téléphone (Contact Picker d'Android : les numéros ne quittent pas l'appareil, seules leurs empreintes
       sont cherchées).
     · À la une : les histoires du jour en grandes cartes qui défilent seules (en direct, la séance du jour, le payout
       de la semaine, le trader de la semaine, l'analyse qui fait parler, le challenge validé).
     · Des traders à découvrir : Pour toi, les plus suivis, les plus performants (jamais un montant).
     · Par prop firm : qui trade où ; une feuille par firme (ses traders, leurs publications, son guide).
     · À explorer : la mosaïque des publications qui font réagir sur 30 jours, filtrée (une grande tuile de temps en
       temps, comme Instagram) ; un clic ouvre la publication en grand.
   Styles : explorer.css. Test : cminsta.mjs.
   ══════════════════════════════════════════════════════════════════════ */
var EX={mode:'',q:'',tel:'',telRes:null,telMoiErr:'',geo:null,geoErr:'',geoEnCours:false,contacts:null};

/* ═══ LE PROFIL PUBLIC (socPublier d'index.html, plus la position choisie) ═══
   Une règle qui refuse un champ nouveau : on republie sans lui (la position), puis sans les autres champs
   facultatifs — jamais on ne perd la bio, la ville ou les abonnements parce qu'un champ neuf est refusé. */
async function socPublier(){
  if(!currentUser||adminVueActive())return;
  var d0=getUserData();
  if(d0&&String((currentUser&&currentUser.email)||'').toLowerCase()==='hichemgff@gmail.com'&&(!d0.social||d0.social.prive===undefined)){
    d0.social=Object.assign({pseudo:'',visible:false},d0.social,{prive:true});
    saveUserData(d0);
  }
  var P=socProfil(), F=window.fbFns, prive=!!P.prive;
  var ecrire=async function(chemin,L){
    for(var i=0;i<L.length;i++){
      try{await F.setDoc(F.doc(window.fbDb,chemin[0],chemin[1]),L[i]);return true}
      catch(e){if(e.code!=='permission-denied'||i===L.length-1)throw e}
    }
  };
  try{
    var PT=socPartageDe(getUserData());
    var base={pseudo:prive?'Privé':(P.pseudo||'Anonyme'),jours:prive?{}:PT.jours,maj:Date.now()};
    await ecrire(['partage',currentUser.uid],[Object.assign({cmp:PT.cmp,story:PT.story},base),base]);
  }catch(e){console.error('partage:',e)}
  if(prive){
    var vide={pseudo:P.pseudo||'Trader',visible:false,stats:{pay:0,jours:{}},maj:Date.now()};
    var mini0=typeof sfMini==='function'?sfMini():'';
    var pubP=Object.assign({prive:true,suivis:(P.suivis||[]).slice(0,500),autorises:(P.autorises||[]).slice(0,500)},mini0?{av:mini0}:{},vide);
    await ecrire(['public',currentUser.uid],[pubP,vide]);
    if(P.pseudo){
      var PT2=socPartageDe(getUserData());
      var complet={pseudo:P.pseudo,stats:socStats(getUserData()||{}),jours:PT2.jours,cmp:PT2.cmp,story:PT2.story,maj:Date.now()};
      if(P.bio)complet.bio=String(P.bio).slice(0,160);
      if(P.ville)complet.ville=String(P.ville).slice(0,40);
      if(P.tags&&P.tags.length)complet.tags=P.tags.slice(0,8);
      if(P.couv)complet.couv=P.couv|0;
      if(typeof spFirmesMoi==='function'){complet.firmes=spFirmesMoi();var dp0=spDepuisMoi();if(dp0)complet.depuis=dp0}
      if(Array.isArray(P.epingles)&&P.epingles.length)complet.epingles=P.epingles.slice(0,3);
      try{await F.setDoc(F.doc(window.fbDb,'prive',currentUser.uid),complet)}
      catch(e){console.warn('profil privé : collection « prive » refusée par les règles Firestore',e.code)}
    }
    return;
  }
  if(!P.pseudo)return;
  var pub={pseudo:P.pseudo,visible:!!P.visible,stats:socStats(getUserData()||{}),maj:Date.now()};
  var mini=typeof sfMini==='function'?sfMini():'', plus={};
  if(mini)plus.av=mini;
  if(P.bio)plus.bio=String(P.bio).slice(0,160);
  if(P.ville)plus.ville=String(P.ville).slice(0,40);
  if(P.tags&&P.tags.length)plus.tags=P.tags.slice(0,8);
  if(P.couv)plus.couv=P.couv|0;
  plus.suivis=(P.suivis||[]).slice(0,500);
  if(typeof spFirmesMoi==='function'){plus.firmes=spFirmesMoi();var dp=spDepuisMoi();if(dp)plus.depuis=dp}
  // Ses publications épinglées en tête de son mur (vivant.js), trois au plus.
  if(Array.isArray(P.epingles)&&P.epingles.length)plus.epingles=P.epingles.slice(0,3);
  // Le Pass (pass-donnees.js) : son niveau, son alpha de la saison, ce qu'il porte.
  if(typeof psPublic==='function'){try{var ps=psPublic();if(ps)plus.pass=ps}catch(e){}}
  var neuf={};
  if(P.geoOn&&P.geo&&isFinite(P.geo.la)&&isFinite(P.geo.lo))neuf.geo={la:Math.round(P.geo.la*10)/10,lo:Math.round(P.geo.lo*10)/10};
  var L=[Object.assign({},pub,plus),pub];
  if(Object.keys(neuf).length)L.unshift(Object.assign({},pub,plus,neuf));
  await ecrire(['public',currentUser.uid],L);
}

/* ═══ LA PAGE ═══
   Refaite le 19 octobre 2026 (demande de l'utilisateur : « améliore la partie Explorer, fais quelque chose
   d'exceptionnel, c'est assez basique »), au langage d'Apple et à l'esprit d'Instagram :
     · « Explorer » et « Trouver vos traders » en tête (la recherche et les trois autres façons) ;
     · « À la une » : les histoires du jour en grandes cartes qui défilent seules (à la manière des cartes Aujourd'hui de
       l'App Store) — qui est en direct, la séance du jour, le payout de la semaine, le trader de la semaine, l'analyse
       qui fait parler, le challenge validé — ; le point du moment se remplit, le survol, le focus ou un geste arrêtent
       le défilement, et le bouton pause ;
     · « Des traders à découvrir » : Pour toi (ceux que suivent tes abonnements, qui tradent chez tes prop firms, avec
       ton style, dans ta ville), les plus suivis, les plus performants — leurs 4 dernières semaines en pastilles,
       jamais un montant ;
     · « Par prop firm » : qui trade où dans la communauté ; une feuille par firme (ses traders, leurs publications,
       son guide) ;
     · « À explorer » : la mosaïque, filtrée (Tout, Séances, Payouts, Analyses, Vérifiées, les tags du moment). */
Object.assign(CM_IC,{
  pause:'<rect class="p" x="6.4" y="5" width="3.8" height="14" rx="1.3"/><rect class="p" x="13.8" y="5" width="3.8" height="14" rx="1.3"/>',
  jouer:'<path class="p" d="M8.2 5.1v13.8a.9.9 0 0 0 1.37.77l10.6-6.9a.9.9 0 0 0 0-1.53L9.57 4.33A.9.9 0 0 0 8.2 5.1z"/>',
  direct:'<circle class="p" cx="12" cy="12" r="2.3"/><path d="M8.3 8.3a5.3 5.3 0 0 0 0 7.4M15.7 8.3a5.3 5.3 0 0 1 0 7.4M5.5 5.5a9.2 9.2 0 0 0 0 13M18.5 5.5a9.2 9.2 0 0 1 0 13"/>',
  tag:'<path d="M3.5 12.6V4.8c0-.7.6-1.3 1.3-1.3h7.8l8 8a1.3 1.3 0 0 1 0 1.8l-7 7a1.3 1.3 0 0 1-1.8 0z"/><circle cx="8" cy="8" r="1.4"/>'
});
var EX_TR=[['toi','Pour toi'],['pop','Les plus suivis'],['perf','Les plus performants']];
var EX_FILTRES=[['tout','Tout','etincelle'],['seance','Séances','courbe'],['payout','Payouts','payout'],['analyse','Analyses','globe'],['verif','Vérifiées','verifie']];
var EX_UNE_S=8; // secondes d'une carte « À la une »

function exRendre(host){
  sfIndexer();
  var D=exDonnees(); EX.D=D;
  var q=document.getElementById('ex-q'), foc=!!(q&&document.activeElement===q), pos=q?q.selectionStart:0;
  // Un rail garde son défilement quand la page se redessine (après « Suivre », par exemple) ; « À la une » reprend sa
  // carte du moment (EX.une, exUneLier).
  var sc={}; host.querySelectorAll('.cm-xp [data-k]:not(.cm-xp-une) .cm-xp-r').forEach(function(r){sc[r.closest('[data-k]').dataset.k]=r.scrollLeft});
  var arrivee=!host.querySelector('.cm-xp')&&!cmCalme();
  host.innerHTML='<div class="cm-xp'+(arrivee?' cm-xp-arr':'')+'" data-casse="non">'
    +exTeteHTML()
    +exUneHTML(D)
    +(typeof cmrRangHTML==='function'?cmrRangHTML('explorer'):'')
    +exTradersHTML(D)
    +exFirmesHTML(D)
    +exMosaiqueHTML(D)
  +'</div>';
  host.querySelectorAll('.cm-xp [data-k]:not(.cm-xp-une) .cm-xp-r').forEach(function(r){var v=sc[r.closest('[data-k]').dataset.k];if(v){r.style.scrollBehavior='auto';r.scrollLeft=v;r.style.scrollBehavior=''}});
  if(foc){var q2=document.getElementById('ex-q');if(q2){q2.focus();try{q2.setSelectionRange(pos,pos)}catch(_){}}}
  socImages();
  exRangs();
  cmTuilesVoir(host);
  exUneLier(host);
  if(arrivee)setTimeout(function(){var x=host.querySelector('.cm-xp-arr');if(x)x.classList.remove('cm-xp-arr')},1400);
}

/* ═══ LES DONNÉES ═══ */
// Une prop firm, où qu'elle soit écrite (« Apex », « Apex Trader Funding », « APEX 50K ») : celle du comparateur.
function exFirmeDe(nom){var C=typeof jdFirmeCanon==='function'?jdFirmeCanon(nom):null, f=C?C.f:(typeof cpfPfTrouver==='function'?cpfPfTrouver(nom):null);return f?{k:'id:'+f.id,nom:f.nom,id:f.id}:{k:'n:'+sfNorm(nom),nom:String(nom||'').trim(),id:''}}
function exFirmeCle(nom){return exFirmeDe(nom).k}
function exPub(uid){return (soc.public||[]).find(function(x){return x.uid===uid})||null}
function exDonnees(){
  var moi=sfMoi(), S=socProfil(), m=todayISO().slice(0,7), d14=svIsoDec(todayISO(),-13), eng={}, pub={};
  (soc.posts||[]).forEach(function(p){
    if(!p||sfPrive(p.uid))return;
    eng[p.uid]=(eng[p.uid]||0)+sfLikes(p).length+2*(p.nCom||0)+3*cmRepartages(p)+cmNotes(p).length;
    pub[p.uid]=(pub[p.uid]||0)+1;
  });
  var PU={}; (soc.public||[]).forEach(function(u){if(u&&u.uid)PU[u.uid]=u});
  var mesSuivis=(S.suivis||[]).slice(), mesF=(typeof spFirmesMoi==='function'?spFirmesMoi():[]).map(exFirmeCle), mesT=(S.tags||[]).map(sfNorm), maV=exVille(S.ville);
  var X=(soc.public||[]).filter(function(u){return u&&u.uid!==moi&&u.pseudo&&u.pseudo!=='Privé'&&!u.prive&&!sfPrive(u.uid)}).map(function(u){
    var J=(u.stats&&u.stats.jours)||{}, pay=0, v=0, s=0, act=0;
    Object.keys(J).forEach(function(i){var j=J[i]||{};if(i>=d14&&Number(j.pnl))act++;if(i.slice(0,7)!==m)return;if(Number(j.pay)>0)pay+=Number(j.pn)||1;if(Number(j.pnl)){s++;if(j.pnl>0)v++}});
    var ab=spAbonnes(u.uid).length, ser=sfSerie(J);
    var communs=mesSuivis.filter(function(x){return x!==u.uid&&x!==moi&&PU[x]&&!PU[x].prive&&(PU[x].suivis||[]).indexOf(u.uid)>=0});
    var fC=(u.firmes||[]).filter(function(f){return mesF.indexOf(exFirmeCle(f))>=0});
    var tC=(u.tags||[]).filter(function(t){return mesT.indexOf(sfNorm(t))>=0});
    var vC=!!maV&&exVille(u.ville)===maV, suivi=sfEtatSuivi(u.uid).on;
    return {u:u,ab:ab,eng:eng[u.uid]||0,pub:pub[u.uid]||0,pay:pay,v:v,s:s,ser:ser,act:act,communs:communs,fC:fC,tC:tC,vC:vC,suivi:suivi,
      pop:ab*3+(eng[u.uid]||0)+(pub[u.uid]||0),perf:pay*100+ser*6+v*2,
      toi:communs.length*4+fC.length*2+tC.length*1.5+(vC?2:0)+Math.min(ab,10)*.3+(act?1:0)};
  });
  var pop=X.filter(function(x){return x.pop>0}).sort(function(a,b){return b.pop-a.pop||b.ab-a.ab||a.u.pseudo.localeCompare(b.u.pseudo)}).slice(0,12);
  var perf=X.filter(function(x){return x.perf>0}).sort(function(a,b){return b.perf-a.perf||a.u.pseudo.localeCompare(b.u.pseudo)}).slice(0,12);
  // Pour toi : ceux qu'on ne suit pas encore, de ce qui nous rapproche ; complété par les plus actifs.
  var toi=X.filter(function(x){return !x.suivi&&x.toi>=1.5}).sort(function(a,b){return b.toi-a.toi||b.pop-a.pop||a.u.pseudo.localeCompare(b.u.pseudo)}).slice(0,12);
  if(toi.length<6)X.filter(function(x){return !x.suivi&&toi.indexOf(x)<0&&(x.pop>0||x.perf>0||x.act)})
    .sort(function(a,b){return (b.pop+b.perf)-(a.pop+a.perf)||a.u.pseudo.localeCompare(b.u.pseudo)}).slice(0,6-toi.length).forEach(function(x){toi.push(x)});
  var lim=Date.now()-30*864e5;
  var recents=(soc.posts||[]).filter(function(p){return p&&!sfPrive(p.uid)&&Number(p.cree)>lim&&!cmEnv(p).rp});
  var posts=recents.filter(function(p){return p.uid!==moi})
    .map(function(p){var E=cmEnv(p);return {p:p,sc:sfLikes(p).length*2+(p.nCom||0)*3+cmRepartages(p)*4+cmNotes(p).length*2+(p.img?1:0)+(E.g?2:0)+(E.pay||E.chal?2:0)}})
    .sort(function(a,b){return b.sc-a.sc||Number(b.p.cree)-Number(a.p.cree)}).map(function(x){return x.p}).slice(0,60);
  return {X:X,pop:pop,perf:perf,toi:toi,posts:posts,tags:exTags(recents),firmes:exFirmes(recents),une:exUne(X,recents)};
}
// Les tags du moment : ceux d'au moins deux publications des 30 derniers jours.
function exTags(L){
  var T={};
  L.forEach(function(p){var vu={};String(sfTexte(p)||'').replace(/(^|\s)#([\wÀ-ÿ]{2,30})/g,function(m,a,t){var k=t.toLowerCase();if(vu[k]||/^\d+$/.test(k))return m;vu[k]=1;(T[k]=T[k]||{t:t,n:0}).n++;return m})});
  return Object.keys(T).map(function(k){return {k:k,t:T[k].t,n:T[k].n}}).filter(function(x){return x.n>=2}).sort(function(a,b){return b.n-a.n||a.k.localeCompare(b.k)}).slice(0,6);
}
// Les prop firms de la communauté : leurs traders (les firmes de chaque profil public, la tienne comprise) et ce qui
// a été publié sur elles (un payout, un challenge validé, le graphique d'une séance), sur 30 jours.
function exFirmes(L){
  var M={}, moi=sfMoi(), S=socProfil();
  var ajoute=function(nom,uid){var F=exFirmeDe(nom);if(!F.nom)return;var x=M[F.k]=M[F.k]||{k:F.k,nom:F.nom,id:F.id,uids:[],posts:[],pay:0};if(uid&&x.uids.indexOf(uid)<0)x.uids.push(uid)};
  (soc.public||[]).forEach(function(u){
    if(!u||!u.uid||!u.pseudo||u.pseudo==='Privé'||u.prive||sfPrive(u.uid)||u.uid===moi)return;
    (u.firmes||[]).forEach(function(f){ajoute(f,u.uid)});
  });
  if(!S.prive&&S.pseudo&&typeof spFirmesMoi==='function')spFirmesMoi().forEach(function(f){ajoute(f,moi)});
  L.forEach(function(p){
    var E=cmEnv(p), fs=[];
    if(E.pay&&E.pay.f)fs.push(E.pay.f);
    if(E.chal&&E.chal.f)fs.push(E.chal.f);
    if(E.g&&E.g.f)fs.push(E.g.f);
    var vu={};
    fs.forEach(function(f){var k=exFirmeCle(f);if(vu[k]||!M[k])return;vu[k]=1;M[k].posts.push(p);if(E.pay)M[k].pay++})
  });
  // une firme où tu es seul n'a rien à explorer
  return Object.keys(M).map(function(k){return M[k]}).filter(function(x){return x.uids.some(function(u){return u!==moi})})
    .sort(function(a,b){return b.uids.length-a.uids.length||b.posts.length-a.posts.length||a.nom.localeCompare(b.nom)});
}
// Les histoires du jour : chacune une seule fois, les meilleures de la semaine (sinon du mois).
function exUne(X,L){
  var moi=sfMoi(), L7=L.filter(function(p){return Number(p.cree)>Date.now()-7*864e5}), U=[];
  var sc=function(p){return sfLikes(p).length*2+(p.nCom||0)*3+cmRepartages(p)*4+cmNotes(p).length*2};
  var meilleur=function(f){var a=L7.filter(f);if(!a.length)a=L.filter(f);a=a.filter(function(p){return p.uid!==moi});
    return a.sort(function(x,y){return sc(y)-sc(x)||Number(y.cree)-Number(x.cree)})[0]||null};
  if(typeof cmlListe==='function')cmlListe().filter(function(u){return u!==moi}).slice(0,1).forEach(function(u){U.push({k:'live',uid:u})});
  var s=meilleur(function(p){var E=cmEnv(p);return !!(E.s||E.g)&&cmCat(p)==='seance'&&exPts(E).length>2});
  if(s)U.push({k:'seance',p:s});
  var py=meilleur(function(p){var E=cmEnv(p);return !!(E.pay&&p.img)});
  if(py)U.push({k:'payout',p:py});
  var t=X.filter(function(x){return x.perf>0}).sort(function(a,b){return b.perf-a.perf||b.pop-a.pop})[0]||X.filter(function(x){return x.pop>0}).sort(function(a,b){return b.pop-a.pop})[0];
  if(t)U.push({k:'trader',x:t});
  var an=meilleur(function(p){return /^(analyse|macro|micro)$/.test(cmCat(p))&&!!sfTexte(p)});
  if(an)U.push({k:'analyse',p:an});
  var ch=meilleur(function(p){var E=cmEnv(p);return !!(E.chal&&p.img)});
  if(ch)U.push({k:'chal',p:ch});
  return U.slice(0,6);
}
// La courbe d'une séance publiée : la sienne, sinon le cumul de ses trades.
function exPts(E){
  if(E.s&&Array.isArray(E.s.pts)&&E.s.pts.length>1)return E.s.pts;
  var t=E.g&&Array.isArray(E.g.t)?E.g.t:[], c=0, P=[0];
  t.forEach(function(x){var n=Number(String(x).split('|')[6]);if(isFinite(n)){c+=n;P.push(Math.round(c*100)/100)}});
  return P.length>1?P:[];
}
function exSigle(nom){var m=String(nom||'').replace(/[^A-Za-zÀ-ÿ0-9 ]/g,' ').trim().split(/\s+/).filter(Boolean);return (m.length>1?m[0].charAt(0)+m[1].charAt(0):String(m[0]||'?').slice(0,2)).toUpperCase()}

/* ═══ EN TÊTE : EXPLORER, TROUVER VOS TRADERS ═══ */
function exTeteHTML(){
  return '<header class="cm-xp-top">'
    +'<div class="cm-xp-titre"><h2>Explorer</h2><p>Les traders, les séances et les payouts de la communauté.</p></div>'
    +exTrouverHTML()
  +'</header>';
}

/* ═══ À LA UNE ═══ */
function exUneHTML(D){
  if(soc.posts===null||soc.public===null)return '<section class="cm-xp-s cm-xp-une" aria-busy="true"><div class="cm-xp-une-sq"><i class="sq"></i><i class="sq"></i></div></section>';
  var U=D.une, n=U.length; if(!n)return '';
  EX.une=Math.min(EX.une||0,n-1);
  CM.listes=CM.listes||{}; CM.listes.une=U.filter(function(x){return x.p}).map(function(x){return x.p.id});
  var auto=n>1&&!cmCalme()&&!EX.uneArret&&window.JD_XP_AUTO!==false;
  var date=new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  return '<section class="cm-xp-s cm-xp-une'+(auto?' auto':'')+(EX.unePause?' pause':'')+(EX.uneVu||cmCalme()?' vu':'')+'" data-k="une" aria-roledescription="carrousel" aria-labelledby="cm-xp-une-t">'
    +'<header class="cm-xp-h"><div><span class="cm-xp-sur">'+esc(date)+'</span><h3 id="cm-xp-une-t">À la une</h3></div>'
      +(n>1?'<div class="cm-xp-nav cm-xp-une-nav">'
        +(auto?'<button type="button" class="cm-rond cm-xp-une-p" onclick="exUnePause()" aria-label="'+(EX.unePause?'Reprendre le défilement':'Mettre en pause le défilement')+'">'+cmI(EX.unePause?'jouer':'pause')+'</button>':'')
        +'<button type="button" class="cm-rond" aria-label="Carte précédente" onclick="exUneAller(-1,true)">'+cmI('gauche')+'</button>'
        +'<button type="button" class="cm-rond" aria-label="Carte suivante" onclick="exUneAller(1,true)">'+cmI('droite')+'</button></div>':'')
    +'</header>'
    +'<div class="cm-xp-r cm-xp-une-r" role="list" onscroll="exUneDefile(this)">'+U.map(function(x,i){return exUneCarteHTML(x,i,n)}).join('')+'</div>'
    +(n>1?'<div class="cm-xp-une-pts" role="group" aria-label="Les cartes à la une">'+U.map(function(x,i){
        return '<button type="button" class="cm-xp-une-pt'+(i===EX.une?' on':'')+'" aria-label="Carte '+(i+1)+' sur '+n+'"'+(i===EX.une?' aria-current="true"':'')+' onclick="exUneVers('+i+',true)"><i style="--d:'+EX_UNE_S+'s"></i></button>';
      }).join('')+'</div>':'')
  +'</section>';
}
function exUneCarteHTML(x,i,n){
  if(x.k==='seance')return exUneSeanceHTML(x,i,n);
  var E=x.p?cmEnv(x.p):{}, p=x.p, uid=p?p.uid:x.k==='trader'?x.x.u.uid:x.uid, nom=p?(p.pseudo||sf.noms[p.uid]||'Trader'):x.k==='trader'?x.x.u.pseudo:(sf.noms[uid]||'Un trader');
  var pid=p?esc(p.id):'', U=esc(uid), lab='', ic='', h='', s='', meta='', vis='', act='', ouvre='';
  var extrait=function(t,max){t=String(t||'').replace(/\s+/g,' ').trim();return t.length>max?t.slice(0,max-1).replace(/\s+\S*$/,'')+'…':t};
  var txt=p?sfTexte(p):'';
  if(x.k==='live'){
    var dc=typeof cmlDoc==='function'?cmlDoc(uid):null, depuis=dc&&dc.deb?new Date(Number(dc.deb)).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):'';
    lab='En direct'; ic='direct'; h=esc(nom)+' trade en ce moment';
    s='Sa séance'+(dc&&dc.del?' avec '+dc.del+' min de décalage':' avec quelques minutes de décalage')+(depuis?', depuis '+depuis:'')+'.';
    ouvre='cmlVoir(\''+U+'\')';
    vis='<span class="cm-une-live"><span class="cm-une-lr cml-live">'+svBouclier(uid,nom,'xl')+'</span><i class="cml-pastille" aria-hidden="true">EN DIRECT</i></span>';
    act='<button type="button" class="cm-btn c" onclick="'+ouvre+'">'+cmI('direct')+'Voir sa séance</button>';
  }else if(x.k==='payout'||x.k==='chal'){
    var Y=x.k==='payout'?E.pay:E.chal, f=Y&&(Y.f||'')||'';
    lab=x.k==='payout'?'Le payout de la semaine':'Challenge validé'; ic=x.k==='payout'?'payout':'check';
    h=x.k==='payout'?(Y&&Y.n?'Payout n°'+Y.n:'Payout')+(f?' chez '+esc(f):''):(Y&&Y.c?esc(Y.c)+' validé':'Challenge validé');
    s=txt?'« '+esc(extrait(txt,120))+' »':(Y&&Y.cert?'Certifié par son certificat de la prop firm':'');
    ouvre='cmPostOuvrir(\''+pid+'\',\'une\')';
    vis='<span class="cm-une-img"><img data-pid="'+pid+'" alt="'+esc((x.k==='payout'?'Le certificat du payout de ':'Le certificat du challenge de ')+nom)+'"/></span>';
    act='<button type="button" class="cm-btn c" onclick="'+ouvre+'">'+cmI(ic)+'Voir la publication</button>';
  }else if(x.k==='trader'){
    var T=x.x, C=CM_COUV[(T.u.couv|0)%CM_COUV.length], e=sfEtatSuivi(uid);
    lab='Le trader de la semaine'; ic='trophee'; h=esc(nom);
    s=esc(exSousPerf(T))+(T.ab?' · '+cmPl(T.ab,'abonné'):'');
    meta=[T.u.ville,(T.u.tags||[]).slice(0,2).join(' · ')].filter(Boolean).join(' · ');
    ouvre='sfProfil(\''+U+'\')';
    vis='<span class="cm-une-tr" style="--hc:'+C[0]+';--sc:'+C[1]+'%">'+svBouclier(uid,nom,'xl')+'<span class="cm-une-4">'+svCal4HTML((T.u.stats&&T.u.stats.jours)||{})+'</span></span>';
    act='<button type="button" class="cm-btn c" onclick="'+ouvre+'">'+cmI('profil')+'Voir le profil</button>'
      +(uid!==sfMoi()?'<button type="button" class="cm-suivre'+(e.on?' on':'')+'" onclick="sfSuivre(\''+U+'\')">'+(e.on?'':cmI('suivre'))+e.l+'</button>':'');
  }else if(x.k==='analyse'){
    var cat=cmCat(p), CC=CM_CATS[cat]||CM_CATS.analyse;
    lab='L’analyse qui fait parler'; ic=CC.ic;
    h=esc(extrait(String(txt).split(/\n/)[0],84));
    s=CC.l+' · '+cmPl(p.nCom||0,'commentaire')+' · '+cmPl(sfLikes(p).length,'like');
    ouvre='cmPostOuvrir(\''+pid+'\',\'une\')';
    // sans image : le marché autour de la publication (ses vraies bougies, le moment où elle est parue) ; sans bougies, la citation
    vis=p.img?'<span class="cm-une-img"><img data-pid="'+pid+'" alt="'+esc('L’image de l’analyse de '+nom)+'"/></span>'
      :exUneMkHTML(p,uid,nom)+'<span class="cm-une-cit" hidden><b aria-hidden="true">“</b><span>'+esc(extrait(txt,220))+'</span></span>';
    act='<button type="button" class="cm-btn c" onclick="'+ouvre+'">'+cmI('bulle')+'Lire l’analyse</button>';
  }
  var qui=x.k==='trader'?'':'<span class="cm-une-q">'+cmAv(uid,nom,'s')+'<span class="cm-une-qt">'+cmNomLien(uid,nom)+(meta?'<em>'+esc(meta)+'</em>':'')+'</span></span>';
  if(x.k==='trader'&&meta)qui='<span class="cm-une-q seul"><em>'+cmI('pin')+esc(meta)+'</em></span>';
  return '<article class="cm-une k-'+x.k+(i===EX.une?' on':'')+'" role="listitem" aria-roledescription="carte" aria-label="'+(i+1)+' sur '+n+' : '+esc(lab)+'" data-i="'+i+'">'
    +'<div class="cm-une-t">'
      +'<span class="cm-une-l">'+cmI(ic)+esc(lab)+'</span>'
      +'<h4 class="cm-une-h">'+h+'</h4>'
      +(s?'<p class="cm-une-s">'+s+'</p>':'')
      +qui
      +'<div class="cm-une-a">'+act+'</div>'
    +'</div>'
    +'<div class="cm-une-v" aria-hidden="true" onclick="'+ouvre+'">'+vis+'</div>'
  +'</article>';
}

/* ═══ L'ANALYSE À LA UNE : LE MARCHÉ AUTOUR DE SA PUBLICATION (11 novembre 2026, capture de l'utilisateur : « il faut changer le
   design de ça et mettre des vrais visuels ») ═══
   Une analyse sans image montrait son texte deux fois (le titre à gauche, la citation à droite). À droite maintenant, le
   marché dont elle parle ($ES, S&P, Dow, pétrole… ; le Nasdaq sinon) : ses vraies bougies d'une heure, des cinq jours qui
   précèdent la publication jusqu'au lendemain (ou maintenant), les jours de la semaine dessous, et le moment où elle est parue —
   un filet gris et la photo de son auteur posée sur le prix de cet instant. La variation de la fenêtre en pastille (le vert ou
   le rouge pleins d'un résultat). Jamais un conseil, jamais un verdict sur l'analyse. Sans bougies (la source muette, une
   publication de plus de deux ans), la citation d'avant revient. */
var EX_MK_SYM=[['NQ','Nasdaq 100',/[$#]M?NQ\b|\bnasdaq\b|\bndx\b/i,/\bM?NQ\b/],['ES','S&P 500',/[$#]M?ES\b|\bs&p\b|\bspx\b/i,/\bM?ES\b/],
  ['YM','Dow Jones',/[$#]M?YM\b|\bdow\b/i,/\bM?YM\b/],['RTY','Russell 2000',/[$#](M2K|RTY)\b|\brussell\b/i,/\b(M2K|RTY)\b/],
  ['CL','Pétrole',/[$#]M?CL\b|\bp[ée]trole\b|\bwti\b|\bcrude\b/i,/\bM?CL\b/],['GC','Or',/[$#]M?GC\b|\bgold\b/i,/\bM?GC\b/]];
// Le marché dont parle l'analyse : le premier nommé ($ES, #ES, « l'ES » en capitales, S&P, Dow…) ; le Nasdaq sinon.
function exUneMkSym(txt){
  var t=String(txt||''), best=null, at=Infinity;
  EX_MK_SYM.forEach(function(x){[x[2],x[3]].forEach(function(r){var m=r.exec(t);if(m&&m.index<at){at=m.index;best=x}})});
  return best||EX_MK_SYM[0];
}
function exUneMkHTML(p,uid,nom){
  var S=exUneMkSym(sfTexte(p)), q=new Date(Number(p.cree)||Date.now());
  var quand=q.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short',timeZone:'Europe/Paris'})+' · '+q.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'});
  return '<span class="cm-une-mk" data-pid="'+esc(p.id)+'" data-sym="'+S[0]+'" data-uid="'+esc(uid)+'">'
    +'<span class="cm-une-mk-h"><b>'+esc(S[1])+'</b><em>Le marché autour de l’analyse</em><i class="cm-une-mk-p"></i></span>'
    +'<span class="cm-une-mk-cv"><span class="cm-une-mk-pub"><span class="cm-une-mk-av">'+cmAv(uid,nom,'s')+'</span><em>Publiée · '+esc(quand)+'</em></span></span>'
    +'<span class="cm-une-mk-j"></span>'
  +'</span>';
}
function exUneMkModele(pid,sym){
  EX.mk=EX.mk||{}; var k=pid+'|'+sym; if(EX.mk[k])return EX.mk[k];
  var p=socPost(pid), c=Math.floor(Number(p&&p.cree)/1000)||0;
  if(!c||typeof sgCharger!=='function')return Promise.resolve(null);
  var de=c-5*86400, a=Math.min(Math.floor(Date.now()/1000),c+86400);
  return EX.mk[k]=sgCharger(sym,'1h',de,a).then(function(D){
    if(!D||D.erreur||!Array.isArray(D.bougies))return null;
    var pas=((typeof SG_TF!=='undefined'?SG_TF:[]).find(function(x){return x[0]===D.tf})||[0,3600])[1];
    var B=D.bougies.filter(function(b){return b[0]>=de&&b[0]<=a&&isFinite(b[1])&&isFinite(b[2])&&isFinite(b[3])&&isFinite(b[4])});
    return B.length>=12?{B:B,pas:pas,T:[],cum:[],c:c}:null;
  },function(){return null});
}
function exUneMkPoser(e){
  if(e._lu)return; e._lu=1;
  exUneMkModele(e.dataset.pid,e.dataset.sym).then(function(M){
    if(!e.isConnected)return;
    var v=e.closest('.cm-une-v');
    if(!M){var ci=v&&v.querySelector('.cm-une-cit');if(ci)ci.hidden=false;e.remove();return}
    e._M=M; exUneMkDessiner(e);
    if('ResizeObserver' in window){var ro=new ResizeObserver(function(){if(!e.isConnected){ro.disconnect();return}var cv=e.querySelector('.cm-une-mk-cv');if(cv&&Math.abs(cv.clientWidth-(e._w||0))>2)exUneMkDessiner(e)});ro.observe(e)}
  });
}
function exUneMkDessiner(e){
  var M=e._M, cv=e.querySelector('.cm-une-mk-cv'); if(!M||!cv)return;
  var w=cv.clientWidth, h=cv.clientHeight; if(w<60||h<60)return; e._w=w;
  var G=exUneGeo(M,w), old=cv.querySelector('svg.cm-vg-s'); if(old)old.remove();
  cv.insertAdjacentHTML('afterbegin',cmVgSvg(M,w,h,false));
  // le moment de la publication : le filet, puis la photo posée sur le prix de cet instant
  var B=M.B, j=0; for(var i=0;i<B.length;i++){if(B[i][0]<=M.c)j=i;else break}
  var x=G.X(M.c), y=G.Y(B[j][4],h,1), pub=cv.querySelector('.cm-une-mk-pub');
  if(pub){pub.style.setProperty('--x',Math.round(x)+'px');pub.style.setProperty('--y',Math.round(y)+'px');pub.classList.toggle('g',x>w*.62)}
  // la variation de la fenêtre
  var o=B[0][1], f=B[B.length-1][4], pc=(f-o)/o*100, pe=e.querySelector('.cm-une-mk-p');
  if(pe&&isFinite(pc)){pe.textContent=(pc>0?'+':pc<0?'−':'')+Math.abs(pc).toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})+' %';pe.className='cm-une-mk-p '+(pc>0?'hausse':pc<0?'baisse':'egal')}
  // les jours, à la première bougie de chacun (heure de Paris)
  var J=e.querySelector('.cm-une-mk-j'), vu={}, ht='';
  B.forEach(function(b){var d=new Date(b[0]*1000), k=d.toLocaleDateString('fr-FR',{timeZone:'Europe/Paris'});if(vu[k])return;vu[k]=1;
    var lx=G.X(b[0]); if(lx>w-34)return;
    ht+='<i style="left:'+Math.round(lx)+'px">'+esc(d.toLocaleDateString('fr-FR',{weekday:'short',timeZone:'Europe/Paris'}).replace('.',''))+'</i>'});
  if(J)J.innerHTML=ht;
}
/* ═══ LA SÉANCE DU JOUR, À LA UNE (24 octobre 2026, capture de l'utilisateur : « il faut que tu me changes le design de
   ça ») ═══
   La séance d'un trader se montre telle qu'elle s'est passée, et se rejoue. À gauche, la fiche : le titre, le trader (sa
   photo, son niveau, « Vérifiée »), son compte et son contrat, ce qu'il en dit, quatre chiffres (trades, réussite,
   meilleur trade, durée) et « Voir la séance », « Rejouer », ses likes et ses commentaires. À droite, l'écran : le net en
   grand, puis les vraies bougies de son contrat avec ses entrées et ses sorties, et la courbe du P&L de la séance en
   marches dessous (le dessin des vignettes d'À explorer, cmVgSvg, le même relevé gardé) ; les heures de Paris dessous.
   Quand la carte est montrée, la séance se rejoue une fois (EX_UNE_RJ) : une tête de lecture et son heure balaient
   l'écran, les bougies prennent leur couleur derrière elle (devant, la séance attend en gris), chaque trade entre puis sort
   à son heure, et le net suit, marche après marche. Ensuite, la souris sur l'écran lit le P&L à chaque instant ; en
   partant, le net de la séance revient. Sans bougies (une séance saisie sans relevé, une source muette), la courbe de la
   séance en marches, rejouée de même. Rien ne bouge en mouvement réduit. */
var EX_UNE_RJ={};
function exUneQ(p,E){
  var g=E.g&&typeof E.g==='object'&&Array.isArray(E.g.t)?E.g:null, s=E.s&&typeof E.s==='object'?E.s:null, S=g?cmGStats(g):null;
  var num=function(v){return v!=null&&v!==''&&isFinite(v)?Number(v):null};
  var n=num(s&&s.n)||(S?S.n:0), net=num(s&&s.net);
  if(net==null)net=S?S.net:(exPts(E).slice(-1)[0]||0);
  var win=num(s&&s.win); if(win==null&&S)win=S.win;
  var best=num(s&&s.best); if(best==null&&S)best=S.best;
  var d0=num(s&&s.d0), d1=num(s&&s.d1); if(d0==null&&S&&S.L.length){d0=S.d0;d1=S.d1}
  var iso=String((g&&g.iso)||(s&&s.iso)||'').slice(0,10);
  return {g:g, n:n, net:Math.round(net*100)/100, win:win, best:best, d0:d0, d1:d1, iso:iso,
    titre:(s&&s.titre)||(iso?'Séance du '+cmDateC(iso):'Sa séance'),
    sym:(g&&g.sym)||'', cpt:(g&&g.cpt)||(s&&Array.isArray(s.cpt)&&s.cpt[0])||'', f:(g&&g.f)||'',
    vrf:typeof cmVerifiee==='function'&&(cmVerifiee(g)||cmVerifiee(s)), pts:exPts(E),
    dur:d0!=null&&d1!=null&&d1>d0?sfDuree(d1-d0):'',
    plage:d0!=null&&d1!=null&&d1>=d0?sfHM(d0)+' → '+sfHM(d1):''};
}
function exUneFin0(Q){return cmPl(Q.n,'trade')+(Q.plage?' · '+Q.plage:'')}
function exUneSeanceHTML(x,i,n){
  var p=x.p, E=cmEnv(p), Q=exUneQ(p,E), pid=esc(p.id), uid=p.uid, nom=p.pseudo||sf.noms[p.uid]||'Trader';
  var txt=String(sfTexte(p)||'').replace(/\s+/g,' ').trim(); if(txt.length>150)txt=txt.slice(0,149).replace(/\s+\S*$/,'')+'…';
  var ouvre='cmPostOuvrir(\''+pid+'\',\'une\')', ton=Q.net>0?'hausse':Q.net<0?'baisse':'egal';
  var jour=Q.iso?new Date(Q.iso+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'}).replace(/\./g,''):'';
  var sous=[Q.cpt,Q.sym].filter(Boolean).join(' · '), logo=Q.f&&typeof fLogo==='function'?fLogo(Q.f,'sm'):'';
  var cel=function(v,l,cls){return '<span class="cm-unes-c'+(cls?' '+cls:'')+'"><b>'+v+'</b><em>'+l+'</em></span>'};
  var ks=cel(Q.n,Q.n>1?'trades':'trade')
    +(Q.win!=null?cel(Q.win+'&nbsp;%','réussite'):'')
    +(Q.best!=null?cel(cmCourt(Q.best),'meilleur trade',Q.best>0?'hausse':Q.best<0?'baisse':''):'')
    +(Q.dur?cel(esc(Q.dur),'durée'):'');
  var nL=sfLikes(p).length, nC=Number(p.nCom)||0;
  return '<article class="cm-une k-seance'+(i===EX.une?' on':'')+'" role="listitem" aria-roledescription="carte" aria-label="'+(i+1)+' sur '+n+' : La séance du jour" data-i="'+i+'" data-pid="'+pid+'">'
    +'<div class="cm-une-t">'
      +'<span class="cm-une-l">'+cmI('courbe')+'La séance du jour'+(jour?'<i>'+esc(jour)+'</i>':'')+'</span>'
      +'<h4 class="cm-une-h">'+esc(Q.titre)+'</h4>'
      +'<span class="cm-une-q cm-unes-q">'+cmAv(uid,nom,'s')
        +'<span class="cm-une-qt"><span class="cm-unes-nm">'+cmNomLien(uid,nom)+(typeof psSceauDe==='function'?psSceauDe(uid):'')+'</span>'
          +(sous?'<em>'+logo+esc(sous)+'</em>':'')+'</span>'
        +(Q.vrf&&typeof cmVerifieeHTML==='function'?cmVerifieeHTML({v:1}):'')+'</span>'
      +(txt?'<p class="cm-une-s cm-unes-txt">« '+esc(txt)+' »</p>':'')
      +'<span class="cm-sr">Net de la séance : '+tvSigne(Q.net)+'.</span>'
      +'<div class="cm-unes-k" data-montant="seance">'+ks+'</div>'
      +'<div class="cm-une-a"><button type="button" class="cm-btn c" onclick="'+ouvre+'">'+cmI('courbe')+'Voir la séance</button>'
        +'<button type="button" class="cm-rond cm-unes-rj" onclick="exUneRejouer(this)" aria-label="Rejouer la séance" data-tip="Rejouer la séance">'+cmI('rejouer')+'</button>'
        +'<span class="cm-unes-re" role="img" aria-label="'+esc(cmPl(nL,'like')+', '+cmPl(nC,'commentaire'))+'">'+cmI('coeurp')+'<b>'+nL+'</b>'+cmI('bulle')+'<b>'+nC+'</b></span></div>'
    +'</div>'
    +'<div class="cm-une-v cm-unes-v" aria-hidden="true" onclick="'+ouvre+'">'
      +'<span class="cm-unes-e" data-montant="seance">'
        +'<span class="cm-unes-h"><b class="cm-unes-n '+ton+'">'+tvSigne(Q.net)+'</b><em class="cm-unes-r">'+esc(exUneFin0(Q))+'</em></span>'
        +'<span class="cm-unes-z"><span class="cm-unes-cv"></span></span>'
        +'<span class="cm-unes-ax"></span>'
      +'</span>'
    +'</div>'
  +'</article>';
}
// L'heure de Paris d'un instant (en secondes) : un seul format, gardé (la tête de lecture la lit à chaque image).
var EX_UNE_HMF=null;
function exUneHM(t){
  try{if(!EX_UNE_HMF)EX_UNE_HMF=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'});return EX_UNE_HMF.format(new Date(t*1000))}
  catch(_){return ''}
}
// La géométrie du dessin des bougies (la même géométrie que cmVgSvg : les bougies regroupées par k quand la séance est
// longue ; les prix des bougies et des trades, 7 % de marge) : d'un instant à son abscisse, d'une abscisse à son instant,
// et d'un prix à son ordonnée (Y(v, h, hk) : hk, la part de la hauteur des bougies, .66 sur l'écran d'« À la une »).
function exUneGeo(M,w){
  var B=M.B, k=Math.max(1,Math.ceil(B.length/Math.max(12,Math.floor(w/5)))), S=[];
  for(var i=0;i<B.length;i+=k)S.push(B[i][0]);
  var pk=M.pas*k, n=S.length, cw=w/n;
  var X=function(t){var l=0,r=n-1,j=-1;while(l<=r){var mi=(l+r)>>1;if(S[mi]<=t){j=mi;l=mi+1}else r=mi-1}
    return j<0?0:Math.min(w,(j+Math.max(0,Math.min(1,(t-S[j])/pk)))*cw)};
  var T=function(x){var j=Math.max(0,Math.min(n-1,Math.floor(x/cw)));return S[j]+Math.max(0,Math.min(1,x/cw-j))*pk};
  var lo=Infinity, hi=-Infinity;
  B.forEach(function(b){if(b[3]<lo)lo=b[3];if(b[2]>hi)hi=b[2]});
  M.T.forEach(function(x){lo=Math.min(lo,x.ent,x.sor);hi=Math.max(hi,x.ent,x.sor)});
  var pad=(hi-lo)*.07||1; lo-=pad; hi+=pad;
  var Y=function(v,h,hk){return (hi-v)/(hi-lo)*h*(hk||.66)};
  return {X:X,T:T,Y:Y,t0:S[0],t1:S[n-1]+pk};
}
// Le P&L de la séance à un instant : la somme des trades sortis avant lui, et leur nombre.
function exUneCum(M,t){var v=0,n=0;for(var i=1;i<M.cum.length;i++){if(M.cum[i].t<=t){v=M.cum[i].n;n=i}else break}return {v:v,n:n}}
// Sans bougies : la courbe de la séance en marches (verte au-dessus de zéro, rouge en dessous), sur toute la place.
function exUneMarchesSvg(P,w,h){
  var mn=0,mx=0;P.forEach(function(v){if(v<mn)mn=v;if(v>mx)mx=v});
  var rg=(mx-mn)||1, f=function(v){return Math.round(v*10)/10}, Y=function(v){return h*.08+(mx-v)/rg*h*.84}, z=Y(0), sx=w/Math.max(1,P.length-1), pg='', pr='';
  var tr=function(v,d){if(v>0)pg+=d;else if(v<0)pr+=d};
  for(var i=1;i<P.length;i++){
    var x0=(i-1)*sx, x1=i*sx, a=P[i-1], b=P[i];
    tr(a,'M'+f(x0)+' '+f(Y(a))+'H'+f(x1));
    if((a>=0&&b>=0)||(a<=0&&b<=0))tr(a||b,'M'+f(x1)+' '+f(Y(a))+'V'+f(Y(b)));
    else{tr(a,'M'+f(x1)+' '+f(Y(a))+'V'+f(z));tr(b,'M'+f(x1)+' '+f(z)+'V'+f(Y(b)))}
  }
  return '<svg class="cm-vg-s cm-unes-mc" viewBox="0 0 '+f(w)+' '+f(h)+'" preserveAspectRatio="none" focusable="false" aria-hidden="true">'
    +'<g class="bd"><path class="z" d="M0 '+f(z)+'H'+f(w)+'"/><path class="bg" d="'+pg+'"/><path class="br" d="'+pr+'"/></g></svg>';
}
// Pose l'écran d'une carte à sa taille (sans rien rejouer). Un rejeu en cours continue (31 octobre 2026 : au téléphone, l'écran
// qui changeait de taille le coupait au 3e ou 4e trade) : sa boucle relit les calques, la bulle et la géométrie à chaque image.
function exUnePoser(e){
  var cv=e.querySelector('.cm-unes-cv'); if(!cv)return false;
  var r=cv.getBoundingClientRect(), w=r.width, h=r.height; if(w<40||h<40)return false;
  var enCours=!!e._raf; if(!enCours)exUneStop(e);
  var Q=e._Q, M=e._M, ax='';
  e._geo=null;
  if(M){
    var o={hk:.66,b0:.72}, G=exUneGeo(M,w);
    e._geo=G;
    cv.innerHTML='<span class="cm-unes-l f">'+cmVgSvg(M,w,h,true,o)+'</span><span class="cm-unes-l v">'+cmVgSvg(M,w,h,true,o)+'</span>'
      +'<span class="cm-unes-bl" style="top:72%">P&amp;L de la séance</span><span class="cm-unes-tete"><b></b></span>';
    e._G={x:function(x){var t=G.T(x), C=exUneCum(M,t);return {v:C.v,n:C.n,hm:exUneHM(t)}}};
    // les heures de Paris sous l'écran : chaque heure pleine (toutes les deux au-delà de cinq), jamais collée au bord
    var pasH=3600; while((G.t1-G.t0)/pasH>5)pasH*=2;
    for(var t=Math.ceil(G.t0/pasH)*pasH;t<G.t1;t+=pasH){var x=G.X(t);if(x>22&&x<w-22)ax+='<i style="left:'+(x/w*100).toFixed(2)+'%">'+exUneHM(t)+'</i>'}
  }else{
    var P=Q.pts.length>1?Q.pts:[0,Q.net];
    cv.innerHTML='<span class="cm-unes-l f">'+exUneMarchesSvg(P,w,h)+'</span><span class="cm-unes-l v">'+exUneMarchesSvg(P,w,h)+'</span><span class="cm-unes-tete"><b></b></span>';
    e._G={x:function(x){var j=Math.max(0,Math.min(P.length-1,Math.round(x/w*(P.length-1))));
      return {v:P[j],n:j,hm:Q.d0!=null&&Q.d1!=null?sfHM(Q.d0+(Q.d1-Q.d0)*x/w):''}}};
    if(Q.d0!=null&&Q.d1!=null)ax='<i class="g">'+sfHM(Q.d0)+'</i><i class="d">'+sfHM(Q.d1)+'</i>';
    e.classList.add('sans');
  }
  e._w=w; e._ar=(h/w).toFixed(3);
  var a=e.querySelector('.cm-unes-ax'); if(a)a.innerHTML=ax;
  // pas encore rejouée pendant la visite : la séance attend en gris que sa carte soit montrée
  var c=e.closest('.cm-une'); if(!enCours&&c&&!cmCalme()&&!EX_UNE_RJ[c.dataset.pid])e.classList.add('att');
  e.classList.add('pret');
  // le rejeu en cours se redessine tout de suite sur l'écran neuf
  if(enCours&&e._rj)exUneImage(e,e._rj.tau);
  return true;
}
// Ce que dit l'écran : le net (sa couleur suit son signe ; avant le premier trade, il n'est ni vert ni rouge) et sa ligne.
// Avec un texte, la ligne l'écrit telle quelle (la ligne d'un trade, exUneRecit, repartira d'un nœud neuf) ; sans, seul le
// net change.
function exUneAff(e,v,n,txt){
  var b=e.querySelector('.cm-unes-n'), r=e.querySelector('.cm-unes-r'), s=tvSigne(v), t=n?(v>0?'hausse':v<0?'baisse':'egal'):'nul';
  if(b){if(b.textContent!==s)b.textContent=s;if(b.dataset.t!==t){b.dataset.t=t;b.className='cm-unes-n '+t}}
  if(r&&txt!=null){if(r._k!=null||r.firstElementChild||r.textContent!==txt)r.textContent=txt;r._k=null;r._h=null}
}
// La ligne d'un trade pendant le rejeu (31 octobre 2026 : « il faut notifier TOUS les trades ») : un nœud neuf par événement,
// qui paraît ; le même événement ne change que son texte (« Avant le premier trade · 13:55 » suit la tête de lecture).
function exUneRecit(e,html,cle){
  var r=e.querySelector('.cm-unes-r'); if(!r)return;
  if(r._k!==cle){r._k=cle;r._h=html;r.innerHTML='<span class="cm-unes-ev">'+html+'</span>';return}
  if(r._h!==html){r._h=html;var s=r.firstElementChild;if(s)s.innerHTML=html;else r.innerHTML='<span class="cm-unes-ev">'+html+'</span>'}
}
function exUneFinal(e){var Q=e._Q;if(Q)exUneAff(e,Q.net,Q.n||1,exUneFin0(Q))}
function exUneTete(e,x,hm){
  var te=e.querySelector('.cm-unes-tete'); if(!te)return;
  var b=te.firstChild, w=e._w||1;
  if(!te._bw)te._bw=b.offsetWidth||44;
  te.style.transform='translateX('+x.toFixed(1)+'px)';
  b.style.transform='translateX('+Math.max(-x,Math.min(-te._bw/2,w-x-te._bw)).toFixed(1)+'px)';
  if(b.textContent!==hm)b.textContent=hm;
}
function exUneStop(e){
  if(e._raf){cancelAnimationFrame(e._raf);e._raf=0}
  e._rj=null; e._rjSurvol=false;
  e.classList.remove('joue','scrub','att');
  var v=e.querySelector('.cm-unes-l.v'); if(v)v.style.clipPath='';
  var bu=e.querySelector('.cm-unes-bu'); if(bu)bu.remove();
  // le carrousel reprend son défilement là où il en était
  var S=e.closest('.cm-xp-une'); if(S)S.classList.remove('rejoue');
  exUneFinal(e);
}
// Les réglages du rythme de la séance du jour (voir « LE RYTHME D'UN REJEU » de publier.js ; à valider avec l'utilisateur) :
// de 3 à 20 s ; une entrée 0,2 s, une sortie 0,7 s.
var EX_UNE_RY={intro:.35,fin:.35,croisiere:2.6,entree:.2,sortie:.7,gapMin:.08,gapMax:.6,min:3,max:20,plancherE:.1,plancherS:.42,creep:.003};
// La séance se rejoue, au rythme de ses trades (31 octobre 2026 : « le replay est trop rapide ; il faut notifier TOUS les
// trades ») : la tête de lecture balaie l'écran, la séance prend sa couleur derrière elle, le net suit ; la ligne dit chaque
// entrée et chaque sortie, la bulle du résultat se pose à la sortie. Le rejeu attend quand l'onglet est caché, que la section
// sort de l'écran, que sa carte n'est plus celle du moment, qu'une vue passe par-dessus ou que la souris lit l'écran ; le
// carrousel attend la fin du rejeu (.rejoue) pour passer à la carte suivante.
function exUneJouer(e){
  if(!e._G||!e._w||cmCalme())return;
  exUneStop(e);
  var Q=e._Q, M=e._M, G=M?e._geo:null, c=e.closest('.cm-une'), S=e.closest('.cm-xp-une'), T, L, R, P0=null;
  if(M&&G){T=M.T.map(function(x,i){return {e:x.e,x:x.x,net:x.net,k:i+1}});L=G.t0;R=G.t1}
  else{
    // sans bougies : les marches de la courbe de la séance (une sortie par marche)
    P0=Q.pts.length>1?Q.pts:[0,Q.net];
    T=P0.slice(1).map(function(v,i){return {e:i+1,x:i+1,net:Math.round((v-P0[i])*100)/100,k:i+1}});L=0;R=P0.length-1;
  }
  var P=cmRythme(T,Object.assign({L:L,R:R},EX_UNE_RY));
  e._rj={P:P,tau:0,der:0,R:R,n:T.length,P0:P0,avecB:!!(M&&G)}; e._rjVus=[];
  e.classList.add('joue'); if(S)S.classList.add('rejoue');
  var pas=function(now){
    e._raf=0;
    var R0=e._rj; if(!R0||R0.P!==P)return;
    if(!e.isConnected){e._rj=null;return}
    var dt=R0.der?Math.min(.25,Math.max(0,(now-R0.der)/1000)):0; R0.der=now;
    var attend=document.hidden||(S&&S.classList.contains('hors'))||(c&&!c.classList.contains('on'))
      ||!!document.querySelector('#cm-pv.on,#cm-gv.on,#cm-rl.on,#sf-story.on')||e._rjSurvol;
    if(!attend)R0.tau=Math.min(P.D,R0.tau+dt);
    // sous la souris, le survol lit le P&L : le rejeu ne redessine rien ; à l'arrêt, rien ne se redessine pour rien
    if(!e._rjSurvol&&(R0.tau!==R0.tauD||R0.sale))exUneImage(e,R0.tau);
    if(R0.tau<P.D){e._raf=requestAnimationFrame(pas);return}
    exUneStop(e);
  };
  exUneImage(e,0);
  e._raf=requestAnimationFrame(pas);
}
// L'image du rejeu à l'instant τ : la séance colorée jusqu'à la tête de lecture, son heure, le net de l'instant, la ligne du
// trade (« Trade 16 sur 31 · 15:26 · entrée long 1 », « Trade 16 sur 31 · 15:28 · +$12.00 ») et la bulle du dernier trade
// sorti. Les calques sont relus à chaque image (l'écran se repose quand il change de taille).
function exUneImage(e,tau){
  var R0=e._rj, cv=e.querySelector('.cm-unes-cv'), w=e._w; if(!R0||!cv||!w)return;
  R0.tauD=tau; R0.sale=false;
  var P=R0.P, M=e._M, G=e._geo, avecB=R0.avecB&&!!G, Et=P.etat(tau), u=Et.u, h=cv.clientHeight;
  var x=avecB?Math.min(w,G.X(u)):Math.min(w,Math.max(0,u/Math.max(1,R0.R)*w));
  var hmDe=function(t){return avecB?exUneHM(t):(e._Q&&e._Q.d0!=null&&e._Q.d1!=null&&R0.R?sfHM(e._Q.d0+(e._Q.d1-e._Q.d0)*Math.max(0,Math.min(1,t/R0.R))):'')};
  var hm=hmDe(u), vif=e.querySelector('.cm-unes-l.v'), clip='inset(-4px '+Math.max(0,w-x).toFixed(1)+'px -4px -4px)';
  if(vif&&vif.style.clipPath!==clip)vif.style.clipPath=clip;
  exUneTete(e,x,hm);
  var C;
  if(avecB)C=exUneCum(M,u);
  else{C={v:0,n:0};P.ev.forEach(function(v){if(v.u<=u)(v.ks||[v.k]).forEach(function(k){C.n++})});C.v=R0.P0[Math.min(R0.P0.length-1,C.n)]||0}
  exUneAff(e,C.v,C.n);
  // la ligne du trade : un nœud neuf par événement
  var v=Et.ev, n=R0.n;
  if(!v)exUneRecit(e,esc('Avant le premier trade'+(hm?' · '+hm:'')),'avant');
  else{
    var ks=v.ks||[v.k], kd=ks[ks.length-1], t=avecB?M.T[kd-1]:null, lib=v.ks?cmRjGroupe(v.ks):'Trade '+v.k+' sur '+n, cle=(v.ks?'g':v.q)+v.k;
    if(v.q==='e'&&t)exUneRecit(e,esc(lib+' · '+exUneHM(t.e)+' · entrée '+(t.sens==='S'?'short':'long')+(t.qty?' '+t.qty:'')),cle);
    else{var hx=t?exUneHM(t.x):hmDe(v.u);
      exUneRecit(e,esc(lib+(hx?' · '+hx:''))+' · <b class="'+cmRjTon(v.net)+'">'+esc(tvSigne(v.net))+'</b>',cle)}
    if(e._rjVus&&e._rjVus[e._rjVus.length-1]!==cle)e._rjVus.push(cle);
  }
  // la bulle du dernier trade sorti, posée à sa sortie (au prix de sa sortie ; sans bougies, sur la marche de la courbe)
  var xe=Et.xj>=0?P.ev[Et.xj]:null, bu=cv.querySelector('.cm-unes-bu');
  if(!xe||!h){if(bu)bu.remove();return}
  if(!bu){bu=document.createElement('span');bu.className='cm-unes-bu';bu.setAttribute('aria-hidden','true');cv.appendChild(bu)}
  if(bu._k!==xe.k){bu._k=xe.k;bu.textContent=cmCourt(xe.net);bu.className='cm-unes-bu '+cmRjTon(xe.net);
    // la bulle neuve rebondit (une sortie de plus : l'animation repart)
    bu.style.animation='none';void bu.offsetWidth;bu.style.animation='';bu._w=0}
  var bw=bu._w||(bu._w=bu.offsetWidth)||44, bx, by;
  if(avecB){var xk=xe.ks||[xe.k], tx=M.T[xk[xk.length-1]-1]; if(!tx)return;
    bx=G.X(tx.x)+8; by=Math.max(16,Math.min(h*.66-22,G.Y(tx.sor,h,.66)-30))}
  else{var j=Math.min(R0.P0.length-1,xe.u), Ym=exUneYm(R0.P0,h);
    bx=j/Math.max(1,R0.R)*w+8; by=Math.max(4,Math.min(h-26,Ym(R0.P0[j])-30))}
  var l=Math.max(0,Math.min(w-bw,bx)).toFixed(1)+'px', tp=by.toFixed(1)+'px';
  if(bu.style.left!==l)bu.style.left=l; if(bu.style.top!==tp)bu.style.top=tp;
}
// L'ordonnée d'une valeur de la courbe en marches (exUneMarchesSvg) : la même échelle.
function exUneYm(P,h){
  var mn=0,mx=0;P.forEach(function(v){if(v<mn)mn=v;if(v>mx)mx=v});
  var rg=(mx-mn)||1; return function(v){return h*.08+(mx-v)/rg*h*.84};
}
// La carte du moment est une séance, visible, pas encore rejouée pendant la visite : elle se rejoue.
function exUneQuand(S){
  S=S||document.querySelector('.cm-xp-une'); if(!S||!S.classList.contains('vu')||S.classList.contains('hors'))return;
  var c=S.querySelector('.cm-une.k-seance.on'), e=c&&c.querySelector('.cm-unes-e'); if(!e||!e._G)return;
  var pid=c.dataset.pid; if(EX_UNE_RJ[pid])return;
  EX_UNE_RJ[pid]=1; exUneJouer(e);
}
function exUneRejouer(btn){
  var c=btn.closest('.cm-une'), e=c&&c.querySelector('.cm-unes-e'); if(!e||!e._G)return;
  if(c.dataset.pid)EX_UNE_RJ[c.dataset.pid]=1;
  if(cmCalme()){exUneStop(e);return}
  exUneJouer(e);
}
// La souris sur l'écran : le P&L de la séance à cet instant, comme l'appli Bourse ; en partant, le net de la séance. Pendant
// un rejeu, le rejeu attend sous la souris (e._rjSurvol) et reprend son dessin quand elle part.
function exUneSurvol(ev){
  var e=ev.currentTarget; if(ev.pointerType!=='mouse'||!e._G)return;
  var cv=e.querySelector('.cm-unes-cv'), r=cv&&cv.getBoundingClientRect(); if(!r||!r.width)return;
  var x=ev.clientX-r.left;
  if(x<0||x>r.width||ev.clientY<r.top||ev.clientY>r.bottom){exUneSortie(ev);return}
  // pendant un rejeu, seulement une souris qui bouge (la page qui défile sous une souris immobile ne l'arrête pas)
  if(e._raf){if(!e._rjSurvol&&!(ev.movementX||ev.movementY))return;e._rjSurvol=true}
  var s=e._G.x(x);
  e.classList.add('scrub');
  exUneTete(e,x,s.hm);
  exUneAff(e,s.v,s.n,(s.hm?'À '+s.hm+' · ':'')+(s.n?'après '+cmPl(s.n,'trade'):'avant le premier trade'));
}
function exUneSortie(ev){
  var e=ev.currentTarget; if(!e)return;
  e._rjSurvol=false;
  if(!e.classList.contains('scrub'))return;
  e.classList.remove('scrub');
  // pendant un rejeu, sa boucle redessine l'instant du rejeu à l'image suivante
  if(e._raf&&e._rj)e._rj.sale=true;
  if(!e._raf)exUneFinal(e);
}
// Les écrans des cartes séance : lus (le même relevé que la vignette de la séance), posés, suivis quand leur taille change.
function exUneEcrans(S){
  S.querySelectorAll('.cm-une-mk').forEach(exUneMkPoser);
  S.querySelectorAll('.cm-une.k-seance').forEach(function(c){
    var e=c.querySelector('.cm-unes-e'); if(!e||e._lu)return; e._lu=1;
    var p=socPost(c.dataset.pid); if(!p)return;
    e._Q=exUneQ(p,cmEnv(p));
    e.addEventListener('pointermove',exUneSurvol); e.addEventListener('pointerleave',exUneSortie);
    if(!EX.uneRo&&'ResizeObserver' in window)EX.uneRo=new ResizeObserver(function(es){es.forEach(function(en){
      var cv=en.target, e2=cv.closest('.cm-unes-e'); if(!e2||!e2._pose||!cv.isConnected)return;
      var w=en.contentRect.width, h=en.contentRect.height; if(w<40||h<40)return;
      if(Math.abs(w-(e2._w||0))>2||Math.abs(h/w-Number(e2._ar||0))>.02)exUnePoser(e2);
    })});
    var poser=function(){if(!e.isConnected)return;e._pose=1;if(exUnePoser(e))exUneQuand(c.closest('.cm-xp-une'));if(EX.uneRo)EX.uneRo.observe(e.querySelector('.cm-unes-cv'))};
    var pid=c.dataset.pid;
    if(e._Q.g&&typeof cmVgModele==='function')cmVgModele(pid).then(function(M){e._M=M||null;poser()},function(){poser()});
    else poser();
  });
}
// Le défilement seul : le point du moment se remplit (CSS), puis la carte suivante ; le survol, le focus, la pause
// ou un geste l'arrêtent (une fois la main prise, il ne repart plus de la visite).
function exUneLier(host){
  var S=host.querySelector('.cm-xp-une'); if(!S)return;
  var r=S.querySelector('.cm-xp-une-r'); if(!r)return;
  exUneEcrans(S);
  // la carte du moment, sans glisser (la page s'est redessinée)
  if(EX.une){r.style.scrollBehavior='auto';r.scrollLeft=exUneX(r,EX.une);r.style.scrollBehavior=''}
  S.addEventListener('animationend',function(e){var t=e.target;if(t&&t.parentNode&&t.parentNode.classList&&t.parentNode.classList.contains('cm-xp-une-pt')&&S.classList.contains('auto')&&!S.classList.contains('pause'))exUneAller(1)});
  // la main prise : un doigt, un clic, la molette en largeur, les flèches
  r.addEventListener('pointerdown',exUneMain,{passive:true});
  r.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)>Math.abs(e.deltaY))exUneMain()},{passive:true});
  // ← → d'une carte à l'autre quand le focus est dans le carrousel (le focus suit la carte)
  S.addEventListener('keydown',function(e){
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
    var a=document.activeElement; if(!a||!r.contains(a)||/^(INPUT|TEXTAREA)$/.test(a.tagName))return;
    e.preventDefault(); exUneAller(e.key==='ArrowRight'?1:-1,true);
    var c=r.children[EX.une], b=c&&c.querySelector('.cm-une-a button'); if(b)b.focus({preventScroll:true});
  });
  if('IntersectionObserver' in window){
    if(EX.uneObs)EX.uneObs.disconnect();
    // vue une fois : la courbe d'une séance se trace ; hors de l'écran, le défilement attend
    EX.uneObs=new IntersectionObserver(function(es){es.forEach(function(en){S.classList.toggle('hors',!en.isIntersecting);if(en.isIntersecting){EX.uneVu=true;S.classList.add('vu');exUneQuand(S)}})},{threshold:.35});
    EX.uneObs.observe(S);
  }else S.classList.add('vu');
}
function exUneX(r,i){var c=r.children[i];return c?c.offsetLeft-r.firstElementChild.offsetLeft:0}
function exUneVers(i,main){
  var S=document.querySelector('.cm-xp-une'), r=S&&S.querySelector('.cm-xp-une-r'); if(!r)return;
  var n=r.children.length; if(!n)return;
  i=((i%n)+n)%n; EX.une=i;
  if(main)exUneMain();
  r.scrollTo({left:exUneX(r,i),behavior:cmCalme()?'auto':'smooth'});
  exUnePoints(S,i);
}
function exUneAller(s,main){exUneVers((EX.une||0)+s,main)}
function exUnePoints(S,i){
  [].forEach.call(S.querySelectorAll('.cm-xp-une-pt'),function(b,k){var on=k===i;
    if(on&&b.classList.contains('on'))return;
    b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');
    // le remplissage repart de zéro sur le point du moment
    var x=b.querySelector('i');if(x&&on){x.style.animation='none';void x.offsetWidth;x.style.animation=''}});
  [].forEach.call(S.querySelectorAll('.cm-une'),function(c,k){c.classList.toggle('on',k===i)});
  // une séance qui arrive à l'écran se rejoue, une fois la carte posée
  clearTimeout(EX.uneQt); EX.uneQt=setTimeout(function(){exUneQuand(S)},380);
}
// Un geste : la main est prise, le défilement s'arrête pour la visite.
function exUneMain(){
  if(EX.uneArret)return; EX.uneArret=true;
  var S=document.querySelector('.cm-xp-une'); if(!S)return;
  S.classList.remove('auto');
  var b=S.querySelector('.cm-xp-une-p'); if(b)b.remove();
}
function exUnePause(){
  EX.unePause=!EX.unePause;
  var S=document.querySelector('.cm-xp-une'); if(!S)return;
  S.classList.toggle('pause',EX.unePause);
  var b=S.querySelector('.cm-xp-une-p');
  if(b){b.innerHTML=cmI(EX.unePause?'jouer':'pause');b.setAttribute('aria-label',EX.unePause?'Reprendre le défilement':'Mettre en pause le défilement')}
}
function exUneDefile(r){
  clearTimeout(EX.uneT);
  EX.uneT=setTimeout(function(){
    var S=r.closest('.cm-xp-une'), n=r.children.length, best=0, d=1e9;
    for(var k=0;k<n;k++){var x=Math.abs(exUneX(r,k)-r.scrollLeft);if(x<d){d=x;best=k}}
    if(best!==EX.une){EX.une=best;exUnePoints(S,best)}
  },90);
}

/* ═══ DES TRADERS À DÉCOUVRIR ═══ */
function exTrCle(D){return EX.tr||(D.toi.length>=3?'toi':D.pop.length?'pop':'perf')}
function exTradersHTML(D){
  if(soc.public===null)return exProfilsSqHTML();
  var k=exTrCle(D), L=D[k]||[];
  if(!D.toi.length&&!D.pop.length&&!D.perf.length)return '';
  return '<section class="cm-xp-s cm-xp-trd" data-k="tr" aria-labelledby="cm-xp-trd-t">'
    +'<header class="cm-xp-h"><div><h3 id="cm-xp-trd-t">Des traders à découvrir</h3><span>'+exTrSous(k)+'</span></div>'
      +'<div class="cm-xp-nav"><button type="button" class="cm-rond" aria-label="Précédents" onclick="exDefiler(this,-1)">'+cmI('gauche')+'</button><button type="button" class="cm-rond" aria-label="Suivants" onclick="exDefiler(this,1)">'+cmI('droite')+'</button></div></header>'
    +'<div class="cm-xp-seg" role="radiogroup" aria-label="Quels traders" onkeydown="exSegTouche(event)">'+EX_TR.map(function(x){var on=x[0]===k;
        return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-v="'+x[0]+'" onclick="exTraders(\''+x[0]+'\')">'+x[1]+(D[x[0]]&&D[x[0]].length?'':'')+'</button>'}).join('')+'</div>'
    +(L.length?'<div class="cm-xp-r" role="list">'+L.map(function(x,i){return exCarteHTML(x,i,k)}).join('')+'</div>'
      :'<p class="cm-xp-vide">'+cmI('traders')+(k==='toi'?'Tu suis déjà les traders qui te ressemblent : regarde les plus suivis ou les plus performants.':'Personne pour l’instant.')+'</p>')
  +'</section>';
}
function exTrSous(k){return k==='toi'?'Ceux que suivent tes abonnements, chez tes prop firms, avec ton style':k==='pop'?'Abonnés, likes et repartages':'Payouts certifiés du mois et séries vertes, jamais un montant'}
// Pourquoi lui : ceux qui le suivent parmi tes abonnements, sinon une prop firm, un style, la ville.
function exRaison(x,k){
  if(k==='pop')return {t:cmPl(x.ab,'abonné')+(x.eng?' · '+cmPl(x.eng,'réaction'):''),pile:[]};
  if(k==='perf')return {t:exSousPerf(x,true).join(' · '),pile:[]};
  if(x.communs.length){var n0=sf.noms[x.communs[0]]||'un trader';return {t:'Suivi par '+n0+(x.communs.length>1?' et '+cmPl(x.communs.length-1,'autre'):''),pile:x.communs.slice(0,3)}}
  if(x.fC.length)return {t:'Trade aussi chez '+exFirmeDe(x.fC[0]).nom,pile:[],f:x.fC[0]};
  if(x.tC.length)return {t:x.tC.slice(0,2).join(' · ')+', comme toi',pile:[]};
  if(x.vC)return {t:'Dans ta ville',pile:[]};
  if(x.act)return {t:cmPl(x.act,'séance')+' ces deux semaines',pile:[]};
  return {t:cmPl(x.ab,'abonné'),pile:[]};
}
function exCarteHTML(x,i,k){
  var u=x.u, e=sfEtatSuivi(u.uid), nom=u.pseudo, C=CM_COUV[(u.couv|0)%CM_COUV.length], R=exRaison(x,k);
  var story=(sf.stories||[]).some(function(s){return s.uid===u.uid}), live=typeof cmlEnDirect==='function'&&cmlEnDirect(u.uid);
  var lieu=[u.ville?String(u.ville).split(',')[0]:'',(u.tags||[]).slice(0,2).join(' · ')].filter(Boolean).join(' · ');
  var vrf=typeof svVerifie==='function'&&svVerifie(u.uid);
  var pile=R.pile.length?'<span class="cm-pile" aria-hidden="true">'+R.pile.map(function(v){return '<span class="cm-pile-a">'+cmAv(v,sf.noms[v],'xs',false)+'</span>'}).join('')+'</span>':R.f?'<span class="cm-xp-pc-fl" aria-hidden="true">'+fLogo(R.f,'sm')+'</span>':'';
  return '<div class="cm-xp-pc" role="listitem" data-uid="'+esc(u.uid)+'" style="--hc:'+C[0]+';--sc:'+C[1]+'%">'
    +'<span class="cm-xp-pc-cv" aria-hidden="true"></span>'
    +(k!=='toi'?'<span class="cm-xp-rg" aria-hidden="true">'+(i+1)+'</span>':'')
    +'<button type="button" class="cm-xp-pc-a" onclick="sfProfil(\''+esc(u.uid)+'\')" aria-label="'+esc(nom+(live?' (en direct)':'')+' : '+R.t+(lieu?' · '+lieu:''))+'">'
      +'<span class="cm-xp-av'+(live?' cml-live':story?' story':'')+'">'+svBouclier(u.uid,nom,'lg')+(live?'<i class="cml-pastille" aria-hidden="true">EN DIRECT</i>':'')+'</span>'
      +'<b>'+esc(nom)+(vrf?'<span class="cm-xp-ok" aria-hidden="true">'+cmI('verifie')+'</span>':'')+'</b>'
      +'<em>'+esc(lieu||'Trader de futures')+'</em>'
    +'</button>'
    +'<span class="cm-xp-pc-4" aria-hidden="true">'+exMini4((u.stats&&u.stats.jours)||{})+'</span>'
    +'<span class="cm-xp-pc-r">'+pile+'<span>'+esc(R.t)+'</span></span>'
    +'<button type="button" class="cm-suivre'+(e.on?' on':'')+'" onclick="sfSuivre(\''+esc(u.uid)+'\')">'+(e.on?'':cmI('suivre'))+e.l+'</button>'
  +'</div>';
}
// Les 4 dernières semaines en vingt pastilles (les jours de bourse) : vert ou rouge plein, gris sans séance.
function exMini4(J){
  var auj=new Date(todayISO()+'T00:00:00'), lun=new Date(auj); lun.setDate(auj.getDate()-((auj.getDay()+6)%7)-21);
  var h='';
  for(var w=0;w<4;w++)for(var d=0;d<5;d++){
    var x=new Date(lun); x.setDate(lun.getDate()+w*7+d);
    if(x>auj){h+='<i class="f"></i>';continue}
    var j=J[spIso(x)]||{};
    h+='<i class="'+(Number(j.pnl)>0?'g':Number(j.pnl)<0?'r':'o')+(Number(j.pay)>0?' pay':'')+'"></i>';
  }
  return h;
}
function exTraders(k){
  EX.tr=k;
  var S=document.querySelector('.cm-xp-trd'); if(!S||!EX.D)return;
  var tmp=document.createElement('div'); tmp.innerHTML=exTradersHTML(EX.D);
  var n=tmp.firstElementChild; S.replaceWith(n);
  exRangs();
  var b=n.querySelector('.cm-xp-seg [aria-checked=true]'); if(b)b.focus({preventScroll:true});
}
function exSegTouche(e){
  var L=[].slice.call(e.currentTarget.querySelectorAll('button')), i=L.indexOf(document.activeElement); if(i<0)return;
  var j=e.key==='ArrowRight'||e.key==='ArrowDown'?i+1:e.key==='ArrowLeft'||e.key==='ArrowUp'?i-1:e.key==='Home'?0:e.key==='End'?L.length-1:null;
  if(j==null)return; e.preventDefault(); j=(j+L.length)%L.length; L[j].click();
}

/* ═══ PAR PROP FIRM ═══ */
function exFirmesHTML(D){
  if(soc.public===null)return '';
  var F=D.firmes; if(!F.length)return '';
  EX.firmes={}; F.forEach(function(x){EX.firmes[x.k]=x});
  var max=EX.firmesTout?F.length:8, moi=sfMoi();
  return '<section class="cm-xp-s cm-xp-fm" aria-labelledby="cm-xp-fm-t">'
    +'<header class="cm-xp-h"><div><h3 id="cm-xp-fm-t">Par prop firm</h3><span>Qui trade où dans la communauté</span></div></header>'
    +'<div class="cm-xp-fg">'+F.slice(0,max).map(function(x){
      var L=fLogo(x.nom,''), sig=exSigle(x.nom);
      var toi=x.uids.indexOf(moi)>=0, autres=x.uids.filter(function(u){return u!==moi});
      var meta=cmPl(x.uids.length,'trader')+(x.pay?' · '+cmPl(x.pay,'payout partagé','payouts partagés'):x.posts.length?' · '+cmPl(x.posts.length,'publication'):'');
      return '<button type="button" class="cm-xp-fc" onclick="exFirmeOuvrir(\''+esc(x.k)+'\')" aria-label="'+esc(x.nom+' : '+meta+(toi?', dont toi':''))+'">'
        +'<span class="cm-xp-fc-lg'+(L?' logo':'')+'" aria-hidden="true">'+(L||'<i>'+esc(sig)+'</i>')+'</span>'
        +'<span class="cm-xp-fc-t"><b>'+esc(x.nom)+'</b><em>'+esc(meta)+(toi?' · dont toi':'')+'</em></span>'
        +(autres.length?'<span class="cm-pile" aria-hidden="true">'+autres.slice(0,3).map(function(v){return '<span class="cm-pile-a">'+cmAv(v,sf.noms[v],'xs',false)+'</span>'}).join('')+'</span>':'')
        +cmI('droite','ch')
      +'</button>';
    }).join('')+'</div>'
    +(F.length>8?'<button type="button" class="cm-btn cm-xp-plus" onclick="EX.firmesTout=!EX.firmesTout;renderCommu()">'+(EX.firmesTout?'Moins de prop firms':'Voir les '+(F.length-8)+' autres')+'</button>':'')
  +'</section>';
}
function exFirmeOuvrir(k){
  var F=(EX.firmes||{})[k]; if(!F)return;
  var moi=sfMoi(), cpf=F.id?F:null, L=fLogo(F.nom,''), sig=exSigle(F.nom);
  var uids=F.uids.slice().sort(function(a,b){var sa=sfEtatSuivi(a).on?1:0,sb=sfEtatSuivi(b).on?1:0;return (a===moi)-(b===moi)||sb-sa||String(sf.noms[a]||'').localeCompare(String(sf.noms[b]||''))});
  var ligne=function(u){var n=u===moi?(socProfil().pseudo||'Toi'):(sf.noms[u]||'Trader'), x=sfEtatSuivi(u), pu=exPub(u)||{};
    var sous=u===moi?'C’est toi':[pu.ville?String(pu.ville).split(',')[0]:'',(pu.tags||[]).slice(0,2).join(' · ')].filter(Boolean).join(' · ');
    return '<div class="cm-ligne">'+cmAv(u,n,'m',false)+'<span class="cm-l-t"><b class="cm-nom" role="link" tabindex="0" onclick="spFermer(true);sfProfil(\''+esc(u)+'\')" onkeydown="cmEntree(event)">'+esc(n)+'</b>'+(sous?'<em>'+esc(sous)+'</em>':'')+'</span>'
      +(u!==moi?'<button type="button" class="cm-suivre'+(x.on?' on':'')+'" onclick="sfSuivre(\''+esc(u)+'\').then(function(){exFirmeOuvrir(\''+esc(k)+'\')})">'+x.l+'</button>':'')+'</div>'};
  var P=F.posts.slice(0,12); CM.listes=CM.listes||{}; CM.listes.xpf=P.map(function(p){return p.id});
  // une tuile ouvre la publication en grand après avoir rangé la feuille
  var tuiles=P.map(function(p){return cmTuileHTML(p,{liste:'xpf',auteur:true}).replace('onclick="cmPostOuvrir(','onclick="spFermer(true);cmPostOuvrir(')}).join('');
  var el=cmCalqueOuvrir('<div class="cm-ov-fond" onclick="spFermer()"></div>'
    +'<div class="cm-sheet cm-sheet-l cm-xp-fs" role="dialog" aria-modal="true" aria-labelledby="cm-sh-t" tabindex="-1">'
      +'<header class="cm-sheet-h"><span class="cm-xp-fc-lg'+(L?' logo':'')+'" aria-hidden="true">'+(L||'<i>'+esc(sig)+'</i>')+'</span><h3 id="cm-sh-t">'+esc(F.nom)+'</h3><button type="button" class="cm-rond" onclick="spFermer()" aria-label="Fermer" data-focus>'+cmI('croix')+'</button></header>'
      +'<div class="cm-sheet-b">'
        +'<div class="cm-xp-fs-k"><div><b>'+F.uids.length+'</b><span>'+(F.uids.length>1?'traders':'trader')+'</span></div><div><b>'+F.pay+'</b><span>'+(F.pay>1?'payouts partagés':'payout partagé')+'</span></div><div><b>'+F.posts.length+'</b><span>'+(F.posts.length>1?'publications':'publication')+'</span></div></div>'
        +(cpf?'<button type="button" class="cm-btn cm-xp-fs-g" onclick="exFirmeGuide(\''+esc(cpf.id)+'\')">'+cmI('firme')+'Son guide dans le comparateur'+cmI('droite','ch')+'</button>':'')
        +'<h4 class="cm-sheet-st">Les traders <em class="cm-pastille">'+uids.length+'</em></h4>'+uids.map(ligne).join('')
        +(tuiles?'<h4 class="cm-sheet-st">Ce qu’ils ont partagé</h4><div class="cm-mur cm-xp-fs-mur" data-carre>'+tuiles+'</div>':'')
      +'</div>'
    +'</div>');
  socImages(); if(el)cmTuilesVoir(el);
}
function exFirmeGuide(id){spFermer(true);if(typeof switchView==='function')switchView('comparateur');if(typeof cpfAller==='function')cpfAller('guide',id)}

/* Le chargement des profils mis en avant : des cartes grises, immobiles. */
function exProfilsSqHTML(){
  return '<section class="cm-xp-s" aria-busy="true"><header class="cm-xp-h"><div><i class="sq" style="width:180px;height:22px"></i></div></header>'
    +'<div class="cm-xp-sq">'+[0,1,2,3,4,5].map(function(){return '<i class="sq"></i>'}).join('')+'</div></section>';
}
/* Ce qui fait un profil performant, en mots (jamais un montant) : une ligne par raison sur la carte (« court » : le
   titre de la section dit déjà « du mois »), la phrase entière pour un lecteur d'écran. */
function exSousPerf(x,court){
  var t=[];
  if(x.pay)t.push(cmPl(x.pay,'payout certifié','payouts certifiés')+(court?'':' ce mois'));
  if(x.ser>=2)t.push(x.ser+' jours verts d’affilée');
  if(!t.length)t.push(cmPl(x.v,'jour vert','jours verts')+' ce mois');
  return court?t:t.join(' · ');
}
function exDefiler(b,s){var r=b.closest('.cm-xp-s').querySelector('.cm-xp-r');if(r)r.scrollBy({left:s*Math.max(200,r.clientWidth*.8),behavior:cmCalme()?'auto':'smooth'})}
function exRangs(){
  document.querySelectorAll('.cm-xp-s:not(.cm-xp-une)').forEach(function(s){
    var r=s.querySelector('.cm-xp-r'), n=s.querySelector('.cm-xp-nav'); if(!r||!n)return;
    var maj=function(){var d=r.scrollWidth-r.clientWidth;n.hidden=d<4;var b=n.querySelectorAll('button');if(b[0])b[0].disabled=r.scrollLeft<4;if(b[1])b[1].disabled=r.scrollLeft>d-4};
    if(!r.dataset.l){r.dataset.l='1';r.addEventListener('scroll',maj,{passive:true})}
    maj();
  });
}

/* ═══ À EXPLORER : LA MOSAÏQUE, FILTRÉE ═══ */
function exFiltrePasse(p,f){
  if(f==='tout')return true;
  var E=cmEnv(p), c=cmCat(p);
  if(f==='seance')return c==='seance'||c==='position';
  if(f==='payout')return c==='payout'||c==='challenge';
  if(f==='analyse')return /^(analyse|macro|micro)$/.test(c);
  // (la synchro n'est qu'au compte de Hichem : pour un autre membre, aucune séance n'est vérifiée, pas de filtre « Vérifiées »)
  if(f==='verif')return typeof cmVerifiee==='function'&&(cmVerifiee(E.g)||cmVerifiee(E.s));
  if(f.charAt(0)==='#'){var k=f.slice(1);return new RegExp('(^|\\s)#'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\wÀ-ÿ])','i').test(sfTexte(p))}
  return true;
}
function exMosaiqueHTML(D){
  var h='<section class="cm-xp-s cm-xp-ms" aria-labelledby="cm-xp-m"><header class="cm-xp-h"><div><h3 id="cm-xp-m">À explorer</h3><span>Les publications qui font réagir ces 30 derniers jours</span></div></header>';
  if(soc.posts===null)return h+'<div class="cm-mur cm-xp-mo" data-carre aria-busy="true">'+[0,1,2,3,4,5,6,7,8].map(function(i){return '<i class="sq cm-tuile-sq'+(i?'':' big')+'"></i>'}).join('')+'</div></section>';
  var T=D.posts;
  if(!T.length)return h+'<div class="cm-mur-vide"><span class="cm-mur-vide-i">'+cmI('explorer')+'</span><b>Rien à explorer pour l’instant</b><span>Les publications de la communauté arriveront ici : une séance, un payout, une analyse.</span>'
    +'<button type="button" class="cm-btn" onclick="socOnglet(\'fil\')">'+cmI('fil')+'Aller au Fil</button></div></section>';
  var F=EX_FILTRES.filter(function(x){return x[0]==='tout'||T.some(function(p){return exFiltrePasse(p,x[0])})}).map(function(x){return {v:x[0],l:x[1],ic:x[2],n:x[0]==='tout'?T.length:T.filter(function(p){return exFiltrePasse(p,x[0])}).length}});
  D.tags.forEach(function(t){var n=T.filter(function(p){return exFiltrePasse(p,'#'+t.k)}).length;if(n)F.push({v:'#'+t.k,l:'#'+t.t,ic:'tag',n:n})});
  var f=EX.f||'tout'; if(!F.some(function(x){return x.v===f}))f='tout';
  var L=T.filter(function(p){return exFiltrePasse(p,f)}).slice(0,30);
  CM.listes=CM.listes||{}; CM.listes.xp=L.map(function(p){return p.id});
  // Une grande tuile de temps en temps, à gauche puis à droite (le motif de douze tuiles d'explorer.css) ; pas pour
  // moins de cinq publications (le carré resterait à moitié vide).
  var gros=L.length>=5;
  return h+'<div class="cm-xp-ch" role="radiogroup" aria-label="Filtrer la mosaïque" onkeydown="exSegTouche(event)">'+F.map(function(x){var on=x.v===f;
      return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" onclick="exFiltre(\''+esc(x.v)+'\')">'+cmI(x.ic)+'<span>'+esc(x.l)+'</span><em>'+x.n+'</em></button>'}).join('')+'</div>'
    +'<div class="cm-mur cm-xp-mo" data-carre id="ex-mo">'+L.map(function(p,i){return cmTuileHTML(p,{big:gros&&(i%12===0||i%12===6),liste:'xp',auteur:true})}).join('')+'</div></section>';
}
function exFiltre(v){
  EX.f=v;
  var S=document.querySelector('.cm-xp-ms'); if(!S||!EX.D)return;
  var tmp=document.createElement('div'); tmp.innerHTML=exMosaiqueHTML(EX.D);
  var n=tmp.firstElementChild; S.replaceWith(n);
  socImages(); cmTuilesVoir(n);
  var b=n.querySelector('.cm-xp-ch [aria-checked=true]'); if(b)b.focus({preventScroll:true});
}

/* ═══ TROUVER VOS TRADERS ═══ */
function exContactsOk(){return !!(navigator.contacts&&typeof navigator.contacts.select==='function')}
function exTrouverHTML(){
  // Les trois autres façons : des capsules sobres, le symbole et le nom ; ce qu'elles font dans leur bulle (et pour un
  // lecteur d'écran) — la façon choisie le redit en ouvrant son panneau.
  var m=EX.mode, b=function(k,ic,t,s){var on=m===k;return '<button type="button" class="cm-xp-mb'+(on?' on':'')+'" aria-pressed="'+on+'" aria-controls="ex-res" data-tip="'+esc(s)+'" onclick="exMode(\''+k+'\')">'+cmI(ic)+'<b>'+t+'</b><em class="cm-sr">'+s+'</em></button>'};
  return '<section class="cm-xp-tr" aria-labelledby="cm-xp-tr-t">'
    +'<h3 class="cm-xp-tr-t" id="cm-xp-tr-t">Trouver vos traders</h3>'
    +'<div class="cm-q cm-xp-q" role="search">'+cmI('loupe')+'<input id="ex-q" type="search" autocomplete="off" placeholder="Pseudo, ville, style…" aria-label="Chercher un trader par pseudo, ville ou style" aria-controls="ex-res" value="'+esc(EX.q)+'" oninput="exChercher(this.value)"/></div>'
    +'<div class="cm-xp-modes" role="group" aria-label="Autres façons de trouver un trader">'
      +b('tel','tel','Par numéro','Celui d’un trader que tu connais')
      +b('geo','position','Autour de moi','Ta ville, ou à quelques kilomètres')
      +b('contacts','contacts','Mes contacts',exContactsOk()?'Ceux de ton téléphone sur Minotor':'Sur Android, avec Chrome')
    +'</div>'
    +'<div class="cm-xp-res" id="ex-res" aria-live="polite">'+exResHTML()+'</div>'
  +'</section>';
}
function exMode(m){
  EX.mode=EX.mode===m?'':m;
  document.querySelectorAll('.cm-xp-mb').forEach(function(b){var on=b.getAttribute('onclick').indexOf("'"+EX.mode+"'")>=0&&!!EX.mode;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  exResMaj();
  // le panneau de la façon choisie paraît (une fois : la saisie qui suit ne le rejoue pas)
  var r=document.getElementById('ex-res');
  if(r&&EX.mode&&!cmCalme()){r.classList.remove('entre');void r.offsetWidth;r.classList.add('entre');clearTimeout(EX.tEntre);EX.tEntre=setTimeout(function(){r.classList.remove('entre')},420)}
  var f=document.querySelector(EX.mode==='tel'?'#ex-tel':EX.mode==='geo'?'#ex-res .cm-xp-p button':EX.mode==='contacts'?'#ex-res .cm-xp-p button':null);
  if(f&&EX.mode==='tel')try{f.focus({preventScroll:true})}catch(_){}
}
function exResMaj(){
  var r=document.getElementById('ex-res'); if(!r)return;
  var a=document.activeElement, id=a&&r.contains(a)&&a.id, pos=a&&a.selectionStart;
  r.innerHTML=exResHTML();
  if(id){var x=document.getElementById(id);if(x){x.focus();try{if(pos!=null)x.setSelectionRange(pos,pos)}catch(_){}}}
}
function exLigneHTML(uid,nom,sous){
  var e=sfEtatSuivi(uid), moi=uid===sfMoi();
  return '<div class="cm-ligne cm-xp-l">'+cmAv(uid,nom,'m')+'<span class="cm-xp-l-t">'+cmNomLien(uid,nom)+(sous?'<em>'+esc(sous)+'</em>':'')+'</span>'
    +(moi?'<em class="cm-xp-toi">C’est toi</em>':'<button type="button" class="cm-suivre'+(e.on?' on':'')+'" onclick="sfSuivre(\''+esc(uid)+'\').then(exResMaj)">'+(e.on?'':cmI('suivre'))+e.l+'</button>')+'</div>';
}
function exNomDe(uid){var u=(soc.public||[]).find(function(x){return x.uid===uid});return sf.noms[uid]||(u&&u.pseudo)||'Un trader'}
function exResHTML(){
  var m=EX.mode, S=socProfil();
  if(m==='tel')return exTelHTML(S);
  if(m==='geo')return exGeoHTML(S);
  if(m==='contacts')return exContactsHTML();
  var q=sfNorm(EX.q); if(!q)return '';
  var moi=sfMoi();
  var L=Object.keys(sf.noms).filter(function(u){return u!==moi&&sf.noms[u]&&sf.noms[u]!=='Privé'}).map(function(u){
    var pu=(soc.public||[]).find(function(x){return x.uid===u})||{}, priv=sfPrive(u), nom=sfNorm(sf.noms[u]);
    var ex=priv?'':sfNorm([pu.ville||''].concat(pu.tags||[]).join(' '));
    var sc=nom.indexOf(q)===0?4:nom.indexOf(q)>=0?3:ex.indexOf(q)>=0?2:0;
    return {u:u,sc:sc,sous:priv?'Profil privé':[pu.ville,(pu.tags||[]).slice(0,2).join(' · ')].filter(Boolean).join(' · ')};
  }).filter(function(x){return x.sc}).sort(function(a,b){return b.sc-a.sc||sf.noms[a.u].localeCompare(sf.noms[b.u])}).slice(0,12);
  return L.length?'<div class="cm-xp-ls">'+L.map(function(x){return exLigneHTML(x.u,sf.noms[x.u],x.sous)}).join('')+'</div>'
    :'<p class="cm-xp-vide">Aucun trader ne correspond à « '+esc(EX.q)+' ».</p>';
}
function exChercher(v){EX.q=String(v||'');if(EX.mode){EX.mode='';document.querySelectorAll('.cm-xp-mb').forEach(function(b){b.classList.remove('on');b.setAttribute('aria-pressed','false')})}exResMaj()}

/* ── Par numéro : l'empreinte du numéro au format international, jamais le numéro ── */
function exTelNorme(t){
  var s=String(t||'').replace(/[^\d+]/g,'');
  if(s.indexOf('00')===0)s='+'+s.slice(2);
  if(s.charAt(0)!=='+'){
    if(s.charAt(0)==='0'&&s.length===10)s='+33'+s.slice(1);
    else if(s.length===9&&/^[67]/.test(s))s='+33'+s;
    else return '';
  }
  var d=s.slice(1).replace(/\D/g,'');
  if(d.indexOf('330')===0&&d.length===12)d='33'+d.slice(3);
  if(d.length<8||d.length>15)return '';
  return '+'+d;
}
async function exTelHash(e164){
  var b=new TextEncoder().encode('minotor:'+e164), h=await crypto.subtle.digest('SHA-256',b);
  return [].map.call(new Uint8Array(h),function(x){return x.toString(16).padStart(2,'0')}).join('');
}
function exTelHTML(S){
  var R=EX.telRes, res='';
  if(R){
    if(R.err)res='<p class="cm-xp-err">'+esc(R.err)+'</p>';
    else if(R.uid)res='<div class="cm-xp-ls">'+exLigneHTML(R.uid,exNomDe(R.uid),R.uid===sfMoi()?'':'Trouvé par son numéro')+'</div>';
    else res='<p class="cm-xp-vide">Aucun trader n’a lié ce numéro à son profil. Il peut le faire ici même, dans Explorer.</p>';
  }
  return '<div class="cm-xp-p">'
    +'<label class="cm-champ"><span>Le numéro d’un trader</span><span class="cm-xp-tel"><input id="ex-tel" type="tel" inputmode="tel" autocomplete="off" placeholder="06 12 34 56 78 ou +33 6 12…" value="'+esc(EX.tel)+'" oninput="EX.tel=this.value" onkeydown="if(event.key===\'Enter\'){event.preventDefault();exTelChercher()}"/>'
      +'<button type="button" class="cm-btn" onclick="exTelChercher()">'+cmI('loupe')+'Chercher</button></span></label>'
    +res
    +'<div class="cm-xp-moi">'+(S.telH
      ?'<span class="cm-xp-moi-t">'+cmI('check')+'<span><b>Ton numéro est lié</b> (finissant par '+esc(S.telFin||'··')+') : un trader qui le connaît te trouve.</span></span><button type="button" class="cm-btn mini" onclick="exTelDelier()">Retirer</button>'
      :'<span class="cm-xp-moi-t">'+cmI('tel')+'<span><b>Te faire trouver par ton numéro</b>Seuls ceux qui le connaissent déjà pourront te trouver.</span></span>'
        +'<span class="cm-xp-tel"><input id="ex-tel-moi" type="tel" inputmode="tel" autocomplete="tel" placeholder="Ton numéro" aria-label="Ton numéro de téléphone" onkeydown="if(event.key===\'Enter\'){event.preventDefault();exTelLier()}"/><button type="button" class="cm-btn" onclick="exTelLier()">Lier mon numéro</button></span>')
      +(EX.telMoiErr?'<p class="cm-xp-err">'+esc(EX.telMoiErr)+'</p>':'')+'</div>'
    +'<p class="cm-xp-n">'+cmI('cadenas')+'Ton numéro n’est jamais montré ni gardé en clair : seule son empreinte (SHA-256) est enregistrée. Elle se vérifie une à une, elle ne se liste pas.</p>'
  +'</div>';
}
async function exTelChercher(){
  var v=(document.getElementById('ex-tel')||{}).value||EX.tel, e=exTelNorme(v);
  EX.tel=v;
  if(!e){EX.telRes={err:'Ce numéro est incomplet : 10 chiffres (06…), ou le format international (+33…).'};exResMaj();return}
  try{
    var h=await exTelHash(e), F=window.fbFns, x=await F.getDoc(F.doc(window.fbDb,'annuaire',h));
    EX.telRes=x.exists()&&x.data()&&x.data().uid?{uid:x.data().uid}:{};
    if(EX.telRes.uid&&!sf.noms[EX.telRes.uid]&&soc.public===null)sfCharger();
  }catch(err){EX.telRes={err:err.code==='permission-denied'?'La recherche par numéro n’est pas encore ouverte : la règle Firestore « annuaire » doit être publiée.':'La recherche n’a pas abouti : '+(err.message||'erreur')}}
  exResMaj();
}
async function exTelLier(){
  var v=(document.getElementById('ex-tel-moi')||{}).value, e=exTelNorme(v);
  if(!e){EX.telMoiErr='Ce numéro est incomplet : 10 chiffres (06…), ou le format international (+33…).';exResMaj();return}
  var d=getUserData(); if(!d)return;
  var h=await exTelHash(e), F=window.fbFns;
  d.social=Object.assign({pseudo:'',visible:false},d.social);
  try{
    if(d.social.telH&&d.social.telH!==h)await F.deleteDoc(F.doc(window.fbDb,'annuaire',d.social.telH)).catch(function(){});
    await F.setDoc(F.doc(window.fbDb,'annuaire',h),{uid:currentUser.uid,maj:Date.now()});
  }catch(err){
    // Refusé : un numéro déjà lié à un autre compte (la règle ne laisse personne prendre l'empreinte d'un autre), sinon la règle manque.
    var pris=false;
    if(err.code==='permission-denied')try{var x=await F.getDoc(F.doc(window.fbDb,'annuaire',h));pris=!!(x.exists()&&x.data()&&x.data().uid&&x.data().uid!==currentUser.uid)}catch(_){}
    EX.telMoiErr=pris?'Ce numéro est déjà lié à un autre compte Minotor : retire-le de cet autre compte d’abord.'
      :err.code==='permission-denied'?'La recherche par numéro n’est pas encore ouverte : la règle Firestore « annuaire » doit être publiée.':(err.message||'Erreur');
    exResMaj();return}
  d.social.telH=h; d.social.telFin=e.slice(-2);
  await saveUserData(d);
  EX.telMoiErr=''; sfToast('Ton numéro est lié'); exResMaj();
}
async function exTelDelier(){
  var d=getUserData(); if(!d||!d.social||!d.social.telH)return;
  if(!await jdConfirmer({titre:'Retirer ton numéro ?',texte:'Plus personne ne pourra te trouver par ton numéro. Tu pourras le lier à nouveau.',ok:'Retirer',danger:true}))return;
  var F=window.fbFns;
  try{await F.deleteDoc(F.doc(window.fbDb,'annuaire',d.social.telH))}catch(_){}
  delete d.social.telH; delete d.social.telFin;
  await saveUserData(d);
  sfToast('Ton numéro est retiré'); exResMaj();
}

/* ── Autour de moi : la position arrondie (0,1°), jamais plus précise ; sinon la ville ── */
function exKm(a,b){
  var R=6371, k=Math.PI/180, dLa=(b.la-a.la)*k, dLo=(b.lo-a.lo)*k;
  var x=Math.sin(dLa/2)*Math.sin(dLa/2)+Math.cos(a.la*k)*Math.cos(b.la*k)*Math.sin(dLo/2)*Math.sin(dLo/2);
  return 2*R*Math.asin(Math.min(1,Math.sqrt(x)));
}
function exKmTxt(k){return k<8?'tout près de toi':'à ~'+(k<50?Math.max(10,Math.round(k/5)*5):Math.round(k/10)*10)+' km'}
function exVille(v){return sfNorm(String(v||'').split(',')[0]).replace(/[^a-z0-9 ]/g,'').trim()}
function exGeoHTML(S){
  var moi=sfMoi(), maVille=exVille(S.ville), pub=(soc.public||[]).filter(function(u){return u&&u.uid!==moi&&u.pseudo&&!u.prive&&!sfPrive(u.uid)});
  var proches=[], vus={};
  if(EX.geo)pub.forEach(function(u){if(u.geo&&isFinite(u.geo.la)&&isFinite(u.geo.lo)){var k=exKm(EX.geo,u.geo);if(k<=150){proches.push({u:u,k:k});vus[u.uid]=1}}});
  proches.sort(function(a,b){return a.k-b.k});
  var ville=maVille?pub.filter(function(u){return !vus[u.uid]&&exVille(u.ville)===maVille}):[];
  var h='<div class="cm-xp-p">';
  if(!EX.geo){
    h+='<div class="cm-xp-moi"><span class="cm-xp-moi-t">'+cmI('position')+'<span><b>Les traders autour de toi</b>Ta position est arrondie à une dizaine de kilomètres ; elle n’est publiée que si tu le choisis.</span></span>'
      +'<button type="button" class="cm-btn" onclick="exGeo()"'+(EX.geoEnCours?' disabled':'')+'>'+cmI('position')+(EX.geoEnCours?'Localisation…':'Utiliser ma position')+'</button></div>'
      +(EX.geoErr?'<p class="cm-xp-err">'+esc(EX.geoErr)+'</p>':'');
  }else{
    h+=proches.length?'<div class="cm-xp-ls">'+proches.slice(0,20).map(function(x){return exLigneHTML(x.u.uid,x.u.pseudo,exKmTxt(x.k)+(x.u.ville?' · '+x.u.ville:''))}).join('')+'</div>'
      :'<p class="cm-xp-vide">Personne n’a encore choisi d’apparaître autour de toi (150 km). Sois le premier : active l’interrupteur ci-dessous.</p>';
  }
  if(ville.length)h+='<h4 class="cm-xp-st">'+cmI('pin')+'Dans ta ville · '+esc(S.ville.split(',')[0])+'</h4><div class="cm-xp-ls">'+ville.slice(0,20).map(function(u){return exLigneHTML(u.uid,u.pseudo,u.ville||'')}).join('')+'</div>';
  else if(!maVille)h+='<p class="cm-xp-n">'+cmI('pin')+'Ajoute ta ville dans « Modifier le profil » : les traders de ta ville t’apparaîtront ici, même sans ta position.</p>';
  h+='<div class="cm-xp-vis">'+cmSwitch('ex-geo-on',!!S.geoOn,'Apparaître dans « Autour de moi »','Ta position arrondie (une dizaine de kilomètres) sur ton profil public. '+(S.prive?'Ton profil est privé : elle n’est pas publiée.':'Tu peux l’éteindre quand tu veux.'))+'</div>';
  return h+'</div>';
}
function exGeo(){
  if(!navigator.geolocation){EX.geoErr='Ton navigateur ne donne pas ta position. Ajoute ta ville à ton profil : les traders de ta ville apparaîtront ici.';exResMaj();return}
  EX.geoEnCours=true;EX.geoErr='';exResMaj();
  navigator.geolocation.getCurrentPosition(function(p){
    EX.geoEnCours=false;
    EX.geo={la:Math.round(p.coords.latitude*10)/10,lo:Math.round(p.coords.longitude*10)/10};
    var d=getUserData();
    if(d&&d.social&&d.social.geoOn){d.social.geo=EX.geo;saveUserData(d);socPublier().catch(function(){})}
    exResMaj();
  },function(e){
    EX.geoEnCours=false;
    EX.geoErr=e&&e.code===1?'Tu as refusé la localisation : autorise-la dans ton navigateur, ou ajoute ta ville à ton profil.':'Ta position n’a pas pu être lue. Réessaie, ou ajoute ta ville à ton profil.';
    exResMaj();
  },{enableHighAccuracy:false,timeout:12000,maximumAge:600000});
}
async function exGeoVisible(on){
  var d=getUserData(); if(!d)return;
  d.social=Object.assign({pseudo:'',visible:false},d.social);
  d.social.geoOn=!!on;
  if(on&&EX.geo)d.social.geo=EX.geo;
  if(!on)delete d.social.geo;
  await saveUserData(d);
  // Le profil public republié et la liste relue (sans elle, le pupitre et le Fil perdraient leurs chiffres).
  socChargerPublic().catch(function(){});
  sfToast(on?(EX.geo?'Tu apparais autour de toi':'Tu apparaîtras dès que ta position sera lue'):'Tu n’apparais plus autour de toi');
  if(on&&!EX.geo)exGeo();
}

/* ── Mes contacts (Contact Picker) : les numéros restent sur l'appareil, seules leurs empreintes sont cherchées ── */
function exContactsHTML(){
  if(!exContactsOk())return '<div class="cm-xp-p"><p class="cm-xp-vide">'+cmI('contacts')+'Ton navigateur ne donne pas accès à tes contacts : c’est possible sur Android, avec Chrome. Ailleurs, cherche un trader par son numéro.</p>'
    +'<button type="button" class="cm-btn" onclick="exMode(\'tel\')">'+cmI('tel')+'Chercher par numéro</button></div>';
  var C=EX.contacts, h='<div class="cm-xp-p"><div class="cm-xp-moi"><span class="cm-xp-moi-t">'+cmI('contacts')+'<span><b>Tes contacts sur Minotor</b>Choisis les contacts à vérifier : leurs numéros ne quittent pas ton téléphone, seules leurs empreintes sont cherchées.</span></span>'
    +'<button type="button" class="cm-btn" onclick="exContacts()"'+(C&&C.enCours?' disabled':'')+'>'+cmI('contacts')+(C&&C.enCours?'Recherche…':'Choisir des contacts')+'</button></div>';
  if(C&&C.err)h+='<p class="cm-xp-err">'+esc(C.err)+'</p>';
  else if(C&&!C.enCours)h+=C.l.length?'<div class="cm-xp-ls">'+C.l.map(function(x){return exLigneHTML(x.uid,exNomDe(x.uid),x.nom?'Dans tes contacts : '+x.nom:'Dans tes contacts')}).join('')+'</div>'
    :'<p class="cm-xp-vide">Aucun de ces '+cmPl(C.n||0,'numéro')+' n’est lié à un profil Minotor pour l’instant.</p>';
  return h+'</div>';
}
async function exContacts(){
  if(!exContactsOk())return;
  var L;
  try{L=await navigator.contacts.select(['name','tel'],{multiple:true})}catch(e){EX.contacts={err:'L’accès aux contacts a été refusé.'};exResMaj();return}
  var nums=[], vu={};
  (L||[]).forEach(function(c){(c.tel||[]).forEach(function(t){var e=exTelNorme(t);if(e&&!vu[e]){vu[e]=1;nums.push({nom:(c.name&&c.name[0])||'',e:e})}})});
  nums=nums.slice(0,300);
  EX.contacts={enCours:true,l:[],n:nums.length};exResMaj();
  var F=window.fbFns, moi=sfMoi(), tr=[], deja={}, refus=false;
  for(var i=0;i<nums.length;i+=10){
    await Promise.all(nums.slice(i,i+10).map(async function(n){
      try{var h=await exTelHash(n.e), x=await F.getDoc(F.doc(window.fbDb,'annuaire',h));
        if(x.exists()){var u=x.data().uid;if(u&&u!==moi&&!deja[u]){deja[u]=1;tr.push({uid:u,nom:n.nom})}}}
      catch(e){if(e&&e.code==='permission-denied')refus=true}
    }));
  }
  EX.contacts=refus&&!tr.length?{err:'La recherche par numéro n’est pas encore ouverte : la règle Firestore « annuaire » doit être publiée.'}:{l:tr,n:nums.length};
  exResMaj();
}
(function(){
  document.addEventListener('change',function(e){var t=e.target;if(t&&t.id==='ex-geo-on')exGeoVisible(t.checked)});
})();
