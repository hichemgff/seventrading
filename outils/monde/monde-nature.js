/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — la nature (outils/monde/) : les arbres (kit « Stylized Nature », CC0, Quaternius) en trois
   niveaux de détail — le modèle complet près de soi (il fait de l'ombre, son feuillage bouge au vent), un modèle
   allégé au-delà de 50 m, et au loin un portrait du même arbre peint une fois au chargement, toujours tourné vers
   la caméra. Des buissons, des rochers, des fougères ; et autour du personnage, l'herbe et les fleurs.
   ══════════════════════════════════════════════════════════════════════ */
var MDN_TYPES=['CommonTree_3','CommonTree_5','Pine_2','Pine_5','Cypres','PinParasol'];
/* Le cyprès de Méditerranée (fait en code : aucun kit libre n'en a) — une flamme vert sombre, étroite et haute, le
   feuillage dense en touffes (un relief calculé, des creux plus sombres peints dans les sommets : ils se voient aussi
   dans son portrait lointain), un tronc court. Deux niveaux, comme les arbres du kit : « Cypres » et « Cypres_loin ».
   À l'échelle 1,3 (celle des platanes), il fait 9 m. */
function mdnCypresPreparer(){
  if(!MDV||MDV.pieces.Cypres)return;
  var T=THREE, H=7, Rm=.72, y0=.42;
  var h=function(a,b){var s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)};
  var bruit=function(x,y){var ix=Math.floor(x), iy=Math.floor(y), fx=x-ix, fy=y-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
    var a=h(ix,iy),b=h(ix+1,iy),c=h(ix,iy+1),d=h(ix+1,iy+1);return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy};
  var faire=function(nr,nv){
    var pos=[], col=[], idx=[];
    for(var j=0;j<=nv;j++){
      var t=j/nv, y=y0+(H-y0)*t, prof=Math.pow(Math.max(0,Math.sin(Math.PI*Math.min(1,Math.pow(t,.7)))),.85);
      for(var i=0;i<=nr;i++){
        var a=i/nr*Math.PI*2, ca=Math.cos(a), sa=Math.sin(a);
        // (des touffes : le bord ondule, plus fort au milieu de la flamme ; une légère courbure du fût)
        var n=bruit(ca*1.3+3+t*2,sa*1.3+3+y*.8)*.72+bruit(ca*2.6+9,sa*2.6+y*1.7)*.28, r=Rm*prof*(.84+.32*n)+(t>=1?0:.02);
        var lx=.08*Math.sin(y*.45);
        pos.push(ca*r+lx,y,sa*r);
        // (le vert du cyprès, plus sombre dans les creux et vers le bas, un peu plus clair au soleil du haut)
        var k=(.74+.32*n)*(.84+.22*t);col.push(.12*k,.21*k,.11*k);
      }
    }
    for(var j2=0;j2<nv;j2++)for(var i2=0;i2<nr;i2++){var A=j2*(nr+1)+i2, B=A+1, C=A+nr+1, D=C+1;idx.push(A,C,B,B,C,D)}
    var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(new Array(pos.length/3*2).fill(0),2));g.setIndex(idx);g.computeVertexNormals();return g;
  };
  var tronc=new T.CylinderGeometry(.09,.13,y0+.5,7);tronc.translate(0,(y0+.5)/2,0);
  var id=new T.Matrix4();
  [['Cypres',faire(18,30),true],['Cypres_loin',faire(8,10),false]].forEach(function(q){
    var prims=[{geo:q[1],mat:'cypres',m:id.clone()}];if(q[2])prims.unshift({geo:tronc,mat:'ecorce',m:id.clone()});
    var box=new T.Box3();prims.forEach(function(p){p.geo.computeBoundingBox();box.union(p.geo.boundingBox)});
    MDV.pieces[q[0]]={nom:q[0],prims:prims,box:box};
  });
  // Le pin parasol (le pin pignon des rivages de la Méditerranée) : un long fût nu qui penche un peu, des maîtresses
  // branches qui s'ouvrent en éventail, et la couronne large et plate, en nuage de touffes (une au milieu, six autour,
  // bombées dessus, presque plates dessous, plus sombres à l'ombre). À l'échelle 1,3 : 9 m de haut, 9 m de large.
  var Hc=5.6, tete=.35, rr=function(){var s=0;return function(){s++;return h(s*1.7,31.3)}}();
  var touffes=[[tete,Hc+.32,0,1.95,.68,1.95]];
  for(var k=0;k<6;k++){var aT=k/6*Math.PI*2+(rr()-.5)*.55, dT=1.55+rr()*.5;
    touffes.push([tete+Math.cos(aT)*dT,Hc+(rr()-.45)*.36,Math.sin(aT)*dT,1.15+rr()*.4,.5+rr()*.14,1.15+rr()*.4])}
  var couronne=function(nr,nv){
    var pos=[], col=[], idx=[];
    touffes.forEach(function(P,pi){var o=pos.length/3;
      for(var j=0;j<=nv;j++){var ph=j/nv*Math.PI, cy=-Math.cos(ph), sr=Math.sin(ph);
        for(var i=0;i<=nr;i++){var a=i/nr*Math.PI*2, ca=Math.cos(a), sa=Math.sin(a);
          var n=bruit(ca*1.7+pi*3.1+5,sa*1.7+pi*1.3+cy*1.2+5)*.6+bruit(ca*3.6+pi*7+11,sa*3.6+cy*2.4+11)*.4, f=.8+.36*n;
          // (le dessus bombé par touffes, le dessous presque plat)
          pos.push(P[0]+ca*sr*P[3]*f,P[1]+cy*P[4]*(cy<0?.5:1)*(.86+.28*n),P[2]+sa*sr*P[5]*f);
          var k2=(.6+.45*n)*(cy>0?.84+.3*cy:.6);col.push(.15*k2,.25*k2,.12*k2)}}
      for(var j2=0;j2<nv;j2++)for(var i2=0;i2<nr;i2++){var A=o+j2*(nr+1)+i2, B=A+1, C=A+nr+1, D=C+1;idx.push(A,C,B,B,C,D)}});
    var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(new Array(pos.length/3*2).fill(0),2));g.setIndex(idx);g.computeVertexNormals();return g;
  };
  var branche=function(x0,y0,z0,x1,y1,z1,r0,r1,seg){
    var dx=x1-x0, dy=y1-y0, dz=z1-z0, L=Math.hypot(dx,dy,dz), c=new T.CylinderGeometry(r1,r0,L,seg);c.translate(0,L/2,0);
    c.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(dx/L,dy/L,dz/L))));c.translate(x0,y0,z0);return c};
  var fut=function(seg){
    // (le fût penché et ses branches, une vers chaque touffe du tour, un seul maillage d'écorce)
    var parts=[], f=new T.CylinderGeometry(.13,.2,Hc+.1,seg);f.translate(0,(Hc+.1)/2,0);
    var pos=f.attributes.position;for(var i=0;i<pos.count;i++){var y=pos.getY(i);pos.setX(i,pos.getX(i)+tete*Math.pow(y/Hc,1.6))}
    parts.push(f);
    touffes.slice(1).forEach(function(P,i){var y0=Hc-1.25+(i%3)*.22, x0=tete*Math.pow(y0/Hc,1.6);
      parts.push(branche(x0,y0,0,tete+(P[0]-tete)*.72,P[1]-.28,P[2]*.72,.09,.04,Math.max(4,seg-3)))});
    var P2=[], UV=[], I2=[], o=0;parts.forEach(function(g){var gp=g.attributes.position, gu=g.attributes.uv, gi=g.index.array;for(var i=0;i<gp.count;i++){P2.push(gp.getX(i),gp.getY(i),gp.getZ(i));UV.push(gu.getX(i)*2,gu.getY(i)*4)}for(var k=0;k<gi.length;k++)I2.push(gi[k]+o);o+=gp.count});
    var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P2,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setIndex(I2);g.computeVertexNormals();return g;
  };
  [['PinParasol',couronne(14,8),fut(8)],['PinParasol_loin',couronne(8,5),fut(5)]].forEach(function(q){
    var prims=[{geo:q[2],mat:'ecorce',m:id.clone()},{geo:q[1],mat:'cypres',m:id.clone()}];
    var box=new T.Box3();prims.forEach(function(p){p.geo.computeBoundingBox();box.union(p.geo.boundingBox)});
    MDV.pieces[q[0]]={nom:q[0],prims:prims,box:box};
  });
}
/* Le sol le plus bas sous un pied de rayon r (le centre et six points autour) : sur une pente, un tronc, un buisson ou un
   rocher posé là touche le sol côté aval (il s'enfonce un peu côté amont, ce qui ne se voit pas). */
function mdSolMin(W,x,z,r){var h=mdHaut(W,x,z);for(var k=0;k<6;k++){var a=k/6*Math.PI*2;h=Math.min(h,mdHaut(W,x+Math.cos(a)*r,z+Math.sin(a)*r))}return h}
/* Planter la nature d'une île : forêts (par taches), pins sur la montagne, feuillus sur le plateau, buissons, rochers
   sur les pentes et la plage ; jamais sur une rue, un trottoir ni un pont. */
function mdNaturePlanter(S){
  mdnCypresPreparer();
  var W=S.W, rnd=mdAlea(4207), A=S.arbres=S.arbres||[], I=S.inst, m4=new THREE.Matrix4();
  W.iles.forEach(function(il){
    var U=il.urb, n=2600, g=null, gn=0;
    for(var i=0;i<n;i++){
      var a=rnd()*Math.PI*2, r=Math.sqrt(rnd())*il.R*1.05, x=il.x+Math.cos(a)*r, z=il.z+Math.sin(a)*r;
      var h=mdHaut(W,x,z);if(h<.7)continue;
      if(mdDistVille(U,x,z)<4)continue;
      if(mdSurPont(W,x,z))continue;
      var pente=Math.abs(mdHaut(W,x+1.5,z)-h)+Math.abs(mdHaut(W,x,z+1.5)-h);
      var foret=mdFbm(x*.018+il.seed%13,z*.018+il.seed%7);
      var k=rnd();
      if(h<1.8){if(k<.05)mdNatPoser(S,'rocher',x,h,z,rnd);else if(k<.12)mdNatPoser(S,'Grass_Wispy_Short',x,h,z,rnd);continue}
      if(pente>2.4){if(k<.35)mdNatPoser(S,'rocher',x,h,z,rnd);continue}
      if(foret>.12||h>9){
        if(k<.55){var t=h>8?(rnd()<.75?(rnd()<.5?'Pine_2':'Pine_5'):'CommonTree_3'):(rnd()<.6?'CommonTree_3':(rnd()<.6?'CommonTree_5':'Pine_5'));
          var sA=(t.indexOf('Pine')===0?1.45:1.3)*(.8+rnd()*.45);A.push({t:t,x:x,y:mdSolMin(W,x,z,.36*sA)-.08,z:z,s:sA,r:rnd()*6.28})}
        else if(k<.75)mdNatPoser(S,rnd()<.5?'Fern_1':'Bush_Common',x,h,z,rnd);
        else if(k<.8)mdNatPoser(S,'rocher',x,h,z,rnd);
      }else{
        if(k<.07){var sB=1.3*(.8+rnd()*.45), tB=rnd();A.push({t:tB<.35?'Cypres':tB<.55?'PinParasol':tB<.85?'CommonTree_3':'CommonTree_5',x:x,y:mdSolMin(W,x,z,.36*sB)-.08,z:z,s:sB,r:rnd()*6.28})}
        else if(k<.2)mdNatPoser(S,rnd()<.4?'Bush_Common_Flowers':'Bush_Common',x,h,z,rnd);
        else if(k<.27)mdNatPoser(S,rnd()<.5?'Flower_3_Group':'Flower_4_Group',x,h,z,rnd);
        else if(k<.3)mdNatPoser(S,'rocher',x,h,z,rnd);
      }
    }
  });
  // Les squares : les parcelles libres de la ville deviennent des jardins (pelouse, arbres, bancs, massifs).
  (S.squares||[]).forEach(function(L){
    var g=I.groupe(L.x,L.z,9,85), c=Math.cos(L.ry), s=Math.sin(L.ry), lr=mdAlea(mdHash(L.x+','+L.z));
    var at=function(lx,lz){return {x:L.x+lx*c+lz*s,z:L.z-lx*s+lz*c}};
    I.poser(g,'#c_vert_pelouse',mdvMatM(L.x,L.h-.12,L.z,L.ry,L.w-.6,.3,L.d-.6,m4));
    [[-3,-3],[3,3],[3,-3]].forEach(function(q){var p=at(q[0]+(lr()-.5),q[1]+(lr()-.5));A.push({t:lr()<.6?'CommonTree_3':'CommonTree_5',x:p.x,y:L.h,z:p.z,s:1.2+lr()*.4,r:lr()*6.28});S.cols.push({x:p.x,z:p.z,r:.35,h:8})});
    [[-3.5,2.5],[2.5,-3.8]].forEach(function(q){var p=at(q[0],q[1]);I.poser(g,lr()<.5?'Bush_Common_Flowers':'Bush_Common',mdvMatM(p.x,L.h+.03,p.z,lr()*6,1.1,1.1,1.1,m4))});
    var b=at(0,-1);mdBanc(S,I,g,b.x,L.h+.03,b.z,L.ry);
  });
}
function mdNatPoser(S,nom,x,h,z,rnd){
  var I=S.inst, m4=new THREE.Matrix4();
  if(nom==='rocher'){nom='Rock_Medium_'+(1+Math.floor(rnd()*3));var sc=.6+rnd()*1.6, g=I.groupe(x,z,2*sc,130);
    I.poser(g,nom,mdvMatM(x,Math.min(h,mdSolMin(S.W,x,z,.7*sc))-.25*sc,z,rnd()*6.28,sc,sc*(.6+rnd()*.5),sc,m4));if(sc>.9)S.cols.push({x:x,z:z,r:1.2*sc,h:1.6*sc});return}
  var g2=I.groupe(x,z,1.5,nom.indexOf('Bush')===0?75:55), s=.8+rnd()*.5;
  I.poser(g2,nom,mdvMatM(x,mdSolMin(S.W,x,z,nom.indexOf('Bush')===0?.45*s:.2*s)-.05,z,rnd()*6.28,s,s,s,m4));
}

/* ── La forêt : trois niveaux de détail, refaits quand la caméra a bougé. ── */
function MdForet(S){
  var T=THREE, M=mdVilleMats(S.env);
  this.S=S;this.L=S.arbres||[];this.cx=1e9;this.cz=1e9;this.t=0;
  // (de la place pour les arbres que le trader plante en embellissant sa ville : monde-deco.js)
  var self=this, cap=this.L.length+(typeof MDD_RESERVE==='number'?MDD_RESERVE:0);this.ty={};this.cap=cap;
  MDN_TYPES.forEach(function(t){
    var e={pres:mdnInstances(S,t,cap,true),loin:mdnInstances(S,t+'_loin',cap,true)};
    self.ty[t]=e;
  });
  this.portraits=mdnPortraits(S);
  this.bb=mdnPanneaux(S,cap,this.portraits);
}
function mdnInstances(S,nom,cap,ombre){
  var T=THREE, P=MDV&&MDV.pieces[nom];if(!P)return null;
  var M=mdVilleMats(S.env), arr=new Float32Array(Math.max(1,cap)*16), attr=new T.InstancedBufferAttribute(arr,16);attr.setUsage(T.DynamicDrawUsage);
  var meshes=P.prims.map(function(pr){
    var mat=M[pr.mat]||M.feuilles, m=new T.InstancedMesh(pr.geo,mat,Math.max(1,cap));
    m.instanceMatrix=attr;m.count=0;m.frustumCulled=false;m.castShadow=!!ombre;m.receiveShadow=true;
    if(mat.alphaTest)m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:mat.map,alphaTest:mat.alphaTest});
    S.scene.add(m);return m;
  });
  return {arr:arr,attr:attr,meshes:meshes,pm:P.prims[0].m,n:0};
}
MdForet.prototype.maj=function(cam,dt,force){
  this.t-=dt;var dx=cam.x-this.cx, dz=cam.z-this.cz;
  if(!force&&this.t>0&&dx*dx+dz*dz<16)return;
  this.t=.3;this.cx=cam.x;this.cz=cam.z;
  var T=THREE, m=MDN_M||(MDN_M=new T.Matrix4()), q=MDN_Q||(MDN_Q=new T.Quaternion()), v=MDN_V||(MDN_V=new T.Vector3()), sc=MDN_SC||(MDN_SC=new T.Vector3()), mm=MDN_MM||(MDN_MM=new T.Matrix4());
  var self=this, cy=Math.max(0,cam.y-30);
  for(var k in this.ty){var e=this.ty[k];if(e.pres)e.pres.n=0;if(e.loin)e.loin.n=0}
  var bb=this.bb, nb=0;
  for(var i=0;i<this.L.length;i++){
    var a=this.L[i], d=Math.hypot(a.x-cam.x,a.z-cam.z,cy), e2=this.ty[a.t];if(!e2)continue;
    var niv=d<32?e2.pres:(d<95?e2.loin:null);
    if(niv){m.compose(v.set(a.x,a.y,a.z),q.setFromAxisAngle(MDN_Y||(MDN_Y=new T.Vector3(0,1,0)),a.r),sc.set(a.s,a.s,a.s));mm.multiplyMatrices(m,niv.pm);niv.arr.set(mm.elements,niv.n*16);niv.n++}
    else if(bb){bb.pos[nb*4]=a.x;bb.pos[nb*4+1]=a.y;bb.pos[nb*4+2]=a.z;bb.pos[nb*4+3]=a.s;bb.typ[nb]=MDN_TYPES.indexOf(a.t)+(a.r%1)*.0;nb++}
  }
  for(var k2 in this.ty){var e3=this.ty[k2];[e3.pres,e3.loin].forEach(function(n){if(!n)return;n.meshes.forEach(function(ms){ms.count=n.n});n.attr.needsUpdate=true;n.attr.updateRange={offset:0,count:n.n*16}})}
  if(bb){bb.mesh.count=nb;bb.aPos.needsUpdate=true;bb.aPos.updateRange={offset:0,count:nb*4};bb.aTyp.needsUpdate=true;bb.aTyp.updateRange={offset:0,count:nb}}
};
var MDN_M=null,MDN_Q=null,MDN_V=null,MDN_SC=null,MDN_MM=null,MDN_Y=null;
/* Les portraits des arbres : chaque essence, peinte de face sous une lumière douce, dans une planche 1024 × 256. */
function mdnPortraits(S){
  var T=THREE, r=S.renderer;if(!r||!MDV)return null;
  var N=MDN_TYPES.length, cw=256, rt=new T.WebGLRenderTarget(cw*N,cw*2,{format:T.RGBAFormat});
  var sc=new T.Scene();sc.add(new T.HemisphereLight(0xffffff,0x7a7a70,1.25));var dl=new T.DirectionalLight(0xffffff,1.6);dl.position.set(.4,1,.8);sc.add(dl);
  var M=mdVilleMats(S.env), boites=[];
  var cam=new T.OrthographicCamera(-1,1,1,-1,.1,100);
  var ancien=r.getRenderTarget(), ac=r.getClearColor(new T.Color()).clone(), aa=r.getClearAlpha();
  r.setRenderTarget(rt);r.setClearColor(0x000000,0);r.clear();
  MDN_TYPES.forEach(function(t,i){
    var P=MDV.pieces[t];if(!P)return;
    var g=new T.Group();P.prims.forEach(function(pr){var mat=(M[pr.mat]||M.feuilles).clone();mat.envMap=null;mat.onBeforeCompile=function(){};var me=new T.Mesh(pr.geo,mat);me.applyMatrix4(pr.m);g.add(me)});
    sc.add(g);
    var b=P.box, w=Math.max(b.max.x-b.min.x,b.max.z-b.min.z)*1.04, h=(b.max.y-b.min.y)*1.04, cx=(b.max.x+b.min.x)/2;
    var sz=Math.max(w,h);
    cam.left=cx-sz/2;cam.right=cx+sz/2;cam.bottom=b.min.y;cam.top=b.min.y+sz;cam.position.set(0,0,40);cam.lookAt(0,0,0);cam.updateProjectionMatrix();
    // La case de l'essence, et dedans le portrait aux proportions (la largeur = la hauteur). Le cadre se pose sur la
    // cible elle-même : setViewport de la toile serait multiplié par la densité de l'écran.
    rt.viewport.set(i*cw,cw/2,cw,cw);rt.scissor.set(i*cw,0,cw,cw*2);rt.scissorTest=true;r.setRenderTarget(rt);r.render(sc,cam);
    boites.push({w:sz,h:sz,y0:b.min.y});
    sc.remove(g);
  });
  rt.scissorTest=false;rt.viewport.set(0,0,cw*N,cw*2);r.setRenderTarget(ancien);r.setClearColor(ac,aa);
  rt.texture.encoding=T.sRGBEncoding;
  return {tex:rt.texture,rt:rt,boites:boites};
}
/* Les panneaux lointains : un quad par arbre, tourné vers la caméra autour de la verticale. */
function mdnPanneaux(S,cap,P){
  if(!P)return null;
  var T=THREE, N=MDN_TYPES.length, g=new T.PlaneGeometry(1,1);g.translate(0,.5,0);
  var ig=new T.InstancedBufferGeometry();ig.index=g.index;ig.attributes.position=g.attributes.position;ig.attributes.uv=g.attributes.uv;
  var pos=new Float32Array(Math.max(1,cap)*4), typ=new Float32Array(Math.max(1,cap));
  var aPos=new T.InstancedBufferAttribute(pos,4), aTyp=new T.InstancedBufferAttribute(typ,1);aPos.setUsage(T.DynamicDrawUsage);aTyp.setUsage(T.DynamicDrawUsage);
  ig.setAttribute('aPos',aPos);ig.setAttribute('aTyp',aTyp);ig.instanceCount=0;
  var dims=P.boites.map(function(b){return new T.Vector3(b.w,b.h,b.y0)});
  while(dims.length<N)dims.push(new T.Vector3(1,1,0));
  var mat=new T.ShaderMaterial({
    uniforms:Object.assign(T.UniformsUtils.merge([T.UniformsLib.fog]),{tAtlas:{value:P.tex},uDims:{value:dims},uLum:{value:new T.Color(1,1,1)}}),
    vertexShader:['attribute vec4 aPos;attribute float aTyp;uniform vec3 uDims['+N+'];varying vec2 vUv;','#include <fog_pars_vertex>','void main(){',
      ' int t=int(aTyp+.5); vec3 d=uDims[0];'+dims.slice(1).map(function(_,i){return ' if(t=='+(i+1)+')d=uDims['+(i+1)+'];'}).join(''),
      ' float s=aPos.w; vec3 base=aPos.xyz+vec3(0.,d.z*s,0.);',
      ' vec3 cr=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));',
      ' vec3 w=base+cr*(position.x*d.x*s)+vec3(0.,position.y*d.y*s,0.);',
      ' vUv=vec2((uv.x+float(t))/'+N+'.,uv.y*.5+.25);',
      ' vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;','#include <fog_vertex>','}'].join('\n'),
    fragmentShader:['uniform sampler2D tAtlas;uniform vec3 uLum;varying vec2 vUv;','#include <fog_pars_fragment>','void main(){vec4 c=texture2D(tAtlas,vUv);if(c.a<.45)discard;gl_FragColor=vec4(c.rgb*uLum,1.);','#include <fog_fragment>','}'].join('\n'),
    fog:true
  });
  var mesh=new T.Mesh(ig,mat);mesh.frustumCulled=false;mesh.name='mdn-panneaux';S.scene.add(mesh);
  var o={mesh:{set count(n){ig.instanceCount=n},get count(){return ig.instanceCount}},pos:pos,typ:typ,aPos:aPos,aTyp:aTyp,mat:mat,m:mesh};
  return o;
}

/* ── Les feuilles mortes : au pied des feuillus (trottoirs, places, squares, bois), plus nombreuses en automne (le mois
   de Paris), posées sur le sol réel (trottoir compris), chacune sa forme, sa teinte et son angle. Un seul dessin pour
   toutes ; elles s'effacent au-delà de 45 m (plus loin elles ne feraient que scintiller). ── */
var MDN_SAISON=[.35,.25,.12,.06,.05,.05,.08,.14,.45,1,1,.55];
function mdFeuillesAtlas(){
  var T=THREE, cv=document.createElement('canvas');cv.width=256;cv.height=64;var x=cv.getContext('2d');
  // Quatre feuilles claires (la teinte vient de chaque exemplaire) : platane (cinq lobes), ovale, chêne, recroquevillée.
  var lobes=function(cx,cy,R,n,prof){x.beginPath();for(var k=0;k<=n*16;k++){var a=k/(n*16)*Math.PI*2-Math.PI/2, f=1-prof*Math.pow(Math.abs(Math.sin(a*n/2)),.7), r=R*f*(a>Math.PI*.3&&a<Math.PI*.7?.75:1);x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}x.closePath();x.fill()};
  var nerv=function(cx,cy,R){x.strokeStyle='rgba(60,40,20,.55)';x.lineWidth=1.4;x.beginPath();x.moveTo(cx,cy+R*.95);x.lineTo(cx,cy-R*.8);[-.9,-.4,.4,.9].forEach(function(a){x.moveTo(cx,cy+R*.1);x.lineTo(cx+Math.sin(a)*R*.75,cy-Math.cos(a)*R*.6)});x.stroke()};
  x.fillStyle='#e8e2d6';lobes(32,34,25,5,.38);nerv(32,34,25);
  x.fillStyle='#ece6da';x.beginPath();x.ellipse(96,32,12,26,.3,0,Math.PI*2);x.fill();nerv(96,32,24);
  x.fillStyle='#e4ddd0';lobes(160,33,24,9,.22);nerv(160,33,22);
  x.fillStyle='#ded7ca';x.beginPath();x.ellipse(224,32,22,13,-.5,0,Math.PI*2);x.fill();x.fillStyle='rgba(70,45,25,.35)';x.beginPath();x.ellipse(228,30,12,6,-.5,0,Math.PI*2);x.fill();
  var t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t;
}
function mdFeuilles(S){
  var T=THREE, W=S.W, A=S.arbres||[], r=mdAlea(9091), mois=0;
  try{mois=(typeof parisNow==='function'?parisNow():new Date()).getMonth()}catch(_){mois=new Date().getMonth()}
  var k=MDN_SAISON[mois]||.3, pos=[];
  A.forEach(function(a){
    if(a.t.indexOf('CommonTree')!==0)return;
    var n=Math.round((a.ville?24:9)*k*(.6+r()*.8));
    for(var i=0;i<n;i++){
      var ang=r()*Math.PI*2, d=Math.sqrt(r())*(a.ville?3.4:4.2)*(a.s/1.3), x=a.x+Math.cos(ang)*d, z=a.z+Math.sin(ang)*d;
      var so=mdSolMarche(W,x,z);if(!so.ok||so.y<.4)continue;
      pos.push(x,so.y+.012,z,r()*6.28,.085+r()*.075,Math.floor(r()*4));
    }
  });
  var n=pos.length/6;if(!n)return null;
  var g=new T.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);
  var cases=new Float32Array(n);
  var m=new T.MeshStandardMaterial({map:mdFeuillesAtlas(),alphaTest:.5,side:T.DoubleSide,roughness:.86,metalness:0,envMap:S.env,envMapIntensity:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  m.onBeforeCompile=function(sh){
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aFe;')
      .replace('#include <uv_vertex>','#include <uv_vertex>\n#ifdef USE_UV\nvUv.x=(vUv.x+aFe)*.25;\n#endif')
      .replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 mdO=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz;transformed*=1.-smoothstep(32.,45.,distance(mdO,cameraPosition));}');
  };
  m.customProgramCacheKey=function(){return 'mdn-feuilles'};
  var im=new T.InstancedMesh(g,m,n), M=new T.Matrix4(), q=new T.Quaternion(), e=new T.Euler(), v=new T.Vector3(), sc=new T.Vector3(), c=new T.Color();
  var teintes=[0x8C5A2C,0xB9852F,0x9E4720,0xCFA43C,0x6E4A26,0x7C8236,0xA8662A];
  for(var j=0;j<n;j++){var o=j*6;e.set((r()-.5)*.35,pos[o+3],(r()-.5)*.35,'YXZ');q.setFromEuler(e);v.set(pos[o],pos[o+1],pos[o+2]);sc.set(pos[o+4],1,pos[o+4]*(.8+r()*.4));
    M.compose(v,q,sc);im.setMatrixAt(j,M);c.setHex(teintes[Math.floor(r()*teintes.length)]).convertSRGBToLinear();im.setColorAt(j,c);cases[j]=pos[o+5]}
  g.setAttribute('aFe',new T.InstancedBufferAttribute(cases,1));
  im.frustumCulled=false;im.receiveShadow=true;im.castShadow=false;im.name='mdn-feuilles';S.scene.add(im);S.feuilles=im;
  return im;
}

/* ── L'herbe et les fleurs autour du personnage (40 m), sur une grille stable : rien ne bouge quand on avance. ── */
function MdHerbe(S){
  var T=THREE;this.S=S;this.cx=1e9;this.cz=1e9;this.ty={};var self=this;
  [['Grass_Common_Short',2600],['Grass_Common_Tall',900],['Grass_Wispy_Short',900],['Flower_3_Group',260],['Fern_1',260]].forEach(function(q){self.ty[q[0]]=mdnInstances(S,q[0],q[1],false)});
}
MdHerbe.prototype.maj=function(cam,force){
  var dx=cam.x-this.cx, dz=cam.z-this.cz;if(!force&&dx*dx+dz*dz<36)return;
  this.cx=cam.x;this.cz=cam.z;
  var T=THREE, W=this.S.W, m=new T.Matrix4(), mm=new T.Matrix4(), q=new T.Quaternion(), v=new T.Vector3(), sc=new T.Vector3(), Y=new T.Vector3(0,1,0), self=this;
  for(var k in this.ty)if(this.ty[k])this.ty[k].n=0;
  var R=40, p=2, i0=Math.floor((cam.x-R)/p), i1=Math.floor((cam.x+R)/p), j0=Math.floor((cam.z-R)/p), j1=Math.floor((cam.z+R)/p);
  for(var i=i0;i<=i1;i++)for(var j=j0;j<=j1;j++){
    var hx=mdHash2(i*.731,j*.917), hz=mdHash2(i*1.37,j*.613), x=(i+hx)*p, z=(j+hz)*p;
    var d=Math.hypot(x-cam.x,z-cam.z);if(d>R)continue;
    var il=mdIleDe(W,x,z);if(!il||il.hub)continue;
    var h=mdHaut(W,x,z);if(h<1.9)continue;
    if(mdDistVille(il.urb,x,z)<2)continue;
    var dens=mdFbm(x*.05,z*.05)*.5+.5, r=mdHash2(i*3.1,j*2.7);
    if(r>.35+dens*.5)continue;
    var nom=r<.05?(mdHash2(i,j)<.5?'Flower_3_Group':'Fern_1'):(r<.22?'Grass_Common_Short':(r<.3?'Grass_Common_Tall':'Grass_Wispy_Short'));
    if(h>14&&nom.indexOf('Flower')===0)nom='Grass_Wispy_Short';
    var e=this.ty[nom];if(!e||e.n*16>=e.arr.length)continue;
    var s=.7+mdHash2(j*.3,i*.7)*.6;
    m.compose(v.set(x,h-.05,z),q.setFromAxisAngle(Y,r*40),sc.set(s,s*(.8+hz*.4),s));mm.multiplyMatrices(m,e.pm);e.arr.set(mm.elements,e.n*16);e.n++;
  }
  for(var k2 in this.ty){var e2=this.ty[k2];if(!e2)continue;e2.meshes.forEach(function(ms){ms.count=e2.n});e2.attr.needsUpdate=true;e2.attr.updateRange={offset:0,count:e2.n*16}}
};
