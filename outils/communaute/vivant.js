/* ══════════════════════════════════════════════════════════════════════
   LE FIL, PLUS LOIN (23 octobre 2026 : « pour le Fil et Explorer, faire quelque chose d'exceptionnel, que ce soit
   l'Instagram du trading ; tu n'enlèves rien de ce qu'il y a actuellement, c'est très bien, mais il faut aller plus
   loin »). Préfixe cms, état CMS. Le Reel du trading (les replays) est à part : replays.js.
     · les sondages : une question, deux à quatre réponses, une durée ; on vote d'un clic, on change d'avis tant qu'il
       court ; son vote vit dans votes.<uid>.p (comme la note d'une séance : la règle qui laisse liker une publication le
       laisse passer, aucune règle de plus) ; les résultats en barres grises pleines (un vote n'est ni un gain ni une
       perte) ; refusé par Firestore, le sondage part dans l'enveloppe du texte, comme le reste ;
     · « Des traders pour toi » glissés dans le Fil, après la sixième publication (les cartes d'Explorer, × pour en
       écarter une le temps de la visite) ;
     · « Tu es à jour » : après les publications des trois derniers jours ;
     · épingler jusqu'à trois de ses publications en tête de son mur (social.epingles, publié dans public.epingles) ;
     · répondre à la story d'un trader par un message privé.
   Styles : vivant.css. Test : cmvivant.mjs.
   ══════════════════════════════════════════════════════════════════════ */
var CMS={sugX:{},aJour:72*36e5};
var CMS_DUREES=[['1h','1 h',36e5],['24h','24 h',864e5],['3j','3 jours',3*864e5],['7j','7 jours',7*864e5]];
// Des idées de sondage, prêtes en un clic (une question à la communauté, jamais un conseil).
var CMS_IDEES=[
  ['Le NQ demain ?',['Hausse','Baisse','Range']],
  ['Tu trades l’annonce ?',['Oui, en taille réduite','Non, je coupe','Je la trade']],
  ['Ta séance aujourd’hui ?',['Verte','Rouge','Pas tradé']]
];
Object.assign(CM_IC,{
  sondage:'<path d="M4 6h11M4 12h16M4 18h7"/>',
  epingle:'<path d="M15 3.8l5.2 5.2-2.7.9-3.3 3.3.4 3.9-1.3 1.3-3.6-3.6-4.9 4.9M8.4 15.4L4.8 11.8l1.3-1.3 3.9.4 3.3-3.3.9-2.7"/>',
  ajour:'<circle cx="12" cy="12" r="8.5"/><path d="M8.2 12.3l2.6 2.6 5-5.1"/>'
});

/* ═══ LES SONDAGES ═══ */
function cmsSd(){return sf.sd||(sf.sd={q:'',o:['',''],d:'24h'})}
function cmsSondageEditHTML(){
  var S=cmsSd(), n=S.o.length;
  return '<div class="cm-pk cms-ed">'
    +'<div class="cm-pk-t">'+cmI('sondage')+'Ton sondage <em>une question à la communauté, deux à quatre réponses</em></div>'
    +'<div class="cms-ed-id" role="group" aria-label="Des idées de sondage">'+CMS_IDEES.map(function(x,i){
        return '<button type="button" class="cm-chip" onclick="cmsIdee('+i+')">'+esc(x[0])+'</button>'}).join('')+'</div>'
    +'<input id="cms-q" class="cms-ed-q" maxlength="120" placeholder="Ta question (ex. : le NQ finit la semaine au-dessus de 21 500 ?)" aria-label="La question du sondage" value="'+esc(S.q)+'" oninput="cmsSd().q=this.value;cmsMsg(\'\')" onkeydown="cmsEdTouche(event,-1)" autocomplete="off"/>'
    +'<ol class="cms-ed-o">'+S.o.map(function(v,i){
        return '<li><span class="cms-ed-n" aria-hidden="true">'+(i+1)+'</span><input id="cms-o'+i+'" maxlength="40" placeholder="Réponse '+(i+1)+(i<2?'':' (facultative)')+'" aria-label="Réponse '+(i+1)+'" value="'+esc(v)+'" oninput="cmsSd().o['+i+']=this.value;cmsMsg(\'\')" onkeydown="cmsEdTouche(event,'+i+')" autocomplete="off"/>'
          +(n>2?'<button type="button" class="cm-rond mini cms-ed-x" onclick="cmsRetirer('+i+')" aria-label="Retirer la réponse '+(i+1)+'">'+cmI('croix')+'</button>':'')+'</li>'}).join('')+'</ol>'
    +(n<4?'<button type="button" class="cm-lien cms-ed-plus" onclick="cmsAjouter()">'+cmI('plus')+'Ajouter une réponse</button>':'')
    +'<div class="cms-ed-d"><span>Durée</span><div class="cm-seg cms-ed-seg" role="radiogroup" aria-label="Durée du sondage" onkeydown="cmsDureeTouche(event)">'+CMS_DUREES.map(function(x){var on=S.d===x[0];
        return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-d="'+x[0]+'" onclick="cmsDuree(\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div></div>'
    +'<p class="cms-ed-msg" id="cms-msg" role="alert"></p>'
  +'</div>';
}
function cmsMsg(t){var m=document.getElementById('cms-msg');if(m)m.textContent=t||''}
function cmsRendreEd(foc){
  var el=document.querySelector('.cms-ed'); if(!el){renderCommu();return}
  var tmp=document.createElement('div'); tmp.innerHTML=cmsSondageEditHTML(); el.replaceWith(tmp.firstElementChild);
  if(foc){var f=document.getElementById(foc);if(f){f.focus();try{f.setSelectionRange(f.value.length,f.value.length)}catch(_){}}}
}
function cmsIdee(i){var x=CMS_IDEES[i]; if(!x)return; var S=cmsSd(); S.q=x[0]; S.o=x[1].slice(); cmsRendreEd('cms-q')}
function cmsAjouter(){var S=cmsSd(); if(S.o.length>=4)return; S.o.push(''); cmsRendreEd('cms-o'+(S.o.length-1))}
function cmsRetirer(i){var S=cmsSd(); if(S.o.length<=2)return; S.o.splice(i,1); cmsRendreEd('cms-o'+Math.min(i,S.o.length-1))}
function cmsDuree(k){cmsSd().d=k;
  document.querySelectorAll('.cms-ed-seg button').forEach(function(b){var on=b.dataset.d===k;b.classList.toggle('on',on);b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1;if(on&&document.activeElement&&document.activeElement.closest('.cms-ed-seg'))b.focus()});
  if(typeof cmPils==='function')cmPils(document.querySelector('.cms-ed'));
}
function cmsDureeTouche(e){
  var L=CMS_DUREES.map(function(x){return x[0]}), i=L.indexOf(cmsSd().d), j=null;
  if(e.key==='ArrowRight'||e.key==='ArrowDown')j=Math.min(L.length-1,i+1);else if(e.key==='ArrowLeft'||e.key==='ArrowUp')j=Math.max(0,i-1);else if(e.key==='Home')j=0;else if(e.key==='End')j=L.length-1;
  if(j==null)return; e.preventDefault(); cmsDuree(L[j]);
}
// Entrée passe au champ suivant (au bout, une réponse de plus tant qu'il y en a moins de quatre) ; ⌘ / Ctrl + Entrée publie.
function cmsEdTouche(e,i){
  if(e.key!=='Enter')return;
  e.preventDefault();
  if(e.metaKey||e.ctrlKey){sfPublier();return}
  var S=cmsSd(), n=S.o.length;
  if(i<n-1){var f=document.getElementById('cms-o'+(i+1));if(f)f.focus();return}
  if(i===n-1&&n<4&&String(S.o[i]||'').trim()){cmsAjouter();return}
  var t=document.getElementById('sf-ta'); if(t)t.focus();
}
// Ce qui part : la question, les réponses (deux au moins, sans doublon) et la fin ; sinon le champ fautif le dit.
function cmsSondagePayload(){
  var S=cmsSd(), q=String(S.q||'').trim().slice(0,120), o=[], vus={}, err='', f='';
  S.o.forEach(function(v,i){v=String(v||'').trim().slice(0,40);if(!v)return;var k=v.toLowerCase();if(vus[k]){err=err||'Deux réponses sont identiques.';f=f||'cms-o'+i;return}vus[k]=1;o.push(v)});
  if(!q){err='Écris la question de ton sondage.';f='cms-q'}
  else if(o.length<2&&!err){err='Il faut au moins deux réponses.';f='cms-o'+(String(S.o[0]||'').trim()?1:0)}
  if(err){cmsMsg(err);var x=document.getElementById(f);if(x){x.focus();x.classList.remove('cm-secoue');void x.offsetWidth;x.classList.add('cm-secoue')}return null}
  var D=CMS_DUREES.find(function(x){return x[0]===S.d})||CMS_DUREES[1];
  return {q:q,o:o.slice(0,4),fin:Date.now()+D[2]};
}
// Le sondage d'une publication, contrôlé (une donnée d'ailleurs ne casse jamais la page).
function cmsLire(p){
  var sd=cmEnv(p).sd; if(!sd||typeof sd!=='object')return null;
  var q=String(sd.q||'').trim().slice(0,120), o=Array.isArray(sd.o)?sd.o.map(function(v){return String(v==null?'':v).trim().slice(0,40)}).filter(Boolean).slice(0,4):[];
  if(!q||o.length<2)return null;
  return {q:q,o:o,fin:Number(sd.fin)||0};
}
function cmsComptes(p,n){
  var c=[]; for(var i=0;i<n;i++)c.push(0);
  Object.keys((p&&p.votes)||{}).forEach(function(u){var v=p.votes[u]||{},k=Number(v.p);if(v.p!=null&&k>=0&&k<n&&k===Math.floor(k))c[k]++});
  return c;
}
function cmsReste(ms){
  var m=Math.max(0,Math.round(ms/6e4));
  if(m<60)return m<=1?'moins d’une minute':m+' min';
  var h=Math.round(m/60); if(h<48)return h+' h';
  return Math.round(h/24)+' jours';
}
function cmsSondageHTML(p,o){
  o=o||{};
  var S=cmsLire(p); if(!S)return '';
  var pid=esc(p.id), C=cmsComptes(p,S.o.length), tot=C.reduce(function(a,b){return a+b},0), mien=cmVote(p).p;
  var fini=S.fin&&Date.now()>=S.fin, auteur=p.uid===sfMoi(), voir=fini||mien!=null||auteur||o.mini, max=Math.max.apply(null,C);
  var pc=function(i){return tot?Math.round(C[i]/tot*100):0};
  var meta=(tot?cmPl(tot,'vote'):'Pas encore de vote')+' · '+(fini?'Terminé':S.fin?'Se termine dans '+cmsReste(S.fin-Date.now()):'En cours');
  var lignes=S.o.map(function(v,i){
    var on=mien===i, lead=voir&&tot&&C[i]===max;
    var lib=v+(voir?' : '+pc(i)+' %, '+cmPl(C[i],'vote'):'')+(on?' (ton vote)':'');
    if(voir)return '<'+(fini||o.mini?'div':'button type="button" onclick="cmsVoter(\''+pid+'\','+i+')" aria-pressed="'+on+'"')+' class="cms-sd-o res'+(on?' mien':'')+(lead?' tete':'')+'" style="--p:'+pc(i)+'%" aria-label="'+esc(lib)+'">'
      +'<span class="cms-sd-b" aria-hidden="true"></span><span class="cms-sd-t">'+esc(v)+(on?cmI('check','cms-sd-ok'):'')+'</span><b>'+pc(i)+' %</b></'+(fini||o.mini?'div':'button')+'>';
    return '<button type="button" class="cms-sd-o" onclick="cmsVoter(\''+pid+'\','+i+')" aria-label="'+esc('Voter : '+v)+'"><span class="cms-sd-t">'+esc(v)+'</span></button>';
  }).join('');
  return '<div class="cms-sd'+(voir?' voir':'')+(fini?' fini':'')+(o.mini?' mini':'')+'" data-cms="'+pid+'">'
    +'<span class="cms-sd-sur">'+cmI('sondage')+'Sondage</span>'
    +'<b class="cms-sd-q">'+esc(S.q)+'</b>'
    +'<div class="cms-sd-l" role="group" aria-label="'+esc('Sondage : '+S.q)+'">'+lignes+'</div>'
    +'<span class="cms-sd-m">'+meta+(voir&&!fini&&!o.mini&&mien!=null?' · tu peux changer d’avis':'')+'</span>'
  +'</div>';
}
async function cmsVoter(pid,i){
  var p=socPost(pid), S=p&&cmsLire(p); if(!S||(S.fin&&Date.now()>=S.fin))return;
  if(cmVote(p).p===i)return;
  var v=await cmVoter(pid,function(v){v.p=i});
  cmsMaj(pid);
  if(v&&!cmCalme())document.querySelectorAll('[data-cms="'+CSS.escape(pid)+'"]').forEach(function(x){x.classList.add('vient');setTimeout(function(){x.classList.remove('vient')},900)});
  // le focus reste sur la réponse choisie
  var b=document.querySelector('[data-cms="'+CSS.escape(pid)+'"] .cms-sd-o.mien'); if(b&&b.focus)try{b.focus({preventScroll:true})}catch(_){}
}
function cmsMaj(pid){
  var p=socPost(pid); if(!p)return;
  document.querySelectorAll('[data-cms="'+CSS.escape(pid)+'"]').forEach(function(x){
    var tmp=document.createElement('div'); tmp.innerHTML=cmsSondageHTML(p,{mini:x.classList.contains('mini')}); var n=tmp.firstElementChild; if(n)x.replaceWith(n);
  });
}

/* ═══ DANS LE FIL : DES TRADERS POUR TOI, « TU ES À JOUR » ═══ */
function cmsSuggestionsHTML(){
  if(typeof exDonnees!=='function'||typeof exCarteHTML!=='function'||!soc.public)return '';
  var D=exDonnees(), L=D.toi.filter(function(x){return !CMS.sugX[x.u.uid]}).slice(0,10);
  if(L.length<2)return '';
  return '<section class="cms-sug" aria-labelledby="cms-sug-t" data-carre>'
    +'<header class="cms-sug-h"><h3 id="cms-sug-t">Des traders pour toi</h3><button type="button" class="cms-lien" onclick="socOnglet(\'explorer\')">Tout voir</button></header>'
    +'<div class="cms-sug-r" role="list">'+L.map(function(x,i){
        var h=exCarteHTML(x,i,'toi');
        return h.replace('<div class="cm-xp-pc" role="listitem"','<div class="cm-xp-pc cms-sug-c" role="listitem"')
          .replace(/(<div class="cm-xp-pc cms-sug-c"[^>]*>)/,'$1<button type="button" class="cms-sug-x" onclick="cmsEcarter(\''+esc(x.u.uid)+'\',this)" aria-label="'+esc('Écarter '+x.u.pseudo)+'">'+cmI('croix')+'</button>');
      }).join('')+'</div>'
  +'</section>';
}
function cmsEcarter(uid,b){
  CMS.sugX[uid]=1;
  var c=b&&b.closest('.cms-sug-c'), r=c&&c.parentNode, suiv=c&&(c.nextElementSibling||c.previousElementSibling);
  if(!c)return;
  var fin=function(){c.remove();if(r&&!r.children.length){var s=r.closest('.cms-sug');if(s)s.remove()}
    var f=suiv&&suiv.querySelector('.cms-sug-x');if(f)f.focus({preventScroll:true})};
  if(cmCalme())fin();else{c.classList.add('part');setTimeout(fin,260)}
}
function cmsAJourHTML(tout){
  return '<div class="cms-ajour" role="note">'
    +'<span class="cms-ajour-i" aria-hidden="true">'+cmI('check')+'</span>'
    +'<b>Tu es à jour</b>'
    +'<span>'+(tout?'Tu as vu toutes les publications.':'Tu as vu les publications des trois derniers jours.')+'</span>'
    +(tout?'':'<em>Publications plus anciennes</em>')
  +'</div>';
}
// La liste du Fil : les replays après la deuxième publication, les traders pour toi après la sixième, « Tu es à jour » après
// la dernière des trois derniers jours (dans les listes rangées par date : ni « Enregistrés », ni « Mes posts »).
(function(){
  var o=window.cmListeHTML; if(typeof o!=='function')return;
  window.cmListeHTML=function(l){
    if(!l.length)return o(l);
    var parts=l.map(function(p,i){return sfPostHTML(p,i)}), plus={}, met=function(i,h){if(h)(plus[i]=plus[i]||[]).push(h)};
    var date=sf.filtre!=='favoris'&&sf.filtre!=='moi'&&!sf.tag;
    if(date){
      var lim=Date.now()-CMS.aJour, k=-1;
      l.forEach(function(p,i){if(Number(p.cree)>=lim)k=i});
      if(k>=0)met(k+1,cmsAJourHTML(k===l.length-1));
    }
    if(typeof cmrRangHTML==='function'&&sf.filtre!=='favoris')met(Math.min(2,l.length),cmrRangHTML('fil'));
    if(date)met(Math.min(6,l.length),cmsSuggestionsHTML());
    var h='';
    for(var i=0;i<=parts.length;i++){if(plus[i])h+=plus[i].join('');if(i<parts.length)h+=parts[i]}
    return h;
  };
})();

/* ═══ ÉPINGLER SUR SON PROFIL ═══ */
function cmsEpingles(uid){
  uid=uid||sfMoi();
  var L=uid===sfMoi()?(socProfil().epingles||[]):((typeof spDonnees==='function'?(spDonnees(uid).pu||{}):{}).epingles||[]);
  return Array.isArray(L)?L.filter(function(x){return typeof x==='string'&&x}).slice(0,3):[];
}
function cmsEpingleItemHTML(p){
  var on=cmsEpingles().indexOf(p.id)>=0;
  return '<button type="button" role="menuitem" data-cms-pin="'+esc(p.id)+'" onclick="cmsEpingler(\''+esc(p.id)+'\')">'+cmI('epingle')+(on?'Retirer de mon profil':'Épingler sur mon profil')+'</button>';
}
async function cmsEpingler(pid){
  if(typeof cmMenusFermer==='function')cmMenusFermer();
  var d=getUserData(); if(!d)return;
  d.social=Object.assign({pseudo:'',visible:false},d.social);
  var L=(d.social.epingles||[]).filter(function(x){return typeof x==='string'&&x}), i=L.indexOf(pid);
  if(i>=0)L.splice(i,1);
  else{
    if(L.length>=3){jdAlerte({titre:'Trois publications déjà épinglées',texte:'Retire l’une d’elles de ton profil (menu ⋯, « Retirer de mon profil ») pour épingler celle-ci.',type:'info'});return}
    L.unshift(pid);
  }
  d.social.epingles=L.slice(0,3);
  await saveUserData(d);
  sfToast(i>=0?'Retirée de ton profil':'Épinglée en tête de ton profil');
  // le menu ⋯ de la publication, là où elle est affichée, dit maintenant l'inverse
  document.querySelectorAll('[data-cms-pin="'+CSS.escape(pid)+'"]').forEach(function(x){x.outerHTML=cmsEpingleItemHTML({id:pid})});
  if(typeof socPublier==='function')socPublier().catch(function(){});
  if(currentView==='commu'&&soc.onglet==='profil')renderCommu();
}
// Le mur d'un profil : ses publications épinglées d'abord (dans l'ordre où elles l'ont été), l'épingle sur leur tuile.
(function(){
  var oM=window.cmMurHTML, oT=window.cmTuileHTML;
  if(typeof oM==='function')window.cmMurHTML=function(L,cle,vide){
    var m=/^mur:(.+)$/.exec(String(cle||'')); if(!m||!L.length)return oM(L,cle,vide);
    var E=cmsEpingles(m[1]); if(!E.length)return oM(L,cle,vide);
    var pins=E.map(function(id){return L.find(function(p){return p.id===id})}).filter(Boolean);
    var reste=L.filter(function(p){return pins.indexOf(p)<0});
    CMS.pins=new Set(pins.map(function(p){return p.id}));
    try{return oM(pins.concat(reste),cle,vide)}finally{CMS.pins=null}
  };
  if(typeof oT==='function')window.cmTuileHTML=function(p,o){
    var h=oT(p,o);
    if(!CMS.pins||!p||!CMS.pins.has(p.id))return h;
    return h.replace('class="cm-tuile ','class="cm-tuile cms-pin ').replace(' aria-label="',' aria-label="Épinglée · ')
      .replace('</button>','<span class="cms-pin-b" aria-hidden="true">'+cmI('epingle')+'</span></button>');
  };
})();

/* ═══ RÉPONDRE À UNE STORY ═══ */
function cmsStoryReponseHTML(st){
  if(typeof cmmEnvoyer!=='function'||typeof cmmCid!=='function'||!st||st.moi)return '';
  var nom=st.pseudo||'ce trader';
  return '<form class="cms-sr" onsubmit="event.preventDefault();cmsStoryRepondre(this,\''+esc(st.uid)+'\')">'
    +'<input class="cms-sr-i" maxlength="500" placeholder="'+esc('Répondre à '+nom+'…')+'" aria-label="'+esc('Répondre à '+nom+' en message privé')+'" autocomplete="off"'
      +' onfocus="sfSt.pause=true" onblur="sfSt.pause=false;sfSt.der=performance.now()"/>'
    +'<button type="submit" class="cm-rond cms-sr-b" aria-label="Envoyer">'+cmI('avion')+'</button>'
  +'</form>';
}
// « d’aujourd’hui », « d’hier », « du 16 oct. »
function cmsQuand(iso){
  iso=String(iso||'').slice(0,10); if(!iso)return '';
  var auj=todayISO(); if(iso===auj)return 'd’aujourd’hui';
  if(typeof svIsoDec==='function'&&iso===svIsoDec(auj,-1))return 'd’hier';
  var d=cmDateC(iso); return d?'du '+d:'';
}
async function cmsStoryRepondre(f,uid){
  var i=f.querySelector('.cms-sr-i'), t=String(i&&i.value||'').trim(); if(!t)return;
  var st=(sf.stories||[])[sfSt.u], quand=st&&st.iso?cmsQuand(st.iso):'';
  var nom=st&&st.pseudo||'ce trader';
  if(typeof CMM==='object'&&CMM.ko==='regle'){jdAlerte({titre:'La messagerie n’est pas encore ouverte',texte:'La règle Firestore des conversations doit être publiée.',type:'info'});return}
  i.value=''; i.blur();
  var x=await cmmEnvoyer(cmmCid(sfMoi(),uid),'En réponse à ta séance'+(quand?' '+quand:'')+' : '+t);
  sfToast(x&&!x.echec?'Message envoyé à '+nom:'Message non envoyé à '+nom);
}
