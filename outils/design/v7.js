
/* ═══ MINOTOR V2 — LA LECTURE ═══
   La liste des comptes, la pastille de chaque prop firm, l'anneau de
   progression des cartes et la ligne de survol des petites courbes.
   Tout vit dans le nouveau design ; l'ancien retrouve sa page intacte. */
(function(){
  var R=document.documentElement;
  function v2(){return R.classList.contains('v2')}
  function D(){try{return getUserData()||{accounts:{}}}catch(e){return {accounts:{}}}}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function argent(v){return (v<0?'−$':'$')+Math.abs(Math.round(v)).toString().replace(/\B(?=(\d{3})+(?!\d))/g,',')}
  function signe(v){return (v>0?'+':v<0?'−':'')+'$'+Math.abs(Math.round(v)).toString().replace(/\B(?=(\d{3})+(?!\d))/g,',')}
  function auj(){try{return todayISO()}catch(e){return new Date().toISOString().slice(0,10)}}
  var LS={get:function(k,d){try{var v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

  /* ── Ou en est un compte : le meme calcul que sa carte ── */
  var APEX={25000:{buffer:1100,payout:2100},50000:{buffer:1600,payout:2600},100000:{buffer:2100,payout:3100},150000:{buffer:5100,payout:6100}};
  function faite(j){return (j.status||(j.validated?'validated':''))!==''||(parseFloat(j.pl)||0)!==0}
  function suivi(acc,ph){
    var pd=acc[ph]||{}, jours=pd.days||[], size=Number(acc.size)||0;
    var total=jours.reduce(function(s,j){return s+(parseFloat(j.pl)||0)},0);
    var apex=/apex/i.test(acc.propFirm||'')&&ph==='funded'&&(APEX[size]||(typeof acc.apexBuffer==='number'&&acc.apexBuffer>0));
    var cible=apex?((typeof acc.apexPayout==='number'&&acc.apexPayout>0)?acc.apexPayout:(APEX[size]||{payout:2100}).payout)
      :(typeof objectifGlobal==='function'?objectifGlobal(pd,ph):0);
    var pct=cible>0?Math.max(0,Math.min(100,total/cible*100)):0;
    // Un financé suit son cycle : buffer, puis payout n°N (fundedCycle).
    if(ph==='funded'&&typeof fundedCycle==='function'){var C=fundedCycle(acc,pd,total);cible=C.cible-size;pct=apex?C.pctTout:C.pct}
    var dernier='';jours.forEach(function(j){if(faite(j)&&j.date&&j.date>dernier)dernier=j.date});
    var a=auj();
    return {total:total,cible:cible,pct:pct,size:size,solde:size+total-(typeof payoutsTotal==='function'?payoutsTotal(pd):0),
      dernier:dernier,saisiAuj:jours.some(function(j){return String(j.date||'').slice(0,10)===a&&faite(j)}),apex:!!apex};
  }

  /* ══ 4. La pastille de chaque prop firm ══ */
  var FIRMES=[[/apex/i,'#F97316'],[/take ?profit|^tpt/i,'#1D7443'],[/my ?funded|^mff/i,'#3B82F6'],[/top ?step/i,'#A855F7'],
    [/tradeify/i,'#06B6D4'],[/lucid/i,'#1D7443'],[/alpha/i,'#EC4899'],[/bulenox/i,'#EAB308'],[/funded ?next/i,'#8B5CF6'],[/earn ?2 ?trade|^e2t/i,'#EF4444'],[/trade ?day/i,'#84CC16']];
  var PAL=['#60A5FA','#1D7443','#C084FC','#FB923C','#22D3EE','#F472B6','#FACC15','#1D7443','#A78BFA','#F87171'];
  function couleur(f){
    for(var i=0;i<FIRMES.length;i++)if(FIRMES[i][0].test(f))return FIRMES[i][1];
    var h=0;for(i=0;i<f.length;i++)h=(h*31+f.charCodeAt(i))>>>0;
    return PAL[h%PAL.length];
  }
  function sigle(f){
    var m=String(f||'').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[^A-Za-zÀ-ÿ0-9 ]/g,' ').trim().split(/\s+/).filter(Boolean);
    if(!m.length)return '?';
    return (m.length>1?m[0][0]+m[1][0]:m[0].slice(0,2)).toUpperCase();
  }
  function pastille(f){
    f=String(f||'').trim();
    if(!f||f==='—')return '<i class="v7-firme vide" data-tip="Prop firm à renseigner">?</i>';
    // Le logo du comparateur quand la firme y figure, sinon le sigle coloré.
    var L=typeof jdFirmeLogo==='function'?jdFirmeLogo(f):'';
    if(L)return '<i class="v7-firme logo" style="--fc:'+couleur(f)+'" data-tip="'+esc(f)+'"><img src="'+esc(L)+'" alt=""></i>';
    return '<i class="v7-firme" style="--fc:'+couleur(f)+'" data-tip="'+esc(f)+'">'+esc(sigle(f))+'</i>';
  }
  window.jdFirme=pastille;
  window.jdFirmeCouleur=function(f){return couleur(String(f||''))};
  window.jdFirmeSigle=sigle;

  /* ══ 5. L'anneau des cartes, et leurs pastilles ══ */
  function anneau(p,etat){
    var r=19,c=2*Math.PI*r,ok=p>=100;
    var col=etat==='blown'?'#6b6b6b':ok||etat==='passed'?'#30D158':'url(#v7-or)';
    return '<svg class="v7-ring" viewBox="0 0 48 48" aria-hidden="true">'
      +'<defs><linearGradient id="v7-or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8A6614"/><stop offset="1" stop-color="#F6E3A1"/></linearGradient></defs>'
      +'<circle cx="24" cy="24" r="'+r+'" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="4"/>'
      +'<circle cx="24" cy="24" r="'+r+'" fill="none" stroke="'+col+'" stroke-width="4" stroke-linecap="round" transform="rotate(-90 24 24)" '
        +'stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+(c*(1-Math.min(100,p)/100)).toFixed(1)+'"/>'
      +'<text x="24" y="'+(ok?'28':'27.5')+'" text-anchor="middle">'+(ok?'✓':Math.round(p)+'%')+'</text></svg>';
  }
  function cartes(){
    if(!v2())return;
    var d=D();
    // Les cartes du module des comptes (outils/comptes/) ont déjà leur logo et leur cadran.
    document.querySelectorAll('.account-card[data-name]:not(.cpt-c)').forEach(function(c){
      var a=(d.accounts||{})[c.dataset.name];if(!a)return;
      var sub=c.querySelector('.acc-header > div > div:nth-child(2)');
      if(sub&&!sub.querySelector('.v7-firme'))sub.insertAdjacentHTML('afterbegin',pastille(a.propFirm));
      var fill=c.querySelector('.acc-target-fill');
      var p=fill?parseFloat(fill.style.width)||0:0;
      var etat=a.state==='blown'?'blown':a.state==='passed'?'passed':'';
      var k=p.toFixed(1)+etat;
      if(c.dataset.v7r!==k){
        var o=c.querySelector(':scope > .v7-ring-h');if(o)o.remove();
        c.insertAdjacentHTML('beforeend','<div class="v7-ring-h" data-tip="'+Math.round(p)+' % de l\'objectif">'+anneau(p,etat)+'</div>');
        c.dataset.v7r=k;c.classList.add('v7-a-ring');
      }
    });
  }

  /* ══ 2. La liste des comptes ══ */
  var vue=LS.get('v7Vue','cartes'), tri={col:LS.get('v7TriC',''),dir:+LS.get('v7TriD','1')||1};
  window.v7Vue=function(v){if(typeof cptPrend==='function'&&cptPrend())return cptVue(v);vue=v==='liste'?'liste':'cartes';LS.set('v7Vue',vue);liste()};
  window.v7Tri=function(col){if(tri.col===col)tri.dir=-tri.dir;else{tri.col=col;tri.dir=col==='nom'||col==='firme'?1:-1}LS.set('v7TriC',tri.col);LS.set('v7TriD',tri.dir);liste()};
  function liste(){
    var vd=document.getElementById('view-dashboard'), bar=document.getElementById('acc-bar'), grid=document.getElementById('accounts-grid');
    if(!vd||!bar||!grid)return;
    // Le module des comptes (outils/comptes/) a sa propre liste et sa propre barre.
    if(typeof cptPrend==='function'&&cptPrend()){vd.classList.remove('v7-liste-on');var h0=document.getElementById('v7-liste');if(h0)h0.innerHTML='';var s0=bar.querySelector('.v7-vue');if(s0)s0.remove();return}
    var on=v2()&&vue==='liste';
    vd.classList.toggle('v7-liste-on',on);
    var seg=bar.querySelector('.v7-vue');
    if(v2()){
      if(!seg){bar.insertAdjacentHTML('beforeend','<div class="acc-seg v7-vue"><span>Vue</span>'
        +'<button type="button" class="acc-seg-b" data-v="cartes" onclick="v7Vue(\'cartes\')">▦ Cartes</button>'
        +'<button type="button" class="acc-seg-b" data-v="liste" onclick="v7Vue(\'liste\')">☰ Liste</button></div>');seg=bar.querySelector('.v7-vue')}
      seg.querySelectorAll('button').forEach(function(b){var x=b.dataset.v===vue;b.classList.toggle('on',x);b.setAttribute('aria-pressed',x)});
    }else if(seg)seg.remove();
    var host=document.getElementById('v7-liste');
    if(!on){if(host)host.innerHTML='';return}
    if(!host){host=document.createElement('div');host.id='v7-liste';grid.parentNode.insertBefore(host,grid.nextSibling)}
    var d=D(), ph=typeof currentPhase==='string'?currentPhase:'challenge';
    var noms=[];grid.querySelectorAll('.account-card[data-name]').forEach(function(c){if(noms.indexOf(c.dataset.name)<0)noms.push(c.dataset.name)});
    var L=noms.map(function(n){
      var a=d.accounts[n]||{},s=suivi(a,a.phase||ph);
      var st=a.state==='blown'?['blown','Cramé']:a.state==='passed'?['passed','Validé']:a.payoutSorti?['payout','Payout']:['active','En cours'];
      return {n:n,a:a,s:s,st:st,nom:(typeof nomCompte==='function'?nomCompte(a):(a.displayName||n)),firme:a.propFirm||'—'};
    });
    var cle={nom:function(x){return x.nom.toLowerCase()},firme:function(x){return x.firme.toLowerCase()},taille:function(x){return x.s.size},
      statut:function(x){return x.st[1]},solde:function(x){return x.s.solde},pl:function(x){return x.s.total},
      prog:function(x){return x.s.pct},der:function(x){return x.s.dernier||''}};
    if(tri.col&&cle[tri.col])L.sort(function(a,b){var u=cle[tri.col](a),v=cle[tri.col](b);return (u<v?-1:u>v?1:0)*tri.dir});
    var th=function(c,t,cls){return '<th class="'+(cls||'')+(tri.col===c?' on':'')+'"><button type="button" onclick="v7Tri(\''+c+'\')">'+t
      +'<i>'+(tri.col===c?(tri.dir>0?'▲':'▼'):'')+'</i></button></th>'};
    var fmtD=function(iso){if(!iso)return '—';var t=new Date(iso+'T00:00:00');return t.toLocaleDateString('fr-FR',{day:'numeric',month:'short'})};
    host.innerHTML=L.length?'<div class="v7-tbl-w"><table class="v7-tbl"><thead><tr>'
        +th('nom','Compte')+th('firme','Prop firm')+th('taille','Taille','r')+th('statut','Statut')+th('solde','Solde','r')+th('pl','P&L','r')
        +th('prog','Progression')+th('der','Dernière séance','r')+'<th></th></tr></thead><tbody>'
      +L.map(function(x){
        var p=x.s.pct, ok=p>=100;
        return '<tr tabindex="0" data-n="'+esc(x.n)+'" onclick="openAccountPage(this.dataset.n)" onkeydown="if(event.key===\'Enter\')openAccountPage(this.dataset.n)">'
          +'<td class="nm"><b>'+esc(x.nom)+'</b></td>'
          +'<td class="fm"><div class="v7-in">'+pastille(x.firme)+'<span>'+esc(x.firme)+'</span></div></td>'
          +'<td class="r mono">$'+Math.round(x.s.size/1000)+'K</td>'
          +'<td><span class="v7-st '+x.st[0]+'">'+x.st[1]+'</span></td>'
          +'<td class="r mono">'+argent(x.s.solde)+'</td>'
          +'<td class="r mono '+(x.s.total>0?'up':x.s.total<0?'down':'')+'">'+signe(x.s.total)+'</td>'
          +'<td class="pg"><div class="v7-in"><div class="v7-bar"><i style="width:'+p.toFixed(1)+'%" class="'+(ok?'ok':'')+'"></i></div><span class="mono">'+(ok?'✓':Math.round(p)+' %')+'</span></div></td>'
          +'<td class="r mono">'+fmtD(x.s.dernier)+'</td>'
          +'<td class="go">›</td></tr>';
      }).join('')+'</tbody></table></div>'
      :'';
  }

  (function(){var f=window.ficheHero;if(typeof f!=='function')return;
    window.ficheHero=function(pd){var r=f.apply(this,arguments);try{var a=(D().accounts||{})[currentAccount]||{};
      var ch=document.querySelector('#modal-hero .fc-h-chips .fc-chip:nth-child(3)');
      if(v2()&&ch&&!ch.querySelector('.v7-firme'))ch.insertAdjacentHTML('afterbegin',pastille(a.propFirm))}catch(e){}return r}})();

  /* ══ 6. La ligne de survol des petites courbes de carte ══ */
  var bulle=null;
  document.addEventListener('pointermove',function(e){
    if(!v2())return;
    var svg=e.target&&e.target.closest?e.target.closest('.acc-chart-svg[data-pts]'):null;
    if(!svg){if(bulle&&bulle.parentNode){bulle.remove();var vx=document.querySelectorAll('.v7-x');vx.forEach(function(x){x.remove()})}return}
    var P=svg.dataset.pts.split(';').filter(Boolean).map(function(s){var q=s.split(':');return {x:+q[0],y:+q[1],v:+q[2],j:+q[3]}});
    if(!P.length)return;
    var r=svg.getBoundingClientRect(),W=+svg.dataset.w||290,H=+svg.dataset.h||188;
    var vx2=(e.clientX-r.left)/r.width*W, best=P[0];
    P.forEach(function(p){if(Math.abs(p.x-vx2)<Math.abs(best.x-vx2))best=p});
    var NS='http://www.w3.org/2000/svg',g=svg.querySelector('.v7-x');
    if(!g){g=document.createElementNS(NS,'g');g.setAttribute('class','v7-x');g.innerHTML='<line y1="0" y2="'+H+'"/><circle r="3.5"/>';svg.appendChild(g)}
    g.querySelector('line').setAttribute('x1',best.x);g.querySelector('line').setAttribute('x2',best.x);
    var ci=g.querySelector('circle');ci.setAttribute('cx',best.x);ci.setAttribute('cy',best.y);
    var box=svg.parentNode;
    if(!bulle)bulle=document.createElement('div'),bulle.className='v7-bulle';
    if(bulle.parentNode!==box)box.appendChild(bulle);
    bulle.innerHTML='<b>Séance '+best.j+'</b><span class="'+(best.v>=0?'up':'down')+'">'+signe(best.v)+'</span>';
    var px=best.x/W*r.width, br=box.getBoundingClientRect();
    bulle.style.left=Math.max(4,Math.min(br.width-bulle.offsetWidth-4,(r.left-br.left)+px-bulle.offsetWidth/2))+'px';
    bulle.style.top=Math.max(0,(r.top-br.top)+best.y/H*r.height-38)+'px';
  },{passive:true});

  /* ── Les pastilles ailleurs : les comptes en cours de l'accueil ── */
  function accueilFirmes(){
    if(!v2())return;
    var d=D();
    document.querySelectorAll('#h-accs .hacc').forEach(function(h){
      var f=h.querySelector('.hacc-firm');if(!f||f.querySelector('.v7-firme'))return;
      var m=(h.getAttribute('onclick')||'').match(/openAccountPage\('([^']+)'\)/);
      var a=m&&(d.accounts||{})[m[1]];
      f.insertAdjacentHTML('afterbegin',pastille(a?a.propFirm:''));
    });
  }

  /* ── Le branchement ── */
  function tout(){try{cartes()}catch(e){}try{liste()}catch(e){console.warn('liste',e)}try{accueilFirmes()}catch(e){}}
  ['renderAccounts','renderHome'].forEach(function(n){
    var f=window[n];if(typeof f!=='function')return;
    window[n]=function(){var r=f.apply(this,arguments);try{tout()}catch(e){}return r};
  });
  var sw=window.switchView;
  window.switchView=function(){var r=sw.apply(this,arguments);try{tout()}catch(e){}return r};
  var maj=window.jdV2Maj;
  // Au changement de design, les graphiques se redessinent dans leur habit.
  if(typeof maj==='function')window.jdV2Maj=function(){maj.apply(this,arguments);try{if(typeof renderHome==='function')renderHome();else tout();if(currentView==='sim'&&typeof renderSim==='function')renderSim()}catch(e){}};
  setTimeout(tout,700);
})();
