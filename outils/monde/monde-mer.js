/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — la mer (outils/monde/) : nager et piloter les yachts (choix de l'utilisateur : « j'aimerais
   pouvoir conduire les yachts et nager aussi »).
   Nager : on entre dans la mer depuis une plage (on y marche tant qu'on a pied, on nage au-delà de 1,15 m de fond)
   ou l'on saute d'un quai, d'un ponton — jamais par-dessus le garde-corps d'un pont. On nage en surface (Maj : plus
   vite), sous les ponts, jusqu'au large de l'archipel ; on ressort sur une plage ou en remontant sur un ponton (à
   moins de 1,35 m au-dessus de l'eau) ; un quai trop haut ne se grimpe pas.
   Piloter : E à côté d'un bateau de la marina (depuis son ponton, ou à la nage) pour prendre la barre ; Z / S les gaz
   et la marche arrière, Q / D la barre, Maj la pleine puissance, E pour lâcher la barre — près d'un ponton ou d'un quai
   on y descend, au large on plonge. Une conduite de bateau : il met du temps à prendre de la vitesse, ne tourne bien
   qu'en avançant (au ralenti, un peu, grâce au propulseur d'étrave), répond à la barre avec retard, glisse en virage,
   se cabre en accélérant ; il ne passe ni sur un haut-fond (son tirant d'eau), ni sous un pont, ni à travers un ponton
   ou un autre bateau. Laissé au large, il dérive jusqu'à s'arrêter, et l'on peut y remonter à la nage.
   Les autres traders te voient nager (« nage », « flotte ») et piloter (« b:<bateau>.<vitesse> » dans le champ g de
   monde/{uid}, la position étant celle du bateau ; la règle Firestore ne change pas).
   ══════════════════════════════════════════════════════════════════════ */
// À partir de quelle profondeur on nage (m), et la hauteur du personnage dans l'eau : en nageant, le corps à
// l'horizontale à fleur d'eau ; sur place, debout dans l'eau jusqu'aux épaules (mesuré sur les deux animations).
var MD_NAGE_PROF=1.15, MD_NAGE_Y=-1.05, MD_NAGE_Y_PLACE=-1.32;
function mdNageR(){return MD_ANNEAU+MD_ILE_R*1.6+110}
/* Le sol sous les pieds : un tablier (dans l'eau, seulement s'il est à portée de main), la terre, ou la mer (on y
   marche tant qu'on a pied, on y nage au-delà). */
function mdSolPied(S,x,z,y0,eau){
  var W=S.W, t=mdHaut(W,x,z), p=mdSurPont(W,x,z);
  if(p&&p.y>t-.2&&(!eau||p.y<y0+2.4))return {y:p.y,pont:true,ok:true,P:p.P};
  if(t>.35){var tr=mdTrottoir(W,x,z);return {y:t+(tr?MD_TROT_H:0),pont:false,ok:true,trottoir:tr}}
  var R=mdNageR();if(x*x+z*z>R*R)return {ok:false,large:true};
  return {y:Math.max(t,MD_NAGE_Y),ok:true,eau:true,nage:t<-MD_NAGE_PROF,t:t};
}

/* ── Les bateaux : leurs mesures, leur nom, ce qu'ils savent faire ── */
function mdBateauDim(N){var ty=N.n.userData.type, B=ty&&typeof MDB!=='undefined'&&MDB&&MDB[ty];return B?{L:B.L,l:B.l,h:B.h,ty:ty}:{L:N.L0||20,l:(N.L0||20)/4.3,h:(N.L0||20)*.3,ty:null}}
function mdBateauNom(N){var ty=N.n.userData.type;return ty==='Superyacht'?'Superyacht':/^Voilier/.test(ty||'')?'Voilier':'Yacht à moteur'}
// Vitesse de pointe (m/s), accélération (m/s²), marche arrière, virage (rad/s à pleine barre), propulseur d'étrave,
// tirant d'eau (m), tirant d'air (m).
function mdBateauC(N){
  var d=mdBateauDim(N), ty=d.ty||'';
  if(ty==='Superyacht')return {vmax:11,acc:.9,vrev:2.2,tour:.17,etrave:.05,tirant:2.9,air:d.h};
  if(/^Voilier/.test(ty))return {vmax:7.5,acc:1,vrev:1.8,tour:.3,etrave:.06,tirant:2.45,air:d.h};
  return {vmax:15,acc:1.7,vrev:2.6,tour:.26,etrave:.08,tirant:2.6,air:d.h};
}
/* Le poste de barre : le pont le plus haut où l'on tienne debout, au-dessus du milieu (le flybridge d'un yacht) ou à
   l'arrière d'un voilier (son cockpit) — cherché une fois par modèle dans les triangles de la coque. */
function mdBarrePoste(N){
  var d=mdBateauDim(N), B=d.ty&&MDB&&MDB[d.ty];
  if(B&&B.barre)return B.barre;
  var res={x:0,y:Math.min(2.2,d.h*.3),z:-d.L*.3};
  if(!B){return res}
  var zs=d.ty==='Superyacht'?[.02,-.06,-.14,-.4]:/^Voilier/.test(d.ty)?[-.4,-.36,-.44,-.3]:[.06,0,-.08,-.4];
  for(var i=0;i<zs.length;i++){var y=mdBateauPont(B,0,zs[i]*d.L,d.h-1.2);if(y!=null){res={x:0,y:y,z:zs[i]*d.L};break}}
  B.barre=res;return res;
}
/* La hauteur du pont en (x, z) : le plus haut triangle tourné vers le ciel sous ymax (les mâts, les antennes exclus).
   Les sommets sont quantifiés (meshopt) : three.js r128 ne les dénormalise pas, on le fait ici. */
function mdBateauPont(B,x,z,ymax){
  var T=THREE, best=null;
  if(!B.tris){B.tris=[];var v=new T.Vector3();
    B.prims.forEach(function(p){var a=p.geo.attributes.position;if(!a)return;var ix=p.geo.index, arr=a.isInterleavedBufferAttribute?a.data.array:a.array, k=1;
      if(a.normalized){k=arr instanceof Int16Array?1/32767:arr instanceof Uint16Array?1/65535:arr instanceof Int8Array?1/127:arr instanceof Uint8Array?1/255:1}
      var n=a.count, P=new Float32Array(n*3);
      for(var i=0;i<n;i++){v.set(a.getX(i)*k,a.getY(i)*k,a.getZ(i)*k).applyMatrix4(p.m);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z}
      B.tris.push({P:P,I:ix?ix.array:null,n:ix?ix.count:n})})}
  B.tris.forEach(function(t){
    var P=t.P, I=t.I;
    for(var f=0;f<t.n;f+=3){var a=I?I[f]:f, b=I?I[f+1]:f+1, c=I?I[f+2]:f+2;
      var ax=P[a*3],ay=P[a*3+1],az=P[a*3+2], bx=P[b*3],by=P[b*3+1],bz=P[b*3+2], cx=P[c*3],cy=P[c*3+1],cz=P[c*3+2];
      if(x<Math.min(ax,bx,cx)||x>Math.max(ax,bx,cx)||z<Math.min(az,bz,cz)||z>Math.max(az,bz,cz))continue;
      var d=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(d)<1e-9)continue;
      var l1=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/d, l2=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/d, l3=1-l1-l2;
      if(l1<0||l2<0||l3<0)continue;
      var y=l1*ay+l2*by+l3*cy;if(y>ymax||(best!=null&&y<=best))continue;
      // La normale : un sol, pas une paroi.
      var ux=bx-ax,uy=by-ay,uz=bz-az, wx=cx-ax,wy=cy-ay,wz=cz-az, nx=uy*wz-uz*wy, ny=uz*wx-ux*wz, nz=ux*wy-uy*wx, nl=Math.hypot(nx,ny,nz)||1;
      if(Math.abs(ny/nl)<.8)continue;
      best=y;
    }
  });
  return best;
}

/* ── Le nageur ne traverse pas les coques ── */
function mdBateauxRepousse(S,Q,m){
  (S.navires||[]).forEach(function(N){
    var n=N.n, dx=Q.x-n.position.x, dz=Q.z-n.position.z;if(dx*dx+dz*dz>3600)return;
    var d=mdBateauDim(N), c=Math.cos(n.rotation.y), s=Math.sin(n.rotation.y), lx=dx*c-dz*s, lz=dx*s+dz*c, hx=d.l/2+m, hz=d.L/2+m;
    if(Math.abs(lx)>=hx||Math.abs(lz)>=hz)return;
    if(hx-Math.abs(lx)<hz-Math.abs(lz))lx=(lx<0?-1:1)*hx;else lz=(lz<0?-1:1)*hz;
    Q.x=n.position.x+lx*c+lz*s;Q.z=n.position.z-lx*s+lz*c;
  });
}
/* Le bateau qu'on peut prendre : à quai (ou laissé au large), à moins de 3 m de son bord, depuis un ponton, un quai
   bas ou à la nage. */
function mdBateauProche(S){
  var P=S.p;if(P.y>2.6)return null;
  var best=null, dm=3.2;
  (S.navires||[]).forEach(function(N){if(!(N.quai||N.libre)||N.distant)return;
    var n=N.n, d=mdBateauDim(N), c=Math.cos(n.rotation.y), s=Math.sin(n.rotation.y), dx=P.x-n.position.x, dz=P.z-n.position.z;
    var lx=dx*c-dz*s, lz=dx*s+dz*c, e=Math.hypot(Math.max(0,Math.abs(lx)-d.l/2),Math.max(0,Math.abs(lz)-d.L/2));
    if(e<dm){dm=e;best=N}});
  return best;
}
function mdBateauInvite(S,N){
  mdInvite(S,'<b>'+mdE(mdBateauNom(N))+'</b><span>'+(N.libre?'Laissé ici':'Amarré à la marina')+'</span><button type="button" class="md-btn" onclick="mdInteragir()"><kbd>E</kbd>Prendre la barre</button>');
}

/* ── Les ronds dans l'eau : une éclaboussure quand on plonge, le sillage d'un nageur ou d'un bateau ── */
function mdEclabousser(S,x,z,k){
  var T=THREE, R=S.ronds;
  if(!R){
    var cv=document.createElement('canvas');cv.width=cv.height=128;var g=cv.getContext('2d'), gr=g.createRadialGradient(64,64,0,64,64,64);
    gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,0)');gr.addColorStop(.74,'rgba(255,255,255,.55)');gr.addColorStop(.86,'rgba(255,255,255,.22)');gr.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=gr;g.fillRect(0,0,128,128);var tex=new T.CanvasTexture(cv);
    R=S.ronds={i:0,l:[]};
    var geo=new T.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2);
    for(var i=0;i<14;i++){var m=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,color:0xE8F1F2,transparent:true,depthWrite:false,opacity:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6}));
      m.visible=false;m.renderOrder=3;m.frustumCulled=false;S.scene.add(m);R.l.push({m:m,t:9,k:1})}
  }
  var o=R.l[R.i++%R.l.length];o.m.position.set(x,.03,z);o.t=0;o.k=k||1;o.m.visible=true;o.m.scale.set(.01,1,.01);
}
function mdRondsMaj(S,dt){
  var R=S.ronds;if(!R)return;
  R.l.forEach(function(o){if(!o.m.visible)return;o.t+=dt;var f=o.t/(1.2+o.k*.6);if(f>=1){o.m.visible=false;return}
    var s=(1+f*4)*o.k;o.m.scale.set(s,1,s);o.m.material.opacity=(1-f)*(1-f)*(o.k<.7?.35:.7)});
}

/* ── Prendre la barre, la lâcher ── */
function mdBarrePrendre(S,N){
  if(!N||S.barre||S.mode!=='marche')return;
  if(S.vh&&S.vh.moi)return;
  var n=N.n, d=mdBateauDim(N);
  N.quai=false;N.libre=false;N.pilote=true;n.rotation.order='YXZ';
  S.barre={N:N,x:n.position.x,z:n.position.z,ry:n.rotation.y,v:N.vDerive||0,vl:0,w:0,rl:0,tg:0,choc:0,poste:mdBarrePoste(N),d:d,C:mdBateauC(N),sillage:0,info:0};
  // Tout de suite debout au poste (sans attendre l'image suivante : le réseau, l'invite, la caméra le voient déjà).
  var P=S.p, po=S.barre.poste, st=MDM_T||(MDM_T={v:new THREE.Vector3()});n.updateMatrix();n.updateMatrixWorld(true);
  st.v.set(po.x,po.y,po.z).applyMatrix4(n.matrixWorld);P.x=st.v.x;P.y=st.v.y;P.z=st.v.z;P.ry=n.rotation.y;
  P.nage=false;P.mouille=false;P.v=0;P.vy=0;P.sol=true;S.geste=null;
  S.camYaw=n.rotation.y+Math.PI;S.camLache=0;S.camDist=Math.max(S.camDist,9);
  mdInvite(S,null);S.proche=null;S.vhProche=null;S.batProche=null;
  mdBarreHud(S,true);
  if(typeof mdReseauPousser==='function')mdReseauPousser(S,true);
}
function mdBarreQuitter(S,force){
  var B=S.barre;if(!B)return;
  if(!force&&Math.abs(B.v)>3.5){mdBarreInfo(S,'Ralentis pour lâcher la barre');return}
  var N=B.N, n=N.n, d=B.d, P=S.p, c=Math.cos(B.ry), s=Math.sin(B.ry), pose=null;
  // Un ponton, un quai bas ou une plage le long du bord (bâbord, tribord, la poupe) : on y descend.
  var essais=[];[1,-1].forEach(function(sg){[0,.25,-.25,.4,-.4].forEach(function(f){essais.push([sg*(d.l/2+1.2),f*d.L])})});essais.push([0,-(d.L/2+1.2)]);
  for(var i=0;i<essais.length&&!pose;i++){var lx=essais[i][0], lz=essais[i][1], x=B.x+lx*c+lz*s, z=B.z-lx*s+lz*c, so=mdSolPied(S,x,z,2,false);
    if(so.ok&&!so.eau&&so.y<3.2){var libre=true, ob=mdObstacles(S,x,z);for(var k=0;k<ob.length;k++)if(!ob[k].off&&so.y<mdHautObs(S,ob[k])-.2&&mdDedans(ob[k],x,z,1.05))libre=false;if(libre)pose={x:x,z:z,y:so.y,eau:false}}}
  // Sinon, on plonge depuis le bord, du côté où il y a de l'eau.
  if(!pose)for(var j=0;j<2&&!pose;j++){var sg=j?-1:1, x2=B.x+sg*(d.l/2+1.4)*c, z2=B.z-sg*(d.l/2+1.4)*s, s2=mdSolPied(S,x2,z2,MD_NAGE_Y,true);if(s2.ok&&s2.eau)pose={x:x2,z:z2,y:s2.nage?MD_NAGE_Y:s2.y,eau:true,nage:s2.nage}}
  if(!pose&&force)pose={x:B.x,z:B.z,y:MD_NAGE_Y,eau:true,nage:true};
  if(!pose){mdBarreInfo(S,'Pas de place pour descendre ici');return}
  // Le bateau reste là, il dérive jusqu'à s'arrêter.
  N.pilote=false;N.libre=true;N.vDerive=B.v;N.ryD=B.ry;N.xD=B.x;N.zD=B.z;N.wD=B.w;
  S.barre=null;
  P.x=pose.x;P.z=pose.z;P.vy=0;P.v=0;P.ry=B.ry;
  if(pose.eau&&pose.nage){P.y=MD_NAGE_Y;P.nage=true;P.sol=true;mdEclabousser(S,P.x,P.z,1.8)}
  else if(pose.eau){P.y=pose.y;P.mouille=true;P.sol=true}
  else{P.y=pose.y+.6;P.sol=false}
  S.moi.quaternion.set(0,0,0,1);S.moi.rotation.set(0,P.ry,0);S.camDist=Math.min(S.camDist,9);
  mdBarreHud(S,false);
  if(typeof mdReseauPousser==='function')mdReseauPousser(S,true);
}

/* ── Piloter ── */
var MDM_T=null;
function mdPiloter(S,dt){
  var B=S.barre, N=B.N, n=N.n, d=B.d, C=B.C, K=S.cle, j=S.joy, W=S.W, t=S.t;
  var gaz=K.av?1:0, rec=K.ar?1:0, bar=(K.g?1:0)-(K.d?1:0);
  if(j){gaz=Math.min(1,Math.max(0,-j.y*1.25));rec=Math.min(1,Math.max(0,j.y*1.25));bar=-j.x}
  var v=B.v, vmax=C.vmax*(K.run?1.15:1), v0=v;
  // Les gaz, la marche arrière ; l'eau freine (en proportion du carré de la vitesse, davantage moteur coupé).
  if(gaz>0)v+=C.acc*gaz*Math.max(.04,1-Math.pow(Math.max(0,v)/vmax,2))*dt*(v<0?2.2:1);
  if(rec>0){if(v>.3)v=Math.max(0,v-C.acc*1.3*rec*dt);else v=Math.max(-C.vrev,v-C.acc*.5*rec*dt)}
  var fr=(gaz||rec?0:.1)+.012*v*v;v=v>0?Math.max(0,v-fr*dt):Math.min(0,v+fr*dt);
  // La barre : le bateau ne tourne bien qu'en avançant ; il répond avec retard ; à reculons, la barre s'inverse.
  var wc=bar*(C.etrave+C.tour*Math.min(1,Math.abs(v)/5))*(v<-.2?-1:1);
  B.w+=(wc-B.w)*Math.min(1,dt*1.15);
  var ry=B.ry+B.w*dt;
  // La dérive : en virage il glisse vers l'extérieur, puis l'eau l'amortit.
  B.vl+=(-B.w*v*.3-B.vl*1.3)*dt;
  var hx=Math.sin(ry), hz=Math.cos(ry), lx=Math.cos(ry), lz=-Math.sin(ry);
  var nx=B.x+(hx*v+lx*B.vl)*dt, nz=B.z+(hz*v+lz*B.vl)*dt, pb=mdBateauBloque(S,B,nx,nz,ry);
  // Déjà coincé (un bateau amarré sur un fond juste) : il peut se dégager, jamais s'enfoncer davantage.
  if(pb){var n0=mdBateauBloque(S,B,B.x,B.z,B.ry,true);if(n0>0&&mdBateauBloque(S,B,nx,nz,ry,true)<=n0)pb=''}
  if(!pb){B.x=nx;B.z=nz;B.ry=ry}
  else{
    if(mdBateauBloque(S,B,B.x,B.z,ry,true)<=mdBateauBloque(S,B,B.x,B.z,B.ry,true))B.ry=ry;
    if(!(B.choc>0)){v=-v*.25;B.choc=.5;mdBarreInfo(S,pb)}else v*=.5;
    B.vl=0;B.w*=.4;
  }
  B.choc=Math.max(0,B.choc-dt);B.v=v;
  // L'assiette : il se cabre en accélérant et à pleine vitesse, s'incline dans le virage, et la houle le berce.
  var acc=(v-v0)/Math.max(dt,1e-3);
  B.tg+=(-(Math.min(.045,Math.max(0,v)*.0032)+Math.max(-.01,Math.min(.02,acc*.012)))-B.tg)*Math.min(1,dt*2);
  B.rl+=(Math.max(-.07,Math.min(.07,-B.w*v*.03))-B.rl)*Math.min(1,dt*2);
  var houle=Math.sin(t*1.1+N.ph)*.06+Math.sin(t*.63+N.ph*2)*.03;
  n.position.set(B.x,houle,B.z);n.rotation.set(B.tg+Math.sin(t*.7+N.ph)*.008,B.ry,B.rl+Math.sin(t*.9+N.ph)*.012,'YXZ');
  n.updateMatrix();n.updateMatrixWorld(true);
  // Le sillage : des ronds à la poupe, plus serrés à pleine vitesse.
  B.sillage-=dt;
  if(Math.abs(v)>1.2&&B.sillage<=0){B.sillage=Math.max(.12,.5-Math.abs(v)*.03);var px=B.x-hx*d.L*.48, pz=B.z-hz*d.L*.48;mdEclabousser(S,px,pz,.8+Math.min(1.6,Math.abs(v)*.1))}
  // Le pilote, debout à la barre.
  var P=S.p, st=MDM_T||(MDM_T={v:new THREE.Vector3()});
  st.v.set(B.poste.x,B.poste.y,B.poste.z).applyMatrix4(n.matrixWorld);
  P.x=st.v.x;P.y=st.v.y;P.z=st.v.z;P.ry=B.ry;P.v=0;P.vy=0;P.sol=true;P.nage=false;P.mouille=false;
  S.moi.quaternion.copy(n.quaternion);
  // La caméra : derrière le bateau (elle s'y remet seule quand tu ne regardes plus autour), plus loin pour un grand.
  S.camLache=(S.camLache||0)+dt;
  if(S.camLache>1.5){var cy=B.ry+Math.PI+(v<-.8?Math.PI:0), dy=((cy-S.camYaw+Math.PI*3)%(Math.PI*2))-Math.PI;S.camYaw+=dy*Math.min(1,dt*(.9+Math.abs(v)*.05))}
  mdCamSuivre(S,dt,B.x,P.y+1.4,B.z,Math.max(10,d.L*.95+4)+Math.min(4,Math.abs(v)*.2),.24);
  mdBarreHudMaj(S,v);
  var il=mdIleDe(W,B.x,B.z), z0='En mer'+(il?' · '+(il.hub?'La Cité du Trésor':il.nom):'');
  if(z0!==S.zone){S.zone=z0;var ze=document.getElementById('md-zone');if(ze)ze.textContent=z0}
}
/* Le bateau peut-il être en (x, z), cap ry ? Sinon, pourquoi : un haut-fond, un pont, un ponton, un autre bateau,
   le large. On regarde la proue, la poupe et les flancs ; compter = le nombre de points qui touchent (pour se dégager). */
var MDM_PTS=[[0,.5],[.32,.32],[-.32,.32],[.5,0],[-.5,0],[.45,-.3],[-.45,-.3],[.4,-.5],[-.4,-.5],[0,-.5]];
function mdBateauBloque(S,B,x,z,ry,compter){
  var W=S.W, d=B.d, C=B.C, c=Math.cos(ry), s=Math.sin(ry), R=mdNageR()-20, pts=MDM_PTS, nb=0;
  for(var i=0;i<pts.length;i++){
    var lx=pts[i][0]*d.l, lz=pts[i][1]*d.L, px=x+lx*c+lz*s, pz=z-lx*s+lz*c, pq='';
    if(px*px+pz*pz>R*R)pq='Le large, plus loin, est trop loin';
    else if(mdHaut(W,px,pz)>-(C.tirant+.25))pq='Pas assez de fond ici';
    else{var p=mdSurPont(W,px,pz);if(p)pq=p.P.type==='ponton'?'Attention au ponton':'Le pont est trop bas pour passer'}
    if(pq){if(!compter)return pq;nb++}
  }
  if(compter)return nb;
  // Les autres bateaux (et les piles des ponts).
  var Nm=B.N;
  for(var k=0;k<S.navires.length;k++){var N=S.navires[k];if(N===Nm)continue;var n=N.n, dx=x-n.position.x, dz=z-n.position.z;if(dx*dx+dz*dz>Math.pow(d.L+60,2))continue;
    var e=mdBateauDim(N), c2=Math.cos(n.rotation.y), s2=Math.sin(n.rotation.y);
    for(var q=0;q<pts.length;q++){var lx2=pts[q][0]*d.l, lz2=pts[q][1]*d.L, qx=x+lx2*c+lz2*s-n.position.x, qz=z-lx2*s+lz2*c-n.position.z;
      var ux=qx*c2-qz*s2, uz=qx*s2+qz*c2;if(Math.abs(ux)<e.l/2+.4&&Math.abs(uz)<e.L/2+.4)return 'Attention à l’autre bateau'}}
  var ob=mdObstacles(S,x,z);for(var o=0;o<ob.length;o++){var b=ob[o];if(b.y0==null||b.off)continue;if(Math.hypot(b.x-x,b.z-z)<b.r+d.l*.5)return 'Attention aux piles du pont'}
  return '';
}
/* Un bateau laissé au large dérive jusqu'à s'arrêter (et ne traverse rien non plus). */
function mdBateauxLibres(S,dt){
  (S.navires||[]).forEach(function(N){
    if(!N.libre||N.distant)return;var n=N.n, t=S.t;
    if(Math.abs(N.vDerive||0)>.02){
      var v=N.vDerive, f=.1+.012*v*v;v=v>0?Math.max(0,v-f*dt):Math.min(0,v+f*dt);N.wD=(N.wD||0)*(1-Math.min(1,dt*.8));N.ryD+=N.wD*dt;
      var nx=N.xD+Math.sin(N.ryD)*v*dt, nz=N.zD+Math.cos(N.ryD)*v*dt;
      if(!mdBateauBloque(S,{N:N,d:mdBateauDim(N),C:mdBateauC(N)},nx,nz,N.ryD)){N.xD=nx;N.zD=nz}else v=0;
      N.vDerive=v;
    }
    n.position.set(N.xD,Math.sin(t*1.1+N.ph)*.06,N.zD);n.rotation.set(Math.sin(t*.7+N.ph)*.008,N.ryD,Math.sin(t*.9+N.ph)*.012,'YXZ');
  });
}

/* ── Le tableau de bord du bateau (le même cadran que celui des véhicules : la vitesse en nœuds) ── */
function mdBarreInfo(S,txt){var h=document.getElementById('md-vh');if(!h)return;var i=h.querySelector('.md-vh-i');if(!i)return;i.textContent=txt;i.classList.add('on');clearTimeout(S.vhInfoT);S.vhInfoT=setTimeout(function(){i.classList.remove('on')},1800)}
function mdBarreHud(S,on){
  var h=document.getElementById('md-vh'), md=document.getElementById('md');if(!h)return;
  if(!on){h.classList.remove('on');if(md)md.classList.remove('md-au-volant');return}
  h.innerHTML='<div class="md-vh-c"><b id="md-vh-v">0</b><em>nœuds</em></div><div class="md-vh-n"><b>'+mdE(mdBateauNom(S.barre.N))+'</b><span><kbd>Z</kbd><kbd>S</kbd> gaz · <kbd>Q</kbd><kbd>D</kbd> barre · <kbd>Maj</kbd> pleine puissance</span></div>'
    +'<button type="button" class="md-btn" onclick="mdInteragir()"><kbd>E</kbd>Lâcher la barre</button><i class="md-vh-i"></i>';
  h.classList.add('on');if(md)md.classList.add('md-au-volant');
}
function mdBarreHudMaj(S,v){var b=document.getElementById('md-vh-v');if(!b)return;var k=String(Math.round(Math.abs(v)*1.944));if(b.textContent!==k)b.textContent=k;var c=document.querySelector('#md-vh .md-vh-c');if(c)c.style.setProperty('--p',Math.min(1,Math.abs(v)/(S.barre.C.vmax*1.15)).toFixed(3))}

/* ── Le réseau : ton bateau (sa place, son cap ; ton personnage à la barre), ta nage ── */
function mdBarreCode(S){var B=S.barre;if(!B)return '';var i=S.navires.indexOf(B.N);return i<0?'':'b:'+i+'.'+Math.round(B.v*10)/10}
function mdBarreLire(g){var m=/^b:(\d+)\.?(-?[\d.]+)?$/.exec(String(g||''));return m?{i:+m[1],v:+(m[2]||0)}:null}
function mdBarreAutre(S,o,dt){
  var L=mdBarreLire(o.g), N=L&&S.navires[L.i];
  if(!N||!N.amarre||(S.barre&&S.barre.N===N)){if(o.bat)mdBarreAutreFin(S,o);return false}
  if(o.bat&&o.bat!==N)mdBarreAutreFin(S,o);
  if(!o.bat){o.bat=N;N.distant=o.uid;N.quai=false;N.libre=false;N.n.rotation.order='YXZ'}
  var n=N.n, t=S.t;
  n.position.set(o.x,Math.sin(t*1.1+N.ph)*.06,o.z);n.rotation.set(Math.sin(t*.7+N.ph)*.008,o.r,Math.sin(t*.9+N.ph)*.012,'YXZ');
  n.updateMatrix();n.updateMatrixWorld(true);
  var po=mdBarrePoste(N), st=MDM_T||(MDM_T={v:new THREE.Vector3()});
  st.v.set(po.x,po.y,po.z).applyMatrix4(n.matrixWorld);o.obj.position.copy(st.v);o.obj.quaternion.copy(n.quaternion);
  return true;
}
// Il a lâché la barre (ou il est parti) : chez toi, son bateau retourne à sa place.
function mdBarreAutreFin(S,o){
  var N=o.bat;o.bat=null;if(!N)return;N.distant=null;
  if(N.amarre){N.quai=true;N.libre=false;N.n.position.set(N.amarre.x,0,N.amarre.z);N.n.rotation.set(0,N.amarre.ry,0)}
  o.obj.quaternion.set(0,0,0,1);
}
function mdNageCode(S){var P=S.p;return P.nage?(P.v>.25?'nage':'flotte'):''}
