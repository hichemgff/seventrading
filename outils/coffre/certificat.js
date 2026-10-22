/* ─── Les certificats : payout et challenge validé ───
   Inspirés des certificats que les prop firms envoient, au dessin de Minotor : le labyrinthe crétois, entier et
   centré, la lentille de verre en son cœur, le montant sous le verre (choix de l'utilisateur, 22 octobre 2026) ;
   le certificat est DESSINÉ en image (canvas 1080 × 1350, le format d'un post),
   l'aperçu est donc exactement ce qu'on télécharge ou partage. Version story
   (1080 × 1920) : le même certificat posé sur un fond. Trois sorties :
   Télécharger (PNG), Partager (feuille de partage du téléphone, avec le
   fichier), Publier dans la communauté (le compositeur du Fil, image jointe).
   vcOuvrir('pay', id du payout) · vcOuvrir('chal', clé du compte validé). */

var VC={type:'pay',id:'',format:'post',nom:null,url:'',blob:null};
var VC_W=1080, VC_H=1350;

function vcNomTrader(){
  var P=typeof profilDonnees==='function'?profilDonnees():{};
  return P.pseudo||[P.prenom,P.nom].filter(Boolean).join(' ')||'Trader';
}
function vcSerie(s){var h=2166136261;s=String(s||'');for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36).toUpperCase().slice(0,5).padStart(5,'0')}
function vcMontant(v){v=Number(v)||0;var c=Math.round(v*100)%100!==0;return '$'+v.toLocaleString('en-US',{minimumFractionDigits:c?2:0,maximumFractionDigits:2})}
function vcJour(iso){return typeof vtJourLong==='function'?vtJourLong(iso):String(iso||'')}
function vcTxt(f){return typeof a2FirmeTxt==='function'?a2FirmeTxt(f):String(f||'')}

/* Ce que dit chaque certificat. */
function vcDonnees(type,id){
  var data=getUserData()||{};
  if(type==='pay'){
    var D=a2Donnees(data), p=D.pays.find(function(x){return x.id===id});
    if(!p)return null;
    var row=((data.accounting||{}).payouts||[]).find(function(r){return r.id===id})||{};
    var brut=Number(row.brut)||0;
    var memes=D.pays.filter(function(x){return vcTxt(x.f)===vcTxt(p.f)});
    var rang=memes.indexOf(p)+1, cumul=memes.slice(0,rang).reduce(function(s,x){return s+x.v},0);
    // Le record : le plus gros payout, comme dans la vitrine (le seul certificat en or).
    var gros=D.pays.reduce(function(b,x){return !b||x.v>b.v?x:b},null), rec=p===gros;
    return {type:'pay',id:id,record:rec,titre:'PAYOUT',sous:'CERTIFICAT',label:rec?'Ton plus gros payout':'Montant du payout',montant:p.v,firme:p.f,compte:p.c||'—',date:p.date,
      lignes:[['Prop firm',vcTxt(p.f)||'—'],['Compte',p.c||'—'],['Date',vcJour(p.date)],
        ['Payout',rang===1?'1ᵉʳ chez '+vcTxt(p.f):rang+'ᵉ chez '+vcTxt(p.f)],
        brut>p.v?['Profit split',Math.round(p.v/brut*100)+' %']:['Au total',(D.pays.indexOf(p)+1)+(D.pays.indexOf(p)?'ᵉ':'ᵉʳ')+' payout'],
        ['Cumul chez elle',vcMontant(cumul)]],
      serie:'MT-'+String(p.date).slice(0,4)+'-P'+vcSerie(id),
      partage:(rec?'Record de payout chez ':'Nouveau payout chez ')+vcTxt(p.f)+' : '+vcMontant(p.v)+' encaissés. #payout'};
  }
  var A=data.accounts||{}, a=A[id];
  // un compte démo validé n'a pas de certificat : c'est un entraînement, rien ne le montre ni ne le partage
  if(!a||(typeof estDemo==='function'&&estDemo(a)))return null;
  var pd=a.challenge||{}, days=Array.isArray(pd.days)?pd.days:[];
  var pl=days.reduce(function(s,d){return s+(parseFloat(d.pl)||0)},0);
  var nSe=days.filter(function(d){return String(d.date||'').trim()||(parseFloat(d.pl)||0)}).length;
  var cible=typeof objectifGlobal==='function'?objectifGlobal(pd,'challenge'):Number(pd.target)||0;
  var nom=typeof nomCompte==='function'?nomCompte(a):id, date=String(a.passedAt||'').slice(0,10);
  return {type:'chal',id:id,titre:'CHALLENGE',sous:'VALIDÉ',label:'Gain du challenge',montant:pl,firme:a.propFirm||'',compte:nom,date:date,
    lignes:[['Prop firm',vcTxt(a.propFirm)||'—'],['Compte',nom],['Validé le',date?vcJour(date):'—'],
      ['Taille',a.size?vcMontant(a.size):'—'],['Objectif',cible?vcMontant(cible):'—'],['Séances',nSe?String(nSe):'—']],
    serie:'MT-'+(date||'0000').slice(0,4)+'-C'+vcSerie(id),
    partage:'Challenge '+nom+' validé'+(nSe?' en '+nSe+' séance'+(nSe>1?'s':''):'')+' ! #challenge'};
}
/* Les challenges validés, du plus récent — les comptes réels seulement : un compte démo validé (estDemo) n'a ni certificat,
   ni place dans la vitrine du coffre, ni partage dans la Communauté (qui lit cette liste). */
function vcChallenges(data){
  var A=(data||getUserData()||{}).accounts||{};
  return Object.keys(A).filter(function(k){return A[k]&&A[k].state==='passed'&&!(typeof estDemo==='function'&&estDemo(A[k]))}).map(function(k){
    var a=A[k], pd=a.challenge||{}, days=Array.isArray(pd.days)?pd.days:[];
    return {id:k,a:a,nom:typeof nomCompte==='function'?nomCompte(a):k,f:a.propFirm||'',date:String(a.passedAt||'').slice(0,10),
      pl:days.reduce(function(s,d){return s+(parseFloat(d.pl)||0)},0),taille:Number(a.size)||0,
      nSe:days.filter(function(d){return String(d.date||'').trim()||(parseFloat(d.pl)||0)}).length};
  }).sort(function(x,y){return x.date<y.date?1:x.date>y.date?-1:0});
}

/* ─── Le dessin ─── */
function vcImage(src){return new Promise(function(ok){if(!src)return ok(null);var i=new Image();i.onload=function(){ok(i)};i.onerror=function(){ok(null)};i.src=src})}
var VC_POL=null;
function vcPolices(){return VC_POL||(VC_POL=vcPolicesCharger())}
async function vcPolicesCharger(){
  if(!document.fonts||!document.fonts.load)return;
  var l=['400 60px Michroma','600 60px Inter','700 60px Geist','600 20px Geist','italic 500 40px "Cormorant Garamond"'];
  try{await Promise.race([Promise.all(l.map(function(f){return document.fonts.load(f)})),new Promise(function(r){setTimeout(r,1500)})])}catch(e){}
}
function vcRR(x,c,y,w,h,r){x.beginPath();x.moveTo(c+r,y);x.arcTo(c+w,y,c+w,y+h,r);x.arcTo(c+w,y+h,c,y+h,r);x.arcTo(c,y+h,c,y,r);x.arcTo(c,y,c+w,y,r);x.closePath()}
var VC_MARQUE='-apple-system, BlinkMacSystemFont, "SF Pro Display", Inter, system-ui, sans-serif';
function vcBlanc(x,x0,y0,x1,y1){var g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'#FFFFFF');g.addColorStop(.55,'#F4F1EA');g.addColorStop(1,'#CFC9BC');return g}
function vcOr(x,x0,y0,x1,y1){var g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'#FFF3C4');g.addColorStop(.42,'#E7C25A');g.addColorStop(.75,'#C9A23C');g.addColorStop(1,'#8F6A17');return g}
/* Un texte espacé lettre à lettre (letterSpacing n'existe pas partout). */
function vcEspace(x,t,px,y,esp,align){
  t=String(t);var w=0,ws=[];for(var i=0;i<t.length;i++){var m=x.measureText(t[i]).width;ws.push(m);w+=m+(i<t.length-1?esp:0)}
  var d=align==='right'?px-w:align==='center'?px-w/2:px;
  var sa=x.textAlign;x.textAlign='left';
  for(var j=0;j<t.length;j++){x.fillText(t[j],d,y);d+=ws[j]+esp}
  x.textAlign=sa;return w;
}
function vcAjuste(x,police,taille,texte,max,min){var t=taille;do{x.font=police.replace('§',t);if(x.measureText(texte).width<=max)break;t-=2}while(t>(min||10));return t}

/* Les deux tons du certificat (choix de l'utilisateur) : le vert de la carte certificat pour les payouts et les
   challenges validés — fond noir, lueur verte dans le coin, contenu blanc, montant en vert plein, jamais de dégradé
   sur le vert —, et l'or pour le seul record (le plus gros payout). La marque garde son or. */
function vcTon(C){
  if(C.record)return {or:true,fond:'#0a0908',l1:['rgba(231,194,90,.26)','rgba(231,194,90,.07)','rgba(231,194,90,0)'],l2:['rgba(212,175,55,.12)','rgba(212,175,55,0)'],
    tuile:'rgba(243,220,138,.4)',lettre:'#F3DC8A',sous:function(x,a,b,c,d){return vcOr(x,a,b,c,d)},
    mur:function(x,a,b,c,d){return vcOr(x,a,b,c,d)},lueurMur:'rgba(231,194,90,.85)',verre:['#2c2513','#0a0805','#110e08'],bord:'rgba(231,194,90,.17)',
    montant:function(x,a,b,c,d){return vcOr(x,a,b,c,d)},lueurM:'rgba(231,194,90,.35)',info0:'#F3DC8A',signe:function(x,a,b,c,d){return vcOr(x,a,b,c,d)},
    story:'rgba(231,194,90,.22)',lien:'rgba(243,220,138,.85)'};
  return {or:false,fond:'#070908',l1:['rgba(48,209,88,.2)','rgba(48,209,88,.05)','rgba(48,209,88,0)'],l2:['rgba(48,209,88,.07)','rgba(48,209,88,0)'],
    tuile:'rgba(48,209,88,.45)',lettre:'#F2F2F4',sous:function(){return '#30D158'},
    mur:function(){return '#30D158'},lueurMur:'rgba(48,209,88,.85)',verre:['#10271a','#030806','#06100a'],bord:'rgba(48,209,88,.15)',
    montant:function(){return '#30D158'},lueurM:'',info0:'#FFFFFF',signe:function(x,a,b,c,d){return vcBlanc(x,a,b,c,d)},
    story:'rgba(48,209,88,.16)',lien:'rgba(237,237,240,.8)'};
}
/* Le taureau en blanc (dans la lentille verte, le contenu est blanc) : ses détails gardés, l'or ramené à l'argent. */
function vcTaureauBlanc(img,t){
  var c=document.createElement('canvas');c.width=c.height=t;var x=c.getContext('2d');x.drawImage(img,0,0,t,t);
  try{var d=x.getImageData(0,0,t,t),p=d.data;
    for(var i=0;i<p.length;i+=4){var l=.299*p[i]+.587*p[i+1]+.114*p[i+2], v=Math.min(255,60+l*1.05);p[i]=v;p[i+1]=v;p[i+2]=Math.min(255,v+4)}
    x.putImageData(d,0,0)}catch(e){x.globalCompositeOperation='source-in';x.fillStyle='#F2F2F4';x.fillRect(0,0,t,t)}
  return c;
}
/* Le labyrinthe crétois à sept circuits, celui des pièces de Cnossos (choix de l'utilisateur, 22 octobre 2026 : un
   labyrinthe à la place des lignes, entier et centré) : construit par la méthode de la graine — une croix, quatre
   équerres, quatre points — en coordonnées de grille (y vers le haut) ; un seul chemin mène de l'entrée, en bas, au
   centre. Il est dessiné rond : chaque « carré » autour du centre devient un cercle, le bas descend d'un cran pour que
   le tour reste rond, et r0 ouvre un cœur où se pose la lentille. */
var VC_LAB=[[[0,-2],[0,2]],[[-2,0],[2,0]],[[-2,1],[-1,1],[-1,2]],[[2,1],[1,1],[1,2]],[[-2,-1],[-1,-1],[-1,-2]],[[2,-1],[1,-1],[1,-2]],
  [[0,2],[0,3],[1,3],[1,2]],[[-1,2],[-1,4],[2,4],[2,2]],[[-2,2],[-2,5],[3,5],[3,1],[2,1]],[[-2,1],[-3,1],[-3,6],[4,6],[4,0],[2,0]],
  [[-2,0],[-4,0],[-4,7],[5,7],[5,-1],[2,-1]],[[-2,-1],[-5,-1],[-5,8],[6,8],[6,-2],[2,-2]],
  [[-2,-2],[-6,-2],[-6,9],[7,9],[7,-3],[1,-3],[1,-2]],[[-1,-2],[-1,-3],[-7,-3],[-7,10],[8,10],[8,-4],[0,-4],[0,-2]]];
function vcLabPoint(px,py,r0){
  var dx=px-.5,dy=py-2.5;
  if(dy<-4.5){var d=dx<=-1.5?2:dx>=-.5?1:2-(dx+1.5),t=Math.min(1,-(dy+4.5));dy-=d*t*t*(3-2*t)}
  var ci=Math.max(Math.abs(dx),Math.abs(dy)),eu=Math.hypot(dx,dy);
  return eu<1e-9?[0,0]:[dx*(ci+r0)/eu,dy*(ci+r0)/eu];
}
/* Le labyrinthe entier, centré en (cx, cy), g pixels par unité : lumineux près du verre (de rayon Rv), pâle au bord
   mais toujours là ; il s'efface doucement derrière les textes (creux : [x, y, rayon, force, aplatissement]). */
function vcLabyrinthe(x,P,cx,cy,g,r0,Rv,creux){
  var W=VC_W,H=VC_H,Re=(7.5+r0)*g,t=document.createElement('canvas');t.width=W;t.height=H;var y=t.getContext('2d');
  y.beginPath();
  VC_LAB.forEach(function(L){
    for(var i=1;i<L.length;i++){var a=L[i-1],b=L[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.08));
      for(var m=i>1?1:0;m<=n;m++){var q=vcLabPoint(a[0]+(b[0]-a[0])*m/n,a[1]+(b[1]-a[1])*m/n,r0);
        y[i===1&&m===0?'moveTo':'lineTo'](cx+q[0]*g,cy-q[1]*g)}}
  });
  y.lineCap='round';y.lineJoin='round';y.lineWidth=2.2;y.strokeStyle=P.mur(y,cx-Re,cy-Re,cx+Re,cy+Re);y.stroke();
  var k=y.createRadialGradient(cx,cy,Rv,cx,cy,Re+g*.6);
  [[0,.72],[.16,.44],[.5,.24],[1,.16]].forEach(function(s){k.addColorStop(s[0],'rgba(0,0,0,'+s[1]+')')});
  y.globalCompositeOperation='destination-in';y.fillStyle=k;y.fillRect(0,0,W,H);
  y.globalCompositeOperation='destination-out';
  (creux||[]).forEach(function(c){var r=y.createRadialGradient(c[0],c[1],0,c[0],c[1],c[2]);r.addColorStop(0,'rgba(0,0,0,'+c[3]+')');r.addColorStop(1,'rgba(0,0,0,0)');
    y.save();y.translate(c[0],c[1]);y.scale(1,c[4]);y.translate(-c[0],-c[1]);y.fillStyle=r;y.fillRect(c[0]-c[2],c[1]-c[2],c[2]*2,c[2]*2);y.restore()});
  // posé avec sa lueur : une ombre colorée (elle marche partout, Safari compris)
  x.save();x.shadowColor=P.lueurMur;x.shadowBlur=Math.round(g*.32);x.drawImage(t,0,0);x.restore();
}
/* La lentille de verre (celle du préchargeur), au cœur du labyrinthe : son ombre, le verre sombre, la lumière des murs
   prise au bord, ce qu'elle garde (dedans), l'épaisseur du verre, un reflet en haut, les filets clairs du bord. */
function vcVerre(x,P,cx,cy,R,dedans){
  var T=Math.PI*2,g;
  x.save();x.shadowColor='rgba(0,0,0,.78)';x.shadowBlur=R*.26;x.shadowOffsetY=R*.09;x.beginPath();x.arc(cx,cy,R,0,T);x.fillStyle=P.verre[2];x.fill();x.restore();
  x.save();x.beginPath();x.arc(cx,cy,R,0,T);x.clip();
  g=x.createRadialGradient(cx,cy-R*.36,R*.04,cx,cy,R);g.addColorStop(0,P.verre[0]);g.addColorStop(1,P.verre[1]);x.fillStyle=g;x.fillRect(cx-R,cy-R,R*2,R*2);
  g=x.createRadialGradient(cx,cy,R*.6,cx,cy,R);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,P.bord);x.fillStyle=g;x.fillRect(cx-R,cy-R,R*2,R*2);
  dedans(x);
  g=x.createRadialGradient(cx,cy-R*.12,R*.6,cx,cy,R*1.02);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.82,'rgba(0,0,0,.16)');g.addColorStop(1,'rgba(0,0,0,.55)');
  x.fillStyle=g;x.fillRect(cx-R,cy-R,R*2,R*2);
  g=x.createLinearGradient(0,cy+R*.42,0,cy+R);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.34)');x.fillStyle=g;x.fillRect(cx-R,cy,R*2,R);
  x.beginPath();x.ellipse(cx,cy-R*.76,R*.54,R*.16,0,0,T);
  g=x.createLinearGradient(0,cy-R*.92,0,cy-R*.6);g.addColorStop(0,'rgba(255,255,255,.27)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fill();
  x.restore();
  x.beginPath();x.arc(cx,cy,R-.8,0,T);g=x.createLinearGradient(cx,cy-R,cx,cy+R);g.addColorStop(0,'rgba(255,255,255,.72)');g.addColorStop(.5,'rgba(255,255,255,.14)');g.addColorStop(1,'rgba(255,255,255,.4)');
  x.strokeStyle=g;x.lineWidth=1.7;x.stroke();
  x.beginPath();x.arc(cx,cy,R*.958,Math.PI*1.12,Math.PI*1.88);x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=1.2;x.stroke();
}
/* La pastille du record : une étoile et « RECORD », en or. */
function vcRecord(x,cx,py){
  x.font='700 19px Geist, sans-serif';
  var rt='RECORD', rw=0;for(var q=0;q<rt.length;q++)rw+=x.measureText(rt[q]).width+(q<rt.length-1?5:0);
  var pw=rw+74, ph=44, px=cx-pw/2;
  vcRR(x,px,py,pw,ph,ph/2);x.fillStyle='rgba(231,194,90,.14)';x.fill();x.lineWidth=1.5;x.strokeStyle='rgba(243,220,138,.7)';x.stroke();
  var sx=px+28, sy=py+ph/2;x.beginPath();
  for(var e=0;e<10;e++){var ra=e%2?5.2:12, aa=-Math.PI/2+e*Math.PI/5;x[e?'lineTo':'moveTo'](sx+Math.cos(aa)*ra,sy+Math.sin(aa)*ra)}
  x.closePath();x.fillStyle=vcOr(x,sx-12,sy-12,sx+12,sy+12);x.fill();
  x.fillStyle=vcOr(x,px,py,px+pw,py+ph);vcEspace(x,rt,sx+20,py+ph/2+7,5);
}
/* Le certificat (choix de l'utilisateur, 22 octobre 2026, la proposition F de la planche « Les certificats ») : tout
   centré ; le labyrinthe entier derrière, la lentille de verre en son cœur, le montant sous le verre. Plus de rayons,
   de cadre, d'équerres, de crochets, de filets ni de médaille. */
async function vcDessiner(C){
  await vcPolices();
  var P=vcTon(C);
  var seal=document.querySelector('#jd-seal image');
  var bull=await vcImage(seal?seal.getAttribute('href'):'');
  var logo=await vcImage(typeof jdFirmeLogo==='function'?jdFirmeLogo(C.firme):'');
  var cv=document.createElement('canvas');cv.width=VC_W;cv.height=VC_H;
  var x=cv.getContext('2d'), W=VC_W, H=VC_H, M=92;
  x.textBaseline='alphabetic';
  // Le fond : noir, la lueur du coin (verte, ou d'or pour le record)
  x.fillStyle=P.fond;x.fillRect(0,0,W,H);
  var g=x.createRadialGradient(W*.86,H*.14,10,W*.86,H*.14,W*.9);g.addColorStop(0,P.l1[0]);g.addColorStop(.45,P.l1[1]);g.addColorStop(1,P.l1[2]);
  x.fillStyle=g;x.fillRect(0,0,W,H);
  g=x.createRadialGradient(W*.1,H*.98,10,W*.1,H*.98,W*.7);g.addColorStop(0,P.l2[0]);g.addColorStop(1,P.l2[1]);
  x.fillStyle=g;x.fillRect(0,0,W,H);
  // Le labyrinthe, entier, centré sur la lentille ; il s'efface un peu derrière le titre, le nom et les informations
  var cy=792, R=215;
  vcLabyrinthe(x,P,W/2,cy,36.07,5.81,R,[[W/2,300,470,.55,.3],[W/2,500,300,.5,.3],[W/2,1130,520,.55,.28]]);

  // L'en-tête : la marque à gauche (MINOTOR blanc, TRADING or : la marque), la firme à droite
  if(bull)x.drawImage(bull,M,92,78,78);
  x.font='600 33px '+VC_MARQUE;x.fillStyle=vcBlanc(x,M+96,100,M+96,140);vcEspace(x,'MINOTOR',M+98,132,7);
  x.font='600 14px Geist, system-ui, sans-serif';x.fillStyle='rgba(243,220,138,.8)';vcEspace(x,'TRADING',M+100,160,9.5);
  var T=96, lx=W-M-T;
  x.save();vcRR(x,lx,86,T,T,24);x.fillStyle='#121110';x.fill();x.lineWidth=1.5;x.strokeStyle=P.tuile;x.stroke();x.clip();
  if(logo){var s=T*.68;x.drawImage(logo,lx+(T-s)/2,86+(T-s)/2,s,s)}
  else{x.font='700 40px Geist, sans-serif';x.fillStyle=P.lettre;x.textAlign='center';x.fillText(vcTxt(C.firme).charAt(0)||'?',lx+T/2,86+T/2+14);x.textAlign='left'}
  x.restore();
  x.font='600 15px Geist, sans-serif';x.fillStyle='rgba(237,237,237,.6)';vcEspace(x,(vcTxt(C.firme)||'').toUpperCase().slice(0,26),W-M,212,2.5,'right');

  // Le titre, centré : un mot en grand, l'autre dessous (vert plein, ou or pour le record)
  var t1=vcAjuste(x,'400 §px Michroma, Cinzel, sans-serif',116,C.titre,W-2*M,60);
  x.font='400 '+t1+'px Michroma, Cinzel, sans-serif';x.fillStyle='#FFFFFF';x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=24;
  x.textAlign='center';x.fillText(C.titre,W/2,332);x.shadowBlur=0;
  x.font='400 48px Michroma, Cinzel, sans-serif';var w2=x.measureText(C.sous).width;
  x.fillStyle=P.sous(x,W/2-w2/2,366,W/2+w2/2,414);x.fillText(C.sous,W/2,406);

  // Décerné à
  x.font='600 16px Geist, sans-serif';x.fillStyle='rgba(237,237,237,.5)';vcEspace(x,'DÉCERNÉ À',W/2,470,4,'center');
  var nom=String(C.nomAffiche||vcNomTrader());
  var tn=vcAjuste(x,'700 §px Geist, sans-serif',52,nom,W-2*M-80,30);
  x.font='700 '+tn+'px Geist, sans-serif';x.fillStyle='#FFFFFF';x.fillText(nom,W/2,526);

  // La lentille : le taureau, le montant sous le verre (vert plein, ou or) et, pour le record, sa pastille
  var d=C.record?-14:0;
  vcVerre(x,P,W/2,cy,R,function(y){
    if(bull){var s=108, by=cy-92+d;
      if(P.or){y.save();y.shadowColor='rgba(231,194,90,.55)';y.shadowBlur=s*.18;y.drawImage(bull,W/2-s/2,by-s/2,s,s);y.restore()}
      else y.drawImage(vcTaureauBlanc(bull,s*2),W/2-s/2,by-s/2,s,s)}
    y.font='600 15px Geist, sans-serif';y.fillStyle='rgba(237,237,237,.52)';vcEspace(y,C.label.toUpperCase(),W/2,cy-4+d,3.5,'center');
    var mt=vcMontant(C.montant), tm=vcAjuste(y,'800 §px Geist, sans-serif',100,mt,R*1.66,40);
    y.font='800 '+tm+'px Geist, sans-serif';y.fillStyle=P.montant(y,W/2-170,cy+4+d,W/2+170,cy+84+d);y.textAlign='center';
    if(P.lueurM){y.shadowColor=P.lueurM;y.shadowBlur=30}
    y.fillText(mt,W/2,cy+84+d);y.shadowBlur=0;
    if(C.record)vcRecord(y,W/2,cy+118+d);
  });

  // Les informations, centrées, sur deux rangées de trois
  var cw=(W-2*M)/3;
  C.lignes.forEach(function(li,i){
    var cx=M+(i%3)*cw+cw/2, yy=i<3?1064:1148;
    x.font='600 13.5px Geist, sans-serif';x.fillStyle='rgba(237,237,237,.45)';vcEspace(x,li[0].toUpperCase(),cx,yy,3,'center');
    var tv=vcAjuste(x,'600 §px Geist, sans-serif',29,li[1],cw-24,16);
    x.font='600 '+tv+'px Geist, sans-serif';x.fillStyle=i===0?P.info0:'#FFFFFF';x.textAlign='center';x.fillText(li[1],cx,yy+40);
  });
  x.textAlign='left';

  // La signature et le numéro
  x.font='600 13px Geist, sans-serif';x.fillStyle='rgba(237,237,237,.45)';vcEspace(x,'VÉRIFIÉ PAR',M,1240,3);
  x.font='italic 500 44px "Cormorant Garamond", Georgia, serif';x.fillStyle=P.signe(x,M,1254,M+300,1294);x.fillText('Minotor Trading',M,1282);
  x.font='600 13px Geist, sans-serif';x.fillStyle='rgba(237,237,237,.45)';vcEspace(x,'N° DE CERTIFICAT',W-M,1240,3,'right');
  x.font='500 22px "Geist Mono", Geist, monospace';x.fillStyle='rgba(255,255,255,.88)';x.textAlign='right';x.fillText(C.serie,W-M,1276);x.textAlign='left';
  return cv;
}
/* La story : le certificat posé sur un fond, la marque en haut, une invitation en bas. */
async function vcStory(cert,C){
  var P=vcTon(C||{});
  var W=1080,H=1920, cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
  x.fillStyle=P.or?'#070605':'#050706';x.fillRect(0,0,W,H);
  var g=x.createRadialGradient(W/2,H*.45,20,W/2,H*.45,W);g.addColorStop(0,P.story);g.addColorStop(1,P.story.replace(/[\d.]+\)$/,'0)'));x.fillStyle=g;x.fillRect(0,0,W,H);
  var s=.9, w=VC_W*s, h=VC_H*s, X=(W-w)/2, Y=(H-h)/2+20;
  x.save();x.shadowColor='rgba(0,0,0,.8)';x.shadowBlur=80;x.shadowOffsetY=30;vcRR(x,X,Y,w,h,28);x.fillStyle='#000';x.fill();x.restore();
  x.save();vcRR(x,X,Y,w,h,28);x.clip();x.drawImage(cert,X,Y,w,h);x.restore();
  x.textAlign='center';
  // La marque : MINOTOR en blanc, TRADING en or, centrés ensemble
  x.font='600 36px '+VC_MARQUE;
  var vcL=function(t,e){var w=0;for(var i=0;i<t.length;i++)w+=x.measureText(t[i]).width+(i<t.length-1?e:0);return w};
  var e1=8, gap=x.measureText(' ').width+2*e1, d0=W/2-(vcL('MINOTOR',e1)+gap+vcL('TRADING',e1))/2;
  x.fillStyle=vcBlanc(x,0,200,0,240);var w1=vcEspace(x,'MINOTOR',d0,232,e1);
  x.fillStyle=vcOr(x,300,200,780,260);vcEspace(x,'TRADING',d0+w1+gap,232,e1);
  x.font='500 30px Geist, sans-serif';x.fillStyle='rgba(237,237,237,.6)';x.fillText('Suivi par Minotor Trading',W/2,H-210);
  x.font='600 28px Geist, sans-serif';x.fillStyle=P.lien;x.fillText('minotortrading.com',W/2,H-160);
  return cv;
}
/* Un dessin par tour : si un autre est demandé entre-temps (nom, format), le
   plus ancien est jeté au lieu d'écraser le plus récent. */
async function vcRendre(){
  var tour=VC.tour=(VC.tour||0)+1, format=VC.format;
  var C=vcDonnees(VC.type,VC.id);if(!C)return null;
  C.nomAffiche=VC.nom;
  var cv=await vcDessiner(C);
  if(format==='story')cv=await vcStory(cv,C);
  var blob=await new Promise(function(ok){cv.toBlob(ok,'image/png')});
  if(tour!==VC.tour)return null;
  if(VC.url)URL.revokeObjectURL(VC.url);
  VC.blob=blob;VC.url=URL.createObjectURL(blob);VC.C=C;VC.rendu=format;
  return C;
}
function vcFichier(){
  var C=VC.C||{}, base=(C.type==='chal'?'challenge-valide':'certificat-payout')+'-'+String(vcTxt(C.firme)||'minotor').toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+(C.date||'');
  return new File([VC.blob],base.replace(/-+$/,'')+(VC.format==='story'?'-story':'')+'.png',{type:'image/png'});
}

/* ─── La fenêtre ─── */
async function vcOuvrir(type,id){
  VC.type=type;VC.id=id;VC.nom=VC.nom||null;
  var ov=document.getElementById('vc-ov');
  if(!ov){ov=document.createElement('div');ov.id='vc-ov';ov.className='vc-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('data-casse','non');document.body.appendChild(ov);
    ov.addEventListener('click',function(e){if(e.target===ov)vcFermer()});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ov.classList.contains('on')){e.stopPropagation();vcFermer()}},true)}
  var D=vcDonnees(type,id);if(!D)return;
  ov.classList.toggle('or',!!D.record);ov.classList.toggle('vert',!D.record);
  var peutPartager=!!(navigator.canShare&&navigator.share);
  ov.innerHTML='<div class="vc">'
    +'<div class="vc-img"><div class="vc-cadre'+(VC.format==='story'?' story':'')+'"><span class="vc-att">Le certificat se dessine…</span></div></div>'
    +'<aside class="vc-r">'
      +'<header><div><em>'+(type==='chal'?'Challenge validé':D.record?'Certificat de payout · record':'Certificat de payout')+'</em><b>'+a2E(vcTxt(D.firme)||'Minotor')+' · '+vcMontant(D.montant)+'</b><span>'+a2E(D.compte)+(D.date?' · '+a2E(vcJour(D.date)):'')+'</span></div>'
        +'<button type="button" class="vc-x" aria-label="Fermer" onclick="vcFermer()">'+vtIco('fermer')+'</button></header>'
      +'<div class="vc-champ"><span>Format</span><div class="vc-seg" role="tablist">'
        +'<button type="button" role="tab" class="'+(VC.format==='post'?'on':'')+'" onclick="vcFormat(\'post\')">Publication 4:5</button>'
        +'<button type="button" role="tab" class="'+(VC.format==='story'?'on':'')+'" onclick="vcFormat(\'story\')">Story 9:16</button></div></div>'
      +'<label class="vc-champ"><span>Nom sur le certificat</span><input type="text" class="vc-in" maxlength="40" value="'+a2E(VC.nom||vcNomTrader())+'" onchange="vcNom(this.value)"/></label>'
      +'<div class="vc-act">'
        +'<button type="button" class="vt-b or" onclick="vcTelecharger()">'+vtIco('telecharger')+'Télécharger l’image</button>'
        +(peutPartager?'<button type="button" class="vt-b" onclick="vcPartager()">'+vcIcoPartage()+'Partager sur les réseaux</button>':'')
        +'<button type="button" class="vt-b" onclick="vcCommunaute()">'+vcIcoCommu()+'Publier dans la communauté</button>'
      +'</div>'
      +'<p class="vc-note">'+(peutPartager?'':'Pour Instagram, TikTok ou X : télécharge l’image puis publie-la depuis l’application. ')+'L’image est créée sur ton appareil ; rien n’est envoyé tant que tu ne publies pas.</p>'
    +'</aside></div>';
  requestAnimationFrame(function(){ov.classList.add('on')});
  // Le certificat suit la souris (ou le doigt) en 3D.
  var zone=ov.querySelector('.vc-img');
  zone.addEventListener('pointermove',function(e){
    var c=zone.querySelector('.vc-cadre');if(!c)return;
    var r=c.getBoundingClientRect(), px=(e.clientX-r.left)/r.width-.5, py=(e.clientY-r.top)/r.height-.5;
    c.style.setProperty('--ry',(px*14).toFixed(2)+'deg');c.style.setProperty('--rx',(-py*12).toFixed(2)+'deg');
    c.style.setProperty('--lx',((px+.5)*100).toFixed(1)+'%');c.style.setProperty('--ly',((py+.5)*100).toFixed(1)+'%');
    c.classList.add('suit');
  });
  zone.addEventListener('pointerleave',function(){var c=zone.querySelector('.vc-cadre');if(c){c.classList.remove('suit');c.style.removeProperty('--rx');c.style.removeProperty('--ry')}});
  await vcMaj();
}
async function vcMaj(){
  var ov=document.getElementById('vc-ov');if(!ov)return;
  if(!await vcRendre())return;
  var c=ov.querySelector('.vc-cadre');if(!c)return;
  c.classList.toggle('story',VC.rendu==='story');
  var neuf=!c.querySelector('img');
  c.innerHTML='<img src="'+VC.url+'" alt="Certificat"/><span class="vc-lum" aria-hidden="true"></span><span class="vc-eclat" aria-hidden="true"></span>';
  if(neuf){c.classList.remove('arrive');void c.offsetWidth;c.classList.add('arrive')}
}
function vcFormat(f){VC.format=f;var ov=document.getElementById('vc-ov');if(ov)ov.querySelectorAll('.vc-seg button').forEach(function(b,i){b.classList.toggle('on',(i===0)===(f==='post'))});vcMaj()}
function vcNom(v){VC.nom=String(v||'').trim().slice(0,40)||null;vcMaj()}
function vcFermer(){var ov=document.getElementById('vc-ov');if(!ov)return;ov.classList.remove('on');setTimeout(function(){if(!ov.classList.contains('on'))ov.innerHTML=''},250)}
function vcTelecharger(){
  if(!VC.blob)return;
  var f=vcFichier(), a=document.createElement('a');a.href=VC.url;a.download=f.name;document.body.appendChild(a);a.click();a.remove();
}
async function vcPartager(){
  if(!VC.blob)return;
  var f=vcFichier(), C=VC.C||{};
  try{
    if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:C.type==='chal'?'Challenge validé':'Certificat de payout',text:C.partage||''});
    else vcTelecharger();
  }catch(e){if(e&&e.name!=='AbortError')vcTelecharger()}
}
async function vcCommunaute(){
  if(!VC.blob)return;
  var C=VC.C||{}, url;
  try{url=await socCompresser(vcFichier())}catch(e){jdAlerte({titre:'Image refusée',texte:e.message,type:'err'});return}
  vcFermer();
  var vu=document.querySelector('.vt-vue');if(vu)vu.remove();
  soc.onglet='fil';
  // La publication part dans la section Payouts, le certificat et son payout (ou son challenge) déjà joints (publier.js).
  if(typeof cmDetacher==='function'&&typeof cmImgs==='function'){
    cmDetacher(true);
    sf.att=C.type==='chal'?'challenge':'payout';
    if(C.type==='chal')sf.chalId=C.id;else sf.payId=C.id;
    sf.dans='payout';sf.sec='payouts';
    var I=cmImgs();I.unshift(url);sf.certImg=url;
  }else soc.img=url;
  switchView('commu');
  setTimeout(function(){
    if(typeof cmCompoVoir==='function')cmCompoVoir();else if(typeof sfComposer==='function')sfComposer(false);
    var t=document.getElementById('sf-ta');if(t&&!t.value){t.value=C.partage||'';if(typeof sfGrandir==='function')sfGrandir(t)}
  },60);
}
function vcIcoPartage(){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a1 1 0 001 1h12a1 1 0 001-1v-6"/></svg>'}
function vcIcoCommu(){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.2 3-5 6-5s5.4 1.8 6 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14c2.6.2 4.4 1.8 5 4.6"/></svg>'}
