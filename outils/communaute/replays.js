/* ══════════════════════════════════════════════════════════════════════
   LES REPLAYS (23 octobre 2026, avec « Le fil, plus loin » de vivant.js : « que ce soit l'Instagram du trading ; tu
   n'enlèves rien de ce qu'il y a actuellement, mais il faut aller plus loin »). Le Reel du trading : chaque séance
   publiée avec son graphique se rejoue en vertical, au rythme de ses trades (15 à 45 s, 31 octobre 2026 : « le replay est
   trop rapide ; il faut notifier TOUS les trades ») — les bougies qui défilent, chaque entrée et chaque sortie annoncées
   par la carte du trade (à la place du titre) et ses pastilles, la courbe du P&L qui se trace, le net à la fin —,
   dessinée par le moteur de « Ta story » (story.js : styDessiner, 1080 × 1920, que ce module ne change pas : le temps du
   replay est converti en temps de la story, cmrTSty). Préfixe cmr, état CMR.
     · une rangée « Replays » dans le Fil (après la deuxième publication, dans « Tout » et « Séances ») et dans
       Explorer (sous « À la une ») : des affiches verticales, chacune une image de sa séance ;
     · l'onglet « Replays » d'un profil (entre Aperçu et Trophées) : ses replays en grille, comme les Reels d'un profil
       Instagram ;
     · le lecteur plein écran (#cm-rl) : une séance par écran, on passe à la suivante en faisant défiler (molette,
       doigt, ↑ ↓) ; elle se joue en boucle, un clic la met en pause, un double-clic la like, ← → avancent ou reculent,
       la barre du bas se fait glisser, la vitesse ×0,5 · ×1 · ×2 dans l'en-tête (gardée sur l'appareil) ; like,
       commenter, envoyer, enregistrer ; l'auteur, Suivre et son texte ;
     · rien de nouveau dans Firestore : un replay est une publication qui a son graphique (g).
   Mouvement réduit : rien ne se joue tout seul (l'image du résultat ; « Lire » pour la jouer).
   Styles : replays.css. Tests : cmreplays.mjs, cmrythme.mjs.
   ══════════════════════════════════════════════════════════════════════ */
var CMR={M:{},att:{},l:[],i:-1,t:0,der:0,dessin:0,raf:0,force:false,pause:false,calme:false,ou:'',retour:null,
  io:null,pio:null,ro:null,clicT:0,listes:{},glisse:null,vit:1,vus:null};
// CMR.t : le temps du replay τ, de 0 à cmrDuree(M) ; CMR_D, sa durée tant que la séance n'est pas lue. CMR_AFF (l'image
// des affiches) et CMR_FIN (l'image du résultat, en mouvement réduit) sont des temps de la story (story.js, 0 à 15 s).
var CMR_D=15, CMR_AFF=10.6, CMR_FIN=13.1, CMR_MAX=40, CMR_RANG=12, CMR_BAS=1605;
// Le rythme du replay (voir « LE RYTHME D'UN REJEU » de publier.js ; à valider avec l'utilisateur) : la séance de 10 à 40 s,
// une entrée 0,4 s, une sortie 1,2 s ; avec l'intro et le résultat de la story, 15 à 45 s.
var CMR_RY={intro:.5,fin:.5,croisiere:12,entree:.4,sortie:1.2,gapMin:.2,gapMax:2.6,min:10,max:40,plancherE:.15,plancherS:.6,creep:.003};
// La vitesse (à valider) : ×0,5 · ×1 · ×2, gardée sur l'appareil (localStorage, une préférence de l'appareil).
var CMR_VITS=[[.5,'×0,5','Moitié moins vite'],[1,'×1','Vitesse normale'],[2,'×2','Deux fois plus vite']];
(function(){try{var v=Number(localStorage.getItem('jd-cmr-vitesse'));if(v===.5||v===1||v===2)CMR.vit=v}catch(_){}})();
Object.assign(CM_IC,{
  replay:'<rect x="3.5" y="4" width="17" height="16" rx="4.2"/><path d="M10.3 9.2v5.6l4.8-2.8z"/>'
});

/* ═══ LA LISTE ═══ */
// Le graphique d'une publication qui se rejoue : ses trades, son jour, son contrat (deviné au niveau des prix pour une
// publication d'autrefois) — jamais un repartage (l'original a son propre replay).
function cmrG(p){
  var E=p&&cmEnv(p);
  return E&&!E.rp&&E.g&&typeof E.g==='object'&&Array.isArray(E.g.t)&&E.g.t.length&&/^\d{4}-\d{2}-\d{2}/.test(String(E.g.iso||''))?E.g:null;
}
function cmrRacine(g){return g?g.sym||(typeof scRacine==='function'?scRacine(cmGTrades(g)):'')||'':''}
function cmrOk(p){return !!(p&&p.id&&!sfPrive(p.uid)&&cmrRacine(cmrG(p)))}
function cmrDe(L){return (L||[]).filter(cmrOk)}
// Le Fil : son public (Pour toi, Abonnements), les plus récents d'abord. Explorer : ceux qui font réagir sur 30 jours,
// puis les plus récents (le score d'« À la une » : likes × 2 + commentaires × 3 + repartages × 4 + notes × 2).
function cmrListe(ou){
  var src=soc.posts||[];
  if(ou==='fil'&&typeof sfFiltrer==='function')src=sfFiltrer(src);
  var L=cmrDe(src).sort(function(a,b){return (Number(b.cree)||0)-(Number(a.cree)||0)});
  if(ou==='explorer'){
    var lim=Date.now()-30*864e5, sc=function(p){return Number(p.cree)>=lim?sfLikes(p).length*2+(p.nCom||0)*3+(typeof cmRepartages==='function'?cmRepartages(p):0)*4+(typeof cmNotes==='function'?cmNotes(p).length:0)*2:0};
    L=L.map(function(p,i){return {p:p,s:sc(p),i:i}}).sort(function(a,b){return b.s-a.s||a.i-b.i}).map(function(x){return x.p});
  }
  return L.slice(0,CMR_MAX);
}
function cmrNom(p){return (p&&(p.pseudo||sf.noms[p.uid]))||'Trader'}

/* ═══ LE MODÈLE : la séance publiée, ses bougies (celui de story.js, lu sur la publication) ═══ */
function cmrModele(p){
  var id=p&&p.id; if(!id)return Promise.resolve(null);
  if(Object.prototype.hasOwnProperty.call(CMR.M,id))return Promise.resolve(CMR.M[id]);
  if(CMR.att[id])return CMR.att[id];
  var pr=(async function(){
    var g=cmrG(p); if(!g)return null;
    var S=cmGStats(g), tz=(typeof SC_TZ==='object'&&SC_TZ[g.tz])||'Europe/Paris', racine=cmrRacine(g), iso=String(g.iso).slice(0,10), T=[];
    S.L.forEach(function(t){
      var e=sgUtc(iso,t.t0,tz); if(!isFinite(e)||!isFinite(t.ent)||!isFinite(t.sor))return;
      var d=t.sens==='S'?t.ent-t.sor:t.sor-t.ent;
      T.push({e:e,x:e+Math.max(0,Number(t.sec)||0),sens:t.sens,ent:t.ent,sor:t.sor,net:Number(t.net)||0,pts:Math.round(d*100)/100,qty:t.qty||1,sec:Number(t.sec)||0});
    });
    if(!T.length)return null;
    var de=Math.min.apply(null,T.map(function(x){return x.e})), a=Math.max.apply(null,T.map(function(x){return x.x}));
    var span=Math.max(600,a-de), marge=span*.07, t0=de-marge, t1=a+marge, Q=styTf(iso,t1-t0), B=[];
    if(racine&&typeof sgCharger==='function')try{
      var D=await sgCharger(racine,Q.tf,de,a);
      if(D&&!D.erreur&&Array.isArray(D.bougies)){
        if(D.tf&&D.tf!==Q.tf){var q=((typeof SG_TF!=='undefined'?SG_TF:[]).find(function(x){return x[0]===D.tf})||[0,Q.pas])[1];Q={tf:D.tf,pas:q}}
        B=D.bougies.filter(function(b){return b[0]>=t0-Q.pas&&b[0]<=t1});
      }
    }catch(_){B=[]}
    var lo=Infinity,hi=-Infinity;
    B.forEach(function(b){lo=Math.min(lo,b[3]);hi=Math.max(hi,b[2])});
    T.forEach(function(x){lo=Math.min(lo,x.ent,x.sor);hi=Math.max(hi,x.ent,x.sor)});
    var pad=(hi-lo)*.08||1;
    var parX=T.slice().sort(function(u,v){return u.x-v.x}), cn=0, cp=0, cum=[{t:t0,n:0,p:0}];
    parX.forEach(function(x){cn+=x.net;cp+=x.pts;cum.push({t:x.x,n:Math.round(cn*100)/100,p:Math.round(cp*100)/100})});
    var gg=T.filter(function(x){return x.net>0}).length;
    return {pid:id,iso:iso,T:T,B:B,pas:Q.pas,tf:Q.tf,t0:t0,t1:t1,lo:lo-pad,hi:hi+pad,cum:cum,
      // le net et le nombre de trades de toute la séance (le graphique publié n'en porte que 80 au plus)
      net:Number(S.net)||0,pts:Math.round(cp*100)/100,n:S.n||T.length,g:gg,taux:Math.round(gg/T.length*100),
      best:T.slice().sort(function(u,v){return v.net-u.net})[0],bestP:T.slice().sort(function(u,v){return v.pts-u.pts})[0],
      pire:Math.min.apply(null,T.map(function(x){return x.net})),dur:T.reduce(function(s,x){return s+x.sec},0)/T.length,
      sym:racine,pseudo:cmrNom(p),compte:String(g.cpt||g.f||'').trim()};
  })();
  CMR.att[id]=pr;
  return pr.then(function(M){CMR.M[id]=M;delete CMR.att[id];return M},function(){delete CMR.att[id];return null});
}
// Une image du replay à l'instant t, à la taille de son canevas (le dessin est celui de 1080 × 1920).
function cmrDessiner(cv,M,t){
  var x=cv&&cv.getContext&&cv.getContext('2d'); if(!x||!M||typeof styDessiner!=='function')return;
  var k=cv.width/STY_W;
  x.setTransform(k,0,0,k,0,0);
  try{styDessiner(x,t,M,{net:true,compte:true,pseudo:true})}catch(e){console.warn('Replay :',e)}
  // Le bas de l'image (« Trade N / M », l'heure, la signature) laisse sa place à l'auteur et à son texte, posés dessus ; la
  // fin (le taureau, minotortrading.com) reste au-dessus.
  x.globalAlpha=1; x.fillStyle='#000'; x.fillRect(0,CMR_BAS,STY_W,STY_H-CMR_BAS);
  x.setTransform(1,0,0,1,0,0);
}
function cmrTaille(cv,max){
  if(!cv)return;
  var r=cv.getBoundingClientRect(); if(!r.width)return;
  var w=Math.max(90,Math.min(max||STY_W,Math.round(r.width*Math.min(2,window.devicePixelRatio||1)))), h=Math.round(w*16/9);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
}

/* ═══ LE RYTHME DU REPLAY (31 octobre 2026 : « le replay est trop rapide, le faire plus lent ; ça le notifie qu'une seule
   fois, il faut notifier TOUS les trades ») ═══
   Le replay ne déroule plus la séance en 10 s à vitesse constante : son temps τ suit cmRythme (publier.js) — la séance
   ralentit à chaque entrée et à chaque sortie, passe vite les heures creuses —, entre l'intro (0,8 s) et le résultat (4,2 s)
   de la story. τ devient un temps de la story (cmrTSty) pour styDessiner, que ce module ne change pas ; par-dessus, à la
   place du titre, la carte du trade (cmrRecitDessiner) : son numéro, son sens, ses heures, son entrée puis son résultat, et
   une pastille par trade. */
// L'intro et le résultat de la story (story.js, chargé après ce module : lus à l'usage, jamais au chargement).
function cmrIntro(){return typeof STY_T==='object'&&STY_T?STY_T.intro:.8}
function cmrQueue(){return typeof STY_T==='object'&&STY_T&&typeof STY_D==='number'?STY_D-STY_T.fin:4.2}
function cmrRythme(M){
  if(!M.rj)M.rj=cmRythme(M.T.map(function(t,i){return {e:t.e,x:t.x,net:t.net,k:i+1}}),Object.assign({L:M.t0,R:M.t1},CMR_RY));
  return M.rj;
}
function cmrDuree(M){return M?cmrIntro()+cmrRythme(M).D+cmrQueue():CMR_D}
// Le temps de la story (0 à 15 s) à l'instant τ du replay : l'intro telle quelle, la séance au rythme de ses trades (le
// temps de la story qui montre l'instant u de la séance), puis le résultat et la fin.
function cmrTSty(M,tau){
  var R=cmrRythme(M), S=R.D, I=cmrIntro(), Ti=STY_T;
  if(tau<I)return tau;
  if(tau<=I+S)return Ti.intro+(R.u(tau-I)-M.t0)/Math.max(1,M.t1-M.t0)*(Ti.fin-Ti.intro);
  return Math.min(STY_D,Ti.fin+(tau-I-S));
}
// Une image du replay à l'instant τ (celle de la story, la carte du trade par-dessus ; le bas caché, comme cmrDessiner).
function cmrImage(cv,M,tau){
  var x=cv&&cv.getContext&&cv.getContext('2d'); if(!x||!M||typeof styDessiner!=='function')return;
  var k=cv.width/STY_W;
  x.setTransform(k,0,0,k,0,0);
  try{styDessiner(x,cmrTSty(M,tau),M,{net:true,compte:true,pseudo:true});cmrRecitDessiner(x,M,tau)}catch(e){console.warn('Replay :',e)}
  x.globalAlpha=1; x.fillStyle='#000'; x.fillRect(0,CMR_BAS,STY_W,STY_H-CMR_BAS);
  x.setTransform(1,0,0,1,0,0);
}
// L'événement du moment (la dernière entrée ou sortie arrivée ; null avant le premier trade) et ce qu'il dit.
function cmrRecitEtat(M,tau){
  var R=cmrRythme(M), I=cmrIntro(); if(tau<I)return null;
  var E=R.etat(tau-I); if(!E.ev)return null;
  var v=E.ev, T=M.T, ks=v.ks||[v.k], t=T[ks[ks.length-1]-1], t0=T[ks[0]-1]; if(!t||!t0)return null;
  return {R:R,E:E,v:v,ks:ks,groupe:!!v.ks,t:t,t0:t0,n:T.length,lib:v.ks?cmRjGroupe(v.ks):'Trade '+v.k+' sur '+T.length};
}
function cmrDureeTxt(s){s=Math.round(Number(s)||0);return s>=60?sfDuree(s):s>=1?s+' s':''}
// Ce que dit la pause pour un lecteur d'écran : « Trade 3 sur 7 : long 1, sorti à 10:13, +$12 » (« entré à 10:10 » pendant
// une entrée) ; rien avant le premier trade ni une fois le résultat à l'écran.
function cmrRecitTxt(M,tau){
  var r=M&&cmrRecitEtat(M,tau); if(!r||cmrTSty(M,tau)>=STY_T.fin+.6)return '';
  var v=r.v, t=r.t;
  if(r.groupe)return r.lib+' : '+r.ks.length+' trades sortis, le dernier à '+styHM(t.x)+', '+styUsd(v.net);
  return r.lib+' : '+(t.sens==='S'?'short ':'long ')+(t.qty||1)+(v.q==='e'?', entré à '+styHM(t.e):', sorti à '+styHM(t.x)+', '+styUsd(v.net));
}
// La carte du trade, dessinée à la place du titre « Ma séance » pendant la séance (le titre revient au résultat). Elle suit
// la mise en page de styDessiner (story.js : le titre de y 258 à 400, le graphique dès 460, le bas caché dès CMR_BAS) : si
// cette mise en page change, il faut déplacer la carte (y 222 → 444).
function cmrRecitDessiner(x,M,tau){
  var r=cmrRecitEtat(M,tau); if(!r)return;
  var R=r.R, E=r.E, v=r.v, t=r.t, calme=CMR.calme||cmCalme(), ts=cmrTSty(M,tau), I=cmrIntro();
  var ease=function(p){p=Math.max(0,Math.min(1,p));return 1-Math.pow(1-p,3)};
  // elle paraît au premier trade (0,3 s) et s'efface avec le graphique, au résultat
  var ac=(calme?1:ease((tau-I-R.ev[0].tau)/.3))*(ts>=STY_T.fin?1-ease((ts-STY_T.fin)/.6):1); if(ac<=0)return;
  var W=STY_W, F=STY_F, gris='rgba(235,235,245,.62)', age=calme?9:E.age;
  if(CMR.vus)CMR.vus[(v.ks?'g':v.q)+v.k]=1;
  x.save(); x.globalAlpha=ac;
  // la place du titre : le noir et le halo du fond de la story (story.js), puis la carte
  x.beginPath(); x.rect(0,204,W,250); x.clip(); x.fillStyle='#000'; x.fillRect(0,204,W,250);
  var vg=x.createRadialGradient(W/2,-200,40,W/2,-200,1300); vg.addColorStop(0,'rgba(255,255,255,.07)'); vg.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=vg; x.fillRect(0,204,W,250);
  x.fillStyle='#1C1C1E'; styRR(x,60,222,960,222,40); x.fill(); x.strokeStyle='rgba(255,255,255,.08)'; x.lineWidth=2; x.stroke();
  // un trade qui arrive (son entrée, ou sa sortie quand l'entrée n'a pas eu de temps) monte de 14 px en fondu
  var neuf=v.q==='e'||r.groupe||!R.avecE[v.k], dy=neuf?(1-ease(age/.25))*14:0; x.globalAlpha=ac*(neuf?ease(age/.18):1);
  var y1=280+dy, xx=104; x.textBaseline='alphabetic'; x.textAlign='left'; x.font='600 34px '+F; x.fillStyle=gris; styTxt(x,r.lib,xx,y1); xx+=x.measureText(r.lib).width;
  if(!r.groupe){
    var achat=t.sens!=='S', s=11; styTxt(x,' · ',xx,y1); xx+=x.measureText(' · ').width+12; x.beginPath();
    // le triangle du graphique : bleu pointe en haut pour un achat, rouge pointe en bas pour une vente
    if(achat){x.moveTo(xx,y1-26);x.lineTo(xx-s,y1-26+s*1.6);x.lineTo(xx+s,y1-26+s*1.6)}else{x.moveTo(xx,y1-4);x.lineTo(xx-s,y1-4-s*1.6);x.lineTo(xx+s,y1-4-s*1.6)}
    x.closePath(); x.fillStyle=achat?STY_A:STY_R; x.fill(); xx+=s+12; x.fillStyle=gris; styTxt(x,(achat?'Long ':'Short ')+(t.qty||1),xx,y1);
  }
  x.textAlign='right'; styTxt(x,v.q==='e'?styHM(t.e):styHM(r.t0.e)+' → '+styHM(t.x),976,y1); x.textAlign='left';
  var y2=380+dy;
  if(v.q==='e'){
    x.font='700 72px '+F; x.fillStyle='#FFFFFF'; styTxt(x,'Entrée',104,y2);
    x.font='600 34px '+F; x.fillStyle=gris; x.textAlign='right'; styTxt(x,'à '+Number(t.ent).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),976,y2); x.textAlign='left';
  }else{
    // le résultat paraît et grandit un peu (rien en mouvement réduit)
    var sc=calme?1:.9+.1*ease(age/.28); x.globalAlpha=ac*(calme?1:ease(age/.15));
    x.save(); x.translate(104,y2); x.scale(sc,sc); x.font='800 88px '+F; x.fillStyle=styCl(v.net); styTxt(x,styUsd(v.net),0,0); x.restore();
    x.globalAlpha=ac; x.font='600 34px '+F; x.fillStyle=gris; x.textAlign='right';
    styTxt(x,r.groupe?r.ks.length+' trades':[styPts(t.pts),cmrDureeTxt(t.sec)].filter(Boolean).join(' · '),976,y2); x.textAlign='left';
  }
  // une pastille par trade : à venir #3A3A3C, en position #8E8E93, sortie verte, rouge ou orange (à zéro) ; celle du moment
  // plus haute
  x.globalAlpha=ac;
  var T=M.T, n=T.length, lg=872, g=Math.max(2,Math.min(8,lg/n*.25)), pw=Math.min(40,(lg-g*(n-1))/n), u=E.u;
  T.forEach(function(tt,i){var cur=r.ks.indexOf(i+1)>=0, h=cur?16:10;
    x.fillStyle=tt.x<=u?styCl(tt.net):tt.e<=u?'#8E8E93':'#3A3A3C'; styRR(x,104+i*(pw+g),cur?411:414,pw,h,Math.min(h/2,pw/2)); x.fill()});
  x.restore();
}

/* ═══ LES AFFICHES : la rangée du Fil et d'Explorer, la grille d'un profil ═══ */
function cmrTuileHTML(p,i,ou,grille){
  var g=cmrG(p), S=cmGStats(g), nom=cmrNom(p), up=S.net>=0;
  var dit='Replay de '+nom+' : séance du '+cmDateC(g.iso)+', '+cmPl(S.n,'trade')+', '+tvSigne(S.net)+'. Le regarder';
  return '<div role="listitem" class="cmr-ti'+(grille?' g':'')+'"><button type="button" class="cmr-t" data-pid="'+esc(p.id)+'" data-montant="seance" onclick="cmrOuvrir(\''+esc(p.id)+'\',\''+esc(ou)+'\')" aria-label="'+esc(dit)+'">'
    +'<span class="cmr-t-sq" aria-hidden="true">'+cmI('replay')+'</span>'
    +'<canvas class="cmr-tc" aria-hidden="true"></canvas>'
    +'<span class="cmr-t-j" aria-hidden="true">'+cmI('replay')+'</span>'
    +'<span class="cmr-t-b" aria-hidden="true"><em class="'+(up?'cmr-up':'cmr-dn')+'">'+tvSigne(S.net)+'</em>'
      +(grille?'':'<span class="cmr-t-q">'+cmAv(p.uid,nom,'xs',false)+'<b>'+esc(nom)+'</b></span>')+'</span>'
  +'</button></div>';
}
function cmrRangHTML(ou){
  if(ou==='fil'&&((sf.sec&&sf.sec!=='tout'&&sf.sec!=='seances')||sf.tag||sf.filtre==='favoris'))return '';
  var L=cmrListe(ou); if(L.length<2)return '';
  CMR.listes[ou]=L.map(function(p){return p.id});
  var id='cmr-t-'+ou;
  return '<section class="cm-xp-s cmr-rang'+(ou==='fil'?' cmr-fil':'')+'" data-k="rl" aria-labelledby="'+id+'"'+(ou==='fil'?' data-carre':'')+'>'
    +'<header class="cm-xp-h"><div><h3 id="'+id+'">'+(ou==='fil'?cmI('replay'):'')+'Replays</h3><span>Les séances de la communauté, rejouées trade par trade</span></div>'
      +'<button type="button" class="cm-lien cmr-tout" onclick="cmrOuvrir(\''+esc(L[0].id)+'\',\''+ou+'\')">Tout voir</button>'
      +'<div class="cm-xp-nav"><button type="button" class="cm-rond" aria-label="Replays précédents" onclick="exDefiler(this,-1)">'+cmI('gauche')+'</button><button type="button" class="cm-rond" aria-label="Replays suivants" onclick="exDefiler(this,1)">'+cmI('droite')+'</button></div></header>'
    +'<div class="cm-xp-r cmr-r" role="list">'+L.slice(0,CMR_RANG).map(function(p,i){return cmrTuileHTML(p,i,ou)}).join('')+'</div>'
  +'</section>';
}
function cmrGrilleHTML(L,ou,moi){
  L=cmrDe(L).sort(function(a,b){return (Number(b.cree)||0)-(Number(a.cree)||0)});
  CMR.listes[ou]=L.map(function(p){return p.id});
  if(!L.length)return '<div class="cm-vide"><span class="cm-vide-i">'+cmI('replay')+'</span><b>Pas encore de replay</b><span>'
    +(moi?'Partage ta séance avec son graphique : elle se rejoue ici, trade par trade.':'Ses séances partagées avec leur graphique se rejoueront ici.')+'</span></div>';
  return '<div class="cmr-grille" role="list" aria-label="Replays" data-carre>'+L.map(function(p,i){return cmrTuileHTML(p,i,ou,true)}).join('')+'</div>';
}
// Une affiche se dessine quand on la voit (le modèle — un relevé de bougies — est gardé pour le lecteur).
function cmrPosters(root){
  root=root||document;
  var L=root.querySelectorAll?root.querySelectorAll('.cmr-t:not([data-cmr])'):[];
  if(!L.length)return;
  if(!CMR.pio&&'IntersectionObserver' in window)CMR.pio=new IntersectionObserver(function(es,ob){
    es.forEach(function(en){if(en.isIntersecting){ob.unobserve(en.target);cmrPoster(en.target)}});
  },{rootMargin:'160px'});
  L.forEach(function(b){b.dataset.cmr='1';if(CMR.pio)CMR.pio.observe(b);else cmrPoster(b)});
}
async function cmrPoster(b){
  var p=socPost(b.dataset.pid); if(!p)return;
  if(typeof styImage==='function')await styImage();
  var M=await cmrModele(p); if(!M||!b.isConnected)return;
  var cv=b.querySelector('canvas'); if(!cv)return;
  cmrTaille(cv,540); cmrDessiner(cv,M,CMR_AFF);
  b.classList.add('pret');
}
// Le Fil, Explorer et un profil se redessinent : leurs affiches neuves se dessinent (un modèle déjà lu, tout de suite).
(function(){
  ['sfRendre','exRendre','spRendre'].forEach(function(n){
    var o=window[n]; if(typeof o!=='function')return;
    window[n]=function(host){var r=o.apply(this,arguments);try{cmrPosters(host);if(typeof exRangs==='function'&&host&&host.querySelector&&host.querySelector('.cmr-rang'))exRangs()}catch(_){}return r};
  });
})();

/* ═══ LE LECTEUR : une séance par écran ═══ */
function cmrOuvrir(pid,ou){
  var L=(CMR.listes[ou]||[]).slice();
  if(!L.length)L=cmrListe(ou).map(function(p){return p.id});
  if(L.indexOf(pid)<0)L.unshift(pid);
  L=L.filter(function(id){return !!socPost(id)});
  if(!L.length)return;
  if(typeof cmMenusFermer==='function')cmMenusFermer();
  var el=sfCalque('cm-rl'), deja=el.classList.contains('on');
  if(!deja)CMR.retour=document.activeElement;
  cmrArret();
  CMR.l=L; CMR.ou=ou; CMR.i=-1; CMR.t=0; CMR.pause=false; CMR.calme=cmCalme();
  el.className='cmr on'; el.setAttribute('data-casse','non'); el.setAttribute('data-lx','non');
  el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label','Replays');
  el.innerHTML='<header class="cmr-tete"><b class="cmr-titre">'+cmI('replay')+'Replays</b><span class="cmr-n" id="cmr-n" aria-hidden="true"></span>'
      +cmrVitHTML()
      +'<button type="button" class="cm-rond cmr-x" onclick="cmrFermer()" aria-label="Fermer les replays">'+cmI('croix')+'</button></header>'
    +'<div class="cmr-flux" id="cmr-flux">'+L.map(function(id,i){return cmrSlideHTML(id,i,L.length)}).join('')+'</div>'
    +'<div class="cmr-nav"><button type="button" class="cm-rond" data-nav="-1" onclick="cmrAller(-1)" aria-label="Replay précédent">'+cmI('haut')+'</button>'
      +'<button type="button" class="cm-rond" data-nav="1" onclick="cmrAller(1)" aria-label="Replay suivant">'+cmI('bas')+'</button></div>'
    +'<p class="cmr-sr" id="cmr-vif" aria-live="polite"></p>';
  document.documentElement.classList.add('sf-bloque');
  window.removeEventListener('keydown',cmrTouche,true); window.addEventListener('keydown',cmrTouche,true);
  var flux=document.getElementById('cmr-flux'), i=Math.max(0,L.indexOf(pid));
  flux.addEventListener('pointerdown',cmrBarreDebut);
  if(window.ResizeObserver){CMR.ro=new ResizeObserver(function(){CMR.force=true;cmrVoisins()});CMR.ro.observe(flux)}
  // Posé sur le replay choisi, sans défilement visible, puis l'observateur prend le relais.
  var s=flux.children[i]; if(s)flux.scrollTop=s.offsetTop;
  cmrActiver(i,true);
  requestAnimationFrame(function(){if(!flux.isConnected)return;var s2=flux.children[CMR.i];if(s2&&Math.abs(flux.scrollTop-s2.offsetTop)>2)flux.scrollTop=s2.offsetTop;cmrObserver()});
}
function cmrSlideHTML(pid,i,n){
  var p=socPost(pid); if(!p)return '';
  var g=cmrG(p), S=cmGStats(g), nom=cmrNom(p), E=cmEnv(p), s=E.s&&typeof E.s==='object'?E.s:null;
  var moi=p.uid===sfMoi(), suivi=(socProfil().suivis||[]).indexOf(p.uid)>=0;
  var titre=s&&s.titre?s.titre:'Séance du '+cmDateC(g.iso);
  var ligne=[cmDateC(g.iso),cmrRacine(g),cmPl(S.n,'trade'),g.cpt||''].filter(Boolean).join(' · ');
  var tx=typeof sfTexte==='function'?sfTexte(p):'';
  var dit='Replay de la séance de '+nom+' du '+cmDateC(g.iso)+' sur '+(cmrRacine(g)||'le contrat')+' : '+cmPl(S.n,'trade')
    +(S.win!=null?', '+S.win+' % gagnants':'')+', '+tvSigne(S.net)+' de net. Les bougies défilent ; chaque trade s’affiche à son entrée et à sa sortie, avec son résultat ; la courbe du P&L se trace.';
  return '<section class="cmr-s" data-pid="'+esc(pid)+'" data-i="'+i+'" role="group" aria-roledescription="replay" aria-label="'+esc('Replay '+(i+1)+' sur '+n+' : '+nom+', '+titre)+'" inert>'
    +'<div class="cmr-v" data-montant="seance">'
      +'<canvas class="cmr-c" role="img" aria-label="'+esc(dit)+'" aria-describedby="cmr-tr-'+i+'"></canvas>'
      +cmrTradesSrHTML(g,i)
      +'<button type="button" class="cmr-jeu" onclick="cmrClic(event)" ondblclick="cmrDouble(event,\''+esc(pid)+'\')" aria-label="Mettre le replay en pause"></button>'
      +'<span class="cmr-pp" aria-hidden="true">'+cmI('jouer')+'</span>'
      +'<span class="cmr-att" aria-hidden="true">Chargement de la séance…</span>'
      +'<div class="cmr-info">'
        +'<div class="cmr-qui">'+cmAv(p.uid,nom,'s',false)
          +'<button type="button" class="cmr-nom" onclick="cmrProfil(\''+esc(p.uid)+'\')">'+esc(nom)+'</button>'
          +(typeof cmVerifieeHTML==='function'?cmVerifieeHTML(g,true):'')
          +(moi?'':'<button type="button" class="cmr-suivre'+(suivi?' on':'')+'" data-uid="'+esc(p.uid)+'"'+(suivi?' aria-disabled="true"':'')+' onclick="cmrSuivre(\''+esc(p.uid)+'\',this)">'+(suivi?'Abonné':'Suivre')+'</button>')
        +'</div>'
        +(s&&s.titre?'<b class="cmr-ti2">'+esc(s.titre)+'</b>':'')
        +(tx?'<p class="cmr-tx">'+esc(tx)+'</p>':'')
        +'<span class="cmr-l">'+cmI('bougies')+esc(ligne)+'</span>'
      +'</div>'
      +'<div class="cmr-bar" role="slider" tabindex="0" aria-label="Avancement du replay" aria-valuemin="0" aria-valuemax="'+CMR_D+'" aria-valuenow="0" aria-valuetext="0 s sur '+CMR_D+' s"><i></i></div>'
    +'</div>'
    +cmrActHTML(p)
  +'</section>';
}
// Les trades du replay pour un lecteur d'écran (la description de l'image) : « Trade 1 : long 2, entrée à 09:35, sortie à
// 09:39, +$2.00 », aux heures de Paris, numérotés comme la carte du trade (les trades qui se lisent, dans l'ordre des entrées).
function cmrTradesSrHTML(g,i){
  var tz=(typeof SC_TZ==='object'&&SC_TZ[g.tz])||'Europe/Paris', iso=String(g.iso).slice(0,10), k=0, li='';
  cmGStats(g).L.forEach(function(t){
    var e=sgUtc(iso,t.t0,tz); if(!isFinite(e)||!isFinite(t.ent)||!isFinite(t.sor))return;
    k++; li+='<li>Trade '+k+' : '+(t.sens==='S'?'short ':'long ')+(t.qty||1)+', entrée à '+styHM(e)+', sortie à '+styHM(e+Math.max(0,Number(t.sec)||0))+', '+esc(tvSigne(t.net))+'</li>';
  });
  return '<ol class="cmr-sr" id="cmr-tr-'+i+'">'+li+'</ol>';
}
// La vitesse du replay, dans l'en-tête du lecteur : un sélecteur segmenté (← → Début Fin), gardé sur l'appareil.
function cmrVitHTML(){
  return '<div class="cm-seg cmr-vit" role="radiogroup" aria-label="Vitesse du replay" onkeydown="ccSegTouche(event)">'
    +CMR_VITS.map(function(x){var on=x[0]===CMR.vit;
      return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-v="'+x[0]+'" aria-label="'+esc(x[2])+'" onclick="cmrVitesse('+x[0]+')">'+x[1]+'</button>'}).join('')
  +'</div>';
}
function cmrVitesse(v){
  v=Number(v); if(!(v===.5||v===1||v===2))v=1;
  CMR.vit=v;
  try{localStorage.setItem('jd-cmr-vitesse',String(v))}catch(_){}
  document.querySelectorAll('#cm-rl .cmr-vit [data-v]').forEach(function(b){var on=Number(b.dataset.v)===v;
    b.classList.toggle('on',on);b.setAttribute('aria-checked',on?'true':'false');b.tabIndex=on?0:-1});
  var x=CMR_VITS.find(function(z){return z[0]===v}); if(x)cmrVif(x[2]);
}
function cmrActHTML(p){
  var pid=esc(p.id), v=cmVote(p), nL=sfLikes(p).length, fav=(socProfil().favoris||[]).indexOf(p.id)>=0;
  return '<div class="cmr-act">'
    +'<button type="button" class="cmr-a cmr-like'+(v.l?' on':'')+'" data-a="l" onclick="cmrAimer(\''+pid+'\')" aria-pressed="'+v.l+'" aria-label="'+esc('Liker'+(nL?' · '+cmPl(nL,'like'):''))+'">'+cmI(v.l?'coeurp':'coeur')+'<span>'+(nL||'')+'</span></button>'
    +'<button type="button" class="cmr-a" data-a="c" onclick="cmrCommenter(\''+pid+'\')" aria-label="'+esc('Commenter'+(p.nCom?' · '+cmPl(p.nCom,'commentaire'):''))+'">'+cmI('bulle')+'<span>'+(p.nCom||'')+'</span></button>'
    +'<button type="button" class="cmr-a" data-a="e" onclick="cmrEnvoyer(\''+pid+'\')" aria-label="Envoyer">'+cmI('avion')+'<span></span></button>'
    +'<button type="button" class="cmr-a cmr-save'+(fav?' on':'')+'" data-a="s" onclick="cmrSauver(\''+pid+'\')" aria-pressed="'+fav+'" aria-label="Enregistrer">'+cmI(fav?'signetp':'signet')+'<span></span></button>'
  +'</div>';
}
function cmrSlides(){var f=document.getElementById('cmr-flux');return f?f.querySelectorAll('.cmr-s'):[]}
function cmrSlide(i){return cmrSlides()[i]||null}
function cmrObserver(){
  var flux=document.getElementById('cmr-flux'); if(!flux||!('IntersectionObserver' in window))return;
  if(CMR.io)CMR.io.disconnect();
  CMR.io=new IntersectionObserver(function(es){
    es.forEach(function(en){if(en.isIntersecting&&en.intersectionRatio>=.6){var i=+en.target.dataset.i;if(i!==CMR.i)cmrActiver(i)}});
  },{root:flux,threshold:[.6]});
  cmrSlides().forEach(function(s){CMR.io.observe(s)});
}
function cmrActiver(i,premier){
  var S=cmrSlides(), s=S[i]; if(!s)return;
  var av=CMR.i, focusDedans=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('.cmr-s');
  // CMR.vus : le journal des événements dessinés (e1, x1… ; g41 pour des trades regroupés), pour les tests
  CMR.i=i; CMR.t=0; CMR.vus={}; CMR.pause=CMR.calme; CMR.der=performance.now(); CMR.dessin=0; CMR.force=true;
  S.forEach(function(x,k){var on=k===i;x.classList.toggle('on',on);if(on)x.removeAttribute('inert');else x.setAttribute('inert','')});
  if(av>=0&&av!==i&&S[av]){S[av].classList.remove('pause');cmrAffiche(S[av])}
  var n=document.getElementById('cmr-n'); if(n)n.textContent=(i+1)+' / '+S.length;
  document.querySelectorAll('#cm-rl .cmr-nav [data-nav]').forEach(function(b){var d=+b.dataset.nav;b.disabled=d<0?i<=0:i>=S.length-1});
  cmrEtat(s);
  cmrBarre(s);
  // Le focus suit la séance (une séance qui passe derrière devient inerte) ; à l'ouverture, il va au lecteur.
  if(premier||focusDedans||document.activeElement===document.body){var j=s.querySelector('.cmr-jeu');if(j)try{j.focus({preventScroll:true})}catch(_){}}
  var p=socPost(s.dataset.pid);
  if(p){var g=cmrG(p),St=cmGStats(g);cmrVif('Replay '+(i+1)+' sur '+S.length+' : '+cmrNom(p)+', séance du '+cmDateC(g.iso)+', '+tvSigne(St.net)+(CMR.calme?'. Appuie sur Lire pour la rejouer.':''))}
  cmrPrep(s).then(function(M){if(CMR.i!==i||!M)return;
    // en mouvement réduit, l'image du résultat (la même qu'avant le rythme : 1,9 s avant la fin)
    if(CMR.calme)CMR.t=Math.max(0,cmrDuree(M)-(STY_D-CMR_FIN));
    CMR.der=performance.now();CMR.force=true;cmrBarre(s);cmrDemarrer()});
  cmrVoisins();
}
// Les séances d'à côté se préparent (leurs bougies) et montrent leur affiche : le défilement est instantané.
function cmrVoisins(){
  var S=cmrSlides();
  [CMR.i-1,CMR.i+1].forEach(function(k){var x=S[k];if(x)cmrPrep(x).then(function(M){if(M&&CMR.i!==k)cmrAffiche(x)})});
  if(S[CMR.i])CMR.force=true;
}
async function cmrPrep(s){
  var p=socPost(s.dataset.pid);
  if(!p){s.classList.add('ko');cmrKo(s,'Cette publication n’est plus disponible.');return null}
  if(typeof styImage==='function')await styImage();
  var M=await cmrModele(p);
  if(!s.isConnected)return null;
  if(!M){s.classList.add('ko');cmrKo(s,'Ce replay ne se joue pas : ses trades ne se lisent pas.');return null}
  s.classList.add('pret');
  // la durée de ce replay, au rythme de ses trades
  var b=s.querySelector('.cmr-bar'); if(b)b.setAttribute('aria-valuemax',Math.round(cmrDuree(M)));
  return M;
}
function cmrKo(s,t){var a=s.querySelector('.cmr-att');if(a)a.textContent=t}
function cmrAffiche(s){
  var M=CMR.M[s.dataset.pid], cv=s.querySelector('.cmr-c'); if(!M||!cv)return;
  cmrTaille(cv); cmrDessiner(cv,M,CMR.calme?CMR_FIN:CMR_AFF);
}
function cmrDemarrer(){
  if(CMR.raf)cancelAnimationFrame(CMR.raf);
  CMR.der=performance.now(); CMR.raf=requestAnimationFrame(cmrTic);
}
function cmrArret(){if(CMR.raf)cancelAnimationFrame(CMR.raf);CMR.raf=0;clearTimeout(CMR.clicT)}
// Ce qui passe par-dessus le lecteur le met en attente (la publication en grand, une feuille, une alerte…).
function cmrCouvert(){return !!document.querySelector('#cm-pv.on,#sf-story.on,#cm-gv.on,.cm-ov.on,#soc-lb.on,.jda-ov,#sf-prof.on')}
function cmrTic(ts){
  CMR.raf=0;
  var el=document.getElementById('cm-rl'); if(!el||!el.classList.contains('on'))return;
  var s=cmrSlide(CMR.i), M=s&&CMR.M[s.dataset.pid], cv=s&&s.querySelector('.cmr-c');
  if(M&&cv){
    // le temps du replay, au rythme de ses trades et à la vitesse choisie ; en boucle
    var D=cmrDuree(M), arret=CMR.pause||document.hidden||CMR.glisse||cmrCouvert();
    if(!arret){CMR.t+=Math.max(0,Math.min(.25,(ts-CMR.der)/1000))*(CMR.vit||1);if(CMR.t>=D)CMR.t=CMR.t%D}
    // une trentaine d'images par seconde suffisent
    if(CMR.force||(!arret&&ts-CMR.dessin>=32)){CMR.dessin=ts;CMR.force=false;cmrTaille(cv);cmrImage(cv,M,CMR.t);cmrBarre(s)}
  }
  CMR.der=ts;
  CMR.raf=requestAnimationFrame(cmrTic);
}
// La barre d'avancement : sa part, et pour un lecteur d'écran « 12 s sur 27 s · Trade 3 sur 7 » (écrit quand il change).
function cmrBarre(s){
  var b=s&&s.querySelector('.cmr-bar'); if(!b)return;
  var M=CMR.M[s.dataset.pid], D=M?cmrDuree(M):CMR_D, p=Math.max(0,Math.min(1,CMR.t/D)), i=b.firstElementChild;
  if(i)i.style.transform='scaleX('+p.toFixed(4)+')';
  var sec=Math.round(CMR.t), Dr=Math.round(D), r=M?cmrRecitEtat(M,CMR.t):null;
  var txt=sec+' s sur '+Dr+' s'+(r&&cmrTSty(M,CMR.t)<STY_T.fin+.6?' · '+r.lib:'');
  if(b.getAttribute('aria-valuenow')!==String(sec))b.setAttribute('aria-valuenow',sec);
  if(b.getAttribute('aria-valuemax')!==String(Dr))b.setAttribute('aria-valuemax',Dr);
  if(b.getAttribute('aria-valuetext')!==txt)b.setAttribute('aria-valuetext',txt);
}
function cmrEtat(s){
  if(!s)return;
  s.classList.toggle('pause',!!CMR.pause);
  var j=s.querySelector('.cmr-jeu'); if(j)j.setAttribute('aria-label',CMR.pause?'Lire le replay':'Mettre le replay en pause');
}
function cmrVif(t){var v=document.getElementById('cmr-vif');if(v){v.textContent='';setTimeout(function(){v.textContent=t},30)}}

/* ═══ LES GESTES ═══ */
// Un clic met en pause (ou relance) ; il attend un peu : un double-clic like la séance, comme sur Instagram.
function cmrClic(e){
  if(!e||e.detail===0){cmrBasculer();return}
  clearTimeout(CMR.clicT); CMR.clicT=setTimeout(cmrBasculer,250);
}
function cmrBasculer(){
  var s=cmrSlide(CMR.i); if(!s||!s.classList.contains('pret'))return;
  var M=CMR.M[s.dataset.pid], D=M?cmrDuree(M):CMR_D;
  CMR.pause=!CMR.pause; CMR.der=performance.now();
  // relancé tout au bout (ou depuis l'image du résultat, en mouvement réduit) : il repart du début
  if(!CMR.pause&&CMR.t>=D-2.2){CMR.t=0;CMR.force=true}
  cmrEtat(s);
  // la pause se dit en entier : « En pause · Trade 3 sur 7 : long 1, sorti à 10:13, +$12 »
  var r=CMR.pause&&M?cmrRecitTxt(M,CMR.t):'';
  cmrVif(CMR.pause?'En pause'+(r?' · '+r:''):'Lecture');
}
function cmrDouble(e,pid){
  if(e)e.preventDefault(); clearTimeout(CMR.clicT);
  var v=e&&e.currentTarget&&e.currentTarget.parentNode;
  if(v&&!cmCalme()){
    var r=v.getBoundingClientRect(), c=document.createElement('div'); c.className='cm-eclat';
    c.style.left=(e.clientX-r.left)+'px'; c.style.top=(e.clientY-r.top)+'px'; c.innerHTML=cmI('coeurp');
    v.appendChild(c); setTimeout(function(){c.remove()},950);
  }
  cmrAimer(pid,true);
}
function cmrSauter(d){
  var s=cmrSlide(CMR.i); if(!s||!s.classList.contains('pret'))return;
  var M=CMR.M[s.dataset.pid], D=M?cmrDuree(M):CMR_D;
  CMR.t=Math.max(0,Math.min(D-.01,CMR.t+d)); CMR.force=true; cmrBarre(s);
}
function cmrAller(d){
  var S=cmrSlides(), j=Math.max(0,Math.min(S.length-1,(CMR.i<0?0:CMR.i)+d)), flux=document.getElementById('cmr-flux');
  if(!flux||!S[j]||j===CMR.i)return;
  flux.scrollTo({top:S[j].offsetTop,behavior:cmCalme()?'auto':'smooth'});
  // sans observateur (ou défilement instantané), l'activation suit tout de suite
  if(!CMR.io||cmCalme())cmrActiver(j);
}
// La barre du bas se fait glisser (le temps s'arrête pendant le geste).
function cmrBarreDebut(e){
  var b=e.target&&e.target.closest&&e.target.closest('.cmr-s.on .cmr-bar'); if(!b)return;
  e.preventDefault();
  var s=b.closest('.cmr-s'), M=s&&CMR.M[s.dataset.pid], D=M?cmrDuree(M):CMR_D;
  var poser=function(x){var r=b.getBoundingClientRect();CMR.t=Math.max(0,Math.min(D-.01,(x-r.left)/Math.max(1,r.width)*D));CMR.force=true;cmrBarre(s)};
  CMR.glisse=true; poser(e.clientX);
  try{b.setPointerCapture(e.pointerId)}catch(_){}
  var mv=function(ev){poser(ev.clientX)}, fin=function(){CMR.glisse=false;CMR.der=performance.now();b.removeEventListener('pointermove',mv);b.removeEventListener('pointerup',fin);b.removeEventListener('pointercancel',fin)};
  b.addEventListener('pointermove',mv); b.addEventListener('pointerup',fin); b.addEventListener('pointercancel',fin);
}
async function cmrAimer(pid,force){
  if(typeof sfAimer!=='function')return;
  await sfAimer(pid,force);
  cmrMajAct(pid,true);
}
function cmrMajAct(pid,pop){
  var p=socPost(pid); if(!p)return;
  document.querySelectorAll('#cm-rl .cmr-s[data-pid="'+CSS.escape(pid)+'"] .cmr-act').forEach(function(a){
    var f=document.activeElement&&a.contains(document.activeElement)?document.activeElement.dataset.a:'';
    var tmp=document.createElement('div'); tmp.innerHTML=cmrActHTML(p); var n=tmp.firstElementChild; a.replaceWith(n);
    if(f){var x=n.querySelector('[data-a="'+f+'"]');if(x)try{x.focus({preventScroll:true})}catch(_){}}
    if(pop&&!cmCalme()){var l=n.querySelector('.cmr-like.on');if(l)l.classList.add('pop')}
  });
}
function cmrCommenter(pid){
  if(typeof cmPostOuvrir!=='function')return;
  cmPostOuvrir(pid);
  // la publication en grand, par-dessus le lecteur : le champ du commentaire prend la main
  setTimeout(function(){var c=document.querySelector('#cm-pv .cm-ajout textarea,#cm-pv .cm-ajout input');if(c)try{c.focus({preventScroll:true})}catch(_){}},80);
}
function cmrEnvoyer(pid){(typeof cmmPartager==='function'?cmmPartager:sfPartager)(pid)}
async function cmrSauver(pid){
  if(typeof sfSauver!=='function')return;
  await sfSauver(pid);
  cmrMajAct(pid);
}
async function cmrSuivre(uid,b){
  if(b&&b.getAttribute('aria-disabled')==='true')return;
  if((socProfil().suivis||[]).indexOf(uid)<0&&typeof sfSuivre==='function')await sfSuivre(uid);
  document.querySelectorAll('#cm-rl .cmr-suivre[data-uid="'+CSS.escape(uid)+'"]').forEach(function(x){x.classList.add('on');x.textContent='Abonné';x.setAttribute('aria-disabled','true')});
  if(typeof sfToast==='function')sfToast('Tu suis '+(sf.noms[uid]||'ce trader'));
}
function cmrProfil(uid){cmrFermer(true);if(typeof sfProfil==='function')sfProfil(uid)}
function cmrFermer(sansFocus){
  var el=document.getElementById('cm-rl'); if(!el||!el.classList.contains('on'))return;
  cmrArret();
  if(CMR.io){CMR.io.disconnect();CMR.io=null}
  if(CMR.ro){CMR.ro.disconnect();CMR.ro=null}
  window.removeEventListener('keydown',cmrTouche,true);
  el.classList.remove('on'); el.innerHTML='';
  var der=CMR.l[CMR.i]; CMR.i=-1; CMR.glisse=null;
  if(!document.querySelector('#cm-gv.on,#sf-prof.on,#sf-story.on,#cm-pv.on'))document.documentElement.classList.remove('sf-bloque');
  var r=CMR.retour; CMR.retour=null;
  if(sansFocus)return;
  // l'affiche du dernier replay vu (la rangée a pu se redessiner), sinon ce qui a ouvert le lecteur
  var t=der&&document.querySelector('.cmr-t[data-pid="'+CSS.escape(der)+'"]');
  if(!(r&&r.isConnected)&&r&&r.dataset&&r.dataset.pid)r=document.querySelector('.cmr-t[data-pid="'+CSS.escape(r.dataset.pid)+'"]');
  var cible=t&&t.offsetParent?t:r;
  if(cible&&cible.isConnected&&cible.focus){try{cible.focus({preventScroll:true})}catch(_){}
    if(cible===t){var rail=t.closest('.cmr-r');if(rail){var rr=rail.getBoundingClientRect(),tr=t.getBoundingClientRect();if(tr.left<rr.left||tr.right>rr.right)rail.scrollLeft+=tr.left-rr.left-8}}}
}
// Le clavier : ↑ ↓ (Page ↑ ↓, J K) d'une séance à l'autre, Début et Fin, Espace pour la pause, ← → une seconde et demie,
// Échap ferme ; Tab reste dans le lecteur. Les raccourcis de l'app attendent qu'il soit fermé.
function cmrTouche(e){
  var el=document.getElementById('cm-rl'); if(!el||!el.classList.contains('on'))return;
  if(cmrCouvert())return;
  var t=e.target, champ=t&&t.closest&&t.closest('input,textarea,[contenteditable]'), k=e.key;
  if(k==='Escape'){e.preventDefault();e.stopPropagation();cmrFermer();return}
  if(k==='Tab'){
    e.stopPropagation();
    // les vitesses non choisies (tabindex -1) se joignent par les flèches, pas par Tab
    var f=[].slice.call(el.querySelectorAll('button:not([disabled]),[tabindex="0"],a[href]')).filter(function(x){return x.offsetParent&&!x.closest('[inert]')&&x.getAttribute('tabindex')!=='-1'});
    if(!f.length)return; var i=f.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}
    else if(!e.shiftKey&&(i<0||i===f.length-1)){e.preventDefault();f[0].focus()}
    return;
  }
  // dans le sélecteur de vitesse, les flèches changent la vitesse (ccSegTouche) : elles ne déplacent pas le temps
  if(t&&t.closest&&t.closest('.cmr-vit')&&/^(ArrowLeft|ArrowRight|ArrowUp|ArrowDown|Home|End)$/.test(k))return;
  if(champ||e.metaKey||e.ctrlKey||e.altKey)return;
  var fait=true, bouton=t&&t.closest&&t.closest('button,[role=button]');
  if(k==='ArrowDown'||k==='PageDown'||k==='j'||k==='J')cmrAller(1);
  else if(k==='ArrowUp'||k==='PageUp'||k==='k'||k==='K')cmrAller(-1);
  else if(k==='Home')cmrAller(-1e3);
  else if(k==='End')cmrAller(1e3);
  else if(k==='ArrowRight')cmrSauter(1.5);
  else if(k==='ArrowLeft')cmrSauter(-1.5);
  else if(k===' '&&!bouton)cmrBasculer();
  else if(k===' '||k==='Enter')fait=false;
  else fait=k.length===1;   // une lettre : pas de raccourci de l'app derrière le lecteur
  if(fait){if(k.length>1||k===' '||'jJkK'.indexOf(k)>=0)e.preventDefault();e.stopPropagation()}
}
