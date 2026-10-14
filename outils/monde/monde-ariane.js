/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — le fil d'Ariane (outils/monde/). Dans le mythe, Ariane donne à Thésée une pelote de fil pour qu'il
   retrouve son chemin dans le Labyrinthe ; dans Minotor, ta Discipline est ton fil d'Ariane : le jour où ton bilan de
   Discipline est fait, un fil de laine rouge se déroule de l'entrée du Labyrinthe jusqu'au Minotaure, couloir après
   couloir (le seul chemin) ; sans bilan, la pelote attend au pied de l'entrée et dit comment l'obtenir (« Y aller » ouvre
   la Discipline du jour). Les piliers de l'entrée portent les cornes de consécration de Cnossos, et sur leur face la
   double hache de bronze — le labrys, qui a donné son nom au Labyrinthe.
   ══════════════════════════════════════════════════════════════════════ */
/* Le chemin du fil, en (rayon, angle) puis en (x, z) : de la pelote à l'ouverture, puis chaque couloir parcouru le long
   (le mur en travers ferme le raccourci), jusqu'à la salle du Minotaure. */
function mdArianeChemin(){
  var LP=mdLabPlan(), Lb=MD_LAB, R=LP.R, n=Lb.n, pts=[];
  var norm=function(a){a=(a+Math.PI)%(Math.PI*2);if(a<0)a+=Math.PI*2;return a-Math.PI};
  var p=function(r,a){pts.push({x:Math.cos(a)*r,z:Math.sin(a)*r})};
  var e=LP.ouv[n];
  // (la pelote, à côté de l'ouverture ; le fil passe l'entrée)
  p(R[n]+1.05,e-.75/R[n]);p(R[n]+.55,e-.25/R[n]);p(R[n]+.1,e);p(R[n]-.45,e);
  for(var j=n;j>=1;j--){
    var rm=(R[j-1]+R[j])/2, sortie=LP.ouv[j-1], d=norm(sortie-e), sens=d>0?-1:1, tour=Math.PI*2-Math.abs(d), N=Math.max(8,Math.ceil(tour*rm/.55));
    p(rm,e);
    // (le fil ne file pas droit : il ondule un peu d'un bord à l'autre du couloir, comme déroulé à la main)
    for(var k=1;k<=N;k++){var a=e+sens*tour*k/N, w=.22*Math.sin(k*.29+j*1.7)+.09*Math.sin(k*1.13+j);p(rm+(k<N?w:0),a)}
    e=sortie;p(R[j-1]+.45,e);p(R[j-1]-.45,e);
  }
  p(3.1,e);p(2.55,e+.12);
  return pts;
}
/* Le fil : un tube de laine rouge posé sur les dalles (il luit doucement la nuit), et la pelote. */
function mdArianeFaire(S){
  if(!S.labyrinthe||typeof mdLabPlan!=='function')return;
  // (sur les dalles ; dans la salle du centre, sur le dallage de marbre, un peu plus haut)
  var T=THREE, y0=S.labyrinthe.y, pts=mdArianeChemin(), V=pts.map(function(q){return new T.Vector3(q.x,Math.hypot(q.x,q.z)<MD_LAB.r0-.35?y0+.15:y0+.028,q.z)});
  var mat=mdvPatch(new T.MeshStandardMaterial({color:0xB3141C,roughness:.86,metalness:0,emissive:0xC0141E,emissiveIntensity:1,envMap:S.env,envMapIntensity:.5}),'ariane',function(sh){
    sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=.14+uNuit*.9;');
  });
  var courbe=new T.CatmullRomCurve3(V,false,'centripetal',.5);
  var fil=new T.Mesh(new T.TubeGeometry(courbe,V.length*2,.021,5,false),mat);
  fil.name='md-ariane';fil.receiveShadow=true;fil.frustumCulled=true;fil.visible=false;S.scene.add(fil);
  // La pelote : une boule de laine (des tours de fil en relief), posée à côté de l'entrée.
  var q=pts[0], pel=new T.Group();pel.name='md-ariane-pelote';
  var boule=new T.Mesh(new T.SphereGeometry(.17,20,14),mat);boule.position.y=.15;boule.castShadow=true;pel.add(boule);
  for(var i=0;i<5;i++){var t=new T.Mesh(new T.TorusGeometry(.172,.012,4,30),mat);t.position.y=.15;t.rotation.set(i*.63,i*1.1,i*.4);pel.add(t)}
  pel.position.set(q.x,S.labyrinthe.y,q.z);S.scene.add(pel);
  S.ariane={fil:fil,pelote:pel,actif:false,x:q.x,z:q.z,lu:-1};
  (S.sculptures=S.sculptures||[]).push({id:'ariane',x:q.x,y:S.labyrinthe.y,z:q.z,r:.3,nom:'Le fil d’Ariane',html:mdArianeInvite});
}
function mdArianeInvite(){
  var S=MD, A=S&&S.ariane;
  if(A&&A.actif)return '<b>Le fil d’Ariane</b><span>Ton bilan de Discipline est fait : suis le fil rouge jusqu’au Minotaure.</span>';
  return '<b>Le fil d’Ariane</b><span>Fais ton bilan de Discipline : Ariane te tendra son fil jusqu’au Minotaure.</span>'
    +'<button type="button" class="md-btn" onclick="mdmAller(\'dsc\')">Y aller</button>';
}
/* Le bilan de Discipline du jour est-il fait ? (relu toutes les 10 s) */
function mdArianeLire(S){
  var A=S.ariane;if(!A)return;
  var ok=false;try{var C=mdmContexte();ok=!!C.tenu(C.j)}catch(_){}
  if(ok!==A.actif){A.actif=ok;A.fil.visible=ok;if(S.stProche&&S.stProche.id==='ariane')S.stProche=null}
}
/* Dans le Labyrinthe sans le fil : on le dit une fois. */
function mdArianeFrame(S,dt){
  var A=S.ariane;if(!A)return;
  if((A.lu-=dt)<=0){A.lu=10;mdArianeLire(S)}
  if(A.actif||A.dit||S.mode!=='marche'||S.guide)return;
  var P=S.p, r=Math.hypot(P.x,P.z);
  if(r<S.labyrinthe.R[MD_LAB.n]-1.2&&mdIleDe(S.W,P.x,P.z)===S.W.hub&&P.y<S.labyrinthe.y+2){A.dit=true;
    if(typeof mdmToast==='function')mdmToast(S,'info','Sans le fil d’Ariane, on s’y perd','Fais ton bilan de Discipline : Ariane te tendra son fil jusqu’au Minotaure.','')}
}
/* Les cornes de consécration sur les piliers de l'entrée, et la double hache de bronze sur leur face. */
function mdArianeEntree(S){
  var I=S.inst;if(!I||!S.labyrinthe)return;
  var T=THREE, m4=new T.Matrix4(), Lb=MD_LAB, e=Lb.entree, Re=S.labyrinthe.R[Lb.n], ce=Math.cos(e), se=Math.sin(e), tx=-se, tz=ce, y=S.labyrinthe.y;
  if(!MDV_GEOS.labrys){
    // (la double hache : deux lames en croissant de part et d'autre du manche, extrudées)
    var sh=new T.Shape();sh.moveTo(-.06,-.1);
    sh.bezierCurveTo(-.2,-.12,-.36,-.34,-.5,-.44);sh.bezierCurveTo(-.42,-.12,-.42,.12,-.5,.44);sh.bezierCurveTo(-.36,.34,-.2,.12,-.06,.1);
    sh.lineTo(.06,.1);sh.bezierCurveTo(.2,.12,.36,.34,.5,.44);sh.bezierCurveTo(.42,.12,.42,-.12,.5,-.44);sh.bezierCurveTo(.36,-.34,.2,-.12,.06,-.1);sh.lineTo(-.06,-.1);
    var g=new T.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:1,curveSegments:10});g.translate(0,0,-.025);g.computeVertexNormals();
    MDV_GEOS.labrys=g;
  }
  var gT=I.groupe(ce*Re,se*Re,6,1e9), gP=I.groupe(ce*Re,se*Re,6,90);
  [-1,1].forEach(function(sg){
    var x=ce*(Re+.4)+tx*sg*(Lb.porte/2+.5), z=se*(Re+.4)+tz*sg*(Lb.porte/2+.5), ry=Math.atan2(ce,se);
    // (les cornes : un socle, deux cornes qui s'évasent vers le dehors)
    I.poser(gT,mdvT(I,'boite','marbre'),mdvMatM(x,y+3.92,z,ry,1.05,.2,.42,m4),mdvC(0xEDE5D2));
    [-1,1].forEach(function(c2){var hx=x+tx*c2*.33, hz=z+tz*c2*.33;
      I.poser(gT,mdvT(I,'cone','marbre'),mdvMatE({x:hx,z:hz,h:y+4.32,ry:ry},0,0,0,0,0,c2*.32,.24,.62,.24,m4),mdvC(0xEDE5D2))});
    // (la double hache de bronze sur la face du pilier, son manche)
    var fx=x+ce*.57, fz=z+se*.57;
    I.poser(gP,mdvT(I,'labrys','or'),mdvMatM(fx,y+2.55,fz,ry,1,1,1,m4));
    I.poser(gP,mdvT(I,'cyl8','or'),mdvMatM(fx,y+2.55,fz,ry,.06,1.25,.06,m4));
  });
}

/* La frise minoenne du mur d'enceinte : des spirales courantes blanches et ocre sur un fond bleu, entre deux filets
   rouges (le décor des palais de Cnossos), tout autour du Labyrinthe sauf l'entrée ; une plinthe rouge au pied du mur. */
function mdArianeFriseTex(){
  var T=THREE, cv=document.createElement('canvas');cv.width=512;cv.height=128;var x=cv.getContext('2d');
  x.fillStyle='#2D5A86';x.fillRect(0,0,512,128);
  x.fillStyle='#9E2A1E';x.fillRect(0,0,512,14);x.fillRect(0,114,512,14);
  x.fillStyle='#E9DCC0';x.fillRect(0,14,512,4);x.fillRect(0,110,512,4);
  // (quatre doubles spirales par motif — deux bras qui s'enroulent vers le centre —, reliées en vague du bas de l'une au
  // haut de la suivante : la « spirale courante » ; les vagues débordent du motif pour se raccorder au suivant)
  x.strokeStyle='#F2EBDD';x.lineWidth=6.5;x.lineCap='round';x.lineJoin='round';
  for(var i=0;i<4;i++){var cx=64+i*128, cy=64;
    [Math.PI/2,-Math.PI/2].forEach(function(ph){x.beginPath();for(var k=0;k<=56;k++){var a=k/56*Math.PI*2.4, r=33*(1-k/56*.82), px=cx+Math.cos(ph-a)*r, py=cy+Math.sin(ph-a)*r;if(k)x.lineTo(px,py);else x.moveTo(px,py)}x.stroke()});
    x.fillStyle='#D9A441';x.beginPath();x.arc(cx,cy,6.5,0,Math.PI*2);x.fill()}
  for(var j=-1;j<4;j++){var c0=64+j*128, c1=c0+128;x.beginPath();x.moveTo(c0,64+33);x.bezierCurveTo(c0+52,64+33,c1-52,64-33,c1,64-33);x.stroke()}
  var tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.wrapS=T.RepeatWrapping;tex.anisotropy=8;return tex;
}
function mdArianeFrise(S){
  if(!S.labyrinthe)return;
  var T=THREE, Lb=MD_LAB, Re=S.labyrinthe.R[Lb.n], y=S.labyrinthe.y, r=Re+Lb.ep/2+.035, bord=(Lb.porte/2+1.12)/r;
  // (l'angle des cylindres de three : θ = π/2 − a ; l'entrée (a = π/2) est à θ = 0)
  var t0=Math.PI/2-Lb.entree+bord, tl=Math.PI*2-bord*2, rep=Math.round(tl*r/2.2);
  var tex=mdArianeFriseTex();tex.repeat.set(rep,1);
  var mat=new T.MeshStandardMaterial({map:tex,roughness:.82,metalness:0,envMap:S.env,envMapIntensity:.9});
  var fr=new T.Mesh(new T.CylinderGeometry(r,r,.55,Math.ceil(tl*r/1.6),1,true,t0,tl),mat);fr.position.set(0,y+2.12,0);fr.receiveShadow=true;fr.name='md-lab-frise';S.scene.add(fr);
  var mp=new T.MeshStandardMaterial({color:0x8E2A1E,roughness:.9,metalness:0,envMap:S.env,envMapIntensity:.9});
  var pl=new T.Mesh(new T.CylinderGeometry(r,r,.42,Math.ceil(tl*r/1.6),1,true,t0,tl),mp);pl.position.set(0,y+.21,0);pl.receiveShadow=true;pl.name='md-lab-plinthe';S.scene.add(pl);
}

/* Les pithoi de Cnossos : les grandes jarres de terre cuite des magasins du palais (cordons en relief), par trois entre
   les colonnes du rang extérieur de la colonnade de l'agora — on passe toujours sous la colonnade. */
function mdCnossosPithoi(S){
  var I=S.inst, U=S.W.hub.urb;if(!I||!U)return;
  var T=THREE, m4=new T.Matrix4();
  if(!MDV_GEOS.pithos){
    var pr=[[0,0],[.2,0],[.27,.06],[.4,.36],[.49,.78],[.47,1.08],[.37,1.36],[.25,1.48],[.26,1.53],[.31,1.57],[.29,1.61],[.21,1.6],[.16,1.52],[0,1.5]].map(function(q){return new T.Vector2(q[0],q[1])});
    var g=new T.LatheGeometry(pr,18);g.computeVertexNormals();MDV_GEOS.pithos=g;
  }
  var rad=U.radiales, N=rad.length, dA=Math.PI*2/N, r=37.05, y=U.placeH+MD_TROT_H, g0=null;
  rad.forEach(function(a,k){
    // (trois jarres au milieu de chaque arc, entre deux colonnes)
    [-.06,0,.06].forEach(function(d,i){
      var b=a+dA/2+d+.03, x=Math.cos(b)*r, z=Math.sin(b)*r, s=.92+((k*3+i)%3)*.07;if(!mdeLibre(S,x,z,.42))return;
      var g=I.groupe(x,z,1.2,70), gT=g0||(g0=I.groupe(0,0,40,1e9));
      I.poser(gT,mdvT(I,'pithos','enduit'),mdvMatM(x,y,z,b,s,s,s,m4),mdvC(MDV_TERRE));
      [.52,.8,1.08].forEach(function(h,j){var rr=[.47,.49,.47][j]*2*s;I.poser(g,mdvT(I,'anneau','enduit'),mdvMatE({x:x,z:z,h:y+h*s,ry:0},0,0,0,0,Math.PI/2,0,rr,rr,rr*.7,m4),mdvC(0x8E4A2C))});
      S.cols.push({x:x,z:z,r:.5*s,h:1.6*s})});
  });
}

MD_CROCHETS.construit.push(function(S){try{mdArianeEntree(S);mdArianeFrise(S);mdArianeFaire(S);mdCnossosPithoi(S)}catch(e){console.warn('Ariane :',e)}});
MD_CROCHETS.pret.push(function(S){mdArianeLire(S)});
MD_CROCHETS.image.push(function(S,dt){mdArianeFrame(S,dt)});
