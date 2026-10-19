/* ══ Le mode clair (choix de l'utilisateur, 18 octobre 2026 : « le site en mode clair pour les gens qui ne sont pas
   fans du côté sombre ») ═══════════════════════════════════════════════════════════════════════════════════════════
   L'apparence se choisit dans Mon profil → Préférences (et la palette ⌘K) : Sombre (par défaut), Clair, Automatique
   (celle de l'appareil). Gardée sur l'appareil (localStorage « jd-apparence », lue avant le premier dessin par
   clair-tete.js) et sur le compte (data.apparence : un autre appareil la reprend à la connexion). Les couleurs claires
   sont dans les feuilles (light-dark(), outils/apple/clair.py) ; ici, l'interrupteur et ce qui se dessine en script. */
var JD_APP=['sombre','clair','auto'];
function jdApparenceLire(){var a='sombre';try{a=localStorage.getItem('jd-apparence')||'sombre'}catch(e){}return JD_APP.indexOf(a)<0?'sombre':a}
function jdClairSysteme(){try{return (JD_APP_MQ||matchMedia('(prefers-color-scheme: light)')).matches}catch(e){return false}}
// Vrai quand la page est en clair en ce moment (le nouveau design seulement : l'ancien thème reste sombre).
function jdClair(){return document.documentElement.classList.contains('clair')&&document.documentElement.classList.contains('v2')}
function jdApparencePoser(){
  var a=jdApparenceLire(),c=a==='clair'||(a==='auto'&&jdClairSysteme()),h=document.documentElement,avant=h.classList.contains('clair');
  h.classList.toggle('clair',c);
  var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',c?'#F2F2F7':'#070605');
  if(avant!==c){try{window.dispatchEvent(new CustomEvent('jd-apparence',{detail:{clair:c}}))}catch(e){}}
  return c;
}
// Choisir son apparence : 'sombre', 'clair' ou 'auto'. Gardée sur l'appareil et sur le compte.
function jdApparence(a,o){
  if(JD_APP.indexOf(a)<0)return;
  try{localStorage.setItem('jd-apparence',a)}catch(e){}
  // Le passage se fait sans les transitions des modules (sinon chaque bouton fondrait de son côté).
  var h=document.documentElement;h.classList.add('jd-app-bascule');
  jdApparencePoser();
  requestAnimationFrame(function(){requestAnimationFrame(function(){h.classList.remove('jd-app-bascule')})});
  if(!(o&&o.local)){
    var d=typeof getUserData==='function'&&getUserData();
    if(d&&d.apparence!==a){d.apparence=a;try{window.jdSauverMuet=true;saveUserData(d)}catch(e){}finally{setTimeout(function(){window.jdSauverMuet=false},0)}}
  }
  jdApparenceMaj();
}
// Le réglage de Mon profil, redessiné à sa place.
function jdApparenceMaj(){
  var r=document.getElementById('pf-apparence');if(r)r.outerHTML=jdApparenceHTML();
}
var JD_APP_LIB={sombre:'Sombre',clair:'Clair',auto:'Automatique'};
function jdApparenceHTML(){
  var a=jdApparenceLire();
  return '<div class="pf-pref" id="pf-apparence"><div><b>Apparence</b><span>'+(a==='auto'?'Comme ton appareil : en ce moment, '+(jdClairSysteme()?'clair':'sombre')+'.':'Le site en sombre ou en clair. Automatique suit le réglage de ton appareil.')+'</span></div>'
    +'<div class="pf-seg" role="radiogroup" aria-label="Apparence">'+JD_APP.map(function(x){return '<button type="button" role="radio" aria-checked="'+(x===a)+'" class="'+(x===a?'on':'')+'" tabindex="'+(x===a?0:-1)+'" data-app="'+x+'" onclick="jdApparence(\''+x+'\')">'+JD_APP_LIB[x]+'</button>'}).join('')+'</div></div>';
}
// Le sélecteur au clavier : ← → Début Fin, comme les autres sélecteurs segmentés.
document.addEventListener('keydown',function(e){
  var b=e.target&&e.target.closest&&e.target.closest('#pf-apparence [data-app]');if(!b)return;
  var i=JD_APP.indexOf(b.dataset.app),j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?2:null;
  if(j==null)return;e.preventDefault();j=(j+3)%3;jdApparence(JD_APP[j]);
  var n=document.querySelector('#pf-apparence [data-app="'+JD_APP[j]+'"]');if(n)n.focus();
});
// Automatique : l'appareil change d'apparence (le soir, par exemple), la page suit. La requête est gardée dans une
// variable : sans référence, le navigateur peut la jeter avec son écouteur.
var JD_APP_MQ=null;
try{JD_APP_MQ=matchMedia('(prefers-color-scheme: light)');JD_APP_MQ.addEventListener('change',function(){
  if(jdApparenceLire()!=='auto')return;
  var f=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#pf-apparence');
  jdApparencePoser();jdApparenceMaj();
  if(f){var n=document.querySelector('#pf-apparence [data-app="auto"]');if(n)n.focus()}
})}catch(e){}
// Le compte garde le choix : un autre appareil le reprend à la connexion (le choix fait sur le compte passe devant celui
// de l'appareil, qui le suit dès lors).
function jdApparenceCompte(d){
  if(d&&d.apparence&&JD_APP.indexOf(d.apparence)>=0&&d.apparence!==jdApparenceLire())jdApparence(d.apparence,{local:true});
}
(function(){
  var t=setInterval(function(){
    var d=typeof getUserData==='function'&&getUserData();if(!d)return;
    clearInterval(t);jdApparenceCompte(d);
  },800);
})();
jdApparencePoser();

/* ── Les couleurs en script : la même lecture que clair.py, pour ce qui ne passe pas par une feuille de style ──
   (les graphiques Lightweight Charts : leurs couleurs sont des options). jdClairCouleur(c, rôle) rend la couleur du mode
   clair d'Apple — rôles 'texte', 'trait' (une courbe, une barre), 'bord' (grille, réticule), 'fond', 'plaque'. */
var JDC={cv:null,cache:{}};
function jdcLire(c){
  if(JDC.cache[c])return JDC.cache[c];
  if(!JDC.cv)JDC.cv=document.createElement('canvas').getContext('2d');
  var x=JDC.cv;x.fillStyle='#010203';x.fillStyle=String(c);var f=x.fillStyle,r;
  if(f.charAt(0)==='#')r=[parseInt(f.slice(1,3),16),parseInt(f.slice(3,5),16),parseInt(f.slice(5,7),16),1];
  else{var m=f.match(/rgba?\(([^)]+)\)/);if(!m)return null;var v=m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);r=[v[0],v[1],v[2],v.length>3?v[3]:1]}
  if(f==='#010203'&&String(c).toLowerCase()!=='#010203')return null;
  return JDC.cache[c]=r;
}
function jdcLin(v){v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}
function jdcDelin(x){x=x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055;return Math.max(0,Math.min(255,x*255))}
function jdcOklch(r,g,b){
  var R=jdcLin(r),G=jdcLin(g),B=jdcLin(b);
  var l=Math.cbrt(.4122214708*R+.5363325363*G+.0514459929*B),m=Math.cbrt(.2119034982*R+.6806995451*G+.1073969566*B),s=Math.cbrt(.0883024619*R+.2817188376*G+.6299787005*B);
  var L=.2104542553*l+.793617785*m-.0040720468*s,A=1.9779984951*l-2.428592205*m+.4505937099*s,Bb=.0259040371*l+.7827717662*m-.808675766*s;
  return [L,Math.hypot(A,Bb),Math.atan2(Bb,A)];
}
function jdcDeOklch(L,C,H){
  for(var i=0;i<40;i++){
    var A=C*Math.cos(H),B=C*Math.sin(H);
    var l=Math.pow(L+.3963377774*A+.2158037573*B,3),m=Math.pow(L-.1055613458*A-.0638541728*B,3),s=Math.pow(L-.0894841775*A-1.291485548*B,3);
    var R=4.0767416621*l-3.3077115913*m+.2309699292*s,G=-1.2684380046*l+2.6097574011*m-.3413193965*s,Bl=-.0041960863*l-.7034186147*m+1.707614701*s;
    if((R>-.0005&&R<1.0005&&G>-.0005&&G<1.0005&&Bl>-.0005&&Bl<1.0005)||C<.001)return [jdcDelin(R),jdcDelin(G),jdcDelin(Bl)];
    C*=.92;
  }
  return [jdcDelin(R),jdcDelin(G),jdcDelin(Bl)];
}
function jdcLum(c){return .2126*jdcLin(c[0])+.7152*jdcLin(c[1])+.0722*jdcLin(c[2])}
function jdcContraste(a,b){var x=jdcLum(a),y=jdcLum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function jdcEcrire(r,g,b,a){r=Math.round(r);g=Math.round(g);b=Math.round(b);return a>=.999?'#'+[r,g,b].map(function(v){return ('0'+v.toString(16)).slice(-2)}).join('').toUpperCase():'rgba('+r+','+g+','+b+','+(+a.toFixed(3))+')'}
// Les couleurs système d'Apple, du sombre au clair : [marque, texte].
var JDC_SYS=[[[48,209,88],'#34C759','#248A3D'],[[255,69,58],'#FF3B30','#D70015'],[[255,159,10],'#FF9500','#C93400'],[[255,159,67],'#FF9500','#C93400'],
  [[255,214,10],'#FFCC00','#A05A00'],[[10,132,255],'#007AFF','#0040DD'],[[100,210,255],'#32ADE6','#0071A4'],[[94,92,230],'#5856D6','#3634A3'],[[191,90,242],'#AF52DE','#8944AB']];
function jdClairCouleur(c,role){
  var v=jdcLire(c);if(!v||v[3]<.015)return c;
  var r=v[0],g=v[1],b=v[2],a=v[3],K=jdcOklch(r,g,b),L=K[0],C=K[1];
  var s=JDC_SYS.find(function(x){return Math.abs(x[0][0]-r)<=4&&Math.abs(x[0][1]-g)<=4&&Math.abs(x[0][2]-b)<=4});
  if(s){var q=jdcLire(role==='texte'?s[2]:s[1]);return jdcEcrire(q[0],q[1],q[2],a)}
  if(C<.035){                                           // un gris
    if(role==='texte'){if(L>=.8)return a>=.9?jdcEcrire(29,29,31,a):jdcEcrire(60,60,67,a<.2?a:Math.min(.92,.36+.7*a));
      if(L<.42)return c;var q=jdcDeOklch(Math.max(.22,Math.min(.8,1.23-L)),.004,4.99);return jdcEcrire(q[0],q[1],q[2],a)}
    if(role==='plaque')return L<.3?'#FFFFFF':c;
    if(role==="fond")return L<.3?(a>=.97?"#FFFFFF":(Math.max(r,g,b)<=8&&a<.45?jdcEcrire(0,0,0,Math.min(.12,Math.max(.025,a*.3))):jdcEcrire(255,255,255,Math.min(.94,a+.18)))):(L>.8&&a<.5?jdcEcrire(0,0,0,a*.6):c);
    if(L>.8)return a>=.97&&role==='trait'?'#1D1D1F':jdcEcrire(0,0,0,Math.max(.03,a*.75));
    if(L<.3)return c;
    return jdcEcrire(r,g,b,a*(role==='bord'?.5:.85));
  }
  // une couleur : assez foncée pour se lire sur le blanc (4,5:1 pour un texte, 3:1 pour une marque)
  var cible=role==='texte'?4.5:3,o=[r,g,b];
  if(jdcContraste(o,[255,255,255])>=cible)return c;
  for(var i=0;i<80&&L>.2;i++){L-=.01;o=jdcDeOklch(L,C,K[2]);if(jdcContraste(o,[255,255,255])>=cible)break}
  return jdcEcrire(o[0],o[1],o[2],a);
}

/* ── Les graphiques Lightweight Charts : leurs options passent par jdClairCouleur en clair, et se remettent quand
   l'apparence change. ── */
var JDLC={charts:[]};
function jdLcRole(k,chemin){
  if(/^(textColor)$/.test(k))return 'texte';
  if(/labelBackgroundColor$/.test(k))return 'plaque';
  if(/crosshairMarkerBorderColor$/.test(k))return 'plaque';
  if(/^(vertLines|horzLines|vertLine|horzLine)$/.test(chemin)&&k==='color')return 'bord';
  if(/borderColor$/.test(k)&&/(Scale|timeScale)/.test(chemin))return 'bord';
  if(/background/.test(chemin)&&/^(color|topColor|bottomColor)$/.test(k))return null;   // le fond du graphique : transparent
  if(/(Color|^color)$/.test(k))return 'trait';
  return null;
}
function jdLcOpts(o,chemin){
  if(!o||typeof o!=='object'||Array.isArray(o))return o;
  var r={};Object.keys(o).forEach(function(k){var v=o[k];
    if(v&&typeof v==='object'&&!Array.isArray(v))r[k]=jdLcOpts(v,k);
    else if(typeof v==='string'&&/color/i.test(k)){var role=jdLcRole(k,chemin||'');r[k]=role?jdClairCouleur(v,role):v}
    else r[k]=v});
  return r;
}
function jdLcDonnees(L){
  if(!Array.isArray(L)||!L.some(function(d){return d&&(d.color||d.lineColor||d.topColor)}))return L;
  return L.map(function(d){if(!d||!(d.color||d.lineColor||d.topColor))return d;var x=Object.assign({},d);
    ['color','lineColor','topColor','bottomColor','borderColor','wickColor'].forEach(function(k){if(x[k])x[k]=jdClairCouleur(x[k],'trait')});return x});
}
// Les marqueurs d'une série (setMarkers : l'entrée d'une position, un trade) : leur couleur comme un trait.
function jdLcMarques(M){
  if(!Array.isArray(M))return M;
  return M.map(function(m){if(!m||!m.color)return m;var x=Object.assign({},m);x.color=jdClairCouleur(x.color,'trait');return x});
}
function jdLcHabiller(ns){
  if(ns.__jdClair)return ns;
  var cc=ns.createChart,out=Object.assign({},ns);
  out.__jdClair=true;
  out.createChart=function(el,o){
    var clair=jdClair(),ch=cc.call(ns,el,clair?jdLcOpts(o||{}):o),E={ch:ch,o:o||{},series:[]};
    var ao=ch.applyOptions.bind(ch);
    ch.applyOptions=function(x){E.o=jdLcFusion(E.o,x);return ao(jdClair()?jdLcOpts(x):x)};
    E.ao=ao;
    ['addLineSeries','addCandlestickSeries','addHistogramSeries','addAreaSeries','addBarSeries','addBaselineSeries'].forEach(function(k){
      var f=ch[k];if(typeof f!=='function')return;
      ch[k]=function(so){
        var s=f.call(ch,jdClair()?jdLcOpts(so||{}):so),S={s:s,o:so||{},d:null,lignes:[]};E.series.push(S);
        var sao=s.applyOptions.bind(s),sd=s.setData.bind(s),cpl=s.createPriceLine.bind(s);S.ao=sao;S.sd=sd;
        s.applyOptions=function(x){S.o=jdLcFusion(S.o,x);return sao(jdClair()?jdLcOpts(x):x)};
        s.setData=function(L){S.d=L;return sd(jdClair()?jdLcDonnees(L):L)};
        s.createPriceLine=function(po){var l=cpl(jdClair()?jdLcOpts(po||{}):po);S.lignes.push({l:l,o:po||{}});return l};
        if(typeof s.setMarkers==='function'){var smk=s.setMarkers.bind(s);S.sm=smk;s.setMarkers=function(M){S.m=M;return smk(jdClair()?jdLcMarques(M):M)}}
        return s;
      };
    });
    var rm=ch.remove.bind(ch);ch.remove=function(){JDLC.charts=JDLC.charts.filter(function(x){return x!==E});return rm()};
    JDLC.charts.push(E);
    return ch;
  };
  return out;
}
function jdLcFusion(a,b){
  var r=Object.assign({},a||{});Object.keys(b||{}).forEach(function(k){var v=b[k];r[k]=v&&typeof v==='object'&&!Array.isArray(v)&&r[k]&&typeof r[k]==='object'?jdLcFusion(r[k],v):v});return r;
}
// L'apparence change : chaque graphique reprend ses options (mises au clair, ou telles qu'écrites).
function jdLcRepeindre(){
  var clair=jdClair();
  JDLC.charts=JDLC.charts.filter(function(E){
    try{if(E.ch&&E.ch.chartElement&&!E.ch.chartElement().isConnected)return false}catch(e){}
    try{
      E.ao(clair?jdLcOpts(E.o):E.o);
      E.series.forEach(function(S){S.ao(clair?jdLcOpts(S.o):S.o);if(S.d)S.sd(clair?jdLcDonnees(S.d):S.d);if(S.m&&S.sm)S.sm(clair?jdLcMarques(S.m):S.m);
        S.lignes.forEach(function(P){try{P.l.applyOptions(clair?jdLcOpts(P.o):P.o)}catch(e){}})});
    }catch(e){return false}
    return true;
  });
}
(function(){
  // La bibliothèque se charge à la demande (sgLib) et se pose sur window.LightweightCharts : on l'habille au passage.
  var reel=window.LightweightCharts;
  try{Object.defineProperty(window,'LightweightCharts',{configurable:true,enumerable:true,
    get:function(){return reel},set:function(v){reel=v&&v.createChart?jdLcHabiller(v):v}});
    if(reel&&reel.createChart)reel=jdLcHabiller(reel);
  }catch(e){}
  window.addEventListener('jd-apparence',jdLcRepeindre);
})();

/* ── Le menu du compte (photo de la barre du haut) : « Mode clair » / « Mode sombre », juste avant la déconnexion. ── */
var JD_APP_IC='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none"/></svg>';
(function(){
  var o=window.moiRemplir;if(typeof o!=='function')return;
  window.moiRemplir=function(){
    o.apply(this,arguments);
    var pop=typeof moiPop==='function'&&moiPop();if(!pop||pop.querySelector('.hud-moi-app'))return;
    var c=jdClair(),b=document.createElement('button');
    b.type='button';b.setAttribute('role','menuitem');b.className='hud-moi-app';
    b.innerHTML=JD_APP_IC+'<span>'+(c?'Mode sombre':'Mode clair')+'</span>';
    b.onclick=function(){if(typeof moiFermer==='function')moiFermer();jdApparence(c?'sombre':'clair')};
    pop.insertBefore(b,pop.querySelector('.sortie'));
  };
})();
