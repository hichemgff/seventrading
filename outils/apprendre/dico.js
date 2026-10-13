/* ══════════════════════════════════════════════════════════════════
   LE DICTIONNAIRE — le lexique du trader et le coin apprentissage
   (vue « dico », hôte #dico, données DICO_TERMES de lexique.js)
   Au style d'Apple (iOS 26 / macOS 26 ; choix de l'utilisateur, 13
   octobre 2026) : cartes de verre neutres, la couleur d'une catégorie
   seulement dans sa tuile d'icône ou son point, vert et rouge pleins
   seulement pour juste / faux (« Je savais », « À revoir », le quiz).
   En haut un pupitre (le mot « LEXIQUE » géant, le seul de la page) :
   le titre, la recherche (#dc2-q, liste .dc2-res : flèches, Entrée,
   Échap), le terme du jour (un par jour de Paris) et cinq instruments
   (appris, à revoir, série, meilleur quiz, favoris).
   Puis les catégories en pastilles, l'index A → Z, les termes en cartes ;
   une fiche s'ouvre en panneau latéral (#dc2-fiche, bas d'écran au
   téléphone) : définition, exemple, termes liés, « Dans Minotor ».
   Le coin apprentissage : cartes mémoire (répétition espacée) et quiz
   de 10 questions. Données : data.apprendre = {favs:[], cartes:{id:{n,
   prochain}}, quiz:{meilleur, faits, dernier, der}, serie:{n, der, max}}.
   La recherche n'est jamais redessinée : elle garde la main en tapant.
   ══════════════════════════════════════════════════════════════════ */
var DICO={cat:'tous',q:'',fav:false,tout:false,sel:-1,vus:[],ouvert:null,retour:null,
  mc:null,mcDeck:'tous',qz:null,qzDeck:'tous'};
/* Intervalles de la répétition espacée, en jours, selon le nombre de fois sue d'affilée. */
var DICO_INTERV=[0,1,3,7,16,35,90];
var DICO_SERIE=12, DICO_APPRIS=2;
var DICO_ICO={
  loupe:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  etoile:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  livre:'<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/>',
  cartes:'<rect x="3" y="7" width="13" height="14" rx="2.5"/><path d="M8 3.5h10.5A2.5 2.5 0 0121 6v11"/>',
  quiz:'<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4M12 16.8h.01"/>',
  flamme:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 01-10 0c0-2.2 1-3.7 2.3-4.8.2 1.6 1 2.6 2 3 .1-3.2-.3-5.6.7-8.2z"/>',
  coche:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  croix:'<path d="M7 7l10 10M17 7L7 17"/>',
  fleche:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  gauche:'<path d="M15 6l-6 6 6 6"/>', droite:'<path d="M9 6l6 6-6 6"/>',
  retourner:'<path d="M4 12a8 8 0 0113.7-5.6L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 01-13.7 5.6L4 15"/><path d="M4 20v-5h5"/>',
  cerveau:'<path d="M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 002 5 3 3 0 003 3h1V4z"/><path d="M15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-3 3h-1V4z"/>',
  calendrier:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  immeuble:'<path d="M4 21h16M6 21V8l6-4 6 4v13"/><path d="M10 21v-5h4v5M9.5 11h.01M14.5 11h.01"/>',
  bouclier:'<path d="M12 3l8 3v6c0 4.6-3.4 8.3-8 9-4.6-.7-8-4.4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  eclair:'<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
  globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17"/>',
  bougies:'<path d="M7 3v4M7 15v6M17 5v3M17 17v4"/><rect x="5" y="7" width="4" height="8" rx="1"/><rect x="15" y="8" width="4" height="9" rx="1"/>',
  annonce:'<path d="M4 10v4h3l6 4V6L7 10z"/><path d="M16.5 9a4 4 0 010 6M19 6.5a7.5 7.5 0 010 11"/>',
  stats:'<path d="M4 20h16"/><rect x="6" y="11" width="3" height="7" rx="1"/><rect x="11" y="6" width="3" height="12" rx="1"/><rect x="16" y="13.5" width="3" height="4.5" rx="1"/>',
  tete:'<path d="M15 20v-3h2a2 2 0 002-2v-2l1.5-.5-1.5-3A7 7 0 005 9c0 2.5 1 4 2 5v6"/><path d="M10 9.5a2 2 0 114 .5c0 1-1 1.3-1.5 2"/>',
  ecran:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 12l3-3 2 2 4-4"/>',
  eq:'<path d="M5 8h6M8 5v6M13 8h6M5 16h6M13 15h6M13 18h6"/>',
  cible:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2"/>',
  carte:'<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M3 10h18M15.5 15h2.5"/>',
  live:'<circle cx="12" cy="12" r="2"/><path d="M8.5 8.5a5 5 0 000 7M15.5 8.5a5 5 0 010 7M5.6 5.6a9 9 0 000 12.8M18.4 5.6a9 9 0 010 12.8"/>',
  comparer:'<path d="M4 7.5h14.5M15 4l3.5 3.5L15 11"/><path d="M20 16.5H5.5M9 13l-3.5 3.5L9 20"/>',
  compta:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  coffre:'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="12" cy="12" r="3.2"/><path d="M12 8.8V7.5M12 16.5v-1.3M8.8 12H7.5M16.5 12h-1.3"/>',
  drapeau:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  firme:'<path d="M4 20h16M6 20V9l6-4 6 4v11"/><path d="M10 20v-5h4v5"/>'
};
var DICO_MIC={eq:'eq',disc:'bouclier',chal:'cible',fin:'carte',live:'live',cmp:'comparer',stats:'stats',cal:'calendrier',mt:'ecran',compta:'compta',coffre:'coffre',obj:'drapeau',cycles:'firme'};
function dicoIco(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(DICO_ICO[k]||'')+'</svg>'}

/* ── Petits outils ── */
function dicoE(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
/* La typographie française : espaces insécables devant : ; ? ! » % $, après «, entre les milliers. */
function dicoTypo(h){return h.replace(/ ([:;?!»%$€])/g,' $1').replace(/« /g,'« ').replace(/(\d) (?=\d{3}\b)/g,'$1 ')}
function dicoT(s){return dicoTypo(dicoE(s))}
function dicoNorm(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[’']/g,' ')}
function dicoCalme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function dicoAuj(){return typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10)}
function dicoDecale(iso,n){var d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+n);return typeof isoDay==='function'?isoDay(d):d.toISOString().slice(0,10)}
function dicoJourLib(iso,o){return new Date(iso+'T12:00:00').toLocaleDateString('fr-FR',o||{weekday:'long',day:'numeric',month:'long'})}
function dicoPlur(n,s,p){return n+' '+(n>1?(p||s+'s'):s)}
function dicoRgb(h){h=h.replace('#','');return parseInt(h.slice(0,2),16)+','+parseInt(h.slice(2,4),16)+','+parseInt(h.slice(4,6),16)}
function dicoCat(k){for(var i=0;i<DICO_CATS.length;i++)if(DICO_CATS[i].k===k)return DICO_CATS[i];return DICO_CATS[0]}
function dicoStyle(t){var c=dicoCat(t.c);return '--c:'+c.c+';--cr:'+dicoRgb(c.c)}
var _dicoIdx=null,_dicoTri=null;
function dicoTerme(id){if(!_dicoIdx){_dicoIdx={};DICO_TERMES.forEach(function(t){_dicoIdx[t.i]=t})}return _dicoIdx[id]||null}
function dicoTries(){
  if(!_dicoTri)_dicoTri=DICO_TERMES.slice().sort(function(a,b){return dicoNorm(a.t).localeCompare(dicoNorm(b.t),'fr')});
  return _dicoTri;
}
function dicoLettre(t){var l=dicoNorm(t.t).charAt(0).toUpperCase();return /[A-Z]/.test(l)?l:'#'}
function dicoPhrase1(s){var m=String(s).match(/^.*?[.!?](\s|$)/);return (m?m[0]:s).trim()}

/* ── Les données du membre ── */
function dicoD(){
  var d=(typeof getUserData==='function'&&getUserData())||(window._dicoTmp=window._dicoTmp||{});
  var a=d.apprendre;
  if(!a||typeof a!=='object')a=d.apprendre={};
  if(!Array.isArray(a.favs))a.favs=[];
  if(!a.cartes||typeof a.cartes!=='object')a.cartes={};
  if(!a.quiz||typeof a.quiz!=='object')a.quiz={meilleur:0,faits:0};
  if(!a.serie||typeof a.serie!=='object')a.serie={n:0,der:'',max:0};
  return a;
}
function dicoSauver(){var d=typeof getUserData==='function'&&getUserData();if(d&&typeof saveUserData==='function'){try{saveUserData(d)}catch(e){console.error(e)}}}
function dicoEstFav(id){return dicoD().favs.indexOf(id)>=0}
function dicoAppris(){var c=dicoD().cartes,n=0;for(var k in c)if(dicoTerme(k)&&(c[k].n||0)>=DICO_APPRIS)n++;return n}
function dicoDus(deck){var c=dicoD().cartes,auj=dicoAuj();return DICO_TERMES.filter(function(t){var x=c[t.i];return x&&(deck==='tous'||!deck||t.c===deck)&&(x.prochain||'')<=auj})}
function dicoSerieVue(){var s=dicoD().serie,auj=dicoAuj();return (s.der===auj||s.der===dicoDecale(auj,-1))?(s.n||0):0}
/* Une activité d'apprentissage (une carte répondue, un quiz fini) fait vivre la série de jours. */
function dicoSerieTouche(){
  var s=dicoD().serie,auj=dicoAuj();
  if(s.der===auj)return;
  s.n=s.der===dicoDecale(auj,-1)?(s.n||0)+1:1;s.der=auj;s.max=Math.max(s.max||0,s.n);
}
/* Le terme du jour : un par jour de Paris, tous vus avant qu'un revienne (97 est premier avec le nombre de termes). */
function dicoDuJour(iso){
  var n=DICO_TERMES.length, j=Math.round(Date.parse((iso||dicoAuj())+'T00:00:00Z')/864e5);
  return DICO_TERMES[(((j*97+13)%n)+n)%n];
}
/* Un tirage reproductible (les nouvelles cartes d'un jour restent les mêmes). */
function dicoMelange(l,graine){
  var a=l.slice(),s=graine%2147483647;if(s<=0)s+=2147483646;
  for(var i=a.length-1;i>0;i--){s=s*16807%2147483647;var j=s%(i+1);var x=a[i];a[i]=a[j];a[j]=x}
  return a;
}
function dicoAlea(l){var a=l.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var x=a[i];a[i]=a[j];a[j]=x}return a}

/* ── La recherche ── */
function dicoScore(t,q){
  var nt=dicoNorm(t.t),ne=dicoNorm(t.en),na=dicoNorm(t.a);
  if(nt===q)return 1000;
  if(nt.indexOf(q)===0)return 900-nt.length;
  if((' '+nt).indexOf(' '+q)>=0)return 800-nt.length;
  if(nt.indexOf(q)>=0)return 700;
  if(ne&&(ne===q||ne.indexOf(q)===0||(' '+ne).indexOf(' '+q)>=0))return 600;
  if(na&&(' '+na).indexOf(' '+q)>=0)return 550;
  if(ne.indexOf(q)>=0||na.indexOf(q)>=0)return 450;
  if(q.length>=3&&dicoNorm(t.d).indexOf(q)>=0)return 200;
  return -1;
}
function dicoCherche(q){
  q=dicoNorm(q).trim();if(!q)return [];
  return DICO_TERMES.map(function(t){return {t:t,s:dicoScore(t,q)}}).filter(function(x){return x.s>=0})
    .sort(function(a,b){return b.s-a.s||dicoNorm(a.t.t).localeCompare(dicoNorm(b.t.t),'fr')}).map(function(x){return x.t});
}
/* Surligne la recherche dans un nom, sans tenir compte des accents. */
function dicoMarque(txt,q){
  q=dicoNorm(q).trim();if(!q)return dicoT(txt);
  var map=[],n='';
  for(var i=0;i<txt.length;i++){var c=dicoNorm(txt.charAt(i));for(var k=0;k<c.length;k++){n+=c.charAt(k);map.push(i)}}
  var p=n.indexOf(q);if(p<0)return dicoT(txt);
  var a=map[p],b=map[p+q.length-1]+1;
  return dicoT(txt.slice(0,a))+'<mark>'+dicoT(txt.slice(a,b))+'</mark>'+dicoT(txt.slice(b));
}
/* Les termes que la page montre, dans l'ordre (aussi l'ordre de « Précédent / Suivant » de la fiche). */
function dicoListe(){
  var l=DICO.q.trim()?dicoCherche(DICO.q):dicoTries();
  if(DICO.cat!=='tous')l=l.filter(function(t){return t.c===DICO.cat});
  if(DICO.fav)l=l.filter(function(t){return dicoEstFav(t.i)});
  return l;
}

/* ══════ Le rendu ══════ */
function dicoRendre(){
  var h=document.getElementById('dico');if(!h)return;
  if(!h.dataset.pret)dicoSquelette(h);
  dicoHautMaj();dicoNavMaj();dicoListeMaj();dicoMcMaj();dicoQzMaj();
  if(window.dicoEntree){
    window.dicoEntree=0;
    if(!dicoCalme()){h.classList.remove('dc2-anim');void h.offsetWidth;h.classList.add('dc2-anim');clearTimeout(DICO._an);DICO._an=setTimeout(function(){h.classList.remove('dc2-anim')},2400)}
  }
}
function dicoSquelette(h){
  h.dataset.pret='1';
  h.innerHTML='<section class="dc2-salle" id="dc2-salle" aria-label="Le lexique du trader">'
    +'<div class="dc2-s-fond" aria-hidden="true"><b class="dc2-s-mot">LEXIQUE</b></div>'
    +'<div class="dc2-s-g">'
      +'<div class="dc2-sur">Apprendre · <span id="dc2-nb"></span></div>'
      +'<h1>Le dictionnaire du trader</h1>'
      +'<p class="dc2-s-p">Les mots des prop firms, des futures et du marché, expliqués simplement, avec des exemples chiffrés. Puis des cartes mémoire et un quiz pour les retenir.</p>'
      +'<div class="dc2-q">'+dicoIco('loupe')
        +'<input id="dc2-q" type="search" role="combobox" aria-expanded="false" aria-controls="dc2-res" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="Chercher : drawdown, VWAP, FOMC…" aria-label="Chercher un terme">'
        +'<div class="dc2-res" id="dc2-res" role="listbox" aria-label="Termes trouvés" hidden></div></div>'
      +'<div class="dc2-raccs"><button type="button" class="dc2-btn" data-aller="dc2-coin-mc">'+dicoIco('cartes')+'Cartes mémoire</button>'
        +'<button type="button" class="dc2-btn" data-aller="dc2-coin-qz">'+dicoIco('quiz')+'Quiz de 10 questions</button></div>'
    +'</div>'
    +'<div class="dc2-jour" id="dc2-jour"></div>'
    +'<div class="dc2-ks" id="dc2-ks" data-carre></div>'
  +'</section>'
  +'<div class="dc2-bar">'
    +'<div class="dc2-cats" id="dc2-cats" role="group" aria-label="Catégories"></div>'
    +'<div class="dc2-az" id="dc2-az" role="group" aria-label="Index de A à Z"></div>'
  +'</div>'
  +'<section class="dc2-liste" id="dc2-liste" aria-label="Les termes"></section>'
  +'<section class="dc2-coin" id="dc2-coin" aria-labelledby="dc2-coin-t">'
    +'<div class="dc2-coin-h"><span class="dc2-tuile">'+dicoIco('cerveau')+'</span><div><h2 id="dc2-coin-t">Le coin apprentissage</h2>'
      +'<p>Révise un peu chaque jour : une carte sue revient de plus en plus tard, une carte ratée revient vite.</p></div></div>'
    +'<div class="dc2-coin-g"><div class="dc2-plq" id="dc2-coin-mc"></div><div class="dc2-plq" id="dc2-coin-qz"></div></div>'
  +'</section>';
  var q=h.querySelector('#dc2-q');
  q.addEventListener('input',function(){DICO.q=q.value;DICO.sel=-1;DICO.tout=false;dicoListeMaj();dicoResMaj()});
  q.addEventListener('keydown',dicoQTouche);
  q.addEventListener('focus',function(){if(q.value.trim())dicoResMaj()});
  q.addEventListener('blur',function(){setTimeout(function(){if(document.activeElement!==q)dicoResFermer()},120)});
  h.addEventListener('click',dicoClic);
  h.addEventListener('keydown',dicoToucheHote);
}

/* Le pupitre : le terme du jour et les instruments. */
function dicoHautMaj(){
  var a=dicoD(), t=dicoDuJour(), c=dicoCat(t.c), n=DICO_TERMES.length;
  document.getElementById('dc2-nb').textContent=n+' termes';
  var fav=dicoEstFav(t.i);
  document.getElementById('dc2-jour').setAttribute('style',dicoStyle(t));
  document.getElementById('dc2-jour').innerHTML='<div class="dc2-j-h"><span class="dc2-j-sur">'+dicoIco('calendrier')+'Le terme du jour · '+dicoE(dicoJourLib(dicoAuj()))+'</span>'
      +dicoFavBtn(t.i,fav)+'</div>'
    +dicoCatLib(c)
    +'<b class="dc2-j-t">'+dicoT(t.t)+'</b>'+(t.en?'<em class="dc2-j-en">'+dicoT(t.en)+'</em>':'')
    +'<p class="dc2-j-d">'+dicoT(t.d)+'</p>'
    +'<button type="button" class="dc2-btn clair" data-ouvrir="'+t.i+'">Lire la fiche'+dicoIco('fleche')+'</button>';
  var ap=dicoAppris(), dus=dicoDus('tous').length, se=dicoSerieVue(), q=a.quiz;
  var k=function(cls,lab,val,sous,extra){return '<div class="dc2-k '+cls+'"><span>'+lab+'</span><b>'+val+'</b>'+(extra||'')+'<em>'+sous+'</em></div>'};
  document.getElementById('dc2-ks').innerHTML=
    k('appris','Termes appris',ap+'<small>/'+n+'</small>','Sus '+DICO_APPRIS+' fois de suite',dicoPiste(ap/n,'dc2-k-b'))
   +k('revoir','À revoir aujourd’hui',dus,dus?'Les cartes qui reviennent':'Rien d’urgent')
   +k('serie','Série',se+'<small> '+(se>1?'jours':'jour')+'</small>',(a.serie.max?'Record '+dicoPlur(a.serie.max,'jour'):'Un peu chaque jour'))
   +k('quiz','Meilleur quiz',(q.faits?(q.meilleur||0):'—')+'<small>/10</small>',q.faits?dicoPlur(q.faits,'quiz fait','quiz faits'):'Pas encore tenté')
   +k('favs','Favoris',a.favs.filter(dicoTerme).length,'Tes termes étoilés');
}
/* La catégorie d'un terme : sa tuile d'icône (le symbole à la couleur de la catégorie, sur le gris d'Apple) et son nom en gris. */
function dicoCatLib(c){return '<span class="dc2-pil" style="--c:'+c.c+'"><span class="dc2-ct">'+dicoIco(c.ic)+'</span>'+dicoE(c.n)+'</span>'}
/* La piste de progression d'Apple (apProg du socle) : opaque, la part faite pleine et grise. */
function dicoPiste(p,cls){
  if(typeof apProg==='function')return apProg(p,{t:'neu',h:4,cls:cls});
  return '<i class="ap-pg '+(cls||'')+'" style="--p:'+Math.round(Math.max(0,Math.min(1,p))*100)+'%"><i></i></i>';
}
function dicoFavBtn(id,on,cls){
  return '<button type="button" class="dc2-fav'+(cls?' '+cls:'')+'" data-fav="'+id+'" aria-pressed="'+(on?'true':'false')+'" aria-label="'+(on?'Retirer des favoris':'Ajouter aux favoris')+'" data-tip="'+(on?'Retirer des favoris':'Ajouter aux favoris')+'">'+dicoIco('etoile')+'</button>';
}
/* Les catégories et l'index A → Z. */
function dicoNavMaj(){
  var nb={tous:DICO_TERMES.length};DICO_TERMES.forEach(function(t){nb[t.c]=(nb[t.c]||0)+1});
  var nf=dicoD().favs.filter(dicoTerme).length;
  var b=function(k,lab,n,st,ic){var on=k==='_fav'?DICO.fav:(!DICO.fav&&DICO.cat===k);
    return '<button type="button" class="dc2-cat" data-cat="'+k+'" aria-pressed="'+on+'"'+(st?' style="'+st+'"':'')+'>'+(ic||'<span class="dc2-pt"></span>')+'<span>'+lab+'</span><b>'+n+'</b></button>'};
  document.getElementById('dc2-cats').innerHTML=b('tous','Tous',nb.tous,'',dicoIco('livre'))
    +DICO_CATS.map(function(c){return b(c.k,c.n,nb[c.k]||0,'--c:'+c.c+';--cr:'+dicoRgb(c.c))}).join('')
    +b('_fav','Favoris',nf,'',dicoIco('etoile'));
  var pres={};dicoListe().forEach(function(t){pres[dicoLettre(t)]=1});
  var cherche=!!DICO.q.trim();
  document.getElementById('dc2-az').innerHTML='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(function(l){
    var ok=pres[l]&&!cherche;
    return '<button type="button" class="dc2-l" data-lettre="'+l+'"'+(ok?'':' disabled aria-disabled="true"')+' aria-label="Les termes en '+l+'">'+l+'</button>'}).join('');
}
function dicoCarteHTML(t,i){
  var c=dicoCat(t.c),fav=dicoEstFav(t.i);
  return '<article class="dc2-c" data-id="'+t.i+'" style="'+dicoStyle(t)+';--i:'+Math.min(i,30)+'">'
    +'<button type="button" class="dc2-c-o" data-ouvrir="'+t.i+'" aria-label="Ouvrir la fiche : '+dicoE(t.t)+'">'
      +'<span class="dc2-c-cat"><span class="dc2-pt"></span>'+dicoE(c.n)+'</span>'
      +'<b class="dc2-c-t">'+dicoMarque(t.t,DICO.q)+'</b>'+(t.en?'<em class="dc2-c-en">'+dicoMarque(t.en,DICO.q)+'</em>':'')
      +'<span class="dc2-c-d">'+dicoT(dicoPhrase1(t.d))+'</span>'
    +'</button>'+dicoFavBtn(t.i,fav)+'</article>';
}
var DICO_PAGE=36;
function dicoListeMaj(){
  var h=document.getElementById('dc2-liste');if(!h)return;
  var l=dicoListe(), q=DICO.q.trim(), tous=l.length;
  DICO.vus=l.map(function(t){return t.i});
  var coupe=!q&&DICO.cat==='tous'&&!DICO.fav&&!DICO.tout&&l.length>DICO_PAGE;
  if(coupe)l=l.slice(0,DICO_PAGE);
  var tete='<div class="dc2-l-tete"><b>'+(q?dicoPlur(tous,'résultat')+' pour « '+dicoE(q)+' »':DICO.fav?dicoPlur(tous,'favori'):DICO.cat==='tous'?'Tout le lexique · '+dicoPlur(tous,'terme'):dicoE(dicoCat(DICO.cat).n)+' · '+dicoPlur(tous,'terme'))+'</b>'
    +(q||DICO.cat!=='tous'||DICO.fav?'<button type="button" class="dc2-btn sm" data-raz>'+dicoIco('croix')+'Tout le lexique</button>':'')+'</div>';
  var corps='';
  if(!tous){
    corps='<div class="dc2-vide">'+dicoIco(DICO.fav?'etoile':'loupe')+'<b>'+(DICO.fav?'Aucun favori pour l’instant':'Aucun terme pour « '+dicoE(q)+' »')+'</b>'
      +'<span>'+(DICO.fav?'Touche l’étoile d’un terme pour le garder ici.':'Essaie le mot anglais, un sigle (DLL, VWAP…) ou un mot plus court.')+'</span></div>';
  }else if(q){
    corps='<div class="dc2-grille">'+l.map(dicoCarteHTML).join('')+'</div>';
  }else{
    var groupes=[],cur=null;
    l.forEach(function(t){var le=dicoLettre(t);if(!cur||cur.l!==le){cur={l:le,t:[]};groupes.push(cur)}cur.t.push(t)});
    var k=0;
    corps=groupes.map(function(g){return '<div class="dc2-grp" id="dc2-l-'+g.l+'"><h3 class="dc2-l-h"><b>'+g.l+'</b><small>'+g.t.length+'</small></h3>'
      +'<div class="dc2-grille">'+g.t.map(function(t){return dicoCarteHTML(t,k++)}).join('')+'</div></div>'}).join('');
    if(coupe)corps+='<div class="dc2-plus"><button type="button" class="dc2-btn clair" data-plus>Voir les '+(tous-l.length)+' autres termes'+dicoIco('fleche')+'</button></div>';
  }
  h.innerHTML=tete+corps;
}
function dicoCascade(){
  var h=document.getElementById('dc2-liste');if(!h||dicoCalme())return;
  h.classList.remove('dc2-casc');void h.offsetWidth;h.classList.add('dc2-casc');
  clearTimeout(DICO._ca);DICO._ca=setTimeout(function(){h.classList.remove('dc2-casc')},1400);
}
/* La liste sous la recherche. */
function dicoResMaj(){
  var r=document.getElementById('dc2-res'),q=document.getElementById('dc2-q');if(!r)return;
  var l=dicoCherche(DICO.q).slice(0,7);
  if(!DICO.q.trim()){dicoResFermer();return}
  if(DICO.sel>=l.length)DICO.sel=l.length-1;
  r.innerHTML=l.length?l.map(function(t,i){var c=dicoCat(t.c);
      return '<div class="dc2-r'+(i===DICO.sel?' sel':'')+'" role="option" id="dc2-r-'+i+'" aria-selected="'+(i===DICO.sel)+'" data-ouvrir="'+t.i+'" style="'+dicoStyle(t)+'">'
        +'<span class="dc2-pt"></span><b>'+dicoMarque(t.t,DICO.q)+'</b>'+(t.en?'<em>'+dicoMarque(t.en,DICO.q)+'</em>':'')+'<span class="dc2-r-c">'+dicoE(c.n)+'</span></div>'}).join('')
    :'<div class="dc2-r-vide">Aucun terme ne correspond.</div>';
  r.hidden=false;q.setAttribute('aria-expanded','true');
  if(DICO.sel>=0)q.setAttribute('aria-activedescendant','dc2-r-'+DICO.sel);else q.removeAttribute('aria-activedescendant');
  r._l=l;
}
function dicoResFermer(){var r=document.getElementById('dc2-res'),q=document.getElementById('dc2-q');if(r){r.hidden=true;r._l=null}if(q){q.setAttribute('aria-expanded','false');q.removeAttribute('aria-activedescendant')}DICO.sel=-1}
function dicoQTouche(e){
  var r=document.getElementById('dc2-res'),l=(r&&r._l)||[],q=e.currentTarget;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    if(!q.value.trim())return;e.preventDefault();
    if(r.hidden){dicoResMaj();l=r._l||[]}
    if(!l.length)return;
    DICO.sel=e.key==='ArrowDown'?(DICO.sel+1)%l.length:(DICO.sel<=0?l.length-1:DICO.sel-1);dicoResMaj();
    var s=r.querySelector('.sel');if(s&&s.scrollIntoView)s.scrollIntoView({block:'nearest'});
  }else if(e.key==='Enter'){
    e.preventDefault();var t=l[DICO.sel>=0?DICO.sel:0];
    if(t){dicoResFermer();dicoOuvrir(t.i,q)}
  }else if(e.key==='Escape'){
    e.preventDefault();e.stopPropagation();
    if(r&&!r.hidden)dicoResFermer();
    else if(q.value){q.value='';DICO.q='';dicoListeMaj();dicoNavMaj()}
  }
}
function dicoClic(e){
  var el;
  if((el=e.target.closest('[data-fav]'))){e.preventDefault();dicoFav(el.dataset.fav);return}
  if((el=e.target.closest('[data-ouvrir]'))){dicoResFermer();dicoOuvrir(el.dataset.ouvrir,el);return}
  if((el=e.target.closest('.dc2-cat'))){
    var k=el.dataset.cat;
    if(k==='_fav'){DICO.fav=!DICO.fav;if(DICO.fav)DICO.cat='tous'}else{DICO.fav=false;DICO.cat=k}
    DICO.tout=false;dicoNavMaj();dicoListeMaj();dicoCascade();
    var cats=document.querySelector('#dico .dc2-cats [data-cat="'+k+'"]');if(cats)cats.focus();
    return;
  }
  if((el=e.target.closest('.dc2-l'))){if(el.disabled)return;dicoAllerLettre(el.dataset.lettre);return}
  if(e.target.closest('[data-plus]')){DICO.tout=true;dicoListeMaj();var bt=document.querySelectorAll('#dc2-liste .dc2-c-o')[DICO_PAGE];if(bt)bt.focus({preventScroll:true});return}
  if(e.target.closest('[data-raz]')){DICO.q='';DICO.cat='tous';DICO.fav=false;DICO.tout=false;var q=document.getElementById('dc2-q');if(q)q.value='';dicoNavMaj();dicoListeMaj();dicoCascade();return}
  if((el=e.target.closest('[data-aller]'))){var c=document.getElementById(el.dataset.aller);if(c){c.scrollIntoView({behavior:dicoCalme()?'auto':'smooth',block:'start'});var f=c.querySelector('button:not([disabled])');if(f)setTimeout(function(){f.focus({preventScroll:true})},dicoCalme()?0:450)}return}
  if((el=e.target.closest('[data-mc]'))){dicoMcAction(el.dataset.mc,el);return}
  if((el=e.target.closest('[data-qz]'))){dicoQzAction(el.dataset.qz,el);return}
  if((el=e.target.closest('[data-deck]'))){dicoDeck(el.dataset.deck,el.dataset.v);return}
}
function dicoToucheHote(e){
  // Au quiz, 1 à 4 (ou A à D) répondent.
  if(!DICO.qz||DICO.qz.fini||!e.target.closest('#dc2-coin-qz'))return;
  var m={'1':0,'2':1,'3':2,'4':3,a:0,b:1,c:2,d:3}[String(e.key).toLowerCase()];
  if(m==null||e.metaKey||e.ctrlKey||e.altKey)return;
  var q=DICO.qz.qs[DICO.qz.i];if(!q||q.rep!=null)return;
  e.preventDefault();dicoQzRepondre(m);
}
function dicoAllerLettre(l){
  if(!DICO.tout&&DICO.cat==='tous'&&!DICO.fav&&!DICO.q.trim()){DICO.tout=true;dicoListeMaj()}
  var g=document.getElementById('dc2-l-'+l);if(!g)return;
  var y=g.getBoundingClientRect().top+window.scrollY-130;
  window.scrollTo({top:Math.max(0,y),behavior:dicoCalme()?'auto':'smooth'});
  var b=g.querySelector('.dc2-c-o');if(b)setTimeout(function(){b.focus({preventScroll:true})},dicoCalme()?0:420);
}
function dicoFav(id){
  var a=dicoD(),p=a.favs.indexOf(id);
  if(p>=0)a.favs.splice(p,1);else a.favs.push(id);
  dicoSauver();
  var on=p<0;
  document.querySelectorAll('[data-fav="'+id+'"]').forEach(function(b){b.setAttribute('aria-pressed',on?'true':'false');var l=on?'Retirer des favoris':'Ajouter aux favoris';
    if(!b.classList.contains('lg'))b.setAttribute('aria-label',l);b.setAttribute('data-tip',l);var s=b.querySelector('span');if(s)s.textContent=on?'Dans tes favoris':'Ajouter aux favoris';
    if(on&&!dicoCalme()){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}});
  dicoHautMaj();dicoNavMaj();
  if(DICO.fav)dicoListeMaj();
}

/* ══════ La fiche d'un terme (panneau latéral) ══════ */
function dicoOuvrir(id,depuis){
  var t=dicoTerme(id);if(!t)return;
  var ov=document.getElementById('dc2-fiche');
  if(!ov){
    ov=document.createElement('div');ov.id='dc2-fiche';ov.className='dc2-ov';ov.setAttribute('data-casse','non');
    ov.innerHTML='<div class="dc2-voile" data-fermer></div><aside class="dc2-p" role="dialog" aria-modal="true" aria-labelledby="dc2-p-t"></aside>';
    ov.addEventListener('click',dicoFicheClic);
    ov.addEventListener('keydown',dicoFicheTouche);
    document.body.appendChild(ov);
  }
  var deja=ov.classList.contains('on');
  if(!deja)DICO.retour=depuis&&depuis.focus?depuis:document.activeElement;
  DICO.ouvert=id;
  var p=ov.querySelector('.dc2-p'),c=dicoCat(t.c),a=dicoD(),cr=a.cartes[id],auj=dicoAuj();
  p.setAttribute('style',dicoStyle(t));
  var liste=DICO.vus.indexOf(id)>=0?DICO.vus:dicoTries().map(function(x){return x.i});
  var pos=liste.indexOf(id);
  var etat=!cr?'Pas encore révisée en carte mémoire.'
    :(cr.n||0)>=DICO_APPRIS?'Apprise : sue '+dicoPlur(cr.n,'fois')+' de suite. Elle revient '+(cr.prochain<=auj?'aujourd’hui':'le '+dicoJourLib(cr.prochain,{day:'numeric',month:'long'}))+'.'
    :(cr.n||0)>0?'Sue une fois. Elle revient '+(cr.prochain<=auj?'aujourd’hui':'le '+dicoJourLib(cr.prochain,{day:'numeric',month:'long'}))+'.'
    :'À revoir : elle revient dans tes prochaines cartes.';
  var m=t.m&&DICO_MINOTOR[t.m];
  p.innerHTML='<header class="dc2-p-h">'+dicoCatLib(c)
      +'<span class="dc2-p-pos">'+(pos+1)+' / '+liste.length+'</span>'
      +'<button type="button" class="dc2-x" data-fermer aria-label="Fermer la fiche">'+dicoIco('croix')+'</button></header>'
    +'<div class="dc2-p-b">'
      +'<h2 id="dc2-p-t" tabindex="-1">'+dicoT(t.t)+'</h2>'+(t.en?'<em class="dc2-p-en">En anglais : '+dicoT(t.en)+'</em>':'')
      +'<p class="dc2-p-d">'+dicoT(t.d)+'</p>'
      +(t.x?'<div class="dc2-ex"><span>Exemple</span><p>'+dicoT(t.x)+'</p></div>':'')
      +((t.l||[]).length?'<div class="dc2-p-s"><h3>Termes liés</h3><div class="dc2-lies">'+t.l.map(function(i){var u=dicoTerme(i);if(!u)return '';var uc=dicoCat(u.c);
          return '<button type="button" class="dc2-lie" data-lie="'+i+'" style="'+dicoStyle(u)+'"><span class="dc2-pt"></span>'+dicoT(u.t)+'</button>'}).join('')+'</div></div>':'')
      +(m?'<div class="dc2-p-s"><h3>Dans Minotor</h3><button type="button" class="dc2-go" data-go="'+t.m+'"><span class="dc2-tuile">'+dicoIco(DICO_MIC[t.m]||'livre')+'</span><span><b>'+dicoE(m[0])+'</b><small>La notion y sert : ouvre-le</small></span>'+dicoIco('droite')+'</button></div>':'')
      +'<div class="dc2-p-s"><h3>Ta carte mémoire</h3><p class="dc2-p-mc">'+dicoIco('cartes')+dicoE(etat)+'</p></div>'
    +'</div>'
    +'<footer class="dc2-p-f"><button type="button" class="dc2-btn sm" data-pas="-1" aria-label="Terme précédent"'+(pos<=0?' disabled':'')+'>'+dicoIco('gauche')+'<span>Précédent</span></button>'
      +'<button type="button" class="dc2-fav lg" data-fav="'+id+'" aria-pressed="'+dicoEstFav(id)+'" data-tip="'+(dicoEstFav(id)?'Retirer des favoris':'Ajouter aux favoris')+'">'+dicoIco('etoile')+'<span>'+(dicoEstFav(id)?'Dans tes favoris':'Ajouter aux favoris')+'</span></button>'
      +'<button type="button" class="dc2-btn sm" data-pas="1" aria-label="Terme suivant"'+(pos>=liste.length-1?' disabled':'')+'><span>Suivant</span>'+dicoIco('droite')+'</button></footer>';
  p._liste=liste;
  if(!deja){ov.classList.add('on');document.documentElement.classList.add('dc2-bloque')}
  else if(!dicoCalme()){p.classList.remove('change');void p.offsetWidth;p.classList.add('change')}
  p.querySelector('.dc2-p-b').scrollTop=0;
  var h2=p.querySelector('#dc2-p-t');setTimeout(function(){h2.focus({preventScroll:true})},deja?0:30);
}
function dicoFermer(){
  var ov=document.getElementById('dc2-fiche');if(!ov||!ov.classList.contains('on'))return;
  ov.classList.remove('on');document.documentElement.classList.remove('dc2-bloque');DICO.ouvert=null;
  var r=DICO.retour;DICO.retour=null;
  if(r&&document.contains(r)&&r.focus)r.focus({preventScroll:true});
  else if(DICO._ouvrant){var b=document.querySelector('#dico [data-ouvrir="'+DICO._ouvrant+'"]');if(b)b.focus({preventScroll:true})}
}
function dicoFicheClic(e){
  var el;
  if(e.target.closest('[data-fermer]')){dicoFermer();return}
  if((el=e.target.closest('[data-fav]'))){dicoFav(el.dataset.fav);return}
  if((el=e.target.closest('[data-lie]'))){dicoOuvrir(el.dataset.lie);return}
  if((el=e.target.closest('[data-pas]'))){dicoPas(+el.dataset.pas);return}
  if((el=e.target.closest('[data-go]'))){var m=DICO_MINOTOR[el.dataset.go];dicoFermer();if(m)setTimeout(function(){try{m[1]()}catch(x){console.error(x)}},60);return}
}
function dicoPas(n){
  var p=document.querySelector('#dc2-fiche .dc2-p');if(!p||!p._liste)return;
  var i=p._liste.indexOf(DICO.ouvert)+n;if(i<0||i>=p._liste.length)return;
  dicoOuvrir(p._liste[i]);
}
function dicoFicheTouche(e){
  if(e.key==='Escape'){if(document.querySelector('.jda-ov'))return;e.preventDefault();e.stopPropagation();dicoFermer();return}
  if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!/INPUT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();dicoPas(e.key==='ArrowLeft'?-1:1);return}
  if(e.key==='Tab'){
    var f=[].slice.call(document.querySelectorAll('#dc2-fiche .dc2-p button:not([disabled]),#dc2-fiche .dc2-p [tabindex="-1"]'));
    if(!f.length)return;var a=f[0],z=f[f.length-1];
    if(e.shiftKey&&(document.activeElement===a)){e.preventDefault();z.focus()}
    else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
  }
}

/* ══════ Le coin apprentissage : les paquets ══════ */
function dicoDeckRail(qui,cur){
  var nb={};DICO_TERMES.forEach(function(t){nb[t.c]=(nb[t.c]||0)+1});
  var b=function(k,lab,st){return '<button type="button" class="dc2-dk" data-deck="'+qui+'" data-v="'+k+'" aria-pressed="'+(cur===k)+'"'+(st?' style="'+st+'"':'')+'><span class="dc2-pt"></span>'+dicoE(lab)+'</button>'};
  return '<div class="dc2-dks" role="group" aria-label="Le paquet">'+b('tous','Tout le lexique')+DICO_CATS.map(function(c){return b(c.k,c.n,'--c:'+c.c+';--cr:'+dicoRgb(c.c))}).join('')+'</div>';
}
function dicoDeck(qui,v){
  if(qui==='mc'){DICO.mcDeck=v;DICO.mc=null;dicoMcMaj();var b=document.querySelector('#dc2-coin-mc [data-v="'+v+'"]');if(b)b.focus()}
  else{DICO.qzDeck=v;if(DICO.qz&&!DICO.qz.fini&&DICO.qz.i>0){}else DICO.qz=null;dicoQzMaj();var c=document.querySelector('#dc2-coin-qz [data-v="'+v+'"]');if(c)c.focus()}
}

/* ══════ Les cartes mémoire ══════ */
function dicoMcPreparer(prio){
  var a=dicoD(),deck=DICO.mcDeck,auj=dicoAuj();
  var dus=dicoDus(deck).sort(function(x,y){return (a.cartes[x.i].prochain||'').localeCompare(a.cartes[y.i].prochain||'')}).map(function(t){return t.i});
  if(prio&&prio.length)dus=prio.concat(dus.filter(function(i){return prio.indexOf(i)<0}));
  var neuves=dicoMelange(DICO_TERMES.filter(function(t){return !a.cartes[t.i]&&(deck==='tous'||t.c===deck)}),Math.round(Date.parse(auj+'T00:00:00Z')/864e5)+7).map(function(t){return t.i});
  var file=dus.slice(0,DICO_SERIE);
  for(var i=0;file.length<DICO_SERIE&&i<neuves.length;i++)file.push(neuves[i]);
  DICO.mc={file:file,i:0,ret:false,sus:0,rev:0,rejoue:{},fini:!file.length,vide:!file.length,dus:dus.length,neuves:neuves.length};
}
function dicoMcMaj(){
  var h=document.getElementById('dc2-coin-mc');if(!h)return;
  if(!DICO.mc)dicoMcPreparer();
  var M=DICO.mc, n=M.file.length;
  var tete='<div class="dc2-plq-h"><span class="dc2-tuile">'+dicoIco('cartes')+'</span><div><h3>Cartes mémoire</h3><p>Le terme d’un côté, la définition de l’autre. Sois honnête : c’est ce qui fait marcher la répétition.</p></div>'
    +'<span class="dc2-x-pil">'+dicoPlur(M.dus,'à revoir','à revoir')+' · '+dicoPlur(M.neuves,'nouvelle')+'</span></div>'+dicoDeckRail('mc',DICO.mcDeck);
  if(M.fini){
    var tot=M.sus+M.rev;
    h.innerHTML=tete+'<div class="dc2-mc-fin">'
      +(M.vide?'<span class="dc2-tuile">'+dicoIco('coche')+'</span><b>Tout est à jour dans ce paquet</b><span>Aucune carte à revoir ni à découvrir aujourd’hui. Reviens demain, ou choisis un autre paquet.</span>'
        :dicoAnneauHTML(M.sus,tot,'sues')+'<b>Série terminée</b><span>'+dicoPlur(M.sus,'carte sue','cartes sues')+', '+dicoPlur(M.rev,'à revoir','à revoir')+'. Les cartes sues reviendront plus tard, les autres très vite.</span>')
      +'<button type="button" class="dc2-btn clair" data-mc="encore">'+dicoIco('retourner')+'Une autre série</button></div>';
    return;
  }
  var id=M.file[M.i],t=dicoTerme(id),c=dicoCat(t.c),cr=dicoD().cartes[id];
  var bande='<div class="dc2-mc-pr" aria-hidden="true">'+dicoPiste(M.i/n)+'</div>'
    +'<div class="dc2-mc-et"><span>Carte '+(M.i+1)+' sur '+n+'</span><span>'+(!cr?'Nouvelle':(cr.n||0)>0?'Sue '+dicoPlur(cr.n,'fois'):'À revoir')+'</span></div>';
  var carte='<div class="dc2-mc-sc"><button type="button" class="dc2-mc-c'+(M.ret?' ret':'')+(M.entre&&!dicoCalme()?' entre':'')+'" id="dc2-mc-c" data-mc="tourner" style="'+dicoStyle(t)+'" aria-pressed="'+M.ret+'" aria-label="'+(M.ret?'Définition de '+dicoE(t.t)+'. Retourner la carte':'Terme : '+dicoE(t.t)+'. Retourner pour voir la définition')+'">'
      +'<span class="dc2-mc-in">'
        +'<span class="dc2-mc-f recto">'+dicoCatLib(c)+'<b>'+dicoT(t.t)+'</b>'+(t.en?'<em>'+dicoT(t.en)+'</em>':'')+'<small>'+dicoIco('retourner')+'Retourne la carte pour voir la définition</small></span>'
        +'<span class="dc2-mc-f verso"><span class="dc2-mc-vt">'+dicoT(t.t)+'</span><span class="dc2-mc-vd">'+dicoT(t.d)+'</span>'+(t.x?'<span class="dc2-mc-vx">'+dicoT(t.x)+'</span>':'')+'</span>'
      +'</span></button></div>';
  var act=M.ret?'<div class="dc2-mc-act"><button type="button" class="dc2-btn rev" data-mc="revoir">'+dicoIco('retourner')+'À revoir</button><button type="button" class="dc2-btn sus" data-mc="savais">'+dicoIco('coche')+'Je savais</button></div>'
    :'<div class="dc2-mc-act"><button type="button" class="dc2-btn clair large" data-mc="tourner">'+dicoIco('retourner')+'Retourner la carte</button></div>';
  h.innerHTML=tete+bande+carte+act;
  M.entre=false;
}
function dicoMcAction(k){
  var M=DICO.mc;if(!M)return;
  if(k==='encore'){dicoMcPreparer();dicoMcMaj();var c=document.getElementById('dc2-mc-c');if(c)c.focus({preventScroll:true});return}
  if(M.fini)return;
  if(k==='tourner'){
    M.ret=!M.ret;
    var b=document.getElementById('dc2-mc-c');
    if(b&&!dicoCalme()){
      // On retourne la carte en place (la transition joue), puis on change les boutons.
      b.classList.toggle('ret',M.ret);b.setAttribute('aria-pressed',M.ret);
      var act=document.querySelector('#dc2-coin-mc .dc2-mc-act');
      if(act)act.outerHTML=M.ret?'<div class="dc2-mc-act"><button type="button" class="dc2-btn rev" data-mc="revoir">'+dicoIco('retourner')+'À revoir</button><button type="button" class="dc2-btn sus" data-mc="savais">'+dicoIco('coche')+'Je savais</button></div>'
        :'<div class="dc2-mc-act"><button type="button" class="dc2-btn clair large" data-mc="tourner">'+dicoIco('retourner')+'Retourner la carte</button></div>';
      var t=dicoTerme(M.file[M.i]);b.setAttribute('aria-label',M.ret?'Définition de '+t.t+'. Retourner la carte':'Terme : '+t.t+'. Retourner pour voir la définition');
    }else dicoMcMaj();
    var f=document.querySelector('#dc2-coin-mc [data-mc="'+(M.ret?'savais':'tourner')+'"]');
    if(f&&document.activeElement&&!document.activeElement.closest('.dc2-mc-c'))f.focus({preventScroll:true});
    return;
  }
  if(k==='savais'||k==='revoir'){
    var id=M.file[M.i],a=dicoD(),c=a.cartes[id]||{n:0,prochain:''},auj=dicoAuj();
    if(k==='savais'){c.n=Math.min((c.n||0)+1,DICO_INTERV.length-1);c.prochain=dicoDecale(auj,DICO_INTERV[c.n]);M.sus++}
    else{c.n=0;c.prochain=auj;M.rev++;if(!M.rejoue[id]){M.rejoue[id]=1;M.file.push(id)}}
    a.cartes[id]=c;dicoSerieTouche();dicoSauver();
    M.i++;M.ret=false;M.entre=true;
    if(M.i>=M.file.length)M.fini=true;
    dicoMcMaj();dicoHautMaj();
    var n=document.getElementById('dc2-mc-c')||document.querySelector('#dc2-coin-mc [data-mc="encore"]');
    if(n)n.focus({preventScroll:true});
  }
}
/* L'anneau d'Activité d'Apple (apAnneau du socle) : la part juste (ou sue) en vert, la part fausse (ou à revoir) en rouge,
   séparées, bouts ronds ; le score au centre, en blanc. */
function dicoAnneauHTML(v,tot,lib){
  var c='<b>'+v+'<small>/'+tot+'</small></b><em>'+dicoE(lib)+'</em>';
  if(typeof apAnneau==='function')return apAnneau(tot?[{v:v,t:'pos'},{v:tot-v,t:'neg'}]:[],{ep:10,w:112,cls:'dc2-an',c:c,lib:v+' sur '+tot+' '+lib});
  return '<span class="dc2-an"><b>'+v+'<small>/'+tot+'</small></b><em>'+dicoE(lib)+'</em></span>';
}
/* La marque d'une réponse : le rond plein d'Apple, vert et coche (juste) ou rouge et croix (faux), le symbole en blanc. */
function dicoMarqueRep(ok,cls){return '<span class="dc2-rep '+(ok?'ok':'ko')+(cls?' '+cls:'')+'" aria-hidden="true">'+dicoIco(ok?'coche':'croix')+'</span>'}

/* ══════ Le quiz ══════ */
function dicoQzLancer(){
  var deck=DICO.qzDeck,pool=DICO_TERMES.filter(function(t){return deck==='tous'||t.c===deck});
  if(pool.length<10)pool=DICO_TERMES.slice();
  var choisis=dicoAlea(pool).slice(0,10);
  var qs=choisis.map(function(t,k){
    var memes=DICO_TERMES.filter(function(u){return u.c===t.c&&u.i!==t.i});
    var autres=dicoAlea(memes.length>=3?memes:DICO_TERMES.filter(function(u){return u.i!==t.i})).slice(0,3);
    return {id:t.i,type:k%2?'terme':'def',ops:dicoAlea([t].concat(autres)).map(function(u){return u.i}),rep:null};
  });
  DICO.qz={qs:qs,i:0,fini:false,score:0,record:false};
}
/* Dans une définition posée en question, le terme lui-même est masqué. */
function dicoMasque(t){
  var h=dicoT(t.d);
  var mots=[t.t,t.en].concat(t.t.split(/ et |, /),(t.en||'').split(/ \/ |, | et /)).filter(function(m,i,l){return m&&m.trim().length>=2&&l.indexOf(m)===i})
    .sort(function(a,b){return b.length-a.length});
  mots.forEach(function(m){
    var re=new RegExp('(^|[^\\p{L}\\p{N}])('+dicoT(m.trim()).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?=$|[^\\p{L}\\p{N}])','giu');
    h=h.replace(re,'$1\u0001');
  });
  return h.replace(/\u0001/g,'<i class="dc2-cache">……</i>');
}
function dicoQzMaj(){
  var h=document.getElementById('dc2-coin-qz');if(!h)return;
  var a=dicoD(),Q=DICO.qz;
  var tete='<div class="dc2-plq-h"><span class="dc2-tuile">'+dicoIco('quiz')+'</span><div><h3>Le quiz</h3><p>Dix questions tirées du lexique, chacune corrigée et expliquée.</p></div>'
    +'<span class="dc2-x-pil">Record '+(a.quiz.faits?(a.quiz.meilleur||0)+'/10':'—')+'</span></div>';
  if(!Q){
    h.innerHTML=tete+dicoDeckRail('qz',DICO.qzDeck)+'<div class="dc2-qz-dep">'
      +'<div class="dc2-qz-st"><div><b>'+(a.quiz.faits?(a.quiz.meilleur||0):'—')+'<small>/10</small></b><span>Ton meilleur score</span></div>'
        +'<div><b>'+(a.quiz.faits||0)+'</b><span>'+(a.quiz.faits>1?'Quiz faits':'Quiz fait')+'</span></div>'
        +'<div><b>'+(a.quiz.dernier!=null&&a.quiz.faits?a.quiz.dernier+'<small>/10</small>':'—')+'</b><span>Le dernier</span></div></div>'
      +'<p>Deux sortes de questions : retrouver le terme d’après sa définition, ou la définition d’un terme. Réponds à la souris, au doigt, ou avec les touches 1 à 4.</p>'
      +'<button type="button" class="dc2-btn clair large" data-qz="lancer">'+dicoIco('fleche')+'Lancer le quiz</button></div>';
    return;
  }
  var crans='<div class="dc2-qz-crans" aria-hidden="true">'+Q.qs.map(function(q,i){return '<i class="'+(q.rep==null?(i===Q.i&&!Q.fini?'cur':''):(q.ops[q.rep]===q.id?'ok':'ko'))+'"></i>'}).join('')+'</div>';
  if(Q.fini){
    var faux=Q.qs.filter(function(q){return q.ops[q.rep]!==q.id});
    var msg=Q.score===10?'Sans faute. Le lexique n’a plus de secret pour toi.':Q.score>=8?'Très solide : relis les quelques corrections.':Q.score>=5?'Une bonne base. Les corrections ci-dessous t’aident à finir le travail.':'Le lexique t’attend : relis les fiches corrigées, puis retente.';
    h.innerHTML=tete+crans+'<div class="dc2-qz-fin">'+dicoAnneauHTML(Q.score,10,'justes')
      +'<div><b>'+(Q.record?'<span class="dc2-rec ap-badge">Nouveau record</span>':'')+dicoE(msg)+'</b>'
      +'<div class="dc2-qz-fa"><button type="button" class="dc2-btn clair" data-qz="lancer">'+dicoIco('retourner')+'Rejouer</button>'
      +(faux.length?'<button type="button" class="dc2-btn" data-qz="erreurs">'+dicoIco('cartes')+'Revoir mes erreurs en cartes</button>':'')+'</div></div></div>'
      +'<ol class="dc2-corr">'+Q.qs.slice().sort(function(x,y){return (x.ops[x.rep]===x.id)-(y.ops[y.rep]===y.id)}).map(function(q){var t=dicoTerme(q.id),ok=q.ops[q.rep]===q.id,mauv=dicoTerme(q.ops[q.rep]);
        return '<li class="'+(ok?'ok':'ko')+'">'+dicoMarqueRep(ok,'dc2-corr-i')+'<div><button type="button" class="dc2-corr-t" data-ouvrir="'+t.i+'">'+dicoT(t.t)+'</button>'
          +(ok?'':'<small>Tu as répondu « '+dicoT(q.type==='def'?mauv.t:dicoPhrase1(mauv.d))+' »</small>')
          +'<p>'+dicoT(dicoPhrase1(t.d))+'</p></div></li>'}).join('')+'</ol>';
    return;
  }
  var q=Q.qs[Q.i],t=dicoTerme(q.id),c=dicoCat(t.c),rep=q.rep!=null;
  var enonce=q.type==='def'?'<span class="dc2-qz-k">Quel terme correspond à cette définition ?</span><p class="dc2-qz-e">'+dicoMasque(t)+'</p>'
    :'<span class="dc2-qz-k">Que veut dire ce terme ?</span><p class="dc2-qz-e terme"><b>'+dicoT(t.t)+'</b>'+(t.en?'<em>'+dicoT(t.en)+'</em>':'')+'</p>';
  var ops='<div class="dc2-ops'+(q.type==='terme'?' longs':'')+'" role="group" aria-label="Les réponses">'+q.ops.map(function(o,k){var u=dicoTerme(o);
    var cl=rep?(o===q.id?' juste':(k===q.rep?' faux':' eteint')):'';
    return '<button type="button" class="dc2-op'+cl+'" data-qz="rep" data-k="'+k+'"'+(rep?' aria-disabled="true"':'')+'><kbd>'+(k+1)+'</kbd><span>'+(q.type==='def'?dicoT(u.t):dicoT(dicoPhrase1(u.d)))+'</span>'
      +(rep&&o===q.id?dicoMarqueRep(true):rep&&k===q.rep?dicoMarqueRep(false):'')+'</button>'}).join('')+'</div>';
  var ex='';
  if(rep){var ok=q.ops[q.rep]===q.id;
    ex='<div class="dc2-qz-ex '+(ok?'ok':'ko')+'" role="status"><b>'+dicoMarqueRep(ok)+(ok?'Bonne réponse':'Pas tout à fait : c’était « '+dicoT(t.t)+' »')+'</b>'
      +'<p><strong>'+dicoT(t.t)+'</strong> : '+dicoT(t.d)+'</p>'
      +'<div class="dc2-qz-fa"><button type="button" class="dc2-btn sm" data-ouvrir="'+t.i+'">'+dicoIco('livre')+'Voir la fiche</button>'
      +'<button type="button" class="dc2-btn clair" data-qz="suivante">'+(Q.i>=Q.qs.length-1?'Voir mon score':'Question suivante')+dicoIco('fleche')+'</button></div></div>';
  }
  h.innerHTML=tete+crans+'<div class="dc2-qz-q'+(Q.entre&&!dicoCalme()?' entre':'')+'" style="'+dicoStyle(t)+'"><div class="dc2-qz-n"><span>Question '+(Q.i+1)+' sur '+Q.qs.length+'</span>'+dicoCatLib(c)+'</div>'+enonce+ops+ex+'</div>';
  Q.entre=false;
}
function dicoQzRepondre(k){
  var Q=DICO.qz,q=Q&&Q.qs[Q.i];if(!q||q.rep!=null)return;
  q.rep=k;if(q.ops[k]===q.id)Q.score++;
  dicoQzMaj();
  var s=document.querySelector('#dc2-coin-qz [data-qz="suivante"]');if(s)s.focus({preventScroll:true});
}
function dicoQzAction(k,el){
  if(k==='lancer'){dicoQzLancer();DICO.qz.entre=true;dicoQzMaj();var o=document.querySelector('#dc2-coin-qz .dc2-op');if(o)o.focus({preventScroll:true});return}
  var Q=DICO.qz;if(!Q)return;
  if(k==='rep'){if(el.getAttribute('aria-disabled')==='true')return;dicoQzRepondre(+el.dataset.k);return}
  if(k==='suivante'){
    if(Q.i>=Q.qs.length-1){
      Q.fini=true;var a=dicoD();a.quiz.faits=(a.quiz.faits||0)+1;
      Q.record=Q.score>(a.quiz.meilleur||0)&&a.quiz.faits>1;
      a.quiz.meilleur=Math.max(a.quiz.meilleur||0,Q.score);a.quiz.dernier=Q.score;a.quiz.der=dicoAuj();
      dicoSerieTouche();dicoSauver();dicoQzMaj();dicoHautMaj();
      var r=document.querySelector('#dc2-coin-qz [data-qz="lancer"]');if(r)r.focus({preventScroll:true});
    }else{Q.i++;Q.entre=true;dicoQzMaj();var o=document.querySelector('#dc2-coin-qz .dc2-op');if(o)o.focus({preventScroll:true})}
    return;
  }
  if(k==='erreurs'){
    var a2=dicoD(),auj=dicoAuj(),ids=Q.qs.filter(function(q){return q.ops[q.rep]!==q.id}).map(function(q){return q.id});
    ids.forEach(function(i){a2.cartes[i]={n:0,prochain:auj}});dicoSauver();
    DICO.mcDeck='tous';dicoMcPreparer(ids);dicoMcMaj();dicoHautMaj();
    var mc=document.getElementById('dc2-coin-mc');if(mc){mc.scrollIntoView({behavior:dicoCalme()?'auto':'smooth',block:'start'});var c=document.getElementById('dc2-mc-c');if(c)setTimeout(function(){c.focus({preventScroll:true})},dicoCalme()?0:450)}
  }
}

/* Échap sur la page : ferme la fiche (son propre écouteur), sinon vide la recherche. */
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape'||typeof currentView==='undefined'||currentView!=='dico')return;
  var ov=document.getElementById('dc2-fiche');
  if(ov&&ov.classList.contains('on')&&!document.querySelector('.jda-ov')){e.preventDefault();dicoFermer()}
});
/* Une autre vue : la fiche ne suit pas. */
(function(){
  var sw=window.switchView;
  if(typeof sw!=='function'||sw._dico)return;
  var w=function(v){if(v!=='dico')dicoFermer();return sw.apply(this,arguments)};
  w._dico=1;window.switchView=w;
})();
