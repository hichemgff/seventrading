/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — la nature (outils/monde/) : les arbres (kit « Stylized Nature », CC0, Quaternius) en trois
   niveaux de détail — le modèle complet près de soi (il fait de l'ombre, son feuillage bouge au vent), un modèle
   allégé au-delà de 50 m, et au loin un portrait du même arbre peint une fois au chargement, toujours tourné vers
   la caméra. Des buissons, des rochers, des fougères ; et autour du personnage, l'herbe et les fleurs.
   ══════════════════════════════════════════════════════════════════════ */
var MDN_TYPES=['CommonTree_3','CommonTree_5','Pine_2','Pine_5'];
/* Planter la nature d'une île : forêts (par taches), pins sur la montagne, feuillus sur le plateau, buissons, rochers
   sur les pentes et la plage ; jamais sur une rue, un trottoir ni un pont. */
function mdNaturePlanter(S){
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
          A.push({t:t,x:x,y:h-.1,z:z,s:(t.indexOf('Pine')===0?1.45:1.3)*(.8+rnd()*.45),r:rnd()*6.28})}
        else if(k<.75)mdNatPoser(S,rnd()<.5?'Fern_1':'Bush_Common',x,h,z,rnd);
        else if(k<.8)mdNatPoser(S,'rocher',x,h,z,rnd);
      }else{
        if(k<.07)A.push({t:rnd()<.7?'CommonTree_3':'CommonTree_5',x:x,y:h-.1,z:z,s:1.3*(.8+rnd()*.45),r:rnd()*6.28});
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
    I.poser(g,nom,mdvMatM(x,h-.25*sc,z,rnd()*6.28,sc,sc*(.6+rnd()*.5),sc,m4));if(sc>.9)S.cols.push({x:x,z:z,r:1.2*sc,h:1.6*sc});return}
  var g2=I.groupe(x,z,1.5,nom.indexOf('Bush')===0?75:55), s=.8+rnd()*.5;
  I.poser(g2,nom,mdvMatM(x,h-.05,z,rnd()*6.28,s,s,s,m4));
}

/* ── La forêt : trois niveaux de détail, refaits quand la caméra a bougé. ── */
function MdForet(S){
  var T=THREE, M=mdVilleMats(S.env);
  this.S=S;this.L=S.arbres||[];this.cx=1e9;this.cz=1e9;this.t=0;
  var self=this;this.ty={};
  MDN_TYPES.forEach(function(t){
    var e={pres:mdnInstances(S,t,self.L.length,true),loin:mdnInstances(S,t+'_loin',self.L.length,true)};
    self.ty[t]=e;
  });
  this.portraits=mdnPortraits(S);
  this.bb=mdnPanneaux(S,this.L.length,this.portraits);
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
  while(dims.length<4)dims.push(new T.Vector3(1,1,0));
  var mat=new T.ShaderMaterial({
    uniforms:Object.assign(T.UniformsUtils.merge([T.UniformsLib.fog]),{tAtlas:{value:P.tex},uDims:{value:dims},uLum:{value:new T.Color(1,1,1)}}),
    vertexShader:['attribute vec4 aPos;attribute float aTyp;uniform vec3 uDims[4];varying vec2 vUv;','#include <fog_pars_vertex>','void main(){',
      ' int t=int(aTyp+.5); vec3 d=uDims[0]; if(t==1)d=uDims[1]; else if(t==2)d=uDims[2]; else if(t==3)d=uDims[3];',
      ' float s=aPos.w; vec3 base=aPos.xyz+vec3(0.,d.z*s,0.);',
      ' vec3 cr=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));',
      ' vec3 w=base+cr*(position.x*d.x*s)+vec3(0.,position.y*d.y*s,0.);',
      ' vUv=vec2((uv.x+float(t))/4.,uv.y*.5+.25);',
      ' vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;','#include <fog_vertex>','}'].join('\n'),
    fragmentShader:['uniform sampler2D tAtlas;uniform vec3 uLum;varying vec2 vUv;','#include <fog_pars_fragment>','void main(){vec4 c=texture2D(tAtlas,vUv);if(c.a<.45)discard;gl_FragColor=vec4(c.rgb*uLum,1.);','#include <fog_fragment>','}'].join('\n'),
    fog:true
  });
  var mesh=new T.Mesh(ig,mat);mesh.frustumCulled=false;mesh.name='mdn-panneaux';S.scene.add(mesh);
  var o={mesh:{set count(n){ig.instanceCount=n},get count(){return ig.instanceCount}},pos:pos,typ:typ,aPos:aPos,aTyp:aTyp,mat:mat,m:mesh};
  return o;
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
