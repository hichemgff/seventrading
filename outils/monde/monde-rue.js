/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — la rue (outils/monde/) : les chaussées et leurs marquages (pointillés, passages piétons,
   lignes d'arrêt), les trottoirs à bordure de granit (15 cm), les places dallées, la promenade du quai, les ponts
   (un tablier routier à haubans et ses trottoirs, des passerelles, les pontons de la marina), et la vie de la rue :
   lampadaires parisiens, feux tricolores, arbres d'alignement, bornes, bancs, fontaines, voitures garées.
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
/* Une bande le long d'une ligne (points {x,y,z}) : demi-largeur hw, marquage (type) ; s le long, t en travers. */
MdGeo.prototype.bande=function(pts,hw,type,L0){
  var s=L0||0, prev=null, L=0, k;
  for(k=1;k<pts.length;k++)L+=Math.hypot(pts[k].x-pts[k-1].x,pts[k].z-pts[k-1].z);
  for(k=0;k<pts.length;k++){
    var a=pts[Math.max(0,k-1)], b=pts[Math.min(pts.length-1,k+1)], dx=b.x-a.x, dz=b.z-a.z, l=Math.hypot(dx,dz)||1, lx=-dz/l, lz=dx/l, q=pts[k];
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
  // La chaussée : l'asphalte (texture tous les 4 m), puis le marquage blanc dessiné d'après (s, t) et le type de voie :
  // 1 = rue (pointillés, passages piétons et lignes d'arrêt aux carrefours), 2 = avenue ou pont (ligne continue double
  // au centre), 3 = anneau de la cité (pointillés, passages piétons aux extrémités), 0 = carrefour (rien).
  M.chaussee=mdvPatch(new T.MeshStandardMaterial({map:mdvTx('sol_asphalte.jpg',true),roughness:.92,metalness:0,envMap:env,envMapIntensity:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}),'chaussee',function(sh){
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aR;varying vec3 vR;varying vec2 vST;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=aR;vST=uv;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vR;varying vec2 vST;\nfloat mdRN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5),b=fract(sin(dot(i+vec2(1,0),vec2(127.1,311.7)))*43758.5),c=fract(sin(dot(i+vec2(0,1),vec2(127.1,311.7)))*43758.5),d=fract(sin(dot(i+vec2(1,1),vec2(127.1,311.7)))*43758.5);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}\n'
      // Les fissures d'un vieil enrobé : un réseau de cellules (Voronoï) ; chaque arête (la paire des deux cellules qui la
      // bordent) a son tirage, et une sur deux manque : le réseau se rompt, des fissures s'arrêtent net.
      +'vec2 mdVh(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}\n'
      +'vec2 mdFis(vec2 p){vec2 i=floor(p),f=fract(p),c1=vec2(0.),c2=vec2(0.);float d1=8.,d2=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),r=g+mdVh(i+g)-f;float d=dot(r,r);if(d<d1){d2=d1;c2=c1;d1=d;c1=i+g;}else if(d<d2){d2=d;c2=i+g;}}'
      +'return vec2(sqrt(d2)-sqrt(d1),fract(sin(dot(c1+c2,vec2(41.3,289.1))+dot(abs(c1-c2),vec2(17.7,93.9)))*43758.5453));}')
      .replace('#include <map_fragment>',[
        'vec4 mdA=mapTexelToLinear(texture2D(map,vMdPos.xz*.22));vec4 mdB=mapTexelToLinear(texture2D(map,vMdPos.zx*.031+.37));',
        'diffuseColor.rgb*=mix(mdA.rgb,mdB.rgb,.35)*1.05;',
        'float s=vST.x, t=vST.y, L=vR.x, hw=vR.y, ty=floor(vR.z+.5), mk=0.;',
        'float bout=min(s,L-s);',
        // Un asphalte qui a vécu (de près seulement : au loin, ces détails scintilleraient) : le grain, de grandes nuances,
        // des reprises d'enrobé plus sombres, des fissures en réseau par petites plaques (surtout dans les traces de roues),
        // des fissures pontées au bitume, des taches d'huile au milieu des voies.
        'vec2 W2=vMdPos.xz; float proche=1.-smoothstep(28.,70.,length(vMdPos-cameraPosition));',
        'diffuseColor.rgb*=.94+.1*(mdRN(W2*2.9)-.5)*proche+.1*(mdRN(W2*.33+5.)-.5);',
        'float cR=floor(s/7.), hR=mdH1(vec3(cR,floor(L),ty));',
        'if(ty>.5&&hR>.74){float sR=s-cR*7., lR=1.6+hR*4.5, t0=(mdH1(vec3(cR,3.,ty))-.5)*hw;diffuseColor.rgb*=1.-.2*step(.5,sR)*step(sR,.5+lR)*step(abs(t-t0),.8+mdH1(vec3(cR,5.,1.))*1.1)*step(1.,bout);}',
        // (les traces de roues : à 80 cm de part et d'autre du milieu de chaque voie ; au carrefour, un peu partout et plus pâle)
        'float roue=ty>.5?1.-smoothstep(.25,.85,abs(abs(abs(t)-hw*.5)-.8)):.55;',
        'float fzM=smoothstep(.62,.78,mdRN(W2*.09+2.)*.7+mdRN(W2*.31+8.)*.3)*roue*proche;',
        'if(fzM>.001){vec2 fz=mdFis(W2*1.3+(vec2(mdRN(W2*3.1),mdRN(W2*3.1+7.))-.5)*.32);float wF=.012+.03*mdRN(W2*1.9+4.);',
        '  diffuseColor.rgb*=1.-.3*(1.-smoothstep(wF*.45,wF,fz.x))*step(fz.y,.55)*fzM;}',
        // Les fissures pontées (bitume noir, un peu brillant) : en travers de la voie depuis un bord (une fois sur deux tous
        // les 19 m, elle s'effile avant de s'arrêter), et parfois le long d'une trace de roue sur 6 à 20 m.
        'float pon=0.;',
        'if(ty>.5){float cP=floor(s/19.), hP=mdH1(vec3(cP,floor(L)+11.,ty));',
        '  if(hP>.5){float sP=cP*19.+3.+(hP-.5)*26., sg=hP>.75?1.:-1., tE=mix(-.3,1.,mdH1(vec3(cP,17.,ty)))*hw;',
        '    float dP=s-sP-(mdRN(vec2(t*.85,cP*7.3))-.5)*1.2-(mdRN(vec2(t*3.9,cP*2.1))-.5)*.14;',
        '    pon=(1.-smoothstep(.02,.034,abs(dP)))*smoothstep(0.,.5,tE-sg*t)*step(abs(t),hw-.28)*step(2.5,min(sP,L-sP));}',
        '  float cQ=floor(s/31.), hQ=mdH1(vec3(cQ,floor(L)+23.,ty));',
        '  if(hQ>.6){float s0=cQ*31.+2.+hQ*6., s1=s0+6.+(hQ-.6)*35., tQ=(hQ>.8?1.:-1.)*(hw*.5+(mdH1(vec3(cQ,29.,ty))>.5?.8:-.8));',
        '    float dQ=t-tQ-(mdRN(vec2(s*.55,cQ*3.7))-.5)*.7-(mdRN(vec2(s*3.3,cQ))-.5)*.1;',
        '    pon=max(pon,(1.-smoothstep(.02,.034,abs(dQ)))*smoothstep(s0,s0+.8,s)*(1.-smoothstep(s1-.8,s1,s))*step(2.,bout));}',
        '  pon*=1.-smoothstep(22.,55.,length(vMdPos-cameraPosition));}',
        'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.028,.028,.03),pon*.88);',
        'diffuseColor.rgb*=1.-.22*smoothstep(.62,.82,mdRN(W2*.9))*smoothstep(.8,.2,abs(abs(t)-hw*.5))*step(.5,ty);',
        // Le caniveau, le long de la bordure : une bande de béton clair à joints.
        'float cani=step(.5,ty)*smoothstep(hw-.25,hw-.21,abs(t));',
        'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.36,.35)*(.88+.24*mdA.g)*(1.-.4*step(.93,fract(s/.6))),cani);',
        // Les plaques d'égout (une tous les 23 m, dans une voie) et les grilles d'avaloir contre la bordure (tous les 25 m).
        'float plq=0.;',
        'if((ty>.5&&ty<1.5)||ty>2.5){float cm=floor(s/23.), hm=mdH1(vec3(cm,floor(L),ty+4.));',
        '  if(hm>.3){vec2 dm=vec2(s,t)-vec2(cm*23.+6.+hm*11.,(hm>.65?1.:-1.)*hw*.45);float rm=length(dm);',
        '    plq=(1.-smoothstep(.335,.36,rm))*step(6.5,min(cm*23.+6.+hm*11.,L-cm*23.-6.-hm*11.));',
        // (le quadrillage de la fonte s'efface au-delà de 5 à 11 m : plus loin, ses carreaux de 15 cm scintillaient en points clairs)
        '    float gF=1.-smoothstep(5.,11.,length(vMdPos-cameraPosition)), grille=mix(.25,step(.5,fract((dm.x+dm.y)*6.5))*step(.5,fract((dm.x-dm.y)*6.5)),gF);',
        '    vec3 fonte=vec3(.045,.045,.047)*(1.+1.4*grille*step(rm,.27))+vec3(.05)*smoothstep(.27,.29,rm)*(1.-smoothstep(.31,.33,rm));',
        '    diffuseColor.rgb=mix(diffuseColor.rgb,fonte,plq);}}',
        'if(ty>.5){float cg=floor(s/25.), hg=mdH1(vec3(cg,floor(L)+3.,ty)), sg=cg*25.+12.5;',
        '  vec2 dg=vec2(s-sg,t-(hg>.5?1.:-1.)*(hw-.43));float av=step(abs(dg.x),.45)*step(abs(dg.y),.16)*step(5.,min(sg,L-sg));',
        '  float bF=1.-smoothstep(4.,9.,length(vMdPos-cameraPosition));',
        '  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.03,.032)*(1.+1.5*mix(.5,step(.5,fract(dg.x*12.)),bF)),av);plq=max(plq,av);}',
        'if(ty>.5&&ty<1.5||ty>2.5){',
        '  mk+=step(abs(t),.07)*step(.5,fract(s/6.))*step(6.,bout);',
        '  mk+=step(1.2,bout)*step(bout,4.)*step(fract((t+hw)/1.1),.5)*step(abs(t),hw-.45);',
        '  if(ty<1.5){mk+=step(4.35,s)*step(s,4.7)*step(0.,t)*step(t,hw-.4)+step(4.35,L-s)*step(L-s,4.7)*step(t,0.)*step(-hw+.4,t);}',
        '}',
        'if(ty>1.5&&ty<2.5){mk+=step(abs(abs(t)-.12),.06);mk+=step(abs(abs(t)-hw+.35),.07)*.85;}',
        'mk=clamp(mk,0.,1.)*(.82+.18*mdA.g)*(1.-plq);',
        // Les traces de pneus, au milieu de chaque voie : un peu plus sombres et lisses.
        'float trace=smoothstep(.9,0.,abs(abs(t)-hw*.5))*step(.5,ty)*.12;',
        'diffuseColor.rgb*=1.-trace;',
        'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78),mk);'].join('\n'))
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(mix(roughnessFactor,.42,pon),.62,mk),.72,plq);')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float mdF=fract(sin(dot(floor(vMdPos.xz*.35),vec2(12.99,78.23)))*43758.5);float mdFl=smoothstep(.55,.75,sin(vMdPos.x*.21+sin(vMdPos.z*.17)*2.)*.5+.5+mdF*.2);float mdMo=uPluie*(.45+.55*mdFl);diffuseColor.rgb*=1.-.45*mdMo;roughnessFactor=mix(roughnessFactor,.04,mdMo*mdFl);}');
  });
  // Les trottoirs : dalles de béton (tous les 3 m) ; la bordure de granit sur les côtés.
  // (grille : le calepinage de la texture — colonnes et rangées par carreau, à joints décalés une rangée sur deux —
  //  pour donner à chaque dalle sa nuance ; sans grille, des nuances par taches)
  var dalle=function(tex,ech,coul,grille){var u={value:parseFloat(ech)}, ug={value:new T.Vector2(grille?grille[0]:0,grille?grille[1]:0)};return mdvPatch(new T.MeshStandardMaterial({map:mdvTx(tex,true),normalMap:mdvTx(tex.replace('.jpg','_n.jpg')),roughness:.85,metalness:0,envMap:env,envMapIntensity:1,color:coul||0xffffff}),'dalle',function(sh){
    sh.uniforms.uDalleE=u;sh.uniforms.uDalleG=ug;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vHaut;').replace('#include <begin_vertex>','#include <begin_vertex>\nvHaut=normal.y;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vHaut;uniform float uDalleE;uniform vec2 uDalleG;')
      .replace('#include <map_fragment>',['vec2 mdUv=vHaut>.5?vMdPos.xz*uDalleE:vec2(vMdPos.x+vMdPos.z,vMdPos.y)*.8;vec4 mdT=mapTexelToLinear(texture2D(map,mdUv));vec3 mdD=mdT.rgb;',
        // Chaque dalle sa nuance (quelques-unes tachées), les petites taches sombres des trottoirs (de près).
        'if(vHaut>.5){float hs;if(uDalleG.x>0.){float rg=floor(mdUv.y*uDalleG.y), cg=floor(mdUv.x*uDalleG.x-mod(rg,2.)*.5);hs=mdH1(vec3(cg,rg,7.));}else hs=mdH1(vec3(floor(vMdPos.xz*.55),3.))*.6+.4*mdH1(vec3(floor(vMdPos.xz*.21),5.));',
        '  mdD*=(.91+.18*hs)*(1.-.16*step(.95,hs));',
        '  vec2 fc=fract(vMdPos.xz*7.)-.5;float gm=step(.982,mdH1(vec3(floor(vMdPos.xz*7.),1.)))*(1.-smoothstep(.12,.2,length(fc)))*(1.-smoothstep(20.,40.,length(vMdPos-cameraPosition)));mdD*=1.-.4*gm;}',
        'diffuseColor.rgb*=vHaut>.5?mdD:vec3(.36,.37,.38)*(.8+.4*mdT.g);'].join('\n'))
      .replace('#include <normal_fragment_maps>','#ifdef OBJECTSPACE_NORMALMAP\n#include <normal_fragment_maps>\n#else\n{vec3 mapN=texture2D(normalMap,mdUv).xyz*2.-1.;mapN.xy*=normalScale;normal=perturbNormal2Arb(-vViewPosition,normal,mapN,faceDirection);}\n#endif'+MDV_MOUILLE);
  })};
  M.trottoir=dalle('sol_trottoir.jpg','.34',0xE8E4DE,[3,6]);M.trottoir.side=T.DoubleSide;
  M.place=dalle('sol_place.jpg','.24',0xF4EEE4);M.place.side=T.DoubleSide;
  M.pont=mdvPatch(new T.MeshStandardMaterial({map:mdvTx('beton.jpg',true),roughness:.85,metalness:0,envMap:env,envMapIntensity:1,side:T.DoubleSide}),'pont',function(sh){
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vMdN2;').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvMdN2=objectNormal;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vMdN2;')
      .replace('#include <map_fragment>','{vec3 mdA=abs(vMdN2);mdA/=(mdA.x+mdA.y+mdA.z);vec3 p=vMdPos*.12;vec4 mdT=texture2D(map,p.zy)*mdA.x+texture2D(map,p.xz)*mdA.y+texture2D(map,p.xy)*mdA.z;diffuseColor*=mapTexelToLinear(mdT)*1.1;}');
    mdvMouille(sh);
  });
  M.cable=new T.LineBasicMaterial({color:0xD8DCE0,transparent:true,opacity:.85});
  MDR_MATS=M;return M;
}

/* ── La voirie d'une île en damier : les rues entre les carrefours, les carrefours, l'avenue du pont ; les trottoirs
   de chaque îlot (la place a ses dalles de pierre) et ceux de l'avenue. ── */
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
  // Les trottoirs du bord de la ville (là où une rue n'a pas d'îlot d'un côté).
  (U.bandes||[]).forEach(function(R){Gt.dalle(mdRect(U,R.cu,R.cv,R.hu,R.hv),U.placeH-.3,yt)});
}
/* Un rectangle du damier (centre u, v ; demi-tailles) en contour du monde, sens trigonométrique vu du dessus. */
function mdRect(U,u,v,hu,hv){return [[-1,-1],[1,-1],[1,1],[-1,1]].map(function(s){var q=mdMonde(U,u+s[0]*hu,v+s[1]*hv);return {x:q.x,z:q.z}})}
/* ── La voirie de la cité en étoile : les anneaux coupés par les avenues, les avenues entre les anneaux (jusqu'au quai),
   les carrefours ; les îlots courbes, la place du Trésor et la promenade du quai. ── */
function mdVoirieEtoile(il,Gc,Gt,Gp){
  var U=il.urb, E=MD_ETOILE, y=U.placeH+.02, yt=U.placeH+MD_TROT_H, N=U.radiales.length, dA=Math.PI*2/N, ha=E.avenue/2;
  var arc=function(r,a0,a1,yy){var n=Math.max(2,Math.ceil(Math.abs(a1-a0)*r/2.5)), o=[];for(var k=0;k<=n;k++){var a=a0+(a1-a0)*k/n;o.push({x:Math.cos(a)*r,y:yy==null?y:yy,z:Math.sin(a)*r})}return o};
  [E.b1,E.b2,E.quai].forEach(function(A,ai){
    var rc=(A[0]+A[1])/2, hw=(A[1]-A[0])/2;
    U.radiales.forEach(function(a){
      var d0=Math.asin(Math.min(1,(ha)/rc)), a0=a+d0, a1=a+dA-d0;
      Gc.bande(arc(rc,a0,a1),hw,ai===0?3:1);
      // Le carrefour sous l'avenue.
      Gc.bande(arc(rc,a-d0,a+d0),hw,0);
    });
  });
  U.radiales.forEach(function(a){
    var c=Math.cos(a), s=Math.sin(a), seg=function(r0,r1,ty){Gc.bande([{x:c*r0,y:y,z:s*r0},{x:c*r1,y:y,z:s*r1}],ha,ty)};
    seg(E.b1[1],E.b2[0],1);seg(E.b2[1],E.quai[0],1);
    var rq=mdRayonCote(il,a)-1.5;seg(E.quai[1],rq,2);
  });
  // Les îlots de chaque secteur, la place, la promenade.
  var dalleSect=function(r0,r1,a,yy,surCote){
    // (assez de points pour suivre la côte : en quatre morceaux, la promenade laissait voir la terre le long du parapet)
    // (côté mer, l'avenue se découpe au rayon de la côte : avec r1 = 0, l'arc extérieur partait à un quart de tour et
    // tordait les dalles de la promenade — la moitié regardait vers le bas et le quai paraissait noir en plein soleil)
    var rn=surCote?mdRayonCote(il,a+dA/2):r1, d0=Math.asin(Math.min(1,ha/r0)), d1=Math.asin(Math.min(1,ha/Math.max(rn,ha))), n=Math.max(4,Math.ceil(dA*rn/(surCote?1.5:3))), ext=[], int=[];
    for(var k=0;k<=n;k++){var f=k/n, ae=a+d1+(dA-2*d1)*f, ai=a+d0+(dA-2*d0)*f, re=surCote?mdRayonCote(il,ae)-.3:r1;
      ext.push({x:Math.cos(ae)*re,z:Math.sin(ae)*re});int.push({x:Math.cos(ai)*r0,z:Math.sin(ai)*r0})}
    Gt.dalleArc(ext,int,U.placeH-.3,yy);
  };
  U.radiales.forEach(function(a){dalleSect(E.b1[1],E.b2[0],a,yt);dalleSect(E.b2[1],E.quai[0],a,yt);dalleSect(E.quai[1],0,a,yt,true)});
  var pl=[];for(var k=0;k<64;k++){var b=-k/64*Math.PI*2;pl.push({x:Math.cos(b)*E.place,z:Math.sin(b)*E.place})}
  Gp.dalle(pl.reverse(),U.placeH-.3,yt);
}

/* ── Les ponts : un tablier routier (deux voies, deux trottoirs), un pylône central et ses haubans, des piles dans la
   mer ; les passerelles de bois et d'acier ; les pontons de la marina. ── */
function mdPonts(S,Gc,Gt,I){
  var T=THREE, W=S.W, M=mdRueMats(S.env), V=mdVilleMats(S.env), m4=new T.Matrix4();
  var cables=[], piles=new MdGeo();
  W.tous.forEach(function(P){
    var n=Math.max(4,Math.ceil(P.L/2.5)), pts=[];
    for(var k=0;k<=n;k++){var s=k/n*P.L;pts.push({x:P.x0+P.ux*s,y:mdTablier(W,P,s),z:P.z0+P.uz*s,s:s})}
    var lx=-P.uz, lz=P.ux;
    var g=I.groupe((P.x0+P.x1)/2,(P.z0+P.z1)/2,P.L/2+6,110);
    if(P.type==='route'){
      Gc.bande(pts.map(function(q){return {x:q.x,y:q.y+.02,z:q.z}}),4,2);
      // Les trottoirs du pont et leur bordure.
      [-1,1].forEach(function(sg){
        var ext=[], int=[];
        pts.forEach(function(q){ext.push({x:q.x+lx*sg*6,y:q.y,z:q.z+lz*sg*6});int.push({x:q.x+lx*sg*4,y:q.y,z:q.z+lz*sg*4})});
        mdBandeDalle(Gt,sg>0?int:ext,sg>0?ext:int,MD_TROT_H);
      });
      // Le caisson du tablier, sous la route.
      mdCaisson(piles,pts,lx,lz,6.2,1.4);
      // Les garde-corps (poteaux et lisses) et les lampadaires doubles.
      for(var k2=0;k2<pts.length;k2++){var q=pts[k2];
        [-1,1].forEach(function(sg){var x=q.x+lx*sg*5.92, z=q.z+lz*sg*5.92;I.poser(g,'#c_metal',mdvMatM(x,q.y+MD_TROT_H+.55,z,0,.07,1.1,.07,m4))});
        if(k2<pts.length-1){var q2=pts[k2+1], mx=(q.x+q2.x)/2, mz=(q.z+q2.z)/2, my=(q.y+q2.y)/2, l=Math.hypot(q2.x-q.x,q2.z-q.z), pe=Math.atan2(q2.y-q.y,l), ry=Math.atan2(P.ux,P.uz);
          [-1,1].forEach(function(sg){[1.05,.55].forEach(function(hh){I.poser(g,'#c_metal',mdvMatM(mx+lx*sg*5.92,my+MD_TROT_H+hh,mz+lz*sg*5.92,ry,.06,.06,l+.02,m4).multiply(mdvRotX(-pe)))})})}
      }
      for(var s2=12;s2<P.L-8;s2+=24){var y2=mdTablier(W,P,s2), x2=P.x0+P.ux*s2, z2=P.z0+P.uz*s2;
        [-1,1].forEach(function(sg){I.poser(g,'Lampadaire_2',mdvMatM(x2+lx*sg*5.3,y2+MD_TROT_H,z2+lz*sg*5.3,Math.atan2(P.ux,P.uz)+Math.PI/2,1.1,1.1,1.1,m4));S.lumieres.push({x:x2+lx*sg*5.3,y:y2+4.6,z:z2+lz*sg*5.3});
          (S.lampesBan=S.lampesBan||[]).push({x:x2+lx*sg*5.3,z:z2+lz*sg*5.3,y:y2+MD_TROT_H,tx:-lx*sg,tz:-lz*sg,ux:P.ux,uz:P.uz,ile:P.ile,pont:true})})}
      // Le pylône au milieu : deux fûts en A au-dessus des trottoirs, une traverse ; les haubans en éventail.
      var sm=P.L/2, ym=mdTablier(W,P,sm), xm=P.x0+P.ux*sm, zm=P.z0+P.uz*sm, hp=34;
      [-1,1].forEach(function(sg){var bx=xm+lx*sg*6.6, bz=zm+lz*sg*6.6, tx=xm+lx*sg*1.2, tz=zm+lz*sg*1.2;
        mdPoteau(piles,bx,ym-1.5,bz,tx,ym+hp,tz,.9,.6);
        for(var c=1;c<=8;c++)[-1,1].forEach(function(dir){var sc=sm+dir*(10+c*8.5);if(sc<4||sc>P.L-4)return;
          var yc=mdTablier(W,P,sc), f=1-c*.052, ay=ym-1.5+(hp+1.5)*f;
          cables.push(bx+(tx-bx)*f,ay,bz+(tz-bz)*f, P.x0+P.ux*sc+lx*sg*5.95,yc+.7,P.z0+P.uz*sc+lz*sg*5.95)});
      });
      mdPoteau(piles,xm+lx*6.4,ym+hp*.62,zm+lz*6.4,xm-lx*6.4,ym+hp*.62,zm-lz*6.4,.55,.55);
      // Les piles, tous les 30 m, jusqu'au fond.
      for(var s3=26;s3<P.L-20;s3+=30){if(Math.abs(s3-sm)<12)continue;var y3=mdTablier(W,P,s3), x3=P.x0+P.ux*s3, z3=P.z0+P.uz*s3, fond=Math.min(-1,mdHaut(W,x3,z3));
        // (des obstacles pour qui nage dessous : du fond jusqu'au tablier, qu'on enjambe en marchant dessus)
        [-1,1].forEach(function(sg){mdPoteau(piles,x3+lx*sg*3.2,fond,z3+lz*sg*3.2,x3+lx*sg*3.2,y3-1.3,z3+lz*sg*3.2,1.1,1.1);S.cols.push({x:x3+lx*sg*3.2,z:z3+lz*sg*3.2,r:1.2,y0:fond,h:y3-1.3-fond})})}
      S.cols.push({x:xm+lx*6.6,z:zm+lz*6.6,r:1.1,h:40},{x:xm-lx*6.6,z:zm-lz*6.6,r:1.1,h:40});
    }else{
      // Passerelle ou ponton : un platelage de bois, des garde-corps d'acier (le ponton n'en a pas).
      var hw=P.l/2;
      for(var k3=0;k3<pts.length-1;k3++){var a=pts[k3], b=pts[k3+1], l2=Math.hypot(b.x-a.x,b.z-a.z), pe2=Math.atan2(b.y-a.y,l2), ry2=Math.atan2(P.ux,P.uz);
        I.poser(g,'#c_bois',mdvMatM((a.x+b.x)/2,(a.y+b.y)/2-.1,(a.z+b.z)/2,ry2,P.l,.2,l2+.04,m4).multiply(mdvRotX(-pe2)));
        if(P.type==='passerelle')[-1,1].forEach(function(sg){I.poser(g,'#c_metal',mdvMatM((a.x+b.x)/2+lx*sg*(hw-.05),(a.y+b.y)/2+1.05,(a.z+b.z)/2+lz*sg*(hw-.05),ry2,.05,.05,l2+.02,m4).multiply(mdvRotX(-pe2)))});}
      for(var k4=0;k4<pts.length;k4+=2){var q4=pts[k4];
        if(P.type==='passerelle')[-1,1].forEach(function(sg){I.poser(g,'#c_metal',mdvMatM(q4.x+lx*sg*(hw-.05),q4.y+.52,q4.z+lz*sg*(hw-.05),0,.05,1.05,.05,m4))});
        var fd=Math.min(-.5,mdHaut(W,q4.x,q4.z));
        if(q4.y-fd>1.2&&k4%4===0)[-1,1].forEach(function(sg){I.poser(g,'#c_bois',mdvMatM(q4.x+lx*sg*(hw-.2),(q4.y+fd)/2-.2,q4.z+lz*sg*(hw-.2),0,.25,q4.y-fd,.25,m4));S.cols.push({x:q4.x+lx*sg*(hw-.2),z:q4.z+lz*sg*(hw-.2),r:.3,y0:fd,h:q4.y-.3-fd})});
      }
    }
  });
  var cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(cables,3));
  var cl=new T.LineSegments(cg,M.cable);cl.frustumCulled=false;S.scene.add(cl);
  var pm=new T.Mesh(piles.geo(),M.pont);pm.castShadow=true;pm.receiveShadow=true;S.scene.add(pm);
}
function mdvMatM(x,y,z,ry,sx,sy,sz,out){
  var T=THREE;if(!MDV_V3){MDV_V3=new T.Vector3();MDV_Q=new T.Quaternion();MDV_S=new T.Vector3()}
  return (out||new T.Matrix4()).compose(MDV_V3.set(x,y,z),MDV_Q.setFromAxisAngle(MDV_Y||(MDV_Y=new T.Vector3(0,1,0)),ry||0),MDV_S.set(sx||1,sy||1,sz||1));
}
/* Une bande de dalle entre deux lignes (gauche, droite), de hauteur h au-dessus des points. */
function mdBandeDalle(G,A,B,h){
  var prev=null;
  for(var k=0;k<A.length;k++){var a=A[k], b=B[k];
    var i0=G.v(a.x,a.y+h,a.z,0,1,0,a.x,a.z,1,0,0), i1=G.v(b.x,b.y+h,b.z,0,1,0,b.x,b.z,1,0,0);
    if(prev)G.quad(prev[0],prev[1],i1,i0);prev=[i0,i1]}
  // La bordure côté chaussée.
  for(var k2=0;k2<A.length-1;k2++){var p=B[k2], q=B[k2+1], dx=q.x-p.x, dz=q.z-p.z, l=Math.hypot(dx,dz)||1;
    var j0=G.v(p.x,p.y,p.z,-dz/l,0,dx/l,0,0,0,0,0), j1=G.v(q.x,q.y,q.z,-dz/l,0,dx/l,l,0,0,0,0), j2=G.v(q.x,q.y+h,q.z,-dz/l,0,dx/l,l,h,0,0,0), j3=G.v(p.x,p.y+h,p.z,-dz/l,0,dx/l,0,h,0,0,0);
    G.quad(j0,j3,j2,j1)}
}
/* Le caisson d'un tablier : une poutre de béton sous la chaussée (largeur w, hauteur h), qui suit le profil. */
function mdCaisson(G,pts,lx,lz,w,h){
  var hw=w/2, prev=null;
  for(var k=0;k<pts.length;k++){var q=pts[k];
    var a=[q.x+lx*hw,q.y-.02,q.z+lz*hw], b=[q.x-lx*hw,q.y-.02,q.z-lz*hw], c=[q.x-lx*hw*.7,q.y-h,q.z-lz*hw*.7], d=[q.x+lx*hw*.7,q.y-h,q.z+lz*hw*.7];
    var ids=[a,b,c,d].map(function(v,i){var n=i===0?[lx,0,lz]:i===1?[-lx,0,-lz]:[0,-1,0];return G.v(v[0],v[1],v[2],n[0],n[1],n[2],0,0,0,0,0)});
    if(prev){G.quad(prev[0],ids[0],ids[3],prev[3]);G.quad(prev[3],ids[3],ids[2],prev[2]);G.quad(prev[2],ids[2],ids[1],prev[1])}
    prev=ids}
}
/* Un poteau de section carrée entre deux points (base a, sommet b), de demi-largeurs wa en bas, wb en haut. */
function mdPoteau(G,ax,ay,az,bx,by,bz,wa,wb){
  var T=THREE, d=new T.Vector3(bx-ax,by-ay,bz-az), u=new T.Vector3(0,1,0);
  if(Math.abs(d.clone().normalize().y)>.9)u.set(1,0,0);
  var e1=new T.Vector3().crossVectors(d,u).normalize(), e2=new T.Vector3().crossVectors(e1,d).normalize();
  var c=[[1,1],[-1,1],[-1,-1],[1,-1]];
  for(var k=0;k<4;k++){var p=c[k], q=c[(k+1)%4], nx=(p[0]+q[0])/2, nz=(p[1]+q[1])/2, n=e1.clone().multiplyScalar(nx).add(e2.clone().multiplyScalar(nz)).normalize();
    var v=function(w,s,o){return [o.x+(e1.x*s[0]+e2.x*s[1])*w,o.y+(e1.y*s[0]+e2.y*s[1])*w,o.z+(e1.z*s[0]+e2.z*s[1])*w]};
    var A={x:ax,y:ay,z:az}, B={x:bx,y:by,z:bz}, p0=v(wa,p,A), p1=v(wa,q,A), p2=v(wb,q,B), p3=v(wb,p,B);
    var i0=G.v(p0[0],p0[1],p0[2],n.x,n.y,n.z,0,0,0,0,0), i1=G.v(p1[0],p1[1],p1[2],n.x,n.y,n.z,1,0,0,0,0), i2=G.v(p2[0],p2[1],p2[2],n.x,n.y,n.z,1,1,0,0,0), i3=G.v(p3[0],p3[1],p3[2],n.x,n.y,n.z,0,1,0,0,0);
    G.quad(i0,i1,i2,i3)}
}

/* ── La vie de la rue ── */
// Les couleurs des voitures, prises au vrai (le blanc, le gris, le noir et l'argent dominent).
var MDR_AUTOS=['Auto_NormalCar1','Auto_NormalCar2','Auto_SUV','Auto_SportsCar','Auto_SportsCar2','Auto_NormalCar1','Auto_NormalCar2','Auto_SUV','Auto_Taxi'];
var MDR_PEINTURES=[0xF2F2F0,0xEDEDED,0x1A1B1E,0x111214,0x9EA3A8,0xB8BCC0,0x5E6369,0x22324A,0x7E1E22,0x2E4636,0xC9B79A,0x3C4E66,0xD8D2C4];
var MDR_COUL=null;
function mdrPeinture(rnd){if(!MDR_COUL)MDR_COUL=MDR_PEINTURES.map(function(h){return new THREE.Color(h).convertSRGBToLinear()});return MDR_COUL[Math.floor(rnd()*MDR_COUL.length)]}
/* Ce qui borde une rue droite (de a à b, demi-chaussée h) : lampadaires, arbres d'alignement, voitures garées.
   cote(+1 = à droite du sens a → b) dit s'il y a un trottoir ; o = {arbres, garer, lampe}. */
function mdBordRue(S,I,g,a,b,h,yC,yT,rnd,o){
  var T=THREE, dx=b.x-a.x, dz=b.z-a.z, L=Math.hypot(dx,dz), ux=dx/L, uz=dz/L, lx=-uz, lz=ux, ry=Math.atan2(ux,uz), m4=new T.Matrix4();
  [-1,1].forEach(function(sg){
    if(!o.cote(sg))return;
    var off=h+.55, nl=o.sansLampe?0:Math.max(1,Math.round(L/(o.pasLampe||18)));
    for(var k=0;k<nl;k++){var s=(k+(sg>0?.25:.75))/nl*L, x=a.x+ux*s+lx*sg*off, z=a.z+uz*s+lz*sg*off;
      I.poser(g,o.lampe||'Lampadaire_1',mdvMatM(x,yT,z,ry+(sg>0?-Math.PI/2:Math.PI/2),1.08,1.08,1.08,m4));S.lumieres.push({x:x,y:yT+4.25,z:z});
      // (une avenue qui mène à une firme porte ses bannières : monde-enseignes.js)
      if(o.ban)(S.lampesBan=S.lampesBan||[]).push({x:x,z:z,y:yT,tx:-lx*sg,tz:-lz*sg,ux:ux,uz:uz,ile:o.ban});
      S.cols.push({x:x,z:z,r:.22,h:4.4})}
    if(o.arbres){var na=Math.floor(L/8.5);
      for(var k2=0;k2<na;k2++){var s2=(k2+.5)/na*L;if(Math.abs((s2/L*nl-(sg>0?.25:.75))-Math.round(s2/L*nl-(sg>0?.25:.75)))<.18)continue;
        var x2=a.x+ux*s2+lx*sg*(h+1.25), z2=a.z+uz*s2+lz*sg*(h+1.25);
        mdArbreVille(S,x2,yT,z2,rnd,o.essence);
        I.poser(g,'#c_noir',mdvMatM(x2,yT+.005,z2,ry,1.2,.012,1.2,m4))}}
    if(o.garer){for(var s3=5.5;s3<L-5;s3+=5.7){if(rnd()>.62)continue;
      // (garées dans le sens de la marche : on roule à droite, le trottoir est à leur droite)
      var x3=a.x+ux*s3+lx*sg*(h-1.02), z3=a.z+uz*s3+lz*sg*(h-1.02), ry3=ry+(sg>0?0:Math.PI)+(rnd()-.5)*.04;
      // Les vrais véhicules (on les conduit) ; sinon ceux du kit.
      if(typeof mdvhGarer==='function'&&mdvhGarer(S,x3,yC,z3,ry3,rnd))continue;
      var mod=MDR_AUTOS[Math.floor(rnd()*MDR_AUTOS.length)];
      I.poser(g,mod,mdvMatM(x3,yC,z3,ry3,1,1,1,m4),mdrPeinture(rnd));
      S.cols.push({x:x3,z:z3,r:1.15,h:1.5,auto:true})}}
  });
}
/* Un arbre de ville : un platane (un grand feuillu), parfois un plus petit ; il rejoint la forêt (ses lointains). */
function mdArbreVille(S,x,y,z,rnd,ess){
  var t=ess||(rnd()<.7?'CommonTree_3':'CommonTree_5'), s=(t==='CommonTree_3'?1.35:1.5)*(.85+rnd()*.3);
  (S.arbres=S.arbres||[]).push({t:t,x:x,y:y-.05,z:z,s:s,r:rnd()*6.28,ville:true});
  S.cols.push({x:x,z:z,r:.35,h:8});
}
function mdBanc(S,I,g,x,y,z,ry){
  var m4=new THREE.Matrix4(), c=Math.cos(ry), s=Math.sin(ry), at=function(lx,ly,lz){return [x+lx*c+lz*s,y+ly,z-lx*s+lz*c]};
  var p=at(0,.46,0);I.poser(g,'#c_bois',mdvMatM(p[0],p[1],p[2],ry,1.9,.07,.48,m4));
  p=at(0,.78,-.24);I.poser(g,'#c_bois',mdvMatM(p[0],p[1],p[2],ry,1.9,.36,.05,m4));
  [-.8,.8].forEach(function(lx){var q=at(lx,.23,0);I.poser(g,'#c_noir',mdvMatM(q[0],q[1],q[2],ry,.06,.46,.5,m4))});
}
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
    mdBordRue(S,I,g,a,b,h,yC,yT,rnd,{arbres:true,garer:false,lampe:'Lampadaire_2',ban:il.id,cote:function(){return true}})}
  // Les feux tricolores aux carrefours d'au moins trois rues, sur deux angles opposés.
  Object.keys(U.noeuds).forEach(function(k){var n=U.noeuds[k];if(n.n<3)return;
    var g=I.groupe(n.x,n.z,8,80);
    [[1,1,0],[-1,-1,Math.PI]].forEach(function(c){var q=mdMonde(U,n.u+c[0]*(h+.7),n.v+c[1]*(h+.7)), ry=Math.atan2(U.ux,U.uz)+c[2];
      if(!trot(q.x,q.z))return;
      I.poser(g,'Feu_2',mdvMatM(q.x,yT,q.z,ry+Math.PI,1,1,1,m4));I.poser(g,'Feu_1',mdvMatM(q.x,yT,q.z,ry-Math.PI/2,1,1,1,m4).multiply(mdvEch(1,1,1)));
      S.cols.push({x:q.x,z:q.z,r:.25,h:5})});
  });
  // La place : des bornes sur le pourtour, quatre arbres, des bancs face à la tour.
  var B=U.ilotsCle['0,0'], g2=I.groupe(U.ox,U.oz,20,110), hb=MD_ILOT/2-.45;
  for(var e=0;e<4;e++)for(var q2=-hb+2;q2<=hb-2;q2+=2.6){var uu=[q2,hb,-q2,-hb][e], vv=[-hb,q2,hb,-q2][e], p=mdMonde(U,uu,vv);I.poser(g2,'Prop_Bollard',mdvMatM(p.x,yT,p.z,0,1,1,1,m4))}
  [[1,1],[-1,1],[1,-1],[-1,-1]].forEach(function(s){var p=mdMonde(U,s[0]*10.4,s[1]*10.4);mdArbreVille(S,p.x,yT,p.z,rnd,'CommonTree_3')});
  [[0,10.5,0],[0,-10.5,Math.PI],[10.5,0,Math.PI/2],[-10.5,0,-Math.PI/2]].forEach(function(b0){var p=mdMonde(U,b0[0]+(b0[1]===0?0:4),b0[1]+(b0[0]===0?0:4)), ry=Math.atan2(U.ux,U.uz)+b0[2]+Math.PI;mdBanc(S,I,g2,p.x,yT,p.z,ry)});
}
/* Le mobilier de la cité : le long des anneaux et des avenues, la place du Trésor, la promenade du quai. */
function mdMobilierEtoile(S,il,I){
  var U=il.urb, E=MD_ETOILE, yC=U.placeH, yT=U.placeH+MD_TROT_H, rnd=mdAlea(991), m4=new THREE.Matrix4(), N=U.radiales.length, dA=Math.PI*2/N, ha=E.avenue/2;
  var trot=function(x,z){return !!mdTrottoir(S.W,x,z)};
  // Les anneaux, découpés en arcs droits de ~9 m (assez courts pour suivre la courbe).
  [E.b1,E.b2,E.quai].forEach(function(A,ai){
    var rc=(A[0]+A[1])/2, hw=(A[1]-A[0])/2;
    U.radiales.forEach(function(a){
      var d0=Math.asin(Math.min(1,(ha+2)/rc)), a0=a+d0, a1=a+dA-d0, n=Math.max(1,Math.round((a1-a0)*rc/9));
      var g=I.groupe(Math.cos(a+dA/2)*rc,Math.sin(a+dA/2)*rc,(a1-a0)*rc/2+4,85);
      for(var k=0;k<n;k++){var b0=a0+(a1-a0)*k/n, b1=a0+(a1-a0)*(k+1)/n, P0={x:Math.cos(b0)*rc,z:Math.sin(b0)*rc}, P1={x:Math.cos(b1)*rc,z:Math.sin(b1)*rc};
        mdBordRue(S,I,g,P0,P1,hw,yC,yT,rnd,{pasLampe:18,sansLampe:k%3!==1,arbres:ai>0&&k%2===0,garer:false,lampe:ai===0?'Lampadaire_2':'Lampadaire_1',cote:function(sg){var mx=(P0.x+P1.x)/2, mz=(P0.z+P1.z)/2, l=Math.hypot(P1.x-P0.x,P1.z-P0.z), lx=-(P1.z-P0.z)/l, lz=(P1.x-P0.x)/l;return trot(mx+lx*sg*(hw+1.2),mz+lz*sg*(hw+1.2))}})}
    });
  });
  // Les avenues : une double rangée de platanes, des lampadaires doubles.
  U.radiales.forEach(function(a,ka){
    var c=Math.cos(a), s=Math.sin(a), segs=[[E.b1[1]+1,E.b2[0]-1],[E.b2[1]+1,E.quai[0]-1],[E.quai[1]+1,mdRayonCote(il,a)-2]], ile=S.W.iles[ka];
    segs.forEach(function(r,k){var P0={x:c*r[0],z:s*r[0]}, P1={x:c*r[1],z:s*r[1]}, g=I.groupe(c*(r[0]+r[1])/2,s*(r[0]+r[1])/2,(r[1]-r[0])/2+4,90);
      mdBordRue(S,I,g,P0,P1,ha,yC,yT,rnd,{pasLampe:16,arbres:true,garer:k<2,lampe:'Lampadaire_2',ban:ile&&ile.id,cote:function(){return true}})});
  });
  // La place du Trésor : lampadaires doubles en couronne, platanes, bancs tournés vers le Trésor, quatre fontaines.
  var g=I.groupe(0,0,40,140);
  // (décalés d'un demi-pas : ils encadrent l'entrée de chaque avenue au lieu de se dresser au milieu)
  for(var k=0;k<24;k++){var b=(k+.5)/24*Math.PI*2, x=Math.cos(b)*38.6, z=Math.sin(b)*38.6;I.poser(g,'Lampadaire_2',mdvMatM(x,yT,z,-b,1.15,1.15,1.15,m4));S.lumieres.push({x:x,y:yT+4.6,z:z});S.cols.push({x:x,z:z,r:.25,h:5})}
  for(var k2=0;k2<12;k2++){var b2=(k2+.5)/12*Math.PI*2;mdArbreVille(S,Math.cos(b2)*35,yT,Math.sin(b2)*35,rnd,'CommonTree_3')}
  for(var k3=0;k3<16;k3++){var b3=(k3+.25)/16*Math.PI*2;if(k3%4===0)continue;mdBanc(S,I,g,Math.cos(b3)*28.5,yT,Math.sin(b3)*28.5,Math.atan2(-Math.cos(b3),-Math.sin(b3))+Math.PI)}
  [0,1,2,3].forEach(function(q){var b4=Math.PI/4+q*Math.PI/2;mdFontaine(S,I,g,Math.cos(b4)*31,yT,Math.sin(b4)*31)});
  // La promenade : le parapet de pierre au bord de l'eau, des lampadaires, des bancs face à la mer, des arbres.
  var np=180, pts=[];for(var k4=0;k4<=np;k4++){var b5=k4/np*Math.PI*2, r5=mdRayonCote(il,b5)-.35;pts.push({x:Math.cos(b5)*r5,z:Math.sin(b5)*r5,a:b5})}
  for(var k5=0;k5<np;k5++){var p0=pts[k5], p1=pts[k5+1], am=(p0.a+p1.a)/2;
    if(U.radiales.some(function(r){return Math.abs(((am-r+Math.PI*3)%(Math.PI*2))-Math.PI)*130<7}))continue;
    if(U.ports.some(function(p){return Math.abs(((am-p.a+Math.PI*3)%(Math.PI*2))-Math.PI)*130<2.2}))continue;
    var gg=I.groupe((p0.x+p1.x)/2,(p0.z+p1.z)/2,6,85), l=Math.hypot(p1.x-p0.x,p1.z-p0.z), ry=Math.atan2(p1.x-p0.x,p1.z-p0.z);
    I.poser(gg,'#c_pierre',mdvMatM((p0.x+p1.x)/2,yT+.45,(p0.z+p1.z)/2,ry,.45,.9,l+.05,m4));
    if(k5%4===0){var xl=(p0.x+p1.x)/2-Math.cos(am)*1.2, zl=(p0.z+p1.z)/2-Math.sin(am)*1.2;I.poser(gg,'Lampadaire_1',mdvMatM(xl,yT,zl,-am,1.1,1.1,1.1,m4));S.lumieres.push({x:xl,y:yT+4.25,z:zl})}
    if(k5%6===3)mdBanc(S,I,gg,(p0.x+p1.x)/2-Math.cos(am)*3,yT,(p0.z+p1.z)/2-Math.sin(am)*3,Math.atan2(Math.cos(am),Math.sin(am)));
    if(k5%5===1){var rt=mdRayonCote(il,am)-8;if(rt>E.quai[1]+3)mdArbreVille(S,Math.cos(am)*rt,yT,Math.sin(am)*rt,rnd,'CommonTree_5')}
  }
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

/* ── La circulation : des voitures qui roulent à droite dans les rues du damier (elles tournent aux carrefours, au
   hasard) et sur les boulevards de la cité ; elles freinent derrière une autre voiture et s'arrêtent devant un piéton. ── */
function MdTrafic(S){
  var T=THREE;this.S=S;this.v=[];this.ty={};var self=this, rnd=mdAlea(606);
  var mods=['Auto_NormalCar1','Auto_NormalCar2','Auto_SUV','Auto_SportsCar','Auto_SportsCar2','Auto_Taxi'];
  // Avec les vrais modèles (monde-auto.js), la circulation ne fait que rouler : MdAutos les dessine, roues comprises.
  var vrais=typeof MDVH!=='undefined'&&MDVH?mdvhIds().filter(function(k){return k!=='supercar'&&k!=='police'}):null;
  if(vrais&&vrais.length){mods=vrais;this.vh=this.v}
  else mods.forEach(function(m){var e=mdnInstances(S,m,40,true);if(e){e.carr=new Float32Array(40*3);e.cattr=new T.InstancedBufferAttribute(e.carr,3);e.cattr.setUsage(T.DynamicDrawUsage);
    e.meshes.forEach(function(ms){if(ms.material===mdVilleMats(S.env).carrosserie)ms.instanceColor=e.cattr});self.ty[m]=e}});
  var peindre=function(m){if(!self.vh)return mdrPeinture(rnd);var ci=Math.floor(rnd()*MDR_PEINTURES.length);return mdvhTeinte(m,ci)};
  // Avec les vrais véhicules, une moto sur huit (comme en ville) ; sinon un modèle au hasard.
  var motos=self.vh?mods.filter(function(k){return MDVH[k].cat==='moto'}):[], autos=self.vh?mods.filter(function(k){return MDVH[k].cat!=='moto'}):mods;
  var choisir=function(){return motos.length&&rnd()<.125?motos[Math.floor(rnd()*motos.length)]:autos[Math.floor(rnd()*autos.length)]};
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
      var m1=choisir();self.v.push({G:G,A:A,sens:rnd()<.5?1:-1,s:rnd()*A.L,vit:0,vmax:7+rnd()*4,m:m1,vh:self.vh?m1:null,c:peindre(m1),rot:0,vir:null,x:0,z:0,ry:0,y:A.y})}
  });
  // Les boulevards de la cité : on y tourne en rond, dans un sens par chaussée.
  var U=S.W.hub.urb, E=MD_ETOILE;
  [[E.b2,1],[E.b2,-1],[E.quai,1],[E.quai,-1]].forEach(function(q){
    var rc=(q[0][0]+q[0][1])/2-q[1]*1.05;
    for(var i=0;i<5;i++){var m2=choisir();self.v.push({anneau:true,r:rc,sens:q[1],a:rnd()*Math.PI*2,vit:0,vmax:8+rnd()*3,m:m2,vh:self.vh?m2:null,c:peindre(m2),rot:0,y:U.placeH,x:0,z:0,ry:0})}
  });
  this.t=0;
}
MdTrafic.prototype.maj=function(dt,cam,P){
  var T=THREE, self=this, m=MDT_M||(MDT_M=new T.Matrix4()), q=MDT_Q||(MDT_Q=new T.Quaternion()), v3=MDT_V||(MDT_V=new T.Vector3()), un=MDT_U||(MDT_U=new T.Vector3(1,1,1)), Y=MDT_Y||(MDT_Y=new T.Vector3(0,1,0)), mm=MDT_MM||(MDT_MM=new T.Matrix4());
  if(mdCalme())dt=0;
  for(var k in this.ty)this.ty[k].n=0;
  // Ce qui barre la route hors de la circulation : ton véhicule, et ceux que tu as laissés (peut-être en travers).
  var S=this.S, obs=[], VH=typeof MDVH!=='undefined'&&MDVH?MDVH:null;
  if(VH){var mv=S.vh&&S.vh.moi;if(mv&&VH[mv.id])obs.push({x:mv.x,z:mv.z,y:mv.y,l:mdvhDemiL(VH[mv.id]),L:VH[mv.id].L,fixe:Math.abs(mv.v)<.5});
    (S.garees||[]).forEach(function(g){if(g.laisse&&VH[g.id])obs.push({x:g.x,z:g.z,y:g.y,l:mdvhDemiL(VH[g.id]),L:VH[g.id].L,fixe:true})})}
  this.v.forEach(function(c){
    // Freiner : un piéton devant (à moins de 7 m dans l'axe), une voiture devant.
    var hx=Math.sin(c.ry), hz=Math.cos(c.ry), cible=c.vmax, fant=(c.fant||0)>0;if(fant)c.fant-=dt;
    if(P){var dx=P.x-c.x, dz=P.z-c.z, av=dx*hx+dz*hz, la=Math.abs(-dx*hz+dz*hx);if(av>0&&av<8&&la<1.6&&Math.abs(P.y-c.y)<2)cible=0}
    var Mc=VH&&c.vh?VH[c.vh]:null, lc=mdvhDemiL(Mc), Lc=Mc?Mc.L:4.4, bl=null;
    if(!fant)for(var i=0;i<self.v.length;i++){var o=self.v[i];if(o===c)continue;
      // Une voiture d'en face double un véhicule arrêté dans sa voie : on lui laisse la place (on s'arrête avant lui).
      if(o.dep&&o.decC>.3){var X=o.dep.o, xx=X.x-c.x, xz=X.z-c.z, aX=xx*hx+xz*hz, lX=-xx*hz+xz*hx;
        if(aX>0&&aX<70&&lX<-.5&&lX>-4.4){var Lo=VH&&o.vh&&VH[o.vh]?VH[o.vh].L:4.4;cible=Math.min(cible,Math.max(0,(aX-(X.L*.5+Lo+Lc*.5+5.5))*2))}}
      var ex=o.x-c.x, ez=o.z-c.z;if(ex*ex+ez*ez>100)continue;var a2=ex*hx+ez*hz, l2=Math.abs(-ex*hz+ez*hx);if(a2>0&&a2<7.5&&l2<1.4)cible=Math.min(cible,Math.max(0,(a2-5.5)*2))}
    // Ton véhicule, un véhicule laissé sur la chaussée : on s'arrête 3 m derrière (assez large pour ne pas le traverser) ;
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
    // Dessiner seulement les voitures proches (moins de 260 m).
    c.loin=Math.hypot(c.x-cam.x,c.z-cam.z)>260;
    if(c.vh){var Vm=MDVH[c.vh];c.rot=(c.rot+d/(Vm?Vm.r:.33))%(Math.PI*2);
      // Le virage : les roues avant braquent (la bicyclette : tan = lacet × empattement ÷ vitesse), une moto se penche.
      if(Vm&&dt>0){var dry=c.ry0==null?0:((c.ry-c.ry0+Math.PI*3)%(Math.PI*2))-Math.PI, w=dry/dt, vv=Math.max(c.vit,.6);c.ry0=c.ry;
        var br=Math.max(-.55,Math.min(.55,Math.atan(w*Vm.emp/vv)));c.braq=(c.braq||0)+(br-(c.braq||0))*Math.min(1,dt*6);
        if(Vm.cat==='moto'){var pen=Math.max(-.5,Math.min(.5,Math.atan(c.vit*w/9.81)));c.rl=(c.rl||0)+(-pen-(c.rl||0))*Math.min(1,dt*4)}}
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
