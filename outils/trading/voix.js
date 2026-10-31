/* ═══ TA VOIX AU MOMENT DU TRADE (outils/trading/voix.js, préfixe mtv, état MTV) ═══
   Le bonus du débrief qui s'écrit tout seul (idées de la synchro Tradovate choisies par l'utilisateur, 18 octobre 2026) :
   « un bouton dans le Mode Trading pour dire cinq secondes au moment d'un trade : au replay, ta voix est posée à
   l'instant exact ».
   - Dans la barre du Mode Trading, « Dire » (le micro) : cinq secondes de ta voix (une plaque sous la barre : l'anneau
     qui se remplit, le niveau, ce que tu dis écrit en direct ; « Terminer » plus tôt, « Annuler »). L'instant gardé est
     celui du clic — le moment du trade.
   - Sur quel compte : ceux de ta position ouverte (la synchro Tradovate : tvxPositions, ou la dernière vue il y a moins
     de trois minutes), sinon ton seul compte en séance ; sinon la plaque te le demande (tes groupes linkés et tes comptes
     en séance).
   - Le son va dans la réserve du coffre-fort (vaultPut, comme les vocaux des notes de session), sa fiche dans la séance
     du jour de chaque compte (d.vocaux, avec ts = l'instant exact et mt = 1 ; la séance est créée si elle n'existe pas
     encore : les trades de la synchro la rempliront), ce que tu as dit dans ses notes (« 15:42:10 · … »), une copie dans
     Firestore pour un autre appareil (vxEnvoyer).
   - Sur le graphique de la séance (sgMonter enveloppé) : un repère au micro à l'instant exact de chaque vocal du Mode
     Trading (un clic l'écoute) et « Rejouer avec ta voix » : la séance se rejoue (les bougies et les trades à mesure), et
     quand elle arrive à ta voix, elle s'arrête, ta voix se fait entendre, puis la séance reprend. */
var MTV={rec:null,dernier:null,plaque:null,rejeu:{},lectT:0};
var MTV_MS=5000, MTV_PAS=6, MTV_TIC=100;       // 5 s de voix ; le rejeu : 6 s de marché toutes les 100 ms (×60)
if(typeof MT_ICO==='object'&&MT_ICO&&!MT_ICO.micro)MT_ICO.micro='<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>';
var MTV_IC={
  micro:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
  jouer:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.8v12.4a.8.8 0 0 0 1.2.7l10-6.2a.8.8 0 0 0 0-1.4l-10-6.2a.8.8 0 0 0-1.2.7z" fill="currentColor"/></svg>',
  pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/></svg>',
  ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
};
function mtvSF(n,repli){return typeof jdSF==='function'&&typeof JD_SF==='object'&&JD_SF&&JD_SF[n]?jdSF(n,'mtv-sf'):(MTV_IC[repli]||'')}
function mtvE(s){return typeof esc==='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function mtvNom(k){return typeof nomDe==='function'?nomDe(k):k}
// L'heure de Paris d'un instant (ms) : « 15:42:10 ».
function mtvHMS(ms){try{return new Date(ms).toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit',second:'2-digit'})}catch(_){return ''}}
function mtvIso(ms){try{return new Date(ms).toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'})}catch(_){return typeof todayISO==='function'?todayISO():''}}
function mtvAt(ms){return mtvIso(ms)+' '+mtvHMS(ms).slice(0,5)}
function mtvCalme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}

/* ── Le bouton de la barre ── */
function mtvBouton(){
  var b=document.getElementById('mt-barre');if(!b)return;
  var act=b.querySelector('.mt-act');if(!act)return;
  var x=act.querySelector('.mt-voix-b'), on=!!MTV.rec;
  var h='<button type="button" class="mt-bt mt-voix-b'+(on?' on':'')+'" onclick="mtvBascule()" aria-pressed="'+on+'"'
    +' data-tip="Dis ce que tu vois : 5 secondes, posées sur le graphique de ta séance à l’instant exact"'
    +' aria-label="Dire : 5 secondes de ta voix, posées sur le graphique de ta séance à l’instant exact">'+mtIco('micro')+'<span>Dire</span></button>';
  if(x){x.outerHTML=h;return}
  var p=act.querySelector('.mt-pause-b');
  if(p)p.insertAdjacentHTML('beforebegin',h);else act.insertAdjacentHTML('afterbegin',h);
}
function mtvBascule(){if(MTV.rec)mtvTerminer();else mtvDemarrer()}

/* ── Sur quel compte ── */
// Les positions de la synchro (Hichem seulement, tvxAutorise) ; pour les autres, la voix va au compte en séance, ou se choisit.
function mtvGroupesPos(){return typeof tvxAutorise==='function'&&tvxAutorise()&&typeof mthPositions==='function'?mthPositions():[]}
// La dernière position vue (l'horloge) : gardée trois minutes, pour une voix dite juste après la sortie.
window.addEventListener('jd-tvx-positions',function(){var G=mtvGroupesPos();if(G.length)MTV.dernier={ks:G[0].comptes.slice(),at:Date.now(),pos:G[0]}});
function mtvCible(){
  var G=mtvGroupesPos();
  if(G.length)return {ks:G[0].comptes.slice(),src:'position'};
  if(MTV.dernier&&Date.now()-MTV.dernier.at<3*60000)return {ks:MTV.dernier.ks.slice(),src:'position'};
  var S=typeof mtSel==='function'?mtSel():[];
  if(S.length===1)return {ks:S,src:'seul'};
  return null;
}
// Les choix de la plaque : tes groupes linkés (un choix pour tout le groupe), puis tes autres comptes en séance.
function mtvChoix(){
  var S=typeof mtSel==='function'?mtSel():[], d=getUserData()||{}, L=[], pris={}, out=[];
  try{L=typeof lkListe==='function'?lkListe(d):[]}catch(_){L=[]}
  L.forEach(function(l){var c=(l.comptes||[]).filter(function(n){return S.indexOf(n)>=0});if(c.length<2)return;c.forEach(function(n){pris[n]=1});
    out.push({ks:c,nom:String(l.nom||'Groupe linké'),sous:c.length+' comptes'})});
  S.forEach(function(n){if(!pris[n])out.push({ks:[n],nom:mtvNom(n),sous:''})});
  return out;
}
function mtvQui(ks){return ks.length>1?mtvNom(ks[0])+' ×'+ks.length:mtvNom(ks[0])}

/* ── Enregistrer ── */
async function mtvDemarrer(){
  if(MTV.rec)return;
  if(typeof VX!=='undefined'&&VX.rec){jdAlerte({titre:'Un vocal est déjà en cours',texte:'Termine d’abord le vocal des notes de session.',type:'info'});return}
  if(typeof vxPeut!=='function'||!vxPeut()){jdAlerte({titre:'Enregistrement impossible',texte:'Ce navigateur ne permet pas d’enregistrer ta voix. Essaie avec Chrome, Edge ou Safari à jour.',type:'err'});return}
  if(typeof vxStopLecture==='function')vxStopLecture();
  var t0=Date.now();
  var R=MTV.rec={t0:t0,cible:mtvCible(),attente:true,niv:[],fin:'',inter:'',srEtat:'non',fini:false};
  MTV.plaque={etat:'rec'};mtvPlaque();mtvBouton();
  var ac=null;
  try{var AC=window.AudioContext||window.webkitAudioContext;ac=new AC();if(ac.resume)ac.resume().catch(function(){})}catch(_){ac=null}
  var flux;
  try{flux=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}})}
  catch(e){
    MTV.rec=null;MTV.plaque=null;try{if(ac)ac.close()}catch(_){}
    mtvPlaque();mtvBouton();
    var refus=e&&(e.name==='NotAllowedError'||e.name==='SecurityError');
    jdAlerte(refus?{titre:'Micro refusé',texte:'Autorise le micro pour Minotor Trading dans les réglages du navigateur (l’icône à gauche de l’adresse), puis réessaie.',type:'err'}
      :{titre:'Aucun micro trouvé',texte:'Branche ou active un micro, puis réessaie.',type:'err'});
    return;
  }
  if(MTV.rec!==R){try{flux.getTracks().forEach(function(t){t.stop()})}catch(_){}try{if(ac)ac.close()}catch(_){}return}
  var type=typeof vxType==='function'?vxType():'', mr=null;
  try{mr=new MediaRecorder(flux,type?{mimeType:type,audioBitsPerSecond:16000}:{audioBitsPerSecond:16000})}catch(_){try{mr=new MediaRecorder(flux)}catch(e2){}}
  if(!mr){try{flux.getTracks().forEach(function(t){t.stop()})}catch(_){}try{if(ac)ac.close()}catch(_){}MTV.rec=null;MTV.plaque=null;mtvPlaque();mtvBouton();
    jdAlerte({titre:'Enregistrement impossible',texte:'Ce navigateur ne sait pas enregistrer le son.',type:'err'});return}
  R.flux=flux;R.mr=mr;R.morceaux=[];R.attente=false;R.debut=Date.now();
  mr.ondataavailable=function(e){if(e.data&&e.data.size)R.morceaux.push(e.data)};
  try{mr.start(500)}catch(_){mr.start()}
  try{R.ac=ac;R.an=ac.createAnalyser();R.an.fftSize=2048;ac.createMediaStreamSource(flux).connect(R.an);R.buf=new Uint8Array(R.an.fftSize)}catch(_){R.an=null}
  if(typeof vxSRDemarrer==='function')vxSRDemarrer(R);
  R.tic=setInterval(mtvTic,100);
  mtvPlaque();
  if(typeof mtVif==='function')mtVif('Ta voix s’enregistre : 5 secondes.');
}
function mtvTic(){
  var R=MTV.rec;if(!R||R.fini||!R.mr)return;
  var ms=Date.now()-R.debut, l=0;
  if(R.an){R.an.getByteTimeDomainData(R.buf);var s=0;for(var k=0;k<R.buf.length;k++){var x=(R.buf[k]-128)/128;s+=x*x}l=Math.min(1,Math.sqrt(s/R.buf.length)*5)}
  R.niv.push(l);
  mtvPlaqueMaj();
  if(ms>=MTV_MS)mtvTerminer();
}
async function mtvTerminer(annuler){
  var R=MTV.rec;if(!R||R.fini)return;
  R.fini=true;clearInterval(R.tic);
  if(!R.mr){MTV.rec=null;MTV.plaque=null;mtvPlaque();mtvBouton();return}
  var ms=Math.min(MTV_MS,Date.now()-(R.debut||R.t0));
  var finMr=new Promise(function(res){if(R.mr.state==='inactive')return res();R.mr.onstop=function(){res()};try{R.mr.stop()}catch(_){res()}setTimeout(res,3000)});
  var finSr=new Promise(function(res){if(!R.sr||R.srEtat!=='on')return res();R.srFin=res;try{annuler?R.sr.abort():R.sr.stop()}catch(_){res()}setTimeout(res,1800)});
  await Promise.all([finMr,finSr]);
  try{R.flux.getTracks().forEach(function(t){t.stop()})}catch(_){}
  var acOk=!!R.ac&&R.ac.state==='running';try{if(R.ac)R.ac.close()}catch(_){}
  MTV.rec=null;mtvBouton();
  if(annuler){MTV.plaque=null;mtvPlaque();if(typeof mtVif==='function')mtVif('Ta voix est annulée.');return}
  var texte=typeof vxPhrase==='function'?vxPhrase(vxJoindre(R.fin,R.inter)):'';
  var type=(R.mr.mimeType||(R.morceaux[0]&&R.morceaux[0].type)||'audio/webm').split(';')[0];
  var blob=new Blob(R.morceaux,{type:type});
  var pk=typeof vxOnde==='function'?vxOnde(R.niv):'', muet=!!R.an&&acOk&&!/[1-9]/.test(pk);
  var garder=(!muet||!texte)&&blob.size>=400&&ms>=400;
  if(!garder&&!texte){MTV.plaque={etat:'msg',t:'Rien n’a été entendu : ta voix n’est pas gardée.'};mtvPlaque();mtvPlaqueFin(4000);return}
  var V={t0:R.t0,ms:ms,type:type,blob:garder?blob:null,pk:pk,texte:texte,muet:muet&&garder};
  if(R.cible&&R.cible.ks.length){await mtvGarder(V,R.cible.ks);return}
  var C=mtvChoix();
  if(C.length===1){await mtvGarder(V,C[0].ks);return}
  MTV.plaque={etat:'choix',V:V,C:C};mtvPlaque();
  if(typeof mtVif==='function')mtVif('Sur quel compte poser ta voix ?');
}
/* La voix, gardée : le son dans la réserve, sa fiche et son texte dans la séance du jour de chaque compte. */
async function mtvGarder(V,ks){
  var meta=null;
  if(V.blob){
    meta={id:uid(),ms:V.ms,at:mtvAt(V.t0),ts:V.t0,type:V.type,size:V.blob.size,pk:V.pk,mt:1};
    if(V.texte){meta.tx=1;meta.txt=V.texte}
    try{await vaultPut(meta.id,V.blob)}catch(e){meta=null}
  }
  var data=getUserData(), iso=mtvIso(V.t0), hms=mtvHMS(V.t0), poses=[];
  ks.forEach(function(k){
    var acc=data.accounts&&data.accounts[k];if(!acc)return;
    var ph=acc.phase==='funded'?'funded':'challenge', pd=acc[ph]=acc[ph]||{};
    if(!Array.isArray(pd.days))pd.days=[];
    var avant=pd.days.slice(), i=typeof sjJourDe==='function'?sjJourDe(pd,iso):-1, d;
    if(i>=0)d=pd.days[i];
    else{
      d=typeof emptyDay==='function'?emptyDay():{pl:0,notes:'',validated:false,status:'',date:'',sessions:[],score:0,plages:[]};
      d.date=iso;
      var p=-1;for(var q=0;q<pd.days.length;q++){var dq=String(pd.days[q].date||'').slice(0,10);if(dq&&dq>iso){p=q;break}}
      if(p<0)pd.days.push(d);else pd.days.splice(p,0,d);
      try{if(typeof jourPlisSuivre==='function')jourPlisSuivre(k+'|'+ph,avant,pd.days)}catch(_){}
    }
    if(meta&&typeof vxAjouter==='function')vxAjouter(d,meta);
    if(V.texte)d.notes=(typeof vxNotes==='function'?vxNotes(d.notes,hms+' · '+V.texte):String(d.notes||'')+'\n'+hms+' · '+V.texte);
    poses.push(k);
  });
  if(!poses.length){MTV.plaque={etat:'msg',t:'Ce compte n’existe plus : ta voix n’est pas gardée.'};mtvPlaque();mtvPlaqueFin(4500);return null}
  saveUserData(data);
  if(meta&&V.blob&&typeof vxEnvoyer==='function')vxEnvoyer(meta,V.blob);
  // La fiche ouverte sur l'un de ces comptes : son journal suit.
  try{if(typeof currentView!=='undefined'&&currentView==='account'&&poses.indexOf(currentAccount)>=0&&typeof renderDays==='function')renderDays()}catch(_){}
  var t=(meta?'Ta voix est posée à ':'Ce que tu as dit est noté à ')+hms+' · '+mtvQui(poses);
  MTV.plaque={etat:'fait',t:t,sous:V.texte?'« '+V.texte+' »':(V.muet?'Le son semble silencieux : vérifie ton micro.':'')};
  mtvPlaque();mtvPlaqueFin(4500);
  if(typeof mtVif==='function')mtVif(t+'.');
  return meta;
}
function mtvChoisir(i){
  var P=MTV.plaque;if(!P||P.etat!=='choix'||!P.C[i])return;
  var V=P.V,ks=P.C[i].ks;MTV.plaque={etat:'msg',t:'Je pose ta voix…'};mtvPlaque();
  mtvGarder(V,ks);
}
function mtvAbandon(){MTV.plaque=null;mtvPlaque();if(typeof mtVif==='function')mtVif('Ta voix n’est pas gardée.')}
function mtvPlaqueFin(ms){var P=MTV.plaque;setTimeout(function(){if(MTV.plaque===P){MTV.plaque=null;mtvPlaque()}},ms)}

/* ── La plaque, sous la barre du Mode Trading ── */
function mtvPlaque(){
  var mt=document.getElementById('mt'), el=document.getElementById('mt-voix'), P=MTV.plaque;
  if(!P||!mt||typeof MT==='undefined'||!MT.ouvert){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='mt-voix';el.className='mtv';el.setAttribute('data-casse','non');el.setAttribute('data-lx','non');el.setAttribute('role','group');el.setAttribute('aria-label','Ta voix');mt.appendChild(el)}
  var R=MTV.rec, h='';
  if(P.etat==='rec'){
    var b='';for(var k=0;k<18;k++)b+='<i></i>';
    var cible=R&&R.cible?mtvQui(R.cible.ks):'';
    h='<span class="mtv-an" aria-hidden="true"><svg viewBox="0 0 44 44"><circle class="mtv-piste" cx="22" cy="22" r="19"/><circle class="mtv-arc" cx="22" cy="22" r="19" transform="rotate(-90 22 22)" stroke-dasharray="0 119.38"/></svg><span class="mtv-pt"></span></span>'
      +'<span class="mtv-t"><b>'+(R&&R.attente?'Autorise le micro…':'Ta voix')+' <time class="mtv-s">0:0'+Math.round(MTV_MS/1000)+'</time></b>'
        +'<em class="mtv-tx vide">'+(R&&R.attente?'Le navigateur te demande le micro.':'Dis ce que tu vois…')+'</em>'
        +'<small>Posée à '+mtvE(mtvHMS(R?R.t0:Date.now()))+(cible?' · '+mtvE(cible):'')+'</small></span>'
      +'<span class="mtv-lv" aria-hidden="true">'+b+'</span>'
      +'<span class="mtv-a"><button type="button" class="mtv-b" onclick="mtvTerminer(true)">Annuler</button>'
        +'<button type="button" class="mtv-b or" onclick="mtvTerminer()">'+mtvSF('checkmark','ok')+'<span>Terminer</span></button></span>';
  }else if(P.etat==='choix'){
    h='<span class="mtv-ic" aria-hidden="true">'+mtvSF('mic','micro')+'</span>'
      +'<span class="mtv-t"><b>Sur quel compte ?</b><em>'+(P.V.texte?'« '+mtvE(P.V.texte)+' »':'Ta voix, dite à '+mtvE(mtvHMS(P.V.t0)))+'</em></span>'
      +'<span class="mtv-ch" role="group" aria-label="Le compte de ta voix">'+P.C.map(function(c,i){
        return '<button type="button" class="mtv-c" onclick="mtvChoisir('+i+')"><b>'+mtvE(c.nom)+'</b>'+(c.sous?'<small>'+mtvE(c.sous)+'</small>':'')+'</button>'}).join('')+'</span>'
      +'<span class="mtv-a"><button type="button" class="mtv-b" onclick="mtvAbandon()">Ne pas garder</button></span>';
  }else{
    h='<span class="mtv-ic'+(P.etat==='fait'?' ok':'')+'" aria-hidden="true">'+(P.etat==='fait'?mtvSF('checkmark','ok'):mtvSF('mic','micro'))+'</span>'
      +'<span class="mtv-t"><b>'+mtvE(P.t)+'</b>'+(P.sous?'<em>'+mtvE(P.sous)+'</em>':'')+'</span>';
  }
  el.className='mtv e-'+P.etat;el.innerHTML=h;
  mtvPlaqueMaj();
  if(P.etat==='choix'){var c=el.querySelector('.mtv-c');if(c)try{c.focus({preventScroll:true})}catch(_){}}
}
function mtvPlaqueMaj(){
  var el=document.getElementById('mt-voix');if(!el)return;
  var b=document.getElementById('mt-barre'), bas=b?b.getBoundingClientRect().bottom:66;
  el.style.top=Math.max(10,Math.round(bas+10))+'px';
  var R=MTV.rec;if(!R||!MTV.plaque||MTV.plaque.etat!=='rec')return;
  var ms=R.debut?Date.now()-R.debut:0, f=Math.min(1,ms/MTV_MS), C=2*Math.PI*19;
  var a=el.querySelector('.mtv-arc');if(a)a.setAttribute('stroke-dasharray',(f*C).toFixed(2)+' '+C.toFixed(2));
  var s=el.querySelector('.mtv-s');if(s)s.textContent='0:0'+Math.max(0,Math.ceil((MTV_MS-ms)/1000));
  var bs=el.querySelectorAll('.mtv-lv i'), n=R.niv.length;
  for(var j=0;j<bs.length;j++){var v=R.niv[n-bs.length+j]||0;bs[j].style.height=Math.max(10,Math.min(100,Math.round(Math.sqrt(v)*100)))+'%'}
  var p=el.querySelector('.mtv-tx');
  if(p&&!R.attente){var tx=(R.fin||'')+(R.inter?' '+R.inter:'');tx=tx.trim();
    if(tx){p.classList.remove('vide');p.textContent=tx}else{p.classList.add('vide');p.textContent=R.srEtat==='on'?'Dis ce que tu vois…':'Ta voix est gardée telle quelle.'}}
}
(function(){
  var oB=window.mtBarre;if(typeof oB==='function')window.mtBarre=function(){var r=oB.apply(this,arguments);try{mtvBouton()}catch(e){console.error('ta voix :',e)}return r};
  var oF=window.mtFermer;if(typeof oF==='function')window.mtFermer=function(){if(MTV.rec)mtvTerminer(true);MTV.plaque=null;var e=document.getElementById('mt-voix');if(e)e.remove();return oF.apply(this,arguments)};
  // La salle s'ouvre : une bulle de la cloche arrivée juste avant ne reste pas par-dessus sa barre (elle reste dans la cloche).
  var oO=window.mtOuvrir;if(typeof oO==='function')window.mtOuvrir=function(){var r=oO.apply(this,arguments);
    try{document.querySelectorAll('#ntf-banc .ntf-bul').forEach(function(b){if(typeof ntfBulleFermer==='function')ntfBulleFermer(b);else b.remove()})}catch(_){}return r};
  // Échap : la voix en cours s'annule, la question du compte se ferme — avant que le Mode Trading ne se ferme.
  var oC=window.mtClavier;if(typeof oC==='function')window.mtClavier=function(e){
    if(e&&e.key==='Escape'&&(MTV.rec||(MTV.plaque&&MTV.plaque.etat==='choix'))){e.preventDefault();e.stopPropagation();if(MTV.rec)mtvTerminer(true);else mtvAbandon();return}
    return oC.apply(this,arguments);
  };
})();

/* ══ Sur le graphique de la séance : ta voix à l'instant exact, et le rejeu ══ */
function mtvVocaux(el){
  var d=null;
  try{var pd=getUserData().accounts[currentAccount][currentPhase];d=pd&&pd.days&&pd.days[+el.dataset.i]}catch(_){d=null}
  return (d&&Array.isArray(d.vocaux)?d.vocaux:[]).filter(function(v){return v&&v.mt&&v.ts>0}).sort(function(a,b){return a.ts-b.ts});
}
// L'abscisse d'un instant (secondes UTC) : comme les trades (sgTradesPrimitive), la bougie puis sa fraction.
function mtvX(G,t){
  var B=G.barres||[], d=t+(G.off||0), lo=0, hi=B.length-1, k=-1;
  while(lo<=hi){var m=(lo+hi)>>1;if(B[m].time<=d){k=m;lo=m+1}else hi=m-1}
  if(k<0)return null;
  var pas=G.pas||60, frac=Math.max(0,Math.min(1,(d-B[k].time)/pas)), ts=G.chart.timeScale(), x0=ts.logicalToCoordinate(k);
  if(x0==null)return null;
  return x0+(frac-.5)*ts.options().barSpacing;
}
function mtvPoser(el){
  var G=typeof sgGraphes==='object'?sgGraphes[el.dataset.sg]:null;
  var L=mtvVocaux(el), zone=el.querySelector('.sg-zone'), old=el.querySelector('.mtv-sg'), oldR=el.querySelector('.mtv-rj');
  if(!G||!G.chart||!zone||!L.length){if(old)old.remove();if(oldR)oldR.remove();return}
  if(old)old.remove();
  var o=document.createElement('div');o.className='mtv-sg';o.setAttribute('data-casse','non');
  o.innerHTML=L.map(function(v){
    var hms=mtvHMS(v.ts), dit=v.txt?' : « '+v.txt+' »':'';
    return '<span class="mtv-m" data-v="'+mtvE(v.id)+'" data-ts="'+v.ts+'"><i class="mtv-l" aria-hidden="true"></i>'
      +'<button type="button" class="mtv-mb" onclick="event.stopPropagation();mtvEcouter(\''+mtvE(v.id)+'\')" aria-label="Écouter ta voix de '+mtvE(hms)+mtvE(dit)+'"'
      +' data-tip="'+mtvE('Ta voix · '+hms+(v.txt?' — « '+v.txt+' »':''))+'">'+mtvSF('mic','micro')+'</button></span>'}).join('');
  zone.appendChild(o);
  // Le rejeu : un bouton au pied du graphique.
  var pied=el.querySelector('.sg-pied');
  if(pied&&!el.querySelector('.mtv-rj')){
    var r=document.createElement('span');r.className='mtv-rj';r.setAttribute('data-casse','non');
    r.innerHTML='<button type="button" class="mtv-rb" onclick="event.stopPropagation();mtvRejouer(this)" aria-pressed="false">'+MTV_IC.jouer+'<span>Rejouer avec ta voix</span></button><time class="mtv-rh" aria-live="off"></time>';
    pied.insertBefore(r,pied.firstChild);
  }
  var maj=function(){mtvPlacer(el)};
  try{G.chart.timeScale().subscribeVisibleLogicalRangeChange(maj)}catch(_){}
  try{if(el._mtvRo)el._mtvRo.disconnect();if(window.ResizeObserver){el._mtvRo=new ResizeObserver(maj);el._mtvRo.observe(zone)}}catch(_){}
  maj();setTimeout(maj,60);
}
function mtvPlacer(el){
  var G=typeof sgGraphes==='object'?sgGraphes[el.dataset.sg]:null;if(!G||!G.chart||!G.hote||!G.hote.isConnected)return;
  var H=G.hote.clientHeight||0, W=G.hote.clientWidth||0;
  el.querySelectorAll('.mtv-m').forEach(function(m){
    var x=null;try{x=mtvX(G,Number(m.dataset.ts)/1000)}catch(_){x=null}
    var vu=x!=null&&x>=0&&x<=W-40;
    m.hidden=!vu;
    if(vu){m.style.left=Math.round(x)+'px';var l=m.querySelector('.mtv-l');if(l)l.style.height=Math.max(0,H-40)+'px'}
  });
}
/* Écouter un repère : le lecteur des vocaux (vocal.js) ; le repère s'allume tant qu'il parle. */
function mtvEcouter(id){
  if(typeof vxJouer!=='function')return;
  var deja=typeof VX!=='undefined'&&VX.lect&&VX.lect.id===id;
  vxJouer(id);
  if(deja)return;
  clearInterval(MTV.lectT);
  MTV.lectT=setInterval(function(){
    var L=typeof VX!=='undefined'?VX.lect:null, en=L&&L.id===id&&!L.audio.paused;
    document.querySelectorAll('.mtv-m[data-v="'+id+'"]').forEach(function(m){m.classList.toggle('joue',!!en)});
    if(!L||L.id!==id){clearInterval(MTV.lectT);document.querySelectorAll('.mtv-m.joue').forEach(function(m){m.classList.remove('joue')})}
  },150);
}
/* « Rejouer avec ta voix » : les bougies et les trades à mesure (6 s de marché toutes les 100 ms) ; à l'instant d'une
   voix, la séance s'arrête, ta voix se fait entendre, puis elle reprend. Un deuxième clic la met en pause. */
function mtvRejouer(btn){
  var el=btn.closest('.sg');if(!el)return;
  var cle=el.dataset.sg, G=sgGraphes[cle];if(!G||!G.T||!G.prim)return;
  var E=MTV.rejeu[cle];
  if(E&&E.timer){mtvRejeuPause(cle);return}
  if(!E||E.fini){
    var V=mtvVocaux(el).map(function(v){return {id:v.id,t:Math.floor(v.ts/1000)}});
    var de=Math.min.apply(null,G.T.map(function(x){return x.e}).concat(V.map(function(v){return v.t}))),
        a=Math.max.apply(null,G.T.map(function(x){return x.x}).concat(V.map(function(v){return v.t})));
    E=MTV.rejeu[cle]={el:el,t:de-120,fin:a+60,V:V,dits:{},timer:0,fini:false,parle:false};
  }
  mtvRejeuEtat(cle,true);
  E.timer=setInterval(function(){mtvRejeuTic(cle)},MTV_TIC);
  if(typeof mtVif==='function')mtVif('La séance se rejoue.');
}
function mtvRejeuEtat(cle,on){
  var E=MTV.rejeu[cle];if(!E)return;
  var b=E.el.querySelector('.mtv-rb');
  if(b){b.setAttribute('aria-pressed',String(!!on));b.classList.toggle('on',!!on);b.innerHTML=(on?MTV_IC.pause:MTV_IC.jouer)+'<span>'+(on?'Pause':(E.fini?'Rejouer avec ta voix':'Reprendre'))+'</span>'}
}
function mtvRejeuPause(cle){var E=MTV.rejeu[cle];if(!E)return;clearInterval(E.timer);E.timer=0;mtvRejeuEtat(cle,false)}
function mtvRejeuTic(cle){
  var E=MTV.rejeu[cle], G=sgGraphes[cle];
  if(!E||!G||!G.hote||!G.hote.isConnected){if(E){clearInterval(E.timer);E.timer=0}return}
  if(E.parle){
    // Ta voix parle : la séance attend qu'elle ait fini.
    var L=typeof VX!=='undefined'?VX.lect:null;
    if(L&&L.id===E.parle&&!L.audio.ended&&Date.now()-E.parleDepuis<15000)return;
    E.el.querySelectorAll('.mtv-m.dit').forEach(function(m){m.classList.remove('dit')});
    E.parle=false;
  }
  E.t+=MTV_PAS;
  var v=E.V.find(function(x){return !E.dits[x.id]&&x.t<=E.t});
  if(v){E.t=v.t;E.dits[v.id]=1;E.parle=v.id;E.parleDepuis=Date.now();
    var m=E.el.querySelector('.mtv-m[data-v="'+v.id+'"]');if(m)m.classList.add('dit');
    mtvEcouter(v.id);}
  var fin=E.t>=E.fin;
  mtvRejeuMontrer(cle,fin?null:E.t);
  if(fin){clearInterval(E.timer);E.timer=0;E.fini=true;mtvRejeuEtat(cle,false);var h=E.el.querySelector('.mtv-rh');if(h)h.textContent='';
    if(typeof mtVif==='function')mtVif('Le rejeu de la séance est fini.')}
}
// La séance jusqu'à l'instant t (secondes UTC ; null = toute la séance) : bougies et trades déjà entrés, cadrage gardé.
function mtvRejeuMontrer(cle,t){
  var E=MTV.rejeu[cle], G=sgGraphes[cle];if(!G)return;
  var n=t==null?G.barres.length:G.barres.filter(function(b){return b.time-G.off<=t}).length;
  if(n!==G.nRj){var ts=G.chart.timeScale(),lr=ts.getVisibleLogicalRange();G.serie.setData(G.barres.slice(0,Math.max(1,n)));G.nRj=n;if(lr)ts.setVisibleLogicalRange(lr)}
  G.prim.rejeu(t);
  var h=E&&E.el.querySelector('.mtv-rh');if(h)h.textContent=t==null?'':mtvHMS(t*1000);
}
(function(){
  var oM=window.sgMonter;
  if(typeof oM==='function')window.sgMonter=async function(el){
    var cle=el&&el.dataset&&el.dataset.sg, E=cle&&MTV.rejeu[cle];
    if(E){clearInterval(E.timer);delete MTV.rejeu[cle]}
    var r=await oM.apply(this,arguments);
    try{if(el&&el.isConnected)mtvPoser(el)}catch(e){console.error('ta voix sur le graphique :',e)}
    return r;
  };
})();
