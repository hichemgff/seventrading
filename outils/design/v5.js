
/* ═══ MINOTOR V2 — LE GRAND NIVEAU ═══
   Huit pieces, toutes branchees sur les vraies donnees. Chacune s'efface
   dans l'ancien design, et ce qui bouge s'arrete en « Animations reduites ». */
(function(){
  var R=document.documentElement;
  function v2(){return R.classList.contains('v2')}
  function actif(){return v2()&&!R.classList.contains('v2-calme')}
  function D(){try{return ensureAccountingShape(getUserData()||{accounts:{}})}catch(e){return {accounts:{},accounting:{payouts:[],expenses:[]}}}}
  function argent(v){var s=Math.abs(Math.round(v)).toString().replace(/\B(?=(\d{3})+(?!\d))/g,',');return (v<0?'−$':'$')+s}
  function signe(v){return (v>0?'+':v<0?'−':'')+'$'+Math.abs(Math.round(v)).toString().replace(/\B(?=(\d{3})+(?!\d))/g,',')}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function aujourd(){try{return todayISO()}catch(e){return new Date().toISOString().slice(0,10)}}
  // Un compte démo (outils/demo/) s'entraîne à part : la bande, l'aurore et le bilan d'une journée lisent le réel, sauf la
  // journée d'un compte démo, qui se lit avec les autres comptes démo (demo = true).
  function estDemoV5(a){return typeof estDemo==='function'&&estDemo(a)}
  // Le P&L des seances d'un jour, tous comptes (réels, ou démo) confondus.
  function plDuJour(d,iso,demo){
    var t=0,n=0;
    Object.keys(d.accounts||{}).forEach(function(k){var a=d.accounts[k];if(estDemoV5(a)!==!!demo)return;['challenge','funded'].forEach(function(ph){
      var pd=a&&a[ph];if(!pd||!Array.isArray(pd.days))return;
      pd.days.forEach(function(j){if(String(j.date||'').slice(0,10)===iso){t+=parseFloat(j.pl)||0;n++}});
    })});
    return {pl:t,n:n};
  }

  /* ══ 11. L'ile dynamique : une pastille qui s'etire pour dire les choses ══ */
  var ile=document.createElement('div');ile.className='v2-ile';ile.innerHTML='<div class="v2-ile-in"><i></i><b></b><span></span></div>';
  document.body.appendChild(ile);
  var tIle=0;
  function ileDire(ic,genre,titre,sous,duree){
    if(!v2())return;
    var inn=ile.firstChild,i=inn.querySelector('i');
    i.className=genre||'';i.textContent=genre==='tourne'?'':ic;
    inn.querySelector('b').textContent=titre;inn.querySelector('span').textContent=sous||'';
    ile.classList.add('on');
    requestAnimationFrame(function(){ile.style.width=Math.ceil(inn.scrollWidth+2)+'px'});
    clearTimeout(tIle);
    if(duree!==0)tIle=setTimeout(ileFermer,duree||2600);
  }
  function ileFermer(){ile.style.width='36px';ile.classList.remove('on')}
  window.jdIle=ileDire;
  // L'enregistrement passe par l'ile.
  var interagi=false;['pointerdown','keydown'].forEach(function(ev){window.addEventListener(ev,function(){interagi=true},{capture:true,passive:true})});
  (function(){
    var o=window.saveUserData;if(typeof o!=='function'||o._v5)return;
    var w=function(){
      if(window.jdSauverMuet)return o.apply(this,arguments);
      var r;
      if(interagi)ileDire('','tourne','Enregistrement…','',0);
      try{r=o.apply(this,arguments)}catch(e){if(interagi)ileDire('!','ko','Échec de l\'enregistrement','',4200);throw e}
      Promise.resolve(r).then(function(){if(interagi)ileDire('✓','ok','Enregistré','',1500)},function(){if(interagi)ileDire('!','ko','Échec de l\'enregistrement','',4200)});
      return r;
    };
    w._v5=true;w._v2=true;window.saveUserData=w;
    // L'écriture elle-même a échoué (Firestore l'a refusée), après le « Enregistré » de l'appel : l'île le dit.
    document.addEventListener('jd-ecriture-echec',function(){if(interagi)ileDire('!','ko','Échec de l\'enregistrement','Tes dernières modifications ne sont pas enregistrées',6000)});
  })();
  function nomDe(n){var a=(D().accounts||{})[n];return (a&&a.displayName)||(a&&typeof nomBase==='function'?nomBase(a):n)}
  function guette(nom,test,dire){
    var f=window[nom];if(typeof f!=='function')return;
    window[nom]=function(n){
      var avant=test(n),r=f.apply(this,arguments);
      Promise.resolve(r).then(function(){if(test(n)&&!avant)setTimeout(function(){dire(n)},1650)});
      return r;
    };
  }
  function acc(n){return (D().accounts||{})[n]||{}}
  guette('basculerPayout',function(n){return !!acc(n).payoutSorti},function(n){ileDire('$','','Payout sorti',nomDe(n),3000)});
  // (un compte démo se valide en démo : aucun compte financé n'est créé)
  guette('markChallengePassed',function(n){return acc(n).state==='passed'},function(n){var dm=estDemoV5(acc(n));ileDire('✓','ok',dm?'Validé en démo':'Challenge validé',nomDe(n)+(dm?'':' · compte financé créé'),3200)});
  guette('markAccountBlown',function(n){return acc(n).state==='blown'},function(n){ileDire('✗','ko','Compte cramé',nomDe(n),2800)});
  (function(){var f=window.openRiskDay;if(typeof f!=='function')return;
    window.openRiskDay=function(k){var r=f.apply(this,arguments);
      try{ileDire('◈','','Journée ouverte',new Date(k+'T00:00:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}),2200)}catch(e){}
      return r}})();

  /* ══ 5. L'aurore qui suit la journee ══ */
  var aur=document.createElement('div');aur.className='v2-aurore';aur.innerHTML='<i></i><i></i><i></i>';
  document.body.insertBefore(aur,document.body.firstChild);
  function humeur(){
    var d=D(),iso=aujourd(),j=plDuJour(d,iso),crame=false;
    Object.keys(d.accounts||{}).forEach(function(k){var a=d.accounts[k]||{};if(!estDemoV5(a)&&String(a.blownAt||'').slice(0,10)===iso)crame=true});
    var c=crame||j.pl<0?'rouge':(j.pl>0?'vert':'');
    if(aur.dataset.h!==c){aur.dataset.h=c;aur.className='v2-aurore'+(c?' '+c:'')}
  }

  /* ══ 6. Le bandeau des marches ══ */
  var tick=document.createElement('div');tick.className='v2-tick';tick.innerHTML='<div class="v2-tick-f"><div class="v2-tick-r" data-casse="non"></div></div>';
  var barre=document.querySelector('.hud-bar');
  if(barre&&barre.parentNode)barre.parentNode.insertBefore(tick,barre.nextSibling);
  var tickSig='',tickVal={};
  function bandeau(){
    var d=D(),items=[],net=0,mv=[];
    (d.accounting.payouts||[]).forEach(function(r){var v=Number(r.amount)||0;net+=v;mv.push([String(r.date||''),v])});
    (d.accounting.expenses||[]).forEach(function(r){var v=Number(r.price)||0;net-=v;mv.push([String(r.date||''),-v])});
    // La petite courbe du net réel : son cumul, payout après dépense, dans l'ordre des dates.
    mv.sort(function(x,y){return x[0]<y[0]?-1:x[0]>y[0]?1:0});
    var ncum=[0];mv.forEach(function(m){ncum.push(ncum[ncum.length-1]+m[1])});
    Object.keys(d.accounts||{}).forEach(function(k){
      var a=d.accounts[k];if(!a||a.state!=='active'||estDemoV5(a))return;   // jamais un compte démo : la bande dit le réel
      var ph=a.phase||'challenge',pd=a[ph]||{},t=0;
      // Les séances dans l'ordre, pour la petite courbe de la pastille.
      var js=(pd.days||[]).filter(function(j){return j&&(String(j.date||'').trim()||parseFloat(j.pl))}).slice()
        .sort(function(x,y){return String(x.date||'')<String(y.date||'')?-1:1});
      var cum=[0];js.forEach(function(j){t+=parseFloat(j.pl)||0;cum.push(t)});
      var pc=a.size?t/a.size*100:0;
      items.push({k:k,n:(typeof nomCompte==='function'?nomCompte(a):(a.displayName||k)),ph:ph,live:!!a.live,t:t,pc:pc,f:a.propFirm||'',cum:cum.slice(-15)});
    });
    // Le mode Swing (outils/swing/sw-barre.js) : les comptes du swing seulement, et tes positions après le net réel ; null en Scalping.
    var swx=typeof window.jdTickSwing==='function'?window.jdTickSwing(items,d):null;
    if(swx)items=swx.items;
    R.classList.toggle('v2-a-tick',items.length>0||!!(swx&&swx.html));
    if(!items.length&&!(swx&&swx.html))return;
    items.sort(function(a,b){return b.pc-a.pc});
    var sig=net+'|'+items.map(function(x){return x.k+':'+Math.round(x.t)}).join(',')+(swx?'|'+swx.sig:'');
    if(sig===tickSig)return;
    var flash={};
    items.forEach(function(x){if(tickVal[x.k]!=null&&Math.round(tickVal[x.k])!==Math.round(x.t))flash[x.k]=x.t>tickVal[x.k]?'flash-up':'flash-down';tickVal[x.k]=x.t});
    tickSig=sig;
    // Une petite courbe : le cumul des dernières séances (vert au-dessus de zéro, rouge en dessous).
    var courbe=function(c,cl){
      if(c.length<2)return '';
      var mn=Math.min.apply(null,c),mx=Math.max.apply(null,c),e=mx-mn||1,W=38,Hh=14;
      var pts=c.map(function(v,i){return (i/(c.length-1)*W).toFixed(1)+','+(Hh-1-(v-mn)/e*(Hh-2)).toFixed(1)}).join(' ');
      return '<svg class="v2-tk-sp '+cl+'" viewBox="0 0 '+W+' '+Hh+'" aria-hidden="true"><polyline points="'+pts+'"/></svg>';
    };
    // Le net réel : une cote du ruban comme les comptes, le taureau de Minotor pour logo, cerclé de vert ou de rouge selon le signe ; un clic ouvre la comptabilité.
    var ncl=net>0?'up':net<0?'down':'', tri=function(v){return v>0?'▲':v<0?'▼':'•'};
    var hn='<span class="v2-tk net '+ncl+'" data-vue="compta-global" role="button" tabindex="-1"><i class="v2-tk-seau" aria-hidden="true"><svg viewBox="0 0 120 120"><use href="#jd-seal"/></svg></i>'
      +'<b>Net réel</b>'+courbe(ncum.slice(-15),ncl)
      +'<span class="v2-tk-v '+ncl+'"><i aria-hidden="true">'+tri(net)+'</i>'+argent(Math.abs(net))+'</span></span>';
    var h=items.map(function(x){
      var cl=x.t>0?'up':x.t<0?'down':'', ph=x.ph==='funded'?(x.live?'li':'fi'):'ch';
      return '<span class="v2-tk ph-'+ph+' '+(flash[x.k]||'')+'" data-k="'+esc(x.k)+'" data-ph="'+x.ph+'" role="button" tabindex="-1">'
        +'<i class="v2-tk-ph '+ph+'" aria-hidden="true"></i>'+(window.jdFirme?window.jdFirme(x.f):'')+'<b>'+esc(x.n)+'</b>'+courbe(x.cum,cl)
        +'<span class="v2-tk-v '+cl+'"><i aria-hidden="true">'+tri(x.t)+'</i>'+signe(x.t).replace(/^[+−-]/,'')+'</span>'
        +'<span class="v2-tk-p '+cl+'">'+(x.pc>=0?'+':'−')+Math.abs(x.pc).toFixed(2)+' %</span></span>';
    }).join('');
    tickH=hn+(swx?swx.html:'')+h;
    requestAnimationFrame(tickRegler);
  }
  window.jdTickMaj=function(){try{bandeau()}catch(e){}};
  /* Peu de comptes (la bande tient dans l'écran) : elle entre par le bord droit, traverse et
     revient par la droite (« entre »). Sinon : deux copies à la suite, en boucle sans couture.
     La vitesse ne dépend pas du nombre de comptes : 45 px par seconde. */
  var tickH='';
  function tickRegler(){
    var r=tick.querySelector('.v2-tick-r'),f=tick.querySelector('.v2-tick-f');if(!tickH||!r)return;
    r.innerHTML=tickH;
    var setW=r.scrollWidth,tw=f.clientWidth;
    if(tw&&setW+40<tw){
      r.classList.add('entre');r.style.setProperty('--tw',tw+'px');
      r.style.setProperty('--dur',Math.max(12,(tw+setW)/45)+'s');
    }else{
      r.classList.remove('entre');r.innerHTML=tickH+tickH;
      r.style.setProperty('--dur',Math.max(20,setW/45)+'s');
    }
  }
  var tickRsz=0;
  window.addEventListener('resize',function(){clearTimeout(tickRsz);tickRsz=setTimeout(tickRegler,200)});
  tick.addEventListener('click',function(e){
    var n=e.target.closest('.v2-tk[data-vue]');if(n){try{switchView(n.dataset.vue)}catch(_){}return}
    var t=e.target.closest('.v2-tk[data-k]');if(!t)return;
    try{applyPhase(t.dataset.ph);openAccountPage(t.dataset.k)}catch(_){}
  });

  /* ══ 3. Le taureau en relief, a l'ecran d'acces ══ */
  var logo=(document.querySelector('#jd-seal image')||{getAttribute:function(){return ''}}).getAttribute('href');
  function taureau(hote,couches){
    var t=document.createElement('div');t.className='v2-taureau';
    var b='<div class="v2-taureau-b">';
    for(var i=0;i<couches;i++){
      var z=(i-couches+1)*.6,f=i===couches-1?'':'filter:brightness('+(.28+.5*i/couches).toFixed(2)+') sepia(.6) saturate(1.6);';
      b+='<svg viewBox="0 0 120 120" style="transform:translateZ('+(z+8).toFixed(1)+'px);'+f+'"><use href="#jd-seal"/></svg>';
    }
    b+='<i></i></div>';t.innerHTML=b;
    if(logo)t.style.setProperty('--logo','url("'+logo+'")');
    hote.parentNode.insertBefore(t,hote);hote.parentNode.classList.add('v2-taureau-ok');
    return t;
  }
  var accesT=null,lb=document.querySelector('.login-seal');
  if(lb){
    accesT=taureau(lb,14);
    var ang=0,px=0,py=0,rafT=0;
    document.addEventListener('pointermove',function(e){px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5},{passive:true});
    (function tourne(t){
      var lo=document.getElementById('login-overlay');
      if(lo&&getComputedStyle(lo).display!=='none'&&v2()){
        var calme=!actif();
        var ry=(calme?0:Math.sin(t/2200)*22)+px*36,rx=-py*24;
        accesT.firstChild.style.setProperty('--try',ry.toFixed(2)+'deg');accesT.firstChild.style.setProperty('--trx',rx.toFixed(2)+'deg');
        // La derniere place connue : l'ecran d'acces disparait d'un coup.
        var rr=accesT.getBoundingClientRect();if(rr.width)accesT._r=rr;
      }
      rafT=requestAnimationFrame(tourne);
    })(0);
    // A la connexion, le taureau charge vers l'ecran.
    var lo=document.getElementById('login-overlay'),vu=lo&&getComputedStyle(lo).display!=='none';
    if(lo)new MutationObserver(function(){
      var mtn=getComputedStyle(lo).display!=='none';
      if(vu&&!mtn&&actif()){
        var r=accesT._r;
        if(r&&r.width){
          var c=document.createElement('div');c.className='v2-charge';
          c.style.cssText+='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';
          c.innerHTML='<svg viewBox="0 0 120 120"><use href="#jd-seal"/></svg>';
          document.body.appendChild(c);
          c.firstChild.style.animation='v2-charge .9s cubic-bezier(.55,0,.2,1) forwards';
          setTimeout(function(){c.remove()},1000);
        }
      }
      vu=mtn;
    }).observe(lo,{attributes:true,attributeFilter:['style','class']});
  }

  /* ══ 4. Le tresor : un lingot par payout ══ */
  var tr=null;
  function tresorPoser(){
    if(tr||!v2())return;
    var hm=document.getElementById('h-milestones');if(!hm)return;
    var titre=hm.previousElementSibling&&hm.previousElementSibling.classList.contains('section-title')?hm.previousElementSibling:hm;
    var t=document.createElement('div');t.className='section-title v2-tresor-t';t.textContent='Le trésor';
    var h=document.createElement('div');h.className='v2-tresor';
    h.innerHTML='<div class="v2-tresor-l"><b>Chaque payout est un lingot</b><span>—</span><em></em></div><div class="v2-tresor-h">Survole un lingot</div><div class="v2-bulle"><b></b><span></span></div>';
    titre.parentNode.insertBefore(t,titre);titre.parentNode.insertBefore(h,titre);
    tr={hote:h,pret:false,vis:false};
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){
      tr.vis=es[0].isIntersecting;
      if(tr.vis&&!tr.pret&&!tr.charge)tresorCharger();
      if(tr.vis&&tr.pret)tresorBoucle();
    },{rootMargin:'200px'}).observe(h);
  }
  function tresorCharger(){
    tr.charge=true;
    var p=window.THREE?Promise.resolve():(typeof m3Charger==='function'?m3Charger():Promise.reject('three'));
    p.then(function(){tresorConstruire();tr.pret=true;tresorBoucle()}).catch(function(e){
      console.warn('tresor:',e);tr.hote.insertAdjacentHTML('beforeend','<div class="v2-tresor-v">Le trésor n\'a pas pu se charger (réseau).</div>');
    });
  }
  function texteLingot(v,date,compte){
    var c=document.createElement('canvas');c.width=512;c.height=256;var g=c.getContext('2d');
    g.textAlign='center';g.textBaseline='middle';
    function grave(txt,y,taille,poids){
      g.font=poids+' '+taille+'px Geist, Inter, system-ui, sans-serif';
      g.fillStyle='rgba(255,246,213,.55)';g.fillText(txt,256+1.5,y+1.5);
      g.fillStyle='rgba(74,50,8,.92)';g.fillText(txt,256,y);
    }
    grave('MINOTOR · 999.9',46,30,'600');
    grave('$'+Math.round(v).toLocaleString('en-US'),126,92,'700');
    grave(date,206,30,'500');
    var t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;
  }
  function tresorConstruire(){
    var T=THREE,h=tr.hote,W=h.clientWidth||800,H=h.clientHeight||360;
    var r=new T.WebGLRenderer({antialias:true,alpha:true});
    r.setPixelRatio(Math.min(1.75,window.devicePixelRatio||1));r.setSize(W,H);
    r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.92;
    h.insertBefore(r.domElement,h.firstChild);
    var sc=new T.Scene(),cam=new T.PerspectiveCamera(30,W/H,.1,200);
    // Un studio : des panneaux de lumiere que l'or reflete.
    var pm=new T.PMREMGenerator(r),es=new T.Scene();es.background=new T.Color(0x030303);
    function pan(w,hh,x,y,z,c,i){var m=new T.Mesh(new T.PlaneGeometry(w,hh),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)}
    pan(10,2.2,0,8,5,0xffe2a8,1.25);pan(3,7,-8,2,1,0xffc870,.8);pan(3,7,8,3,-2,0xfff4dc,.55);pan(14,2,0,-4,-7,0x2a1c06,1);pan(6,1.2,-2,1,8,0xffd27a,.7);
    var env=pm.fromScene(es,.02).texture;sc.environment=env;
    sc.add(new T.HemisphereLight(0xffe7b0,0x0a0806,.25));
    var dl=new T.DirectionalLight(0xffdca0,.8);dl.position.set(4,9,6);sc.add(dl);
    // Le sol et son ombre douce.
    var oc=document.createElement('canvas');oc.width=oc.height=256;var og=oc.getContext('2d'),gr=og.createRadialGradient(128,128,10,128,128,128);
    gr.addColorStop(0,'rgba(0,0,0,.75)');gr.addColorStop(1,'rgba(0,0,0,0)');og.fillStyle=gr;og.fillRect(0,0,256,256);
    var ombre=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(oc),transparent:true,depthWrite:false}));
    ombre.rotation.x=-Math.PI/2;ombre.position.y=.002;sc.add(ombre);
    var geo=new T.CylinderGeometry(.62,.8,.42,4,1);geo.rotateY(Math.PI/4);geo.scale(1.45,1,.72);
    var mat=new T.MeshStandardMaterial({color:0xD19A1F,metalness:1,roughness:.3,envMapIntensity:1.05,flatShading:true});
    var geoT=new T.PlaneGeometry(1.2,.6);geoT.rotateX(-Math.PI/2);
    var groupe=new T.Group();sc.add(groupe);
    var bulle=h.querySelector('.v2-bulle'),lab=h.querySelector('.v2-tresor-l');
    var lingots=[],rc=new T.Raycaster(),souris=new T.Vector2(-9,-9),survol=null,mx=0,my=0,base=5,taille=1;
    function batir(){
      while(groupe.children.length)groupe.remove(groupe.children[0]);
      lingots=[];
      var d=D(),ps=(d.accounting.payouts||[]).filter(function(p){return Number(p.amount)>0}).slice().sort(function(a,b){return a.date<b.date?-1:1});
      var total=ps.reduce(function(s,p){return s+(Number(p.amount)||0)},0);
      lab.querySelector('span').textContent=argent(total);
      lab.querySelector('em').textContent=ps.length+' lingot'+(ps.length>1?'s':'')+' au trésor';
      var vide=h.querySelector('.v2-tresor-v');if(vide)vide.remove();
      if(!ps.length){h.insertAdjacentHTML('beforeend','<div class="v2-tresor-v">Ton premier payout posera le premier lingot.</div>')}
      var MAX=84,montres=ps.slice(-MAX);
      base=3;
      function cap(c){var s=0;for(var i=0;i<c;i++)s+=(c-i)*Math.max(1,Math.ceil((c-i)/2));return s}
      while(cap(base)<montres.length&&base<9)base++;
      var vus=0;try{vus=+localStorage.getItem('v2Lingots')||0}catch(e){}
      var k=0;
      for(var L=0;L<base&&k<montres.length;L++){
        var cols=base-L,rows=Math.max(1,Math.ceil(cols/2));
        for(var rw=0;rw<rows&&k<montres.length;rw++)for(var cl=0;cl<cols&&k<montres.length;cl++){
          var p=montres[k],m=new T.Mesh(geo,mat);
          var x=(cl-(cols-1)/2)*1.72+(L%2?.0:0),z=(rw-(rows-1)/2)*.92,y=.21+L*.43;
          m.position.set(x,y,z);m.rotation.y=(Math.random()-.5)*.05;
          var top=new T.Mesh(geoT,new T.MeshStandardMaterial({map:texteLingot(p.amount,new Date(p.date+'T00:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}),p.account),transparent:true,metalness:.9,roughness:.38,color:0xE0B04A}));
          top.position.y=.212;m.add(top);
          var neuf=k>=vus-(ps.length-montres.length)&&actif();
          m.userData={y:y,p:p,chute:neuf?(4.5+ (k-vus)*.35):0,v:0,lift:0};
          if(neuf)m.position.y=y+m.userData.chute;
          groupe.add(m);lingots.push(m);k++;
        }
      }
      try{localStorage.setItem('v2Lingots',String(ps.length))}catch(e){}
      taille=base;ombre.scale.set(base*2.4,1,base*1.6);
    }
    batir();
    tr.batir=batir;
    function place(){
      var w=h.clientWidth,hh=h.clientHeight;if(!w||!hh)return;
      r.setSize(w,hh);cam.aspect=w/hh;cam.updateProjectionMatrix();
    }
    if('ResizeObserver' in window)new ResizeObserver(place).observe(h);
    h.addEventListener('pointermove',function(e){var b=h.getBoundingClientRect();souris.x=(e.clientX-b.left)/b.width*2-1;souris.y=-(e.clientY-b.top)/b.height*2+1;mx=souris.x;my=souris.y});
    h.addEventListener('pointerleave',function(){souris.set(-9,-9);mx=my=0});
    var t0=performance.now(),dernier=t0;
    tr.frame=function(t){
      var dt=Math.min(.05,(t-dernier)/1000);dernier=t;
      var calme=!actif(),a=(calme?0:Math.sin((t-t0)/5200)*.28)+mx*.35;
      // Sur un ecran etroit, la camera recule et le tas descend sous le titre.
      var k=Math.max(1,1.7/(cam.aspect||2)),Rr=(5.4+taille*1.15)*k;
      cam.position.set(Math.sin(a)*Rr,(3.1+taille*.5)*k+my*.8,Math.cos(a)*Rr);
      cam.lookAt(0,.45+taille*.12+(k-1)*2.2,0);
      rc.setFromCamera(souris,cam);
      var hit=rc.intersectObjects(lingots,false)[0],cible=hit?hit.object:null;
      survol=cible;
      lingots.forEach(function(m){
        var u=m.userData;
        if(u.chute>0){u.v-=22*dt;u.chute+=u.v*dt;if(u.chute<=0){u.chute=0;u.v=Math.abs(u.v)>2.5?-u.v*.28:0;if(u.v)u.chute=.0001}}
        u.lift+=((m===survol?.38:0)-u.lift)*Math.min(1,dt*10);
        m.position.y=u.y+u.chute+u.lift;
      });
      if(survol){
        var u=survol.userData,v=survol.position.clone();v.y+=.4;v.project(cam);
        bulle.style.left=((v.x+1)/2*h.clientWidth)+'px';bulle.style.top=((1-v.y)/2*h.clientHeight)+'px';
        bulle.querySelector('b').textContent='$'+Math.round(u.p.amount).toLocaleString('en-US');
        var cpt=(D().accounts||{})[u.p.account];
        bulle.querySelector('span').textContent=new Date(u.p.date+'T00:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})+' · '+((cpt&&cpt.displayName)||u.p.account||u.p.propfirm||'—');
        bulle.classList.add('on');h.style.cursor='pointer';
      }else{bulle.classList.remove('on');h.style.cursor=''}
      r.render(sc,cam);
    };
  }
  var rafTr=0;
  function tresorBoucle(){
    if(rafTr||!tr||!tr.pret)return;
    (function b(t){
      rafTr=0;
      if(!tr.vis||document.hidden||!v2()||!tr.hote.offsetParent)return;
      tr.frame(t);rafTr=requestAnimationFrame(b);
    })(performance.now());
  }
  document.addEventListener('visibilitychange',function(){if(!document.hidden)tresorBoucle()});
  var sigTr='';
  function tresorMaj(){
    tresorPoser();
    if(!tr||!tr.pret)return;
    var d=D(),s=(d.accounting.payouts||[]).map(function(p){return p.id+':'+p.amount}).join(',');
    if(s!==sigTr){sigTr=s;tr.batir()}
    tresorBoucle();
  }

  /* ══ 8. Le moment de verite ══ */
  var ver=document.createElement('div');ver.className='v2-verite';document.body.appendChild(ver);
  var tVer=0;
  function veriteFermer(){ver.classList.remove('on');clearTimeout(tVer)}
  ver.addEventListener('click',veriteFermer);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ver.classList.contains('on')){veriteFermer();e.stopPropagation()}},true);
  function lundi(iso){var d=new Date(iso+'T00:00:00'),w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);return d}
  function iso(d){return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
  function verite(nom,idx,pl){
    if(!actif())return;
    var d=D(),a=(d.accounts||{})[nom]||{},ph=(typeof currentPhase!=='undefined'?currentPhase:a.phase)||'challenge',j=((a[ph]||{}).days||[])[idx]||{};
    var jour=String(j.date||'').slice(0,10)||aujourd(), dm=estDemoV5(a);
    var l=lundi(jour),semaine=[],tot=0;
    for(var i=0;i<5;i++){var dd=new Date(l);dd.setDate(l.getDate()+i);var k=iso(dd),v=plDuJour(d,k,dm);semaine.push({k:k,pl:v.pl,n:v.n});tot+=v.pl}
    var mxx=Math.max.apply(null,semaine.map(function(s){return Math.abs(s.pl)}).concat([1]));
    var rec=d.risk&&d.risk.days&&d.risk.days[jour],vd=rec&&rec.verdict;
    var verdict=vd==='ok'?['ok','✓ Journée respectée']:vd==='ko'?['ko','✗ Règle cassée']:vd==='partial'?['mi','◐ Partiellement respectée']
      :pl>0?['ok','Journée positive']:pl<0?['ko','Journée négative']:['mi','Journée neutre'];
    var JL=['Lun','Mar','Mer','Jeu','Ven'];
    ver.innerHTML='<div class="v2-verite-b">'
      +'<div class="v2-verite-q">'+esc(a.displayName||nom)+' · Jour '+(idx+1)+' · '+new Date(jour+'T00:00:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})+'</div>'
      +'<div class="v2-verite-v '+(pl>0?'up':pl<0?'down':'zero')+'">'+signe(pl)+'</div>'
      +'<div class="v2-verite-s">'+semaine.map(function(s,k){
          var hh=s.n?Math.max(6,Math.abs(s.pl)/mxx*100):4;
          return '<div class="'+(s.k===jour?'ici':'')+'"><i class="'+(s.n?(s.pl>=0?'up':'down'):'vide')+'" style="height:'+hh.toFixed(0)+'%;--k:'+k+'"></i><em>'+JL[k]+'</em></div>'}).join('')+'</div>'
      +'<div class="v2-verite-t">Semaine : <b>'+signe(tot)+'</b> '+(dm?'tous comptes démo confondus':'tous comptes confondus')+'</div>'
      +'<div class="v2-verite-d '+verdict[0]+'">'+verdict[1]+'</div>'
      +'<div class="v2-verite-f">Touche pour continuer</div></div>';
    ver.classList.remove('on');void ver.offsetWidth;ver.classList.add('on');
    clearTimeout(tVer);tVer=setTimeout(veriteFermer,5200);
  }
  (function(){
    var f=window.updateDay;if(typeof f!=='function')return;
    window.updateDay=function(idx,champ,val){
      var avant=null,nom=typeof currentAccount!=='undefined'?currentAccount:null;
      try{var a=D().accounts[nom];avant=parseFloat((a[currentPhase].days[idx]||{}).pl)||0}catch(e){}
      var r=f.apply(this,arguments);
      if(champ==='pl'&&nom&&String(val).trim()!==''){
        var v=parseFloat(val)||0;
        if(v!==avant)setTimeout(function(){verite(nom,idx,v)},60);
      }
      return r;
    };
  })();

  /* ══ 9. Le calendrier en relief ══ */
  var reliefOn=false;try{reliefOn=localStorage.getItem('v2Relief')==='1'}catch(e){}
  var vc=document.getElementById('view-calendar'),bR=null;
  if(vc){
    var pn=vc.querySelector('.per-now');
    if(pn){bR=document.createElement('button');bR.type='button';bR.className='per-now v2-relief-b';bR.textContent='Relief 3D';pn.parentNode.insertBefore(bR,pn.nextSibling);
      bR.onclick=function(){reliefOn=!reliefOn;try{localStorage.setItem('v2Relief',reliefOn?'1':'0')}catch(e){}relief()}}
  }
  function relief(){
    if(!vc)return;
    var on=reliefOn&&v2();
    vc.classList.toggle('v2-relief',on);if(bR)bR.classList.toggle('on',on);
    var g=document.getElementById('cal-grid');if(!g)return;
    g.querySelectorAll('.v2-tour').forEach(function(t){t.remove()});
    if(!on)return;
    var d=D(),jours=[],mx=1;
    // Seules les journees du mois affiche montent : les cases voisines restent a plat.
    g.querySelectorAll('.cal-d:not(.out)').forEach(function(c){
      var m=(c.getAttribute('onclick')||'').match(/'(\d{4}-\d{2}-\d{2})'/);if(!m)return;
      var v=plDuJour(d,m[1]);if(!v.n)return;jours.push({c:c,pl:v.pl});mx=Math.max(mx,Math.abs(v.pl));
    });
    jours.forEach(function(j,k){
      var p=Math.abs(j.pl)/mx,t=document.createElement('div');
      t.className='v2-tour '+(j.pl>=0?'up':'down');
      t.style.setProperty('--h',Math.round(10+p*90)+'px');t.style.setProperty('--p',p.toFixed(2));t.style.setProperty('--k',k);
      t.innerHTML='<i class="o"></i><i class="c"></i><i class="f"></i><i class="h"></i>';
      t.title=signe(j.pl);
      j.c.appendChild(t);
    });
  }
  (function(){var f=window.calAjuste;if(typeof f!=='function')return;
    window.calAjuste=function(g){var r=f.apply(this,arguments);if(g&&g.id==='cal-grid')relief();return r}})();

  /* ══ 10. Les titres a la plume d'or ══ */
  var ioT=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting)return;ioT.unobserve(e.target);
    if(!actif())return;
    e.target.classList.remove('v2-plume');void e.target.offsetWidth;e.target.classList.add('v2-plume');
    setTimeout(function(){e.target.classList.remove('v2-plume')},1300);
  })},{rootMargin:'0px 0px -10% 0px'}):null;
  function plumes(){
    if(!ioT||!actif())return;
    var v=document.querySelector('.view.active');if(!v)return;
    v.querySelectorAll('.section-title').forEach(function(t){ioT.unobserve(t);ioT.observe(t)});
  }

  /* ══ Le branchement : a chaque rendu et a chaque vue ══ */
  function tout(){try{bandeau()}catch(e){}try{humeur()}catch(e){}try{tresorMaj()}catch(e){console.warn(e)}}
  ['renderAccounts','renderHome'].forEach(function(n){
    var f=window[n];if(typeof f!=='function')return;
    window[n]=function(){var r=f.apply(this,arguments);try{tout()}catch(e){}return r};
  });
  var sw=window.switchView;
  window.switchView=function(){var r=sw.apply(this,arguments);try{tout();plumes()}catch(e){}return r};
  // Les donnees changent aussi ailleurs (rituel, import, autre onglet) : un tour lent suffit.
  setInterval(function(){if(!document.hidden&&v2()){try{bandeau();humeur()}catch(e){}}},4000);
  var maj=window.jdV2Maj;
  if(typeof maj==='function')window.jdV2Maj=function(){maj.apply(this,arguments);try{tout();relief()}catch(e){}};
  setTimeout(tout,400);
})();
