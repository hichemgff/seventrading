/* ══════════════════════════════════════════════════════════════════
   DISCIPLINE — le bilan du soir (l'ancien Risk Management)
   La page (#dsc, vue « risk ») : le jour choisi (‹ ›, Aujourd'hui), son
   anneau, la série de jours parfaits, puis une carte « Pour tous les
   comptes » et une carte par compte où l'on coche, le soir, ce qui a été
   tenu ; le mot du soir et le verdict ; les cinq dernières semaines et la
   règle par règle.
   « Configurer » (dscCfgOuvrir) : la fenêtre de verre du centre d'ajout —
   règles pour tous les comptes ou par compte (jours de la semaine), fenêtres
   horaires et contrats maximum d'un compte, bibliothèque de règles, et à
   droite la checklist du soir telle qu'elle sera. Les données restent
   celles de data.risk (regles, comptes, days) : l'historique ne bouge pas.
   ══════════════════════════════════════════════════════════════════ */
var DSC={date:null,cfg:null,vu:null,tNote:null};
var DSC_J=[[1,'L','Lundi'],[2,'M','Mardi'],[3,'M','Mercredi'],[4,'J','Jeudi'],[5,'V','Vendredi'],[6,'S','Samedi'],[0,'D','Dimanche']];
var DSC_ICO={
  reglage:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>',
  ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  flamme:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 01-10 0c0-2.2 1-3.7 2.3-4.8.2 1.6 1 2.6 2 3 .1-3.2-.3-5.6.7-8.2z"/>',
  bouclier:'<path d="M12 3l8 3v6c0 4.6-3.4 8.3-8 9-4.6-.7-8-4.4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  horloge:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  pile:'<path d="M4 8l8-4 8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/>',
  livre:'<path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5v-15z"/><path d="M4 20.5A2.5 2.5 0 016.5 18H20v3H6.5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', moins:'<path d="M5 12h14"/>',
  cible:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  plume:'<path d="M20 4c-6 0-11 4.5-12 11l-3 5"/><path d="M8 15c4 0 8-2 10-7"/>',
  lien:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  etoile:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  lune:'<path d="M19 14.5A7.5 7.5 0 019.5 5a7.5 7.5 0 109.5 9.5z"/>',
  calendrier:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>'
};
function dscIco(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(DSC_ICO[k]||'')+'</svg>'}
function dscIso(){return DSC.date||todayISO()}
function dscNom(n){return typeof nomDe==='function'?nomDe(n):compteNom(n)}
function dscDate(iso,o){return new Date(iso+'T00:00:00').toLocaleDateString('fr-FR',o||{weekday:'long',day:'numeric',month:'long'})}
function dscDecale(iso,n){var d=new Date(iso+'T00:00:00');d.setDate(d.getDate()+n);return isoDay(d)}
function dscPlur(n,s,p){return n+' '+(n>1?(p||s+'s'):s)}

/* ── Les chiffres ── */
// Le score d'une journée tenue (null si elle n'a pas de bilan).
function dscScoreDe(iso){
  var R=riskData(), d=R.days[iso]; if(!d)return null;
  var it=riskItems(iso), ch=d.checks||{};
  var done=it.filter(function(x){return ch[x.key]}).length;
  return {done:done,total:it.length,pct:it.length?Math.round(done/it.length*100):0,d:d,it:it};
}
// Un bilan compte dès qu'une case est cochée, un verdict posé ou un mot écrit.
function dscTenu(s){return !!s&&s.total>0&&(s.done>0||!!s.d.verdict||!!String(s.d.conclusion||'').trim())}
function dscVerdictAuto(pct){return pct>=100?'ok':pct>=60?'partial':'ko'}
// Un jour parfait : toutes les cases cochées, ou jugé « Respecté » par le trader lui-même.
function dscParfait(s){return dscTenu(s)&&(s.done===s.total||s.d.verdict==='ok')}
// Les jours parfaits d'affilée : un jour sans bilan (pas de trading) ne casse pas la série.
function dscSerie(){
  var R=riskData(), auj=todayISO();
  var ks=Object.keys(R.days).filter(function(k){return k<=auj}).sort().reverse(), n=0;
  for(var i=0;i<ks.length;i++){
    var s=dscScoreDe(ks[i]);
    if(!dscTenu(s))continue;
    if(dscParfait(s))n++;
    else if(ks[i]===auj)continue;   // ce soir n'est peut-être pas fini
    else break;
  }
  return n;
}
function dscStats(){
  var R=riskData(), auj=todayISO(), lim=dscDecale(auj,-29);
  var n=0,somme=0,parfaits=0,regles={};
  Object.keys(R.days).filter(function(k){return k>=lim&&k<=auj}).forEach(function(k){
    var s=dscScoreDe(k); if(!dscTenu(s))return;
    n++; somme+=s.pct; if(dscParfait(s))parfaits++;
    s.it.forEach(function(x){
      var c=x.regle?'r:'+String(x.label).trim().toLowerCase():x.key.split(':')[0];
      var lab=x.regle?x.label:(x.group==='Horaires'?'Fenêtres horaires':'Contrats maximum');
      var o=regles[c]=regles[c]||{label:lab,ok:0,n:0};
      o.n++; if(s.d.checks&&s.d.checks[x.key])o.ok++;
    });
  });
  var l=Object.keys(regles).map(function(c){var o=regles[c];o.pct=Math.round(o.ok/o.n*100);return o});
  l.sort(function(a,b){return a.pct-b.pct||b.n-a.n});
  return {n:n,moy:n?Math.round(somme/n):null,parfaits:parfaits,regles:l};
}
function dscMajNav(){
  var sc=riskScore(todayISO()), nb=document.getElementById('nav-risk');
  if(nb)nb.textContent=sc.total?sc.done+'/'+sc.total:'—';
}

/* ── Les comptes ── */
function dscPhaseDe(a){return (a.phase||'challenge')==='funded'?(typeof estLive==='function'&&estLive(a)?'live':'funded'):'challenge'}
var DSC_PH={challenge:'Challenge',funded:'Financé',live:'Live'};
function dscComptesActifs(){
  var A=(getUserData()||{}).accounts||{}, rang={challenge:0,funded:1,live:2};
  return Object.keys(A).filter(function(n){return (A[n].state||'active')==='active'}).sort(function(x,y){
    return (rang[dscPhaseDe(A[x])]-rang[dscPhaseDe(A[y])])||dscNom(x).localeCompare(dscNom(y),'fr',{numeric:true});
  });
}

/* ── La page ── */
function dscOuvrirJour(k){
  DSC.date=k||todayISO();
  if(typeof currentView!=='undefined'&&currentView==='risk')dscRendre();
  else switchView('risk');
}
function dscDecaler(n){DSC.date=dscDecale(dscIso(),n);dscRendre()}
function dscAnneau(pct,r,ep,cls){
  var C=2*Math.PI*r, v=Math.max(0,Math.min(100,pct))/100*C, t=r*2+ep*2;
  return '<svg class="'+(cls||'')+(v<.5?' zero':'')+'" viewBox="0 0 '+t+' '+t+'" aria-hidden="true">'
    +'<circle cx="'+t/2+'" cy="'+t/2+'" r="'+r+'" fill="none" stroke-width="'+ep+'" class="fond"/>'
    +'<circle cx="'+t/2+'" cy="'+t/2+'" r="'+r+'" fill="none" stroke-width="'+ep+'" stroke-linecap="round" class="arc"'
    +' stroke-dasharray="'+v.toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 '+t/2+' '+t/2+')"/></svg>';
}
function dscRendre(){
  var h=document.getElementById('dsc'); if(!h)return;
  var k=dscIso(), auj=todayISO(), R=riskData(), it=riskItems(k);
  var d=R.days[k]||{checks:{},conclusion:'',verdict:''}, ch=d.checks||{};
  var done=it.filter(function(x){return ch[x.key]}).length, tot=it.length, pct=tot?Math.round(done/tot*100):0;
  var futur=k>auj, parfait=tot>0&&done===tot;
  var A=(getUserData()||{}).accounts||{};
  // Les cartes : « Pour tous les comptes », puis un compte par carte.
  var cartes=[], parC={};
  var gen=it.filter(function(x){return !x.compte});
  if(gen.length)cartes.push({cle:'*',items:gen});
  it.forEach(function(x){if(x.compte){(parC[x.compte]=parC[x.compte]||[]).push(x)}});
  var rang={challenge:0,funded:1,live:2};
  Object.keys(parC).sort(function(x,y){
    var a=A[x]||{},b=A[y]||{};
    return (rang[dscPhaseDe(a)]-rang[dscPhaseDe(b)])||dscNom(x).localeCompare(dscNom(y),'fr',{numeric:true});
  }).forEach(function(n){cartes.push({cle:n,items:parC[n]})});
  var nC=Object.keys(parC).length;
  var st=dscStats(), serie=dscSerie();
  // Le verdict suit les cases : un ancien verdict posé à la main est remis d'accord.
  var v=done?dscVerdictAuto(pct):(d.verdict||'');
  if(R.days[k]&&done&&(d.verdict!==v||!d.vAuto)){d.verdict=v;d.vAuto=true}
  var demain=k===dscDecale(auj,1);
  var titre=futur?'Ce qui t’attend '+(demain?'demain':'le '+dscDate(k,{weekday:'long',day:'numeric',month:'long'}))
    :k===auj?(parfait?'Journée parfaite. Tu as tenu parole.':'Aujourd’hui, as-tu tenu parole ?')
    :'Le bilan du '+dscDate(k,{weekday:'long',day:'numeric',month:'long'});
  var sous=tot?dscPlur(tot,'engagement')+(nC?' · '+dscPlur(nC,'compte')+' avec ses propres règles':'')+(futur?' · à cocher le soir venu':'')
    :'Aucune règle pour ce jour.';
  var anim=DSC.vu!==k||!h.firstChild; DSC.vu=k;
  var tuile=function(ic,lbl,val,sub,cls){return '<div class="dsc-k '+(cls||'')+'"><span class="dsc-k-i">'+dscIco(ic)+'</span><div><em>'+lbl+'</em><b>'+val+'</b><small>'+sub+'</small></div></div>'};
  var hero='<section class="dsc-hero'+(parfait?' parfait':'')+'">'
    +'<div class="dsc-hero-t">'
      +'<div class="dsc-sur">'+dscIco('bouclier')+'Discipline</div>'
      +'<div class="dsc-nav"><button type="button" class="dsc-nb" onclick="dscDecaler(-1)" aria-label="Jour précédent">‹</button>'
        +'<time datetime="'+k+'">'+esc(dscDate(k,{weekday:'long',day:'numeric',month:'long',year:'numeric'}))+'</time>'
        +'<button type="button" class="dsc-nb" onclick="dscDecaler(1)" aria-label="Jour suivant">›</button>'
        +(k!==auj?'<button type="button" class="dsc-auj" onclick="dscOuvrirJour(todayISO())">Aujourd’hui</button>':'')+'</div>'
      +'<h1>'+esc(titre)+'</h1><p>'+esc(sous)+'</p>'
      +'<div class="dsc-act"><button type="button" class="dsc-btn dore" onclick="dscCfgOuvrir()">'+dscIco('reglage')+'Configurer</button>'
        +(tot&&!futur&&!parfait?'<button type="button" class="dsc-btn" onclick="dscTout()">'+dscIco('ok')+'Tout est respecté</button>':'')+'</div>'
    +'</div>'
    +'<div class="dsc-anneau'+(parfait?' parfait':'')+(futur?' futur':'')+'">'+dscAnneau(pct,64,11,'dsc-an')
      +'<div class="dsc-an-c"><b>'+(tot?pct:'—')+(tot?'<i>%</i>':'')+'</b><span>'+(tot?done+' / '+tot+' tenus':'à configurer')+'</span>'
      +(v&&tot&&!futur?'<em class="dsc-v '+v+'">'+({ok:'Respecté',partial:'Partiel',ko:'Non respecté'}[v])+'</em>':'')+'</div></div>'
    +'<div class="dsc-kpis">'
      +tuile('flamme','Série',dscPlur(serie,'jour'),serie?'parfaits d’affilée':'coche tout ce soir pour l’allumer',serie>=3?'chaud':'')
      +tuile('cible','Moyenne',st.moy==null?'—':st.moy+' %',st.n?'sur '+dscPlur(st.n,'bilan')+' (30 jours)':'pas encore de bilan')
      +tuile('etoile','Jours parfaits',String(st.parfaits),'sur les 30 derniers jours')
    +'</div>'
  +'</section>';
  var corps;
  if(tot){
    corps='<section class="dsc-grille">'+cartes.map(function(c,i){return dscCarteHTML(c,ch,futur,i)}).join('')+'</section>';
  }else{
    var aucune=!dscRegles().length&&!Object.keys(R.comptes||{}).some(function(n){return ficheHoraires(R.comptes[n]).length||Number(R.comptes[n].clip)>0});
    corps='<section class="dsc-vide"><span class="dsc-vide-i">'+dscIco(aucune?'bouclier':'lune')+'</span>'
      +(aucune?'<b>Pose tes règles</b><span>Écris ce que tu t’engages à respecter — pour tous tes comptes ou compte par compte. Le soir, tu reviens cocher ce que tu as tenu.</span>'
        +'<div class="dsc-vide-a"><button type="button" class="dsc-btn dore" onclick="dscCfgOuvrir()">'+dscIco('reglage')+'Configurer mes règles</button>'
        +'<button type="button" class="dsc-btn" onclick="dscCfgOuvrir(\'tous\',null,\'biblio\')">'+dscIco('livre')+'Partir des règles toutes prêtes</button></div>'
        :'<b>Rien à cocher ce '+esc(dscDate(k,{weekday:'long'}))+'</b><span>Aucune de tes règles ne vaut pour ce jour de la semaine. Profites-en, ou ajoutes-en une.</span>'
        +'<div class="dsc-vide-a"><button type="button" class="dsc-btn" onclick="dscCfgOuvrir()">'+dscIco('reglage')+'Configurer</button></div>')
    +'</section>';
  }
  var soir=tot&&!futur?'<section class="dsc-soir">'
    +'<div class="dsc-soir-h"><b>'+dscIco('plume')+'Le mot du soir</b><span>À froid : ce que tu as tenu, ce que tu as laissé filer, et pourquoi.</span></div>'
    +'<textarea id="dsc-note" rows="3" placeholder="Ce que j’ai respecté, ce que j’ai laissé filer, et pourquoi." oninput="dscNote(this.value)">'+esc(d.conclusion||'')+'</textarea>'
    +'<span class="dsc-saved" id="dsc-saved">'+dscIco('ok')+'Enregistré</span>'
  +'</section>':'';
  h.innerHTML=hero+corps+soir+dscBasHTML(k,st);
  h.classList.toggle('entree',anim);
  dscMajNav();
}
function dscCarteHTML(c,ch,futur,i){
  var A=(getUserData()||{}).accounts||{}, gen=c.cle==='*', a=gen?null:(A[c.cle]||{});
  var ok=c.items.filter(function(x){return ch[x.key]}).length, n=c.items.length, plein=ok===n;
  var tete=gen
    ?'<span class="dsc-c-logo gen">'+dscIco('pile')+'</span><div class="dsc-c-t"><b>Pour tous les comptes</b><small>Tes règles de trader</small></div>'
    :'<span class="dsc-c-logo">'+(fLogo(a.propFirm||'')||'<i>'+esc(dscNom(c.cle).slice(0,2))+'</i>')+'</span>'
      +'<div class="dsc-c-t"><b>'+esc(dscNom(c.cle))+'</b><small><span class="dsc-ph '+dscPhaseDe(a)+'">'+DSC_PH[dscPhaseDe(a)]+'</span>'+esc(a.propFirm&&a.propFirm!=='—'?a.propFirm:'')+'</small></div>';
  return '<article class="dsc-carte'+(plein?' plein':'')+'" style="--i:'+i+'">'
    +'<button type="button" class="dsc-c-x" data-c="'+esc(c.cle)+'" onclick="dscEffacerCarte(this.dataset.c)" data-tip="Effacer '+(gen?'les règles pour tous les comptes':'les règles de ce compte')+'" aria-label="Effacer les règles de cette carte">×</button>'
    +'<header>'+tete+'<span class="dsc-mini" data-tip="'+ok+' sur '+n+' tenus">'+dscAnneau(n?ok/n*100:0,15,4,'dsc-mi')+'<em>'+ok+'/'+n+'</em></span></header>'
    +'<div class="dsc-its">'+c.items.map(function(x){
      var on=!!ch[x.key], tag=x.group==='Horaires'?x.desc:'', desc=x.group==='Horaires'?'':x.desc;
      return '<button type="button" class="dsc-it'+(on?' on':'')+'" role="checkbox" aria-checked="'+on+'" data-k="'+esc(x.key)+'" onclick="dscCocher(this.dataset.k)"'+(futur?' disabled':'')+'>'
        +'<span class="dsc-ck">'+dscIco('ok')+'</span>'
        +'<span class="dsc-it-t"><b>'+esc(x.label)+'</b>'+(desc?'<small>'+esc(desc)+'</small>':'')
          +(tag?'<em class="dsc-tag">'+dscIco('horloge')+esc(tag)+'</em>':'')+'</span>'
        +(x.group==='Clip size'?'<em class="dsc-tag">'+dscIco('pile')+'Taille</em>':'')
      +'</button>';
    }).join('')+'</div>'
    +'<footer>'+(n>1&&!futur?'<button type="button" class="dsc-lien" data-c="'+esc(c.cle)+'" onclick="dscToutCarte(this.dataset.c)">'+(plein?'Tout décocher':'Tout cocher')+'</button>':'<span></span>')
      +'<button type="button" class="dsc-lien" data-c="'+esc(c.cle)+'" onclick="dscCfgOuvrir(this.dataset.c===\'*\'?\'tous\':\'compte\',this.dataset.c===\'*\'?null:[this.dataset.c])">'+dscIco('reglage')+'Régler</button></footer>'
  +'</article>';
}
// Les cinq dernières semaines (lundi en premier) et la règle par règle.
function dscBasHTML(k,st){
  var auj=todayISO(), d0=new Date(auj+'T00:00:00');
  var lundi=dscDecale(auj,-((d0.getDay()+6)%7)-28), cases='';
  for(var i=0;i<35;i++){
    var iso=dscDecale(lundi,i), s=iso<=auj?dscScoreDe(iso):null, cls='dsc-j', tip=dscDate(iso,{weekday:'long',day:'numeric',month:'long'});
    if(iso>auj)cls+=' futur';
    else if(!dscTenu(s))cls+=' vide';
    else{cls+=dscParfait(s)?' p100':s.pct>=70?' p70':s.pct>=40?' p40':' p0';tip+=' · '+s.pct+' % ('+s.done+'/'+s.total+')'+(s.d.verdict==='ok'?' · respecté':'')}
    if(iso===k)cls+=' sel';
    if(iso===auj)cls+=' auj';
    cases+='<button type="button" class="'+cls+'" data-tip="'+esc(tip)+'" onclick="dscOuvrirJour(\''+iso+'\')"'+(iso>auj?' tabindex="-1"':'')+'><span>'+Number(iso.slice(8))+'</span></button>';
  }
  var regles=st.regles.slice(0,6);
  return '<section class="dsc-bas">'
    +'<div class="dsc-bloc"><header><b>'+dscIco('calendrier')+'Tes cinq dernières semaines</b>'
      +'<span class="dsc-leg"><i class="p0"></i>moins de 40 %<i class="p40"></i><i class="p70"></i><i class="p100"></i>parfait</span></header>'
      +'<div class="dsc-cal">'+DSC_J.map(function(j){return '<em>'+j[1]+'</em>'}).join('')+cases+'</div></div>'
    +'<div class="dsc-bloc"><header><b>'+dscIco('cible')+'Règle par règle</b><span>30 derniers jours · de la plus difficile à la mieux tenue</span></header>'
      +(regles.length?'<ul class="dsc-rr">'+regles.map(function(o){
        var c=o.pct>=90?'haut':o.pct>=60?'mi':'bas';
        return '<li class="'+c+'"><span>'+esc(o.label)+'</span><i style="--w:'+o.pct+'%"><b></b></i><em>'+o.pct+' %</em><small>'+o.ok+'/'+o.n+'</small></li>';
      }).join('')+'</ul>':'<p class="dsc-rien">Tes premiers bilans du soir dessineront ici les règles que tu tiens… et celles qui te coûtent.</p>')
    +'</div>'
  +'</section>';
}

/* ── Effacer les règles d'une carte (la croix en haut à droite) ──
   « Pour tous les comptes » : les règles générales. Un compte : ses règles à
   lui (une règle partagée avec d'autres comptes reste pour eux), ses
   fenêtres horaires et sa taille maximale. Les bilans déjà faits gardent
   leurs cases. */
async function dscEffacerCarte(cle){
  var R=riskData(), gen=cle==='*', L=dscRegles();
  var n=gen?L.filter(function(r){return !(r.accounts||[]).length}).length
    :L.filter(function(r){return (r.accounts||[]).indexOf(cle)>=0}).length;
  var F=gen?null:(R.comptes||{})[cle], fiche=!!F&&(ficheHoraires(F).length>0||Number(F.clip)>0||Object.keys(F.parJour||{}).length>0);
  if(!n&&!fiche)return;
  var ok=await jdConfirmer({titre:gen?'Effacer tes règles pour tous les comptes ?':'Effacer les règles de '+dscNom(cle)+' ?',
    texte:gen?dscPlur(n,'règle')+' quitte'+(n>1?'nt':'')+' ta checklist du soir. Les règles propres à chaque compte restent.'
      :[n?dscPlur(n,'règle')+' propre'+(n>1?'s':'')+' à ce compte':'',fiche?'ses horaires et sa taille maximale':''].filter(Boolean).join(' et ')
        +' quittent ta checklist du soir. Les règles pour tous les comptes restent.',
    ok:'Effacer',danger:true});
  if(!ok)return;
  if(gen)R.regles=L.filter(function(r){return (r.accounts||[]).length});
  else{
    R.regles=L.map(function(r){
      if((r.accounts||[]).indexOf(cle)<0)return r;
      var a=r.accounts.filter(function(x){return x!==cle});
      return a.length?Object.assign({},r,{accounts:a}):null;
    }).filter(Boolean);
    if(R.comptes)delete R.comptes[cle];
  }
  await riskSave();
  dscRendre();
  dscToast('Règles effacées');
}

/* ── Cocher ── */
// Le verdict suit les cases (plus de choix à la main, choix de l'utilisateur).
function dscMajVerdict(d){
  var k=dscIso(), it=riskItems(k), done=it.filter(function(x){return d.checks[x.key]}).length;
  if(done&&it.length){d.verdict=dscVerdictAuto(Math.round(done/it.length*100));d.vAuto=true}
  else{d.verdict='';delete d.vAuto}
}
function dscCocher(key){
  var k=dscIso(); if(k>todayISO())return;
  var d=riskDay(k); d.checks=d.checks||{};
  if(d.checks[key])delete d.checks[key]; else d.checks[key]=true;
  dscMajVerdict(d);
  dscRendre(); riskSave();
}
function dscPoser(items,val){
  var k=dscIso(); if(k>todayISO())return;
  var d=riskDay(k); d.checks=d.checks||{};
  items.forEach(function(x){if(val)d.checks[x.key]=true;else delete d.checks[x.key]});
  dscMajVerdict(d);
  dscRendre(); riskSave();
}
function dscTout(){dscPoser(riskItems(dscIso()),true)}
function dscToutCarte(cle){
  var k=dscIso(), d=riskData().days[k], ch=(d&&d.checks)||{};
  var l=riskItems(k).filter(function(x){return cle==='*'?!x.compte:x.compte===cle});
  dscPoser(l,!l.every(function(x){return ch[x.key]}));
}
function dscNote(v){
  var d=riskDay(dscIso()); d.conclusion=v;
  clearTimeout(DSC.tNote);
  DSC.tNote=setTimeout(function(){riskSave().then(function(){
    var s=document.getElementById('dsc-saved');if(s){s.classList.add('on');setTimeout(function(){s.classList.remove('on')},1400)}
  })},500);
}

/* ══════════ Configurer ══════════ */
// La bibliothèque, dans l'ordre voulu par l'utilisateur : Routine, Horaires (les trois sessions),
// Clip size (tes tailles, voir dscTrading), puis Mental.
var DSC_BIBLIO=[
  ['Routine','calendrier',[
    ['Équation du risque remplie','Les douze paramètres posés avant d’entrer en séance.'],
    ['Journal de trading rempli','Captures, notes et note sur 10, après la séance.']]],
  ['Horaires','horloge',null,'h'],
  ['Clip size','pile',null,'c'],
  ['Mental','flamme',[
    ['Pas de revenge trading','Ne pas vouloir récupérer une perte : après un trade perdant, je ne rouvre pas pour me refaire.'],
    ['Pas d’overtrading','Être patient : pas d’opportunité claire, pas de trade. Je ne surtrade pas pour m’occuper.']]]
];
function dscCopie(o){return JSON.parse(JSON.stringify(o))}
function dscId(){return 'r'+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36)}
function dscCfgOuvrir(mode,sel,ong){
  var R=riskData();
  var m=mode==='compte'?'compte':'tous', l=Array.isArray(sel)?sel.slice():[];
  // « Règles » (la bibliothèque) s'ouvre par défaut ; par compte sans compte choisi : « Choix du compte ».
  DSC.cfg={mode:m,ong:ong||(m==='compte'&&!l.length?'choix':'biblio'),sel:l,jours:[1,2,3,4,5,6,0],
    B:{regles:dscCopie(dscRegles()),comptes:dscCopie(R.comptes||{})},sale:false};
  var ov=document.getElementById('dsc-cfg');
  if(!ov){
    ov=document.createElement('div');ov.id='dsc-cfg';ov.className='cpa-ov dsc-ov';ov.setAttribute('data-casse','non');
    ov.addEventListener('mousedown',function(e){if(e.target===ov)dscCfgFermer()});
    document.body.appendChild(ov);
  }
  ov.classList.add('on');
  document.documentElement.classList.add('cpa-bloque');
  dscCfgRendre();
}
document.addEventListener('keydown',function(e){
  if(!DSC.cfg||e.key!=='Escape')return;
  if(document.querySelector('.cpf-dlg.active,.jd-cf-pop.on,.jd-cal.on,.jda-ov'))return;
  e.preventDefault();dscCfgFermer();
});
function dscCfgFermer(force){
  if(!DSC.cfg)return;
  if(!force&&DSC.cfg.sale){
    jdConfirmer({titre:'Fermer sans enregistrer ?',texte:'Tes changements de règles seront perdus.',ok:'Fermer',annuler:'Rester',danger:true})
      .then(function(r){if(r)dscCfgFermer(true)});
    return;
  }
  var ov=document.getElementById('dsc-cfg');
  if(ov)ov.classList.remove('on');
  if(!(typeof CPA!=='undefined'&&CPA.ouvert))document.documentElement.classList.remove('cpa-bloque');
  DSC.cfg=null;
}
function dscCfgSale(){if(DSC.cfg)DSC.cfg.sale=true}
/* ── Les jours choisis (à droite, au-dessus de « Ta checklist du soir ») ──
   Plusieurs à la fois : l'aperçu les réunit, et tout ce qu'on ajoute (règles,
   sessions, tes horaires, clip size) vaut pour eux. Tous par défaut. */
var DSC_SEMAINE=[1,2,3,4,5,6,0];
function dscJours(){var C=DSC.cfg;return Array.isArray(C.jours)&&C.jours.length?C.jours:DSC_SEMAINE}
function dscToutJours(){return dscJours().length>=7}
function dscJoursRegle(){return dscToutJours()?[]:dscJours().slice()}   // [] = tous les jours
function dscCouvre(r){var J=Array.isArray(r.jours)?r.jours:[];return !J.length||dscJours().every(function(d){return J.indexOf(d)>=0})}
function dscMemesJours(a,b){a=a&&a.length?a:DSC_SEMAINE;b=b&&b.length?b:DSC_SEMAINE;return a.length===b.length&&a.every(function(d){return b.indexOf(d)>=0})}
function dscJoursTxt(J){
  J=J&&J.length?J:DSC_SEMAINE;
  if(J.length>=7)return 'tous les jours';
  if(J.length===5&&[1,2,3,4,5].every(function(d){return J.indexOf(d)>=0}))return 'du lundi au vendredi';
  if(J.length===2&&J.indexOf(6)>=0&&J.indexOf(0)>=0)return 'le week-end';
  return DSC_J.filter(function(x){return J.indexOf(x[0])>=0}).map(function(x){return x[2].toLowerCase()}).join(', ');
}
// La même règle (même libellé) déjà là pour ces jours, dans ce qui est affiché.
function dscDeja(label){var l=String(label).trim().toLowerCase();return dscCfgRegles().some(function(r){return String(r.label).trim().toLowerCase()===l&&dscCouvre(r)})}
// Les fiches d'un compte à modifier pour les jours choisis : tous → la fiche par défaut et ses
// exceptions ; certains jours → l'exception de chacun (créée depuis la fiche par défaut).
function dscFichesJours(k){
  var F=dscFiche(k);
  if(dscToutJours())return [F].concat(Object.keys(F.parJour).map(function(j){return F.parJour[j]}));
  return dscJours().map(function(d){
    if(!F.parJour[d])F.parJour[d]={horaires:dscCopie(F.horaires),clip:Number(F.clip)||0};
    var E=F.parJour[d]; if(!Array.isArray(E.horaires))E.horaires=[];
    return E;
  });
}
// Les mêmes, en lecture seule : la fiche effective de chaque jour choisi.
function dscFichesLues(k){var F=DSC.cfg.B.comptes[k]||{horaires:[],clip:0,parJour:{}};return dscJours().map(function(d){return ficheJourEff(F,d)})}
// Les règles visibles : celles de tous les comptes, ou celles des comptes choisis.
function dscCfgRegles(){
  var C=DSC.cfg;
  return C.B.regles.filter(function(r){
    var a=Array.isArray(r.accounts)?r.accounts:[];
    return C.mode==='tous'?!a.length:a.some(function(n){return C.sel.indexOf(n)>=0});
  });
}
function dscCfgRendre(){
  var ov=document.getElementById('dsc-cfg'), C=DSC.cfg; if(!ov||!C)return;
  // Les onglets : « Règles » (la bibliothèque, par défaut) et « Mes règles » (les siennes) des deux côtés ;
  // par compte, « Choix du compte » d'abord (les horaires et le clip size se règlent dans « Règles »).
  var tabs=C.mode==='tous'?[['biblio','Règles','livre'],['regles','Mes règles','plume']]
    :[['choix','Choix du compte','pile'],['biblio','Règles','livre'],['regles','Mes règles','plume']];
  if(!tabs.some(function(t){return t[0]===C.ong}))C.ong='biblio';
  var nR=dscCfgRegles().length;
  ov.innerHTML='<div class="cpa dsc-c" role="dialog" aria-modal="true" aria-label="Configurer mes règles de discipline">'
    +'<header class="cpa-h"><div><div class="cpa-sur">Discipline</div>'
    +'<div class="cpa-titre"><h2>Configurer mes règles</h2>'
    +'<div class="cpa-mode" role="group" aria-label="Pour quels comptes ?"><button type="button" class="'+(C.mode==='tous'?'on':'')+'" aria-pressed="'+(C.mode==='tous')+'" onclick="dscCfgMode(\'tous\')">Tous les comptes</button>'
      +'<button type="button" class="'+(C.mode==='compte'?'on':'')+'" aria-pressed="'+(C.mode==='compte')+'" onclick="dscCfgMode(\'compte\')">Par compte</button></div></div>'
    +'<p>'+(C.mode==='tous'?'Ce que tu t’engages à respecter sur tous tes comptes, chaque jour ou certains jours seulement. Le soir, tu reviens cocher ce que tu as tenu.'
      :'Les règles d’un compte, ou d’un groupe de comptes tradés ensemble : ses fenêtres horaires, sa taille maximale, ses règles à lui.')+'</p></div>'
    +'<button type="button" class="cpa-x" onclick="dscCfgFermer()" aria-label="Fermer">×</button></header>'
    +'<nav class="cpa-tabs" role="tablist">'+tabs.map(function(t){
      return '<button type="button" role="tab" aria-selected="'+(C.ong===t[0])+'" class="'+(C.ong===t[0]?'on':'')+'" onclick="dscCfgOnglet(\''+t[0]+'\')">'
        +dscIco(t[2])+'<span>'+t[1]+'</span>'+(t[0]==='regles'&&nR?'<em>'+nR+'</em>':t[0]==='choix'&&C.sel.length?'<em>'+C.sel.length+'</em>':'')+'</button>'}).join('')+'</nav>'
    +'<div class="cpa-corps"><section class="cpa-g" data-slot="g"></section><aside class="cpa-lot dsc-ap" data-slot="ap"></aside></div></div>';
  dscCfgGauche(); dscCfgApercu();
}
function dscCfgMode(m){
  var C=DSC.cfg;C.mode=m;
  if(m==='compte'&&!C.sel.length)C.ong='choix';
  else if(m==='tous'&&C.ong==='choix')C.ong='biblio';
  dscCfgRendre();
}
function dscCfgOnglet(o){DSC.cfg.ong=o;dscCfgRendre()}
function dscCfgGauche(){
  var h=document.querySelector('#dsc-cfg [data-slot=g]'), C=DSC.cfg; if(!h)return;
  if(C.mode==='compte'&&C.ong==='choix'){
    h.innerHTML=dscCfgComptesHTML()
      +(C.sel.length?'<div class="dsc-suite"><span>'+C.sel.length+(C.sel.length>1?' comptes choisis':' compte choisi')+' : choisis maintenant leurs règles.</span>'
        +'<button type="button" class="cp-btn cp-or sm" onclick="dscCfgOnglet(\'biblio\')">Continuer vers les règles →</button></div>'
        :'<p class="dsc-c-aide">Choisis un ou plusieurs comptes — ou un groupe linké d’un clic — puis leurs règles, leurs horaires et leur clip size dans « Règles ».</p>');
    return;
  }
  var haut='', corps;
  if(C.mode==='compte'){
    if(!C.sel.length){
      h.innerHTML='<div class="dsc-c-vide">'+dscIco('pile')+'<b>Choisis d’abord un compte</b><span>Les règles, les horaires et le clip size se règlent compte par compte, ou pour un groupe.</span>'
        +'<button type="button" class="cp-btn cp-or sm" onclick="dscCfgOnglet(\'choix\')">Choix du compte</button></div>';
      return;
    }
    haut='<div class="dsc-pour"><span>Pour</span>'+C.sel.map(function(n){return '<b>'+esc(dscNom(n))+'</b>'}).join('')
      +'<button type="button" class="dsc-pour-x" onclick="dscCfgOnglet(\'choix\')">Changer</button></div>';
  }
  corps=C.ong==='biblio'?dscCfgBiblioHTML():dscCfgReglesHTML();
  h.innerHTML=haut+corps;
}
function dscCfgComptesHTML(){
  var C=DSC.cfg, d=getUserData()||{}, A=d.accounts||{}, actifs=dscComptesActifs();
  var pris=function(n){return C.sel.indexOf(n)>=0};
  var nb=function(n){return C.B.regles.filter(function(r){return (r.accounts||[]).indexOf(n)>=0}).length
    +(ficheHoraires(C.B.comptes[n]||{}).length?1:0)+((Number((C.B.comptes[n]||{}).clip)||0)>0?1:0)};
  var G=(Array.isArray(d.liens)?d.liens:[]).map(function(l){
    return {id:l.id,nom:l.nom||'Groupe',m:(l.comptes||[]).filter(function(n){return actifs.indexOf(n)>=0})}}).filter(function(g){return g.m.length>=2});
  var groupes=G.length?'<div class="cpa-chips dsc-grps">'+G.map(function(g){
    var tous=g.m.every(pris);
    return '<button type="button" class="cpa-chip cpa-grp'+(tous?' on':'')+'" aria-pressed="'+tous+'" data-g="'+esc(g.id)+'" onclick="dscCfgGroupe(this.dataset.g)">'
      +'<i class="cpa-grp-i" aria-hidden="true">🔗</i>'+esc(g.nom)+'<small>'+g.m.length+' comptes</small></button>'}).join('')+'</div>':'';
  var parPh={};
  actifs.forEach(function(n){(parPh[dscPhaseDe(A[n])]=parPh[dscPhaseDe(A[n])]||[]).push(n)});
  var listes=['challenge','funded','live'].filter(function(p){return parPh[p]}).map(function(p){
    return '<div class="dsc-cph"><span>'+({challenge:'Challenges',funded:'Financés',live:'Live'}[p])+'</span><div class="cpa-chips">'+parPh[p].map(function(n){
      var on=pris(n), c=nb(n);
      return '<button type="button" class="cpa-chip'+(on?' on':'')+'" aria-pressed="'+on+'" data-n="'+esc(n)+'" onclick="dscCfgCompte(this.dataset.n)">'
        +(on?'<i class="cpa-coche" aria-hidden="true">✓</i>':'')+fLogo(A[n].propFirm||'','sm')+esc(dscNom(n))+(c?'<small class="dsc-nb-r">'+c+'</small>':'')+'</button>'}).join('')+'</div></div>';
  }).join('');
  return '<div class="cpa-bloc dsc-cc"><div class="cpa-lab">Comptes <i class="cpa-lab-i">'+(C.sel.length?dscPlur(C.sel.length,'choisi'):'un ou plusieurs')+'</i></div>'
    +(actifs.length?groupes+listes:'<p class="dsc-c-aide" style="margin:0">Aucun compte actif : ajoute un compte depuis le tableau de bord.</p>')+'</div>';
}
function dscCfgCompte(n){
  var C=DSC.cfg, i=C.sel.indexOf(n);
  if(i>=0)C.sel.splice(i,1);else C.sel.push(n);
  dscCfgRendre();
}
function dscCfgGroupe(id){
  var C=DSC.cfg, d=getUserData()||{}, actifs=dscComptesActifs();
  var l=(d.liens||[]).find(function(x){return x.id===id}); if(!l)return;
  var m=(l.comptes||[]).filter(function(n){return actifs.indexOf(n)>=0});
  if(m.every(function(n){return C.sel.indexOf(n)>=0}))C.sel=C.sel.filter(function(n){return m.indexOf(n)<0});
  else m.forEach(function(n){if(C.sel.indexOf(n)<0)C.sel.push(n)});
  dscCfgRendre();
}
function dscJoursHTML(r){
  var J=Array.isArray(r.jours)?r.jours:[], tous=!J.length;
  return '<div class="dsc-r-j" role="group" aria-label="Jours de la semaine">'
    +DSC_J.map(function(j){var on=tous||J.indexOf(j[0])>=0;
      return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" data-tip="'+j[2]+'" data-r="'+esc(r.id)+'" onclick="dscCfgJour(this.dataset.r,'+j[0]+')">'+j[1]+'</button>'}).join('')
    +'<span class="dsc-r-jt">'+(tous?'Tous les jours':J.length===5&&[1,2,3,4,5].every(function(x){return J.indexOf(x)>=0})?'En semaine':dscPlur(J.length,'jour'))+'</span></div>';
}
function dscCfgReglesHTML(){
  var C=DSC.cfg, L=dscCfgRegles();
  var liste=L.length?'<div class="dsc-rl">'+L.map(function(r){
    var cps=(r.accounts||[]);
    return '<div class="dsc-r">'
      +'<span class="dsc-r-i">'+dscIco('bouclier')+'</span>'
      +'<div class="dsc-r-c">'
        +'<input class="dsc-r-lab" value="'+esc(r.label)+'" placeholder="La règle" data-r="'+esc(r.id)+'" onchange="dscCfgRegle(this.dataset.r,\'label\',this.value)" aria-label="Règle"/>'
        +'<input class="dsc-r-desc" value="'+esc(r.desc||'')+'" placeholder="Une précision (facultatif)" data-r="'+esc(r.id)+'" onchange="dscCfgRegle(this.dataset.r,\'desc\',this.value)" aria-label="Précision"/>'
        +'<div class="dsc-r-pied">'+dscJoursHTML(r)
          +(C.mode==='compte'?'<div class="dsc-r-cps">'+cps.map(function(n){
            return '<span class="dsc-r-cp">'+esc(dscNom(n))+'<button type="button" data-r="'+esc(r.id)+'" data-n="'+esc(n)+'" onclick="dscCfgRetirerCompte(this.dataset.r,this.dataset.n)" aria-label="Retirer ce compte de la règle">×</button></span>'}).join('')+'</div>':'')
        +'</div>'
      +'</div>'
      +'<button type="button" class="dsc-r-x" data-r="'+esc(r.id)+'" onclick="dscCfgSuppr(this.dataset.r)" data-tip="Supprimer la règle" aria-label="Supprimer la règle">×</button>'
    +'</div>';
  }).join('')+'</div>'
    :'<div class="dsc-c-vide">'+dscIco('bouclier')+'<b>Aucune règle '+(C.mode==='tous'?'pour tous les comptes':'propre à ces comptes')+'</b><span>Écris-en une ci-dessous, ou pioche dans la bibliothèque.</span></div>';
  return '<div class="cpa-lab">'+(C.mode==='tous'?'Tes règles, sur tous tes comptes':'Les règles '+(C.sel.length>1?'de ces '+C.sel.length+' comptes':'de ce compte'))+'</div>'
    +liste
    +'<div class="dsc-add"><input id="dsc-new" maxlength="120" placeholder="Nouvelle règle, ex. « Pas plus de 3 trades par séance »" onkeydown="if(event.key===\'Enter\'){event.preventDefault();dscCfgAjouter()}" aria-label="Nouvelle règle"/>'
      +'<button type="button" class="cp-btn cp-or sm" onclick="dscCfgAjouter()">'+dscIco('plus')+'Ajouter</button></div>'
    +'<p class="dsc-c-aide">Les jours en or sont ceux où la règle s’applique. Une règle retirée ne touche pas aux bilans déjà faits.</p>';
}
function dscCfgTrouve(id){return DSC.cfg.B.regles.find(function(r){return r.id===id})}
function dscCfgRegle(id,k,v){var r=dscCfgTrouve(id);if(!r)return;r[k]=String(v||'').trim().slice(0,k==='label'?120:200);if(k==='label'&&!r.label)r.label='Règle sans nom';dscCfgSale();dscCfgApercu()}
function dscCfgJour(id,dow){
  var r=dscCfgTrouve(id); if(!r)return;
  var J=Array.isArray(r.jours)&&r.jours.length?r.jours.slice():[1,2,3,4,5,6,0];
  var i=J.indexOf(dow);
  if(i>=0){if(J.length===1){dscToast('Au moins un jour');return}J.splice(i,1)}else J.push(dow);
  r.jours=J.length>=7?[]:J;
  dscCfgSale(); dscCfgRendre();
}
function dscCfgSuppr(id){DSC.cfg.B.regles=DSC.cfg.B.regles.filter(function(r){return r.id!==id});dscCfgSale();dscCfgRendre()}
function dscCfgRetirerCompte(id,n){
  var r=dscCfgTrouve(id); if(!r)return;
  r.accounts=(r.accounts||[]).filter(function(x){return x!==n});
  // Une règle de compte qui n'a plus de compte disparaît (elle ne devient pas générale à ton insu).
  if(!r.accounts.length)dscCfgSuppr(id);else{dscCfgSale();dscCfgRendre()}
}
function dscCfgNouvelle(label,desc){
  var C=DSC.cfg;
  if(C.mode==='compte'&&!C.sel.length){dscToast('Choisis d’abord un compte');return false}
  var acc=C.mode==='compte'?C.sel.slice():[], J=dscJoursRegle(), l=String(label).trim().toLowerCase();
  // La même règle, pour les mêmes comptes, déjà là : elle gagne les jours choisis.
  var r=C.B.regles.find(function(x){var a=x.accounts||[];
    return String(x.label).trim().toLowerCase()===l&&a.length===acc.length&&a.every(function(n){return acc.indexOf(n)>=0})});
  if(r){
    var a=Array.isArray(r.jours)?r.jours.slice():[];
    if(!a.length||!J.length)r.jours=[];
    else{J.forEach(function(d){if(a.indexOf(d)<0)a.push(d)});r.jours=a.length>=7?[]:a}
  }else C.B.regles.push({id:dscId(),label:label,desc:desc||'',accounts:acc,jours:J});
  dscCfgSale();
  return true;
}
function dscCfgAjouter(){
  var i=document.getElementById('dsc-new'), v=String(i&&i.value||'').trim();
  if(!v){if(i)i.focus();return}
  if(!dscCfgNouvelle(v.slice(0,120),''))return;
  dscCfgRendre();
  var n=document.getElementById('dsc-new');if(n)n.focus();
}
function dscCfgBiblioHTML(){
  var C=DSC.cfg;
  var carte=function(titre,desc,deja,clic,tag){
    return '<button type="button" class="dsc-b'+(deja?' deja':'')+'" onclick="'+clic+'"'+(deja?' disabled':'')+'>'
      +(tag?'<i class="dsc-b-tag">'+tag+'</i>':'')+'<b>'+esc(titre)+'</b><span>'+esc(desc)+'</span><em>'+(deja?dscIco('ok')+'Ajoutée':dscIco('plus')+'Ajouter')+'</em></button>';
  };
  C.tr=dscTrading();
  return '<p class="dsc-c-intro">Des règles qui ont fait leurs preuves : un clic les ajoute '+(C.mode==='tous'?'à <b>tous tes comptes</b>':'à <b>'+(C.sel.length>1?'ces '+C.sel.length+' comptes':esc(dscNom(C.sel[0])))+'</b>')+', <b>'+esc(dscJoursTxt(dscJours()))+'</b>. Tu pourras les réécrire à ta façon.</p>'
    +DSC_BIBLIO.map(function(cat,ci){
      var corps;
      if(cat[2])corps=cat[2].map(function(p,pi){return carte(p[0],p[1],dscDeja(p[0]),'dscCfgBiblio('+ci+','+pi+')')}).join('');
      else{
        if(cat[3]==='c')corps=dscClipHTML();
        else corps=C.tr.l.map(function(x,i){return carte(x.titre,x.desc,x.deja,'dscCfgTrading('+i+')',x.tag)}).join('')+dscHorairesPersoHTML();
      }
      var src=cat[3]==='h'?'heure de Paris':cat[3]==='c'?C.tr.src:'';
      return '<div class="dsc-bc"><div class="cpa-lab">'+dscIco(cat[1])+cat[0]
        +(src?'<i class="cpa-lab-i">'+esc(src)+'</i>':'')+'</div>'+(cat[3]==='c'?corps:'<div class="dsc-bg">'+corps+'</div>')+'</div>';
    }).join('');
}
function dscCfgBiblio(ci,pi){
  var p=DSC_BIBLIO[ci]&&DSC_BIBLIO[ci][2]&&DSC_BIBLIO[ci][2][pi]; if(!p)return;
  if(dscCfgNouvelle(p[0],p[1])){dscCfgRendre();dscToast('Règle ajoutée')}
}
/* ── Horaires et clip size ──
   Horaires : les trois sessions, en heure de Paris, avec la part de tes
   trades que tu y prends (heures d'entrée des carnets ramenées à Paris).
   Clip size : un réglage − / + (dscClipHTML), avec dessous la répartition
   de tes trades par taille, ton clip habituel, le plus gros pris, et ce
   qui est déjà réglé sur tes comptes.
   Par compte, appliquer règle la fiche des comptes choisis (Horaires &
   contrats) ; pour tous les comptes, une règle « N contrats au maximum »
   (mise à jour si elle existe déjà). */
var DSC_SESSIONS=[
  ['Session Européenne','09:00','15:30','Francfort et Londres, jusqu’à l’ouverture de Wall Street.'],
  ['Session US','15:30','22:00','De l’ouverture à la clôture de Wall Street.'],
  ['Session Asian','00:00','09:00','Tokyo, Hong Kong et Sydney, pendant la nuit.']
];
function dscMn(hm){var p=String(hm).split(':');return (+p[0])*60+(+p[1]||0)}
function dscMinParis(iso,hms,tz,cache){
  var h=/^(\d{1,2}):(\d{2})/.exec(String(hms||'')); if(!h||!/^\d{4}-\d{2}-\d{2}$/.test(String(iso||'')))return null;
  var m=+h[1]*60+(+h[2]);
  if(tz==='Europe/Paris'||typeof sgDecalage!=='function')return m;
  var c=cache[iso];
  if(c==null){var midi=Date.UTC(+iso.slice(0,4),+iso.slice(5,7)-1,+iso.slice(8,10),12);c=cache[iso]=Math.round((sgDecalage(midi,'Europe/Paris')-sgDecalage(midi,tz))/60)}
  return ((m+c)%1440+1440)%1440;
}
function dscTrading(){
  var C=DSC.cfg, d=getUserData()||{}, A=d.accounts||{};
  var cible=C.mode==='compte'?C.sel.slice():Object.keys(A);
  var tz=typeof sgFuseau==='function'?sgFuseau():'Europe/Paris', cache={}, mins=[], qtes={}, n=0;
  cible.forEach(function(k){
    ['challenge','funded'].forEach(function(ph){
      var t=(((A[k]||{})[ph]||{}).tv||{}).trades; if(!Array.isArray(t))return;
      t.forEach(function(x){
        var m=dscMinParis(x.date,x.t0,tz,cache); if(m==null)return;
        mins.push(m); n++;
        var q=Math.round(Number(x.qty)||0); if(q>0)qtes[q]=(qtes[q]||0)+1;
      });
    });
  });
  var l=DSC_SESSIONS.map(function(S){
    var de=dscMn(S[1]), a=dscMn(S[2]);
    var dans=mins.filter(function(m){return m>=de&&m<a}).length;
    var lab='Trader uniquement en '+S[0].replace('Session','session')+' ('+S[1]+' → '+S[2]+')';
    var deja=C.mode==='compte'?C.sel.length>0&&C.sel.every(function(k){return dscFichesLues(k).every(function(F){return ficheHoraires(F).some(function(h){return h.de===S[1]&&h.a===S[2]})})})
      :dscDeja(lab);
    return {type:'h',de:S[1],a:S[2],titre:S[0],tag:S[1]+' → '+S[2],deja:deja,lab:lab,
      desc:S[3]+(n?' Tu y prends '+Math.round(dans/n*100)+' % de tes trades.':'')};
  });
  // Les tailles : la répartition de tes trades, et ce qui est déjà réglé sur tes comptes.
  var regC={};
  cible.forEach(function(k){
    var F=C.B.comptes[k]; if(!F)return;
    [F].concat(Object.keys(F.parJour||{}).map(function(j){return F.parJour[j]})).forEach(function(x){
      var c=Number(x.clip)||0; if(c>0)regC[c]=(regC[c]||0)+1;
    });
  });
  var tot=Object.keys(qtes).reduce(function(s,q){return s+qtes[q]},0);
  var cl=Object.keys(qtes).map(Number).sort(function(a,b){return qtes[b]-qtes[a]||a-b});
  var src=n?dscPlur(n,'trade')+' lus'+(C.mode==='compte'?' sur '+(C.sel.length>1?'ces comptes':'ce compte'):' dans tes carnets'):'pas encore de trades lus';
  return {l:l,src:src,clip:{qtes:qtes,tot:tot,cl:cl,mx:cl.length?Math.max.apply(null,cl):0,regC:regC}};
}
// La taille déjà appliquée : celle des comptes choisis (si elle est commune), ou la règle générale.
var DSC_CLIP_RE=/^(\d+) contrats? au maximum$/i;
function dscClipActuel(){
  var C=DSC.cfg;
  if(C.mode==='compte'){
    var v=[];C.sel.forEach(function(k){dscFichesLues(k).forEach(function(F){v.push(Number(F.clip)||0)})});
    return v.length&&v.every(function(x){return x===v[0]})?v[0]:0;
  }
  var J=dscJoursRegle();
  var r=C.B.regles.find(function(x){return !(x.accounts||[]).length&&DSC_CLIP_RE.test(String(x.label).trim())&&dscMemesJours(x.jours,J)});
  return r?Number(DSC_CLIP_RE.exec(String(r.label).trim())[1]):0;
}
function dscClipHTML(){
  var C=DSC.cfg, S=C.tr.clip, act=dscClipActuel(), cle=C.mode+'|'+C.sel.join(',')+'|'+dscJours().join('');
  if(C.clipK!==cle||!(C.clipV>0)){C.clipK=cle;C.clipV=act||S.cl[0]||1}
  var v=C.clipV, pl=function(q){return q+' contrat'+(q>1?'s':'')};
  var btn=act&&act===v?'<button type="button" class="cp-btn sm dsc-clip-ok" disabled>'+dscIco('ok')+'Réglé</button>'
    :'<button type="button" class="cp-btn cp-or sm" onclick="dscCfgClipAppliquer()">'+dscIco(act?'ok':'plus')+(act?'Mettre à jour':'Ajouter')+'</button>';
  var rep=S.tot?'<div class="dsc-clip-rep">'+Object.keys(S.qtes).map(Number).sort(function(a,b){return a-b}).map(function(q){
      var p=Math.round(S.qtes[q]/S.tot*100);
      return '<button type="button" class="dsc-cr'+(q===v?' on':'')+'" onclick="dscCfgClipVal('+q+')" data-tip="Régler sur '+pl(q)+'"><span>'+pl(q)+'</span><i><b style="width:'+Math.max(2,p)+'%"></b></i><em>'+p+' %</em></button>';
    }).join('')+'</div>':'';
  var dit=[];
  if(S.tot){
    dit.push('Ton clip habituel : <b>'+pl(S.cl[0])+'</b>, '+Math.round(S.qtes[S.cl[0]]/S.tot*100)+' % de tes trades.');
    if(S.mx!==S.cl[0])dit.push('Le plus gros que tu as pris : <b>'+pl(S.mx)+'</b> ('+dscPlur(S.qtes[S.mx],'trade')+').');
  }else dit.push('Pas encore de trades lus dans tes carnets : choisis ta taille.');
  var rc=Object.keys(S.regC).map(Number).sort(function(a,b){return a-b});
  if(rc.length)dit.push('Déjà réglé sur tes comptes : '+rc.map(function(q){return pl(q)+' ('+dscPlur(S.regC[q],'compte')+')'}).join(', ')+'.');
  return '<div class="dsc-clip" id="dsc-clip">'
    +'<div class="dsc-clip-r"><div class="cpa-qte"><button type="button" onclick="dscCfgClipPas(-1)" aria-label="Baisser le clip size">'+dscIco('moins')+'</button>'
      +'<input type="number" min="1" max="99" inputmode="numeric" value="'+v+'" onchange="dscCfgClipVal(this.value)" aria-label="Clip size"/>'
      +'<button type="button" onclick="dscCfgClipPas(1)" aria-label="Augmenter le clip size">'+dscIco('plus')+'</button></div>'
      +'<div class="dsc-clip-t"><b>'+pl(v)+' au maximum</b><span>par trade, '+(C.mode==='compte'?'sur '+(C.sel.length>1?'ces '+C.sel.length+' comptes':'ce compte'):'sur tous tes comptes')+', '+esc(dscJoursTxt(dscJours()))+'</span></div>'+btn+'</div>'
    +rep+'<p class="dsc-clip-s">'+dit.join(' ')+'</p></div>';
}
function dscClipMaj(){var e=document.getElementById('dsc-clip');if(e)e.outerHTML=dscClipHTML()}
function dscCfgClipPas(p){var C=DSC.cfg;C.clipV=Math.max(1,Math.min(99,(C.clipV||1)+p));dscClipMaj()}
function dscCfgClipVal(v){var C=DSC.cfg,n=parseInt(v,10);if(n>0)C.clipV=Math.min(99,n);dscClipMaj()}
function dscCfgClipAppliquer(){
  var C=DSC.cfg, v=C.clipV; if(!(v>0))return;
  var lab=v+' contrat'+(v>1?'s':'')+' au maximum';
  if(C.mode==='compte'){
    if(!C.sel.length){dscToast('Choisis d’abord un compte');return}
    C.sel.forEach(function(k){dscFichesJours(k).forEach(function(F){F.clip=v})});
    dscCfgSale();dscCfgRendre();dscToast('Clip size réglé : '+lab);
    return;
  }
  // Pour tous les comptes : une seule règle de taille par jour. Celle des mêmes jours est mise à
  // jour (son identifiant reste) ; les autres perdent les jours choisis.
  var J=dscJoursRegle(), sel=dscJours(), estClip=function(x){return !(x.accounts||[]).length&&DSC_CLIP_RE.test(String(x.label).trim())};
  var r=C.B.regles.find(function(x){return estClip(x)&&dscMemesJours(x.jours,J)});
  C.B.regles=C.B.regles.filter(function(x){
    if(x===r||!estClip(x))return true;
    var a=(x.jours&&x.jours.length?x.jours:DSC_SEMAINE).filter(function(d){return sel.indexOf(d)<0});
    if(!a.length)return false;
    x.jours=a.length>=7?[]:a;return true;
  });
  if(r){r.label=lab;dscCfgSale()}
  else if(!dscCfgNouvelle(lab,'Taille maximale par trade, sur tous mes comptes.'))return;
  dscCfgRendre();dscToast(r?'Règle mise à jour : '+lab:'Règle ajoutée : '+lab);
}
/* ── Tes propres horaires : une fenêtre saisie à la main ──
   Par compte, elle va dans les horaires des comptes choisis ; pour tous les
   comptes, elle devient la règle « Trader uniquement de … à … ». Celles déjà
   posées (hors des trois sessions) sont listées, une croix les retire. */
var DSC_HM_RE=/^Trader uniquement de (\d{2}:\d{2}) à (\d{2}:\d{2})$/;
function dscHorairesPerso(){
  var C=DSC.cfg, ses=function(de,a){return DSC_SESSIONS.some(function(S){return S[1]===de&&S[2]===a})};
  var J=dscJours();
  if(C.mode==='tous')return C.B.regles.filter(function(r){
      var rj=r.jours&&r.jours.length?r.jours:DSC_SEMAINE;
      return !(r.accounts||[]).length&&DSC_HM_RE.test(String(r.label).trim())&&rj.some(function(d){return J.indexOf(d)>=0});
    }).map(function(r){var m=DSC_HM_RE.exec(String(r.label).trim());return {de:m[1],a:m[2],id:r.id,j:r.jours&&r.jours.length&&!dscCouvre(r)?dscJoursTxt(r.jours):''}});
  var vu={}, out=[];
  C.sel.forEach(function(k){dscFichesLues(k).forEach(function(F){ficheHoraires(F).forEach(function(h){
    var cle=h.de+'|'+h.a; if(vu[cle]||ses(h.de,h.a))return; vu[cle]=1; out.push({de:h.de,a:h.a});
  })})});
  return out.sort(function(x,y){return x.de.localeCompare(y.de)});
}
function dscHorairesPersoHTML(){
  var C=DSC.cfg, H=C.hm||(C.hm={de:'',a:''}), L=dscHorairesPerso();
  return '<div class="dsc-b dsc-hman"><i class="dsc-b-tag">Sur mesure</i><b>Tes propres horaires</b>'
    +'<span>Une fenêtre à toi, en heure de Paris'+(C.mode==='compte'?', pour '+(C.sel.length>1?'ces '+C.sel.length+' comptes':'ce compte'):', pour tous tes comptes')+'.</span>'
    +'<div class="dsc-hman-l"><input type="time" value="'+esc(H.de)+'" onchange="DSC.cfg.hm.de=this.value" aria-label="Début"/><em>→</em>'
      +'<input type="time" value="'+esc(H.a)+'" onchange="DSC.cfg.hm.a=this.value" aria-label="Fin"/>'
      +'<button type="button" class="cp-btn cp-or sm" onclick="dscCfgHorairePerso()">'+dscIco('plus')+'Ajouter</button></div>'
    +(L.length?'<div class="dsc-hman-c">'+L.map(function(h){
      return '<span class="dsc-r-cp">'+h.de+' → '+h.a+(h.j?' <small>'+esc(h.j)+'</small>':'')+'<button type="button" data-de="'+h.de+'" data-a="'+h.a+'" onclick="dscCfgHorairePersoSuppr(this.dataset.de,this.dataset.a)" aria-label="Retirer ces horaires">×</button></span>'}).join('')+'</div>':'')
  +'</div>';
}
function dscCfgHorairePerso(){
  var C=DSC.cfg, H=C.hm||{}, de=H.de, a=H.a;
  if(!hhmmOK(de)||!hhmmOK(a)||de===a){dscToast('Indique une heure de début et une heure de fin');return}
  if(C.mode==='compte'){
    if(!C.sel.length){dscToast('Choisis d’abord un compte');return}
    C.sel.forEach(function(k){dscFichesJours(k).forEach(function(F){if(!F.horaires.some(function(h){return h.de===de&&h.a===a}))F.horaires.push({de:de,a:a})})});
    dscCfgSale();
  }else{
    var lab='Trader uniquement de '+de+' à '+a;
    if(dscDeja(lab)){dscToast('Ces horaires y sont déjà');return}
    if(!dscCfgNouvelle(lab,'Hors de cette fenêtre (heure de Paris), je ne prends aucun trade.'))return;
  }
  C.hm={de:'',a:''};
  dscCfgRendre();dscToast('Horaires ajoutés : '+de+' → '+a);
}
function dscCfgHorairePersoSuppr(de,a){
  var C=DSC.cfg;
  // Retirés pour les jours choisis seulement.
  if(C.mode==='compte')C.sel.forEach(function(k){dscFichesJours(k).forEach(function(F){F.horaires=F.horaires.filter(function(h){return !(h.de===de&&h.a===a)})})});
  else{
    var lab='Trader uniquement de '+de+' à '+a, sel=dscJours();
    C.B.regles=C.B.regles.filter(function(r){
      if((r.accounts||[]).length||String(r.label).trim()!==lab)return true;
      var j=(r.jours&&r.jours.length?r.jours:DSC_SEMAINE).filter(function(d){return sel.indexOf(d)<0});
      if(!j.length)return false;
      r.jours=j.length>=7?[]:j;return true;
    });
  }
  dscCfgSale();dscCfgRendre();
}
function dscCfgTrading(i){
  var C=DSC.cfg, x=C.tr&&C.tr.l[i]; if(!x)return;
  if(C.mode==='compte'){
    if(!C.sel.length){dscToast('Choisis d’abord un compte');return}
    C.sel.forEach(function(k){dscFichesJours(k).forEach(function(F){
      if(!F.horaires.some(function(h){return h.de===x.de&&h.a===x.a}))F.horaires.push({de:x.de,a:x.a});
    })});
    dscCfgSale();dscCfgRendre();
    dscToast('Session ajoutée aux comptes');
    return;
  }
  if(dscCfgNouvelle(x.lab,'Hors de cette session ('+x.de+' → '+x.a+', heure de Paris), je ne prends aucun trade.')){dscCfgRendre();dscToast('Règle ajoutée')}
}
/* La fiche d'un compte (data.risk.comptes) : ses fenêtres horaires et sa taille
   maximale, réglées depuis « Règles » (sessions, tes propres horaires, clip size).
   Les exceptions par jour d'autrefois (parJour) restent appliquées. */
function dscFiche(n){
  var B=DSC.cfg.B.comptes;
  var C=B[n]||(B[n]={horaires:[],clip:0,parJour:{}});
  if(!Array.isArray(C.horaires))C.horaires=[];
  if(!C.parJour||typeof C.parJour!=='object')C.parJour={};
  return C;
}
// À droite : la checklist du soir des jours choisis (plusieurs à la fois). Une règle qui ne
// vaut pas pour tous ces jours porte les siens en petit.
function dscCfgApercu(){
  var h=document.querySelector('#dsc-cfg [data-slot=ap]'), C=DSC.cfg; if(!h)return;
  var A=(getUserData()||{}).accounts||{}, J=dscJours();
  var garde=function(n){return !!A[n]&&(A[n].state||'active')==='active'};
  var par={}, cles=[];
  J.forEach(function(d){dscItemsDe(C.B.regles,C.B.comptes,d,garde).forEach(function(x){
    var o=par[x.key]; if(!o){o=par[x.key]={x:x,j:[]};cles.push(x.key)} o.j.push(d);
  })});
  var it=cles.map(function(k){return par[k]});
  var gen=it.filter(function(o){return !o.x.compte}), parC={}, ordre=[];
  it.forEach(function(o){var n=o.x.compte;if(n){if(!parC[n]){parC[n]=[];ordre.push(n)}parC[n].push(o)}});
  var actifs=dscComptesActifs(); ordre.sort(function(x,y){return actifs.indexOf(x)-actifs.indexOf(y)});
  var lettres=function(j){return DSC_J.filter(function(x){return j.indexOf(x[0])>=0}).map(function(x){return x[1]}).join(' ')};
  var groupe=function(titre,logo,l){
    return '<li class="dsc-ap-g"><div class="dsc-ap-gh">'+logo+'<b>'+titre+'</b><em>'+l.length+'</em></div>'
      +l.map(function(o){var x=o.x;return '<div class="dsc-ap-i"><i></i><span>'+esc(x.label)+(x.group==='Horaires'?' <small>'+esc(x.desc)+'</small>':'')
        +(o.j.length<J.length?' <u class="dsc-ap-jx">'+lettres(o.j)+'</u>':'')+'</span></div>'}).join('')+'</li>';
  };
  var un=J.length===1, jn=un?((DSC_J.find(function(x){return x[0]===J[0]})||[])[2]||'').toLowerCase():'';
  var sous=un?(it.length?dscPlur(it.length,'case')+' à cocher le '+jn:'Rien à cocher le '+jn)
    :(it.length?dscPlur(it.length,'règle')+' · '+dscJoursTxt(J):'Rien à cocher '+dscJoursTxt(J));
  var tous=J.length>=7, sem=J.length===5&&[1,2,3,4,5].every(function(d){return J.indexOf(d)>=0}), we=J.length===2&&J.indexOf(6)>=0&&J.indexOf(0)>=0;
  h.innerHTML='<header class="cpa-lot-h"><div><h3>Ta checklist du soir</h3><span>'+esc(sous)+'</span></div></header>'
    +'<div class="dsc-apj"><div class="dsc-r-j dsc-apj-j" role="group" aria-label="Jours de la semaine">'+DSC_J.map(function(x){var on=J.indexOf(x[0])>=0;
        return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" data-tip="'+x[2]+'" onclick="dscCfgJourSel('+x[0]+')">'+x[1]+'</button>'}).join('')+'</div>'
      +'<div class="dsc-apj-p">'+[['tous','Tous',tous],['semaine','Semaine',sem],['we','Week-end',we]].map(function(p){
        return '<button type="button" class="'+(p[2]?'on':'')+'" onclick="dscCfgJoursPreset(\''+p[0]+'\')">'+p[1]+'</button>'}).join('')+'</div>'
      +'<span class="dsc-apj-t">Ce que tu ajoutes vaut pour ces jours.</span></div>'
    +(it.length?'<ul class="cpa-li dsc-ap-l">'
      +(gen.length?groupe('Pour tous les comptes','<span class="dsc-ap-lg gen">'+dscIco('pile')+'</span>',gen):'')
      +ordre.map(function(n){return groupe(esc(dscNom(n)),'<span class="dsc-ap-lg">'+(fLogo((A[n]||{}).propFirm||'','sm')||'')+'</span>',parC[n])}).join('')+'</ul>'
      :'<div class="cpa-lot-vide">'+dscIco('lune')+'<b>Rien à cocher '+(un?'ce jour-là':'ces jours-là')+'</b><span>Ajoute une règle à gauche : elle apparaît ici, dans la checklist du soir.</span></div>')
    +'<footer class="cpa-lot-p"><button type="button" class="cp-btn cp-or cpa-go" onclick="dscCfgEnregistrer()">'+dscIco('ok')+'Enregistrer mes règles</button></footer>';
}
function dscCfgJourSel(d){
  var C=DSC.cfg, J=dscJours().slice(), i=J.indexOf(d);
  if(i>=0){if(J.length===1){dscToast('Au moins un jour');return}J.splice(i,1)}else J.push(d);
  C.jours=DSC_SEMAINE.filter(function(x){return J.indexOf(x)>=0});
  dscCfgRendre();
}
function dscCfgJoursPreset(p){DSC.cfg.jours=p==='semaine'?[1,2,3,4,5]:p==='we'?[6,0]:DSC_SEMAINE.slice();dscCfgRendre()}
async function dscCfgEnregistrer(){
  var C=DSC.cfg; if(!C)return;
  var R=riskData();
  R.regles=C.B.regles.filter(function(r){return String(r.label||'').trim()});
  R.comptes=C.B.comptes;
  await riskSave();
  dscCfgFermer(true);
  if(typeof currentView!=='undefined'&&currentView==='risk')dscRendre();
  dscMajNav();
  dscToast('Règles enregistrées');
}
function dscToast(t){
  var e=document.getElementById('dsc-toast');
  if(!e){e=document.createElement('div');e.id='dsc-toast';e.setAttribute('role','status');document.body.appendChild(e)}
  e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');
  clearTimeout(DSC.tToast);DSC.tToast=setTimeout(function(){e.classList.remove('on')},1800);
}
