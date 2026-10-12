
/* ══════════ Les vocaux des notes de session (outils/vocal/) ══════════
   Un vocal s'enregistre dans les « Notes de session » d'une séance : sur la fiche du compte
   (vxHTML('f', index de la séance)) ou dans le journal d'un groupe linké (vxHTML('g', date),
   pour tous les comptes du groupe). Ce qui est dit s'écrit dans les notes quand le navigateur
   sait retranscrire (Chrome, Edge, Safari : SpeechRecognition, en français) ; sinon le vocal
   est gardé tel quel. Le son reste sur l'appareil, dans la réserve IndexedDB du coffre-fort
   (vaultPut, comme les captures : un document Firestore plafonne à 1 Mo) ; sa fiche voyage avec
   la séance : d.vocaux = [{id, ms, at, type, size, pk (forme de l'onde, 40 chiffres), tx, sync}].
   Une copie du son part dans Firestore (vocaux/{uid}_{id}) pour l'écouter sur un autre appareil
   quand les règles le permettent ; refusée, il reste écoutable sur celui-ci. Rien de natif : un
   lecteur maison (lecture, onde qu'on touche pour avancer, vitesse), fenêtres jdConfirmer / jdAlerte. */
var VX={rec:null,lect:null,vitesse:1,syncKo:false,msg:{}};
var VX_MAX=5*60*1000, VX_BARRES=40, VX_NIV=32, VX_FB_MAX=640000;
var VX_IC={
  micro:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
  lire:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.8v12.4a.8.8 0 0 0 1.2.7l10-6.2a.8.8 0 0 0 0-1.4l-10-6.2a.8.8 0 0 0-1.2.7z" fill="currentColor"/></svg>',
  pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/></svg>',
  ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>'
};
function vxPeut(){return !!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder)}
function vxSR(){return window.SpeechRecognition||window.webkitSpeechRecognition||null}
function vxEsc(s){return typeof esc==='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function vxDuree(ms){var s=Math.max(0,Math.round((Number(ms)||0)/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
/* L'identifiant d'un hôte : la séance (index) d'un compte donné sur la fiche — un autre compte
   ouvert pendant l'enregistrement n'a donc pas le même —, ou la date dans le groupe. */
function vxHote(mode,a,acc,ph){
  if(mode==='f'){
    var t=String(acc||currentAccount||'')+'|'+String(ph||currentPhase||''),h=5381;
    for(var k=0;k<t.length;k++)h=((h*33)^t.charCodeAt(k))>>>0;
    return 'vx-f-'+h.toString(36)+'-'+(+a);
  }
  return 'vx-'+mode+'-'+String(a).replace(/[^\w-]/g,'_');
}
function vxDire(t){
  var v=document.getElementById('vx-vif');
  if(!v){v=document.createElement('div');v.id='vx-vif';v.className='vx-vif';v.setAttribute('aria-live','polite');document.body.appendChild(v)}
  v.textContent='';setTimeout(function(){v.textContent=t},30);
}
/* Les vocaux d'un hôte : ceux de la séance (fiche), ou ceux des séances de cette date dans les
   comptes du groupe, réunis sans doublon. */
function vxVocauxDe(mode,a){
  var data=getUserData();if(!data)return [];
  if(mode==='f'){
    var pd=currentAccount&&data.accounts[currentAccount]&&data.accounts[currentAccount][currentPhase];
    var d=pd&&pd.days&&pd.days[+a];
    return (d&&Array.isArray(d.vocaux))?d.vocaux:[];
  }
  var M=typeof lkMembres==='function'?lkMembres(data):null, l=[];
  if(!M)return l;
  M.noms.forEach(function(n){
    var d=lkJour(data.accounts[n][M.ph],a);
    (d&&Array.isArray(d.vocaux)?d.vocaux:[]).forEach(function(v){if(v&&v.id&&!l.some(function(x){return x.id===v.id}))l.push(v)});
  });
  return l;
}
function vxHTML(mode,a,vocaux){
  var id=vxHote(mode,a), R=VX.rec, ici=R&&R.ctx.host===id;
  var l=(Array.isArray(vocaux)?vocaux:vxVocauxDe(mode,a)).filter(function(v){return v&&v.id});
  var h='<div class="vx" id="'+id+'" data-mode="'+mode+'" data-a="'+vxEsc(a)+'">';
  if(ici)h+=vxLiveHTML(R);
  else{
    var peut=vxPeut(), sr=!!vxSR(), groupe=mode==='g';
    var aide=VX.msg[id]||(!peut?'Ce navigateur ne permet pas d’enregistrer ta voix ici.'
      :sr?'Parle : ce que tu dis s’écrit dans les notes'+(groupe?' de tous les comptes du groupe':'')+', et le vocal est gardé.'
      :'Le vocal est gardé ; ce navigateur n’écrit pas la voix (Chrome, Edge ou Safari le font).');
    h+='<div class="vx-bar">'
      +'<button type="button" class="vx-rec" onclick="event.stopPropagation();vxDemarrer(\''+mode+'\',\''+vxEsc(String(a).replace(/'/g,''))+'\')"'
        +(!peut||R?' disabled':'')+(R?' data-tip="Un vocal est déjà en cours d’enregistrement"':'')+'>'
        +VX_IC.micro+'<span>Enregistrer un vocal</span></button>'
      +'<em class="vx-aide'+(VX.msg[id]?' msg':'')+'">'+vxEsc(aide)+'</em>'
    +'</div>';
  }
  if(l.length)h+='<div class="vx-l" role="list" aria-label="Vocaux de la séance">'+l.map(vxItemHTML).join('')+'</div>';
  return h+'</div>';
}
function vxLiveHTML(R){
  var b='';for(var k=0;k<VX_NIV;k++)b+='<i></i>';
  return '<div class="vx-live" role="group" aria-label="Vocal en cours d’enregistrement">'
    +'<div class="vx-live-h">'
      +'<span class="vx-pt" aria-hidden="true"></span>'
      +'<b>Enregistrement</b>'
      +'<time class="vx-t">'+vxDuree(Date.now()-R.t0)+'</time>'
      +'<span class="vx-lv" aria-hidden="true">'+b+'</span>'
      +'<span class="vx-live-b">'
        +'<button type="button" class="vx-ann" onclick="event.stopPropagation();vxTerminer(true)">Annuler</button>'
        +'<button type="button" class="vx-ok" onclick="event.stopPropagation();vxTerminer()">'+VX_IC.ok+'<span>Terminer</span></button>'
      +'</span>'
    +'</div>'
    +'<p class="vx-tx vide">'+vxEsc(vxTxVide(R))+'</p>'
  +'</div>';
}
function vxTxVide(R){
  if(R.srEtat==='non')return 'Ce navigateur n’écrit pas la voix : le vocal sera gardé tel quel.';
  if(R.srEtat==='ko')return 'La retranscription ne répond pas'+(R.srErr==='network'?' (connexion)':'')+' : le vocal est gardé tel quel.';
  return 'Parle, ce que tu dis s’écrit ici…';
}
function vxItemHTML(v){
  var b='',pk=String(v.pk||'');
  for(var k=0;k<VX_BARRES;k++){var n=parseInt(pk.charAt(k),10);if(!isFinite(n))n=2;b+='<i style="height:'+(14+n*9.5).toFixed(1)+'%"></i>'}
  var at=String(v.at||''), heure=at.slice(11,16), jour=at.slice(0,10);
  var quand=heure?('Enregistré à '+heure+(jour&&typeof fmtDay==='function'?' le '+fmtDay(jour):'')):'Vocal';
  var meta=[heure].concat(v.tx?['écrit dans les notes']:[]).filter(Boolean).join(' · ');
  return '<div class="vx-i" role="listitem" data-vx="'+vxEsc(v.id)+'" data-ms="'+(Number(v.ms)||0)+'"'+(v.sync?' data-sync="1"':'')+'>'
    +'<button type="button" class="vx-play" onclick="event.stopPropagation();vxJouer(\''+vxEsc(v.id)+'\')" aria-label="Écouter le vocal de '+vxDuree(v.ms)+'" data-tip="'+vxEsc(quand)+'">'+VX_IC.lire+'</button>'
    +'<span class="vx-w" role="slider" tabindex="0" aria-label="Position dans le vocal" aria-valuemin="0" aria-valuemax="'+Math.round((Number(v.ms)||0)/1000)+'" aria-valuenow="0" aria-valuetext="0:00 sur '+vxDuree(v.ms)+'"'
      +' onclick="event.stopPropagation();vxAller(\''+vxEsc(v.id)+'\',event)" onkeydown="vxTouche(\''+vxEsc(v.id)+'\',event)">'+b+'</span>'
    +'<time class="vx-d">'+vxDuree(v.ms)+'</time>'
    +'<button type="button" class="vx-v" onclick="event.stopPropagation();vxVitesse()" data-tip="Vitesse de lecture" aria-label="Vitesse de lecture">'+vxVitTxt()+'</button>'
    +(meta?'<span class="vx-m">'+vxEsc(meta)+'</span>':'')
    +'<button type="button" class="vx-x" onclick="event.stopPropagation();vxSupprimer(\''+vxEsc(v.id)+'\')" aria-label="Supprimer ce vocal" data-tip="Supprimer ce vocal">'+VX_IC.x+'</button>'
  +'</div>';
}
function vxVitTxt(){return '×'+String(VX.vitesse).replace('.',',')}
/* Redessine un hôte (ou tous ceux de la page) d'après les données. */
function vxMajHote(h){
  if(!h||!h.dataset)return;
  var t=document.createElement('div');t.innerHTML=vxHTML(h.dataset.mode,h.dataset.a);
  var n=t.firstChild;h.replaceWith(n);
}
function vxToutMaj(){document.querySelectorAll('.vx[data-mode]').forEach(vxMajHote);vxApres()}
/* Après un rendu : les vocaux absents de cet appareil (et sans copie ailleurs) se disent, le
   vocal en lecture retrouve son état. */
function vxApres(){
  document.querySelectorAll('.vx-i[data-vx]').forEach(function(el){
    var id=el.getAttribute('data-vx');
    if(el.dataset.vu==='1')return;el.dataset.vu='1';
    vxExiste(id).then(function(oui){
      if(oui)return;
      el.classList.add(el.dataset.sync?'ailleurs':'absent');
      var b=el.querySelector('.vx-play');
      if(b&&!el.dataset.sync){b.disabled=true;b.setAttribute('data-tip','Ce vocal est sur l’appareil où il a été enregistré')}
    });
  });
  if(VX.lect)vxLectMaj();
}
function vxExiste(id){
  return (typeof vdb==='function'?vdb():Promise.reject()).then(function(db){return new Promise(function(res){
    try{var rq=db.transaction('files','readonly').objectStore('files').count(id);rq.onsuccess=function(){res(rq.result>0)};rq.onerror=function(){res(false)}}catch(_){res(false)}
  })}).catch(function(){return false});
}

/* ── Enregistrer ── */
function vxType(){
  var l=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus','audio/webm'];
  for(var k=0;k<l.length;k++)try{if(MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(l[k]))return l[k]}catch(_){}
  return '';
}
async function vxDemarrer(mode,a){
  if(VX.rec)return;
  if(!vxPeut()){jdAlerte({titre:'Enregistrement impossible',texte:'Ce navigateur ne permet pas d’enregistrer ta voix. Essaie avec Chrome, Edge ou Safari à jour.',type:'err'});return}
  vxStopLecture();
  var ctx={mode:mode,a:String(a),host:vxHote(mode,a,currentAccount,currentPhase)};
  if(mode==='f'){
    var pd=getUserData().accounts[currentAccount]&&getUserData().accounts[currentAccount][currentPhase];
    ctx.acc=currentAccount;ctx.ph=currentPhase;ctx.jour=pd&&pd.days&&pd.days[+a];
    if(!ctx.jour)return;
  }else ctx.lk=typeof lkCourant!=='undefined'?lkCourant:null;
  delete VX.msg[ctx.host];
  VX.rec={ctx:ctx,attente:true,t0:Date.now(),niv:[],fin:'',inter:'',srEtat:'non'};
  // Le contexte audio (le niveau de la voix) naît pendant le clic : créé après l'autorisation du micro,
  // Safari le laisserait en pause.
  var ac=null;
  try{var AC=window.AudioContext||window.webkitAudioContext;ac=new AC();if(ac.resume)ac.resume().catch(function(){})}catch(_){ac=null}
  var flux;
  try{flux=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}})}
  catch(e){
    VX.rec=null;try{if(ac)ac.close()}catch(_){}
    var refus=e&&(e.name==='NotAllowedError'||e.name==='SecurityError');
    jdAlerte(refus?{titre:'Micro refusé',texte:'Autorise le micro pour Minotor Trading dans les réglages du navigateur (l’icône à gauche de l’adresse), puis réessaie.',type:'err'}
      :{titre:'Aucun micro trouvé',texte:'Branche ou active un micro, puis réessaie.',type:'err'});
    return;
  }
  var type=vxType(), mr=null;
  try{mr=new MediaRecorder(flux,type?{mimeType:type,audioBitsPerSecond:16000}:{audioBitsPerSecond:16000})}
  catch(_){try{mr=new MediaRecorder(flux)}catch(e2){}}
  if(!mr){flux.getTracks().forEach(function(t){t.stop()});try{if(ac)ac.close()}catch(_){}VX.rec=null;jdAlerte({titre:'Enregistrement impossible',texte:'Ce navigateur ne sait pas enregistrer le son.',type:'err'});return}
  var R=VX.rec={ctx:ctx,flux:flux,mr:mr,morceaux:[],t0:Date.now(),niv:[],fin:'',inter:'',srEtat:'non',fini:false};
  mr.ondataavailable=function(e){if(e.data&&e.data.size)R.morceaux.push(e.data)};
  try{mr.start(1000)}catch(_){mr.start()}
  try{
    R.ac=ac;R.an=ac.createAnalyser();R.an.fftSize=1024;ac.createMediaStreamSource(flux).connect(R.an);R.buf=new Uint8Array(R.an.fftSize);
  }catch(_){R.an=null}
  vxSRDemarrer(R);
  R.tic=setInterval(vxTic,100);
  vxToutMaj();
  vxDire('Enregistrement du vocal commencé. Terminer ou Annuler pour l’arrêter.');
}
function vxJoindre(a,b){a=String(a||'').trim();b=String(b||'').trim();return a&&b?a+' '+b:(a||b)}
function vxSRDemarrer(R){
  var SR=vxSR();if(!SR){R.srEtat='non';return}
  try{
    var r=new SR();r.lang='fr-FR';r.interimResults=true;r.maxAlternatives=1;
    // Chrome sur Android répète ses résultats en mode continu : il repart à chaque fin de phrase.
    r.continuous=!/Android/i.test(navigator.userAgent||'');
    r.onresult=function(e){
      var inter='';
      for(var k=e.resultIndex;k<e.results.length;k++){
        var x=e.results[k],t=(x[0]&&x[0].transcript)||'';
        if(x.isFinal)R.fin=vxJoindre(R.fin,t);else inter+=t;
      }
      R.inter=inter.trim();
    };
    r.onerror=function(e){
      var er=e&&e.error;
      if(er==='no-speech'||er==='aborted')return;
      R.srEtat='ko';R.srErr=er||'';
    };
    r.onend=function(){
      if(R.inter){R.fin=vxJoindre(R.fin,R.inter);R.inter=''}
      if(!R.fini&&R.srEtat==='on'){try{r.start()}catch(_){R.srEtat='ko'}}
      else if(R.srFin)R.srFin();
    };
    R.sr=r;R.srEtat='on';r.start();
  }catch(_){R.srEtat='ko'}
}
function vxTic(){
  var R=VX.rec;if(!R||R.fini||!R.mr)return;
  var ms=Date.now()-R.t0, l=0;
  if(R.an){
    R.an.getByteTimeDomainData(R.buf);
    var s=0;for(var k=0;k<R.buf.length;k++){var x=(R.buf[k]-128)/128;s+=x*x}
    l=Math.min(1,Math.sqrt(s/R.buf.length)*5);
  }
  R.niv.push(l);
  var h=document.getElementById(R.ctx.host);
  // L'hôte a disparu ou ne se voit plus (fiche fermée, autre vue) : le vocal est gardé tel quel.
  if(!h||!h.getClientRects().length){R.cache=(R.cache||0)+1;if(R.cache>15){vxTerminer();return}}
  else{
    R.cache=0;
    var live=h.querySelector('.vx-live');
    if(!live){vxMajHote(h);h=document.getElementById(R.ctx.host);live=h&&h.querySelector('.vx-live')}
    if(live){
      var t=live.querySelector('.vx-t'), reste=VX_MAX-ms;
      if(t)t.textContent=vxDuree(ms)+(reste<=30000?' · encore '+Math.ceil(reste/1000)+' s':'');
      var bs=live.querySelectorAll('.vx-lv i'), n=R.niv.length;
      for(var j=0;j<bs.length;j++){var v=R.niv[n-bs.length+j]||0;bs[j].style.height=Math.max(8,Math.min(100,Math.round(Math.sqrt(v)*100)))+'%'}
      var p=live.querySelector('.vx-tx'), sig=R.srEtat+'|'+R.fin+'|'+R.inter;
      if(p&&p.dataset.sig!==sig){
        p.dataset.sig=sig;
        if(R.fin||R.inter){p.classList.remove('vide');p.innerHTML=vxEsc(R.fin)+(R.inter?' <i>'+vxEsc(R.inter)+'</i>':'')}
        else{p.classList.add('vide');p.textContent=vxTxVide(R)}
      }
    }
  }
  if(ms>=VX_MAX){VX.msg[R.ctx.host]='Le vocal s’est arrêté à '+vxDuree(VX_MAX)+', sa durée maximale.';vxTerminer()}
}
/* La forme de l'onde : 40 barres, chacune la plus forte de sa tranche, ramenées de 0 à 9. */
function vxOnde(niv){
  var n=niv.length,max=0,o=[];
  if(!n)return '';
  for(var k=0;k<VX_BARRES;k++){
    var a=Math.floor(k*n/VX_BARRES),b=Math.max(a+1,Math.floor((k+1)*n/VX_BARRES)),m=0;
    for(var j=a;j<b&&j<n;j++)m=Math.max(m,niv[j]);
    o.push(m);max=Math.max(max,m);
  }
  // Un flux muet (le micro pris par la retranscription, sur certains téléphones) ne donne que des zéros.
  return o.map(function(v){return max>0.002?Math.round(Math.sqrt(v/max)*9):0}).join('');
}
function vxPhrase(t){
  t=String(t||'').replace(/\s+/g,' ').trim();
  if(!t)return '';
  t=t.charAt(0).toUpperCase()+t.slice(1);
  return /[.!?…]$/.test(t)?t:t+'.';
}
function vxNotes(ancien,texte){
  ancien=String(ancien||'').replace(/\s+$/,'');
  return ancien?ancien+'\n'+texte:texte;
}
function vxMaintenant(){
  var n=typeof parisNow==='function'?parisNow():new Date();
  return (typeof isoDay==='function'?isoDay(n):todayISO())+' '+String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0');
}
async function vxTerminer(annuler){
  var R=VX.rec;if(!R||R.fini||!R.mr)return;
  R.fini=true;clearInterval(R.tic);
  var ms=Math.min(VX_MAX,Date.now()-R.t0);
  var finMr=new Promise(function(res){
    if(R.mr.state==='inactive')return res();
    R.mr.onstop=function(){res()};
    try{R.mr.stop()}catch(_){res()}
    setTimeout(res,3000);
  });
  var finSr=new Promise(function(res){
    if(!R.sr||R.srEtat!=='on')return res();
    R.srFin=res;
    try{annuler?R.sr.abort():R.sr.stop()}catch(_){res()}
    setTimeout(res,1800);
  });
  await Promise.all([finMr,finSr]);
  R.acOk=!!R.ac&&R.ac.state==='running';
  try{R.flux.getTracks().forEach(function(t){t.stop()})}catch(_){}
  try{if(R.ac)R.ac.close()}catch(_){}
  VX.rec=null;
  var host=R.ctx.host;
  if(annuler){vxToutMaj();vxDire('Vocal annulé.');return}
  var texte=vxPhrase(vxJoindre(R.fin,R.inter));
  var type=(R.mr.mimeType||(R.morceaux[0]&&R.morceaux[0].type)||'audio/webm').split(';')[0];
  var blob=new Blob(R.morceaux,{type:type});
  // Muet : le niveau n'a rien entendu alors que l'analyse tournait (sur certains téléphones, la
  // retranscription prend le micro et l'enregistrement ne reçoit que du silence : on garde le texte).
  var pk=vxOnde(R.niv), muet=!!R.an&&R.acOk!==false&&!/[1-9]/.test(pk);
  var garder=(!muet||!texte)&&blob.size>=800&&ms>=600;
  if(!garder&&!texte){
    VX.msg[host]='Vocal trop court : rien n’a été gardé.';
    vxToutMaj();vxDire(VX.msg[host]);return;
  }
  if(garder&&muet)VX.msg[host]='Le vocal semble silencieux : vérifie ton micro.';
  var meta=null;
  if(garder){
    meta={id:uid(),ms:ms,at:vxMaintenant(),type:type,size:blob.size,pk:pk};
    if(texte)meta.tx=1;
    try{await vaultPut(meta.id,blob)}
    catch(e){meta=null;VX.msg[host]='Le son n’a pas pu être gardé sur cet appareil'+(texte?' ; le texte, si.':'.')}
  }else if(muet)VX.msg[host]='Le son n’a pas été capté pendant la retranscription : le texte est gardé.';
  vxEcrire(R.ctx,meta,texte);
  if(meta)vxEnvoyer(meta,blob);
  vxDire(meta?('Vocal de '+vxDuree(ms)+' gardé'+(texte?', écrit dans les notes.':'.')):'Texte écrit dans les notes.');
}
/* Ajoute le vocal (et son texte) à la séance, ou aux séances de cette date dans le groupe. */
function vxAjouter(d,meta){
  if(!d||!meta)return;
  var l=Array.isArray(d.vocaux)?d.vocaux.slice():[];
  if(!l.some(function(x){return x&&x.id===meta.id}))l.push(Object.assign({},meta));
  d.vocaux=l;
}
function vxTextarea(host){
  var h=document.getElementById(host),f=h&&h.parentElement;
  return f?f.querySelector('textarea'):null;
}
function vxEcrire(ctx,meta,texte){
  var data=getUserData(), ta=vxTextarea(ctx.host);
  if(ctx.mode==='f'){
    var pd=data.accounts[ctx.acc]&&data.accounts[ctx.acc][ctx.ph];if(!pd)return;
    var d=pd.days.indexOf(ctx.jour)>=0?ctx.jour:pd.days[+ctx.a];if(!d)return;
    vxAjouter(d,meta);
    if(texte){
      var vue=ctx.acc===currentAccount&&ctx.ph===currentPhase&&ta;
      d.notes=vxNotes(vue?ta.value:d.notes,texte);
      if(vue)ta.value=d.notes;
    }
    // Les comptes linkés reçoivent la note et le vocal de la séance de même date.
    var iso=String(d.date||'').slice(0,10);
    if(iso&&typeof lkFreres==='function')lkFreres(ctx.acc,data,ctx.ph).forEach(function(n){
      var x=lkJour(data.accounts[n][ctx.ph],iso);if(!x)return;
      vxAjouter(x,meta);if(texte)x.notes=d.notes;
    });
    saveUserData(data);
    if(ctx.acc===currentAccount&&ctx.ph===currentPhase){
      var s=document.querySelector('#dc-'+(+ctx.a)+' .dc-sum');
      if(s&&typeof jourResume==='function'){var t=document.createElement('div');t.innerHTML=jourResume(d,+ctx.a,0);s.replaceWith(t.firstChild)}
    }
  }else{
    var l=typeof lkParId==='function'&&ctx.lk?lkParId(ctx.lk,data):null;if(!l)return;
    var ph=lkPhase(l,data), note=null;
    if(texte){
      var base=ta&&typeof lkCourant!=='undefined'&&lkCourant===ctx.lk?ta.value:null;
      if(base==null)l.comptes.forEach(function(n){var x=lkJour(data.accounts[n][ph],ctx.a);if(x&&String(x.notes||'').length>String(base||'').length)base=x.notes});
      note=vxNotes(base,texte);
      if(ta&&lkCourant===ctx.lk)ta.value=note;
    }
    l.comptes.forEach(function(n){
      var x=data.accounts[n]&&lkJour(data.accounts[n][ph],ctx.a);if(!x)return;
      vxAjouter(x,meta);if(note!=null)x.notes=note;
    });
    saveUserData(data);
  }
  vxToutMaj();
}
/* Chaque fiche de vocal portant cet id, dans toutes les séances de tous les comptes. */
function vxPourChaque(data,id,fn){
  Object.keys(data.accounts||{}).forEach(function(n){
    ['challenge','funded'].forEach(function(ph){
      var pd=data.accounts[n]&&data.accounts[n][ph];
      (pd&&pd.days||[]).forEach(function(d){
        if(!Array.isArray(d.vocaux))return;
        d.vocaux.forEach(function(v,i){if(v&&v.id===id)fn(v,d,i)});
      });
    });
  });
}
function vxMeta(id){var m=null;vxPourChaque(getUserData(),id,function(v){if(!m)m=v});return m}

/* ── Écouter ── un vocal à la fois, lecteur maison. */
function vxStopLecture(){
  var L=VX.lect;if(!L)return;
  VX.lect=null;
  try{L.audio.pause()}catch(_){}
  cancelAnimationFrame(L.raf);
  setTimeout(function(){try{URL.revokeObjectURL(L.url)}catch(_){}},1000);
  vxLectMaj();
}
async function vxBlob(id){
  var b=null;
  try{b=await vaultGet(id)}catch(_){}
  if(b)return b;
  return vxRapatrier(id);
}
async function vxJouer(id,depart){
  var L=VX.lect;
  if(L&&L.id===id){
    if(depart!=null){L.audio.currentTime=depart;if(L.audio.paused)L.audio.play().catch(function(){})}
    else if(L.audio.paused)L.audio.play().catch(function(){});else L.audio.pause();
    vxLectMaj();return;
  }
  vxStopLecture();
  var m=vxMeta(id), el=document.querySelector('.vx-i[data-vx="'+id+'"]');
  if(el)el.classList.add('charge');
  var b=await vxBlob(id);
  if(el)el.classList.remove('charge');
  if(!b){
    jdAlerte({titre:'Vocal introuvable ici',texte:'Ce vocal est resté sur l’appareil où il a été enregistré. Son texte, lui, est dans les notes.',type:'info'});
    return;
  }
  var url=URL.createObjectURL(b), a=new Audio(url);
  a.preload='auto';a.playbackRate=VX.vitesse;
  L=VX.lect={id:id,audio:a,url:url,ms:(m&&m.ms)||0,raf:0};
  a.onended=function(){if(VX.lect===L)vxStopLecture()};
  a.onpause=a.onplay=function(){vxLectMaj()};
  var go=function(){if(depart)try{a.currentTime=depart}catch(_){};a.play().catch(function(){vxStopLecture()})};
  go();
  var boucle=function(){if(VX.lect!==L)return;vxLectMaj();L.raf=requestAnimationFrame(boucle)};
  L.raf=requestAnimationFrame(boucle);
}
function vxDureeDe(L){var d=L.audio.duration;return isFinite(d)&&d>0?d:(L.ms||0)/1000}
function vxLectMaj(){
  var L=VX.lect;
  document.querySelectorAll('.vx-i[data-vx]').forEach(function(el){
    var id=el.getAttribute('data-vx'), en=L&&L.id===id, ms=+el.dataset.ms||0;
    var p=0,cur=0;
    if(en){var d=vxDureeDe(L);cur=L.audio.currentTime||0;p=d>0?Math.min(1,cur/d):0}
    el.classList.toggle('joue',!!en&&!L.audio.paused);
    el.classList.toggle('actif',!!en);
    var b=el.querySelector('.vx-play');
    if(b){var ic=en&&!L.audio.paused?'pause':'lire';if(b.dataset.ic!==ic){b.dataset.ic=ic;b.innerHTML=VX_IC[ic]}
      b.setAttribute('aria-label',(ic==='pause'?'Mettre en pause':'Écouter')+' le vocal de '+vxDuree(ms))}
    var bs=el.querySelectorAll('.vx-w i'), on=Math.round(p*bs.length);
    if(el.dataset.on!==String(on)){el.dataset.on=on;for(var k=0;k<bs.length;k++)bs[k].classList.toggle('on',k<on)}
    var t=el.querySelector('.vx-d');if(t)t.textContent=en&&(cur>0||!L.audio.paused)?vxDuree(cur*1000):vxDuree(ms);
    var w=el.querySelector('.vx-w');if(w){w.setAttribute('aria-valuenow',Math.round(cur));w.setAttribute('aria-valuetext',vxDuree(cur*1000)+' sur '+vxDuree(ms))}
  });
  document.querySelectorAll('.vx-v').forEach(function(b){b.textContent=vxVitTxt()});
}
function vxAller(id,e){
  var w=e.currentTarget,r=w.getBoundingClientRect();
  var q=Math.max(0,Math.min(1,(e.clientX-r.left)/Math.max(1,r.width)));
  var el=w.closest('.vx-i'), ms=+(el&&el.dataset.ms)||0;
  var d=VX.lect&&VX.lect.id===id?vxDureeDe(VX.lect):ms/1000;
  vxJouer(id,q*d);
}
function vxTouche(id,e){
  var k=e.key;
  if(k===' '||k==='Enter'){e.preventDefault();vxJouer(id);return}
  if(k!=='ArrowLeft'&&k!=='ArrowRight'&&k!=='Home'&&k!=='End')return;
  e.preventDefault();
  var L=VX.lect;
  if(!L||L.id!==id){if(k==='ArrowRight'||k==='End')vxJouer(id);return}
  var d=vxDureeDe(L),c=L.audio.currentTime||0;
  L.audio.currentTime=k==='Home'?0:k==='End'?Math.max(0,d-0.1):Math.max(0,Math.min(d,c+(k==='ArrowLeft'?-5:5)));
  vxLectMaj();
}
function vxVitesse(){
  VX.vitesse=VX.vitesse===1?1.5:VX.vitesse===1.5?2:1;
  if(VX.lect)VX.lect.audio.playbackRate=VX.vitesse;
  vxLectMaj();
}

/* ── Supprimer ── le son et sa fiche ; ce qu'il a écrit dans les notes reste. */
async function vxSupprimer(id){
  if(!await jdConfirmer({titre:'Supprimer ce vocal ?',texte:'Le son est effacé. Ce qu’il a écrit dans les notes reste : tu peux le modifier à la main.',ok:'Supprimer',danger:true}))return;
  if(VX.lect&&VX.lect.id===id)vxStopLecture();
  var data=getUserData(), sync=false;
  Object.keys(data.accounts||{}).forEach(function(n){
    ['challenge','funded'].forEach(function(ph){
      var pd=data.accounts[n]&&data.accounts[n][ph];
      (pd&&pd.days||[]).forEach(function(d){
        if(!Array.isArray(d.vocaux))return;
        if(d.vocaux.some(function(v){return v&&v.id===id&&v.sync}))sync=true;
        var l=d.vocaux.filter(function(v){return v&&v.id!==id});
        if(l.length!==d.vocaux.length){if(l.length)d.vocaux=l;else delete d.vocaux}
      });
    });
  });
  try{await vaultDel(id)}catch(_){}
  if(sync){var F=vxFb();if(F)F.deleteDoc(F.doc(window.fbDb,'vocaux',currentUser.uid+'_'+id)).catch(function(){})}
  saveUserData(data);
  if(typeof currentAccount!=='undefined'&&currentAccount){
    var pd=data.accounts[currentAccount]&&data.accounts[currentAccount][currentPhase];
    (pd&&pd.days||[]).forEach(function(d,i){
      var s=document.querySelector('#dc-'+i+' .dc-sum');
      if(s&&typeof jourResume==='function'){var t=document.createElement('div');t.innerHTML=jourResume(d,i,0);s.replaceWith(t.firstChild)}
    });
  }
  vxToutMaj();
  vxDire('Vocal supprimé.');
}

/* ── La copie dans Firestore ── pour l'écouter sur un autre appareil. Une règle la permet :
     match /vocaux/{id} { allow read, delete: if connecte() && resource.data.uid == request.auth.uid;
                          allow create, update: if connecte() && request.resource.data.uid == request.auth.uid; }
   Refusée (règle pas encore publiée), on n'insiste plus pendant la visite. */
function vxFb(){
  var F=window.fbFns;
  return F&&window.fbDb&&F.setDoc&&typeof currentUser!=='undefined'&&currentUser&&currentUser.uid?F:null;
}
function vxB64(blob){
  return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(String(r.result).split(',')[1]||'')};r.onerror=function(){rej(r.error)};r.readAsDataURL(blob)});
}
async function vxEnvoyer(meta,blob){
  var F=vxFb();if(!F||VX.syncKo||!blob||blob.size>VX_FB_MAX)return;
  try{
    var b64=await vxB64(blob);
    await F.setDoc(F.doc(window.fbDb,'vocaux',currentUser.uid+'_'+meta.id),{uid:currentUser.uid,type:meta.type,ms:meta.ms,data:b64,cree:Date.now()});
  }catch(e){if(e&&/permission|insufficient/i.test(String(e.code||e.message||'')))VX.syncKo=true;return}
  var data=getUserData(), vu=false;
  vxPourChaque(data,meta.id,function(v){v.sync=1;vu=true});
  if(!vu)return;
  window.jdSauverMuet=1;try{saveUserData(data)}catch(_){}finally{window.jdSauverMuet=0}
  document.querySelectorAll('.vx-i[data-vx="'+meta.id+'"]').forEach(function(el){el.dataset.sync='1'});
}
async function vxRapatrier(id){
  var F=vxFb();if(!F||!F.getDoc)return null;
  try{
    var s=await F.getDoc(F.doc(window.fbDb,'vocaux',currentUser.uid+'_'+id));
    if(!s.exists())return null;
    var x=s.data()||{}, bin=atob(String(x.data||'')), u=new Uint8Array(bin.length);
    for(var k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);
    var b=new Blob([u],{type:x.type||'audio/webm'});
    try{await vaultPut(id,b)}catch(_){}
    return b;
  }catch(_){return null}
}
