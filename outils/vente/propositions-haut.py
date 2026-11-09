# (Aperçu du 10 novembre 2026, à retirer avec vente/_heros2/ une fois le choix fait.) python3 -I outils/vente/propositions-haut.py
# Quatre propositions pour le fond du haut de l'accueil, à la place du dédale (aperçu seulement : vente/_heros2/, noindex).
import re, pathlib
R = pathlib.Path('/home/user/seventrading')
base = (R / 'vente/index.html').read_text(encoding='utf-8')
m = re.search(r'<div class="fond" aria-hidden="true">.*?</svg>.*?</div>\s*</div>|<div class="fond" aria-hidden="true">(?:(?!<div class="enveloppe">).)*', base, re.S)
assert m, 'fond introuvable'
CALME = "var calme=matchMedia('(prefers-reduced-motion: reduce)').matches;"
P = {}
# ─── 1. L'aurore d'or ───
P[1] = ("L'aurore d'or", "Un horizon de lumière dorée au bas du haut de page, comme dans les keynotes d'Apple ; des nappes d'or respirent au-dessus.",
'''<div class="hx hx1"><i class="n n1"></i><i class="n n2"></i><i class="n n3"></i><i class="n n4"></i><div class="horizon"><b></b></div><div class="grain"></div></div>''',
'''.hero{position:relative}.hx{position:absolute;inset:0;overflow:hidden;z-index:-1;pointer-events:none}
.hx1 .n{position:absolute;border-radius:50%;filter:blur(80px);mix-blend-mode:screen;will-change:transform}
.hx1 .n1{width:62vw;height:30vw;left:-8vw;bottom:-8vw;background:radial-gradient(closest-side,rgba(212,175,55,.42),transparent);animation:hx1a 19s ease-in-out infinite alternate}
.hx1 .n2{width:56vw;height:28vw;right:-10vw;bottom:-8vw;background:radial-gradient(closest-side,rgba(184,134,11,.4),transparent);animation:hx1b 23s ease-in-out infinite alternate}
.hx1 .n3{width:40vw;height:18vw;left:30vw;bottom:2vh;background:radial-gradient(closest-side,rgba(246,228,166,.22),transparent);animation:hx1c 17s ease-in-out infinite alternate}
.hx1 .n4{width:70vw;height:30vw;left:15vw;top:-18vw;background:radial-gradient(closest-side,rgba(212,175,55,.12),transparent);animation:hx1a 29s ease-in-out infinite alternate-reverse}
@keyframes hx1a{to{transform:translate(9vw,-3vw) scale(1.15)}}@keyframes hx1b{to{transform:translate(-8vw,-4vw) scale(1.2)}}@keyframes hx1c{to{transform:translate(-6vw,-5vw) scale(.85)}}
.hx1 .horizon{position:absolute;left:-30vw;right:-30vw;bottom:calc(-150vw + 16vh);height:150vw;border-radius:50%;background:#000;
  box-shadow:0 -1px 0 rgba(246,228,166,.85),0 -10px 40px rgba(212,175,55,.45),0 -40px 140px rgba(212,175,55,.28),inset 0 30px 80px rgba(212,175,55,.08)}
.hx1 .horizon b{position:absolute;left:50%;top:-2px;width:26vw;height:3px;margin-left:-13vw;border-radius:3px;background:radial-gradient(closest-side,#FFF3CF,rgba(246,228,166,0));
  filter:blur(1px);animation:hx1d 9s ease-in-out infinite alternate}
@keyframes hx1d{from{transform:translateX(-22vw)}to{transform:translateX(22vw)}}
.hx1 .grain{position:absolute;inset:0;opacity:.07;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='g'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E")}
.hero .enveloppe{position:relative}
@media (prefers-reduced-motion:reduce){.hx1 *{animation:none!important}}''', '')
# ─── 2. La courbe en direct ───
P[2] = ("La courbe en direct", "Une courbe de P&L en or avance en temps réel sur toute la largeur, son point lumineux en tête et le gain qui suit.",
'''<div class="hx hx2"><canvas></canvas></div>''',
'''.hero{position:relative}.hx{position:absolute;inset:0;overflow:hidden;z-index:-1;pointer-events:none}
.hx2 canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
''',
'''(function(){''' + CALME + '''
var c=document.querySelector('.hx2 canvas'),g=c.getContext('2d'),W,H,d,pts=[],pas=7,v=0,t0=performance.now(),dec=0,lo=0,hi=1,loC=0,hiC=1;
function taille(){d=Math.min(devicePixelRatio||1,2);W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0);
  var n=Math.ceil(W/pas)+3;while(pts.length<n)suivant()}
function suivant(){v+=(Math.random()-.43)*14+(Math.random()<.04?(Math.random()-.5)*60:0);pts.push(v);if(pts.length>600)pts.shift()}
function fmt(x){return (x<0?'-':'+')+'$'+Math.abs(Math.round(x)).toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g,',')}
function dessine(now){
  var n=Math.ceil(W/pas)+2,L=pts.slice(-n),mn=Math.min.apply(0,L),mx=Math.max.apply(0,L);loC+=(mn-loC)*.04;hiC+=(mx-hiC)*.04;
  var y1=H-30,y0=y1-Math.min(innerHeight*.2,200),Y=function(x){return y1-(x-loC)/Math.max(1,hiC-loC)*(y1-y0)};
  g.clearRect(0,0,W,H);
  g.strokeStyle='rgba(255,255,255,.05)';g.lineWidth=1;for(var k=0;k<5;k++){var yy=Math.round(y0+(y1-y0)*k/4)+.5;g.beginPath();g.moveTo(0,yy);g.lineTo(W,yy);g.stroke()}
  var x0=W-(L.length-1)*pas+dec*pas;
  var gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'rgba(212,175,55,0)');gr.addColorStop(.35,'rgba(212,175,55,.55)');gr.addColorStop(1,'#F6E4A6');
  g.beginPath();L.forEach(function(p,i){var x=x0+i*pas,y=Y(p);i?g.lineTo(x,y):g.moveTo(x,y)});
  var fin={x:x0+(L.length-1)*pas,y:Y(L[L.length-1])};
  g.save();g.lineTo(fin.x,H);g.lineTo(x0,H);g.closePath();var ga=g.createLinearGradient(0,y0,0,H);ga.addColorStop(0,'rgba(212,175,55,.16)');ga.addColorStop(1,'rgba(212,175,55,0)');
  var gm=g.createLinearGradient(0,0,W,0);g.fillStyle=ga;g.globalAlpha=1;g.fill();g.restore();
  g.beginPath();L.forEach(function(p,i){var x=x0+i*pas,y=Y(p);i?g.lineTo(x,y):g.moveTo(x,y)});g.strokeStyle=gr;g.lineWidth=2;g.lineJoin='round';g.stroke();
  var pu=(Math.sin(now/420)+1)/2;g.beginPath();g.arc(fin.x-pas*1.2,fin.y,10+pu*10,0,7);g.fillStyle='rgba(246,228,166,'+(.18-.12*pu)+')';g.fill();
  g.beginPath();g.arc(fin.x-pas*1.2,fin.y,3.5,0,7);g.fillStyle='#FFF3CF';g.fill();
}
var der=performance.now();
function image(now){var dt=Math.min(60,now-der);der=now;if(!calme){dec-=dt/140;while(dec<=-1){dec+=1;suivant()}}dessine(now);requestAnimationFrame(image)}
taille();addEventListener('resize',taille);for(var i=0;i<40;i++)suivant();requestAnimationFrame(image);
})();''')
# ─── 3. Le pouls du marché ───
P[3] = ("Le pouls du marché", "Une bande de bougies or et graphite défile au bas du haut de page, avec sa moyenne et son reflet : le marché qui vit.",
'''<div class="hx hx3"><canvas></canvas></div>''',
'''.hero{position:relative}.hx{position:absolute;inset:0;overflow:hidden;z-index:-1;pointer-events:none}
.hx3 canvas{position:absolute;inset:0;width:100%;height:100%;display:block;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent)}
''',
'''(function(){''' + CALME + '''
var c=document.querySelector('.hx3 canvas'),g=c.getContext('2d'),W,H,d,B=[],pas=16,dec=0,der=performance.now(),px=100,loC=90,hiC=110;
function bougie(){var o=px,ch=(Math.random()-.5)*7+(100-o)*.04,cl=o+ch,h=Math.max(o,cl)+Math.random()*3,l=Math.min(o,cl)-Math.random()*3;px=cl;B.push({o:o,c:cl,h:h,l:l});if(B.length>400)B.shift()}
function taille(){d=Math.min(devicePixelRatio||1,2);W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0);pas=W<700?12:16;while(B.length<Math.ceil(W/pas)+4)bougie()}
function dessine(){
  var n=Math.ceil(W/pas)+3,L=B.slice(-n),mn=Infinity,mx=-Infinity;L.forEach(function(b){mn=Math.min(mn,b.l);mx=Math.max(mx,b.h)});loC+=(mn-loC)*.05;hiC+=(mx-hiC)*.05;
  var base=H-44,haut=base-Math.min(innerHeight*.18,180),Y=function(v){return base-(v-loC)/Math.max(.5,hiC-loC)*(base-haut)};
  g.clearRect(0,0,W,H);var x0=W-(L.length-.5)*pas+dec*pas,lb=Math.max(3,pas*.42);
  [1,-1].forEach(function(s){g.save();if(s<0){g.translate(0,base*2+8);g.scale(1,-1);g.globalAlpha=.16}
    L.forEach(function(b,i){var x=x0+i*pas,up=b.c>=b.o;g.strokeStyle=up?'rgba(233,199,95,.8)':'rgba(142,142,147,.55)';g.lineWidth=1;
      g.beginPath();g.moveTo(Math.round(x)+.5,Y(b.h));g.lineTo(Math.round(x)+.5,Y(b.l));g.stroke();
      var y1=Y(Math.max(b.o,b.c)),y2=Y(Math.min(b.o,b.c));g.fillStyle=up?'#E9C75F':'#3A3A3C';g.fillRect(Math.round(x-lb/2),y1,Math.round(lb),Math.max(1.5,y2-y1))});
    // la moyenne mobile
    g.beginPath();L.forEach(function(b,i){if(i<8)return;var m=0;for(var k=0;k<8;k++)m+=L[i-k].c;m/=8;var x=x0+i*pas;i===8?g.moveTo(x,Y(m)):g.lineTo(x,Y(m))});
    g.strokeStyle='rgba(246,228,166,.5)';g.lineWidth=1.5;g.stroke();g.restore()});
  var gr=g.createLinearGradient(0,base,0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,base+2,W,H-base);
  g.fillStyle='rgba(246,228,166,.25)';g.fillRect(0,base+3,W,1);
}
function image(now){var dt=Math.min(60,now-der);der=now;if(!calme){dec-=dt/900;while(dec<=-1){dec+=1;bougie()}
  var b=B[B.length-1];b.c+=(Math.random()-.5)*.35;b.h=Math.max(b.h,b.c);b.l=Math.min(b.l,b.c)}dessine();requestAnimationFrame(image)}
taille();addEventListener('resize',taille);requestAnimationFrame(image);
})();''')
# ─── 4. La lentille de verre ───
P[4] = ("La lentille de verre", "La signature du préchargeur de l'appli : une lentille de verre liquide glisse sur MINOTOR en filigrane, l'allume en or et y fait paraître le taureau.",
'''<div class="hx hx4"><div class="mot">MINOTOR</div><div class="lentille"><div class="dedans"><div class="mot or">MINOTOR</div><img class="taureau" src="/vente/taureau.webp" alt=""></div><i class="reflet"></i></div></div>''',
'''.hero{position:relative}.hx{position:absolute;inset:0;overflow:hidden;z-index:-1;pointer-events:none}
.hx4{--lx:30%;--ly:50%;--r:min(10vw,96px);--top:calc(100% - 13vh)}
.hx4 .mot{position:absolute;left:0;right:0;top:var(--top);transform:translateY(-50%);text-align:center;font-family:var(--display);font-weight:700;
  font-size:min(13vw,150px);letter-spacing:.14em;margin-right:-.14em;line-height:1;color:rgba(255,255,255,.06);white-space:nowrap}
.hx4 .lentille{position:absolute;left:var(--lx);top:var(--ly);width:calc(var(--r)*2);height:calc(var(--r)*2);margin:calc(var(--r)*-1) 0 0 calc(var(--r)*-1);border-radius:50%;overflow:hidden;
  -webkit-backdrop-filter:blur(3px) saturate(1.4);backdrop-filter:blur(3px) saturate(1.4);background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.10),rgba(255,255,255,.02) 55%,rgba(212,175,55,.06));
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.22),inset 0 2px 1px rgba(255,255,255,.35),inset 0 -10px 30px rgba(212,175,55,.18),0 20px 60px rgba(0,0,0,.5)}
/* dedans : le mot, agrandi, aligné sur le mot du fond (la lentille grossit ce qu'elle survole) */
.hx4 .dedans{position:absolute;left:calc(var(--r) - var(--lx));top:calc(var(--r) - var(--ly));width:100%;height:100%;width:var(--hw);height:var(--hh);transform-origin:var(--lx) var(--ly);transform:scale(1.18)}
.hx4 .dedans .mot.or{color:transparent;background:linear-gradient(180deg,#FFF3CF,#E9C75F 45%,#B8860B);-webkit-background-clip:text;background-clip:text}
.hx4 .taureau{position:absolute;left:var(--lx);top:var(--ly);width:calc(var(--r)*1.15);height:calc(var(--r)*1.15);transform:translate(-50%,-50%) scale(.85);opacity:var(--bo,0);filter:drop-shadow(0 0 18px rgba(212,175,55,.5))}
.hx4 .reflet{position:absolute;left:16%;top:9%;width:46%;height:22%;border-radius:50%;background:linear-gradient(180deg,rgba(255,255,255,.32),rgba(255,255,255,0));filter:blur(2px)}
''',
'''(function(){''' + CALME + '''
var h=document.querySelector('.hx4'),t0=performance.now();
function taille(){h.style.setProperty('--hw',h.clientWidth+'px');h.style.setProperty('--hh',h.clientHeight+'px')}
function image(now){var t=calme?6:(now-t0)/1000,W=h.clientWidth,H=h.clientHeight,mot=h.querySelector('.mot').getBoundingClientRect(),hr=h.getBoundingClientRect();
  var cy=mot.top-hr.top+mot.height/2,cyc=t%14,x,y,bo=0;
  // de gauche à droite sur le nom (0 → 9 s), puis la lentille monte, s'arrête au-dessus du centre et le taureau y paraît (9 → 14 s)
  if(cyc<9){var k=cyc/9;k=k*k*(3-2*k);x=W*(.16+.68*k);y=cy+Math.sin(cyc*1.3)*H*.02}
  else{var k=Math.min(1,(cyc-9)/1.6);k=k*k*(3-2*k);x=W*(.84-.34*k);y=cy-(cy-H*.5)*0+(-H*.0)*k;bo=Math.min(1,Math.max(0,(cyc-10)/1))*(1-Math.max(0,(cyc-13)/1))}
  h.style.setProperty('--lx',x.toFixed(1)+'px');h.style.setProperty('--ly',y.toFixed(1)+'px');h.style.setProperty('--bo',bo.toFixed(3));
  if(!calme)requestAnimationFrame(image)}
taille();addEventListener('resize',taille);requestAnimationFrame(image);
})();''')

SORT = R / 'vente/_heros2'; SORT.mkdir(parents=True, exist_ok=True)
noms = {k: v[0] for k, v in P.items()}
for k, (nom, desc, html, css, js) in P.items():
    page = base.replace(m.group(0), '<div class="fond" aria-hidden="true"><div class="halo"></div></div>' + html, 1)
    page = page.replace('<head>', '<head>\n<meta name="robots" content="noindex">', 1)
    nav = ''.join('<a href="../%d/"%s>%d · %s</a>' % (i, ' class="on"' if i == k else '', i, noms[i]) for i in sorted(noms))
    choix = ('<nav class="hx-choix" aria-label="Propositions"><span>Proposition %d sur 4</span>%s</nav>' % (k, nav))
    css_choix = ('.hx-choix{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:90;display:flex;gap:6px;align-items:center;padding:6px;border-radius:999px;'
                 'background:rgba(28,28,30,.82);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);font-size:13px;max-width:calc(100vw - 24px);overflow-x:auto}'
                 '.hx-choix span{padding:0 10px;color:rgba(235,235,245,.6);white-space:nowrap}.hx-choix a{padding:8px 12px;border-radius:999px;color:#fff;text-decoration:none;white-space:nowrap}'
                 '.hx-choix a.on{background:rgba(233,199,95,.16);color:#F6E4A6;box-shadow:inset 0 0 0 1px rgba(233,199,95,.35)}')
    css = ('.hero{min-height:100vh;min-height:100svh;box-sizing:border-box;padding-top:clamp(96px,10.5vw,124px)!important;padding-bottom:calc(25vh + 30px)!important}'
           '.hero h1{font-size:clamp(42px,6.4vw,88px)!important}.hero .chapeau{margin-top:18px}') + css
    page = page.replace('</head>', '<style>' + css + css_choix + '</style>\n</head>', 1)
    page = page.replace('</body>', choix + ('<script>' + js + '</script>' if js else '') + '\n</body>', 1)
    (SORT / str(k)).mkdir(exist_ok=True); (SORT / str(k) / 'index.html').write_text(page, encoding='utf-8')
cartes = ''.join('<a class="c" href="%d/"><b>%d · %s</b><span>%s</span></a>' % (k, k, v[0], v[1]) for k, v in P.items())
(SORT / 'index.html').write_text('''<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Le haut de l'accueil : quatre propositions</title><style>body{margin:0;background:#000;color:#fff;font-family:-apple-system,BlinkMacSystemFont,Inter,sans-serif;padding:60px 20px}
h1{font-size:40px;letter-spacing:-.03em;margin:0 0 8px;text-align:center}p{color:rgba(235,235,245,.6);text-align:center;margin:0 0 40px}
.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;max-width:1100px;margin:0 auto}
.c{display:block;padding:24px;border-radius:22px;background:#1C1C1E;color:#fff;text-decoration:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}.c b{display:block;font-size:20px;margin-bottom:8px;color:#F6E4A6}.c span{color:rgba(235,235,245,.7);line-height:1.45}</style></head>
<body><h1>Le haut de l'accueil</h1><p>Quatre propositions à la place du dédale. Ouvre chacune : la barre en bas passe de l'une à l'autre.</p><div class="g">''' + cartes + '</div></body></html>', encoding='utf-8')
print('ok', [str(p) for p in sorted(SORT.iterdir())])
