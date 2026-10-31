/* ══════════════════════════════════════════════════════════════════
   DISCIPLINE — le bilan du soir (l'ancien Risk Management)
   La page (#dsc, vue « risk »), au style d'Apple (iOS 26 / macOS 26 ;
   choix de l'utilisateur, 13 octobre 2026) :
   - l'en-tête : le jour (‹ ›, « Aujourd'hui ») et « Configurer » ;
   - le pupitre (.dsc-salle : le verre sombre du site, le nom du jour en
     mot géant — le seul de la page) : la question du soir, le score,
     « Tout est respecté » ; l'anneau du jour, partagé en cases (une par
     règle : tenue en vert plein, pas tenue un jour passé en rouge plein,
     à cocher en gris) ; la courbe et les barres des 35 derniers jours ;
     cinq instruments (série, moyenne, jours parfaits, règles du jour,
     comptes suivis) ;
   - la checklist du soir : une carte « Pour tous les comptes », puis une
     par compte, en liste des Rappels d'Apple (la coche ronde, verte
     quand la règle est tenue) ;
   - le mot du soir, les cinq dernières semaines, la règle par règle.
   Le vert ne dit que ce qui est tenu (une case pleine, une barre, un
   anneau, un chiffre), jamais un accent : ni liseré, ni lueur, ni fond
   translucide, ni point « en direct ».
   Cocher allume la ligne, sa case de l'anneau et le score ; l'arrivée et le
   changement de jour s'animent ; rien ne bouge en mouvement réduit.
   « Configurer » (dscCfgOuvrir) : la fenêtre de verre du centre d'ajout —
   règles pour tous les comptes ou par compte (jours de la semaine),
   fenêtres horaires et contrats maximum d'un compte, bibliothèque de
   règles, et à droite la checklist du soir telle qu'elle sera. Les
   données restent celles de data.risk (regles, comptes, days) :
   l'historique ne bouge pas.
   ══════════════════════════════════════════════════════════════════ */
var DSC={date:null,cfg:null,vu:null,tNote:null,vus:{},rr:false,vient:null,entree:false};
var DSC_J=[[1,'L','Lundi'],[2,'M','Mardi'],[3,'M','Mercredi'],[4,'J','Jeudi'],[5,'V','Vendredi'],[6,'S','Samedi'],[0,'D','Dimanche']];
var DSC_ICO={
  reglage:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>',
  ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  flamme:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 01-10 0c0-2.2 1-3.7 2.3-4.8.2 1.6 1 2.6 2 3 .1-3.2-.3-5.6.7-8.2z"/>',
  bouclier:'<path d="M12 3l8 3v6c0 4.6-3.4 8.3-8 9-4.6-.7-8-4.4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  horloge:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  pile:'<path d="M4 8l8-4 8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/>',
  livre:'<path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5v-15z"/><path d="M4 20.5A2.5 2.5 0 016.5 18H20v3H6.5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', moins:'<path d="M5 12h14"/>',
  cible:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  plume:'<path d="M20 4c-6 0-11 4.5-12 11l-3 5"/><path d="M8 15c4 0 8-2 10-7"/>',
  lien:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  etoile:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  lune:'<path d="M19 14.5A7.5 7.5 0 019.5 5a7.5 7.5 0 109.5 9.5z"/>',
  calendrier:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  gauche:'<path d="M14.5 6l-6 6 6 6"/>', droite:'<path d="M9.5 6l6 6-6 6"/>',
  tous:'<path d="M2.8 12.6l4 4L14.3 9"/><path d="M10.6 16.1l.9.9L21.2 9"/>',
  // « Tout est respecté », « Tout cocher » : la coche dans un cercle (le symbole checkmark_circle du style Apple)
  faire:'<circle cx="12" cy="12" r="8.5"/><path d="M8.3 12.3l2.5 2.5 4.9-5.1"/>',
  croix:'<path d="M7.5 7.5l9 9M16.5 7.5l-9 9"/>',
  liste:'<path d="M10.5 7h9.5M10.5 12h9.5M10.5 17h9.5"/><path d="M3.8 7l1.3 1.3L7.6 5.8M3.8 12l1.3 1.3 2.5-2.5M3.8 17l1.3 1.3 2.5-2.5"/>',
  compte:'<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="M3.5 10h17M7.5 14.5h4"/>'
};
function dscIco(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(DSC_ICO[k]||'')+'</svg>'}
function dscIso(){return DSC.date||todayISO()}
function dscNom(n){return typeof nomDe==='function'?nomDe(n):compteNom(n)}
function dscDate(iso,o){return new Date(iso+'T00:00:00').toLocaleDateString('fr-FR',o||{weekday:'long',day:'numeric',month:'long'})}
function dscMaj(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1)}
function dscDecale(iso,n){var d=new Date(iso+'T00:00:00');d.setDate(d.getDate()+n);return isoDay(d)}
function dscPlur(n,s,p){return n+' '+(n>1?(p||s+'s'):s)}
function dscCalme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}

/* ── Les chiffres ── */
// Le score d'une journée tenue (null si elle n'a pas de bilan).
function dscScoreDe(iso){
  var R=riskData(), d=R.days[iso]; if(!d)return null;
  var it=riskItems(iso), ch=d.checks||{};
  var done=it.filter(function(x){return ch[x.key]}).length;
  return {done:done,total:it.length,pct:it.length?Math.round(done/it.length*100):0,d:d,it:it};
}
/* Un bilan compte dès que le trader y a mis la main — une case cochée ou décochée (d.man), une case cochée sans lecture de
   ses trades (une règle qui ne se mesure pas, un jour d'avant la lecture), le mot du soir, un ancien verdict posé à la main —,
   ou quand la lecture de ses trades a décidé de toutes ses règles (verif.js). Une journée seulement pré-remplie par ses
   trades (quelques cases cochées toutes seules, le reste à faire) n'est pas encore un bilan : elle ne casse pas la série. */
function dscMain(d){
  if(!d)return false;
  if(String(d.conclusion||'').trim()||(d.man&&Object.keys(d.man).length)||(d.verdict&&!d.vAuto))return true;
  var ch=d.checks||{},au=d.auto||{};
  return Object.keys(ch).some(function(k){return ch[k]&&!au[k]});
}
function dscComplet(s){
  var au=s.d.auto||{},ch=s.d.checks||{},it=s.it||[];
  return it.length>0&&Object.keys(au).length>0&&it.every(function(x){return ch[x.key]||au[x.key]==='ko'});
}
function dscTenu(s){return !!s&&s.total>0&&(dscMain(s.d)||dscComplet(s))}
// Ce qu'on peut encore cocher d'un geste (« Tout est respecté », « Tout cocher ») : pas une règle que tes trades disent pas
// tenue, ni le journal qui attend ses notes ce soir — sauf une case que tu as déjà prise en main.
function dscActionnables(items,d){
  var man=(d&&d.man)||{};
  return items.filter(function(x){var e=typeof dsvLu==='function'?dsvLu(x.key):null;return man[x.key]||(e!=='ko'&&e!=='att')});
}
function dscVerdictAuto(pct){return pct>=100?'ok':pct>=60?'partial':'ko'}
// Un jour parfait : toutes les cases cochées, ou jugé « Respecté » par le trader lui-même.
function dscParfait(s){return dscTenu(s)&&(s.done===s.total||s.d.verdict==='ok')}
// L'état d'une journée, qui donne sa couleur : parfait (vert), partiel (orange, dès 60 % — le seuil du verdict),
// non tenu (rouge), sans bilan (gris).
function dscEtat(s){if(!dscTenu(s))return 'vide';if(dscParfait(s))return 'ok';return s.pct>=60?'mi':'ko'}
// L'état d'un jour dans les frises : ce soir, tant que tout n'est pas tenu, le bilan est « en cours » (neutre, comme le pupitre).
function dscEtatJour(iso,s){var e=dscEtat(s);return iso===todayISO()&&e!=='vide'&&e!=='ok'?'cours':e}
var DSC_ETAT={ok:'parfait',mi:'partiel',ko:'non tenu',cours:'bilan en cours',vide:'pas de bilan',futur:'à venir'};
// Les jours parfaits d'affilée : un jour sans bilan (pas de trading) ne casse pas la série.
function dscSerie(){
  var R=riskData(), auj=todayISO();
  var ks=Object.keys(R.days).filter(function(k){return k<=auj}).sort().reverse(), n=0;
  for(var i=0;i<ks.length;i++){
    var s=dscScoreDe(ks[i]);
    if(!dscTenu(s))continue;
    if(dscParfait(s))n++;
    else if(ks[i]===auj)continue;   // ce soir n'est peut-être pas fini
    else break;
  }
  return n;
}
function dscStats(){
  var R=riskData(), auj=todayISO(), lim=dscDecale(auj,-29);
  var n=0,somme=0,parfaits=0,regles={};
  Object.keys(R.days).filter(function(k){return k>=lim&&k<=auj}).forEach(function(k){
    var s=dscScoreDe(k); if(!dscTenu(s))return;
    n++; somme+=s.pct; if(dscParfait(s))parfaits++;
    s.it.forEach(function(x){
      var c=x.regle?'r:'+String(x.label).trim().toLowerCase():x.key.split(':')[0];
      var lab=x.regle?x.label:(x.group==='Horaires'?'Fenêtres horaires':'Contrats maximum');
      var o=regles[c]=regles[c]||{label:lab,ok:0,n:0};
      o.n++; if(s.d.checks&&s.d.checks[x.key])o.ok++;
    });
  });
  var l=Object.keys(regles).map(function(c){var o=regles[c];o.pct=Math.round(o.ok/o.n*100);return o});
  l.sort(function(a,b){return a.pct-b.pct||b.n-a.n});
  return {n:n,moy:n?Math.round(somme/n):null,parfaits:parfaits,regles:l};
}
// Les n derniers jours, jusqu'à aujourd'hui : la courbe et le code-barres du pupitre.
function dscFrise(n){
  var auj=todayISO(), F=[];
  for(var i=n-1;i>=0;i--){var iso=dscDecale(auj,-i), s=dscScoreDe(iso), e=dscEtatJour(iso,s);F.push({iso:iso,s:s,e:e,pct:e==='vide'?null:s.pct})}
  return F;
}
// Les derniers bilans, du plus ancien au plus récent (les pastilles de la série) ; ce soir n'y entre que parfait, comme dans la série.
function dscDerniers(n){
  var R=riskData(), auj=todayISO(), L=[];
  var ks=Object.keys(R.days).filter(function(k){return k<=auj}).sort().reverse();
  for(var i=0;i<ks.length&&L.length<n;i++){var e=dscEtat(dscScoreDe(ks[i]));if(e!=='vide'&&(ks[i]!==auj||e==='ok'))L.unshift({iso:ks[i],e:e})}
  return L;
}
// Le numéro de la semaine (lundi premier jour, comme le calendrier).
function dscNumSem(iso){
  var d=new Date(iso+'T12:00:00');d.setDate(d.getDate()-((d.getDay()+6)%7)+3);
  var p=new Date(d.getFullYear(),0,4);return 1+Math.round(((d-p)/864e5-3+((p.getDay()+6)%7))/7);
}
// Les cinq dernières semaines, du lundi au dimanche, et le bilan de chacune.
function dscSemaines(){
  var auj=todayISO(), d0=new Date(auj+'T00:00:00'), lundi=dscDecale(auj,-((d0.getDay()+6)%7)-28), S=[];
  for(var w=0;w<5;w++){
    var j=[];
    for(var i=0;i<7;i++){var iso=dscDecale(lundi,w*7+i), s=iso<=auj?dscScoreDe(iso):null;j.push({iso:iso,s:s,e:iso>auj?'futur':dscEtatJour(iso,s)})}
    var t=j.filter(function(x){return x.e!=='futur'&&x.e!=='vide'});
    S.push({j:j,n:t.length,parf:t.filter(function(x){return x.e==='ok'}).length,num:dscNumSem(j[0].iso),
      moy:t.length?Math.round(t.reduce(function(a,x){return a+x.s.pct},0)/t.length):null});
  }
  return S;
}
function dscMajNav(){
  var sc=riskScore(todayISO()), nb=document.getElementById('nav-risk');
  if(nb)nb.textContent=sc.total?sc.done+'/'+sc.total:'—';
}

/* ── Les comptes ── */
function dscPhaseDe(a){return (a.phase||'challenge')==='funded'?(typeof estLive==='function'&&estLive(a)?'live':'funded'):'challenge'}
/* La section d'un compte dans la Discipline : un compte démo forme la sienne, « Démo », après les comptes réels (ses cartes,
   « Configurer » par compte) ; dscPhaseDe reste la phase (les Statistiques la lisent). */
function dscSectDe(a){return typeof estDemo==='function'&&estDemo(a)?'demo':dscPhaseDe(a)}
var DSC_RANG={challenge:0,funded:1,live:2,demo:3};
var DSC_PH={challenge:'Challenge',funded:'Financé',live:'Live',demo:'Démo'};
// La phase d'un compte en pastille (l'en-tête d'une carte) ; un compte démo : la pastille grise « Démo ».
function dscPhHTML(a){var ph=dscSectDe(a);return ph==='demo'&&typeof jdDemoPil==='function'?jdDemoPil():'<span class="dsc-ph '+ph+'">'+DSC_PH[ph]+'</span>'}
function dscComptesActifs(){
  var A=(getUserData()||{}).accounts||{}, rang=DSC_RANG;
  return Object.keys(A).filter(function(n){return (A[n].state||'active')==='active'}).sort(function(x,y){
    return (rang[dscSectDe(A[x])]-rang[dscSectDe(A[y])])||dscNom(x).localeCompare(dscNom(y),'fr',{numeric:true});
  });
}
// Le logo de la firme d'un compte (celui du comparateur), sinon son sigle à la couleur de la firme.
function dscLogo(f){
  f=String(f||'').trim();
  var l=f&&f!=='—'?fLogo(f,'dsc-lg'):'';
  if(l)return l;
  var c=typeof jdFirmeCouleur==='function'&&f?jdFirmeCouleur(f):'#8A8A92';
  var s=typeof jdFirmeSigle==='function'&&f?jdFirmeSigle(f):(f.slice(0,2)||'?');
  return '<span class="dsc-lg sigle" style="--fc:'+c+'">'+esc(s)+'</span>';
}

/* ══════════ La page ══════════ */
function dscOuvrirJour(k){
  DSC.date=k||todayISO();
  if(typeof currentView!=='undefined'&&currentView==='risk')dscRendre();
  else switchView('risk');
}
function dscDecaler(n){DSC.date=dscDecale(dscIso(),n);dscRendre()}
function dscRendre(){
  var h=document.getElementById('dsc'); if(!h)return;
  var k=dscIso(), auj=todayISO();
  // Ce que disent les trades du jour (verif.js) : les règles qui se mesurent se cochent seules, avec leur preuve.
  if(typeof dsvAppliquer==='function'){try{dsvAppliquer(k)}catch(e){}}
  var R=riskData(), it=riskItems(k);
  var d=R.days[k]||{checks:{},conclusion:'',verdict:''}, ch=d.checks||{};
  var done=it.filter(function(x){return ch[x.key]}).length, tot=it.length, pct=tot?Math.round(done/tot*100):0;
  var futur=k>auj, parfait=tot>0&&done===tot;
  var A=(getUserData()||{}).accounts||{};
  // Les cartes : « Pour tous les comptes », puis un compte par carte.
  var cartes=[], parC={};
  var gen=it.filter(function(x){return !x.compte});
  if(gen.length)cartes.push({cle:'*',items:gen});
  it.forEach(function(x){if(x.compte){(parC[x.compte]=parC[x.compte]||[]).push(x)}});
  var rang=DSC_RANG;
  Object.keys(parC).sort(function(x,y){
    var a=A[x]||{},b=A[y]||{};
    return (rang[dscSectDe(a)]-rang[dscSectDe(b)])||dscNom(x).localeCompare(dscNom(y),'fr',{numeric:true});
  }).forEach(function(n){cartes.push({cle:n,items:parC[n]})});
  // Le cadran suit l'ordre des cartes : une case par règle, de midi dans le sens des aiguilles.
  var ordre=[];cartes.forEach(function(c){ordre=ordre.concat(c.items)});
  // Le verdict suit les cases : un ancien verdict posé à la main est remis d'accord. Une journée seulement pré-remplie par
  // tes trades n'a pas encore de verdict (dscTenu) ; toutes ses règles lues, elle a le sien (« pas tenue » si aucune ne l'est).
  var s0={done:done,total:tot,pct:pct,d:d,it:it}, tenu=dscTenu(s0), complet=dscComplet(s0);
  var v=!tenu?'':done?dscVerdictAuto(pct):complet?'ko':(d.verdict||'');
  if(R.days[k]&&tenu&&(done||complet)&&(d.verdict!==v||!d.vAuto)){d.verdict=v;d.vAuto=true}
  var bilan=tenu;
  var O={k:k,auj:auj,it:ordre,ch:ch,d:d,done:done,tot:tot,pct:pct,v:v,futur:futur,parfait:parfait,cartes:cartes,
    pre:!tenu&&done>0,lu:typeof dsvResume==='function'&&!futur?dsvResume():null,act:dscActionnables(ordre,d),
    nGen:gen.length,nC:Object.keys(parC).length,st:dscStats(),serie:dscSerie(),
    // cours : ce soir · passe : le bilan d'un autre jour · sans : un jour passé sans bilan · futur : à cocher le soir venu
    mode:futur?'futur':k===auj?'cours':bilan?'passe':'sans',
    // le ton du pupitre : vert dès que tout est tenu ; ce soir, il reste neutre tant que le bilan se fait (le verdict a sa
    // pastille) ; un autre jour, il prend la couleur de son verdict
    ton:!tot||futur?'nul':(parfait||v==='ok')?'ok':k===auj?'nul':v==='partial'?'mi':v==='ko'?'ko':'nul'};
  O.aucune=!dscRegles().length&&!Object.keys(R.comptes||{}).some(function(n){return ficheHoraires(R.comptes[n]).length||Number(R.comptes[n].clip)>0});
  // Ce qui bouge : l'arrivée (sur la page, ou d'un jour à l'autre), sinon ce qui a changé depuis le dessin d'avant.
  var dir=DSC.vu&&DSC.vu!==k?(k>DSC.vu?1:-1):0, avant=!dir&&DSC.vu===k&&h.firstChild?dscAvant(h):null;
  var entree=DSC.entree||!h.firstChild, arrivee=entree||!!dir; DSC.entree=false; DSC.vu=k;
  if(arrivee)DSC.vus={};
  var foc=dscFocusAvant(h);
  h.innerHTML=dscTeteHTML(O)+dscSalleHTML(O)+(tot?dscListeHTML(O):O.aucune?dscPremiersPasHTML():'')
    +(tot&&!futur?dscSoirHTML(O):'')+dscBasHTML(O);
  dscLier(h);
  dscRv(h);
  if(arrivee&&!dscCalme())dscAnimer(h,entree?0:dir);
  else{dscFinAnim(h);if(avant&&!dscCalme())dscTween(h,avant)}
  dscVient(h);
  dscFocusApres(h,foc);
  dscMajNav();
}

/* ── L'en-tête : le jour (‹ ›, Aujourd'hui) et « Configurer », l'action principale (verre doré) ── */
function dscTeteHTML(O){
  var auj=O.k===O.auj;
  return '<header class="dsc-tete">'
    +'<div class="dsc-tete-t"><span class="dsc-sur">Ma journée</span><h1 data-tip="Tes engagements, tenus soir après soir : coche ce que tu as respecté, la série fait le reste.">Discipline</h1>'
      +'<p class="dsc-sr">Tes engagements, tenus soir après soir : coche ce que tu as respecté, la série fait le reste.</p></div>'
    +'<div class="dsc-tete-a">'
      +'<div class="dsc-nav" role="group" aria-label="Le jour du bilan">'
        +'<button type="button" class="dsc-nb" onclick="dscDecaler(-1)" aria-label="Jour précédent" data-tip="Jour précédent">'+dscIco('gauche')+'</button>'
        +'<time datetime="'+O.k+'"><span class="lg">'+esc(dscMaj(dscDate(O.k,{weekday:'long',day:'numeric',month:'long',year:'numeric'})))+'</span>'
          +'<span class="ct">'+esc(dscMaj(dscDate(O.k,{weekday:'short',day:'numeric',month:'short'})))+'</span></time>'
        +'<button type="button" class="dsc-nb" onclick="dscDecaler(1)" aria-label="Jour suivant" data-tip="Jour suivant">'+dscIco('droite')+'</button></div>'
      +'<button type="button" class="dsc-auj'+(auj?' on':'')+'" aria-pressed="'+auj+'" onclick="dscOuvrirJour(todayISO())">Aujourd’hui</button>'
      // Sans aucune règle, l'action principale passe dans le pupitre (« Configurer mes règles ») : un seul or.
      +'<button type="button" class="dsc-btn'+(O.aucune?'':' dore')+'" id="dsc-cfg-b" onclick="dscCfgOuvrir()">'+dscIco('reglage')+'Configurer</button>'
    +'</div></header>';
}

/* ── Le pupitre ── */
function dscSalleHTML(O){
  var k=O.k, jour=dscDate(k,{weekday:'long'}), date=dscDate(k,{weekday:'long',day:'numeric',month:'long'});
  var demain=k===dscDecale(O.auj,1), rien=!O.tot&&!O.aucune;
  var titre=O.aucune?'Ta discipline commence ici.'
    :rien?(O.futur?'Rien à tenir '+(demain?'demain':'le '+date)+'.':'Rien à cocher ce '+jour+'.')
    :O.futur?'Ce qui t’attend '+(demain?'demain':'le '+date)
    :k===O.auj?(O.parfait?'Journée parfaite. Tu as tenu parole.':'Aujourd’hui, as-tu tenu parole ?')
    :'Le bilan du '+date;
  var lab=O.aucune?'Ta checklist du soir':O.mode==='cours'?'En direct · le bilan du soir':O.mode==='futur'?'À venir · à cocher le soir venu'
    :O.mode==='passe'?'Le bilan enregistré':'Pas de bilan ce jour-là';
  var sc;
  if(O.aucune)sc='<p class="dsc-s-p">Écris ce que tu t’engages à respecter — pour tous tes comptes ou compte par compte. Le soir, tu reviens cocher ce que tu as tenu : ta série et ta courbe se dessinent seules.</p>';
  else if(rien)sc='<p class="dsc-s-p">Aucune de tes règles ne vaut pour ce jour de la semaine. Profites-en, ou ajoutes-en une.</p>';
  else if(O.futur)sc='<div class="dsc-sc"><b data-v="'+O.tot+'">'+O.tot+'</b><em>'+(O.tot>1?'engagements à tenir':'engagement à tenir')+'</em></div>';
  else sc='<div class="dsc-sc"><b data-v="'+O.done+'" data-avant="sc" data-val="'+O.done+'">'+O.done+'</b><span>/ '+O.tot+'</span><em>'+(O.done>1?'engagements tenus':'engagement tenu')+'</em></div>';
  var sous=O.tot?dscPlur(O.tot,'engagement')+(O.nC?' · '+dscPlur(O.nC,'compte')+' avec ses propres règles':''):'';
  var act='';
  if(O.aucune)act='<button type="button" class="dsc-btn dore" onclick="dscCfgOuvrir()">'+dscIco('reglage')+'Configurer mes règles</button>'
    +'<button type="button" class="dsc-btn" onclick="dscCfgOuvrir(\'tous\',null,\'biblio\')">'+dscIco('livre')+'Partir des règles toutes prêtes</button>';
  else if(rien)act='<button type="button" class="dsc-btn" onclick="dscCfgOuvrir()">'+dscIco('plus')+'Ajouter une règle</button>';
  else if(!O.futur&&!O.parfait){
    // Une règle que tes trades disent pas tenue ne se coche pas d'un geste : le bouton coche le reste.
    var reste=O.act.filter(function(x){return !O.ch[x.key]}).length, bloque=O.act.length<O.tot;
    if(reste)act='<button type="button" class="dsc-btn" id="dsc-tout" onclick="dscTout()">'+dscIco('faire')+(bloque?'Le reste est respecté':'Tout est respecté')+'</button>';
  }
  else if(!O.futur)act='<span class="dsc-bravo ap-badge ap-t-pos">Toutes tes règles sont tenues</span>';
  // Le verdict suit les cases : sa pastille d'Apple, sous l'anneau (le mot en vert, orange ou rouge, la capsule grise).
  var pill=!O.tot?'':O.futur?'<em class="dsc-v ap-badge nul">À venir</em>'
    :O.v?'<em class="dsc-v ap-badge '+O.v+' ap-t-'+({ok:'pos',partial:'ora',ko:'neg'}[O.v])+'">'+({ok:'Respecté',partial:'Partiel',ko:'Non respecté'}[O.v])+'</em>'
    :'<em class="dsc-v ap-badge nul">'+(O.mode==='cours'?'Bilan à faire ce soir':'Pas de bilan')+'</em>';
  return '<section class="dsc-salle t-'+O.ton+' m-'+O.mode+(O.aucune?' vide':'')+'" id="dsc-salle" data-carre data-avant="ton" data-val="'+O.ton+'">'
    +'<i class="dsc-s-mot" aria-hidden="true">'+esc(dscMaj(jour))+'</i>'
    +'<div class="dsc-s-haut">'
      +'<div class="dsc-s-g"><div class="dsc-lab dsc-sr"><span>'+lab+'</span></div><h2 class="dsc-titre">'+esc(titre)+'</h2>'+sc
        +(sous?'<p class="dsc-sous dsc-sr">'+esc(sous)+'</p>':'')+(act?'<div class="dsc-act">'+act+'</div>':'')+'</div>'
      +'<div class="dsc-s-c">'+dscCadranHTML(O)+pill+'</div>'
      +dscFriseHTML(dscFrise(35),O)
    +'</div>'+dscKsHTML(O)+'</section>';
}

/* L'anneau du jour : l'anneau d'Apple partagé en cases, une par règle, de midi dans le sens des aiguilles — tenue en vert
   plein, pas tenue (un jour passé) en rouge plein, à cocher en gris, à venir plus sombre ; des bouts ronds et un écart entre
   deux cases ; au centre, la part de parole tenue. Plus de bague de crans, de point de tête ni de lueur (choix de
   l'utilisateur : les ronds à crans « pas au style d'Apple »). */
// Les cases d'un anneau, sur une grille de 100 (ep : l'épaisseur, gap : l'écart entre deux cases, en unités de la grille).
// Une case garde ses bouts ronds tant qu'elle reste plus longue que son épaisseur : avec beaucoup de règles, l'anneau
// s'affine, puis ses cases passent aux bouts droits. pathLength 100 : le trait d'une case se compte en part du tour.
function dscCasesHTML(it,ch,mode,ep,gap,tips){
  var N=it.length, r=50-ep/2;
  if(!N)return '<circle class="sg vide" cx="50" cy="50" r="'+r+'" stroke-width="'+ep+'"/>';
  var C,per,d,rond=true;
  for(;;){r=50-ep/2;C=2*Math.PI*r;per=C/N;d=per-gap-ep;if(N===1||d>=ep*.4||ep<=5)break;ep=Math.max(5,ep-.5)}
  if(N>1&&d<ep*.4){rond=false;gap=Math.min(gap,per*.3);d=per-gap}
  var k=100/C;
  return it.map(function(x,i){
    var on=!!ch[x.key], cls='sg'+(on?' on':mode==='passe'?' ko':mode==='futur'?' futur':'')+(rond?'':' droit');
    var tip=tips?' data-tip="'+esc(x.label+(x.compte?' · '+dscNom(x.compte):'')+' — '+(mode==='futur'?'à tenir':on?'tenue':mode==='passe'?'pas tenue':'à cocher'))+'"':'';
    // une seule règle : l'anneau entier (« 100 0 » : il se trace quand même à l'arrivée)
    var trait=N===1?' pathLength="100" stroke-dasharray="100 0"'
      :' pathLength="100" stroke-dasharray="'+(d*k).toFixed(3)+' 100" stroke-dashoffset="'+(-(i*per+gap/2+(rond?ep/2:0))*k).toFixed(3)+'"';
    return '<circle class="'+cls+'" cx="50" cy="50" r="'+r.toFixed(2)+'" stroke-width="'+ep.toFixed(2)+'"'+trait+' data-k="'+esc(x.key)+'"'+tip+' style="--k:'+i+'"/>';
  }).join('');
}
function dscCadranHTML(O){
  var p=O.pct;
  var s='<svg class="dsc-cad-s" viewBox="0 0 100 100" aria-hidden="true" focusable="false">'+dscCasesHTML(O.it,O.ch,O.mode,11,3.4,true)+'</svg>';
  var centre=!O.tot?'<b>—</b><span>'+(O.aucune?'à configurer':'rien ce jour')+'</span>'
    :O.futur?'<b>'+O.tot+'</b><span>'+(O.tot>1?'règles à tenir':'règle à tenir')+'</span>'
    :'<b><span data-v="'+p+'" data-avant="pc" data-val="'+p+'">'+p+'</span><i>%</i></b><span>de parole tenue</span>';
  return '<div class="dsc-cad">'+s+'<div class="dsc-cad-c">'+centre+'</div></div>';
}
// Le petit anneau d'une carte : une case par règle de la carte, le compte au centre.
function dscMiniHTML(items,ch,mode){
  var ok=items.filter(function(x){return ch[x.key]}).length;
  return '<span class="dsc-md'+(ok===items.length&&mode!=='futur'?' plein':'')+'" data-tip="'+ok+' sur '+items.length+' tenus"><svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">'
    +dscCasesHTML(items,ch,mode,13,7,false)+'</svg><em>'+ok+'/'+items.length+'</em></span>';
}

/* À droite du pupitre : les 35 derniers jours — la courbe du score de chaque bilan (100 % en haut : un trait plein, gris, et
   un point plein par bilan, à la couleur de son état) et, dessous, une barre pleine par jour (parfait en vert, partiel en
   orange, non tenu en rouge, sans bilan : un petit trait gris). Un survol allume le même jour sur la courbe, les barres et
   les cinq semaines (les autres barres passent à leur teinte sombre) ; un clic l'ouvre. */
function dscFriseHTML(F,O){
  var n=F.length, pts=[];F.forEach(function(x,i){if(x.pct!=null)pts.push({i:i,x:x})});
  var X=function(i){return (i+.5)/n*600}, Y=function(p){return 10+(100-p)/100*118};
  var moy=pts.length?Math.round(pts.reduce(function(a,q){return a+q.x.pct},0)/pts.length):null;
  var meta=pts.length?dscPlur(pts.length,'bilan')+' · '+moy+' % en moyenne':'aucun bilan pour l’instant';
  var tete='<div class="dsc-lab" data-tip="'+esc(dscMaj(meta))+'"><span>Tes 35 derniers jours</span><em class="dsc-sr">'+meta+'</em></div>';
  var courbe;
  if(pts.length>=2){
    var lig=pts.map(function(q,j){return (j?'L':'M')+X(q.i).toFixed(1)+' '+Y(q.x.pct).toFixed(1)}).join(' ');
    // Les points sont dessinés dans le graphique même : un trait de longueur nulle aux bouts ronds, d'épaisseur fixe à
    // l'écran (non-scaling-stroke), reste rond quand le graphique s'étire ; dessous, un rond à la couleur de la plaque.
    // Les repères .dsc-cb-pt (invisibles) gardent leur place pour le viseur et la bulle.
    var pt=function(q,cls){return '<path class="'+cls+'" d="M'+X(q.i).toFixed(1)+' '+Y(q.x.pct).toFixed(1)+'h0" data-iso="'+q.x.iso+'" style="--q:'+pts.indexOf(q)+'"/>'};
    courbe='<div class="dsc-cb"><svg viewBox="0 0 600 138" preserveAspectRatio="none" aria-hidden="true">'
      +'<line class="cent" x1="0" x2="600" y1="10" y2="10"/><line class="z" x1="0" x2="600" y1="128" y2="128"/>'
      +'<path class="ligne" d="'+lig+'" pathLength="1"/>'
      +pts.map(function(q){return pt(q,'pt-f')}).join('')
      +pts.map(function(q){var x=q.x;return pt(q,'pt '+x.e+(x.iso===O.k?' sel':'')+(x.iso===O.auj?' auj':''))}).join('')+'</svg>'
      +'<span class="dsc-cb-g" aria-hidden="true">100 %</span><i class="dsc-cb-x" aria-hidden="true"></i><span class="dsc-cb-tip" aria-hidden="true"></span>'
      +pts.map(function(q,j){var x=q.x;return '<i class="dsc-cb-pt '+x.e+(x.iso===O.k?' sel':'')+(x.iso===O.auj?' auj':'')+'" data-iso="'+x.iso+'" style="left:'
        +(X(q.i)/6).toFixed(2)+'%;top:'+(Y(x.pct)/1.38).toFixed(2)+'%;--q:'+j+'"></i>'}).join('')
    +'</div>';
  }else courbe='<div class="dsc-cb vide"><span>'+(pts.length?'Encore un bilan, et ta courbe se dessine.':'Tes bilans du soir dessineront ici ta courbe.')+'</span></div>';
  var code='<div class="dsc-code" aria-hidden="true">'+F.map(function(x,i){
    var hh=x.pct==null?0:Math.max(6,x.pct), lun=i&&new Date(x.iso+'T00:00:00').getDay()===1;
    return '<i class="'+x.e+(lun?' lun':'')+(x.iso===O.k?' sel':'')+(x.iso===O.auj?' auj':'')+'" data-iso="'+x.iso+'" style="--q:'+i+'"><b'+(x.pct==null?'':' style="height:'+hh+'%"')
      +(x.iso===O.auj&&x.pct!=null?' data-avant="bar" data-val="'+hh+'"':'')+'></b></i>'}).join('')+'</div>';
  var pied='<div class="dsc-axe"><span>'+esc(dscDate(F[0].iso,{day:'numeric',month:'short'}))+'</span>'
    +dscLegendeHTML()+'<span>Aujourd’hui</span></div>';
  return '<div class="dsc-s-d">'+tete+courbe+code+pied+'</div>';
}
// La légende des barres et des cases : un petit carré plein par état, un trait gris pour un jour sans bilan.
function dscLegendeHTML(){return '<span class="dsc-legende"><i class="ok"></i>Parfait<i class="mi"></i>Partiel<i class="ko"></i>Non tenu<i class="vide"></i>Sans bilan</span>'}
// La bulle d'un jour (courbe, code-barres).
function dscTipHTML(iso){
  var s=dscScoreDe(iso), e=dscEtatJour(iso,s);
  return '<small>'+esc(dscMaj(dscDate(iso,{weekday:'long',day:'numeric',month:'long'})))+'</small>'
    +(e==='vide'?'<b>—</b><em>pas de bilan</em>':'<b class="'+e+'">'+s.pct+' %</b><em>'+s.done+' / '+s.total+' tenues · '+DSC_ETAT[e]+'</em>');
}

/* Les cinq instruments, sans cadre, séparés par des filets. */
function dscKsHTML(O){
  var st=O.st, se=O.serie, P=dscDerniers(10), cl=function(p){return p==null?'':p>=90?'ok':p>=60?'mi':'ko'};
  var cm=cl(st.moy), tp=st.n?st.parfaits/st.n:0, ton={ok:'pos',mi:'ora',ko:'neg'};
  var A=(getUserData()||{}).accounts||{}, cps=O.cartes.filter(function(c){return c.cle!=='*'});
  var k=function(cls,ico,lab,corps,sous,tip){var b=dscMaj(sous)+(tip?'. '+tip:'');
    return '<div class="dsc-k '+cls+'" data-tip="'+esc(b)+'"><span class="dsc-k-h">'+dscIco(ico)+lab+'</span>'+corps+'<em class="dsc-sr">'+sous+'</em></div>'};
  // la moyenne : la piste d'Apple (capsule opaque, la part faite pleine) ; les jours parfaits : l'anneau d'Activité
  var piste=st.moy==null||typeof apProg!=='function'?'':apProg(st.moy/100,{t:ton[cm]||'neu',h:6,cls:'dsc-jg'});
  var anneau=typeof apAnneau==='function'?apAnneau(tp,{t:'pos',w:42,ep:14,cls:'dsc-an',lib:st.parfaits+' jours parfaits sur '+st.n}):'';
  return '<div class="dsc-ks" data-carre>'
    +k('serie'+(se?' vive':''),'flamme','Série','<b><span data-v="'+se+'" data-avant="k:se" data-val="'+se+'">'+se+'</span> <small>'+(se>1?'jours':'jour')+'</small></b>'
        +'<span class="dsc-pips" aria-hidden="true">'+P.map(function(x,i){return '<i class="'+x.e+'" style="--p:'+i+'"></i>'}).join('')+'</span>',
      se?'parfaits d’affilée':'coche tout ce soir pour l’allumer','Un jour sans bilan (pas de trading) ne casse pas la série')
    +k('moy '+cm,'cible','Moyenne',st.moy==null?'<b>—</b>':'<b><span data-v="'+st.moy+'" data-avant="k:moy" data-val="'+st.moy+'">'+st.moy+'</span> <small>%</small></b>'+piste,
      st.n?'sur '+dscPlur(st.n,'bilan')+' · 30 jours':'pas encore de bilan')
    +k('parf'+(st.parfaits?' ok':''),'etoile','Jours parfaits','<div class="dsc-k-an">'+anneau
        +'<b><span data-v="'+st.parfaits+'" data-avant="k:pa" data-val="'+st.parfaits+'">'+st.parfaits+'</span>'+(st.n?' <small>/ '+st.n+'</small>':'')+'</b></div>',
      'sur les 30 derniers jours')
    +k('regles','liste','Règles du jour','<b><span data-v="'+O.tot+'">'+O.tot+'</span></b>',
      O.tot?(O.nGen?O.nGen+' pour tous':'aucune pour tous')+' · '+(O.tot-O.nGen)+' par compte':O.aucune?'à configurer':'aucune ce jour-là')
    +k('comptes','compte','Comptes suivis','<div class="dsc-k-lg">'+(cps.length?'<span class="dsc-lgs" aria-hidden="true">'+cps.slice(0,4).map(function(c){return dscLogo((A[c.cle]||{}).propFirm)}).join('')+'</span>':'')
        +'<b><span data-v="'+cps.length+'">'+cps.length+'</span></b></div>',
      cps.length?'avec leurs propres règles':'tes règles valent pour tous')
  +'</div>';
}

/* ── La checklist du soir : une carte par compte, en liste des Rappels d'Apple ── */
function dscListeHTML(O){
  var sous=O.futur?'À cocher le soir venu · '+dscPlur(O.cartes.length,'carte')
    :O.mode==='cours'?O.done+' sur '+O.tot+' cochés · un clic sur une règle la coche'
    :O.mode==='passe'?'Le bilan de ce jour-là · tu peux encore le corriger'
    :O.pre?'Tes trades ont coché '+dscPlur(O.done,'règle')+' · le reste attend ton bilan':'Aucune case cochée ce jour-là · tu peux encore faire son bilan';
  // Les règles lues sur tes trades ce jour-là (verif.js) : leur nombre en pastille, ce qu'elles disent dans la bulle.
  var L=O.lu, lu=L?'<span class="dsv-res ap-badge" data-tip="'+esc((L.ok?dscPlur(L.ok,'tenue'):'')+(L.ok&&L.ko?', ':'')+(L.ko?dscPlur(L.ko,'pas tenue','pas tenues'):'')
      +' · elles se cochent seules d’après tes trades'+(O.k===O.auj?', jusqu’à la fin de ta séance':'')+'.')+'">'+(typeof dsvIco==='function'?dsvIco('ok'):'')+dscPlur(L.n,'vérifiée par tes trades','vérifiées par tes trades')+'</span>':'';
  return '<section class="dsc-liste"><header class="dsc-st"><span class="dsc-pl-i" data-tip="'+esc(sous)+'">'+dscIco('bouclier')+'</span><div class="dsc-pl-t"><h2>Ta checklist du soir</h2><em class="dsc-sr">'+esc(sous)+'</em></div>'+lu+'</header>'
    +'<div class="dsc-grille" data-n="'+Math.min(9,O.cartes.filter(function(c){return c.cle!=='*'}).length)+'">'+O.cartes.map(function(c,i){return dscCarteHTML(c,O,i)}).join('')+'</div></section>';
}
function dscCarteHTML(c,O,i){
  var A=(getUserData()||{}).accounts||{}, gen=c.cle==='*', a=gen?null:(A[c.cle]||{}), ch=O.ch, mode=O.mode;
  var ok=c.items.filter(function(x){return ch[x.key]}).length, n=c.items.length, plein=n>0&&ok===n&&mode!=='futur', p=n?ok/n*100:0;
  // Le ton de la carte (t-ok, t-mi, t-ko, t-nul) : il ne colore plus rien de la carte elle-même (ni liseré, ni bordure) ;
  // c'est son petit anneau qui dit ce qui est tenu.
  var ton=plein?'ok':mode==='passe'?(p>=60?'mi':'ko'):'nul';
  // « Pour tous les comptes » prend toute la largeur (ses règles sur deux colonnes) dès qu'elle en a trois, ou qu'elle est seule.
  var large=gen&&(n>=3||O.cartes.length===1);
  var tete=gen
    ?'<span class="dsc-c-logo gen">'+dscIco('pile')+'</span><div class="dsc-c-t"><b>Pour tous les comptes</b><small class="dsc-sr">Tes règles de trader</small></div>'
    :'<span class="dsc-c-logo">'+dscLogo(a.propFirm)+'</span>'
      +'<div class="dsc-c-t"><b>'+esc(dscNom(c.cle))+'</b><small>'+dscPhHTML(a)+esc(a.propFirm&&a.propFirm!=='—'?a.propFirm:'')+'</small></div>';
  return '<article class="dsc-carte dsc-rv t-'+ton+(plein?' plein':'')+(large?' large':'')+(!gen&&dscSectDe(a)==='demo'?' demo':'')+'" data-c="'+esc(c.cle)+'" data-rv="c:'+esc(c.cle)+'" style="--i:'+i+'">'
    +'<button type="button" class="dsc-c-x" data-c="'+esc(c.cle)+'" onclick="dscEffacerCarte(this.dataset.c)" data-tip="Effacer '+(gen?'les règles pour tous les comptes':'les règles de ce compte')+'" aria-label="Effacer les règles de cette carte">'+dscIco('croix')+'</button>'
    +'<header class="dsc-c-h">'+tete+dscMiniHTML(c.items,ch,mode)+'</header>'
    +'<div class="dsc-its'+(large?' c'+(n<=2?n:n===4?2:3):'')+'">'+c.items.map(function(x,j){return dscLigneHTML(x,ch,mode,j)}).join('')+'</div>'
    +'<footer class="dsc-c-p">'+(function(){
      // Tout cocher / décocher ce qui se coche d'un geste (pas une règle que tes trades disent pas tenue).
      var act=dscActionnables(c.items,O.d), pa=act.length>0&&act.every(function(x){return ch[x.key]});
      return n>1&&mode!=='futur'&&act.length?'<button type="button" class="dsc-lien" data-c="'+esc(c.cle)+'" onclick="dscToutCarte(this.dataset.c)">'+dscIco(pa?'moins':'faire')+(pa?'Tout décocher':'Tout cocher')+'</button>':'<span></span>';
    })()
      +'<button type="button" class="dsc-lien" data-c="'+esc(c.cle)+'" onclick="dscCfgOuvrir(this.dataset.c===\'*\'?\'tous\':\'compte\',this.dataset.c===\'*\'?null:[this.dataset.c])">'+dscIco('reglage')+'Régler</button></footer>'
  +'</article>';
}
// Une règle à cocher : une ligne de la liste des Rappels (role=checkbox), jamais une case du navigateur. La coche ronde
// (.dsc-co, et .dsc-ck : celle d'apple.css) se remplit de vert quand la règle est tenue. Un jour passé, la ligne dit
// « Tenue » (en gris : la coche le montre déjà) ou « Pas tenue » (en rouge).
function dscLigneHTML(x,ch,mode,j){
  var on=!!ch[x.key], hor=x.group==='Horaires', clip=x.group==='Clip size', desc=hor?'':x.desc;
  // La preuve de ce que disent tes trades (verif.js) : elle dit aussi « tenue » ou « pas tenue », la ligne n'a plus à le répéter.
  var pv=typeof dsvPreuveHTML==='function'?dsvPreuveHTML(x.key,on,mode):'';
  var etat=mode==='passe'&&!pv?'<span class="dsc-it-e '+(on?'ok':'ko')+'">'+(on?'Tenue':'Pas tenue')+'</span>':'';
  return '<button type="button" class="dsc-it'+(on?' on':'')+(pv?' dsv-lu':'')+'" role="checkbox" aria-checked="'+on+'" data-k="'+esc(x.key)+'" onclick="dscCocher(this.dataset.k)" style="--r:'+j+'"'+(mode==='futur'?' disabled':'')+(clip&&desc&&!pv?' data-tip="'+esc(desc)+'"':'')+'>'
    +'<span class="dsc-co dsc-ck" aria-hidden="true">'+dscIco('ok')+'</span>'
    +'<span class="dsc-it-t"><b>'+esc(x.label)+'</b>'+(desc?'<small'+(clip?' class="dsc-sr"':'')+'>'+esc(desc)+'</small>':'')
      +(hor?'<em class="dsc-tag">'+dscIco('horloge')+esc(x.desc)+'</em>':clip?'<em class="dsc-tag">'+dscIco('pile')+'Taille</em>':'')+pv+'</span>'
    +etat+'</button>';
}
// Sans aucune règle : comment la page vit, en trois gestes.
function dscPremiersPasHTML(){
  var pas=[['reglage','Pose tes règles','Pour tous tes comptes ou compte par compte, chaque jour ou certains jours seulement.'],
    ['ok','Coche le soir','À froid, ce que tu as tenu. Le verdict suit tes cases, tu n’as rien à juger.'],
    ['flamme','Tiens la série','Les jours parfaits s’enchaînent ; un jour sans bilan ne casse rien.']];
  return '<section class="dsc-pl dsc-rv dsc-pas" data-rv="pas">'
    +'<header class="dsc-pl-h"><span class="dsc-pl-i">'+dscIco('bouclier')+'</span><div class="dsc-pl-t"><h2>Comment ça marche</h2><em>Trois gestes, chaque soir quelques secondes.</em></div></header>'
    +'<div class="dsc-pas-l">'+pas.map(function(x,i){return '<div class="dsc-pa" style="--n:'+i+'"><span class="dsc-pl-i">'+dscIco(x[0])+'</span><b>'+x[1]+'</b><em>'+x[2]+'</em></div>'}).join('')+'</div></section>';
}

/* ── Le mot du soir ── */
function dscSoirHTML(O){
  // Un jour passé : ce qui a été laissé filer, pour écrire à froid (ce soir, les cases ne sont peut-être pas finies).
  var reste=O.mode==='passe'&&O.done<O.tot?O.it.filter(function(x){return !O.ch[x.key]}):[];
  return '<section class="dsc-pl dsc-rv dsc-soir" id="dsc-soir" data-rv="soir">'
    +'<header class="dsc-pl-h"><span class="dsc-pl-i">'+dscIco('plume')+'</span><div class="dsc-pl-t"><h2>Le mot du soir</h2><em class="dsc-sr">À froid : ce que tu as tenu, ce que tu as laissé filer, et pourquoi.</em></div>'
      +'<span class="dsc-saved" id="dsc-saved" role="status">'+dscIco('ok')+'Enregistré</span></header>'
    +(reste.length?'<div class="dsc-filer"><span>Laissé filer</span>'+reste.slice(0,6).map(function(x){
        return '<em>'+esc(x.label)+(x.compte?' · '+esc(dscNom(x.compte)):'')+'</em>'}).join('')+(reste.length>6?'<em>+ '+(reste.length-6)+'</em>':'')+'</div>':'')
    +'<textarea id="dsc-note" rows="3" placeholder="Ce que j’ai respecté, ce que j’ai laissé filer, et pourquoi." oninput="dscNote(this.value)" aria-label="Le mot du soir">'+esc(O.d.conclusion||'')+'</textarea>'
  +'</section>';
}

/* ── Le bas : les cinq dernières semaines et la règle par règle ── */
function dscBasHTML(O){return '<section class="dsc-bas">'+dscSemHTML(O)+dscRrHTML(O)+'</section>'}
/* Les cinq semaines : une case grise par jour, son numéro, et dessous une barre pleine qui dit son bilan (sa part tenue, à la
   couleur de son état ; un jour sans bilan, un petit trait gris), comme les évènements d'un mois dans le Calendrier d'Apple. */
function dscSemHTML(O){
  var S=dscSemaines(), tete=DSC_J.map(function(j){return '<em>'+j[1]+'</em>'}).join('')+'<em class="dsc-ms-t">Semaine</em>';
  var corps=S.map(function(w,wi){
    return w.j.map(function(x,i){
      var e=x.e, s=x.s, tip=dscMaj(dscDate(x.iso,{weekday:'long',day:'numeric',month:'long'}))
        +(e==='futur'?' · à venir':e==='vide'?' · pas de bilan':' · '+s.pct+' % ('+s.done+'/'+s.total+') · '+DSC_ETAT[e]);
      var barre=e==='futur'?'':e==='vide'?'<i class="dsc-mj-b" aria-hidden="true"></i>'
        :'<i class="dsc-mj-b" aria-hidden="true"><u style="width:'+Math.max(8,s.pct)+'%"></u></i>';
      return '<button type="button" class="dsc-mj '+e+(x.iso===O.k?' sel':'')+(x.iso===O.auj?' auj':'')+'" data-iso="'+x.iso+'" data-tip="'+esc(tip)+'" aria-label="'+esc(tip)+'"'
        +' onclick="dscOuvrirJour(\''+x.iso+'\')" style="--r:'+wi+';--c:'+i+'"'+(e==='futur'?' tabindex="-1" disabled':'')+'>'
        +'<b>'+Number(x.iso.slice(8))+'</b>'+barre+'</button>';
    }).join('')
    +(function(){var pf=w.n?w.parf+'/'+w.n+' parfait'+(w.parf>1?'s':''):'aucun bilan';
      return '<div class="dsc-ms '+(w.moy==null?'vide':w.parf===w.n?'ok':w.moy>=60?'mi':'ko')+'" style="--r:'+wi+'" data-tip="'+esc('Semaine '+w.num+' · '+(w.moy==null?'pas de bilan':w.moy+' % en moyenne · '+pf))+'"><span>S'+w.num+'</span><b>'+(w.moy==null?'—':w.moy+' %')+'</b><small class="dsc-sr">'
      +pf+'</small></div>'})();
  }).join('');
  return '<div class="dsc-pl dsc-rv dsc-sem" id="dsc-sem" data-rv="sem">'
    +'<header class="dsc-pl-h"><span class="dsc-pl-i" data-tip="Un clic ouvre le bilan du jour">'+dscIco('calendrier')+'</span><div class="dsc-pl-t"><h2>Tes cinq dernières semaines</h2><em class="dsc-sr">Un clic ouvre le bilan du jour</em></div>'
      +dscLegendeHTML()+'</header>'
    +'<div class="dsc-mos" data-carre>'+tete+corps+'</div></div>';
}
/* La règle par règle : une ligne de liste par règle — son nom, sa part tenue (le chiffre à la couleur de son état), la piste
   d'Apple dessous (capsule opaque, la part tenue pleine), « N/M » ; plus de rang en filigrane. */
function dscRrHTML(O){
  var L=O.st.regles, tout=DSC.rr, vus=tout?L:L.slice(0,8), ton={ok:'pos',mi:'ora',ko:'neg'};
  var corps=L.length?'<ol class="dsc-rr">'+vus.map(function(o,i){
      var c=o.pct>=90?'ok':o.pct>=60?'mi':'ko';
      var piste=typeof apProg==='function'?apProg(o.pct/100,{t:ton[c],h:6,cls:'br'}):'<span class="br"></span>';
      return '<li class="'+c+'" style="--n:'+i+'">'
        +'<span class="nm"><span>'+esc(o.label)+'</span>'+(i===0&&c!=='ok'&&L.length>1?'<em>La plus difficile</em>':'')+'</span>'
        +piste+'<b>'+o.pct+' %</b><small>'+o.ok+'/'+o.n+'</small></li>'}).join('')+'</ol>'
      +(L.length>8?'<div class="dsc-pl-pied"><button type="button" class="dsc-lien" id="dsc-rr-plus" onclick="DSC.rr=!DSC.rr;dscRendre()">'+(tout?'Replier':'Voir les '+L.length+' règles')+'</button></div>':'')
    :'<p class="dsc-rien">Tes premiers bilans du soir dessineront ici les règles que tu tiens… et celles qui te coûtent.</p>';
  return '<div class="dsc-pl dsc-rv dsc-rr-p" id="dsc-rr" data-rv="rr">'
    +'<header class="dsc-pl-h"><span class="dsc-pl-i" data-tip="30 derniers jours · de la plus difficile à la mieux tenue">'+dscIco('cible')+'</span><div class="dsc-pl-t"><h2>Règle par règle</h2><em class="dsc-sr">30 derniers jours · de la plus difficile à la mieux tenue</em></div></header>'
    +corps+'</div>';
}

/* ── Les liens : survoler la courbe, une barre ou une case des cinq semaines allume le même jour partout (les autres barres
   passent à leur teinte sombre, .vise) ; une case de l'anneau allume sa règle, et la règle sa case (les autres cases
   s'assombrissent) ; un clic ouvre le jour, ou va à la règle. Plus de halo qui suit la souris, de projecteur ni
   d'inclinaison (le style Apple). ── */
function dscLier(h){
  var S=h.querySelector('.dsc-salle'); if(!S)return;
  var C=S.querySelector('.dsc-cb:not(.vide)'), pts=C?[].slice.call(C.querySelectorAll('.dsc-cb-pt')):[], X=C&&C.querySelector('.dsc-cb-x'), T=C&&C.querySelector('.dsc-cb-tip');
  var cour=null, code=S.querySelector('.dsc-code'), mos=h.querySelector('.dsc-mos');
  var allume=function(iso){if(cour===iso)return;
    if(cour)h.querySelectorAll('[data-iso="'+cour+'"]').forEach(function(e){e.classList.remove('lie')});
    cour=iso;if(iso)h.querySelectorAll('[data-iso="'+iso+'"]').forEach(function(e){e.classList.add('lie')});
    if(code)code.classList.toggle('vise',!!iso);if(mos)mos.classList.toggle('vise',!!iso)};
  var montre=function(iso){
    allume(iso);if(!C)return;
    var p=iso&&pts.find(function(x){return x.getAttribute('data-iso')===iso});
    if(!p){C.classList.remove('vise');return}
    C.classList.add('vise');X.style.left=p.style.left;T.style.left=p.style.left;T.style.top=p.style.top;
    // à droite, la bulle passe à gauche du point ; en haut, dessous (le pupitre la couperait)
    T.classList.toggle('g',parseFloat(p.style.left)>64);T.classList.toggle('b',parseFloat(p.style.top)<40);T.innerHTML=dscTipHTML(iso);
  };
  var eteint=function(){if(C)C.classList.remove('vise');allume(null)};
  if(C){
    C.onpointermove=function(e){var q=C.getBoundingClientRect(), r=(e.clientX-q.left)/q.width*100, best=null, bd=1e9;
      pts.forEach(function(p){var dd=Math.abs(parseFloat(p.style.left)-r);if(dd<bd){bd=dd;best=p}});if(best)montre(best.getAttribute('data-iso'))};
    C.onpointerleave=eteint;
    C.onclick=function(){if(cour)dscOuvrirJour(cour)};
  }
  S.querySelectorAll('.dsc-code i[data-iso]').forEach(function(b){
    b.onpointerenter=function(){montre(b.getAttribute('data-iso'))};
    b.onpointerleave=eteint;
    b.onclick=function(){dscOuvrirJour(b.getAttribute('data-iso'))};
  });
  h.querySelectorAll('.dsc-mj[data-iso]').forEach(function(m){
    m.addEventListener('pointerenter',function(){allume(m.getAttribute('data-iso'))});
    m.addEventListener('pointerleave',function(){allume(null)});
  });
  // Les règles : une case de l'anneau et sa ligne s'allument ensemble ; les autres cases des anneaux s'assombrissent.
  var regle=function(k,on){if(!k)return;
    h.querySelectorAll('[data-k="'+CSS.escape(k)+'"]').forEach(function(e){e.classList.toggle('lie',on);
      var sv=e.ownerSVGElement;if(sv)sv.classList.toggle('vise',on)})};
  h.querySelectorAll('.dsc-cad-s .sg[data-k]').forEach(function(g){
    g.onpointerenter=function(){regle(g.getAttribute('data-k'),true)};
    g.onpointerleave=function(){regle(g.getAttribute('data-k'),false)};
    g.onclick=function(){var r=h.querySelector('.dsc-it[data-k="'+CSS.escape(g.getAttribute('data-k'))+'"]');
      if(r){r.scrollIntoView({block:'center',behavior:dscCalme()?'auto':'smooth'});r.focus({preventScroll:true})}};
  });
  h.querySelectorAll('.dsc-it[data-k]').forEach(function(r){
    r.addEventListener('pointerenter',function(){regle(r.getAttribute('data-k'),true)});
    r.addEventListener('pointerleave',function(){regle(r.getAttribute('data-k'),false)});
  });
}

/* ── Ce qui bouge ──
   Le mouvement d'Apple. L'arrivée (dscAnimer : sur la page, ou d'un jour à l'autre, le pupitre glisse dans le sens du jour
   choisi) : les cases de l'anneau se tracent une à une, la courbe se trace, les barres poussent, les pistes se remplissent,
   les chiffres comptent, les instruments arrivent en fondu. Une case cochée (dscVient) : sa coche se remplit d'un ressort
   doux, sa case de l'anneau se trace ; le score va de l'ancienne valeur à la nouvelle (dscTween). Les cartes paraissent
   quand on les voit (dscRv). Rien en mouvement réduit. */
function dscAnimer(h,dir){
  dscFinAnim(h);void h.offsetWidth;
  // sur la page, tout arrive (dsc-anim) ; d'un jour à l'autre, le pupitre se refait et glisse dans le sens du jour (dsc-jour)
  h.classList.add(dir?'dsc-jour':'dsc-anim');if(dir)h.classList.add(dir>0?'dsc-glisse-d':'dsc-glisse-g');
  DSC.tAnim=setTimeout(function(){dscFinAnim(h)},2800);
  h.querySelectorAll('.dsc-salle [data-v]').forEach(function(el,i){dscCompter(el,0,+el.getAttribute('data-v'),900+Math.min(i,6)*70)});
}
function dscFinAnim(h){clearTimeout(DSC.tAnim);h.classList.remove('dsc-anim','dsc-jour','dsc-glisse-d','dsc-glisse-g')}
// Un nombre va de « de » à « a » (le texte final est celui du rendu).
function dscCompter(el,de,a,D){
  if(dscCalme()||de===a||isNaN(de)||isNaN(a))return;
  var fin=el.textContent, t0=0;
  el.textContent=String(de);
  requestAnimationFrame(function pas(t){
    if(!el.isConnected)return;
    if(!t0)t0=t;var k=Math.min(1,(t-t0)/D), e=1-Math.pow(1-k,3);
    el.textContent=k<1?String(Math.round(de+(a-de)*e)):fin;
    if(k<1)requestAnimationFrame(pas);
  });
}
// Ce que montrait le dessin d'avant (le ton, le score, l'anneau, la barre du jour, les instruments).
function dscAvant(h){var o={};h.querySelectorAll('[data-avant]').forEach(function(e){o[e.getAttribute('data-avant')]=e.getAttribute('data-val')});return o}
function dscTween(h,av){
  h.querySelectorAll('[data-avant]').forEach(function(e){
    var cle=e.getAttribute('data-avant'), a=av[cle], b=e.getAttribute('data-val');
    if(a==null||a===b)return;
    // Le pupitre change de ton (orange → vert…) : ses chiffres sautent d’un ressort doux.
    if(cle==='ton'){e.classList.remove('vire');void e.offsetWidth;e.classList.add('vire');setTimeout(function(){e.classList.remove('vire')},1300);return}
    var x=+a, y=+b; if(isNaN(x)||isNaN(y))return;
    var aller=function(prop,de,vers){e.style.transition='none';e.style[prop]=de;void e.getBoundingClientRect();e.style.transition='';e.style[prop]=vers};
    if(cle==='bar')aller('height',x+'%',y+'%');
    else dscCompter(e,x,y,560);
  });
}
// La règle qu'on vient de cocher (ou toutes celles d'un « Tout cocher ») : sa ligne et ses cases s'allument.
function dscVient(h){
  var V=DSC.vient; DSC.vient=null;
  if(!V||dscCalme())return;
  (Array.isArray(V)?V:[V]).forEach(function(k,i){
    h.querySelectorAll('[data-k="'+CSS.escape(k)+'"]').forEach(function(e){e.style.setProperty('--v',Math.min(i,14));e.classList.add('vient')});
  });
  clearTimeout(DSC.tVient);DSC.tVient=setTimeout(function(){h.querySelectorAll('.vient').forEach(function(e){e.classList.remove('vient')})},1800);
}
// Les plaques paraissent quand on les voit ; une plaque déjà vue ne rejoue pas quand une case la redessine.
var DSC_RV=null;
function dscRv(h){
  var calme=dscCalme()||!('IntersectionObserver' in window);
  if(DSC_RV)DSC_RV.disconnect();
  if(!calme&&!DSC_RV)DSC_RV=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){DSC_RV.unobserve(x.target);dscVoir(x.target)}})},{rootMargin:'0px 0px -6% 0px',threshold:.06});
  h.querySelectorAll('.dsc-rv').forEach(function(e){
    if(calme||DSC.vus[e.getAttribute('data-rv')]){e.classList.add('vu','deja');return}
    DSC_RV.observe(e);
  });
}
function dscVoir(e){DSC.vus[e.getAttribute('data-rv')]=1;e.classList.add('vu');setTimeout(function(){e.classList.add('fini')},2600)}
// Le focus clavier survit au nouveau dessin : on le rend à l'équivalent (la même règle, le même bouton).
function dscFocusAvant(h){
  var a=document.activeElement;if(!a||a===document.body||!h.contains(a))return null;
  return {k:a.getAttribute('data-k'),id:a.id,c:a.getAttribute('data-c'),lab:a.getAttribute('aria-label'),cls:typeof a.className==='string'?a.className.split(' ')[0]:'',
    t:(a.textContent||'').trim().slice(0,40),sel:a.tagName==='TEXTAREA'?[a.selectionStart,a.selectionEnd]:null};
}
function dscFocusApres(h,f){
  if(!f)return;
  var e=null;
  if(f.k)e=h.querySelector('.dsc-it[data-k="'+CSS.escape(f.k)+'"]');
  else if(f.id)e=document.getElementById(f.id);
  else if(f.cls){var l=[].slice.call(h.querySelectorAll('.'+CSS.escape(f.cls)));
    e=l.find(function(x){return x.getAttribute('data-c')===f.c&&x.getAttribute('aria-label')===f.lab&&(x.textContent||'').trim().slice(0,40)===f.t})
      ||l.find(function(x){return x.getAttribute('data-c')===f.c&&x.getAttribute('aria-label')===f.lab})||null}
  if(!e||!e.focus)return;
  e.focus({preventScroll:true});
  if(f.sel&&e.setSelectionRange)try{e.setSelectionRange(f.sel[0],f.sel[1])}catch(_){}
}
// L'arrivée sur la page : switchView est enveloppé (sans toucher à index.html), comme pour les autres sections.
(function(){
  var oS=window.switchView;
  if(typeof oS==='function')window.switchView=function(v){
    if(v==='risk'&&(typeof currentView==='undefined'||currentView!=='risk'))DSC.entree=true;
    return oS.apply(this,arguments);
  };
})();

/* ── Effacer les règles d'une carte (la croix en haut à droite) ──
   « Pour tous les comptes » : les règles générales. Un compte : ses règles à
   lui (une règle partagée avec d'autres comptes reste pour eux), ses
   fenêtres horaires et sa taille maximale. Les bilans déjà faits gardent
   leurs cases. */
async function dscEffacerCarte(cle){
  var R=riskData(), gen=cle==='*', L=dscRegles();
  var n=gen?L.filter(function(r){return !(r.accounts||[]).length}).length
    :L.filter(function(r){return (r.accounts||[]).indexOf(cle)>=0}).length;
  var F=gen?null:(R.comptes||{})[cle], fiche=!!F&&(ficheHoraires(F).length>0||Number(F.clip)>0||Object.keys(F.parJour||{}).length>0);
  if(!n&&!fiche)return;
  var ok=await jdConfirmer({titre:gen?'Effacer tes règles pour tous les comptes ?':'Effacer les règles de '+dscNom(cle)+' ?',
    texte:gen?dscPlur(n,'règle')+' quitte'+(n>1?'nt':'')+' ta checklist du soir. Les règles propres à chaque compte restent.'
      :[n?dscPlur(n,'règle')+' propre'+(n>1?'s':'')+' à ce compte':'',fiche?'ses horaires et sa taille maximale':''].filter(Boolean).join(' et ')
        +' quittent ta checklist du soir. Les règles pour tous les comptes restent.',
    ok:'Effacer',danger:true});
  if(!ok)return;
  if(gen)R.regles=L.filter(function(r){return (r.accounts||[]).length});
  else{
    R.regles=L.map(function(r){
      if((r.accounts||[]).indexOf(cle)<0)return r;
      var a=r.accounts.filter(function(x){return x!==cle});
      return a.length?Object.assign({},r,{accounts:a}):null;
    }).filter(Boolean);
    if(R.comptes)delete R.comptes[cle];
  }
  await riskSave();
  dscRendre();
  dscToast('Règles effacées');
}

/* ── Cocher ── */
// Le verdict suit les cases (plus de choix à la main, choix de l'utilisateur).
function dscMajVerdict(d){
  var k=dscIso(), it=riskItems(k), done=it.filter(function(x){return d.checks[x.key]}).length;
  if(done&&it.length){d.verdict=dscVerdictAuto(Math.round(done/it.length*100));d.vAuto=true}
  else{d.verdict='';delete d.vAuto}
}
function dscCocher(key){
  var k=dscIso(); if(k>todayISO())return;
  var d=riskDay(k); d.checks=d.checks||{};
  if(d.checks[key])delete d.checks[key]; else d.checks[key]=true;
  // Une case que tu touches est la tienne : la lecture de tes trades ne la change plus (verif.js).
  d.man=d.man||{};d.man[key]=true;
  dscMajVerdict(d);
  DSC.vient=key;
  dscRendre(); riskSave();
}
function dscPoser(items,val){
  var k=dscIso(); if(k>todayISO())return;
  var d=riskDay(k), bouge=[]; d.checks=d.checks||{};
  // « Tout est respecté », « Tout cocher » : pas les règles que tes trades disent pas tenues (dscActionnables), et ce que la
  // lecture a déjà coché lui reste ; ce que le geste coche ou décoche devient ta case.
  (val?dscActionnables(items,d):items).forEach(function(x){
    var avant=!!d.checks[x.key];
    if(val&&avant&&d.auto&&d.auto[x.key]&&!(d.man&&d.man[x.key]))return;
    if(val)d.checks[x.key]=true;else delete d.checks[x.key];
    d.man=d.man||{};d.man[x.key]=true;
    if(avant!==!!val)bouge.push(x.key);
  });
  dscMajVerdict(d);
  DSC.vient=bouge;
  dscRendre(); riskSave();
}
function dscTout(){dscPoser(riskItems(dscIso()),true)}
function dscToutCarte(cle){
  var k=dscIso(), d=riskData().days[k], ch=(d&&d.checks)||{};
  var l=riskItems(k).filter(function(x){return cle==='*'?!x.compte:x.compte===cle});
  dscPoser(l,!dscActionnables(l,d).every(function(x){return ch[x.key]}));
}
function dscNote(v){
  var d=riskDay(dscIso()); d.conclusion=v;
  clearTimeout(DSC.tNote);
  DSC.tNote=setTimeout(function(){riskSave().then(function(){
    var s=document.getElementById('dsc-saved');if(s){s.classList.add('on');setTimeout(function(){s.classList.remove('on')},1400)}
  })},500);
}

/* ══════════ Configurer ══════════ */
// La bibliothèque, dans l'ordre voulu par l'utilisateur : Routine, Horaires (les trois sessions),
// Clip size (tes tailles, voir dscTrading), puis Mental.
var DSC_BIBLIO=[
  ['Routine','calendrier',[
    ['Équation du risque remplie','Les douze paramètres posés avant d’entrer en séance.'],
    ['Journal de trading rempli','Captures, notes et note sur 10, après la séance.']]],
  ['Horaires','horloge',null,'h'],
  ['Clip size','pile',null,'c'],
  // Le nombre de trades par séance (choix de l'utilisateur, 18 octobre 2026 : une des règles que tes trades cochent seuls).
  ['Trades par séance','liste',null,'t'],
  ['Mental','flamme',[
    ['Pas de revenge trading','Ne pas vouloir récupérer une perte : après un trade perdant, je ne rouvre pas pour me refaire.'],
    ['Pas d’overtrading','Être patient : pas d’opportunité claire, pas de trade. Je ne surtrade pas pour m’occuper.']]]
];
function dscCopie(o){return JSON.parse(JSON.stringify(o))}
function dscId(){return 'r'+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36)}
function dscCfgOuvrir(mode,sel,ong){
  var R=riskData();
  var m=mode==='compte'?'compte':'tous', l=Array.isArray(sel)?sel.slice():[];
  // « Règles » (la bibliothèque) s'ouvre par défaut ; par compte sans compte choisi : « Choix du compte ».
  DSC.cfg={mode:m,ong:ong||(m==='compte'&&!l.length?'choix':'biblio'),sel:l,jours:[1,2,3,4,5,6,0],
    B:{regles:dscCopie(dscRegles()),comptes:dscCopie(R.comptes||{})},sale:false};
  var ov=document.getElementById('dsc-cfg');
  if(!ov){
    ov=document.createElement('div');ov.id='dsc-cfg';ov.className='cpa-ov dsc-ov';ov.setAttribute('data-casse','non');
    ov.addEventListener('mousedown',function(e){if(e.target===ov)dscCfgFermer()});
    document.body.appendChild(ov);
  }
  ov.classList.add('on');
  document.documentElement.classList.add('cpa-bloque');
  dscCfgRendre();
}
document.addEventListener('keydown',function(e){
  if(!DSC.cfg||e.key!=='Escape')return;
  if(document.querySelector('.cpf-dlg.active,.jd-cf-pop.on,.jd-cal.on,.jda-ov'))return;
  e.preventDefault();dscCfgFermer();
});
function dscCfgFermer(force){
  if(!DSC.cfg)return;
  if(!force&&DSC.cfg.sale){
    jdConfirmer({titre:'Fermer sans enregistrer ?',texte:'Tes changements de règles seront perdus.',ok:'Fermer',annuler:'Rester',danger:true})
      .then(function(r){if(r)dscCfgFermer(true)});
    return;
  }
  var ov=document.getElementById('dsc-cfg');
  if(ov)ov.classList.remove('on');
  if(!(typeof CPA!=='undefined'&&CPA.ouvert))document.documentElement.classList.remove('cpa-bloque');
  DSC.cfg=null;
}
function dscCfgSale(){if(DSC.cfg)DSC.cfg.sale=true}
/* ── Les jours choisis (à droite, au-dessus de « Ta checklist du soir ») ──
   Plusieurs à la fois : l'aperçu les réunit, et tout ce qu'on ajoute (règles,
   sessions, tes horaires, clip size) vaut pour eux. Tous par défaut. */
var DSC_SEMAINE=[1,2,3,4,5,6,0];
function dscJours(){var C=DSC.cfg;return Array.isArray(C.jours)&&C.jours.length?C.jours:DSC_SEMAINE}
function dscToutJours(){return dscJours().length>=7}
function dscJoursRegle(){return dscToutJours()?[]:dscJours().slice()}   // [] = tous les jours
function dscCouvre(r){var J=Array.isArray(r.jours)?r.jours:[];return !J.length||dscJours().every(function(d){return J.indexOf(d)>=0})}
function dscMemesJours(a,b){a=a&&a.length?a:DSC_SEMAINE;b=b&&b.length?b:DSC_SEMAINE;return a.length===b.length&&a.every(function(d){return b.indexOf(d)>=0})}
function dscJoursTxt(J){
  J=J&&J.length?J:DSC_SEMAINE;
  if(J.length>=7)return 'tous les jours';
  if(J.length===5&&[1,2,3,4,5].every(function(d){return J.indexOf(d)>=0}))return 'du lundi au vendredi';
  if(J.length===2&&J.indexOf(6)>=0&&J.indexOf(0)>=0)return 'le week-end';
  return DSC_J.filter(function(x){return J.indexOf(x[0])>=0}).map(function(x){return x[2].toLowerCase()}).join(', ');
}
// La même règle (même libellé) déjà là pour ces jours, dans ce qui est affiché.
function dscDeja(label){var l=String(label).trim().toLowerCase();return dscCfgRegles().some(function(r){return String(r.label).trim().toLowerCase()===l&&dscCouvre(r)})}
// Les fiches d'un compte à modifier pour les jours choisis : tous → la fiche par défaut et ses
// exceptions ; certains jours → l'exception de chacun (créée depuis la fiche par défaut).
function dscFichesJours(k){
  var F=dscFiche(k);
  if(dscToutJours())return [F].concat(Object.keys(F.parJour).map(function(j){return F.parJour[j]}));
  return dscJours().map(function(d){
    if(!F.parJour[d])F.parJour[d]={horaires:dscCopie(F.horaires),clip:Number(F.clip)||0};
    var E=F.parJour[d]; if(!Array.isArray(E.horaires))E.horaires=[];
    return E;
  });
}
// Les mêmes, en lecture seule : la fiche effective de chaque jour choisi.
function dscFichesLues(k){var F=DSC.cfg.B.comptes[k]||{horaires:[],clip:0,parJour:{}};return dscJours().map(function(d){return ficheJourEff(F,d)})}
// Les règles visibles : celles de tous les comptes, ou celles des comptes choisis.
function dscCfgRegles(){
  var C=DSC.cfg;
  return C.B.regles.filter(function(r){
    var a=Array.isArray(r.accounts)?r.accounts:[];
    return C.mode==='tous'?!a.length:a.some(function(n){return C.sel.indexOf(n)>=0});
  });
}
function dscCfgRendre(){
  var ov=document.getElementById('dsc-cfg'), C=DSC.cfg; if(!ov||!C)return;
  // Les onglets : « Règles » (la bibliothèque, par défaut) et « Mes règles » (les siennes) des deux côtés ;
  // par compte, « Choix du compte » d'abord (les horaires et le clip size se règlent dans « Règles »).
  var tabs=C.mode==='tous'?[['biblio','Règles','livre'],['regles','Mes règles','plume']]
    :[['choix','Choix du compte','pile'],['biblio','Règles','livre'],['regles','Mes règles','plume']];
  if(!tabs.some(function(t){return t[0]===C.ong}))C.ong='biblio';
  var nR=dscCfgRegles().length;
  ov.innerHTML='<div class="cpa dsc-c" role="dialog" aria-modal="true" aria-label="Configurer mes règles de discipline">'
    +'<header class="cpa-h"><div><div class="cpa-sur">Discipline</div>'
    +'<div class="cpa-titre"><h2>Configurer mes règles</h2>'
    +'<div class="cpa-mode" role="group" aria-label="Pour quels comptes ?"><button type="button" class="'+(C.mode==='tous'?'on':'')+'" aria-pressed="'+(C.mode==='tous')+'" onclick="dscCfgMode(\'tous\')">Tous les comptes</button>'
      +'<button type="button" class="'+(C.mode==='compte'?'on':'')+'" aria-pressed="'+(C.mode==='compte')+'" onclick="dscCfgMode(\'compte\')">Par compte</button></div></div>'
    +'<p class="dsc-sr">'+(C.mode==='tous'?'Ce que tu t’engages à respecter sur tous tes comptes, chaque jour ou certains jours seulement. Le soir, tu reviens cocher ce que tu as tenu.'
      :'Les règles d’un compte, ou d’un groupe de comptes tradés ensemble : ses fenêtres horaires, sa taille maximale, ses règles à lui.')+'</p></div>'
    +'<button type="button" class="cpa-x" onclick="dscCfgFermer()" aria-label="Fermer">×</button></header>'
    +'<nav class="cpa-tabs" role="tablist">'+tabs.map(function(t){
      return '<button type="button" role="tab" aria-selected="'+(C.ong===t[0])+'" class="'+(C.ong===t[0]?'on':'')+'" onclick="dscCfgOnglet(\''+t[0]+'\')">'
        +dscIco(t[2])+'<span>'+t[1]+'</span>'+(t[0]==='regles'&&nR?'<em>'+nR+'</em>':t[0]==='choix'&&C.sel.length?'<em>'+C.sel.length+'</em>':'')+'</button>'}).join('')+'</nav>'
    +'<div class="cpa-corps"><section class="cpa-g" data-slot="g"></section><aside class="cpa-lot dsc-ap" data-slot="ap"></aside></div></div>';
  dscCfgGauche(); dscCfgApercu();
}
function dscCfgMode(m){
  var C=DSC.cfg;C.mode=m;
  if(m==='compte'&&!C.sel.length)C.ong='choix';
  else if(m==='tous'&&C.ong==='choix')C.ong='biblio';
  dscCfgRendre();
}
function dscCfgOnglet(o){DSC.cfg.ong=o;dscCfgRendre()}
function dscCfgGauche(){
  var h=document.querySelector('#dsc-cfg [data-slot=g]'), C=DSC.cfg; if(!h)return;
  if(C.mode==='compte'&&C.ong==='choix'){
    h.innerHTML=dscCfgComptesHTML()
      +(C.sel.length?'<div class="dsc-suite"><span>'+C.sel.length+(C.sel.length>1?' comptes choisis':' compte choisi')+' : choisis maintenant leurs règles.</span>'
        +'<button type="button" class="cp-btn cp-or sm" onclick="dscCfgOnglet(\'biblio\')">Continuer vers les règles →</button></div>'
        :'<p class="dsc-c-aide">Choisis un ou plusieurs comptes — ou un groupe linké d’un clic — puis leurs règles, leurs horaires et leur clip size dans « Règles ».</p>');
    return;
  }
  var haut='', corps;
  if(C.mode==='compte'){
    if(!C.sel.length){
      h.innerHTML='<div class="dsc-c-vide">'+dscIco('pile')+'<b>Choisis d’abord un compte</b><span>Les règles, les horaires et le clip size se règlent compte par compte, ou pour un groupe.</span>'
        +'<button type="button" class="cp-btn cp-or sm" onclick="dscCfgOnglet(\'choix\')">Choix du compte</button></div>';
      return;
    }
    haut='<div class="dsc-pour"><span>Pour</span>'+C.sel.map(function(n){return '<b>'+esc(dscNom(n))+'</b>'+(typeof dmopPilK==='function'?dmopPilK(n):'')}).join('')
      +'<button type="button" class="dsc-pour-x" onclick="dscCfgOnglet(\'choix\')">Changer</button></div>';
  }
  corps=C.ong==='biblio'?dscCfgBiblioHTML():dscCfgReglesHTML();
  h.innerHTML=haut+corps;
}
function dscCfgComptesHTML(){
  var C=DSC.cfg, d=getUserData()||{}, A=d.accounts||{}, actifs=dscComptesActifs();
  var pris=function(n){return C.sel.indexOf(n)>=0};
  var nb=function(n){return C.B.regles.filter(function(r){return (r.accounts||[]).indexOf(n)>=0}).length
    +(ficheHoraires(C.B.comptes[n]||{}).length?1:0)+((Number((C.B.comptes[n]||{}).clip)||0)>0?1:0)};
  // Les comptes démo se rangent sous « Démo », après les autres, avec leurs groupes linkés (jamais mêlés à un groupe réel).
  var G=dscCfgGroupes(actifs),Gd=G.filter(function(g){return g.demo});
  var gchip=function(g){
    var tous=g.m.every(pris);
    return '<button type="button" class="cpa-chip cpa-grp'+(tous?' on':'')+'" aria-pressed="'+tous+'" data-g="'+esc(g.id)+'" onclick="dscCfgGroupe(this.dataset.g)">'
      +'<i class="cpa-grp-i" aria-hidden="true">'+dscIco('lien')+'</i>'+esc(g.nom)+'<small>'+g.m.length+' comptes</small></button>'};
  var groupes=G.filter(function(g){return !g.demo}).length?'<div class="cpa-chips dsc-grps">'+G.filter(function(g){return !g.demo}).map(gchip).join('')+'</div>':'';
  var parPh={};
  actifs.forEach(function(n){(parPh[dscSectDe(A[n])]=parPh[dscSectDe(A[n])]||[]).push(n)});
  var listes=['challenge','funded','live','demo'].filter(function(p){return parPh[p]}).map(function(p){
    return '<div class="dsc-cph'+(p==='demo'?' demo':'')+'">'+(p==='demo'&&typeof jdDemoPil==='function'?'<span>'+jdDemoPil()+'</span>':'<span>'+({challenge:'Challenges',funded:'Financés',live:'Live',demo:'Démo'}[p])+'</span>')
      +(p==='demo'&&Gd.length?'<div class="cpa-chips dsc-grps">'+Gd.map(gchip).join('')+'</div>':'')+'<div class="cpa-chips">'+parPh[p].map(function(n){
      var on=pris(n), c=nb(n);
      return '<button type="button" class="cpa-chip'+(on?' on':'')+'" aria-pressed="'+on+'" data-n="'+esc(n)+'" onclick="dscCfgCompte(this.dataset.n)">'
        +(on?'<i class="cpa-coche" aria-hidden="true">✓</i>':'')+fLogo(A[n].propFirm||'','sm')+esc(dscNom(n))+(c?'<small class="dsc-nb-r">'+c+'</small>':'')+'</button>'}).join('')+'</div></div>';
  }).join('');
  return '<div class="cpa-bloc dsc-cc"><div class="cpa-lab">Comptes <i class="cpa-lab-i">'+(C.sel.length?dscPlur(C.sel.length,'choisi'):'un ou plusieurs')+'</i></div>'
    +(actifs.length?groupes+listes:'<p class="dsc-c-aide" style="margin:0">Aucun compte actif : ajoute un compte depuis le tableau de bord.</p>')+'</div>';
}
function dscCfgCompte(n){
  var C=DSC.cfg, i=C.sel.indexOf(n);
  if(i>=0)C.sel.splice(i,1);else C.sel.push(n);
  dscCfgRendre();
}
/* Les groupes linkés parmi les comptes actifs (deux au moins) : {id, nom, m, demo} ; un groupe qui mêlerait comptes réels et
   comptes démo (une donnée d'autrefois) se scinde (outils/demo/, dmopLiens). */
function dscCfgGroupes(actifs){
  var d=getUserData()||{},dans=function(n){return actifs.indexOf(n)>=0};
  if(typeof dmopLiens==='function')return dmopLiens(dans,d).map(function(g){return {id:g.id,nom:(g.l&&g.l.nom)||'Groupe',m:g.m,demo:g.demo}}).filter(function(g){return g.m.length>=2});
  return (Array.isArray(d.liens)?d.liens:[]).map(function(l){
    return {id:l.id,nom:l.nom||'Groupe',m:(l.comptes||[]).filter(dans)}}).filter(function(g){return g.m.length>=2});
}
function dscCfgGroupe(id){
  var C=DSC.cfg, actifs=dscComptesActifs();
  var g=dscCfgGroupes(actifs).find(function(x){return String(x.id)===String(id)}); if(!g)return;
  var m=g.m;
  if(m.every(function(n){return C.sel.indexOf(n)>=0}))C.sel=C.sel.filter(function(n){return m.indexOf(n)<0});
  else m.forEach(function(n){if(C.sel.indexOf(n)<0)C.sel.push(n)});
  dscCfgRendre();
}
function dscJoursHTML(r){
  var J=Array.isArray(r.jours)?r.jours:[], tous=!J.length;
  return '<div class="dsc-r-j" role="group" aria-label="Jours de la semaine">'
    +DSC_J.map(function(j){var on=tous||J.indexOf(j[0])>=0;
      return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" data-tip="'+j[2]+'" data-r="'+esc(r.id)+'" onclick="dscCfgJour(this.dataset.r,'+j[0]+')">'+j[1]+'</button>'}).join('')
    +'<span class="dsc-r-jt">'+(tous?'Tous les jours':J.length===5&&[1,2,3,4,5].every(function(x){return J.indexOf(x)>=0})?'En semaine':dscPlur(J.length,'jour'))+'</span></div>';
}
function dscCfgReglesHTML(){
  var C=DSC.cfg, L=dscCfgRegles();
  var liste=L.length?'<div class="dsc-rl">'+L.map(function(r){
    var cps=(r.accounts||[]);
    return '<div class="dsc-r">'
      +'<span class="dsc-r-i">'+dscIco('bouclier')+'</span>'
      +'<div class="dsc-r-c">'
        +'<input class="dsc-r-lab" value="'+esc(r.label)+'" placeholder="La règle" data-r="'+esc(r.id)+'" onchange="dscCfgRegle(this.dataset.r,\'label\',this.value)" aria-label="Règle"/>'
        +'<input class="dsc-r-desc" value="'+esc(r.desc||'')+'" placeholder="Une précision (facultatif)" data-r="'+esc(r.id)+'" onchange="dscCfgRegle(this.dataset.r,\'desc\',this.value)" aria-label="Précision"/>'
        +'<div class="dsc-r-pied">'+dscJoursHTML(r)
          +(C.mode==='compte'?'<div class="dsc-r-cps">'+cps.map(function(n){
            return '<span class="dsc-r-cp">'+esc(dscNom(n))+'<button type="button" data-r="'+esc(r.id)+'" data-n="'+esc(n)+'" onclick="dscCfgRetirerCompte(this.dataset.r,this.dataset.n)" aria-label="Retirer ce compte de la règle">×</button></span>'}).join('')+'</div>':'')
        +'</div>'
      +'</div>'
      +'<button type="button" class="dsc-r-x" data-r="'+esc(r.id)+'" onclick="dscCfgSuppr(this.dataset.r)" data-tip="Supprimer la règle" aria-label="Supprimer la règle">×</button>'
    +'</div>';
  }).join('')+'</div>'
    :'<div class="dsc-c-vide">'+dscIco('bouclier')+'<b>Aucune règle '+(C.mode==='tous'?'pour tous les comptes':'propre à ces comptes')+'</b><span>Écris-en une ci-dessous, ou pioche dans la bibliothèque.</span></div>';
  return '<div class="cpa-lab">'+(C.mode==='tous'?'Tes règles, sur tous tes comptes':'Les règles '+(C.sel.length>1?'de ces '+C.sel.length+' comptes':'de ce compte'))+'</div>'
    +liste
    +'<div class="dsc-add"><input id="dsc-new" maxlength="120" placeholder="Nouvelle règle, ex. « Pas plus de 3 trades par séance »" onkeydown="if(event.key===\'Enter\'){event.preventDefault();dscCfgAjouter()}" aria-label="Nouvelle règle"/>'
      +'<button type="button" class="cp-btn cp-or sm" onclick="dscCfgAjouter()">'+dscIco('plus')+'Ajouter</button></div>'
    +'<p class="dsc-c-aide">Les jours allumés sont ceux où la règle s’applique. Une règle retirée ne touche pas aux bilans déjà faits.</p>';
}
function dscCfgTrouve(id){return DSC.cfg.B.regles.find(function(r){return r.id===id})}
function dscCfgRegle(id,k,v){var r=dscCfgTrouve(id);if(!r)return;r[k]=String(v||'').trim().slice(0,k==='label'?120:200);if(k==='label'&&!r.label)r.label='Règle sans nom';dscCfgSale();dscCfgApercu()}
function dscCfgJour(id,dow){
  var r=dscCfgTrouve(id); if(!r)return;
  var J=Array.isArray(r.jours)&&r.jours.length?r.jours.slice():[1,2,3,4,5,6,0];
  var i=J.indexOf(dow);
  if(i>=0){if(J.length===1){dscToast('Au moins un jour');return}J.splice(i,1)}else J.push(dow);
  r.jours=J.length>=7?[]:J;
  dscCfgSale(); dscCfgRendre();
}
function dscCfgSuppr(id){DSC.cfg.B.regles=DSC.cfg.B.regles.filter(function(r){return r.id!==id});dscCfgSale();dscCfgRendre()}
function dscCfgRetirerCompte(id,n){
  var r=dscCfgTrouve(id); if(!r)return;
  r.accounts=(r.accounts||[]).filter(function(x){return x!==n});
  // Une règle de compte qui n'a plus de compte disparaît (elle ne devient pas générale à ton insu).
  if(!r.accounts.length)dscCfgSuppr(id);else{dscCfgSale();dscCfgRendre()}
}
function dscCfgNouvelle(label,desc){
  var C=DSC.cfg;
  if(C.mode==='compte'&&!C.sel.length){dscToast('Choisis d’abord un compte');return false}
  var acc=C.mode==='compte'?C.sel.slice():[], J=dscJoursRegle(), l=String(label).trim().toLowerCase();
  // La même règle, pour les mêmes comptes, déjà là : elle gagne les jours choisis.
  var r=C.B.regles.find(function(x){var a=x.accounts||[];
    return String(x.label).trim().toLowerCase()===l&&a.length===acc.length&&a.every(function(n){return acc.indexOf(n)>=0})});
  if(r){
    var a=Array.isArray(r.jours)?r.jours.slice():[];
    if(!a.length||!J.length)r.jours=[];
    else{J.forEach(function(d){if(a.indexOf(d)<0)a.push(d)});r.jours=a.length>=7?[]:a}
  }else C.B.regles.push({id:dscId(),label:label,desc:desc||'',accounts:acc,jours:J});
  dscCfgSale();
  return true;
}
function dscCfgAjouter(){
  var i=document.getElementById('dsc-new'), v=String(i&&i.value||'').trim();
  if(!v){if(i)i.focus();return}
  if(!dscCfgNouvelle(v.slice(0,120),''))return;
  dscCfgRendre();
  var n=document.getElementById('dsc-new');if(n)n.focus();
}
function dscCfgBiblioHTML(){
  var C=DSC.cfg;
  var carte=function(titre,desc,deja,clic,tag){
    return '<button type="button" class="dsc-b'+(deja?' deja':'')+'" onclick="'+clic+'"'+(deja?' disabled':'')+'>'
      +(tag?'<i class="dsc-b-tag">'+tag+'</i>':'')+'<b>'+esc(titre)+'</b><span>'+esc(desc)+'</span><em>'+(deja?dscIco('ok')+'Ajoutée':dscIco('plus')+'Ajouter')+'</em></button>';
  };
  C.tr=dscTrading();
  return '<p class="dsc-c-intro"><span class="dsc-sr">Des règles qui ont fait leurs preuves : </span>Un clic ajoute la règle '+(C.mode==='tous'?'à <b>tous tes comptes</b>':'à <b>'+(C.sel.length>1?'ces '+C.sel.length+' comptes':esc(dscNom(C.sel[0])))+'</b>')+', <b>'+esc(dscJoursTxt(dscJours()))+'</b>.<span class="dsc-sr"> Tu pourras les réécrire à ta façon.</span></p>'
    +DSC_BIBLIO.map(function(cat,ci){
      var corps;
      if(cat[2])corps=cat[2].map(function(p,pi){return carte(p[0],p[1],dscDeja(p[0]),'dscCfgBiblio('+ci+','+pi+')')}).join('');
      else{
        if(cat[3]==='c')corps=dscClipHTML();
        else if(cat[3]==='t')corps=dscNbtHTML();
        // les sessions, les annonces fortes (à plat autour, vérifié sur tes trades), puis tes propres horaires
        else corps=C.tr.l.map(function(x,i){return carte(x.titre,x.desc,x.deja,'dscCfgTrading('+i+')',x.tag)}).join('')
          +(typeof DSV_NEWS_LAB!=='undefined'?carte('Les annonces fortes','À plat de 2 min avant à 2 min après chaque annonce américaine à fort impact (CPI, NFP, Fed…).',dscDeja(DSV_NEWS_LAB),'dscCfgAnnonces()','±2 min'):'')
          +dscHorairesPersoHTML();
      }
      var src=cat[3]==='h'?'heure de Paris':cat[3]==='c'?C.tr.src:cat[3]==='t'?C.nbt.src:'';
      // Ce que tes trades cochent seuls (verif.js) : la routine, les horaires, la taille, le nombre de trades — pas le mental.
      var seul=typeof dsvSwing==='function'&&!dsvSwing()&&(cat[0]==='Routine'||cat[3]==='h'||cat[3]==='c'||cat[3]==='t');
      return '<div class="dsc-bc"><div class="cpa-lab">'+dscIco(cat[1])+cat[0]
        +(src?'<i class="cpa-lab-i">'+esc(src)+'</i>':'')
        +(seul?'<i class="cpa-lab-i dsv-auto" data-tip="Minotor les coche tout seul le soir, d’après tes trades du jour ('+(typeof tvxAutorise==='function'&&tvxAutorise()?'ton relevé ou la synchro Tradovate':'ton relevé')+'), preuve à l’appui.">'+dsvIco('ok')+'Se cochent seules</i>':'')
        +'</div>'+(cat[3]==='c'||cat[3]==='t'?corps:'<div class="dsc-bg">'+corps+'</div>')+'</div>';
    }).join('');
}
function dscCfgBiblio(ci,pi){
  var p=DSC_BIBLIO[ci]&&DSC_BIBLIO[ci][2]&&DSC_BIBLIO[ci][2][pi]; if(!p)return;
  if(dscCfgNouvelle(p[0],p[1])){dscCfgRendre();dscToast('Règle ajoutée')}
}
/* ── Horaires et clip size ──
   Horaires : les trois sessions, en heure de Paris, avec la part de tes
   trades que tu y prends (heures d'entrée des carnets ramenées à Paris).
   Clip size : un réglage − / + (dscClipHTML), avec dessous la répartition
   de tes trades par taille, ton clip habituel, le plus gros pris, et ce
   qui est déjà réglé sur tes comptes.
   Par compte, appliquer règle la fiche des comptes choisis (Horaires &
   contrats) ; pour tous les comptes, une règle « N contrats au maximum »
   (mise à jour si elle existe déjà). */
var DSC_SESSIONS=[
  ['Session Européenne','09:00','15:30','Francfort et Londres, jusqu’à l’ouverture de Wall Street.'],
  ['Session US','15:30','22:00','De l’ouverture à la clôture de Wall Street.'],
  ['Session Asian','00:00','09:00','Tokyo, Hong Kong et Sydney, pendant la nuit.']
];
function dscMn(hm){var p=String(hm).split(':');return (+p[0])*60+(+p[1]||0)}
function dscMinParis(iso,hms,tz,cache){
  var h=/^(\d{1,2}):(\d{2})/.exec(String(hms||'')); if(!h||!/^\d{4}-\d{2}-\d{2}$/.test(String(iso||'')))return null;
  var m=+h[1]*60+(+h[2]);
  if(tz==='Europe/Paris'||typeof sgDecalage!=='function')return m;
  var c=cache[iso];
  if(c==null){var midi=Date.UTC(+iso.slice(0,4),+iso.slice(5,7)-1,+iso.slice(8,10),12);c=cache[iso]=Math.round((sgDecalage(midi,'Europe/Paris')-sgDecalage(midi,tz))/60)}
  return ((m+c)%1440+1440)%1440;
}
function dscTrading(){
  var C=DSC.cfg, d=getUserData()||{}, A=d.accounts||{};
  var cible=C.mode==='compte'?C.sel.slice():Object.keys(A);
  var tz=typeof sgFuseau==='function'?sgFuseau():'Europe/Paris', cache={}, mins=[], qtes={}, n=0;
  cible.forEach(function(k){
    ['challenge','funded'].forEach(function(ph){
      var t=(((A[k]||{})[ph]||{}).tv||{}).trades; if(!Array.isArray(t))return;
      t.forEach(function(x){
        var m=dscMinParis(x.date,x.t0,tz,cache); if(m==null)return;
        mins.push(m); n++;
        var q=Math.round(Number(x.qty)||0); if(q>0)qtes[q]=(qtes[q]||0)+1;
      });
    });
  });
  var l=DSC_SESSIONS.map(function(S){
    var de=dscMn(S[1]), a=dscMn(S[2]);
    var dans=mins.filter(function(m){return m>=de&&m<a}).length;
    var lab='Trader uniquement en '+S[0].replace('Session','session')+' ('+S[1]+' → '+S[2]+')';
    var deja=C.mode==='compte'?C.sel.length>0&&C.sel.every(function(k){return dscFichesLues(k).every(function(F){return ficheHoraires(F).some(function(h){return h.de===S[1]&&h.a===S[2]})})})
      :dscDeja(lab);
    return {type:'h',de:S[1],a:S[2],titre:S[0],tag:S[1]+' → '+S[2],deja:deja,lab:lab,
      desc:S[3]+(n?' Tu y prends '+Math.round(dans/n*100)+' % de tes trades.':'')};
  });
  // Les tailles : la répartition de tes trades, et ce qui est déjà réglé sur tes comptes.
  var regC={};
  cible.forEach(function(k){
    var F=C.B.comptes[k]; if(!F)return;
    [F].concat(Object.keys(F.parJour||{}).map(function(j){return F.parJour[j]})).forEach(function(x){
      var c=Number(x.clip)||0; if(c>0)regC[c]=(regC[c]||0)+1;
    });
  });
  var tot=Object.keys(qtes).reduce(function(s,q){return s+qtes[q]},0);
  var cl=Object.keys(qtes).map(Number).sort(function(a,b){return qtes[b]-qtes[a]||a-b});
  var src=n?dscPlur(n,'trade')+' lus'+(C.mode==='compte'?' sur '+(C.sel.length>1?'ces comptes':'ce compte'):' dans tes carnets'):'pas encore de trades lus';
  return {l:l,src:src,clip:{qtes:qtes,tot:tot,cl:cl,mx:cl.length?Math.max.apply(null,cl):0,regC:regC}};
}
// La taille déjà appliquée : celle des comptes choisis (si elle est commune), ou la règle générale.
var DSC_CLIP_RE=/^(\d+) contrats? au maximum$/i;
function dscClipActuel(){
  var C=DSC.cfg;
  if(C.mode==='compte'){
    var v=[];C.sel.forEach(function(k){dscFichesLues(k).forEach(function(F){v.push(Number(F.clip)||0)})});
    return v.length&&v.every(function(x){return x===v[0]})?v[0]:0;
  }
  var J=dscJoursRegle();
  var r=C.B.regles.find(function(x){return !(x.accounts||[]).length&&DSC_CLIP_RE.test(String(x.label).trim())&&dscMemesJours(x.jours,J)});
  return r?Number(DSC_CLIP_RE.exec(String(r.label).trim())[1]):0;
}
function dscClipHTML(){
  var C=DSC.cfg, S=C.tr.clip, act=dscClipActuel(), cle=C.mode+'|'+C.sel.join(',')+'|'+dscJours().join('');
  if(C.clipK!==cle||!(C.clipV>0)){C.clipK=cle;C.clipV=act||S.cl[0]||1}
  var v=C.clipV, pl=function(q){return q+' contrat'+(q>1?'s':'')};
  var btn=act&&act===v?'<button type="button" class="cp-btn sm dsc-clip-ok" disabled>'+dscIco('ok')+'Réglé</button>'
    :'<button type="button" class="cp-btn cp-or sm" onclick="dscCfgClipAppliquer()">'+dscIco(act?'ok':'plus')+(act?'Mettre à jour':'Ajouter')+'</button>';
  var rep=S.tot?'<div class="dsc-clip-rep">'+Object.keys(S.qtes).map(Number).sort(function(a,b){return a-b}).map(function(q){
      var p=Math.round(S.qtes[q]/S.tot*100);
      return '<button type="button" class="dsc-cr'+(q===v?' on':'')+'" onclick="dscCfgClipVal('+q+')" data-tip="Régler sur '+pl(q)+'"><span>'+pl(q)+'</span><i><b style="width:'+Math.max(2,p)+'%"></b></i><em>'+p+' %</em></button>';
    }).join('')+'</div>':'';
  var dit=[];
  if(S.tot){
    dit.push('Ton clip habituel : <b>'+pl(S.cl[0])+'</b>, '+Math.round(S.qtes[S.cl[0]]/S.tot*100)+' % de tes trades.');
    if(S.mx!==S.cl[0])dit.push('Le plus gros que tu as pris : <b>'+pl(S.mx)+'</b> ('+dscPlur(S.qtes[S.mx],'trade')+').');
  }else dit.push('Pas encore de trades lus dans tes carnets : choisis ta taille.');
  var rc=Object.keys(S.regC).map(Number).sort(function(a,b){return a-b});
  if(rc.length)dit.push('Déjà réglé sur tes comptes : '+rc.map(function(q){return pl(q)+' ('+dscPlur(S.regC[q],'compte')+')'}).join(', ')+'.');
  return '<div class="dsc-clip" id="dsc-clip">'
    +'<div class="dsc-clip-r"><div class="cpa-qte"><button type="button" onclick="dscCfgClipPas(-1)" aria-label="Baisser le clip size">'+dscIco('moins')+'</button>'
      +'<input type="number" min="1" max="99" inputmode="numeric" value="'+v+'" onchange="dscCfgClipVal(this.value)" aria-label="Clip size"/>'
      +'<button type="button" onclick="dscCfgClipPas(1)" aria-label="Augmenter le clip size">'+dscIco('plus')+'</button></div>'
      +'<div class="dsc-clip-t"><b>'+pl(v)+' au maximum</b><span>par trade, '+(C.mode==='compte'?'sur '+(C.sel.length>1?'ces '+C.sel.length+' comptes':'ce compte'):'sur tous tes comptes')+', '+esc(dscJoursTxt(dscJours()))+'</span></div>'+btn+'</div>'
    +rep+'<p class="dsc-clip-s">'+dit.join(' ')+'</p></div>';
}
function dscClipMaj(){var e=document.getElementById('dsc-clip');if(e)e.outerHTML=dscClipHTML()}
function dscCfgClipPas(p){var C=DSC.cfg;C.clipV=Math.max(1,Math.min(99,(C.clipV||1)+p));dscClipMaj()}
function dscCfgClipVal(v){var C=DSC.cfg,n=parseInt(v,10);if(n>0)C.clipV=Math.min(99,n);dscClipMaj()}
function dscCfgClipAppliquer(){
  var C=DSC.cfg, v=C.clipV; if(!(v>0))return;
  var lab=v+' contrat'+(v>1?'s':'')+' au maximum';
  if(C.mode==='compte'){
    if(!C.sel.length){dscToast('Choisis d’abord un compte');return}
    C.sel.forEach(function(k){dscFichesJours(k).forEach(function(F){F.clip=v})});
    dscCfgSale();dscCfgRendre();dscToast('Clip size réglé : '+lab);
    return;
  }
  // Pour tous les comptes : une seule règle de taille par jour. Celle des mêmes jours est mise à
  // jour (son identifiant reste) ; les autres perdent les jours choisis.
  var J=dscJoursRegle(), sel=dscJours(), estClip=function(x){return !(x.accounts||[]).length&&DSC_CLIP_RE.test(String(x.label).trim())};
  var r=C.B.regles.find(function(x){return estClip(x)&&dscMemesJours(x.jours,J)});
  C.B.regles=C.B.regles.filter(function(x){
    if(x===r||!estClip(x))return true;
    var a=(x.jours&&x.jours.length?x.jours:DSC_SEMAINE).filter(function(d){return sel.indexOf(d)<0});
    if(!a.length)return false;
    x.jours=a.length>=7?[]:a;return true;
  });
  if(r){r.label=lab;dscCfgSale()}
  else if(!dscCfgNouvelle(lab,'Taille maximale par trade, sur tous mes comptes.'))return;
  dscCfgRendre();dscToast(r?'Règle mise à jour : '+lab:'Règle ajoutée : '+lab);
}
/* ── Le nombre de trades par séance : un réglage − / + comme la taille, et dessous tes séances rangées par nombre de trades
   (tes carnets : une position compte pour un trade, même sortie en plusieurs fois). Une règle « N trades au maximum par
   séance », pour tous les comptes ou pour les comptes choisis ; celle des mêmes comptes et des mêmes jours est mise à jour. ── */
var DSC_NBT_TR=[[1,1],[2,2],[3,3],[4,4],[5,5],[6,7],[8,10],[11,15],[16,999]];
function dscNbtMemes(x,acc){var a=x.accounts||[];return a.length===acc.length&&a.every(function(n){return acc.indexOf(n)>=0})}
function dscNbtEst(x,acc){return dscNbtMemes(x,acc)&&typeof dsvNombre==='function'&&dsvNombre(dsvNorm(String(x.label||'')),DSV_NBT)>0}
function dscNbtActuel(){
  var C=DSC.cfg, acc=C.mode==='compte'?C.sel:[], J=dscJoursRegle();
  var r=C.B.regles.find(function(x){return dscNbtEst(x,acc)&&dscMemesJours(x.jours,J)});
  return r?dsvNombre(dsvNorm(r.label),DSV_NBT):0;
}
function dscNbtHTML(){
  var C=DSC.cfg, cle=C.mode+'|'+C.sel.join(',');
  if(!C.nbt||C.nbt.cle!==cle){
    var S=typeof dsvNbtStats==='function'?dsvNbtStats(C.mode==='compte'?C.sel.slice():null):{par:{},n:0,mx:0,med:0,cl:[]};
    S.cle=cle;S.src=S.n?dscPlur(S.n,'séance')+' lues'+(C.mode==='compte'?' sur '+(C.sel.length>1?'ces comptes':'ce compte'):' dans tes carnets'):'pas encore de séance lue';
    C.nbt=S;
  }
  var S=C.nbt, act=dscNbtActuel(), k2=cle+'|'+dscJours().join('');
  if(C.nbtK!==k2||!(C.nbtV>0)){C.nbtK=k2;C.nbtV=act||S.med||5}
  var v=C.nbtV, pl=function(q){return q+' trade'+(q>1?'s':'')};
  var btn=act&&act===v?'<button type="button" class="cp-btn sm dsc-clip-ok" disabled>'+dscIco('ok')+'Réglé</button>'
    :'<button type="button" class="cp-btn cp-or sm" onclick="dscCfgNbtAppliquer()">'+dscIco(act?'ok':'plus')+(act?'Mettre à jour':'Ajouter')+'</button>';
  var rep=S.n?'<div class="dsc-clip-rep">'+DSC_NBT_TR.map(function(t){
      var c=0;Object.keys(S.par).forEach(function(q){q=+q;if(q>=t[0]&&q<=t[1])c+=S.par[q]});
      if(!c)return '';
      var p=Math.round(c/S.n*100), lab=t[0]===t[1]?pl(t[0]):t[1]>=999?t[0]+' trades et plus':t[0]+' à '+t[1]+' trades', val=t[1]>=999?t[0]:t[1];
      return '<button type="button" class="dsc-cr'+(v>=t[0]&&v<=t[1]?' on':'')+'" onclick="dscCfgNbtVal('+val+')" data-tip="Régler sur '+pl(val)+' au maximum"><span>'+lab+'</span><i><b style="width:'+Math.max(2,p)+'%"></b></i><em>'+p+' %</em></button>';
    }).join('')+'</div>':'';
  var dit=S.n?'Ta séance type : <b>'+pl(S.med)+'</b> · ta plus chargée : <b>'+pl(S.mx)+'</b>.':'Pas encore de séance lue dans tes carnets : choisis ton nombre de trades.';
  return '<div class="dsc-clip" id="dsc-nbt">'
    +'<div class="dsc-clip-r"><div class="cpa-qte"><button type="button" onclick="dscCfgNbtPas(-1)" aria-label="Moins de trades par séance">'+dscIco('moins')+'</button>'
      +'<input type="number" min="1" max="99" inputmode="numeric" value="'+v+'" onchange="dscCfgNbtVal(this.value)" aria-label="Trades par séance"/>'
      +'<button type="button" onclick="dscCfgNbtPas(1)" aria-label="Plus de trades par séance">'+dscIco('plus')+'</button></div>'
      +'<div class="dsc-clip-t"><b>'+pl(v)+' au maximum par séance</b><span>'+(C.mode==='compte'?'sur '+(C.sel.length>1?'chacun de ces '+C.sel.length+' comptes':'ce compte'):'sur chacun de tes comptes')+', '+esc(dscJoursTxt(dscJours()))+'</span></div>'+btn+'</div>'
    +rep+'<p class="dsc-clip-s">'+dit+'<span class="dsc-sr"> Une position compte pour un trade, même sortie en plusieurs fois.</span></p></div>';
}
function dscNbtMaj(){var e=document.getElementById('dsc-nbt');if(e)e.outerHTML=dscNbtHTML()}
function dscCfgNbtPas(p){var C=DSC.cfg;C.nbtV=Math.max(1,Math.min(99,(C.nbtV||1)+p));dscNbtMaj()}
function dscCfgNbtVal(v){var C=DSC.cfg,n=parseInt(v,10);if(n>0)C.nbtV=Math.min(99,n);dscNbtMaj()}
function dscCfgNbtAppliquer(){
  var C=DSC.cfg, v=C.nbtV; if(!(v>0))return;
  if(C.mode==='compte'&&!C.sel.length){dscToast('Choisis d’abord un compte');return}
  var lab=v+' trade'+(v>1?'s':'')+' au maximum par séance', acc=C.mode==='compte'?C.sel.slice():[], J=dscJoursRegle(), sel=dscJours();
  var r=C.B.regles.find(function(x){return dscNbtEst(x,acc)&&dscMemesJours(x.jours,J)});
  // Une seule règle de nombre de trades par jour, pour ces comptes : les autres perdent les jours choisis.
  C.B.regles=C.B.regles.filter(function(x){
    if(x===r||!dscNbtEst(x,acc))return true;
    var a=(x.jours&&x.jours.length?x.jours:DSC_SEMAINE).filter(function(d){return sel.indexOf(d)<0});
    if(!a.length)return false;
    x.jours=a.length>=7?[]:a;return true;
  });
  if(r){r.label=lab;dscCfgSale()}
  else if(!dscCfgNouvelle(lab,'Une position compte pour un trade, même sortie en plusieurs fois.'))return;
  dscCfgRendre();dscToast(r?'Règle mise à jour : '+lab:'Règle ajoutée : '+lab);
}
// À plat autour des annonces fortes : une règle que tes trades vérifient (verif.js : l'agenda, sinon le calendrier de Minotor).
function dscCfgAnnonces(){
  if(typeof DSV_NEWS_LAB==='undefined')return;
  if(dscCfgNouvelle(DSV_NEWS_LAB,'Aucune position ouverte de 2 min avant à 2 min après une annonce américaine à fort impact.')){dscCfgRendre();dscToast('Règle ajoutée')}
}
/* ── Tes propres horaires : une fenêtre saisie à la main ──
   Par compte, elle va dans les horaires des comptes choisis ; pour tous les
   comptes, elle devient la règle « Trader uniquement de … à … ». Celles déjà
   posées (hors des trois sessions) sont listées, une croix les retire. */
var DSC_HM_RE=/^Trader uniquement de (\d{2}:\d{2}) à (\d{2}:\d{2})$/;
function dscHorairesPerso(){
  var C=DSC.cfg, ses=function(de,a){return DSC_SESSIONS.some(function(S){return S[1]===de&&S[2]===a})};
  var J=dscJours();
  if(C.mode==='tous')return C.B.regles.filter(function(r){
      var rj=r.jours&&r.jours.length?r.jours:DSC_SEMAINE;
      return !(r.accounts||[]).length&&DSC_HM_RE.test(String(r.label).trim())&&rj.some(function(d){return J.indexOf(d)>=0});
    }).map(function(r){var m=DSC_HM_RE.exec(String(r.label).trim());return {de:m[1],a:m[2],id:r.id,j:r.jours&&r.jours.length&&!dscCouvre(r)?dscJoursTxt(r.jours):''}});
  var vu={}, out=[];
  C.sel.forEach(function(k){dscFichesLues(k).forEach(function(F){ficheHoraires(F).forEach(function(h){
    var cle=h.de+'|'+h.a; if(vu[cle]||ses(h.de,h.a))return; vu[cle]=1; out.push({de:h.de,a:h.a});
  })})});
  return out.sort(function(x,y){return x.de.localeCompare(y.de)});
}
function dscHorairesPersoHTML(){
  var C=DSC.cfg, H=C.hm||(C.hm={de:'',a:''}), L=dscHorairesPerso();
  return '<div class="dsc-b dsc-hman"><i class="dsc-b-tag">Sur mesure</i><b>Tes propres horaires</b>'
    +'<span>Une fenêtre à toi, en heure de Paris'+(C.mode==='compte'?', pour '+(C.sel.length>1?'ces '+C.sel.length+' comptes':'ce compte'):', pour tous tes comptes')+'.</span>'
    +'<div class="dsc-hman-l"><input type="time" value="'+esc(H.de)+'" onchange="DSC.cfg.hm.de=this.value" aria-label="Début"/><em>→</em>'
      +'<input type="time" value="'+esc(H.a)+'" onchange="DSC.cfg.hm.a=this.value" aria-label="Fin"/>'
      +'<button type="button" class="cp-btn cp-or sm" onclick="dscCfgHorairePerso()">'+dscIco('plus')+'Ajouter</button></div>'
    +(L.length?'<div class="dsc-hman-c">'+L.map(function(h){
      return '<span class="dsc-r-cp">'+h.de+' → '+h.a+(h.j?' <small>'+esc(h.j)+'</small>':'')+'<button type="button" data-de="'+h.de+'" data-a="'+h.a+'" onclick="dscCfgHorairePersoSuppr(this.dataset.de,this.dataset.a)" aria-label="Retirer ces horaires">×</button></span>'}).join('')+'</div>':'')
  +'</div>';
}
function dscCfgHorairePerso(){
  var C=DSC.cfg, H=C.hm||{}, de=H.de, a=H.a;
  if(!hhmmOK(de)||!hhmmOK(a)||de===a){dscToast('Indique une heure de début et une heure de fin');return}
  if(C.mode==='compte'){
    if(!C.sel.length){dscToast('Choisis d’abord un compte');return}
    C.sel.forEach(function(k){dscFichesJours(k).forEach(function(F){if(!F.horaires.some(function(h){return h.de===de&&h.a===a}))F.horaires.push({de:de,a:a})})});
    dscCfgSale();
  }else{
    var lab='Trader uniquement de '+de+' à '+a;
    if(dscDeja(lab)){dscToast('Ces horaires y sont déjà');return}
    if(!dscCfgNouvelle(lab,'Hors de cette fenêtre (heure de Paris), je ne prends aucun trade.'))return;
  }
  C.hm={de:'',a:''};
  dscCfgRendre();dscToast('Horaires ajoutés : '+de+' → '+a);
}
function dscCfgHorairePersoSuppr(de,a){
  var C=DSC.cfg;
  // Retirés pour les jours choisis seulement.
  if(C.mode==='compte')C.sel.forEach(function(k){dscFichesJours(k).forEach(function(F){F.horaires=F.horaires.filter(function(h){return !(h.de===de&&h.a===a)})})});
  else{
    var lab='Trader uniquement de '+de+' à '+a, sel=dscJours();
    C.B.regles=C.B.regles.filter(function(r){
      if((r.accounts||[]).length||String(r.label).trim()!==lab)return true;
      var j=(r.jours&&r.jours.length?r.jours:DSC_SEMAINE).filter(function(d){return sel.indexOf(d)<0});
      if(!j.length)return false;
      r.jours=j.length>=7?[]:j;return true;
    });
  }
  dscCfgSale();dscCfgRendre();
}
function dscCfgTrading(i){
  var C=DSC.cfg, x=C.tr&&C.tr.l[i]; if(!x)return;
  if(C.mode==='compte'){
    if(!C.sel.length){dscToast('Choisis d’abord un compte');return}
    C.sel.forEach(function(k){dscFichesJours(k).forEach(function(F){
      if(!F.horaires.some(function(h){return h.de===x.de&&h.a===x.a}))F.horaires.push({de:x.de,a:x.a});
    })});
    dscCfgSale();dscCfgRendre();
    dscToast('Session ajoutée aux comptes');
    return;
  }
  if(dscCfgNouvelle(x.lab,'Hors de cette session ('+x.de+' → '+x.a+', heure de Paris), je ne prends aucun trade.')){dscCfgRendre();dscToast('Règle ajoutée')}
}
/* La fiche d'un compte (data.risk.comptes) : ses fenêtres horaires et sa taille
   maximale, réglées depuis « Règles » (sessions, tes propres horaires, clip size).
   Les exceptions par jour d'autrefois (parJour) restent appliquées. */
function dscFiche(n){
  var B=DSC.cfg.B.comptes;
  var C=B[n]||(B[n]={horaires:[],clip:0,parJour:{}});
  if(!Array.isArray(C.horaires))C.horaires=[];
  if(!C.parJour||typeof C.parJour!=='object')C.parJour={};
  return C;
}
// À droite : la checklist du soir des jours choisis (plusieurs à la fois). Une règle qui ne
// vaut pas pour tous ces jours porte les siens en petit.
function dscCfgApercu(){
  var h=document.querySelector('#dsc-cfg [data-slot=ap]'), C=DSC.cfg; if(!h)return;
  var A=(getUserData()||{}).accounts||{}, J=dscJours();
  var garde=function(n){return !!A[n]&&(A[n].state||'active')==='active'};
  var par={}, cles=[];
  J.forEach(function(d){dscItemsDe(C.B.regles,C.B.comptes,d,garde).forEach(function(x){
    var o=par[x.key]; if(!o){o=par[x.key]={x:x,j:[]};cles.push(x.key)} o.j.push(d);
  })});
  var it=cles.map(function(k){return par[k]});
  var gen=it.filter(function(o){return !o.x.compte}), parC={}, ordre=[];
  it.forEach(function(o){var n=o.x.compte;if(n){if(!parC[n]){parC[n]=[];ordre.push(n)}parC[n].push(o)}});
  var actifs=dscComptesActifs(); ordre.sort(function(x,y){return actifs.indexOf(x)-actifs.indexOf(y)});
  var lettres=function(j){return DSC_J.filter(function(x){return j.indexOf(x[0])>=0}).map(function(x){return x[1]}).join(' ')};
  var groupe=function(titre,logo,l){
    return '<li class="dsc-ap-g"><div class="dsc-ap-gh">'+logo+'<b>'+titre+'</b><em>'+l.length+'</em></div>'
      +l.map(function(o){var x=o.x;return '<div class="dsc-ap-i"><i></i><span>'+esc(x.label)+(x.group==='Horaires'?' <small>'+esc(x.desc)+'</small>':'')
        +(o.j.length<J.length?' <u class="dsc-ap-jx">'+lettres(o.j)+'</u>':'')+'</span></div>'}).join('')+'</li>';
  };
  var un=J.length===1, jn=un?((DSC_J.find(function(x){return x[0]===J[0]})||[])[2]||'').toLowerCase():'';
  var sous=un?(it.length?dscPlur(it.length,'case')+' à cocher le '+jn:'Rien à cocher le '+jn)
    :(it.length?dscPlur(it.length,'règle')+' · '+dscJoursTxt(J):'Rien à cocher '+dscJoursTxt(J));
  var tous=J.length>=7, sem=J.length===5&&[1,2,3,4,5].every(function(d){return J.indexOf(d)>=0}), we=J.length===2&&J.indexOf(6)>=0&&J.indexOf(0)>=0;
  h.innerHTML='<header class="cpa-lot-h"><div><h3>Ta checklist du soir</h3><span>'+esc(sous)+'</span></div></header>'
    +'<div class="dsc-apj"><div class="dsc-r-j dsc-apj-j" role="group" aria-label="Jours de la semaine">'+DSC_J.map(function(x){var on=J.indexOf(x[0])>=0;
        return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" data-tip="'+x[2]+'" onclick="dscCfgJourSel('+x[0]+')">'+x[1]+'</button>'}).join('')+'</div>'
      +'<div class="dsc-apj-p">'+[['tous','Tous',tous],['semaine','Semaine',sem],['we','Week-end',we]].map(function(p){
        return '<button type="button" class="'+(p[2]?'on':'')+'" onclick="dscCfgJoursPreset(\''+p[0]+'\')">'+p[1]+'</button>'}).join('')+'</div>'
      +'<span class="dsc-apj-t dsc-sr">Ce que tu ajoutes vaut pour ces jours.</span></div>'
    +(it.length?'<ul class="cpa-li dsc-ap-l">'
      +(gen.length?groupe('Pour tous les comptes','<span class="dsc-ap-lg gen">'+dscIco('pile')+'</span>',gen):'')
      +ordre.map(function(n){return groupe(esc(dscNom(n))+(typeof dmopPil==='function'?dmopPil(A[n]):''),'<span class="dsc-ap-lg">'+(fLogo((A[n]||{}).propFirm||'','sm')||'')+'</span>',parC[n])}).join('')+'</ul>'
      :'<div class="cpa-lot-vide">'+dscIco('lune')+'<b>Rien à cocher '+(un?'ce jour-là':'ces jours-là')+'</b><span>Ajoute une règle à gauche : elle apparaît ici, dans la checklist du soir.</span></div>')
    +'<footer class="cpa-lot-p"><button type="button" class="cp-btn cp-or cpa-go" onclick="dscCfgEnregistrer()">'+dscIco('ok')+'Enregistrer mes règles</button></footer>';
}
function dscCfgJourSel(d){
  var C=DSC.cfg, J=dscJours().slice(), i=J.indexOf(d);
  if(i>=0){if(J.length===1){dscToast('Au moins un jour');return}J.splice(i,1)}else J.push(d);
  C.jours=DSC_SEMAINE.filter(function(x){return J.indexOf(x)>=0});
  dscCfgRendre();
}
function dscCfgJoursPreset(p){DSC.cfg.jours=p==='semaine'?[1,2,3,4,5]:p==='we'?[6,0]:DSC_SEMAINE.slice();dscCfgRendre()}
async function dscCfgEnregistrer(){
  var C=DSC.cfg; if(!C)return;
  var R=riskData();
  R.regles=C.B.regles.filter(function(r){return String(r.label||'').trim()});
  R.comptes=C.B.comptes;
  await riskSave();
  dscCfgFermer(true);
  if(typeof currentView!=='undefined'&&currentView==='risk')dscRendre();
  dscMajNav();
  dscToast('Règles enregistrées');
}
function dscToast(t){
  var e=document.getElementById('dsc-toast');
  if(!e){e=document.createElement('div');e.id='dsc-toast';e.setAttribute('role','status');document.body.appendChild(e)}
  e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');
  clearTimeout(DSC.tToast);DSC.tToast=setTimeout(function(){e.classList.remove('on')},1800);
}
