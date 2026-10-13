/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — le sol (outils/monde/) : le relief de chaque île, texturé d'après le vrai (CC0, Poly Haven) :
   sable de la plage (mouillé au bord de l'eau), herbe grasse et prairie mêlées, roche sur les pentes (projetée sur
   trois axes pour ne jamais s'étirer), le tout varié par de grandes taches pour qu'aucun motif ne se répète. La pluie
   le mouille, la neige le blanchit. Le quai de pierre de la Cité et le fond de la mer.
   ══════════════════════════════════════════════════════════════════════ */
var MDS_MAT=null;
var MDS_GLSL=[
'vec3 mdTri(sampler2D t,vec3 p,vec3 w){return mapTexelToLinear(texture2D(t,p.zy)).rgb*w.x+mapTexelToLinear(texture2D(t,p.xz)).rgb*w.y+mapTexelToLinear(texture2D(t,p.xy)).rgb*w.z;}',
'float mdN2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5),b=fract(sin(dot(i+vec2(1,0),vec2(127.1,311.7)))*43758.5),c=fract(sin(dot(i+vec2(0,1),vec2(127.1,311.7)))*43758.5),d=fract(sin(dot(i+vec2(1,1),vec2(127.1,311.7)))*43758.5);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}',
// L'anti-répétition : la même texture lue deux fois, la seconde tournée de 36°, à une autre échelle et décalée, les deux
// mêlées par un bruit lent (m) : le motif ne revient plus en damier.
'vec2 mdATr(vec2 uv){return vec2(uv.x*.809-uv.y*.588,uv.x*.588+uv.y*.809)*1.137+vec2(.371,.713);}',
'vec3 mdAT(sampler2D t,vec2 uv,float m){return mix(mapTexelToLinear(texture2D(t,uv)).rgb,mapTexelToLinear(texture2D(t,mdATr(uv))).rgb,m);}',
// (la normale lue dans la version tournée est ramenée dans le repère de la première)
'vec3 mdATn(sampler2D t,vec2 uv,float m){vec3 a=texture2D(t,uv).xyz*2.-1.;vec3 b=texture2D(t,mdATr(uv)).xyz*2.-1.;b.xy=vec2(b.x*.809+b.y*.588,-b.x*.588+b.y*.809);return normalize(mix(a,b,m));}'
].join('\n');
function mdSolMat(env){
  if(MDS_MAT)return MDS_MAT;
  var T=THREE;
  // (le reflet du ciel un peu plus fort : sous les arbres, le sol ne tombe plus dans le noir)
  var m=new T.MeshStandardMaterial({map:mdvTx('sol_colline.jpg',true),normalMap:mdvTx('sol_herbe_n.jpg'),roughness:.96,metalness:0,envMap:env,envMapIntensity:1.5});
  MDS_MAT=mdvPatch(m,'sol',function(sh){
    sh.uniforms.tPre={value:mdvTx('sol_herbe.jpg',true)};sh.uniforms.tSable={value:mdvTx('sol_sable.jpg',true)};sh.uniforms.tRoche={value:mdvTx('sol_roche.jpg',true)};
    sh.uniforms.tSableN={value:mdvTx('sol_sable_n.jpg')};sh.uniforms.tRocheN={value:mdvTx('sol_roche_n.jpg')};sh.uniforms.uNeige=MDS_U.uNeige;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSolN;').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvSolN=normalize(mat3(modelMatrix)*objectNormal);');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSolN;uniform sampler2D tPre;uniform sampler2D tSable;uniform sampler2D tRoche;uniform sampler2D tSableN;uniform sampler2D tRocheN;uniform float uNeige;')
      .replace('void main() {',MDS_GLSL+'\nvoid main() {')
      .replace('#include <map_fragment>',[
        'vec3 P=vMdPos; float h=P.y; vec3 N=normalize(vSolN); float pente=1.-N.y;',
        'float n1=mdN2(P.xz*.045), n2=mdN2(P.xz*.011+7.3), n3=mdN2(P.xz*.33), mAT=smoothstep(.3,.7,mdN2(P.xz*.019+3.7));',
        // Les poids : le sable sous 2 m (bord irrégulier), la roche sur les pentes et sur les hauteurs qui penchent (un sommet
        // plat, où poussent les arbres, reste en herbe), l'herbe ailleurs.
        'float wS=1.-smoothstep(1.35,2.25,h+(n1-.5)*.9);',
        'float wR=smoothstep(.2,.38,pente+(n1-.5)*.12)+smoothstep(19.,27.,h+(n2-.5)*6.)*.75*smoothstep(.04,.16,pente+(n3-.5)*.06); wR=clamp(wR,0.,1.)*(1.-wS*.7);',
        'vec3 herbe=mix(mdAT(map,P.xz*.16,mAT),mdAT(tPre,P.xz*.13,1.-mAT),smoothstep(.35,.75,n2+(n3-.5)*.25)*.75);',
        'herbe*=.82+.36*n2; herbe=mix(herbe,herbe*vec3(1.05,.95,.75),smoothstep(.55,.9,n1)*.5);',
        // De près, le détail fin (la même prairie lue cinq fois plus serrée) : le sol ne paraît plus flou à nos pieds.
        'float prS=1.-smoothstep(5.,24.,length(P-cameraPosition));',
        'herbe*=mix(1.,clamp(dot(mapTexelToLinear(texture2D(tPre,P.xz*.79+.31)).rgb,vec3(.3333))/.22,.62,1.42),prS*.5);',
        'vec3 sable=mdAT(tSable,P.xz*.19,mAT)*(.9+.2*n1);',
        'sable*=mix(1.,clamp(dot(mapTexelToLinear(texture2D(tSable,P.xz*.83+.57)).rgb,vec3(.3333))/.283,.7,1.3),prS*.45);',
        // Le sable mouillé, plus sombre, juste au-dessus de l'eau ; sous l'eau, il s'assombrit avec la profondeur.
        'sable*=1.-.38*smoothstep(1.,.25,h); if(h<0.)sable*=mix(1.,.45,smoothstep(0.,-9.,h));',
        'vec3 aw=abs(N);aw=pow(aw,vec3(4.));aw/=(aw.x+aw.y+aw.z);',
        'vec3 roche=mdTri(tRoche,P*.11,aw)*(1.+.3*n2);',
        'vec3 col=mix(mix(herbe,sable,wS),roche,wR);',
        // La neige tient sur ce qui est à plat et au-dessus de l'eau.
        'float wN=uNeige*smoothstep(.6,1.,N.y)*smoothstep(.4,1.2,h)*(.75+.25*n3); col=mix(col,vec3(.92,.94,.97),wN);',
        'diffuseColor.rgb*=col;'].join('\n'))
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.95,.9,wS),.82,wR);roughnessFactor=mix(roughnessFactor,.5,wN);')
      .replace('#include <normal_fragment_maps>','{vec3 nH=mdATn(normalMap,vMdPos.xz*.16,mAT);vec3 nS=mdATn(tSableN,vMdPos.xz*.19,mAT);vec3 nR=texture2D(tRocheN,vMdPos.xz*.11).xyz*2.-1.;vec3 mapN=normalize(mix(mix(nH,nS,wS),nR,wR));mapN.xy*=.85*(1.-wN*.8);normal=perturbNormal2Arb(-vViewPosition,normal,mapN,faceDirection);}'
        +'\n{float mdUp=dot(normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz));float mdMo=uPluie*(.3+.7*clamp(mdUp,0.,1.))*(1.-wN);diffuseColor.rgb*=1.-.3*mdMo;roughnessFactor=mix(roughnessFactor,.25,mdMo*(.4+.6*wS));}');
  });
  return MDS_MAT;
}
var MDS_U={uNeige:{value:0}};
/* Le relief d'une île : une grille de 2 m (2,4 m pour la cité) qui couvre toute sa pente sous-marine. */
function mdSolMesh(W,il,env){
  var fmax=1;for(var a=0;a<128;a++)fmax=Math.max(fmax,mdForme(il,a/128*Math.PI*2));
  var T=THREE, ext=Math.ceil(il.R*fmax*(il.hub?1.12:1.62)+4), pas=il.hub?2.4:2, n=Math.ceil(ext*2/pas), pos=new Float32Array((n+1)*(n+1)*3), hs=new Float32Array((n+1)*(n+1)), idx=[];
  for(var j=0;j<=n;j++)for(var i=0;i<=n;i++){
    var x=il.x-ext+i*pas, z=il.z-ext+j*pas, h=mdHautIle(il,x,z), k=j*(n+1)+i;
    pos[k*3]=x;pos[k*3+1]=h;pos[k*3+2]=z;hs[k]=h;
  }
  var fond=-13.9;
  for(var j2=0;j2<n;j2++)for(var i2=0;i2<n;i2++){var a0=j2*(n+1)+i2,b=a0+1,d=a0+n+1,e=d+1;
    if(hs[a0]<=fond&&hs[b]<=fond&&hs[d]<=fond&&hs[e]<=fond)continue;
    idx.push(a0,d,b,b,d,e)}
  var g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(idx.length>65535*3?new T.Uint32BufferAttribute(idx,1):new T.Uint32BufferAttribute(idx,1));g.computeVertexNormals();
  // Les UV = la place au sol (x, z) : three.js en tire le repère des normales (à zéro, le relief des textures ne se voyait pas).
  var uv=new Float32Array((n+1)*(n+1)*2);for(var k2=0;k2<(n+1)*(n+1);k2++){uv[k2*2]=pos[k2*3];uv[k2*2+1]=pos[k2*3+2]}
  g.setAttribute('uv',new T.BufferAttribute(uv,2));
  var m=new T.Mesh(g,mdSolMat(env));m.receiveShadow=true;m.castShadow=false;m.name='mds-'+il.id;
  return m;
}
/* Le quai de la cité : un mur de pierre de taille, à pic, du niveau des rues jusque sous l'eau. */
function mdQuai(S){
  var T=THREE, il=S.W.hub, U=il.urb, G=new MdGeo(), n=360, top=U.placeH+MD_TROT_H, bas=-7;
  for(var k=0;k<n;k++){var a0=k/n*Math.PI*2, a1=(k+1)/n*Math.PI*2, r0=mdRayonCote(il,a0)-.1, r1=mdRayonCote(il,a1)-.1;
    var p0={x:Math.cos(a0)*r0,z:Math.sin(a0)*r0}, p1={x:Math.cos(a1)*r1,z:Math.sin(a1)*r1}, dx=p1.x-p0.x, dz=p1.z-p0.z, l=Math.hypot(dx,dz), nx=dz/l, nz=-dx/l;
    var i0=G.v(p0.x,bas,p0.z,nx,0,nz,0,0,0,0,0), i1=G.v(p1.x,bas,p1.z,nx,0,nz,0,0,0,0,0), i2=G.v(p1.x,top,p1.z,nx,0,nz,0,0,0,0,0), i3=G.v(p0.x,top,p0.z,nx,0,nz,0,0,0,0,0);
    G.quad(i0,i1,i2,i3);G.quad(i0,i3,i2,i1)}
  var m=new T.Mesh(G.geo(),mdVilleMats(S.env).c_pierre);m.receiveShadow=true;m.name='mds-quai';S.scene.add(m);
}
/* Le fond de la mer : du sable sombre, sous toutes les îles. (De la teinte du sable des pentes à cette profondeur : là où la
   pente sous-marine plonge plus vite que le regard, on aperçoit le fond au loin, et un fond plus sombre que la pente en
   dessinait la silhouette.) */
function mdFondMer(S){
  var T=THREE, m=new T.Mesh(new T.PlaneGeometry(9000,9000),new T.MeshStandardMaterial({color:new T.Color(0x6A665A).convertSRGBToLinear(),map:mdvTx('sol_sable.jpg',true,600),roughness:1,metalness:0}));
  m.rotation.x=-Math.PI/2;m.position.y=-14.3;m.name='mds-fond';S.scene.add(m);
}
