/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — les enseignes des prop firms (outils/monde/). Choix de l'utilisateur : « qu'on voie les logos
   des firmes dans le monde ». Chaque île porte les couleurs de sa firme, de Cnossos jusqu'à son temple :
   - à Cnossos, au départ de chaque avenue, une STÈLE « Avenue … » (l'avenue porte le nom de la firme où elle mène) ;
   - des BANNIÈRES (des étendards de laine) aux braseros de cette avenue, du pont, et de l'avenue de l'île ;
   - sur le pylône du pont, le MÉDAILLON de la firme, qu'on voit de tout Cnossos ;
   - au bout du pont, les PROPYLÉES au-dessus de l'avenue (« Bienvenue chez … » côté pont, « À bientôt » côté ville) ;
   - sur la place du temple, le logo en MOSAÏQUE devant l'entrée.
   Propylées, stèles et médaillons s'éclairent la nuit. Les logos du comparateur (72 px, blancs pour la plupart) sont
   posés sur une tuile sombre, comme sur le site, et redessinés sur canevas ; chaque sorte d'enseigne n'est qu'un dessin
   pour toutes les firmes (un atlas, une case par firme : `aCase`). Rien ne se pose sur un brasero, un arbre ou un
   mur (`mdeLibre`).
   ══════════════════════════════════════════════════════════════════════ */
var MDE_POLICE='{P} {T}px -apple-system, BlinkMacSystemFont, "SF Pro Display", Inter, "Segoe UI", Roboto, sans-serif';
// (au doigt, des atlas plus légers)
var MDE_K=window.matchMedia&&matchMedia('(pointer:coarse)').matches?.6:1;
function mdeFonte(T,P){return MDE_POLICE.replace('{T}',Math.max(6,Math.round(T))).replace('{P}',P||600)}
function mdeCouleur(il){try{return typeof jdFirmeCouleur==='function'?jdFirmeCouleur(il.nom):'#8A8F98'}catch(_){return '#8A8F98'}}
function mdeSigle(il){try{if(typeof jdFirmeSigle==='function')return jdFirmeSigle(il.nom)}catch(_){}return String(il.nom||'?').slice(0,2).toUpperCase()}
/* Le logo d'une île, chargé une fois (une promesse : l'image, ou null). */
var MDE_IMG={};
function mdeLogo(il){
  if(MDE_IMG[il.id])return MDE_IMG[il.id];
  MDE_IMG[il.id]=new Promise(function(ok){if(!il.logo)return ok(null);var im=new Image();im.onload=function(){ok(im)};im.onerror=function(){ok(null)};im.src=il.logo});
  return MDE_IMG[il.id];
}
function mdeRond(x,px,py,w,h,r){x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+h,r);x.arcTo(px+w,py+h,px,py+h,r);x.arcTo(px,py+h,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath()}
/* Le logo dans un carré (px, py, côté c) : la tuile sombre du site (filet clair), le logo agrandi en deux passes. */
function mdeTuile(x,im,px,py,c,il,rond){
  x.save();
  x.fillStyle='#0D0D0F';if(rond){x.beginPath();x.arc(px+c/2,py+c/2,c/2,0,Math.PI*2)}else mdeRond(x,px,py,c,c,c*.2);x.fill();
  x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=Math.max(1,c*.02);x.stroke();
  var m=c*(rond?.2:.12);
  if(im){
    var t=document.createElement('canvas'), w=Math.min(512,Math.max(im.width*2,64));t.width=t.height=w;var tx=t.getContext('2d');
    tx.imageSmoothingEnabled=true;tx.imageSmoothingQuality='high';tx.drawImage(im,0,0,w,w);
    x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(t,px+m,py+m,c-2*m,c-2*m);
  }else{x.fillStyle='#fff';x.font=mdeFonte(c*.4,700);x.textAlign='center';x.textBaseline='middle';x.fillText(mdeSigle(il),px+c/2,py+c/2)}
  x.restore();
}
/* Une ligne de texte réduite jusqu'à tenir dans maxW. */
function mdeTexte(x,txt,px,py,maxW,T,coul,P){
  var t=T;x.font=mdeFonte(t,P);while(x.measureText(txt).width>maxW&&t>8){t*=.92;x.font=mdeFonte(t,P)}
  x.fillStyle=coul||'#fff';x.fillText(txt,px,py);
}
/* Un atlas : une case par dessin (dessin(x, case, l, h) dans la case), repeint dès que les logos sont chargés. */
function mdeAtlas(cases,cols,cw,ch,dessin){
  var T=THREE, rows=Math.max(1,Math.ceil(cases.length/cols)), cv=document.createElement('canvas');cv.width=cols*cw;cv.height=rows*ch;var x=cv.getContext('2d');
  var tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=8;
  var peindre=function(){x.clearRect(0,0,cv.width,cv.height);cases.forEach(function(c,k){var cx=(k%cols)*cw, cy=Math.floor(k/cols)*ch;x.save();x.beginPath();x.rect(cx,cy,cw,ch);x.clip();x.translate(cx,cy);dessin(x,c,cw,ch);x.restore()});tex.needsUpdate=true};
  peindre();
  Promise.all(cases.map(function(c){return mdeLogo(c.il).then(function(im){c.im=im})})).then(peindre);
  tex.mdeCols=cols;tex.mdeRows=rows;
  return tex;
}
/* La matière d'un atlas : chaque exemplaire lit sa case (aCase) ; lum = enseigne lumineuse la nuit. */
function mdeMatiere(S,tex,lum,opts,cle){
  var T=THREE, cols=tex.mdeCols, rows=tex.mdeRows, m=new T.MeshStandardMaterial(Object.assign({map:tex,roughness:.55,metalness:0,envMap:S.env,envMapIntensity:.5},opts||{}));
  if(lum){m.emissive=new T.Color(1,1,1);m.emissiveMap=tex;m.emissiveIntensity=1}
  m.onBeforeCompile=function(sh){
    sh.uniforms.uNuit=MDV_U.uNuit;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aCase;')
      .replace('#include <uv_vertex>','#include <uv_vertex>\n#ifdef USE_UV\nvUv=(vUv+vec2(mod(aCase,'+cols+'.),'+(rows-1)+'.-floor(aCase/'+cols+'.+.001)))/vec2('+cols+'.,'+rows+'.);\n#endif');
    if(lum)sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uNuit;')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=.03+uNuit*1.15;');
  };
  m.customProgramCacheKey=function(){return 'mde-'+cle};
  return m;
}
/* Des panneaux en instances (un seul dessin) : chaque {x, y, z, ry, rx, w, h, k (case)}. */
function mdePanneaux(S,mat,L,nom){
  var T=THREE, n=L.length;if(!n)return null;
  var geo=new T.PlaneGeometry(1,1), im=new T.InstancedMesh(geo,mat,n), M=new T.Matrix4(), q=new T.Quaternion(), e=new T.Euler(), v=new T.Vector3(), sc=new T.Vector3(), cases=new Float32Array(n);
  L.forEach(function(p,i){e.set(p.rx||0,p.ry,0,'YXZ');q.setFromEuler(e);M.compose(v.set(p.x,p.y,p.z),q,sc.set(p.w,p.h,1));im.setMatrixAt(i,M);cases[i]=p.k});
  geo.setAttribute('aCase',new T.InstancedBufferAttribute(cases,1));
  im.frustumCulled=false;im.castShadow=false;im.receiveShadow=true;im.name=nom;S.scene.add(im);
  return im;
}
/* Libre ? Aucun obstacle (brasero, arbre, mur, monture attachée…) à moins de r de ce point. */
function mdeLibre(S,x,z,r){
  return !S.cols.some(function(o){
    if(o.bx){var dx=x-o.x, dz=z-o.z, lx=dx*o.c-dz*o.s, lz=dx*o.s+dz*o.c;return Math.abs(lx)<o.hx+r&&Math.abs(lz)<o.hz+r}
    return Math.hypot(x-o.x,z-o.z)<o.r+r;
  });
}
function mdeArbre(S,x,z,r){return (S.arbres||[]).some(function(a){return Math.hypot(a.x-x,a.z-z)<r})}

/* ── Les dessins ── */
// Le portique : deux cases par île (« Bienvenue chez », puis « À bientôt » au dos), 4 : 1.
function mdeMarbre(x,w,h){
  x.fillStyle='#E8E1D2';x.fillRect(0,0,w,h);
  var g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(255,255,255,.25)');g.addColorStop(.6,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(90,70,40,.12)');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.strokeStyle='rgba(120,105,80,.16)';x.lineWidth=Math.max(1,h*.006);for(var k=0;k<6;k++){x.beginPath();var y=h*(.1+k*.17);x.moveTo(0,y);x.bezierCurveTo(w*.3,y+h*.08,w*.6,y-h*.06,w,y+h*.04);x.stroke()}
}
function mdeDessinPortique(x,c,w,h){
  mdeMarbre(x,w,h);
  x.fillStyle=c.col;x.fillRect(0,0,w,h*.05);x.fillRect(0,h*.95,w,h*.05);
  mdeTuile(x,c.im,h*.13,h*.14,h*.72,c.il);
  x.textAlign='left';x.textBaseline='alphabetic';
  x.font=mdeFonte(h*.13,600);x.fillStyle='rgba(70,52,30,.75)';x.fillText(c.dos?'À BIENTÔT':'BIENVENUE CHEZ',h*1.04,h*.38);
  mdeTexte(x,c.il.nom.toUpperCase(),h*1.02,h*.74,w-h*1.02-h*.16,h*.32,'#4A3620',700);
}
// La stèle de Cnossos : « Avenue » et le nom de la firme, 2 : 3.
function mdeDessinTotem(x,c,w,h){
  mdeMarbre(x,w,h);
  x.fillStyle=c.col;x.fillRect(0,0,w,h*.022);
  mdeTuile(x,c.im,w*.2,h*.1,w*.6,c.il);
  x.textAlign='center';x.textBaseline='alphabetic';
  x.font=mdeFonte(h*.042,600);x.fillStyle='rgba(70,52,30,.7)';x.fillText('AVENUE',w/2,h*.64);
  mdeTexte(x,c.il.nom.toUpperCase(),w/2,h*.75,w*.86,h*.08,'#4A3620',700);
  x.fillStyle=c.col;x.fillRect(w*.36,h*.81,w*.28,Math.max(2,h*.008));
}
// La bannière : un étendard de laine à la couleur de la firme (1 : 2) — une grecque crème en haut et en bas, le logo et le
// nom au milieu, une frange de fils au bas (découpée).
function mdeGrecque(x,y0,hb,w,col){
  x.fillStyle='rgba(244,234,210,.95)';x.fillRect(0,y0,w,hb);
  x.strokeStyle=col;x.lineWidth=Math.max(1.4,hb*.13);x.lineJoin='miter';var s=hb*.95, n=Math.ceil(w/s)+1;x.beginPath();
  for(var k=0;k<n;k++){var a=k*s, yb=y0+hb*.84, yt=y0+hb*.16, ym=y0+hb*.5;x.moveTo(a,yb);x.lineTo(a,yt);x.lineTo(a+s*.72,yt);x.lineTo(a+s*.72,ym+hb*.12);x.lineTo(a+s*.36,ym+hb*.12);x.lineTo(a+s*.36,ym-hb*.08);x.moveTo(a,yb);x.lineTo(a+s,yb)}
  x.stroke();
}
function mdeDessinBanniere(x,c,w,h){
  var fr=h*.07, hc=h-fr;
  x.fillStyle=c.col;x.fillRect(0,0,w,hc);
  x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,h*.6,w,hc-h*.6);
  // (les plis de la laine : des ombres verticales douces)
  for(var p=0;p<5;p++){var g=x.createLinearGradient(p*w/5,0,(p+1)*w/5,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,'rgba(0,0,0,.09)');g.addColorStop(1,'rgba(255,255,255,.04)');x.fillStyle=g;x.fillRect(p*w/5,0,w/5,hc)}
  mdeGrecque(x,h*.035,h*.06,w,c.col);mdeGrecque(x,hc-h*.085,h*.06,w,c.col);
  mdeTuile(x,c.im,w*.16,h*.13,w*.68,c.il);
  x.textAlign='center';x.textBaseline='alphabetic';mdeTexte(x,c.il.nom,w/2,h*.77,w*.88,h*.075,'#fff',700);
  // (la frange : des fils crème, de longueurs un peu inégales)
  x.fillStyle='#EADCBC';var nf=Math.round(w/5);for(var f=0;f<nf;f++){var fx=f*w/nf, l=fr*(.72+.28*((f*37)%11)/10);x.fillRect(fx+1,hc-1,Math.max(1.5,w/nf*.55),l)}
}
// Le médaillon (pylône) et la mosaïque (place) : le logo dans un anneau à la couleur de la firme.
function mdeDessinMedaillon(x,c,w,h){
  var r=w/2;
  x.fillStyle='#E4DED0';x.beginPath();x.arc(r,r,r-1,0,Math.PI*2);x.fill();
  x.strokeStyle='rgba(70,64,52,.38)';x.lineWidth=Math.max(1,w*.006);
  for(var k=0;k<36;k++){var a=k/36*Math.PI*2;x.beginPath();x.moveTo(r+Math.cos(a)*(r*.86),r+Math.sin(a)*(r*.86));x.lineTo(r+Math.cos(a)*(r-2),r+Math.sin(a)*(r-2));x.stroke()}
  x.fillStyle=c.col;x.beginPath();x.arc(r,r,r*.84,0,Math.PI*2);x.fill();
  mdeTuile(x,c.im,r-r*.7,r-r*.7,r*1.4,c.il,true);
}

/* ── Tout poser : après la ville, la rue, les ponts et le mémorial. ── */
function mdEnseignes(S){
  var T=THREE, W=S.W, I=S.inst, iles=W.iles, m4=new T.Matrix4(), K=MDE_K;
  var E=S.enseignes={portiques:[],totems:[],medaillons:[],mosaiques:[],bannieres:0};
  var cIle={}, cases=iles.map(function(il,k){var c={il:il,col:mdeCouleur(il),k:k};cIle[il.id]=c;return c});
  E.cases={};iles.forEach(function(il,k){E.cases[il.id]=k});
  // Les atlas (case k = île k ; le portique a deux cases par île).
  var casesP=[];cases.forEach(function(c){casesP.push(c,{il:c.il,col:c.col,dos:true})});
  var tPort=mdeAtlas(casesP,4,Math.round(640*K),Math.round(160*K),mdeDessinPortique);
  var tTot=mdeAtlas(cases,4,Math.round(320*K),Math.round(480*K),mdeDessinTotem);
  var tBan=mdeAtlas(cases,4,Math.round(160*K),Math.round(320*K),mdeDessinBanniere);
  var tMed=mdeAtlas(cases,4,Math.round(320*K),Math.round(320*K),mdeDessinMedaillon);
  var port=[], tot=[], ban=[], med=[], mos=[], dos=[];
  iles.forEach(function(il,k){
    var U=il.urb, P=W.ponts.find(function(p){return p.ile===il.id});if(!P)return;
    var ux=P.ux, uz=P.uz, lx=-uz, lz=ux, ry=Math.atan2(ux,uz);
    // ① Le portique : sur l'avenue de l'île, à une douzaine de mètres du bout du pont (on le voit en arrivant), là où ses
    // deux colonnes tombent sur les trottoirs, loin des braseros et des platanes. Une avenue trop courte : au bout du pont.
    var A=U.avenue, dMax=A?A.u1-A.u0-5.5:0, choix=null;
    [12,13,11,14,10,15,16,9,17,18,8,19,20,7,21,22,6].some(function(d){if(d>dMax)return false;
      var cx=P.x1+ux*d, cz=P.z1+uz*d, ok=[-1,1].every(function(sg){var px=cx+lx*sg*5.3, pz=cz+lz*sg*5.3;return mdTrottoir(W,px,pz)&&mdeLibre(S,px,pz,.75)&&!mdeArbre(S,px,pz,3.3)});
      if(ok)choix=d;return ok});
    if(choix==null)choix=-1.5;
    var cx=P.x1+ux*choix, cz=P.z1+uz*choix, y=mdSolMarche(W,cx,cz).y, g=I.groupe(cx,cz,7,1e9), gp=I.groupe(cx,cz,7,120), hc=5.4;
    // Les propylées : quatre colonnes doriques sur les trottoirs, l'architrave, la frise et son inscription, le fronton.
    var Lp={x:cx,z:cz,h:y,ry:ry};
    [-6.0,-4.75,4.75,6.0].forEach(function(o){var px=cx+lx*o, pz=cz+lz*o, py=mdSolMarche(W,px,pz).y;
      I.poser(g,mdvT(I,'col','colonne'),mdvMatM(px,py+(hc-.38-(py-y))/2,pz,0,.62,hc-.38-(py-y),.62,m4));
      I.poser(gp,mdvT(I,'echine','marbre'),mdvMatM(px,y+hc-.26,pz,0,.78,.22,.78,m4));I.poser(gp,mdvT(I,'boite','marbre'),mdvMatM(px,y+hc-.07,pz,ry,.82,.14,.82,m4));
      I.poser(g,mdvT(I,'boite','marbre'),mdvMatM(px,py+.1,pz,ry,.86,.2,.86,m4));
      S.cols.push({x:px,z:pz,r:.42,h:hc+3})});
    I.poser(g,mdvT(I,'boite','marbre'),mdvMatE(Lp,0,hc+.28,0,0,0,0,13.4,.56,1.2,m4));
    I.poser(g,mdvT(I,'boite','marbre'),mdvMatE(Lp,0,hc+.56+.75,0,0,0,0,13.3,1.5,1.1,m4));
    I.poser(gp,mdvT(I,'boite','enduit'),mdvMatE(Lp,0,hc+.6,0,0,0,0,13.36,.08,1.16,m4),mdvC(MDV_TENIA));
    I.poser(g,mdvT(I,'boite','marbre'),mdvMatE(Lp,0,hc+2.2,0,0,0,0,13.9,.26,1.5,m4));
    I.poser(g,mdvT(I,'pignon','marbre'),mdvMatE(Lp,0,hc+2.33+.75,0,0,0,0,13.6,1.5,1.25,m4));
    [-1,1].forEach(function(sg){I.poser(g,mdvT(I,'boite','tuiles'),mdvMatE(Lp,sg*3.45,hc+2.33+.8,0,0,0,-sg*.215,7.2,.14,1.7,m4))});
    I.poser(gp,mdvT(I,'cone','marbre'),mdvMatE(Lp,0,hc+2.33+1.95,0,0,0,0,.5,.8,.2,m4));
    // (côté pont « Bienvenue chez … », côté ville « À bientôt » : sur la frise)
    port.push({x:cx-ux*.57,y:y+hc+1.31,z:cz-uz*.57,ry:ry+Math.PI,w:5.6,h:1.4,k:k*2},{x:cx+ux*.57,y:y+hc+1.31,z:cz+uz*.57,ry:ry,w:5.6,h:1.4,k:k*2+1});
    E.portiques.push({ile:il.id,x:cx,y:y,z:cz,d:choix,ux:ux,uz:uz});
    // ② Le médaillon du pont : sur la clef, au-dessus de la pile la plus proche du milieu, sur ses deux faces (vers la mer).
    var piles=typeof mdPontPiles==='function'?mdPontPiles(P):[P.L/2], sm=piles.reduce(function(b,q){return Math.abs(q-P.L/2)<Math.abs(b-P.L/2)?q:b},piles[0]||P.L/2);
    var ym=mdTablier(W,P,sm), xm=P.x0+ux*sm, zm=P.z0+uz*sm, yd=ym-2.25;
    [-1,1].forEach(function(sg){var nx=lx*sg, nz=lz*sg, rf=Math.atan2(nx,nz);
      med.push({x:xm+nx*6.42,y:yd,z:zm+nz*6.42,ry:rf,w:3.1,h:3.1,k:k});dos.push({x:xm+nx*6.2,y:yd,z:zm+nz*6.2,ry:rf})});
    E.medaillons.push({ile:il.id,x:xm,y:yd,z:zm});
    // ③ La stèle de Cnossos, au départ de l'avenue qui mène au pont (sur le trottoir de droite en sortant de la place).
    var a=il.a, ca=Math.cos(a), sa=Math.sin(a), tl=-sa, tz=ca, posT=null;
    [[51.8,6.8],[52.6,6.8],[51.8,-6.8],[52.6,-6.8],[54,7.2],[54,-7.2]].some(function(q){var x0=ca*q[0]+tl*q[1], z0=sa*q[0]+tz*q[1];
      var ok=mdTrottoir(W,x0,z0)&&mdeLibre(S,x0,z0,.6)&&mdeLibre(S,x0+tl*1.15,z0+tz*1.15,.35)&&mdeLibre(S,x0-tl*1.15,z0-tz*1.15,.35);if(ok)posT={x:x0,z:z0};return ok});
    if(posT){var ra=Math.atan2(ca,sa), hy=mdSolMarche(W,posT.x,posT.z).y, g2=I.groupe(posT.x,posT.z,3,1e9);
      // La stèle : un socle de pierre, la stèle de marbre gravée sur ses deux faces, son petit fronton.
      I.poser(g2,'#c_pierre',mdvMatM(posT.x,hy+.25,posT.z,ra,2.6,.5,.62,m4));I.poser(g2,mdvT(I,'boite','marbre'),mdvMatM(posT.x,hy+2.2,posT.z,ra,2.36,3.5,.2,m4));
      I.poser(g2,mdvT(I,'pignon','marbre'),mdvMatM(posT.x,hy+4.24,posT.z,ra,2.5,.58,.26,m4));
      tot.push({x:posT.x-ca*.11,y:hy+2.22,z:posT.z-sa*.11,ry:ra+Math.PI,w:2.18,h:3.27,k:k},{x:posT.x+ca*.11,y:hy+2.22,z:posT.z+sa*.11,ry:ra,w:2.18,h:3.27,k:k});
      S.cols.push({x:posT.x,z:posT.z,r:1.3,h:4});E.totems.push({ile:il.id,x:posT.x,y:hy,z:posT.z})}
    // ⑤ La mosaïque, sur la place, devant l'entrée de la tour (côté Cité).
    // (entre la tour et la rangée de platanes du bord de la place : 3,4 m, décalée si un tronc est trop près)
    if(il.tour){var pm=null;[0,1.2,-1.2,2.4,-2.4].some(function(v){var q=mdMonde(U,11.65,v);if(!mdeArbre(S,q.x,q.z,2.1)){pm=q;return true}return false});
      if(pm){mos.push({x:pm.x,y:U.placeH+MD_TROT_H+.012,z:pm.z,ry:Math.atan2(U.ux,U.uz),rx:-Math.PI/2,w:3.2,h:3.2,k:k});E.mosaiques.push({ile:il.id,x:pm.x,z:pm.z})}}
  });
  // ④ Les bannières : à chaque brasero d'une avenue qui mène à une firme (Cnossos, le pont, l'île), deux faces dos à
  // dos, accrochées côté chaussée, tournées vers ceux qui passent ; une potence les tient.
  (S.lampesBan||[]).forEach(function(L){var c=cIle[L.ile];if(!c)return;
    var ry=Math.atan2(L.ux,L.uz), bx=L.x+L.tx*.5, bz=L.z+L.tz*.5, yb=L.y+2.25;
    ban.push({x:bx+L.ux*.025,y:yb,z:bz+L.uz*.025,ry:ry,w:.68,h:1.36,k:c.k},{x:bx-L.ux*.025,y:yb,z:bz-L.uz*.025,ry:ry+Math.PI,w:.68,h:1.36,k:c.k});
    var gb=I.groupe(bx,bz,1.5,80);
    I.poser(gb,'#c_metal',mdvMatM(L.x+L.tx*.48,yb+.72,L.z+L.tz*.48,ry,.96,.045,.045,m4));
    I.poser(gb,'#c_metal',mdvMatM(L.x+L.tx*.48,yb-.7,L.z+L.tz*.48,ry,.96,.035,.035,m4));
    E.bannieres++;
  });
  // Les dessins : quatre matières, cinq instances (le médaillon a son disque d'acier sombre).
  var mP=mdeMatiere(S,tPort,true,{roughness:.42},'p'), mT=mdeMatiere(S,tTot,true,{roughness:.42},'t');
  var mB=mdeMatiere(S,tBan,false,{roughness:.86,alphaTest:.5},'b');E.matBan=mB;
  var mM=mdeMatiere(S,tMed,true,{alphaTest:.5,roughness:.5},'m'), mO=mdeMatiere(S,tMed,false,{alphaTest:.5,roughness:.72,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2},'o');
  E.im=[mdePanneaux(S,mP,port,'mde-portiques'),mdePanneaux(S,mT,tot,'mde-totems'),mdePanneaux(S,mB,ban,'mde-bannieres'),mdePanneaux(S,mM,med,'mde-medaillons'),mdePanneaux(S,mO,mos,'mde-mosaiques')];
  if(dos.length){var gd=new T.CylinderGeometry(1,1,1,40), md=mdVilleMats(S.env).bronze, ci=new T.InstancedMesh(gd,md,dos.length), q=new T.Quaternion(), e=new T.Euler(), v=new T.Vector3(), sc=new T.Vector3(1.78,.46,1.78);
    // (une couleur d'instance, comme la cité : three r128 ne recompile pas une matière partagée entre instances avec et
    //  sans couleur — la première dessinée imposait la sienne à l'autre)
    ci.instanceColor=new T.InstancedBufferAttribute(new Float32Array(dos.length*3).fill(1),3);
    dos.forEach(function(p,i){e.set(Math.PI/2,p.ry,0,'YXZ');q.setFromEuler(e);m4.compose(v.set(p.x,p.y,p.z),q,sc);ci.setMatrixAt(i,m4)});
    ci.frustumCulled=false;ci.castShadow=true;ci.receiveShadow=true;ci.name='mde-medaillons-dos';S.scene.add(ci);E.im.push(ci)}
  return E;
}
