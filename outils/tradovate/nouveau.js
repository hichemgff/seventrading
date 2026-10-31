/* ═══ LE NOUVEAU COMPTE DÉTECTÉ TOUT SEUL (outils/tradovate/nouveau.js, préfixe tvn, état TVN) ═══
   Une des idées de la synchro Tradovate choisies par l'utilisateur (18 octobre 2026) : « Un challenge acheté apparaît
   dans Tradovate, et Minotor le propose aussitôt : le compte, et sa dépense au prix du comparateur. Il devine la firme
   quand il le peut ; sinon, tu la choisis. »
   Quand l'extension voit un compte Tradovate qui n'est relié à aucun compte Minotor (ni ignoré), Minotor le dit dans la
   cloche (« Nouveau compte Tradovate ») ; la feuille propose le compte à créer — la prop firm devinée d'après son nom
   (« APEX-123456-07 », « PA-APEX-… » d'un compte financé), sa formule et sa taille du comparateur, la phase — et l'achat
   au prix du comparateur dans la comptabilité ; « Créer et relier » passe par l'assistant (createAccountFromWizard : le
   même compte qu'« + Ajouter compte ») et relie le compte à Tradovate (ses trades arrivent alors tout seuls). Un compte qui
   existe déjà dans Minotor se relie depuis la même feuille. */
var TVN={cle:'',mode:'cree',f:'',p:'',t:0,type:'challenge',achat:true,lie:'',el:null,prec:null,devine:null,choixF:false};
// La synchro n'est qu'au compte de Hichem (tvxAutorise, sync.js) : pour un autre membre, rien ne se propose ni ne s'ouvre.
function tvnVoir(){return typeof tvxAutorise==='function'&&tvxAutorise()}

/* ── Deviner la prop firm, la phase et la taille d'après le compte Tradovate ── */
// Les noms qu'on lit dans les comptes des prop firms (un préfixe sûr, ou le nom de la firme) ; le reste se choisit.
var TVN_PREFIXES=[
  [/^PA-?APEX/,'apex','funded'],[/^APEX/,'apex',''],
  [/^(TPT|TAKE-?PROFIT)/,'tpt',''],[/^(MFFU|MFF|MYFUNDED)/,'mff',''],[/^(FFN|FUNDED-?FUTURES-?N)/,'ffn',''],
  [/^BULENOX/,'bulenox',''],[/^TRADEIFY/,'tradeify',''],[/^LUCID/,'lucid',''],[/^TOPSTEP/,'topstep',''],
  [/^TRADEDAY/,'tradeday',''],[/^ALPHA/,'alpha',''],[/^PHIDIAS/,'phidias',''],[/^FUNDED-?NEXT/,'fundednext','']];
// Un compte Tradovate est un compte de futures : jamais une firme de forex ni de crypto (marche du comparateur).
function tvnFut(f){return !!f&&(!f.marche||f.marche==='futures')}
function tvnFirmes(){return typeof cpfFirmes==='function'?(cpfFirmes()||[]).filter(tvnFut):[]}
function tvnFirme(id){return typeof cpfFirme==='function'?cpfFirme(id):null}
function tvnDevine(c){
  c=c||{};
  var nom=String(c.nom||'').toUpperCase().replace(/[\s_]+/g,'-'), surnom=String(c.nickname||'');
  var R={f:'',type:'challenge',t:0,par:''};
  for(var i=0;i<TVN_PREFIXES.length&&!R.f;i++){var x=TVN_PREFIXES[i];if(x[0].test(nom)&&tvnFirme(x[1])){R.f=x[1];R.par='nom';if(x[2])R.type=x[2]}}
  // Le surnom que le trader a donné au compte dans Tradovate (« Apex 50K #2 ») : le nom de la firme, écrit comme il vient.
  if(!R.f&&surnom&&typeof cpfPfTrouver==='function'){var f=cpfPfTrouver(surnom);if(tvnFut(f)){R.f=f.id;R.par='surnom'}}
  if(!R.f&&typeof cpfPfTrouver==='function'){var g=cpfPfTrouver(String(c.nom||'').replace(/[^A-Za-z ]+/g,' ').trim());if(tvnFut(g)){R.f=g.id;R.par='nom'}}
  // La phase : un compte financé d'Apex s'appelle « PA-… » ; « LIVE » dit un compte live.
  if(/LIVE/.test(nom))R.type='live';
  else if(R.type==='challenge'&&/(^|-)(PA|FUNDED|XFA)(-|\d|$)/.test(nom))R.type='funded';
  // La taille : celle que Tradovate donne (evaluationSize), sinon « 50K » dans le nom ou le surnom.
  var t=Number(c.taille)||0;
  if(!t){var m=(String(c.nom||'')+' '+surnom).match(/(\d{2,3})\s?K\b/i)||(String(c.nom||'')+' '+surnom).match(/\b(\d{2,3})000\b/);if(m)t=Number(m[1])*1000}
  R.t=t;
  return R;
}

/* ── La formule et la taille dans le comparateur ── */
function tvnTypeCpf(){return TVN.type==='challenge'?'eval':'fin'}
function tvnFormules(){var f=tvnFirme(TVN.f);if(!f)return [];return ((tvnTypeCpf()==='eval'?f.evals:f.finances)||[]).filter(function(p){return (p.tailles||[]).length})}
function tvnFormule(){return tvnFormules().find(function(p){return p.id===TVN.p})||null}
function tvnTaille(){var p=tvnFormule();return p?((p.tailles||[]).find(function(x){return Number(x.t)===Number(TVN.t)})||null):null}
// Une formule par défaut : la première qui a cette taille, sinon la première ; une taille absente prend la plus proche.
function tvnPoser(){
  var L=tvnFormules();
  if(!L.some(function(p){return p.id===TVN.p}))TVN.p=((L.find(function(p){return (p.tailles||[]).some(function(x){return Number(x.t)===Number(TVN.t)})})||L[0])||{}).id||'';
  var p=tvnFormule();
  if(p&&!(p.tailles||[]).some(function(x){return Number(x.t)===Number(TVN.t)})){
    var best=null;(p.tailles||[]).forEach(function(x){if(!best||Math.abs(Number(x.t)-TVN.t)<Math.abs(Number(best.t)-TVN.t))best=x});
    TVN.t=best?Number(best.t):0;
  }
}
function tvnReglages(){
  var f=tvnFirme(TVN.f),p=tvnFormule(),t=tvnTaille();
  // Un compte live : la règle du compte live que décrit le comparateur (le PRO+ de Take Profit Trader), pas celle du financé.
  return f&&p&&t&&typeof wcfReglages==='function'?wcfReglages(f,p,t,tvnTypeCpf(),TVN.type==='live'):null;
}
function tvnUsd(v){var n=Number(v)||0,d=Math.round(n*100)%100?2:0;return '$'+n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})}
function tvnSF(n,c){return typeof jdSF==='function'&&typeof JD_SF==='object'&&JD_SF&&JD_SF[n]?jdSF(n,'tvn-sf'+(c?' '+c:'')):''}

/* ── La proposition : la cloche (et sa bulle), une fois par compte ── */
function tvnProposer(cle,c){
  if(!tvnVoir())return true;   // (vrai : sync.js n'a pas de bulle à montrer à la place)
  // La vue lecture seule d'un membre (admin) : rien chez lui ; sa clé n'est pas posée, la proposition reviendra au prochain
  // chargement de la page (sync.js ne la redemande pas d'ici là : proposeFait).
  if(typeof adminVueActive==='function'&&adminVueActive())return true;
  var data=typeof getUserData==='function'?getUserData():null;
  if(!data||typeof notifEtat!=='function')return false;
  var N=notifEtat(data);N.nv=N.nv&&typeof N.nv==='object'?N.nv:{};
  if(N.nv['tvn:'+cle])return true;
  N.nv['tvn:'+cle]=Date.now();
  var D=tvnDevine(c), f=D.f?tvnFirme(D.f):null;
  var x={id:'tvn-'+cle,t:'tvx-compte',cle:cle,nom:String(c.nom||c.id||''),firme:f?f.nom:'',taille:D.t||0,ts:Date.now()};
  N.liste=[x].concat((N.liste||[]).filter(function(y){return y.id!==x.id})).slice(0,40);
  if(typeof notifSauver==='function')notifSauver(data);
  if(typeof notifBadge==='function')notifBadge();
  try{if(typeof notif!=='undefined'&&notif.ouvert&&typeof notifRendre==='function')notifRendre()}catch(_){}
  if(typeof notifBulles==='function')notifBulles([x]);
  return true;
}

/* ── La feuille ── */
function tvnCalme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function tvnOuvrir(cle){
  if(!tvnVoir())return;
  var c=(window.TVX&&TVX.vus&&TVX.vus[cle])||null;
  if(!c){var p=String(cle||'').split('|');c={cle:cle,env:p[0],id:Number(p[1])||p[1],nom:p[1]||''}}
  tvnFermer(true);
  var D=tvnDevine(c);
  TVN.cle=cle;TVN.c=c;TVN.devine=D;TVN.mode='cree';TVN.f=D.f;TVN.type=D.type;TVN.t=D.t;TVN.p='';TVN.lie='';TVN.choixF=!D.f;TVN.msg='';
  if(typeof cpfCharger==='function')try{cpfCharger().then(function(){if(TVN.el){tvnPoser();tvnRendre()}}).catch(function(){})}catch(_){}
  tvnPoser();
  var R=tvnReglages();TVN.achat=TVN.type==='challenge'&&!!(R&&R.prix>0);
  TVN.prec=document.activeElement;
  var ov=document.createElement('div');
  // (data-lx : le dictionnaire au survol ne souligne rien dans la feuille — « Tradovate » dans le titre, les règles du compte)
  ov.id='tvn';ov.className='tvn-ov';ov.setAttribute('data-casse','non');ov.setAttribute('data-carre','');ov.setAttribute('data-lx','non');
  ov.innerHTML='<div class="tvn-fond" onclick="tvnFermer()"></div><div class="tvn" role="dialog" aria-modal="true" aria-labelledby="tvn-t"></div>';
  document.body.appendChild(ov);
  TVN.el=ov;
  document.addEventListener('keydown',tvnClavier,true);
  tvnRendre();
  requestAnimationFrame(function(){ov.classList.add('ouvert')});
  setTimeout(function(){var b=ov.querySelector('.tvn-pied .tvn-or')||ov.querySelector('.tvn-x');if(b)try{b.focus({preventScroll:true})}catch(_){}},tvnCalme()?0:60);
}
function tvnFermer(vite){
  var ov=TVN.el;if(!ov)return;
  TVN.el=null;
  document.removeEventListener('keydown',tvnClavier,true);
  var prec=TVN.prec;TVN.prec=null;
  var fin=function(){ov.remove();if(!vite&&prec&&prec.isConnected)try{prec.focus({preventScroll:true})}catch(_){}};
  if(vite||tvnCalme()){fin();return}
  ov.classList.remove('ouvert');ov.classList.add('sort');
  setTimeout(fin,200);
}
function tvnClavier(e){
  var ov=TVN.el;if(!ov)return;
  if(document.querySelector('.jd-cf-pop,.jda-ov'))return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();tvnFermer();return}
  if(e.key==='Tab'){
    var f=Array.prototype.filter.call(ov.querySelectorAll('button,[tabindex="0"]'),function(x){return !x.disabled&&x.offsetParent!==null&&x.getAttribute('tabindex')!=='-1'});
    if(!f.length)return;
    var k=f.indexOf(document.activeElement);
    if(k<0){e.preventDefault();f[0].focus();return}
    if(e.shiftKey&&k===0){e.preventDefault();f[f.length-1].focus()}
    else if(!e.shiftKey&&k===f.length-1){e.preventDefault();f[0].focus()}
    return;
  }
  // Les groupes de choix (role=radio) : les flèches passent d'un choix au suivant et le posent.
  var t=e.target;
  if(t&&t.getAttribute&&t.getAttribute('role')==='radio'&&/^Arrow(Left|Right|Up|Down)$/.test(e.key)){
    var g=t.closest('[role=radiogroup]');if(!g)return;
    var L=Array.prototype.slice.call(g.querySelectorAll('[role=radio]')),i=L.indexOf(t);
    var n=L[(i+(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1)+L.length)%L.length];
    e.preventDefault();if(n){n.click();var q=TVN.el&&TVN.el.querySelector('[data-f="'+n.getAttribute('data-f')+'"]');if(q)try{q.focus({preventScroll:true})}catch(_){}}
  }
}
function tvnRadio(f,on,clic,html,cls){
  return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(cls||'')+(on?' on':'')+'" data-f="'+esc(f)+'" onclick="'+clic+'">'+html+'</button>';
}
function tvnRendre(){
  var ov=TVN.el;if(!ov)return;
  var box=ov.querySelector('.tvn');if(!box)return;
  var foc=document.activeElement&&box.contains(document.activeElement)?document.activeElement.getAttribute('data-f'):'';
  var c=TVN.c||{}, D=TVN.devine||{}, f=tvnFirme(TVN.f), F=tvnFirmes();
  var envT=c.env==='live'?'Live':'Démo';
  var h='<header class="tvn-tete"><span class="tvn-tu" aria-hidden="true">'+(tvnSF('person_badge_plus')||tvnSF('plus'))+'</span>'
    +'<div class="tvn-tete-t"><h2 id="tvn-t">Nouveau compte Tradovate</h2><p><b>'+esc(c.nom||String(c.id||''))+'</b> · '+envT+(c.nickname?' · « '+esc(c.nickname)+' »':'')+(c.taille?' · '+esc(tvnUsd(c.taille)):'')+'</p></div>'
    +'<button type="button" class="tvn-x" data-f="x" aria-label="Fermer" onclick="tvnFermer()">'+(tvnSF('xmark')||'×')+'</button></header>';
  h+='<div class="tvn-mode" role="radiogroup" aria-label="Que faire de ce compte">'
    +tvnRadio('m-cree',TVN.mode==='cree',"TVN.mode='cree';tvnRendre()",'<span>Créer le compte</span>')
    +tvnRadio('m-lie',TVN.mode==='lie',"TVN.mode='lie';tvnRendre()",'<span>Il existe déjà</span>')+'</div>';
  h+='<div class="tvn-corps">';
  if(TVN.mode==='lie')h+=tvnLieHTML();
  else{
    // La prop firm : devinée (son logo et d'où vient la devinette), sinon les logos du comparateur, à choisir.
    h+='<section class="tvn-gr"><h3 class="tvn-gr-t">La prop firm</h3>';
    if(f&&!TVN.choixF){
      h+='<div class="tvn-gr-b"><div class="tvn-li"><span class="tvn-lg">'+(typeof fLogo==='function'?fLogo(f.nom):'')+'</span>'
        +'<span class="tvn-li-t"><b>'+esc(f.nom)+'</b><em>'+(TVN.f===D.f&&D.par?'Devinée d’après '+(D.par==='surnom'?'son surnom':'son nom')+' « '+esc(D.par==='surnom'?c.nickname:c.nom)+' »':'Ton choix')+'</em></span>'
        +'<button type="button" class="tvn-verre tvn-pt" data-f="f-ch" onclick="TVN.choixF=true;tvnRendre()">Changer</button></div></div>';
    }else{
      h+=(D.f?'':'<p class="tvn-gr-p">Minotor ne la devine pas d’après le nom « '+esc(c.nom||'')+' » : choisis-la.</p>')
        +'<div class="tvn-firmes" role="radiogroup" aria-label="La prop firm">'+F.map(function(x){
          return tvnRadio('f-'+x.id,TVN.f===x.id,"TVN.f='"+esc(x.id)+"';TVN.p='';TVN.choixF=false;tvnPoser();tvnAchatAuto();tvnRendre()",
            '<span class="tvn-lg">'+(typeof fLogo==='function'?fLogo(x.nom):'')+'</span><span>'+esc(x.nom)+'</span>','tvn-fm');
        }).join('')+'</div>';
    }
    h+='</section>';
    if(f){
      // La phase.
      h+='<section class="tvn-gr"><h3 class="tvn-gr-t">La phase</h3><div class="tvn-seg" role="radiogroup" aria-label="La phase">'
        +[['challenge','Challenge'],['funded','Financé'],['live','Live']].map(function(x){
          return tvnRadio('ph-'+x[0],TVN.type===x[0],"TVN.type='"+x[0]+"';TVN.p='';tvnPoser();tvnAchatAuto();tvnRendre()",'<span>'+x[1]+'</span>')}).join('')+'</div></section>';
      var L=tvnFormules(), p=tvnFormule();
      if(!L.length)h+='<p class="tvn-gr-p">Aucune formule '+(tvnTypeCpf()==='eval'?'d’évaluation':'financée')+' de '+esc(f.nom)+' dans le comparateur : crée le compte depuis « Ajouter un compte ».</p>';
      else{
        h+='<section class="tvn-gr"><h3 class="tvn-gr-t">La formule</h3><div class="tvn-ch" role="radiogroup" aria-label="La formule">'
          +L.map(function(x){return tvnRadio('p-'+x.id,TVN.p===x.id,"TVN.p='"+esc(x.id)+"';tvnPoser();tvnAchatAuto();tvnRendre()",'<span>'+esc(x.nom)+'</span>','tvn-c')}).join('')+'</div></section>';
        if(p)h+='<section class="tvn-gr"><h3 class="tvn-gr-t">La taille'+(c.taille&&Number(c.taille)===Number(TVN.t)?' <em>celle de Tradovate</em>':'')+'</h3><div class="tvn-ch" role="radiogroup" aria-label="La taille">'
          +(p.tailles||[]).map(function(x){var on=Number(TVN.t)===Number(x.t);
            return tvnRadio('t-'+x.t,on,"TVN.t="+Number(x.t)+";tvnAchatAuto();tvnRendre()",'<span>'+esc(typeof tailleLabel==='function'?tailleLabel(Number(x.t)):x.t)+'</span>','tvn-c')}).join('')+'</div></section>';
      }
      var R=tvnReglages();
      if(R){
        var dd=typeof ddTypeNom==='function'?ddTypeNom(R.ddType):({eod:'EOD',trailing:'trailing',statique:'statique'}[R.ddType]||'EOD');
        h+='<section class="tvn-gr"><h3 class="tvn-gr-t">Le compte</h3><div class="tvn-gr-b tvn-recap">'
          +(R.objectif?'<div class="tvn-li"><span class="tvn-li-t"><b>Objectif</b></span><span class="tvn-li-v">'+tvnUsd(R.objectif)+'</span></div>':'')
          +(R.dd?'<div class="tvn-li"><span class="tvn-li-t"><b>Drawdown</b></span><span class="tvn-li-v">'+tvnUsd(R.dd)+' · '+dd+'</span></div>':'')
          +'<div class="tvn-li"><span class="tvn-li-t"><b>Perte max du jour</b></span><span class="tvn-li-v">'+(R.dll?tvnUsd(R.dll):'aucune')+'</span></div>'
          +(R.clip?'<div class="tvn-li"><span class="tvn-li-t"><b>Contrats max</b></span><span class="tvn-li-v">'+R.clip+'</span></div>':'')
          +(R.live?'<div class="tvn-li"><span class="tvn-li-t"><b>Compte live</b></span><span class="tvn-li-v">'+esc(R.live)+((R.regles||[]).filter(function(r){return r.label==='PARTAGE'}).map(function(r){return ' · '+esc(r.value)}).join(''))+(R.jour1?' · un payout chaque jour':'')+'</span></div>':'')
        +'</div></section>';
        // L'achat : au prix du comparateur (avec le code officiel quand il y en a un), dans la comptabilité.
        if(R.prix>0)h+='<section class="tvn-gr"><div class="tvn-gr-b"><button type="button" class="tvn-li tvn-sw-l" role="switch" aria-checked="'+TVN.achat+'" data-f="achat" onclick="TVN.achat=!TVN.achat;tvnRendre()">'
          +'<span class="tvn-li-t"><b>Ajouter l’achat à ta comptabilité</b><em>'+tvnUsd(R.prix)+' · le prix du comparateur'+(R.code?', code '+esc(R.code):'')+'</em></span>'
          +'<span class="tvn-sw'+(TVN.achat?' on':'')+'" aria-hidden="true"><i></i></span></button></div></section>';
      }
    }
  }
  h+=(TVN.msg?'<p class="tvn-msg" role="alert">'+esc(TVN.msg)+'</p>':'')+'</div>';
  // Le pied : l'action principale (la capsule teintée d'or), « Pas maintenant », « Ignorer ce compte ».
  var peut=TVN.mode==='lie'?!!TVN.lie:!!tvnReglages();
  h+='<footer class="tvn-pied">'
    +'<button type="button" class="tvn-verre tvn-ign" data-f="ign" onclick="tvnIgnorer()" data-tip="Minotor ne le proposera plus">Ignorer ce compte</button>'
    +'<span class="tvn-pied-d"><button type="button" class="tvn-verre" data-f="plus-tard" onclick="tvnFermer()">Pas maintenant</button>'
    +'<button type="button" class="tvn-or" data-f="ok" onclick="'+(TVN.mode==='lie'?'tvnRelier()':'tvnCreer()')+'"'+(peut?'':' disabled')+'>'+(tvnSF('link')||'')+'<span>'+(TVN.mode==='lie'?'Relier':'Créer et relier')+'</span></button></span>'
  +'</footer>';
  box.innerHTML=h;
  if(foc){var e=box.querySelector('[data-f="'+foc+'"]');if(e&&!e.disabled)try{e.focus({preventScroll:true})}catch(_){}}
}
// Le défaut de l'achat suit la phase et le prix : un challenge acheté, oui ; un financé ou un live, non.
function tvnAchatAuto(){var R=tvnReglages();TVN.achat=TVN.type==='challenge'&&!!(R&&R.prix>0)}
// « Il existe déjà » : les comptes Minotor qui ne sont reliés à aucun compte Tradovate, par phase.
function tvnLieHTML(){
  var d=getUserData()||{}, A=d.accounts||{}, h='';
  var noms=Object.keys(A).filter(function(n){return !A[n].tvx&&(A[n].state||'active')==='active'});
  if(!noms.length)return '<p class="tvn-gr-p">Tous tes comptes en cours sont déjà reliés : crée celui-ci.</p>';
  [['challenge','Challenges'],['funded','Financés et Live']].forEach(function(x){
    var L=noms.filter(function(n){return (A[n].phase||'challenge')===x[0]});if(!L.length)return;
    h+='<section class="tvn-gr"><h3 class="tvn-gr-t">'+x[1]+'</h3><div class="tvn-gr-b" role="radiogroup" aria-label="'+x[1]+'">'
      +L.map(function(n){var a=A[n],on=TVN.lie===n;
        return tvnRadio('l-'+n,on,"TVN.lie='"+esc(n).replace(/'/g,"\\'")+"';tvnRendre()",'<span class="tvn-lg">'+(typeof fLogo==='function'?fLogo(a.propFirm||''):'')+'</span>'
          +'<span class="tvn-li-t"><b>'+esc(typeof nomDe==='function'?nomDe(n):n)+'</b><em>'+esc((a.propFirm&&a.propFirm!=='—'?a.propFirm:'')+(a.size?' · '+(typeof tailleLabel==='function'?tailleLabel(Number(a.size)):a.size):''))+'</em></span>'
          +'<span class="tvn-coche" aria-hidden="true">'+(on?tvnSF('checkmark'):'')+'</span>','tvn-li tvn-lr')}).join('')
    +'</div></section>';
  });
  return h;
}

/* ── Les gestes ── */
async function tvnCreer(){
  if(!tvnVoir())return;
  var f=tvnFirme(TVN.f),p=tvnFormule(),t=tvnTaille(),R=tvnReglages(),cle=TVN.cle;
  if(!f||!p||!t||!R){TVN.msg='Choisis la prop firm, la formule et la taille.';tvnRendre();return}
  var d=getUserData(), avant={};Object.keys(d.accounts||{}).forEach(function(k){avant[k]=1});
  // Le compte passe par l'assistant (« + Ajouter compte ») : le même compte, ses règles et son achat, sans rien ressaisir.
  if(typeof addAccount!=='function'||typeof createAccountFromWizard!=='function'||typeof wcfChoisir!=='function')return;
  addAccount();
  wizState.type=TVN.type;
  wcfChoisir('f',f.id);wcfChoisir('p',p.id);wcfChoisir('t',Number(t.t));
  wizState.name=String((TVN.c&&TVN.c.nickname)||'').trim().slice(0,40);
  wizState.achat=!!TVN.achat&&R.prix>0;
  createAccountFromWizard();
  var crees=Object.keys(getUserData().accounts||{}).filter(function(k){return !avant[k]});
  if(!crees.length){TVN.msg='Le compte n’a pas pu être créé.';tvnRendre();return}
  var k=crees[0], ph=TVN.type;
  tvnFermer(true);
  if(typeof tvxLierCle==='function')await tvxLierCle(cle,k);
  // Le nouveau compte, à sa place dans Mes comptes.
  try{if(typeof openPhase==='function')openPhase(ph)}catch(_){}
  tvnRetirerNotif(cle);
  tvnBulle('Compte créé et relié · '+(typeof nomDe==='function'?nomDe(k):k),TVN.achat&&R.prix>0?'Son achat ('+tvnUsd(R.prix)+') est dans ta comptabilité. Ses trades arriveront tout seuls.':'Ses trades arriveront tout seuls.');
}
async function tvnRelier(){
  if(!tvnVoir())return;
  var cle=TVN.cle,k=TVN.lie;if(!k)return;
  tvnFermer();
  if(typeof tvxLierCle==='function')await tvxLierCle(cle,k);
  tvnRetirerNotif(cle);
  tvnBulle('Compte relié · '+(typeof nomDe==='function'?nomDe(k):k),'Ses trades arriveront tout seuls.');
}
async function tvnIgnorer(){
  if(!tvnVoir())return;
  var cle=TVN.cle;tvnFermer();
  if(typeof tvxIgnorer==='function')await tvxIgnorer(cle);
  tvnRetirerNotif(cle);
}
function tvnRetirerNotif(cle){
  var d=getUserData();if(!d||typeof notifEtat!=='function')return;
  var N=notifEtat(d),n=(N.liste||[]).length;N.liste=(N.liste||[]).filter(function(x){return x.id!=='tvn-'+cle});
  if(N.liste.length!==n){if(typeof notifSauver==='function')notifSauver(d);if(typeof notifBadge==='function')notifBadge()}
}
// La bulle de la synchro (#tvx-banc, sync.js), au même style.
function tvnBulle(t,s){
  var banc=document.getElementById('tvx-banc');
  if(!banc){banc=document.createElement('div');banc.id='tvx-banc';banc.setAttribute('aria-live','polite');document.body.appendChild(banc)}
  var el=document.createElement('div');el.className='tvx-toast';
  el.innerHTML='<span class="tvx-toast-logo"></span><div><b>'+esc(t)+'</b>'+(s?'<span>'+esc(s)+'</span>':'')+'</div>';
  banc.appendChild(el);requestAnimationFrame(function(){el.classList.add('vu')});
  setTimeout(function(){el.classList.remove('vu');setTimeout(function(){el.remove()},400)},7000);
}
