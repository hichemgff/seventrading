/* ═══ ADMIN : les fiches des prop firms ═══
   Une firme = un document firmes/{id}. On édite une copie de travail ;
   « Enregistrer » l'écrit d'un coup, met majLe à jour et garde une copie
   dans firmesHisto pour pouvoir revenir en arrière. Tant que Firestore est
   vide, le premier enregistrement y publie d'abord toutes les données de
   départ : le comparateur lit soit Firestore en entier, soit rien. */
var cpfAdm={onglet:'pilotage',edit:null,id:'',sec:'infos',pE:0,pF:0,msg:'',msgT:'',sale:false,histo:null,occupe:false};
var CPF_REGLES_FS='match /firmes/{id} {\n  allow read: if request.auth != null;\n  allow write: if request.auth != null\n    && request.auth.token.email in [\'hichemgff@gmail.com\', \'eyniss.bouzned@gmail.com\'];\n}\nmatch /firmesHisto/{id} {\n  allow read, write: if request.auth != null\n    && request.auth.token.email in [\'hichemgff@gmail.com\', \'eyniss.bouzned@gmail.com\'];\n}';

function cpfAdmOnglet(o){
  cpfAdm.onglet=o;
  document.querySelectorAll('.cpf-adm-tabs button').forEach(function(b){b.classList.toggle('on',b.dataset.o===o);b.setAttribute('aria-selected',b.dataset.o===o)});
  var a=document.getElementById('admin-host'), c=document.getElementById('cpf-adm'), x=document.getElementById('adm-plus');
  if(a)a.style.display=o==='comptes'?'':'none';
  if(c)c.style.display=o==='firmes'?'':'none';
  if(x)x.style.display=(o!=='comptes'&&o!=='firmes')?'':'none';
  if(o==='comptes'&&typeof renderAdmin==='function'){renderAdmin();if(typeof admCharger==='function'&&!adm.charge)admCharger()}
  else if(o==='firmes')cpfAdmRender();
  else if(typeof admRender==='function')admRender();
  if(typeof admNavCentrer==='function')admNavCentrer();
}
function cpfAdmCopie(x){return JSON.parse(JSON.stringify(x))}
function cpfAdmMsg(t,type){cpfAdm.msg=t;cpfAdm.msgT=type||'ok';cpfAdmRender()}
function cpfAdmRender(){
  var host=document.getElementById('cpf-adm');
  if(!host||cpfAdm.onglet!=='firmes')return;
  if(typeof adminAutorise==='function'&&!adminAutorise()){host.innerHTML='';return}
  cpfCharger();
  var y=window.scrollY;
  host.innerHTML='<div class="cpf-adm" data-casse="non">'+(cpfAdm.edit?cpfAdmEditeur():cpfAdmListe())+'</div>';
  if(Math.abs(window.scrollY-y)>2)window.scrollTo(0,y);
}

/* ─── Les pièces : la même grammaire que « Mon profil » ───
   Cartes settings-section, titres settings-section-title, champs pf-champ,
   boutons settings-btn. Aucun contrôle natif : interrupteurs, listes de choix
   et fenêtres sont dessinés ici. */
function cpfSection(titre,corps,sous,cls){
  return '<section class="settings-section pf-sec cpf-adm-sec '+(cls||'')+'" data-casse="non"><div class="settings-section-title">'+titre+'</div>'
    +(sous?'<p class="cpf-adm-n">'+sous+'</p>':'')+corps+'</section>';
}
function cpfBtn(txt,js,genre,attr){
  var c=genre==='ok'?'settings-btn settings-btn-primary':genre==='danger'?'settings-btn cpf-danger':'settings-btn';
  return '<button type="button" class="'+c+'" onclick="'+js+'"'+(attr||'')+'>'+txt+'</button>';
}
function cpfInter(on,js,txt,attr){
  return '<button type="button" role="switch" aria-checked="'+!!on+'" class="cpf-sw'+(on?' on':'')+'" onclick="'+js+'"'+(attr||'')+'><i aria-hidden="true"></i>'+(txt?'<span>'+esc(txt)+'</span>':'')+'</button>';
}
function cpfChoixHTML(p,opts,v,cls){
  var o=opts.find(function(x){return String(x[0])===String(v)})||opts[0]||['',''];
  return '<button type="button" class="cpf-choix '+(cls||'')+'" data-p="'+esc(p)+'" data-o="'+esc(JSON.stringify(opts))+'" onclick="cpfChoix(this)" aria-haspopup="listbox">'
    +'<span>'+esc(o[1])+'</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg></button>';
}
/* La liste d'un cpf-choix : un menu en verre posé sous le bouton. */
function cpfChoixFermer(){var m=document.getElementById('cpf-choix-pop');if(m)m.remove()}
function cpfChoix(btn){
  if(document.getElementById('cpf-choix-pop')){cpfChoixFermer();return}
  var opts=JSON.parse(btn.getAttribute('data-o')), p=btn.getAttribute('data-p'), v=cpfAdmGet(cpfAdm.edit,p);
  var m=document.createElement('div'); m.id='cpf-choix-pop'; m.className='cpf-zone'; m.setAttribute('data-casse','non');
  m.innerHTML='<div class="cpf-pop cpf-choix-l" role="listbox">'+opts.map(function(o,i){
    return '<button type="button" role="option" aria-selected="'+(String(o[0])===String(v))+'" class="cpf-opt'+(String(o[0])===String(v)?' on':'')+'" data-i="'+i+'"><span class="cpf-radio" aria-hidden="true"></span><span class="cpf-opt-l">'+esc(o[1])+'</span></button>';
  }).join('')+'</div>';
  m.dataset.y=window.scrollY; document.body.appendChild(m);
  var l=m.firstChild, r=btn.getBoundingClientRect();
  l.style.position='fixed'; l.style.minWidth=Math.max(r.width,170)+'px';
  var h=l.offsetHeight, top=r.bottom+6; if(top+h>innerHeight-8)top=Math.max(8,r.top-h-6);
  l.style.top=top+'px'; l.style.left=Math.min(r.left,innerWidth-l.offsetWidth-8)+'px';
  l.addEventListener('click',function(e){
    var b=e.target.closest('[data-i]'); if(!b)return;
    cpfAdmSetP(cpfAdm.edit,p,opts[+b.dataset.i][0]); cpfAdmSale(); cpfChoixFermer(); cpfAdmRender();
  });
  var bon=l.querySelector('.on')||l.querySelector('button'); if(bon)bon.focus();
}
document.addEventListener('mousedown',function(e){if(!(e.target.closest&&e.target.closest('#cpf-choix-pop,.cpf-choix')))cpfChoixFermer()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')cpfChoixFermer()});
window.addEventListener('scroll',function(){var m=document.getElementById('cpf-choix-pop');if(m&&Math.abs(window.scrollY-(+m.dataset.y||0))>40)cpfChoixFermer()},{passive:true});

/* Une fenêtre de l'application (modal-overlay / modal), jamais celle du navigateur.
   Renvoie une promesse : true / les valeurs des champs, ou null si on annule. */
function cpfDialogue(o){
  return new Promise(function(resoudre){
    var ov=document.createElement('div'); ov.className='modal-overlay cpf-dlg active'; ov.setAttribute('data-casse','non');
    var champs=(o.champs||[]).map(function(c){
      return '<label class="pf-champ pf-large">'+esc(c.l)+'<input data-k="'+esc(c.k)+'" value="'+esc(c.v||'')+'" placeholder="'+esc(c.ph||'')+'" autocomplete="off" spellcheck="false">'+(c.aide?'<em>'+esc(c.aide)+'</em>':'')+'</label>';
    }).join('');
    ov.innerHTML='<div class="modal cpf-dlg-m" role="dialog" aria-modal="true" aria-label="'+esc(o.titre)+'">'
      +'<div class="modal-header"><div><div class="modal-title">'+esc(o.titre)+'</div>'+(o.sous?'<div class="modal-sub">'+esc(o.sous)+'</div>':'')+'</div>'
      +'<button type="button" class="modal-close" data-x aria-label="Fermer">×</button></div>'
      +'<div class="modal-body">'+(o.texte?'<p class="cpf-dlg-t">'+esc(o.texte)+'</p>':'')+(champs?'<div class="pf-grille">'+champs+'</div>':'')
      +'<p class="cpf-dlg-err" role="alert"></p><div class="pf-pied">'
      +(o.seul?'':'<button type="button" class="settings-btn" data-x>'+esc(o.annuler||'Annuler')+'</button>')
      +'<button type="button" class="settings-btn '+(o.danger?'cpf-danger':'settings-btn-primary')+'" data-ok>'+esc(o.ok||'Valider')+'</button></div></div></div>';
    document.body.appendChild(ov);
    var err=ov.querySelector('.cpf-dlg-err');
    function fin(v){ov.remove();document.removeEventListener('keydown',kd,true);resoudre(v)}
    function valider(){
      if(!o.champs){fin(true);return}
      var r={};ov.querySelectorAll('input[data-k]').forEach(function(i){r[i.dataset.k]=i.value.trim()});
      var e=o.verifier?o.verifier(r):''; if(e){err.textContent=e;return}
      fin(r);
    }
    function kd(e){if(e.key==='Escape'){e.stopPropagation();fin(null)}else if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();valider()}}
    document.addEventListener('keydown',kd,true);
    ov.addEventListener('click',function(e){if(e.target===ov||e.target.closest('[data-x]'))fin(null);else if(e.target.closest('[data-ok]'))valider()});
    if(o.surSaisie)ov.addEventListener('input',function(e){o.surSaisie(e.target,ov)});
    var f=ov.querySelector('input')||ov.querySelector('[data-ok]'); setTimeout(function(){f.focus()},30);
  });
}

function cpfAdmEtat(){
  var n=(cpfDonnees().firmes||[]).length;
  if(cpf.err==='permission-denied')return '<div class="cpf-adm-alert bad"><b>Firestore refuse la lecture de la collection « firmes ».</b><p>Le comparateur tourne sur les données de départ intégrées à la page. Pour pouvoir enregistrer, ajoute ces règles dans la console Firebase (Firestore → Règles) :</p><pre>'+esc(CPF_REGLES_FS)+'</pre>'+cpfBtn('Copier les règles','cpfCopierTexte(CPF_REGLES_FS)')+'</div>';
  if(cpf.err)return '<div class="cpf-adm-alert bad"><b>Erreur de lecture :</b> '+esc(cpf.err)+'</div>';
  if(cpf.src==='firestore'&&cpfAdmReleveNeuf())return cpfAdmReleveHTML();
  if(cpf.src==='firestore')return '<div class="cpf-adm-alert ok"><b>Données en ligne</b> · '+n+' firme'+(n>1?'s':'')+' dans Firestore. Chaque enregistrement est visible tout de suite dans le comparateur, sans redéploiement.</div>';
  return '<div class="cpf-adm-alert warn"><b>Firestore est encore vide.</b> Le comparateur affiche les '+n+' firmes de départ intégrées à la page (relevé du '+esc(cpfDateFr(cpfDonnees().releve))+'). Publie-les pour pouvoir les modifier ; le premier enregistrement le fait aussi automatiquement.'
    +'<div>'+cpfBtn('Publier les données de départ','cpfAdmPublierDepart()','ok',cpfAdm.occupe?' disabled':'')+'</div></div>';
}
/* ─── Un nouveau relevé de mapropfirm intégré à la page, plus récent que Firestore ───
   On n'y prend que les prix et les promos des tailles qui existent des deux côtés ;
   une promo portant un code saisi dans l'admin (absent du relevé) est gardée. */
function cpfAdmReleveNeuf(){return (Number(CPF_DEPART.releveV)||1)>(Number(cpf.meta&&cpf.meta.releveV)||1)}
function cpfAdmEcartsReleve(){
  var C=['prix','promo','code','codeCache','remise','fin'], R=[];
  (cpf.d&&cpf.d.firmes||[]).forEach(function(f){
    var d=CPF_DEPART.firmes.find(function(x){return x.id===f.id}); if(!d)return;
    var codesD={};(d.codesReleve||[]).forEach(function(c){codesD[c]=1});(d.evals||[]).forEach(function(p){(p.tailles||[]).forEach(function(l){if(l.code)codesD[l.code]=1})});
    var n=0, copie=cpfAdmCopie(f);
    (copie.evals||[]).forEach(function(p){
      var pd=(d.evals||[]).find(function(x){return x.id===p.id}); if(!pd)return;
      var vu={};
      (p.tailles||[]).forEach(function(l){
        var i=vu[l.t]=(vu[l.t]||0), ld=(pd.tailles||[]).filter(function(x){return x.t===l.t})[i]; vu[l.t]++;
        if(!ld)return;
        var siens=l.code&&!codesD[l.code]&&l.code!=='ANT';   // un code de l'admin : sa promo reste
        (siens?['prix']:C).forEach(function(k){
          var v=k==='codeCache'?!!ld[k]:ld[k]==null?(k==='promo'?null:''):ld[k], o=k==='codeCache'?!!l[k]:l[k]==null?'':l[k];
          if(o!==(v==null?'':v)){l[k]=v;n++}});
      });
    });
    if(n)R.push({id:f.id,nom:f.nom,n:n,fiche:copie});
  });
  return R;
}
function cpfAdmReleveHTML(){
  var E=cpfAdmEcartsReleve(), n=E.reduce(function(s,x){return s+x.n},0);
  return '<div class="cpf-adm-alert warn"><b>Nouveau relevé de mapropfirm.fr ('+esc(cpfDateFr(CPF_DEPART.releve))+').</b> '
    +(E.length?n+' prix ou promo'+(n>1?'s':'')+' diffèrent chez '+E.map(function(x){return x.nom}).join(', ')+'. La mise à jour ne touche qu’aux prix et aux promos ; les promos avec un code que tu as saisi restent.'
      :'Tes fiches ont déjà ces prix.')
    +'<div>'+cpfBtn(E.length?'Mettre à jour les prix':'Marquer comme à jour','cpfAdmAppliquerReleve()','ok',cpfAdm.occupe?' disabled':'')+'</div></div>';
}
async function cpfAdmAppliquerReleve(){
  var E=cpfAdmEcartsReleve();
  if(E.length&&!await cpfDialogue({titre:'Mettre à jour les prix ?',texte:E.map(function(x){return x.nom+' ('+x.n+')'}).join(', ')+'. Chaque fiche est copiée dans l’historique avant d’être modifiée.',ok:'Mettre à jour'}))return;
  cpfAdm.occupe=true;cpfAdmRender();
  try{
    var F=window.fbFns;
    for(var i=0;i<E.length;i++){
      var fiche=cpfAdmPropre(E[i].fiche); fiche.majLe=cpfAujourdhui();
      await cpfAdmEcrire(E[i].id,fiche);
      try{await F.addDoc(F.collection(window.fbDb,'firmesHisto'),{id:E[i].id,date:Date.now(),par:(currentUser&&currentUser.email)||'',fiche:JSON.stringify(fiche),releve:CPF_DEPART.releve})}catch(e){}
    }
    await F.setDoc(F.doc(window.fbDb,'firmes','_meta'),Object.assign({},cpf.meta||{},{releve:CPF_DEPART.releve,releveV:CPF_DEPART.releveV||1,plateformes:(cpf.meta&&cpf.meta.plateformes)||CPF_DEPART.plateformes}));
    cpfAdm.occupe=false; await cpfCharger(true);
    cpfAdmMsg(E.length?E.length+' fiche'+(E.length>1?'s':'')+' mise'+(E.length>1?'s':'')+' à jour : les prix sont ceux de mapropfirm.fr.':'Relevé marqué comme appliqué.');
  }catch(e){cpfAdm.occupe=false;cpfAdmMsg('Erreur : '+(e.code||e.message),'bad')}
}
/* ─── Les correctifs des règles (14 octobre 2026, demande de l'utilisateur : « ajoute le », le minimum de 500 $ par payout
   d'Apex, absent du texte du plafond) : une règle corrigée dans les données de départ (firmes.json) se pose aussi dans
   Firestore, une seule fois, par le premier admin qui ouvre l'app — la fiche d'avant est copiée dans l'historique,
   puis _meta.correctifs retient le correctif. Un correctif ne touche que son champ, et seulement là où il manque : un
   texte déjà corrigé (ou modifié depuis dans l'admin) reste tel quel. ─── */
// Les prop firms de PropFirmMatch ajoutées au comparateur le 24 octobre 2026 (le correctif pfm-2026-10-24 les pose dans Firestore).
var CPF_PFM_NOUVELLES=[
  'aquafunded-futures','aquafunded','atmos-funded','audacity-capital','bem-funding','blue-guardian-futures','blueberry-funded',
  'blueberry-futures','brightfunded','city-traders-imperium','e8-futures','e8-perpetuals','earn2trade','finotive-funding',
  'finotive-futures','fintokei','for-traders-crypto','for-traders','ftmo-futures','funded-futures-family','funded-trading-plus',
  'fundedelite','futureselite','goat-funded-futures','goat-funded-trader','hola-prime-futures','hola-prime','instant-funding',
  'kraken-prop','lark-funding','leveraged','ment-funding','moneta-funded','my-funded-perps','nordic-funder','orion-funded','propr',
  'rzr-funded','the-trading-pit-futures','the-trading-pit','thinkcapital','top-one-futures','top-one-trader','tradeify-fx',
  'traders-launch','wencrypto','wsfunded','ylos-trading'
];
var CPF_CORRECTIFS=[
  {id:'apex-min-500',firme:'apex',type:'finances',champ:'cap',note:'Apex : minimum de 500 $ par demande de payout',
   manque:function(v){return !/\bmin\b/i.test(String(v||''))},corrige:function(v){return String(v||'').trim()+' - min $500'}},
  /* Les jours d'un payout (14 octobre 2026, demande de l'utilisateur : « Lucid, 5 jours de trading à 150 $ sur le 50K ») :
     les règles relues dans le centre d'aide de Lucid et de Tradeify. depart = {formule: {champ: ancien texte}} — un champ
     qui a encore l'ancien texte (celui de mapropfirm) prend celui des données de départ, taille par taille. */
  {id:'lucid-2026-10',firme:'lucid',type:'finances',note:'Lucid : 5 jours gagnants au minimum de la taille (Flex), objectif de profit (Pro, Direct), plafonds et minimum de 500 $, cycle en gain',
   depart:{flex:{frequence:/^\s*5 jours gagnants min\/cycle\s*$/i,cap:/^\s*50%\s*\/\s*cycle\s*$/i},
     direct:{frequence:/jours profitables/i,cap:/^(?![\s\S]*\bmin\b)/i,buffer:/^\s*buffer requis\s*$/i},
     pro:{frequence:/tous les 3 jours/i,cap:/^(?![\s\S]*\bmin\b)/i},
     'daily-dll':{frequence:/^\s*quotidien \(après buffer\)\s*$/i},'daily-no-dll':{frequence:/^\s*quotidien \(après buffer\)\s*$/i}}},
  {id:'tradeify-select-2026-10',firme:'tradeify',type:'finances',note:'Tradeify Select : le minimum d’un jour gagnant (Flex), cycle en gain',
   depart:{'select-flex':{frequence:/^\s*5 jours gagnants\/cycle\s*$/i},'select-daily':{frequence:/^\s*quotidien \(après buffer\)\s*$/i}}},
  /* Le swing (18 octobre 2026, demande de l'utilisateur : « sur le mode swing, que le comparateur s'adapte aux prop firms
     qui permettent le swing », relevé sur propfirmmatch.com et les règles officielles) : ce que chaque formule dit de la
     nuit et du week-end (swing), ce que la firme en dit (swingNote, swingSrc), la clôture de Take Profit Trader (16:55 à
     New York, fermeture d'office : 22h55, plus 23h00) et de Tradeify (16:45 à New York : 22h45, plus 22h59), et les trois
     firmes de swing qui manquent à Firestore, posées telles que dans les données de départ. Un champ déjà rempli dans Firestore (par l'admin) reste tel quel. */
  {id:'swing-2026-10',note:'Swing : la nuit et le week-end des formules, trois firmes de swing, la clôture de Take Profit Trader et de Tradeify',
   ajoute:['daytraders','the5ers-futures','elite-trader-funding'],flat:{tpt:/^\s*23h00\s*$/,tradeify:/^\s*22h59\s*$/},
   poser:function(c,f,dep){
     var n=0;
     ['evals','finances'].forEach(function(t){(f[t]||[]).forEach(function(pl){
       var d=(dep[t]||[]).find(function(x){return x.id===pl.id});
       if(d&&d.swing&&!pl.swing){pl.swing=JSON.parse(JSON.stringify(d.swing));n++}
     })});
     ['swingNote','swingSrc'].forEach(function(k){if(dep[k]&&!f[k]){f[k]=dep[k];n++}});
     if(c.flat[f.id]&&c.flat[f.id].test(String(f.flat||''))&&dep.flat&&dep.flat!==f.flat){f.flat=dep.flat;n++}
     return n;
   }},
  /* Les deux comparateurs (19 octobre 2026, demande de l'utilisateur : « dissocier les prop firms swing et scalping », « que le
     comparateur swing apparaisse que sur le mode swing et vice versa », « des prop firms forex, ce que les swingeurs ont
     l'habitude de trader ») : les prop firms de forex et de CFD (marche:'forex') ajoutées à Firestore telles que dans les
     données de départ, les programmes du swing seul (swingSeul : The5ers Futures, Diamond Hands d'Elite Trader Funding) marqués
     là où ils ne le sont pas, et les plateformes du forex (MetaTrader, cTrader…) ajoutées à _meta. Il s'appelait d'abord
     « forex-2026-10 » (les trois premières firmes, montrées sur l'aperçu de la branche) : sous ce nouveau nom, il ajoute aussi les
     firmes venues ensuite, même là où le premier a déjà été posé (seules celles qui manquent sont écrites). */
  {id:'forex-2026-10-19',note:'Les prop firms de forex et de CFD du comparateur Swing, et les programmes du swing seul',plateformes:true,
   ajoute:function(){return ((typeof CPF_DEPART!=='undefined'&&CPF_DEPART.firmes)||[]).filter(function(x){return x.marche==='forex'}).map(function(x){return x.id})},
   poser:function(c,f,dep){
     var n=0;
     if(dep.swingSeul&&!f.swingSeul){f.swingSeul=true;n++}
     if(dep.marche&&!f.marche){f.marche=dep.marche;n++}
     ['evals','finances'].forEach(function(t){(f[t]||[]).forEach(function(pl){
       var d=(dep[t]||[]).find(function(x){return x.id===pl.id});
       if(d&&d.swingSeul&&!pl.swingSeul){pl.swingSeul=true;n++}
     })});
     return n;
   }},
  /* Le drawdown trailing sur le solde (19 octobre 2026, demande de l'utilisateur : « rajoute le terme en plus pour le
     drawdown ») : les tailles des formules qui suivent le plus haut solde clôturé (après chaque trade fermé, sans les gains
     latents) passent de TRAIL à BALANCE, là où les données de départ le disent et où Firestore dit encore TRAIL. */
  {id:'dd-solde-2026-10',note:'Le drawdown trailing sur le solde (BALANCE) des formules qui suivent le plus haut solde clôturé',
   poser:function(c,f,dep){
     var n=0;
     ['evals','finances'].forEach(function(t){(f[t]||[]).forEach(function(pl){
       var d=(dep[t]||[]).find(function(x){return x.id===pl.id});if(!d)return;
       (pl.tailles||[]).forEach(function(l){
         var ld=(d.tailles||[]).find(function(x){return Number(x.t)===Number(l.t)});
         if(ld&&ld.ddType==='BALANCE'&&l.ddType==='TRAIL'){l.ddType='BALANCE';n++}
       });
     })});
     return n;
   }},
  /* Les marchés (19 octobre 2026, demande de l'utilisateur : « est-ce que les scalpeurs tradent sur forex / CFD ? », « on
     devrait rajouter les prop firms crypto ») : le forex et la crypto sont aussi au comparateur du mode Scalping. Il ajoute les
     formules qui se ferment chaque soir une fois financé (FundingPips sans l'option Swing, E8 Signature), marque les comptes du
     swing seul (le compte Swing de FTMO, Alpha Swing, FundingPips avec l'option), pose la clôture de FundingPips (22h45, plus
     22h59) et d'E8 (22h00), remplace les textes qui disent encore l'ancien (empreinte), pose ce que les firmes de forex et de
     crypto disent du scalping là où rien n'est écrit, ajoute les prop firms crypto et leurs plateformes. */
  {id:'marches-2026-10',note:'Le forex et la crypto au comparateur Scalping : formules fermées chaque soir, swing seul, clôtures, scalping, prop firms crypto',plateformes:true,
   ajoute:function(){return ((typeof CPF_DEPART!=='undefined'&&CPF_DEPART.firmes)||[]).filter(function(x){return x.marche==='crypto'}).map(function(x){return x.id})},
   formules:{fundingpips:['2-step-standard','2-step-pro','2-step-flex','1-step-flex'],'e8-markets':['signature']},
   flat:{fundingpips:/^\s*22h59\s*$/,'e8-markets':/^\s*$/},
   textes:{fundingpips:{source:'14w53cd','guide.intro':'1s703gz'},'e8-markets':{source:'5oamqd','guide.intro':'1m3wrzp'}},
   poser:function(c,f,dep){
     var n=0, cp=function(x){return JSON.parse(JSON.stringify(x))};
     // les formules qui manquent, à leur place dans l'ordre des données de départ
     (c.formules[f.id]||[]).forEach(function(pid){['evals','finances'].forEach(function(t){
       var L=f[t]=f[t]||[], D=(dep[t]||[]).map(function(x){return x.id}), d=(dep[t]||[]).find(function(x){return x.id===pid});
       if(!d||L.some(function(x){return x.id===pid}))return;
       var pos=L.length;
       for(var j=D.indexOf(pid)+1;j<D.length;j++){var k=L.map(function(x){return x.id}).indexOf(D[j]);if(k>=0){pos=k;break}}
       L.splice(pos,0,cp(d));n++;
     })});
     ['evals','finances'].forEach(function(t){(f[t]||[]).forEach(function(pl){
       var d=(dep[t]||[]).find(function(x){return x.id===pl.id});
       if(d&&d.swingSeul&&!pl.swingSeul){pl.swingSeul=true;n++}
     })});
     if(c.flat[f.id]&&c.flat[f.id].test(String(f.flat||''))&&dep.flat&&dep.flat!==f.flat){f.flat=dep.flat;n++}
     var T=c.textes[f.id];
     if(T)Object.keys(T).forEach(function(p){
       var v=cpfAdmGet(f,p), nv=cpfAdmGet(dep,p);
       if(nv!=null&&cpfEmpreinte(v)===T[p]&&JSON.stringify(v)!==JSON.stringify(nv)){cpfAdmSetP(f,p,cp(nv));n++}
     });
     // ce que les firmes de forex et de crypto disent du scalping : là où rien n'est écrit (un style de l'admin reste)
     if(dep.marche&&dep.marche!=='futures'){
       if(dep.scalping&&!String(f.scalping||'').trim()){f.scalping=dep.scalping;n++}
       // les styles qui manquent, à leur place dans l'ordre des données de départ (devant les annonces, déjà décrites)
       var L=f.styles=f.styles||[], cle=function(s){return String(s&&s.l||'').toLowerCase()}, D=(dep.styles||[]).map(cle);
       (dep.styles||[]).forEach(function(s,i){
         if(L.some(function(x){return cle(x)===cle(s)}))return;
         var pos=L.length;
         for(var j=i+1;j<D.length;j++){var k=L.map(cle).indexOf(D[j]);if(k>=0){pos=k;break}}
         L.splice(pos,0,cp(s));n++;
       });
       if(dep.guide&&dep.guide.scalping&&f.guide&&!f.guide.scalping){f.guide.scalping=cp(dep.guide.scalping);n++}
     }
     return n;
   }},
  /* Le classement par popularité (24 octobre 2026, demande de l'utilisateur : « refais le classement des prop firms », « Static, je
     ne la connais pas ») : la popularité de chaque firme (pop, relevée sur PropFirmMatch, qui fait avec les avis Trustpilot le
     classement par défaut du comparateur) posée là où elle manque. */
  {id:'pop-2026-10-24',note:'La popularité des prop firms (le classement par défaut du comparateur)',
   poser:function(c,f,dep){
     if(dep.pop!=null&&dep.pop!==''&&(f.pop==null||f.pop==='')){f.pop=dep.pop;return 1}
     return 0;
   }},
  /* Les prop firms de PropFirmMatch qui manquaient (24 octobre 2026, demande de l'utilisateur : « rajoute les mêmes firmes que
     PropFirmMatch ») : relevées sur leurs sites officiels, ajoutées telles que dans les données de départ (CPF_PFM_NOUVELLES), et
     leurs plateformes dans _meta (sans écraser un nom choisi dans l'admin). Rien d'autre n'est réécrit. */
  {id:'pfm-2026-10-24',note:'Les prop firms de PropFirmMatch qui manquaient (futures, forex et CFD, crypto)',plateformes:true,
   ajoute:function(){return CPF_PFM_NOUVELLES.slice()},
   poser:function(){return 0}}
];
// L'empreinte d'un texte (pour reconnaître un champ qui dit encore l'ancien texte, sans le recopier ici)
function cpfEmpreinte(v){var s=JSON.stringify(v==null?null:v),h=5381;for(var i=0;i<s.length;i++){h=((h<<5)+h+s.charCodeAt(i))|0}return (h>>>0).toString(36)}
// Ce qu'un correctif vient d'écrire, gardé dans la copie lue (le suivant part de là, pas de la fiche d'avant)
function cpfCorrPoser(id,fiche){
  var L=cpf.d.firmes||(cpf.d.firmes=[]), v=Object.assign({},fiche,{id:id}), i=L.map(function(x){return x.id}).indexOf(id);
  if(i>=0)L[i]=v;else L.push(v);
}
// Un champ des données de départ (firmes.json) : la firme, la formule, la taille.
function cpfDepartVal(firme,type,plan,taille,champ){
  var f=((CPF_DEPART&&CPF_DEPART.firmes)||[]).find(function(x){return x.id===firme}), p=f&&(f[type]||[]).find(function(x){return x.id===plan});
  var t=p&&(p.tailles||[]).find(function(x){return Number(x.t)===Number(taille)});
  return t&&t[champ]!=null?t[champ]:null;
}
function cpfCorriger(c,copie){
  var n=0;
  (copie[c.type]||[]).forEach(function(pl){
    var dp=c.depart&&c.depart[pl.id];
    if(c.depart&&!dp)return;
    (pl.tailles||[]).forEach(function(t){
      if(dp){Object.keys(dp).forEach(function(ch){
        if(!dp[ch].test(String(t[ch]==null?'':t[ch])))return;
        var v=cpfDepartVal(c.firme,c.type,pl.id,t.t,ch);
        if(v!=null&&v!==t[ch]){t[ch]=v;n++}
      })}
      else if(c.manque(t[c.champ])){t[c.champ]=c.corrige(t[c.champ]);n++}
    });
  });
  return n;
}
async function cpfCorrectifs(){
  if(cpf.corrEnCours||cpf.src!=='firestore'||!cpf.d||typeof adminAutorise!=='function'||!adminAutorise())return;
  var faits=(cpf.meta&&Array.isArray(cpf.meta.correctifs))?cpf.meta.correctifs:[], F=window.fbFns, poses=[], ecrits=0, metaPlus={};
  var A=CPF_CORRECTIFS.filter(function(c){return faits.indexOf(c.id)<0});
  if(!A.length||!F||!F.setDoc)return;
  cpf.corrEnCours=true;
  try{
    for(var i=0;i<A.length;i++){
      var c=A[i];
      // Un correctif qui ajoute des firmes et pose des champs sur plusieurs fiches (le swing).
      if(c.poser){
        var D=(CPF_DEPART&&CPF_DEPART.firmes)||[];
        var AJ=typeof c.ajoute==='function'?c.ajoute():(c.ajoute||[]);
        if(c.plateformes)metaPlus.plateformes=Object.assign({},(CPF_DEPART&&CPF_DEPART.plateformes)||{},(cpf.meta&&cpf.meta.plateformes)||{});
        for(var a=0;a<AJ.length;a++){
          var id=AJ[a], dep=D.find(function(x){return x.id===id});
          if(dep&&!(cpf.d.firmes||[]).some(function(x){return x.id===id})){var nf=cpfAdmPropre(dep);nf.majLe=cpfAujourdhui();await cpfAdmEcrire(id,nf);cpfCorrPoser(id,nf);ecrits++}
        }
        var FS=(cpf.d.firmes||[]).slice();
        for(var k=0;k<FS.length;k++){
          var ff=FS[k], dp=D.find(function(x){return x.id===ff.id});if(!dp)continue;
          var cp=cpfAdmCopie(ff), nn=c.poser(c,cp,dp);
          if(nn){
            try{await F.addDoc(F.collection(window.fbDb,'firmesHisto'),{id:ff.id,date:Date.now(),par:(currentUser&&currentUser.email)||'',fiche:JSON.stringify(cpfAdmPropre(ff)),note:'avant le correctif : '+c.note})}catch(e){}
            var fc=cpfAdmPropre(cp);fc.majLe=cpfAujourdhui();await cpfAdmEcrire(ff.id,fc);cpfCorrPoser(ff.id,fc);ecrits++;
          }
        }
        poses.push(c.id);continue;
      }
      var f=(cpf.d.firmes||[]).find(function(x){return x.id===c.firme});
      if(!f)continue;   // la firme n'est pas (encore) dans Firestore : rien à corriger, on regardera la prochaine fois
      var copie=cpfAdmCopie(f), n=cpfCorriger(c,copie);
      if(n){
        try{await F.addDoc(F.collection(window.fbDb,'firmesHisto'),{id:c.firme,date:Date.now(),par:(currentUser&&currentUser.email)||'',fiche:JSON.stringify(cpfAdmPropre(f)),note:'avant le correctif : '+c.note})}catch(e){}
        var fiche=cpfAdmPropre(copie); fiche.majLe=cpfAujourdhui();
        await cpfAdmEcrire(c.firme,fiche);cpfCorrPoser(c.firme,fiche);ecrits++;
      }
      poses.push(c.id);
    }
  }catch(e){console.warn('comparateur : correctif refusé',e&&(e.code||e.message))}
  // _meta ne s'écrit que si une fiche a vraiment été corrigée (sinon le contrôle, sans écriture, se refait au prochain chargement).
  if(ecrits){
    try{await F.setDoc(F.doc(window.fbDb,'firmes','_meta'),Object.assign({correctifs:faits.concat(poses)},metaPlus),{merge:true})}catch(e){}
    cpf.corrEnCours=false;await cpfCharger(true);
  }else cpf.corrEnCours=false;
}
// Le correctif part dès qu'un admin ouvre l'app (sans attendre qu'il passe par le comparateur, Cycles ou l'admin).
(function(){var k=0,t=setInterval(function(){
  if(++k>180){clearInterval(t);return}
  if(typeof currentUser==='undefined'||!currentUser||!window.fbFns||!window.fbDb||typeof adminAutorise!=='function')return;
  clearInterval(t);if(adminAutorise()&&typeof cpfCharger==='function')setTimeout(function(){cpfCharger()},6000);
},2000)})();
async function cpfAdmPublierDepart(){
  cpfAdm.occupe=true;cpfAdmRender();
  try{await cpfAdmPublierTout();cpfAdm.occupe=false;await cpfCharger(true);cpfAdmMsg('Les '+CPF_DEPART.firmes.length+' firmes de départ sont dans Firestore.')}
  catch(e){cpfAdm.occupe=false;cpfAdmMsg('Erreur : '+(e.code||e.message),'bad')}
}
function cpfCopierTexte(t){try{navigator.clipboard.writeText(t);if(typeof sfToast==='function')sfToast('Copié')}catch(e){}}
// « 6 formules » et, dessous, « 20 tailles » (une seule ligne ne tenait pas dans sa colonne)
function cpfFormulesNb(n,t){return '<span class="cpf-adm-nb">'+n+(n>1?' formules':' formule')+'<em>'+t+(t>1?' tailles':' taille')+'</em></span>'}
function cpfAdmListe(){
  var F=cpfFirmes(true), auj=cpfAujourdhui();
  var acts='<div class="cpf-adm-acts">'+cpfBtn('+ Nouvelle firme','cpfAdmNouvelle()','ok')+cpfBtn('Exporter (JSON)','cpfAdmExport()')
    +'<label class="settings-btn cpf-fichier" tabindex="0" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();this.querySelector(\'input\').click()}">Importer (JSON)<input type="file" accept="application/json,.json" hidden onchange="cpfAdmImport(this.files[0]);this.value=\'\'"></label>'
    +cpfBtn('↻ Recharger','cpfCharger(true)')+'</div>';
  var lignes='<div class="cpf-adm-t"><div class="cpf-adm-tr th"><span>Firme</span><span>Publiée</span><span>Éval</span><span>Financé</span><span>Promo</span><span>Mise à jour</span><span></span></div>'
    +F.map(function(f){
      var nE=(f.evals||[]).reduce(function(n,p){return n+(p.tailles||[]).length},0), nF=(f.finances||[]).reduce(function(n,p){return n+(p.tailles||[]).length},0);
      var pr=cpfPromoFirme(f), age=f.majLe?Math.round((Date.parse(auj)-Date.parse(f.majLe))/864e5):999, pub=f.publie!==false;
      return '<div class="cpf-adm-tr">'
        +'<span class="cpf-adm-f">'+cpfLogo(f,'sm')+'<b>'+esc(f.nom)+'</b><small>'+esc(f.id)+'</small></span>'
        +'<span>'+cpfInter(pub,'cpfAdmPublier(\''+cpfJs(f.id)+'\','+!pub+')','',cpf.src!=='firestore'?' disabled data-tip="Publie d’abord les données de départ"':' aria-label="Publiée"')+'</span>'
        +cpfFormulesNb((f.evals||[]).length,nE)+cpfFormulesNb((f.finances||[]).length,nF)
        +'<span>'+(pr?'<b class="cpf-code mini">'+esc(pr.code||(pr.cache?'code à venir':'sans code'))+'</b> '+esc(pr.remises[0]||''):'<span class="cpf-mu">—</span>')+'</span>'
        +'<span class="'+(age>60?'cpf-old':'')+'">'+(f.majLe?esc(cpfDateCourte(f.majLe)):'—')+(age>60?' · à revérifier':'')+'</span>'
        +'<span>'+cpfBtn('Modifier','cpfAdmOuvrir(\''+cpfJs(f.id)+'\')')+'</span></div>';
    }).join('')+'</div>';
  // Réorganisé (choix de l'utilisateur, 15 octobre 2026) : ce qui est à revoir d'abord, puis les firmes et leurs outils réunis,
  // puis ce que les membres font du comparateur.
  return (typeof admHeroComparateur==='function'?admHeroComparateur():'')
    +(typeof admSanteComparateur==='function'?admSanteComparateur():'')
    +cpfSection('Les firmes du comparateur',acts+cpfAdmEtat()+(cpfAdm.msg?'<div class="cpf-adm-alert '+cpfAdm.msgT+'">'+esc(cpfAdm.msg)+'</div>':'')
      +lignes+'<p class="cpf-adm-n">Lecture pour tout compte connecté, écriture pour les deux admins. <button type="button" class="cpf-lien" onclick="cpfCopierTexte(CPF_REGLES_FS)">Copier les règles Firestore</button></p>',
      'Une fiche par firme : infos, promo, règles, textes du guide, formules d’évaluation et formules financées. « Modifier » ouvre la fiche.')
    +(typeof admComparateurInteret==='function'?admComparateurInteret():'');
}

/* ─── Éditeur ─── */
function cpfAdmOuvrir(id){
  var f=cpfFirme(id); if(!f)return;
  cpfAdm.edit=cpfAdmCopie(f); cpfAdm.id=id; cpfAdm.sec='infos'; cpfAdm.pE=0; cpfAdm.pF=0; cpfAdm.sale=false; cpfAdm.msg=''; cpfAdm.histo=null; cpfAdm.prSel=null;
  cpfAdmNorm(cpfAdm.edit); cpfAdmRender(); window.scrollTo(0,0);
}
function cpfAdmNorm(f){
  f.guide=Object.assign({accroche:'',intro:'',pour:[],contre:[],pourQui:'',majs:[],faq:[]},f.guide||{});
  f.guide.scalping=Object.assign({intro:'',pour:[],contre:[],pourQui:''},f.guide.scalping||{});
  ['evals','finances','styles','commissions','paysInterdits','support'].forEach(function(k){if(!Array.isArray(f[k]))f[k]=[]});
  f.trust=Object.assign({note:null,avis:null,url:''},f.trust||{});
  f.evals.concat(f.finances).forEach(function(p){p.swing=Object.assign({nuit:false,weekend:false,limite:'',note:'',src:''},p.swing||{})});
}
async function cpfAdmNouvelle(){
  var r=await cpfDialogue({titre:'Nouvelle prop firm',sous:'Elle reste masquée du comparateur tant que tu ne la publies pas.',ok:'Créer la fiche',
    champs:[{k:'nom',l:'Nom de la firme',ph:'ex. TradeDay'},{k:'id',l:'Identifiant',ph:'tradeday',aide:'Lettres, chiffres et tirets. Rempli tout seul à partir du nom.'}],
    surSaisie:function(i,ov){if(i.dataset.k==='nom'){var c=ov.querySelector('input[data-k=id]');if(!c.dataset.touche)c.value=cpfAdmSlug(i.value).replace(/^formule$/,'')}else if(i.dataset.k==='id')i.dataset.touche='1'},
    verifier:function(v){
      if(!v.nom)return 'Indique le nom de la firme.';
      var id=cpfAdmSlug(v.id||v.nom);
      if(!v.id&&!v.nom)return 'Indique un identifiant.';
      if(cpfFirme(id))return 'Une firme porte déjà l’identifiant « '+id+' ».';
      return '';
    }});
  if(!r)return;
  var id=cpfAdmSlug(r.id||r.nom);
  var f={id:id,nom:r.nom,publie:false,ordre:(cpfDonnees().firmes||[]).length,logo:'',pays:'US',paysNom:'États-Unis',annee:null,
    site:'',lien:'',faq:'',support:[],trust:{note:null,avis:null,url:''},scalping:'',styles:[],comptesMax:'',inactivite:'',flat:'',commissions:[],paysInterdits:[],
    guide:{},majLe:cpfAujourdhui(),source:'Saisi dans l’admin Minotor.',
    evals:[{id:'standard',nom:'Standard',type:'eval',note:null,avis:'',tailles:[cpfAdmLigneE(50000)]}],
    finances:[{id:'standard',nom:'Standard',tailles:[cpfAdmLigneF(50000)]}]};
  cpfAdmNorm(f); cpfAdm.edit=f; cpfAdm.id=''; cpfAdm.sec='infos'; cpfAdm.sale=true; cpfAdm.msg=''; cpfAdm.prSel=null; cpfAdmRender(); window.scrollTo(0,0);
}
function cpfAdmLigneE(t){return {t:t,prix:null,promo:null,code:'',remise:'',fin:'',activation:0,ddType:'EOD',dd:null,objectif:null,constance:null,jours:null,dll:null,sizing:'',licence:'',plateformes:[],comptesMax:null,bonds:false}}
function cpfAdmLigneF(t){return {t:t,coherence:'Aucune',buffer:'Aucun',dll:'Aucune',sizing:'Non',frequence:'',ddType:'EOD',dd:null,split:'90/10',modele:'fixed_cap',cap:'',news:'Autorisées'}}
async function cpfAdmFermer(){
  if(cpfAdm.sale&&!await cpfDialogue({titre:'Quitter sans enregistrer ?',texte:'Les modifications de cette fiche seront perdues.',ok:'Quitter',annuler:'Rester',danger:true}))return;
  cpfAdm.edit=null;cpfAdm.sale=false;cpfAdm.msg='';cpfAdmRender();
}
function cpfAdmGet(o,p){return p.split('.').reduce(function(x,k){return x==null?x:x[k]},o)}
function cpfAdmSetP(o,p,v){var k=p.split('.'),last=k.pop(),x=k.reduce(function(a,b){return a[b]},o);x[last]=v}
function cpfAdmVal(el,type){
  var v=el.value;
  if(type==='n'){v=String(v).replace(',','.').trim();return v===''?null:(isNaN(+v)?null:+v)}
  if(type==='l')return String(v).split('\n').map(function(x){return x.trim()}).filter(Boolean);
  return v;
}
function cpfAdmSet(p,el,type,redessine){
  cpfAdmSetP(cpfAdm.edit,p,cpfAdmVal(el,type));
  cpfAdmSale(); if(redessine)cpfAdmRender();
}
function cpfAdmBascule(p){cpfAdmSetP(cpfAdm.edit,p,!cpfAdmGet(cpfAdm.edit,p));cpfAdmSale();cpfAdmRender()}
function cpfAdmSale(){
  cpfAdm.sale=true;
  var b=document.getElementById('cpf-adm-etat'); if(b){b.textContent='Modifications non enregistrées';b.className='cpf-adm-sale on'}
}
function cpfAdmChamp(lab,p,type,opts){
  opts=opts||{}; var v=cpfAdmGet(cpfAdm.edit,p), large=opts.large?' pf-large':'';
  var aide=opts.aide?'<em>'+esc(opts.aide)+'</em>':'';
  if(type==='b')return '<div class="pf-champ'+large+'">'+esc(lab)+cpfInter(v,'cpfAdmBascule(\''+p+'\')',opts.txt||'')+aide+'</div>';
  if(opts.sel)return '<div class="pf-champ'+large+'">'+esc(lab)+cpfChoixHTML(p,opts.sel,v)+aide+'</div>';
  var on='oninput="cpfAdmSet(\''+p+'\',this,\''+(type==='area'?'t':(type||'t'))+'\')"';
  var inp=(type==='area'||type==='l')
    ?'<textarea rows="'+(opts.rows||4)+'" '+on+' placeholder="'+esc(opts.ph||'')+'" spellcheck="false">'+esc(type==='l'?(v||[]).join('\n'):(v||''))+'</textarea>'
    :'<input value="'+esc(v==null?'':v)+'" '+(type==='n'?'inputmode="decimal" ':'')+on+' placeholder="'+esc(opts.ph||'')+'" autocomplete="off" spellcheck="false"'+(opts.ro?' readonly':'')+'>';
  return '<label class="pf-champ'+large+'">'+esc(lab)+inp+aide+'</label>';
}
function cpfAdmEditeur(){
  var f=cpfAdm.edit;
  var secs=[['infos','Infos'],['promo','Promo & liens'],['regles','Règles & styles'],['guide','Textes du guide'],['evals','Évaluations'],['fin','Financé'],['histo','Historique']];
  var corps={infos:cpfAdmInfos,promo:cpfAdmPromo,regles:cpfAdmRegles,guide:cpfAdmGuide,evals:cpfAdmEvals,fin:cpfAdmFin,histo:function(){return cpfSection('Historique des versions',cpfAdmHisto())}}[cpfAdm.sec]();
  return '<div class="cpf-adm-ed">'
    +'<section class="settings-section pf-sec cpf-adm-tete" data-casse="non"><div class="cpf-adm-edh"><button type="button" class="cpf-back" onclick="cpfAdmFermer()">← Firmes</button>'
      +cpfLogo(f,'md')+'<div><h3>'+esc(f.nom||'Nouvelle firme')+'</h3><span id="cpf-adm-etat" class="cpf-adm-sale'+(cpfAdm.sale?' on':'')+'">'+(cpfAdm.sale?'Modifications non enregistrées':'À jour'+(f.majLe?' · '+esc(cpfDateFr(f.majLe)):''))+'</span></div>'
      +'<div class="cpf-adm-acts">'+cpfBtn('Aperçu du guide','cpfAdmApercu()')
        +(cpfAdm.id?cpfBtn('Supprimer','cpfAdmSupprimer()','danger'):'')
        +cpfBtn(cpfAdm.occupe?'Enregistrement…':'Enregistrer','cpfAdmEnregistrer()','ok',cpfAdm.occupe?' disabled':'')
      +'</div></div>'
      +(cpfAdm.msg?'<div class="cpf-adm-alert '+cpfAdm.msgT+'">'+esc(cpfAdm.msg)+'</div>':'')
      +'<div class="cpf-adm-secs" role="tablist">'+secs.map(function(s){return '<button type="button" role="tab" aria-selected="'+(cpfAdm.sec===s[0])+'" class="'+(cpfAdm.sec===s[0]?'on':'')+'" onclick="cpfAdm.sec=\''+s[0]+'\';cpfAdm.msg=\'\';cpfAdmRender()">'+s[1]+'</button>'}).join('')+'</div>'
    +'</section>'+corps+'</div>';
}
function cpfAdmInfos(){
  var f=cpfAdm.edit;
  return cpfSection('Identité','<div class="pf-grille">'
      +cpfAdmChamp('Nom affiché','nom')
      +cpfAdmChamp('Identifiant','id','t',{ro:!!cpfAdm.id,aide:cpfAdm.id?'Fixe une fois la fiche créée.':'Lettres, chiffres et tirets.'})
      +cpfAdmChamp('Publiée dans le comparateur','publie','b',{txt:'Visible par les membres'})
      +cpfAdmChamp('Ordre d’affichage','ordre','n',{aide:'L’ordre des cartes de Cycles et des rayons de Learning ; le comparateur et les listes de choix de la firme d’un compte se rangent par popularité.'})
      +cpfAdmChamp('Marché','marche','t',{sel:[['','Futures'],['forex','Forex et CFD'],['crypto','Crypto']],aide:'Le marché que dit chaque offre et que choisit le trader (Tout · Futures · Forex et CFD · Crypto). Le comparateur Scalping s’ouvre sur les futures.'})
      +'<div class="pf-champ pf-large">Logo<div class="cpf-adm-logo">'+cpfLogo(f,'lg')
        +'<label class="settings-btn cpf-fichier" tabindex="0" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();this.querySelector(\'input\').click()}">Choisir une image<input type="file" accept="image/*" hidden onchange="cpfAdmLogo(this.files[0])"></label>'
        +(f.logo?cpfBtn('Retirer','cpfAdm.edit.logo=\'\';cpfAdmSale();cpfAdmRender()'):'')+'</div><em>Carré, fond transparent de préférence.</em></div>'
    +'</div>')
  +cpfSection('Pays et réputation','<div class="pf-grille">'
      +cpfAdmChamp('Pays (code)','pays','t',{ph:'US',aide:'2 lettres, pour le drapeau.'})
      +cpfAdmChamp('Pays (nom)','paysNom','t',{ph:'États-Unis'})
      +cpfAdmChamp('Année de création','annee','n')
      +cpfAdmChamp('Note Trustpilot','trust.note','n',{ph:'4.6'})
      +cpfAdmChamp('Nombre d’avis Trustpilot','trust.avis','n')
      +cpfAdmChamp('Lien Trustpilot','trust.url','t',{large:true})
      +cpfAdmChamp('Popularité (PropFirmMatch)','pop','n',{ph:'43829',aide:'Les traders qui la suivent sur PropFirmMatch. Avec les avis Trustpilot, elle fait le classement par défaut du comparateur. Vide : celle des données de départ.'})
    +'</div>')
  +cpfSection('Règles générales','<div class="pf-grille">'
      +cpfAdmChamp('Comptes max','comptesMax','t',{ph:'5 simultanés',large:true})
      +cpfAdmChamp('Heure de clôture (Paris)','flat','t',{ph:'22h50'})
      +cpfAdmChamp('Date de mise à jour','majLe','t',{ph:'AAAA-MM-JJ',aide:'Mise à jour toute seule à l’enregistrement.'})
      +cpfAdmChamp('Inactivité','inactivite','t',{large:true,ph:'30 jours sans activité : compte fermé'})
      +cpfAdmChamp('Scalping (précision)','scalping','t',{large:true,ph:'Max 50 % des profits sur des trades de moins de 5 s'})
      +cpfAdmChamp('Source des données','source','t',{large:true})
      +cpfAdmChamp('Levier (forex, crypto)','levier','t',{large:true,ph:'1:100 sur le forex, 1:20 sur les indices'})
      +cpfAdmChamp('Ce qu’on y trade (forex, crypto)','instruments','t',{large:true,ph:'Forex, indices, or, pétrole, crypto'})
    +'</div>')
  +cpfSection('La nuit et le week-end','<div class="pf-grille">'
      +cpfAdmChamp('Ce que la firme dit du swing','swingNote','area',{large:true,rows:3,ph:'En live (sur invitation), garder la nuit est permis…',aide:'Affiché dans le guide et la fiche, et dans la liste des firmes qui ferment chaque soir du mode swing.'})
      +cpfAdmChamp('Règle officielle (lien)','swingSrc','t',{large:true,ph:'https://…'})
      +cpfAdmChamp('Pensée pour le swing seul','swingSeul','b',{txt:'Toute la firme hors du comparateur du mode Scalping'})
    +'</div>','Chaque formule dit dans ses réglages si elle garde la nuit et le week-end (onglets Évaluations et Financé).');
}
function cpfAdmLogo(file){
  if(!file)return;
  var r=new FileReader();
  r.onload=function(){
    var im=new Image();
    im.onload=function(){
      var c=document.createElement('canvas'),N=96;c.width=c.height=N;
      var x=c.getContext('2d'),s=Math.min(N/im.width,N/im.height),w=im.width*s,h=im.height*s;
      x.drawImage(im,(N-w)/2,(N-h)/2,w,h);
      cpfAdm.edit.logo=c.toDataURL('image/png');cpfAdmSale();cpfAdmRender();
    };
    im.src=r.result;
  };
  r.readAsDataURL(file);
}
function cpfAdmPromo(){
  var f=cpfAdm.edit, E=f.evals||[], sel=cpfAdmPromoSel();
  return cpfSection('Liens','<div class="pf-grille">'
      +cpfAdmChamp('Site officiel','site','t',{large:true,ph:'https://…'})
      +cpfAdmChamp('Lien d’affiliation','lien','t',{large:true,aide:'Remplace le site sur les boutons quand il est rempli.'})
      +cpfAdmChamp('FAQ officielle','faq','t',{large:true})
    +'</div>')
  +cpfSection('Support',cpfAdmListeObj('support',[['l','Libellé'],['u','Lien']],{l:'',u:''}))
  +cpfSection('Appliquer une promo officielle','<div class="pf-grille cpf-g3">'
      +'<label class="pf-champ">Code<input id="cpf-pr-code" placeholder="SAVENOW" autocomplete="off" spellcheck="false"><em>Vide = remise sans code.</em></label>'
      +'<label class="pf-champ">Remise %<input id="cpf-pr-pct" inputmode="decimal" placeholder="40" autocomplete="off"></label>'
      +'<label class="pf-champ">Fin<input id="cpf-pr-fin" placeholder="31/10" autocomplete="off"><em>jj/mm, vide = sans date.</em></label>'
      +'<div class="pf-champ pf-large">Formules concernées<div class="cpf-adm-chk">'+E.map(function(p,i){var on=sel.indexOf(i)>=0;
        return '<button type="button" role="checkbox" aria-checked="'+on+'" class="cpf-chip'+(on?' on':'')+'" onclick="cpfAdmPromoBascule('+i+')">'+(on?'✓ ':'')+esc(p.nom)+'</button>'}).join('')+'</div></div>'
    +'</div><div class="pf-pied">'+cpfBtn('Retirer la promo des formules choisies','cpfAdmPromoRetirer()')+cpfBtn('Appliquer','cpfAdmPromoAppliquer()','ok')+'</div>',
    'Calcule le prix remisé de chaque taille à partir du prix public. Tu peux ensuite ajuster ligne par ligne dans « Évaluations ».');
}
function cpfAdmPromoSel(){var E=(cpfAdm.edit&&cpfAdm.edit.evals)||[];if(!cpfAdm.prSel)cpfAdm.prSel=E.map(function(_,i){return i});return cpfAdm.prSel.filter(function(i){return i<E.length})}
function cpfAdmPromoBascule(i){var s=cpfAdmPromoSel(),k=s.indexOf(i);if(k>=0)s.splice(k,1);else s.push(i);cpfAdm.prSel=s;
  var v={code:document.getElementById('cpf-pr-code').value,pct:document.getElementById('cpf-pr-pct').value,fin:document.getElementById('cpf-pr-fin').value};
  cpfAdmRender();document.getElementById('cpf-pr-code').value=v.code;document.getElementById('cpf-pr-pct').value=v.pct;document.getElementById('cpf-pr-fin').value=v.fin}
function cpfAdmPromoAppliquer(){
  var code=document.getElementById('cpf-pr-code').value.trim(), pct=parseFloat(String(document.getElementById('cpf-pr-pct').value).replace(',','.')), fin=document.getElementById('cpf-pr-fin').value.trim();
  if(!(pct>0&&pct<100)){cpfAdmMsg('Indique une remise entre 1 et 99 %.','bad');return}
  var n=0;cpfAdmPromoSel().forEach(function(i){(cpfAdm.edit.evals[i].tailles||[]).forEach(function(l){
    if(l.prix==null)return; l.promo=Math.round(l.prix*(1-pct/100)*100)/100; l.code=code; l.codeCache=false; l.remise=(pct%1?pct:Math.round(pct))+'%'; l.fin=fin; n++;
  })});
  cpfAdmSale(); cpfAdmMsg('Promo appliquée à '+n+' compte'+(n>1?'s':'')+'. Pense à enregistrer.'); window.scrollTo(0,0);
}
function cpfAdmPromoRetirer(){
  cpfAdmPromoSel().forEach(function(i){(cpfAdm.edit.evals[i].tailles||[]).forEach(function(l){l.promo=null;l.code='';l.codeCache=false;l.remise='';l.fin=''})});
  cpfAdmSale(); cpfAdmMsg('Promo retirée. Pense à enregistrer.'); window.scrollTo(0,0);
}
function cpfAdmListeObj(cle,cols,vide){
  var L=cpfAdmGet(cpfAdm.edit,cle)||[];
  return '<div class="cpf-adm-lo">'+L.map(function(x,i){
    return '<div class="cpf-adm-lor">'+cols.map(function(c){
      var p=cle+'.'+i+'.'+c[0], v=x[c[0]];
      if(c[2]==='sel')return cpfChoixHTML(p,c[3],v);
      if(c[2]==='area')return '<textarea rows="2" placeholder="'+esc(c[1])+'" oninput="cpfAdmSet(\''+p+'\',this,\'t\')" spellcheck="false">'+esc(v||'')+'</textarea>';
      return '<input aria-label="'+esc(c[1])+'" placeholder="'+esc(c[1])+'" value="'+esc(v==null?'':v)+'" '+(c[2]==='n'?'inputmode="decimal" ':'')+'oninput="cpfAdmSet(\''+p+'\',this,\''+(c[2]==='n'?'n':'t')+'\')" autocomplete="off" spellcheck="false">';
    }).join('')
    +'<span class="cpf-adm-mv"><button type="button" onclick="cpfAdmBouge(\''+cle+'\','+i+',-1)" aria-label="Monter" data-tip="Monter">↑</button><button type="button" onclick="cpfAdmBouge(\''+cle+'\','+i+',1)" aria-label="Descendre" data-tip="Descendre">↓</button><button type="button" onclick="cpfAdmRetire(\''+cle+'\','+i+')" aria-label="Supprimer" data-tip="Supprimer">×</button></span></div>';
  }).join('')+'<div>'+cpfBtn('+ Ajouter','cpfAdmAjoute(\''+cle+'\','+esc(JSON.stringify(vide))+')')+'</div></div>';
}
function cpfAdmAjoute(cle,vide){var L=cpfAdmGet(cpfAdm.edit,cle);L.push(cpfAdmCopie(vide));cpfAdmSale();cpfAdmRender()}
function cpfAdmRetire(cle,i){cpfAdmGet(cpfAdm.edit,cle).splice(i,1);cpfAdmSale();cpfAdmRender()}
function cpfAdmBouge(cle,i,d){var L=cpfAdmGet(cpfAdm.edit,cle),j=i+d;if(j<0||j>=L.length)return;var t=L[i];L[i]=L[j];L[j]=t;cpfAdmSale();cpfAdmRender()}
function cpfAdmRegles(){
  return cpfSection('Styles de trading',cpfAdmListeObj('styles',[['l','Style (ex. Scalping)'],['s','État','sel',[['ok','OK'],['surveille','Surveillé'],['condition','Conditionné'],['interdit','Interdit']]],['t','Badge (ex. Autorisé)'],['d','Précision','area']],{l:'',s:'ok',t:'',d:''}),
      'Le libellé, l’état, le badge affiché et une précision facultative (affichée dans le guide).')
    +(cpfAdm.edit&&cpfAdm.edit.marche&&cpfAdm.edit.marche!=='futures'
      // le forex et la crypto : un prix par lot standard, ou un pourcentage de la valeur (les métaux, la crypto, les actions chez la plupart)
      ?cpfSection('Commissions',cpfAdmListeObj('commissions',[['c','Classe (ex. Forex)'],['p','Prix $ par lot','n'],['pct','Ou % de la valeur','n'],['s','Précision']],{c:'',p:null,pct:null,s:''}),
        'Aller-retour par lot standard (100 000 unités sur le forex) ; une commission en pourcentage de la valeur va dans « % », sans prix.')
      :cpfSection('Commissions',cpfAdmListeObj('commissions',[['c','Classe (ex. Indices)'],['p','Prix $','n'],['s','Contrats (ex. ES, NQ…)']],{c:'',p:null,s:''}),'Aller-retour par contrat, frais d’exchange inclus.'))
    +cpfSection('Pays exclus','<div class="pf-grille">'+cpfAdmChamp('Un pays par ligne','paysInterdits','l',{rows:8,large:true,aide:'Le drapeau est retrouvé tout seul à partir du nom.'})+'</div>');
}
function cpfAdmGuide(){
  var f=cpfAdm.edit, A=cpfPourContreAuto(f), txt=function(h){var d=document.createElement('div');d.innerHTML=h;return d.textContent};
  return cpfSection('Textes du guide','<div class="pf-grille">'
      +cpfAdmChamp('Accroche (sous le nom)','guide.accroche','t',{large:true,ph:'Toutes les règles de '+f.nom+' décryptées en français…'})
      +cpfAdmChamp('Présentation','guide.intro','area',{large:true,rows:6,ph:txt(cpfIntroAuto(f).replace('</p><p>','\n\n'))})
      +cpfAdmChamp('Points forts (un par ligne)','guide.pour','l',{large:true,rows:6,ph:A.pour.join('\n')})
      +cpfAdmChamp('Points faibles (un par ligne)','guide.contre','l',{large:true,rows:6,ph:A.contre.join('\n')})
      +cpfAdmChamp('À qui s’adresse la firme','guide.pourQui','area',{large:true,rows:4,ph:cpfPourQuiAuto(f).join('\n')})
    +'</div>','Laisse un champ vide pour garder le texte écrit à partir des données (affiché en gris dans le champ).')
  // Pour le comparateur Scalping, une firme pensée pour le swing a ses propres mots (le guide les montre en mode Scalping)
  +cpfSection('Textes du guide, en mode Scalping','<div class="pf-grille">'
      +cpfAdmChamp('Présentation (Scalping)','guide.scalping.intro','area',{large:true,rows:5,ph:'Vide : la présentation ci-dessus'})
      +cpfAdmChamp('Points forts (Scalping)','guide.scalping.pour','l',{large:true,rows:5,ph:'Vide : les points forts ci-dessus'})
      +cpfAdmChamp('Points faibles (Scalping)','guide.scalping.contre','l',{large:true,rows:5,ph:'Vide : les points faibles ci-dessus'})
      +cpfAdmChamp('À qui s’adresse la firme (Scalping)','guide.scalping.pourQui','area',{large:true,rows:3,ph:'Vide : le texte ci-dessus'})
    +'</div>','Seulement si la firme se lit autrement pour un scalpeur (ses textes parlent du swing, par exemple).')
  +cpfSection('Mises à jour récentes',cpfAdmListeObj('guide.majs',[['d','Date AAAA-MM-JJ'],['t','Ce qui a changé','area']],{d:cpfAujourdhui(),t:''}))
  +cpfSection('Questions fréquentes',cpfAdmListeObj('guide.faq',[['q','Question'],['r','Réponse','area']],{q:'',r:''}),'En plus des questions écrites à partir des données.');
}
var CPF_COLS_E=[['t','Taille','n',80],['prix','Prix public $','n',90],['promo','Prix promo $','n',90],['code','Code','t',90],['remise','Remise','t',70],['fin','Fin (jj/mm)','t',80],
  ['activation','Activation $','n',84],['ddType','Type DD','sel',104,[['EOD','EOD'],['TRAIL','TRAIL'],['BALANCE','BALANCE'],['STATIC','STATIC'],['INTRADAY','INTRADAY']]],['dd','Drawdown $','n',90],['objectif','Objectif $','n',90],['objectif2','Objectif étape 2 $','n',100],
  ['constance','Constance %','n',84],['jours','Jours min','n',70],['dll','DLL $','n',80],['sizing','Sizing','t',150],['licence','Licence fournie','t',200],['plateformes','Plateformes','plat',230],['comptesMax','Comptes max','n',74],['bonds','Bonds','b',64],['note','Note /10 (si ≠ formule)','n',96]];
var CPF_COLS_F=[['t','Taille','n',80],['coherence','Cohérence','t',150],['buffer','Buffer','t',190],['dll','DLL financé','t',160],['sizing','Sizing différent','t',170],['frequence','Fréquence','t',200],
  ['ddType','Type DD','sel',104,[['EOD','EOD'],['TRAIL','TRAIL'],['BALANCE','BALANCE'],['STATIC','STATIC']]],['dd','Drawdown $','n',90],['split','Profit split','t',170],['modele','Modèle','sel',170,Object.keys(CPF_MODELES).map(function(k){return [k,CPF_MODELES[k]]})],['cap','Payout cap','t',170],['news','News','t',170]];
function cpfAdmPlans(cle,idx,cols,extra){
  var f=cpfAdm.edit, P=f[cle]||[], i=Math.min(idx,Math.max(0,P.length-1)), p=P[i];
  var ik=cle==='evals'?'pE':'pF';
  var onglets='<div class="cpf-adm-plans">'+P.map(function(x,k){return '<button type="button" class="'+(k===i?'on':'')+'" onclick="cpfAdm.'+ik+'='+k+';cpfAdmRender()">'+esc(x.nom||'Sans nom')+'<i>'+(x.tailles||[]).length+'</i></button>'}).join('')
    +'<button type="button" class="plus" onclick="cpfAdmPlanAjout(\''+cle+'\')">+ Formule</button></div>';
  var titre=cle==='evals'?'Formules d’évaluation':'Formules financées';
  if(!p)return cpfSection(titre,onglets+'<p class="cpf-adm-n">Aucune formule.</p>');
  var base=cle+'.'+i;
  var reglages=onglets+'<div class="pf-grille">'+cpfAdmChamp('Nom de la formule',base+'.nom')+extra(base)+'</div>'
    +'<div class="pf-pied cpf-pied-g">'+cpfBtn('Dupliquer la formule','cpfAdmPlanDup(\''+cle+'\','+i+')')
    +cpfBtn('← Déplacer','cpfAdmPlanBouge(\''+cle+'\','+i+',-1)')+cpfBtn('Déplacer →','cpfAdmPlanBouge(\''+cle+'\','+i+',1)')
    +cpfBtn('Supprimer la formule','cpfAdmPlanSuppr(\''+cle+'\','+i+')','danger')+'</div>';
  var plats=Object.keys(cpfDonnees().plateformes||{});
  var grille='<div class="cpf-adm-gw"><table class="cpf-adm-gr"><thead><tr>'+cols.map(function(c){
    return '<th style="min-width:'+c[3]+'px">'+esc(c[1])+(c[0]!=='t'?'<button type="button" data-tip="Recopier la première ligne dans toute la colonne" aria-label="Recopier la première ligne dans toute la colonne" onclick="cpfAdmRemplir(\''+base+'\',\''+c[0]+'\')">⇣</button>':'')+'</th>';
  }).join('')+'<th></th></tr></thead><tbody>'
  +(p.tailles||[]).map(function(l,r){
    var lp=base+'.tailles.'+r;
    return '<tr>'+cols.map(function(c){
      var v=l[c[0]], pp=lp+'.'+c[0];
      if(c[2]==='sel')return '<td>'+cpfChoixHTML(pp,c[4],v,'mini')+'</td>';
      if(c[2]==='b')return '<td class="c">'+cpfInter(v,'cpfAdmBascule(\''+pp+'\')','',' aria-label="'+esc(c[1])+'"')+'</td>';
      if(c[2]==='plat')return '<td><div class="cpf-adm-pl">'+plats.map(function(id){var on=(v||[]).indexOf(id)>=0;
        return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="cpfAdmPlat(\''+lp+'\',\''+cpfJs(id)+'\')">'+esc(cpfPlateforme(id).nom.split(' ')[0])+'</button>'}).join('')+'</div></td>';
      return '<td><input value="'+esc(v==null?'':v)+'" '+(c[2]==='n'?'inputmode="decimal" class="n" ':'')+'oninput="cpfAdmSet(\''+pp+'\',this,\''+(c[2]==='n'?'n':'t')+'\')" autocomplete="off" spellcheck="false"></td>';
    }).join('')+'<td class="cpf-adm-mv"><button type="button" data-tip="Dupliquer la ligne" aria-label="Dupliquer la ligne" onclick="cpfAdmLigneDup(\''+base+'\','+r+')">⧉</button><button type="button" data-tip="Supprimer la ligne" aria-label="Supprimer la ligne" onclick="cpfAdmLigneSuppr(\''+base+'\','+r+')">×</button></td></tr>';
  }).join('')+'</tbody></table></div>'
  +'<div class="pf-pied cpf-pied-g">'+cpfBtn('+ Taille','cpfAdmLigneAjout(\''+base+'\',\''+cle+'\')')
  +'<span class="cpf-adm-n">⇣ en tête de colonne : recopie la valeur de la première ligne dans toutes les tailles.</span></div>';
  return cpfSection(titre,reglages)+cpfSection('Tailles de « '+esc(p.nom||'')+' »',grille);
}
function cpfAdmSwing(b){
  return cpfAdmChamp('Garde la nuit (swing)',b+'.swing.nuit','b',{txt:'Positions gardées d’un jour à l’autre'})
    +cpfAdmChamp('Garde le week-end',b+'.swing.weekend','b',{txt:'Positions gardées du vendredi au lundi'})
    +cpfAdmChamp('Taille permise la nuit',b+'.swing.limite','t',{ph:'1 mini ou 10 micros la nuit'})
    +cpfAdmChamp('Règle officielle (lien)',b+'.swing.src','t',{ph:'https://…'})
    +cpfAdmChamp('Précision du swing (guide, fiche)',b+'.swing.note','area',{large:true,rows:2,ph:'Réduis ta position 10 minutes avant la clôture…'})
    +cpfAdmChamp('Pensée pour le swing seul',b+'.swingSeul','b',{txt:'Hors du comparateur du mode Scalping'});
}
/* Le score Minotor d'une formule (28 octobre 2026) : calculé par Minotor d'après les prix, les règles de l'évaluation et du
   financé, et Trustpilot (cpfScoreCalc de cpf.js) — plus de note à la main ; il suit la fiche en cours de modification. */
function cpfAdmScore(b){
  var f=cpfAdm.edit, p=cpfAdmGet(f,b), S=((p&&p.tailles)||[]).map(function(l){return typeof cpfScoreCalc==='function'?cpfScoreCalc(f,p,l):null}).filter(Boolean);
  var m=function(k){return S.reduce(function(a,x){return a+x[k]},0)/S.length}, r=Math.round;
  var v=S.length?r(m('s'))+'/10 · prix '+r(m('prix'))+', règles '+r(m('regles'))+', confiance '+r(m('conf')):'Pas de score sans prix ni drawdown';
  return '<label class="pf-champ">Score Minotor<input value="'+esc(v)+'" readonly tabindex="-1"><em>Calculé par Minotor d’après le prix, les règles de l’évaluation et du financé, et la note Trustpilot.</em></label>';
}
function cpfAdmEvals(){
  return cpfAdmPlans('evals',cpfAdm.pE,CPF_COLS_E,function(b){
    return cpfAdmChamp('Type',b+'.type','t',{sel:[['eval','Évaluation'],['direct','Direct (sans évaluation)']]})
      +cpfAdmScore(b)
      +cpfAdmChamp('Étapes de l’évaluation',b+'.etapes','n',{aide:'2 pour une évaluation en deux étapes (l’objectif de la 2e dans la grille).'})
      +cpfAdmChamp('Avis (affiché dans le guide)',b+'.avis','area',{large:true,rows:3})
      +cpfAdmSwing(b);
  });
}
function cpfAdmFin(){return cpfAdmPlans('finances',cpfAdm.pF,CPF_COLS_F,function(b){return cpfAdmSwing(b)})}
function cpfAdmSlug(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'formule'}
function cpfAdmPlanAjout(cle){
  var P=cpfAdm.edit[cle], n='Nouvelle formule';
  P.push(cle==='evals'?{id:cpfAdmSlug(n)+'-'+P.length,nom:n,type:'eval',note:null,avis:'',tailles:[cpfAdmLigneE(50000)]}:{id:cpfAdmSlug(n)+'-'+P.length,nom:n,tailles:[cpfAdmLigneF(50000)]});
  cpfAdm[cle==='evals'?'pE':'pF']=P.length-1; cpfAdm.prSel=null; cpfAdmSale(); cpfAdmRender();
}
function cpfAdmPlanDup(cle,i){var P=cpfAdm.edit[cle],c=cpfAdmCopie(P[i]);c.nom+=' (copie)';c.id=cpfAdmSlug(c.nom)+'-'+P.length;P.splice(i+1,0,c);cpfAdm[cle==='evals'?'pE':'pF']=i+1;cpfAdm.prSel=null;cpfAdmSale();cpfAdmRender()}
async function cpfAdmPlanSuppr(cle,i){
  if(!await cpfDialogue({titre:'Supprimer la formule ?',texte:'« '+cpfAdm.edit[cle][i].nom+' » et toutes ses tailles seront retirées de la fiche (rien n’est écrit tant que tu n’enregistres pas).',ok:'Supprimer',danger:true}))return;
  cpfAdm.edit[cle].splice(i,1);cpfAdm[cle==='evals'?'pE':'pF']=0;cpfAdm.prSel=null;cpfAdmSale();cpfAdmRender();
}
function cpfAdmPlanBouge(cle,i,d){var P=cpfAdm.edit[cle],j=i+d;if(j<0||j>=P.length)return;var t=P[i];P[i]=P[j];P[j]=t;cpfAdm[cle==='evals'?'pE':'pF']=j;cpfAdm.prSel=null;cpfAdmSale();cpfAdmRender()}
function cpfAdmLigneAjout(base,cle){var p=cpfAdmGet(cpfAdm.edit,base),T=p.tailles,last=T[T.length-1];
  var l=last?cpfAdmCopie(last):(cle==='evals'?cpfAdmLigneE(50000):cpfAdmLigneF(50000)); if(last)l.t=Math.min(300000,(last.t||0)+50000); T.push(l);cpfAdmSale();cpfAdmRender()}
function cpfAdmLigneDup(base,r){var T=cpfAdmGet(cpfAdm.edit,base).tailles;T.splice(r+1,0,cpfAdmCopie(T[r]));cpfAdmSale();cpfAdmRender()}
function cpfAdmLigneSuppr(base,r){cpfAdmGet(cpfAdm.edit,base).tailles.splice(r,1);cpfAdmSale();cpfAdmRender()}
function cpfAdmRemplir(base,k){var T=cpfAdmGet(cpfAdm.edit,base).tailles;if(!T.length)return;var v=T[0][k];T.forEach(function(l){l[k]=cpfAdmCopie(v===undefined?null:v)});cpfAdmSale();cpfAdmRender()}
function cpfAdmPlat(lp,id){var l=cpfAdmGet(cpfAdm.edit,lp),a=l.plateformes=l.plateformes||[],i=a.indexOf(id);if(i>=0)a.splice(i,1);else a.push(id);cpfAdmSale();cpfAdmRender()}

/* ─── Aperçu, enregistrement, historique ─── */
function cpfAdmApercu(){
  var f=cpfAdm.edit, w=document.createElement('div');
  w.className='cpf-apercu';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
  w.innerHTML='<div class="cpf-apercu-b"><b>Aperçu de la fiche, non enregistrée</b><button type="button" class="cpf-btn gold" onclick="this.closest(\'.cpf-apercu\').remove()">Fermer l’aperçu</button></div><div class="cpf-zone cpf-apercu-c">'+cpfGuideHTML(f)+'</div>';
  document.body.appendChild(w);
}
function cpfAdmPropre(f){
  var c=cpfAdmCopie(f); delete c.id;
  c.ordre=Number(c.ordre)||0;
  (c.evals||[]).concat(c.finances||[]).forEach(function(p){p.id=cpfAdmSlug(p.id||p.nom);p.tailles=(p.tailles||[]).filter(function(l){return l.t});
    var w=p.swing;if(w&&!w.nuit&&!w.weekend&&!String(w.limite||'').trim()&&!String(w.note||'').trim()&&!String(w.src||'').trim())delete p.swing});
  // les textes du mode Scalping : seulement s'il y en a
  var sc=c.guide&&c.guide.scalping;
  if(sc&&!String(sc.intro||'').trim()&&!(sc.pour||[]).length&&!(sc.contre||[]).length&&!String(sc.pourQui||'').trim())delete c.guide.scalping;
  return c;
}
async function cpfAdmEcrire(id,fiche){
  var F=window.fbFns; await F.setDoc(F.doc(window.fbDb,'firmes',id),fiche);
}
async function cpfAdmPublierTout(sauf){
  // Copie toutes les données de départ dans Firestore, puis la liste des plateformes.
  var D=CPF_DEPART;
  for(var i=0;i<D.firmes.length;i++){var f=D.firmes[i];if(sauf&&f.id===sauf)continue;await cpfAdmEcrire(f.id,cpfAdmPropre(f))}
  var F=window.fbFns; await F.setDoc(F.doc(window.fbDb,'firmes','_meta'),{plateformes:D.plateformes,releve:D.releve,releveV:D.releveV||1});
}
async function cpfAdmEnregistrer(){
  var f=cpfAdm.edit; if(!f||cpfAdm.occupe)return;
  var id=String(cpfAdm.id||f.id||'').toLowerCase().replace(/[^a-z0-9-]/g,'');
  if(!id){cpfAdmMsg('Il faut un identifiant.','bad');return}
  if(id==='_meta'){cpfAdmMsg('Cet identifiant est réservé.','bad');return}
  if(!cpfAdm.id&&cpfFirme(id)){cpfAdmMsg('Une firme porte déjà cet identifiant.','bad');return}
  f.majLe=cpfAujourdhui();
  cpfAdm.occupe=true; cpfAdmRender();
  try{
    if(cpf.src!=='firestore'){
      if(!await cpfDialogue({titre:'Publier les données de départ ?',texte:'Firestore est vide : les '+CPF_DEPART.firmes.length+' firmes de départ vont y être publiées avec ta modification.',ok:'Publier et enregistrer'})){cpfAdm.occupe=false;cpfAdmRender();return}
      await cpfAdmPublierTout(id);
    }
    var fiche=cpfAdmPropre(f);
    await cpfAdmEcrire(id,fiche);
    try{var F=window.fbFns;await F.addDoc(F.collection(window.fbDb,'firmesHisto'),{id:id,date:Date.now(),par:(currentUser&&currentUser.email)||'',fiche:JSON.stringify(fiche)})}
    catch(e){console.warn('historique non écrit',e.code)}
    cpfAdm.id=id; cpfAdm.edit.id=id; cpfAdm.sale=false; cpfAdm.histo=null; cpfAdm.occupe=false;
    await cpfCharger(true);
    cpfAdmMsg('Enregistré. Le comparateur et le guide sont à jour.');
  }catch(e){
    cpfAdm.occupe=false;
    cpfAdmMsg(e.code==='permission-denied'?'Firestore refuse l’écriture : ajoute les règles de la collection « firmes » (bouton dans la liste des firmes).':'Erreur : '+(e.message||e),'bad');
  }
}
async function cpfAdmPublier(id,on){
  var f=cpfFirme(id); if(!f)return;
  try{var c=cpfAdmPropre(f);c.publie=on;await cpfAdmEcrire(id,c);await cpfCharger(true);cpfAdmMsg(f.nom+(on?' est visible dans le comparateur.':' est masquée du comparateur.'))}
  catch(e){cpfAdmMsg('Erreur : '+(e.code||e.message),'bad')}
}
async function cpfAdmSupprimer(){
  var f=cpfAdm.edit; if(!cpfAdm.id)return;
  if(!await cpfDialogue({titre:'Supprimer '+f.nom+' ?',texte:'La firme disparaît du comparateur et des guides pour tous les membres. Une copie reste dans l’historique.',ok:'Supprimer définitivement',danger:true}))return;
  try{
    if(cpf.src!=='firestore')await cpfAdmPublierTout(cpfAdm.id);
    var F=window.fbFns;
    try{await F.addDoc(F.collection(window.fbDb,'firmesHisto'),{id:cpfAdm.id,date:Date.now(),par:(currentUser&&currentUser.email)||'',fiche:JSON.stringify(cpfAdmPropre(f)),supprime:true})}catch(e){}
    await F.deleteDoc(F.doc(window.fbDb,'firmes',cpfAdm.id));
    cpfAdm.edit=null; cpfAdm.sale=false; await cpfCharger(true); cpfAdmMsg(f.nom+' a été supprimée.');
  }catch(e){cpfAdmMsg('Erreur : '+(e.code||e.message),'bad')}
}
function cpfAdmHisto(){
  if(!cpfAdm.id)return '<p class="cpf-adm-n">L’historique commence au premier enregistrement.</p>';
  if(!cpfAdm.histo){cpfAdmHistoCharger();return '<p class="cpf-adm-n">Chargement de l’historique…</p>'}
  if(cpfAdm.histo.err)return '<div class="cpf-adm-alert bad">Historique illisible : '+esc(cpfAdm.histo.err)+'</div>';
  var L=cpfAdm.histo.L;
  if(!L.length)return '<p class="cpf-adm-n">Aucune version enregistrée pour l’instant.</p>';
  return '<div class="cpf-adm-t">'+L.map(function(v,i){
    return '<div class="cpf-adm-tr h"><span><b>'+esc(new Date(v.date).toLocaleString('fr-FR',{timeZone:'Europe/Paris',dateStyle:'medium',timeStyle:'short'}))+'</b>'+(v.supprime?' · suppression':'')+'</span><span>'+esc(v.par||'')+'</span>'
      +'<span>'+cpfBtn('Reprendre cette version','cpfAdmRestaurer('+i+')')+'</span></div>';
  }).join('')+'</div><p class="cpf-adm-n">« Reprendre » charge la version dans l’éditeur ; rien n’est écrit tant que tu n’enregistres pas.</p>';
}
async function cpfAdmHistoCharger(){
  try{
    var F=window.fbFns, s=await F.getDocs(F.collection(window.fbDb,'firmesHisto')), L=[];
    s.forEach(function(x){var v=x.data();if(v.id===cpfAdm.id)L.push(v)});
    L.sort(function(a,b){return b.date-a.date});
    cpfAdm.histo={L:L.slice(0,30)};
  }catch(e){cpfAdm.histo={err:e.code||String(e.message||e),L:[]}}
  if(cpfAdm.sec==='histo')cpfAdmRender();
}
function cpfAdmRestaurer(i){
  var v=cpfAdm.histo.L[i]; if(!v)return;
  try{var f=JSON.parse(v.fiche);f.id=cpfAdm.id;cpfAdmNorm(f);cpfAdm.edit=f;cpfAdm.sale=true;cpfAdm.sec='infos';cpfAdmMsg('Version du '+new Date(v.date).toLocaleString('fr-FR',{timeZone:'Europe/Paris'})+' chargée. Enregistre pour la remettre en ligne.')}
  catch(e){cpfAdmMsg('Version illisible.','bad')}
}
function cpfAdmExport(){
  var D=cpfDonnees(), blob=new Blob([JSON.stringify({version:1,releve:D.releve,plateformes:D.plateformes,firmes:cpfFirmes(true)},null,1)],{type:'application/json'});
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='firmes-'+cpfAujourdhui()+'.json';document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);
}
function cpfAdmImport(file){
  if(!file)return;
  var r=new FileReader();
  r.onload=async function(){
    var D;try{D=JSON.parse(r.result)}catch(e){cpfAdmMsg('Fichier JSON illisible.','bad');return}
    var L=Array.isArray(D)?D:D.firmes?D.firmes:(D.id&&D.evals?[D]:[]);
    L=L.filter(function(f){return f&&f.id&&f.id!=='_meta'});
    if(!L.length){cpfAdmMsg('Aucune firme trouvée dans ce fichier.','bad');return}
    if(!await cpfDialogue({titre:'Importer '+L.length+' firme'+(L.length>1?'s':'')+' ?',texte:L.map(function(f){return f.nom||f.id}).join(', ')+'. Les fiches du même identifiant seront remplacées.',ok:'Importer'}))return;
    try{
      if(cpf.src!=='firestore')await cpfAdmPublierTout();
      for(var i=0;i<L.length;i++)await cpfAdmEcrire(String(L[i].id).toLowerCase().replace(/[^a-z0-9-]/g,''),cpfAdmPropre(L[i]));
      if(D.plateformes){var F=window.fbFns;await F.setDoc(F.doc(window.fbDb,'firmes','_meta'),{plateformes:D.plateformes,releve:D.releve||cpfAujourdhui()})}
      await cpfCharger(true); cpfAdmMsg(L.length+' firme'+(L.length>1?'s':'')+' importée'+(L.length>1?'s':'')+'.');
    }catch(e){cpfAdmMsg('Erreur : '+(e.code||e.message),'bad')}
  };
  r.readAsText(file);
}
