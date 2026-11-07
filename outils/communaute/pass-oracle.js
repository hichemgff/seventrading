/* ══════════════════════════════════════════════════════════════════════
   L'ORACLE DE DELPHES (outils/communaute/pass-oracle.js ; préfixe por, état POR)
   7 novembre 2026. Chaque jour (heure de Paris), trois questions : une des quiz des leçons de Learning, une du dictionnaire,
   une du Codex (parmi tes cartes quand tu en as assez, sinon tout le Codex). Les deux premières sont les mêmes pour toute la
   Communauté. Une réponse par question : la bonne est expliquée, avec un lien vers la leçon, la fiche du terme ou la carte.
   Chaque bonne réponse : 15 alpha (45 au plus) ; les trois répondues : un jour d'Oracle (la série), 30 Mint’or ; les trois justes :
   une carte du Codex. La série a ses paliers (3, 7, 14, 30, 60, 100 jours d'affilée : Mint’or, cartes, insignes et titres).
   users/{uid}.pass.or = {j:{jour:{q:[3 questions], r:[réponses]}}, s:{n, der, max}, pal:{palier:1}, tot:{q, ok}}.
   Rien de natif : des boutons ; le vert et le rouge pleins seulement pour juste et faux (comme les quiz de Learning).
   ══════════════════════════════════════════════════════════════════════ */
var POR={lq:null};
var POR_PAL=[[3,{dr:100,cx:2}],[7,{dr:200,cx:3,ins:'o:or7',o:'t-o-7'}],[14,{dr:300,cx:3}],[30,{dr:600,cx:4,ins:'o:or30',o:'t-o-30'}],[60,{dr:1000,cx:5}],[100,{dr:2000,cx:6,ins:'o:or100',o:'t-o-100'}]];
function porTexte(s){return typeof lrnTexte==='function'?lrnTexte(s):String(s||'').replace(/\[\[[a-z0-9-]+\|([^\]]+)\]\]/g,'$1').replace(/\{\{[a-z0-9-]+\|([^}]+)\}\}/g,'$1').replace(/\*\*/g,'')}
function porPhrase(s,n){s=porTexte(s).replace(/\s+/g,' ').trim();var m=s.match(/^(.+?[.!?])(\s|$)/);s=m?m[1]:s;n=n||170;return s.length>n?s.slice(0,n-1).replace(/\s+\S*$/,'')+'…':s}
// Le terme (et son nom anglais) caché dans une définition proposée : la bonne réponse ne se devine pas à son premier mot.
function porMasquer(txt,t){
  var mots=[t.t,t.en].concat(String(t.t).split(/ et |, /),String(t.en||'').split(/ \/ |, | et /)).map(function(m){return String(m||'').trim()}).filter(function(m,i,l){return m.length>=2&&l.indexOf(m)===i}).sort(function(a,b){return b.length-a.length});
  mots.forEach(function(m){txt=txt.replace(new RegExp('(^|[^\\p{L}\\p{N}])('+m.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?=$|[^\\p{L}\\p{N}])','giu'),'$1……')});
  return txt;
}
function porLecons(){return typeof LRN_LECONS!=='undefined'?LRN_LECONS:(window.LRN_LECONS||[])}
function porLQ(){
  if(POR.lq)return POR.lq;var L=[];
  porLecons().forEach(function(l){(l.q||[]).forEach(function(q,k){if(Array.isArray(q)&&Array.isArray(q[1])&&q[1].length>=2)L.push(l.i+':'+k)})});
  return POR.lq=L;
}
function porMelange(L,seed){var r=psRng(seed),a=L.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
// Les trois questions d'un jour (gardées dans P.or.j[jour].q dès qu'elles sont tirées : la troisième dépend de tes cartes).
function porQuestionsIds(iso,P){
  var Q=[], lq=porLQ(), T=typeof DICO_TERMES!=='undefined'?DICO_TERMES.filter(function(t){return t&&t.d}):[];
  if(lq.length)Q.push('l:'+lq[psHash('orl'+iso)%lq.length]);
  if(T.length)Q.push('t:'+T[psHash('ort'+iso)%T.length].i);
  var mes=Object.keys((P&&P.cx)||{}).filter(function(id){return pcdCarte(id)}), pool=mes.length>=8?mes:PCD_L.map(function(c){return c.id});
  if(pool.length){var moi=typeof sfMoi==='function'?sfMoi():'';Q.push('c:'+pool[psHash('orc'+iso+(mes.length>=8?moi:''))%pool.length])}
  return Q;
}
/* Une question : {id, src (leçon | terme | carte), lib (d'où elle vient), q (texte), html (texte en HTML), ops:[textes], bon (index),
   exp (l'explication), lien:{t, f}}. Les réponses mélangées d'après le jour (les mêmes pour tous). */
function porQuestion(id,iso){
  var k=id.slice(0,1), v=id.slice(2), seed=psHash('orq'+iso+id);
  if(k==='l'){
    var p=v.split(':'), l=porLecons().find(function(x){return x.i===p[0]}), q=l&&l.q&&l.q[+p[1]];if(!q)return null;
    var idx=porMelange(q[1].map(function(_,i){return i}),seed);
    return {id:id,src:'lecon',lib:'Learning · '+porTexte(l.t),q:porTexte(q[0]),ops:idx.map(function(i){return porTexte(q[1][i])}),bon:idx.indexOf(q[2]),exp:porTexte(q[3]||''),lien:{t:'Relire la leçon',f:'porLecon(\''+l.i+'\')'}};
  }
  if(k==='t'){
    var t=typeof dicoTerme==='function'?dicoTerme(v):null;if(!t)return null;
    var autres=DICO_TERMES.filter(function(x){return x&&x.i!==t.i&&x.c===t.c&&x.d});if(autres.length<3)autres=DICO_TERMES.filter(function(x){return x&&x.i!==t.i&&x.d});
    var aut=psTirer(autres,3,seed), inv=psHash('ori'+iso)%2===1;
    var L=porMelange([t].concat(aut),seed+7), bon=L.indexOf(t);
    var exp=porTexte(t.d)+(t.x?' Par exemple : '+porTexte(t.x):'');
    if(inv)return {id:id,src:'terme',lib:'Le dictionnaire du trader',q:'Quel terme est défini ainsi ?',def:typeof dicoMasque==='function'?dicoMasque(t):esc(porPhrase(t.d,260)),ops:L.map(function(x){return x.t}),bon:bon,exp:exp,lien:{t:'Voir la fiche',f:'porTerme(\''+t.i+'\')'}};
    return {id:id,src:'terme',lib:'Le dictionnaire du trader',q:'Que veut dire « '+t.t+' » ?',ops:L.map(function(x){return porMasquer(porPhrase(x.d),t)}),bon:bon,exp:exp,lien:{t:'Voir la fiche',f:'porTerme(\''+t.i+'\')'}};
  }
  if(k==='c'){
    var c=pcdCarte(v);if(!c)return null;var F=PCD_FAMI[c.f];
    if(c.f==='evt'&&c.an){
      var ans=PCD_L.filter(function(x){return x.f==='evt'&&x.an&&x.an!==c.an}).map(function(x){return x.an}).filter(function(a,i,A){return A.indexOf(a)===i});
      var pr=ans.sort(function(a,b){return Math.abs(a-c.an)-Math.abs(b-c.an)}).slice(0,9), A3=psTirer(pr,3,seed);
      var LA=porMelange([c.an].concat(A3),seed+3);
      return {id:id,src:'carte',lib:'Le Codex · '+F.nom,q:'En quelle année : '+c.nom+' — '+c.sous+' ?',ops:LA.map(String),bon:LA.indexOf(c.an),exp:porPhrase(c.txt,400)+' '+c.lec,lien:{t:'Voir la carte',f:'pcdFicheOuvrir(\''+c.id+'\')'}};
    }
    var meme=PCD_L.filter(function(x){return x.f===c.f&&x.id!==c.id&&x.nom!==c.nom}), aut2=psTirer(meme,3,seed);
    var LC=porMelange([c].concat(aut2),seed+5);
    return {id:id,src:'carte',lib:'Le Codex · '+F.nom,q:'Quelle carte du Codex se présente ainsi : « '+c.sous+' » ?',ops:LC.map(function(x){return x.nom}),bon:LC.indexOf(c),exp:porPhrase(c.txt,400)+' '+c.lec,lien:{t:'Voir la carte',f:'pcdFicheOuvrir(\''+c.id+'\')'}};
  }
  return null;
}
function porEtat(P){
  P=P||psEtat();if(!P)return null;
  if(!P.or||typeof P.or!=='object'||Array.isArray(P.or))P.or={};
  var O=P.or;['j','s','pal','tot'].forEach(function(k){if(!O[k]||typeof O[k]!=='object'||Array.isArray(O[k]))O[k]={}});
  return O;
}
// Le jour de l'Oracle : ses trois questions (tirées une fois, puis gardées) et ce qui a été répondu.
function porJour(iso,ecrire){
  var P=psEtat();if(!P)return null;var O=porEtat(P);iso=iso||psAuj();
  var J=O.j[iso];
  // tirées une fois, puis gardées (en mémoire dès qu'elles sont montrées, écrites avec la première réponse) : la troisième, tirée
  // parmi tes cartes, ne change pas si une carte arrive entre-temps
  if(!J||!Array.isArray(J.q)||!J.q.length){J={q:porQuestionsIds(iso,P),r:[]};O.j[iso]=J}
  if(!Array.isArray(J.r))J.r=[];
  var Q=J.q.map(function(id){return porQuestion(id,iso)}).filter(Boolean);
  var faites=Q.filter(function(q,i){return J.r[i]!=null}).length, justes=Q.filter(function(q,i){return J.r[i]===q.bon}).length;
  return {iso:iso,J:J,Q:Q,faites:faites,justes:justes,fini:Q.length>0&&faites>=Q.length,O:O};
}
function porSerie(O){O=O||porEtat();var s=O&&O.s||{}, auj=psAuj();var n=Number(s.n)||0;if(s.der!==auj&&s.der!==psDec(auj,-1))n=0;return {n:n,max:Number(s.max)||0,der:s.der||''}}
// Répondre à la question i (une seule fois).
function porRepondre(i,k){
  if(!psPeut())return null;
  var X=porJour(null,true);if(!X)return null;var J=X.J, q=X.Q[i], O=X.O, P=psEtat(), iso=X.iso;
  if(!q||J.r[i]!=null||!(k>=0&&k<q.ops.length))return null;
  J.r[i]=k;O.j[iso]=J;
  O.tot.q=(Number(O.tot.q)||0)+1;var juste=k===q.bon;if(juste){O.tot.ok=(Number(O.tot.ok)||0)+1;psCompter('orc','or:'+iso+':'+i)}
  var out={juste:juste,q:q};
  var Y=porJour(iso);
  if(Y.fini&&!J.f){
    J.f=1;psCompter('ord','ord:'+iso);
    var s=O.s, av=s.der===psDec(iso,-1)?(Number(s.n)||0):0;s.n=s.der===iso?(Number(s.n)||1):av+1;s.der=iso;s.max=Math.max(Number(s.max)||0,s.n);
    var R={dr:30};if(Y.justes>=Y.Q.length)R.cx=psHasard()<.6?1:psHasard()<.75?2:3;
    out.jour=psDonner(P,R,'L’Oracle de Delphes · '+(Y.justes>=Y.Q.length?'trois réponses justes':'le jour consulté'),'oracle',{src:'tk'});
    POR_PAL.forEach(function(z){if(s.n>=z[0]&&!O.pal[z[0]]){O.pal[z[0]]=1;var Z=z[1];
      var r=psDonner(P,{dr:Z.dr,cx:Z.cx,o:Z.o},'L’Oracle de Delphes · '+z[0]+' jours d’affilée','oracle');if(Z.ins&&typeof psInsDonner==='function')psInsDonner(P,Z.ins);out.palier=z[0];out.pal=r}});
  }
  // les jours de plus de deux semaines s'effacent (la série et les paliers restent)
  Object.keys(O.j).sort().slice(0,-15).forEach(function(d){delete O.j[d]});
  psChange();
  return out;
}

/* ── L'onglet « Oracle » ── */
function porOracleHTML(C){
  var X=porJour(), S=porSerie(X.O), tot=X.O.tot, pct=tot.q?Math.round(100*(tot.ok||0)/tot.q):0;
  var cartes=X.Q.map(function(q,i){return porQHTML(q,i,X.J.r[i])}).join('');
  var etat=X.fini?(X.justes+' sur '+X.Q.length+' justes aujourd’hui · reviens demain : nouvelles questions à minuit, heure de Paris')
    :(X.faites+' sur '+X.Q.length+' · nouvelles questions à minuit, heure de Paris');
  var serie='<div class="por-se"><span class="por-se-n"><b>'+S.n+'</b><em>'+(S.n>1?'jours':'jour')+' d’affilée</em></span>'
    +'<span class="por-se-k"><span>Record <b>'+S.max+'</b></span><span>Justes <b>'+pct+' %</b></span><span>Répondues <b>'+psNb(tot.q||0)+'</b></span></span></div>';
  var pal='<ol class="por-pal">'+POR_PAL.map(function(z){var ok=!!X.O.pal[z[0]], Z=z[1], I=Z.ins&&typeof pqtInsInfo==='function'?pqtInsInfo(Z.ins):null;
      return '<li class="'+(ok?'ok':'')+'"><span class="ps-tu">'+(ok?psI('coche'):psI('oracle'))+'</span><span class="por-pal-t"><b>'+z[0]+' jours</b><em>'
        +esc([psNb(Z.dr)+' Mint’or','une carte '+PS_RARE[PCD_RK[Z.cx]].nom].concat(I?['l’insigne et le titre « '+I.nom+' »']:[]).join(' · '))+'</em></span>'
        +'<span class="ps-cs'+(ok?' fait':'')+'">'+(ok?psI('coche')+'Atteint':S.n+' / '+z[0])+'</span></li>'}).join('')+'</ol>';
  return psSec('L’Oracle de Delphes','Trois questions chaque jour, tirées de Learning, du dictionnaire et de ton Codex : chaque bonne réponse expliquée.','<p class="por-etat" id="por-etat" role="status">'+esc(etat)+'</p><div class="por-qs">'+cartes+'</div>','por-sec-q',
      '<span class="ps-fin">'+psI('flamme')+esc(S.n+' '+(S.n>1?'jours':'jour')+' d’affilée')+'</span>')
    +psSec('Ta série','Un jour compte quand tu as répondu aux trois questions. Elle repart de zéro après un jour sans Oracle.',serie+pal,'por-sec-s');
}
function porQHTML(q,i,r){
  var fait=r!=null, juste=fait&&r===q.bon;
  var ops=q.ops.map(function(o,k){var cls=fait?(k===q.bon?' juste':k===r?' faux':' off'):'';
    return '<button type="button" class="por-op'+cls+'" id="por-'+i+'-'+k+'"'+(fait?' aria-disabled="true"':'')+' aria-label="'+esc((k+1)+'. '+o+(fait&&k===q.bon?' — bonne réponse':fait&&k===r?' — ta réponse, fausse':''))+'" onclick="porClic('+i+','+k+')">'
      +'<span class="por-op-n" aria-hidden="true">'+(fait&&k===q.bon?psI('coche'):fait&&k===r?psI('croix'):String.fromCharCode(65+k))+'</span><span class="por-op-t">'+esc(o)+'</span></button>'}).join('');
  return '<article class="por-q'+(fait?(juste?' juste':' faux'):'')+'" id="por-q-'+i+'" aria-labelledby="por-q-'+i+'-t">'
    +'<span class="ps-sur">'+psI(q.src==='lecon'?'livre':q.src==='terme'?'livre':'collection')+esc(q.lib)+'</span>'
    +'<h4 id="por-q-'+i+'-t"><span class="por-q-n">'+(i+1)+'</span>'+esc(q.q)+'</h4>'
    +(q.def?'<blockquote class="por-def">'+q.def+'</blockquote>':'')
    +'<div class="por-ops" role="group" aria-label="'+esc('Réponses à la question '+(i+1))+'">'+ops+'</div>'
    +(fait?'<div class="por-exp" role="status"><b>'+(juste?'Juste.':'Pas cette fois : la bonne réponse est « '+esc(q.ops[q.bon])+' ».')+'</b> '+esc(q.exp)
      +' <button type="button" class="ps-lien" onclick="'+q.lien.f+'">'+esc(q.lien.t)+psI('droite')+'</button></div>':'')
  +'</article>';
}
function porClic(i,k){
  var b=document.getElementById('por-'+i+'-'+k);if(b&&b.getAttribute('aria-disabled')==='true')return;
  var r=porRepondre(i,k);if(!r)return;
  if(typeof psOnglet==='function'&&typeof PSU!=='undefined'&&PSU.onglet==='oracle')psOnglet('oracle');
  var n=document.querySelector('#por-q-'+(i+1)+' .por-op')||document.querySelector('#por-q-'+i+' .por-exp .ps-lien');if(n)n.focus({preventScroll:true});
  var dit=r.juste?'Juste : +15 alpha':'Pas cette fois';
  if(r.jour){var Y=porJour();dit=Y.justes>=Y.Q.length?'Trois réponses justes : une carte du Codex de plus':'Oracle consulté : un jour de plus à ta série'}
  if(r.palier)dit=r.palier+' jours d’affilée : un palier de la série';
  psToast({t:'L’Oracle de Delphes',b:esc(dit),ap:psI('oracle')});
}
function porLecon(id){if(typeof lrnOuvrir==='function'){if(typeof currentView!=='undefined'&&currentView!=='learning'&&typeof switchView==='function')switchView('learning');setTimeout(function(){lrnOuvrir(id)},120)}}
function porTerme(id){if(typeof dicoOuvrir==='function')dicoOuvrir(id)}
// La tuile du jour (la saison) : où en est l'Oracle aujourd'hui.
function porTuileHTML(){
  var X=porJour(), S=porSerie(X.O);
  return '<button type="button" class="ps-hub-t" onclick="psOnglet(\'oracle\')" aria-label="'+esc('L’Oracle de Delphes : '+X.faites+' questions sur '+X.Q.length+', série de '+S.n+' jours')+'">'
    +'<span class="ps-sur">'+psI('oracle')+'L’Oracle de Delphes</span>'
    +'<b>'+(X.fini?X.justes+' sur '+X.Q.length+' justes':X.faites?X.faites+' sur '+X.Q.length+' questions':'Trois questions t’attendent')+'</b>'
    +'<span>'+esc(S.n?'Série de '+S.n+(S.n>1?' jours':' jour'):'Commence ta série')+'</span>'
    +'<em class="ps-lien">'+(X.fini?'Revoir les réponses':'Consulter l’Oracle')+psI('droite')+'</em></button>';
}
