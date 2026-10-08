/* ─── L'accueil, sous le bandeau « Bonjour » (qui, lui, ne bouge pas) ───
   Un seul hôte, #acc2, dessiné par acc2Rendre (appelé par renderHome) :
     1. Le trésor : le coffre (cadran : total au centre, les 12 derniers mois
        en aiguilles d'or, l'objectif de payout en anneau), les chiffres, la
        vitrine (un certificat par payout, à faire défiler), la part des firmes.
     2. De l'achat au payout : l'entonnoir des comptes suivis (challenges,
        validés, financés, payés), avec ce qui a cramé en route.
     3. Tes comptes : trois couloirs, Challenges · Financés · Live, chaque
        compte sur sa ligne avec sa progression vers l'objectif.
     4. Tes séances : les 30 dernières, tous comptes confondus, et le
        calendrier du mois (kalAccueil).
     5. Les objectifs de la semaine et du mois, seulement s'il y en a.
   */

var A2_MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
var A2_MOIS_L=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
function a2E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
/* $45,089 ; des centimes seulement sous 1 000 $ quand il y en a. */
function a2M(v,signe){
  v=Number(v)||0;var a=Math.abs(v), c=a<1000&&Math.round(a*100)%100!==0;
  var s='$'+a.toLocaleString('en-US',{minimumFractionDigits:c?2:0,maximumFractionDigits:c?2:0});
  return (v<0?'−':signe&&v>0?'+':'')+s;
}
function a2K(v){v=Math.abs(Number(v)||0);return v>=10000?'$'+Math.round(v/1000)+'k':v>=1000?'$'+(Math.round(v/100)/10)+'k':'$'+Math.round(v)}
function a2Plur(n,m,p){return n+' '+(n>1?(p||m+'s'):m)}
function a2Jour(iso){var d=new Date(String(iso).slice(0,10)+'T12:00:00');return isNaN(d)?'':d.getDate()+' '+A2_MOIS[d.getMonth()]+' '+d.getFullYear()}
function a2Logo(f){return typeof fLogo==='function'&&f?fLogo(f,'a2-lg'):''}
function a2Firme(f){return a2E(a2FirmeTxt(f))}
function a2FirmeTxt(f){
  if(!f)return '—';
  if(typeof jdNomFirme!=='function')return String(f);
  var d=document.createElement('div');d.innerHTML=String(jdNomFirme(f));return (d.textContent||String(f)).trim();
}
function a2Auj(){return typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10)}
var A2_ICO={
  or:'<path d="M4 15.5l2.6-6h10.8l2.6 6z"/><path d="M8.2 9.5l1.5-3.5h4.6l1.5 3.5"/><path d="M3 15.5h18v3H3z"/>',
  cible:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>',
  fleche:'<path d="M9 6l6 6-6 6"/>',
  crayon:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  flamme:'<path d="M12 3c1 4 5 5.5 5 10a5 5 0 01-10 0c0-2.5 1.5-3.5 2-5 1 1.5 1.5 2 3 2-1-2-1-4 0-7z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>'
};
function a2Ico(n){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+A2_ICO[n]+'</svg>'}

/* Les infos que lisent les bulles : une par élément survolable. */
var A2_TIPS=[];
function a2Tip(html){A2_TIPS.push(html);return ' data-a2="'+(A2_TIPS.length-1)+'"'}

function acc2Rendre(data){
  var h=document.getElementById('acc2');
  if(!h)return;
  data=data||getUserData()||{};
  A2_TIPS=[];
  var D=a2Donnees(data);
  h.innerHTML=a2TresorHTML(D)+a2EntonnoirHTML(D)+a2ComptesHTML(D)+a2SeancesHTML(D)+a2ObjectifsHTML(data);
  // Le calendrier du mois, celui du calendrier lui-même en petit.
  try{if(typeof renderHomeCal==='function')renderHomeCal()}catch(e){console.error('kalAccueil:',e)}
  try{if(typeof renderHomeGoals==='function'&&document.getElementById('h-objw'))renderHomeGoals()}catch(e){}
  a2Brancher(h);
  if(!h._vu){h._vu=1;h.classList.add('a2-entree');setTimeout(function(){h.classList.remove('a2-entree')},1600)}
}

/* ─── Les chiffres ─── */
function a2Donnees(data){
  var A=data.accounts||{}, acc=data.accounting||{}, auj=a2Auj();
  var pays=(acc.payouts||[]).filter(function(p){return Number(p.amount)>0}).map(function(p){
    return {id:p.id,date:String(p.date||'').slice(0,10),v:Number(p.amount)||0,f:p.propfirm||'',c:p.account||''}
  }).sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:0});
  var nomLisible=function(c){var k=String(c||'').trim();if(!k)return '';
    if(A[k])return typeof nomCompte==='function'?nomCompte(A[k]):k;
    var kl=k.toLowerCase(), t=Object.keys(A).find(function(n){return n.toLowerCase()===kl});
    return t&&typeof nomCompte==='function'?nomCompte(A[t]):k};
  pays.forEach(function(p){p.c=nomLisible(p.c)});
  var nbPay={};
  pays.forEach(function(p){var k=String(p.c||'').toLowerCase();if(k)nbPay[k]=(nbPay[k]||0)+1});
  var deps=(acc.expenses||[]).reduce(function(s,e){return s+(Number(e.price)||0)},0);
  var I=typeof cpIndexComptes==='function'?cpIndexComptes(data):{};
  var comptes=Object.keys(A).map(function(n){
    var a=A[n]||{}, ph=a.phase||'challenge', pd=a[ph]||{}, days=Array.isArray(pd.days)?pd.days:[];
    var pl=days.reduce(function(s,d){return s+(parseFloat(d.pl)||0)},0);
    var cible=typeof objectifGlobal==='function'?objectifGlobal(pd,ph):0;
    var dd=null;try{dd=typeof ddEtat==='function'?ddEtat(a,ph):null}catch(_){}
    var nPay=typeof payoutsListe==='function'&&ph==='funded'?payoutsListe(pd).length:0;
    var o=I[n.toLowerCase()]||{};
    var nm=typeof nomCompte==='function'?nomCompte(a):(a.displayName||n);
    if(ph==='funded'&&!nPay)nPay=o.nPay||nbPay[String(nm).toLowerCase()]||nbPay[n.toLowerCase()]||0;
    return {cle:n,a:a,nom:typeof nomCompte==='function'?nomCompte(a):(a.displayName||n),ph:ph,live:ph==='funded'&&!!a.live,
      etat:a.state||'active',pl:pl,cible:cible,pct:cible>0?pl/cible*100:0,dd:dd,nPay:nPay,ix:o,f:a.propFirm||'',taille:Number(a.size)||0};
  });
  // Les séances, tous comptes confondus, par date.
  var parJour={};
  comptes.forEach(function(c){
    var pd=c.a[c.ph]||{}, tr={};
    ((pd.tv&&pd.tv.trades)||[]).forEach(function(t){tr[t.date]=(tr[t.date]||0)+1});
    (pd.days||[]).forEach(function(d){
      var iso=String(d.date||'').slice(0,10);
      if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)||iso>auj)return;
      var v=parseFloat(d.pl)||0;
      if(!v&&!tr[iso])return;
      var j=parJour[iso]||(parJour[iso]={iso:iso,v:0,n:0,t:0});
      j.v+=v;j.n++;j.t+=tr[iso]||0;tr[iso]=0;
    });
  });
  var seances=Object.keys(parJour).sort().map(function(k){return parJour[k]});
  return {data:data,pays:pays,deps:deps,comptes:comptes,seances:seances,auj:auj,
    HM:data.homeMilestones||{}};
}

/* ─── 1. Le trésor ─── */
function a2TresorHTML(D){
  var pays=D.pays, auj=D.auj, tot=pays.reduce(function(s,p){return s+p.v},0);
  if(!pays.length)return '<section class="a2-s a2-tresor" aria-labelledby="a2-tr-t">'
    +'<header class="a2-h"><div><h2 id="a2-tr-t">Le trésor</h2><p>Ton coffre et la vitrine de tes payouts.</p></div></header>'
    +'<div class="a2-vide">'+a2Ico('or')+'<b>Le coffre attend son premier payout</b><span>Signale-le depuis la carte d’un compte financé (« $ Payout sorti ») ou dans la comptabilité.</span></div></section>';
  // Les 12 derniers mois, du plus ancien au mois en cours.
  var fin=auj.slice(0,7);
  var moins=function(ym,n){var y=+ym.slice(0,4),m=+ym.slice(5,7)-1-n;y+=Math.floor(m/12);m=((m%12)+12)%12;return y+'-'+String(m+1).padStart(2,'0')};
  var mois=[];for(var i=11;i>=0;i--)mois.push(moins(fin,i));
  var parMois={};mois.forEach(function(k){parMois[k]={s:0,n:0}});
  pays.forEach(function(p){var o=parMois[p.date.slice(0,7)];if(o){o.s+=p.v;o.n++}});
  var an=mois.reduce(function(s,k){return s+parMois[k].s},0);
  var maxM=Math.max.apply(null,mois.map(function(k){return parMois[k].s}).concat([1]));
  var topK=mois.reduce(function(b,k){return !b||parMois[k].s>parMois[b].s?k:b},null);

  // ── Le cadran du coffre ──
  var C=170, R0=86, L=42, deg=Math.PI/180;
  var pt=function(r,a){return [(C+r*Math.sin(a*deg)).toFixed(1),(C-r*Math.cos(a*deg)).toFixed(1)]};
  var crans='';
  for(var t=0;t<120;t++){var a=t*3, lg=t%10===0?7:3, p1=pt(R0-4,a), p2=pt(R0-4-lg,a);
    crans+='<line x1="'+p1[0]+'" y1="'+p1[1]+'" x2="'+p2[0]+'" y2="'+p2[1]+'" class="'+(t%10===0?'g':'')+'"/>'}
  var aiguilles=mois.map(function(k,i){
    var a=i*30+15, o=parMois[k], y=+k.slice(0,4), mm=+k.slice(5,7)-1;
    var len=o.s>0?Math.max(7,o.s/maxM*L):0, p1=pt(R0+8,a), p2=pt(R0+8+len,a), pl=pt(R0+L+26,a);
    var cls=(k===fin?' auj':'')+(k===topK&&o.s>0?' top':'');
    var tip=a2Tip('<div class="a2-tt-h"><b>'+A2_MOIS_L[mm]+' '+y+'</b></div><div>'+(o.n?a2Plur(o.n,'payout')+' · '+a2M(o.s):'Aucun payout')+'</div>'+(k===topK&&o.s>0?'<em>Ton meilleur mois</em>':''));
    return '<g class="a2-ai'+cls+'"'+tip+'>'
      +'<path d="M'+pt(R0+4,a-14).join(' ')+' A'+(R0+4)+' '+(R0+4)+' 0 0 1 '+pt(R0+4,a+14).join(' ')+' L'+pt(R0+L+38,a+14).join(' ')+' A'+(R0+L+38)+' '+(R0+L+38)+' 0 0 0 '+pt(R0+L+38,a-14).join(' ')+' Z" class="a2-ai-z"/>'
      +(len?'<line x1="'+p1[0]+'" y1="'+p1[1]+'" x2="'+p2[0]+'" y2="'+p2[1]+'" class="a2-ai-b" pathLength="1" style="--d:'+(i*60)+'ms"/>'
        :'<circle cx="'+pt(R0+11,a)[0]+'" cy="'+pt(R0+11,a)[1]+'" r="2" class="a2-ai-v"/>')
      +'<text x="'+pl[0]+'" y="'+pl[1]+'" class="a2-ai-l">'+A2_MOIS[mm].replace('.','').slice(0,4)+'</text></g>';
  }).join('');
  var but=Number(D.HM.payout)||0, pct=but>0?Math.min(1,tot/but):0, Rb=R0-16;
  var objectif=but>0
    ?'<circle cx="'+C+'" cy="'+C+'" r="'+Rb+'" class="a2-ob-f"/><circle cx="'+C+'" cy="'+C+'" r="'+Rb+'" class="a2-ob-v" pathLength="100" stroke-dasharray="'+(pct*100).toFixed(2)+' 100" transform="rotate(-90 '+C+' '+C+')"/>'
    :'';
  var cadran='<div class="a2-coffre" data-carre>'
    +'<svg viewBox="0 0 340 340" class="a2-cf-svg" aria-label="Payouts des 12 derniers mois">'
      +'<defs><radialGradient id="a2-cf-g" cx="50%" cy="38%" r="65%"><stop offset="0" stop-color="#2a2414"/><stop offset=".65" stop-color="#141210"/><stop offset="1" stop-color="#0b0a09"/></radialGradient>'
      +'<linearGradient id="a2-cf-or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".45" stop-color="#E7C25A"/><stop offset="1" stop-color="#9C7419"/></linearGradient>'
      +'<linearGradient id="a2-cf-bord" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3DC8A" stop-opacity=".9"/><stop offset=".5" stop-color="#8a6a1c" stop-opacity=".5"/><stop offset="1" stop-color="#F3DC8A" stop-opacity=".55"/></linearGradient></defs>'
      +'<circle cx="'+C+'" cy="'+C+'" r="'+(R0+8+L/2)+'" class="a2-cf-piste" style="stroke-width:'+(L+10)+'px"/>'
      +'<circle cx="'+C+'" cy="'+C+'" r="'+R0+'" fill="url(#a2-cf-g)" stroke="url(#a2-cf-bord)" stroke-width="2"/>'
      +'<circle cx="'+C+'" cy="'+C+'" r="'+(R0+L+14)+'" class="a2-cf-bez"/>'+'<g class="a2-cf-crans">'+crans+'</g>'+objectif+aiguilles
    +'</svg>'
    +'<div class="a2-cf-c"><em>Le coffre</em><b>'+a2M(tot)+'</b><span>'+a2Plur(pays.length,'payout')+'</span>'
      +(but>0?'<button type="button" class="a2-cf-but" onclick="a2Objectif()" data-tip="Changer l’objectif de payout">'+Math.round(pct*100)+' % de '+a2K(but)+'</button>'
        :'<button type="button" class="a2-cf-but vide" onclick="a2Objectif()">'+a2Ico('cible')+'Fixer un objectif</button>')
    +'</div></div>';

  // ── Les chiffres ──
  var gros=pays.reduce(function(b,p){return !b||p.v>b.v?p:b},null), der=pays[pays.length-1];
  var ilya=Math.round((new Date(auj+'T12:00:00')-new Date(der.date+'T12:00:00'))/864e5);
  var roi=D.deps>0?tot/D.deps:0;
  var chiffres='<dl class="a2-tr-k">'
    +'<div><dt>12 derniers mois</dt><dd>'+a2M(an)+'</dd></div>'
    +'<div><dt>Moyenne</dt><dd>'+a2M(tot/pays.length)+'</dd></div>'
    +'<div><dt>Le dernier</dt><dd>'+a2M(der.v)+'</dd><span>'+(ilya<=0?'aujourd’hui':ilya===1?'hier':'il y a '+ilya+' jours')+'</span></div>'
    +(roi>0?'<div class="roi"><dt>Pour 1 $ investi</dt><dd>'+(Math.round(roi*10)/10).toLocaleString('fr-FR')+' $</dd><span>payouts ÷ dépenses</span></div>':'')
    +'</dl>';

  // ── La vitrine : un certificat par payout, du plus récent au plus ancien ──
  var rang={};pays.slice().sort(function(a,b){return b.v-a.v}).forEach(function(p,i){rang[p.id||p.date+p.v]=i+1});
  var MAXV=40, liste=pays.slice().reverse().slice(0,MAXV);
  var certifs=liste.map(function(p,i){
    var n=pays.length-i, rec=gros&&p===gros;
    return '<article class="a2-ce'+(rec?' rec':'')+'" style="--d:'+(i*45)+'ms"'
      +a2Tip('<div class="a2-tt-h">'+a2Logo(p.f)+'<b>'+a2M(p.v)+'</b></div><div>'+a2E(p.c||'Payout')+' · '+a2Firme(p.f)+'</div><em>'+a2Jour(p.date)+' · '+(rang[p.id||p.date+p.v]===1?'le plus gros':rang[p.id||p.date+p.v]+'ᵉ plus gros')+' sur '+pays.length+'</em>')+'>'
      +'<header>'+a2Logo(p.f)+'<span class="a2-ce-f">'+a2Firme(p.f)+'</span>'+(rec?'<i>Record</i>':'<em>N° '+n+'</em>')+'</header>'
      +'<b>'+a2M(p.v)+'</b>'
      +'<footer><span>'+a2E(p.c||'—')+'</span><time>'+a2Jour(p.date)+'</time></footer></article>';
  }).join('');
  var plus=pays.length>MAXV?'<button type="button" class="a2-ce plus" onclick="switchView(\'compta-global\')">+ '+(pays.length-MAXV)+'<span>dans la comptabilité</span></button>':'';

  // ── Par prop firm ──
  var pf={};pays.forEach(function(p){var k=a2FirmeTxt(p.f);var o=pf[k]||(pf[k]={f:p.f,s:0,n:0});o.s+=p.v;o.n++});
  var fl=Object.keys(pf).map(function(k){return pf[k]}).sort(function(a,b){return b.s-a.s});
  var firmes='<div class="a2-pfs" data-carre>'
    +'<div class="a2-pf-barre" role="img" aria-label="Part de chaque prop firm">'+fl.map(function(o,i){
      return '<i style="flex:'+o.s.toFixed(2)+';--o:'+Math.max(.28,1-i*.14).toFixed(2)+'"'+a2Tip('<div class="a2-tt-h">'+a2Logo(o.f)+'<b>'+a2Firme(o.f)+'</b></div><div>'+a2Plur(o.n,'payout')+' · '+a2M(o.s)+'</div><em>'+Math.round(o.s/tot*100)+' % du trésor</em>')+'></i>'}).join('')+'</div>'
    +'<div class="a2-pf-l">'+fl.slice(0,6).map(function(o){
      var i=fl.indexOf(o);
      return '<span class="a2-pf"'+a2Tip('<div class="a2-tt-h">'+a2Logo(o.f)+'<b>'+a2Firme(o.f)+'</b></div><div>'+a2Plur(o.n,'payout')+' · '+a2M(o.s)+'</div>')+'><i class="a2-pf-sw" style="--o:'+Math.max(.28,1-i*.14).toFixed(2)+'"></i>'+a2Logo(o.f)+'<span>'+a2Firme(o.f)+'</span><b>'+Math.round(o.s/tot*100)+' %</b></span>'}).join('')
      +(fl.length>6?'<span class="a2-pf plus">+ '+(fl.length-6)+'</span>':'')+'</div></div>';

  return '<section class="a2-s a2-tresor" aria-labelledby="a2-tr-t">'
    +'<header class="a2-h"><div><h2 id="a2-tr-t">Le trésor</h2><p>Ton coffre mois par mois, et la vitrine de chaque payout encaissé.</p></div></header>'
    +'<div class="a2-tr-c">'+cadran
      +'<div class="a2-tr-d">'+chiffres
        +'<div class="a2-vit"><div class="a2-vit-h"><b>La vitrine</b><span>'+a2Plur(pays.length,'certificat')+'</span>'
          +'<span class="a2-vit-nav"><button type="button" aria-label="Précédents" onclick="a2Vitrine(-1)">'+a2Ico('fleche')+'</button><button type="button" aria-label="Suivants" onclick="a2Vitrine(1)">'+a2Ico('fleche')+'</button></span></div>'
          +'<div class="a2-vit-r" data-carre>'+certifs+plus+'</div></div>'
        +firmes
      +'</div>'
    +'</div></section>';
}
function a2Vitrine(s){var r=document.querySelector('#acc2 .a2-vit-r');if(r)r.scrollBy({left:s*Math.max(220,r.clientWidth*.8),behavior:'smooth'})}
async function a2Objectif(){
  var d=getUserData()||{}, HM=d.homeMilestones||{};
  var v=await jdDemander({titre:'Objectif de payout',texte:'Le total encaissé que tu vises, tous comptes confondus. L’anneau du trésor suit ta progression.',
    etiquette:'Montant en dollars',valeur:HM.payout?String(HM.payout):'',ph:'50000',type:'number',ok:'Enregistrer'});
  if(v===null)return;
  var n=Math.max(0,parseFloat(String(v).replace(/[^\d.,]/g,'').replace(',','.'))||0);
  if(typeof setHomeMilestone==='function')setHomeMilestone('payout',n);
}

/* ─── 2. De l'achat au payout ─── */
function a2EntonnoirHTML(D){
  var ch=D.comptes.filter(function(c){return c.ph==='challenge'});
  var fi=D.comptes.filter(function(c){return c.ph==='funded'});
  if(!ch.length&&!fi.length)return '';
  var val=ch.filter(function(c){return c.ix.val||c.etat==='passed'}).length;
  var cram=ch.filter(function(c){return c.ix.cram||(c.etat==='blown'&&!c.ix.val)}).length;
  var cours=ch.length-val-cram;
  var paye=fi.filter(function(c){return c.ix.paye||c.nPay>0}).length;
  var fcram=fi.filter(function(c){return c.etat==='blown'}).length;
  var tVal=val+cram>0?Math.round(val/(val+cram)*100):null;
  var tPay=fi.length?Math.round(paye/fi.length*100):null;
  var E=[
    {k:'ch',n:ch.length,l:'Challenges',s:a2Plur(cours,'en cours','en cours')},
    {k:'val',n:val,l:'Validés',s:tVal==null?'aucun terminé':tVal+' % des terminés',r:cram?a2Plur(cram,'cramé'):''},
    {k:'fi',n:fi.length,l:'Financés',s:fi.filter(function(c){return c.live}).length?'dont '+fi.filter(function(c){return c.live}).length+' en live':'aucun en live',r:fcram?a2Plur(fcram,'cramé'):''},
    {k:'pay',n:paye,l:'Ont payé',s:tPay==null?'—':tPay+' % des financés'}
  ];
  var base=Math.max.apply(null,E.map(function(e){return e.n}).concat([1]));
  // La bande : quatre hauteurs reliées par des courbes, en or de plus en plus vif.
  var W=1000,H=120,col=W/4,hs=E.map(function(e){return Math.max(.12,e.n/base)*H*.92});
  var haut='M0 '+((H-hs[0])/2).toFixed(1), bas='';
  E.forEach(function(e,i){
    var x0=i*col, x1=x0+col*.62, y=(H-hs[i])/2;
    haut+=' L'+x1.toFixed(1)+' '+y.toFixed(1);
    if(i<3){var y2=(H-hs[i+1])/2, xn=(i+1)*col;haut+=' C'+(x1+col*.2).toFixed(1)+' '+y.toFixed(1)+' '+(xn-col*.2).toFixed(1)+' '+y2.toFixed(1)+' '+xn.toFixed(1)+' '+y2.toFixed(1)}
    else haut+=' L'+W+' '+y.toFixed(1);
  });
  for(var i=3;i>=0;i--){
    var x0=i*col, x1=x0+col*.62, y=(H+hs[i])/2;
    if(i===3)bas+=' L'+W+' '+y.toFixed(1)+' L'+x0.toFixed(1)+' '+y.toFixed(1);
    else{var yn=(H+hs[i+1])/2, xn=(i+1)*col;bas+=' C'+(xn-col*.2).toFixed(1)+' '+yn.toFixed(1)+' '+(x1+col*.2).toFixed(1)+' '+y.toFixed(1)+' '+x1.toFixed(1)+' '+y.toFixed(1)+' L'+x0.toFixed(1)+' '+y.toFixed(1)}
  }
  var bande='<svg class="a2-ent-svg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true">'
    +'<defs><linearGradient id="a2-ent-g" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#D4AF37" stop-opacity=".16"/><stop offset=".7" stop-color="#D4AF37" stop-opacity=".42"/><stop offset="1" stop-color="#F3DC8A" stop-opacity=".75"/></linearGradient>'
    +'<linearGradient id="a2-ent-l" x1="0" x2="1"><stop offset="0" stop-color="#F3DC8A" stop-opacity=".25"/><stop offset="1" stop-color="#F3DC8A" stop-opacity=".9"/></linearGradient></defs>'
    +'<path d="'+haut+bas+' Z" fill="url(#a2-ent-g)"/><path d="'+haut+'" fill="none" stroke="url(#a2-ent-l)" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>';
  var etapes=E.map(function(e,i){
    var taux=i>0&&E[i-1].n>0?'<span class="a2-ent-t"'+a2Tip('<div class="a2-tt-h"><b>'+E[i-1].l+' → '+e.l+'</b></div><div>'+e.n+' sur '+E[i-1].n+'</div>')+'>'+a2Ico('fleche')+Math.round(e.n/E[i-1].n*100)+' %</span>':'';
    return '<div class="a2-ent-e '+e.k+'">'+taux+'<b>'+e.n+'</b><span class="a2-ent-l">'+e.l+'</span><em>'+e.s+'</em>'+(e.r?'<i class="a2-ent-r">'+a2Ico('flamme')+e.r+'</i>':'')+'</div>';
  }).join('');
  return '<section class="a2-s a2-ent" aria-labelledby="a2-ent-t">'
    +'<header class="a2-h"><div><h2 id="a2-ent-t">De l’achat au payout</h2><p>Ce que deviennent tes comptes suivis, du challenge au premier payout.</p></div></header>'
    +'<div class="a2-ent-c" data-carre>'+bande+'<div class="a2-ent-es">'+etapes+'</div></div></section>';
}

/* ─── 3. Tes comptes ─── */
function a2ComptesHTML(D){
  var act=D.comptes.filter(function(c){return c.etat==='active'});
  var L=[{k:'challenge',t:'Challenges',l:act.filter(function(c){return c.ph==='challenge'})},
         {k:'funded',t:'Financés',l:act.filter(function(c){return c.ph==='funded'&&!c.live})},
         {k:'live',t:'Live',l:act.filter(function(c){return c.live})}];
  if(!L[2].l.length)L.pop();
  var MAX=6;
  var couloirs=L.map(function(C){
    var l=C.l.slice().sort(function(a,b){return b.pct-a.pct||b.pl-a.pl});
    var tot=l.reduce(function(s,c){return s+c.pl},0);
    var lignes=l.slice(0,MAX).map(function(c){
      var p=Math.max(0,Math.min(100,c.pct)), fait=c.cible>0&&c.pl>=c.cible;
      var dd=c.dd&&isFinite(c.dd.room)?c.dd.room:null, ddp=dd!=null&&c.dd.base>0?Math.max(0,Math.min(100,dd/c.dd.base*100)):null;
      var sous=c.ph==='challenge'
        ?(c.cible>0?Math.round(c.pct)+' % de '+a2K(c.cible):'Sans objectif')+(dd!=null?' · DD '+a2K(dd):'')
        :(c.nPay?'Payé ×'+c.nPay:'Pas encore payé')+(c.cible>0?' · '+Math.round(c.pct)+' %':'');
      return '<button type="button" class="a2-cpt'+(fait?' fait':'')+(c.pl<0?' neg':'')+(ddp!=null&&ddp<25?' alerte':'')+'" onclick="openPhase(\''+C.k+'\');openAccountPage(\''+String(c.cle).replace(/\\/g,'\\\\').replace(/'/g,"\\'")+'\')"'
        +a2Tip('<div class="a2-tt-h">'+a2Logo(c.f)+'<b>'+a2E(c.nom)+'</b></div><div>P&amp;L '+a2M(c.pl,true)+(c.cible>0?' sur '+a2M(c.cible)+' visés':'')+'</div>'
          +(dd!=null?'<div>Drawdown restant '+a2M(dd)+' sur '+a2M(c.dd.base)+'</div>':'')+(c.nPay?'<div>'+a2Plur(c.nPay,'payout')+'</div>':'')+'<em>Ouvrir la fiche</em>')+'>'
        +a2Logo(c.f)+'<span class="a2-cpt-n"><b>'+a2E(c.nom)+'</b><em>'+sous+'</em></span>'
        +'<span class="a2-cpt-b"><i style="width:'+p.toFixed(1)+'%"></i></span>'
        +'<span class="a2-cpt-v">'+a2M(c.pl,true)+'</span></button>';
    }).join('');
    var plus=l.length>MAX?'<button type="button" class="a2-cl-plus" onclick="openPhase(\''+C.k+'\')">Voir les '+l.length+' '+C.t.toLowerCase()+a2Ico('fleche')+'</button>':'';
    return '<div class="a2-cl '+C.k+'">'
      +'<div class="a2-cl-h"><b>'+C.t+'</b><span class="a2-cl-n">'+l.length+'</span>'
        +(l.length?'<span class="a2-cl-tot '+(tot<0?'neg':'pos')+'" data-tip="P&amp;L cumulé des comptes en cours">'+a2M(tot,true)+'</span>':'')+'</div>'
      +(l.length?'<div class="a2-cl-l">'+lignes+'</div>'+plus
        :'<div class="a2-cl-vide">Aucun compte '+(C.k==='live'?'live':C.k==='funded'?'financé':'en challenge')+' en cours'
          +'<button type="button" onclick="openPhase(\''+C.k+'\')">'+a2Ico('plus')+'Ouvrir</button></div>')
      +'</div>';
  }).join('');
  return '<section class="a2-s a2-comptes" aria-labelledby="a2-cp-t">'
    +'<header class="a2-h"><div><h2 id="a2-cp-t">Tes comptes en cours <span class="a2-n">'+act.length+'</span></h2><p>Rangés par progression vers leur objectif. Un clic ouvre la fiche.</p></div>'
      +'<button type="button" class="a2-btn" onclick="openPhase(\'challenge\');setTimeout(function(){addAccount()},60)">'+a2Ico('plus')+'Ajouter un compte</button></header>'
    +'<div class="a2-cls n'+L.length+'">'+couloirs+'</div></section>';
}

/* ─── 4. Tes séances ─── */
function a2SeancesHTML(D){
  var S=D.seances.slice(-30);
  var g=S.filter(function(s){return s.v>0}).length, n=S.length;
  var serie=0,signe=0;
  for(var i=S.length-1;i>=0;i--){var sg=S[i].v>0?1:S[i].v<0?-1:0;if(!sg)break;if(!signe)signe=sg;if(sg!==signe)break;serie++}
  var best=S.reduce(function(b,s){return !b||s.v>b.v?s:b},null), pire=S.reduce(function(b,s){return !b||s.v<b.v?s:b},null);
  var tot=S.reduce(function(a,s){return a+s.v},0);
  var graphe='';
  if(n){
    var W=600,H=170;
    // La ligne zéro se place selon la part des gains et des pertes : tout vert, elle est en bas.
    var mp=Math.max(0,Math.max.apply(null,S.map(function(s){return s.v}))), mn=Math.max(0,-Math.min.apply(null,S.map(function(s){return s.v})));
    var tt=(mp+mn)||1, y0=10+(H-20)*mp/tt, ech=(H-20)/tt;
    var pas=W/30, bw=Math.max(4,pas-4), x0=W-n*pas;
    var barres=S.map(function(s,i){
      var hh=Math.max(1.5,Math.abs(s.v)*ech), x=x0+i*pas+(pas-bw)/2, y=s.v>=0?y0-hh:y0;
      return '<rect class="'+(s.v>=0?'p':'n')+'" x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+hh.toFixed(1)+'" rx="2.5"'
        +a2Tip('<div class="a2-tt-h"><b class="'+(s.v>=0?'pos':'neg')+'">'+a2M(s.v,true)+'</b></div><div>'+a2Jour(s.iso)+'</div><em>'+a2Plur(s.n,'compte')+(s.t?' · '+a2Plur(s.t,'trade'):'')+'</em>')
        +' style="--d:'+(i*22)+'ms"/>';
    }).join('');
    graphe='<svg class="a2-se-svg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" role="img" aria-label="P&amp;L des '+n+' dernières séances">'
      +'<line x1="0" x2="'+W+'" y1="'+y0.toFixed(1)+'" y2="'+y0.toFixed(1)+'" class="a2-se-0"/>'+barres+'</svg>'
      +'<div class="a2-se-ax"><span>'+a2Jour(S[0].iso)+'</span><span>'+a2Jour(S[n-1].iso)+'</span></div>';
  }
  var R=30,C=2*Math.PI*R, tg=n?g/n:0;
  var stats=n?'<div class="a2-se-k">'
      +'<div class="a2-se-ring" data-tip="Séances gagnantes sur les '+n+' dernières"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="'+R+'" class="f"/><circle cx="36" cy="36" r="'+R+'" class="v" stroke-dasharray="'+(C*tg).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 36 36)"/></svg>'
        +'<span><b>'+Math.round(tg*100)+' %</b><em>gagnantes</em></span></div>'
      +'<dl>'
        +'<div><dt>Net</dt><dd class="'+(tot<0?'neg':'pos')+'">'+a2M(tot,true)+'</dd><span>sur '+a2Plur(n,'séance')+'</span></div>'
        +'<div><dt>Série en cours</dt><dd class="'+(signe<0?'neg':'pos')+'">'+(serie?a2Plur(serie,signe>0?'verte':'rouge'):'—')+'</dd></div>'
        +'<div><dt>Meilleure</dt><dd class="pos">'+a2M(best.v,true)+'</dd><span>'+a2Jour(best.iso)+'</span></div>'
        +'<div><dt>Pire</dt><dd class="'+(pire.v<0?'neg':'pos')+'">'+a2M(pire.v,true)+'</dd><span>'+a2Jour(pire.iso)+'</span></div>'
      +'</dl></div>':'';
  var derniers=n?'<div class="a2-se-l"><h3>Les dernières</h3>'+S.slice(-5).reverse().map(function(s){
      return '<div class="a2-se-r"><span class="a2-se-d">'+a2Jour(s.iso)+'</span><span class="a2-se-m">'+a2Plur(s.n,'compte')+(s.t?' · '+a2Plur(s.t,'trade'):'')+'</span>'
        +'<span class="a2-se-v '+(s.v<0?'neg':'pos')+'">'+a2M(s.v,true)+'</span></div>'}).join('')+'</div>':'';
  return '<section class="a2-s a2-seances" aria-labelledby="a2-se-t">'
    +'<header class="a2-h"><div><h2 id="a2-se-t">Tes séances</h2><p>Les 30 dernières, tous comptes confondus, et le mois en cours.</p></div>'
      +'<button type="button" class="a2-btn" onclick="switchView(\'calendar\')">Calendrier'+a2Ico('fleche')+'</button></header>'
    +'<div class="a2-se-c">'
      +'<div class="a2-se-g">'+(n?stats+'<div class="a2-se-gr" data-carre>'+graphe+'</div>'+derniers
        :'<div class="a2-vide">'+a2Ico('cible')+'<b>Pas encore de séance</b><span>Importe un CSV Tradovate sur la fiche d’un compte, ou ajoute une séance à la main.</span></div>')+'</div>'
      +'<div class="a2-se-cal"><div class="kal kal-acc" id="kal-home" data-casse="non"></div></div>'
    +'</div></section>';
}

/* ─── 5. Les objectifs, s'il y en a ─── */
function a2ObjectifsHTML(data){
  if(typeof periodKey!=='function')return '';
  var n=function(p){var k=periodKey(p);return (data.goals||[]).filter(function(g){return g.period===p&&(g.periodKey||k)===k}).length};
  var w=n('week'), m=n('month');
  if(!w&&!m)return '';
  return '<section class="a2-s a2-obj" aria-labelledby="a2-ob-t">'
    +'<header class="a2-h"><div><h2 id="a2-ob-t">Tes objectifs</h2><p>Ceux de la semaine et du mois en cours.</p></div>'
      +'<button type="button" class="a2-btn" onclick="switchView(\'goals\')">Tout voir'+a2Ico('fleche')+'</button></header>'
    +'<div class="a2-ob-c">'
      +(w?'<div><h3>Cette semaine <span class="a2-n" id="h-objw-count">'+w+'</span></h3><div class="hobj" id="h-objw"></div></div>':'')
      +(m?'<div><h3>Ce mois-ci <span class="a2-n" id="h-obj-count">'+m+'</span></h3><div class="hobj" id="h-obj"></div></div>':'')
    +'</div></section>';
}

/* ─── Les bulles ─── */
function a2Brancher(h){
  if(h._a2b)return;h._a2b=1;
  var tip=document.createElement('div');tip.className='a2-tt';tip.setAttribute('role','tooltip');tip.setAttribute('data-casse','non');document.body.appendChild(tip);
  var cur=null;
  function place(e){
    var r=tip.getBoundingClientRect(), x=e.clientX+14, y=e.clientY-r.height-12;
    if(x+r.width>innerWidth-8)x=e.clientX-r.width-14;
    if(y<8)y=e.clientY+18;
    tip.style.transform='translate('+Math.max(8,x)+'px,'+y+'px)';
  }
  h.addEventListener('mousemove',function(e){
    var el=e.target.closest&&e.target.closest('[data-a2]');
    if(!el||!h.contains(el)){if(cur){cur=null;tip.classList.remove('on')}return}
    if(el!==cur){cur=el;tip.innerHTML=A2_TIPS[+el.getAttribute('data-a2')]||'';tip.classList.add('on')}
    place(e);
  });
  h.addEventListener('mouseleave',function(){cur=null;tip.classList.remove('on')});
  // Au doigt, pas de survol : un toucher montre la bulle au-dessus de l'élément, un autre la retire.
  var minuteur=0;
  h.addEventListener('pointerdown',function(e){
    if(e.pointerType==='mouse')return;
    var el=e.target.closest&&e.target.closest('[data-a2]');
    if(!el||!h.contains(el)||el.closest('button')){cur=null;tip.classList.remove('on');return}
    cur=el;tip.innerHTML=A2_TIPS[+el.getAttribute('data-a2')]||'';tip.classList.add('on');
    var r=el.getBoundingClientRect();place({clientX:Math.min(innerWidth-20,r.left+r.width/2),clientY:r.top});
    clearTimeout(minuteur);minuteur=setTimeout(function(){if(cur===el){cur=null;tip.classList.remove('on')}},3200);
  });
  document.addEventListener('scroll',function(){if(cur){cur=null;tip.classList.remove('on')}},true);
}

/* ─── La phrase du jour, dans le bandeau « Bonjour » ───
   De la motivation pour la vie en général, pas seulement pour le trading :
   des citations (auteur vérifiable, sinon elles n'y sont pas) et des phrases
   sans auteur. Une par jour de Paris, la même toute la journée, dans un ordre
   mélangé ; toutes passent avant qu'une revienne. */
var A2_PHRASES=[
  ['La seule façon de faire du bon travail, c’est d’aimer ce que vous faites.','Steve Jobs'],
  ['Votre temps est limité, ne le gâchez pas à vivre la vie de quelqu’un d’autre.','Steve Jobs'],
  ['Restez affamés, restez fous.','Steve Jobs'],
  ['Ce n’est pas parce que les choses sont difficiles que nous n’osons pas, c’est parce que nous n’osons pas qu’elles sont difficiles.','Sénèque'],
  ['Il n’y a pas de vent favorable pour celui qui ne sait pas où il va.','Sénèque'],
  ['La vie, c’est comme une bicyclette : il faut avancer pour ne pas perdre l’équilibre.','Albert Einstein'],
  ['Le génie, c’est un pour cent d’inspiration et quatre-vingt-dix-neuf pour cent de transpiration.','Thomas Edison'],
  ['Tu rates cent pour cent des tirs que tu ne tentes pas.','Wayne Gretzky'],
  ['J’ai échoué encore et encore dans ma vie. Et c’est pour ça que je réussis.','Michael Jordan'],
  ['Le meilleur moment pour planter un arbre, c’était il y a vingt ans. Le deuxième meilleur moment, c’est maintenant.','Proverbe chinois'],
  ['Un voyage de mille lieues commence toujours par un premier pas.','Lao Tseu'],
  ['La discipline est le pont entre les objectifs et leur accomplissement.','Jim Rohn'],
  ['Ce qui ne me tue pas me rend plus fort.','Friedrich Nietzsche'],
  ['Deviens qui tu es.','Friedrich Nietzsche'],
  ['Le travail bat le talent quand le talent ne travaille pas.','Tim Notke'],
  ['Agis comme s’il était impossible d’échouer.','Dorothea Brande'],
  ['Vise la lune : même si tu la manques, tu atterriras parmi les étoiles.','Les Brown'],
  ['Ce n’est pas la montagne que nous conquérons, mais nous-mêmes.','Edmund Hillary'],
  ['La chance ne sourit qu’aux esprits préparés.','Louis Pasteur'],
  ['Le pessimiste se plaint du vent, l’optimiste espère qu’il va changer, le réaliste ajuste ses voiles.','William Arthur Ward'],
  ['Rêve comme si tu allais vivre éternellement, vis comme si tu allais mourir aujourd’hui.','James Dean'],
  ['Le seul endroit où le succès vient avant le travail, c’est le dictionnaire.','Vidal Sassoon'],
  ['Il n’est pas nécessaire d’espérer pour entreprendre, ni de réussir pour persévérer.','Guillaume d’Orange'],
  ['Exige beaucoup de toi-même et attends peu des autres.','Confucius'],
  ['Le bonheur n’est pas quelque chose de tout fait. Il vient de tes propres actions.','Dalaï-Lama'],
  ['Fais ce que tu peux, avec ce que tu as, là où tu es.','Theodore Roosevelt'],
  ['Le plus grand risque, c’est de ne prendre aucun risque.','Mark Zuckerberg'],
  ['La persévérance rend l’impossible possible, le possible probable et le probable certain.','Robert Half'],
  ['Le talent gagne des matchs, mais l’esprit d’équipe et l’intelligence gagnent des championnats.','Michael Jordan'],
  ['L’avenir appartient à ceux qui se lèvent tôt.','Proverbe'],
  ['Petit à petit, l’oiseau fait son nid.','Proverbe'],
  ['La victoire appartient au plus persévérant.','Napoléon Bonaparte'],
  ['On ne voit bien qu’avec le cœur. L’essentiel est invisible pour les yeux.','Antoine de Saint-Exupéry'],
  ['Le succès, c’est la somme de petits efforts répétés jour après jour.','Robert Collier'],
  ['Ne compte pas les jours, fais que les jours comptent.','Mohamed Ali'],
  ['Je déteste chaque minute d’entraînement, mais je me dis : ne lâche pas, souffre maintenant et vis le reste de ta vie en champion.','Mohamed Ali'],
  ['Celui qui n’a jamais commis d’erreur n’a jamais tenté quelque chose de nouveau.',''],
  ['La créativité, c’est l’intelligence qui s’amuse.',''],
  ['Quoi que tu rêves d’entreprendre, commence-le. L’audace a du génie, de la puissance et de la magie.',''],
  ['Ils ne savaient pas que c’était impossible, alors ils l’ont fait.',''],
  ['Tu es plus courageux que tu ne le crois, plus fort que tu n’en as l’air et plus intelligent que tu ne le penses.',''],
  ['Aujourd’hui est une page blanche. Écris-la bien.',''],
  ['Ce que tu fais chaque jour compte plus que ce que tu fais de temps en temps.',''],
  ['Commence là où tu es. Utilise ce que tu as. Fais ce que tu peux.',''],
  ['Les grandes choses ne naissent jamais dans la zone de confort.',''],
  ['La motivation te fait démarrer, l’habitude te fait continuer.',''],
  ['Un jour ou jour un. C’est toi qui décides.',''],
  ['Sois fier de chaque pas, même petit : il t’emmène quelque part.',''],
  ['Ton futur toi te remerciera pour ce que tu fais aujourd’hui.',''],
  ['Tomber fait partie du chemin. Rester à terre, non.',''],
  ['La constance transforme l’ordinaire en extraordinaire.',''],
  ['Ne cherche pas le moment parfait. Prends le moment et rends-le parfait.',''],
  ['Le doute tue plus de rêves que l’échec.',''],
  ['Fais-le avec passion, ou pas du tout.',''],
  ['La seule personne à dépasser, c’est celle que tu étais hier.',''],
  ['Ce qui est difficile aujourd’hui sera ta force demain.',''],
  ['Rien ne change si tu ne changes rien.',''],
  ['Les rêves ne marchent que si toi tu marches.',''],
  ['Prends soin de ton énergie : c’est elle qui construit tout le reste.',''],
  ['Le calme est une force, pas une faiblesse.',''],
  ['Un pas en avant, même petit, reste un pas en avant.',''],
  ['Travaille en silence, laisse les résultats faire du bruit.',''],
  ['Ta patience d’aujourd’hui est ta liberté de demain.',''],
  ['La réussite n’est pas une ligne droite. Garde le cap.',''],
  ['Crois en toi assez fort pour que les autres finissent par y croire aussi.',''],
  ['Les excuses ne construisent rien. Les efforts, si.',''],
  ['Chaque matin, tu as deux choix : continuer à rêver ou te lever pour réaliser tes rêves.',''],
  ['Sois exigeant avec toi-même, et bienveillant aussi.',''],
  ['Le chemin compte autant que la destination.',''],
  ['Mieux vaut fait que parfait.',''],
  ['Il n’y a pas d’ascenseur vers le succès. Il faut prendre les escaliers.',''],
  ['L’échec est une leçon, pas une identité.',''],
  ['Ce que tu répètes, tu le deviens.',''],
  ['Garde la tête haute et les objectifs encore plus haut.',''],
  ['Une bonne journée commence par une décision : celle de bien la vivre.',''],
  ['Ton rythme n’a pas à ressembler à celui des autres.',''],
  ['Les petites victoires sont toujours des victoires.',''],
  ['Ose. Le pire qui puisse arriver, c’est d’apprendre quelque chose.',''],
  ['Fais aujourd’hui ce que les autres ne veulent pas faire, et tu vivras demain ce que les autres ne peuvent pas vivre.',''],
  ['Reste concentré sur ce que tu peux contrôler.',''],
  ['La gratitude transforme ce que tu as en suffisance.',''],
  ['Le courage, ce n’est pas l’absence de peur, c’est d’avancer malgré elle.',''],
  ['Chaque effort compte, même ceux que personne ne voit.',''],
  ['Si tu veux quelque chose que tu n’as jamais eu, fais quelque chose que tu n’as jamais fait.',''],
  ['Ne lâche rien : les plus belles choses arrivent souvent juste après l’envie d’abandonner.',''],
  ['Construis la vie dont tu n’auras pas besoin de t’évader.',''],
  ['Ton attitude décide de ton altitude.',''],
  ['Le meilleur investissement, c’est celui que tu fais en toi.','']
];
function a2PhraseDuJour(iso){
  iso=iso||(typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10));
  var j=Math.floor(Date.UTC(+iso.slice(0,4),+iso.slice(5,7)-1,+iso.slice(8,10))/864e5), N=A2_PHRASES.length, k=37;
  while(a2Pgcd(k,N)!==1)k++;
  return A2_PHRASES[((j*k)%N+N)%N];
}
function a2Pgcd(a,b){while(b){var t=b;b=a%b;a=t}return a}
function a2Phrase(){
  var e=document.getElementById('home-quote');if(!e)return;
  var P=a2PhraseDuJour(), t=P[0], au=P[1];
  if(e.dataset.t===t)return;
  e.dataset.t=t;
  e.innerHTML='<span class="hq-g" aria-hidden="true">“</span>'
    +'<blockquote class="hq-t"><p>'+a2E(t)+'</p></blockquote>'
    +'<div class="hq-a"><i aria-hidden="true"></i>'+(au?'<cite>'+a2E(au)+'</cite>':'<span>Phrase du jour</span>')+'</div>';
  e.classList.remove('hq-in');void e.offsetWidth;e.classList.add('hq-in');
}
