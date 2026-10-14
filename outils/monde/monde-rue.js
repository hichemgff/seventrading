/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — la rue antique (outils/monde/) : les voies dallées de grandes pierres de basalte (comme à
   Pompéi : des dalles polygonales, les ornières que les roues des chars y ont creusées, les flaques entre les pierres
   quand il pleut), les trottoirs de dalles de pierre à bordure (15 cm), les places de marbre, la promenade du quai, les
   ponts de pierre en arches (et leurs parapets), les passerelles et les pontons de bois, et la vie de la rue : les
   candélabres de bronze à feu (ils éclairent pour de bon la nuit), les arbres d'alignement, les bancs de marbre, les
   bornes, les fontaines.
   ══════════════════════════════════════════════════════════════════════ */

/* Un petit constructeur de géométrie : on y empile des triangles, puis on fait un BufferGeometry. */
function MdGeo(){this.p=[];this.n=[];this.u=[];this.r=[];this.i=[]}
MdGeo.prototype.v=function(x,y,z,nx,ny,nz,s,t,a,b,c){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.u.push(s,t);this.r.push(a||0,b||0,c||0);return this.p.length/3-1};
MdGeo.prototype.tri=function(a,b,c){this.i.push(a,b,c)};
MdGeo.prototype.quad=function(a,b,c,d){this.i.push(a,b,c,a,c,d)};
MdGeo.prototype.geo=function(){
  var T=THREE, g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('aR',new T.Float32BufferAttribute(this.r,3));
  g.setIndex(this.p.length/3>65535?new T.Uint32BufferAttribute(this.i,1):new T.Uint16BufferAttribute(this.i,1));
  g.computeBoundingSphere();return g;
};
/* Une bande le long d'une ligne (points {x,y,z}) : demi-largeur hw, type de voie ; s le long, t en travers. */
MdGeo.prototype.bande=function(pts,hw,type,L0){
  var s=L0||0, prev=null, L=0, k;
  for(k=1;k<pts.length;k++)L+=Math.hypot(pts[k].x-pts[k-1].x,pts[k].z-pts[k-1].z);
  for(k=0;k<pts.length;k++){
    // (un point peut porter sa tangente : un arc, pour que deux arcs bout à bout se raccordent sans fente)
    var a=pts[Math.max(0,k-1)], b=pts[Math.min(pts.length-1,k+1)], q=pts[k], dx=q.tx!=null?q.tx:b.x-a.x, dz=q.tz!=null?q.tz:b.z-a.z, l=Math.hypot(dx,dz)||1, lx=-dz/l, lz=dx/l;
    if(k>0)s+=Math.hypot(q.x-pts[k-1].x,q.z-pts[k-1].z);
    var i0=this.v(q.x+lx*hw,q.y,q.z+lz*hw,0,1,0,s,hw,L,hw,type), i1=this.v(q.x-lx*hw,q.y,q.z-lz*hw,0,1,0,s,-hw,L,hw,type);
    if(prev)this.quad(prev[0],i0,i1,prev[1]);
    prev=[i0,i1];
  }
};
/* Une dalle (trottoir, place) : un contour fermé (sens trigonométrique vu du dessus), extrudé de y0 à y1. */
MdGeo.prototype.dalle=function(cont,y0,y1){
  var n=cont.length, c={x:0,z:0}, top=[], k;
  cont.forEach(function(q){c.x+=q.x/n;c.z+=q.z/n});
  var ic=this.v(c.x,y1,c.z,0,1,0,c.x,c.z,1,0,0);
  for(k=0;k<n;k++)top.push(this.v(cont[k].x,y1,cont[k].z,0,1,0,cont[k].x,cont[k].z,1,0,0));
  for(k=0;k<n;k++)this.tri(ic,top[(k+1)%n],top[k]);
  this.bord(cont,y0,y1);
};
/* Une dalle en couronne (deux arcs) : plus juste qu'un éventail pour les îlots courbes de l'étoile. */
MdGeo.prototype.dalleArc=function(ext,int,y0,y1){
  var n=ext.length, A=[], B=[], k;
  for(k=0;k<n;k++){A.push(this.v(ext[k].x,y1,ext[k].z,0,1,0,ext[k].x,ext[k].z,1,0,0));B.push(this.v(int[k].x,y1,int[k].z,0,1,0,int[k].x,int[k].z,1,0,0))}
  for(k=0;k<n-1;k++)this.quad(B[k],B[k+1],A[k+1],A[k]);
  this.bord(ext.concat(int.slice().reverse()),y0,y1);
};
MdGeo.prototype.bord=function(cont,y0,y1){
  var n=cont.length;
  for(var k=0;k<n;k++){var a=cont[k], b=cont[(k+1)%n], dx=b.x-a.x, dz=b.z-a.z, l=Math.hypot(dx,dz)||1, nx=dz/l, nz=-dx/l;
    var i0=this.v(a.x,y0,a.z,nx,0,nz,0,0,0,0,0), i1=this.v(b.x,y0,b.z,nx,0,nz,l,0,0,0,0), i2=this.v(b.x,y1,b.z,nx,0,nz,l,y1-y0,0,0,0), i3=this.v(a.x,y1,a.z,nx,0,nz,0,y1-y0,0,0,0);
    this.quad(i0,i3,i2,i1)}
};

/* ── Les matières de la rue ── */
var MDR_MATS=null;
function mdRueMats(env){
  if(MDR_MATS)return MDR_MATS;
  var T=THREE, M={};
  // La voie : des dalles polygonales de basalte (lues deux fois, tournées et à deux échelles, mêlées par un bruit lent :
  // aucune répétition ne se voit), les ornières des roues dans chaque voie, les flaques entre les pierres sous la pluie.
  // aR = (longueur, demi-largeur, type) : 1 = rue, 2 = avenue ou pont, 3 = anneau de la cité, 0 = carrefour.
  M.chaussee=mdvPatch(new T.MeshStandardMaterial({map:mdvTx('voie.jpg',true),normalMap:mdvTx('voie_n.jpg'),roughnessMap:mdvTx('voie_orm.jpg'),roughness:1,metalness:0,envMap:env,envMapIntensity:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}),'voie',function(sh){
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aR;varying vec3 vR;varying vec2 vST;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=aR;vST=uv;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vR;varying vec2 vST;\n'+MDV_PERTURBE+'\nfloat mdRN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5),b=fract(sin(dot(i+vec2(1,0),vec2(127.1,311.7)))*43758.5),c=fract(sin(dot(i+vec2(0,1),vec2(127.1,311.7)))*43758.5),d=fract(sin(dot(i+vec2(1,1),vec2(127.1,311.7)))*43758.5);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}')
      .replace('#include <map_fragment>',[
        'vec2 W2=vMdPos.xz; float t=vST.y, hw=vR.y, ty=floor(vR.z+.5);',
        'vec2 uA=W2*.19, uB=vec2(W2.y,-W2.x)*.153+.37; float bl=smoothstep(.38,.62,mdRN(W2*.045)+.15*(mdRN(W2*.4)-.5));',
        'vec2 mdUv=bl<.5?uA:uB;',
        'vec3 cA=mapTexelToLinear(texture2D(map,uA)).rgb, cB=mapTexelToLinear(texture2D(map,uB)).rgb;',
        'vec3 mdOrm=mix(texture2D(roughnessMap,uA).rgb,texture2D(roughnessMap,uB).rgb,bl);',
        'diffuseColor.rgb*=mix(cA,cB,bl)*1.35*(.9+.2*mdRN(W2*.21+3.))*mix(1.,mdOrm.r,.5);',
        // Les ornières : deux sillons lisses et plus sombres dans chaque voie (à 75 cm du milieu de la voie), effacés au carrefour.
        'float orn=ty>.5?(1.-smoothstep(.05,.22,abs(abs(abs(t)-hw*.5)-.72)))*(.55+.45*mdRN(vec2(vST.x*.08,t))):0.;',
        // (des pierres usées, à peine plus sombres et plus lisses : brillantes, elles prenaient le ciel et passaient pour des
        // bandes peintes)
        'diffuseColor.rgb*=1.-.16*orn;',
        // Les pierres de bordure, plus grandes et plus claires, le long du trottoir.
        'float bord=step(.5,ty)*smoothstep(hw-.36,hw-.32,abs(t));',
        'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.31,.3)*(.85+.3*mdRN(vec2(floor(vST.x/1.1),t))),bord*.85);'].join('\n'))
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mdOrm.g,.66,orn*.55);')
      .replace('#include <normal_fragment_maps>','{vec3 mapN=texture2D(normalMap,mdUv).xyz*2.-1.;mapN.xy*=normalScale;normal=mdPerturbe(-vViewPosition,normal,mapN,faceDirection,mdUv);}\n{float mdF=mdRN(W2*2.6);float mdFl=smoothstep(.55,.78,mdF*.7+mdRN(W2*.21)*.5)+orn*.6;float mdMo=uPluie*(.45+.55*clamp(mdFl,0.,1.));diffuseColor.rgb*=1.-.45*mdMo;roughnessFactor=mix(roughnessFactor,.04,mdMo*clamp(mdFl,0.,1.));}');
  });
  // Les trottoirs et les places : des dalles de pierre (chaque dalle sa nuance), la bordure de pierre sur les côtés.
  var dalle=function(tex,ech,coul){var u={value:parseFloat(ech)};return mdvPatch(new T.MeshStandardMaterial({map:mdvTx(tex,true),normalMap:mdvTx(tex.replace('.jpg','_n.jpg')),roughness:.85,metalness:0,envMap:env,envMapIntensity:1,color:coul||0xffffff}),'dalle',function(sh){
    sh.uniforms.uDalleE=u;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vHaut;').replace('#include <begin_vertex>','#include <begin_vertex>\nvHaut=normal.y;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vHaut;uniform float uDalleE;\n'+MDV_PERTURBE)
      .replace('#include <map_fragment>',['vec2 mdUv=vHaut>.5?vMdPos.xz*uDalleE:vec2(vMdPos.x+vMdPos.z,vMdPos.y)*.8;vec4 mdT=mapTexelToLinear(texture2D(map,mdUv));vec3 mdD=mdT.rgb;',
        'if(vHaut>.5){float hs=mdH1(vec3(floor(vMdPos.xz*.55),3.))*.6+.4*mdH1(vec3(floor(vMdPos.xz*.21),5.));mdD*=(.92+.16*hs);',
        '  vec2 fc=fract(vMdPos.xz*7.)-.5;float gm=step(.982,mdH1(vec3(floor(vMdPos.xz*7.),1.)))*(1.-smoothstep(.12,.2,length(fc)))*(1.-smoothstep(20.,40.,length(vMdPos-cameraPosition)));mdD*=1.-.35*gm;}',
        'diffuseColor.rgb*=vHaut>.5?mdD:vec3(.36,.35,.33)*(.8+.4*mdT.g);'].join('\n'))
      .replace('#include <normal_fragment_maps>','{vec3 mapN=texture2D(normalMap,mdUv).xyz*2.-1.;mapN.xy*=normalScale;normal=mdPerturbe(-vViewPosition,normal,mapN,faceDirection,mdUv);}'+MDV_MOUILLE);
  })};
  M.trottoir=dalle('sol_dalle.jpg','.3',0xEDE7DC);M.trottoir.side=T.DoubleSide;
  M.place=dalle('sol_place.jpg','.24',0xF4EEE4);M.place.side=T.DoubleSide;
  // Les ponts : la maçonnerie de pierre de taille (lue dans le repère du monde).
  M.pont=mdVilleMats(env).maconnerie;
  MDR_MATS=M;return M;
}

/* ── La voirie d'une île en damier : les rues entre les carrefours, les carrefours, l'avenue du pont ; les trottoirs
   de chaque îlot (la place a ses dalles de marbre) et ceux de l'avenue. ── */
function mdVoirieGrille(il,Gc,Gt,Gp){
  var U=il.urb, y=U.placeH+.02, yt=U.placeH+MD_TROT_H, h=MD_RUE/2, T=MD_PAS;
  var P=function(u,v,yy){var q=mdMonde(U,u,v);return {x:q.x,y:yy==null?y:yy,z:q.z}};
  U.rues.forEach(function(R){
    var u0=R.n0.u, v0=R.n0.v, u1=R.n1.u, v1=R.n1.v, du=(u1-u0)/T, dv=(v1-v0)/T;
    Gc.bande([P(u0+du*h,v0+dv*h),P(u1-du*h,v1-dv*h)],h,1);
  });
  Object.keys(U.noeuds).forEach(function(k){var n=U.noeuds[k];Gc.bande([P(n.u-h,n.v),P(n.u+h,n.v)],h,0)});
  var A=U.avenue;
  if(A){Gc.bande([P(A.u0+h,A.v),P(A.u1,A.v)],h,2);
    [-1,1].forEach(function(sg){var o=A.v+sg*(h+MD_TROT/2);Gt.dalle(mdRect(U,(A.u0+h+A.u1)/2,o,(A.u1-A.u0-h)/2,MD_TROT/2),U.placeH-.3,yt)})}
  U.ilots.forEach(function(B){(B.place?Gp:Gt).dalle(mdRect(U,B.u,B.v,MD_ILOT/2,MD_ILOT/2),U.placeH-.3,yt)});
  (U.bandes||[]).forEach(function(R){Gt.dalle(mdRect(U,R.cu,R.cv,R.hu,R.hv),U.placeH-.3,yt)});
}
/* Un rectangle du damier (centre u, v ; demi-tailles) en contour du monde, sens trigonométrique vu du dessus. */
function mdRect(U,u,v,hu,hv){return [[-1,-1],[1,-1],[1,1],[-1,1]].map(function(s){var q=mdMonde(U,u+s[0]*hu,v+s[1]*hv);return {x:q.x,z:q.z}})}
/* ── La voirie de Cnossos, en étoile : les anneaux coupés par les avenues, les avenues entre les anneaux (jusqu'au quai),
   les carrefours ; les îlots courbes, l'agora et la promenade du quai. ── */
function mdVoirieEtoile(il,Gc,Gt,Gp){
  var U=il.urb, E=MD_ETOILE, y=U.placeH+.02, yt=U.placeH+MD_TROT_H, N=U.radiales.length, dA=Math.PI*2/N, ha=E.avenue/2;
  // (chaque point de l'arc porte sa tangente : les morceaux d'un anneau se raccordent sans laisser voir le sol)
  var arc=function(r,a0,a1,yy){var n=Math.max(2,Math.ceil(Math.abs(a1-a0)*r/2.5)), o=[], sg=a1>a0?1:-1;for(var k=0;k<=n;k++){var a=a0+(a1-a0)*k/n;o.push({x:Math.cos(a)*r,y:yy==null?y:yy,z:Math.sin(a)*r,tx:-Math.sin(a)*sg,tz:Math.cos(a)*sg})}return o};
  [E.b1,E.b2,E.quai].forEach(function(A,ai){
    var rc=(A[0]+A[1])/2, hw=(A[1]-A[0])/2;
    U.radiales.forEach(function(a){
      var d0=Math.asin(Math.min(1,(ha)/rc)), a0=a+d0, a1=a+dA-d0;
      Gc.bande(arc(rc,a0,a1),hw,ai===0?3:1);
      Gc.bande(arc(rc,a-d0,a+d0),hw,0);
    });
  });
  U.radiales.forEach(function(a){
    // (une avenue entre deux anneaux s'y engage de 60 cm, 12 mm plus bas : le bord courbe de l'anneau la recouvre, aucune
    // fente entre lui et le bout droit de l'avenue)
    var c=Math.cos(a), s=Math.sin(a), seg=function(r0,r1,ty,yy){Gc.bande([{x:c*r0,y:yy==null?y:yy,z:s*r0},{x:c*r1,y:yy==null?y:yy,z:s*r1}],ha,ty)};
    seg(E.b1[1]-.6,E.b2[0]+.6,1,y-.012);seg(E.b2[1]-.6,E.quai[0]+.6,1,y-.012);
    var rq=mdRayonCote(il,a)-1.5;seg(E.quai[1]-.6,rq,2,y-.012);
  });
  var dalleSect=function(r0,r1,a,yy,surCote){
    // (côté mer, l'avenue se découpe au rayon de la côte : avec r1 = 0, l'arc extérieur partait à un quart de tour et
    // tordait les dalles de la promenade)
    var rn=surCote?mdRayonCote(il,a+dA/2):r1, d0=Math.asin(Math.min(1,ha/r0)), d1=Math.asin(Math.min(1,ha/Math.max(rn,ha))), n=Math.max(4,Math.ceil(dA*rn/(surCote?1.5:3))), ext=[], int=[];
    for(var k=0;k<=n;k++){var f=k/n, ae=a+d1+(dA-2*d1)*f, ai=a+d0+(dA-2*d0)*f, re=surCote?mdRayonCote(il,ae)-.3:r1;
      ext.push({x:Math.cos(ae)*re,z:Math.sin(ae)*re});int.push({x:Math.cos(ai)*r0,z:Math.sin(ai)*r0})}
    Gt.dalleArc(ext,int,U.placeH-.3,yy);
  };
  U.radiales.forEach(function(a){dalleSect(E.b1[1],E.b2[0],a,yt);dalleSect(E.b2[1],E.quai[0],a,yt);dalleSect(E.quai[1],0,a,yt,true)});
  var pl=[];for(var k=0;k<64;k++){var b=-k/64*Math.PI*2;pl.push({x:Math.cos(b)*E.place,z:Math.sin(b)*E.place})}
  Gp.dalle(pl.reverse(),U.placeH-.3,yt);
}

/* ── Les ponts de pierre : un tablier (deux voies dallées, deux trottoirs, deux parapets) porté par des arches. Les piles
   (tous les 15 m, 3 m d'épaisseur) descendent jusqu'au fond ; entre elles, une arche en plein cintre (surbaissée là où le
   tablier est bas), sous laquelle on passe à la nage. Les passerelles de bois entre les îles, les pontons du port. ── */
var MDR_PILE=3, MDR_TRAVEE=15;
function mdPontPiles(P){
  if(P.piles)return P.piles;
  var L=[], s=18;while(s<P.L-10){L.push(s);s+=MDR_TRAVEE}
  P.piles=L;return L;
}
/* Sous le tablier en s : la sous-face de la voûte (l'intrados), ou le fond sur une pile ; ys = la naissance des arches. */
function mdPontIntrados(W,P,s,ys){
  var piles=mdPontPiles(P), appuis=[-9].concat(piles,[P.L+9]), h=MDR_PILE/2;
  for(var i=0;i<appuis.length-1;i++){
    var a=appuis[i]+h, b=appuis[i+1]-h;
    if(s<a||s>b)continue;
    if(i===0&&s<a+1||i===appuis.length-2&&s>b-1)return null;
    var c=b-a, sc=(a+b)/2, yd=Math.min(mdTablier(W,P,Math.max(0,Math.min(P.L,sc))),mdTablier(W,P,Math.max(0,Math.min(P.L,a))),mdTablier(W,P,Math.max(0,Math.min(P.L,b))));
    var fl=Math.max(1,Math.min(c/2,yd-1.1-ys)), R=(c*c/4+fl*fl)/(2*fl), dx=s-sc;
    return ys+Math.sqrt(Math.max(0,R*R-dx*dx))-(R-fl);
  }
  return null;
}
function mdPonts(S,Gc,Gt,I){
  var T=THREE, W=S.W, M=mdRueMats(S.env), m4=new T.Matrix4();
  var corps=new MdGeo();
  W.tous.forEach(function(P){
    var n=Math.max(4,Math.ceil(P.L/2.5)), pts=[];
    for(var k=0;k<=n;k++){var s=k/n*P.L;pts.push({x:P.x0+P.ux*s,y:mdTablier(W,P,s),z:P.z0+P.uz*s,s:s})}
    var lx=-P.uz, lz=P.ux, ry=Math.atan2(P.ux,P.uz);
    var g=I.groupe((P.x0+P.x1)/2,(P.z0+P.z1)/2,P.L/2+6,110), gT=I.groupe((P.x0+P.x1)/2,(P.z0+P.z1)/2,P.L/2+6,1e9);
    if(P.type==='route'){
      Gc.bande(pts.map(function(q){return {x:q.x,y:q.y+.02,z:q.z}}),4,2);
      [-1,1].forEach(function(sg){
        var ext=[], int=[];
        pts.forEach(function(q){ext.push({x:q.x+lx*sg*6,y:q.y,z:q.z+lz*sg*6});int.push({x:q.x+lx*sg*4,y:q.y,z:q.z+lz*sg*4})});
        mdBandeDalle(Gt,sg>0?int:ext,sg>0?ext:int,MD_TROT_H);
      });
      // Les parapets de pierre, segment par segment (ils suivent la bosse du tablier), et leur chaperon.
      for(var k2=0;k2<pts.length-1;k2++){var q=pts[k2], q2=pts[k2+1], mx=(q.x+q2.x)/2, mz=(q.z+q2.z)/2, my=(q.y+q2.y)/2, l=Math.hypot(q2.x-q.x,q2.z-q.z), pe=Math.atan2(q2.y-q.y,l);
        [-1,1].forEach(function(sg){I.poser(gT,mdvT(I,'boite','maconnerie'),mdvMatE({x:0,z:0,h:0,ry:0},mx+lx*sg*5.78,my+MD_TROT_H+.47,mz+lz*sg*5.78,ry,-pe,0,.44,.94,l+.03,m4));
          I.poser(g,mdvT(I,'boite','pierre'),mdvMatE({x:0,z:0,h:0,ry:0},mx+lx*sg*5.78,my+MD_TROT_H+1,mz+lz*sg*5.78,ry,-pe,0,.6,.12,l+.04,m4),mdvC(0xEDE4D2))})}
      // Les candélabres de bronze tous les 24 m, des deux côtés (ils portent les fanions de la firme).
      for(var s2=12;s2<P.L-8;s2+=24){var y2=mdTablier(W,P,s2), x2=P.x0+P.ux*s2, z2=P.z0+P.uz*s2;
        [-1,1].forEach(function(sg){var x=x2+lx*sg*5.25, z=z2+lz*sg*5.25;mdLampadaire(S,I,g,gT,x,y2+MD_TROT_H,z);
          (S.lampesBan=S.lampesBan||[]).push({x:x,z:z,y:y2+MD_TROT_H,tx:-lx*sg,tz:-lz*sg,ux:P.ux,uz:P.uz,ile:P.ile,pont:true})})}
      // Le corps du pont : les faces des tympans, la voûte de chaque arche, les piles jusqu'au fond.
      var ys=.35, dm=.5, prev=null, hl=6.15;
      for(var s3=0;s3<=P.L+1e-6;s3+=dm){
        var s=Math.min(P.L,s3), yd=mdTablier(W,P,s)-.05, x=P.x0+P.ux*s, z=P.z0+P.uz*s, fond=Math.min(-1,mdHaut(W,x,z)-.3), yi=mdPontIntrados(W,P,s,ys);
        var bas=yi==null?fond:Math.min(yi,yd-.5), th=mdHaut(W,x,z);if(th>ys-1)bas=Math.min(bas,th-.6);
        var cur={x:x,z:z,yd:yd,bas:bas,s:s};
        if(prev){[-1,1].forEach(function(sg){var nx=lx*sg, nz=lz*sg;
            var a0=corps.v(prev.x+nx*hl,prev.bas,prev.z+nz*hl,nx,0,nz,0,0,0,0,0), a1=corps.v(cur.x+nx*hl,cur.bas,cur.z+nz*hl,nx,0,nz,0,0,0,0,0),
              a2=corps.v(cur.x+nx*hl,cur.yd,cur.z+nz*hl,nx,0,nz,0,0,0,0,0), a3=corps.v(prev.x+nx*hl,prev.yd,prev.z+nz*hl,nx,0,nz,0,0,0,0,0);
            if(sg>0)corps.quad(a0,a1,a2,a3);else corps.quad(a0,a3,a2,a1)});
          // La sous-face (voûte ou dessous de pile), tournée vers le bas, et les flancs des piles.
          var b0=corps.v(prev.x+lx*hl,prev.bas,prev.z+lz*hl,0,-1,0,0,0,0,0,0), b1=corps.v(cur.x+lx*hl,cur.bas,cur.z+lz*hl,0,-1,0,0,0,0,0,0),
            b2=corps.v(cur.x-lx*hl,cur.bas,cur.z-lz*hl,0,-1,0,0,0,0,0,0), b3=corps.v(prev.x-lx*hl,prev.bas,prev.z-lz*hl,0,-1,0,0,0,0,0,0);
          corps.quad(b0,b3,b2,b1);
          if(Math.abs(cur.bas-prev.bas)>.8){var hi=Math.max(cur.bas,prev.bas), lo=Math.min(cur.bas,prev.bas), xx=cur.bas<prev.bas?cur:prev, sgn=cur.bas<prev.bas?1:-1;
            var c0=corps.v(xx.x+lx*hl,lo,xx.z+lz*hl,-P.ux*sgn,0,-P.uz*sgn,0,0,0,0,0), c1=corps.v(xx.x-lx*hl,lo,xx.z-lz*hl,-P.ux*sgn,0,-P.uz*sgn,0,0,0,0,0),
              c2=corps.v(xx.x-lx*hl,hi,xx.z-lz*hl,-P.ux*sgn,0,-P.uz*sgn,0,0,0,0,0), c3=corps.v(xx.x+lx*hl,hi,xx.z+lz*hl,-P.ux*sgn,0,-P.uz*sgn,0,0,0,0,0);
            corps.quad(c0,c3,c2,c1);corps.quad(c0,c1,c2,c3)}}
        prev=cur;
      }
      // Les piles : un obstacle chacune pour qui nage dessous (on les enjambe en marchant sur le tablier) ; un avant-bec.
      mdPontPiles(P).forEach(function(sp){var x=P.x0+P.ux*sp, z=P.z0+P.uz*sp, fond=Math.min(-1,mdHaut(W,x,z)-.3);
        S.cols.push({x:x,z:z,r:hl+MDR_PILE/2,bx:true,hx:hl+.9,hz:MDR_PILE/2,c:Math.cos(ry),s:Math.sin(ry),y0:fond,h:ys+.8-fond,pile:true});
        [-1,1].forEach(function(sg){I.poser(gT,mdvT(I,'boite','maconnerie'),mdvMatE({x:0,z:0,h:0,ry:0},x+lx*sg*(hl+.45),(fond+ys+1.2)/2,z+lz*sg*(hl+.45),ry+Math.PI/4,0,0,MDR_PILE*.71,ys+1.2-fond,MDR_PILE*.71,m4))})});
    }else{
      // Passerelle ou ponton : un platelage de bois, des garde-corps de bois (le ponton n'en a pas), des pieux.
      var hw=P.l/2;
      for(var k3=0;k3<pts.length-1;k3++){var a=pts[k3], b=pts[k3+1], l2=Math.hypot(b.x-a.x,b.z-a.z), pe2=Math.atan2(b.y-a.y,l2);
        I.poser(g,mdvT(I,'boite','bois'),mdvMatE({x:0,z:0,h:0,ry:0},(a.x+b.x)/2,(a.y+b.y)/2-.1,(a.z+b.z)/2,ry,-pe2,0,P.l,.2,l2+.04,m4),mdvC(0xA48A6A));
        if(P.type==='passerelle')[-1,1].forEach(function(sg){I.poser(g,mdvT(I,'boite','bois'),mdvMatE({x:0,z:0,h:0,ry:0},(a.x+b.x)/2+lx*sg*(hw-.06),(a.y+b.y)/2+1.02,(a.z+b.z)/2+lz*sg*(hw-.06),ry,-pe2,0,.09,.09,l2+.02,m4),mdvC(0x8A6A4A))})}
      for(var k4=0;k4<pts.length;k4+=2){var q4=pts[k4];
        if(P.type==='passerelle')[-1,1].forEach(function(sg){I.poser(g,mdvT(I,'boite','bois'),mdvMatM(q4.x+lx*sg*(hw-.06),q4.y+.52,q4.z+lz*sg*(hw-.06),ry,.1,1.05,.1,m4),mdvC(0x8A6A4A))});
        var fd=Math.min(-.5,mdHaut(W,q4.x,q4.z));
        if(q4.y-fd>1.2&&k4%4===0)[-1,1].forEach(function(sg){I.poser(g,mdvT(I,'cyl8','bois'),mdvMatM(q4.x+lx*sg*(hw-.2),(q4.y+fd)/2-.2,q4.z+lz*sg*(hw-.2),0,.3,q4.y-fd,.3,m4),mdvC(0x6A5038));S.cols.push({x:q4.x+lx*sg*(hw-.2),z:q4.z+lz*sg*(hw-.2),r:.3,y0:fd,h:q4.y-.3-fd})});
      }
      // Au bout d'un ponton, deux bittes d'amarrage de pierre.
      if(P.type==='ponton'){var e=pts[pts.length-1];[-1,1].forEach(function(sg){I.poser(g,mdvT(I,'cyl','pierre'),mdvMatM(e.x+lx*sg*(hw-.35)-P.ux*.5,e.y+.25,e.z+lz*sg*(hw-.35)-P.uz*.5,0,.32,.5,.32,m4))})}
    }
  });
  var pm=new T.Mesh(corps.geo(),M.pont);pm.castShadow=true;pm.receiveShadow=true;pm.name='mdr-ponts';S.scene.add(pm);
}
function mdvMatM(x,y,z,ry,sx,sy,sz,out){
  var T=THREE;mdvInit();
  return (out||new T.Matrix4()).compose(MDV_V3.set(x,y,z),MDV_Q.setFromAxisAngle(MDV_Y,ry||0),MDV_S.set(sx||1,sy||1,sz||1));
}
/* Une bande de dalle entre deux lignes (gauche, droite), de hauteur h au-dessus des points. */
function mdBandeDalle(G,A,B,h){
  var prev=null;
  for(var k=0;k<A.length;k++){var a=A[k], b=B[k];
    var i0=G.v(a.x,a.y+h,a.z,0,1,0,a.x,a.z,1,0,0), i1=G.v(b.x,b.y+h,b.z,0,1,0,b.x,b.z,1,0,0);
    if(prev)G.quad(prev[0],prev[1],i1,i0);prev=[i0,i1]}
  for(var k2=0;k2<A.length-1;k2++){var p=B[k2], q=B[k2+1], dx=q.x-p.x, dz=q.z-p.z, l=Math.hypot(dx,dz)||1;
    var j0=G.v(p.x,p.y,p.z,-dz/l,0,dx/l,0,0,0,0,0), j1=G.v(q.x,q.y,q.z,-dz/l,0,dx/l,l,0,0,0,0), j2=G.v(q.x,q.y+h,q.z,-dz/l,0,dx/l,l,h,0,0,0), j3=G.v(p.x,p.y+h,p.z,-dz/l,0,dx/l,0,h,0,0,0);
    G.quad(j0,j3,j2,j1)}
}

/* ── La vie de la rue ── */
var MDR_PEINTURES=[0xF2F2F0,0xEDEDED,0x1A1B1E,0x111214,0x9EA3A8,0xB8BCC0,0x5E6369,0x22324A,0x7E1E22,0x2E4636,0xC9B79A,0x3C4E66,0xD8D2C4];
var MDR_COUL=null;
function mdrPeinture(rnd){if(!MDR_COUL)MDR_COUL=MDR_PEINTURES.map(function(h){return new THREE.Color(h).convertSRGBToLinear()});return MDR_COUL[Math.floor(rnd()*MDR_COUL.length)]}
/* Un candélabre de bronze : un socle de marbre, une tige cannelée, une vasque où brûle le feu la nuit (une lampe vraie
   s'y allume quand on passe : S.lumieres). g : les détails ; gT : le volume, vu de loin aussi. */
function mdLampadaire(S,I,g,gT,x,y,z,k){
  // (un socle carré de marbre mouluré, une colonnette de bronze et sa bague, un petit chapiteau, la vasque et ses braises ;
  // le feu y brûle la nuit, et il éclaire pour de bon : S.lumieres)
  var m4=new THREE.Matrix4();k=k||1;
  // (près de 1 800 braseros dans l'archipel : au loin — quand le groupe g ne l'est plus —, la vasque et la flamme à six
  // pans et sans ombre ; seuls le socle et la colonne sont de toutes les distances)
  var gL=g.gL||(g.gL=I.groupe(g.x,g.z,g.r,g.d,{loin:true}));
  I.poser(gT,mdvT(I,'boite','marbre'),mdvMatM(x,y+.21*k,z,0,.46*k,.42*k,.46*k,m4),mdvC(0xE6DECE));
  I.poser(g,mdvT(I,'boite','marbre'),mdvMatM(x,y+.45*k,z,0,.54*k,.07*k,.54*k,m4),mdvC(0xE6DECE));
  I.poser(gT,mdvT(I,'cyl8','bronze'),mdvMatM(x,y+1.74*k,z,0,.11*k,2.52*k,.11*k,m4));
  I.poser(g,mdvT(I,'sph10','bronze'),mdvMatM(x,y+1.15*k,z,0,.19*k,.15*k,.19*k,m4));
  I.poser(g,mdvT(I,'echine','bronze'),mdvMatM(x,y+2.97*k,z,0,.27*k,.1*k,.27*k,m4));
  mdvMatM(x,y+3.2*k,z,0,.7*k,.36*k,.7*k,m4);I.poser(g,mdvT(I,'vasque','bronze'),m4);I.poser(gL,mdvTLoin(I,'vasque6','bronze'),m4);
  I.poser(g,mdvT(I,'sph10','braise'),mdvMatM(x,y+3.25*k,z,0,.5*k,.12*k,.5*k,m4));
  mdvMatM(x,y+3.66*k,z,0,.46*k,.8*k,.46*k,m4);I.poser(g,mdvT(I,'cone','feu'),m4);I.poser(gL,mdvT(I,'cone6','feu'),m4);
  (S.lumieres=S.lumieres||[]).push({x:x,y:y+3.95*k,z:z,feu:true,sol:y});
  S.cols.push({x:x,z:z,r:.3,h:3.7*k});
}
/* Ce qui borde une rue droite (de a à b, demi-chaussée h) : candélabres, arbres d'alignement, montures attachées.
   cote(+1 = à droite du sens a → b) dit s'il y a un trottoir ; o = {arbres, garer, ban}. */
function mdBordRue(S,I,g,a,b,h,yC,yT,rnd,o){
  var T=THREE, dx=b.x-a.x, dz=b.z-a.z, L=Math.hypot(dx,dz), ux=dx/L, uz=dz/L, lx=-uz, lz=ux, ry=Math.atan2(ux,uz), m4=new T.Matrix4();
  var gT=o.gT||(o.gT=I.groupe((a.x+b.x)/2,(a.z+b.z)/2,L/2+3,1e9));
  [-1,1].forEach(function(sg){
    if(!o.cote(sg))return;
    var off=h+.55, nl=o.sansLampe?0:Math.max(1,Math.round(L/(o.pasLampe||18)));
    for(var k=0;k<nl;k++){var s=(k+(sg>0?.25:.75))/nl*L, x=a.x+ux*s+lx*sg*off, z=a.z+uz*s+lz*sg*off;
      mdLampadaire(S,I,g,gT,x,yT,z);
      if(o.ban)(S.lampesBan=S.lampesBan||[]).push({x:x,z:z,y:yT,tx:-lx*sg,tz:-lz*sg,ux:ux,uz:uz,ile:o.ban})}
    if(o.arbres){var na=Math.floor(L/8.5);
      for(var k2=0;k2<na;k2++){var s2=(k2+.5)/na*L;if(Math.abs((s2/L*nl-(sg>0?.25:.75))-Math.round(s2/L*nl-(sg>0?.25:.75)))<.18)continue;
        var x2=a.x+ux*s2+lx*sg*(h+1.25), z2=a.z+uz*s2+lz*sg*(h+1.25);
        mdArbreVille(S,x2,yT,z2,rnd,o.essence);
        I.poser(g,mdvT(I,'boite','pierre'),mdvMatM(x2,yT+.005,z2,ry,1.2,.03,1.2,m4),mdvC(0x8A8070))}}
    // (une borne sur quatre à peu près a sa monture : plus clairsemées que des voitures, et chaque cheval coûte à dessiner)
    if(o.garer){for(var s3=5.5;s3<L-5;s3+=5.7){if(rnd()>.27)continue;
      // (dans le sens de la marche : on roule à droite, le trottoir est à leur droite)
      var x3=a.x+ux*s3+lx*sg*(h-1.02), z3=a.z+uz*s3+lz*sg*(h-1.02), ry3=ry+(sg>0?0:Math.PI)+(rnd()-.5)*.04;
      if(typeof mdvhGarer==='function')mdvhGarer(S,x3,yC,z3,ry3,rnd)}}
  });
}
/* Un arbre de ville : un platane, parfois un plus petit ; il rejoint la forêt (ses lointains). */
function mdArbreVille(S,x,y,z,rnd,ess){
  // (un cyprès une fois sur deux, sinon un platane ; sans le cyprès — la nature n'a pas chargé —, un platane)
  if(typeof mdnCypresPreparer==='function')mdnCypresPreparer();
  var u=rnd(), t=ess||(u<.5?'Cypres':u<.85?'CommonTree_3':'CommonTree_5');if((t==='Cypres'||t==='PinParasol')&&!(MDV&&MDV.pieces[t]))t=t==='Cypres'?'CommonTree_3':'CommonTree_5';
  var s=(t==='CommonTree_3'?1.35:t==='Cypres'||t==='PinParasol'?1.3:1.5)*(.85+rnd()*.3);
  (S.arbres=S.arbres||[]).push({t:t,x:x,y:y-.05,z:z,s:s,r:rnd()*6.28,ville:true});
  S.cols.push({x:x,z:z,r:.35,h:8});
}
/* Un banc de marbre : une dalle sur deux pieds sculptés. */
function mdBanc(S,I,g,x,y,z,ry){
  var m4=new THREE.Matrix4(), c=Math.cos(ry), s=Math.sin(ry), at=function(lx,ly,lz){return [x+lx*c+lz*s,y+ly,z-lx*s+lz*c]};
  var p=at(0,.44,0);I.poser(g,mdvT(I,'boite','marbre'),mdvMatM(p[0],p[1],p[2],ry,1.9,.1,.5,m4),mdvC(0xEFE8DA));
  [-.72,.72].forEach(function(lx){var q=at(lx,.2,0);I.poser(g,mdvT(I,'boite','marbre'),mdvMatM(q[0],q[1],q[2],ry,.2,.4,.42,m4),mdvC(0xE2DACA))});
}
/* Une fontaine : une vasque de pierre, l'eau, une colonnette et sa coupe. */
function mdFontaine(S,I,g,x,y,z){
  var m4=new THREE.Matrix4();
  I.poser(g,'#cyl_pierre',mdvMatM(x,y+.35,z,0,3.3,.7,3.3,m4));I.poser(g,'#c_eau',mdvMatM(x,y+.62,z,0,4.4,.04,4.4,m4));
  I.poser(g,'#cyl_pierre',mdvMatM(x,y+1.1,z,0,.45,1.5,.45,m4));I.poser(g,'#cyl_pierre',mdvMatM(x,y+1.9,z,0,1.25,.25,1.25,m4));
  I.poser(g,'#c_eau',mdvMatM(x,y+2.02,z,0,1.6,.03,1.6,m4));I.poser(g,'#cyl_pierre',mdvMatM(x,y+2.4,z,0,.12,.8,.12,m4));
  S.cols.push({x:x,z:z,r:3.4,h:2.5});
}
/* Le mobilier d'une île en damier. */
function mdMobilierGrille(S,il,I){
  var U=il.urb, h=MD_RUE/2, yC=U.placeH, yT=U.placeH+MD_TROT_H, rnd=mdAlea(il.seed+77), m4=new THREE.Matrix4();
  var trot=function(x,z){return !!mdTrottoir(S.W,x,z)};
  U.rues.forEach(function(R){
    var a={x:R.n0.x,z:R.n0.z}, b={x:R.n1.x,z:R.n1.z}, L=Math.hypot(b.x-a.x,b.z-a.z), ux=(b.x-a.x)/L, uz=(b.z-a.z)/L;
    var a2={x:a.x+ux*h,z:a.z+uz*h}, b2={x:b.x-ux*h,z:b.z-uz*h}, mx=(a.x+b.x)/2, mz=(a.z+b.z)/2;
    var g=I.groupe(mx,mz,L/2+3,85);
    var arbres=rnd()<.55;
    mdBordRue(S,I,g,a2,b2,h,yC,yT,rnd,{arbres:arbres,garer:true,cote:function(sg){return trot(mx-uz*sg*(h+1.2),mz+ux*sg*(h+1.2))}});
  });
  var A=U.avenue;
  if(A){var a=mdMonde(U,A.u0+h,A.v), b=mdMonde(U,A.u1,A.v), g=I.groupe((a.x+b.x)/2,(a.z+b.z)/2,(A.u1-A.u0)/2+3,90);
    mdBordRue(S,I,g,a,b,h,yC,yT,rnd,{arbres:true,garer:false,ban:il.id,essence:'Cypres',cote:function(){return true}})}
  // La place du temple : des bornes de marbre sur le pourtour, quatre platanes aux angles, des bancs le long des côtés.
  var g2=I.groupe(U.ox,U.oz,20,110), hb=MD_ILOT/2-.45;
  for(var e=0;e<4;e++)for(var q2=-hb+2;q2<=hb-2;q2+=2.6){var uu=[q2,hb,-q2,-hb][e], vv=[-hb,q2,hb,-q2][e], p=mdMonde(U,uu,vv);I.poser(g2,mdvT(I,'cyl','marbre'),mdvMatM(p.x,yT+.4,p.z,0,.32,.8,.32,m4),mdvC(0xE8E0D0))}
  [[1,1],[-1,1],[1,-1],[-1,-1]].forEach(function(s){var p=mdMonde(U,s[0]*10.4,s[1]*10.4);mdArbreVille(S,p.x,yT,p.z,rnd,'Cypres')});
  [[4,10.6],[-4,10.6],[4,-10.6],[-4,-10.6]].forEach(function(b0){var p=mdMonde(U,b0[0],b0[1]);mdBanc(S,I,g2,p.x,yT,p.z,Math.atan2(U.ux,U.uz)+Math.PI/2);S.cols.push({x:p.x,z:p.z,r:1,h:1})});
}
/* Le mobilier de Cnossos : le long des anneaux et des avenues, la promenade du quai (l'agora est dans monde-ville.js). */
function mdMobilierEtoile(S,il,I){
  var U=il.urb, E=MD_ETOILE, yC=U.placeH, yT=U.placeH+MD_TROT_H, rnd=mdAlea(991), m4=new THREE.Matrix4(), N=U.radiales.length, dA=Math.PI*2/N, ha=E.avenue/2;
  var trot=function(x,z){return !!mdTrottoir(S.W,x,z)};
  [E.b1,E.b2,E.quai].forEach(function(A,ai){
    var rc=(A[0]+A[1])/2, hw=(A[1]-A[0])/2;
    U.radiales.forEach(function(a){
      var d0=Math.asin(Math.min(1,(ha+2)/rc)), a0=a+d0, a1=a+dA-d0, n=Math.max(1,Math.round((a1-a0)*rc/9));
      var g=I.groupe(Math.cos(a+dA/2)*rc,Math.sin(a+dA/2)*rc,(a1-a0)*rc/2+4,85), o={};
      for(var k=0;k<n;k++){var b0=a0+(a1-a0)*k/n, b1=a0+(a1-a0)*(k+1)/n, P0={x:Math.cos(b0)*rc,z:Math.sin(b0)*rc}, P1={x:Math.cos(b1)*rc,z:Math.sin(b1)*rc};
        mdBordRue(S,I,g,P0,P1,hw,yC,yT,rnd,{gT:o.gT,pasLampe:18,sansLampe:k%3!==1,arbres:ai>0&&k%2===0,garer:false,cote:function(sg){var mx=(P0.x+P1.x)/2, mz=(P0.z+P1.z)/2, l=Math.hypot(P1.x-P0.x,P1.z-P0.z), lx=-(P1.z-P0.z)/l, lz=(P1.x-P0.x)/l;return trot(mx+lx*sg*(hw+1.2),mz+lz*sg*(hw+1.2))}});
        if(!o.gT)o.gT=I.groupes[I.groupes.length-1]}
    });
  });
  // Les avenues : une double rangée de platanes, des candélabres (et leurs fanions).
  U.radiales.forEach(function(a,ka){
    var c=Math.cos(a), s=Math.sin(a), segs=[[E.b1[1]+1,E.b2[0]-1],[E.b2[1]+1,E.quai[0]-1],[E.quai[1]+1,mdRayonCote(il,a)-2]], ile=S.W.iles[ka];
    segs.forEach(function(r,k){var P0={x:c*r[0],z:s*r[0]}, P1={x:c*r[1],z:s*r[1]}, g=I.groupe(c*(r[0]+r[1])/2,s*(r[0]+r[1])/2,(r[1]-r[0])/2+4,90);
      mdBordRue(S,I,g,P0,P1,ha,yC,yT,rnd,{pasLampe:16,arbres:true,garer:k<2,ban:ile&&ile.id,cote:function(){return true}})});
  });
  // La promenade : le parapet de pierre au bord de l'eau, des candélabres, des bancs face à la mer, des arbres.
  var np=180, pts=[];for(var k4=0;k4<=np;k4++){var b5=k4/np*Math.PI*2, r5=mdRayonCote(il,b5)-.35;pts.push({x:Math.cos(b5)*r5,z:Math.sin(b5)*r5,a:b5})}
  var gP=I.groupe(0,0,150,1e9);
  for(var k5=0;k5<np;k5++){var p0=pts[k5], p1=pts[k5+1], am=(p0.a+p1.a)/2;
    if(U.radiales.some(function(r){return Math.abs(((am-r+Math.PI*3)%(Math.PI*2))-Math.PI)*130<7}))continue;
    if(U.ports.some(function(p){return Math.abs(((am-p.a+Math.PI*3)%(Math.PI*2))-Math.PI)*130<2.2}))continue;
    var gg=I.groupe((p0.x+p1.x)/2,(p0.z+p1.z)/2,6,85), l=Math.hypot(p1.x-p0.x,p1.z-p0.z), ry=Math.atan2(p1.x-p0.x,p1.z-p0.z);
    I.poser(gP,mdvT(I,'boite','maconnerie'),mdvMatM((p0.x+p1.x)/2,yT+.45,(p0.z+p1.z)/2,ry,.45,.9,l+.05,m4));
    if(k5%4===0){var xl=(p0.x+p1.x)/2-Math.cos(am)*1.2, zl=(p0.z+p1.z)/2-Math.sin(am)*1.2;mdLampadaire(S,I,gg,gP,xl,yT,zl)}
    if(k5%6===3)mdBanc(S,I,gg,(p0.x+p1.x)/2-Math.cos(am)*3,yT,(p0.z+p1.z)/2-Math.sin(am)*3,Math.atan2(Math.cos(am),Math.sin(am)));
    // (au bord de la mer, les pins parasols)
    if(k5%5===1){var rt=mdRayonCote(il,am)-8;if(rt>E.quai[1]+3)mdArbreVille(S,Math.cos(am)*rt,yT,Math.sin(am)*rt,rnd,'PinParasol')}
  }
  // Le port antique : des amphores et des ballots sur le quai, au départ de chaque ponton.
  U.ports.forEach(function(po){var c=Math.cos(po.a), s=Math.sin(po.a), tx=-s, tz=c, gq=I.groupe(po.x0,po.z0,8,90);
    for(var i=0;i<7;i++){var d=-2.2-rnd()*2.4, o2=(i<4?-1:1)*(2.2+rnd()*2.2), x=po.x0+c*d+tx*o2, z=po.z0+s*d+tz*o2;
      if(rnd()<.6)I.poser(gq,mdvT(I,'cyl','enduit'),mdvMatM(x,yT+.42,z,0,.46,.84,.46,m4),mdvC(MDV_TERRE));else I.poser(gq,mdvT(I,'boite','bois'),mdvMatM(x,yT+.3,z,rnd()*3,.9,.6,.7,m4),mdvC(0x9A7A58));
      S.cols.push({x:x,z:z,r:.4,h:.9})}});
}
/* ── Tout bâtir : les maillages de la voirie (trois appels de dessin pour tout le monde), les ponts, le mobilier. ── */
function mdRueBatir(S){
  var T=THREE, M=mdRueMats(S.env), W=S.W, I=S.inst;
  S.lumieres=S.lumieres||[];
  var Gc=new MdGeo(), Gt=new MdGeo(), Gp=new MdGeo();
  W.iles.forEach(function(il){mdVoirieGrille(il,Gc,Gt,Gp);mdMobilierGrille(S,il,I)});
  mdVoirieEtoile(W.hub,Gc,Gt,Gp);mdMobilierEtoile(S,W.hub,I);
  mdPonts(S,Gc,Gt,I);
  [[Gc,M.chaussee,'chaussee'],[Gt,M.trottoir,'trottoir'],[Gp,M.place,'place']].forEach(function(q){
    var m=new T.Mesh(q[0].geo(),q[1]);m.receiveShadow=true;m.name='mdr-'+q[2];m.frustumCulled=false;S.scene.add(m);
  });
}

/* ── La circulation : des cavaliers et des chars qui vont à droite dans les rues du damier (ils tournent aux carrefours,
   au hasard) et sur les boulevards de Cnossos ; ils ralentissent derrière un autre et s'arrêtent devant un piéton. ── */
function MdTrafic(S){
  var T=THREE;this.S=S;this.v=[];this.ty={};var self=this, rnd=mdAlea(606);
  // Les cavaliers et les chars (monde-montures.js) : MdMontures les dessine, chevaux compris. Sans eux, la cité est à pied.
  var mods=typeof MDVH!=='undefined'&&MDVH?mdvhIds().filter(function(k){return k!=='pegase'&&k!=='apparat'&&k!=='quadrige'}):[];
  this.vh=this.v;if(!mods.length)return;
  var peindre=function(m){var ci=Math.floor(rnd()*MDCH_TAPIS.length);return mdvhTeinte(m,ci)};
  // Un cavalier sur deux à peu près, des chars pour le reste.
  var cav=mods.filter(function(k){return MDVH[k].cat==='cheval'}), chars=mods.filter(function(k){return MDVH[k].cat!=='cheval'});
  var choisir=function(){return cav.length&&(!chars.length||rnd()<.46)?cav[Math.floor(rnd()*cav.length)]:chars[Math.floor(rnd()*chars.length)]};
  var allure=function(m){return MDVH[m].cat==='cheval'?3.6+rnd()*3.6:4.4+rnd()*3};
  // Les rues de chaque île : un graphe (nœuds = carrefours).
  this.graphes=[];
  S.W.iles.forEach(function(il){
    var U=il.urb, G={nds:{},ars:[]};
    U.rues.forEach(function(R){var k0=R.n0.a+','+R.n0.b, k1=R.n1.a+','+R.n1.b;
      var A={a:R.n0,b:R.n1,k0:k0,k1:k1,L:Math.hypot(R.n1.x-R.n0.x,R.n1.z-R.n0.z),y:U.placeH};A.ux=(R.n1.x-R.n0.x)/A.L;A.uz=(R.n1.z-R.n0.z)/A.L;
      G.ars.push(A);(G.nds[k0]=G.nds[k0]||[]).push(A);(G.nds[k1]=G.nds[k1]||[]).push(A)});
    if(!G.ars.length)return;
    self.graphes.push(G);
    var n=Math.min(14,Math.max(6,Math.round(G.ars.length/3)));
    for(var i=0;i<n;i++){var A=G.ars[Math.floor(rnd()*G.ars.length)];
      var m1=choisir();self.v.push({G:G,A:A,sens:rnd()<.5?1:-1,s:rnd()*A.L,vit:0,vmax:allure(m1),m:m1,vh:m1,c:peindre(m1),rot:0,vir:null,x:0,z:0,ry:0,y:A.y})}
  });
  // Les boulevards de la cité : on y tourne en rond, dans un sens par chaussée.
  var U=S.W.hub.urb, E=MD_ETOILE;
  [[E.b2,1],[E.b2,-1],[E.quai,1],[E.quai,-1]].forEach(function(q){
    var rc=(q[0][0]+q[0][1])/2-q[1]*1.05;
    for(var i=0;i<5;i++){var m2=choisir();self.v.push({anneau:true,r:rc,sens:q[1],a:rnd()*Math.PI*2,vit:0,vmax:allure(m2)+1,m:m2,vh:m2,c:peindre(m2),rot:0,y:U.placeH,x:0,z:0,ry:0})}
  });
  this.t=0;
}
MdTrafic.prototype.maj=function(dt,cam,P){
  var T=THREE, self=this, m=MDT_M||(MDT_M=new T.Matrix4()), q=MDT_Q||(MDT_Q=new T.Quaternion()), v3=MDT_V||(MDT_V=new T.Vector3()), un=MDT_U||(MDT_U=new T.Vector3(1,1,1)), Y=MDT_Y||(MDT_Y=new T.Vector3(0,1,0)), mm=MDT_MM||(MDT_MM=new T.Matrix4());
  if(mdCalme())dt=0;
  for(var k in this.ty)this.ty[k].n=0;
  // Ce qui barre la route hors de la circulation : ta monture, et celles que tu as laissées (peut-être en travers).
  var S=this.S, obs=[], VH=typeof MDVH!=='undefined'&&MDVH?MDVH:null;
  if(VH){var mv=S.vh&&S.vh.moi;if(mv&&VH[mv.id])obs.push({x:mv.x,z:mv.z,y:mv.y,l:mdvhDemiL(VH[mv.id]),L:VH[mv.id].L,fixe:Math.abs(mv.v)<.5});
    (S.garees||[]).forEach(function(g){if(g.laisse&&VH[g.id])obs.push({x:g.x,z:g.z,y:g.y,l:mdvhDemiL(VH[g.id]),L:VH[g.id].L,fixe:true})})}
  this.v.forEach(function(c){
    // Ralentir : un piéton devant (à moins de 7 m dans l'axe), un cavalier ou un char devant.
    var hx=Math.sin(c.ry), hz=Math.cos(c.ry), cible=c.vmax, fant=(c.fant||0)>0;if(fant)c.fant-=dt;
    if(P){var dx=P.x-c.x, dz=P.z-c.z, av=dx*hx+dz*hz, la=Math.abs(-dx*hz+dz*hx);if(av>0&&av<8&&la<1.6&&Math.abs(P.y-c.y)<2)cible=0}
    var Mc=VH&&c.vh?VH[c.vh]:null, lc=mdvhDemiL(Mc), Lc=Mc?Mc.L:4.4, bl=null;
    if(!fant)for(var i=0;i<self.v.length;i++){var o=self.v[i];if(o===c)continue;
      // Un char d'en face double une monture arrêtée dans sa voie : on lui laisse la place (on s'arrête avant lui).
      if(o.dep&&o.decC>.3){var X=o.dep.o, xx=X.x-c.x, xz=X.z-c.z, aX=xx*hx+xz*hz, lX=-xx*hz+xz*hx;
        if(aX>0&&aX<70&&lX<-.5&&lX>-4.4){var Lo=VH&&o.vh&&VH[o.vh]?VH[o.vh].L:4.4;cible=Math.min(cible,Math.max(0,(aX-(X.L*.5+Lo+Lc*.5+5.5))*2))}}
      var ex=o.x-c.x, ez=o.z-c.z;if(ex*ex+ez*ez>100)continue;var a2=ex*hx+ez*hz, l2=Math.abs(-ex*hz+ez*hx);if(a2>0&&a2<7.5&&l2<1.4)cible=Math.min(cible,Math.max(0,(a2-5.5)*2))}
    // Ta monture, une monture laissée sur la chaussée : on s'arrête 3 m derrière (assez large pour ne pas la traverser) ;
    // immobile, on le double par la gauche dès que la voie d'en face est libre (sinon on attend, comme en ville) : on se
    // décale en avançant au pas, on ne le dépasse qu'avec 15 cm de marge, on le croise à 35 cm.
    if(!fant)for(var j=0;j<obs.length;j++){var ob=obs[j], fx=ob.x-c.x, fz=ob.z-c.z;if(fx*fx+fz*fz>484||Math.abs(ob.y-c.y)>2)continue;
      var a3=fx*hx+fz*hz, lat=-fx*hz+fz*hx, dep=!!(c.dep&&c.dep.o===ob), need=lc+ob.l+(dep?.15:-.05), demi=(Lc+ob.L)*.5;
      if(Math.abs(lat)<need&&a3>-demi&&a3<demi+10){var gap=a3-demi;cible=Math.min(cible,dep?Math.max(0,(gap-.4)*1.4):Math.max(0,(gap-3)*2));
        if(ob.fixe&&(!bl||a3<bl.a))bl={o:ob,a:a3,lat:lat,need:lc+ob.l+.15,demi:demi,gap:gap}}}
    if(c.dep){var od=c.dep.o, gx=od.x-c.x, gz=od.z-c.z;cible=Math.min(cible,5.5);
      if(gx*hx+gz*hz<-c.dep.demi-2.5||gx*gx+gz*gz>900)c.dep=null;
      // (coincé pendant qu'il double : il finit de passer)
      else if(c.vit<.15){c.att=(c.att||0)+dt;if(c.att>6){c.fant=2.5;c.att=0}}else c.att=0}
    else if(bl&&bl.gap<5&&c.vit<1.5){c.att=(c.att||0)+dt;
      if(c.att>1&&!c.vir){var reste=c.anneau?1e9:(c.sens>0?c.A.L-c.s:c.s), libre=reste>bl.a+bl.demi+3;
        for(var i2=0;libre&&i2<self.v.length;i2++){var o2=self.v[i2];if(o2===c)continue;var qx=o2.x-c.x, qz=o2.z-c.z, b2=qx*hx+qz*hz, l3=-qx*hz+qz*hx;if(b2>-5&&b2<42&&l3<-.5&&l3>-4.4)libre=false}
        if(libre){c.dep={o:bl.o,dec:Math.min(3.4,bl.need+.2-bl.lat),demi:bl.demi};c.att=0}}
      // Coincé longtemps loin de tout regard (dans un carrefour, une file) : il passe.
      if(c.att>8&&Math.hypot(c.x-cam.x,c.z-cam.z)>150){c.fant=4;c.att=0}}
    else c.att=0;
    c.vit+=(cible-c.vit)*Math.min(1,dt*(cible<c.vit?4:1.2));
    var d=c.vit*dt;
    if(c.anneau){c.a+=c.sens*d/c.r;c.x=Math.cos(c.a)*c.r;c.z=Math.sin(c.a)*c.r;c.ry=Math.atan2(-Math.sin(c.a)*c.sens,Math.cos(c.a)*c.sens)}
    else self.rouler(c,d);
    // Le décalage pour doubler (vers la gauche, en douceur) ; jamais dans un carrefour.
    var dc=c.dep&&!c.vir?c.dep.dec:0;c.decC=c.decC||0;var d0=c.decC;
    if(c.decC!==dc){var pd=Math.min(1.8,.25+.55*c.vit)*dt;c.decC+=Math.max(-pd,Math.min(pd,dc-c.decC));if(Math.abs(c.decC)<1e-3&&!dc)c.decC=0}
    if(c.decC&&!c.vir){c.x+=Math.cos(c.ry)*c.decC;c.z-=Math.sin(c.ry)*c.decC}
    // (la caisse se tourne vers où elle va pendant qu'elle se décale)
    if(c.decC!==d0&&dt>0&&!c.vir)c.ry+=Math.atan2((c.decC-d0)/dt,Math.max(c.vit,1.5));
    // Dessiner seulement les montures proches (moins de 260 m).
    c.loin=Math.hypot(c.x-cam.x,c.z-cam.z)>260;
    if(c.vh){var Vm=MDVH[c.vh];c.rot=(c.rot+d/(Vm?Vm.r:.33))%(Math.PI*2);
      // Le virage : l'attelage tourne (la bicyclette : tan = lacet × empattement ÷ vitesse), un cheval se penche un peu.
      if(Vm&&dt>0){var dry=c.ry0==null?0:((c.ry-c.ry0+Math.PI*3)%(Math.PI*2))-Math.PI, w=dry/dt, vv=Math.max(c.vit,.6);c.ry0=c.ry;
        var br=Math.max(-.55,Math.min(.55,Math.atan(w*Vm.emp/vv)));c.braq=(c.braq||0)+(br-(c.braq||0))*Math.min(1,dt*6);
        if(Vm.cat==='cheval'){var pen=Math.max(-.14,Math.min(.14,Math.atan(c.vit*w/9.81)*.5));c.rl=(c.rl||0)+(-pen-(c.rl||0))*Math.min(1,dt*4)}}
      return}
    if(c.loin)return;
    var e=self.ty[c.m];if(!e||e.n>=40)return;
    m.compose(v3.set(c.x,c.y+.01,c.z),q.setFromAxisAngle(Y,c.ry),un);mm.multiplyMatrices(m,e.pm);e.arr.set(mm.elements,e.n*16);e.carr.set([c.c.r,c.c.g,c.c.b],e.n*3);e.n++;
  });
  for(var k2 in this.ty){var e2=this.ty[k2];e2.meshes.forEach(function(ms){ms.count=e2.n});e2.attr.needsUpdate=true;e2.attr.updateRange={offset:0,count:e2.n*16};e2.cattr.needsUpdate=true}
};
var MDT_M=null,MDT_Q=null,MDT_V=null,MDT_U=null,MDT_Y=null,MDT_MM=null;
/* Avancer sur une rue, puis traverser le carrefour en courbe vers la rue suivante (jamais de demi-tour, sauf impasse). */
MdTrafic.prototype.rouler=function(c,d){
  var h=MD_RUE/2, voie=1.05;
  if(c.vir){
    var V=c.vir;V.t+=d/V.L;
    if(V.t>=1){c.A=V.A2;c.sens=V.sens2;c.s=c.sens>0?h:c.A.L-h;c.vir=null}
    else{var t=V.t, u=1-t, x=u*u*V.p0.x+2*u*t*V.pc.x+t*t*V.p1.x, z=u*u*V.p0.z+2*u*t*V.pc.z+t*t*V.p1.z, dx=2*u*(V.pc.x-V.p0.x)+2*t*(V.p1.x-V.pc.x), dz=2*u*(V.pc.z-V.p0.z)+2*t*(V.p1.z-V.pc.z);
      c.x=x;c.z=z;c.ry=Math.atan2(dx,dz);return}
  }
  var A=c.A;c.s+=c.sens*d;
  var fin=c.sens>0?c.s>=A.L-h:c.s<=h;
  var ux=A.ux*c.sens, uz=A.uz*c.sens, lx=-uz, lz=ux;
  var s=Math.max(h,Math.min(A.L-h,c.s));
  c.x=A.a.x+A.ux*s+lx*voie;c.z=A.a.z+A.uz*s+lz*voie;c.ry=Math.atan2(ux,uz);c.y=A.y;
  if(!fin)return;
  // Le carrefour : une autre rue au hasard (pas celle d'où l'on vient, sauf impasse).
  var k=c.sens>0?A.k1:A.k0, nd=c.sens>0?A.b:A.a, L=c.G.nds[k]||[], ch=L.filter(function(x){return x!==A});
  var A2=ch.length?ch[Math.floor(Math.random()*ch.length)]:A, sens2=A2.k0===k?1:-1;if(A2===A)sens2=-c.sens;
  var u2x=A2.ux*sens2, u2z=A2.uz*sens2, l2x=-u2z, l2z=u2x, s2=sens2>0?h:A2.L-h;
  var p1={x:A2.a.x+A2.ux*s2+l2x*voie,z:A2.a.z+A2.uz*s2+l2z*voie}, p0={x:c.x,z:c.z};
  // (encore décalée pour doubler : le virage part d'où elle est et la ramène dans la voie de la rue suivante)
  if(c.decC){p0.x+=Math.cos(c.ry)*c.decC;p0.z-=Math.sin(c.ry)*c.decC;c.decC=0}c.dep=null;
  // Le point de contrôle : là où les deux voies se croisent (au centre pour un tout droit).
  var den=ux*u2z-uz*u2x, pc;
  if(Math.abs(den)<.2)pc={x:(p0.x+p1.x)/2,z:(p0.z+p1.z)/2};
  else{var tt=((p1.x-p0.x)*u2z-(p1.z-p0.z)*u2x)/den;pc={x:p0.x+ux*tt,z:p0.z+uz*tt}}
  c.vir={A2:A2,sens2:sens2,p0:p0,p1:p1,pc:pc,t:0,L:Math.max(3,Math.hypot(p1.x-p0.x,p1.z-p0.z)*1.15)};
};
