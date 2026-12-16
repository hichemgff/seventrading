
/* ══ Saisir sa séance sans descendre tout en bas (outils/comptes/seance.js) ══
   Demande d'un client, rapportée par l'utilisateur le 14 octobre 2026 : « il ne savait pas comment fonctionnait le
   détail d'un compte pour rentrer ses trades de la journée ; il a été obligé de descendre tout en bas pour créer une
   ligne, etc. ». La fiche ouvre désormais sur une action principale, « Saisir ma séance » (pupitre, barre collante,
   titre des séances, journal vide, menu ⋯ d'une carte), qui ouvre une feuille d'Apple :
   · « Importer le relevé » (conseillé) : on dépose ou on choisit le CSV Tradovate, l'aperçu de l'import habituel
     s'ouvre (tvFichier) ; une fois validé, la séance s'ouvre et s'allume dans le journal ;
   · « Saisir à la main » : le jour (les quatre derniers jours de bourse en tuiles, ou une autre date), le résultat
     (Gain / Breakeven / Perte et son montant), la note sur 10, les notes et la vidéo, facultatives (un lien YouTube,
     Vimeo ou Twitch se lit dans la feuille, puis dans la séance : video.js). Une séance déjà là ce
     jour-là se met à jour (celle d'un relevé garde le P&L de ses trades) ; une nouvelle prend sa place dans l'ordre
     des dates, ou celle d'une séance vide d'autrefois (« + Séance »).
   Préfixe sj, état SJ. Rien de natif : bulles data-tip, calendrier maison (v11.js), fenêtres jdAlerte / jdConfirmer. */
var SJ={el:null,nom:'',ph:'',mode:'csv',date:'',res:'',montant:'',score:0,notes:'',video:'',charge:-1,prec:null,imp:null,msg:'',msgV:'',survol:false};

function sjV2(){return typeof cptV2==='function'?cptV2():document.documentElement.classList.contains('v2')}
function sjE(s){return typeof cptE==='function'?cptE(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function sjCalme(){return typeof cptCalme==='function'?cptCalme():!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function sjDoigt(){return !!(window.matchMedia&&matchMedia('(pointer:coarse)').matches)}
/* Un symbole façon SF Symbols (symboles.js), sinon le tracé au trait des comptes. */
function sjSF(n,repli){
  if(typeof jdSF==='function'&&typeof JD_SF==='object'&&JD_SF[n])return jdSF(n,'sj-sf');
  return typeof cptIco==='function'?cptIco(repli||'plus','sj-sf'):'';
}
function sjM(v){v=Number(v)||0;return (v>0?'+':v<0?'−':'')+'$'+Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:Math.round(v)===v?0:2,maximumFractionDigits:2})}
function sjTon(v){return v>0?'hausse':v<0?'baisse':'egal'}

/* ── Les dates : toujours le jour de Paris (todayISO), jamais new Date('AAAA-MM-JJ') lu en UTC ── */
function sjAuj(){try{if(typeof todayISO==='function')return todayISO()}catch(_){}var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function sjUTC(iso){var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso||''));return m?Date.UTC(+m[1],+m[2]-1,+m[3]):NaN}
function sjDecale(iso,n){var t=sjUTC(iso);if(!isFinite(t))return iso;var D=new Date(t+n*864e5);
  return D.getUTCFullYear()+'-'+String(D.getUTCMonth()+1).padStart(2,'0')+'-'+String(D.getUTCDate()).padStart(2,'0')}
function sjJs(iso){var t=sjUTC(iso);return isFinite(t)?new Date(t).getUTCDay():-1}
function sjOuvre(iso){var j=sjJs(iso);return j>0&&j<6}
/* Les n derniers jours de bourse, aujourd'hui (ou ref) compris s'il en est un. */
function sjOuvres(n,ref){var l=[], d=ref||sjAuj(), k=0;while(l.length<n&&k<20){if(sjOuvre(d))l.push(d);d=sjDecale(d,-1);k++}return l}
var SJ_JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
var SJ_MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
var SJ_MOISL=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
function sjJourMot(iso,ref){var a=ref||sjAuj();if(iso===a)return 'Aujourd’hui';if(iso===sjDecale(a,-1))return 'Hier';var j=sjJs(iso);return j<0?'':SJ_JOURS[j].charAt(0).toUpperCase()+SJ_JOURS[j].slice(1)}
function sjDateCourte(iso){var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(iso||'');return m?(+m[3])+' '+SJ_MOIS[+m[2]-1]:''}
function sjDateLongue(iso){var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(iso||'');if(!m)return '';var j=sjJs(iso);
  return SJ_JOURS[j]+' '+(+m[3])+' '+SJ_MOISL[+m[2]-1]+(m[1]!==sjAuj().slice(0,4)?' '+m[1]:'')}

/* ── Le compte et ses séances ── */
function sjPd(){var d=getUserData(), a=d&&d.accounts&&d.accounts[SJ.nom];return a&&a[SJ.ph]?a[SJ.ph]:null}
// (jamais une séance swing : le résultat des positions clôturées ce jour-là, outils/swing/sw-comptes.js)
function sjJourDe(pd,iso){var l=(pd&&pd.days)||[];for(var i=0;i<l.length;i++)if(!l[i].sw&&String(l[i].date||'').slice(0,10)===iso)return i;return -1}
function sjTrades(pd,iso){var t=pd&&pd.tv&&Array.isArray(pd.tv.trades)?pd.tv.trades:[];return t.filter(function(x){return x&&x.date===iso})}
function sjStatut(d){return d?(d.status||(d.validated?'validated':'')):''}
/* La séance qui garde le P&L de ses trades : son relevé fait foi. */
function sjCarnet(){var pd=sjPd();return pd&&sjJourDe(pd,SJ.date)>=0?sjTrades(pd,SJ.date).length:0}
function sjLien(){try{var d=getUserData();return typeof lkDe==='function'?lkDe(SJ.nom,d):null}catch(_){return null}}

/* ── Ouvrir, fermer ── */
function sjOuvrir(mode){
  if(!sjV2()){if(typeof adjustDaysCount==='function')adjustDaysCount(1);return}
  var data=getUserData();
  if(!data||!currentAccount||!data.accounts[currentAccount]||!data.accounts[currentAccount][currentPhase])return;
  sjFermer(true);
  var pd=data.accounts[currentAccount][currentPhase];
  SJ.nom=currentAccount;SJ.ph=currentPhase;SJ.msg='';SJ.msgV='';SJ.survol=false;SJ.charge=-1;
  SJ.res='';SJ.montant='';SJ.score=0;SJ.notes='';SJ.video='';
  // Le jour : aujourd'hui (ou le dernier jour de bourse le week-end).
  SJ.date=sjOuvres(1)[0]||sjAuj();
  // Le mode : celui qu'on demande ; sinon le relevé, sauf pour un compte qui n'a jamais eu que des saisies à la main.
  var tvN=pd.tv&&Array.isArray(pd.tv.trades)?pd.tv.trades.length:0;
  var faites=(pd.days||[]).filter(function(d){return sjStatut(d)||(parseFloat(d.pl)||0)!==0}).length;
  SJ.mode=mode==='main'||mode==='csv'?mode:(!tvN&&faites?'main':'csv');
  sjCharger();
  SJ.prec=document.activeElement;
  var ov=document.createElement('div');
  ov.id='sj';ov.className='sj-ov';ov.setAttribute('data-casse','non');ov.setAttribute('data-carre','');
  ov.innerHTML='<div class="sj" role="dialog" aria-modal="true" aria-labelledby="sj-t" aria-describedby="sj-st"></div>';
  document.body.appendChild(ov);
  SJ.el=ov;
  sjBrancher(ov);
  sjRendre();
  requestAnimationFrame(function(){ov.classList.add('ouvert')});
  setTimeout(function(){sjFocusDepart()},sjCalme()?0:60);
}
function sjFocusDepart(){
  if(!SJ.el)return;
  var q=SJ.mode==='csv'?'#sj-choisir':(sjDoigt()?'.sj-res [aria-checked=true],.sj-res [role=radio]':'#sj-montant');
  var f=SJ.el.querySelector(q)||SJ.el.querySelector('.sj-mode [aria-checked=true]');
  if(f&&!f.disabled)try{f.focus({preventScroll:true})}catch(_){}
}
function sjFermer(vite){
  var ov=SJ.el;if(!ov)return;
  SJ.el=null;
  document.removeEventListener('keydown',sjClavier,true);
  var prec=SJ.prec;SJ.prec=null;
  var fin=function(){ov.remove();if(!vite&&prec&&prec.isConnected)try{prec.focus({preventScroll:true})}catch(_){}};
  if(vite||sjCalme()){fin();return}
  ov.classList.remove('ouvert');ov.classList.add('sort');
  setTimeout(fin,200);
}

/* ── Le contenu ── */
function sjLogo(){
  var a=(getUserData().accounts||{})[SJ.nom]||{};
  return typeof cptLogo==='function'?cptLogo(a.propFirm&&a.propFirm!=='—'?a.propFirm:'','sj-lg',typeof estDemo==='function'&&estDemo(a)):'';
}
function sjSousTitre(){
  var a=(getUserData().accounts||{})[SJ.nom]||{};
  var ph=typeof estDemo==='function'&&estDemo(a)?'Démo':SJ.ph==='funded'?(typeof estLive==='function'&&estLive(a)?'Live':'Financé'):'Challenge';
  return (typeof nomCompte==='function'?nomCompte(a):SJ.nom)+' · '+ph;
}
function sjRendre(){
  var ov=SJ.el;if(!ov)return;
  var box=ov.querySelector('.sj');
  var ae=document.activeElement, f=ae&&box.contains(ae)?ae.getAttribute('data-f'):null, sel=null;
  try{if(f&&(ae.type==='text'||ae.type==='url'||ae.tagName==='TEXTAREA'))sel=[ae.selectionStart,ae.selectionEnd]}catch(_){}
  var corps=box.querySelector('.sj-corps'), haut=corps?corps.scrollTop:0;
  // la vidéo qui tourne continue (video.js : déplacée sans être rechargée, sinon reprise à son instant)
  var vdo=typeof vdoAvant==='function'?vdoAvant(box):[];
  box.innerHTML='<span class="sj-poignee" aria-hidden="true"></span>'
    +'<header class="sj-tete">'+sjLogo()
      +'<div class="sj-tete-t"><h2 id="sj-t">Ta séance</h2><p id="sj-st">'+sjE(sjSousTitre())+'</p></div>'
      +'<button type="button" class="sj-x" data-a="fermer" data-f="x" aria-label="Fermer">'+sjSF('xmark','x')+'</button></header>'
    +'<div class="sj-mode" role="radiogroup" aria-label="Comment saisir ta séance">'
      +sjSeg('csv','Importer le relevé','tray_arrow_down','fleche')+sjSeg('main','Saisir à la main','square_pencil','fiche')+'</div>'
    +'<div class="sj-corps">'+(SJ.mode==='csv'?sjCsvHTML():sjMainHTML())+'</div>'
    +(SJ.mode==='main'?sjPiedHTML():'');
  if(vdo.length)try{vdoApres(box,vdo)}catch(_){}
  var c2=box.querySelector('.sj-corps');if(c2)c2.scrollTop=haut;
  if(f){var e=box.querySelector('[data-f="'+f+'"]');if(e&&!e.disabled){try{e.focus({preventScroll:true})}catch(_){}
    if(sel)try{e.setSelectionRange(Math.min(sel[0],e.value.length),Math.min(sel[1],e.value.length))}catch(_){}}}
}
function sjSeg(m,t,sf,repli){
  var on=SJ.mode===m;
  return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" data-mode="'+m+'" data-f="mode-'+m+'">'+sjSF(sf,repli)+'<span>'+t+'</span>'
    +(m==='csv'?'<em>Conseillé</em>':'')+'</button>';
}
/* « Importer le relevé » : la zone de dépôt, le bouton, où trouver le fichier. */
function sjCsvHTML(){
  var L=sjLien();
  return '<div class="sj-depot'+(SJ.survol?' survol':'')+'" id="sj-depot">'
      +'<span class="sj-depot-ic" aria-hidden="true">'+sjSF('tray_arrow_down','fleche')+'</span>'
      +'<b>Dépose ici ton relevé Tradovate ou TopStep</b>'
      +'<p>Le P&amp;L net, tes trades, tes horaires et le graphique de la séance se remplissent tout seuls.</p>'
      +'<input type="file" id="sj-file" accept=".csv,text/csv" multiple hidden>'
      +'<button type="button" class="sj-or" id="sj-choisir" data-a="choisir" data-f="choisir">'+sjSF('doc_text','fiche')+'<span>Choisir le fichier</span></button>'
      +(SJ.msg?'<p class="sj-msg" role="alert">'+sjE(SJ.msg)+'</p>':'')
    +'</div>'
    +'<section class="sj-gr" aria-label="Où trouver le relevé">'
      +'<h3 class="sj-gr-t">Où le trouver sur Tradovate</h3>'
      +'<ol class="sj-gr-b sj-etapes">'
        +'<li><i aria-hidden="true">1</i><span>Ouvre <b>Performance</b></span></li>'
        +'<li><i aria-hidden="true">2</i><span>Choisis la journée</span></li>'
        +'<li><i aria-hidden="true">3</i><span><b>Télécharge le CSV</b>, puis dépose-le ici</span></li>'
      +'</ol>'
      +'<p class="sj-gr-p">Une semaine à rattraper ? Choisis plusieurs fichiers : chaque séance va à sa date. Les frais sont comptés au contrat, d’après ta prop firm.</p>'
    +'</section>'
    +'<section class="sj-gr" aria-label="Où trouver le relevé TopStep">'
      +'<h3 class="sj-gr-t">Où le trouver sur TopStep</h3>'
      +'<ol class="sj-gr-b sj-etapes">'
        +'<li><i aria-hidden="true">1</i><span>Dans <b>TopstepX</b>, ouvre l’onglet <b>Trades</b></span></li>'
        +'<li><i aria-hidden="true">2</i><span>Choisis les dates</span></li>'
        +'<li><i aria-hidden="true">3</i><span><b>Export</b>, puis dépose le CSV ici</span></li>'
      +'</ol>'
      +'<p class="sj-gr-p">Un seul fichier peut couvrir plusieurs jours : chaque séance va à sa date. Les frais et les commissions du fichier sont repris tels quels.</p>'
    +'</section>'
    +(L?sjLienHTML(L):'');
}
function sjLienHTML(L){
  var n=(L.comptes||[]).length;
  return '<section class="sj-gr"><div class="sj-gr-b"><div class="sj-li">'
    +'<span class="sj-tu" aria-hidden="true">'+sjSF('link','lien')+'</span>'
    +'<span class="sj-li-t"><b>Compte lié à « '+sjE(L.nom||'son groupe')+' »</b><em>Ici, le relevé ne remplit que ce compte. Depuis la page du groupe, il remplit ses '+n+' comptes.</em></span>'
    +'<button type="button" class="sj-verre sj-pt" data-a="groupe" data-id="'+sjE(L.id)+'" data-f="groupe">Ouvrir le groupe</button>'
    +'</div></div></section>';
}
/* « Saisir à la main » */
function sjMainHTML(){
  var pd=sjPd(), i=sjJourDe(pd,SJ.date), d=i>=0?pd.days[i]:null, nT=sjCarnet();
  var jours=sjOuvres(4), autre=jours.indexOf(SJ.date)<0;
  var h='<section class="sj-gr"><h3 class="sj-gr-t">Le jour</h3>'
    +'<div class="sj-jours" role="radiogroup" aria-label="Jour de la séance">'
    +jours.map(function(iso){
      var on=iso===SJ.date, k=sjJourDe(pd,iso), dj=k>=0?pd.days[k]:null, deja=!!(dj&&(sjStatut(dj)||(parseFloat(dj.pl)||0)!==0||sjTrades(pd,iso).length));
      return '<button type="button" class="sj-j'+(deja?' deja':'')+'" role="radio" aria-checked="'+on+'" tabindex="'+(on||(autre&&iso===jours[0])?0:-1)+'" data-jour="'+iso+'" data-f="j-'+iso+'"'
        +' aria-label="'+sjE(sjJourMot(iso)+', '+sjDateLongue(iso)+(deja?', séance déjà saisie':''))+'"'+(deja?' data-tip="Séance déjà saisie : elle sera mise à jour"':'')+'>'
        +'<em>'+sjE(sjJourMot(iso))+'</em><b>'+sjE(sjDateCourte(iso))+'</b>'+(deja?'<i class="sj-j-pt" aria-hidden="true"></i>':'')+'</button>';
    }).join('')
    +'</div>'
    +'<div class="sj-gr-b"><div class="sj-li sj-autre'+(autre?' on':'')+'">'
      +'<span class="sj-tu" aria-hidden="true">'+sjSF('calendar','cal')+'</span>'
      +'<span class="sj-li-t"><b>Une autre date</b>'+(autre?'<em>'+sjE(sjDateLongue(SJ.date))+'</em>':'')+'</span>'
      +'<input type="date" class="sj-date" id="sj-date" data-f="date" value="'+sjE(SJ.date)+'" max="'+sjE(sjAuj())+'" required aria-label="Une autre date pour la séance">'
    +'</div></div>';
  if(d)h+=sjDejaHTML(d,i,nT);
  h+='</section>';
  // Le résultat
  h+='<section class="sj-gr"><h3 class="sj-gr-t">Le résultat</h3>';
  if(nT){
    var pl=parseFloat(d&&d.pl)||0;
    h+='<div class="sj-gr-b"><div class="sj-li"><span class="sj-tu" aria-hidden="true">'+sjSF('doc_text','fiche')+'</span>'
      +'<span class="sj-li-t"><b>Calculé depuis ton relevé</b><em>'+nT+' trade'+(nT>1?'s':'')+' importé'+(nT>1?'s':'')+' : le P&amp;L se recalcule à chaque import</em></span>'
      +'<span class="sj-li-v '+sjTon(pl)+'">'+sjM(pl)+'</span></div></div>';
  }else{
    h+='<div class="sj-res" role="radiogroup" aria-label="Résultat de la séance">'
      +sjResBtn('validated','Gain','arrow_up','fleche')+sjResBtn('zero','Breakeven','minus','x')+sjResBtn('failed','Perte','arrow_down','fleche')+'</div>';
    var zero=SJ.res==='zero', sg=SJ.res==='failed'?'−':SJ.res==='validated'?'+':'';
    h+='<div class="sj-gr-b"><label class="sj-li sj-mt'+(zero?' off':'')+'">'
      +'<span class="sj-li-t"><b>Montant net</b><em>'+(zero?'Breakeven : 0 $':'Après les frais, comme ta prop firm le compte')+'</em></span>'
      +'<span class="sj-mt-c '+(SJ.res==='failed'?'baisse':SJ.res==='validated'?'hausse':'')+'"><i aria-hidden="true">'+sg+'$</i>'
      +'<input type="text" inputmode="decimal" id="sj-montant" data-f="montant" autocomplete="off" placeholder="0" value="'+sjE(zero?'':SJ.montant)+'"'+(zero?' disabled':'')
      +' aria-label="Montant net de la séance en dollars"'+(SJ.msg?' aria-invalid="true" aria-describedby="sj-msg"':'')+'></span>'
    +'</label></div>'
    +(SJ.msg?'<p class="sj-msg" id="sj-msg" role="alert">'+sjE(SJ.msg)+'</p>':'');
  }
  h+='</section>';
  // Facultatif
  h+='<section class="sj-gr"><h3 class="sj-gr-t">Facultatif</h3>'
    +'<div class="sj-gr-b sj-fac"><div class="sj-li sj-sc-l"><span class="sj-li-t"><b>Note de la séance</b><em>'+(SJ.score?'Ta note : '+SJ.score+' sur 10':'Comment tu l’as tradée, sur 10')+'</em></span></div>'
      +'<div class="sj-sc" role="radiogroup" aria-label="Note de la séance sur 10">'
      +[1,2,3,4,5,6,7,8,9,10].map(function(n){var on=SJ.score===n;
        return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on||(!SJ.score&&n===1)?0:-1)+'" data-score="'+n+'" data-f="sc-'+n+'" aria-label="'+n+' sur 10">'+n+'</button>'}).join('')
      +'</div>'
      +'<label class="sj-li sj-nt"><span class="sj-li-t"><b>Notes de session</b></span>'
      +'<textarea id="sj-notes" data-f="notes" rows="3" placeholder="Setups pris, ce que tu as bien fait, ce que tu changes demain…">'+sjE(SJ.notes)+'</textarea></label>'
      +'<div class="sj-li sj-vd"><span class="sj-li-t"><b>Vidéo de la séance</b><em>Colle le lien YouTube, Vimeo ou Twitch : elle se lit ici, dans Minotor</em></span>'
      +'<input type="url" id="sj-video" data-f="video" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://youtu.be/…" value="'+sjE(SJ.video)+'" aria-label="Lien de la vidéo de la séance"'
      +(SJ.msgV?' aria-invalid="true" aria-describedby="sj-msgv"':'')+'>'
      +'<div class="vdo-z" id="sj-vdo">'+sjVideoHTML()+'</div>'
      +(SJ.msgV?'<p class="sj-msg" id="sj-msgv" role="alert">'+sjE(SJ.msgV)+'</p>':'')
      +'</div>'
    +'</div></section>';
  return h;
}
/* La vidéo : son lecteur dès que le lien est reconnu ; un lien qui ne se lit pas ici le dit (il restera un lien). */
function sjVideoHTML(){
  var u=String(SJ.video||'').trim();if(!u)return '';
  var i=typeof vdoInfo==='function'?vdoInfo(u):null;
  if(i)return vdoHTML(i,{k:'sj',lib:'la vidéo de ta séance'});
  return '<p class="vdo-aide">'+(/^https?:\/\/\S+$/i.test(u)?'Ce lien ne se lit pas ici (YouTube, Vimeo et Twitch le peuvent) : il restera un lien, qui s’ouvre dans un nouvel onglet.'
    :'Colle l’adresse complète de la vidéo, qui commence par https://')+'</p>';
}
function sjVideoMaj(){
  var z=SJ.el&&SJ.el.querySelector('#sj-vdo');if(!z)return;
  var u=String(SJ.video||'').trim(), i=u&&typeof vdoInfo==='function'?vdoInfo(u):null, v=z.querySelector('.vdo');
  if(i&&v&&v.getAttribute('data-k')===vdoCle(i,'sj')&&+v.getAttribute('data-t')===(i.t||0))return;
  z.innerHTML=sjVideoHTML();
}
function sjResBtn(v,t,sf,repli){
  var on=SJ.res===v;
  return '<button type="button" role="radio" class="r-'+v+'" aria-checked="'+on+'" tabindex="'+(on||(!SJ.res&&v==='validated')?0:-1)+'" data-res="'+v+'" data-f="res-'+v+'">'+sjSF(sf,repli)+'<span>'+t+'</span></button>';
}
/* La séance déjà là ce jour-là : elle se met à jour (et s'ouvre d'un clic). */
function sjDejaHTML(d,i,nT){
  var pl=parseFloat(d.pl)||0, st=sjStatut(d);
  var quoi=nT?nT+' trade'+(nT>1?'s':'')+' du relevé':st||pl?'saisie à la main':'encore vide';
  return '<div class="sj-gr-b sj-deja"><div class="sj-li">'
    +'<span class="sj-tu" aria-hidden="true">'+sjSF('checkmark_circle','ok')+'</span>'
    +'<span class="sj-li-t"><b>Séance '+(i+1)+' déjà là</b><em>'+(st||pl||nT?'<span class="'+sjTon(pl)+'">'+sjM(pl)+'</span> · ':'')+sjE(quoi)+' — tu la mets à jour</em></span>'
    +'<button type="button" class="sj-verre sj-pt" data-a="voir" data-i="'+i+'" data-f="voir">Ouvrir</button>'
    +'</div></div>';
}
function sjPiedHTML(){
  var pd=sjPd(), maj=sjJourDe(pd,SJ.date)>=0;
  return '<footer class="sj-pied">'
    +'<button type="button" class="sj-verre" data-a="fermer" data-f="annuler">Annuler</button>'
    +'<button type="button" class="sj-or" data-a="ok" data-f="ok">'+(maj?'Mettre à jour':'Enregistrer')+'<span class="sj-long">&nbsp;la séance</span></button>'
    +'</footer>';
}

/* Les valeurs d'une séance déjà là se chargent dans le formulaire ; en la quittant pour un jour sans séance, le
   formulaire se vide (sinon on recopierait une séance sur une autre). */
function sjCharger(){
  var pd=sjPd(), i=sjJourDe(pd,SJ.date);
  if(i>=0){
    var d=pd.days[i], pl=parseFloat(d.pl)||0, st=sjStatut(d);
    SJ.res=st==='validated'||st==='failed'||st==='zero'?st:(pl>0?'validated':pl<0?'failed':'');
    SJ.montant=pl?String(Math.abs(pl)).replace('.',','):'';
    SJ.score=Number(d.score)||0;SJ.notes=d.notes||'';SJ.video=d.video||'';SJ.msgV='';SJ.charge=i;
  }else if(SJ.charge>=0){SJ.res='';SJ.montant='';SJ.score=0;SJ.notes='';SJ.video='';SJ.msgV='';SJ.charge=-1}
}
function sjChoisirJour(iso){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(iso||''))||iso===SJ.date)return;
  if(iso>sjAuj())iso=sjAuj();
  SJ.date=iso;SJ.msg='';sjCharger();sjRendre();
}

/* ── Les gestes ── */
function sjBrancher(ov){
  document.addEventListener('keydown',sjClavier,true);
  ov.addEventListener('mousedown',function(e){if(e.target===ov)SJ.dehors=true;else SJ.dehors=false});
  ov.addEventListener('click',function(e){
    if(e.target===ov){if(SJ.dehors)sjFermer();return}
    // La ligne « Une autre date » ouvre le calendrier maison (v11.js l'ouvre au mousedown de son champ).
    var au=e.target.closest('.sj-autre');
    if(au&&e.target.id!=='sj-date'){var di=au.querySelector('#sj-date');if(di){try{di.focus({preventScroll:true})}catch(_){}di.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true,button:0}))}return}
    var b=e.target.closest('button');if(!b||!ov.contains(b)||b.disabled)return;
    if(b.dataset.mode){if(SJ.mode!==b.dataset.mode){SJ.mode=b.dataset.mode;SJ.msg='';sjRendre();sjFocusDepart()}return}
    if(b.dataset.jour){sjChoisirJour(b.dataset.jour);return}
    if(b.dataset.res){SJ.res=b.dataset.res;SJ.msg='';sjRendre();
      if(SJ.res!=='zero'&&!sjDoigt()){var m=ov.querySelector('#sj-montant');if(m)try{m.focus({preventScroll:true})}catch(_){}}return}
    if(b.dataset.score){var n=+b.dataset.score;SJ.score=SJ.score===n?0:n;sjRendre();return}
    var a=b.dataset.a;
    if(a==='fermer')sjFermer();
    else if(a==='choisir'){var f=ov.querySelector('#sj-file');if(f)f.click()}
    else if(a==='ok')sjEnregistrer();
    else if(a==='voir'){var i=+b.dataset.i;sjFermer(true);setTimeout(function(){if(typeof cptAllerSeance==='function')cptAllerSeance(i)},30)}
    else if(a==='groupe'){var id=b.dataset.id;sjFermer(true);if(typeof lkOuvrir==='function')lkOuvrir(id)}
  });
  ov.addEventListener('input',function(e){
    var t=e.target;
    if(t.id==='sj-montant'){
      // Un signe tapé choisit le résultat : « -250 » est une perte.
      var v=t.value;
      if(/^\s*[-−]/.test(v)&&SJ.res!=='failed'){SJ.res='failed';SJ.montant=v.replace(/[-−]/g,'');SJ.msg='';sjRendre();return}
      SJ.montant=v;
      if(SJ.msg&&sjMontant()>0){SJ.msg='';var p=ov.querySelector('#sj-msg');if(p)p.remove();t.removeAttribute('aria-invalid');t.removeAttribute('aria-describedby')}
      if(!SJ.res&&sjMontant()>0){SJ.res='validated';sjRendre()}
    }
    else if(t.id==='sj-notes')SJ.notes=t.value;
    else if(t.id==='sj-video'){
      SJ.video=t.value;
      if(SJ.msgV){SJ.msgV='';var pv=ov.querySelector('#sj-msgv');if(pv)pv.remove();t.removeAttribute('aria-invalid');t.removeAttribute('aria-describedby')}
      clearTimeout(SJ.vt);SJ.vt=setTimeout(sjVideoMaj,160);
    }
  });
  ov.addEventListener('change',function(e){
    var t=e.target;
    if(t.id==='sj-date')sjChoisirJour(t.value||SJ.date);
    else if(t.id==='sj-file'){var l=t.files;sjFichiers(l);t.value=''}
  });
  // Le relevé déposé sur la feuille (n'importe où) : jamais sur le navigateur, jamais deux imports.
  ov.addEventListener('dragover',function(e){
    var ty=e.dataTransfer&&e.dataTransfer.types;if(!ty||Array.prototype.indexOf.call(ty,'Files')<0)return;
    e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='copy';
    if(SJ.mode!=='csv'){SJ.mode='csv';SJ.msg='';sjRendre()}
    var z=ov.querySelector('#sj-depot');if(z&&!SJ.survol){SJ.survol=true;z.classList.add('survol')}
  });
  ov.addEventListener('dragleave',function(e){
    if(e.relatedTarget&&ov.contains(e.relatedTarget))return;
    SJ.survol=false;var z=ov.querySelector('#sj-depot');if(z)z.classList.remove('survol');
  });
  ov.addEventListener('drop',function(e){
    var ty=e.dataTransfer&&e.dataTransfer.types;if(!ty||Array.prototype.indexOf.call(ty,'Files')<0)return;
    e.preventDefault();e.stopPropagation();
    SJ.survol=false;sjFichiers(e.dataTransfer.files);
  });
}
function sjClavier(e){
  var ov=SJ.el;if(!ov)return;
  // Le calendrier maison (v11.js) ou une liste de choix ouverte par-dessus : la touche est à eux.
  if(document.querySelector('.jd-cal,.jd-cf-pop'))return;
  // Une fenêtre de l'app ouverte par-dessus (jdAlerte) garde la main.
  if(document.querySelector('.jda-ov'))return;
  var t=e.target;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();sjFermer();return}
  if(e.key==='Tab'){
    var f=Array.prototype.filter.call(ov.querySelectorAll('button,input:not([type=file]),textarea,[tabindex="0"]'),function(x){return !x.disabled&&x.offsetParent!==null&&x.getAttribute('tabindex')!=='-1'});
    if(!f.length)return;
    var k=f.indexOf(document.activeElement);
    if(k<0){e.preventDefault();f[0].focus();return}
    if(e.shiftKey&&k===0){e.preventDefault();f[f.length-1].focus()}
    else if(!e.shiftKey&&k===f.length-1){e.preventDefault();f[0].focus()}
    return;
  }
  if(!ov.contains(t))return;
  if(e.key==='Enter'&&SJ.mode==='main'){
    if(t.id==='sj-montant'||t.id==='sj-video'){e.preventDefault();sjEnregistrer();return}
    if(t.id==='sj-notes'&&(e.metaKey||e.ctrlKey)){e.preventDefault();sjEnregistrer();return}
  }
  // Les groupes de choix : les flèches passent au voisin et le choisissent (Début, Fin aux bouts).
  var g=t.closest&&t.closest('[role=radiogroup]');
  if(g&&t.getAttribute('role')==='radio'&&/^(ArrowLeft|ArrowRight|ArrowUp|ArrowDown|Home|End)$/.test(e.key)){
    var l=Array.prototype.slice.call(g.querySelectorAll('[role=radio]')), i=l.indexOf(t);
    var j=e.key==='Home'?0:e.key==='End'?l.length-1:(e.key==='ArrowRight'||e.key==='ArrowDown')?i+1:i-1;
    if(j<0||j>=l.length)return;
    e.preventDefault();
    var b=l[j];
    if(b.dataset.score){SJ.score=+b.dataset.score;sjRendre()}
    else b.click();
    var n=SJ.el&&SJ.el.querySelector('[data-f="'+b.getAttribute('data-f')+'"]');if(n)try{n.focus({preventScroll:true})}catch(_){}
  }
}

/* ── Le relevé : l'aperçu de l'import habituel, puis la séance ouverte ── */
function sjFichiers(files){
  var l=Array.prototype.slice.call(files||[]);
  if(!l.length)return;
  var csv=l.filter(function(f){return typeof tvEstCsv==='function'?tvEstCsv(f):/\.csv$/i.test(f.name||'')});
  if(!csv.length){SJ.msg='Ce n’est pas un relevé CSV : prends l’export « Performance » de Tradovate ou l’export « Trades » de TopStep (un fichier .csv).';sjRendre();return}
  sjFermer(true);
  var avant=window.tvImp, p=typeof tvFichier==='function'?tvFichier(csv):null;
  // L'import ouvert par la feuille : une fois validé, sa séance s'ouvre (tvImportValider, plus bas).
  Promise.resolve(p).then(function(){if(window.tvImp&&window.tvImp!==avant)SJ.imp=window.tvImp}).catch(function(){});
}
function sjApresImport(dates){
  var pd=null;try{pd=getUserData().accounts[currentAccount][currentPhase]}catch(_){}
  if(!pd||!dates.length)return;
  var der=dates.slice().sort().pop(), i=sjJourDe(pd,der);
  if(i>=0)setTimeout(function(){if(typeof cptAllerSeance==='function')cptAllerSeance(i)},140);
}

/* ── À la main : écrire la séance ── */
function sjMontant(){
  var s=String(SJ.montant||'').replace(/[\s  $€]/g,'').replace(/[-−+]/g,'');
  if(/,\d{1,2}$/.test(s))s=s.replace(/\./g,'').replace(',','.');else s=s.replace(/,/g,'');
  var n=parseFloat(s);
  return isFinite(n)?Math.round(Math.abs(n)*100)/100:0;
}
function sjEnregistrer(){
  var data=getUserData(), acc=data&&data.accounts&&data.accounts[SJ.nom];
  if(!acc||!acc[SJ.ph])return;
  var pd=acc[SJ.ph];if(!Array.isArray(pd.days))pd.days=[];
  var iso=SJ.date, nT=sjJourDe(pd,iso)>=0?sjTrades(pd,iso).length:0;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)){SJ.msg='Choisis le jour de la séance.';sjRendre();return}
  var vu=String(SJ.video||'').trim();
  if(vu&&!/^https?:\/\/\S+$/i.test(vu)){SJ.msgV='Ce n’est pas une adresse : colle le lien complet de la vidéo (https://…).';sjRendre();
    var vi=SJ.el&&SJ.el.querySelector('#sj-video');if(vi)try{vi.focus()}catch(_){}return}
  if(!nT){
    if(!SJ.res){SJ.msg='Dis si la séance est un gain, un breakeven ou une perte.';sjRendre();var r=SJ.el&&SJ.el.querySelector('.sj-res [role=radio]');if(r)r.focus();return}
    if(SJ.res!=='zero'&&!(sjMontant()>0)){SJ.msg='Indique le montant de ta séance (après les frais).';sjRendre();var m=SJ.el&&SJ.el.querySelector('#sj-montant');if(m)m.focus();return}
  }
  var avant=pd.days.slice(), i=sjJourDe(pd,iso), d;
  if(i>=0)d=pd.days[i];
  else{
    // Une séance vide d'autrefois (« + Séance ») sert d'abord : elle attendait justement sa saisie.
    var b=-1;
    for(var k=0;k<pd.days.length;k++){var x=pd.days[k];if(!String(x.date||'').trim()&&typeof jourVide==='function'&&jourVide(Object.assign({},x,{ajoutee:false}))){b=k;break}}
    if(b>=0){d=pd.days.splice(b,1)[0];delete d.ajoutee}
    else d=typeof emptyDay==='function'?emptyDay():{pl:0,notes:'',validated:false,status:'',date:'',sessions:[],score:0,plages:[]};
    d.date=iso;
    // À sa place dans l'ordre des dates : S1 reste la plus ancienne.
    var p=-1;
    for(var q=0;q<pd.days.length;q++){var dq=String(pd.days[q].date||'').slice(0,10);if(dq&&dq>iso){p=q;break}}
    if(p<0)pd.days.push(d);else pd.days.splice(p,0,d);
  }
  if(!nT){
    var v=SJ.res==='zero'?0:(SJ.res==='failed'?-1:1)*sjMontant();
    d.pl=Math.round(v*100)/100;d.status=SJ.res;d.validated=SJ.res==='validated';
  }
  d.score=SJ.score||0;
  d.notes=String(SJ.notes||'');
  d.video=vu;
  if(typeof lkRecopier==='function'){lkRecopier(SJ.nom,SJ.ph,d,'notes',data);lkRecopier(SJ.nom,SJ.ph,d,'score',data)}
  // Comme « + Séance » : l'objectif d'un financé ne suit pas le nombre de séances.
  if(SJ.ph==='funded'&&!(pd.phaseTotal>0)&&typeof objectifGlobal==='function')pd.phaseTotal=objectifGlobal(pd,'funded');
  sjDecaler(avant,pd.days);
  var j=pd.days.indexOf(d);
  saveUserData(data);
  var ici=currentAccount===SJ.nom&&currentPhase===SJ.ph;
  sjFermer(true);
  if(ici){
    try{renderDays()}catch(e){console.error('séances:',e)}
    try{updateModalSummary()}catch(_){}
  }
  try{renderAccounts()}catch(_){}
  if(ici&&j>=0)setTimeout(function(){if(typeof cptAllerSeance==='function')cptAllerSeance(j)},sjCalme()?0:90);
}
/* Une séance glissée à sa place décale les suivantes : les séances dépliées le restent (jourPlisSuivre, index.html). */
function sjDecaler(avant,apres){try{if(typeof jourPlisSuivre==='function')jourPlisSuivre(SJ.nom+'|'+SJ.ph,avant,apres)}catch(_){}}

/* ── Depuis une carte du tableau de bord (menu ⋯) : la fiche, puis la feuille ── */
function sjDepuisCarte(nom){
  if(typeof openAccountPage!=='function')return;
  openAccountPage(nom);
  setTimeout(function(){sjOuvrir()},sjCalme()?0:220);
}

/* ── Les branchements ── */
(function(){
  // Après chaque rendu des séances : « + Séance » ouvre la feuille ; le journal vide dit quoi faire.
  var oR=window.renderDays;
  if(typeof oR==='function')window.renderDays=function(){
    var r=oR.apply(this,arguments);
    try{if(sjV2())sjSeancesBrancher()}catch(e){console.warn('séance du jour',e)}
    return r;
  };
  // L'import ouvert par la feuille : sa séance s'ouvre et s'allume une fois validé.
  var oV=window.tvImportValider;
  if(typeof oV==='function')window.tvImportValider=async function(){
    var moi=!!(SJ.imp&&window.tvImp&&SJ.imp===window.tvImp), dates=moi?(window.tvImp.neuf||[]).map(function(t){return t.date}):[];
    var r=await oV.apply(this,arguments);
    if(moi){SJ.imp=null;try{sjApresImport(dates)}catch(e){console.warn('séance importée',e)}}
    return r;
  };
})();
function sjSeancesBrancher(){
  var ad=document.querySelector('#account-page-host .fc-add-day')||document.querySelector('.fc-add-day');
  if(ad&&ad.dataset.sj!=='1'){
    ad.dataset.sj='1';
    ad.removeAttribute('onclick');ad.removeAttribute('title');
    ad.setAttribute('data-tip','Importer ton relevé ou saisir une séance');
    ad.setAttribute('aria-haspopup','dialog');
    ad.onclick=function(e){e.preventDefault();if(sjV2())sjOuvrir();else if(typeof adjustDaysCount==='function')adjustDaysCount(1)};
  }
  var v=document.querySelector('#modal-days>.fc-vide');
  if(v&&!v.querySelector('.sj-vide')){
    v.innerHTML='<div class="sj-vide" data-casse="non">'
      +'<span class="sj-vide-ic" aria-hidden="true">'+sjSF('calendar_badge_plus','plus')+'</span>'
      +'<b>Ta première séance</b>'
      +'<p>Importe ton relevé Tradovate ou TopStep : le P&amp;L, les trades et les horaires se remplissent tout seuls. Pas de relevé ? Saisis ton résultat à la main.</p>'
      +'<div class="sj-vide-b"><button type="button" class="sj-or" onclick="sjOuvrir(\'csv\')">'+sjSF('tray_arrow_down','fleche')+'<span>Importer mon relevé</span></button>'
      +'<button type="button" class="sj-verre" onclick="sjOuvrir(\'main\')">'+sjSF('square_pencil','fiche')+'<span>Saisir à la main</span></button></div>'
      +'</div>';
  }
  // Une vraie ligne en tête du journal, là où la séance nouvelle va s'afficher (la plus récente en haut) — remarque de
  // l'utilisateur, 15 octobre 2026 : « le bouton séance n'est pas forcément visible, on pourrait mieux faire ». Elle
  // remplace la petite pastille « + Séance » du titre (cachée en v2, seance.css) ; le journal vide garde ses deux boutons.
  var h=document.getElementById('modal-days');
  if(h){
    var row=h.querySelector(':scope>.sj-ajout');
    if(!h.querySelector(':scope>.day-card')){if(row)row.remove()}
    else{
      if(!row){
        row=document.createElement('button');row.type='button';row.className='sj-ajout';
        row.setAttribute('aria-haspopup','dialog');row.setAttribute('data-casse','non');row.setAttribute('data-carre','');
        row.innerHTML='<span class="sj-ajout-i" aria-hidden="true">'+sjSF('plus','plus')+'</span>'
          +'<span class="sj-ajout-t"><b>Saisir une séance</b><em>Importe ton relevé Tradovate ou TopStep, ou saisis ton résultat à la main</em></span>'
          +'<span class="sj-ajout-ch" aria-hidden="true">'+sjSF('chevron_right','fleche')+'</span>';
        row.onclick=function(e){e.preventDefault();sjOuvrir()};
      }
      if(h.firstElementChild!==row)h.insertBefore(row,h.firstElementChild);
    }
  }
}
