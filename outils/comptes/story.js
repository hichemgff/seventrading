/* ═══ TA SÉANCE EN STORY (outils/comptes/story.js, préfixe sty, état STY) ═══
   Une des idées de la synchro Tradovate choisies par l'utilisateur (18 octobre 2026) : « À la fin de la séance, Minotor
   fabrique une vidéo verticale de 15 secondes : les bougies défilent, tes entrées et tes sorties apparaissent, la courbe
   se trace, et le net s'affiche à la fin si tu le veux, signé minotortrading.com. Chaque trader qui la partage fait la
   publicité de Minotor. »
   - L'entrée : « Ta story » au pied du débrief d'une séance (dbfHTML enveloppé) — la séance que la synchro (ou un relevé)
     a remplie ; la notification « Ta séance est prête » le dit.
   - La feuille (#sty, dialogue modal, le verre épais d'Apple) : l'aperçu qui se joue en boucle (le même canvas que la
     vidéo, 1080 × 1920), trois interrupteurs — Montrer le net (éteint par défaut : sans lui, aucun montant, les trades se
     disent en points), le compte, ton pseudo —, « Fabriquer la vidéo » (capsule teintée d'or) : la story se joue une fois,
     enregistrée (canvas.captureStream + MediaRecorder : MP4 quand le navigateur sait en faire, sinon WebM), puis
     « Télécharger » et « Partager » (le partage du téléphone, avec le fichier).
   - Le dessin (styDessiner, une image à l'instant t) : la marque (le taureau, MINOTOR, TRADING en or), « Ma séance »,
     le jour ; les vraies bougies du contrat (sgCharger, comme le graphique de la séance) qui défilent jusqu'au curseur du
     temps, les entrées (triangles bleu / rouge) et les sorties (le trait vert ou rouge du trade) à leur heure ; la courbe
     de la séance qui se trace sous le graphique ; puis le résultat (le net en grand si tu le veux, sinon tes trades et ta
     réussite) ; à la fin, le taureau et minotortrading.com. Couleurs pleines : le vert et le rouge d'Apple pour les seuls
     gains et pertes, l'or pour la seule marque. */
var STY={M:null,o:{net:false,compte:true,pseudo:true},raf:0,deb:0,rec:null,blob:null,url:'',ext:'',avant:null,img:null,journal:null,k:'',ph:'',i:-1};
var STY_W=1080, STY_H=1920, STY_D=15, STY_FPS=30;
var STY_T={intro:.8,fin:10.8,res:13.8};
var STY_F='-apple-system, BlinkMacSystemFont, "SF Pro Display", Inter, system-ui, sans-serif';
var STY_V='#30D158', STY_R='#FF453A', STY_A='#4C8DFF';
function styE(s){return typeof esc==='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function stySF(n){return typeof jdSF==='function'&&typeof JD_SF==='object'&&JD_SF&&JD_SF[n]?jdSF(n,'sty-sf'):''}
function styUsd(v){var n=Math.round(Number(v)||0);return (n>0?'+':n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US')}
function styPts(v){var n=Math.round((Number(v)||0)*100)/100;return (n>0?'+':n<0?'−':'')+Math.abs(n).toLocaleString('en-US',{maximumFractionDigits:2})+' pts'}
function styHM(sec){try{return new Date(sec*1000).toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'})}catch(_){return ''}}
function styJour(iso){var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(iso||'');if(!m)return '';var d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3],12));
  var t=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});return t.charAt(0).toUpperCase()+t.slice(1)}
function styTaille(v){v=Number(v)||0;return v>=1000?Math.round(v/1000)+'K':v?String(v):''}
function styCalme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
// L'unité des bougies : la plus fine qui existe encore pour ce jour (sgTfFin), plus large tant qu'il y en aurait plus de 110.
function styTf(iso,span){
  var L=typeof SG_TF!=='undefined'?SG_TF:[['1m',60],['5m',300],['15m',900],['1h',3600]];
  var d=typeof sgTfFin==='function'?sgTfFin(iso):typeof sgTfDefaut==='function'?sgTfDefaut(iso):'5m', k=Math.max(0,L.findIndex(function(x){return x[0]===d}));
  while(k<L.length-1&&span/L[k][1]>110)k++;
  return {tf:L[k][0],pas:L[k][1]};
}

/* ── Le modèle : la séance, ses trades, ses bougies ── */
async function styModele(k,ph,i){
  var data=getUserData(), acc=data&&data.accounts&&data.accounts[k], pd=acc&&acc[ph], d=pd&&pd.days&&pd.days[i];
  if(!d)return null;
  var iso=String(d.date||'').slice(0,10);
  var L=(pd.tv&&Array.isArray(pd.tv.trades)?pd.tv.trades:[]).filter(function(t){return t&&t.date===iso});
  if(!L.length)return null;
  if(typeof tvTrier==='function')L=tvTrier(L);
  var f=null;try{f=typeof tvTauxFn==='function'?tvTauxFn(pd,acc):null}catch(_){f=null}
  var tz=typeof sgFuseau==='function'?sgFuseau():'Europe/Paris';
  var T=L.map(function(t){
    var e=sgUtc(t.date,t.t0,tz), x=e+Math.max(0,Number(t.sec)||0), net=Number(t.brut)||0;
    if(f&&typeof tvNet==='function')try{net=tvNet(t,f)}catch(_){}
    return {e:e,x:x,sens:t.sens,ent:Number(t.ent),sor:Number(t.sor),net:net,pts:typeof tvPoints==='function'?tvPoints(t):0,qty:Number(t.qty)||1,sec:Number(t.sec)||0};
  });
  var de=Math.min.apply(null,T.map(function(x){return x.e})), a=Math.max.apply(null,T.map(function(x){return x.x}));
  var span=Math.max(600,a-de), marge=span*.07, t0=de-marge, t1=a+marge, Q=styTf(iso,t1-t0), racine=typeof sgRacine==='function'?sgRacine(L[0].sym):String(L[0].sym||'');
  var B=[];
  try{var D=await sgCharger(racine,Q.tf,de,a);if(D&&!D.erreur&&Array.isArray(D.bougies)){B=D.bougies.filter(function(b){return b[0]>=t0-Q.pas&&b[0]<=t1});if(D.tf&&D.tf!==Q.tf){var q=(SG_TF.find(function(x){return x[0]===D.tf})||[0,Q.pas])[1];Q={tf:D.tf,pas:q}}}}catch(_){B=[]}
  var lo=Infinity,hi=-Infinity;
  B.forEach(function(b){lo=Math.min(lo,b[3]);hi=Math.max(hi,b[2])});
  T.forEach(function(x){lo=Math.min(lo,x.ent,x.sor);hi=Math.max(hi,x.ent,x.sor)});
  var pad=(hi-lo)*.08||1;
  // La courbe : au départ zéro, puis chaque trade à sa sortie.
  var parX=T.slice().sort(function(p,q){return p.x-q.x}), cn=0, cp=0, cum=[{t:t0,n:0,p:0}];
  parX.forEach(function(x){cn+=x.net;cp+=x.pts;cum.push({t:x.x,n:Math.round(cn*100)/100,p:Math.round(cp*100)/100})});
  var g=T.filter(function(x){return x.net>0}).length, nets=T.map(function(x){return x.net}), best=T.slice().sort(function(p,q){return q.net-p.net})[0], bestP=T.slice().sort(function(p,q){return q.pts-p.pts})[0];
  var so=(data.social&&data.social.pseudo)?String(data.social.pseudo):'';
  return {k:k,ph:ph,i:i,iso:iso,T:T,B:B,pas:Q.pas,tf:Q.tf,t0:t0,t1:t1,lo:lo-pad,hi:hi+pad,cum:cum,net:Math.round(cn*100)/100,pts:Math.round(cp*100)/100,
    n:T.length,g:g,taux:Math.round(g/T.length*100),best:best,bestP:bestP,pire:Math.min.apply(null,nets),dur:T.reduce(function(s,x){return s+x.sec},0)/T.length,
    sym:racine,pseudo:so,compte:[String(acc.propFirm||'').trim(),styTaille(acc.size)].filter(Boolean).join(' · ')};
}
function styImage(){
  if(STY.img)return Promise.resolve(STY.img);
  return new Promise(function(ok){var s=document.querySelector('#jd-seal image'),src=s?(s.getAttribute('href')||s.getAttribute('xlink:href')):'';
    if(!src)return ok(null);var im=new Image();im.onload=function(){STY.img=im;ok(im)};im.onerror=function(){ok(null)};im.src=src});
}

/* ── Le dessin d'un instant t (secondes, de 0 à 15) ── */
function styTxt(x,s,px,py){x.fillText(s,px,py);if(STY.journal)STY.journal.push(String(s))}
function styRR(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function styEsp(x,s,px,py,esp,centre){s=String(s);var w=0,ws=[];for(var i=0;i<s.length;i++){var m=x.measureText(s[i]).width;ws.push(m);w+=m+(i<s.length-1?esp:0)}
  var d=centre?px-w/2:px,al=x.textAlign;x.textAlign='left';for(var j=0;j<s.length;j++){x.fillText(s[j],d,py);d+=ws[j]+esp}x.textAlign=al;if(STY.journal)STY.journal.push(s);return w}
function styCl(v){return v>0?STY_V:v<0?STY_R:'#FF9F43'}
function styDessiner(x,t,M,o){
  var W=STY_W,H=STY_H,I=STY_T, ease=function(p){p=Math.max(0,Math.min(1,p));return 1-Math.pow(1-p,3)}, ap=function(a,d){return ease((t-a)/d)};
  x.save();
  x.globalAlpha=1;x.fillStyle='#000';x.fillRect(0,0,W,H);
  var vg=x.createRadialGradient(W/2,-200,40,W/2,-200,1300);vg.addColorStop(0,'rgba(255,255,255,.07)');vg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=vg;x.fillRect(0,0,W,H);
  var outro=ap(I.res,.7), fondu=1-outro;
  // La marque
  x.globalAlpha=ap(0,.6)*fondu;
  if(STY.img)x.drawImage(STY.img,80,92,96,96);
  x.textBaseline='alphabetic';x.textAlign='left';
  x.font='600 40px '+STY_F;x.fillStyle='#FFFFFF';styEsp(x,'MINOTOR',196,140,8);
  x.font='600 17px '+STY_F;x.fillStyle='#E7C25A';styEsp(x,'TRADING',198,172,10);
  x.font='500 32px '+STY_F;x.fillStyle='rgba(235,235,245,.62)';x.textAlign='right';styTxt(x,styJour(M.iso),W-80,150);x.textAlign='left';
  // Le titre
  var at=ap(.15,.7);x.globalAlpha=at*fondu;
  x.font='800 96px '+STY_F;x.fillStyle='#FFFFFF';styTxt(x,'Ma séance',80,330+(1-at)*24);
  var sous=[o.pseudo&&M.pseudo?'@'+M.pseudo:'',o.compte&&M.compte?M.compte:'',M.sym,M.n+' trade'+(M.n>1?'s':'')].filter(Boolean).join(' · ');
  x.font='500 34px '+STY_F;x.fillStyle='rgba(235,235,245,.62)';styTxt(x,sous,80,392+(1-at)*24);
  // Le temps de la séance rejouée
  var tr=t<=I.intro?M.t0:t>=I.fin?M.t1:M.t0+(t-I.intro)/(I.fin-I.intro)*(M.t1-M.t0);
  var res=ap(I.fin,.6);
  // Le graphique
  var cx=60,cy=460,cw=W-120,ch=840, gx=cx+24, gw=cw-150, gy=cy+40, gh=ch-110;
  x.globalAlpha=ap(.3,.6)*fondu*(1-res*.8);
  x.fillStyle='#111113';styRR(x,cx,cy,cw,ch,36);x.fill();x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=2;x.stroke();
  var X=function(s){return gx+(s-M.t0)/(M.t1-M.t0)*gw}, Y=function(p){return gy+(M.hi-p)/(M.hi-M.lo)*gh};
  x.font='500 24px '+STY_F;x.textAlign='left';
  for(var k=0;k<=3;k++){var py=gy+gh*k/3,pv=M.hi-(M.hi-M.lo)*k/3;x.fillStyle='#1C1C1E';x.fillRect(gx,py,gw,2);x.fillStyle='rgba(235,235,245,.38)';styTxt(x,pv.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),gx+gw+18,py+8)}
  var bw=Math.max(4,M.pas/(M.t1-M.t0)*gw*.62);
  M.B.forEach(function(b){
    if(b[0]>tr)return;
    var xc=X(b[0]+M.pas/2), up=b[4]>=b[1], c=up?STY_V:STY_R;
    x.fillStyle=c;x.fillRect(xc-1.5,Y(b[2]),3,Math.max(2,Y(b[3])-Y(b[2])));
    var y1=Y(Math.max(b[1],b[4])),y2=Y(Math.min(b[1],b[4]));x.fillRect(xc-bw/2,y1,bw,Math.max(3,y2-y1));
  });
  var tri=function(px,py,haut,c){var s=15;x.beginPath();if(haut){x.moveTo(px,py);x.lineTo(px-s,py+s*1.6);x.lineTo(px+s,py+s*1.6)}else{x.moveTo(px,py);x.lineTo(px-s,py-s*1.6);x.lineTo(px+s,py-s*1.6)}
    x.closePath();x.fillStyle=c;x.fill();x.lineWidth=2;x.strokeStyle='#000';x.stroke()};
  var dernier=null;
  M.T.forEach(function(T){
    if(T.e>tr)return;
    var xe=X(T.e),ye=Y(T.ent),achat=T.sens==='L';
    if(T.x<=tr){var xx=X(T.x),yx=Y(T.sor);x.strokeStyle=T.net>=0?STY_V:STY_R;x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(xe,ye);x.lineTo(xx,yx);x.stroke();
      tri(xx,yx,!achat,!achat?STY_A:STY_R);if(!dernier||T.x>dernier.x)dernier=T}
    tri(xe,ye,achat,achat?STY_A:STY_R);
  });
  // L'étiquette du dernier trade sorti : son résultat (en dollars si tu montres le net, sinon en points)
  if(dernier&&t<I.fin+.4){var lt=o.net?styUsd(dernier.net):styPts(dernier.pts), lx=Math.min(gx+gw-10,X(dernier.x)+22), ly=Math.max(gy+40,Math.min(gy+gh-20,Y(dernier.sor)-26));
    x.font='700 34px '+STY_F;var lw=x.measureText(lt).width;lx=Math.min(lx,gx+gw-lw-28);
    x.fillStyle=styCl(dernier.net);styRR(x,lx-14,ly-38,lw+28,52,26);x.fill();x.fillStyle='#FFFFFF';styTxt(x,lt,lx,ly)}
  // Le curseur du temps
  if(t>I.intro&&t<I.fin){var xc2=X(tr);x.fillStyle='#5A5A61';x.fillRect(xc2-1.5,gy,3,gh);
    var hm=styHM(tr);x.font='600 26px '+STY_F;var hw=x.measureText(hm).width;var hx=Math.max(gx,Math.min(gx+gw-hw-24,xc2-hw/2-12));
    x.fillStyle='#3A3A3C';styRR(x,hx,gy+gh+16,hw+24,40,20);x.fill();x.fillStyle='#FFFFFF';styTxt(x,hm,hx+12,gy+gh+45)}
  // La courbe de la séance
  var ky=1350,kh=230;
  x.globalAlpha=ap(.5,.6)*fondu*(1-res*.8);
  x.fillStyle='#111113';styRR(x,cx,ky,cw,kh,32);x.fill();x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=2;x.stroke();
  var cle=o.net?'n':'p', P=M.cum.filter(function(c){return c.t<=tr});var der=P[P.length-1]||M.cum[0];P=P.concat([{t:tr,n:der.n,p:der.p}]);
  var mn=Math.min(0,Math.min.apply(null,M.cum.map(function(c){return c[cle]}))),mx=Math.max(0,Math.max.apply(null,M.cum.map(function(c){return c[cle]})));if(mx===mn)mx=mn+1;
  var kx=gx, kw=gw, kty=ky+34, kth=kh-68, KY=function(v){return kty+(mx-v)/(mx-mn)*kth}, KX=function(s){return kx+(s-M.t0)/(M.t1-M.t0)*kw};
  x.fillStyle='#3A3A3C';x.fillRect(kx,KY(0)-1,kw,2);
  x.lineWidth=6;x.lineCap='round';x.lineJoin='round';
  for(var q=1;q<P.length;q++){
    var p0=P[q-1],p1=P[q],ax=KX(p0.t),ay=KY(p0[cle]),bx=KX(p1.t),by=KY(p1[cle]);
    // marche : le résultat ne bouge qu'à la sortie d'un trade
    var segs=[[ax,ay,bx,ay,p0[cle]],[bx,ay,bx,by,null]];
    segs.forEach(function(s){
      var v=s[4]!=null?s[4]:p1[cle];
      if(s[4]==null&&((p0[cle]>0&&p1[cle]<0)||(p0[cle]<0&&p1[cle]>0))){var z=KY(0);
        x.strokeStyle=styCl(p0[cle]);x.beginPath();x.moveTo(s[0],s[1]);x.lineTo(s[2],z);x.stroke();
        x.strokeStyle=styCl(p1[cle]);x.beginPath();x.moveTo(s[2],z);x.lineTo(s[2],s[3]);x.stroke();return}
      x.strokeStyle=v===0&&s[4]!=null?'#5A5A61':styCl(v);x.beginPath();x.moveTo(s[0],s[1]);x.lineTo(s[2],s[3]);x.stroke();
    });
  }
  var fin=P[P.length-1];x.fillStyle=fin[cle]===0?'#5A5A61':styCl(fin[cle]);x.beginPath();x.arc(KX(fin.t),KY(fin[cle]),10,0,Math.PI*2);x.fill();
  x.font='700 30px '+STY_F;x.textAlign='right';x.fillStyle=fin[cle]===0?'rgba(235,235,245,.7)':styCl(fin[cle]);
  styTxt(x,o.net?styUsd(fin.n):styPts(fin.p),gx+gw+120,ky+56);x.textAlign='left';
  // La ligne du bas : le trade en cours et l'heure
  var faits=M.T.filter(function(T){return T.x<=tr}).length;
  x.globalAlpha=ap(.5,.6)*fondu*(1-res);
  x.font='600 34px '+STY_F;x.fillStyle='rgba(235,235,245,.62)';styTxt(x,'Trade '+Math.min(M.n,Math.max(faits,M.T.filter(function(T){return T.e<=tr}).length))+' / '+M.n,80,1650);
  x.textAlign='right';styTxt(x,styHM(tr),W-80,1650);x.textAlign='left';
  // Le résultat
  if(res>0){
    x.globalAlpha=res*fondu;x.textAlign='center';
    var ry=900-(1-res)*30;
    // Un voile noir derrière le résultat : il se lit d'un coup d'œil, même sur les bougies.
    var vr=x.createRadialGradient(W/2,ry-40,40,W/2,ry-40,560);vr.addColorStop(0,'rgba(0,0,0,.82)');vr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=vr;x.fillRect(0,ry-520,W,1000);
    if(o.net){x.font='800 156px '+STY_F;x.fillStyle=styCl(M.net);styTxt(x,styUsd(M.net),W/2,ry);x.font='600 40px '+STY_F;x.fillStyle='rgba(235,235,245,.72)';styTxt(x,'Net de la séance',W/2,ry+76)}
    else{x.font='800 150px '+STY_F;x.fillStyle='#FFFFFF';styTxt(x,M.n+' trade'+(M.n>1?'s':''),W/2,ry);x.font='600 40px '+STY_F;x.fillStyle='rgba(235,235,245,.72)';styTxt(x,M.taux+' % gagnants',W/2,ry+76)}
    var bst=o.net?M.best:M.bestP, cases=[['Trades',String(M.n)],['Réussite',M.taux+' %'],['Meilleur',o.net?styUsd(bst.net):styPts(bst.pts)]];
    var cwd=(W-160)/3;
    cases.forEach(function(c,i2){var px=80+cwd*i2+cwd/2,py=1180;
      x.fillStyle='#1C1C1E';styRR(x,80+cwd*i2+10,py-80,cwd-20,150,30);x.fill();
      x.font='600 30px '+STY_F;x.fillStyle='rgba(235,235,245,.55)';styTxt(x,c[0],px,py-26);
      x.font='700 48px '+STY_F;x.fillStyle=i2===2?styCl(o.net?bst.net:bst.pts):'#FFFFFF';styTxt(x,c[1],px,py+34)});
    x.textAlign='left';
  }
  // La signature, tout du long
  x.globalAlpha=ap(0,.6)*fondu;x.textAlign='center';x.font='600 30px '+STY_F;x.fillStyle='rgba(235,235,245,.62)';styTxt(x,'minotortrading.com',W/2,1840);
  // La fin : le taureau, minotortrading.com
  if(outro>0){
    x.globalAlpha=outro;
    if(STY.img)x.drawImage(STY.img,W/2-120,700-(1-outro)*30,240,240);
    x.font='600 54px '+STY_F;x.fillStyle='#FFFFFF';x.textAlign='center';styEsp(x,'MINOTOR',W/2,1030,12,true);
    x.font='600 22px '+STY_F;x.fillStyle='#E7C25A';styEsp(x,'TRADING',W/2,1074,14,true);
    x.font='700 54px '+STY_F;x.fillStyle='#FFFFFF';styTxt(x,'minotortrading.com',W/2,1220);
    x.font='500 34px '+STY_F;x.fillStyle='rgba(235,235,245,.62)';styTxt(x,'Le cockpit des traders de prop firms',W/2,1280);
  }
  x.restore();
}

/* ── La feuille ── */
async function styOuvrir(i,k,ph){
  k=k||(typeof currentAccount!=='undefined'?currentAccount:'');ph=ph||(typeof currentPhase!=='undefined'?currentPhase:'challenge');
  STY.avant=document.activeElement;STY.k=k;STY.ph=ph;STY.i=i;STY.blob=null;styUrlLibere();
  var ov=document.getElementById('sty');
  if(!ov){ov=document.createElement('div');ov.id='sty';ov.className='sty-ov';ov.setAttribute('data-casse','non');ov.setAttribute('data-lx','non');document.body.appendChild(ov);
    ov.addEventListener('keydown',styClavier);ov.addEventListener('click',function(e){if(e.target===ov)styFermer()})}
  ov.innerHTML='<div class="sty-f" role="dialog" aria-modal="true" aria-labelledby="sty-t"><p class="sty-charge">Ta story se prépare…</p></div>';
  ov.classList.add('on');document.documentElement.classList.add('sty-actif');
  await styImage();
  var M=await styModele(k,ph,i);
  if(!document.getElementById('sty')||!ov.classList.contains('on'))return;
  if(!M){ov.innerHTML='<div class="sty-f" role="dialog" aria-modal="true" aria-labelledby="sty-t"><header class="sty-tete"><b id="sty-t">Ta story</b><button type="button" class="sty-x" onclick="styFermer()" aria-label="Fermer">'+(stySF('xmark')||'×')+'</button></header><p class="sty-vide">Cette séance n’a pas de trades : il faut son relevé'+(typeof tvxAutorise==='function'&&tvxAutorise()?' (ou la synchro Tradovate)':'')+' pour la rejouer.</p></div>';return}
  STY.M=M;
  if(!M.pseudo)STY.o.pseudo=false;
  styRendre();
  styJouer();
  setTimeout(function(){var b=ov.querySelector('.sty-go');if(b)try{b.focus({preventScroll:true})}catch(_){}},60);
}
function styInter(cle,lib,sous){
  var on=!!STY.o[cle];
  return '<button type="button" class="sty-li" role="switch" aria-checked="'+on+'" onclick="styBasculer(\''+cle+'\')"'+(STY.rec?' disabled':'')+'><span class="sty-li-t"><b>'+styE(lib)+'</b>'+(sous?'<em>'+styE(sous)+'</em>':'')+'</span><span class="sty-sw" aria-hidden="true"><i></i></span></button>';
}
function styRendre(){
  var ov=document.getElementById('sty'),M=STY.M;if(!ov||!M)return;
  var rec=!!STY.rec, fait=!!STY.blob;
  var lbl='Aperçu de ta story : '+M.n+' trade'+(M.n>1?'s':'')+', '+M.taux+' % gagnants'+(STY.o.net?', '+styUsd(M.net)+' net':'')+'.';
  ov.innerHTML='<div class="sty-f" role="dialog" aria-modal="true" aria-labelledby="sty-t">'
    +'<header class="sty-tete"><span class="sty-tu" aria-hidden="true">'+(stySF('play_circle')||'')+'</span><div><b id="sty-t">Ta story</b><em>15 secondes · format vertical · '+styE(styJour(M.iso))+'</em></div>'
      +'<button type="button" class="sty-x" onclick="styFermer()" aria-label="Fermer">'+(stySF('xmark')||'×')+'</button></header>'
    +'<div class="sty-corps">'
      +'<div class="sty-ap"><canvas class="sty-cv" width="'+STY_W+'" height="'+STY_H+'" role="img" aria-label="'+styE(lbl)+'"></canvas>'
        +(rec?'<span class="sty-enr" role="status"><i aria-hidden="true"></i><b class="sty-enr-t">Fabrication · 15 s</b></span>':'')+'</div>'
      +'<div class="sty-reg">'
        +'<div class="sty-gr">'+styInter('net','Montrer le net','À la fin, ton net de la séance ; sinon tes trades et ta réussite, sans aucun montant')
          +styInter('compte','Montrer le compte',M.compte||'La prop firm et la taille')
          +(M.pseudo?styInter('pseudo','Montrer ton pseudo','@'+M.pseudo):'')+'</div>'
        +'<p class="sty-note">'+(fait?'Ta story est prête : '+(STY.ext==='mp4'?'une vidéo MP4':'une vidéo WebM')+' de 15 secondes.':rec?'Garde cet onglet au premier plan pendant les 15 secondes.':'La vidéo se fabrique ici, dans ton navigateur, en 15 secondes.')+'</p>'
        +'<div class="sty-act">'
          +(fait?'<button type="button" class="sty-b or sty-dl" onclick="styTelecharger()">'+(stySF('arrow_down_to_line')||'')+'<span>Télécharger</span></button>'
              +(styPartageable()?'<button type="button" class="sty-b sty-pt" onclick="styPartager()">'+(stySF('square_arrow_up')||'')+'<span>Partager</span></button>':'')
              +'<button type="button" class="sty-b sty-go" onclick="styFabriquer()">'+(stySF('arrow_counterclockwise')||'')+'<span>Refaire</span></button>'
            :'<button type="button" class="sty-b or sty-go" onclick="styFabriquer()"'+(rec?' disabled':'')+'>'+(stySF('sparkles')||'')+'<span>'+(rec?'Fabrication…':'Fabriquer la vidéo')+'</span></button>')
        +'</div>'
      +'</div>'
    +'</div></div>';
}
function styBasculer(cle){if(STY.rec)return;STY.o[cle]=!STY.o[cle];STY.blob=null;styUrlLibere();styRendre();styJouer();var b=document.querySelector('#sty .sty-li[onclick*="\''+cle+'\'"]');if(b)try{b.focus({preventScroll:true})}catch(_){}}
// L'aperçu : la story en boucle (sans mouvement : son image du résultat).
function styJouer(){
  cancelAnimationFrame(STY.raf);
  var cv=document.querySelector('#sty .sty-cv');if(!cv||!STY.M)return;
  var x=cv.getContext('2d');
  if(styCalme()&&!STY.rec){styDessiner(x,12.2,STY.M,STY.o);return}
  STY.deb=performance.now();
  var tic=function(){var c=document.querySelector('#sty .sty-cv');if(!c||STY.rec)return;var t=((performance.now()-STY.deb)/1000)%(STY_D+1);styDessiner(c.getContext('2d'),Math.min(STY_D,t),STY.M,STY.o);STY.raf=requestAnimationFrame(tic)};
  tic();
}
function styType(){
  var L=['video/mp4;codecs=avc1.42E01E','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
  for(var k=0;k<L.length;k++)try{if(window.MediaRecorder&&MediaRecorder.isTypeSupported(L[k]))return L[k]}catch(_){}
  return '';
}
/* « Fabriquer la vidéo » : la story se joue une fois sur l'aperçu, enregistrée telle quelle. */
async function styFabriquer(){
  if(STY.rec||!STY.M)return;
  var cv0=document.querySelector('#sty .sty-cv');
  if(!cv0||!cv0.captureStream||!window.MediaRecorder){jdAlerte({titre:'Vidéo impossible ici',texte:'Ce navigateur ne sait pas fabriquer une vidéo. Essaie avec Chrome, Edge ou Safari à jour.',type:'err'});return}
  var type=styType();
  STY.rec={type:type};STY.blob=null;styUrlLibere();cancelAnimationFrame(STY.raf);
  styRendre();
  var cv=document.querySelector('#sty .sty-cv'), x=cv.getContext('2d');
  styDessiner(x,0,STY.M,STY.o);
  var flux=cv.captureStream(STY_FPS), mr;
  try{mr=new MediaRecorder(flux,type?{mimeType:type,videoBitsPerSecond:6000000}:{videoBitsPerSecond:6000000})}catch(e){try{mr=new MediaRecorder(flux)}catch(e2){mr=null}}
  if(!mr){STY.rec=null;styRendre();styJouer();jdAlerte({titre:'Vidéo impossible ici',texte:'Ce navigateur ne sait pas fabriquer une vidéo.',type:'err'});return}
  var morceaux=[];mr.ondataavailable=function(e){if(e.data&&e.data.size)morceaux.push(e.data)};
  var fini=new Promise(function(ok){mr.onstop=function(){ok()}});
  var deb=performance.now();mr.start(500);
  var R=STY.rec;R.mr=mr;
  await new Promise(function(ok){
    var pas=function(){
      if(STY.rec!==R)return ok();
      var t=(performance.now()-deb)/1000, c=document.querySelector('#sty .sty-cv');
      if(c)styDessiner(c.getContext('2d'),Math.min(STY_D,t),STY.M,STY.o);
      var e=document.querySelector('#sty .sty-enr-t');if(e)e.textContent='Fabrication · '+Math.max(0,Math.ceil(STY_D-t))+' s';
      if(t>=STY_D+.2)return ok();
      R.tm=setTimeout(pas,1000/STY_FPS);
    };pas();
  });
  if(STY.rec!==R){try{mr.stop()}catch(_){}try{flux.getTracks().forEach(function(tk){tk.stop()})}catch(_){}return}
  try{mr.stop()}catch(_){}
  await Promise.race([fini,new Promise(function(ok){setTimeout(ok,3000)})]);
  try{flux.getTracks().forEach(function(tk){tk.stop()})}catch(_){}
  var base=(mr.mimeType||type||'video/webm').split(';')[0];
  STY.blob=new Blob(morceaux,{type:base});STY.ext=/mp4/.test(base)?'mp4':'webm';STY.rec=null;
  styRendre();styJouer();
  var d=document.querySelector('#sty .sty-dl');if(d)try{d.focus({preventScroll:true})}catch(_){}
  if(typeof jdAlerte==='function'&&!STY.blob.size)jdAlerte({titre:'La vidéo est vide',texte:'Le navigateur n’a rien enregistré. Réessaie, l’onglet au premier plan.',type:'err'});
}
function styNomFichier(){var M=STY.M;return 'Minotor-seance-'+(M?M.iso:'')+'.'+(STY.ext||'webm')}
function styUrlLibere(){if(STY.url){try{URL.revokeObjectURL(STY.url)}catch(_){}STY.url=''}}
function styTelecharger(){
  if(!STY.blob)return;styUrlLibere();STY.url=URL.createObjectURL(STY.blob);
  var a=document.createElement('a');a.href=STY.url;a.download=styNomFichier();document.body.appendChild(a);a.click();a.remove();
}
function styPartageable(){try{return !!(navigator.canShare&&STY.blob&&navigator.canShare({files:[new File([STY.blob],styNomFichier(),{type:STY.blob.type})]}))}catch(_){return false}}
async function styPartager(){
  if(!STY.blob)return;
  try{await navigator.share({files:[new File([STY.blob],styNomFichier(),{type:STY.blob.type})],title:'Ma séance',text:'Ma séance, rejouée par Minotor · minotortrading.com'})}catch(_){}
}
function styFermer(){
  var ov=document.getElementById('sty');if(!ov)return;
  if(STY.rec){var R=STY.rec;STY.rec=null;clearTimeout(R.tm);try{R.mr&&R.mr.stop()}catch(_){}}
  cancelAnimationFrame(STY.raf);ov.classList.remove('on');ov.innerHTML='';document.documentElement.classList.remove('sty-actif');
  var a=STY.avant;STY.avant=null;if(a&&a.isConnected)try{a.focus({preventScroll:true})}catch(_){}
}
function styClavier(e){
  var ov=document.getElementById('sty');if(!ov||!ov.classList.contains('on'))return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();styFermer();return}
  if(e.key==='Tab'){var L=[].slice.call(ov.querySelectorAll('button:not([disabled])')).filter(function(b){return b.offsetParent!==null});if(!L.length)return;
    var i=L.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();L[L.length-1].focus()}else if(!e.shiftKey&&(i<0||i===L.length-1)){e.preventDefault();L[0].focus()}}
}
// L'entrée : au pied du débrief d'une séance.
(function(){
  var o=window.dbfHTML;
  if(typeof o==='function')window.dbfHTML=function(B){
    var h=o.apply(this,arguments);
    try{if(B&&B.s&&B.s.n>0)h=h.replace('</footer>','<button type="button" class="dbf-r sty-ouv" data-i="'+B.i+'" onclick="styOuvrir(+this.dataset.i)" aria-label="Ta story : ta séance en vidéo de 15 secondes">'+(stySF('play_circle')||'')+'Ta story</button></footer>')}catch(_){}
    return h;
  };
})();
