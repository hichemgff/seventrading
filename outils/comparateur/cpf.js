/* ═══ COMPARATEUR DE PROP FIRMS ═══════════════════════════════════════
   Les données vivent dans Firestore, une fiche par firme :
     firmes/{id}        la firme, ses formules d'évaluation (evals) et ses
                        formules financées (finances), chacune avec sa grille
                        de tailles ; plus les textes de son guide.
     firmes/_meta       la liste des plateformes (noms, logos).
     firmesHisto/{auto} une copie de la fiche à chaque enregistrement admin.
   Tant que Firestore est vide, ou refuse la lecture, le comparateur se sert
   des données de départ intégrées à la page (CPF_DEPART, injectées par
   outils/comparateur/injecte.py depuis firmes.json).
   Lecture : tout compte connecté. Écriture : l'admin seul (règles Firestore). */
var cpf={d:null,src:'depart',err:'',charge:false,vue:'liste',onglet:'eval',f:{},prixMax:'',preset:'',
  tri:{eval:{k:'prix',s:1},fin:{k:'firme',s:1}},ouv:'',cmp:false,sel:[],modal:false,diff:false,
  guide:'',gPlan:{},gFin:{},menu:'',q:''};

function cpfDonnees(){return cpf.d||CPF_DEPART}
function cpfFirmes(tout){
  return (cpfDonnees().firmes||[]).filter(function(f){return tout||f.publie!==false})
    .slice().sort(function(a,b){return (a.ordre||0)-(b.ordre||0)||String(a.nom).localeCompare(b.nom)});
}
function cpfFirme(id){return (cpfDonnees().firmes||[]).find(function(f){return f.id===id})||null}
function cpfPlateforme(id){return (cpfDonnees().plateformes||{})[id]||{nom:id,flux:true,logo:''}}

async function cpfCharger(force){
  if(cpf.charge&&!force)return;
  cpf.charge=true;
  if(!window.fbFns||!window.fbDb)return;
  var avant=cpf.d;
  try{
    var F=window.fbFns, s=await F.getDocs(F.collection(window.fbDb,'firmes'));
    var L=[], meta=null;
    var st=null;
    s.forEach(function(x){var v=x.data();if(x.id==='_meta')meta=v;else if(x.id==='_stats')st=v;else if(x.id.charAt(0)!=='_')L.push(Object.assign({},v,{id:x.id}))});
    cpf.stats=st; cpf.meta=meta;
    cpf.err='';
    if(L.length){
      cpf.d={releve:(meta&&meta.releve)||CPF_DEPART.releve,plateformes:(meta&&meta.plateformes)||CPF_DEPART.plateformes,firmes:L};
      cpf.src='firestore';
    }else{cpf.d=null;cpf.src='depart'}
  }catch(e){cpf.err=e.code||String(e.message||e);cpf.d=null;cpf.src='depart';console.warn('comparateur : lecture de firmes/ refusée',cpf.err)}
  if(typeof currentView!=='undefined'){
    if(currentView==='comparateur')renderComparateur();
    if(currentView==='admin'&&typeof cpfAdmRender==='function')cpfAdmRender();
    // La page Propfirms ne se redessine que si les prix ont changé (un glisser en cours y survit).
    if(currentView==='sim'&&typeof renderSim==='function'&&cpf.d!==avant)renderSim();
  }
}

/* Une valeur glissée dans un onclick='…' : échappée pour la chaîne JS, puis pour l'attribut. */
function cpfJs(v){return esc(String(v==null?'':v).replace(/\\/g,'\\\\').replace(/'/g,"\\'"))}
/* Un lien venu des données : http(s) seulement. */
function cpfUrl(u){u=String(u||'').trim();return /^https?:\/\//i.test(u)?u:''}

/* ─── Formats ─── */
function cpfUSD(v,dec){
  if(v==null||v===''||isNaN(v))return '—';
  var n=Number(v), d=dec!=null?dec:(n%1?2:0);
  return (n<0?'-':'')+'$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
}
function cpfK(t){return t>=1000?(t/1000)+'K':String(t)}
/* Les drapeaux : des SVG (flag-icons sur jsDelivr), les émojis drapeaux
   s'affichant en simples lettres sous Windows. */
var CPF_FLAGS='https://cdn.jsdelivr.net/npm/flag-icons@7.2.3/flags/4x3/';
function cpfDrapeau(cc,titre){
  cc=String(cc||'').toLowerCase(); if(!/^[a-z]{2}$/.test(cc))return '';
  return '<img class="cpf-flag" src="'+CPF_FLAGS+cc+'.svg" alt="" width="16" height="12" loading="lazy"'+(titre?' data-tip="'+esc(titre)+'"':'')+' onerror="this.remove()">';
}
/* Le code d'un pays écrit en toutes lettres : la table du relevé, puis les noms
   français du navigateur (Intl) pour un pays ajouté à la main dans l'admin. */
var cpfPaysIndex=null;
function cpfNormPays(n){return String(n||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z]/g,'')}
function cpfCodePays(nom){
  if(!cpfPaysIndex){
    cpfPaysIndex={};
    try{var D=new Intl.DisplayNames(['fr'],{type:'region'}),A='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      for(var i=0;i<26;i++)for(var j=0;j<26;j++){var c=A[i]+A[j],n;try{n=D.of(c)}catch(e){continue}if(n&&n!==c)cpfPaysIndex[cpfNormPays(n)]=c.toLowerCase()}}catch(e){}
    var T=cpfDonnees().drapeaux||CPF_DEPART.drapeaux||{};
    Object.keys(T).forEach(function(k){cpfPaysIndex[cpfNormPays(k)]=T[k]});
  }
  return cpfPaysIndex[cpfNormPays(nom)]||'';
}
function cpfDateFr(iso){
  var d=new Date(String(iso||'').slice(0,10)+'T12:00:00Z'); if(isNaN(d))return '';
  return d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Paris'});
}
function cpfDateCourte(iso){
  var d=new Date(String(iso||'').slice(0,10)+'T12:00:00Z'); if(isNaN(d))return '';
  return d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',timeZone:'Europe/Paris'});
}
function cpfAujourdhui(){return typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10)}
/* « 15/10 » (sans année) → la date la plus proche, comme le ferait un humain. */
function cpfFinDate(fin){
  var m=/^\s*(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\s*$/.exec(fin||''); if(!m)return null;
  var auj=cpfAujourdhui(), an=+auj.slice(0,4), a=m[3]?(+m[3]<100?2000+ +m[3]:+m[3]):an;
  var iso=a+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[1]).slice(-2);
  if(!m[3]&&(Date.parse(auj)-Date.parse(iso))>183*864e5)iso=(an+1)+iso.slice(4);
  return iso;
}
function cpfPromoActive(l){
  if(!l||l.promo==null||l.promo==='')return false;
  var f=cpfFinDate(l.fin); return !f||f>=cpfAujourdhui();
}
function cpfPrix(l){return cpfPromoActive(l)?Number(l.promo):(l.prix==null?null:Number(l.prix))}
/* La note d'un compte : celle de sa taille si l'admin l'a précisée, sinon celle de la formule. */
function cpfNote(o){var n=o.l&&o.l.note;return n!=null&&n!==''?+n:(o.p.note==null||o.p.note===''?null:+o.p.note)}
function cpfTotal(l){var p=cpfPrix(l);return p==null?null:p+(Number(l.activation)||0)}

/* ─── Catégories servant aux filtres ─── */
function cpfConstanceCat(l){var c=l.constance;return c==null||c>=100?'aucune':c<=25?'stricte':'souple'}
function cpfNoteCat(n){return n==null||n===''?'':n>=8?'haute':n>=4?'moyenne':'basse'}
function cpfCohCat(t){t=String(t||'');if(/^aucune/i.test(t.trim())||!t.trim())return 'aucune';var m=t.match(/(\d+)\s*%/);return m&&+m[1]<=25?'stricte':'souple'}
/* La cohérence tient dans une pastille : « 20% puis 25% puis 30% (par payout) » → « 20% → 30% ». */
function cpfCohCourt(t){
  t=String(t||'').trim(); if(cpfCohCat(t)==='aucune')return '✓ Aucune';
  var n=t.match(/\d+(?:[.,]\d+)?\s*%/g)||[];
  if(n.length>1)return n[0].replace(/\s/g,'')+' → '+n[n.length-1].replace(/\s/g,'');
  return t.length>12&&n.length?n[0].replace(/\s/g,''):t;
}
/* « 100% puis 90/10 » → « 100% → 90/10 », « 80/20 au-dessus de $4k… (à tranches) » → « 80/20 · tranches ». */
function cpfSplitPastille(t){
  t=String(t||'').trim(); var r=/\d+\s*\/\s*\d+|\d+\s*%/g, m=t.match(r)||[];
  var nb=t.match(/\d+/g)||[];
  if(/progressif/i.test(t)&&nb.length>1)return nb[0]+' → '+nb[nb.length-1]+'%';
  if(/puis/i.test(t)&&m.length>1)return m[0].replace(/\s/g,'')+' → '+m[1].replace(/\s/g,'');
  if(/tranche/i.test(t)&&m.length)return m[0].replace(/\s/g,'')+' · tranches';
  return m.length&&t.length>12?m[0].replace(/\s/g,''):t;
}
function cpfSplitCat(t){t=String(t||'').trim();return /^90\/10/.test(t)?'90':/^80\/20/.test(t)?'80':'prog'}
function cpfSplitNum(t){var m=String(t||'').match(/(\d+)\s*\/\s*\d+/);if(m)return +m[1];m=String(t||'').match(/(\d+)\s*%/);return m?+m[1]:0}
function cpfDllCat(t){return /^aucune/i.test(String(t||'').trim())||!String(t||'').trim()?'sans':'avec'}
function cpfNewsCat(t){return /^autoris/i.test(String(t||'').trim())?'ok':'restreint'}
var CPF_MODELES={fixed_cap:'Plafond fixe',buffer_then_free:'Buffer puis libre',progressive:'Progressif',min_request:'Retrait minimum',percent_cap:'Plafond en %'};
var CPF_DD={EOD:'Fin de journée',TRAIL:'Trailing intraday',STATIC:'Statique',INTRADAY:'Intraday'};

/* ─── Les lignes ─── */
function cpfOffres(onglet){
  var out=[];
  cpfFirmes().forEach(function(f){
    ((onglet==='fin'?f.finances:f.evals)||[]).forEach(function(p,pi){
      (p.tailles||[]).forEach(function(l,i){
        out.push({id:f.id+'|'+pi+'|'+i,f:f,p:p,l:l,prix:onglet==='fin'?null:cpfPrix(l),total:onglet==='fin'?null:cpfTotal(l)});
      });
    });
  });
  return out;
}
var CPF_TAILLES=[25000,50000,75000,100000,150000,200000,250000,300000];
function cpfTailleCls(t){return 't'+Math.round(t/1000)}

function cpfDefs(onglet){
  var firmes=cpfFirmes().map(function(f){return [f.id,f.nom,f]});
  var tailles=CPF_TAILLES.map(function(t){return [t,cpfK(t)]});
  if(onglet==='fin')return [
    {k:'firmes',l:'Propfirm',multi:true,o:firmes,v:function(o){return o.f.id},firme:true},
    {k:'tailles',l:'Taille',multi:true,o:tailles,v:function(o){return o.l.t},taille:true},
    {k:'coh',l:'Cohérence',o:[['aucune','Aucune'],['souple','Souple'],['stricte','Stricte (≤ 25 %)']],v:function(o){return cpfCohCat(o.l.coherence)}},
    {k:'dd',l:'Drawdown',multi:true,o:[['EOD','EOD'],['TRAIL','Trailing'],['STATIC','Statique']],v:function(o){return o.l.ddType}},
    {k:'dll',l:'DLL financé',o:[['sans','Sans'],['avec','Avec']],v:function(o){return cpfDllCat(o.l.dll)}},
    {k:'split',l:'Profit split',o:[['90','90 %'],['80','80 %'],['prog','Progressif ou 100 %']],v:function(o){return cpfSplitCat(o.l.split)}},
    {k:'modele',l:'Modèle de payout',multi:true,o:Object.keys(CPF_MODELES).map(function(k){return [k,CPF_MODELES[k]]}),v:function(o){return o.l.modele}},
    {k:'news',l:'News',o:[['ok','Autorisées'],['restreint','Restreintes']],v:function(o){return cpfNewsCat(o.l.news)}}
  ];
  var plats=Object.keys(cpfDonnees().plateformes||{}).map(function(k){return [k,cpfPlateforme(k).nom]});
  return [
    {k:'firmes',l:'Propfirm',multi:true,o:firmes,v:function(o){return o.f.id},firme:true},
    {k:'tailles',l:'Taille',multi:true,o:tailles,v:function(o){return o.l.t},taille:true},
    {k:'type',l:'Type de compte',o:[['eval','Évaluation'],['direct','Direct']],v:function(o){return o.p.type==='direct'?'direct':'eval'}},
    {k:'act',l:'Activation',o:[['gratuite','Gratuite'],['payante','Payante']],v:function(o){return Number(o.l.activation)>0?'payante':'gratuite'}},
    {k:'dd',l:'Drawdown',multi:true,o:[['EOD','EOD'],['TRAIL','Trailing'],['STATIC','Statique'],['INTRADAY','Intraday']],v:function(o){return o.l.ddType}},
    {k:'plats',l:'Plateforme',multi:true,o:plats,v:function(o){return o.l.plateformes||[]}},
    {k:'cons',l:'Constance',o:[['aucune','Aucune'],['souple','Souple'],['stricte','Stricte (≤ 25 %)']],v:function(o){return cpfConstanceCat(o.l)}},
    {k:'dll',l:'Daily Loss Limit',o:[['sans','Sans'],['avec','Avec']],v:function(o){return o.l.dll?'avec':'sans'}},
    {k:'note',l:'Note',o:[['haute','Haute (8-10)'],['moyenne','Moyenne (4-7)'],['basse','Basse (1-3)']],v:function(o){return cpfNoteCat(cpfNote(o))}},
    {k:'opt',l:'Options',multi:true,tous:true,o:[['bonds','Bonds autorisés'],['code','Code promo en cours']],
      v:function(o){var r=[];if(o.l.bonds)r.push('bonds');if(cpfPromoActive(o.l))r.push('code');return r}}
  ];
}
var CPF_PRESETS=[
  {k:'budget',l:'Budget (100 $)',t:function(o){return o.total!=null&&o.total<=100},tri:{k:'prix',s:1}},
  {k:'notes',l:'Meilleures notes',t:function(o){return cpfNote(o)>=8},tri:{k:'note',s:-1}},
  {k:'sanscons',l:'Sans constance',t:function(o){return cpfConstanceCat(o.l)==='aucune'},tri:{k:'prix',s:1}},
  {k:'debutant',l:'Débutant',t:function(o){return o.l.ddType==='EOD'&&cpfConstanceCat(o.l)==='aucune'&&!(Number(o.l.activation)>0)&&!o.l.dll},tri:{k:'prix',s:1}}
];
function cpfPasse(def,val,o){
  var v=def.v(o);
  if(def.multi){
    if(!val||!val.length)return true;
    if(Array.isArray(v))return def.tous?val.every(function(x){return v.indexOf(x)>=0}):val.some(function(x){return v.indexOf(x)>=0});
    return val.some(function(x){return String(x)===String(v)});
  }
  return !val||String(v)===String(val);
}
function cpfFiltrer(L,onglet,sauf){
  var f=cpf.f[onglet]||{}, defs=cpfDefs(onglet), pm=parseFloat(cpf.prixMax);
  var pre=onglet==='eval'&&cpf.preset?CPF_PRESETS.find(function(p){return p.k===cpf.preset}):null;
  var q=cpf.q.trim().toLowerCase();
  return L.filter(function(o){
    for(var i=0;i<defs.length;i++){if(defs[i].k!==sauf&&!cpfPasse(defs[i],f[defs[i].k],o))return false}
    if(onglet==='eval'&&pm>0&&sauf!=='prixMax'&&!(o.total!=null&&o.total<=pm))return false;
    if(pre&&sauf!=='preset'&&!pre.t(o))return false;
    if(q&&(o.f.nom+' '+o.p.nom).toLowerCase().indexOf(q)<0)return false;
    return true;
  });
}
function cpfTrier(L,onglet){
  var t=cpf.tri[onglet], s=t.s;
  var cle={
    prix:function(o){return o.total==null?1e9:o.total}, note:function(o){var n=cpfNote(o);return n==null?-1:n},
    taille:function(o){return o.l.t}, firme:function(o){return o.f.nom.toLowerCase()+' '+o.p.nom.toLowerCase()},
    activation:function(o){return Number(o.l.activation)||0},
    coh:function(o){var c=cpfCohCat(o.l.coherence);return c==='aucune'?0:c==='souple'?1:2},
    dd:function(o){return o.l.dd||0}, split:function(o){return cpfSplitNum(o.l.split)},
    news:function(o){return cpfNewsCat(o.l.news)==='ok'?0:1}
  }[t.k]||function(o){return 0};
  return L.slice().sort(function(a,b){
    var x=cle(a),y=cle(b);
    if(x<y)return -s; if(x>y)return s;
    return a.l.t-b.l.t||(a.total||0)-(b.total||0);
  });
}

/* ─── Petits morceaux ─── */
function cpfLogo(f,cls){
  return '<span class="cpf-logo '+(cls||'')+'">'+(f.logo?'<img src="'+esc(f.logo)+'" alt="" loading="lazy">'
    :'<b>'+esc(String(f.nom||'?').replace(/[^A-Za-z0-9]/g,'').slice(0,2).toUpperCase())+'</b>')+'</span>';
}
function cpfPlatLogos(ids){
  return '<span class="cpf-plats">'+(ids||[]).map(function(id){
    var p=cpfPlateforme(id);
    return '<span class="cpf-plat" data-tip="'+esc(p.nom)+'">'+(p.logo?'<img src="'+esc(p.logo)+'" alt="'+esc(p.nom)+'">':'<b>'+esc(p.nom.slice(0,2))+'</b>')+'</span>';
  }).join('')+'</span>';
}
function cpfDDHTML(type,dd){
  var t=String(type||'').toUpperCase();
  return '<span class="cpf-dd"><i class="cpf-ddt dd-'+esc(t.toLowerCase())+'">'+esc(t==='TRAIL'?'TRAIL':t)+'</i>'+(dd!=null?'<b>'+cpfUSD(dd)+'</b>':'')+'</span>';
}
function cpfAnneau(n,cls){
  if(n==null||n===''){return '<span class="cpf-ring vide '+(cls||'')+'" data-tip="Pas encore noté">—</span>'}
  n=Math.max(0,Math.min(10,+n));
  var c=n>=8?'haut':n>=6?'moyen':'bas', C=2*Math.PI*15, o=C*(1-n/10);
  return '<span class="cpf-ring '+c+' '+(cls||'')+'" data-tip="Note '+n+'/10"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="tr"/>'
    +'<circle cx="18" cy="18" r="15" class="fi" stroke-dasharray="'+C.toFixed(2)+'" stroke-dashoffset="'+o.toFixed(2)+'"/></svg><b>'+(n%1?n.toFixed(1):n)+'</b></span>';
}
/* Une remise relevée sans code public (codeCache) : le code arrive plus tard. */
function cpfSansCode(l){return l&&l.codeCache?'Code à venir':'Sans code'}
function cpfCode(code,remise,l){
  if(!code)return cpfPromoActive(l)?'<span class="cpf-mu cpf-avenir">'+cpfSansCode(l)+'</span>':'<span class="cpf-mu">—</span>';
  return '<button type="button" class="cpf-code" onclick="event.stopPropagation();cpfCopier(\''+cpfJs(code)+'\')" data-tip="Copier le code'+(remise?' · '+esc(remise):'')+'">'
    +esc(code)+'<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="8" height="8" rx="1.5"/><path d="M3 10V4a1 1 0 0 1 1-1h6"/></svg></button>';
}
function cpfCopier(code){
  var ok=function(){if(typeof sfToast==='function')sfToast('Code '+code+' copié')};
  // Quelle firme ? La première dont une formule porte ce code.
  var fc=(cpfDonnees().firmes||[]).find(function(f){return (f.evals||[]).some(function(p){return (p.tailles||[]).some(function(l){return l.code===code})})});
  if(typeof cpfCompter==='function')cpfCompter('code',fc?fc.id:'_');
  try{navigator.clipboard.writeText(code).then(ok,ok)}catch(e){ok()}
}
function cpfPrixHTML(l){
  var p=cpfPrix(l), promo=cpfPromoActive(l);
  if(p==null)return '<span class="cpf-mu">—</span>';
  return '<span class="cpf-px'+(promo?' promo':'')+'"><b>'+cpfUSD(p,2)+'</b>'+(promo&&l.prix!=null?'<s>'+cpfUSD(l.prix)+'</s>':'')+'</span>';
}
function cpfActHTML(a){
  if(a==null||a==='')return '<span class="cpf-mu">—</span>';
  return Number(a)>0?'<span class="cpf-act pay">'+cpfUSD(a)+'</span>':'<span class="cpf-act free">Gratuite</span>';
}
function cpfPastille(t,cls){return '<span class="cpf-pill '+(cls||'')+'">'+esc(t)+'</span>'}

/* ─── La vue ─── */
function renderComparateur(){
  var host=document.getElementById('cpf-host'); if(!host)return;
  cpfCharger();
  if(typeof cpfCompter==='function')cpfCompter('vue','comparateur');
  if(cpf.vue!=='liste')cpfPortail('');
  if(cpf.vue==='guide'&&cpfFirme(cpf.guide)){host.innerHTML=cpfGuideHTML(cpfFirme(cpf.guide));cpfGuideApres();return}
  if(cpf.vue==='guides'){host.innerHTML=cpfTeteHTML()+cpfGuidesHTML();return}
  host.innerHTML=cpfTeteHTML()+cpfListeHTML();
  cpfPortail(cpf.modal&&cpf.vue==='liste'?cpfModalHTML():'');
}
/* La fenêtre de comparaison vit au niveau du body : dans la vue, elle passerait
   sous la barre latérale et la barre du haut. */
function cpfPortail(html){
  var el=document.getElementById('cpf-portail');
  if(!el){if(!html)return;el=document.createElement('div');el.id='cpf-portail';el.className='cpf-zone';el.setAttribute('data-casse','non');document.body.appendChild(el)}
  el.innerHTML=html;
  document.documentElement.classList.toggle('cpf-bloque',!!html);
}
function cpfAller(vue,id){
  cpf.vue=vue; if(id!=null)cpf.guide=id; cpf.menu='';
  if(vue==='guide'&&typeof cpfCompter==='function')cpfCompter('guide',cpf.guide);
  if(vue!=='liste'){cpf.cmp=false;cpf.modal=false}
  renderComparateur(); window.scrollTo(0,0);
}
function cpfBandeau(){
  // La promo officielle qui se termine le plus tôt, dans les 21 jours.
  var auj=cpfAujourdhui(), best=null;
  cpfFirmes().forEach(function(f){(f.evals||[]).forEach(function(p){(p.tailles||[]).forEach(function(l){
    if(!cpfPromoActive(l)||!l.fin)return; var d=cpfFinDate(l.fin); var j=Math.round((Date.parse(d)-Date.parse(auj))/864e5);
    if(j<=21&&(!best||d<best.d))best={d:d,j:j,f:f};
  })})});
  return best;
}
function cpfMaj(){
  var m='';cpfFirmes().forEach(function(f){if(f.majLe&&f.majLe>m)m=f.majLe});return m||cpfDonnees().releve||'';
}
function cpfTeteHTML(){
  var b=cpfBandeau(), maj=cpfMaj();
  return '<div class="cpf-top" data-casse="non">'
    +'<div class="cpf-seg" role="tablist">'
      +'<button type="button" role="tab" aria-selected="'+(cpf.vue==='liste')+'" class="'+(cpf.vue==='liste'?'on':'')+'" onclick="cpfAller(\'liste\')">Comparateur</button>'
      +'<button type="button" role="tab" aria-selected="'+(cpf.vue==='guides')+'" class="'+(cpf.vue==='guides'?'on':'')+'" onclick="cpfAller(\'guides\')">Guides</button>'
    +'</div>'
    +(b?'<button type="button" class="cpf-promo-band" onclick="cpfAller(\'guide\',\''+cpfJs(b.f.id)+'\')"><b>'+(b.j<=0?'Dernier jour':'J-'+b.j)+'</b>Fin de promo le '+esc(cpfDateCourte(b.d))+' · '+esc(b.f.nom)+'</button>':'')
    +'<span class="cpf-maj">'+(maj?'Mis à jour le '+esc(cpfDateCourte(maj)):'')+'</span>'
  +'</div>';
}

function cpfListeHTML(){
  var on=cpf.onglet, base=cpfOffres(on), L=cpfTrier(cpfFiltrer(base,on),on);
  var tris=on==='fin'
    ?[['firme','Propfirm'],['taille','Taille'],['coh','Cohérence'],['dd','Drawdown'],['split','Profit split'],['news','News']]
    :[['prix','Prix'],['note','Note'],['taille','Taille'],['firme','Propfirm'],['activation','Activation']];
  var t=cpf.tri[on], nbF=cpfNbFiltres();
  var h='<div class="cpf" data-casse="non">'
    +'<div class="cpf-panneau"><div class="cpf-bar">'
      +'<div class="cpf-tabs" role="tablist" aria-label="Phase">'
        +'<button type="button" role="tab" class="'+(on==='eval'?'on':'')+'" aria-selected="'+(on==='eval')+'" onclick="cpfOnglet(\'eval\')">Éval</button>'
        +'<button type="button" role="tab" class="'+(on==='fin'?'on':'')+'" aria-selected="'+(on==='fin')+'" onclick="cpfOnglet(\'fin\')">Financé</button>'
      +'</div>'
      +'<div class="cpf-count"><b>'+L.length+'</b><span>/ '+base.length+' comptes</span></div>'
      +(on==='eval'?'<button type="button" class="cpf-btn '+(cpf.cmp?'gold':'dark')+'" onclick="cpfModeComparer()"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 5h10M9 2l3 3-3 3M14 11H4M7 8l-3 3 3 3"/></svg>'+(cpf.cmp?'Quitter la comparaison':'Comparer')+'</button>':'')
      +'<button type="button" class="cpf-btn ghost" onclick="cpfReset()"'+(nbF?'':' disabled')+'>Réinitialiser</button>'
      +'<label class="cpf-search"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg><input type="text" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="Chercher une firme…" value="'+esc(cpf.q)+'" oninput="cpfChercher(this.value)" aria-label="Chercher une firme ou une formule"></label>'
      +'<div class="cpf-sort"><span>Trier par</span>'+tris.map(function(x){
        return '<button type="button" class="'+(t.k===x[0]?'on':'')+'" onclick="cpfTri(\''+x[0]+'\')">'+x[1]+(t.k===x[0]?'<i>'+(t.s>0?'▲':'▼')+'</i>':'')+'</button>';
      }).join('')+'</div>'
    +'</div>'
    +cpfFiltresHTML(on,base)
    +'<div class="cpf-table cpf-'+on+(cpf.cmp?' cmp':'')+'" role="table" aria-label="Comptes '+(on==='fin'?'financés':"d'évaluation")+'">'
      +cpfEnteteHTML(on)
      +(L.length?L.map(function(o){return on==='fin'?cpfLigneFin(o):cpfLigneEval(o)}).join('')
        :'<div class="cpf-vide">Aucun compte ne correspond à ces filtres.<button type="button" class="cpf-btn ghost" onclick="cpfReset()">Tout afficher</button></div>')
    +'</div></div>'
    +(L.length?'<p class="cpf-pied">'+L.length+' compte'+(L.length>1?'s':'')+' · prix publics des firmes, codes officiels uniquement · à vérifier sur le site de la firme avant d’acheter</p>':'')
    +(cpf.cmp?cpfSelBarHTML():'')
  +'</div>';
  return h;
}
function cpfNbFiltres(){
  var n=0, f=cpf.f[cpf.onglet]||{};
  Object.keys(f).forEach(function(k){var v=f[k];if(Array.isArray(v)?v.length:v)n++});
  if(cpf.onglet==='eval'&&(cpf.preset||parseFloat(cpf.prixMax)>0))n++;
  if(cpf.q.trim())n++;
  return n;
}
function cpfFiltresHTML(on,base){
  var defs=cpfDefs(on), f=cpf.f[on]||{};
  var h='<div class="cpf-filters">';
  if(on==='eval'){
    var bp=cpfFiltrer(base,on,'preset');
    h+='<div class="cpf-presets">'+CPF_PRESETS.map(function(p){
      var n=bp.filter(p.t).length;
      return '<button type="button" class="cpf-chip'+(cpf.preset===p.k?' on':'')+'" onclick="cpfPreset(\''+p.k+'\')">'+esc(p.l)+'<i>'+n+'</i></button>';
    }).join('')+'</div>';
  }
  h+='<div class="cpf-fmenus">';
  defs.forEach(function(d){
    var val=f[d.k], nb=d.multi?(val||[]).length:(val?1:0);
    var open=cpf.menu===d.k;
    h+='<div class="cpf-fm'+(open?' open':'')+'">'
      +'<button type="button" class="cpf-fm-b'+(nb?' on':'')+'" aria-expanded="'+open+'" onclick="cpfMenu(\''+d.k+'\',event)">'+esc(d.l)+(nb?'<i>'+(d.multi?nb:'1')+'</i>':'')+'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg></button>';
    if(open){
      var bs=cpfFiltrer(base,on,d.k);
      h+='<div class="cpf-pop" role="dialog" aria-label="'+esc(d.l)+'" onclick="event.stopPropagation()">';
      if(!d.multi)h+=cpfOpt(d,'',(val?'':'on'),'Tout',bs.length);
      d.o.forEach(function(o){
        var n=bs.filter(function(x){var v=d.v(x);return Array.isArray(v)?v.indexOf(o[0])>=0:String(v)===String(o[0])}).length;
        if(d.taille&&!n&&!(val||[]).some(function(x){return String(x)===String(o[0])}))return;
        var sel=d.multi?(val||[]).some(function(x){return String(x)===String(o[0])}):String(val)===String(o[0]);
        h+=cpfOpt(d,o[0],sel?'on':'',o[1],n,o[2]);
      });
      h+='</div>';
    }
    h+='</div>';
  });
  if(on==='eval'){
    h+='<label class="cpf-pmax'+(parseFloat(cpf.prixMax)>0?' on':'')+'"><span>Prix max</span><input type="text" inputmode="numeric" autocomplete="off" placeholder="$" value="'+esc(cpf.prixMax)+'" onchange="cpfPrixMax(this.value)" aria-label="Prix maximum en dollars"></label>';
  }
  h+='</div></div>';
  return h;
}
function cpfOpt(d,v,cls,lab,n,firme){
  var js='cpfFiltre(\''+d.k+'\',\''+cpfJs(v)+'\')';
  return '<button type="button" class="cpf-opt '+cls+(n?'':' zero')+'" onclick="'+js+'">'
    +(d.multi?'<span class="cpf-box" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8.5 6.5 12 13 4.5"/></svg></span>':'<span class="cpf-radio" aria-hidden="true"></span>')
    +(firme?cpfLogo(firme,'xs'):d.taille?'<i class="cpf-dot '+cpfTailleCls(+v)+'"></i>':'')
    +'<span class="cpf-opt-l">'+esc(lab)+'</span><i class="cpf-opt-n">'+n+'</i></button>';
}
function cpfEnteteHTML(on){
  if(on==='fin')return '<div class="cpf-tr cpf-th" role="row"><span></span><span>Propfirm</span><span>Taille</span><span>Cohérence</span><span>Drawdown financé</span><span>Profit split</span><span>Payout cap</span><span>Fréquence</span><span>News</span></div>';
  return '<div class="cpf-tr cpf-th" role="row"><span></span><span>Propfirm</span><span>Taille</span><span>Prix</span><span>Code promo</span><span>Activation</span><span>Plateforme</span><span>Drawdown</span><span>Objectif</span><span>Note</span></div>';
}
function cpfCelFirme(o){
  return '<div class="cpf-c-firm" data-l="">'+cpfLogo(o.f)
    +'<span><button type="button" class="cpf-nom" onclick="event.stopPropagation();cpfAller(\'guide\',\''+cpfJs(o.f.id)+'\')" data-tip="Voir le guide '+esc(o.f.nom)+'">'+esc(o.p.nom)+(o.p.type==='direct'?' <em class="cpf-direct">Direct</em>':'')+'</button>'
    +'<small><span>'+esc(o.f.nom)+'</span>'+cpfDrapeau(o.f.pays)+(o.f.annee?'<span>'+o.f.annee+'</span>':'')+'</small></span></div>';
}
function cpfCelTaille(t){return '<div class="cpf-c-t" data-l="Taille"><i class="cpf-dot '+cpfTailleCls(t)+'"></i>'+cpfK(t)+'</div>'}
function cpfTete(o){
  var idx=cpf.sel.indexOf(o.id);
  if(cpf.cmp)return '<span class="cpf-pick'+(idx>=0?' on':'')+'" aria-hidden="true">'+(idx>=0?'ABCD'[idx]:'')+'</span>';
  return '<span class="cpf-chev'+(cpf.ouv===o.id?' on':'')+'" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4 6l4 4 4-4"/></svg></span>';
}
function cpfLigneEval(o){
  var l=o.l, ouv=cpf.ouv===o.id&&!cpf.cmp, sel=cpf.sel.indexOf(o.id)>=0;
  var h='<div class="cpf-tr cpf-row'+(ouv?' ouv':'')+(sel?' sel':'')+'" role="row" tabindex="0" onclick="cpfClicLigne(\''+cpfJs(o.id)+'\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();cpfClicLigne(\''+cpfJs(o.id)+'\')}" aria-expanded="'+ouv+'">'
    +'<div class="cpf-c-h">'+cpfTete(o)+'</div>'
    +cpfCelFirme(o)+cpfCelTaille(l.t)
    +'<div data-l="Prix">'+cpfPrixHTML(l)+'</div>'
    +'<div data-l="Code promo">'+cpfCode(cpfPromoActive(l)?l.code:'',l.remise,l)+'</div>'
    +'<div data-l="Activation">'+cpfActHTML(l.activation)+'</div>'
    +'<div data-l="Plateforme">'+cpfPlatLogos(l.plateformes)+'</div>'
    +'<div data-l="Drawdown">'+cpfDDHTML(l.ddType,l.dd)+'</div>'
    +'<div data-l="Objectif" class="cpf-num">'+(l.objectif!=null?cpfUSD(l.objectif):'<span class="cpf-mu">—</span>')+'</div>'
    +'<div data-l="Note">'+cpfAnneau(cpfNote(o))+'</div>'
  +'</div>';
  if(ouv){
    var c=l.constance==null||l.constance>=100?'Aucune':l.constance+' %';
    h+='<div class="cpf-det" role="row"><div class="cpf-det-g">'
      +cpfKV('Daily Loss Limit',l.dll?cpfUSD(l.dll):'Aucune')
      +cpfKV('Sizing',l.sizing||'—')
      +cpfKV('Constance',c)
      +cpfKV('Jours minimum',l.jours!=null?String(l.jours):'—')
      +cpfKV('Scalping',o.f.scalping||'—')
      +cpfKV('Max comptes',o.f.comptesMax||(l.comptesMax?String(l.comptesMax):'—'))
      +cpfKV('Licence fournie',l.licence||'—')
      +cpfKV('Bonds',l.bonds?'Autorisés':'Non')
      +cpfKV('Total tout compris',o.total!=null?cpfUSD(o.total,2):'—','fort')
      +(cpfPromoActive(l)&&l.remise?cpfKV('Promo',l.remise+(l.fin?' · jusqu’au '+l.fin:'')+(l.code?'':' · '+cpfSansCode(l).toLowerCase())):'')
    +'</div><div class="cpf-det-a">'
      +'<button type="button" class="cpf-btn dark" onclick="cpfAller(\'guide\',\''+cpfJs(o.f.id)+'\')">Lire le guide '+esc(o.f.nom)+'</button>'
      +(cpfUrl(o.f.lien||o.f.site)?'<a class="cpf-btn ghost" href="'+esc(cpfUrl(o.f.lien||o.f.site))+'" target="_blank" rel="noopener" onclick="cpfCompter&&cpfCompter(\'site\',\''+cpfJs(o.f.id)+'\')">Site officiel ↗</a>':'')
    +'</div></div>';
  }
  return h;
}
function cpfLigneFin(o){
  var l=o.l, ouv=cpf.ouv===o.id;
  var coh=cpfCohCat(l.coherence), sp=cpfSplitCat(l.split), nw=cpfNewsCat(l.news);
  var h='<div class="cpf-tr cpf-row'+(ouv?' ouv':'')+'" role="row" tabindex="0" onclick="cpfClicLigne(\''+cpfJs(o.id)+'\')" onkeydown="if(event.key===\'Enter\'){cpfClicLigne(\''+cpfJs(o.id)+'\')}" aria-expanded="'+ouv+'">'
    +'<div class="cpf-c-h">'+cpfTete(o)+'</div>'
    +cpfCelFirme(o)+cpfCelTaille(l.t)
    +'<div data-l="Cohérence">'+cpfPastille(cpfCohCourt(l.coherence),coh==='aucune'?'ok':coh==='stricte'?'bad':'warn').replace('<span ','<span data-tip="'+esc(l.coherence||'')+'" ')+'</div>'
    +'<div data-l="Drawdown financé">'+cpfDDHTML(l.ddType,l.dd)+'</div>'
    +'<div data-l="Profit split">'+cpfPastille(cpfSplitPastille(l.split),sp==='90'||sp==='prog'?'ok':'neutre').replace('<span ','<span data-tip="'+esc(l.split)+'" ')+'</div>'
    +'<div data-l="Payout cap" class="cpf-txt">'+esc(l.cap||'—')+'</div>'
    +'<div data-l="Fréquence" class="cpf-txt"><svg class="cpf-ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.5-3.5M13 3v2.5h-2.5"/></svg>'+esc(l.frequence||'—')+'</div>'
    +'<div data-l="News">'+cpfPastille((nw==='ok'?'✓ ':'⦸ ')+(nw==='ok'?'Autorisées':'Restreintes'),nw==='ok'?'ok':'bad').replace('<span ','<span data-tip="'+esc(l.news)+'" ')+'</div>'
  +'</div>';
  if(ouv){
    h+='<div class="cpf-det" role="row"><div class="cpf-det-g">'
      +cpfKV('Cohérence',l.coherence||'—')+cpfKV('Buffer',l.buffer||'—')+cpfKV('DLL financé',l.dll||'—')
      +cpfKV('Sizing différent',l.sizing||'—')+cpfKV('Modèle de payout',CPF_MODELES[l.modele]||l.modele||'—')
      +cpfKV('Profit split',l.split||'—')+cpfKV('Payout cap',l.cap||'—')+cpfKV('News',l.news||'—')
    +'</div><div class="cpf-det-a"><button type="button" class="cpf-btn dark" onclick="cpfAller(\'guide\',\''+cpfJs(o.f.id)+'\')">Lire le guide '+esc(o.f.nom)+'</button></div></div>';
  }
  return h;
}
function cpfKV(k,v,cls){return '<div class="cpf-kv '+(cls||'')+'"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>'}

/* ─── Actions ─── */
function cpfOnglet(o){cpf.onglet=o;cpf.ouv='';cpf.menu='';if(o==='fin'){cpf.cmp=false;cpf.modal=false}renderComparateur()}
function cpfTri(k){var t=cpf.tri[cpf.onglet];if(t.k===k)t.s=-t.s;else{t.k=k;t.s=(k==='note'||k==='split')?-1:1}renderComparateur()}
function cpfMenu(k,e){if(e)e.stopPropagation();cpf.menu=cpf.menu===k?'':k;renderComparateur()}
function cpfFiltre(k,v){
  var on=cpf.onglet, f=cpf.f[on]=cpf.f[on]||{}, d=cpfDefs(on).find(function(x){return x.k===k});
  if(d.multi){
    var a=(f[k]||[]).slice(), i=a.findIndex(function(x){return String(x)===String(v)});
    if(i>=0)a.splice(i,1);else a.push(d.taille?+v:v);
    f[k]=a;
  }else{f[k]=f[k]===v?'':v;cpf.menu=''}
  cpf.ouv='';renderComparateur();
}
function cpfPreset(k){cpf.preset=cpf.preset===k?'':k;var p=CPF_PRESETS.find(function(x){return x.k===k});if(cpf.preset&&p)cpf.tri.eval={k:p.tri.k,s:p.tri.s};renderComparateur()}
function cpfPrixMax(v){cpf.prixMax=String(v||'').replace(/[^\d.]/g,'');renderComparateur()}
var cpfQT=0;
function cpfChercher(v){cpf.q=v;clearTimeout(cpfQT);cpfQT=setTimeout(function(){
  var a=document.activeElement, pos=a&&a.selectionStart;renderComparateur();
  var i=document.querySelector('#cpf-host .cpf-search input');if(i){i.focus();try{i.setSelectionRange(pos,pos)}catch(e){}}
},180)}
function cpfReset(){cpf.f[cpf.onglet]={};cpf.preset='';cpf.prixMax='';cpf.q='';cpf.menu='';renderComparateur()}
function cpfClicLigne(id){
  if(cpf.cmp){
    var i=cpf.sel.indexOf(id);
    if(i>=0)cpf.sel.splice(i,1);
    else if(cpf.sel.length<4)cpf.sel.push(id);
    else if(typeof sfToast==='function')sfToast('4 comptes maximum');
  }else cpf.ouv=cpf.ouv===id?'':id;
  renderComparateur();
}
function cpfModeComparer(){cpf.cmp=!cpf.cmp;cpf.ouv='';if(!cpf.cmp){cpf.sel=[];cpf.modal=false}renderComparateur()}
document.addEventListener('click',function(e){
  if(cpf.menu&&!(e.target.closest&&e.target.closest('.cpf-fm'))){cpf.menu='';if(typeof currentView!=='undefined'&&currentView==='comparateur')renderComparateur()}
});
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape'||typeof currentView==='undefined'||currentView!=='comparateur')return;
  if(cpf.modal){cpf.modal=false;renderComparateur()}else if(cpf.menu){cpf.menu='';renderComparateur()}
});

/* ─── Comparer : jusqu'à 4 comptes, A B C D ─── */
function cpfSelOffres(){
  var tous=cpfOffres('eval');
  return cpf.sel.map(function(id){return tous.find(function(o){return o.id===id})}).filter(Boolean);
}
function cpfSelBarHTML(){
  var S=cpfSelOffres(), slots='';
  for(var i=0;i<4;i++){
    var o=S[i];
    slots+=o?'<div class="cpf-slot"><b class="cpf-slot-l">'+'ABCD'[i]+'</b>'+cpfLogo(o.f,'sm')
      +'<span><em>'+esc(o.f.nom)+'</em>'+esc(o.p.nom)+'<strong>'+cpfUSD(o.total,2)+' · '+cpfK(o.l.t)+'</strong></span>'
      +'<button type="button" class="cpf-x" onclick="cpfClicLigne(\''+cpfJs(o.id)+'\')" aria-label="Retirer">×</button></div>'
      :'<div class="cpf-slot vide"><b class="cpf-slot-l">'+'ABCD'[i]+'</b><span>'+(i<2?'Choisis un compte':'Optionnel')+'</span></div>';
  }
  var ecart='';
  if(S.length>=2){var px=S.map(function(o){return o.total||0});ecart='<span class="cpf-ecart">écart '+cpfUSD(Math.max.apply(null,px)-Math.min.apply(null,px),2)+'</span>'}
  return '<div class="cpf-selbar" role="region" aria-label="Comparaison">'+slots
    +'<div class="cpf-sel-a"><span>'+S.length+'/4 sélectionnés</span>'+ecart
    +'<button type="button" class="cpf-btn gold" onclick="cpfModal(true)"'+(S.length<2?' disabled':'')+'>Comparer →</button>'
    +'<button type="button" class="cpf-x" onclick="cpfModeComparer()" aria-label="Quitter la comparaison">×</button></div></div>';
}
function cpfModal(v){cpf.modal=v;if(v&&typeof cpfCompter==='function')cpfCompter('cmp','n');renderComparateur()}
function cpfModalHTML(){
  var S=cpfSelOffres(); if(S.length<2)return '';
  var mini=function(f){var v=S.map(f).filter(function(x){return x!=null});return v.length?Math.min.apply(null,v):null};
  var maxi=function(f){var v=S.map(f).filter(function(x){return x!=null});return v.length?Math.max.apply(null,v):null};
  var L=[
    ['Prix tout compris',function(o){return cpfUSD(o.total,2)},function(o){return o.total},'min'],
    ['Prix de l’évaluation',function(o){return cpfUSD(cpfPrix(o.l),2)},function(o){return cpfPrix(o.l)},'min'],
    ['Prix sans promo',function(o){return cpfUSD(o.l.prix)}],
    ['Code promo',function(o){return cpfPromoActive(o.l)?(o.l.code||cpfSansCode(o.l))+(o.l.remise?' · '+o.l.remise:''):'—'}],
    ['Activation',function(o){return Number(o.l.activation)>0?cpfUSD(o.l.activation):'Gratuite'},function(o){return Number(o.l.activation)||0},'min'],
    ['Drawdown',function(o){return (o.l.ddType||'')+' · '+cpfUSD(o.l.dd)},function(o){return o.l.dd},'max'],
    ['Objectif',function(o){return cpfUSD(o.l.objectif)},function(o){return o.l.objectif},'min'],
    ['Daily Loss Limit',function(o){return o.l.dll?cpfUSD(o.l.dll):'Aucune'}],
    ['Constance',function(o){return o.l.constance==null||o.l.constance>=100?'Aucune':o.l.constance+' %'}],
    ['Jours minimum',function(o){return o.l.jours!=null?String(o.l.jours):'—'},function(o){return o.l.jours},'min'],
    ['Sizing',function(o){return o.l.sizing||'—'}],
    ['Plateformes',function(o){return (o.l.plateformes||[]).map(function(p){return cpfPlateforme(p).nom}).join(', ')||'—'}],
    ['Licence fournie',function(o){return o.l.licence||'—'}],
    ['Max comptes',function(o){return o.f.comptesMax||String(o.l.comptesMax||'—')}],
    ['Scalping',function(o){return o.f.scalping||'—'}],
    ['Bonds',function(o){return o.l.bonds?'Autorisés':'Non'}],
    ['Note',function(o){var n=cpfNote(o);return n!=null?n+'/10':'—'},function(o){return cpfNote(o)},'max']
  ];
  var rows=L.map(function(r){
    var vals=S.map(r[1]), same=vals.every(function(v){return v===vals[0]});
    if(cpf.diff&&same)return '';
    var best=r[2]?(r[3]==='min'?mini(r[2]):maxi(r[2])):null;
    return '<tr'+(same?' class="same"':'')+'><th>'+esc(r[0])+'</th>'+S.map(function(o,i){
      var b=!same&&best!=null&&r[2](o)===best;
      return '<td class="'+(b?'best':'')+'">'+esc(vals[i])+'</td>';
    }).join('')+'</tr>';
  }).join('');
  return '<div class="cpf-modal" role="dialog" aria-modal="true" aria-label="Comparaison des comptes" onclick="if(event.target===this)cpfModal(false)">'
    +'<div class="cpf-modal-in">'
    +'<div class="cpf-modal-h"><h3>Comparaison</h3>'
      +'<button type="button" role="switch" aria-checked="'+cpf.diff+'" class="cpf-sw'+(cpf.diff?' on':'')+'" onclick="cpf.diff=!cpf.diff;renderComparateur()"><i aria-hidden="true"></i><span>Seulement les différences</span></button>'
      +'<button type="button" class="cpf-x" onclick="cpfModal(false)" aria-label="Fermer">×</button></div>'
    +'<div class="cpf-modal-s"><table class="cpf-cmp"><thead><tr><th></th>'+S.map(function(o,i){
      return '<th><div class="cpf-cmp-h"><b class="cpf-slot-l">'+'ABCD'[i]+'</b>'+cpfLogo(o.f,'sm')+'<span><em>'+esc(o.f.nom)+'</em>'+esc(o.p.nom)+' · '+cpfK(o.l.t)+'</span></div></th>';
    }).join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>'
    +'<p class="cpf-modal-n">En vert : le meilleur de la ligne. Les règles changent souvent : vérifie sur le site de la firme avant d’acheter.</p>'
    +'</div></div>';
}

/* ─── Les bulles d'aide : dessinées ici, pas celles du navigateur (title) ─── */
(function(){
  var b=null,cible=null;
  function cache(){cible=null;if(b)b.classList.remove('on')}
  document.addEventListener('mouseover',function(e){
    var t=e.target.closest&&e.target.closest('[data-tip]');
    if(!t){cache();return}
    if(t===cible)return; cible=t;
    if(!b){b=document.createElement('div');b.className='cpf-tip';b.setAttribute('role','tooltip');document.body.appendChild(b)}
    b.textContent=t.getAttribute('data-tip');b.classList.add('on');
    var r=t.getBoundingClientRect(),w=b.offsetWidth,h=b.offsetHeight;
    var x=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2)),y=r.top-h-8;if(y<8)y=r.bottom+8;
    b.style.left=x+'px';b.style.top=y+'px';
  });
  document.addEventListener('scroll',cache,true);
  document.addEventListener('mousedown',cache);
})();
