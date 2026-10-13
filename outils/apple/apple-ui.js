/* ══ Le socle Apple (outils/apple/apple-ui.js) ══
   Les pièces communes du style Apple (choix de l'utilisateur, 13 octobre 2026 : « le vert n'est pas une couleur d'accent, le
   vert doit être représenté que pour du gain ou positif », « pas de transparent sur les bougies ou barres de progression »,
   les ronds à crans « pas au style d'Apple ») :
   - apAnneau(p, o)    l'anneau d'Activité : trait épais, bouts ronds, départ à midi, piste opaque, couleur pleine ; ou, avec
                       une liste de parts [{v, t}], l'anneau partagé façon Swift Charts (parts séparées, bouts ronds) ;
   - apJauge(v, max, o) la petite jauge circulaire (le chiffre au centre) : une note sur 10, un nombre sur un total ;
   - apProg(p, o)      la piste de progression d'Apple : une capsule opaque, la part faite en couleur pleine ;
   - apBarres(L, o)    les petites barres autour de zéro (séances, trades, mois) : pleines, coins arrondis, espacées ;
   - apSpark(L, o)     la petite courbe façon Bourse : un trait plein, la ligne de départ en filet ;
   - apTon(x)          le ton d'une valeur : 'pos' (gain), 'neg' (perte), 'ora' (équilibre), 'neu' (rien).
   Tons : pos = le vert d'Apple #30D158 (un gain, une valeur positive), neg = le rouge d'Apple #FF453A (une perte), ora =
   l'orange (équilibre, retard), neu = le gris d'Apple (#8E8E93 : ce qui n'est ni un gain ni une perte), bl = blanc. Les styles
   (classes ap-*) sont dans apple.css. Injecté en tête du bloc CPF-JS par outils/comparateur/injecte.py : les modules s'en
   servent au moment de dessiner. Rien de natif : pas de title, les bulles passent par data-tip (o.tip). */
var AP_TONS={pos:'#30D158',neg:'#FF453A',ora:'#FF9F43',neu:'#8E8E93',bl:'#F2F2F4'};
function apTon(x){x=+x||0;return x>0?'pos':x<0?'neg':'ora'}
function apEsc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function apAttr(o){var a='';if(o.tip)a+=' data-tip="'+apEsc(o.tip)+'"';if(o.lib)a+=' role="img" aria-label="'+apEsc(o.lib)+'"';if(o.attr)a+=' '+o.attr;return a}
/* L'anneau. p : la part faite (0 → 1 ; au-delà, l'anneau est plein et o.plus peut le dire), ou une liste de parts
   [{v:82,t:'pos'},{v:18,t:'neg'}]. o : t (ton), ep (épaisseur sur 100, 12 par défaut), w (taille en px, sinon la classe),
   c (le contenu du centre, HTML), cls, tip, lib, anim (false = sans tracé à l'arrivée). */
function apAnneau(p,o){
  o=o||{};var ep=o.ep||12,r=50-ep/2,C=2*Math.PI*r,arcs='';
  var cap=(ep/2)/C*100,trou=(o.trou!=null?o.trou:3.2)/C*100;
  if(Array.isArray(p)){
    var L=p.filter(function(s){return (+s.v||0)>0}),tot=L.reduce(function(a,s){return a+(+s.v)},0),deb=0;
    if(tot>0)L.forEach(function(s){
      var f=(+s.v)/tot*100,d=L.length>1?f-2*cap-trou:f;
      if(L.length===1&&f>=99.99){arcs+='<circle class="ap-an-v ap-t-'+(s.t||'neu')+'" cx="50" cy="50" r="'+r+'" stroke-width="'+ep+'"/>';return}
      d=Math.max(d,.001);
      arcs+='<circle class="ap-an-v ap-t-'+(s.t||'neu')+'" cx="50" cy="50" r="'+r+'" stroke-width="'+ep+'" pathLength="100" stroke-dasharray="'+d.toFixed(3)+' 100" stroke-dashoffset="'+(-(deb+(L.length>1?cap+trou/2:0))).toFixed(3)+'"/>';
      deb+=f});
  }else{
    var v=Math.max(0,Math.min(1,+p||0));
    if(v>=.9999)arcs='<circle class="ap-an-v ap-t-'+(o.t||'neu')+'" cx="50" cy="50" r="'+r+'" stroke-width="'+ep+'"/>';
    else if(v>0)arcs='<circle class="ap-an-v ap-t-'+(o.t||'neu')+'" cx="50" cy="50" r="'+r+'" stroke-width="'+ep+'" pathLength="100" stroke-dasharray="'+(v*100).toFixed(3)+' 100"/>';
  }
  return '<span class="ap-an'+(o.anim===false?' ap-fixe':'')+(o.cls?' '+o.cls:'')+'"'+(o.w?' style="--ap-an-w:'+o.w+'px"':'')+apAttr(o)+'>'
    +'<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle class="ap-an-p" cx="50" cy="50" r="'+r+'" stroke-width="'+ep+'"/>'+arcs+'</svg>'
    +(o.c!=null&&o.c!==''?'<span class="ap-an-c">'+o.c+'</span>':'')+'</span>';
}
/* La petite jauge : un chiffre dans un anneau fin (une note sur 10 : vert de 7 à 10, orange de 4 à 6, rouge en dessous). */
function apJauge(v,max,o){
  o=o||{};v=+v||0;max=+max||10;
  var t=o.t||(o.note?(v>=7?'pos':v>=4?'ora':'neg'):'neu');
  return apAnneau(v/max,{t:t,ep:o.ep||13,w:o.w,cls:'ap-jg'+(o.cls?' '+o.cls:''),c:'<b>'+apEsc(o.txt!=null?o.txt:Math.round(v))+'</b>',tip:o.tip,lib:o.lib||(Math.round(v)+' sur '+max),anim:o.anim});
}
/* La piste : p (0 → 1), o.t (ton), o.cls, o.tip, o.h (hauteur en px). */
function apProg(p,o){
  o=o||{};var v=Math.max(0,Math.min(1,+p||0));
  return '<span class="ap-pg ap-t-'+(o.t||'neu')+(o.cls?' '+o.cls:'')+'" style="--p:'+(v*100).toFixed(2)+'%'+(o.h?';--ap-pg-h:'+o.h+'px':'')+'"'+apAttr(o)+'>'+(v>0?'<i></i>':'')+'</span>';
}
/* Les barres. L : des nombres (ou {v, tip}) ; o : w, h (px), gap (2), max (largeur d'une barre, 10), r (rayon, 1.5),
   cls, tip, lib. Un gain monte au-dessus de la ligne de zéro en vert, une perte descend en rouge, un zéro est un petit trait
   orange (l'équilibre). Pleines, jamais translucides. */
function apBarres(L,o){
  o=o||{};L=(L||[]).map(function(x){return typeof x==='object'&&x?x:{v:+x||0}});
  var w=o.w||120,h=o.h||32,gap=o.gap!=null?o.gap:2,n=L.length;
  var svg='<svg class="ap-br'+(o.cls?' '+o.cls:'')+'" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'"'+apAttr(o)+(o.lib?'':' aria-hidden="true"')+' focusable="false">';
  if(!n)return svg+'<line class="ap-br-z" x1="0" x2="'+w+'" y1="'+(h-.5)+'" y2="'+(h-.5)+'"/></svg>';
  var hi=Math.max(0,Math.max.apply(null,L.map(function(x){return x.v}))),lo=Math.min(0,Math.min.apply(null,L.map(function(x){return x.v})));
  var amp=(hi-lo)||1,z=hi>0||lo===0?h*(hi/amp):0;if(lo===0)z=h-1;if(hi===0&&lo<0)z=1;
  var bw=Math.min(o.max||10,(w-gap*(n-1))/n),tw=bw*n+gap*(n-1),x0=o.gauche?0:(w-tw)/2,r=Math.min(o.r!=null?o.r:1.5,bw/2);
  svg+='<line class="ap-br-z" x1="0" x2="'+w+'" y1="'+z.toFixed(2)+'" y2="'+z.toFixed(2)+'"/>';
  L.forEach(function(b,i){
    var x=x0+i*(bw+gap),t=b.v>0?'pos':b.v<0?'neg':'ora';
    var hh=b.v===0?2:Math.max(2,Math.abs(b.v)/amp*(h-2)),y=b.v>=0?z-hh:z;
    if(b.v===0)y=z-1;
    svg+='<rect class="ap-t-'+(b.t||t)+'" x="'+x.toFixed(2)+'" y="'+y.toFixed(2)+'" width="'+bw.toFixed(2)+'" height="'+hh.toFixed(2)+'" rx="'+r+'"'+(b.tip?' data-tip="'+apEsc(b.tip)+'"':'')+'/>';
  });
  return svg+'</svg>';
}
/* La petite courbe façon Bourse. L : des nombres (le cumul) ; o : w, h, base (la ligne de départ, 0), cls, tip, lib.
   Le trait prend le ton de la dernière valeur face à la base ; ni aire, ni point au bout. */
function apSpark(L,o){
  o=o||{};L=(L||[]).map(function(x){return +x||0});
  var w=o.w||96,h=o.h||28,b=o.base||0,ep=o.ep||1.75;
  var svg='<svg class="ap-sp'+(o.cls?' '+o.cls:'')+'" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'"'+apAttr(o)+(o.lib?'':' aria-hidden="true"')+' focusable="false">';
  if(L.length<2)return svg+'<line class="ap-sp-b" x1="0" x2="'+w+'" y1="'+(h/2)+'" y2="'+(h/2)+'"/></svg>';
  var V=[b].concat(L),hi=Math.max.apply(null,V),lo=Math.min.apply(null,V),amp=(hi-lo)||1,m=ep;
  var Y=function(v){return (m+(hi-v)/amp*(h-2*m)).toFixed(2)},X=function(i){return (i/(L.length-1)*w).toFixed(2)};
  var t=apTon(L[L.length-1]-b);
  svg+='<line class="ap-sp-b" x1="0" x2="'+w+'" y1="'+Y(b)+'" y2="'+Y(b)+'"/>';
  svg+='<polyline class="ap-sp-l ap-t-'+t+'" stroke-width="'+ep+'" points="'+L.map(function(v,i){return X(i)+','+Y(v)}).join(' ')+'"/>';
  return svg+'</svg>';
}
