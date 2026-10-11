/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — l'eau (outils/monde/). La mer connaît sa profondeur : le relief de l'archipel est photographié
   d'en haut une fois au chargement (une carte des fonds) ; l'eau est turquoise et transparente sur le sable des
   hauts-fonds, bleu nuit au large, et l'écume roule au bord des plages et au pied des quais. Les vagues sont trois
   houles qui se croisent (portées par le vent réel de Paris), l'eau reflète le ciel (plus en incidence rasante : la
   loi de Fresnel) et scintille au soleil ; la pluie y fait des ronds.
   ══════════════════════════════════════════════════════════════════════ */
var MDE_ETENDUE=720;
/* La carte des fonds : les îles vues d'en haut ; rouge = profondeur (0 à 10 m). */
function mdEauFonds(S){
  var T=THREE, N=1024, E=MDE_ETENDUE, r=S.renderer;
  var rt=new T.WebGLRenderTarget(N,N,{format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true});
  var mat=new T.ShaderMaterial({vertexShader:'varying float vH;void main(){vec4 w=modelMatrix*vec4(position,1.);vH=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'varying float vH;void main(){gl_FragColor=vec4(clamp(-vH/10.,0.,1.),0.,0.,1.);}',side:T.DoubleSide});
  var cam=new T.OrthographicCamera(-E,E,E,-E,1,400);cam.up.set(0,0,-1);cam.position.set(0,200,0);cam.lookAt(0,0,0);cam.updateProjectionMatrix();
  var sc=new T.Scene();
  (S.sols||[]).forEach(function(m){var c=new T.Mesh(m.geometry,mat);sc.add(c)});
  var ancien=r.getRenderTarget(), ac=r.getClearColor(new T.Color()).clone(), aa=r.getClearAlpha();
  r.setRenderTarget(rt);r.setClearColor(0xffffff,1);r.clear();r.render(sc,cam);
  r.setRenderTarget(ancien);r.setClearColor(ac,aa);
  return rt;
}
/* La houle : une texture de normales qui boucle sans couture (des ondes de fréquences entières, en tous sens). */
function mdEauVagues(){
  var T=THREE, N=256, cv=document.createElement('canvas');cv.width=cv.height=N;var x=cv.getContext('2d'), im=x.createImageData(N,N), r=mdAlea(12);
  var ondes=[];for(var k=0;k<22;k++){var a=r()*Math.PI*2, f=1+Math.floor(r()*r()*14);ondes.push([Math.round(Math.cos(a)*f),Math.round(Math.sin(a)*f),.5/Math.pow(f,.8)*(.6+r()*.8),r()*6.28])}
  for(var j=0;j<N;j++)for(var i=0;i<N;i++){
    var u=i/N, v=j/N, dx=0, dy=0;
    ondes.forEach(function(o){var ph=(o[0]*u+o[1]*v)*Math.PI*2+o[3], c=Math.cos(ph)*o[2];dx+=c*o[0];dy+=c*o[1]});
    var nx=-dx*.06, ny=-dy*.06, l=Math.hypot(nx,ny,1), k2=(j*N+i)*4;
    im.data[k2]=Math.round((nx/l*.5+.5)*255);im.data[k2+1]=Math.round((ny/l*.5+.5)*255);im.data[k2+2]=Math.round((1/l*.5+.5)*255);im.data[k2+3]=255;
  }
  x.putImageData(im,0,0);
  var t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t;
}
function mdEau(S){
  var T=THREE, fonds=mdEauFonds(S), vag=mdEauVagues();
  S.eauFonds=fonds;
  var U={tFonds:{value:fonds.texture},tVag:{value:vag},uE:{value:MDE_ETENDUE},uVentD:{value:new T.Vector2(1,.3)},uVentF:{value:.3}};
  S.eauU=U;
  var m=new T.MeshStandardMaterial({color:0xffffff,roughness:.06,metalness:0,transparent:true,envMap:S.env,envMapIntensity:1,depthWrite:true});
  mdvPatch(m,'eau',function(sh){
    Object.keys(U).forEach(function(k){sh.uniforms[k]=U[k]});
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tFonds;uniform sampler2D tVag;uniform float uE;uniform vec2 uVentD;uniform float uVentF;')
      .replace('void main() {','float mdEh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\nfloat mdEn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mdEh(i),mdEh(i+vec2(1.,0.)),f.x),mix(mdEh(i+vec2(0.,1.)),mdEh(i+vec2(1.,1.)),f.x),f.y);}\n'
        // (la profondeur lissée sur 1,6 m : les facettes du relief ne dessinent plus de marches dans les hauts-fonds)
        +'float mdProf(vec2 pu){if(pu.x<0.||pu.x>1.||pu.y<0.||pu.y>1.)return 10.;float e=1.6/(2.*uE);return (texture2D(tFonds,pu).r*2.+texture2D(tFonds,pu+vec2(e,0.)).r+texture2D(tFonds,pu-vec2(e,0.)).r+texture2D(tFonds,pu+vec2(0.,e)).r+texture2D(tFonds,pu-vec2(0.,e)).r)*(10./6.);}\nvoid main() {')
      .replace('#include <map_fragment>',[
        'vec2 pu=vec2((vMdPos.x+uE)/(2.*uE),(uE-vMdPos.z)/(2.*uE));',
        'float prof=mdProf(pu);',
        'float dCam=length(vMdPos-cameraPosition);',
        // Le trajet du regard dans l'eau : la profondeur sous ce point, comptée le long du regard (en incidence rasante, on
        // traverse bien plus d'eau). Sans lui, la pente sous-marine qui plonge plus vite que le regard laissait voir, au travers
        // d'une eau trop claire, le fond tout au loin : la silhouette des facettes du relief y dessinait des dents de scie.
        'float vy=max((cameraPosition.y-vMdPos.y)/max(dCam,.001),.06), chem=prof/vy, profC=max(prof,chem*.45);',
        // La couleur de l'eau elle-même : turquoise sur le sable, émeraude, puis bleu nuit au large.
        'vec3 cS=vec3(.055,.24,.22), cM=vec3(.012,.085,.09), cD=vec3(.004,.028,.05);',
        'vec3 eau=mix(cS,cM,smoothstep(.3,3.,profC)); eau=mix(eau,cD,smoothstep(3.,9.,profC));',
        // L'écume : au bord (moins de 60 cm), qui va et vient avec les vagues ; et quelques moutons par grand vent.
        'float t=uTemps;',
        'vec2 q=vMdPos.xz*.35;float nE=mdEn(q)*.5+mdEn(q*2.3+7.)*.5;',
        'float bord=smoothstep(.7,.05,prof)*(.55+.45*sin(t*1.3-prof*9.+nE*3.));',
        'float mout=uVentF*smoothstep(.82,.98,texture2D(tVag,vMdPos.xz*.02+uVentD*t*.01).r)*smoothstep(4.,9.,prof)*.6;',
        // (l'écume commence juste après la ligne d'eau, et l'eau s'efface tout à fait au ras du sable : la ligne où la mer
        // coupe la plage ne fait plus de bord net, ni de dents d'escalier)
        'float rive=smoothstep(.0,.22,prof);',
        'float ecume=clamp(bord*smoothstep(.35,.7,nE+.25)*smoothstep(.02,.14,prof)+mout,0.,1.);',
        'diffuseColor.rgb=mix(eau,vec3(.82,.86,.86),ecume);',
        // (l'opacité : celle d'autrefois, lue à la verticale, ou celle du trajet du regard — l'eau absorbe 32 % de la lumière
        // par mètre traversé —, la plus forte des deux ; vue d'en haut, presque rien ne change)
        'float tr=1.-exp(-.38*chem);',
        'diffuseColor.a=max(mix(.18,.88,smoothstep(.0,3.5,prof)),mix(.18,.97,tr));',
        'diffuseColor.a=mix(diffuseColor.a,.97,smoothstep(40.,400.,dCam));diffuseColor.a=max(diffuseColor.a,ecume*.95)*rive;'].join('\n'))
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.035+uVentF*.06,.6,ecume);')
      .replace('#include <normal_fragment_maps>',[
        'vec2 w1=vMdPos.xz*.031+uVentD*t*.018, w2=vMdPos.xz*.083-uVentD.yx*t*.03, w3=vMdPos.xz*.0072+vec2(t*.0021,-t*.0017);',
        'vec3 n1=texture2D(tVag,w1).xyz*2.-1., n2=texture2D(tVag,w2).xyz*2.-1., n3=texture2D(tVag,w3).xyz*2.-1.;',
        // (la grande houle reste douce : forte, elle tachait la mer de reflets du ciel)
        'vec2 g=(n1.xy*.85+n2.xy*.6+n3.xy*.45)*(.45+uVentF*.9)*mix(1.,.3,smoothstep(120.,800.,dCam));',
        // La pluie : des ronds qui naissent et s'élargissent.
        'if(uPluie>.01){vec2 c=vMdPos.xz*.9;vec2 id=floor(c);vec2 f=fract(c)-.5-vec2(mdEh(id),mdEh(id+7.))*.6+.3;float ph=fract(t*.9+mdEh(id+3.));float d=length(f);float ond=sin((d-ph*.6)*40.)*smoothstep(.05,0.,abs(d-ph*.6))*(1.-ph);g+=f/max(d,.001)*ond*uPluie*.9;}',
        'vec3 nW=normalize(vec3(g.x,1.,g.y));',
        'normal=normalize((viewMatrix*vec4(nW,0.)).xyz);'].join('\n'));
  });
  var mesh=new T.Mesh(new T.PlaneGeometry(9000,9000,1,1),m);mesh.rotation.x=-Math.PI/2;mesh.position.y=0;mesh.receiveShadow=true;mesh.renderOrder=1;mesh.name='mde-mer';
  S.scene.add(mesh);S.mer=mesh;
  return mesh;
}
function mdEauMaj(S){
  var C=S.ciel2, U=S.eauU;if(!U||!C)return;
  var v=C.vent, l=Math.hypot(v.x,v.y)||1;U.uVentD.value.set(v.x/l,v.y/l);U.uVentF.value=C.ventF;
}
