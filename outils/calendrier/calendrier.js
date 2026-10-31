/* ══════════════════════════════════════════════════════════════════
   CALENDRIER — refait autour du trading
   Chaque jour porte d'abord son P&L de trading (toutes les séances des
   comptes, filtrables : tous, challenges, financés, Live ou un compte),
   puis ce que la journée a laissé ailleurs : payouts et dépenses, comptes
   validés ou cramés, verdict de la Discipline, annonces macro (CPI, NFP,
   FOMC…), note du jour. Une colonne « Semaine » totalise chaque ligne.
   Vue Année : douze mois en mosaïque. Un clic sur un jour ouvre son panneau
   (séances par compte, argent, jalons, Discipline, note et étiquettes,
   ajouts rapides).
   Au style d'Apple (choix de l'utilisateur, 13 octobre 2026 : « ça fait pas Apple, je veux plus ce vert ») :
   une case = le remplissage gris d'Apple (un peu plus clair pour un jour tradé), le P&L seul en vert / rouge
   (plus de liseré, de lueur, de fond ni de chaleur vert / rouge) ; l'argent en pastilles grises au montant
   coloré, les annonces en pastilles grises au texte blanc ; aujourd'hui = son numéro dans un disque clair ;
   le pupitre en anneau d'Activité (apAnneau), pistes (apProg) et barres pleines ; aucun décor.
   Injecté par outils/comparateur/injecte.py ; renderCalendar (index.html) appelle kalRendre.
   ══════════════════════════════════════════════════════════════════ */
/* La mesure (demande de l'utilisateur, 15 octobre 2026 : « voir aussi la rentabilité d'argent réel, payouts et dépenses,
   comment évolue ma rentabilité au fil des jours… une autre vue, n'efface rien ») : « pl » = le P&L de trading (la vue
   d'avant, inchangée) ; « argent » = l'argent réel, payouts reçus − dépenses, jour par jour, et ta rentabilité depuis le
   début (la courbe passe zéro quand tes payouts ont remboursé tes dépenses). L'accueil garde le P&L. */
/* Les comptes démo (18 octobre 2026) : le calendrier lit un monde, celui du sélecteur « Réel · Démo » de la page
   (outils/demo/demo.js : jdMondeVue('kal')) — le mois de l'accueil suit celui du tableau de bord (jdMondeVue('accueil')).
   Sans compte démo, le sélecteur ne se montre pas et le calendrier est celui d'avant. En démo : le P&L des comptes démo, leurs
   jalons (validés, cramés), la Discipline, les annonces et les notes ; ni argent réel (la mesure « Argent réel » et la
   couche Argent se cachent), ni phase dans la portée (tous tes comptes démo, ou l'un d'eux : KAL.porteeD, à part). */
var KAL={vue:'mois',mesure:'pl',portee:'tout',porteeD:'tout',sel:null,relief:false,couches:{argent:true,jalons:true,risk:true,macro:true,notes:true}};
(function(){try{var s=JSON.parse(localStorage.getItem('jd-kal')||'{}');if(s.vue==='annee')KAL.vue='annee';if(s.mesure==='argent')KAL.mesure='argent';if(s.portee)KAL.portee=String(s.portee);if(s.porteeD)KAL.porteeD=String(s.porteeD);KAL.relief=!!s.relief;if(s.couches)Object.keys(KAL.couches).forEach(function(k){if(k in s.couches)KAL.couches[k]=!!s.couches[k]})}catch(_){}})();
function kalSauver(){try{localStorage.setItem('jd-kal',JSON.stringify({vue:KAL.vue,mesure:KAL.mesure,portee:KAL.portee,porteeD:KAL.porteeD,couches:KAL.couches,relief:KAL.relief}))}catch(_){}}
// Le monde lu : celui du calendrier (acc : celui du tableau de bord, pour le mois de l'accueil).
function kalMonde(acc){return typeof jdMondeVue==='function'?jdMondeVue(acc?'accueil':'kal'):'reel'}
function kalDemo(acc){return kalMonde(acc)==='demo'}
// La portée d'un monde : en démo, tous tes comptes démo ou l'un d'eux (pas de phase) ; un compte de l'autre monde revient à
// « tous ».
function kalPorteeDe(monde,A){
  var p=String((monde==='demo'?KAL.porteeD:KAL.portee)||'tout');
  if(p.indexOf('c:')===0){var a=A&&A[p.slice(2)];return a&&typeof jdMondeOk==='function'&&!jdMondeOk(a,monde)?'tout':p}
  return monde==='demo'?'tout':p;
}
// L'argent réel : jamais en démo (un compte démo n'en a pas).
function kalArg(){return KAL.mesure==='argent'&&!kalDemo()}
var KAL_TAGS=[['repos','Repos'],['news','Jour de news'],['revue','Revue'],['off','Absent']];
var KAL_ICO={
  g:'<path d="M15 6l-6 6 6 6"/>',d:'<path d="M9 6l6 6-6 6"/>',
  ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',
  usd:'<path d="M12 3.5v17M16.5 7.5c-.6-1.4-2.3-2.3-4.5-2.3-2.6 0-4.3 1.3-4.3 3.2 0 4.4 9 2.4 9 6.9 0 2-1.9 3.4-4.7 3.4-2.3 0-4.1-1-4.8-2.6"/>',
  note:'<path d="M5 4h14v12l-4 4H5z"/><path d="M15 20v-4h4M8.5 9h7M8.5 12.5h4"/>',
  bouclier:'<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',flamme:'<path d="M12 3c1 4 5 5.5 5 10a5 5 0 01-10 0c0-2.5 1.5-3.5 2-5 1 1.5 1.5 2 3 2-1-2-1-4 0-7z"/>',
  trophee:'<path d="M7 4h10v4a5 5 0 01-10 0z"/><path d="M7 6H4.5a2.5 2.5 0 002.8 3.6M17 6h2.5a2.5 2.5 0 01-2.8 3.6M10 14.5h4l.5 3.5h-5zM8 21h8"/>'
};
function kalIco(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(KAL_ICO[k]||'')+'</svg>'}
// Les symboles façon SF Symbols du socle (jdSF), sinon l'icône du module.
function kalSF(n,repli){return typeof jdSF==='function'&&typeof JD_SF==='object'&&JD_SF[n]?jdSF(n,'kal-sf'):kalIco(repli||'ok')}
// Le verdict de la Discipline : un petit symbole gris (plus de point vert ou rouge) — respectée ✓, partielle −, non respectée ×.
function kalRiskHTML(risk,tip){
  var n=risk==='ok'?'checkmark':risk==='ko'?'xmark':risk==='mid'?'minus':'';
  return '<i class="kal-risk '+risk+'"'+(tip?' data-tip="'+esc(tip)+'"':'')+'>'+(n?kalSF(n,risk==='ko'?'x':'ok'):'')+'</i>';
}
function kalRiskLib(risk){return risk==='ok'?'journée respectée':risk==='ko'?'non respectée':risk==='mid'?'partielle':'journée ouverte'}
// La piste d'Apple (apProg) : une capsule opaque, la part faite pleine.
function kalPg(p,t,cls){
  if(typeof apProg==='function')return apProg(p,{t:t,cls:cls});
  var v=Math.max(0,Math.min(1,+p||0));return '<span class="ap-pg ap-t-'+(t||'neu')+' '+(cls||'')+'" style="--p:'+(v*100).toFixed(2)+'%">'+(v>0?'<i></i>':'')+'</span>';
}
function kalM(v,court){
  var n=Number(v)||0,a=Math.abs(n),s=n<0?'−':n>0?'+':'';
  if(court&&a>=1000)return s+'$'+(a/1000).toLocaleString('en-US',{maximumFractionDigits:a>=10000?0:1})+'k';
  return s+'$'+a.toLocaleString('en-US',{maximumFractionDigits:a>=100?0:2});
}

/* La portée : quelles séances comptent (p : la portée du monde lu, kalPorteeDe ; sans elle, celle du réel). */
function kalDansPortee(cle,a,ph,p){
  p=p||KAL.portee;
  if(p==='tout')return true;
  if(p==='challenge')return ph==='challenge';
  if(p==='funded')return ph==='funded'&&!a.live;
  if(p==='live')return ph==='funded'&&!!a.live;
  if(p.indexOf('c:')===0)return p.slice(2)===cle;
  return true;
}
/* L'argent du registre qui compte selon la portée : tout ; un compte (la ligne le nomme, par son nom ou sa clé) ; en vue
   « Argent réel », aussi les challenges, les financés ou le Live (les lignes qui nomment un compte de cette phase). La vue
   P&L ne range pas l'argent par phase (comme avant) : null = aucune ligne. */
function kalArgentFiltre(data,arg,p){
  var A=data.accounts||{};p=p||KAL.portee;
  if(p==='tout')return function(){return true};
  var nomDe=function(c){return A[c]?String(typeof nomCompte==='function'?nomCompte(A[c]):c).trim().toLowerCase():''};
  var cpt=function(r){return String(r.account||'').trim().toLowerCase()};
  if(p.indexOf('c:')===0){var n=nomDe(p.slice(2)),k=p.slice(2).toLowerCase();return function(r){var x=cpt(r);return !!x&&(x===n||x===k)}}
  if(!arg)return null;
  var ph={};Object.keys(A).forEach(function(c){var ac=A[c];if(!ac)return;var v=ac.phase==='funded'?(ac.live?'live':'funded'):'challenge';ph[c.toLowerCase()]=v;ph[nomDe(c)]=v});
  return function(r){var x=cpt(r);return !!x&&ph[x]===p};
}
/* L'argent réel d'avant une date (même portée) : ce qui a été reçu, dépensé, et le net — le point de départ de la courbe. */
function kalArgentAvant(de){
  var data=ensureAccountingShape(getUserData()||{}),f=kalArgentFiltre(data,true,kalPorteeDe('reel',data.accounts||{})),o={pay:0,dep:0,net:0};if(!f)return o;
  (data.accounting.payouts||[]).forEach(function(r){var iso=String(r.date||'').slice(0,10);if(iso&&iso<de&&f(r))o.pay+=Number(r.amount)||0});
  (data.accounting.expenses||[]).forEach(function(r){var iso=String(r.date||'').slice(0,10);if(iso&&iso<de&&f(r))o.dep+=Number(r.price)||0});
  o.net=o.pay-o.dep;return o;
}
/* Tout ce que porte chaque jour d'une période (arg : la vue « Argent réel », l'argent se range aussi par phase ; monde : le
   monde lu, le réel par défaut — en démo, ni argent ni compte réel). */
function kalJours(de,a,arg,monde){
  monde=monde==='demo'?'demo':'reel';
  var data=ensureRiskShape(ensureAccountingShape(getUserData()||{})), A=data.accounts||{}, J={};
  var jr=function(iso){return J[iso]||(J[iso]={iso:iso,pl:0,n:0,trades:0,gagnants:0,comptes:[],pay:0,payL:[],dep:0,depL:[],val:[],cra:[],po:[]})};
  var dans=function(iso){return iso&&iso>=de&&iso<=a};
  var nomDe=function(cle){return A[cle]?(typeof nomCompte==='function'?nomCompte(A[cle]):cle):cle};
  var P=kalPorteeDe(monde,A), compteSeul=P.indexOf('c:')===0?P.slice(2):'';
  Object.keys(A).forEach(function(cle){
    var ac=A[cle];if(!ac)return;
    if(typeof jdMondeOk==='function'&&!jdMondeOk(ac,monde))return;
    ['challenge','funded'].forEach(function(ph){
      var pd=ac[ph];if(!pd||!Array.isArray(pd.days)||!kalDansPortee(cle,ac,ph,P))return;
      var tr=(pd.tv&&Array.isArray(pd.tv.trades))?pd.tv.trades:[];
      // Les frais de chaque trade : ceux du barème de sa prop firm (le comparateur), comme dans le carnet.
      var tx=tr.length&&typeof tvTauxFn==='function'?tvTauxFn(pd,ac):(pd.tv&&pd.tv.frais);
      pd.days.forEach(function(j,i){
        if(j&&j.sw&&typeof j.sw==='object')return;   // une séance swing : le calendrier du swing la montre en positions
        var iso=String(j.date||'').slice(0,10);if(!dans(iso))return;
        var pl=parseFloat(j.pl)||0, t=tr.filter(function(x){return x.date===iso});
        var g=t.filter(function(x){var v=typeof tvNet==='function'?tvNet(x,tx):(Number(x.net)||0);return v>0}).length;
        if(!pl&&!t.length&&!j.status&&!j.notes)return;
        var o=jr(iso);o.pl+=pl;o.n++;o.trades+=t.length;o.gagnants+=g;
        o.comptes.push({cle:cle,nom:nomDe(cle),firme:ac.propFirm||'',ph:ph,live:!!ac.live,pl:pl,trades:t.length,gagnants:g,seance:i+1,note:j.notes||'',note10:j.score||0,statut:j.status||''});
      });
    });
    // Jalons du compte
    if(compteSeul&&compteSeul!==cle)return;
    var p=String(ac.passedAt||'').slice(0,10), c=String(ac.blownAt||'').slice(0,10), o2=String(ac.payoutAt||'').slice(0,10);
    var ok=typeof milestoneOK==='function'?milestoneOK:function(){return true};
    if(dans(p)&&ok(ac.passedAt)&&(P==='tout'||P==='challenge'||compteSeul))jr(p).val.push({cle:cle,nom:nomDe(cle)});
    if(dans(c)&&ok(ac.blownAt))jr(c).cra.push({cle:cle,nom:nomDe(cle)});
  });
  // L'argent du registre (tous comptes, ou celui choisi ; en vue « Argent réel », aussi par phase) ; en démo, aucun.
  // Jamais d'identifiant interne : une ligne qui nomme un compte par sa clé prend son nom lisible.
  var qui=function(r){var c=String(r.account||'').trim();return c?(A[c]?nomDe(c):c):(r.propfirm||'—')};
  var garde=monde==='demo'?null:kalArgentFiltre(data,!!arg,P);
  if(garde){
    (data.accounting.payouts||[]).forEach(function(r){var iso=String(r.date||'').slice(0,10);if(!dans(iso)||!garde(r))return;var o=jr(iso),v=Number(r.amount)||0;o.pay+=v;o.payL.push({q:qui(r),f:r.propfirm||'',v:v})});
    (data.accounting.expenses||[]).forEach(function(r){var iso=String(r.date||'').slice(0,10);if(!dans(iso)||!garde(r))return;var o=jr(iso),v=Number(r.price)||0;o.dep+=v;o.depL.push({q:qui(r),f:r.propfirm||'',v:v,c:r.comment||''})});
  }
  return {J:J,data:data};
}
function kalRisk(data,iso){
  var rec=data.risk&&data.risk.days&&data.risk.days[iso];if(!rec)return '';
  if(rec.verdict)return rec.verdict;
  try{var sc=riskScore(iso);return sc.total&&sc.done===sc.total?'ok':'none'}catch(_){return 'none'}
}
function kalNote(data,iso){return (data.calNotes&&data.calNotes[iso])||null}
function kalMacro(iso){try{return typeof macroDe==='function'?(macroDe(iso)||[]):[]}catch(_){return []}}

/* ─── La page ─── */
function kalRendre(){
  var host=document.getElementById('kal');
  if(!host){
    var v=document.getElementById('view-calendar');if(!v)return;
    v.innerHTML='<div class="container"><div class="kal" id="kal" data-casse="non"></div></div>';
    host=document.getElementById('kal');
  }
  var k=calKey(), data=getUserData()||{}, monde=kalMonde(), dmo=monde==='demo';
  var tete='<header class="kal-tete"><div><div class="kal-sur">Trading</div><h1>Calendrier</h1>'
    +'<p>'+(kalArg()?(KAL.vue==='annee'?'L\'année '+k.slice(0,4)+' en argent réel, jour par jour':'Ton argent réel jour par jour : les payouts reçus, les dépenses, et ta rentabilité au fil des jours')
      :dmo?(KAL.vue==='annee'?'L\'année '+k.slice(0,4)+' de tes comptes démo, jour par jour':'Ton P&L de trading en démo jour par jour, et tout ce que la journée a laissé')
      :KAL.vue==='annee'?'L\'année '+k.slice(0,4)+' jour par jour':'Ton P&L de trading jour par jour, et tout ce que la journée a laissé')+'</p></div>'
    +'<div class="kal-nav">'
      +'<button type="button" class="kal-rond" onclick="kalDecaler(-1)" aria-label="Précédent" data-tip="'+(KAL.vue==='annee'?'Année précédente':'Mois précédent')+'">'+kalIco('g')+'</button>'
      +'<b class="kal-per">'+esc(KAL.vue==='annee'?k.slice(0,4):monthLabel(k))+'</b>'
      +'<button type="button" class="kal-rond" onclick="kalDecaler(1)" aria-label="Suivant" data-tip="'+(KAL.vue==='annee'?'Année suivante':'Mois suivant')+'">'+kalIco('d')+'</button>'
      +'<button type="button" class="kal-auj'+(k===todayISO().slice(0,7)?' on':'')+'" onclick="resetCal()">Aujourd\'hui</button>'
      +(KAL.vue==='mois'?'<button type="button" class="kal-auj kal-relief-b'+(KAL.relief?' on':'')+'" aria-pressed="'+KAL.relief+'" onclick="kalRelief()" data-tip="Le mois en relief : chaque jour monte en tour selon son '+(kalArg()?'argent réel':'P&L')+'">Relief 3D</button>':'')
      +'<div class="kal-seg" role="group" aria-label="Vue"><button type="button" class="'+(KAL.vue==='mois'?'on':'')+'" onclick="kalVue(\'mois\')">Mois</button><button type="button" class="'+(KAL.vue==='annee'?'on':'')+'" onclick="kalVue(\'annee\')">Année</button></div>'
    +'</div></header>';
  // Portée et couches
  var A=data.accounts||{};
  var cles=Object.keys(A).filter(function(c){var a=A[c];return a&&['challenge','funded'].some(function(ph){return a[ph]&&Array.isArray(a[ph].days)&&a[ph].days.some(function(j){return j.date})})})
    .sort(function(x,y){return String(nomCompte(A[x])).localeCompare(String(nomCompte(A[y])))});
  // En démo : tous tes comptes démo ou l'un d'eux (pas de phase), ni la mesure « Argent réel » ni la couche Argent.
  var portees=dmo?[['tout','Tous les comptes démo']]:[['tout','Tous les comptes'],['challenge','Challenges'],['funded','Financés'],['live','Live']];
  var Po=kalPorteeDe(monde,A), seul=Po.indexOf('c:')===0?A[Po.slice(2)]:null;
  var choixCompte='<button type="button" class="kal-cpt-b'+(seul?' on':'')+'" onclick="kalCompteMenu(event)" aria-haspopup="listbox">'
    +(seul?(fLogo(seul.propFirm,'sm')||'')+'<span>'+esc(nomCompte(seul))+'</span>':'<span>Un compte</span>')
    +'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>';
  var couches=[['argent','Argent','usd'],['jalons','Jalons','trophee'],['risk','Discipline','bouclier'],['macro','Annonces','flamme'],['notes','Notes','note']].filter(function(c){return !(dmo&&c[0]==='argent')});
  // Ce que mesure le calendrier : le P&L de trading (la vue d'avant) ou l'argent réel (payouts − dépenses).
  var mes=[['pl','P&L de trading'],['argent','Argent réel']];
  // Le sélecteur « Réel · Démo » (seulement pour qui a un compte démo), devant la mesure.
  var seg=typeof jdMondeSegHTML==='function'?jdMondeSegHTML('kal',{cls:'kal-monde'}):'';
  var barre='<div class="kal-barre"><div class="kal-bg">'+seg+(dmo?'':'<div class="kal-seg kal-mes" role="radiogroup" aria-label="Ce que montre le calendrier" onkeydown="kalMesureClavier(event)">'+mes.map(function(m){var on=KAL.mesure===m[0];
      return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" onclick="kalMesure(\''+m[0]+'\')" data-tip="'+(m[0]==='pl'?'Le P&L de tes séances, jour par jour':'Les payouts reçus moins les dépenses, jour par jour, et ta rentabilité depuis le début')+'">'+m[1]+'</button>'}).join('')+'</div>')
    +'<div class="kal-portee">'+portees.map(function(p){
      return '<button type="button" class="'+(Po===p[0]?'on':'')+'" onclick="kalPortee(\''+p[0]+'\')">'+p[1]+'</button>'}).join('')+choixCompte+'</div></div>'
    +'<div class="kal-couches" role="group" aria-label="Ce que montrent les cases">'+couches.map(function(c){
      return '<button type="button" class="'+(KAL.couches[c[0]]?'on':'')+'" aria-pressed="'+!!KAL.couches[c[0]]+'" onclick="kalCouche(\''+c[0]+'\')">'+kalIco(c[2])+c[1]+'</button>'}).join('')+'</div></div>';
  var cle=KAL.vue+k, anime=!!window.kalEntree||KAL._cle!==cle, dir=window.kalDir||0;
  window.kalEntree=0;KAL._cle=cle;setTimeout(function(){window.kalDir=0},0);
  host.innerHTML=tete+barre+(KAL.vue==='annee'?kalAnneeHTML(k.slice(0,4)):kalMoisHTML(k));
  kalAnimer(host,anime,dir);
  if(KAL.sel)kalPanneau(KAL.sel,true);
}
/* Les animations : la vague des cases, les jauges qui montent, la courbe qui se dessine, les chiffres
   qui comptent ; la grille glisse dans le sens du mois choisi. Rien en mouvement réduit. */
function kalCalme(){return document.documentElement.classList.contains('v2-calme')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function kalAnimer(host,anime,dir){
  kalLier(host);
  host.classList.remove('kal-anim','kal-glisse-g','kal-glisse-d');
  if(!anime||kalCalme())return;
  void host.offsetWidth;
  host.classList.add('kal-anim');if(dir)host.classList.add(dir>0?'kal-glisse-d':'kal-glisse-g');
  clearTimeout(host._kalT);host._kalT=setTimeout(function(){host.classList.remove('kal-anim','kal-glisse-g','kal-glisse-d')},2400);
  host.querySelectorAll('.kal-nb[data-v]').forEach(function(el){
    var v=Number(el.getAttribute('data-v'))||0, fin=el.textContent, t0=0, d=950, c=el.hasAttribute('data-c');if(!v)return;
    var pas=function(t){if(!t0)t0=t;var q=Math.min(1,(t-t0)/d), e=1-Math.pow(1-q,4);el.textContent=q<1?kalM(v*e,c):fin;if(q<1&&el.isConnected)requestAnimationFrame(pas)};
    el.textContent=kalM(0,c);requestAnimationFrame(pas);
  });
}
/* Les barres du mois : une barre pleine par jour autour d'une ligne de zéro en filet plein — un gain monte en vert, une
   perte descend en rouge, un jour tradé à zéro est un petit trait orange, un jour sans séance n'a pas de barre.
   M = la mesure ({v : la valeur d'un jour, t : le jour compte-t-il}) ; sans elle, le P&L de trading. */
var KAL_PL={v:function(o){return o.pl},t:function(o){return !!o&&o.n>0}};
var KAL_AR={v:function(o){return o.pay-o.dep},t:function(o){return !!o&&!!(o.pay||o.dep)}};
function kalCodeHTML(k,J,M){
  M=M||KAL_PL;
  var y=+k.slice(0,4), m=+k.slice(5,7), nb=new Date(y,m,0).getDate(), mx=1, h='';
  for(var d=1;d<=nb;d++){var o=J[k+'-'+String(d).padStart(2,'0')];if(M.t(o))mx=Math.max(mx,Math.abs(M.v(o)))}
  for(d=1;d<=nb;d++){var iso=k+'-'+String(d).padStart(2,'0'), o2=J[iso], t=M.t(o2), v=t?M.v(o2):0;
    h+='<i class="'+(t?(v>0?'p':v<0?'n':'z'):'')+'" data-iso="'+iso+'" style="--h:'+(t?Math.max(6,Math.abs(v)/mx*100):0).toFixed(0)+'%;--d:'+d+'"></i>'}
  return '<div class="kal-code" aria-hidden="true">'+h+'</div>';
}
/* Les liens : survoler la courbe montre le jour (viseur, point, bulle) et allume sa case et sa barre ;
   survoler une case allume sa barre (plus d'inclinaison ni de halo : aucun décor). */
function kalLier(host){
  var allume=function(iso,on){if(!iso)return;host.querySelectorAll('[data-iso="'+iso+'"]').forEach(function(e){e.classList.toggle('lie',on)})};
  var cour=null;
  var poser=function(iso){if(cour===iso)return;allume(cour,false);cour=iso;allume(iso,true)};
  var c=host.querySelector('.kal-v-c:not(.vide)');
  if(c){var pts=[].slice.call(c.querySelectorAll('.kal-v-pt')), x=c.querySelector('.kal-v-x'), tip=c.querySelector('.kal-v-tip');
    c.onpointermove=function(e){var q=c.getBoundingClientRect(), r=(e.clientX-q.left)/q.width*100, b=null, bd=1e9;
      pts.forEach(function(p){var dd=Math.abs(parseFloat(p.style.left)-r);if(dd<bd){bd=dd;b=p}});if(!b)return;
      var iso=b.getAttribute('data-iso'), pl=+b.getAttribute('data-pl'), cum=+b.getAttribute('data-cum'), dt=new Date(iso+'T00:00:00');
      c.classList.add('vise');x.style.left=b.style.left;tip.style.left=b.style.left;tip.style.top=b.style.top;
      tip.innerHTML='<small>'+dt.getDate()+' '+esc(monthLabel(iso.slice(0,7)).split(' ')[0].toLowerCase())+'</small><b class="'+(pl>=0?'v':'r')+'">'+kalM(pl)+'</b><em>'+esc(c.getAttribute('data-cum-lib')||'cumul')+' '+kalM(cum)+'</em>';
      tip.classList.toggle('g',parseFloat(b.style.left)>70);poser(iso)};
    c.onpointerleave=function(){c.classList.remove('vise');poser(null)};
    c.onclick=function(){if(cour&&typeof kalPanneau==='function'&&host.id==='kal')kalPanneau(cour)};
  }
  host.querySelectorAll('.kal-code i[data-iso]').forEach(function(b){b.onpointerenter=function(){poser(b.getAttribute('data-iso'))};b.onpointerleave=function(){poser(null)}});
  var g=host.querySelector('.kal-grille');if(!g)return;
  g.onpointerover=function(e){var j=e.target.closest&&e.target.closest('.kal-j');poser(j?j.getAttribute('data-iso'):null)};
  g.onpointerleave=function(){poser(null)};
}
/* La courbe du mois : le P&L cumulé jour après jour, en trait plein vert (ou rouge), sans aire ; la ligne de zéro en
   filet plein. Les jours tradés gardent un repère invisible (le viseur les lit) : le point du jour ne paraît qu'au survol.
   En argent réel (M = KAL_AR, depart = le net d'avant le mois) : ta rentabilité depuis le début, jour après jour — la
   ligne de zéro, c'est le point où tes payouts ont remboursé tes dépenses. */
function kalCourbeHTML(k,J,M,depart){
  M=M||KAL_PL;depart=Number(depart)||0;var arg=M===KAL_AR;
  var y=+k.slice(0,4), m=+k.slice(5,7), nb=new Date(y,m,0).getDate(), auj=todayISO();
  var fin=k<auj.slice(0,7)?nb:k===auj.slice(0,7)?+auj.slice(8,10):0, P=[], cum=depart, der=0;
  for(var d=1;d<=nb;d++){var iso=k+'-'+String(d).padStart(2,'0'),o=J[iso],t=M.t(o);if(t){cum+=M.v(o);der=d}P.push({d:d,v:cum,t:t})}
  var n=Math.max(fin,der);
  // Rien ce mois-ci : la phrase sur la ligne du zéro (en argent réel, la rentabilité d'avant reste tracée, à plat).
  if(!der&&!(arg&&depart&&n))return '<div class="kal-v-c vide"><svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="60" x2="600" y2="60" class="z"/></svg><span>'+(arg?'Aucun payout ni dépense ce mois-ci':'Pas encore de séance ce mois-ci')+'</span></div>';
  P=P.slice(0,n);
  var vs=P.map(function(p){return p.v}).concat([depart]), lo=Math.min.apply(null,vs), hi=Math.max.apply(null,vs), zero=true;
  // En argent réel, la rentabilité peut être loin de zéro : la courbe se cadre alors sur ses propres valeurs (sinon elle
  // paraîtrait plate) et la ligne de zéro n'est tracée que si elle est proche.
  if(arg){var s0=Math.max(hi-lo,Math.abs(hi)*.04,50);zero=0>=lo-.6*s0&&0<=hi+.6*s0;if(!zero){lo-=.12*s0;hi+=.12*s0}}
  if(zero){lo=Math.min(0,lo);hi=Math.max(0,hi)}
  var sp=(hi-lo)||1;
  var X=function(d){return (d-1)/Math.max(1,nb-1)*592+4}, Y=function(v){return 10+(hi-v)/sp*100};
  var lig=P.map(function(p,i){return (i?'L':'M')+X(p.d).toFixed(1)+' '+Y(p.v).toFixed(1)}).join(' ');
  var y0=Y(0).toFixed(1), pos=cum>=0, L=P[P.length-1];
  return '<div class="kal-v-c"'+(arg?' data-cum-lib="depuis le début"':'')+'><svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true">'
    +(zero?'<line x1="0" y1="'+y0+'" x2="600" y2="'+y0+'" class="z"/>':'')
    +'<path d="'+lig+'" class="ligne '+(pos?'pos':'neg')+'" pathLength="1" vector-effect="non-scaling-stroke"/></svg>'
    +'<i class="kal-v-x" aria-hidden="true"></i><span class="kal-v-tip" aria-hidden="true"></span>'
    +P.filter(function(p){return p.t}).map(function(p,i){var iso=k+'-'+String(p.d).padStart(2,'0');return '<i class="kal-v-pt'+(p===L||p.d===der?' fin':'')+' '+(pos?'pos':'neg')+'" data-iso="'+iso+'" data-cum="'+p.v+'" data-pl="'+(J[iso]?M.v(J[iso]):0)+'" style="left:'+(X(p.d)/6).toFixed(2)+'%;top:'+(Y(p.v)/1.2).toFixed(2)+'%;--k:'+i+'"></i>'}).join('')
    +'</div>';
}

/* Le pupitre de l'argent réel : le net du mois (payouts reçus − dépenses), la courbe de ta rentabilité depuis le début
   (zéro = tes payouts ont remboursé tes dépenses) et les barres des jours ; puis ta rentabilité, les payouts du mois, les
   dépenses du mois, le meilleur et le pire jour. Le vert ne dit qu'un gain, le rouge une perte. */
function kalArgentHeroHTML(k,J,ouvre){
  var jm=Object.keys(J).filter(function(i){return i.slice(0,7)===k&&KAL_AR.t(J[i])}).sort().map(function(i){return J[i]});
  var pay=0,dep=0,nP=0,nD=0;jm.forEach(function(o){pay+=o.pay;dep+=o.dep;nP+=o.payL.filter(function(x){return x.v}).length;nD+=o.depL.filter(function(x){return x.v}).length});
  var net=pay-dep, av=kalArgentAvant(k+'-01'), tp=av.pay+pay, td=av.dep+dep, tn=tp-td;
  var vv=function(o){return o.pay-o.dep};
  var best=jm.reduce(function(b,o){return !b||vv(o)>vv(b)?o:b},null), pire=jm.reduce(function(b,o){return !b||vv(o)<vv(b)?o:b},null);
  var mxj=Math.max(1,best?Math.abs(vv(best)):0,pire?Math.abs(vv(pire)):0);
  var cB=best&&vv(best)>0?'v':best&&vv(best)<0?'r':'z', cP=pire&&vv(pire)<0?'r':pire&&vv(pire)>0?'v':'z', T={v:'pos',r:'neg',z:'neu'};
  var ton=net>0?'pos':net<0?'neg':jm.length?'eq':'vide', tonT=tn>0?'v':tn<0?'r':tp||td?'eq':'';
  var fin=k+'-'+String(new Date(+k.slice(0,4),+k.slice(5,7),0).getDate()).padStart(2,'0'), jusqu=fin<todayISO()?'fin '+esc(monthLabel(k).split(' ')[0].toLowerCase()):'aujourd’hui';
  var bp=function(o,c){return '<button type="button" class="'+c+'" '+(o?'onclick="'+ouvre+'(\''+o.iso+'\')"':'disabled')+'><b>'+(o?kalM(vv(o)):'—')+'</b><small>'+(o?'le '+new Date(o.iso+'T00:00:00').getDate():'')+'</small>'+kalPg(o?Math.abs(vv(o))/mxj:0,T[c],'kal-bp-pg')+'</button>'};
  return '<section class="kal-kpis kal-hero kal-salle kal-arg '+ton+'" style="--kn:4">'
    +'<div data-carre class="kal-k vedette '+ton+'">'
      +'<span class="kal-s-mot" aria-hidden="true">'+esc(monthLabel(k).split(' ')[0])+'</span>'
      +'<div class="kal-v-t"><span>Argent réel · '+esc(monthLabel(k))+'</span><b class="kal-nb" data-v="'+net+'">'+kalM(net)+'</b>'
        +'<em>'+(jm.length?kalM(pay).replace('+','')+' reçus · '+kalM(dep).replace('+','')+' dépensés':'Aucun payout ni dépense ce mois-ci')+'</em></div>'
      +'<div class="kal-v-z">'+kalCourbeHTML(k,J,KAL_AR,av.net)+(jm.length?kalCodeHTML(k,J,KAL_AR):'')+'</div>'
    +'</div>'
    // ta rentabilité depuis le début : le net de tout ton argent réel jusqu'à la fin du mois (ou aujourd'hui), et ce que
    // rapporte 1 $ dépensé — la piste se remplit de la part de tes dépenses que tes payouts ont remboursée
    +'<div data-carre class="kal-k kal-i-rt"><span>Ta rentabilité</span><b class="kal-nb '+tonT+'" data-v="'+tn+'">'+kalM(tn)+'</b>'
      +kalPg(td?Math.min(1,tp/td):tp?1:0,tn>=0&&(tp||td)?'pos':'neu','kal-rt-pg')
      +'<em>'+(td?'pour 1 $ dépensé : '+kalM(tp/td).replace('+','')+' reçus':tp?'aucune dépense':'rien encore')+' · depuis le début, jusqu’à '+jusqu+'</em></div>'
    +'<div data-carre class="kal-k kal-i-pa"><span>Payouts reçus</span><b class="kal-nb '+(pay?'v':'')+'" data-v="'+pay+'">'+kalM(pay).replace('+','')+'</b><em>'+(nP?cpPlur(nP,'payout')+' ce mois-ci':'aucun ce mois-ci')+'</em></div>'
    +'<div data-carre class="kal-k kal-i-de"><span>Dépenses</span><b class="kal-nb '+(dep?'r':'')+'" data-v="'+(-dep)+'">'+kalM(-dep)+'</b><em>'+(nD?cpPlur(nD,'dépense')+' ce mois-ci':'aucune ce mois-ci')+'</em></div>'
    +'<div data-carre class="kal-k kal-i-bp"><span>Meilleur · pire jour</span><div class="kal-bp">'+bp(best,cB)+bp(pire,cP)+'</div></div>'
    +'</section>';
}
function kalMoisHTML(k,opt){
  opt=opt||{};var mini=!!opt.mini, acc=!!opt.accueil, relief=KAL.relief&&!mini&&!acc, ouvre=mini||acc?'kalDepuisAccueil':'kalPanneau';
  // Le monde lu : celui du calendrier, ou celui du tableau de bord pour le mois de l'accueil ; en démo, pas d'argent (ni
  // la mesure « Argent réel », ni la couche Argent).
  var monde=kalMonde(mini||acc), dmo=monde==='demo', cArg=KAL.couches.argent&&!dmo;
  // La mesure : l'argent réel seulement sur la page Calendrier (l'accueil garde le P&L de trading).
  var arg=kalArg()&&!mini&&!acc&&!dmo, M=arg?KAL_AR:KAL_PL, vJ=M.v, tJ=M.t;
  var y=+k.slice(0,4), m=+k.slice(5,7);
  var first=new Date(y,m-1,1), last=new Date(y,m,0);
  var start=new Date(first);start.setDate(start.getDate()-((first.getDay()+6)%7));
  var fin=new Date(last);fin.setDate(fin.getDate()+(6-((last.getDay()+6)%7)));
  var R=kalJours(isoDay(start),isoDay(fin),arg,monde), J=R.J, data=R.data;
  var dansMois=function(iso){return iso.slice(0,7)===k};
  // Statistiques du mois
  var jm=Object.keys(J).filter(dansMois).map(function(i){return J[i]});
  var trad=jm.filter(function(o){return o.n>0}).sort(function(a,b){return a.iso.localeCompare(b.iso)});
  var pl=trad.reduce(function(s,o){return s+o.pl},0), verts=trad.filter(function(o){return o.pl>0}).length, rouges=trad.filter(function(o){return o.pl<0}).length, nuls=trad.length-verts-rouges;
  var best=trad.reduce(function(b,o){return !b||o.pl>b.pl?o:b},null), pire=trad.reduce(function(b,o){return !b||o.pl<b.pl?o:b},null);
  var serie=0,bestSerie=0,cur=0;trad.forEach(function(o){if(o.pl>0){cur++;bestSerie=Math.max(bestSerie,cur)}else cur=0});serie=cur;
  var pay=jm.reduce(function(s,o){return s+o.pay},0), dep=jm.reduce(function(s,o){return s+o.dep},0);
  var nVal=jm.reduce(function(s,o){return s+o.val.length},0), nCra=jm.reduce(function(s,o){return s+o.cra.length},0);
  var trades=trad.reduce(function(s,o){return s+o.trades},0), gagn=trad.reduce(function(s,o){return s+o.gagnants},0);
  var pv=trad.length?Math.round(verts/trad.length*100):0;
  // Les jours gagnants : l'anneau d'Activité partagé d'Apple (verts, à zéro, rouges) ; un mois sans séance garde sa piste seule.
  var anneau=typeof apAnneau==='function'?apAnneau(trad.length?[{v:verts,t:'pos'},{v:nuls,t:'ora'},{v:rouges,t:'neg'}]:0,{ep:16,cls:'kal-an',anim:false}):'';
  if(mini){
    var kpisM='<div class="kal-mk"><span class="'+(pl>0?'v':pl<0?'r':'')+'"><small>P&L du mois</small><b>'+kalM(pl)+'</b></span>'
      +'<span><small>Jours verts</small><b>'+(trad.length?pv+' %':'—')+'</b></span>'
      +'<span><small>Meilleur jour</small><b class="'+(best&&best.pl>0?'v':best&&best.pl<0?'r':'')+'">'+(best?kalM(best.pl,true):'—')+'</b></span>'
      +'<span><small>Pire jour</small><b class="'+(pire&&pire.pl<0?'r':'')+'">'+(pire?kalM(pire.pl,true):'—')+'</b></span></div>';
  }
  var mxj=Math.max(1,best?Math.abs(best.pl):0,pire?Math.abs(pire.pl):0);
  // La série : les dix dernières séances en petites barres pleines (gagnante en vert, perdante en rouge, à zéro en orange).
  var pips=trad.slice(-10).map(function(o){return '<i class="'+(o.pl>0?'p':o.pl<0?'n':'z')+'"></i>'}).join('');
  // À zéro : l'équilibre (orange) si le mois a été tradé, sinon un mois qui n'a pas commencé (neutre).
  var tonM=pl>0?'pos':pl<0?'neg':trad.length?'eq':'vide';
  var cB=best&&best.pl<0?'r':best&&best.pl>0?'v':'z', cP=pire&&pire.pl<0?'r':'z', T={v:'pos',r:'neg',z:'neu'};
  var kn=3+(cArg?1:0)+(KAL.couches.jalons?1:0);
  var kpis=mini?kpisM:'<section class="kal-kpis kal-hero kal-salle '+tonM+'" style="--kn:'+kn+'">'
    +'<div data-carre class="kal-k vedette '+tonM+'">'
      // le mot géant : le seul de la page, dans le pupitre du haut ; pas sur l'accueil (son pupitre du haut est le bandeau « Bonjour »)
      +(acc?'':'<span class="kal-s-mot" aria-hidden="true">'+esc(monthLabel(k).split(' ')[0])+'</span>')
      +'<div class="kal-v-t"><span>P&L de trading · '+esc(monthLabel(k))+(dmo?kalDemoPil():'')+'</span><b class="kal-nb" data-v="'+pl+'">'+kalM(pl)+'</b>'
        +'<em>'+(trad.length?cpPlur(trad.length,'jour tradé','jours tradés')+' · moy. '+kalM(pl/trad.length)+' par jour':'Aucune séance ce mois-ci')+'</em></div>'
      // un mois sans séance : la phrase sur la ligne du zéro, sans code-barres vide
      +'<div class="kal-v-z">'+kalCourbeHTML(k,J)+(trad.length?kalCodeHTML(k,J):'')+'</div>'
    +'</div>'
    +'<div data-carre class="kal-k kal-i-an"><span>Jours gagnants</span><div class="kal-k-a">'+anneau+'<b>'+(trad.length?pv+'<small>%</small>':'—')+'</b></div><em><i class="'+(verts?'v':'')+'">'+verts+' verts</i> · <i class="'+(rouges?'r':'')+'">'+rouges+' rouges</i>'+(trades?' · '+Math.round(gagn/trades*100)+' % des trades':'')+'</em></div>'
    +'<div data-carre class="kal-k kal-i-bp"><span>Meilleur · pire jour</span>'
      +'<div class="kal-bp"><button type="button" class="'+cB+'" '+(best?'onclick="'+ouvre+'(\''+best.iso+'\')"':'disabled')+'><b>'+(best?kalM(best.pl):'—')+'</b><small>'+(best?'le '+new Date(best.iso+'T00:00:00').getDate():'')+'</small>'+kalPg(best?Math.abs(best.pl)/mxj:0,T[cB],'kal-bp-pg')+'</button>'
      +'<button type="button" class="'+cP+'" '+(pire?'onclick="'+ouvre+'(\''+pire.iso+'\')"':'disabled')+'><b>'+(pire?kalM(pire.pl):'—')+'</b><small>'+(pire?'le '+new Date(pire.iso+'T00:00:00').getDate():'')+'</small>'+kalPg(pire?Math.abs(pire.pl)/mxj:0,T[cP],'kal-bp-pg')+'</button></div></div>'
    +'<div data-carre class="kal-k serie"><span>Série verte</span><b>'+kalIco('flamme')+serie+'<small>'+(serie>1?'jours':'jour')+'</small></b><span class="kal-pips" aria-hidden="true">'+pips+'</span><em>record du mois : '+bestSerie+' jour'+(bestSerie>1?'s':'')+'</em></div>'
    // l'argent réel : une piste pleine, reçu en vert et dépensé en rouge à proportion
    +(cArg?'<div data-carre class="kal-k kal-i-ar"><span>Argent réel</span><b class="kal-nb '+(pay-dep>0?'v':pay-dep<0?'r':pay||dep?'eq':'')+'" data-v="'+(pay-dep)+'">'+kalM(pay-dep)+'</b>'
      +'<span class="kal-ar" aria-hidden="true">'+(pay?'<i class="p" style="flex-grow:'+pay+'"></i>':'')+(dep?'<i class="d" style="flex-grow:'+dep+'"></i>':'')+'</span><em>'+kalM(pay).replace('+','')+' reçus · '+kalM(dep).replace('+','')+' dépensés</em></div>':'')
    +(KAL.couches.jalons?'<div data-carre class="kal-k kal-i-jl"><span>Jalons</span><b class="jal"><i class="'+(nVal?'v':'')+'">'+kalSF('checkmark','ok')+nVal+'</i><i class="'+(nCra?'r':'')+'">'+kalSF('xmark','x')+nCra+'</i></b><em>validés · cramés</em></div>':'')
    +'</section>';
  if(arg)kpis=kalArgentHeroHTML(k,J,ouvre);
  // La grille
  var mx=Math.max(1,...Object.keys(J).filter(function(i){return tJ(J[i])}).map(function(i){return Math.abs(vJ(J[i]))}));
  // En argent réel, une case dit ce qui a bougé ce jour-là : « payout · 2 dépenses ».
  var sousA=function(o){var a=[];if(o.pay)a.push(o.payL.length>1?o.payL.length+' payouts':'payout');if(o.dep)a.push(o.depL.length>1?o.depL.length+' dépenses':'dépense');return a.join(' · ')};
  var auj=todayISO(), h='<div class="kal-tete-g"><span>Lun</span><span>Mar</span><span>Mer</span><span>Jeu</span><span>Ven</span><span>Sam</span><span>Dim</span><span class="sem">Semaine</span></div>';
  var c=new Date(start), ligne=0;
  while(c<=fin){
    var cases='', sp=0, sn=0, sv=0, wk=isoDay(c), bs=[];
    for(var i=0;i<7;i++){
      var iso=isoDay(c), o=J[iso]||null, hors=!dansMois(iso);
      var t=tJ(o), v=t?vJ(o):0, it=t?Math.min(1,Math.abs(v)/mx):0;
      if(t&&!hors){sp+=v;sn++;if(v>0)sv++}
      // la semaine : une barre pleine par jour autour de zéro (gain en haut, perte en bas, zéro en petit trait orange)
      bs.push(t&&!hors?'<u class="'+(v>0?'p':v<0?'n':'z')+'" style="--h:'+Math.max(14,it*100).toFixed(0)+'%"></u>':'<u></u>');
      var risk=KAL.couches.risk?kalRisk(data,iso):'', note=KAL.couches.notes?kalNote(data,iso):null, mac=KAL.couches.macro?kalMacro(iso):[];
      var ic='';
      // l'argent en pastilles grises, le montant à sa couleur ; les jalons et la note, un symbole gris et un mot
      if(o&&cArg&&o.pay)ic+='<i class="kal-pay" data-tip="Payout '+esc(kalM(o.pay))+'">'+kalSF('money_dollar_circle','usd')+'<b>'+kalM(o.pay,true).replace('+','')+'</b></i>';
      if(o&&cArg&&o.dep)ic+='<i class="kal-dep" data-tip="Dépenses '+esc(kalM(-o.dep))+'"><b>−'+kalM(o.dep,true).replace('+','')+'</b></i>';
      if(o&&KAL.couches.jalons&&o.val.length)ic+='<i class="kal-val" data-tip="'+esc(o.val.map(function(x){return x.nom}).join(', '))+' validé'+(o.val.length>1?'s':'')+'">'+kalSF('checkmark','ok')+'<b>'+(o.val.length>1?o.val.length+' validés':'Validé')+'</b></i>';
      if(o&&KAL.couches.jalons&&o.cra.length)ic+='<i class="kal-cra" data-tip="'+esc(o.cra.map(function(x){return x.nom}).join(', '))+' cramé'+(o.cra.length>1?'s':'')+'">'+kalSF('xmark','x')+'<b>'+(o.cra.length>1?o.cra.length+' cramés':'Cramé')+'</b></i>';
      if(note&&(note.txt||note.tag)){var tg=note.tag?(KAL_TAGS.find(function(t){return t[0]===note.tag})||['',''])[1]:'';
        ic+='<i class="kal-not" data-tip="'+esc((tg?tg+(note.txt?' — ':''):'')+String(note.txt||'').slice(0,80))+'">'+kalSF('doc_text','note')+(tg?'<em>'+esc(tg)+'</em>':'')+'</i>'}
      cases+='<button type="button" class="kal-j'+(hors?' hors':'')+(iso===auj?' auj':'')+(t?(v>0?' pos':v<0?' neg':' eq'):'')+(KAL.sel===iso?' sel':'')+(note&&note.tag?' t-'+note.tag:'')+'" data-iso="'+iso+'" style="--w:'+(ligne+i)+';--c:'+i+';--r:'+ligne+'" onclick="'+ouvre+'(\''+iso+'\')" aria-label="'+esc(new Date(iso+'T00:00:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}))+(t?' : '+esc(kalM(v))+(arg?' d’argent réel':''):'')+'">'
        +'<span class="kal-j-h"><span class="kal-j-n">'+c.getDate()+'</span>'
          +(risk?kalRiskHTML(risk,'Discipline : '+kalRiskLib(risk)):'')
          +(mac.length?'<span class="kal-mac">'+mac.map(function(x){return '<em>'+esc(x)+'</em>'}).join('')+'</span>':'')+'</span>'
        +(t?'<b class="kal-j-pl kal-nb" data-c="1" data-v="'+v+'">'+kalM(v,true)+'</b><span class="kal-j-s">'+(arg?sousA(o):o.trades?cpPlur(o.trades,'trade')+' · '+Math.round(o.gagnants/o.trades*100)+' %':cpPlur(o.n,'séance'))+'</span>':'')
        +(ic?'<span class="kal-j-ic">'+ic+'</span>':'')
        +(relief&&t&&!hors?'<span class="kal-tour '+(v>=0?'up':'down')+'" style="--h:'+Math.round(8+it*96)+'px;--k:'+(ligne*7+i)+'" aria-hidden="true"><i class="h"></i><i class="f"></i><i class="c"></i><i class="o"></i></span>':'')
        +'</button>';
      c.setDate(c.getDate()+1);
    }
    h+='<div class="kal-ligne" style="--l:'+(ligne++)+'">'+cases
      +'<button type="button" class="kal-sem'+(sn?(sp>0?' pos':sp<0?' neg':' eq'):'')+'" onclick="jumpWeek(\''+wk+'\')" data-tip="Voir les objectifs de cette semaine"><span>S'+isoWeekNo(wk)+'</span><b>'+(sn?kalM(sp,true):'—')+'</b><i class="kal-sem-b" aria-hidden="true">'+bs.join('')+'</i><em>'+(sn?sn+' j'+(arg?'':' · '+sv+' vert'+(sv>1?'s':'')):'')+'</em></button></div>';
  }
  if(mini)return kpis+'<section class="kal-grille mini">'+h+'</section>';
  // La légende : les couleurs ne disent que les chiffres (plus de carrés verts ou rouges)
  return kpis+'<div class="kal-scene'+(relief?' relief':'')+'"><section class="kal-grille">'+h+'</section></div>'
    +(arg?'<p class="kal-leg"><span><b class="v">+$</b>plus de payouts que de dépenses</span><span><b class="r">−$</b>plus de dépenses</span><span><b class="o">$0</b>à l’équilibre</span>'
      :'<p class="kal-leg"><span><b class="v">+$</b>jour gagnant</span><span><b class="r">−$</b>jour perdant</span><span><b class="o">$0</b>à l’équilibre</span>')
    +'<span><em class="kal-leg-mac">CPI</em>annonces : CPI, PPI, NFP, FOMC</span><span>Survole la courbe ou une case : le jour s’allume partout.</span></p>';
}

function kalAnneeHTML(an){
  // En argent réel : chaque jour à son net (payouts − dépenses), chaque mois à son net, la rentabilité depuis le début.
  var monde=kalMonde(), dmo=monde==='demo', arg=kalArg(), M=arg?KAL_AR:KAL_PL;
  var R=kalJours(an+'-01-01',an+'-12-31',arg,monde), J=R.J;
  var tot=0,nj=0,nv=0,parMois=[],payY=0,depY=0;
  var mois=[];for(var m=1;m<=12;m++){
    var k=an+'-'+String(m).padStart(2,'0'), y=+an;
    var first=new Date(y,m-1,1), nb=new Date(y,m,0).getDate(), dec=(first.getDay()+6)%7;
    var cases='', mp=0, mn=0, mm=0;
    for(var b=0;b<dec;b++)cases+='<i class="v"></i>';
    for(var d=1;d<=nb;d++){
      var iso=k+'-'+String(d).padStart(2,'0'), o=J[iso], t=M.t(o), v=t?M.v(o):0;
      if(t){mp+=v;mn++;if(v>0)nv++;if(arg){payY+=o.pay;depY+=o.dep;mm+=o.payL.filter(function(x){return x.v}).length+o.depL.filter(function(x){return x.v}).length}}
      // une case pleine par jour tradé (vert, rouge, orange à zéro), sans chaleur ni transparence — en argent réel, par jour
      // de payout ou de dépense
      cases+='<i class="'+(t?(v>0?'pos':v<0?'neg':'eq'):'')+(iso===todayISO()?' auj':'')+'"'+(t?' data-tip="'+esc(d+' '+monthLabel(k).split(' ')[0].toLowerCase()+' : '+kalM(v))+'"':'')+'></i>';
    }
    tot+=mp;nj+=mn;if(mn)parMois.push({k:k,pl:mp,n:mn});
    mois.push('<button type="button" class="kal-mo" style="--m:'+(m-1)+'" onclick="kalAllerMois(\''+k+'\')"><span class="kal-mo-h"><b>'+esc(monthLabel(k).split(' ')[0])+'</b><em class="'+(mn?(mp>0?'v':mp<0?'r':'eq'):'')+'">'+(mn?kalM(mp,true):'—')+'</em></span>'
      +'<span class="kal-mo-j"><u>L</u><u>M</u><u>M</u><u>J</u><u>V</u><u>S</u><u>D</u></span><span class="kal-mo-g">'+cases+'</span>'
      +'<span class="kal-mo-p">'+(arg?(mm?cpPlur(mm,'mouvement'):'Ni payout ni dépense'):mn?cpPlur(mn,'jour tradé','jours tradés'):'Aucune séance')+'</span></button>');
  }
  var bm=parMois.reduce(function(b,o){return !b||o.pl>b.pl?o:b},null), pm=parMois.reduce(function(b,o){return !b||o.pl<b.pl?o:b},null);
  var mv=parMois.filter(function(o){return o.pl>0}).length;
  var nomM=function(o){return o?monthLabel(o.k).split(' ')[0]:''};
  // En argent réel, la quatrième tuile : ta rentabilité depuis le début, jusqu'à la fin de l'année (ou aujourd'hui).
  var rt=arg?kalArgentAvant((+an+1)+'-01-01'):null, rtT=rt?(rt.net>0?'v':rt.net<0?'r':''):'';
  return '<section class="kal-kpis an'+(arg?' kal-arg':'')+'"><div class="kal-k vedette '+(tot>0?'pos':tot<0?'neg':nj?'eq':'vide')+'"><span>'+(arg?'Argent réel ':'P&L de trading ')+an+(dmo?kalDemoPil():'')+'</span><b class="kal-nb" data-v="'+tot+'">'+kalM(tot)+'</b>'
      +'<em>'+(arg?(nj?kalM(payY).replace('+','')+' reçus · '+kalM(depY).replace('+','')+' dépensés':'Ni payout ni dépense cette année'):cpPlur(nj,'jour tradé','jours tradés')+(nj?' · '+Math.round(nv/nj*100)+' % de jours verts':''))+'</em></div>'
    +'<div class="kal-k"><span>Meilleur mois</span><b class="'+(bm&&bm.pl>0?'v':bm&&bm.pl<0?'r':'')+'">'+(bm?kalM(bm.pl):'—')+'</b><em>'+esc(nomM(bm))+'</em></div>'
    +'<div class="kal-k"><span>Pire mois</span><b class="'+(pm&&pm.pl<0?'r':'')+'">'+(pm?kalM(pm.pl):'—')+'</b><em>'+esc(nomM(pm))+'</em></div>'
    +(arg?'<div class="kal-k"><span>Ta rentabilité</span><b class="'+rtT+'">'+kalM(rt.net)+'</b><em>'+(rt.dep?'pour 1 $ dépensé : '+kalM(rt.pay/rt.dep).replace('+','')+' reçus':'depuis le début')+' · '+mv+' / '+parMois.length+' mois rentables</em></div>'
      :'<div class="kal-k"><span>Mois gagnants</span><b>'+mv+' / '+parMois.length+'</b><em>moy. '+(parMois.length?kalM(tot/parMois.length):'—')+' par mois</em></div>')+'</section>'
    +'<section class="kal-annee">'+mois.join('')+'</section>';
}

/* La liste des comptes : recherche, logos, rangés par phase. */
function kalCompteMenu(ev){
  ev.stopPropagation();
  var vieux=document.getElementById('kal-cpt');if(vieux){vieux.remove();return}
  var A=(getUserData()||{}).accounts||{}, monde=kalMonde(), dmo=monde==='demo', Po=kalPorteeDe(monde,A);
  // Les comptes du monde lu : en démo, tes comptes démo (un seul groupe) ; sinon les réels, rangés par phase.
  var cles=Object.keys(A).filter(function(c){var a=A[c];return a&&(typeof jdMondeOk!=='function'||jdMondeOk(a,monde))&&['challenge','funded'].some(function(ph){return a[ph]&&Array.isArray(a[ph].days)&&a[ph].days.some(function(j){return j.date})})});
  var grp=dmo?[['demo','Comptes démo']]:[['challenge','Challenges'],['funded','Financés'],['live','Live']];
  var phase=function(a){return dmo?'demo':(a.phase||'challenge')==='funded'?(a.live?'live':'funded'):'challenge'};
  var m=document.createElement('div');m.id='kal-cpt';m.className='kal-cpt';m.setAttribute('role','listbox');m.setAttribute('data-casse','non');
  var liste=function(q){
    q=String(q||'').trim().toLowerCase();
    return grp.map(function(g){
      var L=cles.filter(function(c){var a=A[c];return phase(a)===g[0]&&(!q||(String(nomCompte(a))+' '+(a.propFirm||'')+' '+(a.propFirm&&typeof jdFirmeTexte==='function'?jdFirmeTexte(a.propFirm):'')).toLowerCase().indexOf(q)>=0)})
        .sort(function(x,y){return (A[x].state==='blown')-(A[y].state==='blown')||String(nomCompte(A[x])).localeCompare(String(nomCompte(A[y])))});
      if(!L.length)return '';
      return '<div class="kal-cpt-g">'+g[1]+'</div>'+L.map(function(c){var a=A[c];
        return '<button type="button" role="option" class="'+(Po==='c:'+c?'on':'')+(a.state==='blown'?' crame':'')+'" onclick="kalPortee(\'c:'+esc(c)+'\');var x=document.getElementById(\'kal-cpt\');if(x)x.remove()">'
          +(fLogo(a.propFirm)||'<span class="jd-flogo vide"></span>')+'<span>'+esc(nomCompte(a))+'</span>'
          +'<small>'+(a.state==='blown'?'cramé':a.state==='passed'?'validé':'en cours')+'</small></button>'}).join('');
    }).join('')||'<p class="kal-cpt-v">Aucun compte</p>';
  };
  m.innerHTML='<label class="kal-cpt-q"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input type="search" placeholder="Chercher un compte…" aria-label="Chercher un compte"/></label>'
    +(Po.indexOf('c:')===0?'<button type="button" class="kal-cpt-tous" onclick="kalPortee(\'tout\');var x=document.getElementById(\'kal-cpt\');if(x)x.remove()">'+(dmo?'Revenir à tous les comptes démo':'Revenir à tous les comptes')+'</button>':'')
    +'<div class="kal-cpt-l">'+liste('')+'</div>';
  document.body.appendChild(m);
  var b=ev.currentTarget.getBoundingClientRect(), w=m.offsetWidth;
  m.style.left=Math.max(10,Math.min(innerWidth-w-10,b.left))+'px';
  m.style.top=(b.bottom+8)+'px';
  var inp=m.querySelector('input');
  inp.addEventListener('input',function(){m.querySelector('.kal-cpt-l').innerHTML=liste(inp.value)});
  if(matchMedia('(pointer:fine)').matches)setTimeout(function(){try{inp.focus({preventScroll:true})}catch(_){}},20);
  var fermer=function(e){if(e.type==='keydown'&&e.key!=='Escape')return;if(e.type==='mousedown'&&m.contains(e.target))return;m.remove();document.removeEventListener('mousedown',fermer,true);document.removeEventListener('keydown',fermer,true)};
  setTimeout(function(){document.addEventListener('mousedown',fermer,true);document.addEventListener('keydown',fermer,true)},0);
}
/* La pastille « Démo » du pupitre (une capsule grise d'Apple, outils/demo/demo.js). */
function kalDemoPil(){return typeof jdDemoPil==='function'?jdDemoPil('kal-dm-pil'):''}

/* ─── Le calendrier de l'accueil : le même, en plus petit ─── */
function kalAccueil(){
  var host=document.getElementById('kal-home');if(!host)return;
  var k=calKey();
  host.innerHTML='<header class="kal-acc-h"><div class="kal-nav">'
      +'<button type="button" class="kal-rond" onclick="shiftCal(-1)" aria-label="Mois précédent" data-tip="Mois précédent">'+kalIco('g')+'</button>'
      +'<b class="kal-per">'+esc(monthLabel(k))+'</b>'
      +'<button type="button" class="kal-rond" onclick="shiftCal(1)" aria-label="Mois suivant" data-tip="Mois suivant">'+kalIco('d')+'</button>'
      +'<button type="button" class="kal-auj'+(k===todayISO().slice(0,7)?' on':'')+'" onclick="resetCal()">Ce mois</button></div>'
    +'<button type="button" class="kal-mini" onclick="switchView(\'calendar\')">Tout voir'+kalIco('d')+'</button></header>'
    +kalMoisHTML(k,{accueil:true});
  var cle='acc'+k+kalMonde(true), anime=KAL._cleA!==cle||!!window.kalDir;KAL._cleA=cle;
  kalAnimer(host,anime,window.kalDir||0);
}
/* Un jour ouvert depuis l'accueil ou les statistiques : le calendrier s'ouvre dans le monde d'où l'on vient (m ; depuis
   l'accueil, celui du tableau de bord) — le jour démo d'une case démo. */
function kalDepuisAccueil(iso,m){
  if(!m&&typeof currentView!=='undefined'&&currentView==='home')m=kalMonde(true);
  if((m==='demo'||m==='reel')&&typeof jdMondeChoisir==='function'&&typeof jdADemo==='function'&&jdADemo()&&kalMonde()!==m)jdMondeChoisir('kal',m,{sansFocus:true});
  switchView('calendar');setTimeout(function(){kalPanneau(iso)},60);
}

function kalRelief(){KAL.relief=!KAL.relief;kalSauver();kalRendre()}

/* ─── Les gestes ─── */
function kalDecaler(d){
  if(KAL.vue==='annee'){var y=+calKey().slice(0,4)+d;calMonth=y+calKey().slice(4);kalRendre();return}
  shiftCal(d);
}
function kalVue(v){KAL.vue=v;kalSauver();kalRendre()}
function kalAllerMois(k){calMonth=k;KAL.vue='mois';kalSauver();kalRendre();if(typeof renderHomeCal==='function')renderHomeCal()}
// La portée du monde lu (la démo garde la sienne : KAL.porteeD).
function kalPortee(p){if(kalDemo())KAL.porteeD=p;else KAL.portee=p;kalSauver();kalRendre()}
function kalMesure(m){if(m!=='argent')m='pl';if(KAL.mesure===m)return;KAL.mesure=m;kalSauver();window.kalEntree=1;kalRendre()}
// Au clavier, dans le choix de la mesure : ← → passent de l'une à l'autre (le focus suit).
function kalMesureClavier(e){
  if(['ArrowLeft','ArrowRight','Home','End'].indexOf(e.key)<0)return;
  // (les flèches du calendrier changent de mois : ici, elles ne changent que la mesure)
  e.preventDefault();e.stopPropagation();var m=e.key==='Home'?'pl':e.key==='End'?'argent':KAL.mesure==='pl'?'argent':'pl';kalMesure(m);
  var b=document.querySelector('#kal .kal-mes [aria-checked="true"]');if(b)try{b.focus({preventScroll:true})}catch(_){}
}
function kalCouche(k){KAL.couches[k]=!KAL.couches[k];kalSauver();kalRendre()}

/* ─── Le panneau du jour ─── */
function kalPanneau(iso,garder){
  KAL.sel=iso;
  var p=document.getElementById('kal-p');
  if(!p){p=document.createElement('aside');p.id='kal-p';p.className='kal-p';p.setAttribute('data-casse','non');p.setAttribute('role','dialog');p.setAttribute('aria-label','La journée');document.body.appendChild(p)}
  // Le monde du calendrier : en démo, les séances et les jalons des comptes démo, sans argent (ni « + Dépense » ni « + Payout »).
  var monde=kalMonde(), dmo=monde==='demo';
  var arg=kalArg(), R=kalJours(iso,iso,arg,monde), o=R.J[iso]||{pl:0,n:0,trades:0,gagnants:0,comptes:[],pay:0,payL:[],dep:0,depL:[],val:[],cra:[]}, data=R.data;
  var dt=new Date(iso+'T00:00:00'), note=kalNote(data,iso)||{}, risk=kalRisk(data,iso), mac=kalMacro(iso);
  // Les sections : la liste groupée d'Apple (le titre au-dessus, les lignes dans un bloc arrondi, séparées par un filet).
  var sec=function(t,c){return c?'<section class="kal-p-s"><h4>'+t+'</h4><div class="kal-p-g">'+c+'</div></section>':''};
  var se=o.comptes.sort(function(a,b){return b.pl-a.pl}).map(function(s){
    return '<button type="button" class="kal-p-c" onclick="kalOuvrirCompte(\''+esc(s.cle)+'\')" data-tip="Ouvrir la fiche du compte">'+(fLogo(s.firme)||'<span class="jd-flogo vide"></span>')
      +'<span class="t"><b>'+esc(s.nom)+'</b><small>'+(dmo?'Démo':s.ph==='challenge'?'Challenge':s.live?'Live':'Financé')+' · séance '+s.seance+(s.trades?' · '+cpPlur(s.trades,'trade')+' · '+Math.round(s.gagnants/s.trades*100)+' %':'')+(s.note10?' · note '+s.note10+'/10':'')+'</small>'
      +(s.note?'<i>'+esc(String(s.note).slice(0,140))+'</i>':'')+'</span><em class="'+(s.pl>=0?'v':'r')+'">'+kalM(s.pl)+'</em></button>';
  }).join('');
  var argL=o.payL.map(function(x){return '<div class="kal-p-l v">'+(fLogo(x.f,'sm')||'')+'<span>Payout · '+esc(x.q)+'</span><b>'+kalM(x.v)+'</b></div>'}).join('')
    +o.depL.map(function(x){return '<div class="kal-p-l r">'+(fLogo(x.f,'sm')||'')+'<span>'+esc(x.c||'Dépense')+' · '+esc(x.q)+'</span><b>'+kalM(-x.v)+'</b></div>'}).join('');
  // un jalon : la tuile grise au symbole blanc, le nom, et le mot (« validé » en vert, « cramé » en rouge)
  var jal=o.val.map(function(x){return '<button type="button" class="kal-p-jal v" onclick="kalOuvrirCompte(\''+esc(x.cle)+'\')"><span class="kal-p-tu">'+kalSF('checkmark','ok')+'</span><span class="t">'+esc(x.nom)+'</span><small>'+(dmo?'Validé en démo':'Challenge validé')+'</small></button>'}).join('')
    +o.cra.map(function(x){return '<button type="button" class="kal-p-jal r" onclick="kalOuvrirCompte(\''+esc(x.cle)+'\')"><span class="kal-p-tu">'+kalSF('xmark','x')+'</span><span class="t">'+esc(x.nom)+'</span><small>Compte cramé</small></button>'}).join('');
  var rk='<div class="kal-p-risk"><span class="kal-p-tu">'+(risk?kalRiskHTML(risk):kalSF('checkmark_shield','bouclier'))+'</span>'+(risk?'<b>'+(risk==='ok'?'Journée respectée':risk==='ko'?'Non respectée':risk==='mid'?'Partielle':'Journée ouverte')+'</b>':'<span>Aucune journée de Discipline</span>')
    +'<button type="button" class="kal-mini" onclick="kalVersRisk(\''+iso+'\')">'+(risk?'Ouvrir':'Créer la journée')+'</button></div>';
  var tags='<div class="kal-p-tags">'+KAL_TAGS.map(function(t){return '<button type="button" class="'+(note.tag===t[0]?'on ':'')+'t-'+t[0]+'" onclick="kalTag(\''+iso+'\',\''+t[0]+'\')">'+t[1]+'</button>'}).join('')+'</div>';
  p.innerHTML='<header class="kal-p-h"><div><span class="kal-sur">'+(iso===todayISO()?'Aujourd\'hui':dt.toLocaleDateString('fr-FR',{weekday:'long'}))+'</span>'
      +'<h3>'+esc(dt.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}))+'</h3>'
      +(mac.length?'<div class="kal-mac grand">'+mac.map(function(x){var T=(typeof MACRO_TYPES!=='undefined'?MACRO_TYPES:[]).find(function(m){return m.id===x});return '<em data-tip="'+esc(T?T.sub:'')+'">'+esc(x)+'</em>'}).join('')+'</div>':'')+'</div>'
    +'<div class="kal-p-nav"><button type="button" class="kal-rond" onclick="kalPanneauDecaler(-1)" aria-label="Jour précédent" data-tip="Jour précédent (←)">'+kalIco('g')+'</button><button type="button" class="kal-rond" onclick="kalPanneauDecaler(1)" aria-label="Jour suivant" data-tip="Jour suivant (→)">'+kalIco('d')+'</button>'
      +'<button type="button" class="kal-rond" onclick="kalFermer()" aria-label="Fermer" data-tip="Fermer (Échap)">'+kalIco('x')+'</button></div></header>'
    +'<div class="kal-p-corps">'
    // En argent réel, la journée s'ouvre sur son net (payouts − dépenses) et l'argent passe avant les séances.
    +(arg?'<div class="kal-p-net '+(o.pay||o.dep?(o.pay-o.dep>0?'pos':o.pay-o.dep<0?'neg':'eq'):'')+'"><span>Argent réel</span><b>'+(o.pay||o.dep?kalM(o.pay-o.dep):'—')+'</b><em>'+(o.pay||o.dep?kalM(o.pay).replace('+','')+' reçus · '+kalM(o.dep).replace('+','')+' dépensés':'Ni payout ni dépense ce jour-là')+'</em></div>'
      +sec('Argent',argL)+sec('Séances <i>'+o.comptes.length+'</i>',se)
    :'<div class="kal-p-net '+(o.n?(o.pl>0?'pos':o.pl<0?'neg':'eq'):'')+'"><span>'+(dmo?'P&L de trading en démo':'P&L de trading')+'</span><b>'+(o.n?kalM(o.pl):'—')+'</b><em>'+(o.n?cpPlur(o.comptes.length,'compte')+(o.trades?' · '+cpPlur(o.trades,'trade')+' · '+Math.round(o.gagnants/o.trades*100)+' % gagnants':''):'Pas de séance ce jour-là')+'</em></div>'
      +sec('Séances <i>'+o.comptes.length+'</i>',se)+sec('Argent',argL))
    +sec('Jalons',jal)
    +'<section class="kal-p-s"><h4>Discipline</h4><div class="kal-p-g">'+rk+'</div></section>'
    +'<section class="kal-p-s"><h4>Note du jour</h4>'+tags+'<textarea class="kal-p-note" rows="4" placeholder="Ce que tu retiens de la journée, ton état d\'esprit, les news…" oninput="kalNoteSaisie(\''+iso+'\',this.value)">'+esc(note.txt||'')+'</textarea></section>'
    +(dmo?'':'<section class="kal-p-s"><h4>Ajouter à ce jour</h4><div class="kal-p-aj">'
      +'<button type="button" class="kal-mini" onclick="kalAjout(\''+iso+'\',\'dep\')">'+kalIco('plus')+'Dépense</button>'
      +'<button type="button" class="kal-mini" onclick="kalAjout(\''+iso+'\',\'pay\')">'+kalIco('plus')+'Payout</button></div></section>')
    +'</div>';
  p.classList.add('on');
  document.querySelectorAll('#kal .kal-j.sel').forEach(function(b){b.classList.remove('sel')});
  var b=document.querySelector('#kal .kal-j[onclick="kalPanneau(\''+iso+'\')"]');if(b)b.classList.add('sel');
  if(!garder)setTimeout(function(){var x=p.querySelector('.kal-p-nav .kal-rond:last-child');if(x&&matchMedia('(pointer:fine)').matches)try{x.focus({preventScroll:true})}catch(_){}},30);
}
function kalFermer(){KAL.sel=null;var p=document.getElementById('kal-p');if(p)p.classList.remove('on');document.querySelectorAll('#kal .kal-j.sel').forEach(function(b){b.classList.remove('sel')})}
function kalPanneauDecaler(d){
  if(!KAL.sel)return;
  var t=new Date(KAL.sel+'T00:00:00');t.setDate(t.getDate()+d);var iso=isoDay(t);
  if(iso.slice(0,7)!==calKey()&&KAL.vue==='mois'){calMonth=iso.slice(0,7);KAL.sel=iso;kalRendre();if(typeof renderHomeCal==='function')renderHomeCal()}
  kalPanneau(iso,true);
}
function kalOuvrirCompte(cle){if(typeof openAccountPage==='function')openAccountPage(cle)}
function kalVersRisk(iso){
  if(typeof jourVersRisk!=='function')return;
  jourOuvert=iso;kalFermer();jourVersRisk();
}
function kalAjout(iso,mode){
  if(typeof cpaOuvrir!=='function')return;
  if(!CPA.f)CPA.f=cpaFormVide();
  if(!CPA.p)CPA.p={firme:'',compte:'',date:iso,brut:'',recu:'',note:''};
  CPA.f.date=iso;CPA.p.date=iso;
  cpaOuvrir('rapide','g',mode);
}
function kalNotes(){var d=getUserData();if(!d.calNotes||typeof d.calNotes!=='object')d.calNotes={};return d}
var kalNoteT=0;
function kalNoteSaisie(iso,v){
  var d=kalNotes(), n=d.calNotes[iso]||{};
  n.txt=v;
  if(!n.txt&&!n.tag)delete d.calNotes[iso];else d.calNotes[iso]=n;
  clearTimeout(kalNoteT);
  kalNoteT=setTimeout(function(){saveUserData(d);kalMajCase(iso)},500);
}
function kalTag(iso,t){
  var d=kalNotes(), n=d.calNotes[iso]||{};
  n.tag=n.tag===t?'':t;
  if(!n.txt&&!n.tag)delete d.calNotes[iso];else d.calNotes[iso]=n;
  saveUserData(d);kalRendre();
}
/* Une note tapée met à jour sa case sans redessiner le panneau (le curseur reste). */
function kalMajCase(iso){
  var p=document.getElementById('kal-p'), t=p&&p.querySelector('textarea'), pos=t&&t.selectionStart;
  var foc=t&&document.activeElement===t;
  kalRendre();
  if(foc){var t2=document.querySelector('#kal-p textarea');if(t2){t2.focus({preventScroll:true});try{t2.setSelectionRange(pos,pos)}catch(_){}}}
}
document.addEventListener('keydown',function(e){
  if(typeof currentView==='undefined'||currentView!=='calendar')return;
  var t=e.target, saisie=t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable);
  if(e.key==='Escape'&&KAL.sel&&!document.querySelector('.cpa-ov.on,.jd-cal,.jd-cf-pop.on')){e.preventDefault();kalFermer();return}
  if(saisie||e.metaKey||e.ctrlKey||e.altKey||document.querySelector('.cpa-ov.on,.modal-overlay.active'))return;
  // Le sélecteur « Réel · Démo » : ses flèches changent le monde, pas le mois.
  if(t&&t.closest&&t.closest('.jd-monde'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();var d=e.key==='ArrowLeft'?-1:1;
    if(KAL.sel)kalPanneauDecaler(d);else kalDecaler(d);
  }
});
