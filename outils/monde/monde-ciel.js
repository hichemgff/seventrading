/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — le ciel, l'heure et le temps qu'il fait (outils/monde/).
   Le soleil et la lune sont à leur vraie place au-dessus de Paris, à l'heure de Paris (éphémérides simplifiées de
   l'Almanach : déclinaison, ascension droite, temps sidéral) ; le ciel est physique (diffusion de Rayleigh et de
   Mie, three.js Sky) ; la nuit, les étoiles et la lune (sa phase est celle du jour), les fenêtres et les lampadaires
   s'allument. Les nuages passent avec le vent ; la météo est celle de Paris (api/meteo : MET Norway) — pluie, neige,
   orage et éclairs, brouillard — et le sol se mouille. Réglages : « Heure de Paris » ou « Toujours le jour »,
   « Météo de Paris » ou un temps choisi (gardés dans localStorage jd-monde-ciel).
   ══════════════════════════════════════════════════════════════════════ */
var MDC_LAT=48.8566, MDC_LON=2.3522;
function mdcRad(d){return d*Math.PI/180}
function mdcJours(date){return date.getTime()/86400000-10957.5}
function mdcAltAz(ra,dec,d){
  var gmst=(18.697374558+24.06570982441908*d)%24;if(gmst<0)gmst+=24;
  var lst=mdcRad(gmst*15+MDC_LON), ha=lst-ra, lat=mdcRad(MDC_LAT);
  var alt=Math.asin(Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(ha));
  var az=Math.atan2(-Math.sin(ha)*Math.cos(dec),Math.cos(lat)*Math.sin(dec)-Math.sin(lat)*Math.cos(dec)*Math.cos(ha));
  return {alt:alt,az:(az+Math.PI*2)%(Math.PI*2)};
}
/* Le soleil : hauteur et azimut (depuis le nord, dans le sens des aiguilles d'une montre). */
function mdcSoleil(date){
  var d=mdcJours(date), g=mdcRad((357.529+.98560028*d)%360), q=(280.459+.98564736*d)%360;
  var L=mdcRad(q+1.915*Math.sin(g)+.02*Math.sin(2*g)), e=mdcRad(23.439-.00000036*d);
  var r=mdcAltAz(Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),Math.asin(Math.sin(e)*Math.sin(L)),d);r.lon=L;return r;
}
/* La lune (à un demi-degré près, bien assez pour un ciel) et la part éclairée de son disque. */
function mdcLune(date){
  var d=mdcJours(date), L=mdcRad(218.316+13.176396*d), M=mdcRad(134.963+13.064993*d), F=mdcRad(93.272+13.22935*d);
  var lon=L+mdcRad(6.289)*Math.sin(M), lat=mdcRad(5.128)*Math.sin(F), e=mdcRad(23.4397);
  var ra=Math.atan2(Math.sin(lon)*Math.cos(e)-Math.tan(lat)*Math.sin(e),Math.cos(lon)), dec=Math.asin(Math.sin(lat)*Math.cos(e)+Math.cos(lat)*Math.sin(e)*Math.sin(lon));
  var r=mdcAltAz(ra,dec,d), s=mdcSoleil(date);
  r.eclairee=(1-Math.cos(lat)*Math.cos(lon-s.lon))/2;
  return r;
}
/* Une direction du ciel dans le monde : le nord vers −z, l'est vers +x. */
function mdcDir(p,v){var c=Math.cos(p.alt);return v.set(c*Math.sin(p.az),Math.sin(p.alt),-c*Math.cos(p.az))}
/* L'heure de Paris (heures décimales). */
function mdcHeureParis(date){
  try{var f=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(date);
    var h=+f.find(function(x){return x.type==='hour'}).value, m=+f.find(function(x){return x.type==='minute'}).value;return (h%24)+m/60}catch(_){return date.getUTCHours()+1+date.getUTCMinutes()/60}
}
/* Les réglages du ciel. */
function mdcPrefs(){var p={heure:'paris',meteo:'paris'};try{Object.assign(p,JSON.parse(localStorage.getItem('jd-monde-ciel')||'{}'))}catch(_){}return p}
function mdcPrefsSauver(p){try{localStorage.setItem('jd-monde-ciel',JSON.stringify(p))}catch(_){}}
/* Les temps possibles : couverture nuageuse, pluie, neige, orage, brouillard, et ce que le ciel en devient. */
var MDC_TEMPS={
  'clair':{couv:.04,pluie:0,neige:0,orage:0,brume:.15,nom:'Ciel clair'},
  'peu-nuageux':{couv:.25,pluie:0,neige:0,orage:0,brume:.2,nom:'Peu nuageux'},
  'nuageux':{couv:.5,pluie:0,neige:0,orage:0,brume:.25,nom:'Nuageux'},
  'couvert':{couv:.9,pluie:0,neige:0,orage:0,brume:.45,nom:'Couvert'},
  'brouillard':{couv:.85,pluie:0,neige:0,orage:0,brume:1,nom:'Brouillard'},
  'averses':{couv:.7,pluie:.55,neige:0,orage:0,brume:.45,nom:'Averses'},
  'pluie':{couv:.95,pluie:.8,neige:0,orage:0,brume:.6,nom:'Pluie'},
  'orage':{couv:1,pluie:1,neige:0,orage:1,brume:.65,nom:'Orage'},
  'neige':{couv:.95,pluie:0,neige:1,orage:0,brume:.6,nom:'Neige'}
};

/* ── Mettre le ciel en place ── */
function mdCielInit(S){
  var T=THREE, sc=S.scene, C={t0:performance.now(),soleil:new T.Vector3(),lune:new T.Vector3(),prefs:mdcPrefs(),meteo:null,etat:Object.assign({},MDC_TEMPS.clair),cible:MDC_TEMPS.clair,vent:new T.Vector2(1,.3),ventF:.3,eclair:0,prochainEclair:8,pluieDeja:0};
  S.ciel2=C;
  // Le ciel physique.
  var sky=new T.Sky();sky.scale.setScalar(9000);sky.name='mdc-ciel';sc.add(sky);C.sky=sky;
  // Le reflet du ciel (ce que reflètent les vitres, l'eau, la carrosserie ; la lumière d'ambiance de tout le monde) :
  // le ciel au-dessus de l'horizon, voilé par les nuages, et dessous le sol (la mer, la ville) qui renvoie une part de la
  // lumière qu'il reçoit. Tout est dans un seul shader opaque : le reflet est encodé en RGBE, et un objet transparent y
  // écraserait l'exposant (des valeurs de 10^18, une scène toute blanche).
  // Sans le disque du soleil (19 000 fois plus lumineux que le ciel, il noierait tout ; la lumière du soleil vient de sa
  // lampe, ses reflets aussi), halo écrêté ; le ciel de Preetham est ramené à l'échelle de la lampe (uEnvK).
  C.envK={value:.3};
  C.envU={uEnvK:C.envK,uVoile:{value:0},uVoileC:{value:new T.Color(.3,.31,.33)},uBasC:{value:new T.Color(.05,.05,.05)},uNuitH:{value:new T.Color(0,0,0)},uNuitZ:{value:new T.Color(0,0,0)}};
  var envMat=new T.ShaderMaterial({uniforms:Object.assign({},C.envU,sky.material.uniforms),vertexShader:sky.material.vertexShader,side:T.BackSide,depthWrite:false,
    fragmentShader:sky.material.fragmentShader.replace('float sundisk = smoothstep( sunAngularDiameterCos, sunAngularDiameterCos + 0.00002, cosTheta );','float sundisk = 0.0;')
      .replace('uniform vec3 up;','uniform vec3 up;\nuniform float uEnvK;uniform float uVoile;uniform vec3 uVoileC;uniform vec3 uBasC;uniform vec3 uNuitH;uniform vec3 uNuitZ;')
      .replace('gl_FragColor = vec4( retColor, 1.0 );','vec3 mdD=normalize(vWorldPosition-cameraPos);vec3 mdC=min(retColor,vec3(1.6))*uEnvK;mdC=mix(mdC,uVoileC,uVoile);mdC+=mix(uNuitH,uNuitZ,smoothstep(0.,.55,mdD.y));'
        +'mdC=mix(uBasC,mdC,smoothstep(-.07,.015,mdD.y));gl_FragColor=vec4(mdC,1.);')});
  if(envMat.fragmentShader.indexOf('mdC')<0||envMat.fragmentShader.indexOf('sundisk = 0.0')<0)console.warn('monde : le reflet du ciel n’a pas pu être adapté');
  // Le ciel qu'on voit, la nuit : la lueur de la ville (chaude et mauve à l'horizon, bleu nuit au zénith ; plus forte sous
  // les nuages, qui la renvoient) — les toits et les collines se découpent sur le ciel au lieu de se perdre dans le noir.
  C.cielU={uCielNH:{value:new T.Color(0,0,0)},uCielNZ:{value:new T.Color(0,0,0)}};
  Object.assign(sky.material.uniforms,C.cielU);
  sky.material.fragmentShader=sky.material.fragmentShader.replace('uniform vec3 up;','uniform vec3 up;\nuniform vec3 uCielNH;uniform vec3 uCielNZ;')
    .replace('gl_FragColor = vec4( retColor, 1.0 );','retColor+=mix(uCielNH,uCielNZ,smoothstep(-.02,.5,direction.y));gl_FragColor = vec4( retColor, 1.0 );');
  sky.material.needsUpdate=true;
  C.envSc=new T.Scene();C.envSky=new T.Mesh(sky.geometry,envMat);C.envSky.scale.setScalar(900);C.envSky.frustumCulled=false;C.envSc.add(C.envSky);
  C.pm=new T.PMREMGenerator(S.renderer);
  // La lumière : le soleil (ou la lune, la nuit), une ambiance discrète, le brouillard.
  var dl=new T.DirectionalLight(0xfff0d8,2.6);dl.castShadow=true;dl.shadow.mapSize.set(2048,2048);
  var c2=dl.shadow.camera;c2.left=-90;c2.right=90;c2.top=90;c2.bottom=-90;c2.near=10;c2.far=900;dl.shadow.bias=-.0003;dl.shadow.normalBias=.35;
  sc.add(dl);sc.add(dl.target);S.dl=dl;
  C.hemi=new T.HemisphereLight(0xb8d0e8,0x403830,.12);sc.add(C.hemi);
  sc.fog=new T.FogExp2(0xb7cfdc,.0003);
  // Les étoiles.
  var n=4200, pos=new Float32Array(n*3), ph=new Float32Array(n), r=mdAlea(77);
  for(var i=0;i<n;i++){var u=r()*2-1, a=r()*Math.PI*2, s=Math.sqrt(1-u*u);u=Math.abs(u)*.98+.02;pos[i*3]=Math.cos(a)*s*3900;pos[i*3+1]=u*3900;pos[i*3+2]=Math.sin(a)*s*3900;ph[i]=r()}
  var sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(pos,3));sg.setAttribute('aPh',new T.BufferAttribute(ph,1));
  C.etoilesU={uOp:{value:0},uT:{value:0}};
  var em=new T.ShaderMaterial({uniforms:C.etoilesU,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'attribute float aPh;uniform float uT;varying float vA;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float b=fract(aPh*91.7);gl_PointSize=1.+b*b*2.6;vA=(.35+.65*b)*(.75+.25*sin(uT*(1.+aPh*3.)+aPh*40.));}',
    fragmentShader:'uniform float uOp;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float d=1.-smoothstep(.15,.5,length(c));gl_FragColor=vec4(vec3(.85,.9,1.)*vA*d*uOp,1.);}'});
  C.etoiles=new T.Points(sg,em);C.etoiles.frustumCulled=false;C.etoiles.renderOrder=-2;sc.add(C.etoiles);
  // La lune : un disque éclairé par le vrai soleil (sa phase), un halo.
  C.luneU={uSol:{value:new T.Vector3()},uOp:{value:1}};
  C.luneM=new T.Mesh(new T.SphereGeometry(44,32,16),new T.ShaderMaterial({uniforms:C.luneU,transparent:true,depthWrite:false,
    vertexShader:'varying vec3 vN;varying vec3 vP;void main(){vN=normalize(mat3(modelMatrix)*normal);vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 uSol;uniform float uOp;varying vec3 vN;varying vec3 vP;float h(vec3 p){return fract(sin(dot(floor(p),vec3(12.9,78.2,37.7)))*43758.5);}void main(){vec3 p=vP*.09;float m=.72+.18*h(p)+.1*h(p*2.3)-.22*smoothstep(.55,.95,h(p*.5));float l=smoothstep(-.06,.12,dot(vN,normalize(uSol)));gl_FragColor=vec4(vec3(.95,.93,.88)*m*(l*1.15+.03),uOp*(.15+.85*max(l,.06)));}'}));
  C.luneM.renderOrder=-1;sc.add(C.luneM);
  // Les nuages : une couche à 900 m, du bruit fractal qui défile avec le vent ; éclairés par le soleil (ou la lune).
  C.nuagesU={uT:{value:0},uCouv:{value:.3},uVent:{value:new T.Vector2(1,.3)},uLum:{value:new T.Color(1,1,1)},uOmb:{value:new T.Color(.5,.55,.6)},uSol:{value:new T.Vector3(0,1,0)},uCam:{value:new T.Vector3()},uEclair:{value:0}};
  var nm=new T.ShaderMaterial({uniforms:Object.assign(T.UniformsUtils.merge([T.UniformsLib.fog]),C.nuagesU),transparent:true,depthWrite:false,fog:true,side:T.DoubleSide,
    vertexShader:'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader:['uniform float uT;uniform float uCouv;uniform vec2 uVent;uniform vec3 uLum;uniform vec3 uOmb;uniform vec3 uSol;uniform vec3 uCam;uniform float uEclair;varying vec3 vW;','#include <fog_pars_fragment>',
      'float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
      'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}',
      'float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,9.3);a*=.5;}return s;}',
      'void main(){vec2 p=vW.xz*.00042+uVent*uT*.0016;float c=fbm(p);float seuil=mix(.78,.18,uCouv);float d=smoothstep(seuil,seuil+.22,c);',
      ' float c2=fbm(p+normalize(uSol.xz+vec2(1e-4))*.035);float ombre=clamp(.55+(c-c2)*4.5,0.,1.);',
      ' vec3 col=mix(uOmb,uLum,ombre*(1.-.45*smoothstep(.75,1.,uCouv)))+vec3(.8,.85,1.)*uEclair*d;',
      ' float far=1.-smoothstep(2600.,5200.,length(vW.xz-uCam.xz));',
      ' gl_FragColor=vec4(col,d*far*mix(.92,1.,uCouv));','#include <fog_fragment>','}'].join('\n')});
  C.nuages=new T.Mesh(new T.PlaneGeometry(14000,14000,1,1),nm);C.nuages.rotation.x=-Math.PI/2;C.nuages.position.y=900;C.nuages.renderOrder=-1;C.nuages.frustumCulled=false;sc.add(C.nuages);
  // La pluie (des traits) et la neige (des flocons) : un volume autour de la caméra, animé par le shader.
  mdcPrecipitations(S,C);
  // Les halos des lampadaires sur le sol et leurs lumières vues de loin.
  mdcLumieres(S,C);
  C.maj=0;C.envAlt=-9;C.envCouv=-1;
  C.nuitDir=new T.Vector3();C.cielHaut=mdcDir({alt:mdcRad(62),az:mdcRad(200)},new T.Vector3());
  C.nuitH=new T.Color();C.nuitZ=new T.Color();C.solNuit=new T.Color(.42,.33,.24);C.tmpC=new T.Color();
  mdcLampesInit(S,C);
  mdcMeteoCharger(S);
  mdcCalculer(S,0,true);
  return C;
}
/* La pluie et la neige : 7 000 gouttes, 4 000 flocons, posés une fois au hasard ; le shader les fait tomber et les
   replie dans un cylindre de 36 m autour de la caméra (dans le repère du monde : rien ne glisse quand on avance). */
function mdcPrecipitations(S,C){
  var T=THREE, n=7000, g=new Float32Array(n*2*3), b=new Float32Array(n*2), r=mdAlea(31);
  for(var i=0;i<n;i++){var x=r(),y=r(),z=r();for(var k=0;k<2;k++){g[(i*2+k)*3]=x;g[(i*2+k)*3+1]=y;g[(i*2+k)*3+2]=z;b[i*2+k]=k}}
  var geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(g,3));geo.setAttribute('aBout',new T.BufferAttribute(b,1));
  C.pluieU={uT:{value:0},uCam:{value:new T.Vector3()},uVent:{value:new T.Vector2()},uOp:{value:0},uLum:{value:new T.Color(1,1,1)}};
  var vs=['attribute float aBout;uniform float uT;uniform vec3 uCam;uniform vec2 uVent;varying float vB;',
    'void main(){float R=36.,H=30.;vec3 g=position;',
    ' vec2 xz=uCam.xz+mod(g.xz*2.*R-uCam.xz-uVent*uT*.6,2.*R)-R;',
    ' float y=uCam.y+H*.55-mod(g.y*H+uT*11.,H);',
    ' vec3 p=vec3(xz.x,y,xz.y)+aBout*vec3(uVent.x*.045,-.62,uVent.y*.045);vB=aBout;',
    ' gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}'].join('\n');
  C.pluie=new T.LineSegments(geo,new T.ShaderMaterial({uniforms:C.pluieU,transparent:true,depthWrite:false,vertexShader:vs,
    fragmentShader:'uniform float uOp;uniform vec3 uLum;varying float vB;void main(){gl_FragColor=vec4(uLum*.85,uOp*(1.-vB*.6));}'}));
  C.pluie.frustumCulled=false;C.pluie.visible=false;S.scene.add(C.pluie);
  var nf=4000, gf=new Float32Array(nf*3);for(var j=0;j<nf;j++){gf[j*3]=r();gf[j*3+1]=r();gf[j*3+2]=r()}
  var geo2=new T.BufferGeometry();geo2.setAttribute('position',new T.BufferAttribute(gf,3));
  C.neigeU={uT:{value:0},uCam:{value:new T.Vector3()},uVent:{value:new T.Vector2()},uOp:{value:0},uLum:{value:new T.Color(1,1,1)}};
  C.neige=new T.Points(geo2,new T.ShaderMaterial({uniforms:C.neigeU,transparent:true,depthWrite:false,
    vertexShader:'uniform float uT;uniform vec3 uCam;uniform vec2 uVent;void main(){float R=30.,H=26.;vec3 g=position;vec2 xz=uCam.xz+mod(g.xz*2.*R-uCam.xz-uVent*uT*.35+vec2(sin(uT*.7+g.y*30.),cos(uT*.6+g.x*30.))*.6,2.*R)-R;float y=uCam.y+H*.6-mod(g.y*H+uT*1.1,H);vec4 m=viewMatrix*vec4(xz.x,y,xz.y,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(90./-m.z,1.5,7.);}',
    fragmentShader:'uniform float uOp;uniform vec3 uLum;void main(){float d=1.-smoothstep(.2,.5,length(gl_PointCoord-.5));gl_FragColor=vec4(uLum,uOp*d);}'}));
  C.neige.frustumCulled=false;C.neige.visible=false;S.scene.add(C.neige);
  // L'éclair : une ligne brisée, montrée un instant.
  C.foudre=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xE8EEFF,transparent:true,opacity:0}));C.foudre.frustumCulled=false;S.scene.add(C.foudre);
}
/* La nuit : un halo chaud au pied de chaque lampadaire (une tache additive sur le sol) et un point lumineux au loin. */
function mdcLumieres(S,C){
  var T=THREE, L=S.lumieres||[], n=L.length;if(!n)return;
  var cv=document.createElement('canvas');cv.width=cv.height=128;var x=cv.getContext('2d'), gr=x.createRadialGradient(64,64,0,64,64,64);
  gr.addColorStop(0,'rgba(255,214,150,1)');gr.addColorStop(.35,'rgba(255,190,120,.45)');gr.addColorStop(1,'rgba(255,170,90,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);
  var tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;
  C.halosU={uOp:{value:0}};
  var hm=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8});
  var g=new T.PlaneGeometry(12,12);g.rotateX(-Math.PI/2);
  var im=new T.InstancedMesh(g,hm,n), m4=new T.Matrix4();
  L.forEach(function(l,i){var k=l.halo||1;m4.makeScale(k,1,k).setPosition(l.x,l.sol!=null?l.sol:l.y-4.18,l.z);im.setMatrixAt(i,m4)});
  im.frustumCulled=false;im.renderOrder=2;S.scene.add(im);C.halos=im;C.halosM=hm;
  var pos=new Float32Array(n*3);L.forEach(function(l,i){pos[i*3]=l.x;pos[i*3+1]=l.y;pos[i*3+2]=l.z});
  var pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pos,3));
  C.pointsU={uOp:{value:0}};
  C.points=new T.Points(pg,new T.ShaderMaterial({uniforms:C.pointsU,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(900./-m.z,1.5,9.);}',
    fragmentShader:'uniform float uOp;void main(){float d=1.-smoothstep(0.,.5,length(gl_PointCoord-.5));gl_FragColor=vec4(vec3(1.,.78,.5)*d*d*uOp,1.);}'}));
  C.points.frustumCulled=false;S.scene.add(C.points);
}
/* Les lampes vraies (la nuit) : les lampadaires les plus proches de toi (6, ou 4 sur un téléphone) éclairent pour de
   bon — le sol, les façades, les personnages, les montures — et ta monture porte sa lanterne. Une lampe passe d'un
   lampadaire à l'autre en s'éteignant puis en se rallumant (rien ne saute quand on avance). Elles n'existent que la
   nuit : ajouter ou retirer une lampe recompile les matières, une fois au crépuscule (et à l'aube). */
function mdcLampesInit(S,C){
  var T=THREE, n=window.matchMedia&&matchMedia('(pointer:coarse)').matches?4:6;
  C.lampes=[];for(var i=0;i<n;i++){var l=new T.PointLight(0xFFC27E,0,19,1.5);l.castShadow=false;l.name='mdc-lampe';C.lampes.push({l:l,i:-1,k:0})}
  C.phares=new T.SpotLight(0xFFC27E,0,46,.62,.7,1.4);C.phares.castShadow=false;C.phares.name='mdc-phares';
  C.lampesOn=false;C.lampesT=0;C.lampesV=[];
}
function mdcLampesAllumer(S,C,on){
  if(!C.lampes||on===C.lampesOn)return;C.lampesOn=on;
  C.lampes.forEach(function(o){o.i=-1;o.k=0;o.l.intensity=0;if(on)S.scene.add(o.l);else S.scene.remove(o.l)});
  if(on){S.scene.add(C.phares);S.scene.add(C.phares.target)}else{S.scene.remove(C.phares);S.scene.remove(C.phares.target)}
  C.lampesT=0;
}
function mdcLampesMaj(S,C,dt){
  if(!C.lampesOn)return;
  var L=S.lumieres||[], nuit=MDV_U.uNuit.value, fx=S.p.x, fz=S.p.z, loin=false;
  if(S.mode==='ciel'&&S.ciel){fx=S.ciel.tx;fz=S.ciel.tz;loin=S.ciel.d>220}
  // Les lampadaires voulus : les plus proches, à moins de 70 m (refait 4 fois par seconde).
  C.lampesT-=dt;
  if(C.lampesT<=0){C.lampesT=.25;var best=[];
    if(!loin)for(var i=0;i<L.length;i++){var dx=L[i].x-fx, dz=L[i].z-fz, d=dx*dx+dz*dz;if(d>4900)continue;
      if(best.length<C.lampes.length){best.push([d,i]);best.sort(function(a,b){return a[0]-b[0]})}else if(d<best[best.length-1][0]){best[best.length-1]=[d,i];best.sort(function(a,b){return a[0]-b[0]})}}
    C.lampesV=best.map(function(b){return b[1]})}
  var V=C.lampesV, voulu={}, pris={};V.forEach(function(i){voulu[i]=1});
  C.lampes.forEach(function(o){if(o.i>=0&&voulu[o.i])pris[o.i]=1});
  C.lampes.forEach(function(o){
    if(o.i>=0&&voulu[o.i])o.k=Math.min(1,o.k+dt*2.2);
    else{o.k=Math.max(0,o.k-dt*2.8);if(o.k===0){o.i=-1;for(var j=0;j<V.length;j++)if(!pris[V[j]]){o.i=V[j];pris[V[j]]=1;var q=L[o.i];o.l.position.set(q.x,q.y-.3,q.z);break}}}
    o.l.intensity=o.i>=0?o.k*o.k*2.6*nuit:0;
  });
  // La lanterne de ta monture : une lumière chaude qui éclaire la voie devant toi.
  var Vh=S.vh&&S.vh.moi, ph=C.phares;
  if(Vh&&typeof MDVH!=='undefined'&&MDVH&&MDVH[Vh.id]){
    var M=MDVH[Vh.id], hx=Math.sin(Vh.ry), hz=Math.cos(Vh.ry), av=M.cat==='char'?M.D.zA+.4:.5, haut=M.cat==='char'?1.7:2.1;
    ph.position.set(Vh.x+hx*av,Vh.y+haut,Vh.z+hz*av);ph.target.position.set(Vh.x+hx*(av+24),Vh.y-.6,Vh.z+hz*(av+24));
    ph.angle=.62;ph.intensity=7*nuit;
  }else ph.intensity=0;
}
/* La météo de Paris (une fois à l'ouverture, puis toutes les 15 min). */
function mdcMeteoCharger(S){
  var C=S.ciel2;if(!C)return;
  fetch('/api/meteo',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){if(!j||!j.ciel||MD!==S)return;C.meteo=j;mdcCible(S)}).catch(function(){});
  clearTimeout(C.tMeteo);C.tMeteo=setTimeout(function(){if(MD===S)mdcMeteoCharger(S)},15*60000);
}
function mdcCible(S){
  var C=S.ciel2, p=C.prefs, k=p.meteo==='paris'?(C.meteo&&C.meteo.ciel)||'peu-nuageux':p.meteo;
  var b=MDC_TEMPS[k]||MDC_TEMPS.clair, c=Object.assign({},b);
  if(p.meteo==='paris'&&C.meteo){
    var m=C.meteo;c.couv=Math.max(b.couv*.5,Math.min(1,m.nuages||b.couv));
    if(m.pluie>0&&!b.neige)c.pluie=Math.max(b.pluie,Math.min(1,.25+m.pluie/4));
    if(m.temp!=null&&m.temp<1&&c.pluie){c.neige=c.pluie;c.pluie=0}
    C.ventF=Math.min(1,(m.vent||0)/14);var a=mdcRad((m.dir||240)+180);C.vent.set(Math.sin(a),-Math.cos(a)).multiplyScalar(.6+C.ventF*2.4);
  }
  c.cle=k;C.cible=c;
}
/* L'heure du ciel : la vraie (Paris) ou un après-midi clair. */
function mdcDate(C){
  if(C.prefs.heure==='jour'){var d=new Date();var h=mdcHeureParis(d);return new Date(d.getTime()+((15.25-h)*3600000))}
  return new Date();
}
/* Chaque image : le temps qui change doucement, le soleil (toutes les 10 s), les nuages, la pluie, les éclairs. */
function mdCielMaj(S,dt,cam){
  var C=S.ciel2;if(!C)return;
  var T=THREE, t=(performance.now()-C.t0)/1000, E=C.etat, B=C.cible, k=Math.min(1,dt*.25);
  ['couv','pluie','neige','orage','brume'].forEach(function(q){E[q]+=((B[q]||0)-E[q])*k});
  MDV_U.uTemps.value=t;
  C.nuagesU.uT.value=t;C.nuagesU.uVent.value.copy(C.vent);C.nuagesU.uCouv.value=E.couv;C.nuagesU.uCam.value.copy(cam);
  C.etoilesU.uT.value=t;
  // La pluie et la neige.
  C.pluie.visible=E.pluie>.02;C.neige.visible=E.neige>.02;
  C.pluieU.uT.value=t;C.pluieU.uCam.value.copy(cam);C.pluieU.uVent.value.copy(C.vent);C.pluieU.uOp.value=E.pluie*.42;
  C.neigeU.uT.value=t;C.neigeU.uCam.value.copy(cam);C.neigeU.uVent.value.copy(C.vent);C.neigeU.uOp.value=E.neige*.85;
  // Le sol se mouille vite sous la pluie et sèche lentement ; la neige tient peu à peu.
  C.pluieDeja=Math.max(0,Math.min(1,C.pluieDeja+(E.pluie>.1?dt*.05:-dt*.008)));MDV_U.uPluie.value=C.pluieDeja*.9;
  if(typeof MDS_U!=='undefined')MDS_U.uNeige.value=Math.max(0,Math.min(1,MDS_U.uNeige.value+(E.neige>.3?dt*.01:-dt*.004)));
  // L'orage : un éclair toutes les 6 à 25 s, au loin, un flash.
  C.eclair=Math.max(0,C.eclair-dt*5);
  if(E.orage>.5&&!mdCalme()){C.prochainEclair-=dt;if(C.prochainEclair<0){C.prochainEclair=6+Math.random()*19;mdcFoudre(S,cam)}}
  C.foudre.material.opacity=Math.min(1,C.eclair*1.5);C.nuagesU.uEclair.value=C.eclair*.9;
  C.maj-=dt;if(C.maj<=0)mdcCalculer(S,dt,false);
  mdcLampesMaj(S,C,dt);
  if(C.eclair>0){C.hemi.intensity=C.hemiBase+C.eclair*1.2}
}
function mdcFoudre(S,cam){
  var T=THREE, C=S.ciel2, a=Math.random()*Math.PI*2, d=350+Math.random()*700, x=cam.x+Math.cos(a)*d, z=cam.z+Math.sin(a)*d, y=880, pts=[];
  while(y>0){pts.push(new T.Vector3(x,y,z));y-=25+Math.random()*45;x+=(Math.random()-.5)*60;z+=(Math.random()-.5)*60}
  pts.push(new T.Vector3(x,0,z));C.foudre.geometry.dispose();C.foudre.geometry=new T.BufferGeometry().setFromPoints(pts);C.eclair=1;
}
/* Le soleil, la lune, la lumière, le brouillard, l'exposition, les lumières de la ville — et le reflet du ciel, refait
   quand le soleil a bougé de plus d'un degré ou que les nuages ont changé. */
function mdcCalculer(S,dt,force){
  var T=THREE, C=S.ciel2, E=C.etat, date=mdcDate(C);C.maj=force?0:2;
  var so=mdcSoleil(date), lu=mdcLune(date);
  mdcDir(so,C.soleil);mdcDir(lu,C.lune);C.so=so;C.lu=lu;
  var h=Math.sin(so.alt), jour=mdLiss(-.1,.08,h), crep=mdLiss(-.16,.02,h)*(1-mdLiss(.05,.3,h));
  var u=C.sky.material.uniforms;
  u.sunPosition.value.copy(C.soleil);
  u.turbidity.value=2.4+E.brume*7+E.couv*3;u.rayleigh.value=Math.max(.25,1.25-E.couv*.7);u.mieCoefficient.value=.003+E.brume*.012;u.mieDirectionalG.value=.86-E.couv*.1;
  // Le soleil, ou la lune la nuit.
  // La nuit (choix de l'utilisateur : « on voit pas bien ») : une nuit de jeu, lisible — la lune quand elle est levée
  // (de .14 en mince croissant à .52 pleine), sinon la clarté du ciel nocturne (étoiles et lueur de la ville, venue de
  // haut, .13) ; une ambiance bleutée, le sol des rues qui renvoie une lumière chaude. Rien ne saute : la lune prend
  // le relais en montant, la nuit s'installe pendant le crépuscule.
  var dl=S.dl, nuit=1-jour, kNuit=mdLiss(-.04,-.14,h);
  var voile=1-.82*Math.pow(E.couv,1.6), brume=1-.6*E.brume;
  if(h>-.04){
    var chaud=mdLiss(.0,.4,h);dl.color.setRGB(1,.62+.36*chaud,.38+.55*chaud);
    dl.intensity=3.1*mdLiss(-.04,.12,h)*voile*brume;C.lumiere=C.soleil;
  }else{
    var kL=lu.alt>0?mdLiss(0,.3,Math.sin(lu.alt)):0, iL=.14+.38*lu.eclairee;
    C.nuitDir.copy(C.cielHaut).lerp(C.lune,kL).normalize();
    dl.color.setRGB(.6,.7,1);dl.intensity=kNuit*(.13+(iL-.13)*kL)*(1-.65*E.couv)*brume;C.lumiere=C.nuitDir;
  }
  // (le jour, l'ombre reçoit la clarté du ciel : un trottoir à l'ombre d'une tour, le sol sous les arbres restent lisibles,
  // près du tiers du plein soleil comme un vrai jour clair, plutôt que de tomber dans le noir)
  C.hemiBase=.025+.17*jour*(1+.5*E.couv)+kNuit*(.12+.07*E.couv);C.hemi.intensity=C.hemiBase;C.hemi.color.setRGB(.5+.3*jour,.6+.26*jour,.95-.1*jour);
  // Le brouillard : la couleur de l'horizon (bleu pâle, doré au couchant, gris sous les nuages, nuit bleue).
  var fc=new T.Color(), ciel=new T.Color(.55,.67,.8), couch=new T.Color(.9,.58,.4), gris=new T.Color(.58,.6,.63);
  // La lueur de la ville : l'horizon (chaud, mauve) et le zénith (bleu nuit), plus clairs sous les nuages.
  var lueur=1+.7*E.couv, nuitH=C.nuitH.setRGB(.052,.042,.046).multiplyScalar(lueur), nuitZ=C.nuitZ.setRGB(.010,.015,.032).multiplyScalar(1+.5*E.couv);
  fc.copy(ciel).lerp(couch,crep*.75).lerp(gris,E.couv*.75).multiplyScalar(.25+.75*jour).lerp(nuitH,mdLiss(.02,-.14,h));
  if(E.brume>.8)fc.lerp(new T.Color(.62,.64,.66).multiplyScalar(.2+.8*jour),.6);
  S.scene.fog.color.copy(fc);S.scene.fog.density=.00016+E.brume*.0016+E.couv*.0001+E.pluie*.0006+E.neige*.0012+(E.brume>.9?.005:0);
  C.hemi.groundColor.copy(fc).multiplyScalar(.6).lerp(C.solNuit,kNuit*.85);
  C.cielU.uCielNH.value.copy(nuitH).multiplyScalar(kNuit);C.cielU.uCielNZ.value.copy(nuitZ).multiplyScalar(kNuit);
  // L'exposition : on voit encore la nuit (la lune, les lampadaires).
  S.renderer.toneMappingExposure=.62+.9*mdLiss(.12,-.2,h)+.15*E.couv;
  // Les étoiles et la lune, la nuit (moins sous les nuages).
  C.etoilesU.uOp.value=mdLiss(-.02,-.16,h)*(1-E.couv*.95);
  C.luneM.position.copy(C.lune).multiplyScalar(3600).add(new T.Vector3(S.p?S.p.x:0,0,S.p?S.p.z:0));C.luneM.visible=lu.alt>-.05;
  C.luneU.uSol.value.copy(C.soleil);C.luneU.uOp.value=(1-E.couv*.9)*(.35+.65*nuit);
  // Les nuages, éclairés par le soleil (doré au couchant), gris la nuit.
  var nl=new T.Color(1,.97,.93).multiplyScalar(.9*jour+.04).lerp(new T.Color(1,.62,.45),crep*.6);
  C.nuagesU.uLum.value.copy(nl).multiplyScalar(1-.45*E.couv);C.nuagesU.uOmb.value.copy(nl).multiplyScalar(.52-.12*E.couv).lerp(new T.Color(.15,.17,.2),.25);
  if(kNuit>0){C.nuagesU.uLum.value.add(C.tmpC.setRGB(.085,.068,.064).multiplyScalar(kNuit*(.6+.6*E.couv)));C.nuagesU.uOmb.value.add(C.tmpC.multiplyScalar(.75))}
  C.nuagesU.uSol.value.copy(C.lumiere);
  C.pluieU.uLum.value.setRGB(.55+.35*jour,.6+.32*jour,.68+.25*jour);C.neigeU.uLum.value.setRGB(.6+.4*jour,.62+.38*jour,.7+.3*jour);
  // La ville s'allume : la nuit (et un peu sous un ciel d'orage), une part des fenêtres selon l'heure de Paris.
  var hp=mdcHeureParis(date), lumP=hp>=18&&hp<23?.62:hp>=23||hp<1?.42:hp<5?.13:hp<7.5?.34:.28;
  MDV_U.uNuit.value=Math.min(1,mdLiss(.12,-.1,h)+E.couv*.18*jour+E.orage*.25);MDV_U.uLumP.value=lumP;
  if(C.halosM)C.halosM.opacity=MDV_U.uNuit.value*.42;if(C.pointsU)C.pointsU.uOp.value=MDV_U.uNuit.value;
  mdcLampesAllumer(S,C,C.lampesOn?MDV_U.uNuit.value>.2:MDV_U.uNuit.value>.35);
  if(S.foret&&S.foret.bb)S.foret.bb.mat.uniforms.uLum.value.setRGB(.25+.9*jour*voile,.27+.88*jour*voile,.3+.85*jour*voile);
  // Le reflet du ciel.
  if(force||Math.abs(so.alt-C.envAlt)>.018||Math.abs(E.couv-C.envCouv)>.06){
    C.envAlt=so.alt;C.envCouv=E.couv;
    // Le voile des nuages : un ciel couvert est gris et presque aussi lumineux qu'un ciel bleu (c'est le soleil qui manque).
    var eu=C.envU;eu.uVoile.value=Math.min(.94,E.couv*.97);eu.uVoileC.value.copy(gris).multiplyScalar((.42*jour+.006)*(1-.35*E.orage)).lerp(nuitH,kNuit*.8);
    eu.uNuitH.value.copy(nuitH).multiplyScalar(kNuit*1.25);eu.uNuitZ.value.copy(nuitZ).multiplyScalar(kNuit*1.25);
    // Le sol renvoie environ 12 % de ce qu'il reçoit (le soleil et le ciel) : c'est lui qui éclaire le dessous des choses.
    var recu=dl.intensity*Math.max(0,C.lumiere.y)+.3*jour*(1-.3*E.couv)+.004;
    eu.uBasC.value.setRGB(.125*recu,.12*recu,.11*recu).add(C.tmpC.copy(C.solNuit).multiplyScalar(.05*kNuit));
    var rt=C.pm.fromScene(C.envSc,.02,.1,2000), ancien=S.envRT;
    S.envRT=rt;var vieux=S.env;S.env=rt.texture;
    if(vieux&&vieux!==S.env)S.scene.traverse(function(o){var ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];ms.forEach(function(m){if(m.envMap===vieux)m.envMap=S.env})});
    [MDV_MATS,MDR_MATS].forEach(function(M){if(M)for(var k in M){if(M[k]&&M[k].envMap===vieux)M[k].envMap=S.env}});
    if(typeof MD_MATS!=='undefined'&&MD_MATS)for(var k2 in MD_MATS){if(MD_MATS[k2].envMap===vieux)MD_MATS[k2].envMap=S.env}
    if(typeof MDS_MAT!=='undefined'&&MDS_MAT&&MDS_MAT.envMap===vieux)MDS_MAT.envMap=S.env;
    if(typeof mdPersosEnv==='function')try{mdPersosEnv(S.env)}catch(_){}
    if(ancien)ancien.dispose();
  }
  mdcPuce(S,date,hp);
}
/* La puce du ciel, dans la barre du haut : l'heure de Paris, le temps, la température. */
var MDC_ICO={soleil:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  lune:'<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',nuage:'<path d="M7 18h10a4 4 0 00.5-8 6 6 0 00-11.5 1.5A3.5 3.5 0 007 18z"/>',
  pluie:'<path d="M7 14h10a4 4 0 00.5-8 6 6 0 00-11.5 1.5A3.5 3.5 0 007 14z"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/>',
  neige:'<path d="M7 14h10a4 4 0 00.5-8 6 6 0 00-11.5 1.5A3.5 3.5 0 007 14z"/><path d="M8 18h.01M12 20h.01M16 18h.01"/>',
  orage:'<path d="M7 14h10a4 4 0 00.5-8 6 6 0 00-11.5 1.5A3.5 3.5 0 007 14z"/><path d="M12 14l-2 4h3l-2 4"/>',
  brume:'<path d="M4 9h16M3 13h18M5 17h14"/>'};
function mdcIco(n){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(MDC_ICO[n]||'')+'</svg>'}
function mdcIcone(C){var c=C.cible.cle, nuit=Math.sin(C.so.alt)<-.04;
  return c==='orage'?'orage':c==='neige'?'neige':(c==='pluie'||c==='averses')?'pluie':c==='brouillard'?'brume':(c==='couvert'||c==='nuageux')?'nuage':(nuit?'lune':'soleil')}
function mdcPuce(S,date,hp){
  var b=document.getElementById('md-ciel');if(!b)return;var C=S.ciel2;
  var hh=Math.floor(hp), mm=Math.floor((hp-hh)*60), txt=(hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm;
  var temp=C.meteo&&C.prefs.meteo==='paris'&&C.meteo.temp!=null?Math.round(C.meteo.temp)+'°':'';
  var cle=mdcIcone(C)+txt+temp;if(b.dataset.k===cle)return;b.dataset.k=cle;
  b.innerHTML=mdcIco(mdcIcone(C))+'<span><b>'+txt+'</b>'+(temp?'<em>'+temp+'</em>':'')+'</span>';
  b.setAttribute('data-tip',(C.prefs.heure==='paris'?'Heure de Paris':'Toujours le jour')+' · '+(MDC_TEMPS[C.cible.cle]||{}).nom+(C.prefs.meteo==='paris'?' à Paris':''));
}
/* Le panneau du ciel : l'heure, le temps. */
function mdCielOuvrir(){
  var S=MD;if(!S||!S.ciel2)return;var C=S.ciel2, p=C.prefs, pan=document.getElementById('md-pan');if(!pan)return;
  var bouton=function(groupe,val,ico,txt,sous){var on=p[groupe]===val;return '<button type="button" class="md-cl'+(on?' on':'')+'" onclick="mdCielChoisir(\''+groupe+'\',\''+val+'\')">'+mdcIco(ico)+'<span><b>'+txt+'</b>'+(sous?'<em>'+sous+'</em>':'')+'</span></button>'};
  var m=C.meteo, ici=m?((MDC_TEMPS[m.ciel]||{}).nom||'')+(m.temp!=null?' · '+Math.round(m.temp)+' °C':'')+(m.vent!=null?' · vent '+Math.round(m.vent*3.6)+' km/h':''):'En attente des nouvelles de Paris…';
  pan.innerHTML='<header><div><b>Le ciel</b><em>Paris, en direct : l’heure, le soleil, la lune et le temps qu’il fait.</em></div><button type="button" class="md-rond" onclick="mdPanFermer()" aria-label="Fermer">'+mdIco('fermer')+'</button></header>'
    +'<div class="md-pan-b"><p class="md-cl-t">L’heure</p><div class="md-cls">'
    +bouton('heure','paris','lune','Heure de Paris','Le soleil et la lune à leur vraie place')+bouton('heure','jour','soleil','Toujours le jour','Un après-midi clair')+'</div>'
    +'<p class="md-cl-t">Le temps</p><div class="md-cls">'+bouton('meteo','paris','nuage','Météo de Paris',ici)
    +['clair','nuageux','pluie','orage','neige','brouillard'].map(function(k){var ic=k==='clair'?'soleil':k==='nuageux'?'nuage':k==='brouillard'?'brume':k;return bouton('meteo',k,ic,MDC_TEMPS[k].nom,'')}).join('')+'</div>'
    +'<p class="md-cl-n">Météo : MET Norway (CC BY 4.0). Position du soleil et de la lune calculée pour Paris.</p></div>';
  pan.classList.add('on');
}
function mdCielChoisir(g,v){var S=MD;if(!S||!S.ciel2)return;var C=S.ciel2;C.prefs[g]=v;mdcPrefsSauver(C.prefs);mdcCible(S);mdcCalculer(S,0,true);mdCielOuvrir()}
