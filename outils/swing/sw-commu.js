/* ═══ MINOTOR — LA COMMUNAUTÉ EN MODE SWING (outils/swing/sw-commu.js, avec sw-commu.css) ═══
   Demande de l'utilisateur (18 octobre 2026) : « finaliser toutes les sections pour le swing ». En Swing, on partage une
   position comme on partage une séance en scalping (outils/communaute/publier.js, fil.js, explorer.js : leurs fonctions
   sont enveloppées ici, une déclaration plus tardive remplaçant la globale ; le mode Scalping ne change pas).
   1. Le compositeur, en Swing : la pièce jointe « Position » remplace « Séance » — tes positions clôturées des 90 derniers
      jours (swgFermees de sw-commun.js : l'actif, le sens, l'entrée → la sortie, la tenue, le R, le net ; la plus récente
      pas encore partagée choisie d'office) et l'aperçu de la publication, avec le graphique daily de l'actif autour de la position (les bougies
      daily du contrat continu, api/serie 1A comme le cockpit ; l'entrée et la sortie marquées, le stop et les cibles en
      lignes). « Dans » se pose sur « Position ».
   2. La publication porte cat:'position' et sp, la position : {id, sym, nom, y (le symbole d'un autre actif), sens, qty,
      nc (ses comptes), de, hDe, iso, h, e, s, st (le stop de départ, celui du R), sb (le stop à la clôture s'il a bougé),
      c (les cibles : des nombres), R, net, n (les nuits), we (les week-ends), m (la sortie), th (la thèse, courte)} — jamais
      un tableau dans un tableau. Refusée par les règles Firestore, elle part dans l'enveloppe du texte comme les autres
      champs (cmEnvTexte : « ~ » devant le JSON) : l'ancienne version ne lit que le texte et l'image, jamais une fausse
      séance ; la version d'avant ce module, une « Analyse ». Le net d'une position publiée par le trader lui-même se montre
      (data-montant), jamais un autre montant. Elle compte dans social.partages (« pos:<id> »).
   3. L'affichage, dans les deux modes (tout le monde voit les positions des autres) : la carte .swm-c — l'actif et son sens
      en pastilles grises, l'entrée → la sortie et leurs dates, la tenue (« 6 nuits · 1 week-end »), le R en grand, le net,
      la sortie, la thèse ; le petit graphique daily immobile (monté quand on le voit) et « Agrandir » (la grande vue #cm-gv :
      la position, 3 mois ou 1 an, on zoome, les niveaux en R) ; sans bougies, l'échelle de la position. La tuile du mur et
      de la mosaïque (l'actif, le R, le sens) ; « Position » à côté de l'heure ; le pouls (« a partagé une position »).
   4. Le Fil en Swing : les sections Tout · Positions · Payouts · Analyses (Séances devient Positions) ; le raccourci de
      Positions (ta dernière position clôturée et « Partager ») ; ta semaine en positions dans le rail ; « Ta position » dans
      les stories, le compteur du pupitre en positions. En Scalping rien ne change (une position y est dans « Tout »).
   Comparer et le Classement ne changent pas. Rien de natif, aucun title ; le vert dit un gain, le rouge une perte, l'orange
   l'équilibre ; l'or reste à « Publier ». Test : outils/tests/swcommu.mjs. */

var SWM={g:[],src:{},obs:null,mode:null,pkTout:false,icOk:false,n:0,gvPer:'pos',av:{}};
// Les sections, et « Dans », du Scalping (celles de publier.js, gardées telles quelles) et du Swing.
var SWM_SECS_SC=CM_SECS, SWM_DANS_SC=CM_DANS;
var SWM_SECS_SW=[['tout','Tout','fil'],['positions','Positions','calques'],['payouts','Payouts','payout'],['analyses','Analyses','globe']];
var SWM_DANS_SW=[['position','Position','calques'],['payout','Payout','payout'],['macro','Analyse macro','globe'],['micro','Analyse micro','cible']];
CM_CATS.position={l:'Position',ic:'calques',sec:'positions'};
// Les calques : le symbole des positions (celui du cockpit, « layers »), au trait tant que les symboles façon SF ne sont pas là.
CM_IC.calques='<path d="M12 3.6l8.4 4.5-8.4 4.5-8.4-4.5z"/><path d="M3.6 12.1l8.4 4.5 8.4-4.5"/><path d="M3.6 15.9l8.4 4.5 8.4-4.5"/>';
if(!('spId' in sf))sf.spId=null;
var SWM_SORTIE={cible:'cible atteinte',stop:'stop touché',invalid:'thèse invalidée',main:'à la main'};

/* ══════════ 1. Petits outils ══════════ */
function swmSwing(){return typeof jdMode==='function'&&jdMode()==='swing'}
function swmTon(v){return v==null||!isFinite(v)?'':v>0?'pos':v<0?'neg':'swm-nul'}
function swmR(v){return v==null||!isFinite(v)?'—':(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(1).replace('.',',')+' R'}
function swmUsd(v){return v==null||!isFinite(v)?'—':swUsd(v,true)}
function swmSens(o){return o.sens==='short'?'Short':'Long'}
function swmTenue(o){
  var t=o.n==null?'':o.n<=0?'Dans la journée':swPlur(o.n,'nuit');
  if(o.we)t+=(t?' · ':'')+swPlur(o.we,'week-end');
  return t;
}
function swmIcones(){
  if(SWM.icOk||typeof JD_SF!=='object'||!JD_SF||!JD_SF.layers)return;
  SWM.icOk=true;
  // Comme outils/apple/apple-icones.js : le symbole intérieur à 88 % de la case de 24.
  CM_IC.calques='<svg class="jd-sfi" x="1.44" y="1.44" width="21.12" height="21.12" style="width:21.12px;height:21.12px" viewBox="0 0 56 56"><path class="jd-sfp" d="'+JD_SF.layers+'"/></svg>';
}
function swmDeja(id){return (socProfil().partages||[]).indexOf('pos:'+id)>=0}

/* ══════════ 2. Les positions : ma liste, ce que la publication emporte, ce qu'on en relit ══════════ */
// Mes positions clôturées des 90 derniers jours, de la plus récente (swgFermees : le net de ses comptes, son R, sa tenue).
// Seulement le réel (outils/demo/) : une position des seuls comptes démo ne se propose jamais ; une position copiée sur un
// compte réel et un compte démo n'emporte que sa part réelle (ses comptes réels, leur net).
function swmListe(d){
  d=d||(typeof getUserData==='function'?getUserData():null)||{};
  try{return swgFermees(d,{de:swPlus(swAuj(),-90),monde:'reel'})}catch(e){console.error('swing, communauté :',e);return []}
}
// La position jointe : celle demandée, sinon la plus récente pas encore partagée, sinon la plus récente.
function swmPoser(id){
  var L=swmListe(), x=L.filter(function(y){return y.id===id})[0]||L.filter(function(y){return !swmDeja(y.id)})[0]||L[0]||null;
  sf.spId=x?x.id:null;
  return x;
}
/* La position telle qu'elle part : des nombres et des textes courts ; un champ vide ne part pas (Firestore refuse undefined). */
function swmPayload(id){
  var x=swmListe().filter(function(y){return y.id===id})[0]; if(!x)return null;
  var p=x.p, I=swInst(p), num=function(v){v=Number(v);return isFinite(v)?Math.round(v*1e4)/1e4:null};
  var s0=swNum(+p.stop0)?+p.stop0:(swNum(+p.stop)?+p.stop:null), sF=swNum(+p.stop)?+p.stop:null;
  var o={id:String(x.id).slice(0,40),sym:String(p.sym||I.sym||'').slice(0,16),nom:String(I.nom||'').slice(0,60),sens:x.sens,qty:x.qty,
    de:x.de,hDe:x.hDe,iso:x.iso,h:x.h,e:num(p.entree),s:num(p.ferme&&p.ferme.prix),st:num(s0),
    c:(Array.isArray(p.cibles)?p.cibles:[]).map(Number).filter(swNum).slice(0,4).map(num),
    R:x.R==null||!isFinite(x.R)?null:Math.round(x.R*100)/100,net:x.net,n:x.nuits,we:x.we,m:x.motif,
    th:String(p.these||'').replace(/\s+/g,' ').trim().slice(0,200)};
  if(!I.fut&&I.y)o.y=String(I.y).slice(0,20);
  if(x.comptes.length>1)o.nc=x.comptes.length;
  if(sF!=null&&s0!=null&&Math.abs(sF-s0)>1e-9)o.sb=num(sF);
  Object.keys(o).forEach(function(k){var v=o[k];if(v==null||v===''||(typeof v==='number'&&!isFinite(v))||(Array.isArray(v)&&!v.length))delete o[k]});
  return o;
}
/* Ce qu'on relit d'une position publiée (le document d'un autre membre : rien n'y est cru sur parole). */
function swmLire(sp){
  if(!sp||typeof sp!=='object')return null;
  var n=function(v){if(v==null||v===''||typeof v==='boolean')return null;v=Number(v);return isFinite(v)?v:null};
  var jour=function(v){v=String(v||'').slice(0,10);var m=/^\d{4}-(\d{2})-(\d{2})$/.exec(v);return m&&+m[1]>=1&&+m[1]<=12&&+m[2]>=1&&+m[2]<=31?v:''};
  var hm=function(v){var m=/^(\d{1,2}):(\d{2})/.exec(String(v||''));return m&&+m[1]<24?swPad(+m[1])+':'+m[2]:''};
  var o={id:String(sp.id||'').slice(0,40),sym:String(sp.sym||'').slice(0,16),nom:String(sp.nom||'').slice(0,60),y:String(sp.y||'').slice(0,20),
    sens:sp.sens==='short'?'short':'long',qty:Math.max(1,Math.round(n(sp.qty)||1)),nc:Math.max(1,Math.round(n(sp.nc)||1)),
    de:jour(sp.de),hDe:hm(sp.hDe),iso:jour(sp.iso),h:hm(sp.h),e:n(sp.e),s:n(sp.s),st:n(sp.st),sb:n(sp.sb),
    c:(Array.isArray(sp.c)?sp.c:[]).map(n).filter(function(v){return v!=null}).slice(0,6),
    R:n(sp.R),net:n(sp.net),n:n(sp.n),we:Math.max(0,Math.round(n(sp.we)||0)),m:SWM_SORTIE[sp.m]?sp.m:'',th:String(sp.th||'').slice(0,240)};
  if(o.e==null||o.s==null||!o.iso)return null;
  if(!o.sym)o.sym=o.y||'?';
  if(o.de&&o.de>o.iso)o.de=o.iso;
  return o;
}
function swmSpDe(p){if(!p)return null;var E=cmEnv(p);return E.sp&&!E.pay&&!E.chal?swmLire(E.sp):null}
function swmCompoLu(){if(sf.att!=='position'||!sf.spId)return null;var P=swmPayload(sf.spId);return P?swmLire(P):null}
// L'actif : un contrat du CME (son marché et sa série daily), sinon le symbole Yahoo d'un autre actif.
function swmInst(o){
  var C=typeof SW_CT==='object'?SW_CT[o.sym]:null;
  if(C)return {fut:true,mk:C.c,court:o.sym,nom:o.nom||C.n,y:SW_MK[C.c]?SW_MK[C.c].y:null};
  return {fut:false,mk:null,court:o.sym,nom:o.nom||o.sym,y:o.y||(/^[A-Z0-9.^=\-]{1,12}$/.test(o.sym)?o.sym:'')};
}
// « mar. 8 sept. · 17:30 » (le jour de la semaine se retire quand la place manque).
function swmQuand(iso,h){return '<span class="swm-jw">'+SW_JOURS[swWd(iso)]+' </span>'+swDateC(iso)+(h?' · '+h:'')}
function swmQte(o,I){return swPlur(o.qty,I.fut?'contrat':'unité')+(o.nc>1?' × '+o.nc+' comptes':'')}

/* ══════════ 3. Ce que la publication montre ══════════ */
/* La carte d'une position. opt : pid (la publication), mini (un repartage : sans graphique), compo (l'aperçu du compositeur). */
function swmCarteHTML(o,opt){
  opt=opt||{};
  var I=swmInst(o), pid=opt.compo?'compo':String(opt.pid||''), sens=swmSens(o), qte=swmQte(o,I);
  var gros=!opt.mini&&!opt.compo&&pid;
  var tete='<div class="swm-h"><span class="swm-tk" aria-hidden="true">'+esc(I.court.slice(0,6))+'</span>'
    +'<div class="swm-ti"><b>'+esc(I.nom)+'</b><span><em class="swm-pl" data-lx="non">'+esc(I.court)+'</em><em class="swm-pl" data-lx="non">'+sens+'</em><span class="swm-q">'+esc(qte)+'</span></span></div>'
    +'<div class="swm-rr"><b class="'+swmTon(o.R!=null?o.R:o.net)+'">'+swmR(o.R)+'</b>'+(o.net!=null?'<em class="'+swmTon(o.net)+'">'+swmUsd(o.net)+'</em>':'')+'</div>'
    +(gros?'<button type="button" class="cm-rond swm-ag" onclick="event.stopPropagation();swmOuvrir(\''+esc(pid)+'\')" aria-label="Agrandir le graphique de la position" data-tip="Agrandir">'+cmI('agrandir')+'</button>':'')
  +'</div>';
  var nuits=o.n==null?'':o.n<=0?'Dans la journée':swPlur(o.n,'nuit');
  var io='<div class="swm-io">'
    +'<div class="swm-io-e"><span>Entrée</span><b>'+swPx(o.e,o.sym)+'</b><em>'+(o.de?swmQuand(o.de,o.hDe):'—')+'</em></div>'
    +'<div class="swm-io-f" aria-hidden="true"><svg viewBox="0 0 40 12"><path d="M1 6h36M32 1.5L37.5 6 32 10.5"/></svg>'+(nuits?'<em>'+nuits+'</em>':'')+(o.we?'<em>'+swPlur(o.we,'week-end')+'</em>':'')+'</div>'
    +'<div class="swm-io-s"><span>Sortie'+(o.m?' · '+SWM_SORTIE[o.m]:'')+'</span><b>'+swPx(o.s,o.sym)+'</b><em>'+swmQuand(o.iso,o.h)+'</em></div>'
  +'</div>'
  +'<span class="cm-sr">'+esc(sens+' '+I.court+', tenue '+(swmTenue(o)||'inconnue'))+'</span>';
  var corps;
  if(opt.mini)corps=swmEchelleHTML(o);
  else corps='<div class="swm-g" data-swm="'+esc(pid)+'" role="img" aria-label="'+esc(swmLabelGraphe(o,I))+'" ondblclick="event.stopPropagation()"><div class="swm-g-c"></div><span class="swm-g-e"></span></div>';
  var niv=swmNiveaux(o).filter(function(x){return x.k!=='ent'&&x.k!=='sor'});
  // Les niveaux en pastilles (« Agrandir » est le rond de l'en-tête, comme pour le graphique d'une séance).
  var faits=opt.mini?'':'<div class="swm-k">'+niv.map(function(x){return '<span class="swm-kv'+(x.k==='stop'?' stop':'')+'"><b>'+esc(x.l)+'</b>'+swPx(x.v,o.sym)+(x.r!=null?'<em>'+swmR(x.r)+'</em>':'')+'</span>'}).join('')+'</div>';
  var these=!opt.mini&&o.th?'<p class="swm-th"><span>La thèse</span>'+esc(o.th)+'</p>':'';
  return '<div class="swm-c'+(opt.mini?' mini':'')+'" data-montant="position">'+tete+io+corps+faits+these+'</div>';
}
function swmLabelGraphe(o,I){
  return 'Bougies daily du '+I.court+' autour de la position : entrée '+(o.de?'le '+swDateC(o.de)+' ':'')+'à '+swPx(o.e,o.sym)+', sortie le '+swDateC(o.iso)+' à '+swPx(o.s,o.sym)
    +(o.st!=null?', stop '+swPx(o.st,o.sym):'')+(o.c.length?', '+(o.c.length>1?'cibles ':'cible ')+o.c.map(function(v){return swPx(v,o.sym)}).join(', '):'');
}
/* Les niveaux d'une position, en R (le risque de départ : l'entrée au stop de départ). */
function swmNiveaux(o){
  var r0=o.st!=null&&o.st!==o.e?Math.abs(o.e-o.st):null, dir=o.sens==='short'?-1:1;
  var R=function(v){return r0?(v-o.e)*dir/r0:null};
  var L=[];
  if(o.st!=null)L.push({k:'stop',l:'Stop',v:o.st,r:R(o.st)});
  if(o.sb!=null)L.push({k:'sb',l:'Stop déplacé',v:o.sb,r:R(o.sb)});
  L.push({k:'ent',l:'Entrée',v:o.e,r:r0?0:null});
  o.c.forEach(function(v,i){L.push({k:'cib',l:o.c.length>1?'C'+(i+1):'Cible',v:v,r:R(v)})});
  L.push({k:'sor',l:'Sortie',v:o.s,r:o.R!=null?o.R:R(o.s)});
  return L;
}
/* L'échelle de la position : stop, entrée, cibles et sortie sur une piste ; la part de l'entrée à la sortie en vert ou en
   rouge (pleine) ; les étiquettes qui se chevaucheraient s'effacent (la sortie, l'entrée et le stop d'abord). */
function swmEchelleHTML(o,court){
  var V=[o.e,o.s].concat(o.st!=null?[o.st]:[]).concat(o.sb!=null?[o.sb]:[]).concat(o.c);
  var lo=Math.min.apply(null,V),hi=Math.max.apply(null,V),pad=(hi-lo)*.08||Math.abs(hi)*.002||1;lo-=pad;hi+=pad;
  var x=function(v){return Math.max(0,Math.min(100,(v-lo)/(hi-lo)*100))};
  var t=swmTon(o.net!=null?o.net:o.R)||'swm-nul', a=x(o.e), b=x(o.s);
  var h='<div class="swm-ld'+(court?' court':'')+'" role="img" aria-label="'+esc('Entrée '+swPx(o.e,o.sym)+', sortie '+swPx(o.s,o.sym)+(o.st!=null?', stop '+swPx(o.st,o.sym):'')+(o.c.length?', cibles '+o.c.map(function(v){return swPx(v,o.sym)}).join(', '):''))+'">'
    +'<i class="swm-ld-t"></i><i class="swm-ld-f '+t+'" style="left:'+Math.min(a,b).toFixed(2)+'%;width:'+Math.max(.6,Math.abs(b-a)).toFixed(2)+'%"></i>';
  var M=[];
  if(o.st!=null)M.push({v:o.st,c:'stop',l:'Stop',pr:3});
  if(o.sb!=null)M.push({v:o.sb,c:'sb',l:'Stop',pr:1});
  M.push({v:o.e,c:'ent',l:'Entrée',pr:4});
  o.c.forEach(function(v,i){M.push({v:v,c:'cib',l:o.c.length>1?'C'+(i+1):'Cible',pr:2})});
  M.forEach(function(m){h+='<i class="swm-ld-m '+m.c+'" style="left:'+x(m.v).toFixed(2)+'%"></i>'});
  if(court)return h+'<i class="swm-ld-x '+t+'" style="left:'+b.toFixed(2)+'%"></i></div>';
  var pris=[b], bord=function(v){return v<8?' g':v>92?' d':''};
  M.sort(function(p,q){return q.pr-p.pr}).forEach(function(m){var xm=x(m.v);if(pris.some(function(z){return Math.abs(z-xm)<14}))m.cache=true;else pris.push(xm)});
  M.forEach(function(m){if(!m.cache)h+='<span class="swm-ld-l '+m.c+bord(x(m.v))+'" style="left:'+x(m.v).toFixed(2)+'%"><b>'+m.l+'</b><em>'+swPx(m.v,o.sym)+'</em></span>'});
  h+='<span class="swm-ld-s '+t+bord(b)+'" style="left:'+b.toFixed(2)+'%"><b>'+swPx(o.s,o.sym)+'</b></span>';
  return h+'</div>';
}

/* ══════════ 4. Le graphique daily ══════════ */
// La série daily d'un actif : celle du cockpit pour les six marchés du CME (déjà lue s'il est passé par là), sinon api/serie.
function swmBarres(J){return J&&Array.isArray(J.b)?swMemo(J,'swm',function(){return swBougies(J.b,'j')}):null}
function swmSerie(I){
  if(I.mk&&typeof SW_MK==='object'&&SW_MK[I.mk]){
    var J=swD('j',I.mk); if(J)return Promise.resolve(swmBarres(J));
    return swCharger('j',I.mk).then(swmBarres,function(){return null});
  }
  var y=I.y; if(!y)return Promise.resolve(null);
  var S=SWM.src[y], now=Date.now();
  if(S&&S.att)return S.att;
  if(S&&S.d&&now-S.t<30*60e3)return Promise.resolve(S.d);
  if(S&&S.err&&now-S.t<60e3)return Promise.resolve(S.d);
  S=SWM.src[y]={d:S&&S.d||null,t:0,err:false,att:null};
  S.att=swGet('/api/serie?s='+encodeURIComponent(y)+'&p=1A').then(function(j){
    var B=j&&Array.isArray(j.b)?swBougies(j.b,'j'):[];if(B.length<5)throw new Error('vide');
    S.d=B;S.err=false;S.t=Date.now();S.att=null;return B;
  }).catch(function(){S.err=true;S.t=Date.now();S.att=null;return S.d});
  return S.att;
}
// La bougie d'une date : la même, sinon la suivante (l'entrée) ou la précédente (la sortie) ; -1 si elle sort de la série.
function swmIdx(D,iso,apres){
  if(!D.length||!iso)return -1;
  if(iso<D[0].iso)return apres?0:-1;
  if(iso>D[D.length-1].iso)return D.length-1;
  for(var k=0;k<D.length;k++){if(D[k].iso===iso)return k;if(D[k].iso>iso)return apres?k:k-1}
  return D.length-1;
}
function swmEtat(el,t){var e=el.querySelector('.swm-g-e');if(e)e.textContent=t||''}
function swmRepli(el,o,msg){
  var c=el.querySelector('.swm-g-c');if(c){c.innerHTML='<div class="swm-g-rp">'+swmEchelleHTML(o)+'</div>';c.classList.add('repli')}
  swmEtat(el,(msg?msg+' : ':'')+'l’échelle de la position');
}
/* Les graphiques se montent quand on les voit (une série daily par actif, gardée). */
function swmMonterTout(root){
  SWM.g=SWM.g.filter(function(G){if(G.hote&&G.hote.isConnected)return true;try{G.chart.remove()}catch(_){}return false});
  var els=(root||document).querySelectorAll('.swm-g[data-swm]');
  if(!els.length)return;
  var monter=function(el){if(el._swm)return;el._swm=1;swmMonter(el,{})};
  if(!('IntersectionObserver' in window)){els.forEach(monter);return}
  if(!SWM.obs)SWM.obs=new IntersectionObserver(function(es,ob){es.forEach(function(en){if(en.isIntersecting){ob.unobserve(en.target);monter(en.target)}})},{rootMargin:'200px 0px'});
  els.forEach(function(el){if(!el._swm)SWM.obs.observe(el)});
}
async function swmMonter(el,opt){
  opt=opt||{};
  var cle=el.getAttribute('data-swm'), o=opt.lu||(cle==='compo'?swmCompoLu():swmSpDe(socPost(cle)));
  if(!o){swmEtat(el,'');return}
  var I=swmInst(o);
  if(!I.y){swmRepli(el,o,'Actif inconnu');return}
  swmEtat(el,'Les bougies daily arrivent…');
  var D=null;try{D=await swmSerie(I)}catch(_){D=null}
  if(!el.isConnected)return;
  if(!D||D.length<5){swmRepli(el,o,'Bougies daily indisponibles');return}
  if(swmIdx(D,o.iso,false)<0){swmRepli(el,o,'La position est plus ancienne que l’année de bougies');return}
  try{await sgLib()}catch(_){if(el.isConnected)swmRepli(el,o,'Graphique indisponible');return}
  if(!el.isConnected)return;
  try{swmDessiner(el,o,D,opt)}catch(e){console.error('swing, communauté :',e);swmRepli(el,o,'Graphique indisponible')}
}
/* Le dessin : les bougies daily (le vert et le rouge d'Apple), la position de l'entrée à la sortie (le vert d'un gain, le
   rouge d'une perte), l'entrée et la sortie marquées, le stop (rouge) et les cibles (gris) en lignes, l'échelle qui les
   garde en vue. Dans le fil : la position et ses abords, immobile ; en grand (opt.gv) : un an, on zoome et on fait défiler. */
function swmDessiner(el,o,D,opt){
  var hote=el.querySelector('.swm-g-c'), LC=window.LightweightCharts;
  if(!hote||!LC||!LC.createChart)throw new Error('bibliothèque');
  var ie=swmIdx(D,o.de||o.iso,true), ix=swmIdx(D,o.iso,false); if(ie>ix)ie=ix;
  var gv=!!opt.gv, a=gv?0:Math.max(0,ie-22), b=gv?D.length-1:Math.min(D.length-1,ix+8), DD=D.slice(a,b+1);
  var niv=swmNiveaux(o), lo=Math.min.apply(null,niv.map(function(x){return x.v})), hi=Math.max.apply(null,niv.map(function(x){return x.v}));
  var tC=o.net!=null?(o.net>0?'#30D158':o.net<0?'#FF453A':'#FF9F43'):o.R>0?'#30D158':o.R<0?'#FF453A':'#FF9F43';
  hote.innerHTML='';hote.classList.remove('repli');
  var ch=LC.createChart(hote,{autoSize:true,
    layout:{background:{type:'solid',color:'transparent'},textColor:'rgba(235,235,245,.55)',fontFamily:"-apple-system,BlinkMacSystemFont,'SF Pro Text',Inter,'Segoe UI',sans-serif",fontSize:11,attributionLogo:false},
    grid:{vertLines:{visible:false},horzLines:{color:'rgba(255,255,255,.05)'}},
    rightPriceScale:{borderVisible:false,scaleMargins:{top:.12,bottom:.08}},
    timeScale:{borderVisible:false,rightOffset:gv?4:1,fixLeftEdge:true,fixRightEdge:!gv,lockVisibleTimeRangeOnResize:true},
    crosshair:{mode:0,vertLine:{color:'#5A5A61',width:1,style:0,labelBackgroundColor:'#2C2C2E'},horzLine:{color:'#5A5A61',width:1,style:0,labelBackgroundColor:'#2C2C2E'}},
    handleScroll:gv?{mouseWheel:true,pressedMouseMove:true,horzTouchDrag:true,vertTouchDrag:false}:false,
    handleScale:gv?{mouseWheel:true,pinch:true,axisPressedMouseMove:true,axisDoubleClickReset:true}:false,
    localization:{locale:'fr-FR',priceFormatter:function(v){return swPx(v,o.sym).replace(/\.0+$/,'')}}});
  var bg=ch.addCandlestickSeries({upColor:'#30D158',downColor:'#FF453A',borderVisible:false,wickUpColor:'#30D158',wickDownColor:'#FF453A',priceLineVisible:false,lastValueVisible:false,
    autoscaleInfoProvider:function(f){var r=f();if(r&&r.priceRange){r.priceRange.minValue=Math.min(r.priceRange.minValue,lo);r.priceRange.maxValue=Math.max(r.priceRange.maxValue,hi)}return r}});
  bg.setData(DD.map(function(x){return {time:x.iso,open:x.o,high:x.h,low:x.l,close:x.c}}));
  niv.forEach(function(x){
    if(x.k==='sor')return;
    var c=x.k==='stop'||x.k==='sb'?'#FF453A':x.k==='ent'?'#AEAEB2':'#8E8E93';
    bg.createPriceLine({price:x.v,color:c,lineWidth:1,lineStyle:0,axisLabelVisible:true,title:gv||x.k!=='ent'?x.l:''});
  });
  if(ie<ix){
    var ln=ch.addLineSeries({color:tC,lineWidth:3,lineStyle:0,priceLineVisible:false,lastValueVisible:false,crosshairMarkerVisible:false,pointMarkersVisible:true,pointMarkersRadius:4,
      autoscaleInfoProvider:function(){return null}});
    ln.setData([{time:D[ie].iso,value:o.e},{time:D[ix].iso,value:o.s}]);
  }
  var court=o.sens==='short';
  bg.setMarkers([{time:D[ie].iso,position:court?'aboveBar':'belowBar',color:'#AEAEB2',shape:court?'arrowDown':'arrowUp',text:'Entrée'},
    {time:D[ix].iso,position:court?'belowBar':'aboveBar',color:tC,shape:'circle',text:'Sortie'}]);
  if(gv){
    var leg=el.parentNode&&el.parentNode.querySelector('.swm-gv-leg');
    var ecrire=function(x){if(!leg||!x)return;var i=D.indexOf(x),p0=i>0?D[i-1].c:null,v=p0?(x.c/p0-1)*100:null;
      leg.innerHTML='<time>'+esc(swJourC(x.iso))+'</time><span>O <b>'+swPx(x.o,o.sym)+'</b></span><span>H <b>'+swPx(x.h,o.sym)+'</b></span><span>B <b>'+swPx(x.l,o.sym)+'</b></span><span>C <b>'+swPx(x.c,o.sym)+'</b></span>'
        +(v!=null?'<span class="'+swmTon(v)+'">'+swPct(v,2)+'</span>':'')};
    ecrire(D[ix]);
    ch.subscribeCrosshairMove(function(p){if(!p||!p.time){ecrire(D[ix]);return}var t=typeof p.time==='string'?p.time:p.time.year+'-'+swPad(p.time.month)+'-'+swPad(p.time.day);
      ecrire(D.filter(function(x){return x.iso===t})[0]||D[ix])});
    CM.g['gv:swm:'+(opt.pid||'')]={chart:ch,hote:el,ie:ie,ix:ix,n:D.length};
    swmPeriode(opt.pid,SWM.gvPer,true);
  }else{
    ch.timeScale().fitContent();
    SWM.g.push({chart:ch,hote:el});
  }
  swmEtat(el,'');
}

/* ══════════ 5. La grande vue : « Agrandir » (le calque #cm-gv de la Communauté, ses gestes et sa fermeture) ══════════ */
var SWM_PER=[['pos','La position'],['3m','3 mois'],['1a','1 an']];
function swmOuvrir(pid){
  var p=socPost(pid), o=swmSpDe(p); if(!o)return;
  var I=swmInst(o), nom=p.pseudo||sf.noms[p.uid]||'Trader', per=SWM.gvPer;
  CM.gvRetour=document.activeElement;
  var el=sfCalque('cm-gv'); el.className='cm-gv on swm-gv'; el.setAttribute('data-casse','non');
  var niv=swmNiveaux(o);
  el.innerHTML='<div class="cm-gv-fond" onclick="cmGFermer()"></div>'
    +'<div class="cm-gv-c swm-gv-c" role="dialog" aria-modal="true" aria-labelledby="cm-gv-t" tabindex="-1" data-montant="position">'
      +'<header class="cm-gv-h">'+cmAv(p.uid,nom,'s',false)
        +'<div class="cm-gv-ti" data-lx="non"><b id="cm-gv-t">Position '+esc(I.court)+' '+swmSens(o).toLowerCase()+' · '+esc(nom)+'</b><span>'+esc((o.de?swDateC(o.de)+' → ':'')+swDateC(o.iso)+' · '+I.nom+' · '+swmQte(o,I))+'</span></div>'
        +'<b class="cm-net '+swmTon(o.R!=null?o.R:o.net)+'">'+swmR(o.R)+'</b>'
        +'<button type="button" class="cm-rond" onclick="cmGFermer()" aria-label="Fermer">'+cmI('croix')+'</button></header>'
      +'<div class="cm-gv-bar"><div class="cm-seg swm-gv-per" role="radiogroup" aria-label="Période du graphique" onkeydown="swmPerTouche(event,\''+esc(pid)+'\')">'+SWM_PER.map(function(x){var on=x[0]===per;
          return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-per="'+x[0]+'" onclick="swmPeriode(\''+esc(pid)+'\',\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div>'
        +'<div class="cm-gv-k"><span>Net <b class="'+swmTon(o.net)+'">'+swmUsd(o.net)+'</b></span>'+(swmTenue(o)?'<span>Tenue <b>'+esc(swmTenue(o))+'</b></span>':'')
          +(o.m?'<span>Sortie <b>'+SWM_SORTIE[o.m]+'</b></span>':'')+'</div></div>'
      +'<div class="swm-gv-g"><div class="swm-gv-leg" aria-hidden="true"></div>'
        +'<div class="swm-g swm-g-gv" data-swm="'+esc(pid)+'" role="img" aria-label="'+esc(swmLabelGraphe(o,I))+'"><div class="swm-g-c"></div><span class="swm-g-e"></span></div></div>'
      +'<div class="swm-gv-l" role="table" aria-label="Les niveaux de la position"><div class="swm-gv-lh" role="row"><span role="columnheader">Niveau</span><span role="columnheader">Prix</span><span role="columnheader">En R</span><span role="columnheader">Quand</span></div>'
        +niv.map(function(x){return '<div class="swm-gv-li '+x.k+'" role="row"><span role="cell">'+esc(x.l)+(x.k==='sor'&&o.m?' · '+SWM_SORTIE[o.m]:'')+'</span><span role="cell">'+swPx(x.v,o.sym)+'</span>'
          +'<span role="cell"><b class="'+(x.k==='sor'?swmTon(x.r):'')+'">'+swmR(x.r)+'</b></span><span role="cell">'+(x.k==='ent'?(o.de?esc(swJourC(o.de))+(o.hDe?' · '+o.hDe:''):'—'):x.k==='sor'?esc(swJourC(o.iso))+(o.h?' · '+o.h:''):'')+'</span></div>'}).join('')+'</div>'
      +(o.th?'<p class="swm-th"><span>La thèse</span>'+esc(o.th)+'</p>':'')
      +'<p class="cm-gv-p">Bougies daily du contrat continu '+esc(I.fut?I.mk:I.court)+' · un R = le risque de départ, de l’entrée au stop · graphique Minotor</p>'
    +'</div>';
  document.documentElement.classList.add('sf-bloque');
  document.removeEventListener('keydown',cmGTouche,true);document.addEventListener('keydown',cmGTouche,true);
  requestAnimationFrame(function(){var c=el.querySelector('.cm-gv-c');if(c)c.focus({preventScroll:true})});
  var g=el.querySelector('.swm-g');g._swm=1;
  swmMonter(g,{gv:true,pid:pid,lu:o});
}
// La période du graphique en grand : la position et ses abords, 3 mois, un an (le zoom et le défilement restent libres).
function swmPeriode(pid,per,sans){
  if(!SWM_PER.some(function(x){return x[0]===per}))per='pos';
  SWM.gvPer=per;
  var el=document.getElementById('cm-gv');
  if(el&&!sans)el.querySelectorAll('.swm-gv-per button').forEach(function(b){var on=b.dataset.per===per;b.classList.toggle('on',on);b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1});
  var G=CM.g['gv:swm:'+pid]; if(!G||!G.chart)return;
  var ts=G.chart.timeScale();
  if(per==='1a'){ts.fitContent();return}
  var to=per==='pos'?Math.min(G.n-1,G.ix+12):Math.min(G.n-1,G.ix+15), from=per==='pos'?Math.max(0,G.ie-30):Math.max(0,to-64);
  ts.setVisibleLogicalRange({from:from-.5,to:to+.5});
}
function swmPerTouche(e,pid){
  var L=SWM_PER.map(function(x){return x[0]}), i=L.indexOf(SWM.gvPer), j=i;
  if(e.key==='ArrowRight'||e.key==='ArrowDown')j=Math.min(L.length-1,i+1);
  else if(e.key==='ArrowLeft'||e.key==='ArrowUp')j=Math.max(0,i-1);
  else if(e.key==='Home')j=0;else if(e.key==='End')j=L.length-1;else return;
  e.preventDefault();
  if(j!==i)swmPeriode(pid,L[j]);
  var b=e.currentTarget.querySelector('[data-per="'+L[j]+'"]');if(b)b.focus();
}

/* ══════════ 6. Le compositeur, en Swing : « Position » ══════════ */
function swmPickHTML(){
  var L=swmListe();
  if(!L.length)return '<div class="cm-pk"><div class="cm-pk-vide swm-pk-vide">'+cmI('calques')+'<span>'+(cmADemo()?'Aucune position clôturée de tes comptes réels sur les 90 derniers jours : seules elles se partagent, tes comptes démo restent ton entraînement.'
    :'Aucune position clôturée sur les 90 derniers jours : clôture une position dans ton cockpit, elle se partage ici avec son graphique daily.')+'</span>'
    +'<button type="button" class="cm-btn mini" onclick="swAller(\'pos\')">'+cmI('calques')+'Mes positions</button></div></div>';
  var x=swmPoser(sf.spId), vus=SWM.pkTout?L:L.slice(0,4);
  if(x){x=L.filter(function(y){return y.id===x.id})[0]||x;if(!vus.some(function(y){return y.id===x.id}))vus=vus.concat([x])}
  var lu=swmCompoLu();
  return '<div class="cm-pk swm-pk"><div class="cm-pk-t">'+cmI('calques')+'Ta position <em>son graphique daily : l’entrée, la sortie, le stop et les cibles</em></div>'
    +'<div class="cm-pk-l swm-pk-l" role="radiogroup" aria-label="Tes positions clôturées des 90 derniers jours" onkeydown="swmPkTouche(event)">'+vus.map(function(y){
      var on=x&&y.id===x.id, deja=swmDeja(y.id);
      return '<button type="button" role="radio" aria-checked="'+!!on+'" tabindex="'+(on?0:-1)+'" class="cm-pk-i swm-pk-i'+(on?' on':'')+'" data-swmf="pk-'+esc(y.id)+'" data-id="'+esc(y.id)+'" onclick="swmChoisir(\''+esc(y.id)+'\')">'
        +'<span class="swm-pk-tk" aria-hidden="true">'+esc(String(y.nom||y.sym).slice(0,6))+'</span>'
        +'<span class="cm-pk-tx"><b>'+esc(y.nom||y.sym)+' · '+(y.sens==='short'?'Short':'Long')+' · '+esc(swPlur(y.qty,y.fut?'contrat':'unité'))+'</b><em>'+esc((y.de?swDateC(y.de)+' → ':'')+swDateC(y.iso)+(swmTenue({n:y.nuits,we:y.we})?' · '+swmTenue({n:y.nuits,we:y.we}):''))+'</em></span>'
        +'<span class="cm-pk-v" data-montant="position"><b class="'+swmTon(y.R!=null?y.R:y.net)+'">'+swmR(y.R)+'</b><em class="swm-pk-n '+swmTon(y.net)+'">'+swmUsd(y.net)+'</em>'+(deja?'<em class="cm-pk-deja">Déjà partagée</em>':'')+'</span>'
      +'</button>'}).join('')+'</div>'
    +(!SWM.pkTout&&L.length>4?'<button type="button" class="cm-lien" onclick="SWM.pkTout=true;renderCommu()">Voir les '+(L.length-4)+' autres</button>':'')
    +(lu?'<div class="cm-compo-apercu">'+swmCarteHTML(lu,{compo:true})+'</div>':'')
  +'</div>';
}
function swmChoisir(id){
  sf.att='position';swmPoser(id);if(!sf.dansMain)sf.dans='position';
  renderCommu();
  var b=document.querySelector('[data-swmf="pk-'+CSS.escape(id)+'"]');if(b)try{b.focus({preventScroll:true})}catch(_){b.focus()}
}
function swmPkTouche(e){
  var l=[].slice.call(e.currentTarget.querySelectorAll('button[role=radio]')), i=l.indexOf(document.activeElement);
  if(i<0||!/^(ArrowLeft|ArrowRight|ArrowUp|ArrowDown|Home|End)$/.test(e.key))return;
  e.preventDefault();
  var j=e.key==='Home'?0:e.key==='End'?l.length-1:Math.max(0,Math.min(l.length-1,i+(/Right|Down/.test(e.key)?1:-1)));
  if(j!==i)swmChoisir(l[j].dataset.id);
}
// La publication d'une position : comme sfPublier (publier.js), avec sp ; refusée par les règles, tout part dans l'enveloppe.
async function swmPublier(){
  var P=socProfil(); if(!P.pseudo){openSettings();return}
  var ta=document.getElementById('sf-ta'), texte=String(ta&&ta.value||'').trim().slice(0,1500);
  var I=cmImgs().slice(0,CM_IMG_MAX), sp=sf.spId?swmPayload(sf.spId):null;
  if(!texte&&!I.length&&!sp){if(ta){ta.focus();ta.classList.remove('cm-secoue');void ta.offsetWidth;ta.classList.add('cm-secoue')}return}
  if(soc.envoi||sf.certEnCours)return;
  soc.envoi=true; renderCommu();
  var F=window.fbFns, cat=cmCatCompo();
  var base={uid:currentUser.uid,pseudo:P.pseudo,texte:texte,img:!!I.length,cree:Date.now(),votes:{},nCom:0};
  var plus={cat:cat}; if(I.length>1)plus.ni=I.length; if(sp)plus.sp=sp;
  var mini=sfMini();
  try{
    var ref;
    try{ref=await F.addDoc(F.collection(window.fbDb,'posts'),Object.assign({},base,plus,mini?{av:mini}:{}))}
    catch(e){
      if(e.code!=='permission-denied'&&e.code!=='invalid-argument')throw e;
      ref=await F.addDoc(F.collection(window.fbDb,'posts'),Object.assign({},base,{texte:cmEnvTexte(texte,plus,null)}));
    }
    if(I.length){
      await F.setDoc(F.doc(window.fbDb,'postImg',ref.id),{uid:currentUser.uid,data:I[0]}); socImgCache[ref.id]=I[0];
      for(var k=1;k<I.length;k++){
        try{await F.setDoc(F.doc(window.fbDb,'postImg',ref.id+'_'+(k+1)),{uid:currentUser.uid,data:I[k]});socImgCache[ref.id+'_'+(k+1)]=I[k]}
        catch(_){break}
      }
    }
    if(sp&&sp.id){
      var d=getUserData(); d.social=Object.assign({pseudo:'',visible:false},d.social);
      var pt=(d.social.partages||[]).filter(function(x){return x!=='pos:'+sp.id});
      pt.unshift('pos:'+sp.id); d.social.partages=pt.slice(0,200);
      saveUserData(d);
    }
    soc.imgs=[]; soc.img=null; sf.certImg=null; sf.att=null; sf.joindre=false; sf.payId=null; sf.chalId=null; sf.ev=null; sf.dans=''; sf.dansMain=false; sf.spId=null; SWM.pkTout=false;
    var t2=document.getElementById('sf-ta'); if(t2)t2.value='';
    sf.pubie=ref.id;
    if(typeof notifPostNeuf==='function')notifPostNeuf(ref.id);   // la cloche suit tout de suite ses likes (outils/barre/barre.js)
    if(sf.sec&&sf.sec!=='tout'&&sf.sec!==cmSecDe(cat))sf.sec=cmSecDe(cat);
    if(sf.filtre==='favoris')sf.filtre='tous';
  }catch(e){jdAlerte({titre:'Publication impossible',texte:e.code==='permission-denied'?'Les règles Firestore de la Communauté ne sont pas encore publiées.':'Ta publication n’a pas pu être enregistrée. Réessaie dans un instant.'+(e.message?' (Détail : '+e.message+')':''),type:'err'})}
  soc.envoi=false;
  cmApresPublier();
}

/* ══════════ 7. Le raccourci de la section Positions, et le rail ══════════ */
function swmRacHTML(){
  if(!socProfil().pseudo)return '';
  var b=function(clic,ic,l){return '<button type="button" class="cm-btn" onclick="'+clic+'">'+cmI(ic)+l+'</button>'};
  var ligne=function(ic,titre,sous,boutons){return '<div class="cm-rac-l"><span class="cm-rac-i">'+cmI(ic)+'</span><div class="cm-rac-t"><b>'+titre+'</b><span>'+sous+'</span></div><div class="cm-rac-b">'+boutons+'</div></div>'};
  var L=swmListe(), x=L.filter(function(y){return !swmDeja(y.id)})[0]||L[0];
  var h;
  if(!x)h=ligne('calques','Ta position se partage ici',cmADemo()?'Seules tes positions des comptes réels se partagent : tes comptes démo restent ton entraînement.'
    :'Clôture une position dans ton cockpit : son graphique daily sera prêt en un clic.',b("swAller('pos')",'calques','Mes positions'));
  else{
    var der=x===L[0], ten=swmTenue({n:x.nuits,we:x.we});
    h=ligne('calques',(der?'Ta dernière position clôturée':'Ta position du '+esc(swDateC(x.iso)))+' · '+esc(x.nom)+' '+(x.sens==='short'?'short':'long')+(swmDeja(x.id)?' · déjà partagée':''),
      '<span data-montant="position"><b class="'+swmTon(x.R!=null?x.R:x.net)+'">'+swmR(x.R)+'</b> · <b class="'+swmTon(x.net)+'">'+swmUsd(x.net)+'</b></span>'+(der?' · clôturée le '+esc(swDateC(x.iso)):'')+(ten?' · '+esc(ten):''),
      b("swmRacPosition('"+esc(x.id)+"')",'calques','Partager'));
  }
  return '<section class="cm-rac" aria-label="Partager en un clic">'+h+'</section>';
}
function swmRacPosition(id){cmDetacher(true);sf.att='position';swmPoser(id);sf.dans='position';sf.dansMain=false;SWM.pkTout=false;renderCommu();cmCompoVoir()}
/* Ta semaine, en Swing : les positions clôturées de lundi à dimanche, une barre par jour (verte ou rouge, plus haute quand
   la journée a pesé — jamais de montant), leur nombre, le R de la semaine, tes likes ; « Partager ma position ». */
function swmSemaineHTML(){
  var auj=swAuj(), lun=swLundi(auj), L=swgFermees(getUserData()||{},{de:lun,a:swPlus(lun,6),monde:'reel'}), J=swgParJour(L), B=swgBilan(L), moi=sfMoi();
  var jours=[];for(var k=0;k<7;k++){var iso=swPlus(lun,k),j=J[iso];jours.push({l:'LMMJVSD'[k],iso:iso,v:j?j.net:0,n:j?j.n:0,auj:iso===auj,fut:iso>auj})}
  var mx=Math.max.apply(null,jours.map(function(x){return Math.abs(x.v)}).concat([1]));
  var likes=(soc.posts||[]).filter(function(p){return p.uid===moi}).reduce(function(s,p){return s+sfLikes(p).length},0);
  var bar='<div class="cm-barres" role="img" aria-label="'+esc(swPlur(B.n,'position clôturée','positions clôturées')+' cette semaine, dont '+swPlur(B.nG,'gagnante'))+'">'+jours.map(function(x){
    var hh=x.n?Math.max(10,Math.round(Math.abs(x.v)/mx*68)):4;
    return '<div class="'+(x.auj?'auj':'')+(x.fut?' fut':'')+'" data-tip="'+esc(swJourL(x.iso)+(x.n?' · '+swPlur(x.n,'position clôturée','positions clôturées')+(x.v>0?' · gagnante'+(x.n>1?'s':''):x.v<0?' · perdante'+(x.n>1?'s':''):''):' · aucune position clôturée'))+'"><i class="'+(x.n?(x.v>0?'g':x.v<0?'r':'o'):'')+'" style="height:'+hh+'px"></i><span>'+x.l+'</span></div>';
  }).join('')+'</div>';
  return cmRsHTML('cm-sem swm-sem','Ta semaine','Ta semaine','<span>'+swPlur(B.n,'position')+(B.n?' · '+swPlur(B.nG,'gagnante'):'')+'</span>',
    bar
    +'<div class="cm-trio"><div><b>'+B.n+'</b><span>position'+(B.n>1?'s':'')+'</span></div><div><b class="'+(B.nR?swmTon(B.Rtot):'')+'">'+(B.nR?swmR(B.Rtot):'—')+'</b><span>R total</span></div><div><b>'+likes+'</b><span>like'+(likes>1?'s':'')+'</span></div></div>'
    +'<button type="button" class="cm-btn plein" onclick="sfComposer(true)">'+cmI('calques')+'Partager ma position</button>');
}
function swmVides(host){
  var v=host&&host.querySelector('.cm-liste>.cm-vide'); if(!v)return;
  var s=v.querySelector('span:not(.cm-vide-i)'); if(!s)return;
  var sec=sf.sec||'tout';
  if(sec==='positions')s.textContent='Les positions partagées de la communauté arrivent ici : la tienne en un clic, avec son graphique daily.';
  else if(/Partage ta première séance/.test(s.textContent))s.textContent='Partage ta première position : son graphique daily, ton R, ta thèse.';
}

/* ══════════ 8. Les fonctions de la Communauté, enveloppées ══════════ */
(function(){
  var av=SWM.av;
  // Ce qu'une publication porte : la position (sp), au premier niveau ou dans l'enveloppe du texte.
  av.cmEnv=cmEnv;
  cmEnv=function(p){var E=av.cmEnv.apply(this,arguments);if(p&&typeof p==='object'&&p.sp!=null&&E.sp==null)E.sp=p.sp;return E};
  // Ce qu'elle montre : la carte de la position (un repartage, sans graphique), puis l'annonce et les images.
  av.cmMediaHTML=cmMediaHTML;
  cmMediaHTML=function(p,o){
    var lu=swmSpDe(p); if(!lu)return av.cmMediaHTML.apply(this,arguments);
    o=o||{};
    var E=cmEnv(p), nom=p.pseudo||sf.noms[p.uid]||'Trader';
    var h='<div class="cm-media swm-media"'+(o.mini?'':' ondblclick="sfDouble(event,\''+esc(p.id)+'\')"')+'>'+swmCarteHTML(lu,{pid:p.id,mini:!!o.mini})+'</div>';
    if(E.ev)h+='<div class="cm-media">'+cmEvHTML(E.ev,o)+'</div>';
    return h+cmCarrouselHTML(p,nom,o);
  };
  // La tuile du mur et de la mosaïque : l'actif, le R, le sens, la position sur son échelle.
  av.cmTuileHTML=cmTuileHTML;
  cmTuileHTML=function(p,o){
    o=o||{};
    var E=cmEnv(p), rp=E.rp, src=rp&&socPost(rp.pid)?socPost(rp.pid):p, lu=swmSpDe(src);
    if(!lu)return av.cmTuileHTML.apply(this,arguments);
    var I=swmInst(lu), n=sfLikes(p).length, c=p.nCom||0, nom=p.pseudo||sf.noms[p.uid]||'Trader', t=swmTon(lu.R!=null?lu.R:lu.net);
    var lib=(rp?'Repartage de '+(rp.pseudo||'un trader')+' · ':'')+'Position '+I.court+' '+swmSens(lu).toLowerCase()+' de '+nom+' : '+swmR(lu.R)+' · '+cmPl(n,'like')+', '+cmPl(c,'commentaire');
    return '<button type="button" class="cm-tuile swm-t'+(o.big?' big':'')+'" data-pid="'+esc(p.id)+'" onclick="cmPostOuvrir(\''+esc(p.id)+'\''+(o.liste?',\''+esc(o.liste)+'\'':'')+')" aria-label="'+esc(lib)+'">'
      +'<span class="cm-tuile-d">'+esc(swDateC(lu.iso))+'</span><b class="swm-t-a">'+esc(I.court)+'</b><b class="swm-t-r '+t+'">'+swmR(lu.R)+'</b><em class="swm-t-s" data-lx="non">'+swmSens(lu)+'</em>'
      +swmEchelleHTML(lu,true)
      +'<span class="cm-tuile-b" aria-hidden="true">'+cmI(rp?'repartage':'calques')+'</span>'
      +'<em class="cm-tuile-n" aria-hidden="true">'+cmI('coeurp')+n+'<span>'+cmI('bulle')+c+'</span></em></button>';
  };
  // Les graphiques des positions se montent avec ceux des séances.
  av.cmGMonterTout=cmGMonterTout;
  cmGMonterTout=function(root){var r=av.cmGMonterTout.apply(this,arguments);try{swmMonterTout(root)}catch(e){console.error('swing, communauté :',e)}return r};
  // Le pouls : une position partagée n'est pas « une analyse ».
  av.cmPoulsTxt=cmPoulsTxt;
  cmPoulsTxt=function(p){var E=cmEnv(p);if(E.sp&&!E.rp&&!E.pay&&!E.chal)return 'a partagé une position';return av.cmPoulsTxt.apply(this,arguments)};
  av.cmPoulsIc=cmPoulsIc;
  cmPoulsIc=function(p){var E=cmEnv(p);if(E.sp&&!E.rp&&!E.pay&&!E.chal)return 'calques';return av.cmPoulsIc.apply(this,arguments)};
  // Le pupitre, en Swing : « Posts aujourd'hui · dont N positions ».
  av.cmPouls=cmPouls;
  cmPouls=function(){
    var D=av.cmPouls.apply(this,arguments);
    if(swmSwing()&&D){var auj=todayISO(),n=0;(soc.posts||CM.posts||[]).forEach(function(p){if(p&&!sfPrive(p.uid)&&cmIso(p.cree)===auj&&swmSpDe(p))n++});D.nSeances=n;D.swm=1}
    return D;
  };
  av.cmSeuilInstrHTML=cmSeuilInstrHTML;
  cmSeuilInstrHTML=function(D){
    var h=av.cmSeuilInstrHTML.apply(this,arguments);
    return D&&D.swm?h.replace(/dont (\d+) séances?/,function(m,k){return 'dont '+cmPl(+k,'position')}).replace('aucune séance publiée','aucune position publiée'):h;
  };
  // Copier le résumé d'une position.
  av.sfPartager=sfPartager;
  sfPartager=async function(pid){
    var p=socPost(pid), o=swmSpDe(p); if(!o)return av.sfPartager.apply(this,arguments);
    cmMenusFermer();
    var I=swmInst(o), t=(p.pseudo||'Un trader')+' · Position '+I.court+' '+swmSens(o).toLowerCase()+' · '+swmR(o.R)+(o.net!=null?' · '+swmUsd(o.net):'')+(swmTenue(o)?' · '+swmTenue(o):'')
      +(sfTexte(p)?'\n'+sfTexte(p):'')+'\n— Minotor Trading · minotortrading.com';
    try{if(navigator.share){await navigator.share({text:t});return}await navigator.clipboard.writeText(t);sfToast('Résumé copié')}catch(_){}
  };
  // Le rendu : en Swing, les sections et « Dans » du swing ; l'état passe d'un mode à l'autre (Séances ↔ Positions).
  av.renderCommu=renderCommu;
  renderCommu=function(){try{swmPreparer()}catch(e){console.error('swing, communauté :',e)}return av.renderCommu.apply(this,arguments)};
  av.sfRendre=sfRendre;
  sfRendre=function(host){var r=av.sfRendre.apply(this,arguments);if(swmSwing())try{swmVides(host)}catch(_){}return r};
  av.sfComposerHTML=sfComposerHTML;
  sfComposerHTML=function(){
    var h=av.sfComposerHTML.apply(this,arguments);
    if(!swmSwing())return h;
    var on=sf.att==='position', chip='<button type="button" class="cm-chip'+(on?' on':'')+'" aria-pressed="'+on+'" onclick="cmJoindre(\'position\')">'+cmI('calques')+'<span>Position</span></button>';
    var h2=h.replace(/<button type="button" class="cm-chip(?: on)?" aria-pressed="(?:true|false)" onclick="cmJoindre\('seance'\)">[\s\S]*?<\/button>/,function(){return chip});
    if(h2===h)h2=h.replace('aria-label="Joindre à ta publication">',function(m){return m+chip});
    // le rond du compositeur au repos : ta position à la place de ta séance
    h2=h2.replace(/<button type="button" class="cm-cr" data-cr="seance"[\s\S]*?<\/button>/,function(){
      return '<button type="button" class="cm-cr" data-cr="position" onclick="cmJoindre(\'position\')" aria-label="Joindre ta position" data-tip="Joindre ta position">'+cmI('calques')+'</button>'});
    return h2.replace(/Raconte ta séance/g,'Raconte ta position');
  };
  av.cmCompoPanneauHTML=cmCompoPanneauHTML;
  cmCompoPanneauHTML=function(){return sf.att==='position'?swmPickHTML():av.cmCompoPanneauHTML.apply(this,arguments)};
  av.cmJoindre=cmJoindre;
  cmJoindre=function(k){
    if(k!=='position')return av.cmJoindre.apply(this,arguments);
    if(sf.att==='position'){cmDetacher();return}
    cmDetacher(true);
    sf.att='position';swmPoser(sf.spId);sf.dans='position';sf.dansMain=false;SWM.pkTout=false;
    renderCommu();
  };
  av.cmCatCompo=cmCatCompo;
  cmCatCompo=function(){var a=sf.att,d=sf.dans;if(a!=='challenge'&&a!=='payout'&&d!=='payout'&&(d==='position'||a==='position'))return 'position';return av.cmCatCompo.apply(this,arguments)};
  av.sfPublier=sfPublier;
  sfPublier=function(){return sf.att==='position'?swmPublier():av.sfPublier.apply(this,arguments)};
  av.sfComposer=sfComposer;
  sfComposer=function(joindre){
    if(!joindre||!swmSwing())return av.sfComposer.apply(this,arguments);
    cmDetacher(true);sf.att='position';swmPoser(sf.spId);if(!sf.dansMain)sf.dans='position';SWM.pkTout=false;
    if(soc.onglet!=='fil')soc.onglet='fil';
    sfStoryFermer();renderCommu();cmCompoVoir();
  };
  av.cmSecChoisir=cmSecChoisir;
  cmSecChoisir=function(v){
    if(v!=='positions')return av.cmSecChoisir.apply(this,arguments);
    sf.sec=v;sf.ana='tout';
    if(!sf.att&&!sf.dansMain)sf.dans='position';
    renderCommu();
    var f=document.querySelector('.cm-filtres');if(f&&f.getBoundingClientRect().top<80)f.scrollIntoView({block:'start',behavior:cmCalme()?'auto':'smooth'});
  };
  av.cmRacHTML=cmRacHTML;
  cmRacHTML=function(){return swmSwing()&&(sf.sec||'tout')==='positions'?swmRacHTML():av.cmRacHTML.apply(this,arguments)};
  av.sfStoriesHTML=sfStoriesHTML;
  sfStoriesHTML=function(){var h=av.sfStoriesHTML.apply(this,arguments);return swmSwing()?h.replace('<b>Ta séance</b><em>Partager</em>','<b>Ta position</b><em>Partager</em>'):h};
  av.sfRailHTML=sfRailHTML;
  sfRailHTML=function(){
    var h=av.sfRailHTML.apply(this,arguments);
    if(!swmSwing())return h;
    try{var s=swmSemaineHTML();return h.replace(/<section class="cm-rs cm-sem"[\s\S]*?<\/section>/,function(){return s})}catch(e){console.error('swing, communauté :',e);return h}
  };
  av.spPageHTML=spPageHTML;
  spPageHTML=function(){
    var h=av.spPageHTML.apply(this,arguments);
    return swmSwing()?h.replace('Ta séance et son graphique, un payout','Ta position et son graphique, un payout').replace(cmI('courbe')+'Partager ma séance',cmI('calques')+'Partager ma position'):h;
  };
  // La bascule de la barre du haut redessine la Communauté sur place (outils/swing/mode.js).
  if(typeof jdModePageSur==='function'){av.jdModePageSur=jdModePageSur;jdModePageSur=function(v){return v==='commu'||av.jdModePageSur.apply(this,arguments)}}
  if(typeof jdModePageRendre==='function'){av.jdModePageRendre=jdModePageRendre;jdModePageRendre=function(v){if(v==='commu'){renderCommu();return}return av.jdModePageRendre.apply(this,arguments)}}
})();
/* Avant chaque rendu : les sections et « Dans » du mode ; ce qui était choisi dans l'autre mode passe dans celui-ci (la
   section Séances devient Positions, une séance jointe devient ta dernière position, et l'inverse) ; le pupitre se relit. */
function swmPreparer(){
  swmIcones();
  var sw=swmSwing();
  CM_SECS=sw?SWM_SECS_SW:SWM_SECS_SC; CM_DANS=sw?SWM_DANS_SW:SWM_DANS_SC;
  if(SWM.mode!==sw){if(SWM.mode!==null)CM.sig='';SWM.mode=sw}
  if(sw){
    if(sf.sec==='seances')sf.sec='positions';
    if(sf.dans==='seance')sf.dans='position';
    if(sf.att==='seance'){sf.att='position';swmPoser(sf.spId)}
  }else{
    if(sf.sec==='positions')sf.sec='seances';
    if(sf.dans==='position')sf.dans='seance';
    if(sf.att==='position'){sf.att='seance';if(typeof cmSeancePoser==='function')cmSeancePoser(sf.iso)}
  }
}
